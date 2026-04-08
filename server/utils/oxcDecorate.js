// Patched version of @oxc-project/runtime/helpers/decorate that ensures
// properties are configurable. The original TypeScript __decorate helper
// can produce non-configurable properties, which breaks libraries like
// sequelize-strict-attributes that need to redefine them on instances.

function __decorate(decorators, target, key, desc) {
  var c = arguments.length,
    r =
      c < 3
        ? target
        : desc === null
          ? (desc = Object.getOwnPropertyDescriptor(target, key))
          : desc,
    d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function")
    r = Reflect.decorate(decorators, target, key, desc);
  else
    for (var i = decorators.length - 1; i >= 0; i--)
      if ((d = decorators[i]))
        r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  if (c > 3 && r) {
    r.configurable = true;
    Object.defineProperty(target, key, r);
  }
  return r;
}

module.exports = __decorate;
module.exports.__esModule = true;
module.exports["default"] = module.exports;
