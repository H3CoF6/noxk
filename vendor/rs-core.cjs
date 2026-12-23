// Derived from pysunday/rs-reverse c9c382e. See RS-LICENSE and README.md.
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e2) {
    throw mod = 0, e2;
  }
};

// ../../misc/rs-reverse/utils/logger.js
var require_logger = __commonJS({
  "../../misc/rs-reverse/utils/logger.js"(exports2, module2) {
    module2.exports = new Proxy({}, { get: () => () => {
    } });
  }
});

// ../../misc/rs-reverse/utils/paths.js
var require_paths = __commonJS({
  "../../misc/rs-reverse/utils/paths.js"(exports2, module2) {
    module2.exports = { exampleResolve() {
      throw new Error("Live challenge required");
    } };
  }
});

// ../../misc/rs-reverse/utils/isValidUrl.js
var require_isValidUrl = __commonJS({
  "../../misc/rs-reverse/utils/isValidUrl.js"(exports2, module2) {
    var URL2 = require("url").URL;
    module2.exports = function isValidUrl(url) {
      try {
        new URL2(url);
        return true;
      } catch (error2) {
        return false;
      }
    };
  }
});

// ../../misc/rs-reverse/utils/unescape.js
var require_unescape = __commonJS({
  "../../misc/rs-reverse/utils/unescape.js"(exports, module) {
    module.exports = function(text) {
      try {
        try {
          return JSON.parse('"' + text + '"');
        } catch (e) {
          return eval('("' + text + '")');
        }
      } catch (e2) {
        return text;
      }
    };
  }
});

// ../../misc/rs-reverse/utils/getImmucfg.js
var require_getImmucfg = __commonJS({
  "../../misc/rs-reverse/utils/getImmucfg.js"(exports2, module2) {
    var _chunk = require("lodash/chunk");
    var unescape2 = require_unescape();
    function findAllQuotesIndex(str) {
      const res = [];
      for (let i = 0; i < str.length; i++) {
        if (str[i] === '"' && str[i - 1] !== "\\") res.push(i);
      }
      return res;
    }
    module2.exports = function getImmucfg(jscode) {
      const [globalText1, cp0, cp2, globalText2] = _chunk(findAllQuotesIndex(jscode), 2).map(([start2, end]) => unescape2(jscode.slice(start2 + 1, end))).sort((a, b) => b.length - a.length).slice(0, 4);
      return {
        globalText1,
        globalText2,
        cp0,
        cp2
      };
    };
  }
});

