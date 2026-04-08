import { Hook, PluginManager } from "@server/utils/PluginManager";
import type BaseProcessor from "./BaseProcessor";
import ApiKeyCleanupProcessor from "./ApiKeyCleanupProcessor";
import AvatarProcessor from "./AvatarProcessor";
import BacklinksProcessor from "./BacklinksProcessor";
import CollectionsProcessor from "./CollectionsProcessor";
import DebounceProcessor from "./DebounceProcessor";
import DocumentArchivedProcessor from "./DocumentArchivedProcessor";
import DocumentMovedProcessor from "./DocumentMovedProcessor";
import DocumentSubscriptionProcessor from "./DocumentSubscriptionProcessor";
import EmailsProcessor from "./EmailsProcessor";
import FileOperationCreatedProcessor from "./FileOperationCreatedProcessor";
import FileOperationDeletedProcessor from "./FileOperationDeletedProcessor";
import IntegrationCreatedProcessor from "./IntegrationCreatedProcessor";
import IntegrationDeletedProcessor from "./IntegrationDeletedProcessor";
import NotificationsProcessor from "./NotificationsProcessor";
import OAuthClientDeletedProcessor from "./OAuthClientDeletedProcessor";
import OAuthClientUnpublishedProcessor from "./OAuthClientUnpublishedProcessor";
import RevisionsProcessor from "./RevisionsProcessor";
import SearchIndexProcessor from "./SearchIndexProcessor";
import UserDeletedProcessor from "./UserDeletedProcessor";
import UserDemotedProcessor from "./UserDemotedProcessor";
import UserSuspendedProcessor from "./UserSuspendedProcessor";
import WebsocketsProcessor from "./WebsocketsProcessor";

const processors = {
  ApiKeyCleanupProcessor,
  AvatarProcessor,
  BacklinksProcessor,
  CollectionsProcessor,
  DebounceProcessor,
  DocumentArchivedProcessor,
  DocumentMovedProcessor,
  DocumentSubscriptionProcessor,
  EmailsProcessor,
  FileOperationCreatedProcessor,
  FileOperationDeletedProcessor,
  IntegrationCreatedProcessor,
  IntegrationDeletedProcessor,
  NotificationsProcessor,
  OAuthClientDeletedProcessor,
  OAuthClientUnpublishedProcessor,
  RevisionsProcessor,
  SearchIndexProcessor,
  UserDeletedProcessor,
  UserDemotedProcessor,
  UserSuspendedProcessor,
  WebsocketsProcessor,
} as unknown as Record<string, typeof BaseProcessor>;

PluginManager.getHooks(Hook.Processor).forEach((hook) => {
  processors[hook.value.name] = hook.value;
});

export default processors;
