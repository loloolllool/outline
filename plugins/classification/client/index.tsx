import { Hook, PluginManager } from "~/utils/PluginManager";
import config from "../plugin.json";
import ClassificationButton from "./ClassificationButton";

PluginManager.add([
  {
    ...config,
    type: Hook.DocumentHeader,
    value: {
      component: ClassificationButton,
    },
  },
]);
