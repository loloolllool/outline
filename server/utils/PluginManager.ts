import type Router from "koa-router";
import isArray from "lodash/isArray";
import sortBy from "lodash/sortBy";
import type BaseEmail from "@server/emails/templates/BaseEmail";
import env from "@server/env";
import Logger from "@server/logging/Logger";
import type BaseProcessor from "@server/queues/processors/BaseProcessor";
import type { BaseTask } from "@server/queues/tasks/base/BaseTask";
import type { UnfurlSignature, UninstallSignature } from "@server/types";
import type { BaseIssueProvider } from "./BaseIssueProvider";
import type { GroupSyncProvider } from "./GroupSyncProvider";
import type { BaseSearchProvider } from "./BaseSearchProvider";

export enum PluginPriority {
  VeryHigh = 0,
  High = 100,
  Normal = 200,
  Low = 300,
  VeryLow = 500,
}

/**
 * The different types of server plugins that can be registered.
 */
export enum Hook {
  API = "api",
  AuthProvider = "authProvider",
  EmailTemplate = "emailTemplate",
  IssueProvider = "issueProvider",
  Processor = "processor",
  SearchProvider = "searchProvider",
  Task = "task",
  UnfurlProvider = "unfurl",
  Uninstall = "uninstall",
  GroupSyncProvider = "groupSyncProvider",
}

/**
 * A map of plugin types to their values, for example an API plugin would have a value of type
 * Router. Registering an API plugin causes the router to be mounted.
 */
type PluginValueMap = {
  [Hook.API]: Router;
  [Hook.AuthProvider]: { router: Router | Promise<Router>; id: string };
  [Hook.EmailTemplate]: typeof BaseEmail<any>;
  [Hook.IssueProvider]: BaseIssueProvider;
  [Hook.Processor]: typeof BaseProcessor;
  [Hook.SearchProvider]: BaseSearchProvider;
  [Hook.Task]: typeof BaseTask<any>;
  [Hook.Uninstall]: UninstallSignature;
  [Hook.UnfurlProvider]: { unfurl: UnfurlSignature; cacheExpiry: number };
  [Hook.GroupSyncProvider]: { id: string; provider: GroupSyncProvider };
};

export type Plugin<T extends Hook> = {
  /** Plugin type */
  type: T;
  /** The plugin's display name */
  name?: string;
  /** A brief description of the plugin */
  description?: string;
  /** The plugin content */
  value: PluginValueMap[T];
  /** Priority will affect order in menus and execution. Lower is earlier. */
  priority?: number;
};

/**
 * Server plugin manager.
 */
export class PluginManager {
  private static plugins = new Map<Hook, Plugin<Hook>[]>();

  /**
   * Add plugins to the manager.
   *
   * @param plugins
   */
  public static add(plugins: Array<Plugin<Hook>> | Plugin<Hook>) {
    if (isArray(plugins)) {
      return plugins.forEach((plugin) => this.register(plugin));
    }

    this.register(plugins);
  }

  private static register<T extends Hook>(plugin: Plugin<T>) {
    if (!this.plugins.has(plugin.type)) {
      this.plugins.set(plugin.type, []);
    }

    this.plugins
      .get(plugin.type)!
      .push({ ...plugin, priority: plugin.priority ?? PluginPriority.Normal });

    // Do not log plugin registration in forked worker processes, one log from the master process
    // is enough. This can be detected by the presence of `process.send`.
    if (process.send === undefined) {
      Logger.debug(
        "plugins",
        `Plugin(type=${plugin.type}) registered ${
          "name" in plugin.value ? plugin.value.name : ""
        } ${plugin.description ? `(${plugin.description})` : ""}`
      );
    }
  }

  /**
   * Returns all the plugins of a given type in order of priority.
   * Triggers loading of all plugins from disk if not already loaded.
   *
   * @param type - the type of plugin to filter by.
   * @returns a list of plugins.
   */
  public static getHooks<T extends Hook>(type: T) {
    this.loadPlugins();
    return sortBy(this.plugins.get(type) || [], "priority") as Plugin<T>[];
  }

  /**
   * Returns the GroupSyncProvider for the given authentication provider name.
   *
   * @param name - the authentication provider name (e.g. "oidc", "google").
   * @returns the GroupSyncProvider if one is registered, undefined otherwise.
   */
  public static getGroupSyncProvider(
    name: string
  ): GroupSyncProvider | undefined {
    const hooks = this.getHooks(Hook.GroupSyncProvider);
    return hooks.find((h) => h.value.id === name)?.value.provider;
  }

  /**
   * Load all plugin server components. Each plugin's index.ts self-registers
   * via PluginManager.add() when imported.
   */
  public static loadPlugins() {
    if (this.loaded) {
      return;
    }
    require("plugins/azure/server");
    require("plugins/discord/server");
    require("plugins/email/server");
    require("plugins/figma/server");
    require("plugins/github/server");
    require("plugins/gitlab/server");
    require("plugins/google/server");
    require("plugins/iframely/server");
    require("plugins/linear/server");
    require("plugins/notion/server");
    require("plugins/oidc/server");
    require("plugins/passkeys/server");
    require("plugins/search-postgres/server");
    require("plugins/slack/server");
    require("plugins/storage/server");
    require("plugins/webhooks/server");
    this.loaded = true;
  }

  /**
   * Mark plugins as already loaded. Used in test environments where plugins
   * are loaded via import() in setup files instead of require() in loadPlugins().
   */
  public static markLoaded() {
    this.loaded = true;
  }

  private static loaded = false;
}
