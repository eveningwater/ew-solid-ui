import { createConsoleLogger } from "@ew-color-picker/utils";

export {
  $,
  checkContainer,
  getRect,
  isBoolean,
  isBrowser,
  isString,
  on,
} from "@ew-color-picker/utils";

export const logger = createConsoleLogger({
  prefix: "ew-auto-image",
  timestamp: false,
});
