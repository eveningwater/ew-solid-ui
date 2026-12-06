import { createConsoleLogger } from "@ew-color-picker/utils";

export {
  $,
  $$,
  addClass,
  checkContainer,
  extend,
  handleClassName,
  isBoolean,
  isBrowser,
  isDom,
  isNumber,
  isObject,
  isString,
  isValidNumber,
  on,
  removeClass,
} from "@ew-color-picker/utils";

export const logger = createConsoleLogger({
  prefix: "ew-viewer",
  timestamp: false,
});