// ../../misc/rs-reverse/utils/simpleCrypt.js
var require_simpleCrypt = __commonJS({
  "../../misc/rs-reverse/utils/simpleCrypt.js"(exports2, module2) {
    function simpleEncrypt(text2, key2 = 57) {
      if (!text2) return;
      return Buffer.from(
        [...text2].map((ch) => ch.charCodeAt(0) ^ key2)
      ).toString("base64");
    }
    function simpleDecrypt(text2, key2 = 57) {
      if (!text2) return;
      const bytes = Buffer.from(text2, "base64");
      return [...bytes].map((b) => String.fromCharCode(b ^ key2)).join("");
    }
    module2.exports = {
      simpleEncrypt,
      simpleDecrypt
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/random.js
var require_random = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/random.js"(exports2) {
    var gv3 = require_globalVarible();
    var _sum = require("lodash/sum");
    exports2.execNumberByTime = function(times = 3) {
      if (typeof times !== "number") return;
      const start2 = /* @__PURE__ */ new Date();
      let i = 0;
      while (/* @__PURE__ */ new Date() - start2 < times) i++;
      return i;
    };
    exports2.execRandomByNumber = function(nums = 98, random) {
      if (typeof nums !== "number") return;
      const arr = [];
      for (let i = 0; i < nums; i++) arr.push(random || Math.random());
      const avg = _sum(arr) / nums;
      return [
        avg * 100,
        _sum(arr.map((it) => Math.pow(it - avg, 2))) / nums * 100
      ].map((it) => Math.round(it));
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/tools.js
var require_tools = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/tools.js"(exports2) {
    var gv3 = require_globalVarible();
    exports2.factorial = function(n) {
      let ans = 1;
      for (let i = 1; i <= n; i++) {
        ans *= i;
      }
      return ans;
    };
    exports2.fibonacci = function(n) {
      if (n <= 1) return n;
      return exports2.fibonacci(n - 1) + exports2.fibonacci(n - 2);
    };
    exports2.xor = function(numarr1, numarr2, num) {
      for (let i = 0; i < num; i++) {
        numarr1[i] ^= numarr2[i];
      }
      return numarr1;
    };
    exports2.stringReverse = (str) => str.split("").reverse().join("");
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/swap.js
var require_swap = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/swap.js"(exports2) {
    exports2.swap4 = function(str) {
      const arr = str.split("");
      for (let idx2 = str.length - 4; idx2 >= 0; idx2 -= 4) {
        [arr[idx2], arr[idx2 + 1], arr[idx2 + 3], arr[idx2 + 2]] = [arr[idx2 + 1], arr[idx2 + 3], arr[idx2 + 2], arr[idx2]];
      }
      return arr.join("");
    };
    exports2.swap2 = function(str) {
      const arr = str.split("");
      for (let idx2 = str.length - 2; idx2 >= 0; idx2 -= 2) {
        [arr[idx2], arr[idx2 + 1]] = [arr[idx2 + 1], arr[idx2]];
      }
      return arr.join("");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numToNumarr4.js
var require_numToNumarr4 = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numToNumarr4.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var _chunk = require("lodash/chunk");
    var _flatten = require("lodash/flatten");
    module2.exports = function(num) {
      if (Array.isArray(num)) {
        return _flatten(num.map((it) => {
          return module2.exports(it);
        }));
      }
      if (typeof num !== "number") num = 0;
      return [
        num >> 24 & 255,
        num >> 16 & 255,
        num >> 8 & 255,
        num & 255
      ];
    };
    module2.exports.reverse = function(numarr) {
      if (numarr.length > 4) {
        if (numarr.length % 4 !== 0) throw new Error("\u4F7F\u7528numToNumarr4.reverse\u65B9\u6CD5\u65F6\u4F20\u5165\u7684\u6570\u5B57\u6570\u7EC4\u5FC5\u987B\u662F4\u7684\u500D\u6570");
        return _chunk(numarr, 4).map((it) => module2.exports.reverse(it));
      }
      return (numarr[0] << 24 | numarr[1] << 16 | numarr[2] << 8 | numarr[3]) >>> 0;
    };
    module2.exports.reverse_sign = function(numarr) {
      if (numarr.length > 4) {
        if (numarr.length % 4 !== 0) throw new Error("\u4F7F\u7528numToNumarr4.reverse\u65B9\u6CD5\u65F6\u4F20\u5165\u7684\u6570\u5B57\u6570\u7EC4\u5FC5\u987B\u662F4\u7684\u500D\u6570");
        return _chunk(numarr, 4).map((it) => module2.exports.reverse_sign(it));
      }
      return numarr[0] << 24 | numarr[1] << 16 | numarr[2] << 8 | numarr[3];
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numarrAddTime.js
var require_numarrAddTime = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numarrAddTime.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var numToNumarr4 = require_numToNumarr4();
    module2.exports = function(numarr, time, random) {
      const ele = Math.ceil((random || Math.random()) * 256);
      const now = time || Math.floor((/* @__PURE__ */ new Date()).getTime() / 1e3);
      const arr = [...numarr, ...numToNumarr4(now)].map((it) => it ^ ele);
      arr.push(ele);
      return [arr, now];
    };
    module2.exports.reverse = function(numarr) {
      const numarr_new = numarr.slice(0);
      const ele = numarr_new.pop();
      const arr = numarr_new.map((it) => it ^ ele);
      const data2 = arr.slice(0, arr.length - 4);
      const time = numToNumarr4.reverse(arr.slice(arr.length - 4));
      return [data2, time];
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/combine4.js
var require_combine4 = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/combine4.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(numarr) {
      const arr = new Array(numarr.length / 4);
      for (let cursor = 0, idx2 = 0; cursor < numarr.length; cursor += 4, idx2++) {
        arr[idx2] = numarr[cursor] << 24 | numarr[cursor + 1] << 16 | numarr[cursor + 2] << 8 | numarr[cursor + 3];
      }
      return arr;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/decrypt.js
var require_decrypt = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/decrypt.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(str) {
      const [data1, data2, data3, data4, data5, data6] = gv3.decryptKeys;
      const ans = [];
      for (let i = 0; i < str.length; i += 4) {
        let [one, two, three, four] = [0, 1, 2, 3].map((it) => {
          if (i + it >= str.length) return void 0;
          return str[i + it].charCodeAt();
        });
        two !== void 0 && ans.push(data1[one] | data2[two]);
        three !== void 0 && ans.push(data3[two] | data4[three]);
        four !== void 0 && ans.push(data5[three] | data6[four]);
      }
      return ans;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/modeEncrypt.js
var require_modeEncrypt = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/modeEncrypt.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var numarrAddTime = require_numarrAddTime();
    var combine4 = require_combine4();
    var numToNumarr4 = require_numToNumarr4();
    var _zip = require("lodash/zip");
    var decrypt = require_decrypt();
    function encode(cfg, val, idx2, cfgnum) {
      const list = cfg[idx2];
      const arr = [0, 0, 0, 0];
      let one = val[0] ^ list[0], two = val[idx2 ? 3 : 1] ^ list[1], three = val[2] ^ list[2], four = val[idx2 ? 1 : 3] ^ list[3], cursor = 4;
      for (let i = 0; i < list.length / 4 - 2; i++) {
        const none = cfgnum[0][one >>> 24] ^ cfgnum[1][two >> 16 & 255] ^ cfgnum[2][three >> 8 & 255] ^ cfgnum[3][four & 255] ^ list[cursor];
        const ntwo = cfgnum[0][two >>> 24] ^ cfgnum[1][three >> 16 & 255] ^ cfgnum[2][four >> 8 & 255] ^ cfgnum[3][one & 255] ^ list[cursor + 1];
        const nthree = cfgnum[0][three >>> 24] ^ cfgnum[1][four >> 16 & 255] ^ cfgnum[2][one >> 8 & 255] ^ cfgnum[3][two & 255] ^ list[cursor + 2];
        four = cfgnum[0][four >>> 24] ^ cfgnum[1][one >> 16 & 255] ^ cfgnum[2][two >> 8 & 255] ^ cfgnum[3][three & 255] ^ list[cursor + 3];
        cursor += 4;
        [one, two, three] = [none, ntwo, nthree];
      }
      for (let i = 0; i < 4; i++) {
        arr[idx2 ? 3 & -i : i] = cfgnum[4][one >>> 24] << 24 ^ cfgnum[4][two >> 16 & 255] << 16 ^ cfgnum[4][three >> 8 & 255] << 8 ^ cfgnum[4][four & 255] ^ list[cursor++];
        [one, two, three, four] = [two, three, four, one];
      }
      return arr;
    }
    function getCfg(numarr) {
      const ret2 = combine4(numarr.length % 16 !== 0 ? numarrAddTime.reverse(numarr)[0] : numarr);
      const cfgnum_0_4 = gv3.cfgnum[0][4];
      const len = ret2.length;
      const arr = [];
      let i, j, temp;
      for (i = len, j = 1; i < 4 * len + 28; i++) {
        temp = ret2[i - 1];
        if (i % len === 0 || len === 8 && i % len === 4) {
          temp = cfgnum_0_4[temp >>> 24] << 24 ^ cfgnum_0_4[temp >> 16 & 255] << 16 ^ cfgnum_0_4[temp >> 8 & 255] << 8 ^ cfgnum_0_4[temp & 255];
          if (i % len === 0) {
            temp = temp << 8 ^ temp >>> 24 ^ j << 24;
            j = j << 1 ^ (j >> 7) * 283;
          }
        }
        ret2[i] = ret2[i - len] ^ temp;
      }
      for (j = 0; i; j++, i--) {
        temp = ret2[j & 3 ? i : i - 4];
        if (i <= 4 || j < 4) {
          arr[j] = temp;
        } else {
          arr[j] = gv3.cfgnum[1][0][cfgnum_0_4[temp >>> 24]] ^ gv3.cfgnum[1][1][cfgnum_0_4[temp >> 16 & 255]] ^ gv3.cfgnum[1][2][cfgnum_0_4[temp >> 8 & 255]] ^ gv3.cfgnum[1][3][cfgnum_0_4[temp & 255]];
        }
      }
      return [ret2, arr];
    }
    function encryptMode1(valarr, keyarr, flag = 1, random) {
      const cfg = getCfg(keyarr);
      var _$iv2, _$j7, _$kb, _$ka, _$dV, _$du, _$jb;
      const max = Math.floor(valarr.length / 16) + 1;
      let ans = [], arr;
      const fill = 16 - valarr.length % 16;
      if (flag) {
        ans = arr = new Array(4).fill(4294967295).map((it) => Math.floor((random || Math.random()) * it));
      }
      const copyarr = numToNumarr4.reverse_sign([...valarr, ...new Array(fill).fill(fill)]);
      for (let i = 0; i < max; ) {
        let current = copyarr.slice(i << 2, ++i << 2);
        if (arr) {
          current = [0, 1, 2, 3].map((it) => current[it] ^ arr[it]);
        }
        arr = encode(cfg, current, 0, gv3.cfgnum[0]);
        for (let j = 0; j < arr.length; j++) {
          ans.push(arr[j]);
        }
      }
      return numToNumarr4(ans);
    }
    function encryptMode2(valarr, keyarr, flag = 1) {
      const cfg = getCfg(keyarr);
      const arr = [];
      let arrcom = combine4(valarr);
      let arrsub = [];
      if (flag) {
        arrsub = arrcom.slice(0, 4);
        arrcom = arrcom.slice(4);
      }
      for (let i = 0; i < arrcom.length / 4; ) {
        const next = arrcom.slice(i << 2, ++i << 2);
        let val = encode(cfg, next, 1, gv3.cfgnum[1]);
        if (arrsub.length) {
          val = _zip(val, arrsub).map(([a, b]) => a ^ b);
        }
        for (let j = 0; j < val.length; j++) {
          arr.push(val[j]);
        }
        arrsub = next;
      }
      const ret2 = arr.reduce((ans, it) => [...ans, ...numToNumarr4(it)], []);
      return ret2.slice(0, ret2.length - ret2[ret2.length - 1]);
    }
    module2.exports = {
      encryptMode1,
      encryptMode2
    };
  }
});

// ../../misc/rs-reverse/utils/monitor.js
var require_monitor = __commonJS({
  "../../misc/rs-reverse/utils/monitor.js"(exports2, module2) {
    var logger2 = require_logger();
    module2.exports = function monitor2(tar, name, config = {}) {
      const {
        getLog,
        // 开启get日志
        setLog,
        // 开启set日志
        getKeys = [],
        // 触发get的debugger的键集合
        setKeys = [],
        // 触发set的debugger的键集合
        keys = [],
        // 触发debugger的键集合
        getCb,
        // get的回调，设置的debugger更友好
        setCb,
        // set的回调，设置的debugger更友好
        cb,
        // 回调，设置的debugger更友好
        parse = (key2, val) => val
      } = config;
      return new Proxy(tar, {
        get: function(target, property, receiver) {
          getLog && logger2.trace(`${name} Getting ${property}`);
          if (getKeys.includes(property) || keys.includes(property)) debugger;
          (getCb || cb)?.(property);
          return Reflect.get(target, property, receiver);
        },
        set: function(target, property, value, receiver) {
          setLog && logger2.trace(`${name} Setting ${property} to ${value}`);
          if (getKeys.includes(property) || keys.includes(property)) debugger;
          (setCb || cb)?.(property, value);
          return Reflect.set(target, property, parse(property, value), receiver);
        }
      });
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/task/index.js
var require_task = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/task/index.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = {
      "0>one>21": (num) => {
        return Math.abs(num) % 8;
      },
      "0>one>71>one>4>two>2": () => {
        return 102;
      },
      "0>one>71>one>4>two>12": () => {
        return 102;
      },
      "0>one>71>one>4>two>4": () => {
        return 224;
      },
      "0>one>71>one>4>two>14": () => {
        return 225;
      }
    };
  }
});

// ../../misc/rs-reverse/utils/error.js
var require_error = __commonJS({
  "../../misc/rs-reverse/utils/error.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var logger2 = require_logger();
    var errorMap = {
      9999: "\u672A\u77E5\u62A5\u9519!",
      1e3: "\u89E3\u7801cd\u503C\u53D1\u73B0\u672A\u5B9A\u4E49\u4EFB\u52A1\u65B9\u6CD5"
    };
    module2.exports = function(type, data2 = {}) {
      Object.assign(data2, gv3._getAttr("_ts"));
      data2.errType = type;
      logger2.fatal(`(${type})\u7A0B\u5E8F\u51FA\u9519\u5566\uFF0C\u8BF7\u5C06\u8BE5\u6BB5\u62A5\u9519\u6587\u672C\u8D34\u5230issue\u4E2D\uFF1A${JSON.stringify(data2)}`);
      throw new Error(errorMap[type] || type);
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/runTask.js
var require_runTask = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/runTask.js"(exports, module) {
    var gv = require_globalVarible();
    var monitor = require_monitor();
    var logger = require_logger();
    var custask = require_task();
    var error = require_error();
    function runTaskByUid(uid, ...params) {
      const tasks = gv.r2mka(uid);
      if (!tasks || tasks.length !== 1) throw new Error(`\u5F53\u524D\u4EFB\u52A1${uid}\u672A\u627E\u5230\u6216\u8005\u4E0D\u552F\u4E00\uFF0C\u8BF7\u68C0\u67E5\uFF01`);
      return runTask(tasks.pop(), ...params);
    }
    function runTask(task2, args2, allowTask) {
      if (typeof task2 === "string") task2 = gv.r2mka(task2);
      if (!task2) throw new Error("\u4EFB\u52A1\u672A\u627E\u5230");
      logger.debug(`${task2.key}\u6267\u884C\u5F00\u59CB!`);
      try {
        const global_res2 = new Proxy({}, {
          get(target, property, receiver) {
            logger.debug(`global_res \u83B7\u53D6\u4E0B\u6807\uFF1A ${property}`);
            return gv.cp2;
          }
        });
        const loop_res2 = new Proxy([], {
          get(target, key2, receiver) {
            const child = gv.r2mka().child_one;
            if (Number(key2) < child.length) {
              const current = child[key2];
              if (!key2) return current;
              return (...params) => {
                const taskKey = current.key.replace(/-\d+$/, "");
                if (custask[taskKey]) {
                  return custask[taskKey](...params);
                }
                if (allowTask && !allowTask[key2]) {
                  error("\u5F53\u524D\u4EFB\u52A1\u672A\u5728\u5141\u8BB8\u5217\u8868\uFF01", { key: current.key });
                }
                return dynamicExec(current, 0, params, loop_res2, global_res2);
              };
            }
            if (gv.config.offsetConst[key2]) return gv.config.offsetConst[key2];
            if (task2.uid === "U14124020") {
              const idx2 = parseInt(key2);
              Object.assign(gv.config.offsetConst, { [idx2]: 3, [idx2 + 1]: 51, [idx2 + 2]: 153 });
              return gv.config.offsetConst[key2];
            }
            error(`loop_res\u53D6\u503C\u672A\u627E\u5230: ${key2}`, { key: key2 });
          }
        });
        return dynamicExec(task2, 0, args2, loop_res2, global_res2);
      } catch (err) {
        logger.error(String(err));
        throw err;
      } finally {
        logger.debug(`${task2.key}\u6267\u884C\u7ED3\u675F!`);
      }
    }
    function taskFactory(task2, args2) {
      return (...params) => {
        const taskKey = task2.key.replace(/-\d+$/, "");
        if (custask[taskKey]) return custask[taskKey](...params);
        return module.exports(task2, params);
      };
    }
    function getParentSubTask(task2, loopRes) {
      const subTask = [];
      while (task2 && task2.isReset === 0 && task2.key !== "0-0") {
        subTask.push(["window", "args", ...task2.child_one.slice(2).map((it) => taskFactory(it))]);
        task2 = task2.parent;
      }
      return [loopRes, ...subTask.reverse()];
    }
    function dynamicExec(taskItem, start = 0, args = [], loop_res = {}, global_res = {}) {
      const codemap = gv.config.codemap;
      const { key, taskarr: task } = taskItem;
      args = monitor(args, `${key}_args`, { getLog: true, setLog: true });
      loop_res = monitor(loop_res, `${key}_loop_res`, { getLog: true, setLog: true });
      global_res = monitor(global_res, `${key}_global_res`, { getLog: true, setLog: true });
      logger.debug(`\u52A8\u6001\u4EE3\u7801\u8FD0\u884C\uFF0C\u4EFB\u52A1\u5217\u8868\uFF1A${key}, \u8D77\u70B9\uFF1A${start}\uFF0C\u957F\u5EA6\uFF1A${task.length}`);
      const data = [];
      const ret = [];
      ret[0] = args;
      ret[2] = ["window", args];
      ret[3] = getParentSubTask(taskItem.parent, loop_res);
      const taskItemProxy = new Proxy({}, {
        get(target, property, receiver) {
          const idx2 = codemap.taskAttr.indexOf(property);
          if (idx2 === -1) debugger;
          const name = ["lens", "isReset", "taskarr", "child_one", "child_two"][idx2];
          if (!name) debugger;
          return taskItem[name];
        }
      });
      const vars = [
        `${codemap.params[0]} = taskItemProxy`,
        `${codemap.params[1]} = start`,
        `${codemap.params[2]} = task.length`,
        `${codemap.params[3]} = ret`,
        // 任务工厂函数
        `${codemap.taskFactory} = taskFactory`,
        `${codemap.keyname} = gv.ts.cp[1]`,
        // 任务列表
        `${codemap.taskarr} = task`,
        // 数据数组
        `${codemap.dataKey} = data`,
        // 数据数组游标
        `${codemap.dataIdx} = 0`,
        `${codemap.ret0} = ret[0]`,
        `${codemap.ret1} = ret[1]`,
        `${codemap.ret2} = ret[2]`,
        `${codemap.ret3} = ret[3]`,
        // 全局资源
        `${codemap.globalRes} = global_res`,
        // 本地资源
        `${codemap.loopRes} = loop_res`,
        `${codemap.forcur} = start`,
        `${codemap.formax} = task.length`,
        ...codemap.varible
      ].join(", ");
      eval(`var ${vars};${codemap.commonFunc}`);
      for (let t_cursor = start, idx = 0; t_cursor < task.length; t_cursor++) {
        idx++;
        if (typeof codemap[task[t_cursor]] !== "string") {
          logger.error(`codemap\u4E2D\u4E0B\u6807${task[t_cursor]}\u4E0D\u5B58\u5728\u503C!`);
        } else {
          logger.debug(`(${key}, ${idx}, ${task[t_cursor]})\u6267\u884C\u4EE3\u7801\uFF1A${codemap[task[t_cursor]]}`);
          eval(`${codemap.forcur}=t_cursor`);
          codemap[task[t_cursor]].split(";").map((it) => it.trim()).forEach((c) => {
            try {
              eval(c);
            } catch (err) {
              logger.error(`\u4EE3\u7801: ${c} \u6267\u884C\u5931\u8D25\uFF0C\u5F53\u524D\u4EFB\u52A1\uFF1A${key}`);
              debugger;
              throw err;
            }
          });
          eval(`t_cursor=${codemap.forcur}`);
        }
      }
      return ret[5];
    }
    module.exports = { runTask, runTaskByUid };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/getLens.js
var require_getLens = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/getLens.js"(exports2, module2) {
    module2.exports = function getLens(numarr, idx2) {
      const item = numarr[idx2++];
      let lens;
      if ((item & 128) === 0) {
        lens = item;
      } else if ((item & 192) == 128) {
        lens = (item & 63) << 8 | numarr[idx2++];
      } else if ((item & 224) == 192) {
        lens = (item & 31) << 16 | numarr[idx2++] << 8 | numarr[idx2++];
      } else if ((item & 240) == 224) {
        lens = (item & 15) << 24 | numarr[idx2++] << 16 | numarr[idx2++] << 8 | numarr[idx2++];
      } else if ((item & 248) == 240) {
        lens = (numarr[idx2++] << 24 | numarr[idx2++] << 16 | numarr[idx2++] << 8 | numarr[idx2++]) >>> 0;
      } else {
        lens = item;
      }
      return [lens, idx2];
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/main.js
var require_main = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/main.js"(exports2, module2) {
    module2.exports = function(str) {
      if (!str) return [];
      const splitStr = String.fromCharCode(96);
      const ans = [];
      const firstCode = str.charCodeAt(0) - 97;
      for (let idx2 = 1; idx2 < str.length; ++idx2) {
        let curr = str.charCodeAt(idx2);
        if (curr >= 40 && curr < 92) {
          curr += firstCode;
          if (curr >= 92) curr -= 52;
        } else if (curr >= 97 && curr < 127) {
          curr += firstCode;
          if (curr >= 127) curr -= 30;
        }
        ans[idx2 - 1] = String.fromCharCode(curr);
      }
      return ans.join("").split(splitStr);
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/hexnum.js
var require_hexnum = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/hexnum.js"(exports2, module2) {
    module2.exports = function(str) {
      const arr = [];
      for (let i = 0; i < str.length; i += 2) {
        arr.push(parseInt(str.substr(i, 2), 16));
      }
      return String.fromCharCode(...arr);
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/bitwiseTwoNumarr.js
var require_bitwiseTwoNumarr = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/bitwiseTwoNumarr.js"(exports2, module2) {
    var combine4 = require_combine4();
    var gv3 = require_globalVarible();
    module2.exports = function(numarr1, numarr2) {
      const arr = new Array(numarr1.length - 8);
      const comb1 = combine4(numarr1);
      const comb2 = combine4(numarr2);
      let first = comb1[0];
      let second = comb1[1];
      let current, next, temp;
      let cursor = 0;
      for (let idx2 = 2; idx2 < comb1.length - 1; cursor += 8, idx2 += 2) {
        current = comb1[idx2];
        next = comb1[idx2 + 1];
        temp = 3337565984;
        for (let i = 0; i < 32; ++i) {
          next = next - ((current << 4 ^ current >> 5 & 134217727) + current ^ temp + comb2[temp >> 11 & 2097151 & 3]) & 4294967295;
          temp = temp - 2654435769 & 4294967295;
          current = current - ((next << 4 ^ next >> 5 & 134217727) + next ^ temp + comb2[temp & 3]) & 4294967295;
        }
        first = current ^ first;
        second = next ^ second;
        arr[cursor] = first >> 24 & 255;
        arr[cursor + 1] = first >> 16 & 255;
        arr[cursor + 2] = first >> 8 & 255;
        arr[cursor + 3] = first & 255;
        arr[cursor + 4] = second >> 24 & 255;
        arr[cursor + 5] = second >> 16 & 255;
        arr[cursor + 6] = second >> 8 & 255;
        arr[cursor + 7] = second & 255;
        first = comb1[idx2];
        second = comb1[idx2 + 1];
      }
      arr.splice(cursor - arr[cursor - 1], arr[cursor - 1]);
      return arr;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/extrace.js
var require_extrace = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/extrace.js"(exports2, module2) {
    var getLens = require_getLens();
    module2.exports = function(numarr) {
      const arr = [];
      for (let i = 1; i < numarr.length; i++) {
        const len = getLens(numarr, i)[0];
        if (len === 0) {
          arr.push([]);
        } else {
          arr.push(numarr.slice(i + 1, i + 1 + len));
          i += len;
        }
      }
      return arr;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/ascii2string.js
var require_ascii2string = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/ascii2string.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(numarr, start2 = 0, end = numarr.length) {
      const arr = new Array(Math.ceil(numarr.length / 40960));
      let idx2 = 0;
      while (start2 < end - 40960) {
        arr[idx2++] = String.fromCharCode(...numarr.slice(start2, start2 += 40960));
      }
      if (start2 < end) {
        arr[idx2++] = String.fromCharCode(...numarr.slice(start2, end));
      }
      return arr.join("");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/decode.js
var require_decode = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/decode.js"(exports2, module2) {
    var ascii2string = require_ascii2string();
    var gv3 = require_globalVarible();
    function trans(numarr) {
      const ans = [];
      const mark = "?".charCodeAt();
      for (var idx2 = 0; idx2 < numarr.length; idx2++) {
        const num = numarr[idx2];
        let val;
        if (num < 128) {
          val = num;
        } else if (num < 192) {
          val = mark;
        } else if (num < 224) {
          val = (num & 63) << 6 | numarr[idx2 + 1] & 63;
          idx2++;
        } else if (num < 240) {
          val = (num & 15) << 12 | (numarr[idx2 + 1] & 63) << 6 | numarr[idx2 + 2] & 63;
          idx2 += 2;
        } else if (num < 248) {
          val = (num & 7) << 18 | (numarr[idx2 + 1] & 63) << 12 | (numarr[idx2 + 2] & 63) << 6 | numarr[idx2 + 3] & 63;
          idx2 += 3;
        } else if (num < 252) {
          val = mark;
          idx2 += 4;
        } else if (num < 254) {
          val = mark;
          idx2 += 5;
        } else {
          val = mark;
        }
        if (val > 65535) {
          val -= 65536;
          ans.push((val >> 10) + 55296, val % 1024 + 56320);
        } else {
          ans.push(val);
        }
      }
      return ans;
    }
    module2.exports = function(numarr) {
      return ascii2string(trans(numarr));
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/uuid.js
var require_uuid = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/uuid.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    function str2code(str) {
      str = unescape(encodeURIComponent(str));
      return str.split("").map((it) => it.charCodeAt());
    }
    module2.exports = function(numarr) {
      if (typeof numarr === "string") numarr = str2code(numarr);
      let val = 0 ^ -1;
      for (let i = 0; i < numarr.length; ) {
        val = val >>> 8 ^ gv3.bignum[(val ^ numarr[i++]) & 255];
      }
      return (val ^ -1) >>> 0;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numToNumarr2.js
var require_numToNumarr2 = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numToNumarr2.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(num) {
      if (typeof num !== "number" || num < 0) {
        num = 0;
      } else if (num > 65535) {
        num = 65535;
      }
      return [
        num >> 8,
        num & 255
      ];
    };
    module2.exports.reverse = function(numarr) {
      if (!Array.isArray(numarr) || numarr.length !== 2) {
        throw new Error("numToNumarr2.reverse\u8C03\u7528\u9519\u8BEF\uFF0C\u8BF7\u68C0\u67E5\u5165\u53C2");
      }
      return numarr[0] << 8 | numarr[1];
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numToNumarr8.js
var require_numToNumarr8 = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numToNumarr8.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(num) {
      if (typeof num !== "number" || num < 0) num = 0;
      const one = num / 4294967296;
      const two = num % 4294967296;
      return [
        one >> 24 & 255,
        one >> 16 & 255,
        one >> 8 & 255,
        one & 255,
        two >> 24 & 255,
        two >> 16 & 255,
        two >> 8 & 255,
        two & 255
      ];
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/string2ascii.js
var require_string2ascii = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/string2ascii.js"(exports2, module2) {
    module2.exports = (str) => {
      return str.split("").map((it) => it.charCodeAt());
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/getFixedNumber.js
var require_getFixedNumber = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/getFixedNumber.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    function nummod(num) {
      return Math.abs(num) % 8;
    }
    function one(arr) {
      if (arr[nummod(3, 8)]) {
        if (6) {
          arr[nummod(5, 8)] = 3;
        }
      }
      arr[nummod(4 - 2, 8)] = 1;
      arr[0] = 6;
      arr[4] = 3 + 1;
    }
    function two(arr) {
      if (3 + 1) {
        arr[4] = 2;
      }
      arr[4] = arr[nummod(3, 8)];
      if (arr[nummod(7, 8)]) {
        if (2) {
          arr[0] = 6;
        }
      }
      arr[4] = arr[nummod(3, 8)];
      if (7 + 5) {
        arr[0] = 6;
      }
      arr[0] = arr[nummod(7, 8)];
    }
    function three(arr) {
      arr[nummod(3, 8)] = arr[nummod(6, 8)];
      arr[4] = 2;
      arr[0] = 6;
    }
    function four(arr) {
      if (2) {
        arr[0] = 6;
      }
      arr[0] = 6;
      arr[4] = arr[nummod(3, 8)];
      if (7 + 5) {
        arr[0] = 6;
      }
      arr[0] = 7 + 5;
      arr[0] = 6;
    }
    function five(arr) {
      if (arr[nummod(3, 8)]) {
        if (6) {
          arr[nummod(5, 8)] = 3;
        }
      }
      arr[4] = 2;
      arr[0] = 7 + 5;
      arr[0] = 6;
      arr[4] = arr[nummod(3, 8)];
      if (7 + 5) {
        arr[0] = 6;
      }
    }
    function six(arr) {
      if (arr[nummod(7, 8)]) {
        if (2) {
          arr[nummod(1, 8)] = 7;
        }
      }
      arr[nummod(0 - 6, 8)] = arr[nummod(2, 8)];
      arr[0] = 7 + 5;
      arr[0] = 6;
      arr[4] = 3 + 1;
      arr[4] = 3 + 1;
    }
    module2.exports = () => {
      const arr = [0, 1, 2, 3, 4, 5, 6, 7];
      [one, two, three, four, five, six].forEach((func) => func(arr));
      const sum = arr.reduce((ans, it, idx2) => {
        ans[idx2 % 2] += it;
        return ans;
      }, [0, 0]);
      return sum[0] & 255 | (sum[1] & 255) << 8;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numarrEncrypt.js
var require_numarrEncrypt = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numarrEncrypt.js"(exports2, module2) {
    function getTree() {
      let arr = [];
      for (let i = 1; i < 255; i++) {
        arr.push({
          total: 1,
          idx: i
        });
      }
      arr.push(
        {
          total: 6,
          idx: 255
        },
        {
          total: 45,
          idx: 0
        }
      );
      function parse(item) {
        for (let i = 0; i < arr.length; i++) {
          if (item.total <= arr[i].total) {
            arr.splice(i, 0, item);
            return;
          }
        }
        arr.push(item);
      }
      while (arr.length > 1) {
        const [one, two] = arr.slice(0, 2);
        arr = arr.slice(2);
        parse({
          total: one.total + two.total,
          first: one,
          second: two
        });
      }
      return arr[0];
    }
    function getKey(arr) {
      for (let idx2 in arr) {
        if (arr[idx2].val >= 8) {
          return arr[idx2].key >> arr[idx2].val - 8;
        }
      }
    }
    function getEncryptConfig(tree, config = { key: 0, val: 0 }, arr = []) {
      if (tree.idx === void 0) {
        getEncryptConfig(tree.first, {
          key: config.key << 1,
          val: config.val + 1
        }, arr);
        getEncryptConfig(tree.second, {
          key: (config.key << 1) + 1,
          val: config.val + 1
        }, arr);
      } else {
        arr[tree.idx] = config;
      }
      return [arr, getKey(arr)];
    }
    var encryptConfig = void 0;
    module2.exports = function(numarr) {
      if (!encryptConfig) encryptConfig = getEncryptConfig(getTree());
      const ans = [];
      const len = numarr.length;
      let one = 0, two = 0;
      for (let i = 0; i < len; i++) {
        const cfg = encryptConfig[0][numarr[i]];
        one = one << cfg.val | cfg.key;
        two += cfg.val;
        while (two >= 8) {
          ans.push(one >> two - 8);
          one &= ~(255 << two - 8);
          two -= 8;
        }
      }
      if (two > 0) {
        ans.push(one << 8 - two | encryptConfig[1] >> two);
      }
      return ans;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numarr2string.js
var require_numarr2string = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numarr2string.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var string2ascii = require_string2ascii();
    module2.exports = function(numarr, keys) {
      if (typeof numarr === "string") {
        numarr = string2ascii(numarr);
      }
      keys = keys || gv3.basestr.split("");
      let idx2 = 0;
      const ans = [];
      while (idx2 < numarr.length - 2) {
        const [one, two, three] = [numarr[idx2], numarr[idx2 + 1], numarr[idx2 + 2]];
        idx2 += 3;
        ans.push(
          keys[one >> 2],
          keys[(one & 3) << 4 | two >> 4],
          keys[(two & 15) << 2 | three >> 6],
          keys[three & 63]
        );
      }
      if (idx2 < numarr.length) {
        ans.push(
          keys[numarr[idx2] >> 2],
          keys[(numarr[idx2 + 1] & 3) << 4 | numarr[idx2 + 1] >> 4]
        );
        if (numarr[idx2 + 1] !== void 0) {
          ans.push(keys[(numarr[idx2 + 1] & 15) << 2]);
        }
      }
      return ans.join("");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numarrJoin.js
var require_numarrJoin = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numarrJoin.js"(exports2, module2) {
    module2.exports = function(...numarrs) {
      return numarrs.reduce((ans, it) => {
        if (it === void 0 || it === null) return ans;
        if (ans.length === 0) return Array.isArray(it) ? it : [it];
        if (!Array.isArray(it)) return [...ans, it];
        return [...ans, it.length, ...it];
      }, []);
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/numarrAlterByNumber.js
var require_numarrAlterByNumber = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/numarrAlterByNumber.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function(numarr, start2, num = 0) {
      if (typeof num !== "number") num = 0;
      numarr[start2] = num >> 24 & 255;
      numarr[start2 + 1] = num >> 16 & 255;
      numarr[start2 + 2] = num >> 8 & 255;
      numarr[start2 + 3] = num & 255;
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/fixedValue20.js
var require_fixedValue20 = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/fixedValue20.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    module2.exports = function() {
      const values = [
        103,
        0,
        102,
        203,
        224,
        181,
        108,
        240,
        101,
        126,
        103,
        11,
        102,
        203,
        225,
        181,
        208,
        180,
        100,
        127
      ];
      const keys = [29, 30, 31, 32];
      const tasks = gv3.r2mka("U250200532");
      for (let task2 of tasks) {
        const maps = values.reduce((ans, value, idx2) => {
          ans[gv3.ts.cp[1][task2.taskori[idx2 * 7 + 6]]] = value;
          return ans;
        }, {});
        const data2 = keys.map((it) => maps[gv3.utils.ascii2string(gv3.keys[it])]).filter((it) => it !== void 0);
        if (data2.length === keys.length) return data2;
      }
      throw new Error("4\u4F4D\u8BA1\u7B97\u6570\u672A\u627E\u5230\uFF0C\u8BF7\u68C0\u67E5\uFF01");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/common/index.js
var require_common = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/common/index.js"(exports2, module2) {
    module2.exports = {
      ...require_random(),
      ...require_tools(),
      ...require_swap(),
      ...require_modeEncrypt(),
      ...require_runTask(),
      getLens: require_getLens(),
      main: require_main(),
      hexnum: require_hexnum(),
      combine4: require_combine4(),
      bitwiseTwoNumarr: require_bitwiseTwoNumarr(),
      decrypt: require_decrypt(),
      extrace: require_extrace(),
      decode: require_decode(),
      uuid: require_uuid(),
      numToNumarr2: require_numToNumarr2(),
      numToNumarr4: require_numToNumarr4(),
      numToNumarr8: require_numToNumarr8(),
      string2ascii: require_string2ascii(),
      ascii2string: require_ascii2string(),
      getFixedNumber: require_getFixedNumber(),
      numarrAddTime: require_numarrAddTime(),
      numarrEncrypt: require_numarrEncrypt(),
      numarr2string: require_numarr2string(),
      numarrJoin: require_numarrJoin(),
      numarrAlterByNumber: require_numarrAlterByNumber(),
      fixedValue20: require_fixedValue20()
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/r2mka.js
var require_r2mka = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/r2mka.js"(exports2) {
    var gv3 = require_globalVarible();
    var logger2 = require_logger();
    function gtHandler(str, curr) {
      function oper(step = 1) {
        curr += step;
      }
      return {
        getCurr: function() {
          return curr;
        },
        getCode: function() {
          const code = str.charCodeAt(curr);
          oper();
          return code;
        },
        getLine: function() {
          const end = this.getCode();
          if (end === 0) return "";
          const ans = str.substr(curr, end);
          oper(end);
          return ans;
        },
        getList: function() {
          const ans = this.getLine();
          if (!ans) return [];
          return ans.split(String.fromCharCode(255));
        }
      };
    }
    var parse = /* @__PURE__ */ (() => {
      let count = 0;
      const valMap = {};
      const uids = [];
      const checkUid = (uid, key2) => {
        if (uids.includes(uid)) {
        } else {
          uids.push(uid);
        }
        return uid;
      };
      return function(val, deep = 0, deeps = [0], parent = null) {
        const str = val.taskstr;
        val.parent = parent;
        val.taskstr = str;
        val.val = {};
        if (!str) {
          val.taskarr = [];
        } else {
          val.taskarr = str.split("").map((it) => it.charCodeAt());
        }
        val.taskori = [...val.taskarr];
        val.key = `${deeps.join(">")}-${count++}`;
        valMap[val.key] = val;
        const uid = [deep, val.lens, val.isReset, val.taskarr.length, val.child_one.length, val.child_two.length].join("-");
        val.uid = checkUid("U" + gv3.utils.string2ascii(gv3.utils.hexnum(uid)).join(""), val.key);
        if (!valMap[val.uid]) valMap[val.uid] = [];
        valMap[val.uid].push(val);
        val.child_one.map((it, idx2) => {
          if (it) {
            parse(it, deep + 1, [...deeps, "one", idx2], val);
          }
        });
        val.child_two.map((it, idx2) => {
          if (it) {
            parse(it, deep + 1, [...deeps, "two", idx2], val);
          }
        });
        return (key2) => {
          if (!key2) return val;
          return valMap[key2];
        };
      };
    })();
    exports2.parse = function(str) {
      const r2mka_len = "r2mka".length;
      const flag = str.charAt(r2mka_len) === "1";
      const gt = gtHandler(str, r2mka_len + 1);
      function deepParse() {
        const ans = {
          lens: gt.getCode(),
          // 当isReset为否时或者循环开始入口，设置入参数组的长度
          isReset: gt.getCode(),
          // 标志位，标记是否重置循环参数
          taskstr: gt.getLine()
          // 循环的下标取值来源
        };
        let curr = gt.getCode();
        ans.child_one = new Array(curr + 2);
        for (let i = 0; i < curr; i++) {
          ans.child_one[i + 2] = deepParse();
        }
        curr = gt.getCode();
        ans.child_two = new Array(curr);
        for (let i = 0; i < curr; i++) {
          ans.child_two[i] = deepParse();
        }
        return ans;
      }
      gt.getList().concat(gt.getList());
      const windowIdx = gt.getCode();
      const resourceIdx = gt.getCode();
      return parse(deepParse());
    };
    exports2.init = function(r2mkaText) {
      gv3._setAttr("r2mka", exports2.parse(r2mkaText));
      logger2.debug("\u5934r2mka\u6807\u8BC6\u5B57\u7B26\u4E32\u5B8C\u6210\u89E3\u6790!");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/tscp.js
var require_tscp = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/tscp.js"(exports2) {
    var gv3 = require_globalVarible();
    var parse = require_main();
    var logger2 = require_logger();
    exports2.init = function(coder) {
      gv3._setAttr("cp0", parse(coder.$_ts.cp[0]));
      gv3._setAttr("cp2", parse(coder.$_ts.cp[2]).map(Number));
      gv3._setAttr("cp6", parse(coder.$_ts.cp[6]));
      logger2.debug("$_ts.cp\u5B8C\u6210\u89E3\u6790!");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/constData.js
var require_constData = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/constData.js"(exports2) {
    var gv3 = require_globalVarible();
    function makeCfgnum() {
      const arr1 = [[], [], [], [], []];
      const arr2 = [[], [], [], [], []];
      const arr1_4 = arr1[4];
      const arr2_4 = arr2[4];
      const one = [];
      const two = [];
      let i, j, temp;
      for (i = 0; i < 256; i++) {
        two[(one[i] = i << 1 ^ (i >> 7) * 283) ^ i] = i;
      }
      for (i = j = 0; !arr1_4[i]; i ^= one[i] || 1, j = two[j] || 1) {
        temp = j ^ j << 1 ^ j << 2 ^ j << 3 ^ j << 4;
        temp = temp >> 8 ^ temp & 255 ^ 99;
        arr1_4[i] = temp;
        arr2_4[temp] = i;
      }
      for (i = 0; i < 256; i++) {
        arr2_4[arr1_4[i]] = i;
      }
      for (i = 0; i < 256; i++) {
        let ele1 = one[one[one[i]]] * 16843009 ^ one[one[i]] * 65537 ^ one[i] * 257 ^ i * 16843008;
        let ele2 = one[arr1_4[i]] * 257 ^ arr1_4[i] * 16843008;
        for (j = 0; j < 4; j++) {
          arr1[j][i] = ele2 = ele2 << 24 ^ ele2 >>> 8;
          arr2[j][arr1_4[i]] = ele1 = ele1 << 24 ^ ele1 >>> 8;
        }
      }
      for (i = 0; i < 5; i++) {
        arr1[i] = arr1[i].slice(0);
        arr2[i] = arr2[i].slice(0);
      }
      return [arr1, arr2];
    }
    function makeBignum() {
      const arr = [];
      for (let i = 0; i < 256; i++) {
        let item = i;
        for (_$iv = 0; _$iv < 8; _$iv++) {
          item = item & 1 ? 3988292384 ^ item >>> 1 : item >>> 1;
        }
        arr[i] = item;
      }
      return arr;
    }
    function makeDecryptKeys() {
      return gv3.basestr.split("").reduce((ans, key2, idx2) => {
        const code = key2.charCodeAt();
        ans[0][code] = idx2 << 2;
        ans[1][code] = idx2 >> 4;
        ans[2][code] = (idx2 & 15) << 4;
        ans[3][code] = idx2 >> 2;
        ans[4][code] = (idx2 & 3) << 6;
        ans[5][code] = idx2;
        return ans;
      }, [{}, {}, {}, {}, {}, { ...new Array(255 + 1).fill(-1) }]);
    }
    exports2.init = function() {
      gv3._setAttr("bignum", makeBignum());
      gv3._setAttr("cfgnum", makeCfgnum());
      gv3._setAttr("decryptKeys", makeDecryptKeys());
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/tscd.js
var require_tscd = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/tscd.js"(exports2) {
    var gv3 = require_globalVarible();
    var decrypt = require_decrypt();
    var logger2 = require_logger();
    var numToNumarr4 = require_numToNumarr4();
    var { runTaskByUid: runTaskByUid2 } = require_runTask();
    var custask2 = require_task();
    var error2 = require_error();
    var getLens = require_getLens();
    function getValMaps() {
      let uid = gv3.ts.cp[3];
      const ans = [];
      for (let i = 0; i < 4; i++) {
        uid = 15679 * (uid & 65535) + 2531011;
        ans.push(uid);
      }
      return numToNumarr4(ans);
    }
    function parse(arr) {
      const len = arr.length;
      const valMap = getValMaps();
      let idx2 = 4;
      do {
        idx2 += 16;
        const mod = idx2 % (len - idx2 > 16 ? 16 : len - idx2);
        if (mod + idx2 < arr.length) {
          arr[mod + idx2] ^= valMap[mod];
        }
      } while (idx2 < len);
      return arr;
    }
    function getTaskarr(arr, idx2, ans = {}) {
      if (idx2 >= arr.length) return;
      const start2 = idx2 + 1;
      const end = start2 + arr[idx2];
      const key2 = arr[idx2 - 2];
      ans[key2] = gv3.r2mka().child_one[key2].taskarr = arr.slice(start2, end);
      getTaskarr(arr, end + 2, ans);
      return ans;
    }
    function genKeys(ans, step = 2) {
      if (step <= 0) throw new Error("\u751F\u6210keys\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\uFF01");
      const keys = [];
      for (let i = 0, op = 1, gap; i < ans[0]; i++) {
        if (step === 2) {
          [gap, op] = [ans[op] << 8 | ans[op + 1], op + 2];
        } else if (step === 1) {
          [gap, op] = getLens(ans, op);
        }
        keys.push(ans.slice(op, op + gap));
        op += gap;
      }
      if ([29, 30, 31, 32].some((key2) => keys[key2].length !== 4)) {
        return genKeys(ans, step - 1);
      }
      return keys;
    }
    exports2.init = function() {
      const cdArr = decrypt(gv3.ts.cd);
      const start2 = 2;
      const end = (cdArr[0] << 8 | cdArr[1]) + start2;
      const one = parse(cdArr.slice(start2, end));
      const offset = runTaskByUid2("U14124020", [], getTaskarr(one, one[3]));
      gv3._setAttr("dynamicTaskOffset", offset);
      gv3._setAttr("dynamicTask", getTaskarr(one, one[3]));
      const ans = cdArr.slice(end).map((item, idx2) => {
        return item ^ offset[idx2 % 8];
      });
      gv3._setAttr("keys", genKeys(ans));
      logger2.debug("$_ts.cd\u5B8C\u6210\u89E3\u6790!");
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/meta.js
var require_meta = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/meta.js"(exports2) {
    var gv3 = require_globalVarible();
    var logger2 = require_logger();
    var { extrace, bitwiseTwoNumarr, decrypt, decode } = require_common();
    exports2.init = function() {
      const contents = gv3.argv.mate?.metaContent;
      if (!contents || !contents.length) return;
      const data2 = contents.map((content) => {
        const arr = extrace(bitwiseTwoNumarr(decrypt(content), gv3.keys[17])).filter((it) => it.length);
        if (!arr.length) {
          logger2.debug(`meta\u6807\u7B7Econtent\u503C\uFF1A${content} \u89E3\u6790\u5931\u8D25!`);
          return;
        }
        return {
          content,
          value: decode(arr.pop())
        };
      }).filter((it) => it);
      gv3._setAttr("metaContent", data2);
    };
  }
});

// ../../misc/rs-reverse/src/handler/parser/index.js
var require_parser = __commonJS({
  "../../misc/rs-reverse/src/handler/parser/index.js"(exports2, module2) {
    var gv3 = require_globalVarible();
    var common = require_common();
    var logger2 = require_logger();
    function init(coder) {
      if (!coder.$_ts || !coder.r2mkaText) throw new Error("\u521D\u59CB\u5316\u5931\u8D25\uFF0C\u8BF7\u4F20\u5165\u6B63\u786E\u7684coder\u5BF9\u8C61!");
      const startTime = (/* @__PURE__ */ new Date()).getTime();
      gv3._setAttr("utils", common);
      gv3._setAttr("ts", coder.$_ts);
      require_r2mka().init(coder.r2mkaText);
      require_tscp().init(coder);
      require_constData().init();
      require_tscd().init();
      require_meta().init();
      logger2.debug(`globalVarible\u5B8C\u6210\u521D\u59CB\u5316\uFF01\u7528\u65F6\uFF1A${(/* @__PURE__ */ new Date()).getTime() - startTime}ms`);
    }
    module2.exports = {
      ...common,
      init
    };
  }
});

// ../../misc/rs-reverse/src/handler/basearr/len166.js
var require_len166 = __commonJS({
  "../../misc/rs-reverse/src/handler/basearr/len166.js"(exports2, module2) {
    var parser2 = require_parser();
    var gv3 = require_globalVarible();
    var {
      fixedValue20,
      factorial,
      fibonacci,
      numToNumarr2,
      numToNumarr4,
      numToNumarr8,
      uuid,
      string2ascii,
      execRandomByNumber,
      execNumberByTime,
      hexnum,
      ascii2string,
      getFixedNumber,
      numarrAddTime,
      decode,
      decrypt,
      encryptMode1,
      encryptMode2,
      numarrJoin,
      numarr2string,
      numarrEncrypt,
      xor
    } = parser2;
    function getBasearr(hostname, config) {
      return numarrJoin(
        3,
        numarrJoin(
          1,
          config["window.navigator.maxTouchPoints"],
          config["window.eval.toString().length"],
          128,
          ...numToNumarr4(uuid(config["window.navigator.userAgent"])),
          string2ascii(config["window.navigator.platform"]),
          ...numToNumarr4(config.execNumberByTime),
          ...execRandomByNumber(98, config.random),
          0,
          0,
          ...numToNumarr4(Number(hexnum("3136373737323136"))),
          ...numToNumarr4(0),
          ...numToNumarr2(config["window.innerHeight"]),
          ...numToNumarr2(config["window.innerWidth"]),
          ...numToNumarr2(config["window.outerHeight"]),
          ...numToNumarr2(config["window.outerWidth"]),
          ...numToNumarr8(0),
          ...numToNumarr4(4),
          ...numToNumarr4(0),
          ...numToNumarr4(uuid(gv3.config.url.pathname.toUpperCase())),
          ...numToNumarr4(0),
          ...numToNumarr8(0)
        ),
        10,
        (() => {
          const flag = +ascii2string(gv3.keys[24]);
          return numarrJoin(
            3,
            13,
            ...numToNumarr4(config.r2mkaTime + config.runTime - config.startTime),
            ...numToNumarr4(+ascii2string(gv3.keys[19])),
            ...numToNumarr8(Math.floor((config.random || Math.random()) * 1048575) * 4294967296 + ((config.currentTime + 0 & 4294967295) >>> 0)),
            flag,
            string2ascii(gv3.config.url.hostname.substr(0, 20))
          );
        })(),
        7,
        [
          ...numToNumarr4(16777216),
          ...numToNumarr4(0),
          ...numToNumarr2(2830),
          ...numToNumarr2(config.codeUid)
        ],
        0,
        [0],
        6,
        [
          1,
          ...numToNumarr2(0),
          ...numToNumarr2(0),
          config["window.document.hidden"] ? 0 : 1,
          ...encryptMode2(decrypt(ascii2string(gv3.keys[22])), numarrAddTime(gv3.keys[16])[0]),
          ...numToNumarr2(+decode(decrypt(ascii2string(gv3.keys[22]))))
        ],
        2,
        fixedValue20(),
        9,
        (() => {
          const { connType } = config["window.navigator.connection"];
          const { charging, chargingTime, level } = config["window.navigator.battery"];
          const connTypeIdx = ["bluetooth", "cellular", "ethernet", "wifi", "wimax"].indexOf(connType) + 1;
          let oper = 0;
          if (level) oper |= 2;
          if (charging) oper |= 1;
          if (connTypeIdx !== void 0) oper |= 8;
          return [
            oper,
            level * 100,
            ...numToNumarr2(chargingTime),
            connTypeIdx
          ];
        })(),
        13,
        [0]
      );
    }
    Object.assign(getBasearr, {
      adapt: ["WkxKTVZUShdeVk8XWlc="],
      "WkxKTVZUShdeVk8XWlc=": {
        hasDebug: true,
        lastWord: "T",
        devUrl: "UU1NSQMWFk5OThdaTEpNVlRKF15WTxdaVxY=",
        flag: 2830,
        lens: 166,
        example: [3, 73, 1, 0, 33, 128, 159, 173, 0, 238, 8, 77, 97, 99, 73, 110, 116, 101, 108, 0, 0, 6, 105, 52, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 3, 190, 0, 150, 4, 55, 6, 192, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 121, 211, 210, 212, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 38, 3, 13, 104, 248, 74, 132, 1, 113, 218, 109, 0, 8, 94, 52, 9, 231, 188, 186, 4, 18, 119, 119, 119, 46, 99, 117, 115, 116, 111, 109, 115, 46, 103, 111, 118, 46, 99, 110, 7, 12, 1, 0, 0, 0, 0, 0, 0, 0, 11, 14, 235, 83, 0, 1, 0, 6, 16, 1, 0, 0, 0, 0, 1, 81, 58, 52, 41, 138, 104, 1, 0, 0, 0, 2, 4, 102, 11, 203, 181, 9, 5, 11, 100, 0, 0, 0, 13, 1, 0]
      }
    });
    module2.exports = getBasearr;
  }
});

// scripts/rs-basearr.cjs
var require_rs_basearr = __commonJS({
  "scripts/rs-basearr.cjs"(exports2, module2) {
    var parser2 = require_parser();
    var referenceBasearr = require_len166();
    module2.exports = (config) => {
      const base = referenceBasearr("", config);
      const blocks = [];
      for (let i = 0; i < base.length; ) {
        const id = base[i++], length = base[i++];
        const data2 = base.slice(i, i += length);
        if (id === 3) data2.fill(0, data2.length - 24, data2.length - 20);
        if (id === 7) {
          data2[8] = 24;
          data2[9] = 12;
        }
        blocks.push(id, data2);
        if (id === 6) blocks.push(4, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 192, 255, 255, 3]);
      }
      return parser2.numarrJoin(...blocks);
    };
  }
});

// ../../misc/rs-reverse/src/handler/basearr/index.js
var require_basearr = __commonJS({
  "../../misc/rs-reverse/src/handler/basearr/index.js"(exports2, module2) {
    module2.exports = require_rs_basearr();
    module2.exports.adapts = {};
  }
});

// ../../misc/rs-reverse/src/config/index.js
var require_config = __commonJS({
  "../../misc/rs-reverse/src/config/index.js"(exports2, module2) {
    var fs = require("fs");
    var logger2 = require_logger();
    var paths = require_paths();
    var isValidUrl = require_isValidUrl();
    var getImmucfg = require_getImmucfg();
    var { simpleEncrypt } = require_simpleCrypt();
    module2.exports = (gv3) => {
      const adapts = require_basearr().adapts;
      const config = { offsetConst: {} };
      const code = gv3.argv.mate.jscode?.code || fs.readFileSync(paths.exampleResolve("codes", `main.js`), "utf8");
      const val = code.match(/_\$[\$_A-Za-z0-9]{2}=_\$[\$_A-Za-z0-9]{2}\(0,([0-9]+),_\$[\$_A-Za-z0-9]{2}\(/);
      if (val && val.length === 2) {
        config.keynameNum = parseInt(val[1]);
      } else {
        throw new Error("keyname\u957F\u5EA6\u672A\u5339\u914D\u5230!");
      }
      if (isValidUrl(gv3.argv.mate.url)) {
        config.url = new URL(gv3.argv.mate.url);
        config.hostname = simpleEncrypt(config.url.hostname.replace(/^www\./, ""));
        if (adapts[config.hostname]) {
          config.adapt = adapts[config.hostname];
        }
      }
      Object.assign(config, {
        hostname: isValidUrl(gv3.argv.mate.url) ? simpleEncrypt(new URL(gv3.argv.mate.url).hostname.replace(/^www\./, "")) : void 0,
        immucfg: getImmucfg(code)
      });
      gv3._setAttr("config", config);
    };
  }
});

// ../../misc/rs-reverse/src/config/makecookieRuntimeConfig.js
var require_makecookieRuntimeConfig = __commonJS({
  "../../misc/rs-reverse/src/config/makecookieRuntimeConfig.js"(exports2, module2) {
    var _random = require("lodash/random");
    var current = (/* @__PURE__ */ new Date()).getTime() + 1e3;
    module2.exports = {
      "window.navigator.maxTouchPoints": 0,
      "window.eval.toString().length": 33,
      "window.navigator.userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "window.navigator.platform": "MacIntel",
      "window.name": "$_YWTU=LjFNq_oZCsth6KJ9xHOin6RRhL4fQt7Vsn8YCz9dRjl&$_YVTX=Wa&vdFm=_$hh",
      "window.navigator.battery": {
        charging: true,
        // 正在充电
        chargingTime: 0,
        // 距离充满时间
        dischargingTime: Infinity,
        // 预估可使用时间
        level: 1
        // 电量100%
      },
      "window.navigator.connection": {
        downlink: 6.66,
        // 下行速度
        effectiveType: "4g",
        // 网络类型
        rtt: 0,
        // 往返延时
        saveData: false
        // 节流模式
      },
      "window.innerHeight": 938,
      "window.innerWidth": 1680,
      "window.outerHeight": 1025,
      "window.outerWidth": 1680,
      "window.document.hidden": false,
      codeUid: null,
      // 代码特征值
      currentTime: current,
      // 完整的时间戳
      runTime: Math.floor(current / 1e3),
      // 运行时间
      startTime: Math.floor(current / 1e3) - 1,
      // 模拟浏览器启动时间
      random: null,
      // 代替Math.random方法返回值
      execNumberByTime: _random(1500, 2e3)
      // 固定时间内的循环运行次数
    };
  }
});

// ../../misc/rs-reverse/src/handler/globalVarible.js
var require_globalVarible = __commonJS({
  "../../misc/rs-reverse/src/handler/globalVarible.js"(exports2, module2) {
    var _merge = require("lodash/merge");
    var _chunk = require("lodash/chunk");
    var _get = require("lodash/get");
    var _set = require("lodash/set");
    var _cloneDeep = require("lodash/cloneDeep");
    var config = require_config();
    var makecookieRuntimeConfig = require_makecookieRuntimeConfig();
    var cache = {};
    var GlobalVarible = class {
      get config() {
        return cache.config;
      }
      get makecookieRuntimeConfig() {
        return { ...makecookieRuntimeConfig, ...cache.makecookieRuntimeConfig || {} };
      }
      get metaContent() {
        return cache.metaContent;
      }
      get bignum() {
        return cache.bignum;
      }
      get cfgnum() {
        return cache.cfgnum;
      }
      get decryptKeys() {
        return cache.decryptKeys;
      }
      get basestr() {
        return "qrcklmDoExthWJiHAp1sVYKU3RFMQw8IGfPO92bvLNj.7zXBaSnu0TC6gy_4Ze5d{}|~ !#$%()*+,-;=?@[]^";
      }
      get alphabet() {
        return "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
      }
      get utils() {
        return cache.utils;
      }
      get cp0() {
        return cache.cp0;
      }
      get cp0_96() {
        return (idx2, cur) => {
          const isIdxNum = typeof idx2 === "number";
          const isCurNum = typeof cur === "number";
          if (isIdxNum && isCurNum) return _get(cache, `cp0_96.${idx2}.${cur}`);
          if (isIdxNum) return _get(cache, `cp0_96.${idx2}`);
          return cache.cp0_96;
        };
      }
      get cp2() {
        return cache.cp2;
      }
      get cp6() {
        return cache.cp6;
      }
      get ts() {
        return cache.ts;
      }
      get r2mka() {
        return cache.r2mka;
      }
      get keys() {
        return cache.keys;
      }
      get argv() {
        return cache.argv;
      }
      _getAttr(attr) {
        return cache[attr];
      }
      _setAttr(attr, value) {
        _set(cache, attr, value);
        if (attr === "cp0") {
          cache.cp0_96 = _chunk(value, 96);
        }
      }
    };
    var gv3 = new GlobalVarible();
    module2.exports = gv3;
    module2.exports.wrap = function gvwrap(func) {
      return (command, argv = {}) => {
        if (command && typeof command === "object") argv = command;
        gv3._setAttr("argv", {
          ..._cloneDeep(argv),
          mate: _merge(argv.url || {}, argv.jsurls || {})
        });
        config(gv3);
        if (func) {
          return command && typeof command === "function" ? func(command, gv3) : func(gv3);
        }
        return gv3;
      };
    };
  }
});

// ../../misc/rs-reverse/src/handler/getScd.js
var require_getScd = __commonJS({
  "../../misc/rs-reverse/src/handler/getScd.js"(exports2, module2) {
    module2.exports = function(scd, log) {
      const his = [scd];
      return function(look) {
        if (look) {
          console.log(his.length, his);
          return;
        }
        if (log) console.log(scd);
        scd = 15679 * (scd & 65535) + 2531011;
        his.push(scd);
        return scd;
      };
    };
  }
});

// ../../misc/rs-reverse/src/handler/globaltext.js
var require_globaltext = __commonJS({
  "../../misc/rs-reverse/src/handler/globaltext.js"(exports2, module2) {
    module2.exports = function(cursor, globalText) {
      function addCursor(step) {
        cursor += step;
      }
      function charCodeByGlobalText(idx2) {
        return globalText.charCodeAt(idx2);
      }
      function getCurr(step = 0) {
        addCursor(step);
        return cursor;
      }
      function getCode(step = 0) {
        addCursor(step);
        return charCodeByGlobalText(cursor++);
      }
      function setCurr(newCursor) {
        cursor = newCursor;
      }
      function setText(newGlobalText) {
        globalText = newGlobalText;
      }
      function getList(step = 0) {
        addCursor(step);
        const len = charCodeByGlobalText(cursor);
        return {
          data: new Array(len).fill(-1).map((_, idx2) => charCodeByGlobalText(cursor + idx2 + 1)),
          cursor,
          // 当前游标
          next: setCurr(cursor + len + 1)
          // 下一段数据游标
        };
      }
      function getLine(nextCursor) {
        const data2 = globalText.substr(cursor, nextCursor);
        addCursor(nextCursor);
        return data2;
      }
      function init(newCursor, newText) {
        newCursor !== void 0 && setCurr(newCursor);
        newText !== void 0 && setText(newText);
      }
      return {
        getCode,
        getList,
        getLine,
        getCurr,
        setCurr,
        setText,
        init
      };
    };
  }
});

// ../../misc/rs-reverse/src/handler/dataOper.js
var require_dataOper = __commonJS({
  "../../misc/rs-reverse/src/handler/dataOper.js"(exports2, module2) {
    module2.exports = function() {
      let data2;
      function init(defData = {}) {
        data2 = { ...defData };
      }
      init();
      return {
        setData(key2, val, isNotCover = false) {
          if (key2.indexOf("G_") === 0) isNotCover = true;
          if (isNotCover && key2 in data2) throw Error(`\u6570\u636E\u952E${key2}\u91CD\u590D\u5B9A\u4E49`);
          data2[key2] = val;
        },
        getData(key2) {
          if (!(key2 in data2)) throw Error(`\u6570\u636E\u952E${key2}\u672A\u5B9A\u4E49`);
          return data2[key2];
        },
        getAllData() {
          return data2;
        },
        init
      };
    };
  }
});

// ../../misc/rs-reverse/src/handler/arraySwap.js
var require_arraySwap = __commonJS({
  "../../misc/rs-reverse/src/handler/arraySwap.js"(exports2, module2) {
    var getScd = require_getScd();
    module2.exports = function(arr, scd) {
      const knarr = [...arr];
      let len = knarr.length, idx2;
      const _scd = typeof scd === "function" ? scd : getScd(scd);
      while (len-- > 1) {
        idx2 = _scd() % len;
        const temp = knarr[len];
        knarr[len] = knarr[idx2];
        knarr[idx2] = temp;
      }
      return knarr;
    };
  }
});

// ../../misc/rs-reverse/src/handler/grenKeys.js
var require_grenKeys = __commonJS({
  "../../misc/rs-reverse/src/handler/grenKeys.js"(exports2, module2) {
    var arraySwap = require_arraySwap();
    function grenKeys(maxlen) {
      const keys = "_$abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("");
      const ans = [];
      for (let i = 0; i < keys.length; i++) {
        for (let j = 0; j < keys.length; j++) {
          ans.push("_$" + keys[i] + keys[j]);
          if (ans.length === maxlen) return ans;
        }
      }
      return ans;
    }
    module2.exports = function(num, flag) {
      const keynames = grenKeys(num);
      return arraySwap(keynames, flag);
    };
  }
});

// ../../misc/rs-reverse/src/handler/initTs.js
var require_initTs = __commonJS({
  "../../misc/rs-reverse/src/handler/initTs.js"(exports2, module2) {
    var grenKeys = require_grenKeys();
    var gv3 = require_globalVarible();
    function grenJf() {
      const flags = [1, 0, 0];
      const flag = --flags[1];
      return !flag;
    }
    module2.exports = function(defdata, immucfg) {
      const cp = [];
      cp[0] = immucfg.cp0;
      cp[1] = grenKeys(gv3.config.keynameNum, defdata.nsd);
      cp[2] = immucfg.cp2;
      cp[6] = "";
      return {
        nsd: 0,
        cd: "",
        jf: grenJf(),
        cp,
        aebi: [],
        scj: [],
        ...defdata
      };
    };
  }
});

// ../../misc/rs-reverse/utils/findFullString.js
var require_findFullString = __commonJS({
  "../../misc/rs-reverse/utils/findFullString.js"(exports2, module2) {
    var unescape2 = require_unescape();
    module2.exports = function findFullString(text2, sub) {
      const idx2 = text2.indexOf(sub);
      if (idx2 === -1) throw new Error(`\u6587\u672C\u4E2D\u672A\u627E\u5230"${sub}"\u5B50\u5B57\u7B26\u4E32`);
      if (text2.indexOf(sub, idx2 + sub.length) > -1) throw new Error(`\u6587\u672C\u4E2D\u5B58\u5728\u591A\u5904"${sub}"\u5B50\u5B57\u7B26\u4E32`);
      let start2 = idx2, end = idx2 + sub.length, startIdx, endIdx;
      do {
        if (startIdx <= 0 || endIdx >= text2.length - 1) return;
        startIdx === void 0 && start2--;
        endIdx === void 0 && end++;
        if (startIdx === void 0 && text2[start2] === '"' && text2[start2 - 1] !== "\\") {
          startIdx = start2;
        }
        if (endIdx === void 0 && text2[end] === '"' && text2[end - 1] !== "\\") {
          endIdx = end;
        }
      } while (startIdx === void 0 || endIdx === void 0);
      return unescape2(text2.slice(startIdx + 1, endIdx));
    };
  }
});

// ../../misc/rs-reverse/node_modules/sdenv-extract/src/plugins/ifConditional2switch.js
var require_ifConditional2switch = __commonJS({
  "../../misc/rs-reverse/node_modules/sdenv-extract/src/plugins/ifConditional2switch.js"(exports2, module2) {
    var fs = require("fs");
    var path = require("path");
    var paths = require_paths();
    var parser2 = require("@babel/parser");
    var generate = require("@babel/generator").default;
    var traverse = require("@babel/traverse").default;
    var t = require("@babel/types");
    function valueHandle(operator, value) {
      switch (operator) {
        case "<":
          return value - 1;
        case "==":
        case "===":
          return value;
        case "<=":
          return value;
      }
    }
    function getIfTestValue(test) {
      if (!test) return false;
      const { operator, left, right } = test;
      if (!["<", "==", "===", "<="].includes(operator)) return false;
      if (!t.isIdentifier(left)) return false;
      if (!t.isNumericLiteral(right)) return false;
      return { name: left.name, value: valueHandle(operator, right.value) };
    }
    function getNode(node) {
      if (!node) return [];
      if (t.isIfStatement(node)) return [node];
      if (t.isBlockStatement(node)) return node.body;
      if (t.isExpressionStatement(node)) return [node.expression];
      if (t.isConditionalExpression(node)) return [node];
      if (t.isSequenceExpression(node)) return node.expressions;
      if (t.isAssignmentExpression(node)) return [node];
      if (t.isEmptyStatement(node)) return [node];
      if (!["ReturnStatemen", "DebuggerStatement", "ReturnStatement", "ThrowStatement"].includes(node.type)) {
        console.error(`\u672A\u77E5\u7C7B\u578B\u8BF7\u68C0\u67E5: ${node.type}`);
      }
      return [node];
    }
    function getIfNode(node, ans = [], opt = {}, codemap2 = {}) {
      const testValue = getIfTestValue(node?.test);
      if (testValue === false) return;
      if (!opt.name) {
        Object.assign(opt, testValue);
      }
      if (testValue.name !== opt.name) return;
      ["consequent", "alternate"].forEach((key2, idx2) => {
        const nextNode = getNode(node[key2]);
        ans[testValue.value + idx2] = nextNode;
        codemap2[testValue.value + idx2] = nextNode.map((item) => {
          return generate(item, { minified: false, concise: false, compact: false }).code;
        }).join("; ");
        nextNode?.forEach((item) => getIfNode(item, ans, opt, codemap2));
      });
      codemap2.name = opt.name;
      return [opt.name, ans.filter(Boolean), codemap2];
    }
    function handleCode(cases, type, config, brower = "", outputResolve) {
      const codes = [];
      if (!brower && config) {
        for (let key2 of Object.keys(config)) {
          codes.push(...handleCode(cases, type, config, key2, outputResolve));
        }
      }
      const cfgKey = type;
      const cfg = brower ? config[brower]?.[cfgKey] : config[cfgKey];
      if (!cfg) return codes;
      cfg.forEach((item, idx2) => {
        const code = `${item.name[0] === "_" ? "" : "_"}${item.name}(${item.idx})`;
        const runList = item.data.length > 0 ? item.data.split(",") : [];
        const codelist = runList.reduce((ans, num, runIdx) => {
          if (!cases[num]) {
            console.error(`\u3010ERROR\u3011${type}=>(${item.current}, ${runIdx}): \u4E0B\u6807${num}\u4E0D\u5B58\u5728`);
            return ans;
          }
          return [
            ...ans,
            ...cases[num].map((each, caseIdx) => {
              let node = t.cloneNode(each);
              if (!t.isStatement(node)) node = t.expressionStatement(node);
              if (caseIdx === 0) {
                const comment = [
                  `\u547D\u4E2D\uFF1A${num}`,
                  `\u4F4D\u7F6E\uFF1A${runIdx + 1}`,
                  `\u65AD\u70B9\uFF1Aif(${type}===${num}&&current===${item.current}&&curLoop()===${runIdx + 1}){true}`
                ];
                if (item.param && item.param[runIdx] && item.param[runIdx].next) {
                  comment.push(`\u4E0B\u7EA7\u5FAA\u73AF\uFF1A${item.param[runIdx].next}`);
                }
                t.addComment(node, "leading", comment.join("\uFF0C"), false);
              }
              return node;
            })
          ];
        }, []);
        const result = generate(t.blockStatement(codelist), { minified: false, concise: false, compact: false });
        const content = [
          result.code,
          `// \u5B9E\u9645\u8FD0\u884C\uFF1A${item.data}`,
          `// \u5B9E\u9645\u4E0B\u6807\uFF1A${item.idxs}`,
          `// \u5B8C\u6574\u8FD0\u884C\uFF1A${item.list}`
        ];
        if (item.pre && typeof item.pre.current === "number" && typeof item.pre.curloop === "number") {
          content.unshift(`// \u4E0A\u7EA7\u5FAA\u73AF: ${item.pre.current} / ${item.pre.curloop}`);
        }
        codes.push({
          path: outputResolve(brower, `run${type}_${item.lens}${code}_${idx2}_${item.current}.js`),
          content: content.join("\n")
        });
      });
      return codes;
    }
    function getVarible(scope, key2, outputResolve) {
      const varibles = {};
      do {
        for (const name of Object.keys(scope.bindings)) {
          const binding = scope.bindings[name];
          const kind = binding.kind;
          if (!varibles[kind]) varibles[kind] = [];
          varibles[kind].push(name);
        }
        if (["FunctionExpression", "FunctionDeclaration"].includes(scope.block.type)) {
          break;
        }
      } while (scope = scope.parent);
      return {
        scope,
        path: outputResolve(`varibles${key2}`),
        content: [
          `\u3010${key2}\u3011:`,
          ...Object.entries(varibles).map(([name, arr]) => `    \u3010${name}\u3011: ${arr.join(", ")}`),
          ""
        ].join("\n")
      };
    }
    function findFuncParent(funcNode, num) {
      if (num <= 0) return funcNode.node;
      if (!t.isFunctionDeclaration(funcNode)) {
        num -= 1;
      }
      return findFuncParent(funcNode.parentPath, num);
    }
    function codemapAddCommon(path2, scope, codemap2) {
      codemap2.params = scope.block.params.map((n) => n.name);
      if (codemap2.params.length === 4 && t.isForStatement(path2.parentPath.parentPath)) {
        const loopFunBody = scope.block.body.body;
        if (loopFunBody.length === 5 && t.isVariableDeclaration(loopFunBody[0]) && t.isExpressionStatement(loopFunBody[1]) && t.isForStatement(loopFunBody[2]) && t.isFunctionDeclaration(loopFunBody[4])) {
          codemap2.varible = loopFunBody[0].declarations.map((item) => item.id.name);
          loopFunBody[1].expression.expressions.map((item, idx2) => {
            let key2 = "";
            if (t.isMemberExpression(item.right)) {
              if (item.right.object.name === codemap2.params[0]) {
                key2 = "taskarr";
              } else if (t.isNumericLiteral(item.right.property)) {
                key2 = `ret${item.right.property.extra.raw}`;
              }
            } else if (t.isCallExpression(item.right)) {
              key2 = "dataKey";
            } else if (item.right.extra.rawValue === 0) {
              key2 = "dataIdx";
            }
            codemap2[key2] = item.left.name;
          });
          const forTest = loopFunBody[2].test;
          codemap2.forcur = forTest.left.name;
          codemap2.formax = forTest.right.name;
          codemap2.commonFunc = generate(loopFunBody[4], { minified: false, concise: false, compact: false }).code;
          codemap2.globalRes = [...findFuncParent(scope.path, 2).params].pop().name;
          codemap2.keyname = findFuncParent(scope.path, 2).params[4].name;
          codemap2.loopRes = findFuncParent(scope.path, 1).body.body[3].expression.expressions[0].left.name;
          const taskFunc = [...findFuncParent(scope.path, 2).body.body[2].body.body].pop().body.body;
          codemap2.taskAttr = [...taskFunc[1].expression.expressions, ...taskFunc[5].expression.expressions].filter((it) => t.isMemberExpression(it.left) && it.left.object.name === taskFunc[0].declarations[0].id.name).map((it) => it.left.property.name);
          codemap2.taskFactory = findFuncParent(scope.path, 1).body.body[9].id.name;
        } else {
          throw new Error("\u745E\u6570\u4E3B\u4F53\u5FAA\u73AF\u4EE3\u7801\u6709\u8C03\u6574\uFF0C\u8BF7\u67E5\u770B");
        }
      }
      return codemap2;
    }
    var getLoopCode = /* @__PURE__ */ (function() {
      let aebiName = null;
      return (key2, path2, scope) => {
        const funcname = scope.block.id?.name || "_ENTRY";
        if (funcname === "_ENTRY") aebiName = scope.block.params[1].name;
        const currentType = path2.parentPath.parent.type;
        if (currentType === "ForStatement") {
          const addLoopCode = `addLoop(${path2.parent.body[0].expression.right.property.name}, ${key2})`;
          const initLoopCode = `var { current, addLoop, curLoop } = sdenv.tools.getUtil('initLoop')('${key2}', ${scope.block.params[1].name}, '${funcname}', ${scope.block.params[0].name}.idx, ${scope.block.params[0].name}.arr.length)`;
          return { addLoopCode, initLoopCode, loopType: "main" };
        } else if (currentType === "WhileStatement") {
          const assigns = path2.parentPath.parentPath.container[path2.parentPath.parentPath.key - 1].declarations;
          const idx2 = assigns.filter((it) => it.init?.object?.name === aebiName).pop()?.init.property.value;
          const addLoopCode = `addLoop(${path2.parent.body[0].expression.right.property.argument.name} - 1, ${key2})`;
          const startIdx = funcname === "_ENTRY" ? 0 : scope.block.params[0].name;
          const queue = `${aebiName}[${idx2}]`;
          const initLoopCode = `var { current, addLoop, curLoop } = sdenv.tools.getUtil('initLoop')('${key2}', ${startIdx}, '${funcname}', ${queue})`;
          return { addLoopCode, initLoopCode, loopType: `aebi${idx2}` };
        }
      };
    })();
    module2.exports = (ast, argv) => {
      if (!ast) ast = parser2.parse(argv.input, { allowReturnOutsideFunction: true });
      const codes = [];
      const outputResolve = (...names) => argv.output ? path.resolve(argv.output, ...names) : names.join("/");
      traverse(ast, {
        IfStatement(path2) {
          const [key2, cases, codemap2] = getIfNode(path2.node) || [];
          if (!key2 || cases.length <= 6) return;
          codes.push(...handleCode(cases, key2, argv.config || {}, "", outputResolve));
          const newNode = t.switchStatement(
            t.identifier(key2),
            cases.map((mycase, idx2) => {
              const statements = mycase.reduce((ans, item) => (ans.push(t.isStatement(item) ? item : t.expressionStatement(item)), ans), []);
              if (!mycase.some((item) => t.isReturnStatement(item))) {
                statements.push(t.breakStatement());
              }
              return t.switchCase(t.numericLiteral(idx2), statements);
            })
          );
          const { scope, ...codeNode } = getVarible(path2.scope, key2, outputResolve);
          const { addLoopCode, initLoopCode, loopType } = getLoopCode(key2, path2, scope);
          codes.push({
            // 该处解析原始代码，应该在所有代码修改之前执行
            path: outputResolve(`${loopType}_codemap_${key2}.json`),
            content: JSON.stringify(codemapAddCommon(path2, scope, codemap2))
          });
          codes.push(codeNode);
          const defineNode = parser2.parse(initLoopCode, { sourceType: "module" });
          scope.block.body.body.unshift(defineNode.program.body[0]);
          path2.replaceInline([parser2.parseExpression(addLoopCode), newNode]);
          path2.skip();
        }
      });
      return codes;
    };
  }
});

// ../../misc/rs-reverse/utils/getCodemap.js
var require_getCodemap = __commonJS({
  "../../misc/rs-reverse/utils/getCodemap.js"(exports2, module2) {
    var logger2 = require_logger();
    var ifConditional2switch = require_ifConditional2switch();
    module2.exports = function getCodemap(jscode) {
      const result = ifConditional2switch(null, { input: jscode });
      const content = result.filter((it) => it.path.indexOf("main_codemap") === 0).pop()?.content;
      if (!content) throw new Error("codemap\u83B7\u53D6\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\uFF01");
      return JSON.parse(content);
    };
  }
});

// ../../misc/rs-reverse/src/handler/Coder.js
var require_Coder = __commonJS({
  "../../misc/rs-reverse/src/handler/Coder.js"(exports2, module2) {
    var getScd = require_getScd();
    var globaltext = require_globaltext();
    var dataOper = require_dataOper();
    var arraySwap = require_arraySwap();
    var initTs = require_initTs();
    var findFullString = require_findFullString();
    var getCodemap = require_getCodemap();
    var unescape2 = require_unescape();
    module2.exports = class {
      constructor(ts, immucfg) {
        this.startTime = (/* @__PURE__ */ new Date()).getTime();
        this.$_ts = initTs(ts, immucfg);
        this.scd = getScd(this.$_ts.nsd);
        this.keynames = this.$_ts.cp[1];
        this.keycodes = [];
        this.optext = globaltext();
        this.opmate = this.mateOper();
        this.opdata = dataOper();
        this.r2mkaText = null;
        this.immucfg = immucfg;
        this.functionsNameSort = [];
        this.mainFunctionIdx = null;
        this.config = {
          hasDebug: !!ts.hasDebug,
          // 是否添加额外的debugger字符串
          hasCodemap: !!ts.hasCodemap
          // 是否生成codemap
        };
        this.code = "";
        this.codePure = "";
        this.debuggerScd = void 0;
        this.debuggerPosi = void 0;
      }
      run() {
        const codeArr = this.parseGlobalText1();
        codeArr.push(this.parseGlobalText2());
        codeArr.push("})(", "$_ts", ".scj,", "$_ts", ".aebi);");
        for (let i = 0; i < codeArr.length; i++) {
          this.code += codeArr[i];
          if (!this.debuggerPosi || this.debuggerPosi.includes(i)) continue;
          this.codePure += codeArr[i];
        }
        if (!this.immucfg.globalText3) {
          const subStr = `r2mKa${this.code.includes("r2mKa0") ? "0" : "1"}`;
          this.immucfg.globalText3 = findFullString(this.code, subStr);
        }
        this.parseTs(this.code);
        this.endTime = (/* @__PURE__ */ new Date()).getTime();
        if (this.config.hasCodemap) this.codemap = getCodemap(this.code);
        return this;
      }
      genCodemap() {
        if (!this.codemap) this.codemap = getCodemap(this.code);
        return this;
      }
      parseR2mka(text2) {
        const start2 = text2.indexOf('"') + 1;
        const end = text2.lastIndexOf('"') - 2;
        return unescape2(text2.substr(start2, end));
      }
      parseTs(codeStr) {
        this.$_ts.cp[4] = (/* @__PURE__ */ new Date()).getTime() - this.startTime;
        let flag = 0;
        for (let i = 0; i < codeStr.length; i += 100) {
          flag += codeStr.charCodeAt(i);
        }
        this.$_ts.cp[3] = flag;
        this.$_ts.lcd = void 0;
        this.$_ts.nsd = void 0;
      }
      parseGlobalText2() {
        const { opmate, opdata, optext, keynames, getCurr } = this;
        optext.init(0, this.immucfg.globalText2);
        opdata.init();
        opmate.init();
        opmate.setMate("G_$ht", true);
        const keycodes = optext.getLine(optext.getCode()).split(String.fromCharCode(257));
        return this.special(optext.getList().data, keycodes, this.keynames).join("");
      }
      special(list, keycodes, keynames) {
        const ans = [];
        for (let i = 0; i < list.length - 1; i += 2) {
          ans.push(keycodes[list[i]], keynames[list[i + 1]]);
        }
        ans.push(keycodes[list[list.length - 1]]);
        return ans;
      }
      parseGlobalText1(codeArr = []) {
        const { opmate, opdata, optext, keynames, getCurr } = this;
        optext.init(0, this.immucfg.globalText1);
        opdata.init({ arr8: [4, 16, 64, 256, 1024, 4096, 16384, 65536] });
        opmate.init();
        opmate.setMate("G_$e4", true);
        opmate.setMate("G_$$c", true);
        opmate.setMate("G_$dK", true);
        opmate.setMate("G_$kv", true);
        opmate.setMate("G_$cR", true);
        opmate.setMate();
        this.keycodes.push(...optext.getLine(optext.getCode() * 55295 + optext.getCode()).split(String.fromCharCode(257)));
        opmate.setMate();
        const r2mkaText = optext.getLine(optext.getCode() * 55295 + optext.getCode());
        this.keycodes.push(r2mkaText);
        this.r2mkaText = this.parseR2mka(r2mkaText);
        opmate.setMate("G_code_num", true);
        for (let i = 0; i < opmate.getMateOri("G_code_num"); i++) {
          if (this.config.hasDebug) {
            [this.debuggerScd, this.debuggerPosi] = this.getDebuggerScd(this.$_ts.nsd, this.debuggerPosi);
          }
          this.gren(i, codeArr);
        }
        codeArr.push("}}}}}}}}}}".substr(opmate.getMateOri("G_code_num") - 1));
        this.mainFunctionIdx.push(codeArr.join("").length);
        return codeArr;
      }
      gren(current, codeArr) {
        const { opmate, opdata, optext, mate, scd, $_ts, keycodes, keynames } = this;
        const codeFirst = "\n\n\n\n\n";
        codeArr.push(codeFirst.substring(0, scd() % 5));
        opmate.setMate("_$ku");
        opmate.setMate("_$$6");
        opmate.setMate("_$b$");
        opmate.setMate("_$$q");
        opmate.setMate("_$jw");
        opmate.setMate("_$$g");
        opmate.setMate("_$cu");
        opmate.setMate("_$aw");
        opdata.setData("_$_K", optext.getList().data);
        opdata.setData("_$$H", optext.getList().data);
        opdata.setData("_$_C", optext.getList().data);
        const arr2two = opdata.getData("_$_C").reduce((ans, item, idx2) => {
          if (idx2 % 2 === 0) {
            ans.prev = item;
          } else {
            ans.arr.push([ans.prev, item]);
          }
          return ans;
        }, { arr: [], prev: void 0 }).arr;
        opdata.setData("_$$w", arraySwap(arr2two, scd));
        opmate.setMate("_$bf");
        opdata.setData("_$g$", optext.getList().data);
        $_ts.aebi[current] = opdata.getData("_$g$");
        opmate.setMate("_$e4");
        function func2(num) {
          const data2 = [];
          for (let i = 0; i < num; i++) {
            const item = optext.getList();
            data2.push(item.data);
          }
          return data2;
        }
        opdata.setData("_$cS", arraySwap(
          func2(opmate.getMateOri("_$e4")),
          scd
        ));
        opmate.setMate("_$$c");
        opdata.setData("_$$k", func2(opmate.getMateOri("_$$c")));
        if (current) {
          if (this.mainFunctionIdx === null) this.mainFunctionIdx = [codeArr.join("").length];
          codeArr.push("function ", opmate.getMate("_$jw"), "(", opmate.getMate("_$$6"));
          opdata.getData("_$_K").forEach((it) => codeArr.push(",", keynames[it]));
          codeArr.push("){");
        } else {
          codeArr.push("(function(", opmate.getMate("G_$dK"), ",", opmate.getMate("G_$kv"), "){var ", opmate.getMate("_$$6"), "=0;");
        }
        const functionsNameMap = opdata.getData("_$$w").reduce((ans, [key1, key2], idx2) => {
          const arr = ["function ", keynames[key1], "(){var ", opmate.getMate("_$$q"), "=[", key2, "];Array.prototype.push.apply(", opmate.getMate("_$$q"), ",arguments);return ", opmate.getMate("_$$g"), ".apply(this,", opmate.getMate("_$$q"), ");}"];
          codeArr.push(...arr);
          return {
            ...ans,
            [keynames[key1]]: arr.join("")
          };
        }, {});
        opdata.getData("_$cS").forEach((item) => {
          for (let i = 0; i < item.length - 1; i += 2) {
            codeArr.push(keycodes[item[i]], keynames[item[i + 1]]);
          }
          codeArr.push(keycodes[item[item.length - 1]]);
        });
        if (opdata.getData("_$$H").length) {
          opdata.getData("_$$H").forEach((it, idx2) => codeArr.push(idx2 ? "," : "var ", keynames[it]));
          codeArr.push(";");
        }
        codeArr.push("var ", opmate.getMate("_$b$"), ",", opmate.getMate("_$cu"), ",", opmate.getMate("_$ku"), "=");
        codeArr.push(opmate.getMate("_$$6"), ",", opmate.getMate("_$aw"), "=", opmate.getMate("G_$kv"), "[", current, "];");
        codeArr.push("while(1){", opmate.getMate("_$cu"), "=", opmate.getMate("_$aw"), "[", opmate.getMate("_$ku"), "++];");
        codeArr.push("if(", opmate.getMate("_$cu"), "<", opmate.getMateOri("_$bf"), "){");
        try {
          if ([1, 2, 3, 4].includes(current)) {
            this.functionsSort(current, functionsNameMap);
          }
        } catch (err) {
          logger.error("\u6392\u5E8F\u51FD\u6570\u751F\u6210\u5931\u8D25\uFF0C\u4F1A\u5F71\u54CDcookie\u751F\u6210\uFF01");
        }
        this.grenIfelse(0, opmate.getMateOri("_$bf"), codeArr);
        codeArr.push("}else ", ";", "}");
      }
      functionsSort(current, functionsNameMap) {
        const { opdata, opmate, keycodes, keynames } = this;
        const len = opdata.getData("_$$w").length;
        const aebi = this.$_ts.aebi[current];
        const getName = (idx2) => {
          const numarr = opdata.getData("_$$k")[idx2];
          if (!numarr || numarr.length !== 5 || !functionsNameMap[keynames[numarr[3]]]) throw new Error("\u6392\u5E8F\u51FD\u6570\u751F\u6210\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\uFF01");
          return keynames[numarr[3]];
        };
        let start2 = 0;
        if (current === 1) {
          keycodes.filter((it) => it.match(/^\([0-9]+\);$/)).forEach((it) => {
            const s = parseInt(it.slice(1));
            if (s + len > aebi.length) return;
            try {
              aebi.slice(s, s + len).forEach(getName);
            } catch (err) {
              return;
            }
            start2 = s;
          });
        }
        aebi.slice(start2, start2 + len).forEach((idx2) => {
          const name = getName(idx2);
          this.functionsNameSort.push({
            name,
            current,
            code: functionsNameMap[name]
          });
        });
      }
      grenIfelse(start2, end, codeArr) {
        const { opdata, opmate } = this;
        const arr8 = opdata.getData("arr8");
        let text2;
        let diff = end - start2;
        if (diff == 0) {
          return codeArr;
        } else if (diff == 1) {
          this.grenIfElseAssign(start2, codeArr);
        } else if (diff <= 4) {
          text2 = "if(";
          end--;
          for (; start2 < end; start2++) {
            codeArr.push(text2, opmate.getMate("_$cu"), "===", start2, "){");
            this.grenIfElseAssign(start2, codeArr);
            text2 = "}else if(";
          }
          codeArr.push("}else{");
          this.grenIfElseAssign(start2, codeArr);
          codeArr.push("}");
        } else {
          const step = arr8[arr8.findIndex((it) => diff <= it) - 1] || 0;
          text2 = "if(";
          for (; start2 + step < end; start2 += step) {
            codeArr.push(text2, opmate.getMate("_$cu"), "<", start2 + step, "){");
            this.grenIfelse(start2, start2 + step, codeArr);
            text2 = "}else if(";
          }
          codeArr.push("}else{");
          this.grenIfelse(start2, end, codeArr);
          codeArr.push("}");
        }
        return codeArr;
      }
      grenIfElseAssign(start2, codeArr) {
        if (this.debuggerScd?.(codeArr.length)) {
          codeArr.push("debugger;");
        }
        const { opdata, keynames, keycodes } = this;
        const arr = opdata.getData("_$$k")[start2];
        const len = arr.length - arr.length % 2;
        for (let i = 0; i < len; i += 2) {
          codeArr.push(keycodes[arr[i]], keynames[arr[i + 1]]);
        }
        arr.length != len ? codeArr.push(keycodes[arr[len]]) : 0;
      }
      mateOper() {
        const { keynames, optext } = this;
        let mate, mateOri;
        function init() {
          mate = {};
          mateOri = {};
        }
        init();
        return {
          setMate(key2 = "UNSET", isNotCover = false) {
            if (isNotCover && key2 !== "UNSET" && key2 in mateOri) throw Error(`\u5173\u952E\u8BCD\u952E${key2}\u91CD\u590D\u5B9A\u4E49`);
            mateOri[key2] = optext.getCode();
            mate[key2] = keynames[mateOri[key2]];
          },
          getMate(key2) {
            if (!(key2 in mate)) throw Error(`\u5173\u952E\u8BCD\u952E${key2}\u672A\u5B9A\u4E49`);
            return mate[key2];
          },
          getMateOri(key2) {
            if (!(key2 in mateOri)) throw Error(`\u5173\u952E\u8BCD\u952E${key2}\u672A\u5B9A\u4E49`);
            return mateOri[key2];
          },
          getAllMate() {
            return Object.keys(mateOri).map((key2) => [key2, mateOri[key2], mate[key2]]);
          },
          init
        };
      }
      getDebuggerScd(nsd, posis = []) {
        let scd = getScd(nsd);
        let max = scd() % 10 + 10;
        return [(posi) => {
          let ret2 = false;
          --max;
          if (max <= 0) {
            max = scd() % 10 + 10;
            if (max < 64) {
              ret2 = true;
              posis.push(posi);
            }
          }
          return ret2;
        }, posis];
      }
    };
  }
});

// ../../misc/rs-reverse/src/handler/Cookie.js
var require_Cookie = __commonJS({
  "../../misc/rs-reverse/src/handler/Cookie.js"(exports2, module2) {
    var logger2 = require_logger();
    var parser2 = require_parser();
    var gv3 = require_globalVarible();
    var getBasearr = require_basearr();
    var {
      numToNumarr4,
      uuid,
      ascii2string,
      numarrAddTime,
      encryptMode1,
      numarrJoin,
      numarr2string,
      numarrEncrypt,
      xor
    } = parser2;
    module2.exports = class {
      constructor(coder) {
        this.coder = coder;
        parser2.init(coder);
        this.config = { ...gv3.makecookieRuntimeConfig };
        if (!this.config.codeUid) this.config.codeUid = this.getCodeUid();
        if (!this.config.r2mkaTime) this.config.r2mkaTime = +ascii2string(gv3.keys[21]);
      }
      run() {
        const basearr = getBasearr(this.config, gv3);
        logger2.info(`basearr\u3010${basearr.length}\u3011: [${basearr}]`);
        const basearrEncrypt = encryptMode1(
          xor(
            numarrEncrypt(basearr),
            gv3.keys[2],
            16
          ),
          numarrAddTime(gv3.keys[17], this.config.runTime, this.config.random)[0],
          0
        );
        const nextarr = numarrJoin(
          numarrJoin(
            2,
            numToNumarr4([this.config.r2mkaTime, this.config.startTime]),
            gv3.keys[2]
          ),
          gv3.config.adapt?.hasDebug ? basearrEncrypt.length >> 8 & 255 | 128 : void 0,
          basearrEncrypt
        );
        return "0" + numarr2string(
          encryptMode1(
            [
              ...numToNumarr4(uuid(nextarr)),
              ...nextarr
            ],
            numarrAddTime(gv3.keys[16], this.config.runTime, this.config.random)[0],
            1,
            this.config.random
          )
        );
      }
      getCodeUid() {
        const mainFunctionCode = this.coder.code.slice(...this.coder.mainFunctionIdx);
        const one = uuid(this.coder.functionsNameSort[ascii2string(gv3.keys[33])].code);
        const len = parseInt(mainFunctionCode.length / 100);
        const start2 = len * ascii2string(gv3.keys[34]);
        const two = uuid(mainFunctionCode.substr(start2, len));
        return (one ^ two) & 65535;
      }
    };
  }
});

// scripts/rs-entry.cjs
var gv2 = require_globalVarible();
var Coder = require_Coder();
var parser = require_parser();
parser.numarr2string = (bytes) => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  return Buffer.from(bytes).toString("base64").replace(/=+$/, "").replace(/[A-Za-z0-9+/]/g, (ch) => gv2.basestr[alphabet.indexOf(ch)]);
};
var Cookie = require_Cookie();
module.exports = function solve({ url, code, nsd, cd, metaContent, fingerprint }) {
  if (new URL(url).hostname !== "eams.uestc.edu.cn") throw new Error("Unsupported challenge host");
  gv2.wrap()({ url: { url, jscode: { code }, metaContent } });
  gv2.config.adapt = { hasDebug: true };
  const coder = new Coder({ nsd, cd, hasDebug: false, hasCodemap: true }, gv2.config.immucfg).run();
  gv2.config.codemap = coder.codemap;
  gv2._setAttr("makecookieRuntimeConfig", {
    ...fingerprint,
    currentTime: Date.now(),
    runTime: Math.floor(Date.now() / 1e3),
    startTime: Math.floor(Date.now() / 1e3) - 1
  });
  const generator = new Cookie(coder);
  const name = gv2.utils.ascii2string(gv2.keys[7]).split(";")[5] + "T";
  if (!/^[A-Za-z0-9_]+$/.test(name)) throw new Error("Invalid challenge cookie name");
  return { name, value: generator.run() };
};
