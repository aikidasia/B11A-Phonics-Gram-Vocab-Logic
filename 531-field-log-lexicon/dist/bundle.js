(() => {
  // ../home/sandbox/node_modules/gsap/gsap-core.js
  function _assertThisInitialized(self) {
    if (self === void 0) {
      throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
    }
    return self;
  }
  function _inheritsLoose(subClass, superClass) {
    subClass.prototype = Object.create(superClass.prototype);
    subClass.prototype.constructor = subClass;
    subClass.__proto__ = superClass;
  }
  var _config = {
    autoSleep: 120,
    force3D: "auto",
    nullTargetWarn: 1,
    units: {
      lineHeight: ""
    }
  };
  var _defaults = {
    duration: 0.5,
    overwrite: false,
    delay: 0
  };
  var _suppressOverwrites;
  var _reverting;
  var _context;
  var _bigNum = 1e8;
  var _tinyNum = 1 / _bigNum;
  var _2PI = Math.PI * 2;
  var _HALF_PI = _2PI / 4;
  var _gsID = 0;
  var _sqrt = Math.sqrt;
  var _cos = Math.cos;
  var _sin = Math.sin;
  var _isString = function _isString2(value) {
    return typeof value === "string";
  };
  var _isFunction = function _isFunction2(value) {
    return typeof value === "function";
  };
  var _isNumber = function _isNumber2(value) {
    return typeof value === "number";
  };
  var _isUndefined = function _isUndefined2(value) {
    return typeof value === "undefined";
  };
  var _isObject = function _isObject2(value) {
    return typeof value === "object";
  };
  var _isNotFalse = function _isNotFalse2(value) {
    return value !== false;
  };
  var _windowExists = function _windowExists2() {
    return typeof window !== "undefined";
  };
  var _isFuncOrString = function _isFuncOrString2(value) {
    return _isFunction(value) || _isString(value);
  };
  var _isTypedArray = typeof ArrayBuffer === "function" && ArrayBuffer.isView || function() {
  };
  var _isArray = Array.isArray;
  var _randomExp = /random\([^)]+\)/g;
  var _commaDelimExp = /,\s*/g;
  var _strictNumExp = /(?:-?\.?\d|\.)+/gi;
  var _numExp = /[-+=.]*\d+[.e\-+]*\d*[e\-+]*\d*/g;
  var _numWithUnitExp = /[-+=.]*\d+[.e-]*\d*[a-z%]*/g;
  var _complexStringNumExp = /[-+=.]*\d+\.?\d*(?:e-|e\+)?\d*/gi;
  var _relExp = /[+-]=-?[.\d]+/;
  var _delimitedValueExp = /[^,'"\[\]\s]+/gi;
  var _unitExp = /^[+\-=e\s\d]*\d+[.\d]*([a-z]*|%)\s*$/i;
  var _globalTimeline;
  var _win;
  var _coreInitted;
  var _doc;
  var _globals = {};
  var _installScope = {};
  var _coreReady;
  var _install = function _install2(scope) {
    return (_installScope = _merge(scope, _globals)) && gsap;
  };
  var _missingPlugin = function _missingPlugin2(property, value) {
    return console.warn("Invalid property", property, "set to", value, "Missing plugin? gsap.registerPlugin()");
  };
  var _warn = function _warn2(message, suppress) {
    return !suppress && console.warn(message);
  };
  var _addGlobal = function _addGlobal2(name, obj) {
    return name && (_globals[name] = obj) && _installScope && (_installScope[name] = obj) || _globals;
  };
  var _emptyFunc = function _emptyFunc2() {
    return 0;
  };
  var _startAtRevertConfig = {
    suppressEvents: true,
    isStart: true,
    kill: false
  };
  var _revertConfigNoKill = {
    suppressEvents: true,
    kill: false
  };
  var _revertConfig = {
    suppressEvents: true
  };
  var _reservedProps = {};
  var _lazyTweens = [];
  var _lazyLookup = {};
  var _lastRenderedFrame;
  var _plugins = {};
  var _effects = {};
  var _nextGCFrame = 30;
  var _harnessPlugins = [];
  var _callbackNames = "";
  var _harness = function _harness2(targets) {
    var target = targets[0], harnessPlugin, i;
    _isObject(target) || _isFunction(target) || (targets = [targets]);
    if (!(harnessPlugin = (target._gsap || {}).harness)) {
      i = _harnessPlugins.length;
      while (i-- && !_harnessPlugins[i].targetTest(target)) {
      }
      harnessPlugin = _harnessPlugins[i];
    }
    i = targets.length;
    while (i--) {
      targets[i] && (targets[i]._gsap || (targets[i]._gsap = new GSCache(targets[i], harnessPlugin))) || targets.splice(i, 1);
    }
    return targets;
  };
  var _getCache = function _getCache2(target) {
    return target._gsap || _harness(toArray(target))[0]._gsap;
  };
  var _getProperty = function _getProperty2(target, property, v) {
    return (v = target[property]) && _isFunction(v) ? target[property]() : _isUndefined(v) && target.getAttribute && target.getAttribute(property) || v;
  };
  var _forEachName = function _forEachName2(names, func) {
    return (names = names.split(",")).forEach(func) || names;
  };
  var _round = function _round2(value) {
    return Math.round(value * 1e5) / 1e5 || 0;
  };
  var _roundPrecise = function _roundPrecise2(value) {
    return Math.round(value * 1e7) / 1e7 || 0;
  };
  var _parseRelative = function _parseRelative2(start, value) {
    var operator = value.charAt(0), end = parseFloat(value.substr(2));
    start = parseFloat(start);
    return operator === "+" ? start + end : operator === "-" ? start - end : operator === "*" ? start * end : start / end;
  };
  var _arrayContainsAny = function _arrayContainsAny2(toSearch, toFind) {
    var l = toFind.length, i = 0;
    for (; toSearch.indexOf(toFind[i]) < 0 && ++i < l; ) {
    }
    return i < l;
  };
  var _lazyRender = function _lazyRender2() {
    var l = _lazyTweens.length, a = _lazyTweens.slice(0), i, tween;
    _lazyLookup = {};
    _lazyTweens.length = 0;
    for (i = 0; i < l; i++) {
      tween = a[i];
      tween && tween._lazy && (tween.render(tween._lazy[0], tween._lazy[1], true)._lazy = 0);
    }
  };
  var _isRevertWorthy = function _isRevertWorthy2(animation) {
    return !!(animation._initted || animation._startAt || animation.add);
  };
  var _lazySafeRender = function _lazySafeRender2(animation, time, suppressEvents, force) {
    _lazyTweens.length && !_reverting && _lazyRender();
    animation.render(time, suppressEvents, force || !!(_reverting && time < 0 && _isRevertWorthy(animation)));
    _lazyTweens.length && !_reverting && _lazyRender();
  };
  var _numericIfPossible = function _numericIfPossible2(value) {
    var n = parseFloat(value);
    return (n || n === 0) && (value + "").match(_delimitedValueExp).length < 2 ? n : _isString(value) ? value.trim() : value;
  };
  var _passThrough = function _passThrough2(p) {
    return p;
  };
  var _setDefaults = function _setDefaults2(obj, defaults2) {
    for (var p in defaults2) {
      p in obj || (obj[p] = defaults2[p]);
    }
    return obj;
  };
  var _setKeyframeDefaults = function _setKeyframeDefaults2(excludeDuration) {
    return function(obj, defaults2) {
      for (var p in defaults2) {
        p in obj || p === "duration" && excludeDuration || p === "ease" || (obj[p] = defaults2[p]);
      }
    };
  };
  var _merge = function _merge2(base, toMerge) {
    for (var p in toMerge) {
      base[p] = toMerge[p];
    }
    return base;
  };
  var _mergeDeep = function _mergeDeep2(base, toMerge) {
    for (var p in toMerge) {
      p !== "__proto__" && p !== "constructor" && p !== "prototype" && (base[p] = _isObject(toMerge[p]) ? _mergeDeep2(base[p] || (base[p] = {}), toMerge[p]) : toMerge[p]);
    }
    return base;
  };
  var _copyExcluding = function _copyExcluding2(obj, excluding) {
    var copy = {}, p;
    for (p in obj) {
      p in excluding || (copy[p] = obj[p]);
    }
    return copy;
  };
  var _inheritDefaults = function _inheritDefaults2(vars) {
    var parent = vars.parent || _globalTimeline, func = vars.keyframes ? _setKeyframeDefaults(_isArray(vars.keyframes)) : _setDefaults;
    if (_isNotFalse(vars.inherit)) {
      while (parent) {
        func(vars, parent.vars.defaults);
        parent = parent.parent || parent._dp;
      }
    }
    return vars;
  };
  var _arraysMatch = function _arraysMatch2(a1, a2) {
    var i = a1.length, match = i === a2.length;
    while (match && i-- && a1[i] === a2[i]) {
    }
    return i < 0;
  };
  var _addLinkedListItem = function _addLinkedListItem2(parent, child, firstProp, lastProp, sortBy) {
    if (firstProp === void 0) {
      firstProp = "_first";
    }
    if (lastProp === void 0) {
      lastProp = "_last";
    }
    var prev = parent[lastProp], t;
    if (sortBy) {
      t = child[sortBy];
      while (prev && prev[sortBy] > t) {
        prev = prev._prev;
      }
    }
    if (prev) {
      child._next = prev._next;
      prev._next = child;
    } else {
      child._next = parent[firstProp];
      parent[firstProp] = child;
    }
    if (child._next) {
      child._next._prev = child;
    } else {
      parent[lastProp] = child;
    }
    child._prev = prev;
    child.parent = child._dp = parent;
    return child;
  };
  var _removeLinkedListItem = function _removeLinkedListItem2(parent, child, firstProp, lastProp) {
    if (firstProp === void 0) {
      firstProp = "_first";
    }
    if (lastProp === void 0) {
      lastProp = "_last";
    }
    var prev = child._prev, next = child._next;
    if (prev) {
      prev._next = next;
    } else if (parent[firstProp] === child) {
      parent[firstProp] = next;
    }
    if (next) {
      next._prev = prev;
    } else if (parent[lastProp] === child) {
      parent[lastProp] = prev;
    }
    child._next = child._prev = child.parent = null;
  };
  var _removeFromParent = function _removeFromParent2(child, onlyIfParentHasAutoRemove) {
    child.parent && (!onlyIfParentHasAutoRemove || child.parent.autoRemoveChildren) && child.parent.remove && child.parent.remove(child);
    child._act = 0;
  };
  var _uncache = function _uncache2(animation, child) {
    if (animation && (!child || child._end > animation._dur || child._start < 0)) {
      var a = animation;
      while (a) {
        a._dirty = 1;
        a = a.parent;
      }
    }
    return animation;
  };
  var _recacheAncestors = function _recacheAncestors2(animation) {
    var parent = animation.parent;
    while (parent && parent.parent) {
      parent._dirty = 1;
      parent.totalDuration();
      parent = parent.parent;
    }
    return animation;
  };
  var _rewindStartAt = function _rewindStartAt2(tween, totalTime, suppressEvents, force) {
    return tween._startAt && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween.vars.immediateRender && !tween.vars.autoRevert || tween._startAt.render(totalTime, true, force));
  };
  var _hasNoPausedAncestors = function _hasNoPausedAncestors2(animation) {
    return !animation || animation._ts && _hasNoPausedAncestors2(animation.parent);
  };
  var _elapsedCycleDuration = function _elapsedCycleDuration2(animation) {
    return animation._repeat ? _animationCycle(animation._tTime, animation = animation.duration() + animation._rDelay) * animation : 0;
  };
  var _animationCycle = function _animationCycle2(tTime, cycleDuration) {
    var whole = Math.floor(tTime = _roundPrecise(tTime / cycleDuration));
    return tTime && whole === tTime ? whole - 1 : whole;
  };
  var _parentToChildTotalTime = function _parentToChildTotalTime2(parentTime, child) {
    return (parentTime - child._start) * child._ts + (child._ts >= 0 ? 0 : child._dirty ? child.totalDuration() : child._tDur);
  };
  var _setEnd = function _setEnd2(animation) {
    return animation._end = _roundPrecise(animation._start + (animation._tDur / Math.abs(animation._ts || animation._rts || _tinyNum) || 0));
  };
  var _alignPlayhead = function _alignPlayhead2(animation, totalTime) {
    var parent = animation._dp;
    if (parent && parent.smoothChildTiming && animation._ts) {
      animation._start = _roundPrecise(parent._time - (animation._ts > 0 ? totalTime / animation._ts : ((animation._dirty ? animation.totalDuration() : animation._tDur) - totalTime) / -animation._ts));
      _setEnd(animation);
      parent._dirty || _uncache(parent, animation);
    }
    return animation;
  };
  var _postAddChecks = function _postAddChecks2(timeline2, child) {
    var t;
    if (child._time || !child._dur && child._initted || child._start < timeline2._time && (child._dur || !child.add)) {
      t = _parentToChildTotalTime(timeline2.rawTime(), child);
      if (!child._dur || _clamp(0, child.totalDuration(), t) - child._tTime > _tinyNum) {
        child.render(t, true);
      }
    }
    if (_uncache(timeline2, child)._dp && timeline2._initted && timeline2._time >= timeline2._dur && timeline2._ts) {
      if (timeline2._dur < timeline2.duration()) {
        t = timeline2;
        while (t._dp) {
          t.rawTime() >= 0 && t.totalTime(t._tTime);
          t = t._dp;
        }
      }
      timeline2._zTime = -_tinyNum;
    }
  };
  var _addToTimeline = function _addToTimeline2(timeline2, child, position, skipChecks) {
    child.parent && _removeFromParent(child);
    child._start = _roundPrecise((_isNumber(position) ? position : !position && _isFromOrFromStart(child) && (!timeline2._last || timeline2._last._start >= timeline2._time) ? timeline2._last ? timeline2._last._start : timeline2._time : position || timeline2 !== _globalTimeline ? _parsePosition(timeline2, position, child) : timeline2._time) + child._delay);
    child._end = _roundPrecise(child._start + (child.totalDuration() / Math.abs(child.timeScale()) || 0));
    _addLinkedListItem(timeline2, child, "_first", "_last", timeline2._sort ? "_start" : 0);
    _isFromOrFromStart(child) || (timeline2._recent = child);
    skipChecks || _postAddChecks(timeline2, child);
    timeline2._ts < 0 && _alignPlayhead(timeline2, timeline2._tTime);
    return timeline2;
  };
  var _scrollTrigger = function _scrollTrigger2(animation, trigger) {
    return (_globals.ScrollTrigger || _missingPlugin("scrollTrigger", trigger)) && _globals.ScrollTrigger.create(trigger, animation);
  };
  var _attemptInitTween = function _attemptInitTween2(tween, time, force, suppressEvents, tTime) {
    _initTween(tween, time, tTime);
    if (!tween._initted) {
      return 1;
    }
    if (!force && tween._pt && !_reverting && (tween._dur && tween.vars.lazy !== false || !tween._dur && tween.vars.lazy) && _lastRenderedFrame !== _ticker.frame) {
      _lazyTweens.push(tween);
      tween._lazy = [tTime, suppressEvents];
      return 1;
    }
  };
  var _parentPlayheadIsBeforeStart = function _parentPlayheadIsBeforeStart2(_ref) {
    var parent = _ref.parent;
    return parent && parent._ts && parent._initted && !parent._lock && (parent.rawTime() < 0 || _parentPlayheadIsBeforeStart2(parent));
  };
  var _isFromOrFromStart = function _isFromOrFromStart2(_ref2) {
    var data = _ref2.data;
    return data === "isFromStart" || data === "isStart";
  };
  var _renderZeroDurationTween = function _renderZeroDurationTween2(tween, totalTime, suppressEvents, force) {
    var prevRatio = tween.ratio, ratio = totalTime < 0 || !totalTime && (!tween._start && _parentPlayheadIsBeforeStart(tween) && !(!tween._initted && _isFromOrFromStart(tween)) || (tween._ts < 0 || tween._dp._ts < 0) && !_isFromOrFromStart(tween)) ? 0 : 1, repeatDelay = tween._rDelay, tTime = 0, pt, iteration, prevIteration;
    if (repeatDelay && tween._repeat) {
      tTime = _clamp(0, tween._tDur, totalTime);
      iteration = _animationCycle(tTime, repeatDelay);
      tween._yoyo && iteration & 1 && (ratio = 1 - ratio);
      if (iteration !== _animationCycle(tween._tTime, repeatDelay)) {
        prevRatio = 1 - ratio;
        tween.vars.repeatRefresh && tween._initted && tween.invalidate();
      }
    }
    if (ratio !== prevRatio || _reverting || force || tween._zTime === _tinyNum || !totalTime && tween._zTime) {
      if (!tween._initted && _attemptInitTween(tween, totalTime, force, suppressEvents, tTime)) {
        return;
      }
      prevIteration = tween._zTime;
      tween._zTime = totalTime || (suppressEvents ? _tinyNum : 0);
      suppressEvents || (suppressEvents = totalTime && !prevIteration);
      tween.ratio = ratio;
      tween._from && (ratio = 1 - ratio);
      tween._time = 0;
      tween._tTime = tTime;
      pt = tween._pt;
      while (pt) {
        pt.r(ratio, pt.d);
        pt = pt._next;
      }
      totalTime < 0 && _rewindStartAt(tween, totalTime, suppressEvents, true);
      tween._onUpdate && !suppressEvents && _callback(tween, "onUpdate");
      tTime && tween._repeat && !suppressEvents && tween.parent && _callback(tween, "onRepeat");
      if ((totalTime >= tween._tDur || totalTime < 0) && tween.ratio === ratio) {
        ratio && _removeFromParent(tween, 1);
        if (!suppressEvents && !_reverting) {
          _callback(tween, ratio ? "onComplete" : "onReverseComplete", true);
          tween._prom && tween._prom();
        }
      }
    } else if (!tween._zTime) {
      tween._zTime = totalTime;
    }
  };
  var _findNextPauseTween = function _findNextPauseTween2(animation, prevTime, time) {
    var child;
    if (time > prevTime) {
      child = animation._first;
      while (child && child._start <= time) {
        if (child.data === "isPause" && child._start > prevTime) {
          return child;
        }
        child = child._next;
      }
    } else {
      child = animation._last;
      while (child && child._start >= time) {
        if (child.data === "isPause" && child._start < prevTime) {
          return child;
        }
        child = child._prev;
      }
    }
  };
  var _setDuration = function _setDuration2(animation, duration, skipUncache, leavePlayhead) {
    var repeat = animation._repeat, dur = _roundPrecise(duration) || 0, totalProgress = animation._tTime / animation._tDur;
    totalProgress && !leavePlayhead && (animation._time *= dur / animation._dur);
    animation._dur = dur;
    animation._tDur = !repeat ? dur : repeat < 0 ? 1e10 : _roundPrecise(dur * (repeat + 1) + animation._rDelay * repeat);
    totalProgress > 0 && !leavePlayhead && _alignPlayhead(animation, animation._tTime = animation._tDur * totalProgress);
    animation.parent && _setEnd(animation);
    skipUncache || _uncache(animation.parent, animation);
    return animation;
  };
  var _onUpdateTotalDuration = function _onUpdateTotalDuration2(animation) {
    return animation instanceof Timeline ? _uncache(animation) : _setDuration(animation, animation._dur);
  };
  var _zeroPosition = {
    _start: 0,
    endTime: _emptyFunc,
    totalDuration: _emptyFunc
  };
  var _parsePosition = function _parsePosition2(animation, position, percentAnimation) {
    var labels = animation.labels, recent = animation._recent || _zeroPosition, clippedDuration = animation.duration() >= _bigNum ? recent.endTime(false) : animation._dur, i, offset, isPercent;
    if (_isString(position) && (isNaN(position) || position in labels)) {
      offset = position.charAt(0);
      isPercent = position.substr(-1) === "%";
      i = position.indexOf("=");
      if (offset === "<" || offset === ">") {
        i >= 0 && (position = position.replace(/=/, ""));
        return (offset === "<" ? recent._start : recent.endTime(recent._repeat >= 0)) + (parseFloat(position.substr(1)) || 0) * (isPercent ? (i < 0 ? recent : percentAnimation).totalDuration() / 100 : 1);
      }
      if (i < 0) {
        position in labels || (labels[position] = clippedDuration);
        return labels[position];
      }
      offset = parseFloat(position.charAt(i - 1) + position.substr(i + 1));
      if (isPercent && percentAnimation) {
        offset = offset / 100 * (_isArray(percentAnimation) ? percentAnimation[0] : percentAnimation).totalDuration();
      }
      return i > 1 ? _parsePosition2(animation, position.substr(0, i - 1), percentAnimation) + offset : clippedDuration + offset;
    }
    return position == null ? clippedDuration : +position;
  };
  var _createTweenType = function _createTweenType2(type, params, timeline2) {
    var isLegacy = _isNumber(params[1]), varsIndex = (isLegacy ? 2 : 1) + (type < 2 ? 0 : 1), vars = params[varsIndex], irVars, parent;
    isLegacy && (vars.duration = params[1]);
    vars.parent = timeline2;
    if (type) {
      irVars = vars;
      parent = timeline2;
      while (parent && !("immediateRender" in irVars)) {
        irVars = parent.vars.defaults || {};
        parent = _isNotFalse(parent.vars.inherit) && parent.parent;
      }
      vars.immediateRender = _isNotFalse(irVars.immediateRender);
      type < 2 ? vars.runBackwards = 1 : vars.startAt = params[varsIndex - 1];
    }
    return new Tween(params[0], vars, params[varsIndex + 1]);
  };
  var _conditionalReturn = function _conditionalReturn2(value, func) {
    return value || value === 0 ? func(value) : func;
  };
  var _clamp = function _clamp2(min, max, value) {
    return value < min ? min : value > max ? max : value;
  };
  var getUnit = function getUnit2(value, v) {
    return !_isString(value) || !(v = _unitExp.exec(value)) ? "" : v[1];
  };
  var clamp = function clamp2(min, max, value) {
    return _conditionalReturn(value, function(v) {
      return _clamp(min, max, v);
    });
  };
  var _slice = [].slice;
  var _isArrayLike = function _isArrayLike2(value, nonEmpty) {
    return value && _isObject(value) && "length" in value && (!nonEmpty && !value.length || value.length - 1 in value && _isObject(value[0])) && !value.nodeType && value !== _win;
  };
  var _flatten = function _flatten2(ar, leaveStrings, accumulator) {
    if (accumulator === void 0) {
      accumulator = [];
    }
    return ar.forEach(function(value) {
      var _accumulator;
      return _isString(value) && !leaveStrings || _isArrayLike(value, 1) ? (_accumulator = accumulator).push.apply(_accumulator, toArray(value)) : accumulator.push(value);
    }) || accumulator;
  };
  var toArray = function toArray2(value, scope, leaveStrings) {
    return _context && !scope && _context.selector ? _context.selector(value) : _isString(value) && !leaveStrings && (_coreInitted || !_wake()) ? _slice.call((scope || _doc).querySelectorAll(value), 0) : _isArray(value) ? _flatten(value, leaveStrings) : _isArrayLike(value) ? _slice.call(value, 0) : value ? [value] : [];
  };
  var selector = function selector2(value) {
    value = toArray(value)[0] || _warn("Invalid scope") || {};
    return function(v) {
      var el = value.current || value.nativeElement || value;
      return toArray(v, el.querySelectorAll ? el : el === value ? _warn("Invalid scope") || _doc.createElement("div") : value);
    };
  };
  var shuffle = function shuffle2(a) {
    return a.sort(function() {
      return 0.5 - Math.random();
    });
  };
  var distribute = function distribute2(v) {
    if (_isFunction(v)) {
      return v;
    }
    var vars = _isObject(v) ? v : {
      each: v
    }, ease = _parseEase(vars.ease), from = vars.from || 0, base = parseFloat(vars.base) || 0, cache = {}, isDecimal = from > 0 && from < 1, ratios = isNaN(from) || isDecimal, axis = vars.axis, ratioX = from, ratioY = from;
    if (_isString(from)) {
      ratioX = ratioY = {
        center: 0.5,
        edges: 0.5,
        end: 1
      }[from] || 0;
    } else if (!isDecimal && ratios) {
      ratioX = from[0];
      ratioY = from[1];
    }
    return function(i, target, a) {
      var l = (a || vars).length, distances = cache[l], originX, originY, x, y, d, j, max, min, wrapAt;
      if (!distances) {
        wrapAt = vars.grid === "auto" ? 0 : (vars.grid || [1, _bigNum])[1];
        if (!wrapAt) {
          max = -_bigNum;
          while (max < (max = a[wrapAt++].getBoundingClientRect().left) && wrapAt < l) {
          }
          wrapAt < l && wrapAt--;
        }
        distances = cache[l] = [];
        originX = ratios ? Math.min(wrapAt, l) * ratioX - 0.5 : from % wrapAt;
        originY = wrapAt === _bigNum ? 0 : ratios ? l * ratioY / wrapAt - 0.5 : from / wrapAt | 0;
        max = 0;
        min = _bigNum;
        for (j = 0; j < l; j++) {
          x = j % wrapAt - originX;
          y = originY - (j / wrapAt | 0);
          distances[j] = d = !axis ? _sqrt(x * x + y * y) : Math.abs(axis === "y" ? y : x);
          d > max && (max = d);
          d < min && (min = d);
        }
        from === "random" && shuffle(distances);
        distances.max = max - min;
        distances.min = min;
        distances.v = l = (parseFloat(vars.amount) || parseFloat(vars.each) * (wrapAt > l ? l - 1 : !axis ? Math.max(wrapAt, l / wrapAt) : axis === "y" ? l / wrapAt : wrapAt) || 0) * (from === "edges" ? -1 : 1);
        distances.b = l < 0 ? base - l : base;
        distances.u = getUnit(vars.amount || vars.each) || 0;
        ease = ease && l < 0 ? _invertEase(ease) : ease;
      }
      l = (distances[i] - distances.min) / distances.max || 0;
      return _roundPrecise(distances.b + (ease ? ease(l) : l) * distances.v) + distances.u;
    };
  };
  var _roundModifier = function _roundModifier2(v) {
    var p = Math.pow(10, ((v + "").split(".")[1] || "").length);
    return function(raw) {
      var n = _roundPrecise(Math.round(parseFloat(raw) / v) * v * p);
      return (n - n % 1) / p + (_isNumber(raw) ? 0 : getUnit(raw));
    };
  };
  var snap = function snap2(snapTo, value) {
    var isArray = _isArray(snapTo), radius, is2D;
    if (!isArray && _isObject(snapTo)) {
      radius = isArray = snapTo.radius || _bigNum;
      if (snapTo.values) {
        snapTo = toArray(snapTo.values);
        if (is2D = !_isNumber(snapTo[0])) {
          radius *= radius;
        }
      } else {
        snapTo = _roundModifier(snapTo.increment);
      }
    }
    return _conditionalReturn(value, !isArray ? _roundModifier(snapTo) : _isFunction(snapTo) ? function(raw) {
      is2D = snapTo(raw);
      return Math.abs(is2D - raw) <= radius ? is2D : raw;
    } : function(raw) {
      var x = parseFloat(is2D ? raw.x : raw), y = parseFloat(is2D ? raw.y : 0), min = _bigNum, closest = 0, i = snapTo.length, dx, dy;
      while (i--) {
        if (is2D) {
          dx = snapTo[i].x - x;
          dy = snapTo[i].y - y;
          dx = dx * dx + dy * dy;
        } else {
          dx = Math.abs(snapTo[i] - x);
        }
        if (dx < min) {
          min = dx;
          closest = i;
        }
      }
      closest = !radius || min <= radius ? snapTo[closest] : raw;
      return is2D || closest === raw || _isNumber(raw) ? closest : closest + getUnit(raw);
    });
  };
  var random = function random2(min, max, roundingIncrement, returnFunction) {
    return _conditionalReturn(_isArray(min) ? !max : roundingIncrement === true ? !!(roundingIncrement = 0) : !returnFunction, function() {
      return _isArray(min) ? min[~~(Math.random() * min.length)] : (roundingIncrement = roundingIncrement || 1e-5) && (returnFunction = roundingIncrement < 1 ? Math.pow(10, (roundingIncrement + "").length - 2) : 1) && Math.floor(Math.round((min - roundingIncrement / 2 + Math.random() * (max - min + roundingIncrement * 0.99)) / roundingIncrement) * roundingIncrement * returnFunction) / returnFunction;
    });
  };
  var pipe = function pipe2() {
    for (var _len = arguments.length, functions = new Array(_len), _key = 0; _key < _len; _key++) {
      functions[_key] = arguments[_key];
    }
    return function(value) {
      return functions.reduce(function(v, f) {
        return f(v);
      }, value);
    };
  };
  var unitize = function unitize2(func, unit) {
    return function(value) {
      return func(parseFloat(value)) + (unit || getUnit(value));
    };
  };
  var normalize = function normalize2(min, max, value) {
    return mapRange(min, max, 0, 1, value);
  };
  var _wrapArray = function _wrapArray2(a, wrapper, value) {
    return _conditionalReturn(value, function(index) {
      return a[~~wrapper(index)];
    });
  };
  var wrap = function wrap2(min, max, value) {
    var range = max - min;
    return _isArray(min) ? _wrapArray(min, wrap2(0, min.length), max) : _conditionalReturn(value, function(value2) {
      return (range + (value2 - min) % range) % range + min;
    });
  };
  var wrapYoyo = function wrapYoyo2(min, max, value) {
    var range = max - min, total = range * 2;
    return _isArray(min) ? _wrapArray(min, wrapYoyo2(0, min.length - 1), max) : _conditionalReturn(value, function(value2) {
      value2 = (total + (value2 - min) % total) % total || 0;
      return min + (value2 > range ? total - value2 : value2);
    });
  };
  var _replaceRandom = function _replaceRandom2(s) {
    return s.replace(_randomExp, function(match) {
      var arIndex = match.indexOf("[") + 1, values = match.substring(arIndex || 7, arIndex ? match.indexOf("]") : match.length - 1).split(_commaDelimExp);
      return random(arIndex ? values : +values[0], arIndex ? 0 : +values[1], +values[2] || 1e-5);
    });
  };
  var mapRange = function mapRange2(inMin, inMax, outMin, outMax, value) {
    var inRange = inMax - inMin, outRange = outMax - outMin;
    return _conditionalReturn(value, function(value2) {
      return outMin + ((value2 - inMin) / inRange * outRange || 0);
    });
  };
  var interpolate = function interpolate2(start, end, progress, mutate) {
    var func = isNaN(start + end) ? 0 : function(p2) {
      return (1 - p2) * start + p2 * end;
    };
    if (!func) {
      var isString = _isString(start), master = {}, p, i, interpolators, l, il;
      progress === true && (mutate = 1) && (progress = null);
      if (isString) {
        start = {
          p: start
        };
        end = {
          p: end
        };
      } else if (_isArray(start) && !_isArray(end)) {
        interpolators = [];
        l = start.length;
        il = l - 2;
        for (i = 1; i < l; i++) {
          interpolators.push(interpolate2(start[i - 1], start[i]));
        }
        l--;
        func = function func2(p2) {
          p2 *= l;
          var i2 = Math.min(il, ~~p2);
          return interpolators[i2](p2 - i2);
        };
        progress = end;
      } else if (!mutate) {
        start = _merge(_isArray(start) ? [] : {}, start);
      }
      if (!interpolators) {
        for (p in end) {
          _addPropTween.call(master, start, p, "get", end[p]);
        }
        func = function func2(p2) {
          return _renderPropTweens(p2, master) || (isString ? start.p : start);
        };
      }
    }
    return _conditionalReturn(progress, func);
  };
  var _getLabelInDirection = function _getLabelInDirection2(timeline2, fromTime, backward) {
    var labels = timeline2.labels, min = _bigNum, p, distance, label;
    for (p in labels) {
      distance = labels[p] - fromTime;
      if (distance < 0 === !!backward && distance && min > (distance = Math.abs(distance))) {
        label = p;
        min = distance;
      }
    }
    return label;
  };
  var _callback = function _callback2(animation, type, executeLazyFirst) {
    var v = animation.vars, callback = v[type], prevContext = _context, context3 = animation._ctx, params, scope, result;
    if (!callback) {
      return;
    }
    params = v[type + "Params"];
    scope = v.callbackScope || animation;
    executeLazyFirst && _lazyTweens.length && _lazyRender();
    context3 && (_context = context3);
    result = params ? callback.apply(scope, params) : callback.call(scope);
    _context = prevContext;
    return result;
  };
  var _interrupt = function _interrupt2(animation) {
    _removeFromParent(animation);
    animation.scrollTrigger && animation.scrollTrigger.kill(!!_reverting);
    animation.progress() < 1 && _callback(animation, "onInterrupt");
    return animation;
  };
  var _quickTween;
  var _registerPluginQueue = [];
  var _createPlugin = function _createPlugin2(config3) {
    if (!config3) return;
    config3 = !config3.name && config3["default"] || config3;
    if (_windowExists() || config3.headless) {
      var name = config3.name, isFunc = _isFunction(config3), Plugin = name && !isFunc && config3.init ? function() {
        this._props = [];
      } : config3, instanceDefaults = {
        init: _emptyFunc,
        render: _renderPropTweens,
        add: _addPropTween,
        kill: _killPropTweensOf,
        modifier: _addPluginModifier,
        rawVars: 0
      }, statics = {
        targetTest: 0,
        get: 0,
        getSetter: _getSetter,
        aliases: {},
        register: 0
      };
      _wake();
      if (config3 !== Plugin) {
        if (_plugins[name]) {
          return;
        }
        _setDefaults(Plugin, _setDefaults(_copyExcluding(config3, instanceDefaults), statics));
        _merge(Plugin.prototype, _merge(instanceDefaults, _copyExcluding(config3, statics)));
        _plugins[Plugin.prop = name] = Plugin;
        if (config3.targetTest) {
          _harnessPlugins.push(Plugin);
          _reservedProps[name] = 1;
        }
        name = (name === "css" ? "CSS" : name.charAt(0).toUpperCase() + name.substr(1)) + "Plugin";
      }
      _addGlobal(name, Plugin);
      config3.register && config3.register(gsap, Plugin, PropTween);
    } else {
      _registerPluginQueue.push(config3);
    }
  };
  var _255 = 255;
  var _colorLookup = {
    aqua: [0, _255, _255],
    lime: [0, _255, 0],
    silver: [192, 192, 192],
    black: [0, 0, 0],
    maroon: [128, 0, 0],
    teal: [0, 128, 128],
    blue: [0, 0, _255],
    navy: [0, 0, 128],
    white: [_255, _255, _255],
    olive: [128, 128, 0],
    yellow: [_255, _255, 0],
    orange: [_255, 165, 0],
    gray: [128, 128, 128],
    purple: [128, 0, 128],
    green: [0, 128, 0],
    red: [_255, 0, 0],
    pink: [_255, 192, 203],
    cyan: [0, _255, _255],
    transparent: [_255, _255, _255, 0]
  };
  var _hue = function _hue2(h, m1, m2) {
    h += h < 0 ? 1 : h > 1 ? -1 : 0;
    return (h * 6 < 1 ? m1 + (m2 - m1) * h * 6 : h < 0.5 ? m2 : h * 3 < 2 ? m1 + (m2 - m1) * (2 / 3 - h) * 6 : m1) * _255 + 0.5 | 0;
  };
  var splitColor = function splitColor2(v, toHSL, forceAlpha) {
    var a = !v ? _colorLookup.black : _isNumber(v) ? [v >> 16, v >> 8 & _255, v & _255] : 0, r, g, b, h, s, l, max, min, d, wasHSL;
    if (!a) {
      if (v.substr(-1) === ",") {
        v = v.substr(0, v.length - 1);
      }
      if (_colorLookup[v]) {
        a = _colorLookup[v];
      } else if (v.charAt(0) === "#") {
        if (v.length < 6) {
          r = v.charAt(1);
          g = v.charAt(2);
          b = v.charAt(3);
          v = "#" + r + r + g + g + b + b + (v.length === 5 ? v.charAt(4) + v.charAt(4) : "");
        }
        if (v.length === 9) {
          a = parseInt(v.substr(1, 6), 16);
          return [a >> 16, a >> 8 & _255, a & _255, parseInt(v.substr(7), 16) / 255];
        }
        v = parseInt(v.substr(1), 16);
        a = [v >> 16, v >> 8 & _255, v & _255];
      } else if (v.substr(0, 3) === "hsl") {
        a = wasHSL = v.match(_strictNumExp);
        if (!toHSL) {
          h = +a[0] % 360 / 360;
          s = +a[1] / 100;
          l = +a[2] / 100;
          g = l <= 0.5 ? l * (s + 1) : l + s - l * s;
          r = l * 2 - g;
          a.length > 3 && (a[3] *= 1);
          a[0] = _hue(h + 1 / 3, r, g);
          a[1] = _hue(h, r, g);
          a[2] = _hue(h - 1 / 3, r, g);
        } else if (~v.indexOf("=")) {
          a = v.match(_numExp);
          forceAlpha && a.length < 4 && (a[3] = 1);
          return a;
        }
      } else {
        a = v.match(_strictNumExp) || _colorLookup.transparent;
      }
      a = a.map(Number);
    }
    if (toHSL && !wasHSL) {
      r = a[0] / _255;
      g = a[1] / _255;
      b = a[2] / _255;
      max = Math.max(r, g, b);
      min = Math.min(r, g, b);
      l = (max + min) / 2;
      if (max === min) {
        h = s = 0;
      } else {
        d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h *= 60;
      }
      a[0] = ~~(h + 0.5);
      a[1] = ~~(s * 100 + 0.5);
      a[2] = ~~(l * 100 + 0.5);
    }
    forceAlpha && a.length < 4 && (a[3] = 1);
    return a;
  };
  var _colorOrderData = function _colorOrderData2(v) {
    var values = [], c = [], i = -1;
    v.split(_colorExp).forEach(function(v2) {
      var a = v2.match(_numWithUnitExp) || [];
      values.push.apply(values, a);
      c.push(i += a.length + 1);
    });
    values.c = c;
    return values;
  };
  var _formatColors = function _formatColors2(s, toHSL, orderMatchData) {
    var result = "", colors = (s + result).match(_colorExp), type = toHSL ? "hsla(" : "rgba(", i = 0, c, shell, d, l;
    if (!colors) {
      return s;
    }
    colors = colors.map(function(color) {
      return (color = splitColor(color, toHSL, 1)) && type + (toHSL ? color[0] + "," + color[1] + "%," + color[2] + "%," + color[3] : color.join(",")) + ")";
    });
    if (orderMatchData) {
      d = _colorOrderData(s);
      c = orderMatchData.c;
      if (c.join(result) !== d.c.join(result)) {
        shell = s.replace(_colorExp, "1").split(_numWithUnitExp);
        l = shell.length - 1;
        for (; i < l; i++) {
          result += shell[i] + (~c.indexOf(i) ? colors.shift() || type + "0,0,0,0)" : (d.length ? d : colors.length ? colors : orderMatchData).shift());
        }
      }
    }
    if (!shell) {
      shell = s.split(_colorExp);
      l = shell.length - 1;
      for (; i < l; i++) {
        result += shell[i] + colors[i];
      }
    }
    return result + shell[l];
  };
  var _colorExp = (function() {
    var s = "(?:\\b(?:(?:rgb|rgba|hsl|hsla)\\(.+?\\))|\\B#(?:[0-9a-f]{3,4}){1,2}\\b", p;
    for (p in _colorLookup) {
      s += "|" + p + "\\b";
    }
    return new RegExp(s + ")", "gi");
  })();
  var _hslExp = /hsl[a]?\(/;
  var _colorStringFilter = function _colorStringFilter2(a) {
    var combined = a.join(" "), toHSL;
    _colorExp.lastIndex = 0;
    if (_colorExp.test(combined)) {
      toHSL = _hslExp.test(combined);
      a[1] = _formatColors(a[1], toHSL);
      a[0] = _formatColors(a[0], toHSL, _colorOrderData(a[1]));
      return true;
    }
  };
  var _tickerActive;
  var _ticker = (function() {
    var _getTime = Date.now, _lagThreshold = 500, _adjustedLag = 33, _startTime = _getTime(), _lastUpdate = _startTime, _gap = 1e3 / 240, _nextTime = _gap, _listeners2 = [], _id, _req, _raf, _self, _delta, _i, _tick = function _tick2(v) {
      var elapsed = _getTime() - _lastUpdate, manual = v === true, overlap, dispatch, time, frame;
      (elapsed > _lagThreshold || elapsed < 0) && (_startTime += elapsed - _adjustedLag);
      _lastUpdate += elapsed;
      time = _lastUpdate - _startTime;
      overlap = time - _nextTime;
      if (overlap > 0 || manual) {
        frame = ++_self.frame;
        _delta = time - _self.time * 1e3;
        _self.time = time = time / 1e3;
        _nextTime += overlap + (overlap >= _gap ? 0 : _gap - overlap);
        dispatch = 1;
      }
      manual || (_id = _req(_tick2));
      if (dispatch) {
        for (_i = 0; _i < _listeners2.length; _i++) {
          _listeners2[_i](time, _delta, frame, v);
        }
      }
    };
    _self = {
      time: 0,
      frame: 0,
      tick: function tick() {
        _tick(true);
      },
      deltaRatio: function deltaRatio(fps) {
        return _delta / (1e3 / (fps || 60));
      },
      wake: function wake() {
        if (_coreReady) {
          if (!_coreInitted && _windowExists()) {
            _win = _coreInitted = window;
            _doc = _win.document || {};
            _globals.gsap = gsap;
            (_win.gsapVersions || (_win.gsapVersions = [])).push(gsap.version);
            _install(_installScope || _win.GreenSockGlobals || !_win.gsap && _win || {});
            _registerPluginQueue.forEach(_createPlugin);
          }
          _raf = typeof requestAnimationFrame !== "undefined" && requestAnimationFrame;
          _id && _self.sleep();
          _req = _raf || function(f) {
            return setTimeout(f, _nextTime - _self.time * 1e3 + 1 | 0);
          };
          _tickerActive = 1;
          _tick(2);
        }
      },
      sleep: function sleep() {
        (_raf ? cancelAnimationFrame : clearTimeout)(_id);
        _tickerActive = 0;
        _req = _emptyFunc;
      },
      lagSmoothing: function lagSmoothing(threshold, adjustedLag) {
        _lagThreshold = threshold || Infinity;
        _adjustedLag = Math.min(adjustedLag || 33, _lagThreshold);
      },
      fps: function fps(_fps) {
        _gap = 1e3 / (_fps || 240);
        _nextTime = _self.time * 1e3 + _gap;
      },
      add: function add(callback, once, prioritize) {
        var func = once ? function(t, d, f, v) {
          callback(t, d, f, v);
          _self.remove(func);
        } : callback;
        _self.remove(callback);
        _listeners2[prioritize ? "unshift" : "push"](func);
        _wake();
        return func;
      },
      remove: function remove(callback, i) {
        ~(i = _listeners2.indexOf(callback)) && _listeners2.splice(i, 1) && _i >= i && _i--;
      },
      _listeners: _listeners2
    };
    return _self;
  })();
  var _wake = function _wake2() {
    return !_tickerActive && _ticker.wake();
  };
  var _easeMap = {};
  var _customEaseExp = /^[\d.\-M][\d.\-,\s]/;
  var _quotesExp = /["']/g;
  var _parseObjectInString = function _parseObjectInString2(value) {
    var obj = {}, split = value.substr(1, value.length - 3).split(":"), key = split[0], i = 1, l = split.length, index, val, parsedVal;
    for (; i < l; i++) {
      val = split[i];
      index = i !== l - 1 ? val.lastIndexOf(",") : val.length;
      parsedVal = val.substr(0, index);
      obj[key] = isNaN(parsedVal) ? parsedVal.replace(_quotesExp, "").trim() : +parsedVal;
      key = val.substr(index + 1).trim();
    }
    return obj;
  };
  var _valueInParentheses = function _valueInParentheses2(value) {
    var open = value.indexOf("(") + 1, close = value.indexOf(")"), nested = value.indexOf("(", open);
    return value.substring(open, ~nested && nested < close ? value.indexOf(")", close + 1) : close);
  };
  var _configEaseFromString = function _configEaseFromString2(name) {
    var split = (name + "").split("("), ease = _easeMap[split[0]];
    return ease && split.length > 1 && ease.config ? ease.config.apply(null, ~name.indexOf("{") ? [_parseObjectInString(split[1])] : _valueInParentheses(name).split(",").map(_numericIfPossible)) : _easeMap._CE && _customEaseExp.test(name) ? _easeMap._CE("", name) : ease;
  };
  var _invertEase = function _invertEase2(ease) {
    return function(p) {
      return 1 - ease(1 - p);
    };
  };
  var _parseEase = function _parseEase2(ease, defaultEase) {
    return !ease ? defaultEase : (_isFunction(ease) ? ease : _easeMap[ease] || _configEaseFromString(ease)) || defaultEase;
  };
  var _insertEase = function _insertEase2(names, easeIn, easeOut, easeInOut) {
    if (easeOut === void 0) {
      easeOut = function easeOut2(p) {
        return 1 - easeIn(1 - p);
      };
    }
    if (easeInOut === void 0) {
      easeInOut = function easeInOut2(p) {
        return p < 0.5 ? easeIn(p * 2) / 2 : 1 - easeIn((1 - p) * 2) / 2;
      };
    }
    var ease = {
      easeIn,
      easeOut,
      easeInOut
    }, lowercaseName;
    _forEachName(names, function(name) {
      _easeMap[name] = _globals[name] = ease;
      _easeMap[lowercaseName = name.toLowerCase()] = easeOut;
      for (var p in ease) {
        _easeMap[lowercaseName + (p === "easeIn" ? ".in" : p === "easeOut" ? ".out" : ".inOut")] = _easeMap[name + "." + p] = ease[p];
      }
    });
    return ease;
  };
  var _easeInOutFromOut = function _easeInOutFromOut2(easeOut) {
    return function(p) {
      return p < 0.5 ? (1 - easeOut(1 - p * 2)) / 2 : 0.5 + easeOut((p - 0.5) * 2) / 2;
    };
  };
  var _configElastic = function _configElastic2(type, amplitude, period) {
    var p1 = amplitude >= 1 ? amplitude : 1, p2 = (period || (type ? 0.3 : 0.45)) / (amplitude < 1 ? amplitude : 1), p3 = p2 / _2PI * (Math.asin(1 / p1) || 0), easeOut = function easeOut2(p) {
      return p === 1 ? 1 : p1 * Math.pow(2, -10 * p) * _sin((p - p3) * p2) + 1;
    }, ease = type === "out" ? easeOut : type === "in" ? function(p) {
      return 1 - easeOut(1 - p);
    } : _easeInOutFromOut(easeOut);
    p2 = _2PI / p2;
    ease.config = function(amplitude2, period2) {
      return _configElastic2(type, amplitude2, period2);
    };
    return ease;
  };
  var _configBack = function _configBack2(type, overshoot) {
    if (overshoot === void 0) {
      overshoot = 1.70158;
    }
    var easeOut = function easeOut2(p) {
      return p ? --p * p * ((overshoot + 1) * p + overshoot) + 1 : 0;
    }, ease = type === "out" ? easeOut : type === "in" ? function(p) {
      return 1 - easeOut(1 - p);
    } : _easeInOutFromOut(easeOut);
    ease.config = function(overshoot2) {
      return _configBack2(type, overshoot2);
    };
    return ease;
  };
  _forEachName("Linear,Quad,Cubic,Quart,Quint,Strong", function(name, i) {
    var power = i < 5 ? i + 1 : i;
    _insertEase(name + ",Power" + (power - 1), i ? function(p) {
      return Math.pow(p, power);
    } : function(p) {
      return p;
    }, function(p) {
      return 1 - Math.pow(1 - p, power);
    }, function(p) {
      return p < 0.5 ? Math.pow(p * 2, power) / 2 : 1 - Math.pow((1 - p) * 2, power) / 2;
    });
  });
  _easeMap.Linear.easeNone = _easeMap.none = _easeMap.Linear.easeIn;
  _insertEase("Elastic", _configElastic("in"), _configElastic("out"), _configElastic());
  (function(n, c) {
    var n1 = 1 / c, n2 = 2 * n1, n3 = 2.5 * n1, easeOut = function easeOut2(p) {
      return p < n1 ? n * p * p : p < n2 ? n * Math.pow(p - 1.5 / c, 2) + 0.75 : p < n3 ? n * (p -= 2.25 / c) * p + 0.9375 : n * Math.pow(p - 2.625 / c, 2) + 0.984375;
    };
    _insertEase("Bounce", function(p) {
      return 1 - easeOut(1 - p);
    }, easeOut);
  })(7.5625, 2.75);
  _insertEase("Expo", function(p) {
    return Math.pow(2, 10 * (p - 1)) * p + p * p * p * p * p * p * (1 - p);
  });
  _insertEase("Circ", function(p) {
    return -(_sqrt(1 - p * p) - 1);
  });
  _insertEase("Sine", function(p) {
    return p === 1 ? 1 : -_cos(p * _HALF_PI) + 1;
  });
  _insertEase("Back", _configBack("in"), _configBack("out"), _configBack());
  _easeMap.SteppedEase = _easeMap.steps = _globals.SteppedEase = {
    config: function config(steps, immediateStart) {
      if (steps === void 0) {
        steps = 1;
      }
      var p1 = 1 / steps, p2 = steps + (immediateStart ? 0 : 1), p3 = immediateStart ? 1 : 0, max = 1 - _tinyNum;
      return function(p) {
        return ((p2 * _clamp(0, max, p) | 0) + p3) * p1;
      };
    }
  };
  _defaults.ease = _easeMap["quad.out"];
  _forEachName("onComplete,onUpdate,onStart,onRepeat,onReverseComplete,onInterrupt", function(name) {
    return _callbackNames += name + "," + name + "Params,";
  });
  var GSCache = function GSCache2(target, harness) {
    this.id = _gsID++;
    target._gsap = this;
    this.target = target;
    this.harness = harness;
    this.get = harness ? harness.get : _getProperty;
    this.set = harness ? harness.getSetter : _getSetter;
  };
  var Animation = /* @__PURE__ */ (function() {
    function Animation2(vars) {
      this.vars = vars;
      this._delay = +vars.delay || 0;
      if (this._repeat = vars.repeat === Infinity ? -2 : vars.repeat || 0) {
        this._rDelay = vars.repeatDelay || 0;
        this._yoyo = !!vars.yoyo || !!vars.yoyoEase;
      }
      this._ts = 1;
      _setDuration(this, +vars.duration, 1, 1);
      this.data = vars.data;
      if (_context) {
        this._ctx = _context;
        _context.data.push(this);
      }
      _tickerActive || _ticker.wake();
    }
    var _proto = Animation2.prototype;
    _proto.delay = function delay(value) {
      if (value || value === 0) {
        this.parent && this.parent.smoothChildTiming && this.startTime(this._start + value - this._delay);
        this._delay = value;
        return this;
      }
      return this._delay;
    };
    _proto.duration = function duration(value) {
      return arguments.length ? this.totalDuration(this._repeat > 0 ? value + (value + this._rDelay) * this._repeat : value) : this.totalDuration() && this._dur;
    };
    _proto.totalDuration = function totalDuration(value) {
      if (!arguments.length) {
        return this._tDur;
      }
      this._dirty = 0;
      return _setDuration(this, this._repeat < 0 ? value : (value - this._repeat * this._rDelay) / (this._repeat + 1));
    };
    _proto.totalTime = function totalTime(_totalTime, suppressEvents) {
      _wake();
      if (!arguments.length) {
        return this._tTime;
      }
      var parent = this._dp;
      if (parent && parent.smoothChildTiming && this._ts) {
        _alignPlayhead(this, _totalTime);
        !parent._dp || parent.parent || _postAddChecks(parent, this);
        while (parent && parent.parent) {
          if (parent.parent._time !== parent._start + (parent._ts >= 0 ? parent._tTime / parent._ts : (parent.totalDuration() - parent._tTime) / -parent._ts)) {
            parent.totalTime(parent._tTime, true);
          }
          parent = parent.parent;
        }
        if (!this.parent && this._dp.autoRemoveChildren && (this._ts > 0 && _totalTime < this._tDur || this._ts < 0 && _totalTime > 0 || !this._tDur && !_totalTime)) {
          _addToTimeline(this._dp, this, this._start - this._delay);
        }
      }
      if (this._tTime !== _totalTime || !this._dur && !suppressEvents || this._initted && Math.abs(this._zTime) === _tinyNum || !this._initted && this._dur && _totalTime || !_totalTime && !this._initted && (this.add || this._ptLookup)) {
        this._ts || (this._pTime = _totalTime);
        _lazySafeRender(this, _totalTime, suppressEvents);
      }
      return this;
    };
    _proto.time = function time(value, suppressEvents) {
      return arguments.length ? this.totalTime(Math.min(this.totalDuration(), value + _elapsedCycleDuration(this)) % (this._dur + this._rDelay) || (value ? this._dur : 0), suppressEvents) : this._time;
    };
    _proto.totalProgress = function totalProgress(value, suppressEvents) {
      return arguments.length ? this.totalTime(this.totalDuration() * value, suppressEvents) : this.totalDuration() ? Math.min(1, this._tTime / this._tDur) : this.rawTime() >= 0 && this._initted ? 1 : 0;
    };
    _proto.progress = function progress(value, suppressEvents) {
      return arguments.length ? this.totalTime(this.duration() * (this._yoyo && !(this.iteration() & 1) ? 1 - value : value) + _elapsedCycleDuration(this), suppressEvents) : this.duration() ? Math.min(1, this._time / this._dur) : this.rawTime() > 0 ? 1 : 0;
    };
    _proto.iteration = function iteration(value, suppressEvents) {
      var cycleDuration = this.duration() + this._rDelay;
      return arguments.length ? this.totalTime(this._time + (value - 1) * cycleDuration, suppressEvents) : this._repeat ? _animationCycle(this._tTime, cycleDuration) + 1 : 1;
    };
    _proto.timeScale = function timeScale(value, suppressEvents) {
      if (!arguments.length) {
        return this._rts === -_tinyNum ? 0 : this._rts;
      }
      if (this._rts === value) {
        return this;
      }
      var tTime = this.parent && this._ts ? _parentToChildTotalTime(this.parent._time, this) : this._tTime, wasReversed = this._rts < 0;
      this._rts = +value || 0;
      this._ts = this._ps || value === -_tinyNum ? 0 : this._rts;
      var tDur = this.totalDuration();
      if (wasReversed !== this._rts < 0 || tTime > 0 && tTime < tDur) this.totalTime(_clamp(-Math.abs(this._delay), tDur, tTime), suppressEvents !== false);
      _setEnd(this);
      return _recacheAncestors(this);
    };
    _proto.paused = function paused(value) {
      if (!arguments.length) {
        return this._ps;
      }
      if (this._ps !== value) {
        this._ps = value;
        if (value) {
          this._pTime = this._tTime || Math.max(-this._delay, this.rawTime());
          this._ts = this._act = 0;
        } else {
          _wake();
          this._ts = this._rts;
          var tTime = this.parent && !this.parent.smoothChildTiming ? this.rawTime() : this._tTime || this._pTime, suppress = this.progress() === 1 && Math.abs(this._zTime) !== _tinyNum, child;
          if (suppress) {
            this._tTime -= _tinyNum;
            child = this._first;
            while (child) {
              if (!child._dur && child._zTime < 0 && child._ts && child._start <= tTime + _tinyNum) {
                suppress = false;
                break;
              }
              child = child._next;
            }
          }
          this.totalTime(tTime, suppress);
        }
      }
      return this;
    };
    _proto.startTime = function startTime(value) {
      if (arguments.length) {
        this._start = _roundPrecise(value);
        var parent = this.parent || this._dp;
        parent && (parent._sort || !this.parent) && _addToTimeline(parent, this, this._start - this._delay);
        return this;
      }
      return this._start;
    };
    _proto.endTime = function endTime(includeRepeats) {
      return this._start + (_isNotFalse(includeRepeats) ? this.totalDuration() : this.duration()) / Math.abs(this._ts || 1);
    };
    _proto.rawTime = function rawTime(wrapRepeats) {
      var parent = this.parent || this._dp;
      return !parent ? this._tTime : wrapRepeats && (!this._ts || this._repeat && this._time && this.totalProgress() < 1) ? this._tTime % (this._dur + this._rDelay) : !this._ts ? this._tTime : _parentToChildTotalTime(parent.rawTime(wrapRepeats), this);
    };
    _proto.revert = function revert(config3) {
      if (config3 === void 0) {
        config3 = _revertConfig;
      }
      var prevIsReverting = _reverting;
      _reverting = config3;
      if (_isRevertWorthy(this)) {
        this.timeline && this.timeline.revert(config3);
        this.totalTime(-0.01, config3.suppressEvents);
      }
      this.data !== "nested" && config3.kill !== false && this.kill();
      _reverting = prevIsReverting;
      return this;
    };
    _proto.globalTime = function globalTime(rawTime) {
      var animation = this, time = arguments.length ? rawTime : animation.rawTime();
      while (animation) {
        time = animation._start + time / (Math.abs(animation._ts) || 1);
        animation = animation._dp;
      }
      return !this.parent && this._sat ? this._sat.globalTime(rawTime) : time;
    };
    _proto.repeat = function repeat(value) {
      if (arguments.length) {
        this._repeat = value === Infinity ? -2 : value;
        return _onUpdateTotalDuration(this);
      }
      return this._repeat === -2 ? Infinity : this._repeat;
    };
    _proto.repeatDelay = function repeatDelay(value) {
      if (arguments.length) {
        var time = this._time;
        this._rDelay = value;
        _onUpdateTotalDuration(this);
        return time ? this.time(time) : this;
      }
      return this._rDelay;
    };
    _proto.yoyo = function yoyo(value) {
      if (arguments.length) {
        this._yoyo = value;
        return this;
      }
      return this._yoyo;
    };
    _proto.seek = function seek(position, suppressEvents) {
      return this.totalTime(_parsePosition(this, position), _isNotFalse(suppressEvents));
    };
    _proto.restart = function restart(includeDelay, suppressEvents) {
      this.play().totalTime(includeDelay ? -this._delay : 0, _isNotFalse(suppressEvents));
      this._dur || (this._zTime = -_tinyNum);
      return this;
    };
    _proto.play = function play(from, suppressEvents) {
      from != null && this.seek(from, suppressEvents);
      return this.reversed(false).paused(false);
    };
    _proto.reverse = function reverse(from, suppressEvents) {
      from != null && this.seek(from || this.totalDuration(), suppressEvents);
      return this.reversed(true).paused(false);
    };
    _proto.pause = function pause(atTime, suppressEvents) {
      atTime != null && this.seek(atTime, suppressEvents);
      return this.paused(true);
    };
    _proto.resume = function resume() {
      return this.paused(false);
    };
    _proto.reversed = function reversed(value) {
      if (arguments.length) {
        !!value !== this.reversed() && this.timeScale(-this._rts || (value ? -_tinyNum : 0));
        return this;
      }
      return this._rts < 0;
    };
    _proto.invalidate = function invalidate() {
      this._initted = this._act = 0;
      this._zTime = -_tinyNum;
      return this;
    };
    _proto.isActive = function isActive() {
      var parent = this.parent || this._dp, start = this._start, rawTime;
      return !!(!parent || this._ts && this._initted && parent.isActive() && (rawTime = parent.rawTime(true)) >= start && rawTime < this.endTime(true) - _tinyNum);
    };
    _proto.eventCallback = function eventCallback(type, callback, params) {
      var vars = this.vars;
      if (arguments.length > 1) {
        if (!callback) {
          delete vars[type];
        } else {
          vars[type] = callback;
          params && (vars[type + "Params"] = params);
          type === "onUpdate" && (this._onUpdate = callback);
        }
        return this;
      }
      return vars[type];
    };
    _proto.then = function then(onFulfilled) {
      var self = this, prevProm = self._prom;
      return new Promise(function(resolve) {
        var f = _isFunction(onFulfilled) ? onFulfilled : _passThrough, _resolve = function _resolve2() {
          var _then = self.then;
          self.then = null;
          prevProm && prevProm();
          _isFunction(f) && (f = f(self)) && (f.then || f === self) && (self.then = _then);
          resolve(f);
          self.then = _then;
        };
        if (self._initted && self.totalProgress() === 1 && self._ts >= 0 || !self._tTime && self._ts < 0) {
          _resolve();
        } else {
          self._prom = _resolve;
        }
      });
    };
    _proto.kill = function kill() {
      _interrupt(this);
    };
    return Animation2;
  })();
  _setDefaults(Animation.prototype, {
    _time: 0,
    _start: 0,
    _end: 0,
    _tTime: 0,
    _tDur: 0,
    _dirty: 0,
    _repeat: 0,
    _yoyo: false,
    parent: null,
    _initted: false,
    _rDelay: 0,
    _ts: 1,
    _dp: 0,
    ratio: 0,
    _zTime: -_tinyNum,
    _prom: 0,
    _ps: false,
    _rts: 1
  });
  var Timeline = /* @__PURE__ */ (function(_Animation) {
    _inheritsLoose(Timeline2, _Animation);
    function Timeline2(vars, position) {
      var _this;
      if (vars === void 0) {
        vars = {};
      }
      _this = _Animation.call(this, vars) || this;
      _this.labels = {};
      _this.smoothChildTiming = !!vars.smoothChildTiming;
      _this.autoRemoveChildren = !!vars.autoRemoveChildren;
      _this._sort = _isNotFalse(vars.sortChildren);
      _globalTimeline && _addToTimeline(vars.parent || _globalTimeline, _assertThisInitialized(_this), position);
      vars.reversed && _this.reverse();
      vars.paused && _this.paused(true);
      vars.scrollTrigger && _scrollTrigger(_assertThisInitialized(_this), vars.scrollTrigger);
      return _this;
    }
    var _proto2 = Timeline2.prototype;
    _proto2.to = function to(targets, vars, position) {
      _createTweenType(0, arguments, this);
      return this;
    };
    _proto2.from = function from(targets, vars, position) {
      _createTweenType(1, arguments, this);
      return this;
    };
    _proto2.fromTo = function fromTo(targets, fromVars, toVars, position) {
      _createTweenType(2, arguments, this);
      return this;
    };
    _proto2.set = function set(targets, vars, position) {
      vars.duration = 0;
      vars.parent = this;
      _inheritDefaults(vars).repeatDelay || (vars.repeat = 0);
      vars.immediateRender = !!vars.immediateRender;
      new Tween(targets, vars, _parsePosition(this, position), 1);
      return this;
    };
    _proto2.call = function call(callback, params, position) {
      return _addToTimeline(this, Tween.delayedCall(0, callback, params), position);
    };
    _proto2.staggerTo = function staggerTo(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams) {
      vars.duration = duration;
      vars.stagger = vars.stagger || stagger;
      vars.onComplete = onCompleteAll;
      vars.onCompleteParams = onCompleteAllParams;
      vars.parent = this;
      new Tween(targets, vars, _parsePosition(this, position));
      return this;
    };
    _proto2.staggerFrom = function staggerFrom(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams) {
      vars.runBackwards = 1;
      _inheritDefaults(vars).immediateRender = _isNotFalse(vars.immediateRender);
      return this.staggerTo(targets, duration, vars, stagger, position, onCompleteAll, onCompleteAllParams);
    };
    _proto2.staggerFromTo = function staggerFromTo(targets, duration, fromVars, toVars, stagger, position, onCompleteAll, onCompleteAllParams) {
      toVars.startAt = fromVars;
      _inheritDefaults(toVars).immediateRender = _isNotFalse(toVars.immediateRender);
      return this.staggerTo(targets, duration, toVars, stagger, position, onCompleteAll, onCompleteAllParams);
    };
    _proto2.render = function render3(totalTime, suppressEvents, force) {
      var prevTime = this._time, tDur = this._dirty ? this.totalDuration() : this._tDur, dur = this._dur, tTime = totalTime <= 0 ? 0 : _roundPrecise(totalTime), crossingStart = this._zTime < 0 !== totalTime < 0 && (this._initted || !dur), time, child, next, iteration, cycleDuration, prevPaused, pauseTween, timeScale, prevStart, prevIteration, yoyo, isYoyo;
      this !== _globalTimeline && tTime > tDur && totalTime >= 0 && (tTime = tDur);
      if (tTime !== this._tTime || force || crossingStart) {
        if (prevTime !== this._time && dur) {
          tTime += this._time - prevTime;
          totalTime += this._time - prevTime;
        }
        time = tTime;
        prevStart = this._start;
        timeScale = this._ts;
        prevPaused = !timeScale;
        if (crossingStart) {
          dur || (prevTime = this._zTime);
          (totalTime || !suppressEvents) && (this._zTime = totalTime);
        }
        if (this._repeat) {
          yoyo = this._yoyo;
          cycleDuration = dur + this._rDelay;
          if (this._repeat < -1 && totalTime < 0) {
            return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
          }
          time = _roundPrecise(tTime % cycleDuration);
          if (tTime === tDur) {
            iteration = this._repeat;
            time = dur;
          } else {
            prevIteration = _roundPrecise(tTime / cycleDuration);
            iteration = ~~prevIteration;
            if (iteration && iteration === prevIteration) {
              time = dur;
              iteration--;
            }
            time > dur && (time = dur);
          }
          prevIteration = _animationCycle(this._tTime, cycleDuration);
          !prevTime && this._tTime && prevIteration !== iteration && this._tTime - prevIteration * cycleDuration - this._dur <= 0 && (prevIteration = iteration);
          if (yoyo && iteration & 1) {
            time = dur - time;
            isYoyo = 1;
          }
          if (iteration !== prevIteration && !this._lock) {
            var rewinding = yoyo && prevIteration & 1, doesWrap = rewinding === (yoyo && iteration & 1);
            iteration < prevIteration && (rewinding = !rewinding);
            prevTime = rewinding ? 0 : tTime % dur ? dur : tTime;
            this._lock = 1;
            this.render(prevTime || (isYoyo ? 0 : _roundPrecise(iteration * cycleDuration)), suppressEvents, !dur)._lock = 0;
            this._tTime = tTime;
            !suppressEvents && this.parent && _callback(this, "onRepeat");
            if (this.vars.repeatRefresh && !isYoyo) {
              this.invalidate()._lock = 1;
              prevIteration = iteration;
            }
            if (prevTime && prevTime !== this._time || prevPaused !== !this._ts || this.vars.onRepeat && !this.parent && !this._act) {
              return this;
            }
            dur = this._dur;
            tDur = this._tDur;
            if (doesWrap) {
              this._lock = 2;
              prevTime = rewinding ? dur : -1e-4;
              this.render(prevTime, true);
              this.vars.repeatRefresh && !isYoyo && this.invalidate();
            }
            this._lock = 0;
            if (!this._ts && !prevPaused) {
              return this;
            }
          }
        }
        if (this._hasPause && !this._forcing && this._lock < 2) {
          pauseTween = _findNextPauseTween(this, _roundPrecise(prevTime), _roundPrecise(time));
          if (pauseTween) {
            tTime -= time - (time = pauseTween._start);
          }
        }
        this._tTime = tTime;
        this._time = time;
        this._act = !!timeScale;
        if (!this._initted) {
          this._onUpdate = this.vars.onUpdate;
          this._initted = 1;
          this._zTime = totalTime;
          prevTime = 0;
        }
        if (!prevTime && tTime && dur && !suppressEvents && !prevIteration) {
          _callback(this, "onStart");
          if (this._tTime !== tTime) {
            return this;
          }
        }
        if (time >= prevTime && totalTime >= 0) {
          child = this._first;
          while (child) {
            next = child._next;
            if ((child._act || time >= child._start) && child._ts && pauseTween !== child) {
              if (child.parent !== this) {
                return this.render(totalTime, suppressEvents, force);
              }
              child.render(child._ts > 0 ? (time - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (time - child._start) * child._ts, suppressEvents, force);
              if (time !== this._time || !this._ts && !prevPaused) {
                pauseTween = 0;
                next && (tTime += this._zTime = -_tinyNum);
                break;
              }
            }
            child = next;
          }
        } else {
          child = this._last;
          var adjustedTime = totalTime < 0 ? totalTime : time;
          while (child) {
            next = child._prev;
            if ((child._act || adjustedTime <= child._end) && child._ts && pauseTween !== child) {
              if (child.parent !== this) {
                return this.render(totalTime, suppressEvents, force);
              }
              child.render(child._ts > 0 ? (adjustedTime - child._start) * child._ts : (child._dirty ? child.totalDuration() : child._tDur) + (adjustedTime - child._start) * child._ts, suppressEvents, force || _reverting && _isRevertWorthy(child));
              if (time !== this._time || !this._ts && !prevPaused) {
                pauseTween = 0;
                next && (tTime += this._zTime = adjustedTime ? -_tinyNum : _tinyNum);
                break;
              }
            }
            child = next;
          }
        }
        if (pauseTween && !suppressEvents) {
          this.pause();
          pauseTween.render(time >= prevTime ? 0 : -_tinyNum)._zTime = time >= prevTime ? 1 : -1;
          if (this._ts) {
            this._start = prevStart;
            _setEnd(this);
            return this.render(totalTime, suppressEvents, force);
          }
        }
        this._onUpdate && !suppressEvents && _callback(this, "onUpdate", true);
        if (tTime === tDur && this._tTime >= this.totalDuration() || !tTime && prevTime) {
          if (prevStart === this._start || Math.abs(timeScale) !== Math.abs(this._ts)) {
            if (!this._lock) {
              (totalTime || !dur) && (tTime === tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
              if (!suppressEvents && !(totalTime < 0 && !prevTime) && (tTime || prevTime || !tDur)) {
                _callback(this, tTime === tDur && totalTime >= 0 ? "onComplete" : "onReverseComplete", true);
                this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
              }
            }
          }
        }
      }
      return this;
    };
    _proto2.add = function add(child, position) {
      var _this2 = this;
      _isNumber(position) || (position = _parsePosition(this, position, child));
      if (!(child instanceof Animation)) {
        if (_isArray(child)) {
          child.forEach(function(obj) {
            return _this2.add(obj, position);
          });
          return this;
        }
        if (_isString(child)) {
          return this.addLabel(child, position);
        }
        if (_isFunction(child)) {
          child = Tween.delayedCall(0, child);
        } else {
          return this;
        }
      }
      return this !== child ? _addToTimeline(this, child, position) : this;
    };
    _proto2.getChildren = function getChildren(nested, tweens, timelines, ignoreBeforeTime) {
      if (nested === void 0) {
        nested = true;
      }
      if (tweens === void 0) {
        tweens = true;
      }
      if (timelines === void 0) {
        timelines = true;
      }
      if (ignoreBeforeTime === void 0) {
        ignoreBeforeTime = -_bigNum;
      }
      var a = [], child = this._first;
      while (child) {
        if (child._start >= ignoreBeforeTime) {
          if (child instanceof Tween) {
            tweens && a.push(child);
          } else {
            timelines && a.push(child);
            nested && a.push.apply(a, child.getChildren(true, tweens, timelines));
          }
        }
        child = child._next;
      }
      return a;
    };
    _proto2.getById = function getById2(id) {
      var animations = this.getChildren(1, 1, 1), i = animations.length;
      while (i--) {
        if (animations[i].vars.id === id) {
          return animations[i];
        }
      }
    };
    _proto2.remove = function remove(child) {
      if (_isString(child)) {
        return this.removeLabel(child);
      }
      if (_isFunction(child)) {
        return this.killTweensOf(child);
      }
      child.parent === this && _removeLinkedListItem(this, child);
      if (child === this._recent) {
        this._recent = this._last;
      }
      return _uncache(this);
    };
    _proto2.totalTime = function totalTime(_totalTime2, suppressEvents) {
      if (!arguments.length) {
        return this._tTime;
      }
      this._forcing = 1;
      if (!this._dp && this._ts) {
        this._start = _roundPrecise(_ticker.time - (this._ts > 0 ? _totalTime2 / this._ts : (this.totalDuration() - _totalTime2) / -this._ts));
      }
      _Animation.prototype.totalTime.call(this, _totalTime2, suppressEvents);
      this._forcing = 0;
      return this;
    };
    _proto2.addLabel = function addLabel(label, position) {
      this.labels[label] = _parsePosition(this, position);
      return this;
    };
    _proto2.removeLabel = function removeLabel(label) {
      delete this.labels[label];
      return this;
    };
    _proto2.addPause = function addPause(position, callback, params) {
      var t = Tween.delayedCall(0, callback || _emptyFunc, params);
      t.data = "isPause";
      this._hasPause = 1;
      return _addToTimeline(this, t, _parsePosition(this, position));
    };
    _proto2.removePause = function removePause(position) {
      var child = this._first;
      position = _parsePosition(this, position);
      while (child) {
        if (child._start === position && child.data === "isPause") {
          _removeFromParent(child);
        }
        child = child._next;
      }
    };
    _proto2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
      var tweens = this.getTweensOf(targets, onlyActive), i = tweens.length;
      while (i--) {
        _overwritingTween !== tweens[i] && tweens[i].kill(targets, props);
      }
      return this;
    };
    _proto2.getTweensOf = function getTweensOf2(targets, onlyActive) {
      var a = [], parsedTargets = toArray(targets), child = this._first, isGlobalTime = _isNumber(onlyActive), children;
      while (child) {
        if (child instanceof Tween) {
          if (_arrayContainsAny(child._targets, parsedTargets) && (isGlobalTime ? (!_overwritingTween || child._initted && child._ts) && child.globalTime(0) <= onlyActive && child.globalTime(child.totalDuration()) > onlyActive : !onlyActive || child.isActive())) {
            a.push(child);
          }
        } else if ((children = child.getTweensOf(parsedTargets, onlyActive)).length) {
          a.push.apply(a, children);
        }
        child = child._next;
      }
      return a;
    };
    _proto2.tweenTo = function tweenTo(position, vars) {
      vars = vars || {};
      var tl = this, endTime = _parsePosition(tl, position), _vars = vars, startAt = _vars.startAt, _onStart = _vars.onStart, onStartParams = _vars.onStartParams, immediateRender = _vars.immediateRender, initted, tween = Tween.to(tl, _setDefaults({
        ease: vars.ease || "none",
        lazy: false,
        immediateRender: false,
        time: endTime,
        overwrite: "auto",
        duration: vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale()) || _tinyNum,
        onStart: function onStart() {
          tl.pause();
          if (!initted) {
            var duration = vars.duration || Math.abs((endTime - (startAt && "time" in startAt ? startAt.time : tl._time)) / tl.timeScale());
            tween._dur !== duration && _setDuration(tween, duration, 0, 1).render(tween._time, true, true);
            initted = 1;
          }
          _onStart && _onStart.apply(tween, onStartParams || []);
        }
      }, vars));
      return immediateRender ? tween.render(0) : tween;
    };
    _proto2.tweenFromTo = function tweenFromTo(fromPosition, toPosition, vars) {
      return this.tweenTo(toPosition, _setDefaults({
        startAt: {
          time: _parsePosition(this, fromPosition)
        }
      }, vars));
    };
    _proto2.recent = function recent() {
      return this._recent;
    };
    _proto2.nextLabel = function nextLabel(afterTime) {
      if (afterTime === void 0) {
        afterTime = this._time;
      }
      return _getLabelInDirection(this, _parsePosition(this, afterTime));
    };
    _proto2.previousLabel = function previousLabel(beforeTime) {
      if (beforeTime === void 0) {
        beforeTime = this._time;
      }
      return _getLabelInDirection(this, _parsePosition(this, beforeTime), 1);
    };
    _proto2.currentLabel = function currentLabel(value) {
      return arguments.length ? this.seek(value, true) : this.previousLabel(this._time + _tinyNum);
    };
    _proto2.shiftChildren = function shiftChildren(amount, adjustLabels, ignoreBeforeTime) {
      if (ignoreBeforeTime === void 0) {
        ignoreBeforeTime = 0;
      }
      var child = this._first, labels = this.labels, p;
      amount = _roundPrecise(amount);
      while (child) {
        if (child._start >= ignoreBeforeTime) {
          child._start += amount;
          child._end += amount;
        }
        child = child._next;
      }
      if (adjustLabels) {
        for (p in labels) {
          if (labels[p] >= ignoreBeforeTime) {
            labels[p] += amount;
          }
        }
      }
      return _uncache(this);
    };
    _proto2.invalidate = function invalidate(soft) {
      var child = this._first;
      this._lock = 0;
      while (child) {
        child.invalidate(soft);
        child = child._next;
      }
      return _Animation.prototype.invalidate.call(this, soft);
    };
    _proto2.clear = function clear(includeLabels) {
      if (includeLabels === void 0) {
        includeLabels = true;
      }
      var child = this._first, next;
      while (child) {
        next = child._next;
        this.remove(child);
        child = next;
      }
      this._dp && (this._time = this._tTime = this._pTime = 0);
      includeLabels && (this.labels = {});
      return _uncache(this);
    };
    _proto2.totalDuration = function totalDuration(value) {
      var max = 0, self = this, child = self._last, prevStart = _bigNum, prev, start, parent;
      if (arguments.length) {
        return self.timeScale((self._repeat < 0 ? self.duration() : self.totalDuration()) / (self.reversed() ? -value : value));
      }
      if (self._dirty) {
        parent = self.parent;
        while (child) {
          prev = child._prev;
          child._dirty && child.totalDuration();
          start = child._start;
          if (start > prevStart && self._sort && child._ts && !self._lock) {
            self._lock = 1;
            _addToTimeline(self, child, start - child._delay, 1)._lock = 0;
          } else {
            prevStart = start;
          }
          if (start < 0 && child._ts) {
            max -= start;
            if (!parent && !self._dp || parent && parent.smoothChildTiming) {
              self._start += _roundPrecise(start / self._ts);
              self._time -= start;
              self._tTime -= start;
            }
            self.shiftChildren(-start, false, -Infinity);
            prevStart = 0;
          }
          child._end > max && child._ts && (max = child._end);
          child = prev;
        }
        _setDuration(self, self === _globalTimeline && self._time > max ? self._time : max, 1, 1);
        self._dirty = 0;
      }
      return self._tDur;
    };
    Timeline2.updateRoot = function updateRoot(time) {
      if (_globalTimeline._ts) {
        _lazySafeRender(_globalTimeline, _parentToChildTotalTime(time, _globalTimeline));
        _lastRenderedFrame = _ticker.frame;
      }
      if (_ticker.frame >= _nextGCFrame) {
        _nextGCFrame += _config.autoSleep || 120;
        var child = _globalTimeline._first;
        if (!child || !child._ts) {
          if (_config.autoSleep && _ticker._listeners.length < 2) {
            while (child && !child._ts) {
              child = child._next;
            }
            child || _ticker.sleep();
          }
        }
      }
    };
    return Timeline2;
  })(Animation);
  _setDefaults(Timeline.prototype, {
    _lock: 0,
    _hasPause: 0,
    _forcing: 0
  });
  var _addComplexStringPropTween = function _addComplexStringPropTween2(target, prop, start, end, setter, stringFilter, funcParam) {
    var pt = new PropTween(this._pt, target, prop, 0, 1, _renderComplexString, null, setter), index = 0, matchIndex = 0, result, startNums, color, endNum, chunk, startNum, hasRandom, a;
    pt.b = start;
    pt.e = end;
    start += "";
    end += "";
    if (hasRandom = ~end.indexOf("random(")) {
      end = _replaceRandom(end);
    }
    if (stringFilter) {
      a = [start, end];
      stringFilter(a, target, prop);
      start = a[0];
      end = a[1];
    }
    startNums = start.match(_complexStringNumExp) || [];
    while (result = _complexStringNumExp.exec(end)) {
      endNum = result[0];
      chunk = end.substring(index, result.index);
      if (color) {
        color = (color + 1) % 5;
      } else if (chunk.substr(-5) === "rgba(") {
        color = 1;
      }
      if (endNum !== startNums[matchIndex++]) {
        startNum = parseFloat(startNums[matchIndex - 1]) || 0;
        pt._pt = {
          _next: pt._pt,
          p: chunk || matchIndex === 1 ? chunk : ",",
          //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
          s: startNum,
          c: endNum.charAt(1) === "=" ? _parseRelative(startNum, endNum) - startNum : parseFloat(endNum) - startNum,
          m: color && color < 4 ? Math.round : 0
        };
        index = _complexStringNumExp.lastIndex;
      }
    }
    pt.c = index < end.length ? end.substring(index, end.length) : "";
    pt.fp = funcParam;
    if (_relExp.test(end) || hasRandom) {
      pt.e = 0;
    }
    this._pt = pt;
    return pt;
  };
  var _addPropTween = function _addPropTween2(target, prop, start, end, index, targets, modifier, stringFilter, funcParam, optional) {
    _isFunction(end) && (end = end(index || 0, target, targets));
    var currentValue = target[prop], parsedStart = start !== "get" ? start : !_isFunction(currentValue) ? currentValue : funcParam ? target[prop.indexOf("set") || !_isFunction(target["get" + prop.substr(3)]) ? prop : "get" + prop.substr(3)](funcParam) : target[prop](), setter = !_isFunction(currentValue) ? _setterPlain : funcParam ? _setterFuncWithParam : _setterFunc, pt;
    if (_isString(end)) {
      if (~end.indexOf("random(")) {
        end = _replaceRandom(end);
      }
      if (end.charAt(1) === "=") {
        pt = _parseRelative(parsedStart, end) + (getUnit(parsedStart) || 0);
        if (pt || pt === 0) {
          end = pt;
        }
      }
    }
    if (!optional || parsedStart !== end || _forceAllPropTweens) {
      if (!isNaN(parsedStart * end) && end !== "") {
        pt = new PropTween(this._pt, target, prop, +parsedStart || 0, end - (parsedStart || 0), typeof currentValue === "boolean" ? _renderBoolean : _renderPlain, 0, setter);
        funcParam && (pt.fp = funcParam);
        modifier && pt.modifier(modifier, this, target);
        return this._pt = pt;
      }
      !currentValue && !(prop in target) && _missingPlugin(prop, end);
      return _addComplexStringPropTween.call(this, target, prop, parsedStart, end, setter, stringFilter || _config.stringFilter, funcParam);
    }
  };
  var _processVars = function _processVars2(vars, index, target, targets, tween) {
    _isFunction(vars) && (vars = _parseFuncOrString(vars, tween, index, target, targets));
    if (!_isObject(vars) || vars.style && vars.nodeType || _isArray(vars) || _isTypedArray(vars)) {
      return _isString(vars) ? _parseFuncOrString(vars, tween, index, target, targets) : vars;
    }
    var copy = {}, p;
    for (p in vars) {
      copy[p] = _parseFuncOrString(vars[p], tween, index, target, targets);
    }
    return copy;
  };
  var _checkPlugin = function _checkPlugin2(property, vars, tween, index, target, targets) {
    var plugin, pt, ptLookup, i;
    if (_plugins[property] && (plugin = new _plugins[property]()).init(target, plugin.rawVars ? vars[property] : _processVars(vars[property], index, target, targets, tween), tween, index, targets) !== false) {
      tween._pt = pt = new PropTween(tween._pt, target, property, 0, 1, plugin.render, plugin, 0, plugin.priority);
      if (tween !== _quickTween) {
        ptLookup = tween._ptLookup[tween._targets.indexOf(target)];
        i = plugin._props.length;
        while (i--) {
          ptLookup[plugin._props[i]] = pt;
        }
      }
    }
    return plugin;
  };
  var _overwritingTween;
  var _forceAllPropTweens;
  var _initTween = function _initTween2(tween, time, tTime) {
    var vars = tween.vars, ease = vars.ease, startAt = vars.startAt, immediateRender = vars.immediateRender, lazy = vars.lazy, onUpdate = vars.onUpdate, runBackwards = vars.runBackwards, yoyoEase = vars.yoyoEase, keyframes = vars.keyframes, autoRevert = vars.autoRevert, dur = tween._dur, prevStartAt = tween._startAt, targets = tween._targets, parent = tween.parent, fullTargets = parent && parent.data === "nested" ? parent.vars.targets : targets, autoOverwrite = tween._overwrite === "auto" && !_suppressOverwrites, tl = tween.timeline, reverseEase = vars.easeReverse || yoyoEase, cleanVars, i, p, pt, target, hasPriority, gsData, harness, plugin, ptLookup, index, harnessVars, overwritten;
    tl && (!keyframes || !ease) && (ease = "none");
    tween._ease = _parseEase(ease, _defaults.ease);
    tween._rEase = reverseEase && (_parseEase(reverseEase) || tween._ease);
    tween._from = !tl && !!vars.runBackwards;
    if (tween._from) tween.ratio = 1;
    if (!tl || keyframes && !vars.stagger) {
      harness = targets[0] ? _getCache(targets[0]).harness : 0;
      harnessVars = harness && vars[harness.prop];
      cleanVars = _copyExcluding(vars, _reservedProps);
      if (prevStartAt) {
        prevStartAt._zTime < 0 && prevStartAt.progress(1);
        time < 0 && runBackwards && immediateRender && !autoRevert ? prevStartAt.render(-1, true) : prevStartAt.revert(runBackwards && dur ? _revertConfigNoKill : _startAtRevertConfig);
        prevStartAt._lazy = 0;
      }
      if (startAt) {
        _removeFromParent(tween._startAt = Tween.set(targets, _setDefaults({
          data: "isStart",
          overwrite: false,
          parent,
          immediateRender: true,
          lazy: !prevStartAt && _isNotFalse(lazy),
          startAt: null,
          delay: 0,
          onUpdate: onUpdate && function() {
            return _callback(tween, "onUpdate");
          },
          stagger: 0
        }, startAt)));
        tween._startAt._dp = 0;
        tween._startAt._sat = tween;
        time < 0 && (_reverting || !immediateRender && !autoRevert) && tween._startAt.revert(_revertConfigNoKill);
        if (immediateRender) {
          if (dur && time <= 0 && tTime <= 0) {
            time && (tween._zTime = time);
            return;
          }
        }
      } else if (runBackwards && dur) {
        if (!prevStartAt) {
          time && (immediateRender = false);
          p = _setDefaults({
            overwrite: false,
            data: "isFromStart",
            //we tag the tween with as "isFromStart" so that if [inside a plugin] we need to only do something at the very END of a tween, we have a way of identifying this tween as merely the one that's setting the beginning values for a "from()" tween. For example, clearProps in CSSPlugin should only get applied at the very END of a tween and without this tag, from(...{height:100, clearProps:"height", delay:1}) would wipe the height at the beginning of the tween and after 1 second, it'd kick back in.
            lazy: immediateRender && !prevStartAt && _isNotFalse(lazy),
            immediateRender,
            //zero-duration tweens render immediately by default, but if we're not specifically instructed to render this tween immediately, we should skip this and merely _init() to record the starting values (rendering them immediately would push them to completion which is wasteful in that case - we'd have to render(-1) immediately after)
            stagger: 0,
            parent
            //ensures that nested tweens that had a stagger are handled properly, like gsap.from(".class", {y: gsap.utils.wrap([-100,100]), stagger: 0.5})
          }, cleanVars);
          harnessVars && (p[harness.prop] = harnessVars);
          _removeFromParent(tween._startAt = Tween.set(targets, p));
          tween._startAt._dp = 0;
          tween._startAt._sat = tween;
          time < 0 && (_reverting ? tween._startAt.revert(_revertConfigNoKill) : tween._startAt.render(-1, true));
          tween._zTime = time;
          if (!immediateRender) {
            _initTween2(tween._startAt, _tinyNum, _tinyNum);
          } else if (!time) {
            return;
          }
        }
      }
      tween._pt = tween._ptCache = 0;
      lazy = dur && _isNotFalse(lazy) || lazy && !dur;
      for (i = 0; i < targets.length; i++) {
        target = targets[i];
        gsData = target._gsap || _harness(targets)[i]._gsap;
        tween._ptLookup[i] = ptLookup = {};
        _lazyLookup[gsData.id] && _lazyTweens.length && _lazyRender();
        index = fullTargets === targets ? i : fullTargets.indexOf(target);
        if (harness && (plugin = new harness()).init(target, harnessVars || cleanVars, tween, index, fullTargets) !== false) {
          tween._pt = pt = new PropTween(tween._pt, target, plugin.name, 0, 1, plugin.render, plugin, 0, plugin.priority);
          plugin._props.forEach(function(name) {
            ptLookup[name] = pt;
          });
          plugin.priority && (hasPriority = 1);
        }
        if (!harness || harnessVars) {
          for (p in cleanVars) {
            if (_plugins[p] && (plugin = _checkPlugin(p, cleanVars, tween, index, target, fullTargets))) {
              plugin.priority && (hasPriority = 1);
            } else {
              ptLookup[p] = pt = _addPropTween.call(tween, target, p, "get", cleanVars[p], index, fullTargets, 0, vars.stringFilter);
            }
          }
        }
        tween._op && tween._op[i] && tween.kill(target, tween._op[i]);
        if (autoOverwrite && tween._pt) {
          _overwritingTween = tween;
          _globalTimeline.killTweensOf(target, ptLookup, tween.globalTime(time));
          overwritten = !tween.parent;
          _overwritingTween = 0;
        }
        tween._pt && lazy && (_lazyLookup[gsData.id] = 1);
      }
      hasPriority && _sortPropTweensByPriority(tween);
      tween._onInit && tween._onInit(tween);
    }
    tween._onUpdate = onUpdate;
    tween._initted = (!tween._op || tween._pt) && !overwritten;
    keyframes && time <= 0 && tl.render(_bigNum, true, true);
  };
  var _updatePropTweens = function _updatePropTweens2(tween, property, value, start, startIsRelative, ratio, time, skipRecursion) {
    var ptCache = (tween._pt && tween._ptCache || (tween._ptCache = {}))[property], pt, rootPT, lookup, i;
    if (!ptCache) {
      ptCache = tween._ptCache[property] = [];
      lookup = tween._ptLookup;
      i = tween._targets.length;
      while (i--) {
        pt = lookup[i][property];
        if (pt && pt.d && pt.d._pt) {
          pt = pt.d._pt;
          while (pt && pt.p !== property && pt.fp !== property) {
            pt = pt._next;
          }
        }
        if (!pt) {
          _forceAllPropTweens = 1;
          tween.vars[property] = "+=0";
          _initTween(tween, time);
          _forceAllPropTweens = 0;
          return skipRecursion ? _warn(property + " not eligible for reset. Try splitting into individual properties") : 1;
        }
        ptCache.push(pt);
      }
    }
    i = ptCache.length;
    while (i--) {
      rootPT = ptCache[i];
      pt = rootPT._pt || rootPT;
      pt.s = (start || start === 0) && !startIsRelative ? start : pt.s + (start || 0) + ratio * pt.c;
      pt.c = value - pt.s;
      rootPT.e && (rootPT.e = _round(value) + getUnit(rootPT.e));
      rootPT.b && (rootPT.b = pt.s + getUnit(rootPT.b));
    }
  };
  var _addAliasesToVars = function _addAliasesToVars2(targets, vars) {
    var harness = targets[0] ? _getCache(targets[0]).harness : 0, propertyAliases = harness && harness.aliases, copy, p, i, aliases;
    if (!propertyAliases) {
      return vars;
    }
    copy = _merge({}, vars);
    for (p in propertyAliases) {
      if (p in copy) {
        aliases = propertyAliases[p].split(",");
        i = aliases.length;
        while (i--) {
          copy[aliases[i]] = copy[p];
        }
      }
    }
    return copy;
  };
  var _parseKeyframe = function _parseKeyframe2(prop, obj, allProps, easeEach) {
    var ease = obj.ease || easeEach || "power1.inOut", p, a;
    if (_isArray(obj)) {
      a = allProps[prop] || (allProps[prop] = []);
      obj.forEach(function(value, i) {
        return a.push({
          t: i / (obj.length - 1) * 100,
          v: value,
          e: ease
        });
      });
    } else {
      for (p in obj) {
        a = allProps[p] || (allProps[p] = []);
        p === "ease" || a.push({
          t: parseFloat(prop),
          v: obj[p],
          e: ease
        });
      }
    }
  };
  var _parseFuncOrString = function _parseFuncOrString2(value, tween, i, target, targets) {
    return _isFunction(value) ? value.call(tween, i, target, targets) : _isString(value) && ~value.indexOf("random(") ? _replaceRandom(value) : value;
  };
  var _staggerTweenProps = _callbackNames + "repeat,repeatDelay,yoyo,repeatRefresh,yoyoEase,easeReverse,autoRevert";
  var _staggerPropsToSkip = {};
  _forEachName(_staggerTweenProps + ",id,stagger,delay,duration,paused,scrollTrigger", function(name) {
    return _staggerPropsToSkip[name] = 1;
  });
  _staggerTweenProps = _staggerTweenProps.split(",");
  var Tween = /* @__PURE__ */ (function(_Animation2) {
    _inheritsLoose(Tween2, _Animation2);
    function Tween2(targets, vars, position, skipInherit) {
      var _this3;
      if (typeof vars === "number") {
        position.duration = vars;
        vars = position;
        position = null;
      }
      _this3 = _Animation2.call(this, skipInherit ? vars : _inheritDefaults(vars)) || this;
      var _this3$vars = _this3.vars, duration = _this3$vars.duration, delay = _this3$vars.delay, immediateRender = _this3$vars.immediateRender, stagger = _this3$vars.stagger, overwrite = _this3$vars.overwrite, keyframes = _this3$vars.keyframes, defaults2 = _this3$vars.defaults, scrollTrigger = _this3$vars.scrollTrigger, parent = vars.parent || _globalTimeline, parsedTargets = (_isArray(targets) || _isTypedArray(targets) ? _isNumber(targets[0]) : "length" in vars) ? [targets] : toArray(targets), tl, i, copy, l, p, curTarget, staggerFunc, staggerVarsToMerge;
      _this3._targets = parsedTargets.length ? _harness(parsedTargets) : _warn("GSAP target " + targets + " not found. https://gsap.com", !_config.nullTargetWarn) || [];
      _this3._ptLookup = [];
      _this3._overwrite = overwrite;
      if (keyframes || stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
        vars = _this3.vars;
        var easeReverse = vars.easeReverse || vars.yoyoEase;
        tl = _this3.timeline = new Timeline({
          data: "nested",
          defaults: defaults2 || {},
          targets: parent && parent.data === "nested" ? parent.vars.targets : parsedTargets
        });
        tl.kill();
        tl.parent = tl._dp = _assertThisInitialized(_this3);
        tl._start = 0;
        if (stagger || _isFuncOrString(duration) || _isFuncOrString(delay)) {
          l = parsedTargets.length;
          staggerFunc = stagger && distribute(stagger);
          if (_isObject(stagger)) {
            for (p in stagger) {
              if (~_staggerTweenProps.indexOf(p)) {
                staggerVarsToMerge || (staggerVarsToMerge = {});
                staggerVarsToMerge[p] = stagger[p];
              }
            }
          }
          for (i = 0; i < l; i++) {
            copy = _copyExcluding(vars, _staggerPropsToSkip);
            copy.stagger = 0;
            easeReverse && (copy.easeReverse = easeReverse);
            staggerVarsToMerge && _merge(copy, staggerVarsToMerge);
            curTarget = parsedTargets[i];
            copy.duration = +_parseFuncOrString(duration, _assertThisInitialized(_this3), i, curTarget, parsedTargets);
            copy.delay = (+_parseFuncOrString(delay, _assertThisInitialized(_this3), i, curTarget, parsedTargets) || 0) - _this3._delay;
            if (!stagger && l === 1 && copy.delay) {
              _this3._delay = delay = copy.delay;
              _this3._start += delay;
              copy.delay = 0;
            }
            tl.to(curTarget, copy, staggerFunc ? staggerFunc(i, curTarget, parsedTargets) : 0);
            tl._ease = _easeMap.none;
          }
          tl.duration() ? duration = delay = 0 : _this3.timeline = 0;
        } else if (keyframes) {
          _inheritDefaults(_setDefaults(tl.vars.defaults, {
            ease: "none"
          }));
          tl._ease = _parseEase(keyframes.ease || vars.ease || "none");
          var time = 0, a, kf, v;
          if (_isArray(keyframes)) {
            keyframes.forEach(function(frame) {
              return tl.to(parsedTargets, frame, ">");
            });
            tl.duration();
          } else {
            copy = {};
            for (p in keyframes) {
              p === "ease" || p === "easeEach" || _parseKeyframe(p, keyframes[p], copy, keyframes.easeEach);
            }
            for (p in copy) {
              a = copy[p].sort(function(a2, b) {
                return a2.t - b.t;
              });
              time = 0;
              for (i = 0; i < a.length; i++) {
                kf = a[i];
                v = {
                  ease: kf.e,
                  duration: (kf.t - (i ? a[i - 1].t : 0)) / 100 * duration
                };
                v[p] = kf.v;
                tl.to(parsedTargets, v, time);
                time += v.duration;
              }
            }
            tl.duration() < duration && tl.to({}, {
              duration: duration - tl.duration()
            });
          }
        }
        duration || _this3.duration(duration = tl.duration());
      } else {
        _this3.timeline = 0;
      }
      if (overwrite === true && !_suppressOverwrites) {
        _overwritingTween = _assertThisInitialized(_this3);
        _globalTimeline.killTweensOf(parsedTargets);
        _overwritingTween = 0;
      }
      _addToTimeline(parent, _assertThisInitialized(_this3), position);
      vars.reversed && _this3.reverse();
      vars.paused && _this3.paused(true);
      if (immediateRender || !duration && !keyframes && _this3._start === _roundPrecise(parent._time) && _isNotFalse(immediateRender) && _hasNoPausedAncestors(_assertThisInitialized(_this3)) && parent.data !== "nested") {
        _this3._tTime = -_tinyNum;
        _this3.render(Math.max(0, -delay) || 0);
      }
      scrollTrigger && _scrollTrigger(_assertThisInitialized(_this3), scrollTrigger);
      return _this3;
    }
    var _proto3 = Tween2.prototype;
    _proto3.render = function render3(totalTime, suppressEvents, force) {
      var prevTime = this._time, tDur = this._tDur, dur = this._dur, isNegative = totalTime < 0, tTime = totalTime > tDur - _tinyNum && !isNegative ? tDur : totalTime < _tinyNum ? 0 : totalTime, time, pt, iteration, cycleDuration, prevIteration, isYoyo, ratio, timeline2;
      if (!dur) {
        _renderZeroDurationTween(this, totalTime, suppressEvents, force);
      } else if (tTime !== this._tTime || !totalTime || force || !this._initted && this._tTime || this._startAt && this._zTime < 0 !== isNegative || this._lazy) {
        time = tTime;
        timeline2 = this.timeline;
        if (this._repeat) {
          cycleDuration = dur + this._rDelay;
          if (this._repeat < -1 && isNegative) {
            return this.totalTime(cycleDuration * 100 + totalTime, suppressEvents, force);
          }
          time = _roundPrecise(tTime % cycleDuration);
          if (tTime === tDur) {
            iteration = this._repeat;
            time = dur;
          } else {
            prevIteration = _roundPrecise(tTime / cycleDuration);
            iteration = ~~prevIteration;
            if (iteration && iteration === prevIteration) {
              time = dur;
              iteration--;
            } else if (time > dur) {
              time = dur;
            }
          }
          isYoyo = this._yoyo && iteration & 1;
          if (isYoyo) time = dur - time;
          prevIteration = _animationCycle(this._tTime, cycleDuration);
          if (time === prevTime && !force && this._initted && iteration === prevIteration) {
            this._tTime = tTime;
            return this;
          }
          if (iteration !== prevIteration) {
            if (this.vars.repeatRefresh && !isYoyo && !this._lock && time !== cycleDuration && this._initted) {
              this._lock = force = 1;
              this.render(_roundPrecise(cycleDuration * iteration), true).invalidate()._lock = 0;
            }
          }
        }
        if (!this._initted) {
          if (_attemptInitTween(this, isNegative ? totalTime : time, force, suppressEvents, tTime)) {
            this._tTime = 0;
            return this;
          }
          if (prevTime !== this._time && !(force && this.vars.repeatRefresh && iteration !== prevIteration)) {
            return this;
          }
          if (dur !== this._dur) {
            return this.render(totalTime, suppressEvents, force);
          }
        }
        if (this._rEase) {
          var inv = time < prevTime;
          if (inv !== this._inv) {
            var segDur = inv ? prevTime : dur - prevTime;
            this._inv = inv;
            if (this._from) this.ratio = 1 - this.ratio;
            this._invRatio = this.ratio;
            this._invTime = prevTime;
            this._invRecip = segDur ? (inv ? -1 : 1) / segDur : 0;
            this._invScale = inv ? -this.ratio : 1 - this.ratio;
            this._invEase = inv ? this._rEase : this._ease;
          }
          this.ratio = ratio = this._invRatio + this._invScale * this._invEase((time - this._invTime) * this._invRecip);
        } else {
          this.ratio = ratio = this._ease(time / dur);
        }
        if (this._from) this.ratio = ratio = 1 - ratio;
        this._tTime = tTime;
        this._time = time;
        if (!this._act && this._ts) {
          this._act = 1;
          this._lazy = 0;
        }
        if (!prevTime && tTime && !suppressEvents && !prevIteration) {
          _callback(this, "onStart");
          if (this._tTime !== tTime) {
            return this;
          }
        }
        pt = this._pt;
        while (pt) {
          pt.r(ratio, pt.d);
          pt = pt._next;
        }
        timeline2 && timeline2.render(totalTime < 0 ? totalTime : timeline2._dur * timeline2._ease(time / this._dur), suppressEvents, force) || this._startAt && (this._zTime = totalTime);
        if (this._onUpdate && !suppressEvents) {
          isNegative && _rewindStartAt(this, totalTime, suppressEvents, force);
          _callback(this, "onUpdate");
        }
        this._repeat && iteration !== prevIteration && this.vars.onRepeat && !suppressEvents && this.parent && _callback(this, "onRepeat");
        if ((tTime === this._tDur || !tTime) && this._tTime === tTime) {
          isNegative && !this._onUpdate && _rewindStartAt(this, totalTime, true, true);
          (totalTime || !dur) && (tTime === this._tDur && this._ts > 0 || !tTime && this._ts < 0) && _removeFromParent(this, 1);
          if (!suppressEvents && !(isNegative && !prevTime) && (tTime || prevTime || isYoyo)) {
            _callback(this, tTime === tDur ? "onComplete" : "onReverseComplete", true);
            this._prom && !(tTime < tDur && this.timeScale() > 0) && this._prom();
          }
        }
      }
      return this;
    };
    _proto3.targets = function targets() {
      return this._targets;
    };
    _proto3.invalidate = function invalidate(soft) {
      (!soft || !this.vars.runBackwards) && (this._startAt = 0);
      this._pt = this._op = this._onUpdate = this._lazy = this.ratio = 0;
      this._ptLookup = [];
      this.timeline && this.timeline.invalidate(soft);
      return _Animation2.prototype.invalidate.call(this, soft);
    };
    _proto3.resetTo = function resetTo(property, value, start, startIsRelative, skipRecursion) {
      _tickerActive || _ticker.wake();
      this._ts || this.play();
      var time = Math.min(this._dur, (this._dp._time - this._start) * this._ts), ratio;
      this._initted || _initTween(this, time);
      ratio = this._ease(time / this._dur);
      if (_updatePropTweens(this, property, value, start, startIsRelative, ratio, time, skipRecursion)) {
        return this.resetTo(property, value, start, startIsRelative, 1);
      }
      _alignPlayhead(this, 0);
      this.parent || _addLinkedListItem(this._dp, this, "_first", "_last", this._dp._sort ? "_start" : 0);
      return this.render(0);
    };
    _proto3.kill = function kill(targets, vars) {
      if (vars === void 0) {
        vars = "all";
      }
      if (!targets && (!vars || vars === "all")) {
        this._lazy = this._pt = 0;
        this.parent ? _interrupt(this) : this.scrollTrigger && this.scrollTrigger.kill(!!_reverting);
        return this;
      }
      if (this.timeline) {
        var tDur = this.timeline.totalDuration();
        this.timeline.killTweensOf(targets, vars, _overwritingTween && _overwritingTween.vars.overwrite !== true)._first || _interrupt(this);
        this.parent && tDur !== this.timeline.totalDuration() && _setDuration(this, this._dur * this.timeline._tDur / tDur, 0, 1);
        return this;
      }
      var parsedTargets = this._targets, killingTargets = targets ? toArray(targets) : parsedTargets, propTweenLookup = this._ptLookup, firstPT = this._pt, overwrittenProps, curLookup, curOverwriteProps, props, p, pt, i;
      if ((!vars || vars === "all") && _arraysMatch(parsedTargets, killingTargets)) {
        vars === "all" && (this._pt = 0);
        return _interrupt(this);
      }
      overwrittenProps = this._op = this._op || [];
      if (vars !== "all") {
        if (_isString(vars)) {
          p = {};
          _forEachName(vars, function(name) {
            return p[name] = 1;
          });
          vars = p;
        }
        vars = _addAliasesToVars(parsedTargets, vars);
      }
      i = parsedTargets.length;
      while (i--) {
        if (~killingTargets.indexOf(parsedTargets[i])) {
          curLookup = propTweenLookup[i];
          if (vars === "all") {
            overwrittenProps[i] = vars;
            props = curLookup;
            curOverwriteProps = {};
          } else {
            curOverwriteProps = overwrittenProps[i] = overwrittenProps[i] || {};
            props = vars;
          }
          for (p in props) {
            pt = curLookup && curLookup[p];
            if (pt) {
              if (!("kill" in pt.d) || pt.d.kill(p) === true) {
                _removeLinkedListItem(this, pt, "_pt");
              }
              delete curLookup[p];
            }
            if (curOverwriteProps !== "all") {
              curOverwriteProps[p] = 1;
            }
          }
        }
      }
      this._initted && !this._pt && firstPT && _interrupt(this);
      return this;
    };
    Tween2.to = function to(targets, vars) {
      return new Tween2(targets, vars, arguments[2]);
    };
    Tween2.from = function from(targets, vars) {
      return _createTweenType(1, arguments);
    };
    Tween2.delayedCall = function delayedCall(delay, callback, params, scope) {
      return new Tween2(callback, 0, {
        immediateRender: false,
        lazy: false,
        overwrite: false,
        delay,
        onComplete: callback,
        onReverseComplete: callback,
        onCompleteParams: params,
        onReverseCompleteParams: params,
        callbackScope: scope
      });
    };
    Tween2.fromTo = function fromTo(targets, fromVars, toVars) {
      return _createTweenType(2, arguments);
    };
    Tween2.set = function set(targets, vars) {
      vars.duration = 0;
      vars.repeatDelay || (vars.repeat = 0);
      return new Tween2(targets, vars);
    };
    Tween2.killTweensOf = function killTweensOf(targets, props, onlyActive) {
      return _globalTimeline.killTweensOf(targets, props, onlyActive);
    };
    return Tween2;
  })(Animation);
  _setDefaults(Tween.prototype, {
    _targets: [],
    _lazy: 0,
    _startAt: 0,
    _op: 0,
    _onInit: 0
  });
  _forEachName("staggerTo,staggerFrom,staggerFromTo", function(name) {
    Tween[name] = function() {
      var tl = new Timeline(), params = _slice.call(arguments, 0);
      params.splice(name === "staggerFromTo" ? 5 : 4, 0, 0);
      return tl[name].apply(tl, params);
    };
  });
  var _setterPlain = function _setterPlain2(target, property, value) {
    return target[property] = value;
  };
  var _setterFunc = function _setterFunc2(target, property, value) {
    return target[property](value);
  };
  var _setterFuncWithParam = function _setterFuncWithParam2(target, property, value, data) {
    return target[property](data.fp, value);
  };
  var _setterAttribute = function _setterAttribute2(target, property, value) {
    return target.setAttribute(property, value);
  };
  var _getSetter = function _getSetter2(target, property) {
    return _isFunction(target[property]) ? _setterFunc : _isUndefined(target[property]) && target.setAttribute ? _setterAttribute : _setterPlain;
  };
  var _renderPlain = function _renderPlain2(ratio, data) {
    return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e6) / 1e6, data);
  };
  var _renderBoolean = function _renderBoolean2(ratio, data) {
    return data.set(data.t, data.p, !!(data.s + data.c * ratio), data);
  };
  var _renderComplexString = function _renderComplexString2(ratio, data) {
    var pt = data._pt, s = "";
    if (!ratio && data.b) {
      s = data.b;
    } else if (ratio === 1 && data.e) {
      s = data.e;
    } else {
      while (pt) {
        s = pt.p + (pt.m ? pt.m(pt.s + pt.c * ratio) : Math.round((pt.s + pt.c * ratio) * 1e4) / 1e4) + s;
        pt = pt._next;
      }
      s += data.c;
    }
    data.set(data.t, data.p, s, data);
  };
  var _renderPropTweens = function _renderPropTweens2(ratio, data) {
    var pt = data._pt;
    while (pt) {
      pt.r(ratio, pt.d);
      pt = pt._next;
    }
  };
  var _addPluginModifier = function _addPluginModifier2(modifier, tween, target, property) {
    var pt = this._pt, next;
    while (pt) {
      next = pt._next;
      pt.p === property && pt.modifier(modifier, tween, target);
      pt = next;
    }
  };
  var _killPropTweensOf = function _killPropTweensOf2(property) {
    var pt = this._pt, hasNonDependentRemaining, next;
    while (pt) {
      next = pt._next;
      if (pt.p === property && !pt.op || pt.op === property) {
        _removeLinkedListItem(this, pt, "_pt");
      } else if (!pt.dep) {
        hasNonDependentRemaining = 1;
      }
      pt = next;
    }
    return !hasNonDependentRemaining;
  };
  var _setterWithModifier = function _setterWithModifier2(target, property, value, data) {
    data.mSet(target, property, data.m.call(data.tween, value, data.mt), data);
  };
  var _sortPropTweensByPriority = function _sortPropTweensByPriority2(parent) {
    var pt = parent._pt, next, pt2, first, last;
    while (pt) {
      next = pt._next;
      pt2 = first;
      while (pt2 && pt2.pr > pt.pr) {
        pt2 = pt2._next;
      }
      if (pt._prev = pt2 ? pt2._prev : last) {
        pt._prev._next = pt;
      } else {
        first = pt;
      }
      if (pt._next = pt2) {
        pt2._prev = pt;
      } else {
        last = pt;
      }
      pt = next;
    }
    parent._pt = first;
  };
  var PropTween = /* @__PURE__ */ (function() {
    function PropTween2(next, target, prop, start, change, renderer, data, setter, priority) {
      this.t = target;
      this.s = start;
      this.c = change;
      this.p = prop;
      this.r = renderer || _renderPlain;
      this.d = data || this;
      this.set = setter || _setterPlain;
      this.pr = priority || 0;
      this._next = next;
      if (next) {
        next._prev = this;
      }
    }
    var _proto4 = PropTween2.prototype;
    _proto4.modifier = function modifier(func, tween, target) {
      this.mSet = this.mSet || this.set;
      this.set = _setterWithModifier;
      this.m = func;
      this.mt = target;
      this.tween = tween;
    };
    return PropTween2;
  })();
  _forEachName(_callbackNames + "parent,duration,ease,delay,overwrite,runBackwards,startAt,yoyo,immediateRender,repeat,repeatDelay,data,paused,reversed,lazy,callbackScope,stringFilter,id,yoyoEase,stagger,inherit,repeatRefresh,keyframes,autoRevert,scrollTrigger,easeReverse", function(name) {
    return _reservedProps[name] = 1;
  });
  _globals.TweenMax = _globals.TweenLite = Tween;
  _globals.TimelineLite = _globals.TimelineMax = Timeline;
  _globalTimeline = new Timeline({
    sortChildren: false,
    defaults: _defaults,
    autoRemoveChildren: true,
    id: "root",
    smoothChildTiming: true
  });
  _config.stringFilter = _colorStringFilter;
  var _media = [];
  var _listeners = {};
  var _emptyArray = [];
  var _lastMediaTime = 0;
  var _contextID = 0;
  var _dispatch = function _dispatch2(type) {
    return (_listeners[type] || _emptyArray).map(function(f) {
      return f();
    });
  };
  var _onMediaChange = function _onMediaChange2() {
    var time = Date.now(), matches = [];
    if (time - _lastMediaTime > 2) {
      _dispatch("matchMediaInit");
      _media.forEach(function(c) {
        var queries = c.queries, conditions = c.conditions, match, p, anyMatch, toggled;
        for (p in queries) {
          match = _win.matchMedia(queries[p]).matches;
          match && (anyMatch = 1);
          if (match !== conditions[p]) {
            conditions[p] = match;
            toggled = 1;
          }
        }
        if (toggled) {
          c.revert();
          anyMatch && matches.push(c);
        }
      });
      _dispatch("matchMediaRevert");
      matches.forEach(function(c) {
        return c.onMatch(c, function(func) {
          return c.add(null, func);
        });
      });
      _lastMediaTime = time;
      _dispatch("matchMedia");
    }
  };
  var Context = /* @__PURE__ */ (function() {
    function Context2(func, scope) {
      this.selector = scope && selector(scope);
      this.data = [];
      this._r = [];
      this.isReverted = false;
      this.id = _contextID++;
      func && this.add(func);
    }
    var _proto5 = Context2.prototype;
    _proto5.add = function add(name, func, scope) {
      if (_isFunction(name)) {
        scope = func;
        func = name;
        name = _isFunction;
      }
      var self = this, f = function f2() {
        var prev = _context, prevSelector = self.selector, result;
        prev && prev !== self && prev.data.push(self);
        scope && (self.selector = selector(scope));
        _context = self;
        result = func.apply(self, arguments);
        _isFunction(result) && self._r.push(result);
        _context = prev;
        self.selector = prevSelector;
        self.isReverted = false;
        return result;
      };
      self.last = f;
      return name === _isFunction ? f(self, function(func2) {
        return self.add(null, func2);
      }) : name ? self[name] = f : f;
    };
    _proto5.ignore = function ignore(func) {
      var prev = _context;
      _context = null;
      func(this);
      _context = prev;
    };
    _proto5.getTweens = function getTweens() {
      var a = [];
      this.data.forEach(function(e) {
        return e instanceof Context2 ? a.push.apply(a, e.getTweens()) : e instanceof Tween && !(e.parent && e.parent.data === "nested") && a.push(e);
      });
      return a;
    };
    _proto5.clear = function clear() {
      this._r.length = this.data.length = 0;
    };
    _proto5.kill = function kill(revert, matchMedia2) {
      var _this4 = this;
      if (revert) {
        (function() {
          var tweens = _this4.getTweens(), i2 = _this4.data.length, t;
          while (i2--) {
            t = _this4.data[i2];
            if (t.data === "isFlip") {
              t.revert();
              t.getChildren(true, true, false).forEach(function(tween) {
                return tweens.splice(tweens.indexOf(tween), 1);
              });
            }
          }
          tweens.map(function(t2) {
            return {
              g: t2._dur || t2._delay || t2._sat && !t2._sat.vars.immediateRender ? t2.globalTime(0) : -Infinity,
              t: t2
            };
          }).sort(function(a, b) {
            return b.g - a.g || -Infinity;
          }).forEach(function(o) {
            return o.t.revert(revert);
          });
          i2 = _this4.data.length;
          while (i2--) {
            t = _this4.data[i2];
            if (t instanceof Timeline) {
              if (t.data !== "nested") {
                t.scrollTrigger && t.scrollTrigger.revert();
                t.kill();
              }
            } else {
              !(t instanceof Tween) && t.revert && t.revert(revert);
            }
          }
          _this4._r.forEach(function(f) {
            return f(revert, _this4);
          });
          _this4.isReverted = true;
        })();
      } else {
        this.data.forEach(function(e) {
          return e.kill && e.kill();
        });
      }
      this.clear();
      if (matchMedia2) {
        var i = _media.length;
        while (i--) {
          _media[i].id === this.id && _media.splice(i, 1);
        }
        this._mqs && this._mqs.forEach(function(mq) {
          return mq.removeListener ? mq.removeListener(_onMediaChange) : mq.removeEventListener("change", _onMediaChange);
        });
        this._mqs = null;
      }
    };
    _proto5.revert = function revert(config3) {
      this.kill(config3 || {});
    };
    return Context2;
  })();
  var MatchMedia = /* @__PURE__ */ (function() {
    function MatchMedia2(scope) {
      this.contexts = [];
      this.scope = scope;
      _context && _context.data.push(this);
    }
    var _proto6 = MatchMedia2.prototype;
    _proto6.add = function add(conditions, func, scope) {
      _isObject(conditions) || (conditions = {
        matches: conditions
      });
      var context3 = new Context(0, scope || this.scope), cond = context3.conditions = {}, mq, p, active;
      _context && !context3.selector && (context3.selector = _context.selector);
      this.contexts.push(context3);
      func = context3.add("onMatch", func);
      context3.queries = conditions;
      for (p in conditions) {
        if (p === "all") {
          active = 1;
        } else {
          mq = _win.matchMedia(conditions[p]);
          if (mq) {
            _media.indexOf(context3) < 0 && _media.push(context3);
            (cond[p] = mq.matches) && (active = 1);
            mq.addListener ? mq.addListener(_onMediaChange) : mq.addEventListener("change", _onMediaChange);
            (context3._mqs || (context3._mqs = [])).push(mq);
          }
        }
      }
      active && func(context3, function(f) {
        return context3.add(null, f);
      });
      return this;
    };
    _proto6.revert = function revert(config3) {
      this.kill(config3 || {});
    };
    _proto6.kill = function kill(revert) {
      this.contexts.forEach(function(c) {
        return c.kill(revert, true);
      });
    };
    return MatchMedia2;
  })();
  var _gsap = {
    registerPlugin: function registerPlugin() {
      for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
        args[_key2] = arguments[_key2];
      }
      args.forEach(function(config3) {
        return _createPlugin(config3);
      });
    },
    timeline: function timeline(vars) {
      return new Timeline(vars);
    },
    getTweensOf: function getTweensOf(targets, onlyActive) {
      return _globalTimeline.getTweensOf(targets, onlyActive);
    },
    getProperty: function getProperty(target, property, unit, uncache) {
      _isString(target) && (target = toArray(target)[0]);
      var getter = _getCache(target || {}).get, format = unit ? _passThrough : _numericIfPossible;
      unit === "native" && (unit = "");
      return !target ? target : !property ? function(property2, unit2, uncache2) {
        return format((_plugins[property2] && _plugins[property2].get || getter)(target, property2, unit2, uncache2));
      } : format((_plugins[property] && _plugins[property].get || getter)(target, property, unit, uncache));
    },
    quickSetter: function quickSetter(target, property, unit) {
      target = toArray(target);
      if (target.length > 1) {
        var setters = target.map(function(t) {
          return gsap.quickSetter(t, property, unit);
        }), l = setters.length;
        return function(value) {
          var i = l;
          while (i--) {
            setters[i](value);
          }
        };
      }
      target = target[0] || {};
      var Plugin = _plugins[property], cache = _getCache(target), p = cache.harness && (cache.harness.aliases || {})[property] || property, setter = Plugin ? function(value) {
        var p2 = new Plugin();
        _quickTween._pt = 0;
        p2.init(target, unit ? value + unit : value, _quickTween, 0, [target]);
        p2.render(1, p2);
        _quickTween._pt && _renderPropTweens(1, _quickTween);
      } : cache.set(target, p);
      return Plugin ? setter : function(value) {
        return setter(target, p, unit ? value + unit : value, cache, 1);
      };
    },
    quickTo: function quickTo(target, property, vars) {
      var _setDefaults22;
      var tween = gsap.to(target, _setDefaults((_setDefaults22 = {}, _setDefaults22[property] = "+=0.1", _setDefaults22.paused = true, _setDefaults22.stagger = 0, _setDefaults22), vars || {})), func = function func2(value, start, startIsRelative) {
        return tween.resetTo(property, value, start, startIsRelative);
      };
      func.tween = tween;
      return func;
    },
    isTweening: function isTweening(targets) {
      return _globalTimeline.getTweensOf(targets, true).length > 0;
    },
    defaults: function defaults(value) {
      value && value.ease && (value.ease = _parseEase(value.ease, _defaults.ease));
      return _mergeDeep(_defaults, value || {});
    },
    config: function config2(value) {
      return _mergeDeep(_config, value || {});
    },
    registerEffect: function registerEffect(_ref3) {
      var name = _ref3.name, effect = _ref3.effect, plugins = _ref3.plugins, defaults2 = _ref3.defaults, extendTimeline = _ref3.extendTimeline;
      (plugins || "").split(",").forEach(function(pluginName) {
        return pluginName && !_plugins[pluginName] && !_globals[pluginName] && _warn(name + " effect requires " + pluginName + " plugin.");
      });
      _effects[name] = function(targets, vars, tl) {
        return effect(toArray(targets), _setDefaults(vars || {}, defaults2), tl);
      };
      if (extendTimeline) {
        Timeline.prototype[name] = function(targets, vars, position) {
          return this.add(_effects[name](targets, _isObject(vars) ? vars : (position = vars) && {}, this), position);
        };
      }
    },
    registerEase: function registerEase(name, ease) {
      _easeMap[name] = _parseEase(ease);
    },
    parseEase: function parseEase(ease, defaultEase) {
      return arguments.length ? _parseEase(ease, defaultEase) : _easeMap;
    },
    getById: function getById(id) {
      return _globalTimeline.getById(id);
    },
    exportRoot: function exportRoot(vars, includeDelayedCalls) {
      if (vars === void 0) {
        vars = {};
      }
      var tl = new Timeline(vars), child, next;
      tl.smoothChildTiming = _isNotFalse(vars.smoothChildTiming);
      _globalTimeline.remove(tl);
      tl._dp = 0;
      tl._time = tl._tTime = _globalTimeline._time;
      child = _globalTimeline._first;
      while (child) {
        next = child._next;
        if (includeDelayedCalls || !(!child._dur && child instanceof Tween && child.vars.onComplete === child._targets[0])) {
          _addToTimeline(tl, child, child._start - child._delay);
        }
        child = next;
      }
      _addToTimeline(_globalTimeline, tl, 0);
      return tl;
    },
    context: function context(func, scope) {
      return func ? new Context(func, scope) : _context;
    },
    matchMedia: function matchMedia(scope) {
      return new MatchMedia(scope);
    },
    matchMediaRefresh: function matchMediaRefresh() {
      return _media.forEach(function(c) {
        var cond = c.conditions, found, p;
        for (p in cond) {
          if (cond[p]) {
            cond[p] = false;
            found = 1;
          }
        }
        found && c.revert();
      }) || _onMediaChange();
    },
    addEventListener: function addEventListener(type, callback) {
      var a = _listeners[type] || (_listeners[type] = []);
      ~a.indexOf(callback) || a.push(callback);
    },
    removeEventListener: function removeEventListener(type, callback) {
      var a = _listeners[type], i = a && a.indexOf(callback);
      i >= 0 && a.splice(i, 1);
    },
    utils: {
      wrap,
      wrapYoyo,
      distribute,
      random,
      snap,
      normalize,
      getUnit,
      clamp,
      splitColor,
      toArray,
      selector,
      mapRange,
      pipe,
      unitize,
      interpolate,
      shuffle
    },
    install: _install,
    effects: _effects,
    ticker: _ticker,
    updateRoot: Timeline.updateRoot,
    plugins: _plugins,
    globalTimeline: _globalTimeline,
    core: {
      PropTween,
      globals: _addGlobal,
      Tween,
      Timeline,
      Animation,
      getCache: _getCache,
      _removeLinkedListItem,
      reverting: function reverting() {
        return _reverting;
      },
      context: function context2(toAdd) {
        if (toAdd && _context) {
          _context.data.push(toAdd);
          toAdd._ctx = _context;
        }
        return _context;
      },
      suppressOverwrites: function suppressOverwrites(value) {
        return _suppressOverwrites = value;
      }
    }
  };
  _forEachName("to,from,fromTo,delayedCall,set,killTweensOf", function(name) {
    return _gsap[name] = Tween[name];
  });
  _ticker.add(Timeline.updateRoot);
  _quickTween = _gsap.to({}, {
    duration: 0
  });
  var _getPluginPropTween = function _getPluginPropTween2(plugin, prop) {
    var pt = plugin._pt;
    while (pt && pt.p !== prop && pt.op !== prop && pt.fp !== prop) {
      pt = pt._next;
    }
    return pt;
  };
  var _addModifiers = function _addModifiers2(tween, modifiers) {
    var targets = tween._targets, p, i, pt;
    for (p in modifiers) {
      i = targets.length;
      while (i--) {
        pt = tween._ptLookup[i][p];
        if (pt && (pt = pt.d)) {
          if (pt._pt) {
            pt = _getPluginPropTween(pt, p);
          }
          pt && pt.modifier && pt.modifier(modifiers[p], tween, targets[i], p);
        }
      }
    }
  };
  var _buildModifierPlugin = function _buildModifierPlugin2(name, modifier) {
    return {
      name,
      headless: 1,
      rawVars: 1,
      //don't pre-process function-based values or "random()" strings.
      init: function init4(target, vars, tween) {
        tween._onInit = function(tween2) {
          var temp, p;
          if (_isString(vars)) {
            temp = {};
            _forEachName(vars, function(name2) {
              return temp[name2] = 1;
            });
            vars = temp;
          }
          if (modifier) {
            temp = {};
            for (p in vars) {
              temp[p] = modifier(vars[p]);
            }
            vars = temp;
          }
          _addModifiers(tween2, vars);
        };
      }
    };
  };
  var gsap = _gsap.registerPlugin({
    name: "attr",
    init: function init(target, vars, tween, index, targets) {
      var p, pt, v;
      this.tween = tween;
      for (p in vars) {
        v = target.getAttribute(p) || "";
        pt = this.add(target, "setAttribute", (v || 0) + "", vars[p], index, targets, 0, 0, p);
        pt.op = p;
        pt.b = v;
        this._props.push(p);
      }
    },
    render: function render(ratio, data) {
      var pt = data._pt;
      while (pt) {
        _reverting ? pt.set(pt.t, pt.p, pt.b, pt) : pt.r(ratio, pt.d);
        pt = pt._next;
      }
    }
  }, {
    name: "endArray",
    headless: 1,
    init: function init2(target, value) {
      var i = value.length;
      while (i--) {
        this.add(target, i, target[i] || 0, value[i], 0, 0, 0, 0, 0, 1);
      }
    }
  }, _buildModifierPlugin("roundProps", _roundModifier), _buildModifierPlugin("modifiers"), _buildModifierPlugin("snap", snap)) || _gsap;
  Tween.version = Timeline.version = gsap.version = "3.15.1";
  _coreReady = 1;
  _windowExists() && _wake();
  var Power0 = _easeMap.Power0;
  var Power1 = _easeMap.Power1;
  var Power2 = _easeMap.Power2;
  var Power3 = _easeMap.Power3;
  var Power4 = _easeMap.Power4;
  var Linear = _easeMap.Linear;
  var Quad = _easeMap.Quad;
  var Cubic = _easeMap.Cubic;
  var Quart = _easeMap.Quart;
  var Quint = _easeMap.Quint;
  var Strong = _easeMap.Strong;
  var Elastic = _easeMap.Elastic;
  var Back = _easeMap.Back;
  var SteppedEase = _easeMap.SteppedEase;
  var Bounce = _easeMap.Bounce;
  var Sine = _easeMap.Sine;
  var Expo = _easeMap.Expo;
  var Circ = _easeMap.Circ;

  // ../home/sandbox/node_modules/gsap/CSSPlugin.js
  var _win2;
  var _doc2;
  var _docElement;
  var _pluginInitted;
  var _tempDiv;
  var _tempDivStyler;
  var _recentSetterPlugin;
  var _reverting2;
  var _windowExists3 = function _windowExists4() {
    return typeof window !== "undefined";
  };
  var _transformProps = {};
  var _RAD2DEG = 180 / Math.PI;
  var _DEG2RAD = Math.PI / 180;
  var _atan2 = Math.atan2;
  var _bigNum2 = 1e8;
  var _capsExp = /([A-Z])/g;
  var _horizontalExp = /(left|right|width|margin|padding|x)/i;
  var _complexExp = /[\s,\(]\S/;
  var _propertyAliases = {
    autoAlpha: "opacity,visibility",
    scale: "scaleX,scaleY",
    alpha: "opacity"
  };
  var _renderCSSProp = function _renderCSSProp2(ratio, data) {
    return data.set(data.t, data.p, Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
  };
  var _renderPropWithEnd = function _renderPropWithEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio === 1 ? data.e : Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u, data);
  };
  var _renderCSSPropWithBeginning = function _renderCSSPropWithBeginning2(ratio, data) {
    return data.set(data.t, data.p, ratio ? Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u : data.b, data);
  };
  var _renderCSSPropWithBeginningAndEnd = function _renderCSSPropWithBeginningAndEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio === 1 ? data.e : ratio ? Math.round((data.s + data.c * ratio) * 1e4) / 1e4 + data.u : data.b, data);
  };
  var _renderRoundedCSSProp = function _renderRoundedCSSProp2(ratio, data) {
    var value = data.s + data.c * ratio;
    data.set(data.t, data.p, ~~(value + (value < 0 ? -0.5 : 0.5)) + data.u, data);
  };
  var _renderNonTweeningValue = function _renderNonTweeningValue2(ratio, data) {
    return data.set(data.t, data.p, ratio ? data.e : data.b, data);
  };
  var _renderNonTweeningValueOnlyAtEnd = function _renderNonTweeningValueOnlyAtEnd2(ratio, data) {
    return data.set(data.t, data.p, ratio !== 1 ? data.b : data.e, data);
  };
  var _setterCSSStyle = function _setterCSSStyle2(target, property, value) {
    return target.style[property] = value;
  };
  var _setterCSSProp = function _setterCSSProp2(target, property, value) {
    return target.style.setProperty(property, value);
  };
  var _setterTransform = function _setterTransform2(target, property, value) {
    return target._gsap[property] = value;
  };
  var _setterScale = function _setterScale2(target, property, value) {
    return target._gsap.scaleX = target._gsap.scaleY = value;
  };
  var _setterScaleWithRender = function _setterScaleWithRender2(target, property, value, data, ratio) {
    var cache = target._gsap;
    cache.scaleX = cache.scaleY = value;
    cache.renderTransform(ratio, cache);
  };
  var _setterTransformWithRender = function _setterTransformWithRender2(target, property, value, data, ratio) {
    var cache = target._gsap;
    cache[property] = value;
    cache.renderTransform(ratio, cache);
  };
  var _transformProp = "transform";
  var _transformOriginProp = _transformProp + "Origin";
  var _saveStyle = function _saveStyle2(property, isNotCSS) {
    var _this = this;
    var target = this.target, style = target.style, cache = target._gsap;
    if (property in _transformProps && style) {
      this.tfm = this.tfm || {};
      if (property !== "transform") {
        property = _propertyAliases[property] || property;
        ~property.indexOf(",") ? property.split(",").forEach(function(a) {
          return _this.tfm[a] = _get(target, a);
        }) : this.tfm[property] = cache.x ? cache[property] : _get(target, property);
        property === _transformOriginProp && (this.tfm.zOrigin = cache.zOrigin);
      } else {
        return _propertyAliases.transform.split(",").forEach(function(p) {
          return _saveStyle2.call(_this, p, isNotCSS);
        });
      }
      if (this.props.indexOf(_transformProp) >= 0) {
        return;
      }
      if (cache.svg) {
        this.svgo = target.getAttribute("data-svg-origin");
        this.props.push(_transformOriginProp, isNotCSS, "");
      }
      property = _transformProp;
    }
    (style || isNotCSS) && this.props.push(property, isNotCSS, style[property]);
  };
  var _removeIndependentTransforms = function _removeIndependentTransforms2(style) {
    if (style.translate) {
      style.removeProperty("translate");
      style.removeProperty("scale");
      style.removeProperty("rotate");
    }
  };
  var _revertStyle = function _revertStyle2() {
    var props = this.props, target = this.target, style = target.style, cache = target._gsap, i, p;
    for (i = 0; i < props.length; i += 3) {
      if (!props[i + 1]) {
        props[i + 2] ? style[props[i]] = props[i + 2] : style.removeProperty(props[i].substr(0, 2) === "--" ? props[i] : props[i].replace(_capsExp, "-$1").toLowerCase());
      } else if (props[i + 1] === 2) {
        target[props[i]](props[i + 2]);
      } else {
        target[props[i]] = props[i + 2];
      }
    }
    if (this.tfm) {
      for (p in this.tfm) {
        cache[p] = this.tfm[p];
      }
      if (cache.svg) {
        cache.renderTransform();
        target.setAttribute("data-svg-origin", this.svgo || "");
      }
      i = _reverting2();
      if ((!i || !i.isStart) && !style[_transformProp]) {
        _removeIndependentTransforms(style);
        if (cache.zOrigin && style[_transformOriginProp]) {
          style[_transformOriginProp] += " " + cache.zOrigin + "px";
          cache.zOrigin = 0;
          cache.renderTransform();
        }
        cache.uncache = 1;
      }
    }
  };
  var _getStyleSaver = function _getStyleSaver2(target, properties) {
    var saver = {
      target,
      props: [],
      revert: _revertStyle,
      save: _saveStyle
    };
    target._gsap || gsap.core.getCache(target);
    properties && target.style && target.nodeType && properties.split(",").forEach(function(p) {
      return saver.save(p);
    });
    return saver;
  };
  var _supports3D;
  var _createElement = function _createElement2(type, ns) {
    var e = _doc2.createElementNS ? _doc2.createElementNS((ns || "http://www.w3.org/1999/xhtml").replace(/^https/, "http"), type) : _doc2.createElement(type);
    return e && e.style ? e : _doc2.createElement(type);
  };
  var _getComputedProperty = function _getComputedProperty2(target, property, skipPrefixFallback) {
    var cs = getComputedStyle(target);
    return cs[property] || cs.getPropertyValue(property.replace(_capsExp, "-$1").toLowerCase()) || cs.getPropertyValue(property) || !skipPrefixFallback && _getComputedProperty2(target, _checkPropPrefix(property) || property, 1) || "";
  };
  var _prefixes = "O,Moz,ms,Ms,Webkit".split(",");
  var _checkPropPrefix = function _checkPropPrefix2(property, element, preferPrefix) {
    var e = element || _tempDiv, s = e.style, i = 5;
    if (property in s && !preferPrefix) {
      return property;
    }
    property = property.charAt(0).toUpperCase() + property.substr(1);
    while (i-- && !(_prefixes[i] + property in s)) {
    }
    return i < 0 ? null : (i === 3 ? "ms" : i >= 0 ? _prefixes[i] : "") + property;
  };
  var _initCore = function _initCore2() {
    if (_windowExists3() && window.document) {
      _win2 = window;
      _doc2 = _win2.document;
      _docElement = _doc2.documentElement;
      _tempDiv = _createElement("div") || {
        style: {}
      };
      _tempDivStyler = _createElement("div");
      _transformProp = _checkPropPrefix(_transformProp);
      _transformOriginProp = _transformProp + "Origin";
      _tempDiv.style.cssText = "border-width:0;line-height:0;position:absolute;padding:0";
      _supports3D = !!_checkPropPrefix("perspective");
      _reverting2 = gsap.core.reverting;
      _pluginInitted = 1;
    }
  };
  var _getReparentedCloneBBox = function _getReparentedCloneBBox2(target) {
    var owner = target.ownerSVGElement, svg = _createElement("svg", owner && owner.getAttribute("xmlns") || "http://www.w3.org/2000/svg"), clone = target.cloneNode(true), bbox;
    clone.style.display = "block";
    svg.appendChild(clone);
    _docElement.appendChild(svg);
    try {
      bbox = clone.getBBox();
    } catch (e) {
    }
    svg.removeChild(clone);
    _docElement.removeChild(svg);
    return bbox;
  };
  var _getAttributeFallbacks = function _getAttributeFallbacks2(target, attributesArray) {
    var i = attributesArray.length;
    while (i--) {
      if (target.hasAttribute(attributesArray[i])) {
        return target.getAttribute(attributesArray[i]);
      }
    }
  };
  var _getBBox = function _getBBox2(target) {
    var bounds, cloned;
    try {
      bounds = target.getBBox();
    } catch (error) {
      bounds = _getReparentedCloneBBox(target);
      cloned = 1;
    }
    bounds && (bounds.width || bounds.height) || cloned || (bounds = _getReparentedCloneBBox(target));
    return bounds && !bounds.width && !bounds.x && !bounds.y ? {
      x: +_getAttributeFallbacks(target, ["x", "cx", "x1"]) || 0,
      y: +_getAttributeFallbacks(target, ["y", "cy", "y1"]) || 0,
      width: 0,
      height: 0
    } : bounds;
  };
  var _isSVG = function _isSVG2(e) {
    return !!(e.getCTM && (!e.parentNode || e.ownerSVGElement) && _getBBox(e));
  };
  var _removeProperty = function _removeProperty2(target, property) {
    if (property) {
      var style = target.style, first2Chars;
      if (property in _transformProps && property !== _transformOriginProp) {
        property = _transformProp;
      }
      if (style.removeProperty) {
        first2Chars = property.substr(0, 2);
        if (first2Chars === "ms" || property.substr(0, 6) === "webkit") {
          property = "-" + property;
        }
        style.removeProperty(first2Chars === "--" ? property : property.replace(_capsExp, "-$1").toLowerCase());
      } else {
        style.removeAttribute(property);
      }
    }
  };
  var _addNonTweeningPT = function _addNonTweeningPT2(plugin, target, property, beginning, end, onlySetAtEnd) {
    var pt = new PropTween(plugin._pt, target, property, 0, 1, onlySetAtEnd ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue);
    plugin._pt = pt;
    pt.b = beginning;
    pt.e = end;
    plugin._props.push(property);
    return pt;
  };
  var _nonConvertibleUnits = {
    deg: 1,
    rad: 1,
    turn: 1
  };
  var _nonStandardLayouts = {
    grid: 1,
    flex: 1
  };
  var _convertToUnit = function _convertToUnit2(target, property, value, unit) {
    var curValue = parseFloat(value) || 0, curUnit = (value + "").trim().substr((curValue + "").length) || "px", style = _tempDiv.style, horizontal = _horizontalExp.test(property), isRootSVG = target.tagName.toLowerCase() === "svg", measureProperty = (isRootSVG ? "client" : "offset") + (horizontal ? "Width" : "Height"), amount = 100, toPixels = unit === "px", toPercent = unit === "%", px, parent, cache, isSVG;
    if (unit === curUnit || !curValue || _nonConvertibleUnits[unit] || _nonConvertibleUnits[curUnit]) {
      return curValue;
    }
    curUnit !== "px" && !toPixels && (curValue = _convertToUnit2(target, property, value, "px"));
    isSVG = target.getCTM && _isSVG(target);
    if ((toPercent || curUnit === "%") && (_transformProps[property] || ~property.indexOf("adius"))) {
      px = isSVG ? target.getBBox()[horizontal ? "width" : "height"] : target[measureProperty];
      return _round(toPercent ? curValue / px * amount : curValue / 100 * px);
    }
    style[horizontal ? "width" : "height"] = amount + (toPixels ? curUnit : unit);
    parent = unit !== "rem" && ~property.indexOf("adius") || unit === "em" && target.appendChild && !isRootSVG ? target : target.parentNode;
    if (isSVG) {
      parent = (target.ownerSVGElement || {}).parentNode;
    }
    if (!parent || parent === _doc2 || !parent.appendChild) {
      parent = _doc2.body;
    }
    cache = parent._gsap;
    if (cache && toPercent && cache.width && horizontal && cache.time === _ticker.time && !cache.uncache) {
      return _round(curValue / cache.width * amount);
    } else {
      if (toPercent && (property === "height" || property === "width")) {
        var v = target.style[property];
        target.style[property] = amount + unit;
        px = target[measureProperty];
        v ? target.style[property] = v : _removeProperty(target, property);
      } else {
        (toPercent || curUnit === "%") && !_nonStandardLayouts[_getComputedProperty(parent, "display")] && (style.position = _getComputedProperty(target, "position"));
        parent === target && (style.position = "static");
        parent.appendChild(_tempDiv);
        px = _tempDiv[measureProperty];
        parent.removeChild(_tempDiv);
        style.position = "absolute";
      }
      if (horizontal && toPercent) {
        cache = _getCache(parent);
        cache.time = _ticker.time;
        cache.width = parent[measureProperty];
      }
    }
    return _round(toPixels ? px * curValue / amount : px && curValue ? amount / px * curValue : 0);
  };
  var _get = function _get2(target, property, unit, uncache) {
    var value;
    _pluginInitted || _initCore();
    if (property in _propertyAliases && property !== "transform") {
      property = _propertyAliases[property];
      if (~property.indexOf(",")) {
        property = property.split(",")[0];
      }
    }
    if (_transformProps[property] && property !== "transform") {
      value = _parseTransform(target, uncache);
      value = property !== "transformOrigin" ? value[property] : value.svg ? value.origin : _firstTwoOnly(_getComputedProperty(target, _transformOriginProp)) + " " + value.zOrigin + "px";
    } else {
      value = target.style[property];
      if (!value || value === "auto" || uncache || ~(value + "").indexOf("calc(")) {
        value = _specialProps[property] && _specialProps[property](target, property, unit) || _getComputedProperty(target, property) || _getProperty(target, property) || (property === "opacity" ? 1 : 0);
      }
    }
    return unit && !~(value + "").trim().indexOf(" ") ? _convertToUnit(target, property, value, unit) + unit : value;
  };
  var _tweenComplexCSSString = function _tweenComplexCSSString2(target, prop, start, end) {
    if (!start || start === "none") {
      var p = _checkPropPrefix(prop, target, 1), s = p && _getComputedProperty(target, p, 1);
      if (s && s !== start) {
        prop = p;
        start = s;
      } else if (prop === "borderColor") {
        start = _getComputedProperty(target, "borderTopColor");
      }
    }
    var pt = new PropTween(this._pt, target.style, prop, 0, 1, _renderComplexString), index = 0, matchIndex = 0, a, result, startValues, startNum, color, startValue, endValue, endNum, chunk, endUnit, startUnit, endValues;
    pt.b = start;
    pt.e = end;
    start += "";
    end += "";
    if (end.substring(0, 6) === "var(--") {
      end = _getComputedProperty(target, end.substring(4, end.indexOf(")")));
    }
    if (end === "auto") {
      startValue = target.style[prop];
      target.style[prop] = end;
      end = _getComputedProperty(target, prop) || end;
      startValue ? target.style[prop] = startValue : _removeProperty(target, prop);
    }
    a = [start, end];
    _colorStringFilter(a);
    start = a[0];
    end = a[1];
    startValues = start.match(_numWithUnitExp) || [];
    endValues = end.match(_numWithUnitExp) || [];
    if (endValues.length) {
      while (result = _numWithUnitExp.exec(end)) {
        endValue = result[0];
        chunk = end.substring(index, result.index);
        if (color) {
          color = (color + 1) % 5;
        } else if (chunk.substr(-5) === "rgba(" || chunk.substr(-5) === "hsla(") {
          color = 1;
        }
        if (endValue !== (startValue = startValues[matchIndex++] || "")) {
          startNum = parseFloat(startValue) || 0;
          startUnit = startValue.substr((startNum + "").length);
          endValue.charAt(1) === "=" && (endValue = _parseRelative(startNum, endValue) + startUnit);
          endNum = parseFloat(endValue);
          endUnit = endValue.substr((endNum + "").length);
          index = _numWithUnitExp.lastIndex - endUnit.length;
          if (!endUnit) {
            endUnit = endUnit || _config.units[prop] || startUnit;
            if (index === end.length) {
              end += endUnit;
              pt.e += endUnit;
            }
          }
          if (startUnit !== endUnit) {
            startNum = _convertToUnit(target, prop, startValue, endUnit) || 0;
          }
          pt._pt = {
            _next: pt._pt,
            p: chunk || matchIndex === 1 ? chunk : ",",
            //note: SVG spec allows omission of comma/space when a negative sign is wedged between two numbers, like 2.5-5.3 instead of 2.5,-5.3 but when tweening, the negative value may switch to positive, so we insert the comma just in case.
            s: startNum,
            c: endNum - startNum,
            m: color && color < 4 || prop === "zIndex" ? Math.round : 0
          };
        }
      }
      pt.c = index < end.length ? end.substring(index, end.length) : "";
    } else {
      pt.r = prop === "display" && end === "none" ? _renderNonTweeningValueOnlyAtEnd : _renderNonTweeningValue;
    }
    _relExp.test(end) && (pt.e = 0);
    this._pt = pt;
    return pt;
  };
  var _keywordToPercent = {
    top: "0%",
    bottom: "100%",
    left: "0%",
    right: "100%",
    center: "50%"
  };
  var _convertKeywordsToPercentages = function _convertKeywordsToPercentages2(value) {
    var split = value.split(" "), x = split[0], y = split[1] || "50%";
    if (x === "top" || x === "bottom" || y === "left" || y === "right") {
      value = x;
      x = y;
      y = value;
    }
    split[0] = _keywordToPercent[x] || x;
    split[1] = _keywordToPercent[y] || y;
    return split.join(" ");
  };
  var _renderClearProps = function _renderClearProps2(ratio, data) {
    if (data.tween && data.tween._time === data.tween._dur) {
      var target = data.t, style = target.style, props = data.u, cache = target._gsap, prop, clearTransforms, i;
      if (props === "all" || props === true) {
        style.cssText = "";
        clearTransforms = 1;
      } else {
        props = props.split(",");
        i = props.length;
        while (--i > -1) {
          prop = props[i];
          if (_transformProps[prop]) {
            clearTransforms = 1;
            prop = prop === "transformOrigin" ? _transformOriginProp : _transformProp;
          }
          _removeProperty(target, prop);
        }
      }
      if (clearTransforms) {
        _removeProperty(target, _transformProp);
        if (cache) {
          cache.svg && target.removeAttribute("transform");
          style.scale = style.rotate = style.translate = "none";
          _parseTransform(target, 1);
          cache.uncache = 1;
          _removeIndependentTransforms(style);
        }
      }
    }
  };
  var _specialProps = {
    clearProps: function clearProps(plugin, target, property, endValue, tween) {
      if (tween.data !== "isFromStart") {
        var pt = plugin._pt = new PropTween(plugin._pt, target, property, 0, 0, _renderClearProps);
        pt.u = endValue;
        pt.pr = -10;
        pt.tween = tween;
        plugin._props.push(property);
        return 1;
      }
    }
    /* className feature (about 0.4kb gzipped).
    , className(plugin, target, property, endValue, tween) {
    	let _renderClassName = (ratio, data) => {
    			data.css.render(ratio, data.css);
    			if (!ratio || ratio === 1) {
    				let inline = data.rmv,
    					target = data.t,
    					p;
    				target.setAttribute("class", ratio ? data.e : data.b);
    				for (p in inline) {
    					_removeProperty(target, p);
    				}
    			}
    		},
    		_getAllStyles = (target) => {
    			let styles = {},
    				computed = getComputedStyle(target),
    				p;
    			for (p in computed) {
    				if (isNaN(p) && p !== "cssText" && p !== "length") {
    					styles[p] = computed[p];
    				}
    			}
    			_setDefaults(styles, _parseTransform(target, 1));
    			return styles;
    		},
    		startClassList = target.getAttribute("class"),
    		style = target.style,
    		cssText = style.cssText,
    		cache = target._gsap,
    		classPT = cache.classPT,
    		inlineToRemoveAtEnd = {},
    		data = {t:target, plugin:plugin, rmv:inlineToRemoveAtEnd, b:startClassList, e:(endValue.charAt(1) !== "=") ? endValue : startClassList.replace(new RegExp("(?:\\s|^)" + endValue.substr(2) + "(?![\\w-])"), "") + ((endValue.charAt(0) === "+") ? " " + endValue.substr(2) : "")},
    		changingVars = {},
    		startVars = _getAllStyles(target),
    		transformRelated = /(transform|perspective)/i,
    		endVars, p;
    	if (classPT) {
    		classPT.r(1, classPT.d);
    		_removeLinkedListItem(classPT.d.plugin, classPT, "_pt");
    	}
    	target.setAttribute("class", data.e);
    	endVars = _getAllStyles(target, true);
    	target.setAttribute("class", startClassList);
    	for (p in endVars) {
    		if (endVars[p] !== startVars[p] && !transformRelated.test(p)) {
    			changingVars[p] = endVars[p];
    			if (!style[p] && style[p] !== "0") {
    				inlineToRemoveAtEnd[p] = 1;
    			}
    		}
    	}
    	cache.classPT = plugin._pt = new PropTween(plugin._pt, target, "className", 0, 0, _renderClassName, data, 0, -11);
    	if (style.cssText !== cssText) { //only apply if things change. Otherwise, in cases like a background-image that's pulled dynamically, it could cause a refresh. See https://gsap.com/forums/topic/20368-possible-gsap-bug-switching-classnames-in-chrome/.
    		style.cssText = cssText; //we recorded cssText before we swapped classes and ran _getAllStyles() because in cases when a className tween is overwritten, we remove all the related tweening properties from that class change (otherwise class-specific stuff can't override properties we've directly set on the target's style object due to specificity).
    	}
    	_parseTransform(target, true); //to clear the caching of transforms
    	data.css = new gsap.plugins.css();
    	data.css.init(target, changingVars, tween);
    	plugin._props.push(...data.css._props);
    	return 1;
    }
    */
  };
  var _identity2DMatrix = [1, 0, 0, 1, 0, 0];
  var _rotationalProperties = {};
  var _isNullTransform = function _isNullTransform2(value) {
    return value === "matrix(1, 0, 0, 1, 0, 0)" || value === "none" || !value;
  };
  var _getComputedTransformMatrixAsArray = function _getComputedTransformMatrixAsArray2(target) {
    var matrixString = _getComputedProperty(target, _transformProp);
    return _isNullTransform(matrixString) ? _identity2DMatrix : matrixString.substr(7).match(_numExp).map(_round);
  };
  var _getMatrix = function _getMatrix2(target, force2D) {
    var cache = target._gsap || _getCache(target), style = target.style, matrix = _getComputedTransformMatrixAsArray(target), parent, nextSibling, temp, addedToDOM;
    if (cache.svg && target.getAttribute("transform")) {
      temp = target.transform.baseVal.consolidate().matrix;
      matrix = [temp.a, temp.b, temp.c, temp.d, temp.e, temp.f];
      return matrix.join(",") === "1,0,0,1,0,0" ? _identity2DMatrix : matrix;
    } else if (matrix === _identity2DMatrix && !target.offsetParent && target !== _docElement && !cache.svg) {
      temp = style.display;
      style.display = "block";
      parent = target.parentNode;
      if (!parent || !target.offsetParent && !target.getBoundingClientRect().width) {
        addedToDOM = 1;
        nextSibling = target.nextElementSibling;
        _docElement.appendChild(target);
      }
      matrix = _getComputedTransformMatrixAsArray(target);
      temp ? style.display = temp : _removeProperty(target, "display");
      if (addedToDOM) {
        nextSibling ? parent.insertBefore(target, nextSibling) : parent ? parent.appendChild(target) : _docElement.removeChild(target);
      }
    }
    return force2D && matrix.length > 6 ? [matrix[0], matrix[1], matrix[4], matrix[5], matrix[12], matrix[13]] : matrix;
  };
  var _applySVGOrigin = function _applySVGOrigin2(target, origin, originIsAbsolute, smooth, matrixArray, pluginToAddPropTweensTo) {
    var cache = target._gsap, matrix = matrixArray || _getMatrix(target, true), xOriginOld = cache.xOrigin || 0, yOriginOld = cache.yOrigin || 0, xOffsetOld = cache.xOffset || 0, yOffsetOld = cache.yOffset || 0, a = matrix[0], b = matrix[1], c = matrix[2], d = matrix[3], tx = matrix[4], ty = matrix[5], originSplit = origin.split(" "), xOrigin = parseFloat(originSplit[0]) || 0, yOrigin = parseFloat(originSplit[1]) || 0, bounds, determinant, x, y;
    if (!originIsAbsolute) {
      bounds = _getBBox(target);
      xOrigin = bounds.x + (~originSplit[0].indexOf("%") ? xOrigin / 100 * bounds.width : xOrigin);
      yOrigin = bounds.y + (~(originSplit[1] || originSplit[0]).indexOf("%") ? yOrigin / 100 * bounds.height : yOrigin);
    } else if (matrix !== _identity2DMatrix && (determinant = a * d - b * c)) {
      x = xOrigin * (d / determinant) + yOrigin * (-c / determinant) + (c * ty - d * tx) / determinant;
      y = xOrigin * (-b / determinant) + yOrigin * (a / determinant) - (a * ty - b * tx) / determinant;
      xOrigin = x;
      yOrigin = y;
    }
    if (smooth || smooth !== false && cache.smooth) {
      tx = xOrigin - xOriginOld;
      ty = yOrigin - yOriginOld;
      cache.xOffset = xOffsetOld + (tx * a + ty * c) - tx;
      cache.yOffset = yOffsetOld + (tx * b + ty * d) - ty;
    } else {
      cache.xOffset = cache.yOffset = 0;
    }
    cache.xOrigin = xOrigin;
    cache.yOrigin = yOrigin;
    cache.smooth = !!smooth;
    cache.origin = origin;
    cache.originIsAbsolute = !!originIsAbsolute;
    target.style[_transformOriginProp] = "0px 0px";
    if (pluginToAddPropTweensTo) {
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOrigin", xOriginOld, xOrigin);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOrigin", yOriginOld, yOrigin);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "xOffset", xOffsetOld, cache.xOffset);
      _addNonTweeningPT(pluginToAddPropTweensTo, cache, "yOffset", yOffsetOld, cache.yOffset);
    }
    target.setAttribute("data-svg-origin", xOrigin + " " + yOrigin);
  };
  var _parseTransform = function _parseTransform2(target, uncache) {
    var cache = target._gsap || new GSCache(target);
    if ("x" in cache && !uncache && !cache.uncache) {
      return cache;
    }
    var style = target.style, invertedScaleX = cache.scaleX < 0, px = "px", deg = "deg", cs = getComputedStyle(target), origin = _getComputedProperty(target, _transformOriginProp) || "0", x, y, z, scaleX, scaleY, rotation, rotationX, rotationY, skewX, skewY, perspective, xOrigin, yOrigin, matrix, angle, cos, sin, a, b, c, d, a12, a22, t1, t2, t3, a13, a23, a33, a42, a43, a32;
    x = y = z = rotation = rotationX = rotationY = skewX = skewY = perspective = 0;
    scaleX = scaleY = 1;
    cache.svg = !!(target.getCTM && _isSVG(target));
    if (cs.translate) {
      if (cs.translate !== "none" || cs.scale !== "none" || cs.rotate !== "none") {
        style[_transformProp] = (cs.translate !== "none" ? "translate3d(" + (cs.translate + " 0 0").split(" ").slice(0, 3).join(", ") + ") " : "") + (cs.rotate !== "none" ? "rotate(" + cs.rotate + ") " : "") + (cs.scale !== "none" ? "scale(" + cs.scale.split(" ").join(",") + ") " : "") + (cs[_transformProp] !== "none" ? cs[_transformProp] : "");
      }
      style.scale = style.rotate = style.translate = "none";
    }
    matrix = _getMatrix(target, cache.svg);
    if (cache.svg) {
      if (cache.uncache) {
        t2 = target.getBBox();
        origin = cache.xOrigin - t2.x + "px " + (cache.yOrigin - t2.y) + "px";
        t1 = "";
      } else {
        t1 = !uncache && target.getAttribute("data-svg-origin");
      }
      _applySVGOrigin(target, t1 || origin, !!t1 || cache.originIsAbsolute, cache.smooth !== false, matrix);
    }
    xOrigin = cache.xOrigin || 0;
    yOrigin = cache.yOrigin || 0;
    if (matrix !== _identity2DMatrix) {
      a = matrix[0];
      b = matrix[1];
      c = matrix[2];
      d = matrix[3];
      x = a12 = matrix[4];
      y = a22 = matrix[5];
      if (matrix.length === 6) {
        scaleX = Math.sqrt(a * a + b * b);
        scaleY = Math.sqrt(d * d + c * c);
        rotation = a || b ? _atan2(b, a) * _RAD2DEG : 0;
        skewX = c || d ? _atan2(c, d) * _RAD2DEG + rotation : 0;
        skewX && (scaleY *= Math.abs(Math.cos(skewX * _DEG2RAD)));
        if (cache.svg) {
          x -= xOrigin - (xOrigin * a + yOrigin * c);
          y -= yOrigin - (xOrigin * b + yOrigin * d);
        }
      } else {
        a32 = matrix[6];
        a42 = matrix[7];
        a13 = matrix[8];
        a23 = matrix[9];
        a33 = matrix[10];
        a43 = matrix[11];
        x = matrix[12];
        y = matrix[13];
        z = matrix[14];
        angle = _atan2(a32, a33);
        rotationX = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(-angle);
          sin = Math.sin(-angle);
          t1 = a12 * cos + a13 * sin;
          t2 = a22 * cos + a23 * sin;
          t3 = a32 * cos + a33 * sin;
          a13 = a12 * -sin + a13 * cos;
          a23 = a22 * -sin + a23 * cos;
          a33 = a32 * -sin + a33 * cos;
          a43 = a42 * -sin + a43 * cos;
          a12 = t1;
          a22 = t2;
          a32 = t3;
        }
        angle = _atan2(-c, a33);
        rotationY = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(-angle);
          sin = Math.sin(-angle);
          t1 = a * cos - a13 * sin;
          t2 = b * cos - a23 * sin;
          t3 = c * cos - a33 * sin;
          a43 = d * sin + a43 * cos;
          a = t1;
          b = t2;
          c = t3;
        }
        angle = _atan2(b, a);
        rotation = angle * _RAD2DEG;
        if (angle) {
          cos = Math.cos(angle);
          sin = Math.sin(angle);
          t1 = a * cos + b * sin;
          t2 = a12 * cos + a22 * sin;
          b = b * cos - a * sin;
          a22 = a22 * cos - a12 * sin;
          a = t1;
          a12 = t2;
        }
        if (rotationX && Math.abs(rotationX) + Math.abs(rotation) > 359.9) {
          rotationX = rotation = 0;
          rotationY = 180 - rotationY;
        }
        scaleX = _round(Math.sqrt(a * a + b * b + c * c));
        scaleY = _round(Math.sqrt(a22 * a22 + a32 * a32));
        angle = _atan2(a12, a22);
        skewX = Math.abs(angle) > 2e-4 ? angle * _RAD2DEG : 0;
        perspective = a43 ? 1 / (a43 < 0 ? -a43 : a43) : 0;
      }
      if (cache.svg) {
        t1 = target.getAttribute("transform");
        cache.forceCSS = target.setAttribute("transform", "") || !_isNullTransform(_getComputedProperty(target, _transformProp));
        t1 && target.setAttribute("transform", t1);
      }
    }
    if (Math.abs(skewX) > 90 && Math.abs(skewX) < 270) {
      if (invertedScaleX) {
        scaleX *= -1;
        skewX += rotation <= 0 ? 180 : -180;
        rotation += rotation <= 0 ? 180 : -180;
      } else {
        scaleY *= -1;
        skewX += skewX <= 0 ? 180 : -180;
      }
    }
    uncache = uncache || cache.uncache;
    cache.x = x - ((cache.xPercent = x && (!uncache && cache.xPercent || (Math.round(target.offsetWidth / 2) === Math.round(-x) ? -50 : 0))) ? target.offsetWidth * cache.xPercent / 100 : 0) + px;
    cache.y = y - ((cache.yPercent = y && (!uncache && cache.yPercent || (Math.round(target.offsetHeight / 2) === Math.round(-y) ? -50 : 0))) ? target.offsetHeight * cache.yPercent / 100 : 0) + px;
    cache.z = z + px;
    cache.scaleX = _round(scaleX);
    cache.scaleY = _round(scaleY);
    cache.rotation = _round(rotation) + deg;
    cache.rotationX = _round(rotationX) + deg;
    cache.rotationY = _round(rotationY) + deg;
    cache.skewX = skewX + deg;
    cache.skewY = skewY + deg;
    cache.transformPerspective = perspective + px;
    if (cache.zOrigin = parseFloat(origin.split(" ")[2]) || !uncache && cache.zOrigin || 0) {
      style[_transformOriginProp] = _firstTwoOnly(origin);
    }
    cache.xOffset = cache.yOffset = 0;
    cache.force3D = _config.force3D;
    cache.renderTransform = cache.svg ? _renderSVGTransforms : _supports3D ? _renderCSSTransforms : _renderNon3DTransforms;
    cache.uncache = 0;
    return cache;
  };
  var _firstTwoOnly = function _firstTwoOnly2(value) {
    return (value = value.split(" "))[0] + " " + value[1];
  };
  var _addPxTranslate = function _addPxTranslate2(target, start, value) {
    var unit = getUnit(start);
    return _round(parseFloat(start) + parseFloat(_convertToUnit(target, "x", value + "px", unit))) + unit;
  };
  var _renderNon3DTransforms = function _renderNon3DTransforms2(ratio, cache) {
    cache.z = "0px";
    cache.rotationY = cache.rotationX = "0deg";
    cache.force3D = 0;
    _renderCSSTransforms(ratio, cache);
  };
  var _zeroDeg = "0deg";
  var _zeroPx = "0px";
  var _endParenthesis = ") ";
  var _renderCSSTransforms = function _renderCSSTransforms2(ratio, cache) {
    var _ref = cache || this, xPercent = _ref.xPercent, yPercent = _ref.yPercent, x = _ref.x, y = _ref.y, z = _ref.z, rotation = _ref.rotation, rotationY = _ref.rotationY, rotationX = _ref.rotationX, skewX = _ref.skewX, skewY = _ref.skewY, scaleX = _ref.scaleX, scaleY = _ref.scaleY, transformPerspective = _ref.transformPerspective, force3D = _ref.force3D, target = _ref.target, zOrigin = _ref.zOrigin, transforms = "", use3D = force3D === "auto" && ratio && ratio !== 1 || force3D === true;
    if (zOrigin && (rotationX !== _zeroDeg || rotationY !== _zeroDeg)) {
      var angle = parseFloat(rotationY) * _DEG2RAD, a13 = Math.sin(angle), a33 = Math.cos(angle), cos;
      angle = parseFloat(rotationX) * _DEG2RAD;
      cos = Math.cos(angle);
      x = _addPxTranslate(target, x, a13 * cos * -zOrigin);
      y = _addPxTranslate(target, y, -Math.sin(angle) * -zOrigin);
      z = _addPxTranslate(target, z, a33 * cos * -zOrigin + zOrigin);
    }
    if (transformPerspective !== _zeroPx) {
      transforms += "perspective(" + transformPerspective + _endParenthesis;
    }
    if (xPercent || yPercent) {
      transforms += "translate(" + xPercent + "%, " + yPercent + "%) ";
    }
    if (use3D || x !== _zeroPx || y !== _zeroPx || z !== _zeroPx) {
      transforms += z !== _zeroPx || use3D ? "translate3d(" + x + ", " + y + ", " + z + ") " : "translate(" + x + ", " + y + _endParenthesis;
    }
    if (rotation !== _zeroDeg) {
      transforms += "rotate(" + rotation + _endParenthesis;
    }
    if (rotationY !== _zeroDeg) {
      transforms += "rotateY(" + rotationY + _endParenthesis;
    }
    if (rotationX !== _zeroDeg) {
      transforms += "rotateX(" + rotationX + _endParenthesis;
    }
    if (skewX !== _zeroDeg || skewY !== _zeroDeg) {
      transforms += "skew(" + skewX + ", " + skewY + _endParenthesis;
    }
    if (scaleX !== 1 || scaleY !== 1) {
      transforms += "scale(" + scaleX + ", " + scaleY + _endParenthesis;
    }
    target.style[_transformProp] = transforms || "translate(0, 0)";
  };
  var _renderSVGTransforms = function _renderSVGTransforms2(ratio, cache) {
    var _ref2 = cache || this, xPercent = _ref2.xPercent, yPercent = _ref2.yPercent, x = _ref2.x, y = _ref2.y, rotation = _ref2.rotation, skewX = _ref2.skewX, skewY = _ref2.skewY, scaleX = _ref2.scaleX, scaleY = _ref2.scaleY, target = _ref2.target, xOrigin = _ref2.xOrigin, yOrigin = _ref2.yOrigin, xOffset = _ref2.xOffset, yOffset = _ref2.yOffset, forceCSS = _ref2.forceCSS, tx = parseFloat(x), ty = parseFloat(y), a11, a21, a12, a22, temp;
    rotation = parseFloat(rotation);
    skewX = parseFloat(skewX);
    skewY = parseFloat(skewY);
    if (skewY) {
      skewY = parseFloat(skewY);
      skewX += skewY;
      rotation += skewY;
    }
    if (rotation || skewX) {
      rotation *= _DEG2RAD;
      skewX *= _DEG2RAD;
      a11 = Math.cos(rotation) * scaleX;
      a21 = Math.sin(rotation) * scaleX;
      a12 = Math.sin(rotation - skewX) * -scaleY;
      a22 = Math.cos(rotation - skewX) * scaleY;
      if (skewX) {
        skewY *= _DEG2RAD;
        temp = Math.tan(skewX - skewY);
        temp = Math.sqrt(1 + temp * temp);
        a12 *= temp;
        a22 *= temp;
        if (skewY) {
          temp = Math.tan(skewY);
          temp = Math.sqrt(1 + temp * temp);
          a11 *= temp;
          a21 *= temp;
        }
      }
      a11 = _round(a11);
      a21 = _round(a21);
      a12 = _round(a12);
      a22 = _round(a22);
    } else {
      a11 = scaleX;
      a22 = scaleY;
      a21 = a12 = 0;
    }
    if (tx && !~(x + "").indexOf("px") || ty && !~(y + "").indexOf("px")) {
      tx = _convertToUnit(target, "x", x, "px");
      ty = _convertToUnit(target, "y", y, "px");
    }
    if (xOrigin || yOrigin || xOffset || yOffset) {
      tx = _round(tx + xOrigin - (xOrigin * a11 + yOrigin * a12) + xOffset);
      ty = _round(ty + yOrigin - (xOrigin * a21 + yOrigin * a22) + yOffset);
    }
    if (xPercent || yPercent) {
      temp = target.getBBox();
      tx = _round(tx + xPercent / 100 * temp.width);
      ty = _round(ty + yPercent / 100 * temp.height);
    }
    temp = "matrix(" + a11 + "," + a21 + "," + a12 + "," + a22 + "," + tx + "," + ty + ")";
    target.setAttribute("transform", temp);
    forceCSS && (target.style[_transformProp] = temp);
  };
  var _addRotationalPropTween = function _addRotationalPropTween2(plugin, target, property, startNum, endValue) {
    var cap = 360, isString = _isString(endValue), endNum = parseFloat(endValue) * (isString && ~endValue.indexOf("rad") ? _RAD2DEG : 1), change = endNum - startNum, finalValue = startNum + change + "deg", direction, pt;
    if (isString) {
      direction = endValue.split("_")[1];
      if (direction === "short") {
        change %= cap;
        if (change !== change % (cap / 2)) {
          change += change < 0 ? cap : -cap;
        }
      }
      if (direction === "cw" && change < 0) {
        change = (change + cap * _bigNum2) % cap - ~~(change / cap) * cap;
      } else if (direction === "ccw" && change > 0) {
        change = (change - cap * _bigNum2) % cap - ~~(change / cap) * cap;
      }
    }
    plugin._pt = pt = new PropTween(plugin._pt, target, property, startNum, change, _renderPropWithEnd);
    pt.e = finalValue;
    pt.u = "deg";
    plugin._props.push(property);
    return pt;
  };
  var _assign = function _assign2(target, source) {
    for (var p in source) {
      target[p] = source[p];
    }
    return target;
  };
  var _addRawTransformPTs = function _addRawTransformPTs2(plugin, transforms, target) {
    var startCache = _assign({}, target._gsap), exclude = "perspective,force3D,transformOrigin,svgOrigin", style = target.style, endCache, p, startValue, endValue, startNum, endNum, startUnit, endUnit;
    if (startCache.svg) {
      startValue = target.getAttribute("transform");
      target.setAttribute("transform", "");
      style[_transformProp] = transforms;
      endCache = _parseTransform(target, 1);
      _removeProperty(target, _transformProp);
      target.setAttribute("transform", startValue);
    } else {
      startValue = getComputedStyle(target)[_transformProp];
      style[_transformProp] = transforms;
      endCache = _parseTransform(target, 1);
      style[_transformProp] = startValue;
    }
    for (p in _transformProps) {
      startValue = startCache[p];
      endValue = endCache[p];
      if (startValue !== endValue && exclude.indexOf(p) < 0) {
        startUnit = getUnit(startValue);
        endUnit = getUnit(endValue);
        startNum = startUnit !== endUnit ? _convertToUnit(target, p, startValue, endUnit) : parseFloat(startValue);
        endNum = parseFloat(endValue);
        plugin._pt = new PropTween(plugin._pt, endCache, p, startNum, endNum - startNum, _renderCSSProp);
        plugin._pt.u = endUnit || 0;
        plugin._props.push(p);
      }
    }
    _assign(endCache, startCache);
  };
  _forEachName("padding,margin,Width,Radius", function(name, index) {
    var t = "Top", r = "Right", b = "Bottom", l = "Left", props = (index < 3 ? [t, r, b, l] : [t + l, t + r, b + r, b + l]).map(function(side) {
      return index < 2 ? name + side : "border" + side + name;
    });
    _specialProps[index > 1 ? "border" + name : name] = function(plugin, target, property, endValue, tween) {
      var a, vars;
      if (arguments.length < 4) {
        a = props.map(function(prop) {
          return _get(plugin, prop, property);
        });
        vars = a.join(" ");
        return vars.split(a[0]).length === 5 ? a[0] : vars;
      }
      a = (endValue + "").split(" ");
      vars = {};
      props.forEach(function(prop, i) {
        return vars[prop] = a[i] = a[i] || a[(i - 1) / 2 | 0];
      });
      plugin.init(target, vars, tween);
    };
  });
  var CSSPlugin = {
    name: "css",
    register: _initCore,
    targetTest: function targetTest(target) {
      return target.style && target.nodeType;
    },
    init: function init3(target, vars, tween, index, targets) {
      var props = this._props, style = target.style, startAt = tween.vars.startAt, startValue, endValue, endNum, startNum, type, specialProp, p, startUnit, endUnit, relative, isTransformRelated, transformPropTween, cache, smooth, hasPriority, inlineProps, finalTransformValue;
      _pluginInitted || _initCore();
      this.styles = this.styles || _getStyleSaver(target);
      inlineProps = this.styles.props;
      this.tween = tween;
      for (p in vars) {
        if (p === "autoRound") {
          continue;
        }
        endValue = vars[p];
        if (_plugins[p] && _checkPlugin(p, vars, tween, index, target, targets)) {
          continue;
        }
        type = typeof endValue;
        specialProp = _specialProps[p];
        if (type === "function") {
          endValue = endValue.call(tween, index, target, targets);
          type = typeof endValue;
        }
        if (type === "string" && ~endValue.indexOf("random(")) {
          endValue = _replaceRandom(endValue);
        }
        if (specialProp) {
          specialProp(this, target, p, endValue, tween) && (hasPriority = 1);
        } else if (p.substr(0, 2) === "--") {
          startValue = (getComputedStyle(target).getPropertyValue(p) + "").trim();
          endValue += "";
          _colorExp.lastIndex = 0;
          if (!_colorExp.test(startValue)) {
            startUnit = getUnit(startValue);
            endUnit = getUnit(endValue);
            endUnit ? startUnit !== endUnit && (startValue = _convertToUnit(target, p, startValue, endUnit) + endUnit) : startUnit && (endValue += startUnit);
          }
          this.add(style, "setProperty", startValue, endValue, index, targets, 0, 0, p);
          props.push(p);
          inlineProps.push(p, 0, style[p]);
        } else if (type !== "undefined") {
          if (startAt && p in startAt) {
            startValue = typeof startAt[p] === "function" ? startAt[p].call(tween, index, target, targets) : startAt[p];
            _isString(startValue) && ~startValue.indexOf("random(") && (startValue = _replaceRandom(startValue));
            getUnit(startValue + "") || startValue === "auto" || (startValue += _config.units[p] || getUnit(_get(target, p)) || "");
            (startValue + "").charAt(1) === "=" && (startValue = _get(target, p));
          } else {
            startValue = _get(target, p);
          }
          startNum = parseFloat(startValue);
          relative = type === "string" && endValue.charAt(1) === "=" && endValue.substr(0, 2);
          relative && (endValue = endValue.substr(2));
          endNum = parseFloat(endValue);
          if (p in _propertyAliases) {
            if (p === "autoAlpha") {
              if (startNum === 1 && _get(target, "visibility") === "hidden" && endNum) {
                startNum = 0;
              }
              inlineProps.push("visibility", 0, style.visibility);
              _addNonTweeningPT(this, style, "visibility", startNum ? "inherit" : "hidden", endNum ? "inherit" : "hidden", !endNum);
            }
            if (p !== "scale" && p !== "transform") {
              p = _propertyAliases[p];
              ~p.indexOf(",") && (p = p.split(",")[0]);
            }
          }
          isTransformRelated = p in _transformProps;
          if (isTransformRelated) {
            this.styles.save(p);
            finalTransformValue = endValue;
            if (type === "string" && endValue.substring(0, 6) === "var(--") {
              endValue = _getComputedProperty(target, endValue.substring(4, endValue.indexOf(")")));
              if (endValue.substring(0, 5) === "calc(") {
                var origPerspective = target.style.perspective;
                target.style.perspective = endValue;
                endValue = _getComputedProperty(target, "perspective");
                origPerspective ? target.style.perspective = origPerspective : _removeProperty(target, "perspective");
              }
              endNum = parseFloat(endValue);
            }
            if (!transformPropTween) {
              cache = target._gsap;
              cache.renderTransform && !vars.parseTransform || _parseTransform(target, vars.parseTransform);
              smooth = vars.smoothOrigin !== false && cache.smooth;
              transformPropTween = this._pt = new PropTween(this._pt, style, _transformProp, 0, 1, cache.renderTransform, cache, 0, -1);
              transformPropTween.dep = 1;
            }
            if (p === "scale") {
              this._pt = new PropTween(this._pt, cache, "scaleY", cache.scaleY, (relative ? _parseRelative(cache.scaleY, relative + endNum) : endNum) - cache.scaleY || 0, _renderCSSProp);
              this._pt.u = 0;
              props.push("scaleY", p);
              p += "X";
            } else if (p === "transformOrigin") {
              inlineProps.push(_transformOriginProp, 0, style[_transformOriginProp]);
              endValue = _convertKeywordsToPercentages(endValue);
              if (cache.svg) {
                _applySVGOrigin(target, endValue, 0, smooth, 0, this);
              } else {
                endUnit = parseFloat(endValue.split(" ")[2]) || 0;
                endUnit !== cache.zOrigin && _addNonTweeningPT(this, cache, "zOrigin", cache.zOrigin, endUnit);
                _addNonTweeningPT(this, style, p, _firstTwoOnly(startValue), _firstTwoOnly(endValue));
              }
              continue;
            } else if (p === "svgOrigin") {
              _applySVGOrigin(target, endValue, 1, smooth, 0, this);
              continue;
            } else if (p in _rotationalProperties) {
              _addRotationalPropTween(this, cache, p, startNum, relative ? _parseRelative(startNum, relative + endValue) : endValue);
              continue;
            } else if (p === "smoothOrigin") {
              _addNonTweeningPT(this, cache, "smooth", cache.smooth, endValue);
              continue;
            } else if (p === "force3D") {
              cache[p] = endValue;
              continue;
            } else if (p === "transform") {
              _addRawTransformPTs(this, endValue, target);
              continue;
            }
          } else if (!(p in style)) {
            p = _checkPropPrefix(p) || p;
          }
          if (isTransformRelated || (endNum || endNum === 0) && (startNum || startNum === 0) && !_complexExp.test(endValue) && p in style) {
            startUnit = (startValue + "").substr((startNum + "").length);
            endNum || (endNum = 0);
            endUnit = getUnit(endValue) || (p in _config.units ? _config.units[p] : startUnit);
            startUnit !== endUnit && (startNum = _convertToUnit(target, p, startValue, endUnit));
            this._pt = new PropTween(this._pt, isTransformRelated ? cache : style, p, startNum, (relative ? _parseRelative(startNum, relative + endNum) : endNum) - startNum, !isTransformRelated && (endUnit === "px" || p === "zIndex") && vars.autoRound !== false ? _renderRoundedCSSProp : _renderCSSProp);
            this._pt.u = endUnit || 0;
            if (isTransformRelated && finalTransformValue !== endValue) {
              this._pt.b = startValue;
              this._pt.e = finalTransformValue;
              this._pt.r = _renderCSSPropWithBeginningAndEnd;
            } else if (startUnit !== endUnit && endUnit !== "%") {
              this._pt.b = startValue;
              this._pt.r = _renderCSSPropWithBeginning;
            }
          } else if (!(p in style)) {
            if (p in target) {
              this.add(target, p, startValue || target[p], relative ? relative + endValue : endValue, index, targets);
            } else if (p !== "parseTransform") {
              _missingPlugin(p, endValue);
              continue;
            }
          } else {
            _tweenComplexCSSString.call(this, target, p, startValue, relative ? relative + endValue : endValue);
          }
          isTransformRelated || (p in style ? inlineProps.push(p, 0, style[p]) : typeof target[p] === "function" ? inlineProps.push(p, 2, target[p]()) : inlineProps.push(p, 1, startValue || target[p]));
          props.push(p);
        }
      }
      hasPriority && _sortPropTweensByPriority(this);
    },
    render: function render2(ratio, data) {
      if (data.tween._time || !_reverting2()) {
        var pt = data._pt;
        while (pt) {
          pt.r(ratio, pt.d);
          pt = pt._next;
        }
      } else {
        data.styles.revert();
      }
    },
    get: _get,
    aliases: _propertyAliases,
    getSetter: function getSetter(target, property, plugin) {
      var p = _propertyAliases[property];
      p && p.indexOf(",") < 0 && (property = p);
      return property in _transformProps && property !== _transformOriginProp && (target._gsap.x || _get(target, "x")) ? plugin && _recentSetterPlugin === plugin ? property === "scale" ? _setterScale : _setterTransform : (_recentSetterPlugin = plugin || {}) && (property === "scale" ? _setterScaleWithRender : _setterTransformWithRender) : target.style && !_isUndefined(target.style[property]) ? _setterCSSStyle : ~property.indexOf("-") ? _setterCSSProp : _getSetter(target, property);
    },
    core: {
      _removeProperty,
      _getMatrix
    }
  };
  gsap.utils.checkPrefix = _checkPropPrefix;
  gsap.core.getStyleSaver = _getStyleSaver;
  (function(positionAndScale, rotation, others, aliases) {
    var all = _forEachName(positionAndScale + "," + rotation + "," + others, function(name) {
      _transformProps[name] = 1;
    });
    _forEachName(rotation, function(name) {
      _config.units[name] = "deg";
      _rotationalProperties[name] = 1;
    });
    _propertyAliases[all[13]] = positionAndScale + "," + rotation;
    _forEachName(aliases, function(name) {
      var split = name.split(":");
      _propertyAliases[split[1]] = all[split[0]];
    });
  })("x,y,z,scale,scaleX,scaleY,xPercent,yPercent", "rotation,rotationX,rotationY,skewX,skewY", "transform,transformOrigin,svgOrigin,force3D,smoothOrigin,transformPerspective", "0:translateX,1:translateY,2:translateZ,8:rotate,8:rotationZ,8:rotateZ,9:rotateX,10:rotateY");
  _forEachName("x,y,z,top,right,bottom,left,width,height,fontSize,padding,margin,perspective", function(name) {
    _config.units[name] = "px";
  });
  gsap.registerPlugin(CSSPlugin);

  // ../home/sandbox/node_modules/gsap/index.js
  var gsapWithCSS = gsap.registerPlugin(CSSPlugin) || gsap;
  var TweenMaxWithCSS = gsapWithCSS.core.Tween;

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // src/data/entries.ts
  var LEXICON_ENTRIES = [
    {
      id: "bark",
      entryCode: "LOG #04",
      dateLabel: "Oct 12",
      location: "Cedar Valley Ridge",
      headword: "bark",
      guideWords: "bar \u2022 barrel",
      pronunciation: "bahrk",
      sentenceBefore: "Deep in the Cedar Valley, our scout peeled a strip of rough ",
      targetWord: "bark",
      sentenceAfter: " from a fallen trunk to map the beetle tunnels.",
      correctPos: "noun",
      archivistFact: 'Used as a noun here: "rough" describes the tree covering.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "the tough outer covering of a tree trunk and branches",
              example: "moss growing on oak bark",
              sketchId: "bark_tree",
              sketchCaption: "Cedar trunk bark",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "a sharp, loud sound made by a dog, wolf, or fox",
              example: "a sudden bark echoed across camp",
              sketchId: "bark_dog",
              sketchCaption: "A fox barking!",
              isCorrect: false,
              wrongNote: "You cannot peel a sound off a fallen tree trunk!"
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to make a loud, sharp barking sound",
              example: "the sled dogs bark at dusk",
              sketchId: "bark_dog",
              sketchCaption: "Hounds barking!",
              isCorrect: false,
              wrongNote: 'In this sentence, "bark" is a thing being peeled (a noun), not an action.'
            },
            {
              senseNumber: 2,
              definition: "to shout a command in a sharp, loud voice",
              example: "bark orders over the wind",
              sketchId: "bark_shout",
              sketchCaption: "Shouting orders!",
              isCorrect: false,
              wrongNote: 'Check the part of speech: "rough bark" names an object.'
            }
          ]
        }
      ]
    },
    {
      id: "spring",
      entryCode: "LOG #07",
      dateLabel: "Oct 15",
      location: "Redrock Mesa",
      headword: "spring",
      guideWords: "sprig \u2022 sprout",
      pronunciation: "spring",
      sentenceBefore: "After hiking across the dry mesa, we refilled our brass canteens at a cool mountain ",
      targetWord: "spring",
      sentenceAfter: " bubbling through the moss.",
      correctPos: "noun",
      archivistFact: 'Clue words "refilled our canteens" and "bubbling" point to fresh water.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a coiled piece of metal that bounces back when pressed",
              example: "a tiny brass spring inside a compass",
              sketchId: "spring_coil",
              sketchCaption: "Bouncy metal coil!",
              isCorrect: false,
              wrongNote: "A metal coil cannot refill a canteen with cool water!"
            },
            {
              senseNumber: 2,
              definition: "a place where fresh water flows naturally out of the ground",
              example: "a clear desert spring among the rocks",
              sketchId: "spring_water",
              sketchCaption: "Mountain water spring",
              isCorrect: true
            },
            {
              senseNumber: 3,
              definition: "the season between winter and summer when plants bloom",
              example: "wildflowers blooming in early spring",
              sketchId: "spring_season",
              sketchCaption: "Springtime blossoms!",
              isCorrect: false,
              wrongNote: 'Look at "a cool mountain spring bubbling"\u2014it is a place with water, not a season.'
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to leap or jump upward suddenly",
              example: "spring across the narrow creek",
              sketchId: "spring_leap",
              sketchCaption: "Leaping frog!",
              isCorrect: false,
              wrongNote: 'Notice "a cool mountain spring"\u2014here it is a noun, not an action verb.'
            }
          ]
        }
      ]
    },
    {
      id: "bat",
      entryCode: "LOG #11",
      dateLabel: "Oct 19",
      location: "Echo Limestone Cavern",
      headword: "bat",
      guideWords: "bask \u2022 batch",
      pronunciation: "bat",
      sentenceBefore: "Just before dusk, a small brown ",
      targetWord: "bat",
      sentenceAfter: " darted out of the limestone cavern to hunt moths over the river.",
      correctPos: "noun",
      archivistFact: '"Darted" and "hunt moths" show this noun is a flying nocturnal animal.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a smooth wooden or metal club used to hit a ball",
              example: "swing a sturdy wooden bat",
              sketchId: "bat_club",
              sketchCaption: "Wooden baseball bat!",
              isCorrect: false,
              wrongNote: "A wooden sports bat does not fly out of caves to hunt moths!"
            },
            {
              senseNumber: 2,
              definition: "a nocturnal flying mammal with thin, leathery wings",
              example: "a brown cave bat swooping at dusk",
              sketchId: "bat_animal",
              sketchCaption: "Nocturnal cave bat",
              isCorrect: true
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to strike or swat lightly with a hand or paw",
              example: "bat away a buzzing mosquito",
              sketchId: "bat_swat",
              sketchCaption: "Swatting a fly!",
              isCorrect: false,
              wrongNote: '"A small brown bat" is the subject doing the darting\u2014it is a noun.'
            },
            {
              senseNumber: 2,
              definition: "to flutter or blink the eyelids quickly",
              example: "did not bat an eye at the thunder",
              sketchId: "bat_blink",
              sketchCaption: "Blinking eyes!",
              isCorrect: false,
              wrongNote: 'Here "bat" is a creature ("a small brown bat"), not an action.'
            }
          ]
        }
      ]
    },
    {
      id: "seal",
      entryCode: "LOG #14",
      dateLabel: "Oct 23",
      location: "Northwind Outpost",
      headword: "seal",
      guideWords: "sea \u2022 seam",
      pronunciation: "seel",
      sentenceBefore: "Before sending the map back to headquarters, the captain pressed her brass ring into red wax to ",
      targetWord: "seal",
      sentenceAfter: " the heavy envelope.",
      correctPos: "verb",
      archivistFact: '"To seal the heavy envelope" tells us the action the captain performed (a verb).',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a sleek sea mammal with flippers that lives in cold oceans",
              example: "a spotted harbor seal on the rocks",
              sketchId: "seal_mammal",
              sketchCaption: "Harbor seal!",
              isCorrect: false,
              wrongNote: "A harbor seal does not belong inside red envelope wax!"
            },
            {
              senseNumber: 2,
              definition: "a stamped wax emblem pressed onto paper to show authority",
              example: "the captain\u2019s crimson wax seal",
              sketchId: "seal_emblem",
              sketchCaption: "Wax emblem!",
              isCorrect: false,
              wrongNote: 'Close! Look at the word "to" right before "seal"\u2014it is a verb action here.'
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to close or fasten something tightly so it stays shut",
              example: "seal the letter before the rain starts",
              sketchId: "seal_wax_close",
              sketchCaption: "Sealing the envelope",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "to coat a surface to keep out water or air",
              example: "seal the wooden canoe seams with resin",
              sketchId: "seal_coat",
              sketchCaption: "Coating planks!",
              isCorrect: false,
              wrongNote: "She is closing an envelope with wax, not waterproofing a boat."
            }
          ]
        }
      ]
    },
    {
      id: "crane",
      entryCode: "LOG #18",
      dateLabel: "Oct 27",
      location: "Sunspire Canyon Rim",
      headword: "crane",
      guideWords: "craft \u2022 crash",
      pronunciation: "krayn",
      sentenceBefore: "At dawn, we had to ",
      targetWord: "crane",
      sentenceAfter: " our necks over the canyon rim to spot the hidden cliff dwellings far below.",
      correctPos: "verb",
      archivistFact: '"Had to crane our necks" shows an action\u2014stretching to get a better view.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a tall wading bird with long legs and a slender neck",
              example: "a white crane standing in the marsh",
              sketchId: "crane_bird",
              sketchCaption: "Wading crane bird!",
              isCorrect: false,
              wrongNote: 'The explorers are doing an action ("had to crane"), not spotting a bird.'
            },
            {
              senseNumber: 2,
              definition: "a tall machine with a swinging arm used to lift heavy loads",
              example: "a harbor crane hoisting supply crates",
              sketchId: "crane_machine",
              sketchCaption: "Lifting crane!",
              isCorrect: false,
              wrongNote: 'No heavy machinery here\u2014check the Verb tab for "had to crane"!'
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to stretch one\u2019s neck forward or upward to see better",
              example: "crane over the ledge to spot the trail",
              sketchId: "crane_stretch",
              sketchCaption: "Peering over the rim",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "to hoist or lift heavy cargo using a crane machine",
              example: "crane the trunks onto the riverboat",
              sketchId: "crane_hoist",
              sketchCaption: "Hoisting crates!",
              isCorrect: false,
              wrongNote: "They are stretching their necks, not hoisting cargo!"
            }
          ]
        }
      ]
    },
    {
      id: "scale",
      entryCode: "LOG #22",
      dateLabel: "Nov 02",
      location: "Granite Needle Peak",
      headword: "scale",
      guideWords: "scald \u2022 scalp",
      pronunciation: "skayl",
      sentenceBefore: "Using ropes and iron spikes, the mountaineers began to ",
      targetWord: "scale",
      sentenceAfter: " the sheer granite cliff before the afternoon clouds rolled in.",
      correctPos: "verb",
      archivistFact: '"Began to scale the sheer granite cliff" uses scale as a climbing verb.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "one of the small overlapping plates covering a fish or reptile",
              example: "a shimmering silver trout scale",
              sketchId: "scale_fish",
              sketchCaption: "Fish scales!",
              isCorrect: false,
              wrongNote: 'Look at "began to scale"\u2014that is an action verb, not a fish part!'
            },
            {
              senseNumber: 2,
              definition: "a device used for weighing objects or minerals",
              example: "weigh the quartz crystals on a balance scale",
              sketchId: "scale_weigh",
              sketchCaption: "Brass balance scale!",
              isCorrect: false,
              wrongNote: "They are using ropes on a cliff, not weighing rocks on a scale."
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to climb up or over a steep wall, cliff, or peak",
              example: "scale the rocky ridge before sunset",
              sketchId: "scale_climb",
              sketchCaption: "Scaling the granite cliff",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "to scrape the outer scales off a fish",
              example: "scale the fresh trout by the stream",
              sketchId: "scale_scrape",
              sketchCaption: "Scraping a fish!",
              isCorrect: false,
              wrongNote: "They are climbing a sheer granite cliff, not preparing fish for dinner!"
            }
          ]
        }
      ]
    },
    {
      id: "current",
      entryCode: "LOG #26",
      dateLabel: "Nov 06",
      location: "Silver Bend River",
      headword: "current",
      guideWords: "curb \u2022 curry",
      pronunciation: "KUR-uhnt",
      sentenceBefore: "Our wooden raft drifted faster as the strong river ",
      targetWord: "current",
      sentenceAfter: " pulled us around the rocky bend.",
      correctPos: "noun",
      archivistFact: '"The strong river current" is a noun meaning steady flowing water.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a steady flowing movement of water or air in one direction",
              example: "a swift mountain river current",
              sketchId: "current_river",
              sketchCaption: "Swift river current",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "the flow of electricity moving through a wire",
              example: "an electric current powering the radio",
              sketchId: "current_electric",
              sketchCaption: "Electric sparks!",
              isCorrect: false,
              wrongNote: "The wooden raft is pushed by river water, not electricity!"
            }
          ]
        },
        {
          pos: "adjective",
          label: "Adjective",
          abbr: "adj.",
          senses: [
            {
              senseNumber: 1,
              definition: "happening right now or belonging to the present time",
              example: "record our current compass heading",
              sketchId: "current_today",
              sketchCaption: "Today\u2019s calendar!",
              isCorrect: false,
              wrongNote: 'Here "current" is a thing ("the strong river current"), not a describing adjective.'
            },
            {
              senseNumber: 2,
              definition: "commonly used or accepted at the moment",
              example: "check the current map of the bay",
              sketchId: "current_map",
              sketchCaption: "Modern map!",
              isCorrect: false,
              wrongNote: 'Notice "strong" describes "current"\u2014so "current" is a noun here.'
            }
          ]
        }
      ]
    },
    {
      id: "watch",
      entryCode: "LOG #29",
      dateLabel: "Nov 09",
      location: "Pinecrest Camp",
      headword: "watch",
      guideWords: "wasp \u2022 water",
      pronunciation: "wahch",
      sentenceBefore: "While the rest of the camp slept under the stars, Priya kept ",
      targetWord: "watch",
      sentenceAfter: " by the lantern to listen for prowling bears.",
      correctPos: "noun",
      archivistFact: 'In "kept watch", "kept" is the verb and "watch" is a noun meaning guard duty.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a small timepiece worn on the wrist or carried in a pocket",
              example: "a ticking brass pocket watch",
              sketchId: "watch_clock",
              sketchCaption: "Brass pocket watch!",
              isCorrect: false,
              wrongNote: "She is staying alert for bears, not holding a ticking clock."
            },
            {
              senseNumber: 2,
              definition: "a period of guarding or staying alert for danger",
              example: "take the midnight watch beside the fire",
              sketchId: "watch_guard",
              sketchCaption: "Night lantern watch",
              isCorrect: true
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to look at or observe something carefully over time",
              example: "watch the hawks circle overhead",
              sketchId: "watch_observe",
              sketchCaption: "Birdwatching!",
              isCorrect: false,
              wrongNote: 'Tricky! "Kept" is already the verb\u2014so "kept watch" uses watch as a noun.'
            },
            {
              senseNumber: 2,
              definition: "to be careful or look out for a hazard",
              example: "watch your step on loose gravel",
              sketchId: "watch_step",
              sketchCaption: "Loose stones!",
              isCorrect: false,
              wrongNote: 'Look at "Priya kept watch"\u2014check the Noun tab for guard duty!'
            }
          ]
        }
      ]
    },
    {
      id: "pitch",
      entryCode: "LOG #31",
      dateLabel: "Nov 12",
      location: "Whispering Meadow",
      headword: "pitch",
      guideWords: "pit \u2022 pivot",
      pronunciation: "pich",
      sentenceBefore: "Before sunset turned the pines purple, the guides helped us ",
      targetWord: "pitch",
      sentenceAfter: " our canvas tents on the flat meadow.",
      correctPos: "verb",
      archivistFact: '"Helped us pitch our canvas tents" is a verb meaning to set up camp.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a thick, sticky black tar made from pine resin",
              example: "coat the boat hull with dark pitch",
              sketchId: "pitch_tar",
              sketchCaption: "Sticky pine tar!",
              isCorrect: false,
              wrongNote: "Sticky tar would ruin the canvas tents! Look for the Verb tab."
            },
            {
              senseNumber: 2,
              definition: "how high or low a musical note or sound is",
              example: "the high pitch of a meadowlark",
              sketchId: "pitch_music",
              sketchCaption: "Musical notes!",
              isCorrect: false,
              wrongNote: "They are setting up tents, not singing a high note."
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to set up and stake down a tent or camp",
              example: "pitch camp beside the quiet stream",
              sketchId: "pitch_tent",
              sketchCaption: "Pitching canvas tents",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "to throw or toss an object toward a target",
              example: "pitch a smooth pebble across the pond",
              sketchId: "pitch_throw",
              sketchCaption: "Tossing a stone!",
              isCorrect: false,
              wrongNote: "You stake tents into the ground\u2014you do not throw them across the meadow!"
            }
          ]
        }
      ]
    },
    {
      id: "pound",
      entryCode: "LOG #35",
      dateLabel: "Nov 16",
      location: "Stormwatch Cabin",
      headword: "pound",
      guideWords: "pouch \u2022 pour",
      pronunciation: "pownd",
      sentenceBefore: "Rain began to ",
      targetWord: "pound",
      sentenceAfter: " against the tin roof of the outpost while we dried our soggy field notes by the stove.",
      correctPos: "verb",
      archivistFact: '"Began to pound against the tin roof" describes the heavy drumming action of rain.',
      posGroups: [
        {
          pos: "noun",
          label: "Noun",
          abbr: "n.",
          senses: [
            {
              senseNumber: 1,
              definition: "a unit of weight equal to sixteen ounces",
              example: "a three-pound amethyst geode",
              sketchId: "pound_weight",
              sketchCaption: "Iron 1-lb weight!",
              isCorrect: false,
              wrongNote: 'Rain is doing an action ("began to pound"), not measuring weight.'
            },
            {
              senseNumber: 2,
              definition: "an enclosure or shelter where stray animals are kept",
              example: "adopt a friendly pup from the pound",
              sketchId: "pound_kennel",
              sketchCaption: "Animal shelter!",
              isCorrect: false,
              wrongNote: 'Check "began to pound"\u2014that signals a Verb!'
            }
          ]
        },
        {
          pos: "verb",
          label: "Verb",
          abbr: "v.",
          senses: [
            {
              senseNumber: 1,
              definition: "to strike or beat heavily and repeatedly",
              example: "heavy rain pound on the tin roof",
              sketchId: "pound_rain",
              sketchCaption: "Rain pounding the roof",
              isCorrect: true
            },
            {
              senseNumber: 2,
              definition: "to crush or grind into tiny pieces or powder",
              example: "pound dried roots in a stone bowl",
              sketchId: "pound_grind",
              sketchCaption: "Mortar & pestle!",
              isCorrect: false,
              wrongNote: "The rain is drumming against the roof, not grinding spices in a bowl."
            }
          ]
        }
      ]
    }
  ];

  // src/art/watercolorRenderer.ts
  var INK = "#3b2818";
  var INK_SOFT = "rgba(59, 40, 24, 0.55)";
  var RED_INK = "#b83227";
  function washCircle(ctx, x, y, r, color, alpha = 0.42) {
    ctx.save();
    const g = ctx.createRadialGradient(x - r * 0.15, y - r * 0.15, r * 0.1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.78, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function washEllipse(ctx, x, y, rx, ry, rot, color, alpha = 0.45) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawPaperBackdrop(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, w * 0.65);
    bg.addColorStop(0, "#fcf6e6");
    bg.addColorStop(1, "#f1e3c4");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.strokeStyle = "rgba(122, 92, 58, 0.35)";
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.restore();
  }
  function drawPlaceholder(ctx, w, h) {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = "rgba(110, 82, 50, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, -6, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(5, -6);
    ctx.lineTo(0, 14);
    ctx.lineTo(-5, -6);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(20, -6);
    ctx.stroke();
    ctx.fillStyle = "rgba(102, 74, 44, 0.55)";
    ctx.font = "italic 12px Spectral, Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Awaiting field sketch...", 0, 48);
    ctx.restore();
  }
  function drawIllustration(ctx, id) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    switch (id) {
      case "bark_tree": {
        washCircle(ctx, 110, 76, 56, "#c7b88a", 0.38);
        washEllipse(ctx, 112, 82, 34, 52, 0.04, "#8b5e3c", 0.52);
        washEllipse(ctx, 140, 96, 18, 12, -0.3, "#5d8a4d", 0.45);
        ctx.beginPath();
        ctx.moveTo(82, 24);
        ctx.quadraticCurveTo(86, 78, 78, 134);
        ctx.moveTo(138, 24);
        ctx.quadraticCurveTo(132, 78, 142, 134);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        for (const x of [94, 108, 122]) {
          ctx.beginPath();
          ctx.moveTo(x, 30);
          ctx.quadraticCurveTo(x + 4, 60, x - 3, 90);
          ctx.quadraticCurveTo(x + 3, 110, x - 2, 130);
          ctx.stroke();
        }
        ctx.fillStyle = "#c58f5b";
        ctx.beginPath();
        ctx.moveTo(128, 56);
        ctx.quadraticCurveTo(156, 62, 152, 86);
        ctx.quadraticCurveTo(140, 82, 128, 78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2d4739";
        ctx.beginPath();
        ctx.ellipse(106, 86, 5, 7, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bark_dog": {
        washCircle(ctx, 102, 84, 52, "#e3a668", 0.42);
        washCircle(ctx, 154, 48, 24, "#f2cc8f", 0.4);
        ctx.fillStyle = "#d48244";
        ctx.beginPath();
        ctx.moveTo(74, 114);
        ctx.quadraticCurveTo(72, 68, 92, 54);
        ctx.lineTo(100, 34);
        ctx.lineTo(114, 52);
        ctx.lineTo(132, 56);
        ctx.lineTo(136, 70);
        ctx.lineTo(118, 76);
        ctx.lineTo(130, 88);
        ctx.lineTo(114, 96);
        ctx.quadraticCurveTo(110, 116, 116, 124);
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(108, 62, 2.5, 0, Math.PI * 2);
        ctx.arc(135, 62, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#9c4a2d";
        ctx.lineWidth = 1.8;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(140, 64, 14 + i * 9, -0.7, 0.55);
          ctx.stroke();
        }
        break;
      }
      case "bark_shout": {
        washCircle(ctx, 110, 78, 52, "#e8b982", 0.38);
        ctx.fillStyle = "#d4a359";
        ctx.beginPath();
        ctx.moveTo(64, 72);
        ctx.lineTo(126, 44);
        ctx.lineTo(126, 112);
        ctx.lineTo(64, 86);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(74, 86);
        ctx.lineTo(70, 112);
        ctx.lineTo(84, 112);
        ctx.lineTo(86, 90);
        ctx.stroke();
        for (const dy of [-22, 0, 22]) {
          ctx.beginPath();
          ctx.moveTo(138, 78 + dy * 0.4);
          ctx.lineTo(164, 78 + dy);
          ctx.stroke();
        }
        break;
      }
      case "spring_water": {
        washEllipse(ctx, 110, 108, 66, 26, 0, "#5aa9c7", 0.52);
        washCircle(ctx, 108, 66, 40, "#8cc49e", 0.35);
        ctx.fillStyle = "#8b8378";
        ctx.beginPath();
        ctx.moveTo(46, 106);
        ctx.quadraticCurveTo(64, 52, 108, 56);
        ctx.quadraticCurveTo(154, 52, 174, 106);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#2d7fa3";
        ctx.lineWidth = 2.4;
        for (const dx of [-10, 0, 10]) {
          ctx.beginPath();
          ctx.moveTo(110 + dx * 0.4, 72);
          ctx.quadraticCurveTo(110 + dx * 1.4, 92, 110 + dx * 2, 114);
          ctx.stroke();
        }
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(110, 114, 38, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(110, 114, 20, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "spring_coil": {
        washCircle(ctx, 110, 78, 50, "#d9b566", 0.38);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#5c4b37";
        for (let i = 0; i < 6; i++) {
          const y = 34 + i * 17;
          ctx.beginPath();
          ctx.ellipse(110, y, 28, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case "spring_season": {
        washCircle(ctx, 110, 78, 52, "#f5d782", 0.4);
        washCircle(ctx, 110, 96, 36, "#8abf75", 0.35);
        ctx.strokeStyle = "#3d6e35";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(110, 128);
        ctx.quadraticCurveTo(106, 98, 110, 68);
        ctx.stroke();
        ctx.fillStyle = "#6da358";
        ctx.beginPath();
        ctx.ellipse(92, 106, 16, 7, -0.5, 0, Math.PI * 2);
        ctx.ellipse(128, 102, 16, 7, 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e06d53";
        ctx.strokeStyle = INK;
        ctx.beginPath();
        ctx.arc(110, 56, 18, 0, Math.PI);
        ctx.lineTo(94, 42);
        ctx.lineTo(104, 52);
        ctx.lineTo(110, 36);
        ctx.lineTo(116, 52);
        ctx.lineTo(126, 42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "spring_leap": {
        washCircle(ctx, 110, 78, 52, "#8ac786", 0.42);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = INK_SOFT;
        ctx.beginPath();
        ctx.moveTo(48, 118);
        ctx.quadraticCurveTo(108, 32, 168, 112);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#5c9452";
        ctx.beginPath();
        ctx.ellipse(112, 66, 18, 12, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(96, 72);
        ctx.lineTo(82, 86);
        ctx.lineTo(96, 84);
        ctx.stroke();
        break;
      }
      case "bat_animal": {
        washCircle(ctx, 110, 72, 54, "#6b7fa6", 0.35);
        ctx.fillStyle = "#f2d388";
        ctx.beginPath();
        ctx.arc(154, 42, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e7dec5";
        ctx.beginPath();
        ctx.arc(161, 39, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#5c4638";
        ctx.beginPath();
        ctx.moveTo(110, 68);
        ctx.quadraticCurveTo(78, 42, 46, 66);
        ctx.quadraticCurveTo(64, 78, 66, 94);
        ctx.quadraticCurveTo(84, 82, 98, 92);
        ctx.lineTo(110, 98);
        ctx.lineTo(122, 92);
        ctx.quadraticCurveTo(136, 82, 154, 94);
        ctx.quadraticCurveTo(156, 78, 174, 66);
        ctx.quadraticCurveTo(142, 42, 110, 68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(103, 68);
        ctx.lineTo(100, 56);
        ctx.lineTo(108, 64);
        ctx.moveTo(117, 68);
        ctx.lineTo(120, 56);
        ctx.lineTo(112, 64);
        ctx.stroke();
        ctx.fillStyle = "#fcf6e6";
        ctx.beginPath();
        ctx.arc(106, 73, 2, 0, Math.PI * 2);
        ctx.arc(114, 73, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "bat_club": {
        washCircle(ctx, 110, 78, 52, "#deb878", 0.4);
        ctx.save();
        ctx.translate(110, 78);
        ctx.rotate(-0.6);
        ctx.fillStyle = "#c48d4e";
        ctx.beginPath();
        ctx.moveTo(-58, -4);
        ctx.lineTo(38, -11);
        ctx.quadraticCurveTo(56, -11, 56, 0);
        ctx.quadraticCurveTo(56, 11, 38, 11);
        ctx.lineTo(-58, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#faf5e8";
        ctx.beginPath();
        ctx.arc(146, 102, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bat_swat":
      case "bat_blink": {
        washCircle(ctx, 110, 78, 50, "#d9c39e", 0.42);
        ctx.fillStyle = "#faf6eb";
        ctx.beginPath();
        ctx.moveTo(58, 78);
        ctx.quadraticCurveTo(110, 40, 162, 78);
        ctx.quadraticCurveTo(110, 116, 58, 78);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5a7862";
        ctx.beginPath();
        ctx.arc(110, 78, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(110, 78, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "seal_wax_close": {
        washCircle(ctx, 110, 78, 54, "#e6cc99", 0.4);
        ctx.fillStyle = "#f5e7c4";
        ctx.fillRect(52, 46, 116, 72);
        ctx.strokeRect(52, 46, 116, 72);
        ctx.beginPath();
        ctx.moveTo(52, 46);
        ctx.lineTo(110, 88);
        ctx.lineTo(168, 46);
        ctx.stroke();
        washCircle(ctx, 110, 88, 18, "#b83227", 0.65);
        ctx.fillStyle = "#b83227";
        ctx.beginPath();
        ctx.arc(110, 88, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d4a64a";
        ctx.beginPath();
        ctx.ellipse(126, 68, 12, 8, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "seal_mammal": {
        washEllipse(ctx, 110, 98, 62, 28, 0, "#6ba3be", 0.48);
        ctx.fillStyle = "#7b8b94";
        ctx.beginPath();
        ctx.moveTo(64, 108);
        ctx.quadraticCurveTo(82, 54, 112, 56);
        ctx.quadraticCurveTo(132, 58, 130, 86);
        ctx.quadraticCurveTo(154, 96, 162, 112);
        ctx.lineTo(64, 112);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(118, 68, 2.5, 0, Math.PI * 2);
        ctx.arc(128, 72, 2.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "seal_emblem":
      case "seal_coat": {
        washCircle(ctx, 110, 78, 46, "#c95f49", 0.4);
        ctx.fillStyle = "#b83227";
        ctx.beginPath();
        ctx.arc(110, 78, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#f2d388";
        ctx.beginPath();
        ctx.arc(110, 78, 22, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "crane_stretch": {
        washCircle(ctx, 110, 78, 54, "#e0b379", 0.38);
        ctx.fillStyle = "#b87a4b";
        ctx.beginPath();
        ctx.moveTo(38, 132);
        ctx.lineTo(38, 92);
        ctx.lineTo(116, 92);
        ctx.lineTo(126, 132);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5c7a56";
        ctx.beginPath();
        ctx.ellipse(98, 80, 14, 18, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e8c49a";
        ctx.beginPath();
        ctx.arc(124, 60, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d9c598";
        ctx.beginPath();
        ctx.ellipse(122, 52, 18, 6, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#3b6a82";
        ctx.beginPath();
        ctx.moveTo(136, 64);
        ctx.lineTo(174, 108);
        ctx.moveTo(136, 64);
        ctx.lineTo(178, 86);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case "crane_bird": {
        washCircle(ctx, 110, 78, 52, "#8cb8c4", 0.38);
        ctx.beginPath();
        ctx.moveTo(104, 88);
        ctx.lineTo(100, 130);
        ctx.moveTo(114, 88);
        ctx.lineTo(118, 114);
        ctx.lineTo(106, 116);
        ctx.stroke();
        ctx.fillStyle = "#f5f2e8";
        ctx.beginPath();
        ctx.ellipse(106, 80, 22, 13, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(122, 74);
        ctx.quadraticCurveTo(134, 58, 124, 40);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(126, 38);
        ctx.lineTo(146, 42);
        ctx.stroke();
        break;
      }
      case "crane_machine":
      case "crane_hoist": {
        washCircle(ctx, 110, 78, 52, "#e3be68", 0.36);
        ctx.strokeStyle = "#b57b24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(76, 130);
        ctx.lineTo(76, 38);
        ctx.lineTo(156, 38);
        ctx.moveTo(76, 56);
        ctx.lineTo(106, 38);
        ctx.stroke();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(144, 38);
        ctx.lineTo(144, 86);
        ctx.stroke();
        ctx.fillStyle = "#c48f5a";
        ctx.fillRect(130, 86, 28, 22);
        ctx.strokeRect(130, 86, 28, 22);
        break;
      }
      case "watch_guard": {
        washCircle(ctx, 110, 74, 56, "#394c6e", 0.42);
        washCircle(ctx, 110, 88, 34, "#f5c767", 0.6);
        ctx.fillStyle = "#f7d97e";
        ctx.fillRect(96, 66, 28, 38);
        ctx.strokeRect(96, 66, 28, 38);
        ctx.fillStyle = "#4a3d31";
        ctx.beginPath();
        ctx.moveTo(90, 66);
        ctx.lineTo(110, 50);
        ctx.lineTo(130, 66);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(92, 104, 36, 8);
        ctx.strokeRect(92, 104, 36, 8);
        ctx.fillStyle = "#fcf6e6";
        for (const [sx, sy] of [[62, 42], [152, 38], [164, 62], [74, 60]]) {
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "watch_clock": {
        washCircle(ctx, 110, 80, 48, "#e3be68", 0.42);
        ctx.fillStyle = "#d4a64a";
        ctx.beginPath();
        ctx.arc(110, 82, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fcf6e6";
        ctx.beginPath();
        ctx.arc(110, 82, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(110, 82);
        ctx.lineTo(110, 64);
        ctx.moveTo(110, 82);
        ctx.lineTo(124, 88);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(110, 40, 8, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "watch_observe":
      case "watch_step": {
        washCircle(ctx, 110, 78, 50, "#8cb89b", 0.38);
        ctx.fillStyle = "#4a433d";
        ctx.beginPath();
        ctx.arc(88, 82, 20, 0, Math.PI * 2);
        ctx.arc(132, 82, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7bb0c9";
        ctx.beginPath();
        ctx.arc(88, 82, 13, 0, Math.PI * 2);
        ctx.arc(132, 82, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "scale_climb": {
        washCircle(ctx, 110, 78, 56, "#9cb6c9", 0.38);
        ctx.fillStyle = "#918b84";
        ctx.beginPath();
        ctx.moveTo(46, 134);
        ctx.lineTo(94, 34);
        ctx.lineTo(126, 52);
        ctx.lineTo(172, 134);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#c45c3e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(96, 40);
        ctx.quadraticCurveTo(106, 76, 120, 116);
        ctx.stroke();
        ctx.fillStyle = "#d4a64a";
        ctx.beginPath();
        ctx.arc(108, 76, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "scale_fish":
      case "scale_scrape": {
        washEllipse(ctx, 110, 78, 58, 34, 0, "#72aec4", 0.42);
        ctx.fillStyle = "#89b8c7";
        ctx.beginPath();
        ctx.ellipse(104, 78, 38, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(140, 78);
        ctx.lineTo(164, 60);
        ctx.lineTo(160, 96);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.4;
        for (const sx of [90, 102, 114]) {
          ctx.beginPath();
          ctx.arc(sx, 78, 7, -1.1, 1.1);
          ctx.stroke();
        }
        break;
      }
      case "scale_weigh": {
        washCircle(ctx, 110, 78, 52, "#dfc07a", 0.38);
        ctx.beginPath();
        ctx.moveTo(110, 36);
        ctx.lineTo(110, 124);
        ctx.moveTo(86, 124);
        ctx.lineTo(134, 124);
        ctx.moveTo(64, 52);
        ctx.lineTo(156, 52);
        ctx.stroke();
        for (const px of [64, 156]) {
          ctx.beginPath();
          ctx.moveTo(px, 52);
          ctx.lineTo(px - 14, 92);
          ctx.moveTo(px, 52);
          ctx.lineTo(px + 14, 92);
          ctx.stroke();
          ctx.fillStyle = "#d4a64a";
          ctx.beginPath();
          ctx.arc(px, 92, 16, 0, Math.PI);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "current_river": {
        washEllipse(ctx, 110, 86, 68, 42, -0.08, "#4a9bbf", 0.48);
        ctx.strokeStyle = "#1f5e7a";
        ctx.lineWidth = 2.2;
        for (const y of [56, 76, 98, 116]) {
          ctx.beginPath();
          ctx.moveTo(42, y);
          ctx.bezierCurveTo(84, y - 14, 136, y + 14, 178, y - 4);
          ctx.stroke();
        }
        ctx.fillStyle = "#b57c46";
        ctx.strokeStyle = INK;
        ctx.save();
        ctx.translate(110, 78);
        ctx.rotate(-0.15);
        ctx.fillRect(-20, -10, 40, 20);
        ctx.strokeRect(-20, -10, 40, 20);
        ctx.restore();
        break;
      }
      case "current_electric": {
        washCircle(ctx, 110, 78, 50, "#f2d06b", 0.48);
        ctx.fillStyle = "#f5c242";
        ctx.beginPath();
        ctx.moveTo(118, 30);
        ctx.lineTo(84, 82);
        ctx.lineTo(108, 82);
        ctx.lineTo(98, 128);
        ctx.lineTo(138, 72);
        ctx.lineTo(112, 72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "current_today":
      case "current_map": {
        washCircle(ctx, 110, 78, 50, "#d9b589", 0.38);
        ctx.fillStyle = "#faf4e6";
        ctx.fillRect(72, 42, 76, 76);
        ctx.strokeRect(72, 42, 76, 76);
        ctx.fillStyle = "#b84637";
        ctx.fillRect(72, 42, 76, 20);
        ctx.strokeRect(72, 42, 76, 20);
        ctx.fillStyle = INK;
        ctx.font = "bold 18px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("NOW", 110, 96);
        break;
      }
      case "pitch_tent": {
        washEllipse(ctx, 110, 108, 66, 24, 0, "#78a363", 0.45);
        washCircle(ctx, 110, 62, 44, "#e6b87d", 0.35);
        ctx.fillStyle = "#efe2c0";
        ctx.beginPath();
        ctx.moveTo(110, 40);
        ctx.lineTo(58, 114);
        ctx.lineTo(162, 114);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5c4938";
        ctx.beginPath();
        ctx.moveTo(110, 68);
        ctx.lineTo(92, 114);
        ctx.lineTo(128, 114);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(58, 114);
        ctx.lineTo(44, 120);
        ctx.moveTo(162, 114);
        ctx.lineTo(176, 120);
        ctx.stroke();
        break;
      }
      case "pitch_tar": {
        washCircle(ctx, 110, 78, 48, "#7a7570", 0.38);
        ctx.fillStyle = "#8c7a66";
        ctx.fillRect(78, 56, 64, 62);
        ctx.strokeRect(78, 56, 64, 62);
        ctx.fillStyle = "#262321";
        ctx.beginPath();
        ctx.ellipse(110, 56, 32, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(92, 58);
        ctx.quadraticCurveTo(96, 94, 104, 86);
        ctx.quadraticCurveTo(108, 72, 114, 98);
        ctx.quadraticCurveTo(122, 82, 126, 60);
        ctx.fill();
        break;
      }
      case "pitch_music": {
        washCircle(ctx, 110, 78, 50, "#d9a3b8", 0.36);
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.ellipse(86, 98, 11, 8, -0.3, 0, Math.PI * 2);
        ctx.ellipse(134, 86, 11, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(95, 96);
        ctx.lineTo(95, 46);
        ctx.lineTo(143, 36);
        ctx.lineTo(143, 84);
        ctx.stroke();
        break;
      }
      case "pitch_throw": {
        washCircle(ctx, 110, 78, 50, "#96bdd4", 0.38);
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(46, 106);
        ctx.quadraticCurveTo(104, 38, 158, 66);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#a3998b";
        ctx.beginPath();
        ctx.arc(158, 66, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "pound_rain": {
        washCircle(ctx, 110, 74, 56, "#6d8ca8", 0.42);
        ctx.fillStyle = "#8b99a3";
        ctx.beginPath();
        ctx.moveTo(44, 116);
        ctx.lineTo(110, 72);
        ctx.lineTo(176, 116);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#2d5c82";
        ctx.lineWidth = 2.2;
        for (const [rx, ry] of [
          [68, 34],
          [92, 26],
          [116, 30],
          [140, 28],
          [160, 40],
          [78, 60],
          [104, 52],
          [130, 56],
          [150, 68]
        ]) {
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 8, ry + 20);
          ctx.stroke();
        }
        break;
      }
      case "pound_weight": {
        washCircle(ctx, 110, 82, 48, "#a69d92", 0.4);
        ctx.fillStyle = "#4c4946";
        ctx.beginPath();
        ctx.moveTo(76, 118);
        ctx.lineTo(86, 62);
        ctx.lineTo(134, 62);
        ctx.lineTo(144, 118);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(110, 52, 12, Math.PI, 0);
        ctx.stroke();
        ctx.fillStyle = "#f5e7c4";
        ctx.font = "bold 16px Spectral, Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("1 LB", 110, 98);
        break;
      }
      case "pound_kennel":
      case "pound_grind": {
        washCircle(ctx, 110, 82, 48, "#c7a47b", 0.4);
        ctx.fillStyle = "#8f877d";
        ctx.beginPath();
        ctx.arc(110, 84, 32, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#b5ab9e";
        ctx.save();
        ctx.translate(124, 66);
        ctx.rotate(0.45);
        ctx.fillRect(-6, -24, 12, 44);
        ctx.strokeRect(-6, -24, 12, 44);
        ctx.restore();
        break;
      }
    }
  }
  var WatercolorSketchCanvas = class {
    canvas;
    ctx;
    state = {
      sketchId: null,
      reveal: 0,
      wrongCross: 0,
      isWrong: false
    };
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for watercolor sketch canvas.");
      }
      this.ctx = ctx;
      this.render();
    }
    clear() {
      this.state = { sketchId: null, reveal: 0, wrongCross: 0, isWrong: false };
      this.render();
    }
    showSketch(sketchId, isWrong) {
      this.state = {
        sketchId,
        reveal: 0.05,
        wrongCross: 0,
        isWrong
      };
      this.render();
    }
    update(dt) {
      let dirty = false;
      if (this.state.sketchId && this.state.reveal < 1) {
        this.state.reveal = Math.min(1, this.state.reveal + dt * 2.6);
        dirty = true;
      }
      if (this.state.isWrong && this.state.reveal >= 0.72 && this.state.wrongCross < 1) {
        this.state.wrongCross = Math.min(1, this.state.wrongCross + dt * 3.4);
        dirty = true;
      }
      if (dirty) {
        this.render();
      }
    }
    render() {
      const w = this.canvas.width;
      const h = this.canvas.height;
      const ctx = this.ctx;
      drawPaperBackdrop(ctx, w, h);
      if (!this.state.sketchId) {
        drawPlaceholder(ctx, w, h);
        return;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w * Math.min(1, this.state.reveal * 1.15), h);
      ctx.clip();
      ctx.globalAlpha = Math.min(1, this.state.reveal * 1.25);
      ctx.scale(w / 220, h / 156);
      drawIllustration(ctx, this.state.sketchId);
      ctx.restore();
      if (this.state.isWrong && this.state.wrongCross > 0) {
        const p = this.state.wrongCross;
        ctx.save();
        ctx.strokeStyle = RED_INK;
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.85;
        const p1 = Math.min(1, p * 2);
        ctx.beginPath();
        ctx.moveTo(w * 0.22, h * 0.2);
        ctx.lineTo(w * (0.22 + 0.56 * p1), h * (0.2 + 0.6 * p1));
        ctx.stroke();
        if (p > 0.5) {
          const p2 = (p - 0.5) * 2;
          ctx.beginPath();
          ctx.moveTo(w * 0.78, h * 0.2);
          ctx.lineTo(w * (0.78 - 0.56 * p2), h * (0.2 + 0.6 * p2));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  // src/desk/deskCanvas.ts
  var DeskCanvas = class {
    canvas;
    ctx;
    deskImg = new Image();
    compassImg = new Image();
    inkwellImg = new Image();
    stampImg = new Image();
    imagesLoaded = {
      desk: false,
      compass: false,
      inkwell: false,
      stamp: false
    };
    motes = [];
    sparkles = [];
    elapsed = 0;
    width = 1280;
    height = 720;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for desk canvas.");
      }
      this.ctx = ctx;
      this.loadImages();
      this.seedMotes();
      this.resize();
    }
    loadImages() {
      this.deskImg.onload = () => {
        this.imagesLoaded.desk = true;
      };
      this.deskImg.src = "assets/backgrounds/explorer_desk.png";
      this.compassImg.onload = () => {
        this.imagesLoaded.compass = true;
      };
      this.compassImg.src = "assets/sprites/brass_compass.png";
      this.inkwellImg.onload = () => {
        this.imagesLoaded.inkwell = true;
      };
      this.inkwellImg.src = "assets/sprites/inkwell_pen.png";
      this.stampImg.onload = () => {
        this.imagesLoaded.stamp = true;
      };
      this.stampImg.src = "assets/sprites/archivist_stamp.png";
    }
    seedMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 9e-3,
          vy: -4e-3 - Math.random() * 8e-3,
          alpha: 0.16 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    burstVerified(normX = 0.34, normY = 0.55) {
      const cx = this.width * normX;
      const cy = this.height * normY;
      const colors = ["#2f9e5b", "#e6b84c", "#58c97e", "#fff3c4"];
      for (let i = 0; i < 26; i++) {
        const angle = Math.PI * 2 * i / 26 + (Math.random() - 0.5) * 0.25;
        const speed = 75 + Math.random() * 145;
        this.sparkles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          color: colors[i % colors.length],
          size: 3 + Math.random() * 4.5
        });
      }
    }
    update(dt) {
      this.elapsed += dt;
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.05) m.y = 1.05;
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 180 * dt;
        s.vx *= 0.96;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.fillStyle = "#2d1c12";
      ctx.fillRect(0, 0, w, h);
      if (this.imagesLoaded.desk) {
        const imgRatio = this.deskImg.width / this.deskImg.height;
        const viewRatio = w / h;
        let dw = w;
        let dh = h;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = w / imgRatio;
          dy = (h - dh) * 0.5;
        } else {
          dw = h * imgRatio;
          dx = (w - dw) * 0.5;
        }
        ctx.drawImage(this.deskImg, dx, dy, dw, dh);
      }
      const pulse = 0.96 + 0.04 * Math.sin(this.elapsed * 1.1);
      const lamp = ctx.createRadialGradient(
        w * 0.48,
        h * 0.46,
        w * 0.06,
        w * 0.48,
        h * 0.46,
        Math.max(w, h) * 0.65 * pulse
      );
      lamp.addColorStop(0, "rgba(255, 224, 158, 0.14)");
      lamp.addColorStop(0.55, "rgba(255, 198, 118, 0.03)");
      lamp.addColorStop(1, "rgba(18, 9, 4, 0.42)");
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      const propScale = Math.min(w, h) / 720;
      if (w >= 760) {
        if (this.imagesLoaded.compass) {
          const size = Math.max(72, Math.min(118, 108 * propScale));
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 6;
          ctx.drawImage(this.compassImg, 16, h - size - 14, size, size);
          ctx.restore();
        }
        if (this.imagesLoaded.inkwell) {
          const size = Math.max(76, Math.min(126, 118 * propScale));
          ctx.save();
          ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 6;
          ctx.drawImage(this.inkwellImg, w - size - 14, h - size - 10, size, size);
          ctx.restore();
        }
        if (this.imagesLoaded.stamp && w >= 1020) {
          const size = Math.max(66, Math.min(102, 92 * propScale));
          ctx.save();
          ctx.globalAlpha = 0.92;
          ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
          ctx.shadowBlur = 12;
          ctx.shadowOffsetY = 5;
          ctx.drawImage(this.stampImg, w - size - 18, 68, size, size);
          ctx.restore();
        }
      }
      for (const m of this.motes) {
        const shimmer = 0.65 + 0.35 * Math.sin(this.elapsed * 1.6 + m.phase);
        ctx.fillStyle = `rgba(255, 236, 185, ${(m.alpha * shimmer).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const s of this.sparkles) {
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded2 = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded: loaded2, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var audio = createAudio({
    bgmVolume: 0.32,
    sfxVolume: 0.78,
    muteStorageKey: "field_log_lexicon_muted",
    defaultSfxMinGapMs: 55
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/expedition_bgm.mp3",
      page_turn: "assets/audio/page_turn.wav",
      tab_click: "assets/audio/tab_click.wav",
      stamp_thud: "assets/audio/stamp_thud.wav",
      scribble_wrong: "assets/audio/scribble_wrong.wav",
      fanfare: "assets/audio/expedition_fanfare.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }
  function playPageTurn() {
    audio.unlock();
    audio.playSfx("page_turn", { volume: 0.75, jitter: 0.06 });
  }
  function playTabClick() {
    audio.unlock();
    audio.playSfx("tab_click", { volume: 0.65, jitter: 0.05 });
  }
  function playStampThud() {
    audio.unlock();
    audio.playSfx("stamp_thud", { volume: 0.9, jitter: 0.03 });
  }
  function playScribbleWrong() {
    audio.unlock();
    audio.playSfx("scribble_wrong", { volume: 0.8, jitter: 0.04 });
  }
  function playFanfare() {
    audio.unlock();
    audio.playSfx("fanfare", { volume: 0.85 });
  }
  function toggleMute() {
    audio.unlock();
    return audio.toggleMute();
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/main.ts
  var ENTRIES_PER_EXPEDITION = 8;
  var MAX_PAGE_TURNS = 5;
  var DEFAULT_RECORDS = {
    bestScore: 0,
    expeditionsCompleted: 0
  };
  function getEl(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required element #${id}`);
    return el;
  }
  var FieldLogLexiconGame = class {
    deskCanvas;
    sketchCanvas;
    // DOM references
    hudBar = getEl("hud-bar");
    deskStage = getEl("desk-stage");
    titleOverlay = getEl("title-overlay");
    resultOverlay = getEl("result-overlay");
    valEntry = getEl("val-entry");
    valScore = getEl("val-score");
    valStreak = getEl("val-streak");
    pagePips = getEl("page-pips");
    btnMute = getEl("btn-mute");
    btnStart = getEl("btn-start");
    btnReplay = getEl("btn-replay");
    btnNext = getEl("btn-next-entry");
    notebookPage = getEl("notebook-page");
    logCode = getEl("log-code");
    logLocation = getEl("log-location");
    logSentence = getEl("log-sentence");
    sketchCaption = getEl("sketch-caption");
    feedbackStrip = getEl("feedback-strip");
    feedbackText = getEl("feedback-text");
    verifiedStamp = getEl("verified-stamp");
    posTabsEl = getEl("pos-tabs");
    indexCard = getEl("index-card");
    cardGuideWords = getEl("card-guide-words");
    cardHeadword = getEl("card-headword");
    cardPronunciation = getEl("card-pronunciation");
    cardPosBadge = getEl("card-pos-badge");
    sensesList = getEl("senses-list");
    resultBadge = getEl("result-badge");
    resultTitle = getEl("result-title");
    resultDesc = getEl("result-desc");
    resScore = getEl("res-score");
    resAccuracy = getEl("res-accuracy");
    resBest = getEl("res-best");
    // Game state
    screen = "title";
    expeditionEntries = [];
    entryIndex = 0;
    activePos = "noun";
    entrySolved = false;
    wrongSenseKeys = /* @__PURE__ */ new Set();
    score = 0;
    lives = MAX_PAGE_TURNS;
    attempts = 0;
    correctCount = 0;
    streak = 0;
    runNumber = 0;
    records = { ...DEFAULT_RECORDS };
    paused = false;
    lastTs = 0;
    constructor() {
      const deskCanvasEl = getEl("desk-canvas");
      const sketchCanvasEl = getEl("sketch-canvas");
      this.deskCanvas = new DeskCanvas(deskCanvasEl);
      this.sketchCanvas = new WatercolorSketchCanvas(sketchCanvasEl);
      this.bindEvents();
      this.updateMuteLabel();
      this.registerDebugHandle();
      void initAudio();
      void this.hydrateRecords();
      document.fonts?.ready.then(() => {
        this.sketchCanvas.render();
      });
      this.lastTs = performance.now();
      requestAnimationFrame((ts) => this.loop(ts));
    }
    async hydrateRecords() {
      const saved = await loadState("lexicon_records", DEFAULT_RECORDS);
      if (saved && typeof saved === "object") {
        this.records = {
          bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
          expeditionsCompleted: Number.isFinite(saved.expeditionsCompleted) ? saved.expeditionsCompleted : 0
        };
      }
    }
    bindEvents() {
      window.addEventListener("resize", () => this.deskCanvas.resize());
      this.btnStart.addEventListener("click", () => this.startExpedition());
      this.btnReplay.addEventListener("click", () => this.startExpedition());
      this.btnNext.addEventListener("click", () => this.nextEntry());
      this.btnMute.addEventListener("click", () => {
        toggleMute();
        this.updateMuteLabel();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startExpedition();
          return;
        }
        if ((this.screen === "victory" || this.screen === "gameover") && e.key === "Enter") {
          e.preventDefault();
          this.startExpedition();
          return;
        }
        if (this.screen !== "playing") return;
        if (this.entrySolved && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.nextEntry();
          return;
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          const entry = this.currentEntry();
          if (!entry) return;
          const idx = entry.posGroups.findIndex((g) => g.pos === this.activePos);
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const nextIdx = (idx + dir + entry.posGroups.length) % entry.posGroups.length;
          this.selectPos(entry.posGroups[nextIdx].pos);
        } else if (e.key >= "1" && e.key <= "3") {
          const senseIdx = Number(e.key) - 1;
          this.selectSense(senseIdx);
        }
      });
    }
    updateMuteLabel() {
      const muted = isMuted();
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    currentEntry() {
      return this.expeditionEntries[this.entryIndex];
    }
    buildExpeditionPool() {
      if (this.runNumber === 0) {
        return LEXICON_ENTRIES.slice(0, ENTRIES_PER_EXPEDITION);
      }
      const copy = [...LEXICON_ENTRIES];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, ENTRIES_PER_EXPEDITION);
    }
    startExpedition() {
      unlockAndStartBgm();
      playPageTurn();
      this.expeditionEntries = this.buildExpeditionPool();
      this.runNumber += 1;
      this.entryIndex = 0;
      this.score = 0;
      this.lives = MAX_PAGE_TURNS;
      this.attempts = 0;
      this.correctCount = 0;
      this.streak = 0;
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.resultOverlay.classList.add("hidden");
      this.hudBar.classList.add("visible");
      this.deskStage.classList.add("visible");
      this.loadEntry(0, false);
    }
    loadEntry(index, animateTurn) {
      this.entryIndex = index;
      this.entrySolved = false;
      this.wrongSenseKeys.clear();
      const entry = this.currentEntry();
      if (!entry) return;
      this.activePos = entry.posGroups[0].pos;
      gsapWithCSS.killTweensOf(this.verifiedStamp);
      gsapWithCSS.set(this.verifiedStamp, { opacity: 0, scale: 2.2, rotation: -14 });
      this.logCode.textContent = entry.entryCode;
      this.logLocation.textContent = `${entry.dateLabel} \u2014 ${entry.location}`;
      this.logSentence.innerHTML = "";
      this.logSentence.append(
        document.createTextNode(entry.sentenceBefore),
        this.createTargetWordSpan(entry.targetWord),
        document.createTextNode(entry.sentenceAfter)
      );
      this.sketchCanvas.clear();
      this.sketchCaption.textContent = "Margin Sketch";
      this.feedbackStrip.className = "feedback-strip";
      this.feedbackText.textContent = "Select the matching Part-of-Speech tab, then tap the exact numbered definition.";
      this.btnNext.classList.remove("visible");
      this.cardGuideWords.textContent = entry.guideWords;
      this.cardHeadword.textContent = entry.headword;
      this.cardPronunciation.textContent = `/${entry.pronunciation}/`;
      this.renderPosTabs(entry);
      this.renderSenses(entry);
      this.updateHud();
      if (animateTurn) {
        gsapWithCSS.fromTo(
          this.notebookPage,
          { x: -18, opacity: 0.55 },
          { x: 0, opacity: 1, duration: 0.32, ease: "power2.out" }
        );
        gsapWithCSS.fromTo(
          this.indexCard,
          { y: 14, opacity: 0.6 },
          { y: 0, opacity: 1, duration: 0.32, ease: "power2.out" }
        );
      }
    }
    createTargetWordSpan(word) {
      const span = document.createElement("span");
      span.className = "target-word";
      span.textContent = word;
      return span;
    }
    renderPosTabs(entry) {
      this.posTabsEl.innerHTML = "";
      for (const group of entry.posGroups) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.className = `pos-tab${group.pos === this.activePos ? " active" : ""}`;
        btn.setAttribute("aria-selected", String(group.pos === this.activePos));
        btn.innerHTML = `${group.label} <span class="pos-abbr">(${group.abbr})</span>`;
        btn.addEventListener("click", () => this.selectPos(group.pos));
        this.posTabsEl.appendChild(btn);
      }
    }
    selectPos(pos) {
      if (this.screen !== "playing") return;
      const entry = this.currentEntry();
      if (!entry) return;
      if (!entry.posGroups.some((g) => g.pos === pos)) return;
      if (this.activePos !== pos) {
        this.activePos = pos;
        playTabClick();
        this.renderPosTabs(entry);
        this.renderSenses(entry);
        gsapWithCSS.fromTo(
          this.sensesList,
          { y: 6, opacity: 0.55 },
          { y: 0, opacity: 1, duration: 0.18, ease: "power2.out" }
        );
      }
    }
    renderSenses(entry) {
      const group = entry.posGroups.find((g) => g.pos === this.activePos) ?? entry.posGroups[0];
      this.cardPosBadge.textContent = `${group.label} (${group.abbr})`;
      this.sensesList.innerHTML = "";
      group.senses.forEach((sense, idx) => {
        const key = `${group.pos}:${sense.senseNumber}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sense-btn";
        if (this.entrySolved && sense.isCorrect) {
          btn.classList.add("correct");
        } else if (this.wrongSenseKeys.has(key)) {
          btn.classList.add("wrong");
        }
        btn.disabled = this.entrySolved || this.wrongSenseKeys.has(key);
        btn.innerHTML = `
        <span class="sense-num">${sense.senseNumber}</span>
        <span class="sense-text">
          <span class="sense-def">${sense.definition}</span>
          <span class="sense-ex">\u201C${sense.example}\u201D</span>
        </span>
      `;
        btn.addEventListener("click", () => this.selectSense(idx));
        this.sensesList.appendChild(btn);
      });
    }
    selectSense(senseIndex) {
      if (this.screen !== "playing" || this.entrySolved) return;
      const entry = this.currentEntry();
      if (!entry) return;
      const group = entry.posGroups.find((g) => g.pos === this.activePos);
      if (!group) return;
      const sense = group.senses[senseIndex];
      if (!sense) return;
      const key = `${group.pos}:${sense.senseNumber}`;
      if (this.wrongSenseKeys.has(key)) return;
      this.attempts += 1;
      if (sense.isCorrect) {
        this.handleCorrectSense(entry, sense);
      } else {
        this.handleWrongSense(entry, group.pos, sense, key);
      }
    }
    handleCorrectSense(entry, sense) {
      this.entrySolved = true;
      this.correctCount += 1;
      this.streak += 1;
      const bonus = Math.min(40, (this.streak - 1) * 15);
      this.score += 100 + bonus;
      playStampThud();
      navigator.vibrate?.(18);
      this.sketchCanvas.showSketch(sense.sketchId, false);
      this.sketchCaption.textContent = sense.sketchCaption;
      gsapWithCSS.fromTo(
        this.verifiedStamp,
        { opacity: 0, scale: 2.3, rotation: -16 },
        {
          opacity: 1,
          scale: 1,
          rotation: -7,
          duration: 0.28,
          ease: "back.out(1.7)"
        }
      );
      gsapWithCSS.fromTo(
        this.notebookPage,
        { scale: 0.992 },
        { scale: 1, duration: 0.22, ease: "elastic.out(1, 0.5)" }
      );
      this.deskCanvas.burstVerified(0.38, 0.58);
      this.feedbackStrip.className = "feedback-strip success";
      this.feedbackText.textContent = `Decoded! ${entry.archivistFact}`;
      const isLast = this.entryIndex >= this.expeditionEntries.length - 1;
      this.btnNext.textContent = isLast ? "Finish Log \u2713" : "Next Entry \u2192";
      this.btnNext.classList.add("visible");
      this.renderSenses(entry);
      this.updateHud();
    }
    handleWrongSense(entry, pos, sense, key) {
      this.wrongSenseKeys.add(key);
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      playScribbleWrong();
      navigator.vibrate?.(25);
      this.sketchCanvas.showSketch(sense.sketchId, true);
      this.sketchCaption.textContent = `Oops: ${sense.sketchCaption}`;
      gsapWithCSS.fromTo(
        this.indexCard,
        { x: -7 },
        { x: 0, duration: 0.32, ease: "elastic.out(1.2, 0.35)" }
      );
      const posHint = pos !== entry.correctPos ? ` Try switching to another Part-of-Speech tab!` : "";
      this.feedbackStrip.className = "feedback-strip error";
      this.feedbackText.textContent = `${sense.wrongNote ?? "That sense does not fit the sentence."}${posHint}`;
      this.renderSenses(entry);
      this.updateHud();
      if (this.lives <= 0) {
        gsapWithCSS.delayedCall(0.85, () => {
          if (this.screen === "playing" && this.lives <= 0) {
            this.finishExpedition(false);
          }
        });
      }
    }
    nextEntry() {
      if (this.screen !== "playing" || !this.entrySolved) return;
      if (this.entryIndex + 1 >= this.expeditionEntries.length) {
        this.finishExpedition(true);
      } else {
        playPageTurn();
        this.loadEntry(this.entryIndex + 1, true);
      }
    }
    finishExpedition(won) {
      this.screen = won ? "victory" : "gameover";
      if (won) {
        this.score += this.lives * 25;
        this.records.expeditionsCompleted += 1;
        playFanfare();
        this.deskCanvas.burstVerified(0.5, 0.45);
      }
      if (this.score > this.records.bestScore) {
        this.records.bestScore = this.score;
      }
      void saveState("lexicon_records", this.records);
      const accuracy = this.attempts > 0 ? Math.round(this.correctCount / this.attempts * 100) : 0;
      this.resultBadge.textContent = won ? "Expedition Complete" : "Out of Page Turns";
      this.resultTitle.textContent = won ? "Field Log Verified!" : "Inkwell Ran Dry!";
      this.resultDesc.textContent = won ? `You decoded all ${this.expeditionEntries.length} explorer entries and illustrated the margin archive with ${accuracy}% accuracy.` : `You decoded ${this.correctCount} of ${this.expeditionEntries.length} entries before running out of page turns. Ready to try again?`;
      this.resScore.textContent = String(this.score);
      this.resAccuracy.textContent = `${accuracy}%`;
      this.resBest.textContent = String(this.records.bestScore);
      this.btnReplay.textContent = won ? "New Expedition" : "Retry Expedition";
      this.updateHud();
      this.resultOverlay.classList.remove("hidden");
    }
    updateHud() {
      const total = this.expeditionEntries.length || ENTRIES_PER_EXPEDITION;
      this.valEntry.textContent = `${Math.min(this.entryIndex + 1, total)} / ${total}`;
      this.valScore.textContent = String(this.score);
      this.valStreak.textContent = String(this.streak);
      this.pagePips.innerHTML = "";
      for (let i = 0; i < MAX_PAGE_TURNS; i++) {
        const pip = document.createElement("span");
        pip.className = `page-pip${i >= this.lives ? " spent" : ""}`;
        this.pagePips.appendChild(pip);
      }
    }
    stepSimulation(dt) {
      this.deskCanvas.update(dt);
      this.sketchCanvas.update(dt);
      this.deskCanvas.render();
    }
    loop(ts) {
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1e3));
      this.lastTs = ts;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
    getSnapshot() {
      const entry = this.currentEntry();
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        maxLives: MAX_PAGE_TURNS,
        entryIndex: this.entryIndex,
        totalEntries: this.expeditionEntries.length || ENTRIES_PER_EXPEDITION,
        currentWord: entry?.headword ?? "",
        activePos: this.activePos,
        entrySolved: this.entrySolved,
        attempts: this.attempts,
        correctCount: this.correctCount,
        streak: this.streak,
        bestScore: this.records.bestScore,
        muted: isMuted(),
        player: {
          x: this.entryIndex,
          y: this.lives,
          rank: this.score >= 800 ? "Master Archivist" : "Field Archivist"
        }
      };
    }
    registerDebugHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectPos(pos) {
          self.selectPos(pos);
        },
        selectSense(senseIndex) {
          self.selectSense(senseIndex);
        },
        nextEntry() {
          self.nextEntry();
        },
        startExpedition() {
          self.startExpedition();
        }
      };
    }
  };
  new FieldLogLexiconGame();
})();
/*! Bundled license information:

gsap/gsap-core.js:
  (*!
   * GSAP 3.15.1
   * https://gsap.com
   *
   * @license Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)

gsap/CSSPlugin.js:
  (*!
   * CSSPlugin 3.15.1
   * https://gsap.com
   *
   * Copyright 2008-2026, GreenSock. All rights reserved.
   * Subject to the terms at https://gsap.com/standard-license
   * @author: Jack Doyle, jack@greensock.com
  *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9nc2FwL2dzYXAtY29yZS5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2dzYXAvQ1NTUGx1Z2luLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZ3NhcC9pbmRleC5qcyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL2VudHJpZXMudHMiLCAiLi4vc3JjL2FydC93YXRlcmNvbG9yUmVuZGVyZXIudHMiLCAiLi4vc3JjL2Rlc2svZGVza0NhbnZhcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiZnVuY3Rpb24gX2Fzc2VydFRoaXNJbml0aWFsaXplZChzZWxmKSB7IGlmIChzZWxmID09PSB2b2lkIDApIHsgdGhyb3cgbmV3IFJlZmVyZW5jZUVycm9yKFwidGhpcyBoYXNuJ3QgYmVlbiBpbml0aWFsaXNlZCAtIHN1cGVyKCkgaGFzbid0IGJlZW4gY2FsbGVkXCIpOyB9IHJldHVybiBzZWxmOyB9XG5cbmZ1bmN0aW9uIF9pbmhlcml0c0xvb3NlKHN1YkNsYXNzLCBzdXBlckNsYXNzKSB7IHN1YkNsYXNzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUoc3VwZXJDbGFzcy5wcm90b3R5cGUpOyBzdWJDbGFzcy5wcm90b3R5cGUuY29uc3RydWN0b3IgPSBzdWJDbGFzczsgc3ViQ2xhc3MuX19wcm90b19fID0gc3VwZXJDbGFzczsgfVxuXG4vKiFcbiAqIEdTQVAgMy4xNS4xXG4gKiBodHRwczovL2dzYXAuY29tXG4gKlxuICogQGxpY2Vuc2UgQ29weXJpZ2h0IDIwMDgtMjAyNiwgR3JlZW5Tb2NrLiBBbGwgcmlnaHRzIHJlc2VydmVkLlxuICogU3ViamVjdCB0byB0aGUgdGVybXMgYXQgaHR0cHM6Ly9nc2FwLmNvbS9zdGFuZGFyZC1saWNlbnNlXG4gKiBAYXV0aG9yOiBKYWNrIERveWxlLCBqYWNrQGdyZWVuc29jay5jb21cbiovXG5cbi8qIGVzbGludC1kaXNhYmxlICovXG52YXIgX2NvbmZpZyA9IHtcbiAgYXV0b1NsZWVwOiAxMjAsXG4gIGZvcmNlM0Q6IFwiYXV0b1wiLFxuICBudWxsVGFyZ2V0V2FybjogMSxcbiAgdW5pdHM6IHtcbiAgICBsaW5lSGVpZ2h0OiBcIlwiXG4gIH1cbn0sXG4gICAgX2RlZmF1bHRzID0ge1xuICBkdXJhdGlvbjogLjUsXG4gIG92ZXJ3cml0ZTogZmFsc2UsXG4gIGRlbGF5OiAwXG59LFxuICAgIF9zdXBwcmVzc092ZXJ3cml0ZXMsXG4gICAgX3JldmVydGluZyxcbiAgICBfY29udGV4dCxcbiAgICBfYmlnTnVtID0gMWU4LFxuICAgIF90aW55TnVtID0gMSAvIF9iaWdOdW0sXG4gICAgXzJQSSA9IE1hdGguUEkgKiAyLFxuICAgIF9IQUxGX1BJID0gXzJQSSAvIDQsXG4gICAgX2dzSUQgPSAwLFxuICAgIF9zcXJ0ID0gTWF0aC5zcXJ0LFxuICAgIF9jb3MgPSBNYXRoLmNvcyxcbiAgICBfc2luID0gTWF0aC5zaW4sXG4gICAgX2lzU3RyaW5nID0gZnVuY3Rpb24gX2lzU3RyaW5nKHZhbHVlKSB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09IFwic3RyaW5nXCI7XG59LFxuICAgIF9pc0Z1bmN0aW9uID0gZnVuY3Rpb24gX2lzRnVuY3Rpb24odmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xufSxcbiAgICBfaXNOdW1iZXIgPSBmdW5jdGlvbiBfaXNOdW1iZXIodmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJudW1iZXJcIjtcbn0sXG4gICAgX2lzVW5kZWZpbmVkID0gZnVuY3Rpb24gX2lzVW5kZWZpbmVkKHZhbHVlKSB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09IFwidW5kZWZpbmVkXCI7XG59LFxuICAgIF9pc09iamVjdCA9IGZ1bmN0aW9uIF9pc09iamVjdCh2YWx1ZSkge1xuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiO1xufSxcbiAgICBfaXNOb3RGYWxzZSA9IGZ1bmN0aW9uIF9pc05vdEZhbHNlKHZhbHVlKSB7XG4gIHJldHVybiB2YWx1ZSAhPT0gZmFsc2U7XG59LFxuICAgIF93aW5kb3dFeGlzdHMgPSBmdW5jdGlvbiBfd2luZG93RXhpc3RzKCkge1xuICByZXR1cm4gdHlwZW9mIHdpbmRvdyAhPT0gXCJ1bmRlZmluZWRcIjtcbn0sXG4gICAgX2lzRnVuY09yU3RyaW5nID0gZnVuY3Rpb24gX2lzRnVuY09yU3RyaW5nKHZhbHVlKSB7XG4gIHJldHVybiBfaXNGdW5jdGlvbih2YWx1ZSkgfHwgX2lzU3RyaW5nKHZhbHVlKTtcbn0sXG4gICAgX2lzVHlwZWRBcnJheSA9IHR5cGVvZiBBcnJheUJ1ZmZlciA9PT0gXCJmdW5jdGlvblwiICYmIEFycmF5QnVmZmVyLmlzVmlldyB8fCBmdW5jdGlvbiAoKSB7fSxcbiAgICAvLyBub3RlOiBJRTEwIGhhcyBBcnJheUJ1ZmZlciwgYnV0IE5PVCBBcnJheUJ1ZmZlci5pc1ZpZXcoKS5cbl9pc0FycmF5ID0gQXJyYXkuaXNBcnJheSxcbiAgICBfcmFuZG9tRXhwID0gL3JhbmRvbVxcKFteKV0rXFwpL2csXG4gICAgX2NvbW1hRGVsaW1FeHAgPSAvLFxccyovZyxcbiAgICBfc3RyaWN0TnVtRXhwID0gLyg/Oi0/XFwuP1xcZHxcXC4pKy9naSxcbiAgICAvL29ubHkgbnVtYmVycyAoaW5jbHVkaW5nIG5lZ2F0aXZlcyBhbmQgZGVjaW1hbHMpIGJ1dCBOT1QgcmVsYXRpdmUgdmFsdWVzLlxuX251bUV4cCA9IC9bLSs9Ll0qXFxkK1suZVxcLStdKlxcZCpbZVxcLStdKlxcZCovZyxcbiAgICAvL2ZpbmRzIGFueSBudW1iZXJzLCBpbmNsdWRpbmcgb25lcyB0aGF0IHN0YXJ0IHdpdGggKz0gb3IgLT0sIG5lZ2F0aXZlIG51bWJlcnMsIGFuZCBvbmVzIGluIHNjaWVudGlmaWMgbm90YXRpb24gbGlrZSAxZS04LlxuX251bVdpdGhVbml0RXhwID0gL1stKz0uXSpcXGQrWy5lLV0qXFxkKlthLXolXSovZyxcbiAgICBfY29tcGxleFN0cmluZ051bUV4cCA9IC9bLSs9Ll0qXFxkK1xcLj9cXGQqKD86ZS18ZVxcKyk/XFxkKi9naSxcbiAgICAvL2R1cGxpY2F0ZSBzbyB0aGF0IHdoaWxlIHdlJ3JlIGxvb3BpbmcgdGhyb3VnaCBtYXRjaGVzIGZyb20gZXhlYygpLCBpdCBkb2Vzbid0IGNvbnRhbWluYXRlIHRoZSBsYXN0SW5kZXggb2YgX251bUV4cCB3aGljaCB3ZSB1c2UgdG8gc2VhcmNoIGZvciBjb2xvcnMgdG9vLlxuX3JlbEV4cCA9IC9bKy1dPS0/Wy5cXGRdKy8sXG4gICAgX2RlbGltaXRlZFZhbHVlRXhwID0gL1teLCdcIlxcW1xcXVxcc10rL2dpLFxuICAgIC8vIHByZXZpb3VzbHkgL1sjXFwtKy5dKlxcYlthLXpcXGRcXC09KyUuXSsvZ2kgYnV0IGRpZG4ndCBjYXRjaCBzcGVjaWFsIGNoYXJhY3RlcnMuXG5fdW5pdEV4cCA9IC9eWytcXC09ZVxcc1xcZF0qXFxkK1suXFxkXSooW2Etel0qfCUpXFxzKiQvaSxcbiAgICBfZ2xvYmFsVGltZWxpbmUsXG4gICAgX3dpbixcbiAgICBfY29yZUluaXR0ZWQsXG4gICAgX2RvYyxcbiAgICBfZ2xvYmFscyA9IHt9LFxuICAgIF9pbnN0YWxsU2NvcGUgPSB7fSxcbiAgICBfY29yZVJlYWR5LFxuICAgIF9pbnN0YWxsID0gZnVuY3Rpb24gX2luc3RhbGwoc2NvcGUpIHtcbiAgcmV0dXJuIChfaW5zdGFsbFNjb3BlID0gX21lcmdlKHNjb3BlLCBfZ2xvYmFscykpICYmIGdzYXA7XG59LFxuICAgIF9taXNzaW5nUGx1Z2luID0gZnVuY3Rpb24gX21pc3NpbmdQbHVnaW4ocHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiBjb25zb2xlLndhcm4oXCJJbnZhbGlkIHByb3BlcnR5XCIsIHByb3BlcnR5LCBcInNldCB0b1wiLCB2YWx1ZSwgXCJNaXNzaW5nIHBsdWdpbj8gZ3NhcC5yZWdpc3RlclBsdWdpbigpXCIpO1xufSxcbiAgICBfd2FybiA9IGZ1bmN0aW9uIF93YXJuKG1lc3NhZ2UsIHN1cHByZXNzKSB7XG4gIHJldHVybiAhc3VwcHJlc3MgJiYgY29uc29sZS53YXJuKG1lc3NhZ2UpO1xufSxcbiAgICBfYWRkR2xvYmFsID0gZnVuY3Rpb24gX2FkZEdsb2JhbChuYW1lLCBvYmopIHtcbiAgcmV0dXJuIG5hbWUgJiYgKF9nbG9iYWxzW25hbWVdID0gb2JqKSAmJiBfaW5zdGFsbFNjb3BlICYmIChfaW5zdGFsbFNjb3BlW25hbWVdID0gb2JqKSB8fCBfZ2xvYmFscztcbn0sXG4gICAgX2VtcHR5RnVuYyA9IGZ1bmN0aW9uIF9lbXB0eUZ1bmMoKSB7XG4gIHJldHVybiAwO1xufSxcbiAgICBfc3RhcnRBdFJldmVydENvbmZpZyA9IHtcbiAgc3VwcHJlc3NFdmVudHM6IHRydWUsXG4gIGlzU3RhcnQ6IHRydWUsXG4gIGtpbGw6IGZhbHNlXG59LFxuICAgIF9yZXZlcnRDb25maWdOb0tpbGwgPSB7XG4gIHN1cHByZXNzRXZlbnRzOiB0cnVlLFxuICBraWxsOiBmYWxzZVxufSxcbiAgICBfcmV2ZXJ0Q29uZmlnID0ge1xuICBzdXBwcmVzc0V2ZW50czogdHJ1ZVxufSxcbiAgICBfcmVzZXJ2ZWRQcm9wcyA9IHt9LFxuICAgIF9sYXp5VHdlZW5zID0gW10sXG4gICAgX2xhenlMb29rdXAgPSB7fSxcbiAgICBfbGFzdFJlbmRlcmVkRnJhbWUsXG4gICAgX3BsdWdpbnMgPSB7fSxcbiAgICBfZWZmZWN0cyA9IHt9LFxuICAgIF9uZXh0R0NGcmFtZSA9IDMwLFxuICAgIF9oYXJuZXNzUGx1Z2lucyA9IFtdLFxuICAgIF9jYWxsYmFja05hbWVzID0gXCJcIixcbiAgICBfaGFybmVzcyA9IGZ1bmN0aW9uIF9oYXJuZXNzKHRhcmdldHMpIHtcbiAgdmFyIHRhcmdldCA9IHRhcmdldHNbMF0sXG4gICAgICBoYXJuZXNzUGx1Z2luLFxuICAgICAgaTtcbiAgX2lzT2JqZWN0KHRhcmdldCkgfHwgX2lzRnVuY3Rpb24odGFyZ2V0KSB8fCAodGFyZ2V0cyA9IFt0YXJnZXRzXSk7XG5cbiAgaWYgKCEoaGFybmVzc1BsdWdpbiA9ICh0YXJnZXQuX2dzYXAgfHwge30pLmhhcm5lc3MpKSB7XG4gICAgLy8gZmluZCB0aGUgZmlyc3QgdGFyZ2V0IHdpdGggYSBoYXJuZXNzLiBXZSBhc3N1bWUgdGFyZ2V0cyBwYXNzZWQgaW50byBhbiBhbmltYXRpb24gd2lsbCBiZSBvZiBzaW1pbGFyIHR5cGUsIG1lYW5pbmcgdGhlIHNhbWUga2luZCBvZiBoYXJuZXNzIGNhbiBiZSB1c2VkIGZvciB0aGVtIGFsbCAocGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uKVxuICAgIGkgPSBfaGFybmVzc1BsdWdpbnMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSAmJiAhX2hhcm5lc3NQbHVnaW5zW2ldLnRhcmdldFRlc3QodGFyZ2V0KSkge31cblxuICAgIGhhcm5lc3NQbHVnaW4gPSBfaGFybmVzc1BsdWdpbnNbaV07XG4gIH1cblxuICBpID0gdGFyZ2V0cy5sZW5ndGg7XG5cbiAgd2hpbGUgKGktLSkge1xuICAgIHRhcmdldHNbaV0gJiYgKHRhcmdldHNbaV0uX2dzYXAgfHwgKHRhcmdldHNbaV0uX2dzYXAgPSBuZXcgR1NDYWNoZSh0YXJnZXRzW2ldLCBoYXJuZXNzUGx1Z2luKSkpIHx8IHRhcmdldHMuc3BsaWNlKGksIDEpO1xuICB9XG5cbiAgcmV0dXJuIHRhcmdldHM7XG59LFxuICAgIF9nZXRDYWNoZSA9IGZ1bmN0aW9uIF9nZXRDYWNoZSh0YXJnZXQpIHtcbiAgcmV0dXJuIHRhcmdldC5fZ3NhcCB8fCBfaGFybmVzcyh0b0FycmF5KHRhcmdldCkpWzBdLl9nc2FwO1xufSxcbiAgICBfZ2V0UHJvcGVydHkgPSBmdW5jdGlvbiBfZ2V0UHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSwgdikge1xuICByZXR1cm4gKHYgPSB0YXJnZXRbcHJvcGVydHldKSAmJiBfaXNGdW5jdGlvbih2KSA/IHRhcmdldFtwcm9wZXJ0eV0oKSA6IF9pc1VuZGVmaW5lZCh2KSAmJiB0YXJnZXQuZ2V0QXR0cmlidXRlICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUocHJvcGVydHkpIHx8IHY7XG59LFxuICAgIF9mb3JFYWNoTmFtZSA9IGZ1bmN0aW9uIF9mb3JFYWNoTmFtZShuYW1lcywgZnVuYykge1xuICByZXR1cm4gKG5hbWVzID0gbmFtZXMuc3BsaXQoXCIsXCIpKS5mb3JFYWNoKGZ1bmMpIHx8IG5hbWVzO1xufSxcbiAgICAvL3NwbGl0IGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgbmFtZXMgaW50byBhbiBhcnJheSwgdGhlbiBydW4gYSBmb3JFYWNoKCkgZnVuY3Rpb24gYW5kIHJldHVybiB0aGUgc3BsaXQgYXJyYXkgKHRoaXMgaXMganVzdCBhIHdheSB0byBjb25zb2xpZGF0ZS9zaG9ydGVuIHNvbWUgY29kZSkuXG5fcm91bmQgPSBmdW5jdGlvbiBfcm91bmQodmFsdWUpIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodmFsdWUgKiAxMDAwMDApIC8gMTAwMDAwIHx8IDA7XG59LFxuICAgIF9yb3VuZFByZWNpc2UgPSBmdW5jdGlvbiBfcm91bmRQcmVjaXNlKHZhbHVlKSB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHZhbHVlICogMTAwMDAwMDApIC8gMTAwMDAwMDAgfHwgMDtcbn0sXG4gICAgLy8gaW5jcmVhc2VkIHByZWNpc2lvbiBtb3N0bHkgZm9yIHRpbWluZyB2YWx1ZXMuXG5fcGFyc2VSZWxhdGl2ZSA9IGZ1bmN0aW9uIF9wYXJzZVJlbGF0aXZlKHN0YXJ0LCB2YWx1ZSkge1xuICB2YXIgb3BlcmF0b3IgPSB2YWx1ZS5jaGFyQXQoMCksXG4gICAgICBlbmQgPSBwYXJzZUZsb2F0KHZhbHVlLnN1YnN0cigyKSk7XG4gIHN0YXJ0ID0gcGFyc2VGbG9hdChzdGFydCk7XG4gIHJldHVybiBvcGVyYXRvciA9PT0gXCIrXCIgPyBzdGFydCArIGVuZCA6IG9wZXJhdG9yID09PSBcIi1cIiA/IHN0YXJ0IC0gZW5kIDogb3BlcmF0b3IgPT09IFwiKlwiID8gc3RhcnQgKiBlbmQgOiBzdGFydCAvIGVuZDtcbn0sXG4gICAgX2FycmF5Q29udGFpbnNBbnkgPSBmdW5jdGlvbiBfYXJyYXlDb250YWluc0FueSh0b1NlYXJjaCwgdG9GaW5kKSB7XG4gIC8vc2VhcmNoZXMgb25lIGFycmF5IHRvIGZpbmQgbWF0Y2hlcyBmb3IgYW55IG9mIHRoZSBpdGVtcyBpbiB0aGUgdG9GaW5kIGFycmF5LiBBcyBzb29uIGFzIG9uZSBpcyBmb3VuZCwgaXQgcmV0dXJucyB0cnVlLiBJdCBkb2VzIE5PVCByZXR1cm4gYWxsIHRoZSBtYXRjaGVzOyBpdCdzIHNpbXBseSBhIGJvb2xlYW4gc2VhcmNoLlxuICB2YXIgbCA9IHRvRmluZC5sZW5ndGgsXG4gICAgICBpID0gMDtcblxuICBmb3IgKDsgdG9TZWFyY2guaW5kZXhPZih0b0ZpbmRbaV0pIDwgMCAmJiArK2kgPCBsOykge31cblxuICByZXR1cm4gaSA8IGw7XG59LFxuICAgIF9sYXp5UmVuZGVyID0gZnVuY3Rpb24gX2xhenlSZW5kZXIoKSB7XG4gIHZhciBsID0gX2xhenlUd2VlbnMubGVuZ3RoLFxuICAgICAgYSA9IF9sYXp5VHdlZW5zLnNsaWNlKDApLFxuICAgICAgaSxcbiAgICAgIHR3ZWVuO1xuXG4gIF9sYXp5TG9va3VwID0ge307XG4gIF9sYXp5VHdlZW5zLmxlbmd0aCA9IDA7XG5cbiAgZm9yIChpID0gMDsgaSA8IGw7IGkrKykge1xuICAgIHR3ZWVuID0gYVtpXTtcbiAgICB0d2VlbiAmJiB0d2Vlbi5fbGF6eSAmJiAodHdlZW4ucmVuZGVyKHR3ZWVuLl9sYXp5WzBdLCB0d2Vlbi5fbGF6eVsxXSwgdHJ1ZSkuX2xhenkgPSAwKTtcbiAgfVxufSxcbiAgICBfaXNSZXZlcnRXb3J0aHkgPSBmdW5jdGlvbiBfaXNSZXZlcnRXb3J0aHkoYW5pbWF0aW9uKSB7XG4gIHJldHVybiAhIShhbmltYXRpb24uX2luaXR0ZWQgfHwgYW5pbWF0aW9uLl9zdGFydEF0IHx8IGFuaW1hdGlvbi5hZGQpO1xufSxcbiAgICBfbGF6eVNhZmVSZW5kZXIgPSBmdW5jdGlvbiBfbGF6eVNhZmVSZW5kZXIoYW5pbWF0aW9uLCB0aW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpIHtcbiAgX2xhenlUd2VlbnMubGVuZ3RoICYmICFfcmV2ZXJ0aW5nICYmIF9sYXp5UmVuZGVyKCk7XG4gIGFuaW1hdGlvbi5yZW5kZXIodGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlIHx8ICEhKF9yZXZlcnRpbmcgJiYgdGltZSA8IDAgJiYgX2lzUmV2ZXJ0V29ydGh5KGFuaW1hdGlvbikpKTtcbiAgX2xhenlUd2VlbnMubGVuZ3RoICYmICFfcmV2ZXJ0aW5nICYmIF9sYXp5UmVuZGVyKCk7IC8vaW4gY2FzZSByZW5kZXJpbmcgY2F1c2VkIGFueSB0d2VlbnMgdG8gbGF6eS1pbml0LCB3ZSBzaG91bGQgcmVuZGVyIHRoZW0gYmVjYXVzZSB0eXBpY2FsbHkgd2hlbiBzb21lb25lIGNhbGxzIHNlZWsoKSBvciB0aW1lKCkgb3IgcHJvZ3Jlc3MoKSwgdGhleSBleHBlY3QgYW4gaW1tZWRpYXRlIHJlbmRlci5cbn0sXG4gICAgX251bWVyaWNJZlBvc3NpYmxlID0gZnVuY3Rpb24gX251bWVyaWNJZlBvc3NpYmxlKHZhbHVlKSB7XG4gIHZhciBuID0gcGFyc2VGbG9hdCh2YWx1ZSk7XG4gIHJldHVybiAobiB8fCBuID09PSAwKSAmJiAodmFsdWUgKyBcIlwiKS5tYXRjaChfZGVsaW1pdGVkVmFsdWVFeHApLmxlbmd0aCA8IDIgPyBuIDogX2lzU3RyaW5nKHZhbHVlKSA/IHZhbHVlLnRyaW0oKSA6IHZhbHVlO1xufSxcbiAgICBfcGFzc1Rocm91Z2ggPSBmdW5jdGlvbiBfcGFzc1Rocm91Z2gocCkge1xuICByZXR1cm4gcDtcbn0sXG4gICAgX3NldERlZmF1bHRzID0gZnVuY3Rpb24gX3NldERlZmF1bHRzKG9iaiwgZGVmYXVsdHMpIHtcbiAgZm9yICh2YXIgcCBpbiBkZWZhdWx0cykge1xuICAgIHAgaW4gb2JqIHx8IChvYmpbcF0gPSBkZWZhdWx0c1twXSk7XG4gIH1cblxuICByZXR1cm4gb2JqO1xufSxcbiAgICBfc2V0S2V5ZnJhbWVEZWZhdWx0cyA9IGZ1bmN0aW9uIF9zZXRLZXlmcmFtZURlZmF1bHRzKGV4Y2x1ZGVEdXJhdGlvbikge1xuICByZXR1cm4gZnVuY3Rpb24gKG9iaiwgZGVmYXVsdHMpIHtcbiAgICBmb3IgKHZhciBwIGluIGRlZmF1bHRzKSB7XG4gICAgICBwIGluIG9iaiB8fCBwID09PSBcImR1cmF0aW9uXCIgJiYgZXhjbHVkZUR1cmF0aW9uIHx8IHAgPT09IFwiZWFzZVwiIHx8IChvYmpbcF0gPSBkZWZhdWx0c1twXSk7XG4gICAgfVxuICB9O1xufSxcbiAgICBfbWVyZ2UgPSBmdW5jdGlvbiBfbWVyZ2UoYmFzZSwgdG9NZXJnZSkge1xuICBmb3IgKHZhciBwIGluIHRvTWVyZ2UpIHtcbiAgICBiYXNlW3BdID0gdG9NZXJnZVtwXTtcbiAgfVxuXG4gIHJldHVybiBiYXNlO1xufSxcbiAgICBfbWVyZ2VEZWVwID0gZnVuY3Rpb24gX21lcmdlRGVlcChiYXNlLCB0b01lcmdlKSB7XG4gIGZvciAodmFyIHAgaW4gdG9NZXJnZSkge1xuICAgIHAgIT09IFwiX19wcm90b19fXCIgJiYgcCAhPT0gXCJjb25zdHJ1Y3RvclwiICYmIHAgIT09IFwicHJvdG90eXBlXCIgJiYgKGJhc2VbcF0gPSBfaXNPYmplY3QodG9NZXJnZVtwXSkgPyBfbWVyZ2VEZWVwKGJhc2VbcF0gfHwgKGJhc2VbcF0gPSB7fSksIHRvTWVyZ2VbcF0pIDogdG9NZXJnZVtwXSk7XG4gIH1cblxuICByZXR1cm4gYmFzZTtcbn0sXG4gICAgX2NvcHlFeGNsdWRpbmcgPSBmdW5jdGlvbiBfY29weUV4Y2x1ZGluZyhvYmosIGV4Y2x1ZGluZykge1xuICB2YXIgY29weSA9IHt9LFxuICAgICAgcDtcblxuICBmb3IgKHAgaW4gb2JqKSB7XG4gICAgcCBpbiBleGNsdWRpbmcgfHwgKGNvcHlbcF0gPSBvYmpbcF0pO1xuICB9XG5cbiAgcmV0dXJuIGNvcHk7XG59LFxuICAgIF9pbmhlcml0RGVmYXVsdHMgPSBmdW5jdGlvbiBfaW5oZXJpdERlZmF1bHRzKHZhcnMpIHtcbiAgdmFyIHBhcmVudCA9IHZhcnMucGFyZW50IHx8IF9nbG9iYWxUaW1lbGluZSxcbiAgICAgIGZ1bmMgPSB2YXJzLmtleWZyYW1lcyA/IF9zZXRLZXlmcmFtZURlZmF1bHRzKF9pc0FycmF5KHZhcnMua2V5ZnJhbWVzKSkgOiBfc2V0RGVmYXVsdHM7XG5cbiAgaWYgKF9pc05vdEZhbHNlKHZhcnMuaW5oZXJpdCkpIHtcbiAgICB3aGlsZSAocGFyZW50KSB7XG4gICAgICBmdW5jKHZhcnMsIHBhcmVudC52YXJzLmRlZmF1bHRzKTtcbiAgICAgIHBhcmVudCA9IHBhcmVudC5wYXJlbnQgfHwgcGFyZW50Ll9kcDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gdmFycztcbn0sXG4gICAgX2FycmF5c01hdGNoID0gZnVuY3Rpb24gX2FycmF5c01hdGNoKGExLCBhMikge1xuICB2YXIgaSA9IGExLmxlbmd0aCxcbiAgICAgIG1hdGNoID0gaSA9PT0gYTIubGVuZ3RoO1xuXG4gIHdoaWxlIChtYXRjaCAmJiBpLS0gJiYgYTFbaV0gPT09IGEyW2ldKSB7fVxuXG4gIHJldHVybiBpIDwgMDtcbn0sXG4gICAgX2FkZExpbmtlZExpc3RJdGVtID0gZnVuY3Rpb24gX2FkZExpbmtlZExpc3RJdGVtKHBhcmVudCwgY2hpbGQsIGZpcnN0UHJvcCwgbGFzdFByb3AsIHNvcnRCeSkge1xuICBpZiAoZmlyc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBmaXJzdFByb3AgPSBcIl9maXJzdFwiO1xuICB9XG5cbiAgaWYgKGxhc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBsYXN0UHJvcCA9IFwiX2xhc3RcIjtcbiAgfVxuXG4gIHZhciBwcmV2ID0gcGFyZW50W2xhc3RQcm9wXSxcbiAgICAgIHQ7XG5cbiAgaWYgKHNvcnRCeSkge1xuICAgIHQgPSBjaGlsZFtzb3J0QnldO1xuXG4gICAgd2hpbGUgKHByZXYgJiYgcHJldltzb3J0QnldID4gdCkge1xuICAgICAgcHJldiA9IHByZXYuX3ByZXY7XG4gICAgfVxuICB9XG5cbiAgaWYgKHByZXYpIHtcbiAgICBjaGlsZC5fbmV4dCA9IHByZXYuX25leHQ7XG4gICAgcHJldi5fbmV4dCA9IGNoaWxkO1xuICB9IGVsc2Uge1xuICAgIGNoaWxkLl9uZXh0ID0gcGFyZW50W2ZpcnN0UHJvcF07XG4gICAgcGFyZW50W2ZpcnN0UHJvcF0gPSBjaGlsZDtcbiAgfVxuXG4gIGlmIChjaGlsZC5fbmV4dCkge1xuICAgIGNoaWxkLl9uZXh0Ll9wcmV2ID0gY2hpbGQ7XG4gIH0gZWxzZSB7XG4gICAgcGFyZW50W2xhc3RQcm9wXSA9IGNoaWxkO1xuICB9XG5cbiAgY2hpbGQuX3ByZXYgPSBwcmV2O1xuICBjaGlsZC5wYXJlbnQgPSBjaGlsZC5fZHAgPSBwYXJlbnQ7XG4gIHJldHVybiBjaGlsZDtcbn0sXG4gICAgX3JlbW92ZUxpbmtlZExpc3RJdGVtID0gZnVuY3Rpb24gX3JlbW92ZUxpbmtlZExpc3RJdGVtKHBhcmVudCwgY2hpbGQsIGZpcnN0UHJvcCwgbGFzdFByb3ApIHtcbiAgaWYgKGZpcnN0UHJvcCA9PT0gdm9pZCAwKSB7XG4gICAgZmlyc3RQcm9wID0gXCJfZmlyc3RcIjtcbiAgfVxuXG4gIGlmIChsYXN0UHJvcCA9PT0gdm9pZCAwKSB7XG4gICAgbGFzdFByb3AgPSBcIl9sYXN0XCI7XG4gIH1cblxuICB2YXIgcHJldiA9IGNoaWxkLl9wcmV2LFxuICAgICAgbmV4dCA9IGNoaWxkLl9uZXh0O1xuXG4gIGlmIChwcmV2KSB7XG4gICAgcHJldi5fbmV4dCA9IG5leHQ7XG4gIH0gZWxzZSBpZiAocGFyZW50W2ZpcnN0UHJvcF0gPT09IGNoaWxkKSB7XG4gICAgcGFyZW50W2ZpcnN0UHJvcF0gPSBuZXh0O1xuICB9XG5cbiAgaWYgKG5leHQpIHtcbiAgICBuZXh0Ll9wcmV2ID0gcHJldjtcbiAgfSBlbHNlIGlmIChwYXJlbnRbbGFzdFByb3BdID09PSBjaGlsZCkge1xuICAgIHBhcmVudFtsYXN0UHJvcF0gPSBwcmV2O1xuICB9XG5cbiAgY2hpbGQuX25leHQgPSBjaGlsZC5fcHJldiA9IGNoaWxkLnBhcmVudCA9IG51bGw7IC8vIGRvbid0IGRlbGV0ZSB0aGUgX2RwIGp1c3Qgc28gd2UgY2FuIHJldmVydCBpZiBuZWNlc3NhcnkuIEJ1dCBwYXJlbnQgc2hvdWxkIGJlIG51bGwgdG8gaW5kaWNhdGUgdGhlIGl0ZW0gaXNuJ3QgaW4gYSBsaW5rZWQgbGlzdC5cbn0sXG4gICAgX3JlbW92ZUZyb21QYXJlbnQgPSBmdW5jdGlvbiBfcmVtb3ZlRnJvbVBhcmVudChjaGlsZCwgb25seUlmUGFyZW50SGFzQXV0b1JlbW92ZSkge1xuICBjaGlsZC5wYXJlbnQgJiYgKCFvbmx5SWZQYXJlbnRIYXNBdXRvUmVtb3ZlIHx8IGNoaWxkLnBhcmVudC5hdXRvUmVtb3ZlQ2hpbGRyZW4pICYmIGNoaWxkLnBhcmVudC5yZW1vdmUgJiYgY2hpbGQucGFyZW50LnJlbW92ZShjaGlsZCk7XG4gIGNoaWxkLl9hY3QgPSAwO1xufSxcbiAgICBfdW5jYWNoZSA9IGZ1bmN0aW9uIF91bmNhY2hlKGFuaW1hdGlvbiwgY2hpbGQpIHtcbiAgaWYgKGFuaW1hdGlvbiAmJiAoIWNoaWxkIHx8IGNoaWxkLl9lbmQgPiBhbmltYXRpb24uX2R1ciB8fCBjaGlsZC5fc3RhcnQgPCAwKSkge1xuICAgIC8vIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvbjogaWYgYSBjaGlsZCBhbmltYXRpb24gaXMgcGFzc2VkIGluIHdlIHNob3VsZCBvbmx5IHVuY2FjaGUgaWYgdGhhdCBjaGlsZCBFWFRFTkRTIHRoZSBhbmltYXRpb24gKGl0cyBlbmQgdGltZSBpcyBiZXlvbmQgdGhlIGVuZClcbiAgICB2YXIgYSA9IGFuaW1hdGlvbjtcblxuICAgIHdoaWxlIChhKSB7XG4gICAgICBhLl9kaXJ0eSA9IDE7XG4gICAgICBhID0gYS5wYXJlbnQ7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX3JlY2FjaGVBbmNlc3RvcnMgPSBmdW5jdGlvbiBfcmVjYWNoZUFuY2VzdG9ycyhhbmltYXRpb24pIHtcbiAgdmFyIHBhcmVudCA9IGFuaW1hdGlvbi5wYXJlbnQ7XG5cbiAgd2hpbGUgKHBhcmVudCAmJiBwYXJlbnQucGFyZW50KSB7XG4gICAgLy9zb21ldGltZXMgd2UgbXVzdCBmb3JjZSBhIHJlLXNvcnQgb2YgYWxsIGNoaWxkcmVuIGFuZCB1cGRhdGUgdGhlIGR1cmF0aW9uL3RvdGFsRHVyYXRpb24gb2YgYWxsIGFuY2VzdG9yIHRpbWVsaW5lcyBpbW1lZGlhdGVseSBpbiBjYXNlLCBmb3IgZXhhbXBsZSwgaW4gdGhlIG1pZGRsZSBvZiBhIHJlbmRlciBsb29wLCBvbmUgdHdlZW4gYWx0ZXJzIGFub3RoZXIgdHdlZW4ncyB0aW1lU2NhbGUgd2hpY2ggc2hvdmVzIGl0cyBzdGFydFRpbWUgYmVmb3JlIDAsIGZvcmNpbmcgdGhlIHBhcmVudCB0aW1lbGluZSB0byBzaGlmdCBhcm91bmQgYW5kIHNoaWZ0Q2hpbGRyZW4oKSB3aGljaCBjb3VsZCBhZmZlY3QgdGhhdCBuZXh0IHR3ZWVuJ3MgcmVuZGVyIChzdGFydFRpbWUpLiBEb2Vzbid0IG1hdHRlciBmb3IgdGhlIHJvb3QgdGltZWxpbmUgdGhvdWdoLlxuICAgIHBhcmVudC5fZGlydHkgPSAxO1xuICAgIHBhcmVudC50b3RhbER1cmF0aW9uKCk7XG4gICAgcGFyZW50ID0gcGFyZW50LnBhcmVudDtcbiAgfVxuXG4gIHJldHVybiBhbmltYXRpb247XG59LFxuICAgIF9yZXdpbmRTdGFydEF0ID0gZnVuY3Rpb24gX3Jld2luZFN0YXJ0QXQodHdlZW4sIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gIHJldHVybiB0d2Vlbi5fc3RhcnRBdCAmJiAoX3JldmVydGluZyA/IHR3ZWVuLl9zdGFydEF0LnJldmVydChfcmV2ZXJ0Q29uZmlnTm9LaWxsKSA6IHR3ZWVuLnZhcnMuaW1tZWRpYXRlUmVuZGVyICYmICF0d2Vlbi52YXJzLmF1dG9SZXZlcnQgfHwgdHdlZW4uX3N0YXJ0QXQucmVuZGVyKHRvdGFsVGltZSwgdHJ1ZSwgZm9yY2UpKTtcbn0sXG4gICAgX2hhc05vUGF1c2VkQW5jZXN0b3JzID0gZnVuY3Rpb24gX2hhc05vUGF1c2VkQW5jZXN0b3JzKGFuaW1hdGlvbikge1xuICByZXR1cm4gIWFuaW1hdGlvbiB8fCBhbmltYXRpb24uX3RzICYmIF9oYXNOb1BhdXNlZEFuY2VzdG9ycyhhbmltYXRpb24ucGFyZW50KTtcbn0sXG4gICAgX2VsYXBzZWRDeWNsZUR1cmF0aW9uID0gZnVuY3Rpb24gX2VsYXBzZWRDeWNsZUR1cmF0aW9uKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uLl9yZXBlYXQgPyBfYW5pbWF0aW9uQ3ljbGUoYW5pbWF0aW9uLl90VGltZSwgYW5pbWF0aW9uID0gYW5pbWF0aW9uLmR1cmF0aW9uKCkgKyBhbmltYXRpb24uX3JEZWxheSkgKiBhbmltYXRpb24gOiAwO1xufSxcbiAgICAvLyBmZWVkIGluIHRoZSB0b3RhbFRpbWUgYW5kIGN5Y2xlRHVyYXRpb24gYW5kIGl0J2xsIHJldHVybiB0aGUgY3ljbGUgKGl0ZXJhdGlvbiBtaW51cyAxKSBhbmQgaWYgdGhlIHBsYXloZWFkIGlzIGV4YWN0bHkgYXQgdGhlIHZlcnkgRU5ELCBpdCB3aWxsIE5PVCBidW1wIHVwIHRvIHRoZSBuZXh0IGN5Y2xlLlxuX2FuaW1hdGlvbkN5Y2xlID0gZnVuY3Rpb24gX2FuaW1hdGlvbkN5Y2xlKHRUaW1lLCBjeWNsZUR1cmF0aW9uKSB7XG4gIHZhciB3aG9sZSA9IE1hdGguZmxvb3IodFRpbWUgPSBfcm91bmRQcmVjaXNlKHRUaW1lIC8gY3ljbGVEdXJhdGlvbikpO1xuICByZXR1cm4gdFRpbWUgJiYgd2hvbGUgPT09IHRUaW1lID8gd2hvbGUgLSAxIDogd2hvbGU7XG59LFxuICAgIF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lID0gZnVuY3Rpb24gX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUocGFyZW50VGltZSwgY2hpbGQpIHtcbiAgcmV0dXJuIChwYXJlbnRUaW1lIC0gY2hpbGQuX3N0YXJ0KSAqIGNoaWxkLl90cyArIChjaGlsZC5fdHMgPj0gMCA/IDAgOiBjaGlsZC5fZGlydHkgPyBjaGlsZC50b3RhbER1cmF0aW9uKCkgOiBjaGlsZC5fdER1cik7XG59LFxuICAgIF9zZXRFbmQgPSBmdW5jdGlvbiBfc2V0RW5kKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uLl9lbmQgPSBfcm91bmRQcmVjaXNlKGFuaW1hdGlvbi5fc3RhcnQgKyAoYW5pbWF0aW9uLl90RHVyIC8gTWF0aC5hYnMoYW5pbWF0aW9uLl90cyB8fCBhbmltYXRpb24uX3J0cyB8fCBfdGlueU51bSkgfHwgMCkpO1xufSxcbiAgICBfYWxpZ25QbGF5aGVhZCA9IGZ1bmN0aW9uIF9hbGlnblBsYXloZWFkKGFuaW1hdGlvbiwgdG90YWxUaW1lKSB7XG4gIC8vIGFkanVzdHMgdGhlIGFuaW1hdGlvbidzIF9zdGFydCBhbmQgX2VuZCBhY2NvcmRpbmcgdG8gdGhlIHByb3ZpZGVkIHRvdGFsVGltZSAob25seSBpZiB0aGUgcGFyZW50J3Mgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSBhbmQgdGhlIGFuaW1hdGlvbiBpc24ndCBwYXVzZWQpLiBJdCBkb2Vzbid0IGRvIGFueSByZW5kZXJpbmcgb3IgZm9yY2luZyB0aGluZ3MgYmFjayBpbnRvIHBhcmVudCB0aW1lbGluZXMsIGV0Yy4gLSB0aGF0J3Mgd2hhdCB0b3RhbFRpbWUoKSBpcyBmb3IuXG4gIHZhciBwYXJlbnQgPSBhbmltYXRpb24uX2RwO1xuXG4gIGlmIChwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nICYmIGFuaW1hdGlvbi5fdHMpIHtcbiAgICBhbmltYXRpb24uX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZShwYXJlbnQuX3RpbWUgLSAoYW5pbWF0aW9uLl90cyA+IDAgPyB0b3RhbFRpbWUgLyBhbmltYXRpb24uX3RzIDogKChhbmltYXRpb24uX2RpcnR5ID8gYW5pbWF0aW9uLnRvdGFsRHVyYXRpb24oKSA6IGFuaW1hdGlvbi5fdER1cikgLSB0b3RhbFRpbWUpIC8gLWFuaW1hdGlvbi5fdHMpKTtcblxuICAgIF9zZXRFbmQoYW5pbWF0aW9uKTtcblxuICAgIHBhcmVudC5fZGlydHkgfHwgX3VuY2FjaGUocGFyZW50LCBhbmltYXRpb24pOyAvL2ZvciBwZXJmb3JtYW5jZSBpbXByb3ZlbWVudC4gSWYgdGhlIHBhcmVudCdzIGNhY2hlIGlzIGFscmVhZHkgZGlydHksIGl0IGFscmVhZHkgdG9vayBjYXJlIG9mIG1hcmtpbmcgdGhlIGFuY2VzdG9ycyBhcyBkaXJ0eSB0b28sIHNvIHNraXAgdGhlIGZ1bmN0aW9uIGNhbGwgaGVyZS5cbiAgfVxuXG4gIHJldHVybiBhbmltYXRpb247XG59LFxuXG4vKlxuX3RvdGFsVGltZVRvVGltZSA9IChjbGFtcGVkVG90YWxUaW1lLCBkdXJhdGlvbiwgcmVwZWF0LCByZXBlYXREZWxheSwgeW95bykgPT4ge1xuXHRsZXQgY3ljbGVEdXJhdGlvbiA9IGR1cmF0aW9uICsgcmVwZWF0RGVsYXksXG5cdFx0dGltZSA9IF9yb3VuZChjbGFtcGVkVG90YWxUaW1lICUgY3ljbGVEdXJhdGlvbik7XG5cdGlmICh0aW1lID4gZHVyYXRpb24pIHtcblx0XHR0aW1lID0gZHVyYXRpb247XG5cdH1cblx0cmV0dXJuICh5b3lvICYmICh+fihjbGFtcGVkVG90YWxUaW1lIC8gY3ljbGVEdXJhdGlvbikgJiAxKSkgPyBkdXJhdGlvbiAtIHRpbWUgOiB0aW1lO1xufSxcbiovXG5fcG9zdEFkZENoZWNrcyA9IGZ1bmN0aW9uIF9wb3N0QWRkQ2hlY2tzKHRpbWVsaW5lLCBjaGlsZCkge1xuICB2YXIgdDtcblxuICBpZiAoY2hpbGQuX3RpbWUgfHwgIWNoaWxkLl9kdXIgJiYgY2hpbGQuX2luaXR0ZWQgfHwgY2hpbGQuX3N0YXJ0IDwgdGltZWxpbmUuX3RpbWUgJiYgKGNoaWxkLl9kdXIgfHwgIWNoaWxkLmFkZCkpIHtcbiAgICAvLyBpbiBjYXNlLCBmb3IgZXhhbXBsZSwgdGhlIF9zdGFydCBpcyBtb3ZlZCBvbiBhIHR3ZWVuIHRoYXQgaGFzIGFscmVhZHkgcmVuZGVyZWQsIG9yIGlmIGl0J3MgYmVpbmcgaW5zZXJ0ZWQgaW50byBhIHRpbWVsaW5lIEJFRk9SRSB3aGVyZSB0aGUgcGxheWhlYWQgaXMgY3VycmVudGx5LiBJbWFnaW5lIGl0J3MgYXQgaXRzIGVuZCBzdGF0ZSwgdGhlbiB0aGUgc3RhcnRUaW1lIGlzIG1vdmVkIFdBWSBsYXRlciAoYWZ0ZXIgdGhlIGVuZCBvZiB0aGlzIHRpbWVsaW5lKSwgaXQgc2hvdWxkIHJlbmRlciBhdCBpdHMgYmVnaW5uaW5nLiBTcGVjaWFsIGNhc2U6IGlmIGl0J3MgYSB0aW1lbGluZSAoaGFzIC5hZGQoKSBtZXRob2QpIGFuZCBubyBkdXJhdGlvbiwgd2UgY2FuIHNraXAgcmVuZGVyaW5nIGJlY2F1c2UgdGhlIHVzZXIgbWF5IGJlIHBvcHVsYXRpbmcgaXQgQUZURVIgYWRkaW5nIGl0IHRvIGEgcGFyZW50IHRpbWVsaW5lICh1bmNvbnZlbnRpb25hbCwgYnV0IHBvc3NpYmxlLCBhbmQgd2Ugd291bGRuJ3Qgd2FudCBpdCB0byBnZXQgcmVtb3ZlZCBpZiB0aGUgcGFyZW50J3MgYXV0b1JlbW92ZUNoaWxkcmVuIGlzIHRydWUpLlxuICAgIHQgPSBfcGFyZW50VG9DaGlsZFRvdGFsVGltZSh0aW1lbGluZS5yYXdUaW1lKCksIGNoaWxkKTtcblxuICAgIGlmICghY2hpbGQuX2R1ciB8fCBfY2xhbXAoMCwgY2hpbGQudG90YWxEdXJhdGlvbigpLCB0KSAtIGNoaWxkLl90VGltZSA+IF90aW55TnVtKSB7XG4gICAgICBjaGlsZC5yZW5kZXIodCwgdHJ1ZSk7XG4gICAgfVxuICB9IC8vaWYgdGhlIHRpbWVsaW5lIGhhcyBhbHJlYWR5IGVuZGVkIGJ1dCB0aGUgaW5zZXJ0ZWQgdHdlZW4vdGltZWxpbmUgZXh0ZW5kcyB0aGUgZHVyYXRpb24sIHdlIHNob3VsZCBlbmFibGUgdGhpcyB0aW1lbGluZSBhZ2FpbiBzbyB0aGF0IGl0IHJlbmRlcnMgcHJvcGVybHkuIFdlIHNob3VsZCBhbHNvIGFsaWduIHRoZSBwbGF5aGVhZCB3aXRoIHRoZSBwYXJlbnQgdGltZWxpbmUncyB3aGVuIGFwcHJvcHJpYXRlLlxuXG5cbiAgaWYgKF91bmNhY2hlKHRpbWVsaW5lLCBjaGlsZCkuX2RwICYmIHRpbWVsaW5lLl9pbml0dGVkICYmIHRpbWVsaW5lLl90aW1lID49IHRpbWVsaW5lLl9kdXIgJiYgdGltZWxpbmUuX3RzKSB7XG4gICAgLy9pbiBjYXNlIGFueSBvZiB0aGUgYW5jZXN0b3JzIGhhZCBjb21wbGV0ZWQgYnV0IHNob3VsZCBub3cgYmUgZW5hYmxlZC4uLlxuICAgIGlmICh0aW1lbGluZS5fZHVyIDwgdGltZWxpbmUuZHVyYXRpb24oKSkge1xuICAgICAgdCA9IHRpbWVsaW5lO1xuXG4gICAgICB3aGlsZSAodC5fZHApIHtcbiAgICAgICAgdC5yYXdUaW1lKCkgPj0gMCAmJiB0LnRvdGFsVGltZSh0Ll90VGltZSk7IC8vbW92ZXMgdGhlIHRpbWVsaW5lIChzaGlmdHMgaXRzIHN0YXJ0VGltZSkgaWYgbmVjZXNzYXJ5LCBhbmQgYWxzbyBlbmFibGVzIGl0LiBJZiBpdCdzIGN1cnJlbnRseSB6ZXJvLCB0aG91Z2gsIGl0IG1heSBub3QgYmUgc2NoZWR1bGVkIHRvIHJlbmRlciB1bnRpbCBsYXRlciBzbyB0aGVyZSdzIG5vIG5lZWQgdG8gZm9yY2UgaXQgdG8gYWxpZ24gd2l0aCB0aGUgY3VycmVudCBwbGF5aGVhZCBwb3NpdGlvbi4gT25seSBtb3ZlIHRvIGNhdGNoIHVwIHdpdGggdGhlIHBsYXloZWFkLlxuXG4gICAgICAgIHQgPSB0Ll9kcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aW1lbGluZS5felRpbWUgPSAtX3RpbnlOdW07IC8vIGhlbHBzIGVuc3VyZSB0aGF0IHRoZSBuZXh0IHJlbmRlcigpIHdpbGwgYmUgZm9yY2VkIChjcm9zc2luZ1N0YXJ0ID0gdHJ1ZSBpbiByZW5kZXIoKSksIGV2ZW4gaWYgdGhlIGR1cmF0aW9uIGhhc24ndCBjaGFuZ2VkICh3ZSdyZSBhZGRpbmcgYSBjaGlsZCB3aGljaCB3b3VsZCBuZWVkIHRvIGdldCByZW5kZXJlZCkuIERlZmluaXRlbHkgYW4gZWRnZSBjYXNlLiBOb3RlOiB3ZSBNVVNUIGRvIHRoaXMgQUZURVIgdGhlIGxvb3AgYWJvdmUgd2hlcmUgdGhlIHRvdGFsVGltZSgpIG1pZ2h0IHRyaWdnZXIgYSByZW5kZXIoKSBiZWNhdXNlIHRoaXMgX2FkZFRvVGltZWxpbmUoKSBtZXRob2QgZ2V0cyBjYWxsZWQgZnJvbSB0aGUgQW5pbWF0aW9uIGNvbnN0cnVjdG9yLCBCRUZPUkUgdHdlZW5zIGV2ZW4gcmVjb3JkIHRoZWlyIHRhcmdldHMsIGV0Yy4gc28gd2Ugd291bGRuJ3Qgd2FudCB0aGluZ3MgdG8gZ2V0IHRyaWdnZXJlZCBpbiB0aGUgd3Jvbmcgb3JkZXIuXG4gIH1cbn0sXG4gICAgX2FkZFRvVGltZWxpbmUgPSBmdW5jdGlvbiBfYWRkVG9UaW1lbGluZSh0aW1lbGluZSwgY2hpbGQsIHBvc2l0aW9uLCBza2lwQ2hlY2tzKSB7XG4gIGNoaWxkLnBhcmVudCAmJiBfcmVtb3ZlRnJvbVBhcmVudChjaGlsZCk7XG4gIGNoaWxkLl9zdGFydCA9IF9yb3VuZFByZWNpc2UoKF9pc051bWJlcihwb3NpdGlvbikgPyBwb3NpdGlvbiA6ICFwb3NpdGlvbiAmJiBfaXNGcm9tT3JGcm9tU3RhcnQoY2hpbGQpICYmICghdGltZWxpbmUuX2xhc3QgfHwgdGltZWxpbmUuX2xhc3QuX3N0YXJ0ID49IHRpbWVsaW5lLl90aW1lKSA/IHRpbWVsaW5lLl9sYXN0ID8gdGltZWxpbmUuX2xhc3QuX3N0YXJ0IDogdGltZWxpbmUuX3RpbWUgOiBwb3NpdGlvbiB8fCB0aW1lbGluZSAhPT0gX2dsb2JhbFRpbWVsaW5lID8gX3BhcnNlUG9zaXRpb24odGltZWxpbmUsIHBvc2l0aW9uLCBjaGlsZCkgOiB0aW1lbGluZS5fdGltZSkgKyBjaGlsZC5fZGVsYXkpOyAvLyBhIGZyb20oKS9zdGFydEF0IHR3ZWVuJ3MgaW50ZXJuYWwgX3N0YXJ0QXQgZ2V0cyBhZGRlZCBhbmQgdGhlbiBpbW1lZGlhdGVseSByZW1vdmVkLCBzbyBza2lwIF9wYXJzZVBvc2l0aW9uKCkgd2hpY2ggY2FsbHMgZHVyYXRpb24oKSAoYSBmdWxsIHdhbGsgb2YgYSBkaXJ0eSB0aW1lbGluZSwgbWFraW5nIGxhcmdlIGZyb20oKSB0aW1lbGluZXMgTyhuXHUwMEIyKSkuIERyb3BwaW5nIGl0IGF0IHRoZSBfbGFzdCBjaGlsZCdzIF9zdGFydCBrZWVwcyB0aGUgc29ydGVkIGluc2VydCBPKDEpLCBhbmQgdGhlIHBsYXloZWFkIGNoZWNrIGF2b2lkcyBhIHJlbmRlciBpbiBfcG9zdEFkZENoZWNrcygpLlxuXG4gIGNoaWxkLl9lbmQgPSBfcm91bmRQcmVjaXNlKGNoaWxkLl9zdGFydCArIChjaGlsZC50b3RhbER1cmF0aW9uKCkgLyBNYXRoLmFicyhjaGlsZC50aW1lU2NhbGUoKSkgfHwgMCkpO1xuXG4gIF9hZGRMaW5rZWRMaXN0SXRlbSh0aW1lbGluZSwgY2hpbGQsIFwiX2ZpcnN0XCIsIFwiX2xhc3RcIiwgdGltZWxpbmUuX3NvcnQgPyBcIl9zdGFydFwiIDogMCk7XG5cbiAgX2lzRnJvbU9yRnJvbVN0YXJ0KGNoaWxkKSB8fCAodGltZWxpbmUuX3JlY2VudCA9IGNoaWxkKTtcbiAgc2tpcENoZWNrcyB8fCBfcG9zdEFkZENoZWNrcyh0aW1lbGluZSwgY2hpbGQpO1xuICB0aW1lbGluZS5fdHMgPCAwICYmIF9hbGlnblBsYXloZWFkKHRpbWVsaW5lLCB0aW1lbGluZS5fdFRpbWUpOyAvLyBpZiB0aGUgdGltZWxpbmUgaXMgcmV2ZXJzZWQgYW5kIHRoZSBuZXcgY2hpbGQgbWFrZXMgaXQgbG9uZ2VyLCB3ZSBtYXkgbmVlZCB0byBhZGp1c3QgdGhlIHBhcmVudCdzIF9zdGFydCAocHVzaCBpdCBiYWNrKVxuXG4gIHJldHVybiB0aW1lbGluZTtcbn0sXG4gICAgX3Njcm9sbFRyaWdnZXIgPSBmdW5jdGlvbiBfc2Nyb2xsVHJpZ2dlcihhbmltYXRpb24sIHRyaWdnZXIpIHtcbiAgcmV0dXJuIChfZ2xvYmFscy5TY3JvbGxUcmlnZ2VyIHx8IF9taXNzaW5nUGx1Z2luKFwic2Nyb2xsVHJpZ2dlclwiLCB0cmlnZ2VyKSkgJiYgX2dsb2JhbHMuU2Nyb2xsVHJpZ2dlci5jcmVhdGUodHJpZ2dlciwgYW5pbWF0aW9uKTtcbn0sXG4gICAgX2F0dGVtcHRJbml0VHdlZW4gPSBmdW5jdGlvbiBfYXR0ZW1wdEluaXRUd2Vlbih0d2VlbiwgdGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkge1xuICBfaW5pdFR3ZWVuKHR3ZWVuLCB0aW1lLCB0VGltZSk7XG5cbiAgaWYgKCF0d2Vlbi5faW5pdHRlZCkge1xuICAgIHJldHVybiAxO1xuICB9XG5cbiAgaWYgKCFmb3JjZSAmJiB0d2Vlbi5fcHQgJiYgIV9yZXZlcnRpbmcgJiYgKHR3ZWVuLl9kdXIgJiYgdHdlZW4udmFycy5sYXp5ICE9PSBmYWxzZSB8fCAhdHdlZW4uX2R1ciAmJiB0d2Vlbi52YXJzLmxhenkpICYmIF9sYXN0UmVuZGVyZWRGcmFtZSAhPT0gX3RpY2tlci5mcmFtZSkge1xuICAgIF9sYXp5VHdlZW5zLnB1c2godHdlZW4pO1xuXG4gICAgdHdlZW4uX2xhenkgPSBbdFRpbWUsIHN1cHByZXNzRXZlbnRzXTtcbiAgICByZXR1cm4gMTtcbiAgfVxufSxcbiAgICBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0ID0gZnVuY3Rpb24gX3BhcmVudFBsYXloZWFkSXNCZWZvcmVTdGFydChfcmVmKSB7XG4gIHZhciBwYXJlbnQgPSBfcmVmLnBhcmVudDtcbiAgcmV0dXJuIHBhcmVudCAmJiBwYXJlbnQuX3RzICYmIHBhcmVudC5faW5pdHRlZCAmJiAhcGFyZW50Ll9sb2NrICYmIChwYXJlbnQucmF3VGltZSgpIDwgMCB8fCBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0KHBhcmVudCkpO1xufSxcbiAgICAvLyBjaGVjayBwYXJlbnQncyBfbG9jayBiZWNhdXNlIHdoZW4gYSB0aW1lbGluZSByZXBlYXRzL3lveW9zIGFuZCBkb2VzIGl0cyBhcnRpZmljaWFsIHdyYXBwaW5nLCB3ZSBzaG91bGRuJ3QgZm9yY2UgdGhlIHJhdGlvIGJhY2sgdG8gMFxuX2lzRnJvbU9yRnJvbVN0YXJ0ID0gZnVuY3Rpb24gX2lzRnJvbU9yRnJvbVN0YXJ0KF9yZWYyKSB7XG4gIHZhciBkYXRhID0gX3JlZjIuZGF0YTtcbiAgcmV0dXJuIGRhdGEgPT09IFwiaXNGcm9tU3RhcnRcIiB8fCBkYXRhID09PSBcImlzU3RhcnRcIjtcbn0sXG4gICAgX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuID0gZnVuY3Rpb24gX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuKHR3ZWVuLCB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSkge1xuICB2YXIgcHJldlJhdGlvID0gdHdlZW4ucmF0aW8sXG4gICAgICByYXRpbyA9IHRvdGFsVGltZSA8IDAgfHwgIXRvdGFsVGltZSAmJiAoIXR3ZWVuLl9zdGFydCAmJiBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0KHR3ZWVuKSAmJiAhKCF0d2Vlbi5faW5pdHRlZCAmJiBfaXNGcm9tT3JGcm9tU3RhcnQodHdlZW4pKSB8fCAodHdlZW4uX3RzIDwgMCB8fCB0d2Vlbi5fZHAuX3RzIDwgMCkgJiYgIV9pc0Zyb21PckZyb21TdGFydCh0d2VlbikpID8gMCA6IDEsXG4gICAgICAvLyBpZiB0aGUgdHdlZW4gb3IgaXRzIHBhcmVudCBpcyByZXZlcnNlZCBhbmQgdGhlIHRvdGFsVGltZSBpcyAwLCB3ZSBzaG91bGQgZ28gdG8gYSByYXRpbyBvZiAwLiBFZGdlIGNhc2U6IGlmIGEgZnJvbSgpIG9yIGZyb21UbygpIHN0YWdnZXIgdHdlZW4gaXMgcGxhY2VkIGxhdGVyIGluIGEgdGltZWxpbmUsIHRoZSBcInN0YXJ0QXRcIiB6ZXJvLWR1cmF0aW9uIHR3ZWVuIGNvdWxkIGluaXRpYWxseSByZW5kZXIgYXQgYSB0aW1lIHdoZW4gdGhlIHBhcmVudCB0aW1lbGluZSdzIHBsYXloZWFkIGlzIHRlY2huaWNhbGx5IEJFRk9SRSB3aGVyZSB0aGlzIHR3ZWVuIGlzLCBzbyBtYWtlIHN1cmUgdGhhdCBhbnkgXCJmcm9tXCIgYW5kIFwiZnJvbVRvXCIgc3RhcnRBdCB0d2VlbnMgYXJlIHJlbmRlcmVkIHRoZSBmaXJzdCB0aW1lIGF0IGEgcmF0aW8gb2YgMS5cbiAgcmVwZWF0RGVsYXkgPSB0d2Vlbi5fckRlbGF5LFxuICAgICAgdFRpbWUgPSAwLFxuICAgICAgcHQsXG4gICAgICBpdGVyYXRpb24sXG4gICAgICBwcmV2SXRlcmF0aW9uO1xuXG4gIGlmIChyZXBlYXREZWxheSAmJiB0d2Vlbi5fcmVwZWF0KSB7XG4gICAgLy8gaW4gY2FzZSB0aGVyZSdzIGEgemVyby1kdXJhdGlvbiB0d2VlbiB0aGF0IGhhcyBhIHJlcGVhdCB3aXRoIGEgcmVwZWF0RGVsYXlcbiAgICB0VGltZSA9IF9jbGFtcCgwLCB0d2Vlbi5fdER1ciwgdG90YWxUaW1lKTtcbiAgICBpdGVyYXRpb24gPSBfYW5pbWF0aW9uQ3ljbGUodFRpbWUsIHJlcGVhdERlbGF5KTtcbiAgICB0d2Vlbi5feW95byAmJiBpdGVyYXRpb24gJiAxICYmIChyYXRpbyA9IDEgLSByYXRpbyk7XG5cbiAgICBpZiAoaXRlcmF0aW9uICE9PSBfYW5pbWF0aW9uQ3ljbGUodHdlZW4uX3RUaW1lLCByZXBlYXREZWxheSkpIHtcbiAgICAgIC8vIGlmIGl0ZXJhdGlvbiBjaGFuZ2VkXG4gICAgICBwcmV2UmF0aW8gPSAxIC0gcmF0aW87XG4gICAgICB0d2Vlbi52YXJzLnJlcGVhdFJlZnJlc2ggJiYgdHdlZW4uX2luaXR0ZWQgJiYgdHdlZW4uaW52YWxpZGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIGlmIChyYXRpbyAhPT0gcHJldlJhdGlvIHx8IF9yZXZlcnRpbmcgfHwgZm9yY2UgfHwgdHdlZW4uX3pUaW1lID09PSBfdGlueU51bSB8fCAhdG90YWxUaW1lICYmIHR3ZWVuLl96VGltZSkge1xuICAgIGlmICghdHdlZW4uX2luaXR0ZWQgJiYgX2F0dGVtcHRJbml0VHdlZW4odHdlZW4sIHRvdGFsVGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkpIHtcbiAgICAgIC8vIGlmIHdlIHJlbmRlciB0aGUgdmVyeSBiZWdpbm5pbmcgKHRpbWUgPT0gMCkgb2YgYSBmcm9tVG8oKSwgd2UgbXVzdCBmb3JjZSB0aGUgcmVuZGVyIChub3JtYWwgdHdlZW5zIHdvdWxkbid0IG5lZWQgdG8gcmVuZGVyIGF0IGEgdGltZSBvZiAwIHdoZW4gdGhlIHByZXZUaW1lIHdhcyBhbHNvIDApLiBUaGlzIGlzIGFsc28gbWFuZGF0b3J5IHRvIG1ha2Ugc3VyZSBvdmVyd3JpdGluZyBraWNrcyBpbiBpbW1lZGlhdGVseS5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBwcmV2SXRlcmF0aW9uID0gdHdlZW4uX3pUaW1lO1xuICAgIHR3ZWVuLl96VGltZSA9IHRvdGFsVGltZSB8fCAoc3VwcHJlc3NFdmVudHMgPyBfdGlueU51bSA6IDApOyAvLyB3aGVuIHRoZSBwbGF5aGVhZCBhcnJpdmVzIGF0IEVYQUNUTFkgdGltZSAwIChyaWdodCBvbiB0b3ApIG9mIGEgemVyby1kdXJhdGlvbiB0d2Vlbiwgd2UgbmVlZCB0byBkaXNjZXJuIGlmIGV2ZW50cyBhcmUgc3VwcHJlc3NlZCBzbyB0aGF0IHdoZW4gdGhlIHBsYXloZWFkIG1vdmVzIGFnYWluIChuZXh0IHRpbWUpLCBpdCdsbCB0cmlnZ2VyIHRoZSBjYWxsYmFjay4gSWYgZXZlbnRzIGFyZSBOT1Qgc3VwcHJlc3NlZCwgb2J2aW91c2x5IHRoZSBjYWxsYmFjayB3b3VsZCBiZSB0cmlnZ2VyZWQgaW4gdGhpcyByZW5kZXIuIEJhc2ljYWxseSwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlIGVpdGhlciB3aGVuIHRoZSBwbGF5aGVhZCBBUlJJVkVTIG9yIExFQVZFUyB0aGlzIGV4YWN0IHNwb3QsIG5vdCBib3RoLiBJbWFnaW5lIGRvaW5nIGEgdGltZWxpbmUuc2VlaygwKSBhbmQgdGhlcmUncyBhIGNhbGxiYWNrIHRoYXQgc2l0cyBhdCAwLiBTaW5jZSBldmVudHMgYXJlIHN1cHByZXNzZWQgb24gdGhhdCBzZWVrKCkgYnkgZGVmYXVsdCwgbm90aGluZyB3aWxsIGZpcmUsIGJ1dCB3aGVuIHRoZSBwbGF5aGVhZCBtb3ZlcyBvZmYgb2YgdGhhdCBwb3NpdGlvbiwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlLiBUaGlzIGJlaGF2aW9yIGlzIHdoYXQgcGVvcGxlIGludHVpdGl2ZWx5IGV4cGVjdC5cblxuICAgIHN1cHByZXNzRXZlbnRzIHx8IChzdXBwcmVzc0V2ZW50cyA9IHRvdGFsVGltZSAmJiAhcHJldkl0ZXJhdGlvbik7IC8vIGlmIGl0IHdhcyByZW5kZXJlZCBwcmV2aW91c2x5IGF0IGV4YWN0bHkgMCAoX3pUaW1lKSBhbmQgbm93IHRoZSBwbGF5aGVhZCBpcyBtb3ZpbmcgYXdheSwgRE9OJ1QgZmlyZSBjYWxsYmFja3Mgb3RoZXJ3aXNlIHRoZXknbGwgc2VlbSBsaWtlIGR1cGxpY2F0ZXMuXG5cbiAgICB0d2Vlbi5yYXRpbyA9IHJhdGlvO1xuICAgIHR3ZWVuLl9mcm9tICYmIChyYXRpbyA9IDEgLSByYXRpbyk7XG4gICAgdHdlZW4uX3RpbWUgPSAwO1xuICAgIHR3ZWVuLl90VGltZSA9IHRUaW1lO1xuICAgIHB0ID0gdHdlZW4uX3B0O1xuXG4gICAgd2hpbGUgKHB0KSB7XG4gICAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICAgIHB0ID0gcHQuX25leHQ7XG4gICAgfVxuXG4gICAgdG90YWxUaW1lIDwgMCAmJiBfcmV3aW5kU3RhcnRBdCh0d2VlbiwgdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgdHJ1ZSk7XG4gICAgdHdlZW4uX29uVXBkYXRlICYmICFzdXBwcmVzc0V2ZW50cyAmJiBfY2FsbGJhY2sodHdlZW4sIFwib25VcGRhdGVcIik7XG4gICAgdFRpbWUgJiYgdHdlZW4uX3JlcGVhdCAmJiAhc3VwcHJlc3NFdmVudHMgJiYgdHdlZW4ucGFyZW50ICYmIF9jYWxsYmFjayh0d2VlbiwgXCJvblJlcGVhdFwiKTtcblxuICAgIGlmICgodG90YWxUaW1lID49IHR3ZWVuLl90RHVyIHx8IHRvdGFsVGltZSA8IDApICYmIHR3ZWVuLnJhdGlvID09PSByYXRpbykge1xuICAgICAgcmF0aW8gJiYgX3JlbW92ZUZyb21QYXJlbnQodHdlZW4sIDEpO1xuXG4gICAgICBpZiAoIXN1cHByZXNzRXZlbnRzICYmICFfcmV2ZXJ0aW5nKSB7XG4gICAgICAgIF9jYWxsYmFjayh0d2VlbiwgcmF0aW8gPyBcIm9uQ29tcGxldGVcIiA6IFwib25SZXZlcnNlQ29tcGxldGVcIiwgdHJ1ZSk7XG5cbiAgICAgICAgdHdlZW4uX3Byb20gJiYgdHdlZW4uX3Byb20oKTtcbiAgICAgIH1cbiAgICB9XG4gIH0gZWxzZSBpZiAoIXR3ZWVuLl96VGltZSkge1xuICAgIHR3ZWVuLl96VGltZSA9IHRvdGFsVGltZTtcbiAgfVxufSxcbiAgICBfZmluZE5leHRQYXVzZVR3ZWVuID0gZnVuY3Rpb24gX2ZpbmROZXh0UGF1c2VUd2VlbihhbmltYXRpb24sIHByZXZUaW1lLCB0aW1lKSB7XG4gIHZhciBjaGlsZDtcblxuICBpZiAodGltZSA+IHByZXZUaW1lKSB7XG4gICAgY2hpbGQgPSBhbmltYXRpb24uX2ZpcnN0O1xuXG4gICAgd2hpbGUgKGNoaWxkICYmIGNoaWxkLl9zdGFydCA8PSB0aW1lKSB7XG4gICAgICBpZiAoY2hpbGQuZGF0YSA9PT0gXCJpc1BhdXNlXCIgJiYgY2hpbGQuX3N0YXJ0ID4gcHJldlRpbWUpIHtcbiAgICAgICAgcmV0dXJuIGNoaWxkO1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBjaGlsZCA9IGFuaW1hdGlvbi5fbGFzdDtcblxuICAgIHdoaWxlIChjaGlsZCAmJiBjaGlsZC5fc3RhcnQgPj0gdGltZSkge1xuICAgICAgaWYgKGNoaWxkLmRhdGEgPT09IFwiaXNQYXVzZVwiICYmIGNoaWxkLl9zdGFydCA8IHByZXZUaW1lKSB7XG4gICAgICAgIHJldHVybiBjaGlsZDtcbiAgICAgIH1cblxuICAgICAgY2hpbGQgPSBjaGlsZC5fcHJldjtcbiAgICB9XG4gIH1cbn0sXG4gICAgX3NldER1cmF0aW9uID0gZnVuY3Rpb24gX3NldER1cmF0aW9uKGFuaW1hdGlvbiwgZHVyYXRpb24sIHNraXBVbmNhY2hlLCBsZWF2ZVBsYXloZWFkKSB7XG4gIHZhciByZXBlYXQgPSBhbmltYXRpb24uX3JlcGVhdCxcbiAgICAgIGR1ciA9IF9yb3VuZFByZWNpc2UoZHVyYXRpb24pIHx8IDAsXG4gICAgICB0b3RhbFByb2dyZXNzID0gYW5pbWF0aW9uLl90VGltZSAvIGFuaW1hdGlvbi5fdER1cjtcbiAgdG90YWxQcm9ncmVzcyAmJiAhbGVhdmVQbGF5aGVhZCAmJiAoYW5pbWF0aW9uLl90aW1lICo9IGR1ciAvIGFuaW1hdGlvbi5fZHVyKTtcbiAgYW5pbWF0aW9uLl9kdXIgPSBkdXI7XG4gIGFuaW1hdGlvbi5fdER1ciA9ICFyZXBlYXQgPyBkdXIgOiByZXBlYXQgPCAwID8gMWUxMCA6IF9yb3VuZFByZWNpc2UoZHVyICogKHJlcGVhdCArIDEpICsgYW5pbWF0aW9uLl9yRGVsYXkgKiByZXBlYXQpO1xuICB0b3RhbFByb2dyZXNzID4gMCAmJiAhbGVhdmVQbGF5aGVhZCAmJiBfYWxpZ25QbGF5aGVhZChhbmltYXRpb24sIGFuaW1hdGlvbi5fdFRpbWUgPSBhbmltYXRpb24uX3REdXIgKiB0b3RhbFByb2dyZXNzKTtcbiAgYW5pbWF0aW9uLnBhcmVudCAmJiBfc2V0RW5kKGFuaW1hdGlvbik7XG4gIHNraXBVbmNhY2hlIHx8IF91bmNhY2hlKGFuaW1hdGlvbi5wYXJlbnQsIGFuaW1hdGlvbik7XG4gIHJldHVybiBhbmltYXRpb247XG59LFxuICAgIF9vblVwZGF0ZVRvdGFsRHVyYXRpb24gPSBmdW5jdGlvbiBfb25VcGRhdGVUb3RhbER1cmF0aW9uKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uIGluc3RhbmNlb2YgVGltZWxpbmUgPyBfdW5jYWNoZShhbmltYXRpb24pIDogX3NldER1cmF0aW9uKGFuaW1hdGlvbiwgYW5pbWF0aW9uLl9kdXIpO1xufSxcbiAgICBfemVyb1Bvc2l0aW9uID0ge1xuICBfc3RhcnQ6IDAsXG4gIGVuZFRpbWU6IF9lbXB0eUZ1bmMsXG4gIHRvdGFsRHVyYXRpb246IF9lbXB0eUZ1bmNcbn0sXG4gICAgX3BhcnNlUG9zaXRpb24gPSBmdW5jdGlvbiBfcGFyc2VQb3NpdGlvbihhbmltYXRpb24sIHBvc2l0aW9uLCBwZXJjZW50QW5pbWF0aW9uKSB7XG4gIHZhciBsYWJlbHMgPSBhbmltYXRpb24ubGFiZWxzLFxuICAgICAgcmVjZW50ID0gYW5pbWF0aW9uLl9yZWNlbnQgfHwgX3plcm9Qb3NpdGlvbixcbiAgICAgIGNsaXBwZWREdXJhdGlvbiA9IGFuaW1hdGlvbi5kdXJhdGlvbigpID49IF9iaWdOdW0gPyByZWNlbnQuZW5kVGltZShmYWxzZSkgOiBhbmltYXRpb24uX2R1cixcbiAgICAgIC8vaW4gY2FzZSB0aGVyZSdzIGEgY2hpbGQgdGhhdCBpbmZpbml0ZWx5IHJlcGVhdHMsIHVzZXJzIGFsbW9zdCBuZXZlciBpbnRlbmQgZm9yIHRoZSBpbnNlcnRpb24gcG9pbnQgb2YgYSBuZXcgY2hpbGQgdG8gYmUgYmFzZWQgb24gYSBTVVBFUiBsb25nIHZhbHVlIGxpa2UgdGhhdCBzbyB3ZSBjbGlwIGl0IGFuZCBhc3N1bWUgdGhlIG1vc3QgcmVjZW50bHktYWRkZWQgY2hpbGQncyBlbmRUaW1lIHNob3VsZCBiZSB1c2VkIGluc3RlYWQuXG4gIGksXG4gICAgICBvZmZzZXQsXG4gICAgICBpc1BlcmNlbnQ7XG5cbiAgaWYgKF9pc1N0cmluZyhwb3NpdGlvbikgJiYgKGlzTmFOKHBvc2l0aW9uKSB8fCBwb3NpdGlvbiBpbiBsYWJlbHMpKSB7XG4gICAgLy9pZiB0aGUgc3RyaW5nIGlzIGEgbnVtYmVyIGxpa2UgXCIxXCIsIGNoZWNrIHRvIHNlZSBpZiB0aGVyZSdzIGEgbGFiZWwgd2l0aCB0aGF0IG5hbWUsIG90aGVyd2lzZSBpbnRlcnByZXQgaXQgYXMgYSBudW1iZXIgKGFic29sdXRlIHZhbHVlKS5cbiAgICBvZmZzZXQgPSBwb3NpdGlvbi5jaGFyQXQoMCk7XG4gICAgaXNQZXJjZW50ID0gcG9zaXRpb24uc3Vic3RyKC0xKSA9PT0gXCIlXCI7XG4gICAgaSA9IHBvc2l0aW9uLmluZGV4T2YoXCI9XCIpO1xuXG4gICAgaWYgKG9mZnNldCA9PT0gXCI8XCIgfHwgb2Zmc2V0ID09PSBcIj5cIikge1xuICAgICAgaSA+PSAwICYmIChwb3NpdGlvbiA9IHBvc2l0aW9uLnJlcGxhY2UoLz0vLCBcIlwiKSk7XG4gICAgICByZXR1cm4gKG9mZnNldCA9PT0gXCI8XCIgPyByZWNlbnQuX3N0YXJ0IDogcmVjZW50LmVuZFRpbWUocmVjZW50Ll9yZXBlYXQgPj0gMCkpICsgKHBhcnNlRmxvYXQocG9zaXRpb24uc3Vic3RyKDEpKSB8fCAwKSAqIChpc1BlcmNlbnQgPyAoaSA8IDAgPyByZWNlbnQgOiBwZXJjZW50QW5pbWF0aW9uKS50b3RhbER1cmF0aW9uKCkgLyAxMDAgOiAxKTtcbiAgICB9XG5cbiAgICBpZiAoaSA8IDApIHtcbiAgICAgIHBvc2l0aW9uIGluIGxhYmVscyB8fCAobGFiZWxzW3Bvc2l0aW9uXSA9IGNsaXBwZWREdXJhdGlvbik7XG4gICAgICByZXR1cm4gbGFiZWxzW3Bvc2l0aW9uXTtcbiAgICB9XG5cbiAgICBvZmZzZXQgPSBwYXJzZUZsb2F0KHBvc2l0aW9uLmNoYXJBdChpIC0gMSkgKyBwb3NpdGlvbi5zdWJzdHIoaSArIDEpKTtcblxuICAgIGlmIChpc1BlcmNlbnQgJiYgcGVyY2VudEFuaW1hdGlvbikge1xuICAgICAgb2Zmc2V0ID0gb2Zmc2V0IC8gMTAwICogKF9pc0FycmF5KHBlcmNlbnRBbmltYXRpb24pID8gcGVyY2VudEFuaW1hdGlvblswXSA6IHBlcmNlbnRBbmltYXRpb24pLnRvdGFsRHVyYXRpb24oKTtcbiAgICB9XG5cbiAgICByZXR1cm4gaSA+IDEgPyBfcGFyc2VQb3NpdGlvbihhbmltYXRpb24sIHBvc2l0aW9uLnN1YnN0cigwLCBpIC0gMSksIHBlcmNlbnRBbmltYXRpb24pICsgb2Zmc2V0IDogY2xpcHBlZER1cmF0aW9uICsgb2Zmc2V0O1xuICB9XG5cbiAgcmV0dXJuIHBvc2l0aW9uID09IG51bGwgPyBjbGlwcGVkRHVyYXRpb24gOiArcG9zaXRpb247XG59LFxuICAgIF9jcmVhdGVUd2VlblR5cGUgPSBmdW5jdGlvbiBfY3JlYXRlVHdlZW5UeXBlKHR5cGUsIHBhcmFtcywgdGltZWxpbmUpIHtcbiAgdmFyIGlzTGVnYWN5ID0gX2lzTnVtYmVyKHBhcmFtc1sxXSksXG4gICAgICB2YXJzSW5kZXggPSAoaXNMZWdhY3kgPyAyIDogMSkgKyAodHlwZSA8IDIgPyAwIDogMSksXG4gICAgICB2YXJzID0gcGFyYW1zW3ZhcnNJbmRleF0sXG4gICAgICBpclZhcnMsXG4gICAgICBwYXJlbnQ7XG5cbiAgaXNMZWdhY3kgJiYgKHZhcnMuZHVyYXRpb24gPSBwYXJhbXNbMV0pO1xuICB2YXJzLnBhcmVudCA9IHRpbWVsaW5lO1xuXG4gIGlmICh0eXBlKSB7XG4gICAgaXJWYXJzID0gdmFycztcbiAgICBwYXJlbnQgPSB0aW1lbGluZTtcblxuICAgIHdoaWxlIChwYXJlbnQgJiYgIShcImltbWVkaWF0ZVJlbmRlclwiIGluIGlyVmFycykpIHtcbiAgICAgIC8vIGluaGVyaXRhbmNlIGhhc24ndCBoYXBwZW5lZCB5ZXQsIGJ1dCBzb21lb25lIG1heSBoYXZlIHNldCBhIGRlZmF1bHQgaW4gYW4gYW5jZXN0b3IgdGltZWxpbmUuIFdlIGNvdWxkIGRvIHZhcnMuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UoX2luaGVyaXREZWZhdWx0cyh2YXJzKS5pbW1lZGlhdGVSZW5kZXIpIGJ1dCB0aGF0J2QgZXhhY3QgYSBzbGlnaHQgcGVyZm9ybWFuY2UgcGVuYWx0eSBiZWNhdXNlIF9pbmhlcml0RGVmYXVsdHMoKSBhbHNvIHJ1bnMgaW4gdGhlIFR3ZWVuIGNvbnN0cnVjdG9yLiBXZSdyZSBwYXlpbmcgYSBzbWFsbCBrYiBwcmljZSBoZXJlIHRvIGdhaW4gc3BlZWQuXG4gICAgICBpclZhcnMgPSBwYXJlbnQudmFycy5kZWZhdWx0cyB8fCB7fTtcbiAgICAgIHBhcmVudCA9IF9pc05vdEZhbHNlKHBhcmVudC52YXJzLmluaGVyaXQpICYmIHBhcmVudC5wYXJlbnQ7XG4gICAgfVxuXG4gICAgdmFycy5pbW1lZGlhdGVSZW5kZXIgPSBfaXNOb3RGYWxzZShpclZhcnMuaW1tZWRpYXRlUmVuZGVyKTtcbiAgICB0eXBlIDwgMiA/IHZhcnMucnVuQmFja3dhcmRzID0gMSA6IHZhcnMuc3RhcnRBdCA9IHBhcmFtc1t2YXJzSW5kZXggLSAxXTsgLy8gXCJmcm9tXCIgdmFyc1xuICB9XG5cbiAgcmV0dXJuIG5ldyBUd2VlbihwYXJhbXNbMF0sIHZhcnMsIHBhcmFtc1t2YXJzSW5kZXggKyAxXSk7XG59LFxuICAgIF9jb25kaXRpb25hbFJldHVybiA9IGZ1bmN0aW9uIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuYykge1xuICByZXR1cm4gdmFsdWUgfHwgdmFsdWUgPT09IDAgPyBmdW5jKHZhbHVlKSA6IGZ1bmM7XG59LFxuICAgIF9jbGFtcCA9IGZ1bmN0aW9uIF9jbGFtcChtaW4sIG1heCwgdmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlIDwgbWluID8gbWluIDogdmFsdWUgPiBtYXggPyBtYXggOiB2YWx1ZTtcbn0sXG4gICAgZ2V0VW5pdCA9IGZ1bmN0aW9uIGdldFVuaXQodmFsdWUsIHYpIHtcbiAgcmV0dXJuICFfaXNTdHJpbmcodmFsdWUpIHx8ICEodiA9IF91bml0RXhwLmV4ZWModmFsdWUpKSA/IFwiXCIgOiB2WzFdO1xufSxcbiAgICAvLyBub3RlOiBwcm90ZWN0IGFnYWluc3QgcGFkZGVkIG51bWJlcnMgYXMgc3RyaW5ncywgbGlrZSBcIjEwMC4xMDBcIi4gVGhhdCBzaG91bGRuJ3QgcmV0dXJuIFwiMDBcIiBhcyB0aGUgdW5pdC4gSWYgaXQncyBudW1lcmljLCByZXR1cm4gbm8gdW5pdC5cbmNsYW1wID0gZnVuY3Rpb24gY2xhbXAobWluLCBtYXgsIHZhbHVlKSB7XG4gIHJldHVybiBfY29uZGl0aW9uYWxSZXR1cm4odmFsdWUsIGZ1bmN0aW9uICh2KSB7XG4gICAgcmV0dXJuIF9jbGFtcChtaW4sIG1heCwgdik7XG4gIH0pO1xufSxcbiAgICBfc2xpY2UgPSBbXS5zbGljZSxcbiAgICBfaXNBcnJheUxpa2UgPSBmdW5jdGlvbiBfaXNBcnJheUxpa2UodmFsdWUsIG5vbkVtcHR5KSB7XG4gIHJldHVybiB2YWx1ZSAmJiBfaXNPYmplY3QodmFsdWUpICYmIFwibGVuZ3RoXCIgaW4gdmFsdWUgJiYgKCFub25FbXB0eSAmJiAhdmFsdWUubGVuZ3RoIHx8IHZhbHVlLmxlbmd0aCAtIDEgaW4gdmFsdWUgJiYgX2lzT2JqZWN0KHZhbHVlWzBdKSkgJiYgIXZhbHVlLm5vZGVUeXBlICYmIHZhbHVlICE9PSBfd2luO1xufSxcbiAgICBfZmxhdHRlbiA9IGZ1bmN0aW9uIF9mbGF0dGVuKGFyLCBsZWF2ZVN0cmluZ3MsIGFjY3VtdWxhdG9yKSB7XG4gIGlmIChhY2N1bXVsYXRvciA9PT0gdm9pZCAwKSB7XG4gICAgYWNjdW11bGF0b3IgPSBbXTtcbiAgfVxuXG4gIHJldHVybiBhci5mb3JFYWNoKGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHZhciBfYWNjdW11bGF0b3I7XG5cbiAgICByZXR1cm4gX2lzU3RyaW5nKHZhbHVlKSAmJiAhbGVhdmVTdHJpbmdzIHx8IF9pc0FycmF5TGlrZSh2YWx1ZSwgMSkgPyAoX2FjY3VtdWxhdG9yID0gYWNjdW11bGF0b3IpLnB1c2guYXBwbHkoX2FjY3VtdWxhdG9yLCB0b0FycmF5KHZhbHVlKSkgOiBhY2N1bXVsYXRvci5wdXNoKHZhbHVlKTtcbiAgfSkgfHwgYWNjdW11bGF0b3I7XG59LFxuICAgIC8vIHRha2VzIGFueSB2YWx1ZSBhbmQgcmV0dXJucyBhbiBBcnJheS4gSWYgaXQncyBhIHN0cmluZyAoYW5kIGxlYXZlU3RyaW5ncyBpc24ndCB0cnVlKSwgaXQnbGwgdXNlIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoKSBhbmQgY29udmVydCB0aGF0IHRvIGFuIGFycmF5LiBJdCdsbCBhbHNvIGFjY2VwdCBpdGVyYWJsZXMgbGlrZSBqUXVlcnkgb2JqZWN0cy5cbnRvQXJyYXkgPSBmdW5jdGlvbiB0b0FycmF5KHZhbHVlLCBzY29wZSwgbGVhdmVTdHJpbmdzKSB7XG4gIHJldHVybiBfY29udGV4dCAmJiAhc2NvcGUgJiYgX2NvbnRleHQuc2VsZWN0b3IgPyBfY29udGV4dC5zZWxlY3Rvcih2YWx1ZSkgOiBfaXNTdHJpbmcodmFsdWUpICYmICFsZWF2ZVN0cmluZ3MgJiYgKF9jb3JlSW5pdHRlZCB8fCAhX3dha2UoKSkgPyBfc2xpY2UuY2FsbCgoc2NvcGUgfHwgX2RvYykucXVlcnlTZWxlY3RvckFsbCh2YWx1ZSksIDApIDogX2lzQXJyYXkodmFsdWUpID8gX2ZsYXR0ZW4odmFsdWUsIGxlYXZlU3RyaW5ncykgOiBfaXNBcnJheUxpa2UodmFsdWUpID8gX3NsaWNlLmNhbGwodmFsdWUsIDApIDogdmFsdWUgPyBbdmFsdWVdIDogW107XG59LFxuICAgIHNlbGVjdG9yID0gZnVuY3Rpb24gc2VsZWN0b3IodmFsdWUpIHtcbiAgdmFsdWUgPSB0b0FycmF5KHZhbHVlKVswXSB8fCBfd2FybihcIkludmFsaWQgc2NvcGVcIikgfHwge307XG4gIHJldHVybiBmdW5jdGlvbiAodikge1xuICAgIHZhciBlbCA9IHZhbHVlLmN1cnJlbnQgfHwgdmFsdWUubmF0aXZlRWxlbWVudCB8fCB2YWx1ZTtcbiAgICByZXR1cm4gdG9BcnJheSh2LCBlbC5xdWVyeVNlbGVjdG9yQWxsID8gZWwgOiBlbCA9PT0gdmFsdWUgPyBfd2FybihcIkludmFsaWQgc2NvcGVcIikgfHwgX2RvYy5jcmVhdGVFbGVtZW50KFwiZGl2XCIpIDogdmFsdWUpO1xuICB9O1xufSxcbiAgICBzaHVmZmxlID0gZnVuY3Rpb24gc2h1ZmZsZShhKSB7XG4gIHJldHVybiBhLnNvcnQoZnVuY3Rpb24gKCkge1xuICAgIHJldHVybiAuNSAtIE1hdGgucmFuZG9tKCk7XG4gIH0pO1xufSxcbiAgICAvLyBhbHRlcm5hdGl2ZSB0aGF0J3MgYSBiaXQgZmFzdGVyIGFuZCBtb3JlIHJlbGlhYmx5IGRpdmVyc2UgYnV0IGJpZ2dlcjogICBmb3IgKGxldCBqLCB2LCBpID0gYS5sZW5ndGg7IGk7IGogPSAoTWF0aC5yYW5kb20oKSAqIGkpIHwgMCwgdiA9IGFbLS1pXSwgYVtpXSA9IGFbal0sIGFbal0gPSB2KTsgcmV0dXJuIGE7XG4vLyBmb3IgZGlzdHJpYnV0aW5nIHZhbHVlcyBhY3Jvc3MgYW4gQXJyYXkuIENhbiBhY2NlcHQgYSBudW1iZXIsIGEgZnVuY3Rpb24gb3IgKG1vc3QgY29tbW9ubHkpIGFuIG9iamVjdCB3aGljaCBjYW4gY29udGFpbiB0aGUgZm9sbG93aW5nIHByb3BlcnRpZXM6IHtiYXNlLCBhbW91bnQsIGZyb20sIGVhc2UsIGdyaWQsIGF4aXMsIGxlbmd0aCwgZWFjaH0uIFJldHVybnMgYSBmdW5jdGlvbiB0aGF0IGV4cGVjdHMgdGhlIGZvbGxvd2luZyBwYXJhbWV0ZXJzOiBpbmRleCwgdGFyZ2V0LCBhcnJheS5cbmRpc3RyaWJ1dGUgPSBmdW5jdGlvbiBkaXN0cmlidXRlKHYpIHtcbiAgaWYgKF9pc0Z1bmN0aW9uKHYpKSB7XG4gICAgcmV0dXJuIHY7XG4gIH1cblxuICB2YXIgdmFycyA9IF9pc09iamVjdCh2KSA/IHYgOiB7XG4gICAgZWFjaDogdlxuICB9LFxuICAgICAgLy9uOjEgaXMganVzdCB0byBpbmRpY2F0ZSB2IHdhcyBhIG51bWJlcjsgd2UgbGV2ZXJhZ2UgdGhhdCBsYXRlciB0byBzZXQgdiBhY2NvcmRpbmcgdG8gdGhlIGxlbmd0aCB3ZSBnZXQuIElmIGEgbnVtYmVyIGlzIHBhc3NlZCBpbiwgd2UgdHJlYXQgaXQgbGlrZSB0aGUgb2xkIHN0YWdnZXIgdmFsdWUgd2hlcmUgMC4xLCBmb3IgZXhhbXBsZSwgd291bGQgbWVhbiB0aGF0IHRoaW5ncyB3b3VsZCBiZSBkaXN0cmlidXRlZCB3aXRoIDAuMSBiZXR3ZWVuIGVhY2ggZWxlbWVudCBpbiB0aGUgYXJyYXkgcmF0aGVyIHRoYW4gYSB0b3RhbCBcImFtb3VudFwiIHRoYXQncyBjaHVua2VkIG91dCBhbW9uZyB0aGVtIGFsbC5cbiAgZWFzZSA9IF9wYXJzZUVhc2UodmFycy5lYXNlKSxcbiAgICAgIGZyb20gPSB2YXJzLmZyb20gfHwgMCxcbiAgICAgIGJhc2UgPSBwYXJzZUZsb2F0KHZhcnMuYmFzZSkgfHwgMCxcbiAgICAgIGNhY2hlID0ge30sXG4gICAgICBpc0RlY2ltYWwgPSBmcm9tID4gMCAmJiBmcm9tIDwgMSxcbiAgICAgIHJhdGlvcyA9IGlzTmFOKGZyb20pIHx8IGlzRGVjaW1hbCxcbiAgICAgIGF4aXMgPSB2YXJzLmF4aXMsXG4gICAgICByYXRpb1ggPSBmcm9tLFxuICAgICAgcmF0aW9ZID0gZnJvbTtcblxuICBpZiAoX2lzU3RyaW5nKGZyb20pKSB7XG4gICAgcmF0aW9YID0gcmF0aW9ZID0ge1xuICAgICAgY2VudGVyOiAuNSxcbiAgICAgIGVkZ2VzOiAuNSxcbiAgICAgIGVuZDogMVxuICAgIH1bZnJvbV0gfHwgMDtcbiAgfSBlbHNlIGlmICghaXNEZWNpbWFsICYmIHJhdGlvcykge1xuICAgIHJhdGlvWCA9IGZyb21bMF07XG4gICAgcmF0aW9ZID0gZnJvbVsxXTtcbiAgfVxuXG4gIHJldHVybiBmdW5jdGlvbiAoaSwgdGFyZ2V0LCBhKSB7XG4gICAgdmFyIGwgPSAoYSB8fCB2YXJzKS5sZW5ndGgsXG4gICAgICAgIGRpc3RhbmNlcyA9IGNhY2hlW2xdLFxuICAgICAgICBvcmlnaW5YLFxuICAgICAgICBvcmlnaW5ZLFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICBkLFxuICAgICAgICBqLFxuICAgICAgICBtYXgsXG4gICAgICAgIG1pbixcbiAgICAgICAgd3JhcEF0O1xuXG4gICAgaWYgKCFkaXN0YW5jZXMpIHtcbiAgICAgIHdyYXBBdCA9IHZhcnMuZ3JpZCA9PT0gXCJhdXRvXCIgPyAwIDogKHZhcnMuZ3JpZCB8fCBbMSwgX2JpZ051bV0pWzFdO1xuXG4gICAgICBpZiAoIXdyYXBBdCkge1xuICAgICAgICBtYXggPSAtX2JpZ051bTtcblxuICAgICAgICB3aGlsZSAobWF4IDwgKG1heCA9IGFbd3JhcEF0KytdLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmxlZnQpICYmIHdyYXBBdCA8IGwpIHt9XG5cbiAgICAgICAgd3JhcEF0IDwgbCAmJiB3cmFwQXQtLTtcbiAgICAgIH1cblxuICAgICAgZGlzdGFuY2VzID0gY2FjaGVbbF0gPSBbXTtcbiAgICAgIG9yaWdpblggPSByYXRpb3MgPyBNYXRoLm1pbih3cmFwQXQsIGwpICogcmF0aW9YIC0gLjUgOiBmcm9tICUgd3JhcEF0O1xuICAgICAgb3JpZ2luWSA9IHdyYXBBdCA9PT0gX2JpZ051bSA/IDAgOiByYXRpb3MgPyBsICogcmF0aW9ZIC8gd3JhcEF0IC0gLjUgOiBmcm9tIC8gd3JhcEF0IHwgMDtcbiAgICAgIG1heCA9IDA7XG4gICAgICBtaW4gPSBfYmlnTnVtO1xuXG4gICAgICBmb3IgKGogPSAwOyBqIDwgbDsgaisrKSB7XG4gICAgICAgIHggPSBqICUgd3JhcEF0IC0gb3JpZ2luWDtcbiAgICAgICAgeSA9IG9yaWdpblkgLSAoaiAvIHdyYXBBdCB8IDApO1xuICAgICAgICBkaXN0YW5jZXNbal0gPSBkID0gIWF4aXMgPyBfc3FydCh4ICogeCArIHkgKiB5KSA6IE1hdGguYWJzKGF4aXMgPT09IFwieVwiID8geSA6IHgpO1xuICAgICAgICBkID4gbWF4ICYmIChtYXggPSBkKTtcbiAgICAgICAgZCA8IG1pbiAmJiAobWluID0gZCk7XG4gICAgICB9XG5cbiAgICAgIGZyb20gPT09IFwicmFuZG9tXCIgJiYgc2h1ZmZsZShkaXN0YW5jZXMpO1xuICAgICAgZGlzdGFuY2VzLm1heCA9IG1heCAtIG1pbjtcbiAgICAgIGRpc3RhbmNlcy5taW4gPSBtaW47XG4gICAgICBkaXN0YW5jZXMudiA9IGwgPSAocGFyc2VGbG9hdCh2YXJzLmFtb3VudCkgfHwgcGFyc2VGbG9hdCh2YXJzLmVhY2gpICogKHdyYXBBdCA+IGwgPyBsIC0gMSA6ICFheGlzID8gTWF0aC5tYXgod3JhcEF0LCBsIC8gd3JhcEF0KSA6IGF4aXMgPT09IFwieVwiID8gbCAvIHdyYXBBdCA6IHdyYXBBdCkgfHwgMCkgKiAoZnJvbSA9PT0gXCJlZGdlc1wiID8gLTEgOiAxKTtcbiAgICAgIGRpc3RhbmNlcy5iID0gbCA8IDAgPyBiYXNlIC0gbCA6IGJhc2U7XG4gICAgICBkaXN0YW5jZXMudSA9IGdldFVuaXQodmFycy5hbW91bnQgfHwgdmFycy5lYWNoKSB8fCAwOyAvL3VuaXRcblxuICAgICAgZWFzZSA9IGVhc2UgJiYgbCA8IDAgPyBfaW52ZXJ0RWFzZShlYXNlKSA6IGVhc2U7XG4gICAgfVxuXG4gICAgbCA9IChkaXN0YW5jZXNbaV0gLSBkaXN0YW5jZXMubWluKSAvIGRpc3RhbmNlcy5tYXggfHwgMDtcbiAgICByZXR1cm4gX3JvdW5kUHJlY2lzZShkaXN0YW5jZXMuYiArIChlYXNlID8gZWFzZShsKSA6IGwpICogZGlzdGFuY2VzLnYpICsgZGlzdGFuY2VzLnU7IC8vcm91bmQgaW4gb3JkZXIgdG8gd29yayBhcm91bmQgZmxvYXRpbmcgcG9pbnQgZXJyb3JzXG4gIH07XG59LFxuICAgIF9yb3VuZE1vZGlmaWVyID0gZnVuY3Rpb24gX3JvdW5kTW9kaWZpZXIodikge1xuICAvL3Bhc3MgaW4gMC4xIGdldCBhIGZ1bmN0aW9uIHRoYXQnbGwgcm91bmQgdG8gdGhlIG5lYXJlc3QgdGVudGgsIG9yIDUgdG8gcm91bmQgdG8gdGhlIGNsb3Nlc3QgNSwgb3IgMC4wMDEgdG8gdGhlIGNsb3Nlc3QgMTAwMHRoLCBldGMuXG4gIHZhciBwID0gTWF0aC5wb3coMTAsICgodiArIFwiXCIpLnNwbGl0KFwiLlwiKVsxXSB8fCBcIlwiKS5sZW5ndGgpOyAvL3RvIGF2b2lkIGZsb2F0aW5nIHBvaW50IG1hdGggZXJyb3JzIChsaWtlIDI0ICogMC4xID09IDIuNDAwMDAwMDAwMDAwMDAwNCksIHdlIGNob3Agb2ZmIGF0IGEgc3BlY2lmaWMgbnVtYmVyIG9mIGRlY2ltYWwgcGxhY2VzIChtdWNoIGZhc3RlciB0aGFuIHRvRml4ZWQoKSlcblxuICByZXR1cm4gZnVuY3Rpb24gKHJhdykge1xuICAgIHZhciBuID0gX3JvdW5kUHJlY2lzZShNYXRoLnJvdW5kKHBhcnNlRmxvYXQocmF3KSAvIHYpICogdiAqIHApO1xuXG4gICAgcmV0dXJuIChuIC0gbiAlIDEpIC8gcCArIChfaXNOdW1iZXIocmF3KSA/IDAgOiBnZXRVbml0KHJhdykpOyAvLyBuIC0gbiAlIDEgcmVwbGFjZXMgTWF0aC5mbG9vcigpIGluIG9yZGVyIHRvIGhhbmRsZSBuZWdhdGl2ZSB2YWx1ZXMgcHJvcGVybHkuIEZvciBleGFtcGxlLCBNYXRoLmZsb29yKC0xNTAuMDAwMDAwMDAwMDAwMDMpIGlzIDE1MSFcbiAgfTtcbn0sXG4gICAgc25hcCA9IGZ1bmN0aW9uIHNuYXAoc25hcFRvLCB2YWx1ZSkge1xuICB2YXIgaXNBcnJheSA9IF9pc0FycmF5KHNuYXBUbyksXG4gICAgICByYWRpdXMsXG4gICAgICBpczJEO1xuXG4gIGlmICghaXNBcnJheSAmJiBfaXNPYmplY3Qoc25hcFRvKSkge1xuICAgIHJhZGl1cyA9IGlzQXJyYXkgPSBzbmFwVG8ucmFkaXVzIHx8IF9iaWdOdW07XG5cbiAgICBpZiAoc25hcFRvLnZhbHVlcykge1xuICAgICAgc25hcFRvID0gdG9BcnJheShzbmFwVG8udmFsdWVzKTtcblxuICAgICAgaWYgKGlzMkQgPSAhX2lzTnVtYmVyKHNuYXBUb1swXSkpIHtcbiAgICAgICAgcmFkaXVzICo9IHJhZGl1czsgLy9wZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24gc28gd2UgZG9uJ3QgaGF2ZSB0byBNYXRoLnNxcnQoKSBpbiB0aGUgbG9vcC5cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc25hcFRvID0gX3JvdW5kTW9kaWZpZXIoc25hcFRvLmluY3JlbWVudCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgIWlzQXJyYXkgPyBfcm91bmRNb2RpZmllcihzbmFwVG8pIDogX2lzRnVuY3Rpb24oc25hcFRvKSA/IGZ1bmN0aW9uIChyYXcpIHtcbiAgICBpczJEID0gc25hcFRvKHJhdyk7XG4gICAgcmV0dXJuIE1hdGguYWJzKGlzMkQgLSByYXcpIDw9IHJhZGl1cyA/IGlzMkQgOiByYXc7XG4gIH0gOiBmdW5jdGlvbiAocmF3KSB7XG4gICAgdmFyIHggPSBwYXJzZUZsb2F0KGlzMkQgPyByYXcueCA6IHJhdyksXG4gICAgICAgIHkgPSBwYXJzZUZsb2F0KGlzMkQgPyByYXcueSA6IDApLFxuICAgICAgICBtaW4gPSBfYmlnTnVtLFxuICAgICAgICBjbG9zZXN0ID0gMCxcbiAgICAgICAgaSA9IHNuYXBUby5sZW5ndGgsXG4gICAgICAgIGR4LFxuICAgICAgICBkeTtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIGlmIChpczJEKSB7XG4gICAgICAgIGR4ID0gc25hcFRvW2ldLnggLSB4O1xuICAgICAgICBkeSA9IHNuYXBUb1tpXS55IC0geTtcbiAgICAgICAgZHggPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR4ID0gTWF0aC5hYnMoc25hcFRvW2ldIC0geCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChkeCA8IG1pbikge1xuICAgICAgICBtaW4gPSBkeDtcbiAgICAgICAgY2xvc2VzdCA9IGk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY2xvc2VzdCA9ICFyYWRpdXMgfHwgbWluIDw9IHJhZGl1cyA/IHNuYXBUb1tjbG9zZXN0XSA6IHJhdztcbiAgICByZXR1cm4gaXMyRCB8fCBjbG9zZXN0ID09PSByYXcgfHwgX2lzTnVtYmVyKHJhdykgPyBjbG9zZXN0IDogY2xvc2VzdCArIGdldFVuaXQocmF3KTtcbiAgfSk7XG59LFxuICAgIHJhbmRvbSA9IGZ1bmN0aW9uIHJhbmRvbShtaW4sIG1heCwgcm91bmRpbmdJbmNyZW1lbnQsIHJldHVybkZ1bmN0aW9uKSB7XG4gIHJldHVybiBfY29uZGl0aW9uYWxSZXR1cm4oX2lzQXJyYXkobWluKSA/ICFtYXggOiByb3VuZGluZ0luY3JlbWVudCA9PT0gdHJ1ZSA/ICEhKHJvdW5kaW5nSW5jcmVtZW50ID0gMCkgOiAhcmV0dXJuRnVuY3Rpb24sIGZ1bmN0aW9uICgpIHtcbiAgICByZXR1cm4gX2lzQXJyYXkobWluKSA/IG1pblt+fihNYXRoLnJhbmRvbSgpICogbWluLmxlbmd0aCldIDogKHJvdW5kaW5nSW5jcmVtZW50ID0gcm91bmRpbmdJbmNyZW1lbnQgfHwgMWUtNSkgJiYgKHJldHVybkZ1bmN0aW9uID0gcm91bmRpbmdJbmNyZW1lbnQgPCAxID8gTWF0aC5wb3coMTAsIChyb3VuZGluZ0luY3JlbWVudCArIFwiXCIpLmxlbmd0aCAtIDIpIDogMSkgJiYgTWF0aC5mbG9vcihNYXRoLnJvdW5kKChtaW4gLSByb3VuZGluZ0luY3JlbWVudCAvIDIgKyBNYXRoLnJhbmRvbSgpICogKG1heCAtIG1pbiArIHJvdW5kaW5nSW5jcmVtZW50ICogLjk5KSkgLyByb3VuZGluZ0luY3JlbWVudCkgKiByb3VuZGluZ0luY3JlbWVudCAqIHJldHVybkZ1bmN0aW9uKSAvIHJldHVybkZ1bmN0aW9uO1xuICB9KTtcbn0sXG4gICAgcGlwZSA9IGZ1bmN0aW9uIHBpcGUoKSB7XG4gIGZvciAodmFyIF9sZW4gPSBhcmd1bWVudHMubGVuZ3RoLCBmdW5jdGlvbnMgPSBuZXcgQXJyYXkoX2xlbiksIF9rZXkgPSAwOyBfa2V5IDwgX2xlbjsgX2tleSsrKSB7XG4gICAgZnVuY3Rpb25zW19rZXldID0gYXJndW1lbnRzW19rZXldO1xuICB9XG5cbiAgcmV0dXJuIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiBmdW5jdGlvbnMucmVkdWNlKGZ1bmN0aW9uICh2LCBmKSB7XG4gICAgICByZXR1cm4gZih2KTtcbiAgICB9LCB2YWx1ZSk7XG4gIH07XG59LFxuICAgIHVuaXRpemUgPSBmdW5jdGlvbiB1bml0aXplKGZ1bmMsIHVuaXQpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiBmdW5jKHBhcnNlRmxvYXQodmFsdWUpKSArICh1bml0IHx8IGdldFVuaXQodmFsdWUpKTtcbiAgfTtcbn0sXG4gICAgbm9ybWFsaXplID0gZnVuY3Rpb24gbm9ybWFsaXplKG1pbiwgbWF4LCB2YWx1ZSkge1xuICByZXR1cm4gbWFwUmFuZ2UobWluLCBtYXgsIDAsIDEsIHZhbHVlKTtcbn0sXG4gICAgX3dyYXBBcnJheSA9IGZ1bmN0aW9uIF93cmFwQXJyYXkoYSwgd3JhcHBlciwgdmFsdWUpIHtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKGluZGV4KSB7XG4gICAgcmV0dXJuIGFbfn53cmFwcGVyKGluZGV4KV07XG4gIH0pO1xufSxcbiAgICB3cmFwID0gZnVuY3Rpb24gd3JhcChtaW4sIG1heCwgdmFsdWUpIHtcbiAgLy8gTk9URTogd3JhcCgpIENBTk5PVCBiZSBhbiBhcnJvdyBmdW5jdGlvbiEgQSB2ZXJ5IG9kZCBjb21waWxpbmcgYnVnIGNhdXNlcyBwcm9ibGVtcyAodW5yZWxhdGVkIHRvIEdTQVApLlxuICB2YXIgcmFuZ2UgPSBtYXggLSBtaW47XG4gIHJldHVybiBfaXNBcnJheShtaW4pID8gX3dyYXBBcnJheShtaW4sIHdyYXAoMCwgbWluLmxlbmd0aCksIG1heCkgOiBfY29uZGl0aW9uYWxSZXR1cm4odmFsdWUsIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiAocmFuZ2UgKyAodmFsdWUgLSBtaW4pICUgcmFuZ2UpICUgcmFuZ2UgKyBtaW47XG4gIH0pO1xufSxcbiAgICB3cmFwWW95byA9IGZ1bmN0aW9uIHdyYXBZb3lvKG1pbiwgbWF4LCB2YWx1ZSkge1xuICB2YXIgcmFuZ2UgPSBtYXggLSBtaW4sXG4gICAgICB0b3RhbCA9IHJhbmdlICogMjtcbiAgcmV0dXJuIF9pc0FycmF5KG1pbikgPyBfd3JhcEFycmF5KG1pbiwgd3JhcFlveW8oMCwgbWluLmxlbmd0aCAtIDEpLCBtYXgpIDogX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICB2YWx1ZSA9ICh0b3RhbCArICh2YWx1ZSAtIG1pbikgJSB0b3RhbCkgJSB0b3RhbCB8fCAwO1xuICAgIHJldHVybiBtaW4gKyAodmFsdWUgPiByYW5nZSA/IHRvdGFsIC0gdmFsdWUgOiB2YWx1ZSk7XG4gIH0pO1xufSxcbiAgICBfcmVwbGFjZVJhbmRvbSA9IGZ1bmN0aW9uIF9yZXBsYWNlUmFuZG9tKHMpIHtcbiAgcmV0dXJuIHMucmVwbGFjZShfcmFuZG9tRXhwLCBmdW5jdGlvbiAobWF0Y2gpIHtcbiAgICAvL3JlcGxhY2VzIGFsbCBvY2N1cnJlbmNlcyBvZiByYW5kb20oLi4uKSBpbiBhIHN0cmluZyB3aXRoIHRoZSBjYWxjdWxhdGVkIHJhbmRvbSB2YWx1ZS4gY2FuIGJlIGEgcmFuZ2UgbGlrZSByYW5kb20oLTEwMCwgMTAwLCA1KSBvciBhbiBhcnJheSBsaWtlIHJhbmRvbShbMCwgMTAwLCA1MDBdKVxuICAgIHZhciBhckluZGV4ID0gbWF0Y2guaW5kZXhPZihcIltcIikgKyAxLFxuICAgICAgICB2YWx1ZXMgPSBtYXRjaC5zdWJzdHJpbmcoYXJJbmRleCB8fCA3LCBhckluZGV4ID8gbWF0Y2guaW5kZXhPZihcIl1cIikgOiBtYXRjaC5sZW5ndGggLSAxKS5zcGxpdChfY29tbWFEZWxpbUV4cCk7XG4gICAgcmV0dXJuIHJhbmRvbShhckluZGV4ID8gdmFsdWVzIDogK3ZhbHVlc1swXSwgYXJJbmRleCA/IDAgOiArdmFsdWVzWzFdLCArdmFsdWVzWzJdIHx8IDFlLTUpO1xuICB9KTtcbn0sXG4gICAgbWFwUmFuZ2UgPSBmdW5jdGlvbiBtYXBSYW5nZShpbk1pbiwgaW5NYXgsIG91dE1pbiwgb3V0TWF4LCB2YWx1ZSkge1xuICB2YXIgaW5SYW5nZSA9IGluTWF4IC0gaW5NaW4sXG4gICAgICBvdXRSYW5nZSA9IG91dE1heCAtIG91dE1pbjtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgcmV0dXJuIG91dE1pbiArICgodmFsdWUgLSBpbk1pbikgLyBpblJhbmdlICogb3V0UmFuZ2UgfHwgMCk7XG4gIH0pO1xufSxcbiAgICBpbnRlcnBvbGF0ZSA9IGZ1bmN0aW9uIGludGVycG9sYXRlKHN0YXJ0LCBlbmQsIHByb2dyZXNzLCBtdXRhdGUpIHtcbiAgdmFyIGZ1bmMgPSBpc05hTihzdGFydCArIGVuZCkgPyAwIDogZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gKDEgLSBwKSAqIHN0YXJ0ICsgcCAqIGVuZDtcbiAgfTtcblxuICBpZiAoIWZ1bmMpIHtcbiAgICB2YXIgaXNTdHJpbmcgPSBfaXNTdHJpbmcoc3RhcnQpLFxuICAgICAgICBtYXN0ZXIgPSB7fSxcbiAgICAgICAgcCxcbiAgICAgICAgaSxcbiAgICAgICAgaW50ZXJwb2xhdG9ycyxcbiAgICAgICAgbCxcbiAgICAgICAgaWw7XG5cbiAgICBwcm9ncmVzcyA9PT0gdHJ1ZSAmJiAobXV0YXRlID0gMSkgJiYgKHByb2dyZXNzID0gbnVsbCk7XG5cbiAgICBpZiAoaXNTdHJpbmcpIHtcbiAgICAgIHN0YXJ0ID0ge1xuICAgICAgICBwOiBzdGFydFxuICAgICAgfTtcbiAgICAgIGVuZCA9IHtcbiAgICAgICAgcDogZW5kXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoX2lzQXJyYXkoc3RhcnQpICYmICFfaXNBcnJheShlbmQpKSB7XG4gICAgICBpbnRlcnBvbGF0b3JzID0gW107XG4gICAgICBsID0gc3RhcnQubGVuZ3RoO1xuICAgICAgaWwgPSBsIC0gMjtcblxuICAgICAgZm9yIChpID0gMTsgaSA8IGw7IGkrKykge1xuICAgICAgICBpbnRlcnBvbGF0b3JzLnB1c2goaW50ZXJwb2xhdGUoc3RhcnRbaSAtIDFdLCBzdGFydFtpXSkpOyAvL2J1aWxkIHRoZSBpbnRlcnBvbGF0b3JzIHVwIGZyb250IGFzIGEgcGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uIHNvIHRoYXQgd2hlbiB0aGUgZnVuY3Rpb24gaXMgY2FsbGVkIG1hbnkgdGltZXMsIGl0IGNhbiBqdXN0IHJldXNlIHRoZW0uXG4gICAgICB9XG5cbiAgICAgIGwtLTtcblxuICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmMocCkge1xuICAgICAgICBwICo9IGw7XG4gICAgICAgIHZhciBpID0gTWF0aC5taW4oaWwsIH5+cCk7XG4gICAgICAgIHJldHVybiBpbnRlcnBvbGF0b3JzW2ldKHAgLSBpKTtcbiAgICAgIH07XG5cbiAgICAgIHByb2dyZXNzID0gZW5kO1xuICAgIH0gZWxzZSBpZiAoIW11dGF0ZSkge1xuICAgICAgc3RhcnQgPSBfbWVyZ2UoX2lzQXJyYXkoc3RhcnQpID8gW10gOiB7fSwgc3RhcnQpO1xuICAgIH1cblxuICAgIGlmICghaW50ZXJwb2xhdG9ycykge1xuICAgICAgZm9yIChwIGluIGVuZCkge1xuICAgICAgICBfYWRkUHJvcFR3ZWVuLmNhbGwobWFzdGVyLCBzdGFydCwgcCwgXCJnZXRcIiwgZW5kW3BdKTtcbiAgICAgIH1cblxuICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmMocCkge1xuICAgICAgICByZXR1cm4gX3JlbmRlclByb3BUd2VlbnMocCwgbWFzdGVyKSB8fCAoaXNTdHJpbmcgPyBzdGFydC5wIDogc3RhcnQpO1xuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gX2NvbmRpdGlvbmFsUmV0dXJuKHByb2dyZXNzLCBmdW5jKTtcbn0sXG4gICAgX2dldExhYmVsSW5EaXJlY3Rpb24gPSBmdW5jdGlvbiBfZ2V0TGFiZWxJbkRpcmVjdGlvbih0aW1lbGluZSwgZnJvbVRpbWUsIGJhY2t3YXJkKSB7XG4gIC8vdXNlZCBmb3IgbmV4dExhYmVsKCkgYW5kIHByZXZpb3VzTGFiZWwoKVxuICB2YXIgbGFiZWxzID0gdGltZWxpbmUubGFiZWxzLFxuICAgICAgbWluID0gX2JpZ051bSxcbiAgICAgIHAsXG4gICAgICBkaXN0YW5jZSxcbiAgICAgIGxhYmVsO1xuXG4gIGZvciAocCBpbiBsYWJlbHMpIHtcbiAgICBkaXN0YW5jZSA9IGxhYmVsc1twXSAtIGZyb21UaW1lO1xuXG4gICAgaWYgKGRpc3RhbmNlIDwgMCA9PT0gISFiYWNrd2FyZCAmJiBkaXN0YW5jZSAmJiBtaW4gPiAoZGlzdGFuY2UgPSBNYXRoLmFicyhkaXN0YW5jZSkpKSB7XG4gICAgICBsYWJlbCA9IHA7XG4gICAgICBtaW4gPSBkaXN0YW5jZTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gbGFiZWw7XG59LFxuICAgIF9jYWxsYmFjayA9IGZ1bmN0aW9uIF9jYWxsYmFjayhhbmltYXRpb24sIHR5cGUsIGV4ZWN1dGVMYXp5Rmlyc3QpIHtcbiAgdmFyIHYgPSBhbmltYXRpb24udmFycyxcbiAgICAgIGNhbGxiYWNrID0gdlt0eXBlXSxcbiAgICAgIHByZXZDb250ZXh0ID0gX2NvbnRleHQsXG4gICAgICBjb250ZXh0ID0gYW5pbWF0aW9uLl9jdHgsXG4gICAgICBwYXJhbXMsXG4gICAgICBzY29wZSxcbiAgICAgIHJlc3VsdDtcblxuICBpZiAoIWNhbGxiYWNrKSB7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgcGFyYW1zID0gdlt0eXBlICsgXCJQYXJhbXNcIl07XG4gIHNjb3BlID0gdi5jYWxsYmFja1Njb3BlIHx8IGFuaW1hdGlvbjtcbiAgZXhlY3V0ZUxhenlGaXJzdCAmJiBfbGF6eVR3ZWVucy5sZW5ndGggJiYgX2xhenlSZW5kZXIoKTsgLy9pbiBjYXNlIHJlbmRlcmluZyBjYXVzZWQgYW55IHR3ZWVucyB0byBsYXp5LWluaXQsIHdlIHNob3VsZCByZW5kZXIgdGhlbSBiZWNhdXNlIHR5cGljYWxseSB3aGVuIGEgdGltZWxpbmUgZmluaXNoZXMsIHVzZXJzIGV4cGVjdCB0aGluZ3MgdG8gaGF2ZSByZW5kZXJlZCBmdWxseS4gSW1hZ2luZSBhbiBvblVwZGF0ZSBvbiBhIHRpbWVsaW5lIHRoYXQgcmVwb3J0cy9jaGVja3MgdHdlZW5lZCB2YWx1ZXMuXG5cbiAgY29udGV4dCAmJiAoX2NvbnRleHQgPSBjb250ZXh0KTtcbiAgcmVzdWx0ID0gcGFyYW1zID8gY2FsbGJhY2suYXBwbHkoc2NvcGUsIHBhcmFtcykgOiBjYWxsYmFjay5jYWxsKHNjb3BlKTtcbiAgX2NvbnRleHQgPSBwcmV2Q29udGV4dDtcbiAgcmV0dXJuIHJlc3VsdDtcbn0sXG4gICAgX2ludGVycnVwdCA9IGZ1bmN0aW9uIF9pbnRlcnJ1cHQoYW5pbWF0aW9uKSB7XG4gIF9yZW1vdmVGcm9tUGFyZW50KGFuaW1hdGlvbik7XG5cbiAgYW5pbWF0aW9uLnNjcm9sbFRyaWdnZXIgJiYgYW5pbWF0aW9uLnNjcm9sbFRyaWdnZXIua2lsbCghIV9yZXZlcnRpbmcpO1xuICBhbmltYXRpb24ucHJvZ3Jlc3MoKSA8IDEgJiYgX2NhbGxiYWNrKGFuaW1hdGlvbiwgXCJvbkludGVycnVwdFwiKTtcbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX3F1aWNrVHdlZW4sXG4gICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUgPSBbXSxcbiAgICBfY3JlYXRlUGx1Z2luID0gZnVuY3Rpb24gX2NyZWF0ZVBsdWdpbihjb25maWcpIHtcbiAgaWYgKCFjb25maWcpIHJldHVybjtcbiAgY29uZmlnID0gIWNvbmZpZy5uYW1lICYmIGNvbmZpZ1tcImRlZmF1bHRcIl0gfHwgY29uZmlnOyAvLyBVTUQgcGFja2FnaW5nIHdyYXBzIHRoaW5ncyBvZGRseSwgc28gZm9yIGV4YW1wbGUgTW90aW9uUGF0aEhlbHBlciBiZWNvbWVzIHtNb3Rpb25QYXRoSGVscGVyOk1vdGlvblBhdGhIZWxwZXIsIGRlZmF1bHQ6TW90aW9uUGF0aEhlbHBlcn0uXG5cbiAgaWYgKF93aW5kb3dFeGlzdHMoKSB8fCBjb25maWcuaGVhZGxlc3MpIHtcbiAgICAvLyBlZGdlIGNhc2U6IHNvbWUgYnVpbGQgdG9vbHMgbWF5IHBhc3MgaW4gYSBudWxsL3VuZGVmaW5lZCB2YWx1ZVxuICAgIHZhciBuYW1lID0gY29uZmlnLm5hbWUsXG4gICAgICAgIGlzRnVuYyA9IF9pc0Z1bmN0aW9uKGNvbmZpZyksXG4gICAgICAgIFBsdWdpbiA9IG5hbWUgJiYgIWlzRnVuYyAmJiBjb25maWcuaW5pdCA/IGZ1bmN0aW9uICgpIHtcbiAgICAgIHRoaXMuX3Byb3BzID0gW107XG4gICAgfSA6IGNvbmZpZyxcbiAgICAgICAgLy9pbiBjYXNlIHNvbWVvbmUgcGFzc2VzIGluIGFuIG9iamVjdCB0aGF0J3Mgbm90IGEgcGx1Z2luLCBsaWtlIEN1c3RvbUVhc2VcbiAgICBpbnN0YW5jZURlZmF1bHRzID0ge1xuICAgICAgaW5pdDogX2VtcHR5RnVuYyxcbiAgICAgIHJlbmRlcjogX3JlbmRlclByb3BUd2VlbnMsXG4gICAgICBhZGQ6IF9hZGRQcm9wVHdlZW4sXG4gICAgICBraWxsOiBfa2lsbFByb3BUd2VlbnNPZixcbiAgICAgIG1vZGlmaWVyOiBfYWRkUGx1Z2luTW9kaWZpZXIsXG4gICAgICByYXdWYXJzOiAwXG4gICAgfSxcbiAgICAgICAgc3RhdGljcyA9IHtcbiAgICAgIHRhcmdldFRlc3Q6IDAsXG4gICAgICBnZXQ6IDAsXG4gICAgICBnZXRTZXR0ZXI6IF9nZXRTZXR0ZXIsXG4gICAgICBhbGlhc2VzOiB7fSxcbiAgICAgIHJlZ2lzdGVyOiAwXG4gICAgfTtcblxuICAgIF93YWtlKCk7XG5cbiAgICBpZiAoY29uZmlnICE9PSBQbHVnaW4pIHtcbiAgICAgIGlmIChfcGx1Z2luc1tuYW1lXSkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIF9zZXREZWZhdWx0cyhQbHVnaW4sIF9zZXREZWZhdWx0cyhfY29weUV4Y2x1ZGluZyhjb25maWcsIGluc3RhbmNlRGVmYXVsdHMpLCBzdGF0aWNzKSk7IC8vc3RhdGljIG1ldGhvZHNcblxuXG4gICAgICBfbWVyZ2UoUGx1Z2luLnByb3RvdHlwZSwgX21lcmdlKGluc3RhbmNlRGVmYXVsdHMsIF9jb3B5RXhjbHVkaW5nKGNvbmZpZywgc3RhdGljcykpKTsgLy9pbnN0YW5jZSBtZXRob2RzXG5cblxuICAgICAgX3BsdWdpbnNbUGx1Z2luLnByb3AgPSBuYW1lXSA9IFBsdWdpbjtcblxuICAgICAgaWYgKGNvbmZpZy50YXJnZXRUZXN0KSB7XG4gICAgICAgIF9oYXJuZXNzUGx1Z2lucy5wdXNoKFBsdWdpbik7XG5cbiAgICAgICAgX3Jlc2VydmVkUHJvcHNbbmFtZV0gPSAxO1xuICAgICAgfVxuXG4gICAgICBuYW1lID0gKG5hbWUgPT09IFwiY3NzXCIgPyBcIkNTU1wiIDogbmFtZS5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIG5hbWUuc3Vic3RyKDEpKSArIFwiUGx1Z2luXCI7IC8vZm9yIHRoZSBnbG9iYWwgbmFtZS4gXCJtb3Rpb25QYXRoXCIgc2hvdWxkIGJlY29tZSBNb3Rpb25QYXRoUGx1Z2luXG4gICAgfVxuXG4gICAgX2FkZEdsb2JhbChuYW1lLCBQbHVnaW4pO1xuXG4gICAgY29uZmlnLnJlZ2lzdGVyICYmIGNvbmZpZy5yZWdpc3Rlcihnc2FwLCBQbHVnaW4sIFByb3BUd2Vlbik7XG4gIH0gZWxzZSB7XG4gICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUucHVzaChjb25maWcpO1xuICB9XG59LFxuXG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIENPTE9SU1xuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXzI1NSA9IDI1NSxcbiAgICBfY29sb3JMb29rdXAgPSB7XG4gIGFxdWE6IFswLCBfMjU1LCBfMjU1XSxcbiAgbGltZTogWzAsIF8yNTUsIDBdLFxuICBzaWx2ZXI6IFsxOTIsIDE5MiwgMTkyXSxcbiAgYmxhY2s6IFswLCAwLCAwXSxcbiAgbWFyb29uOiBbMTI4LCAwLCAwXSxcbiAgdGVhbDogWzAsIDEyOCwgMTI4XSxcbiAgYmx1ZTogWzAsIDAsIF8yNTVdLFxuICBuYXZ5OiBbMCwgMCwgMTI4XSxcbiAgd2hpdGU6IFtfMjU1LCBfMjU1LCBfMjU1XSxcbiAgb2xpdmU6IFsxMjgsIDEyOCwgMF0sXG4gIHllbGxvdzogW18yNTUsIF8yNTUsIDBdLFxuICBvcmFuZ2U6IFtfMjU1LCAxNjUsIDBdLFxuICBncmF5OiBbMTI4LCAxMjgsIDEyOF0sXG4gIHB1cnBsZTogWzEyOCwgMCwgMTI4XSxcbiAgZ3JlZW46IFswLCAxMjgsIDBdLFxuICByZWQ6IFtfMjU1LCAwLCAwXSxcbiAgcGluazogW18yNTUsIDE5MiwgMjAzXSxcbiAgY3lhbjogWzAsIF8yNTUsIF8yNTVdLFxuICB0cmFuc3BhcmVudDogW18yNTUsIF8yNTUsIF8yNTUsIDBdXG59LFxuICAgIC8vIHBvc3NpYmxlIGZ1dHVyZSBpZGVhIHRvIHJlcGxhY2UgdGhlIGhhcmQtY29kZWQgY29sb3IgbmFtZSB2YWx1ZXMgLSBwdXQgdGhpcyBpbiB0aGUgdGlja2VyLndha2UoKSB3aGVyZSB3ZSBzZXQgdGhlIF9kb2M6XG4vLyBsZXQgY3R4ID0gX2RvYy5jcmVhdGVFbGVtZW50KFwiY2FudmFzXCIpLmdldENvbnRleHQoXCIyZFwiKTtcbi8vIF9mb3JFYWNoTmFtZShcImFxdWEsbGltZSxzaWx2ZXIsYmxhY2ssbWFyb29uLHRlYWwsYmx1ZSxuYXZ5LHdoaXRlLG9saXZlLHllbGxvdyxvcmFuZ2UsZ3JheSxwdXJwbGUsZ3JlZW4scmVkLHBpbmssY3lhblwiLCBjb2xvciA9PiB7Y3R4LmZpbGxTdHlsZSA9IGNvbG9yOyBfY29sb3JMb29rdXBbY29sb3JdID0gc3BsaXRDb2xvcihjdHguZmlsbFN0eWxlKX0pO1xuX2h1ZSA9IGZ1bmN0aW9uIF9odWUoaCwgbTEsIG0yKSB7XG4gIGggKz0gaCA8IDAgPyAxIDogaCA+IDEgPyAtMSA6IDA7XG4gIHJldHVybiAoaCAqIDYgPCAxID8gbTEgKyAobTIgLSBtMSkgKiBoICogNiA6IGggPCAuNSA/IG0yIDogaCAqIDMgPCAyID8gbTEgKyAobTIgLSBtMSkgKiAoMiAvIDMgLSBoKSAqIDYgOiBtMSkgKiBfMjU1ICsgLjUgfCAwO1xufSxcbiAgICBzcGxpdENvbG9yID0gZnVuY3Rpb24gc3BsaXRDb2xvcih2LCB0b0hTTCwgZm9yY2VBbHBoYSkge1xuICB2YXIgYSA9ICF2ID8gX2NvbG9yTG9va3VwLmJsYWNrIDogX2lzTnVtYmVyKHYpID8gW3YgPj4gMTYsIHYgPj4gOCAmIF8yNTUsIHYgJiBfMjU1XSA6IDAsXG4gICAgICByLFxuICAgICAgZyxcbiAgICAgIGIsXG4gICAgICBoLFxuICAgICAgcyxcbiAgICAgIGwsXG4gICAgICBtYXgsXG4gICAgICBtaW4sXG4gICAgICBkLFxuICAgICAgd2FzSFNMO1xuXG4gIGlmICghYSkge1xuICAgIGlmICh2LnN1YnN0cigtMSkgPT09IFwiLFwiKSB7XG4gICAgICAvL3NvbWV0aW1lcyBhIHRyYWlsaW5nIGNvbW1hIGlzIGluY2x1ZGVkIGFuZCB3ZSBzaG91bGQgY2hvcCBpdCBvZmYgKHR5cGljYWxseSBmcm9tIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgdmFsdWVzIGxpa2UgYSB0ZXh0U2hhZG93OlwiMnB4IDJweCAycHggYmx1ZSwgNXB4IDVweCA1cHggcmdiKDI1NSwwLDApXCIgLSBpbiB0aGlzIGV4YW1wbGUgXCJibHVlLFwiIGhhcyBhIHRyYWlsaW5nIGNvbW1hLiBXZSBjb3VsZCBzdHJpcCBpdCBvdXQgaW5zaWRlIHBhcnNlQ29tcGxleCgpIGJ1dCB3ZSdkIG5lZWQgdG8gZG8gaXQgdG8gdGhlIGJlZ2lubmluZyBhbmQgZW5kaW5nIHZhbHVlcyBwbHVzIGl0IHdvdWxkbid0IHByb3ZpZGUgcHJvdGVjdGlvbiBmcm9tIG90aGVyIHBvdGVudGlhbCBzY2VuYXJpb3MgbGlrZSBpZiB0aGUgdXNlciBwYXNzZXMgaW4gYSBzaW1pbGFyIHZhbHVlLlxuICAgICAgdiA9IHYuc3Vic3RyKDAsIHYubGVuZ3RoIC0gMSk7XG4gICAgfVxuXG4gICAgaWYgKF9jb2xvckxvb2t1cFt2XSkge1xuICAgICAgYSA9IF9jb2xvckxvb2t1cFt2XTtcbiAgICB9IGVsc2UgaWYgKHYuY2hhckF0KDApID09PSBcIiNcIikge1xuICAgICAgaWYgKHYubGVuZ3RoIDwgNikge1xuICAgICAgICAvL2ZvciBzaG9ydGhhbmQgbGlrZSAjOUYwIG9yICM5RjBGIChjb3VsZCBoYXZlIGFscGhhKVxuICAgICAgICByID0gdi5jaGFyQXQoMSk7XG4gICAgICAgIGcgPSB2LmNoYXJBdCgyKTtcbiAgICAgICAgYiA9IHYuY2hhckF0KDMpO1xuICAgICAgICB2ID0gXCIjXCIgKyByICsgciArIGcgKyBnICsgYiArIGIgKyAodi5sZW5ndGggPT09IDUgPyB2LmNoYXJBdCg0KSArIHYuY2hhckF0KDQpIDogXCJcIik7XG4gICAgICB9XG5cbiAgICAgIGlmICh2Lmxlbmd0aCA9PT0gOSkge1xuICAgICAgICAvLyBoZXggd2l0aCBhbHBoYSwgbGlrZSAjZmQ1ZTUzZmZcbiAgICAgICAgYSA9IHBhcnNlSW50KHYuc3Vic3RyKDEsIDYpLCAxNik7XG4gICAgICAgIHJldHVybiBbYSA+PiAxNiwgYSA+PiA4ICYgXzI1NSwgYSAmIF8yNTUsIHBhcnNlSW50KHYuc3Vic3RyKDcpLCAxNikgLyAyNTVdO1xuICAgICAgfVxuXG4gICAgICB2ID0gcGFyc2VJbnQodi5zdWJzdHIoMSksIDE2KTtcbiAgICAgIGEgPSBbdiA+PiAxNiwgdiA+PiA4ICYgXzI1NSwgdiAmIF8yNTVdO1xuICAgIH0gZWxzZSBpZiAodi5zdWJzdHIoMCwgMykgPT09IFwiaHNsXCIpIHtcbiAgICAgIGEgPSB3YXNIU0wgPSB2Lm1hdGNoKF9zdHJpY3ROdW1FeHApO1xuXG4gICAgICBpZiAoIXRvSFNMKSB7XG4gICAgICAgIGggPSArYVswXSAlIDM2MCAvIDM2MDtcbiAgICAgICAgcyA9ICthWzFdIC8gMTAwO1xuICAgICAgICBsID0gK2FbMl0gLyAxMDA7XG4gICAgICAgIGcgPSBsIDw9IC41ID8gbCAqIChzICsgMSkgOiBsICsgcyAtIGwgKiBzO1xuICAgICAgICByID0gbCAqIDIgLSBnO1xuICAgICAgICBhLmxlbmd0aCA+IDMgJiYgKGFbM10gKj0gMSk7IC8vY2FzdCBhcyBudW1iZXJcblxuICAgICAgICBhWzBdID0gX2h1ZShoICsgMSAvIDMsIHIsIGcpO1xuICAgICAgICBhWzFdID0gX2h1ZShoLCByLCBnKTtcbiAgICAgICAgYVsyXSA9IF9odWUoaCAtIDEgLyAzLCByLCBnKTtcbiAgICAgIH0gZWxzZSBpZiAofnYuaW5kZXhPZihcIj1cIikpIHtcbiAgICAgICAgLy9pZiByZWxhdGl2ZSB2YWx1ZXMgYXJlIGZvdW5kLCBqdXN0IHJldHVybiB0aGUgcmF3IHN0cmluZ3Mgd2l0aCB0aGUgcmVsYXRpdmUgcHJlZml4ZXMgaW4gcGxhY2UuXG4gICAgICAgIGEgPSB2Lm1hdGNoKF9udW1FeHApO1xuICAgICAgICBmb3JjZUFscGhhICYmIGEubGVuZ3RoIDwgNCAmJiAoYVszXSA9IDEpO1xuICAgICAgICByZXR1cm4gYTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgYSA9IHYubWF0Y2goX3N0cmljdE51bUV4cCkgfHwgX2NvbG9yTG9va3VwLnRyYW5zcGFyZW50O1xuICAgIH1cblxuICAgIGEgPSBhLm1hcChOdW1iZXIpO1xuICB9XG5cbiAgaWYgKHRvSFNMICYmICF3YXNIU0wpIHtcbiAgICByID0gYVswXSAvIF8yNTU7XG4gICAgZyA9IGFbMV0gLyBfMjU1O1xuICAgIGIgPSBhWzJdIC8gXzI1NTtcbiAgICBtYXggPSBNYXRoLm1heChyLCBnLCBiKTtcbiAgICBtaW4gPSBNYXRoLm1pbihyLCBnLCBiKTtcbiAgICBsID0gKG1heCArIG1pbikgLyAyO1xuXG4gICAgaWYgKG1heCA9PT0gbWluKSB7XG4gICAgICBoID0gcyA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGQgPSBtYXggLSBtaW47XG4gICAgICBzID0gbCA+IDAuNSA/IGQgLyAoMiAtIG1heCAtIG1pbikgOiBkIC8gKG1heCArIG1pbik7XG4gICAgICBoID0gbWF4ID09PSByID8gKGcgLSBiKSAvIGQgKyAoZyA8IGIgPyA2IDogMCkgOiBtYXggPT09IGcgPyAoYiAtIHIpIC8gZCArIDIgOiAociAtIGcpIC8gZCArIDQ7XG4gICAgICBoICo9IDYwO1xuICAgIH1cblxuICAgIGFbMF0gPSB+fihoICsgLjUpO1xuICAgIGFbMV0gPSB+fihzICogMTAwICsgLjUpO1xuICAgIGFbMl0gPSB+fihsICogMTAwICsgLjUpO1xuICB9XG5cbiAgZm9yY2VBbHBoYSAmJiBhLmxlbmd0aCA8IDQgJiYgKGFbM10gPSAxKTtcbiAgcmV0dXJuIGE7XG59LFxuICAgIF9jb2xvck9yZGVyRGF0YSA9IGZ1bmN0aW9uIF9jb2xvck9yZGVyRGF0YSh2KSB7XG4gIC8vIHN0cmlwcyBvdXQgdGhlIGNvbG9ycyBmcm9tIHRoZSBzdHJpbmcsIGZpbmRzIGFsbCB0aGUgbnVtZXJpYyBzbG90cyAod2l0aCB1bml0cykgYW5kIHJldHVybnMgYW4gYXJyYXkgb2YgdGhvc2UuIFRoZSBBcnJheSBhbHNvIGhhcyBhIFwiY1wiIHByb3BlcnR5IHdoaWNoIGlzIGFuIEFycmF5IG9mIHRoZSBpbmRleCB2YWx1ZXMgd2hlcmUgdGhlIGNvbG9ycyBiZWxvbmcuIFRoaXMgaXMgdG8gaGVscCB3b3JrIGFyb3VuZCBpc3N1ZXMgd2hlcmUgdGhlcmUncyBhIG1pcy1tYXRjaGVkIG9yZGVyIG9mIGNvbG9yL251bWVyaWMgZGF0YSBsaWtlIGRyb3Atc2hhZG93KCNmMDAgMHB4IDFweCAycHgpIGFuZCBkcm9wLXNoYWRvdygweCAxcHggMnB4ICNmMDApLiBUaGlzIGlzIGJhc2ljYWxseSBhIGhlbHBlciBmdW5jdGlvbiB1c2VkIGluIF9mb3JtYXRDb2xvcnMoKVxuICB2YXIgdmFsdWVzID0gW10sXG4gICAgICBjID0gW10sXG4gICAgICBpID0gLTE7XG4gIHYuc3BsaXQoX2NvbG9yRXhwKS5mb3JFYWNoKGZ1bmN0aW9uICh2KSB7XG4gICAgdmFyIGEgPSB2Lm1hdGNoKF9udW1XaXRoVW5pdEV4cCkgfHwgW107XG4gICAgdmFsdWVzLnB1c2guYXBwbHkodmFsdWVzLCBhKTtcbiAgICBjLnB1c2goaSArPSBhLmxlbmd0aCArIDEpO1xuICB9KTtcbiAgdmFsdWVzLmMgPSBjO1xuICByZXR1cm4gdmFsdWVzO1xufSxcbiAgICBfZm9ybWF0Q29sb3JzID0gZnVuY3Rpb24gX2Zvcm1hdENvbG9ycyhzLCB0b0hTTCwgb3JkZXJNYXRjaERhdGEpIHtcbiAgdmFyIHJlc3VsdCA9IFwiXCIsXG4gICAgICBjb2xvcnMgPSAocyArIHJlc3VsdCkubWF0Y2goX2NvbG9yRXhwKSxcbiAgICAgIHR5cGUgPSB0b0hTTCA/IFwiaHNsYShcIiA6IFwicmdiYShcIixcbiAgICAgIGkgPSAwLFxuICAgICAgYyxcbiAgICAgIHNoZWxsLFxuICAgICAgZCxcbiAgICAgIGw7XG5cbiAgaWYgKCFjb2xvcnMpIHtcbiAgICByZXR1cm4gcztcbiAgfVxuXG4gIGNvbG9ycyA9IGNvbG9ycy5tYXAoZnVuY3Rpb24gKGNvbG9yKSB7XG4gICAgcmV0dXJuIChjb2xvciA9IHNwbGl0Q29sb3IoY29sb3IsIHRvSFNMLCAxKSkgJiYgdHlwZSArICh0b0hTTCA/IGNvbG9yWzBdICsgXCIsXCIgKyBjb2xvclsxXSArIFwiJSxcIiArIGNvbG9yWzJdICsgXCIlLFwiICsgY29sb3JbM10gOiBjb2xvci5qb2luKFwiLFwiKSkgKyBcIilcIjtcbiAgfSk7XG5cbiAgaWYgKG9yZGVyTWF0Y2hEYXRhKSB7XG4gICAgZCA9IF9jb2xvck9yZGVyRGF0YShzKTtcbiAgICBjID0gb3JkZXJNYXRjaERhdGEuYztcblxuICAgIGlmIChjLmpvaW4ocmVzdWx0KSAhPT0gZC5jLmpvaW4ocmVzdWx0KSkge1xuICAgICAgc2hlbGwgPSBzLnJlcGxhY2UoX2NvbG9yRXhwLCBcIjFcIikuc3BsaXQoX251bVdpdGhVbml0RXhwKTtcbiAgICAgIGwgPSBzaGVsbC5sZW5ndGggLSAxO1xuXG4gICAgICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgICAgICByZXN1bHQgKz0gc2hlbGxbaV0gKyAofmMuaW5kZXhPZihpKSA/IGNvbG9ycy5zaGlmdCgpIHx8IHR5cGUgKyBcIjAsMCwwLDApXCIgOiAoZC5sZW5ndGggPyBkIDogY29sb3JzLmxlbmd0aCA/IGNvbG9ycyA6IG9yZGVyTWF0Y2hEYXRhKS5zaGlmdCgpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpZiAoIXNoZWxsKSB7XG4gICAgc2hlbGwgPSBzLnNwbGl0KF9jb2xvckV4cCk7XG4gICAgbCA9IHNoZWxsLmxlbmd0aCAtIDE7XG5cbiAgICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgICAgcmVzdWx0ICs9IHNoZWxsW2ldICsgY29sb3JzW2ldO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiByZXN1bHQgKyBzaGVsbFtsXTtcbn0sXG4gICAgX2NvbG9yRXhwID0gZnVuY3Rpb24gKCkge1xuICB2YXIgcyA9IFwiKD86XFxcXGIoPzooPzpyZ2J8cmdiYXxoc2x8aHNsYSlcXFxcKC4rP1xcXFwpKXxcXFxcQiMoPzpbMC05YS1mXXszLDR9KXsxLDJ9XFxcXGJcIixcbiAgICAgIC8vd2UnbGwgZHluYW1pY2FsbHkgYnVpbGQgdGhpcyBSZWd1bGFyIEV4cHJlc3Npb24gdG8gY29uc2VydmUgZmlsZSBzaXplLiBBZnRlciBidWlsZGluZyBpdCwgaXQgd2lsbCBiZSBhYmxlIHRvIGZpbmQgcmdiKCksIHJnYmEoKSwgIyAoaGV4YWRlY2ltYWwpLCBhbmQgbmFtZWQgY29sb3IgdmFsdWVzIGxpa2UgcmVkLCBibHVlLCBwdXJwbGUsIGV0Yy4sXG4gIHA7XG5cbiAgZm9yIChwIGluIF9jb2xvckxvb2t1cCkge1xuICAgIHMgKz0gXCJ8XCIgKyBwICsgXCJcXFxcYlwiO1xuICB9XG5cbiAgcmV0dXJuIG5ldyBSZWdFeHAocyArIFwiKVwiLCBcImdpXCIpO1xufSgpLFxuICAgIF9oc2xFeHAgPSAvaHNsW2FdP1xcKC8sXG4gICAgX2NvbG9yU3RyaW5nRmlsdGVyID0gZnVuY3Rpb24gX2NvbG9yU3RyaW5nRmlsdGVyKGEpIHtcbiAgdmFyIGNvbWJpbmVkID0gYS5qb2luKFwiIFwiKSxcbiAgICAgIHRvSFNMO1xuICBfY29sb3JFeHAubGFzdEluZGV4ID0gMDtcblxuICBpZiAoX2NvbG9yRXhwLnRlc3QoY29tYmluZWQpKSB7XG4gICAgdG9IU0wgPSBfaHNsRXhwLnRlc3QoY29tYmluZWQpO1xuICAgIGFbMV0gPSBfZm9ybWF0Q29sb3JzKGFbMV0sIHRvSFNMKTtcbiAgICBhWzBdID0gX2Zvcm1hdENvbG9ycyhhWzBdLCB0b0hTTCwgX2NvbG9yT3JkZXJEYXRhKGFbMV0pKTsgLy8gbWFrZSBzdXJlIHRoZSBvcmRlciBvZiBudW1iZXJzL2NvbG9ycyBtYXRjaCB3aXRoIHRoZSBFTkQgdmFsdWUuXG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxufSxcblxuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBUSUNLRVJcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cbl90aWNrZXJBY3RpdmUsXG4gICAgX3RpY2tlciA9IGZ1bmN0aW9uICgpIHtcbiAgdmFyIF9nZXRUaW1lID0gRGF0ZS5ub3csXG4gICAgICBfbGFnVGhyZXNob2xkID0gNTAwLFxuICAgICAgX2FkanVzdGVkTGFnID0gMzMsXG4gICAgICBfc3RhcnRUaW1lID0gX2dldFRpbWUoKSxcbiAgICAgIF9sYXN0VXBkYXRlID0gX3N0YXJ0VGltZSxcbiAgICAgIF9nYXAgPSAxMDAwIC8gMjQwLFxuICAgICAgX25leHRUaW1lID0gX2dhcCxcbiAgICAgIF9saXN0ZW5lcnMgPSBbXSxcbiAgICAgIF9pZCxcbiAgICAgIF9yZXEsXG4gICAgICBfcmFmLFxuICAgICAgX3NlbGYsXG4gICAgICBfZGVsdGEsXG4gICAgICBfaSxcbiAgICAgIF90aWNrID0gZnVuY3Rpb24gX3RpY2sodikge1xuICAgIHZhciBlbGFwc2VkID0gX2dldFRpbWUoKSAtIF9sYXN0VXBkYXRlLFxuICAgICAgICBtYW51YWwgPSB2ID09PSB0cnVlLFxuICAgICAgICBvdmVybGFwLFxuICAgICAgICBkaXNwYXRjaCxcbiAgICAgICAgdGltZSxcbiAgICAgICAgZnJhbWU7XG5cbiAgICAoZWxhcHNlZCA+IF9sYWdUaHJlc2hvbGQgfHwgZWxhcHNlZCA8IDApICYmIChfc3RhcnRUaW1lICs9IGVsYXBzZWQgLSBfYWRqdXN0ZWRMYWcpO1xuICAgIF9sYXN0VXBkYXRlICs9IGVsYXBzZWQ7XG4gICAgdGltZSA9IF9sYXN0VXBkYXRlIC0gX3N0YXJ0VGltZTtcbiAgICBvdmVybGFwID0gdGltZSAtIF9uZXh0VGltZTtcblxuICAgIGlmIChvdmVybGFwID4gMCB8fCBtYW51YWwpIHtcbiAgICAgIGZyYW1lID0gKytfc2VsZi5mcmFtZTtcbiAgICAgIF9kZWx0YSA9IHRpbWUgLSBfc2VsZi50aW1lICogMTAwMDtcbiAgICAgIF9zZWxmLnRpbWUgPSB0aW1lID0gdGltZSAvIDEwMDA7XG4gICAgICBfbmV4dFRpbWUgKz0gb3ZlcmxhcCArIChvdmVybGFwID49IF9nYXAgPyAwIDogX2dhcCAtIG92ZXJsYXApO1xuICAgICAgZGlzcGF0Y2ggPSAxO1xuICAgIH1cblxuICAgIG1hbnVhbCB8fCAoX2lkID0gX3JlcShfdGljaykpOyAvL21ha2Ugc3VyZSB0aGUgcmVxdWVzdCBpcyBtYWRlIGJlZm9yZSB3ZSBkaXNwYXRjaCB0aGUgXCJ0aWNrXCIgZXZlbnQgc28gdGhhdCB0aW1pbmcgaXMgbWFpbnRhaW5lZC4gT3RoZXJ3aXNlLCBpZiBwcm9jZXNzaW5nIHRoZSBcInRpY2tcIiByZXF1aXJlcyBhIGJ1bmNoIG9mIHRpbWUgKGxpa2UgMTVtcykgYW5kIHdlJ3JlIHVzaW5nIGEgc2V0VGltZW91dCgpIHRoYXQncyBiYXNlZCBvbiAxNi43bXMsIGl0J2QgdGVjaG5pY2FsbHkgdGFrZSAzMS43bXMgYmV0d2VlbiBmcmFtZXMgb3RoZXJ3aXNlLlxuXG4gICAgaWYgKGRpc3BhdGNoKSB7XG4gICAgICBmb3IgKF9pID0gMDsgX2kgPCBfbGlzdGVuZXJzLmxlbmd0aDsgX2krKykge1xuICAgICAgICAvLyB1c2UgX2kgYW5kIGNoZWNrIF9saXN0ZW5lcnMubGVuZ3RoIGluc3RlYWQgb2YgYSB2YXJpYWJsZSBiZWNhdXNlIGEgbGlzdGVuZXIgY291bGQgZ2V0IHJlbW92ZWQgZHVyaW5nIHRoZSBsb29wLCBhbmQgaWYgdGhhdCBoYXBwZW5zIHRvIGFuIGVsZW1lbnQgbGVzcyB0aGFuIHRoZSBjdXJyZW50IGluZGV4LCBpdCdkIHRocm93IHRoaW5ncyBvZmYgaW4gdGhlIGxvb3AuXG4gICAgICAgIF9saXN0ZW5lcnNbX2ldKHRpbWUsIF9kZWx0YSwgZnJhbWUsIHYpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBfc2VsZiA9IHtcbiAgICB0aW1lOiAwLFxuICAgIGZyYW1lOiAwLFxuICAgIHRpY2s6IGZ1bmN0aW9uIHRpY2soKSB7XG4gICAgICBfdGljayh0cnVlKTtcbiAgICB9LFxuICAgIGRlbHRhUmF0aW86IGZ1bmN0aW9uIGRlbHRhUmF0aW8oZnBzKSB7XG4gICAgICByZXR1cm4gX2RlbHRhIC8gKDEwMDAgLyAoZnBzIHx8IDYwKSk7XG4gICAgfSxcbiAgICB3YWtlOiBmdW5jdGlvbiB3YWtlKCkge1xuICAgICAgaWYgKF9jb3JlUmVhZHkpIHtcbiAgICAgICAgaWYgKCFfY29yZUluaXR0ZWQgJiYgX3dpbmRvd0V4aXN0cygpKSB7XG4gICAgICAgICAgX3dpbiA9IF9jb3JlSW5pdHRlZCA9IHdpbmRvdztcbiAgICAgICAgICBfZG9jID0gX3dpbi5kb2N1bWVudCB8fCB7fTtcbiAgICAgICAgICBfZ2xvYmFscy5nc2FwID0gZ3NhcDtcbiAgICAgICAgICAoX3dpbi5nc2FwVmVyc2lvbnMgfHwgKF93aW4uZ3NhcFZlcnNpb25zID0gW10pKS5wdXNoKGdzYXAudmVyc2lvbik7XG5cbiAgICAgICAgICBfaW5zdGFsbChfaW5zdGFsbFNjb3BlIHx8IF93aW4uR3JlZW5Tb2NrR2xvYmFscyB8fCAhX3dpbi5nc2FwICYmIF93aW4gfHwge30pO1xuXG4gICAgICAgICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUuZm9yRWFjaChfY3JlYXRlUGx1Z2luKTtcbiAgICAgICAgfVxuXG4gICAgICAgIF9yYWYgPSB0eXBlb2YgcmVxdWVzdEFuaW1hdGlvbkZyYW1lICE9PSBcInVuZGVmaW5lZFwiICYmIHJlcXVlc3RBbmltYXRpb25GcmFtZTtcbiAgICAgICAgX2lkICYmIF9zZWxmLnNsZWVwKCk7XG5cbiAgICAgICAgX3JlcSA9IF9yYWYgfHwgZnVuY3Rpb24gKGYpIHtcbiAgICAgICAgICByZXR1cm4gc2V0VGltZW91dChmLCBfbmV4dFRpbWUgLSBfc2VsZi50aW1lICogMTAwMCArIDEgfCAwKTtcbiAgICAgICAgfTtcblxuICAgICAgICBfdGlja2VyQWN0aXZlID0gMTtcblxuICAgICAgICBfdGljaygyKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHNsZWVwOiBmdW5jdGlvbiBzbGVlcCgpIHtcbiAgICAgIChfcmFmID8gY2FuY2VsQW5pbWF0aW9uRnJhbWUgOiBjbGVhclRpbWVvdXQpKF9pZCk7XG4gICAgICBfdGlja2VyQWN0aXZlID0gMDtcbiAgICAgIF9yZXEgPSBfZW1wdHlGdW5jO1xuICAgIH0sXG4gICAgbGFnU21vb3RoaW5nOiBmdW5jdGlvbiBsYWdTbW9vdGhpbmcodGhyZXNob2xkLCBhZGp1c3RlZExhZykge1xuICAgICAgX2xhZ1RocmVzaG9sZCA9IHRocmVzaG9sZCB8fCBJbmZpbml0eTsgLy8gemVybyBzaG91bGQgYmUgaW50ZXJwcmV0ZWQgYXMgYmFzaWNhbGx5IHVubGltaXRlZFxuXG4gICAgICBfYWRqdXN0ZWRMYWcgPSBNYXRoLm1pbihhZGp1c3RlZExhZyB8fCAzMywgX2xhZ1RocmVzaG9sZCk7XG4gICAgfSxcbiAgICBmcHM6IGZ1bmN0aW9uIGZwcyhfZnBzKSB7XG4gICAgICBfZ2FwID0gMTAwMCAvIChfZnBzIHx8IDI0MCk7XG4gICAgICBfbmV4dFRpbWUgPSBfc2VsZi50aW1lICogMTAwMCArIF9nYXA7XG4gICAgfSxcbiAgICBhZGQ6IGZ1bmN0aW9uIGFkZChjYWxsYmFjaywgb25jZSwgcHJpb3JpdGl6ZSkge1xuICAgICAgdmFyIGZ1bmMgPSBvbmNlID8gZnVuY3Rpb24gKHQsIGQsIGYsIHYpIHtcbiAgICAgICAgY2FsbGJhY2sodCwgZCwgZiwgdik7XG5cbiAgICAgICAgX3NlbGYucmVtb3ZlKGZ1bmMpO1xuICAgICAgfSA6IGNhbGxiYWNrO1xuXG4gICAgICBfc2VsZi5yZW1vdmUoY2FsbGJhY2spO1xuXG4gICAgICBfbGlzdGVuZXJzW3ByaW9yaXRpemUgPyBcInVuc2hpZnRcIiA6IFwicHVzaFwiXShmdW5jKTtcblxuICAgICAgX3dha2UoKTtcblxuICAgICAgcmV0dXJuIGZ1bmM7XG4gICAgfSxcbiAgICByZW1vdmU6IGZ1bmN0aW9uIHJlbW92ZShjYWxsYmFjaywgaSkge1xuICAgICAgfihpID0gX2xpc3RlbmVycy5pbmRleE9mKGNhbGxiYWNrKSkgJiYgX2xpc3RlbmVycy5zcGxpY2UoaSwgMSkgJiYgX2kgPj0gaSAmJiBfaS0tO1xuICAgIH0sXG4gICAgX2xpc3RlbmVyczogX2xpc3RlbmVyc1xuICB9O1xuICByZXR1cm4gX3NlbGY7XG59KCksXG4gICAgX3dha2UgPSBmdW5jdGlvbiBfd2FrZSgpIHtcbiAgcmV0dXJuICFfdGlja2VyQWN0aXZlICYmIF90aWNrZXIud2FrZSgpO1xufSxcbiAgICAvL2Fsc28gZW5zdXJlcyB0aGUgY29yZSBjbGFzc2VzIGFyZSBpbml0aWFsaXplZC5cblxuLypcbiogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuKiBFQVNJTkdcbiogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuKi9cbl9lYXNlTWFwID0ge30sXG4gICAgX2N1c3RvbUVhc2VFeHAgPSAvXltcXGQuXFwtTV1bXFxkLlxcLSxcXHNdLyxcbiAgICBfcXVvdGVzRXhwID0gL1tcIiddL2csXG4gICAgX3BhcnNlT2JqZWN0SW5TdHJpbmcgPSBmdW5jdGlvbiBfcGFyc2VPYmplY3RJblN0cmluZyh2YWx1ZSkge1xuICAvL3Rha2VzIGEgc3RyaW5nIGxpa2UgXCJ7d2lnZ2xlczoxMCwgdHlwZTphbnRpY2lwYXRlfSlcIiBhbmQgdHVybnMgaXQgaW50byBhIHJlYWwgb2JqZWN0LiBOb3RpY2UgaXQgZW5kcyBpbiBcIilcIiBhbmQgaW5jbHVkZXMgdGhlIHt9IHdyYXBwZXJzLiBUaGlzIGlzIGJlY2F1c2Ugd2Ugb25seSB1c2UgdGhpcyBmdW5jdGlvbiBmb3IgcGFyc2luZyBlYXNlIGNvbmZpZ3MgYW5kIHByaW9yaXRpemVkIG9wdGltaXphdGlvbiByYXRoZXIgdGhhbiByZXVzYWJpbGl0eS5cbiAgdmFyIG9iaiA9IHt9LFxuICAgICAgc3BsaXQgPSB2YWx1ZS5zdWJzdHIoMSwgdmFsdWUubGVuZ3RoIC0gMykuc3BsaXQoXCI6XCIpLFxuICAgICAga2V5ID0gc3BsaXRbMF0sXG4gICAgICBpID0gMSxcbiAgICAgIGwgPSBzcGxpdC5sZW5ndGgsXG4gICAgICBpbmRleCxcbiAgICAgIHZhbCxcbiAgICAgIHBhcnNlZFZhbDtcblxuICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgIHZhbCA9IHNwbGl0W2ldO1xuICAgIGluZGV4ID0gaSAhPT0gbCAtIDEgPyB2YWwubGFzdEluZGV4T2YoXCIsXCIpIDogdmFsLmxlbmd0aDtcbiAgICBwYXJzZWRWYWwgPSB2YWwuc3Vic3RyKDAsIGluZGV4KTtcbiAgICBvYmpba2V5XSA9IGlzTmFOKHBhcnNlZFZhbCkgPyBwYXJzZWRWYWwucmVwbGFjZShfcXVvdGVzRXhwLCBcIlwiKS50cmltKCkgOiArcGFyc2VkVmFsO1xuICAgIGtleSA9IHZhbC5zdWJzdHIoaW5kZXggKyAxKS50cmltKCk7XG4gIH1cblxuICByZXR1cm4gb2JqO1xufSxcbiAgICBfdmFsdWVJblBhcmVudGhlc2VzID0gZnVuY3Rpb24gX3ZhbHVlSW5QYXJlbnRoZXNlcyh2YWx1ZSkge1xuICB2YXIgb3BlbiA9IHZhbHVlLmluZGV4T2YoXCIoXCIpICsgMSxcbiAgICAgIGNsb3NlID0gdmFsdWUuaW5kZXhPZihcIilcIiksXG4gICAgICBuZXN0ZWQgPSB2YWx1ZS5pbmRleE9mKFwiKFwiLCBvcGVuKTtcbiAgcmV0dXJuIHZhbHVlLnN1YnN0cmluZyhvcGVuLCB+bmVzdGVkICYmIG5lc3RlZCA8IGNsb3NlID8gdmFsdWUuaW5kZXhPZihcIilcIiwgY2xvc2UgKyAxKSA6IGNsb3NlKTtcbn0sXG4gICAgX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nID0gZnVuY3Rpb24gX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nKG5hbWUpIHtcbiAgLy9uYW1lIGNhbiBiZSBhIHN0cmluZyBsaWtlIFwiZWxhc3RpYy5vdXQoMSwwLjUpXCIsIGFuZCBwYXNzIGluIF9lYXNlTWFwIGFzIG9iaiBhbmQgaXQnbGwgcGFyc2UgaXQgb3V0IGFuZCBjYWxsIHRoZSBhY3R1YWwgZnVuY3Rpb24gbGlrZSBfZWFzZU1hcC5FbGFzdGljLmVhc2VPdXQuY29uZmlnKDEsMC41KS4gSXQgd2lsbCBhbHNvIHBhcnNlIGN1c3RvbSBlYXNlIHN0cmluZ3MgYXMgbG9uZyBhcyBDdXN0b21FYXNlIGlzIGxvYWRlZCBhbmQgcmVnaXN0ZXJlZCAoaW50ZXJuYWxseSBhcyBfZWFzZU1hcC5fQ0UpLlxuICB2YXIgc3BsaXQgPSAobmFtZSArIFwiXCIpLnNwbGl0KFwiKFwiKSxcbiAgICAgIGVhc2UgPSBfZWFzZU1hcFtzcGxpdFswXV07XG4gIHJldHVybiBlYXNlICYmIHNwbGl0Lmxlbmd0aCA+IDEgJiYgZWFzZS5jb25maWcgPyBlYXNlLmNvbmZpZy5hcHBseShudWxsLCB+bmFtZS5pbmRleE9mKFwie1wiKSA/IFtfcGFyc2VPYmplY3RJblN0cmluZyhzcGxpdFsxXSldIDogX3ZhbHVlSW5QYXJlbnRoZXNlcyhuYW1lKS5zcGxpdChcIixcIikubWFwKF9udW1lcmljSWZQb3NzaWJsZSkpIDogX2Vhc2VNYXAuX0NFICYmIF9jdXN0b21FYXNlRXhwLnRlc3QobmFtZSkgPyBfZWFzZU1hcC5fQ0UoXCJcIiwgbmFtZSkgOiBlYXNlO1xufSxcbiAgICBfaW52ZXJ0RWFzZSA9IGZ1bmN0aW9uIF9pbnZlcnRFYXNlKGVhc2UpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBlYXNlKDEgLSBwKTtcbiAgfTtcbn0sXG4gICAgX3BhcnNlRWFzZSA9IGZ1bmN0aW9uIF9wYXJzZUVhc2UoZWFzZSwgZGVmYXVsdEVhc2UpIHtcbiAgcmV0dXJuICFlYXNlID8gZGVmYXVsdEVhc2UgOiAoX2lzRnVuY3Rpb24oZWFzZSkgPyBlYXNlIDogX2Vhc2VNYXBbZWFzZV0gfHwgX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nKGVhc2UpKSB8fCBkZWZhdWx0RWFzZTtcbn0sXG4gICAgX2luc2VydEVhc2UgPSBmdW5jdGlvbiBfaW5zZXJ0RWFzZShuYW1lcywgZWFzZUluLCBlYXNlT3V0LCBlYXNlSW5PdXQpIHtcbiAgaWYgKGVhc2VPdXQgPT09IHZvaWQgMCkge1xuICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICAgIHJldHVybiAxIC0gZWFzZUluKDEgLSBwKTtcbiAgICB9O1xuICB9XG5cbiAgaWYgKGVhc2VJbk91dCA9PT0gdm9pZCAwKSB7XG4gICAgZWFzZUluT3V0ID0gZnVuY3Rpb24gZWFzZUluT3V0KHApIHtcbiAgICAgIHJldHVybiBwIDwgLjUgPyBlYXNlSW4ocCAqIDIpIC8gMiA6IDEgLSBlYXNlSW4oKDEgLSBwKSAqIDIpIC8gMjtcbiAgICB9O1xuICB9XG5cbiAgdmFyIGVhc2UgPSB7XG4gICAgZWFzZUluOiBlYXNlSW4sXG4gICAgZWFzZU91dDogZWFzZU91dCxcbiAgICBlYXNlSW5PdXQ6IGVhc2VJbk91dFxuICB9LFxuICAgICAgbG93ZXJjYXNlTmFtZTtcblxuICBfZm9yRWFjaE5hbWUobmFtZXMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgX2Vhc2VNYXBbbmFtZV0gPSBfZ2xvYmFsc1tuYW1lXSA9IGVhc2U7XG4gICAgX2Vhc2VNYXBbbG93ZXJjYXNlTmFtZSA9IG5hbWUudG9Mb3dlckNhc2UoKV0gPSBlYXNlT3V0O1xuXG4gICAgZm9yICh2YXIgcCBpbiBlYXNlKSB7XG4gICAgICBfZWFzZU1hcFtsb3dlcmNhc2VOYW1lICsgKHAgPT09IFwiZWFzZUluXCIgPyBcIi5pblwiIDogcCA9PT0gXCJlYXNlT3V0XCIgPyBcIi5vdXRcIiA6IFwiLmluT3V0XCIpXSA9IF9lYXNlTWFwW25hbWUgKyBcIi5cIiArIHBdID0gZWFzZVtwXTtcbiAgICB9XG4gIH0pO1xuXG4gIHJldHVybiBlYXNlO1xufSxcbiAgICBfZWFzZUluT3V0RnJvbU91dCA9IGZ1bmN0aW9uIF9lYXNlSW5PdXRGcm9tT3V0KGVhc2VPdXQpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHAgPCAuNSA/ICgxIC0gZWFzZU91dCgxIC0gcCAqIDIpKSAvIDIgOiAuNSArIGVhc2VPdXQoKHAgLSAuNSkgKiAyKSAvIDI7XG4gIH07XG59LFxuICAgIF9jb25maWdFbGFzdGljID0gZnVuY3Rpb24gX2NvbmZpZ0VsYXN0aWModHlwZSwgYW1wbGl0dWRlLCBwZXJpb2QpIHtcbiAgdmFyIHAxID0gYW1wbGl0dWRlID49IDEgPyBhbXBsaXR1ZGUgOiAxLFxuICAgICAgLy9ub3RlOiBpZiBhbXBsaXR1ZGUgaXMgPCAxLCB3ZSBzaW1wbHkgYWRqdXN0IHRoZSBwZXJpb2QgZm9yIGEgbW9yZSBuYXR1cmFsIGZlZWwuIE90aGVyd2lzZSB0aGUgbWF0aCBkb2Vzbid0IHdvcmsgcmlnaHQgYW5kIHRoZSBjdXJ2ZSBzdGFydHMgYXQgMS5cbiAgcDIgPSAocGVyaW9kIHx8ICh0eXBlID8gLjMgOiAuNDUpKSAvIChhbXBsaXR1ZGUgPCAxID8gYW1wbGl0dWRlIDogMSksXG4gICAgICBwMyA9IHAyIC8gXzJQSSAqIChNYXRoLmFzaW4oMSAvIHAxKSB8fCAwKSxcbiAgICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICByZXR1cm4gcCA9PT0gMSA/IDEgOiBwMSAqIE1hdGgucG93KDIsIC0xMCAqIHApICogX3NpbigocCAtIHAzKSAqIHAyKSArIDE7XG4gIH0sXG4gICAgICBlYXNlID0gdHlwZSA9PT0gXCJvdXRcIiA/IGVhc2VPdXQgOiB0eXBlID09PSBcImluXCIgPyBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiAxIC0gZWFzZU91dCgxIC0gcCk7XG4gIH0gOiBfZWFzZUluT3V0RnJvbU91dChlYXNlT3V0KTtcblxuICBwMiA9IF8yUEkgLyBwMjsgLy9wcmVjYWxjdWxhdGUgdG8gb3B0aW1pemVcblxuICBlYXNlLmNvbmZpZyA9IGZ1bmN0aW9uIChhbXBsaXR1ZGUsIHBlcmlvZCkge1xuICAgIHJldHVybiBfY29uZmlnRWxhc3RpYyh0eXBlLCBhbXBsaXR1ZGUsIHBlcmlvZCk7XG4gIH07XG5cbiAgcmV0dXJuIGVhc2U7XG59LFxuICAgIF9jb25maWdCYWNrID0gZnVuY3Rpb24gX2NvbmZpZ0JhY2sodHlwZSwgb3ZlcnNob290KSB7XG4gIGlmIChvdmVyc2hvb3QgPT09IHZvaWQgMCkge1xuICAgIG92ZXJzaG9vdCA9IDEuNzAxNTg7XG4gIH1cblxuICB2YXIgZWFzZU91dCA9IGZ1bmN0aW9uIGVhc2VPdXQocCkge1xuICAgIHJldHVybiBwID8gLS1wICogcCAqICgob3ZlcnNob290ICsgMSkgKiBwICsgb3ZlcnNob290KSArIDEgOiAwO1xuICB9LFxuICAgICAgZWFzZSA9IHR5cGUgPT09IFwib3V0XCIgPyBlYXNlT3V0IDogdHlwZSA9PT0gXCJpblwiID8gZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gMSAtIGVhc2VPdXQoMSAtIHApO1xuICB9IDogX2Vhc2VJbk91dEZyb21PdXQoZWFzZU91dCk7XG5cbiAgZWFzZS5jb25maWcgPSBmdW5jdGlvbiAob3ZlcnNob290KSB7XG4gICAgcmV0dXJuIF9jb25maWdCYWNrKHR5cGUsIG92ZXJzaG9vdCk7XG4gIH07XG5cbiAgcmV0dXJuIGVhc2U7XG59OyAvLyBhIGNoZWFwZXIgKGtiIGFuZCBjcHUpIGJ1dCBtb3JlIG1pbGQgd2F5IHRvIGdldCBhIHBhcmFtZXRlcml6ZWQgd2VpZ2h0ZWQgZWFzZSBieSBmZWVkaW5nIGluIGEgdmFsdWUgYmV0d2VlbiAtMSAoZWFzZUluKSBhbmQgMSAoZWFzZU91dCkgd2hlcmUgMCBpcyBsaW5lYXIuXG4vLyBfd2VpZ2h0ZWRFYXNlID0gcmF0aW8gPT4ge1xuLy8gXHRsZXQgeSA9IDAuNSArIHJhdGlvIC8gMjtcbi8vIFx0cmV0dXJuIHAgPT4gKDIgKiAoMSAtIHApICogcCAqIHkgKyBwICogcCk7XG4vLyB9LFxuLy8gYSBzdHJvbmdlciAoYnV0IG1vcmUgZXhwZW5zaXZlIGtiL2NwdSkgcGFyYW1ldGVyaXplZCB3ZWlnaHRlZCBlYXNlIHRoYXQgbGV0cyB5b3UgZmVlZCBpbiBhIHZhbHVlIGJldHdlZW4gLTEgKGVhc2VJbikgYW5kIDEgKGVhc2VPdXQpIHdoZXJlIDAgaXMgbGluZWFyLlxuLy8gX3dlaWdodGVkRWFzZVN0cm9uZyA9IHJhdGlvID0+IHtcbi8vIFx0cmF0aW8gPSAuNSArIHJhdGlvIC8gMjtcbi8vIFx0bGV0IG8gPSAxIC8gMyAqIChyYXRpbyA8IC41ID8gcmF0aW8gOiAxIC0gcmF0aW8pLFxuLy8gXHRcdGIgPSByYXRpbyAtIG8sXG4vLyBcdFx0YyA9IHJhdGlvICsgbztcbi8vIFx0cmV0dXJuIHAgPT4gcCA9PT0gMSA/IHAgOiAzICogYiAqICgxIC0gcCkgKiAoMSAtIHApICogcCArIDMgKiBjICogKDEgLSBwKSAqIHAgKiBwICsgcCAqIHAgKiBwO1xuLy8gfTtcblxuXG5fZm9yRWFjaE5hbWUoXCJMaW5lYXIsUXVhZCxDdWJpYyxRdWFydCxRdWludCxTdHJvbmdcIiwgZnVuY3Rpb24gKG5hbWUsIGkpIHtcbiAgdmFyIHBvd2VyID0gaSA8IDUgPyBpICsgMSA6IGk7XG5cbiAgX2luc2VydEVhc2UobmFtZSArIFwiLFBvd2VyXCIgKyAocG93ZXIgLSAxKSwgaSA/IGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIE1hdGgucG93KHAsIHBvd2VyKTtcbiAgfSA6IGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHA7XG4gIH0sIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBNYXRoLnBvdygxIC0gcCwgcG93ZXIpO1xuICB9LCBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiBwIDwgLjUgPyBNYXRoLnBvdyhwICogMiwgcG93ZXIpIC8gMiA6IDEgLSBNYXRoLnBvdygoMSAtIHApICogMiwgcG93ZXIpIC8gMjtcbiAgfSk7XG59KTtcblxuX2Vhc2VNYXAuTGluZWFyLmVhc2VOb25lID0gX2Vhc2VNYXAubm9uZSA9IF9lYXNlTWFwLkxpbmVhci5lYXNlSW47XG5cbl9pbnNlcnRFYXNlKFwiRWxhc3RpY1wiLCBfY29uZmlnRWxhc3RpYyhcImluXCIpLCBfY29uZmlnRWxhc3RpYyhcIm91dFwiKSwgX2NvbmZpZ0VsYXN0aWMoKSk7XG5cbihmdW5jdGlvbiAobiwgYykge1xuICB2YXIgbjEgPSAxIC8gYyxcbiAgICAgIG4yID0gMiAqIG4xLFxuICAgICAgbjMgPSAyLjUgKiBuMSxcbiAgICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICByZXR1cm4gcCA8IG4xID8gbiAqIHAgKiBwIDogcCA8IG4yID8gbiAqIE1hdGgucG93KHAgLSAxLjUgLyBjLCAyKSArIC43NSA6IHAgPCBuMyA/IG4gKiAocCAtPSAyLjI1IC8gYykgKiBwICsgLjkzNzUgOiBuICogTWF0aC5wb3cocCAtIDIuNjI1IC8gYywgMikgKyAuOTg0Mzc1O1xuICB9O1xuXG4gIF9pbnNlcnRFYXNlKFwiQm91bmNlXCIsIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBlYXNlT3V0KDEgLSBwKTtcbiAgfSwgZWFzZU91dCk7XG59KSg3LjU2MjUsIDIuNzUpO1xuXG5faW5zZXJ0RWFzZShcIkV4cG9cIiwgZnVuY3Rpb24gKHApIHtcbiAgcmV0dXJuIE1hdGgucG93KDIsIDEwICogKHAgLSAxKSkgKiBwICsgcCAqIHAgKiBwICogcCAqIHAgKiBwICogKDEgLSBwKTtcbn0pOyAvLyBwcmV2aW91c2x5IDIgKiogKDEwICogKHAgLSAxKSkgYnV0IHRoYXQgZG9lc24ndCBlbmQgdXAgd2l0aCB0aGUgdmFsdWUgcXVpdGUgYXQgdGhlIHJpZ2h0IHNwb3Qgc28gd2UgZG8gYSBibGVuZGVkIGVhc2UgdG8gZW5zdXJlIGl0IGxhbmRzIHdoZXJlIGl0IHNob3VsZCBwZXJmZWN0bHkuXG5cblxuX2luc2VydEVhc2UoXCJDaXJjXCIsIGZ1bmN0aW9uIChwKSB7XG4gIHJldHVybiAtKF9zcXJ0KDEgLSBwICogcCkgLSAxKTtcbn0pO1xuXG5faW5zZXJ0RWFzZShcIlNpbmVcIiwgZnVuY3Rpb24gKHApIHtcbiAgcmV0dXJuIHAgPT09IDEgPyAxIDogLV9jb3MocCAqIF9IQUxGX1BJKSArIDE7XG59KTtcblxuX2luc2VydEVhc2UoXCJCYWNrXCIsIF9jb25maWdCYWNrKFwiaW5cIiksIF9jb25maWdCYWNrKFwib3V0XCIpLCBfY29uZmlnQmFjaygpKTtcblxuX2Vhc2VNYXAuU3RlcHBlZEVhc2UgPSBfZWFzZU1hcC5zdGVwcyA9IF9nbG9iYWxzLlN0ZXBwZWRFYXNlID0ge1xuICBjb25maWc6IGZ1bmN0aW9uIGNvbmZpZyhzdGVwcywgaW1tZWRpYXRlU3RhcnQpIHtcbiAgICBpZiAoc3RlcHMgPT09IHZvaWQgMCkge1xuICAgICAgc3RlcHMgPSAxO1xuICAgIH1cblxuICAgIHZhciBwMSA9IDEgLyBzdGVwcyxcbiAgICAgICAgcDIgPSBzdGVwcyArIChpbW1lZGlhdGVTdGFydCA/IDAgOiAxKSxcbiAgICAgICAgcDMgPSBpbW1lZGlhdGVTdGFydCA/IDEgOiAwLFxuICAgICAgICBtYXggPSAxIC0gX3RpbnlOdW07XG4gICAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgICByZXR1cm4gKChwMiAqIF9jbGFtcCgwLCBtYXgsIHApIHwgMCkgKyBwMykgKiBwMTtcbiAgICB9O1xuICB9XG59O1xuX2RlZmF1bHRzLmVhc2UgPSBfZWFzZU1hcFtcInF1YWQub3V0XCJdO1xuXG5fZm9yRWFjaE5hbWUoXCJvbkNvbXBsZXRlLG9uVXBkYXRlLG9uU3RhcnQsb25SZXBlYXQsb25SZXZlcnNlQ29tcGxldGUsb25JbnRlcnJ1cHRcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgcmV0dXJuIF9jYWxsYmFja05hbWVzICs9IG5hbWUgKyBcIixcIiArIG5hbWUgKyBcIlBhcmFtcyxcIjtcbn0pO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBDQUNIRVxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5cbmV4cG9ydCB2YXIgR1NDYWNoZSA9IGZ1bmN0aW9uIEdTQ2FjaGUodGFyZ2V0LCBoYXJuZXNzKSB7XG4gIHRoaXMuaWQgPSBfZ3NJRCsrO1xuICB0YXJnZXQuX2dzYXAgPSB0aGlzO1xuICB0aGlzLnRhcmdldCA9IHRhcmdldDtcbiAgdGhpcy5oYXJuZXNzID0gaGFybmVzcztcbiAgdGhpcy5nZXQgPSBoYXJuZXNzID8gaGFybmVzcy5nZXQgOiBfZ2V0UHJvcGVydHk7XG4gIHRoaXMuc2V0ID0gaGFybmVzcyA/IGhhcm5lc3MuZ2V0U2V0dGVyIDogX2dldFNldHRlcjtcbn07XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIEFOSU1BVElPTlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5leHBvcnQgdmFyIEFuaW1hdGlvbiA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoKSB7XG4gIGZ1bmN0aW9uIEFuaW1hdGlvbih2YXJzKSB7XG4gICAgdGhpcy52YXJzID0gdmFycztcbiAgICB0aGlzLl9kZWxheSA9ICt2YXJzLmRlbGF5IHx8IDA7XG5cbiAgICBpZiAodGhpcy5fcmVwZWF0ID0gdmFycy5yZXBlYXQgPT09IEluZmluaXR5ID8gLTIgOiB2YXJzLnJlcGVhdCB8fCAwKSB7XG4gICAgICAvLyBUT0RPOiByZXBlYXQ6IEluZmluaXR5IG9uIGEgdGltZWxpbmUncyBjaGlsZHJlbiBtdXN0IGZsYWcgdGhhdCB0aW1lbGluZSBpbnRlcm5hbGx5IGFuZCBhZmZlY3QgaXRzIHRvdGFsRHVyYXRpb24sIG90aGVyd2lzZSBpdCdsbCBzdG9wIGluIHRoZSBuZWdhdGl2ZSBkaXJlY3Rpb24gd2hlbiByZWFjaGluZyB0aGUgc3RhcnQuXG4gICAgICB0aGlzLl9yRGVsYXkgPSB2YXJzLnJlcGVhdERlbGF5IHx8IDA7XG4gICAgICB0aGlzLl95b3lvID0gISF2YXJzLnlveW8gfHwgISF2YXJzLnlveW9FYXNlO1xuICAgIH1cblxuICAgIHRoaXMuX3RzID0gMTtcblxuICAgIF9zZXREdXJhdGlvbih0aGlzLCArdmFycy5kdXJhdGlvbiwgMSwgMSk7XG5cbiAgICB0aGlzLmRhdGEgPSB2YXJzLmRhdGE7XG5cbiAgICBpZiAoX2NvbnRleHQpIHtcbiAgICAgIHRoaXMuX2N0eCA9IF9jb250ZXh0O1xuXG4gICAgICBfY29udGV4dC5kYXRhLnB1c2godGhpcyk7XG4gICAgfVxuXG4gICAgX3RpY2tlckFjdGl2ZSB8fCBfdGlja2VyLndha2UoKTtcbiAgfVxuXG4gIHZhciBfcHJvdG8gPSBBbmltYXRpb24ucHJvdG90eXBlO1xuXG4gIF9wcm90by5kZWxheSA9IGZ1bmN0aW9uIGRlbGF5KHZhbHVlKSB7XG4gICAgaWYgKHZhbHVlIHx8IHZhbHVlID09PSAwKSB7XG4gICAgICB0aGlzLnBhcmVudCAmJiB0aGlzLnBhcmVudC5zbW9vdGhDaGlsZFRpbWluZyAmJiB0aGlzLnN0YXJ0VGltZSh0aGlzLl9zdGFydCArIHZhbHVlIC0gdGhpcy5fZGVsYXkpO1xuICAgICAgdGhpcy5fZGVsYXkgPSB2YWx1ZTtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9kZWxheTtcbiAgfTtcblxuICBfcHJvdG8uZHVyYXRpb24gPSBmdW5jdGlvbiBkdXJhdGlvbih2YWx1ZSkge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gdGhpcy50b3RhbER1cmF0aW9uKHRoaXMuX3JlcGVhdCA+IDAgPyB2YWx1ZSArICh2YWx1ZSArIHRoaXMuX3JEZWxheSkgKiB0aGlzLl9yZXBlYXQgOiB2YWx1ZSkgOiB0aGlzLnRvdGFsRHVyYXRpb24oKSAmJiB0aGlzLl9kdXI7XG4gIH07XG5cbiAgX3Byb3RvLnRvdGFsRHVyYXRpb24gPSBmdW5jdGlvbiB0b3RhbER1cmF0aW9uKHZhbHVlKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fdER1cjtcbiAgICB9XG5cbiAgICB0aGlzLl9kaXJ0eSA9IDA7XG4gICAgcmV0dXJuIF9zZXREdXJhdGlvbih0aGlzLCB0aGlzLl9yZXBlYXQgPCAwID8gdmFsdWUgOiAodmFsdWUgLSB0aGlzLl9yZXBlYXQgKiB0aGlzLl9yRGVsYXkpIC8gKHRoaXMuX3JlcGVhdCArIDEpKTtcbiAgfTtcblxuICBfcHJvdG8udG90YWxUaW1lID0gZnVuY3Rpb24gdG90YWxUaW1lKF90b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgX3dha2UoKTtcblxuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3RUaW1lO1xuICAgIH1cblxuICAgIHZhciBwYXJlbnQgPSB0aGlzLl9kcDtcblxuICAgIGlmIChwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nICYmIHRoaXMuX3RzKSB7XG4gICAgICBfYWxpZ25QbGF5aGVhZCh0aGlzLCBfdG90YWxUaW1lKTtcblxuICAgICAgIXBhcmVudC5fZHAgfHwgcGFyZW50LnBhcmVudCB8fCBfcG9zdEFkZENoZWNrcyhwYXJlbnQsIHRoaXMpOyAvLyBlZGdlIGNhc2U6IGlmIHRoaXMgaXMgYSBjaGlsZCBvZiBhIHRpbWVsaW5lIHRoYXQgYWxyZWFkeSBjb21wbGV0ZWQsIGZvciBleGFtcGxlLCB3ZSBtdXN0IHJlLWFjdGl2YXRlIHRoZSBwYXJlbnQuXG4gICAgICAvL2luIGNhc2UgYW55IG9mIHRoZSBhbmNlc3RvciB0aW1lbGluZXMgaGFkIGNvbXBsZXRlZCBidXQgc2hvdWxkIG5vdyBiZSBlbmFibGVkLCB3ZSBzaG91bGQgcmVzZXQgdGhlaXIgdG90YWxUaW1lKCkgd2hpY2ggd2lsbCBhbHNvIGVuc3VyZSB0aGF0IHRoZXkncmUgbGluZWQgdXAgcHJvcGVybHkgYW5kIGVuYWJsZWQuIFNraXAgZm9yIGFuaW1hdGlvbnMgdGhhdCBhcmUgb24gdGhlIHJvb3QgKHdhc3RlZnVsKS4gRXhhbXBsZTogYSBUaW1lbGluZUxpdGUuZXhwb3J0Um9vdCgpIGlzIHBlcmZvcm1lZCB3aGVuIHRoZXJlJ3MgYSBwYXVzZWQgdHdlZW4gb24gdGhlIHJvb3QsIHRoZSBleHBvcnQgd2lsbCBub3QgY29tcGxldGUgdW50aWwgdGhhdCB0d2VlbiBpcyB1bnBhdXNlZCwgYnV0IGltYWdpbmUgYSBjaGlsZCBnZXRzIHJlc3RhcnRlZCBsYXRlciwgYWZ0ZXIgYWxsIFt1bnBhdXNlZF0gdHdlZW5zIGhhdmUgY29tcGxldGVkLiBUaGUgc3RhcnQgb2YgdGhhdCBjaGlsZCB3b3VsZCBnZXQgcHVzaGVkIG91dCwgYnV0IG9uZSBvZiB0aGUgYW5jZXN0b3JzIG1heSBoYXZlIGNvbXBsZXRlZC5cblxuICAgICAgd2hpbGUgKHBhcmVudCAmJiBwYXJlbnQucGFyZW50KSB7XG4gICAgICAgIGlmIChwYXJlbnQucGFyZW50Ll90aW1lICE9PSBwYXJlbnQuX3N0YXJ0ICsgKHBhcmVudC5fdHMgPj0gMCA/IHBhcmVudC5fdFRpbWUgLyBwYXJlbnQuX3RzIDogKHBhcmVudC50b3RhbER1cmF0aW9uKCkgLSBwYXJlbnQuX3RUaW1lKSAvIC1wYXJlbnQuX3RzKSkge1xuICAgICAgICAgIHBhcmVudC50b3RhbFRpbWUocGFyZW50Ll90VGltZSwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBwYXJlbnQgPSBwYXJlbnQucGFyZW50O1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMucGFyZW50ICYmIHRoaXMuX2RwLmF1dG9SZW1vdmVDaGlsZHJlbiAmJiAodGhpcy5fdHMgPiAwICYmIF90b3RhbFRpbWUgPCB0aGlzLl90RHVyIHx8IHRoaXMuX3RzIDwgMCAmJiBfdG90YWxUaW1lID4gMCB8fCAhdGhpcy5fdER1ciAmJiAhX3RvdGFsVGltZSkpIHtcbiAgICAgICAgLy9pZiB0aGUgYW5pbWF0aW9uIGRvZXNuJ3QgaGF2ZSBhIHBhcmVudCwgcHV0IGl0IGJhY2sgaW50byBpdHMgbGFzdCBwYXJlbnQgKHJlY29yZGVkIGFzIF9kcCBmb3IgZXhhY3RseSBjYXNlcyBsaWtlIHRoaXMpLiBMaW1pdCB0byBwYXJlbnRzIHdpdGggYXV0b1JlbW92ZUNoaWxkcmVuIChsaWtlIGdsb2JhbFRpbWVsaW5lKSBzbyB0aGF0IGlmIHRoZSB1c2VyIG1hbnVhbGx5IHJlbW92ZXMgYW4gYW5pbWF0aW9uIGZyb20gYSB0aW1lbGluZSBhbmQgdGhlbiBhbHRlcnMgaXRzIHBsYXloZWFkLCBpdCBkb2Vzbid0IGdldCBhZGRlZCBiYWNrIGluLlxuICAgICAgICBfYWRkVG9UaW1lbGluZSh0aGlzLl9kcCwgdGhpcywgdGhpcy5fc3RhcnQgLSB0aGlzLl9kZWxheSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuX3RUaW1lICE9PSBfdG90YWxUaW1lIHx8ICF0aGlzLl9kdXIgJiYgIXN1cHByZXNzRXZlbnRzIHx8IHRoaXMuX2luaXR0ZWQgJiYgTWF0aC5hYnModGhpcy5felRpbWUpID09PSBfdGlueU51bSB8fCAhdGhpcy5faW5pdHRlZCAmJiB0aGlzLl9kdXIgJiYgX3RvdGFsVGltZSB8fCAhX3RvdGFsVGltZSAmJiAhdGhpcy5faW5pdHRlZCAmJiAodGhpcy5hZGQgfHwgdGhpcy5fcHRMb29rdXApKSB7XG4gICAgICAvLyBjaGVjayBmb3IgX3B0TG9va3VwIG9uIGEgVHdlZW4gaW5zdGFuY2UgdG8gZW5zdXJlIGl0IGhhcyBhY3R1YWxseSBmaW5pc2hlZCBiZWluZyBpbnN0YW50aWF0ZWQsIG90aGVyd2lzZSBpZiB0aGlzLnJldmVyc2UoKSBnZXRzIGNhbGxlZCBpbiB0aGUgQW5pbWF0aW9uIGNvbnN0cnVjdG9yLCBpdCBjb3VsZCB0cmlnZ2VyIGEgcmVuZGVyKCkgaGVyZSBldmVuIHRob3VnaCB0aGUgX3RhcmdldHMgd2VyZW4ndCBwb3B1bGF0ZWQsIHRodXMgd2hlbiBfaW5pdCgpIGlzIGNhbGxlZCB0aGVyZSB3b24ndCBiZSBhbnkgUHJvcFR3ZWVucyAoaXQnbGwgYWN0IGxpa2UgdGhlIHR3ZWVuIGlzIG5vbi1mdW5jdGlvbmFsKVxuICAgICAgdGhpcy5fdHMgfHwgKHRoaXMuX3BUaW1lID0gX3RvdGFsVGltZSk7IC8vIG90aGVyd2lzZSwgaWYgYW4gYW5pbWF0aW9uIGlzIHBhdXNlZCwgdGhlbiB0aGUgcGxheWhlYWQgaXMgbW92ZWQgYmFjayB0byB6ZXJvLCB0aGVuIHJlc3VtZWQsIGl0J2QgcmV2ZXJ0IGJhY2sgdG8gdGhlIG9yaWdpbmFsIHRpbWUgYXQgdGhlIHBhdXNlXG4gICAgICAvL2lmICghdGhpcy5fbG9jaykgeyAvLyBhdm9pZCBlbmRsZXNzIHJlY3Vyc2lvbiAobm90IHN1cmUgd2UgbmVlZCB0aGlzIHlldCBvciBpZiBpdCdzIHdvcnRoIHRoZSBwZXJmb3JtYW5jZSBoaXQpXG4gICAgICAvLyAgIHRoaXMuX2xvY2sgPSAxO1xuXG4gICAgICBfbGF6eVNhZmVSZW5kZXIodGhpcywgX3RvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMpOyAvLyAgIHRoaXMuX2xvY2sgPSAwO1xuICAgICAgLy99XG5cbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8udGltZSA9IGZ1bmN0aW9uIHRpbWUodmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZShNYXRoLm1pbih0aGlzLnRvdGFsRHVyYXRpb24oKSwgdmFsdWUgKyBfZWxhcHNlZEN5Y2xlRHVyYXRpb24odGhpcykpICUgKHRoaXMuX2R1ciArIHRoaXMuX3JEZWxheSkgfHwgKHZhbHVlID8gdGhpcy5fZHVyIDogMCksIHN1cHByZXNzRXZlbnRzKSA6IHRoaXMuX3RpbWU7IC8vIG5vdGU6IGlmIHRoZSBtb2R1bHVzIHJlc3VsdHMgaW4gMCwgdGhlIHBsYXloZWFkIGNvdWxkIGJlIGV4YWN0bHkgYXQgdGhlIGVuZCBvciB0aGUgYmVnaW5uaW5nLCBhbmQgd2UgYWx3YXlzIGRlZmVyIHRvIHRoZSBFTkQgd2l0aCBhIG5vbi16ZXJvIHZhbHVlLCBvdGhlcndpc2UgaWYgeW91IHNldCB0aGUgdGltZSgpIHRvIHRoZSB2ZXJ5IGVuZCAoZHVyYXRpb24oKSksIGl0IHdvdWxkIHJlbmRlciBhdCB0aGUgU1RBUlQhXG4gIH07XG5cbiAgX3Byb3RvLnRvdGFsUHJvZ3Jlc3MgPSBmdW5jdGlvbiB0b3RhbFByb2dyZXNzKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gdGhpcy50b3RhbFRpbWUodGhpcy50b3RhbER1cmF0aW9uKCkgKiB2YWx1ZSwgc3VwcHJlc3NFdmVudHMpIDogdGhpcy50b3RhbER1cmF0aW9uKCkgPyBNYXRoLm1pbigxLCB0aGlzLl90VGltZSAvIHRoaXMuX3REdXIpIDogdGhpcy5yYXdUaW1lKCkgPj0gMCAmJiB0aGlzLl9pbml0dGVkID8gMSA6IDA7XG4gIH07XG5cbiAgX3Byb3RvLnByb2dyZXNzID0gZnVuY3Rpb24gcHJvZ3Jlc3ModmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZSh0aGlzLmR1cmF0aW9uKCkgKiAodGhpcy5feW95byAmJiAhKHRoaXMuaXRlcmF0aW9uKCkgJiAxKSA/IDEgLSB2YWx1ZSA6IHZhbHVlKSArIF9lbGFwc2VkQ3ljbGVEdXJhdGlvbih0aGlzKSwgc3VwcHJlc3NFdmVudHMpIDogdGhpcy5kdXJhdGlvbigpID8gTWF0aC5taW4oMSwgdGhpcy5fdGltZSAvIHRoaXMuX2R1cikgOiB0aGlzLnJhd1RpbWUoKSA+IDAgPyAxIDogMDtcbiAgfTtcblxuICBfcHJvdG8uaXRlcmF0aW9uID0gZnVuY3Rpb24gaXRlcmF0aW9uKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIHZhciBjeWNsZUR1cmF0aW9uID0gdGhpcy5kdXJhdGlvbigpICsgdGhpcy5fckRlbGF5O1xuXG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZSh0aGlzLl90aW1lICsgKHZhbHVlIC0gMSkgKiBjeWNsZUR1cmF0aW9uLCBzdXBwcmVzc0V2ZW50cykgOiB0aGlzLl9yZXBlYXQgPyBfYW5pbWF0aW9uQ3ljbGUodGhpcy5fdFRpbWUsIGN5Y2xlRHVyYXRpb24pICsgMSA6IDE7XG4gIH0gLy8gcG90ZW50aWFsIGZ1dHVyZSBhZGRpdGlvbjpcbiAgLy8gaXNQbGF5aW5nQmFja3dhcmRzKCkge1xuICAvLyBcdGxldCBhbmltYXRpb24gPSB0aGlzLFxuICAvLyBcdFx0b3JpZW50YXRpb24gPSAxOyAvLyAxID0gZm9yd2FyZCwgLTEgPSBiYWNrd2FyZFxuICAvLyBcdHdoaWxlIChhbmltYXRpb24pIHtcbiAgLy8gXHRcdG9yaWVudGF0aW9uICo9IGFuaW1hdGlvbi5yZXZlcnNlZCgpIHx8IChhbmltYXRpb24ucmVwZWF0KCkgJiYgIShhbmltYXRpb24uaXRlcmF0aW9uKCkgJiAxKSkgPyAtMSA6IDE7XG4gIC8vIFx0XHRhbmltYXRpb24gPSBhbmltYXRpb24ucGFyZW50O1xuICAvLyBcdH1cbiAgLy8gXHRyZXR1cm4gb3JpZW50YXRpb24gPCAwO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG8udGltZVNjYWxlID0gZnVuY3Rpb24gdGltZVNjYWxlKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3J0cyA9PT0gLV90aW55TnVtID8gMCA6IHRoaXMuX3J0czsgLy8gcmVjb3JkZWQgdGltZVNjYWxlLiBTcGVjaWFsIGNhc2U6IGlmIHNvbWVvbmUgY2FsbHMgcmV2ZXJzZSgpIG9uIGFuIGFuaW1hdGlvbiB3aXRoIHRpbWVTY2FsZSBvZiAwLCB3ZSBhc3NpZ24gaXQgLV90aW55TnVtIHRvIHJlbWVtYmVyIGl0J3MgcmV2ZXJzZWQuXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuX3J0cyA9PT0gdmFsdWUpIHtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHZhciB0VGltZSA9IHRoaXMucGFyZW50ICYmIHRoaXMuX3RzID8gX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUodGhpcy5wYXJlbnQuX3RpbWUsIHRoaXMpIDogdGhpcy5fdFRpbWUsXG4gICAgICAgIC8vIG1ha2Ugc3VyZSB0byBkbyB0aGUgcGFyZW50VG9DaGlsZFRvdGFsVGltZSgpIEJFRk9SRSBzZXR0aW5nIHRoZSBuZXcgX3RzIGJlY2F1c2UgdGhlIG9sZCBvbmUgbXVzdCBiZSB1c2VkIGluIHRoYXQgY2FsY3VsYXRpb24uXG4gICAgd2FzUmV2ZXJzZWQgPSB0aGlzLl9ydHMgPCAwOyAvLyBmdXR1cmUgYWRkaXRpb24/IFVwIHNpZGU6IGZhc3QgYW5kIG1pbmltYWwgZmlsZSBzaXplLiBEb3duIHNpZGU6IG9ubHkgd29ya3Mgb24gdGhpcyBhbmltYXRpb247IGlmIGEgdGltZWxpbmUgaXMgcmV2ZXJzZWQsIGZvciBleGFtcGxlLCBpdHMgY2hpbGRyZW5zJyBvblJldmVyc2Ugd291bGRuJ3QgZ2V0IGNhbGxlZC5cbiAgICAvLygrdmFsdWUgPCAwICYmIHRoaXMuX3J0cyA+PSAwKSAmJiBfY2FsbGJhY2sodGhpcywgXCJvblJldmVyc2VcIiwgdHJ1ZSk7XG4gICAgLy8gcHJpb3JpdGl6ZSByZW5kZXJpbmcgd2hlcmUgdGhlIHBhcmVudCdzIHBsYXloZWFkIGxpbmVzIHVwIGluc3RlYWQgb2YgdGhpcy5fdFRpbWUgYmVjYXVzZSB0aGVyZSBjb3VsZCBiZSBhIHR3ZWVuIHRoYXQncyBhbmltYXRpbmcgYW5vdGhlciB0d2VlbidzIHRpbWVTY2FsZSBpbiB0aGUgc2FtZSByZW5kZXJpbmcgbG9vcCAoc2FtZSBwYXJlbnQpLCB0aHVzIGlmIHRoZSB0aW1lU2NhbGUgdHdlZW4gcmVuZGVycyBmaXJzdCwgaXQgd291bGQgYWx0ZXIgX3N0YXJ0IEJFRk9SRSBfdFRpbWUgd2FzIHNldCBvbiB0aGF0IHRpY2sgKGluIHRoZSByZW5kZXJpbmcgbG9vcCksIGVmZmVjdGl2ZWx5IGZyZWV6aW5nIGl0IHVudGlsIHRoZSB0aW1lU2NhbGUgdHdlZW4gZmluaXNoZXMuXG5cbiAgICB0aGlzLl9ydHMgPSArdmFsdWUgfHwgMDtcbiAgICB0aGlzLl90cyA9IHRoaXMuX3BzIHx8IHZhbHVlID09PSAtX3RpbnlOdW0gPyAwIDogdGhpcy5fcnRzOyAvLyBfdHMgaXMgdGhlIGZ1bmN0aW9uYWwgdGltZVNjYWxlIHdoaWNoIHdvdWxkIGJlIDAgaWYgdGhlIGFuaW1hdGlvbiBpcyBwYXVzZWQuXG5cbiAgICB2YXIgdER1ciA9IHRoaXMudG90YWxEdXJhdGlvbigpO1xuICAgIGlmICh3YXNSZXZlcnNlZCAhPT0gdGhpcy5fcnRzIDwgMCB8fCB0VGltZSA+IDAgJiYgdFRpbWUgPCB0RHVyKSB0aGlzLnRvdGFsVGltZShfY2xhbXAoLU1hdGguYWJzKHRoaXMuX2RlbGF5KSwgdER1ciwgdFRpbWUpLCBzdXBwcmVzc0V2ZW50cyAhPT0gZmFsc2UpO1xuXG4gICAgX3NldEVuZCh0aGlzKTsgLy8gaWYgcGFyZW50LnNtb290aENoaWxkVGltaW5nIHdhcyBmYWxzZSwgdGhlIGVuZCB0aW1lIGRpZG4ndCBnZXQgdXBkYXRlZCBpbiB0aGUgX2FsaWduUGxheWhlYWQoKSBtZXRob2QsIHNvIGRvIGl0IGhlcmUuXG5cblxuICAgIHJldHVybiBfcmVjYWNoZUFuY2VzdG9ycyh0aGlzKTtcbiAgfTtcblxuICBfcHJvdG8ucGF1c2VkID0gZnVuY3Rpb24gcGF1c2VkKHZhbHVlKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fcHM7XG4gICAgfSAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gLSBpZiBhbiBhbmltYXRpb24gaXMgcmVtb3ZlZCBmcm9tIGl0cyBwYXJlbnQgYW5kIHRoZW4gLnJlc3RhcnQoKSBvciAucGxheSgpIG9yIC5yZXN1bWUoKSBpcyBjYWxsZWQsIHBlcmhhcHMgd2Ugc2hvdWxkIGZvcmNlIGl0IGJhY2sgaW50byB0aGUgZ2xvYmFsVGltZWxpbmUgYnV0IGJlIGNhcmVmdWwgYmVjYXVzZSB3aGF0IGlmIGl0J3MgYWxyZWFkeSBhdCBpdHMgZW5kPyBXZSBkb24ndCB3YW50IGl0IHRvIGp1c3QgcGVyc2lzdCBmb3JldmVyIGFuZCBub3QgZ2V0IHJlbGVhc2VkIGZvciBHQy5cbiAgICAvLyAhdGhpcy5wYXJlbnQgJiYgIXZhbHVlICYmIHRoaXMuX3RUaW1lIDwgdGhpcy5fdER1ciAmJiB0aGlzICE9PSBfZ2xvYmFsVGltZWxpbmUgJiYgX2dsb2JhbFRpbWVsaW5lLmFkZCh0aGlzKTtcblxuXG4gICAgaWYgKHRoaXMuX3BzICE9PSB2YWx1ZSkge1xuICAgICAgdGhpcy5fcHMgPSB2YWx1ZTtcblxuICAgICAgaWYgKHZhbHVlKSB7XG4gICAgICAgIHRoaXMuX3BUaW1lID0gdGhpcy5fdFRpbWUgfHwgTWF0aC5tYXgoLXRoaXMuX2RlbGF5LCB0aGlzLnJhd1RpbWUoKSk7IC8vIGlmIHRoZSBwYXVzZSBvY2N1cnMgZHVyaW5nIHRoZSBkZWxheSBwaGFzZSwgbWFrZSBzdXJlIHRoYXQncyBmYWN0b3JlZCBpbiB3aGVuIHJlc3VtaW5nLlxuXG4gICAgICAgIHRoaXMuX3RzID0gdGhpcy5fYWN0ID0gMDsgLy8gX3RzIGlzIHRoZSBmdW5jdGlvbmFsIHRpbWVTY2FsZSwgc28gYSBwYXVzZWQgdHdlZW4gd291bGQgZWZmZWN0aXZlbHkgaGF2ZSBhIHRpbWVTY2FsZSBvZiAwLiBXZSByZWNvcmQgdGhlIFwicmVhbFwiIHRpbWVTY2FsZSBhcyBfcnRzIChyZWNvcmRlZCB0aW1lIHNjYWxlKVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgX3dha2UoKTtcblxuICAgICAgICB0aGlzLl90cyA9IHRoaXMuX3J0czsgLy9vbmx5IGRlZmVyIHRvIF9wVGltZSAocGF1c2VUaW1lKSBpZiB0VGltZSBpcyB6ZXJvLiBSZW1lbWJlciwgc29tZW9uZSBjb3VsZCBwYXVzZSgpIGFuIGFuaW1hdGlvbiwgdGhlbiBzY3J1YiB0aGUgcGxheWhlYWQgYW5kIHJlc3VtZSgpLiBJZiB0aGUgcGFyZW50IGRvZXNuJ3QgaGF2ZSBzbW9vdGhDaGlsZFRpbWluZywgd2UgcmVuZGVyIGF0IHRoZSByYXdUaW1lKCkgYmVjYXVzZSB0aGUgc3RhcnRUaW1lIHdvbid0IGdldCB1cGRhdGVkLlxuICAgICAgICAvLyBBdCBwcm9ncmVzcz09PTEsIG51ZGdlIF90VGltZSBzbyB0aGUgcmVzdW1lIHJlbmRlciBydW5zIChhdXRvUmVtb3ZlQ2hpbGRyZW4gLyBwcm9ncmVzcygxKS5wYXVzZSgpLnBsYXkoKSkuIERvbid0IHN1cHByZXNzIGlmIGEgbmV2ZXItcmVuZGVyZWQgemVyby1kdXJhdGlvbiBjaGlsZCAoZS5nLiBkZWxheWVkQ2FsbCgwKSBzY2hlZHVsZWQgd2hpbGUgaWRsZSkgc2l0cyBvbiB0aGUgcGxheWhlYWQgXHUyMDE0IHN1cHByZXNzIHdvdWxkIGNvbXBsZXRlIGl0IHNpbGVudGx5IGFuZCBpdCB3b3VsZCBuZXZlciBmaXJlLlxuXG4gICAgICAgIHZhciB0VGltZSA9IHRoaXMucGFyZW50ICYmICF0aGlzLnBhcmVudC5zbW9vdGhDaGlsZFRpbWluZyA/IHRoaXMucmF3VGltZSgpIDogdGhpcy5fdFRpbWUgfHwgdGhpcy5fcFRpbWUsXG4gICAgICAgICAgICBzdXBwcmVzcyA9IHRoaXMucHJvZ3Jlc3MoKSA9PT0gMSAmJiBNYXRoLmFicyh0aGlzLl96VGltZSkgIT09IF90aW55TnVtLFxuICAgICAgICAgICAgY2hpbGQ7XG5cbiAgICAgICAgaWYgKHN1cHByZXNzKSB7XG4gICAgICAgICAgdGhpcy5fdFRpbWUgLT0gX3RpbnlOdW07XG4gICAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgICAgICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgICAgICAgaWYgKCFjaGlsZC5fZHVyICYmIGNoaWxkLl96VGltZSA8IDAgJiYgY2hpbGQuX3RzICYmIGNoaWxkLl9zdGFydCA8PSB0VGltZSArIF90aW55TnVtKSB7XG4gICAgICAgICAgICAgIHN1cHByZXNzID0gZmFsc2U7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMudG90YWxUaW1lKHRUaW1lLCBzdXBwcmVzcyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvLnN0YXJ0VGltZSA9IGZ1bmN0aW9uIHN0YXJ0VGltZSh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLl9zdGFydCA9IF9yb3VuZFByZWNpc2UodmFsdWUpO1xuICAgICAgdmFyIHBhcmVudCA9IHRoaXMucGFyZW50IHx8IHRoaXMuX2RwO1xuICAgICAgcGFyZW50ICYmIChwYXJlbnQuX3NvcnQgfHwgIXRoaXMucGFyZW50KSAmJiBfYWRkVG9UaW1lbGluZShwYXJlbnQsIHRoaXMsIHRoaXMuX3N0YXJ0IC0gdGhpcy5fZGVsYXkpO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3N0YXJ0O1xuICB9O1xuXG4gIF9wcm90by5lbmRUaW1lID0gZnVuY3Rpb24gZW5kVGltZShpbmNsdWRlUmVwZWF0cykge1xuICAgIHJldHVybiB0aGlzLl9zdGFydCArIChfaXNOb3RGYWxzZShpbmNsdWRlUmVwZWF0cykgPyB0aGlzLnRvdGFsRHVyYXRpb24oKSA6IHRoaXMuZHVyYXRpb24oKSkgLyBNYXRoLmFicyh0aGlzLl90cyB8fCAxKTtcbiAgfTtcblxuICBfcHJvdG8ucmF3VGltZSA9IGZ1bmN0aW9uIHJhd1RpbWUod3JhcFJlcGVhdHMpIHtcbiAgICB2YXIgcGFyZW50ID0gdGhpcy5wYXJlbnQgfHwgdGhpcy5fZHA7IC8vIF9kcCA9IGRldGFjaGVkIHBhcmVudFxuXG4gICAgcmV0dXJuICFwYXJlbnQgPyB0aGlzLl90VGltZSA6IHdyYXBSZXBlYXRzICYmICghdGhpcy5fdHMgfHwgdGhpcy5fcmVwZWF0ICYmIHRoaXMuX3RpbWUgJiYgdGhpcy50b3RhbFByb2dyZXNzKCkgPCAxKSA/IHRoaXMuX3RUaW1lICUgKHRoaXMuX2R1ciArIHRoaXMuX3JEZWxheSkgOiAhdGhpcy5fdHMgPyB0aGlzLl90VGltZSA6IF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lKHBhcmVudC5yYXdUaW1lKHdyYXBSZXBlYXRzKSwgdGhpcyk7XG4gIH07XG5cbiAgX3Byb3RvLnJldmVydCA9IGZ1bmN0aW9uIHJldmVydChjb25maWcpIHtcbiAgICBpZiAoY29uZmlnID09PSB2b2lkIDApIHtcbiAgICAgIGNvbmZpZyA9IF9yZXZlcnRDb25maWc7XG4gICAgfVxuXG4gICAgdmFyIHByZXZJc1JldmVydGluZyA9IF9yZXZlcnRpbmc7XG4gICAgX3JldmVydGluZyA9IGNvbmZpZztcblxuICAgIGlmIChfaXNSZXZlcnRXb3J0aHkodGhpcykpIHtcbiAgICAgIHRoaXMudGltZWxpbmUgJiYgdGhpcy50aW1lbGluZS5yZXZlcnQoY29uZmlnKTtcbiAgICAgIHRoaXMudG90YWxUaW1lKC0wLjAxLCBjb25maWcuc3VwcHJlc3NFdmVudHMpO1xuICAgIH1cblxuICAgIHRoaXMuZGF0YSAhPT0gXCJuZXN0ZWRcIiAmJiBjb25maWcua2lsbCAhPT0gZmFsc2UgJiYgdGhpcy5raWxsKCk7XG4gICAgX3JldmVydGluZyA9IHByZXZJc1JldmVydGluZztcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8uZ2xvYmFsVGltZSA9IGZ1bmN0aW9uIGdsb2JhbFRpbWUocmF3VGltZSkge1xuICAgIHZhciBhbmltYXRpb24gPSB0aGlzLFxuICAgICAgICB0aW1lID0gYXJndW1lbnRzLmxlbmd0aCA/IHJhd1RpbWUgOiBhbmltYXRpb24ucmF3VGltZSgpO1xuXG4gICAgd2hpbGUgKGFuaW1hdGlvbikge1xuICAgICAgdGltZSA9IGFuaW1hdGlvbi5fc3RhcnQgKyB0aW1lIC8gKE1hdGguYWJzKGFuaW1hdGlvbi5fdHMpIHx8IDEpO1xuICAgICAgYW5pbWF0aW9uID0gYW5pbWF0aW9uLl9kcDtcbiAgICB9XG5cbiAgICByZXR1cm4gIXRoaXMucGFyZW50ICYmIHRoaXMuX3NhdCA/IHRoaXMuX3NhdC5nbG9iYWxUaW1lKHJhd1RpbWUpIDogdGltZTsgLy8gdGhlIF9zdGFydEF0IHR3ZWVucyBmb3IgLmZyb21UbygpIGFuZCAuZnJvbSgpIHRoYXQgaGF2ZSBpbW1lZGlhdGVSZW5kZXIgc2hvdWxkIGFsd2F5cyBiZSBGSVJTVCBpbiB0aGUgdGltZWxpbmUgKGltcG9ydGFudCBmb3IgY29udGV4dC5yZXZlcnQoKSkuIFwiX3NhdFwiIHN0YW5kcyBmb3IgX3N0YXJ0QXRUd2VlbiwgcmVmZXJyaW5nIHRvIHRoZSBwYXJlbnQgdHdlZW4gdGhhdCBjcmVhdGVkIHRoZSBfc3RhcnRBdC4gV2UgbXVzdCBkaXNjZXJuIGlmIHRoYXQgdHdlZW4gaGFkIGltbWVkaWF0ZVJlbmRlciBzbyB0aGF0IHdlIGNhbiBrbm93IHdoZXRoZXIgb3Igbm90IHRvIHByaW9yaXRpemUgaXQgaW4gcmV2ZXJ0KCkuXG4gIH07XG5cbiAgX3Byb3RvLnJlcGVhdCA9IGZ1bmN0aW9uIHJlcGVhdCh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLl9yZXBlYXQgPSB2YWx1ZSA9PT0gSW5maW5pdHkgPyAtMiA6IHZhbHVlO1xuICAgICAgcmV0dXJuIF9vblVwZGF0ZVRvdGFsRHVyYXRpb24odGhpcyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3JlcGVhdCA9PT0gLTIgPyBJbmZpbml0eSA6IHRoaXMuX3JlcGVhdDtcbiAgfTtcblxuICBfcHJvdG8ucmVwZWF0RGVsYXkgPSBmdW5jdGlvbiByZXBlYXREZWxheSh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB2YXIgdGltZSA9IHRoaXMuX3RpbWU7XG4gICAgICB0aGlzLl9yRGVsYXkgPSB2YWx1ZTtcblxuICAgICAgX29uVXBkYXRlVG90YWxEdXJhdGlvbih0aGlzKTtcblxuICAgICAgcmV0dXJuIHRpbWUgPyB0aGlzLnRpbWUodGltZSkgOiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9yRGVsYXk7XG4gIH07XG5cbiAgX3Byb3RvLnlveW8gPSBmdW5jdGlvbiB5b3lvKHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuX3lveW8gPSB2YWx1ZTtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl95b3lvO1xuICB9O1xuXG4gIF9wcm90by5zZWVrID0gZnVuY3Rpb24gc2Vlayhwb3NpdGlvbiwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICByZXR1cm4gdGhpcy50b3RhbFRpbWUoX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pLCBfaXNOb3RGYWxzZShzdXBwcmVzc0V2ZW50cykpO1xuICB9O1xuXG4gIF9wcm90by5yZXN0YXJ0ID0gZnVuY3Rpb24gcmVzdGFydChpbmNsdWRlRGVsYXksIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgdGhpcy5wbGF5KCkudG90YWxUaW1lKGluY2x1ZGVEZWxheSA/IC10aGlzLl9kZWxheSA6IDAsIF9pc05vdEZhbHNlKHN1cHByZXNzRXZlbnRzKSk7XG4gICAgdGhpcy5fZHVyIHx8ICh0aGlzLl96VGltZSA9IC1fdGlueU51bSk7IC8vIGVuc3VyZXMgb25Db21wbGV0ZSBmaXJlcyBvbiBhIHplcm8tZHVyYXRpb24gYW5pbWF0aW9uIHRoYXQgZ2V0cyByZXN0YXJ0ZWQuXG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8ucGxheSA9IGZ1bmN0aW9uIHBsYXkoZnJvbSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBmcm9tICE9IG51bGwgJiYgdGhpcy5zZWVrKGZyb20sIHN1cHByZXNzRXZlbnRzKTtcbiAgICByZXR1cm4gdGhpcy5yZXZlcnNlZChmYWxzZSkucGF1c2VkKGZhbHNlKTtcbiAgfTtcblxuICBfcHJvdG8ucmV2ZXJzZSA9IGZ1bmN0aW9uIHJldmVyc2UoZnJvbSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBmcm9tICE9IG51bGwgJiYgdGhpcy5zZWVrKGZyb20gfHwgdGhpcy50b3RhbER1cmF0aW9uKCksIHN1cHByZXNzRXZlbnRzKTtcbiAgICByZXR1cm4gdGhpcy5yZXZlcnNlZCh0cnVlKS5wYXVzZWQoZmFsc2UpO1xuICB9O1xuXG4gIF9wcm90by5wYXVzZSA9IGZ1bmN0aW9uIHBhdXNlKGF0VGltZSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBhdFRpbWUgIT0gbnVsbCAmJiB0aGlzLnNlZWsoYXRUaW1lLCBzdXBwcmVzc0V2ZW50cyk7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkKHRydWUpO1xuICB9O1xuXG4gIF9wcm90by5yZXN1bWUgPSBmdW5jdGlvbiByZXN1bWUoKSB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkKGZhbHNlKTtcbiAgfTtcblxuICBfcHJvdG8ucmV2ZXJzZWQgPSBmdW5jdGlvbiByZXZlcnNlZCh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICAhIXZhbHVlICE9PSB0aGlzLnJldmVyc2VkKCkgJiYgdGhpcy50aW1lU2NhbGUoLXRoaXMuX3J0cyB8fCAodmFsdWUgPyAtX3RpbnlOdW0gOiAwKSk7IC8vIGluIGNhc2UgdGltZVNjYWxlIGlzIHplcm8sIHJldmVyc2luZyB3b3VsZCBoYXZlIG5vIGVmZmVjdCBzbyB3ZSB1c2UgX3RpbnlOdW0uXG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9ydHMgPCAwO1xuICB9O1xuXG4gIF9wcm90by5pbnZhbGlkYXRlID0gZnVuY3Rpb24gaW52YWxpZGF0ZSgpIHtcbiAgICB0aGlzLl9pbml0dGVkID0gdGhpcy5fYWN0ID0gMDtcbiAgICB0aGlzLl96VGltZSA9IC1fdGlueU51bTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8uaXNBY3RpdmUgPSBmdW5jdGlvbiBpc0FjdGl2ZSgpIHtcbiAgICB2YXIgcGFyZW50ID0gdGhpcy5wYXJlbnQgfHwgdGhpcy5fZHAsXG4gICAgICAgIHN0YXJ0ID0gdGhpcy5fc3RhcnQsXG4gICAgICAgIHJhd1RpbWU7XG4gICAgcmV0dXJuICEhKCFwYXJlbnQgfHwgdGhpcy5fdHMgJiYgdGhpcy5faW5pdHRlZCAmJiBwYXJlbnQuaXNBY3RpdmUoKSAmJiAocmF3VGltZSA9IHBhcmVudC5yYXdUaW1lKHRydWUpKSA+PSBzdGFydCAmJiByYXdUaW1lIDwgdGhpcy5lbmRUaW1lKHRydWUpIC0gX3RpbnlOdW0pO1xuICB9O1xuXG4gIF9wcm90by5ldmVudENhbGxiYWNrID0gZnVuY3Rpb24gZXZlbnRDYWxsYmFjayh0eXBlLCBjYWxsYmFjaywgcGFyYW1zKSB7XG4gICAgdmFyIHZhcnMgPSB0aGlzLnZhcnM7XG5cbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCA+IDEpIHtcbiAgICAgIGlmICghY2FsbGJhY2spIHtcbiAgICAgICAgZGVsZXRlIHZhcnNbdHlwZV07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2YXJzW3R5cGVdID0gY2FsbGJhY2s7XG4gICAgICAgIHBhcmFtcyAmJiAodmFyc1t0eXBlICsgXCJQYXJhbXNcIl0gPSBwYXJhbXMpO1xuICAgICAgICB0eXBlID09PSBcIm9uVXBkYXRlXCIgJiYgKHRoaXMuX29uVXBkYXRlID0gY2FsbGJhY2spO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gdGhpcztcbiAgICB9XG5cbiAgICByZXR1cm4gdmFyc1t0eXBlXTtcbiAgfTtcblxuICBfcHJvdG8udGhlbiA9IGZ1bmN0aW9uIHRoZW4ob25GdWxmaWxsZWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXMsXG4gICAgICAgIHByZXZQcm9tID0gc2VsZi5fcHJvbTtcbiAgICByZXR1cm4gbmV3IFByb21pc2UoZnVuY3Rpb24gKHJlc29sdmUpIHtcbiAgICAgIHZhciBmID0gX2lzRnVuY3Rpb24ob25GdWxmaWxsZWQpID8gb25GdWxmaWxsZWQgOiBfcGFzc1Rocm91Z2gsXG4gICAgICAgICAgX3Jlc29sdmUgPSBmdW5jdGlvbiBfcmVzb2x2ZSgpIHtcbiAgICAgICAgdmFyIF90aGVuID0gc2VsZi50aGVuO1xuICAgICAgICBzZWxmLnRoZW4gPSBudWxsOyAvLyB0ZW1wb3JhcmlseSBudWxsIHRoZSB0aGVuKCkgbWV0aG9kIHRvIGF2b2lkIGFuIGluZmluaXRlIGxvb3AgKHNlZSBodHRwczovL2dpdGh1Yi5jb20vZ3JlZW5zb2NrL0dTQVAvaXNzdWVzLzMyMilcblxuICAgICAgICBwcmV2UHJvbSAmJiBwcmV2UHJvbSgpO1xuICAgICAgICBfaXNGdW5jdGlvbihmKSAmJiAoZiA9IGYoc2VsZikpICYmIChmLnRoZW4gfHwgZiA9PT0gc2VsZikgJiYgKHNlbGYudGhlbiA9IF90aGVuKTtcbiAgICAgICAgcmVzb2x2ZShmKTtcbiAgICAgICAgc2VsZi50aGVuID0gX3RoZW47XG4gICAgICB9O1xuXG4gICAgICBpZiAoc2VsZi5faW5pdHRlZCAmJiBzZWxmLnRvdGFsUHJvZ3Jlc3MoKSA9PT0gMSAmJiBzZWxmLl90cyA+PSAwIHx8ICFzZWxmLl90VGltZSAmJiBzZWxmLl90cyA8IDApIHtcbiAgICAgICAgX3Jlc29sdmUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuX3Byb20gPSBfcmVzb2x2ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfTtcblxuICBfcHJvdG8ua2lsbCA9IGZ1bmN0aW9uIGtpbGwoKSB7XG4gICAgX2ludGVycnVwdCh0aGlzKTtcbiAgfTtcblxuICByZXR1cm4gQW5pbWF0aW9uO1xufSgpO1xuXG5fc2V0RGVmYXVsdHMoQW5pbWF0aW9uLnByb3RvdHlwZSwge1xuICBfdGltZTogMCxcbiAgX3N0YXJ0OiAwLFxuICBfZW5kOiAwLFxuICBfdFRpbWU6IDAsXG4gIF90RHVyOiAwLFxuICBfZGlydHk6IDAsXG4gIF9yZXBlYXQ6IDAsXG4gIF95b3lvOiBmYWxzZSxcbiAgcGFyZW50OiBudWxsLFxuICBfaW5pdHRlZDogZmFsc2UsXG4gIF9yRGVsYXk6IDAsXG4gIF90czogMSxcbiAgX2RwOiAwLFxuICByYXRpbzogMCxcbiAgX3pUaW1lOiAtX3RpbnlOdW0sXG4gIF9wcm9tOiAwLFxuICBfcHM6IGZhbHNlLFxuICBfcnRzOiAxXG59KTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBUSU1FTElORVxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cblxuZXhwb3J0IHZhciBUaW1lbGluZSA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoX0FuaW1hdGlvbikge1xuICBfaW5oZXJpdHNMb29zZShUaW1lbGluZSwgX0FuaW1hdGlvbik7XG5cbiAgZnVuY3Rpb24gVGltZWxpbmUodmFycywgcG9zaXRpb24pIHtcbiAgICB2YXIgX3RoaXM7XG5cbiAgICBpZiAodmFycyA9PT0gdm9pZCAwKSB7XG4gICAgICB2YXJzID0ge307XG4gICAgfVxuXG4gICAgX3RoaXMgPSBfQW5pbWF0aW9uLmNhbGwodGhpcywgdmFycykgfHwgdGhpcztcbiAgICBfdGhpcy5sYWJlbHMgPSB7fTtcbiAgICBfdGhpcy5zbW9vdGhDaGlsZFRpbWluZyA9ICEhdmFycy5zbW9vdGhDaGlsZFRpbWluZztcbiAgICBfdGhpcy5hdXRvUmVtb3ZlQ2hpbGRyZW4gPSAhIXZhcnMuYXV0b1JlbW92ZUNoaWxkcmVuO1xuICAgIF90aGlzLl9zb3J0ID0gX2lzTm90RmFsc2UodmFycy5zb3J0Q2hpbGRyZW4pO1xuICAgIF9nbG9iYWxUaW1lbGluZSAmJiBfYWRkVG9UaW1lbGluZSh2YXJzLnBhcmVudCB8fCBfZ2xvYmFsVGltZWxpbmUsIF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMpLCBwb3NpdGlvbik7XG4gICAgdmFycy5yZXZlcnNlZCAmJiBfdGhpcy5yZXZlcnNlKCk7XG4gICAgdmFycy5wYXVzZWQgJiYgX3RoaXMucGF1c2VkKHRydWUpO1xuICAgIHZhcnMuc2Nyb2xsVHJpZ2dlciAmJiBfc2Nyb2xsVHJpZ2dlcihfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzKSwgdmFycy5zY3JvbGxUcmlnZ2VyKTtcbiAgICByZXR1cm4gX3RoaXM7XG4gIH1cblxuICB2YXIgX3Byb3RvMiA9IFRpbWVsaW5lLnByb3RvdHlwZTtcblxuICBfcHJvdG8yLnRvID0gZnVuY3Rpb24gdG8odGFyZ2V0cywgdmFycywgcG9zaXRpb24pIHtcbiAgICBfY3JlYXRlVHdlZW5UeXBlKDAsIGFyZ3VtZW50cywgdGhpcyk7XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmZyb20gPSBmdW5jdGlvbiBmcm9tKHRhcmdldHMsIHZhcnMsIHBvc2l0aW9uKSB7XG4gICAgX2NyZWF0ZVR3ZWVuVHlwZSgxLCBhcmd1bWVudHMsIHRoaXMpO1xuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5mcm9tVG8gPSBmdW5jdGlvbiBmcm9tVG8odGFyZ2V0cywgZnJvbVZhcnMsIHRvVmFycywgcG9zaXRpb24pIHtcbiAgICBfY3JlYXRlVHdlZW5UeXBlKDIsIGFyZ3VtZW50cywgdGhpcyk7XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLnNldCA9IGZ1bmN0aW9uIHNldCh0YXJnZXRzLCB2YXJzLCBwb3NpdGlvbikge1xuICAgIHZhcnMuZHVyYXRpb24gPSAwO1xuICAgIHZhcnMucGFyZW50ID0gdGhpcztcbiAgICBfaW5oZXJpdERlZmF1bHRzKHZhcnMpLnJlcGVhdERlbGF5IHx8ICh2YXJzLnJlcGVhdCA9IDApO1xuICAgIHZhcnMuaW1tZWRpYXRlUmVuZGVyID0gISF2YXJzLmltbWVkaWF0ZVJlbmRlcjtcbiAgICBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pLCAxKTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmNhbGwgPSBmdW5jdGlvbiBjYWxsKGNhbGxiYWNrLCBwYXJhbXMsIHBvc2l0aW9uKSB7XG4gICAgcmV0dXJuIF9hZGRUb1RpbWVsaW5lKHRoaXMsIFR3ZWVuLmRlbGF5ZWRDYWxsKDAsIGNhbGxiYWNrLCBwYXJhbXMpLCBwb3NpdGlvbik7XG4gIH0gLy9PTkxZIGZvciBiYWNrd2FyZCBjb21wYXRpYmlsaXR5ISBNYXliZSBkZWxldGU/XG4gIDtcblxuICBfcHJvdG8yLnN0YWdnZXJUbyA9IGZ1bmN0aW9uIHN0YWdnZXJUbyh0YXJnZXRzLCBkdXJhdGlvbiwgdmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpIHtcbiAgICB2YXJzLmR1cmF0aW9uID0gZHVyYXRpb247XG4gICAgdmFycy5zdGFnZ2VyID0gdmFycy5zdGFnZ2VyIHx8IHN0YWdnZXI7XG4gICAgdmFycy5vbkNvbXBsZXRlID0gb25Db21wbGV0ZUFsbDtcbiAgICB2YXJzLm9uQ29tcGxldGVQYXJhbXMgPSBvbkNvbXBsZXRlQWxsUGFyYW1zO1xuICAgIHZhcnMucGFyZW50ID0gdGhpcztcbiAgICBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pKTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLnN0YWdnZXJGcm9tID0gZnVuY3Rpb24gc3RhZ2dlckZyb20odGFyZ2V0cywgZHVyYXRpb24sIHZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKSB7XG4gICAgdmFycy5ydW5CYWNrd2FyZHMgPSAxO1xuICAgIF9pbmhlcml0RGVmYXVsdHModmFycykuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UodmFycy5pbW1lZGlhdGVSZW5kZXIpO1xuICAgIHJldHVybiB0aGlzLnN0YWdnZXJUbyh0YXJnZXRzLCBkdXJhdGlvbiwgdmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpO1xuICB9O1xuXG4gIF9wcm90bzIuc3RhZ2dlckZyb21UbyA9IGZ1bmN0aW9uIHN0YWdnZXJGcm9tVG8odGFyZ2V0cywgZHVyYXRpb24sIGZyb21WYXJzLCB0b1ZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKSB7XG4gICAgdG9WYXJzLnN0YXJ0QXQgPSBmcm9tVmFycztcbiAgICBfaW5oZXJpdERlZmF1bHRzKHRvVmFycykuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UodG9WYXJzLmltbWVkaWF0ZVJlbmRlcik7XG4gICAgcmV0dXJuIHRoaXMuc3RhZ2dlclRvKHRhcmdldHMsIGR1cmF0aW9uLCB0b1ZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKTtcbiAgfTtcblxuICBfcHJvdG8yLnJlbmRlciA9IGZ1bmN0aW9uIHJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSkge1xuICAgIHZhciBwcmV2VGltZSA9IHRoaXMuX3RpbWUsXG4gICAgICAgIHREdXIgPSB0aGlzLl9kaXJ0eSA/IHRoaXMudG90YWxEdXJhdGlvbigpIDogdGhpcy5fdER1cixcbiAgICAgICAgZHVyID0gdGhpcy5fZHVyLFxuICAgICAgICB0VGltZSA9IHRvdGFsVGltZSA8PSAwID8gMCA6IF9yb3VuZFByZWNpc2UodG90YWxUaW1lKSxcbiAgICAgICAgLy8gaWYgYSBwYXVzZWQgdGltZWxpbmUgaXMgcmVzdW1lZCAob3IgaXRzIF9zdGFydCBpcyB1cGRhdGVkIGZvciBhbm90aGVyIHJlYXNvbi4uLndoaWNoIHJvdW5kcyBpdCksIHRoYXQgY291bGQgcmVzdWx0IGluIHRoZSBwbGF5aGVhZCBzaGlmdGluZyBhICoqdGlueSoqIGFtb3VudCBhbmQgYSB6ZXJvLWR1cmF0aW9uIGNoaWxkIGF0IHRoYXQgc3BvdCBtYXkgZ2V0IHJlbmRlcmVkIGF0IGEgZGlmZmVyZW50IHJhdGlvLCBsaWtlIGl0cyB0b3RhbFRpbWUgaW4gcmVuZGVyKCkgbWF5IGJlIDFlLTE3IGluc3RlYWQgb2YgMCwgZm9yIGV4YW1wbGUuXG4gICAgY3Jvc3NpbmdTdGFydCA9IHRoaXMuX3pUaW1lIDwgMCAhPT0gdG90YWxUaW1lIDwgMCAmJiAodGhpcy5faW5pdHRlZCB8fCAhZHVyKSxcbiAgICAgICAgdGltZSxcbiAgICAgICAgY2hpbGQsXG4gICAgICAgIG5leHQsXG4gICAgICAgIGl0ZXJhdGlvbixcbiAgICAgICAgY3ljbGVEdXJhdGlvbixcbiAgICAgICAgcHJldlBhdXNlZCxcbiAgICAgICAgcGF1c2VUd2VlbixcbiAgICAgICAgdGltZVNjYWxlLFxuICAgICAgICBwcmV2U3RhcnQsXG4gICAgICAgIHByZXZJdGVyYXRpb24sXG4gICAgICAgIHlveW8sXG4gICAgICAgIGlzWW95bztcbiAgICB0aGlzICE9PSBfZ2xvYmFsVGltZWxpbmUgJiYgdFRpbWUgPiB0RHVyICYmIHRvdGFsVGltZSA+PSAwICYmICh0VGltZSA9IHREdXIpO1xuXG4gICAgaWYgKHRUaW1lICE9PSB0aGlzLl90VGltZSB8fCBmb3JjZSB8fCBjcm9zc2luZ1N0YXJ0KSB7XG4gICAgICBpZiAocHJldlRpbWUgIT09IHRoaXMuX3RpbWUgJiYgZHVyKSB7XG4gICAgICAgIC8vaWYgdG90YWxEdXJhdGlvbigpIGZpbmRzIGEgY2hpbGQgd2l0aCBhIG5lZ2F0aXZlIHN0YXJ0VGltZSBhbmQgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSwgdGhpbmdzIGdldCBzaGlmdGVkIGFyb3VuZCBpbnRlcm5hbGx5IHNvIHdlIG5lZWQgdG8gYWRqdXN0IHRoZSB0aW1lIGFjY29yZGluZ2x5LiBGb3IgZXhhbXBsZSwgaWYgYSB0d2VlbiBzdGFydHMgYXQgLTMwIHdlIG11c3Qgc2hpZnQgRVZFUllUSElORyBmb3J3YXJkIDMwIHNlY29uZHMgYW5kIG1vdmUgdGhpcyB0aW1lbGluZSdzIHN0YXJ0VGltZSBiYWNrd2FyZCBieSAzMCBzZWNvbmRzIHNvIHRoYXQgdGhpbmdzIGFsaWduIHdpdGggdGhlIHBsYXloZWFkIChubyBqdW1wKS5cbiAgICAgICAgdFRpbWUgKz0gdGhpcy5fdGltZSAtIHByZXZUaW1lO1xuICAgICAgICB0b3RhbFRpbWUgKz0gdGhpcy5fdGltZSAtIHByZXZUaW1lO1xuICAgICAgfVxuXG4gICAgICB0aW1lID0gdFRpbWU7XG4gICAgICBwcmV2U3RhcnQgPSB0aGlzLl9zdGFydDtcbiAgICAgIHRpbWVTY2FsZSA9IHRoaXMuX3RzO1xuICAgICAgcHJldlBhdXNlZCA9ICF0aW1lU2NhbGU7XG5cbiAgICAgIGlmIChjcm9zc2luZ1N0YXJ0KSB7XG4gICAgICAgIGR1ciB8fCAocHJldlRpbWUgPSB0aGlzLl96VGltZSk7IC8vd2hlbiB0aGUgcGxheWhlYWQgYXJyaXZlcyBhdCBFWEFDVExZIHRpbWUgMCAocmlnaHQgb24gdG9wKSBvZiBhIHplcm8tZHVyYXRpb24gdGltZWxpbmUsIHdlIG5lZWQgdG8gZGlzY2VybiBpZiBldmVudHMgYXJlIHN1cHByZXNzZWQgc28gdGhhdCB3aGVuIHRoZSBwbGF5aGVhZCBtb3ZlcyBhZ2FpbiAobmV4dCB0aW1lKSwgaXQnbGwgdHJpZ2dlciB0aGUgY2FsbGJhY2suIElmIGV2ZW50cyBhcmUgTk9UIHN1cHByZXNzZWQsIG9idmlvdXNseSB0aGUgY2FsbGJhY2sgd291bGQgYmUgdHJpZ2dlcmVkIGluIHRoaXMgcmVuZGVyLiBCYXNpY2FsbHksIHRoZSBjYWxsYmFjayBzaG91bGQgZmlyZSBlaXRoZXIgd2hlbiB0aGUgcGxheWhlYWQgQVJSSVZFUyBvciBMRUFWRVMgdGhpcyBleGFjdCBzcG90LCBub3QgYm90aC4gSW1hZ2luZSBkb2luZyBhIHRpbWVsaW5lLnNlZWsoMCkgYW5kIHRoZXJlJ3MgYSBjYWxsYmFjayB0aGF0IHNpdHMgYXQgMC4gU2luY2UgZXZlbnRzIGFyZSBzdXBwcmVzc2VkIG9uIHRoYXQgc2VlaygpIGJ5IGRlZmF1bHQsIG5vdGhpbmcgd2lsbCBmaXJlLCBidXQgd2hlbiB0aGUgcGxheWhlYWQgbW92ZXMgb2ZmIG9mIHRoYXQgcG9zaXRpb24sIHRoZSBjYWxsYmFjayBzaG91bGQgZmlyZS4gVGhpcyBiZWhhdmlvciBpcyB3aGF0IHBlb3BsZSBpbnR1aXRpdmVseSBleHBlY3QuXG5cbiAgICAgICAgKHRvdGFsVGltZSB8fCAhc3VwcHJlc3NFdmVudHMpICYmICh0aGlzLl96VGltZSA9IHRvdGFsVGltZSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9yZXBlYXQpIHtcbiAgICAgICAgLy9hZGp1c3QgdGhlIHRpbWUgZm9yIHJlcGVhdHMgYW5kIHlveW9zXG4gICAgICAgIHlveW8gPSB0aGlzLl95b3lvO1xuICAgICAgICBjeWNsZUR1cmF0aW9uID0gZHVyICsgdGhpcy5fckRlbGF5O1xuXG4gICAgICAgIGlmICh0aGlzLl9yZXBlYXQgPCAtMSAmJiB0b3RhbFRpbWUgPCAwKSB7XG4gICAgICAgICAgcmV0dXJuIHRoaXMudG90YWxUaW1lKGN5Y2xlRHVyYXRpb24gKiAxMDAgKyB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aW1lID0gX3JvdW5kUHJlY2lzZSh0VGltZSAlIGN5Y2xlRHVyYXRpb24pOyAvL3JvdW5kIHRvIGF2b2lkIGZsb2F0aW5nIHBvaW50IGVycm9ycy4gKDQgJSAwLjggc2hvdWxkIGJlIDAgYnV0IHNvbWUgYnJvd3NlcnMgcmVwb3J0IGl0IGFzIDAuNzk5OTk5OTkhKVxuXG4gICAgICAgIGlmICh0VGltZSA9PT0gdER1cikge1xuICAgICAgICAgIC8vIHRoZSB0RHVyID09PSB0VGltZSBpcyBmb3IgZWRnZSBjYXNlcyB3aGVyZSB0aGVyZSdzIGEgbGVuZ3RoeSBkZWNpbWFsIG9uIHRoZSBkdXJhdGlvbiBhbmQgaXQgbWF5IHJlYWNoIHRoZSB2ZXJ5IGVuZCBidXQgdGhlIHRpbWUgaXMgcmVuZGVyZWQgYXMgbm90LXF1aXRlLXRoZXJlIChyZW1lbWJlciwgdER1ciBpcyByb3VuZGVkIHRvIDQgZGVjaW1hbHMgd2hlcmVhcyBkdXIgaXNuJ3QpXG4gICAgICAgICAgaXRlcmF0aW9uID0gdGhpcy5fcmVwZWF0O1xuICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcHJldkl0ZXJhdGlvbiA9IF9yb3VuZFByZWNpc2UodFRpbWUgLyBjeWNsZUR1cmF0aW9uKTsgLy8gZnVsbCBkZWNpbWFsIHZlcnNpb24gb2YgaXRlcmF0aW9ucywgbm90IHRoZSBwcmV2aW91cyBpdGVyYXRpb24gKHdlJ3JlIHJldXNpbmcgcHJldkl0ZXJhdGlvbiB2YXJpYWJsZSBmb3IgZWZmaWNpZW5jeSlcblxuICAgICAgICAgIGl0ZXJhdGlvbiA9IH5+cHJldkl0ZXJhdGlvbjtcblxuICAgICAgICAgIGlmIChpdGVyYXRpb24gJiYgaXRlcmF0aW9uID09PSBwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgICAgICB0aW1lID0gZHVyO1xuICAgICAgICAgICAgaXRlcmF0aW9uLS07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGltZSA+IGR1ciAmJiAodGltZSA9IGR1cik7XG4gICAgICAgIH1cblxuICAgICAgICBwcmV2SXRlcmF0aW9uID0gX2FuaW1hdGlvbkN5Y2xlKHRoaXMuX3RUaW1lLCBjeWNsZUR1cmF0aW9uKTtcbiAgICAgICAgIXByZXZUaW1lICYmIHRoaXMuX3RUaW1lICYmIHByZXZJdGVyYXRpb24gIT09IGl0ZXJhdGlvbiAmJiB0aGlzLl90VGltZSAtIHByZXZJdGVyYXRpb24gKiBjeWNsZUR1cmF0aW9uIC0gdGhpcy5fZHVyIDw9IDAgJiYgKHByZXZJdGVyYXRpb24gPSBpdGVyYXRpb24pOyAvLyBlZGdlIGNhc2UgLSBpZiBzb21lb25lIGRvZXMgYWRkUGF1c2UoKSBhdCB0aGUgdmVyeSBiZWdpbm5pbmcgb2YgYSByZXBlYXRpbmcgdGltZWxpbmUsIHRoYXQgcGF1c2UgaXMgdGVjaG5pY2FsbHkgYXQgdGhlIHNhbWUgc3BvdCBhcyB0aGUgZW5kIHdoaWNoIGNhdXNlcyB0aGlzLl90aW1lIHRvIGdldCBzZXQgdG8gMCB3aGVuIHRoZSB0b3RhbFRpbWUgd291bGQgbm9ybWFsbHkgcGxhY2UgdGhlIHBsYXloZWFkIGF0IHRoZSBlbmQuIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMzgyMy1jbG9zaW5nLW5hdi1hbmltYXRpb24tbm90LXdvcmtpbmctb24taWUtYW5kLWlwaG9uZS02LW1heWJlLW90aGVyLW9sZGVyLWJyb3dzZXIvP3RhYj1jb21tZW50cyNjb21tZW50LTExMzAwNSBhbHNvLCB0aGlzLl90VGltZSAtIHByZXZJdGVyYXRpb24gKiBjeWNsZUR1cmF0aW9uIC0gdGhpcy5fZHVyIDw9IDAganVzdCBjaGVja3MgdG8gbWFrZSBzdXJlIGl0IHdhc24ndCBwcmV2aW91c2x5IGluIHRoZSBcInJlcGVhdERlbGF5XCIgcG9ydGlvblxuXG4gICAgICAgIGlmICh5b3lvICYmIGl0ZXJhdGlvbiAmIDEpIHtcbiAgICAgICAgICB0aW1lID0gZHVyIC0gdGltZTtcbiAgICAgICAgICBpc1lveW8gPSAxO1xuICAgICAgICB9XG4gICAgICAgIC8qXG4gICAgICAgIG1ha2Ugc3VyZSBjaGlsZHJlbiBhdCB0aGUgZW5kL2JlZ2lubmluZyBvZiB0aGUgdGltZWxpbmUgYXJlIHJlbmRlcmVkIHByb3Blcmx5LiBJZiwgZm9yIGV4YW1wbGUsXG4gICAgICAgIGEgMy1zZWNvbmQgbG9uZyB0aW1lbGluZSByZW5kZXJlZCBhdCAyLjkgc2Vjb25kcyBwcmV2aW91c2x5LCBhbmQgbm93IHJlbmRlcnMgYXQgMy4yIHNlY29uZHMgKHdoaWNoXG4gICAgICAgIHdvdWxkIGdldCB0cmFuc2xhdGVkIHRvIDIuOCBzZWNvbmRzIGlmIHRoZSB0aW1lbGluZSB5b3lvcyBvciAwLjIgc2Vjb25kcyBpZiBpdCBqdXN0IHJlcGVhdHMpLCB0aGVyZVxuICAgICAgICBjb3VsZCBiZSBhIGNhbGxiYWNrIG9yIGEgc2hvcnQgdHdlZW4gdGhhdCdzIGF0IDIuOTUgb3IgMyBzZWNvbmRzIGluIHdoaWNoIHdvdWxkbid0IHJlbmRlci4gU29cbiAgICAgICAgd2UgbmVlZCB0byBwdXNoIHRoZSB0aW1lbGluZSB0byB0aGUgZW5kIChhbmQvb3IgYmVnaW5uaW5nIGRlcGVuZGluZyBvbiBpdHMgeW95byB2YWx1ZSkuIEFsc28gd2UgbXVzdFxuICAgICAgICBlbnN1cmUgdGhhdCB6ZXJvLWR1cmF0aW9uIHR3ZWVucyBhdCB0aGUgdmVyeSBiZWdpbm5pbmcgb3IgZW5kIG9mIHRoZSBUaW1lbGluZSB3b3JrLlxuICAgICAgICAqL1xuXG5cbiAgICAgICAgaWYgKGl0ZXJhdGlvbiAhPT0gcHJldkl0ZXJhdGlvbiAmJiAhdGhpcy5fbG9jaykge1xuICAgICAgICAgIHZhciByZXdpbmRpbmcgPSB5b3lvICYmIHByZXZJdGVyYXRpb24gJiAxLFxuICAgICAgICAgICAgICBkb2VzV3JhcCA9IHJld2luZGluZyA9PT0gKHlveW8gJiYgaXRlcmF0aW9uICYgMSk7XG4gICAgICAgICAgaXRlcmF0aW9uIDwgcHJldkl0ZXJhdGlvbiAmJiAocmV3aW5kaW5nID0gIXJld2luZGluZyk7XG4gICAgICAgICAgcHJldlRpbWUgPSByZXdpbmRpbmcgPyAwIDogdFRpbWUgJSBkdXIgPyBkdXIgOiB0VGltZTsgLy8gaWYgdGhlIHBsYXloZWFkIGlzIGxhbmRpbmcgZXhhY3RseSBhdCB0aGUgZW5kIG9mIGFuIGl0ZXJhdGlvbiwgdXNlIHRoYXQgdG90YWxUaW1lIHJhdGhlciB0aGFuIG9ubHkgdGhlIGR1cmF0aW9uLCBvdGhlcndpc2UgaXQnbGwgc2tpcCB0aGUgMm5kIHJlbmRlciBzaW5jZSBpdCdzIGVmZmVjdGl2ZWx5IGF0IHRoZSBzYW1lIHRpbWUuXG5cbiAgICAgICAgICB0aGlzLl9sb2NrID0gMTtcbiAgICAgICAgICB0aGlzLnJlbmRlcihwcmV2VGltZSB8fCAoaXNZb3lvID8gMCA6IF9yb3VuZFByZWNpc2UoaXRlcmF0aW9uICogY3ljbGVEdXJhdGlvbikpLCBzdXBwcmVzc0V2ZW50cywgIWR1cikuX2xvY2sgPSAwO1xuICAgICAgICAgIHRoaXMuX3RUaW1lID0gdFRpbWU7IC8vIGlmIGEgdXNlciBnZXRzIHRoZSBpdGVyYXRpb24oKSBpbnNpZGUgdGhlIG9uUmVwZWF0LCBmb3IgZXhhbXBsZSwgaXQgc2hvdWxkIGJlIGFjY3VyYXRlLlxuXG4gICAgICAgICAgIXN1cHByZXNzRXZlbnRzICYmIHRoaXMucGFyZW50ICYmIF9jYWxsYmFjayh0aGlzLCBcIm9uUmVwZWF0XCIpO1xuXG4gICAgICAgICAgaWYgKHRoaXMudmFycy5yZXBlYXRSZWZyZXNoICYmICFpc1lveW8pIHtcbiAgICAgICAgICAgIHRoaXMuaW52YWxpZGF0ZSgpLl9sb2NrID0gMTtcbiAgICAgICAgICAgIHByZXZJdGVyYXRpb24gPSBpdGVyYXRpb247IC8vIG90aGVyd2lzZSwgdGhlIG9uU3RhcnQoKSBtYXkgZmlyZSBvbiB0aGUgMm5kIGl0ZXJhdGlvbi5cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAocHJldlRpbWUgJiYgcHJldlRpbWUgIT09IHRoaXMuX3RpbWUgfHwgcHJldlBhdXNlZCAhPT0gIXRoaXMuX3RzIHx8IHRoaXMudmFycy5vblJlcGVhdCAmJiAhdGhpcy5wYXJlbnQgJiYgIXRoaXMuX2FjdCkge1xuICAgICAgICAgICAgLy8gaWYgcHJldlRpbWUgaXMgMCBhbmQgd2UgcmVuZGVyIGF0IHRoZSB2ZXJ5IGVuZCwgX3RpbWUgd2lsbCBiZSB0aGUgZW5kLCB0aHVzIHdvbid0IG1hdGNoLiBTbyBpbiB0aGlzIGVkZ2UgY2FzZSwgcHJldlRpbWUgd29uJ3QgbWF0Y2ggX3RpbWUgYnV0IHRoYXQncyBva2F5LiBJZiBpdCBnZXRzIGtpbGxlZCBpbiB0aGUgb25SZXBlYXQsIGVqZWN0IGFzIHdlbGwuXG4gICAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBkdXIgPSB0aGlzLl9kdXI7IC8vIGluIGNhc2UgdGhlIGR1cmF0aW9uIGNoYW5nZWQgaW4gdGhlIG9uUmVwZWF0XG5cbiAgICAgICAgICB0RHVyID0gdGhpcy5fdER1cjtcblxuICAgICAgICAgIGlmIChkb2VzV3JhcCkge1xuICAgICAgICAgICAgdGhpcy5fbG9jayA9IDI7XG4gICAgICAgICAgICBwcmV2VGltZSA9IHJld2luZGluZyA/IGR1ciA6IC0wLjAwMDE7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcihwcmV2VGltZSwgdHJ1ZSk7XG4gICAgICAgICAgICB0aGlzLnZhcnMucmVwZWF0UmVmcmVzaCAmJiAhaXNZb3lvICYmIHRoaXMuaW52YWxpZGF0ZSgpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuX2xvY2sgPSAwO1xuXG4gICAgICAgICAgaWYgKCF0aGlzLl90cyAmJiAhcHJldlBhdXNlZCkge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9oYXNQYXVzZSAmJiAhdGhpcy5fZm9yY2luZyAmJiB0aGlzLl9sb2NrIDwgMikge1xuICAgICAgICBwYXVzZVR3ZWVuID0gX2ZpbmROZXh0UGF1c2VUd2Vlbih0aGlzLCBfcm91bmRQcmVjaXNlKHByZXZUaW1lKSwgX3JvdW5kUHJlY2lzZSh0aW1lKSk7XG5cbiAgICAgICAgaWYgKHBhdXNlVHdlZW4pIHtcbiAgICAgICAgICB0VGltZSAtPSB0aW1lIC0gKHRpbWUgPSBwYXVzZVR3ZWVuLl9zdGFydCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTtcbiAgICAgIHRoaXMuX3RpbWUgPSB0aW1lO1xuICAgICAgdGhpcy5fYWN0ID0gISF0aW1lU2NhbGU7IC8vIGFzIGxvbmcgYXMgaXQncyBub3QgcGF1c2VkLCBmb3JjZSBpdCB0byBiZSBhY3RpdmUgc28gdGhhdCBpZiB0aGUgdXNlciByZW5kZXJzIGluZGVwZW5kZW50IG9mIHRoZSBwYXJlbnQgdGltZWxpbmUsIGl0J2xsIGJlIGZvcmNlZCB0byByZS1yZW5kZXIgb24gdGhlIG5leHQgdGljay5cblxuICAgICAgaWYgKCF0aGlzLl9pbml0dGVkKSB7XG4gICAgICAgIHRoaXMuX29uVXBkYXRlID0gdGhpcy52YXJzLm9uVXBkYXRlO1xuICAgICAgICB0aGlzLl9pbml0dGVkID0gMTtcbiAgICAgICAgdGhpcy5felRpbWUgPSB0b3RhbFRpbWU7XG4gICAgICAgIHByZXZUaW1lID0gMDsgLy8gdXBvbiBpbml0LCB0aGUgcGxheWhlYWQgc2hvdWxkIGFsd2F5cyBnbyBmb3J3YXJkOyBzb21lb25lIGNvdWxkIGludmFsaWRhdGUoKSBhIGNvbXBsZXRlZCB0aW1lbGluZSBhbmQgdGhlbiBpZiB0aGV5IHJlc3RhcnQoKSwgdGhhdCB3b3VsZCBtYWtlIGNoaWxkIHR3ZWVucyByZW5kZXIgaW4gcmV2ZXJzZSBvcmRlciB3aGljaCBjb3VsZCBsb2NrIGluIHRoZSB3cm9uZyBzdGFydGluZyB2YWx1ZXMgaWYgdGhleSBidWlsZCBvbiBlYWNoIG90aGVyLCBsaWtlIHRsLnRvKG9iaiwge3g6IDEwMH0pLnRvKG9iaiwge3g6IDB9KS5cbiAgICAgIH1cblxuICAgICAgaWYgKCFwcmV2VGltZSAmJiB0VGltZSAmJiBkdXIgJiYgIXN1cHByZXNzRXZlbnRzICYmICFwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgIF9jYWxsYmFjayh0aGlzLCBcIm9uU3RhcnRcIik7XG5cbiAgICAgICAgaWYgKHRoaXMuX3RUaW1lICE9PSB0VGltZSkge1xuICAgICAgICAgIC8vIGluIGNhc2UgdGhlIG9uU3RhcnQgdHJpZ2dlcmVkIGEgcmVuZGVyIGF0IGEgZGlmZmVyZW50IHNwb3QsIGVqZWN0LiBMaWtlIGlmIHNvbWVvbmUgZGlkIGFuaW1hdGlvbi5wYXVzZSgwLjUpIG9yIHNvbWV0aGluZyBpbnNpZGUgdGhlIG9uU3RhcnQuXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRpbWUgPj0gcHJldlRpbWUgJiYgdG90YWxUaW1lID49IDApIHtcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgICAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG5cbiAgICAgICAgICBpZiAoKGNoaWxkLl9hY3QgfHwgdGltZSA+PSBjaGlsZC5fc3RhcnQpICYmIGNoaWxkLl90cyAmJiBwYXVzZVR3ZWVuICE9PSBjaGlsZCkge1xuICAgICAgICAgICAgaWYgKGNoaWxkLnBhcmVudCAhPT0gdGhpcykge1xuICAgICAgICAgICAgICAvLyBhbiBleHRyZW1lIGVkZ2UgY2FzZSAtIHRoZSBjaGlsZCdzIHJlbmRlciBjb3VsZCBkbyBzb21ldGhpbmcgbGlrZSBraWxsKCkgdGhlIFwibmV4dFwiIG9uZSBpbiB0aGUgbGlua2VkIGxpc3QsIG9yIHJlcGFyZW50IGl0LiBJbiB0aGF0IGNhc2Ugd2UgbXVzdCByZS1pbml0aWF0ZSB0aGUgd2hvbGUgcmVuZGVyIHRvIGJlIHNhZmUuXG4gICAgICAgICAgICAgIHJldHVybiB0aGlzLnJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNoaWxkLnJlbmRlcihjaGlsZC5fdHMgPiAwID8gKHRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzIDogKGNoaWxkLl9kaXJ0eSA/IGNoaWxkLnRvdGFsRHVyYXRpb24oKSA6IGNoaWxkLl90RHVyKSArICh0aW1lIC0gY2hpbGQuX3N0YXJ0KSAqIGNoaWxkLl90cywgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcblxuICAgICAgICAgICAgaWYgKHRpbWUgIT09IHRoaXMuX3RpbWUgfHwgIXRoaXMuX3RzICYmICFwcmV2UGF1c2VkKSB7XG4gICAgICAgICAgICAgIC8vaW4gY2FzZSBhIHR3ZWVuIHBhdXNlcyBvciBzZWVrcyB0aGUgdGltZWxpbmUgd2hlbiByZW5kZXJpbmcsIGxpa2UgaW5zaWRlIG9mIGFuIG9uVXBkYXRlL29uQ29tcGxldGVcbiAgICAgICAgICAgICAgcGF1c2VUd2VlbiA9IDA7XG4gICAgICAgICAgICAgIG5leHQgJiYgKHRUaW1lICs9IHRoaXMuX3pUaW1lID0gLV90aW55TnVtKTsgLy8gaXQgZGlkbid0IGZpbmlzaCByZW5kZXJpbmcsIHNvIGZsYWcgelRpbWUgYXMgbmVnYXRpdmUgc28gdGhhdCB0aGUgbmV4dCB0aW1lIHJlbmRlcigpIGlzIGNhbGxlZCBpdCdsbCBiZSBmb3JjZWQgKHRvIHJlbmRlciBhbnkgcmVtYWluaW5nIGNoaWxkcmVuKVxuXG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGNoaWxkID0gbmV4dDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9sYXN0O1xuICAgICAgICB2YXIgYWRqdXN0ZWRUaW1lID0gdG90YWxUaW1lIDwgMCA/IHRvdGFsVGltZSA6IHRpbWU7IC8vd2hlbiB0aGUgcGxheWhlYWQgZ29lcyBiYWNrd2FyZCBiZXlvbmQgdGhlIHN0YXJ0IG9mIHRoaXMgdGltZWxpbmUsIHdlIG11c3QgcGFzcyB0aGF0IGluZm9ybWF0aW9uIGRvd24gdG8gdGhlIGNoaWxkIGFuaW1hdGlvbnMgc28gdGhhdCB6ZXJvLWR1cmF0aW9uIHR3ZWVucyBrbm93IHdoZXRoZXIgdG8gcmVuZGVyIHRoZWlyIHN0YXJ0aW5nIG9yIGVuZGluZyB2YWx1ZXMuXG5cbiAgICAgICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICAgICAgbmV4dCA9IGNoaWxkLl9wcmV2O1xuXG4gICAgICAgICAgaWYgKChjaGlsZC5fYWN0IHx8IGFkanVzdGVkVGltZSA8PSBjaGlsZC5fZW5kKSAmJiBjaGlsZC5fdHMgJiYgcGF1c2VUd2VlbiAhPT0gY2hpbGQpIHtcbiAgICAgICAgICAgIGlmIChjaGlsZC5wYXJlbnQgIT09IHRoaXMpIHtcbiAgICAgICAgICAgICAgLy8gYW4gZXh0cmVtZSBlZGdlIGNhc2UgLSB0aGUgY2hpbGQncyByZW5kZXIgY291bGQgZG8gc29tZXRoaW5nIGxpa2Uga2lsbCgpIHRoZSBcIm5leHRcIiBvbmUgaW4gdGhlIGxpbmtlZCBsaXN0LCBvciByZXBhcmVudCBpdC4gSW4gdGhhdCBjYXNlIHdlIG11c3QgcmUtaW5pdGlhdGUgdGhlIHdob2xlIHJlbmRlciB0byBiZSBzYWZlLlxuICAgICAgICAgICAgICByZXR1cm4gdGhpcy5yZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjaGlsZC5yZW5kZXIoY2hpbGQuX3RzID4gMCA/IChhZGp1c3RlZFRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzIDogKGNoaWxkLl9kaXJ0eSA/IGNoaWxkLnRvdGFsRHVyYXRpb24oKSA6IGNoaWxkLl90RHVyKSArIChhZGp1c3RlZFRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UgfHwgX3JldmVydGluZyAmJiBfaXNSZXZlcnRXb3J0aHkoY2hpbGQpKTsgLy8gaWYgcmV2ZXJ0aW5nLCB3ZSBzaG91bGQgYWx3YXlzIGZvcmNlIHJlbmRlcnMgb2YgaW5pdHRlZCB0d2VlbnMgKGJ1dCByZW1lbWJlciB0aGF0IC5mcm9tVG8oKSBvciAuZnJvbSgpIG1heSBoYXZlIGEgX3N0YXJ0QXQgYnV0IG5vdCBfaW5pdHRlZCB5ZXQpLiBJZiwgZm9yIGV4YW1wbGUsIGEgLmZyb21UbygpIHR3ZWVuIHdpdGggYSBzdGFnZ2VyICh3aGljaCBjcmVhdGVzIGFuIGludGVybmFsIHRpbWVsaW5lKSBnZXRzIHJldmVydGVkIEJFRk9SRSBzb21lIG9mIGl0cyBjaGlsZCB0d2VlbnMgcmVuZGVyIGZvciB0aGUgZmlyc3QgdGltZSwgaXQgbWF5IG5vdCBwcm9wZXJseSB0cmlnZ2VyIHRoZW0gdG8gcmV2ZXJ0LlxuXG4gICAgICAgICAgICBpZiAodGltZSAhPT0gdGhpcy5fdGltZSB8fCAhdGhpcy5fdHMgJiYgIXByZXZQYXVzZWQpIHtcbiAgICAgICAgICAgICAgLy9pbiBjYXNlIGEgdHdlZW4gcGF1c2VzIG9yIHNlZWtzIHRoZSB0aW1lbGluZSB3aGVuIHJlbmRlcmluZywgbGlrZSBpbnNpZGUgb2YgYW4gb25VcGRhdGUvb25Db21wbGV0ZVxuICAgICAgICAgICAgICBwYXVzZVR3ZWVuID0gMDtcbiAgICAgICAgICAgICAgbmV4dCAmJiAodFRpbWUgKz0gdGhpcy5felRpbWUgPSBhZGp1c3RlZFRpbWUgPyAtX3RpbnlOdW0gOiBfdGlueU51bSk7IC8vIGl0IGRpZG4ndCBmaW5pc2ggcmVuZGVyaW5nLCBzbyBhZGp1c3QgelRpbWUgc28gdGhhdCBzbyB0aGF0IHRoZSBuZXh0IHRpbWUgcmVuZGVyKCkgaXMgY2FsbGVkIGl0J2xsIGJlIGZvcmNlZCAodG8gcmVuZGVyIGFueSByZW1haW5pbmcgY2hpbGRyZW4pXG5cbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY2hpbGQgPSBuZXh0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXVzZVR3ZWVuICYmICFzdXBwcmVzc0V2ZW50cykge1xuICAgICAgICB0aGlzLnBhdXNlKCk7XG4gICAgICAgIHBhdXNlVHdlZW4ucmVuZGVyKHRpbWUgPj0gcHJldlRpbWUgPyAwIDogLV90aW55TnVtKS5felRpbWUgPSB0aW1lID49IHByZXZUaW1lID8gMSA6IC0xO1xuXG4gICAgICAgIGlmICh0aGlzLl90cykge1xuICAgICAgICAgIC8vdGhlIGNhbGxiYWNrIHJlc3VtZWQgcGxheWJhY2shIFNvIHNpbmNlIHdlIG1heSBoYXZlIGhlbGQgYmFjayB0aGUgcGxheWhlYWQgZHVlIHRvIHdoZXJlIHRoZSBwYXVzZSBpcyBwb3NpdGlvbmVkLCBnbyBhaGVhZCBhbmQganVtcCB0byB3aGVyZSBpdCdzIFNVUFBPU0VEIHRvIGJlIChpZiBubyBwYXVzZSBoYXBwZW5lZCkuXG4gICAgICAgICAgdGhpcy5fc3RhcnQgPSBwcmV2U3RhcnQ7IC8vaWYgdGhlIHBhdXNlIHdhcyBhdCBhbiBlYXJsaWVyIHRpbWUgYW5kIHRoZSB1c2VyIHJlc3VtZWQgaW4gdGhlIGNhbGxiYWNrLCBpdCBjb3VsZCByZXBvc2l0aW9uIHRoZSB0aW1lbGluZSAoY2hhbmdpbmcgaXRzIHN0YXJ0VGltZSksIHRocm93aW5nIHRoaW5ncyBvZmYgc2xpZ2h0bHksIHNvIHdlIG1ha2Ugc3VyZSB0aGUgX3N0YXJ0IGRvZXNuJ3Qgc2hpZnQuXG5cbiAgICAgICAgICBfc2V0RW5kKHRoaXMpO1xuXG4gICAgICAgICAgcmV0dXJuIHRoaXMucmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLl9vblVwZGF0ZSAmJiAhc3VwcHJlc3NFdmVudHMgJiYgX2NhbGxiYWNrKHRoaXMsIFwib25VcGRhdGVcIiwgdHJ1ZSk7XG4gICAgICBpZiAodFRpbWUgPT09IHREdXIgJiYgdGhpcy5fdFRpbWUgPj0gdGhpcy50b3RhbER1cmF0aW9uKCkgfHwgIXRUaW1lICYmIHByZXZUaW1lKSBpZiAocHJldlN0YXJ0ID09PSB0aGlzLl9zdGFydCB8fCBNYXRoLmFicyh0aW1lU2NhbGUpICE9PSBNYXRoLmFicyh0aGlzLl90cykpIGlmICghdGhpcy5fbG9jaykge1xuICAgICAgICAvLyByZW1lbWJlciwgYSBjaGlsZCdzIGNhbGxiYWNrIG1heSBhbHRlciB0aGlzIHRpbWVsaW5lJ3MgcGxheWhlYWQgb3IgdGltZVNjYWxlIHdoaWNoIGlzIHdoeSB3ZSBuZWVkIHRvIGFkZCBzb21lIG9mIHRoZXNlIGNoZWNrcy5cbiAgICAgICAgKHRvdGFsVGltZSB8fCAhZHVyKSAmJiAodFRpbWUgPT09IHREdXIgJiYgdGhpcy5fdHMgPiAwIHx8ICF0VGltZSAmJiB0aGlzLl90cyA8IDApICYmIF9yZW1vdmVGcm9tUGFyZW50KHRoaXMsIDEpOyAvLyBkb24ndCByZW1vdmUgaWYgdGhlIHRpbWVsaW5lIGlzIHJldmVyc2VkIGFuZCB0aGUgcGxheWhlYWQgaXNuJ3QgYXQgMCwgb3RoZXJ3aXNlIHRsLnByb2dyZXNzKDEpLnJldmVyc2UoKSB3b24ndCB3b3JrLiBPbmx5IHJlbW92ZSBpZiB0aGUgcGxheWhlYWQgaXMgYXQgdGhlIGVuZCBhbmQgdGltZVNjYWxlIGlzIHBvc2l0aXZlLCBvciBpZiB0aGUgcGxheWhlYWQgaXMgYXQgMCBhbmQgdGhlIHRpbWVTY2FsZSBpcyBuZWdhdGl2ZS5cblxuICAgICAgICBpZiAoIXN1cHByZXNzRXZlbnRzICYmICEodG90YWxUaW1lIDwgMCAmJiAhcHJldlRpbWUpICYmICh0VGltZSB8fCBwcmV2VGltZSB8fCAhdER1cikpIHtcbiAgICAgICAgICBfY2FsbGJhY2sodGhpcywgdFRpbWUgPT09IHREdXIgJiYgdG90YWxUaW1lID49IDAgPyBcIm9uQ29tcGxldGVcIiA6IFwib25SZXZlcnNlQ29tcGxldGVcIiwgdHJ1ZSk7XG5cbiAgICAgICAgICB0aGlzLl9wcm9tICYmICEodFRpbWUgPCB0RHVyICYmIHRoaXMudGltZVNjYWxlKCkgPiAwKSAmJiB0aGlzLl9wcm9tKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmFkZCA9IGZ1bmN0aW9uIGFkZChjaGlsZCwgcG9zaXRpb24pIHtcbiAgICB2YXIgX3RoaXMyID0gdGhpcztcblxuICAgIF9pc051bWJlcihwb3NpdGlvbikgfHwgKHBvc2l0aW9uID0gX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24sIGNoaWxkKSk7XG5cbiAgICBpZiAoIShjaGlsZCBpbnN0YW5jZW9mIEFuaW1hdGlvbikpIHtcbiAgICAgIGlmIChfaXNBcnJheShjaGlsZCkpIHtcbiAgICAgICAgY2hpbGQuZm9yRWFjaChmdW5jdGlvbiAob2JqKSB7XG4gICAgICAgICAgcmV0dXJuIF90aGlzMi5hZGQob2JqLCBwb3NpdGlvbik7XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgIH1cblxuICAgICAgaWYgKF9pc1N0cmluZyhjaGlsZCkpIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYWRkTGFiZWwoY2hpbGQsIHBvc2l0aW9uKTtcbiAgICAgIH1cblxuICAgICAgaWYgKF9pc0Z1bmN0aW9uKGNoaWxkKSkge1xuICAgICAgICBjaGlsZCA9IFR3ZWVuLmRlbGF5ZWRDYWxsKDAsIGNoaWxkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzICE9PSBjaGlsZCA/IF9hZGRUb1RpbWVsaW5lKHRoaXMsIGNoaWxkLCBwb3NpdGlvbikgOiB0aGlzOyAvL2Rvbid0IGFsbG93IGEgdGltZWxpbmUgdG8gYmUgYWRkZWQgdG8gaXRzZWxmIGFzIGEgY2hpbGQhXG4gIH07XG5cbiAgX3Byb3RvMi5nZXRDaGlsZHJlbiA9IGZ1bmN0aW9uIGdldENoaWxkcmVuKG5lc3RlZCwgdHdlZW5zLCB0aW1lbGluZXMsIGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICBpZiAobmVzdGVkID09PSB2b2lkIDApIHtcbiAgICAgIG5lc3RlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR3ZWVucyA9PT0gdm9pZCAwKSB7XG4gICAgICB0d2VlbnMgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aW1lbGluZXMgPT09IHZvaWQgMCkge1xuICAgICAgdGltZWxpbmVzID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoaWdub3JlQmVmb3JlVGltZSA9PT0gdm9pZCAwKSB7XG4gICAgICBpZ25vcmVCZWZvcmVUaW1lID0gLV9iaWdOdW07XG4gICAgfVxuXG4gICAgdmFyIGEgPSBbXSxcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgIGlmIChjaGlsZCBpbnN0YW5jZW9mIFR3ZWVuKSB7XG4gICAgICAgICAgdHdlZW5zICYmIGEucHVzaChjaGlsZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGltZWxpbmVzICYmIGEucHVzaChjaGlsZCk7XG4gICAgICAgICAgbmVzdGVkICYmIGEucHVzaC5hcHBseShhLCBjaGlsZC5nZXRDaGlsZHJlbih0cnVlLCB0d2VlbnMsIHRpbWVsaW5lcykpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIGE7XG4gIH07XG5cbiAgX3Byb3RvMi5nZXRCeUlkID0gZnVuY3Rpb24gZ2V0QnlJZChpZCkge1xuICAgIHZhciBhbmltYXRpb25zID0gdGhpcy5nZXRDaGlsZHJlbigxLCAxLCAxKSxcbiAgICAgICAgaSA9IGFuaW1hdGlvbnMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgaWYgKGFuaW1hdGlvbnNbaV0udmFycy5pZCA9PT0gaWQpIHtcbiAgICAgICAgcmV0dXJuIGFuaW1hdGlvbnNbaV07XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIF9wcm90bzIucmVtb3ZlID0gZnVuY3Rpb24gcmVtb3ZlKGNoaWxkKSB7XG4gICAgaWYgKF9pc1N0cmluZyhjaGlsZCkpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlbW92ZUxhYmVsKGNoaWxkKTtcbiAgICB9XG5cbiAgICBpZiAoX2lzRnVuY3Rpb24oY2hpbGQpKSB7XG4gICAgICByZXR1cm4gdGhpcy5raWxsVHdlZW5zT2YoY2hpbGQpO1xuICAgIH1cblxuICAgIGNoaWxkLnBhcmVudCA9PT0gdGhpcyAmJiBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0odGhpcywgY2hpbGQpO1xuXG4gICAgaWYgKGNoaWxkID09PSB0aGlzLl9yZWNlbnQpIHtcbiAgICAgIHRoaXMuX3JlY2VudCA9IHRoaXMuX2xhc3Q7XG4gICAgfVxuXG4gICAgcmV0dXJuIF91bmNhY2hlKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90bzIudG90YWxUaW1lID0gZnVuY3Rpb24gdG90YWxUaW1lKF90b3RhbFRpbWUyLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3RUaW1lO1xuICAgIH1cblxuICAgIHRoaXMuX2ZvcmNpbmcgPSAxO1xuXG4gICAgaWYgKCF0aGlzLl9kcCAmJiB0aGlzLl90cykge1xuICAgICAgLy9zcGVjaWFsIGNhc2UgZm9yIHRoZSBnbG9iYWwgdGltZWxpbmUgKG9yIGFueSBvdGhlciB0aGF0IGhhcyBubyBwYXJlbnQgb3IgZGV0YWNoZWQgcGFyZW50KS5cbiAgICAgIHRoaXMuX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZShfdGlja2VyLnRpbWUgLSAodGhpcy5fdHMgPiAwID8gX3RvdGFsVGltZTIgLyB0aGlzLl90cyA6ICh0aGlzLnRvdGFsRHVyYXRpb24oKSAtIF90b3RhbFRpbWUyKSAvIC10aGlzLl90cykpO1xuICAgIH1cblxuICAgIF9BbmltYXRpb24ucHJvdG90eXBlLnRvdGFsVGltZS5jYWxsKHRoaXMsIF90b3RhbFRpbWUyLCBzdXBwcmVzc0V2ZW50cyk7XG5cbiAgICB0aGlzLl9mb3JjaW5nID0gMDtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmFkZExhYmVsID0gZnVuY3Rpb24gYWRkTGFiZWwobGFiZWwsIHBvc2l0aW9uKSB7XG4gICAgdGhpcy5sYWJlbHNbbGFiZWxdID0gX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIucmVtb3ZlTGFiZWwgPSBmdW5jdGlvbiByZW1vdmVMYWJlbChsYWJlbCkge1xuICAgIGRlbGV0ZSB0aGlzLmxhYmVsc1tsYWJlbF07XG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5hZGRQYXVzZSA9IGZ1bmN0aW9uIGFkZFBhdXNlKHBvc2l0aW9uLCBjYWxsYmFjaywgcGFyYW1zKSB7XG4gICAgdmFyIHQgPSBUd2Vlbi5kZWxheWVkQ2FsbCgwLCBjYWxsYmFjayB8fCBfZW1wdHlGdW5jLCBwYXJhbXMpO1xuICAgIHQuZGF0YSA9IFwiaXNQYXVzZVwiO1xuICAgIHRoaXMuX2hhc1BhdXNlID0gMTtcbiAgICByZXR1cm4gX2FkZFRvVGltZWxpbmUodGhpcywgdCwgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pKTtcbiAgfTtcblxuICBfcHJvdG8yLnJlbW92ZVBhdXNlID0gZnVuY3Rpb24gcmVtb3ZlUGF1c2UocG9zaXRpb24pIHtcbiAgICB2YXIgY2hpbGQgPSB0aGlzLl9maXJzdDtcbiAgICBwb3NpdGlvbiA9IF9wYXJzZVBvc2l0aW9uKHRoaXMsIHBvc2l0aW9uKTtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA9PT0gcG9zaXRpb24gJiYgY2hpbGQuZGF0YSA9PT0gXCJpc1BhdXNlXCIpIHtcbiAgICAgICAgX3JlbW92ZUZyb21QYXJlbnQoY2hpbGQpO1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cbiAgfTtcblxuICBfcHJvdG8yLmtpbGxUd2VlbnNPZiA9IGZ1bmN0aW9uIGtpbGxUd2VlbnNPZih0YXJnZXRzLCBwcm9wcywgb25seUFjdGl2ZSkge1xuICAgIHZhciB0d2VlbnMgPSB0aGlzLmdldFR3ZWVuc09mKHRhcmdldHMsIG9ubHlBY3RpdmUpLFxuICAgICAgICBpID0gdHdlZW5zLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIF9vdmVyd3JpdGluZ1R3ZWVuICE9PSB0d2VlbnNbaV0gJiYgdHdlZW5zW2ldLmtpbGwodGFyZ2V0cywgcHJvcHMpO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuZ2V0VHdlZW5zT2YgPSBmdW5jdGlvbiBnZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKSB7XG4gICAgdmFyIGEgPSBbXSxcbiAgICAgICAgcGFyc2VkVGFyZ2V0cyA9IHRvQXJyYXkodGFyZ2V0cyksXG4gICAgICAgIGNoaWxkID0gdGhpcy5fZmlyc3QsXG4gICAgICAgIGlzR2xvYmFsVGltZSA9IF9pc051bWJlcihvbmx5QWN0aXZlKSxcbiAgICAgICAgLy8gYSBudW1iZXIgaXMgaW50ZXJwcmV0ZWQgYXMgYSBnbG9iYWwgdGltZS4gSWYgdGhlIGFuaW1hdGlvbiBzcGFuc1xuICAgIGNoaWxkcmVuO1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBpZiAoY2hpbGQgaW5zdGFuY2VvZiBUd2Vlbikge1xuICAgICAgICBpZiAoX2FycmF5Q29udGFpbnNBbnkoY2hpbGQuX3RhcmdldHMsIHBhcnNlZFRhcmdldHMpICYmIChpc0dsb2JhbFRpbWUgPyAoIV9vdmVyd3JpdGluZ1R3ZWVuIHx8IGNoaWxkLl9pbml0dGVkICYmIGNoaWxkLl90cykgJiYgY2hpbGQuZ2xvYmFsVGltZSgwKSA8PSBvbmx5QWN0aXZlICYmIGNoaWxkLmdsb2JhbFRpbWUoY2hpbGQudG90YWxEdXJhdGlvbigpKSA+IG9ubHlBY3RpdmUgOiAhb25seUFjdGl2ZSB8fCBjaGlsZC5pc0FjdGl2ZSgpKSkge1xuICAgICAgICAgIC8vIG5vdGU6IGlmIHRoaXMgaXMgZm9yIG92ZXJ3cml0aW5nLCBpdCBzaG91bGQgb25seSBiZSBmb3IgdHdlZW5zIHRoYXQgYXJlbid0IHBhdXNlZCBhbmQgYXJlIGluaXR0ZWQuXG4gICAgICAgICAgYS5wdXNoKGNoaWxkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICgoY2hpbGRyZW4gPSBjaGlsZC5nZXRUd2VlbnNPZihwYXJzZWRUYXJnZXRzLCBvbmx5QWN0aXZlKSkubGVuZ3RoKSB7XG4gICAgICAgIGEucHVzaC5hcHBseShhLCBjaGlsZHJlbik7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIGE7XG4gIH0gLy8gcG90ZW50aWFsIGZ1dHVyZSBmZWF0dXJlIC0gdGFyZ2V0cygpIG9uIHRpbWVsaW5lc1xuICAvLyB0YXJnZXRzKCkge1xuICAvLyBcdGxldCByZXN1bHQgPSBbXTtcbiAgLy8gXHR0aGlzLmdldENoaWxkcmVuKHRydWUsIHRydWUsIGZhbHNlKS5mb3JFYWNoKHQgPT4gcmVzdWx0LnB1c2goLi4udC50YXJnZXRzKCkpKTtcbiAgLy8gXHRyZXR1cm4gcmVzdWx0LmZpbHRlcigodiwgaSkgPT4gcmVzdWx0LmluZGV4T2YodikgPT09IGkpO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG8yLnR3ZWVuVG8gPSBmdW5jdGlvbiB0d2VlblRvKHBvc2l0aW9uLCB2YXJzKSB7XG4gICAgdmFycyA9IHZhcnMgfHwge307XG5cbiAgICB2YXIgdGwgPSB0aGlzLFxuICAgICAgICBlbmRUaW1lID0gX3BhcnNlUG9zaXRpb24odGwsIHBvc2l0aW9uKSxcbiAgICAgICAgX3ZhcnMgPSB2YXJzLFxuICAgICAgICBzdGFydEF0ID0gX3ZhcnMuc3RhcnRBdCxcbiAgICAgICAgX29uU3RhcnQgPSBfdmFycy5vblN0YXJ0LFxuICAgICAgICBvblN0YXJ0UGFyYW1zID0gX3ZhcnMub25TdGFydFBhcmFtcyxcbiAgICAgICAgaW1tZWRpYXRlUmVuZGVyID0gX3ZhcnMuaW1tZWRpYXRlUmVuZGVyLFxuICAgICAgICBpbml0dGVkLFxuICAgICAgICB0d2VlbiA9IFR3ZWVuLnRvKHRsLCBfc2V0RGVmYXVsdHMoe1xuICAgICAgZWFzZTogdmFycy5lYXNlIHx8IFwibm9uZVwiLFxuICAgICAgbGF6eTogZmFsc2UsXG4gICAgICBpbW1lZGlhdGVSZW5kZXI6IGZhbHNlLFxuICAgICAgdGltZTogZW5kVGltZSxcbiAgICAgIG92ZXJ3cml0ZTogXCJhdXRvXCIsXG4gICAgICBkdXJhdGlvbjogdmFycy5kdXJhdGlvbiB8fCBNYXRoLmFicygoZW5kVGltZSAtIChzdGFydEF0ICYmIFwidGltZVwiIGluIHN0YXJ0QXQgPyBzdGFydEF0LnRpbWUgOiB0bC5fdGltZSkpIC8gdGwudGltZVNjYWxlKCkpIHx8IF90aW55TnVtLFxuICAgICAgb25TdGFydDogZnVuY3Rpb24gb25TdGFydCgpIHtcbiAgICAgICAgdGwucGF1c2UoKTtcblxuICAgICAgICBpZiAoIWluaXR0ZWQpIHtcbiAgICAgICAgICB2YXIgZHVyYXRpb24gPSB2YXJzLmR1cmF0aW9uIHx8IE1hdGguYWJzKChlbmRUaW1lIC0gKHN0YXJ0QXQgJiYgXCJ0aW1lXCIgaW4gc3RhcnRBdCA/IHN0YXJ0QXQudGltZSA6IHRsLl90aW1lKSkgLyB0bC50aW1lU2NhbGUoKSk7XG4gICAgICAgICAgdHdlZW4uX2R1ciAhPT0gZHVyYXRpb24gJiYgX3NldER1cmF0aW9uKHR3ZWVuLCBkdXJhdGlvbiwgMCwgMSkucmVuZGVyKHR3ZWVuLl90aW1lLCB0cnVlLCB0cnVlKTtcbiAgICAgICAgICBpbml0dGVkID0gMTtcbiAgICAgICAgfVxuXG4gICAgICAgIF9vblN0YXJ0ICYmIF9vblN0YXJ0LmFwcGx5KHR3ZWVuLCBvblN0YXJ0UGFyYW1zIHx8IFtdKTsgLy9pbiBjYXNlIHRoZSB1c2VyIGhhZCBhbiBvblN0YXJ0IGluIHRoZSB2YXJzIC0gd2UgZG9uJ3Qgd2FudCB0byBvdmVyd3JpdGUgaXQuXG4gICAgICB9XG4gICAgfSwgdmFycykpO1xuXG4gICAgcmV0dXJuIGltbWVkaWF0ZVJlbmRlciA/IHR3ZWVuLnJlbmRlcigwKSA6IHR3ZWVuO1xuICB9O1xuXG4gIF9wcm90bzIudHdlZW5Gcm9tVG8gPSBmdW5jdGlvbiB0d2VlbkZyb21Ubyhmcm9tUG9zaXRpb24sIHRvUG9zaXRpb24sIHZhcnMpIHtcbiAgICByZXR1cm4gdGhpcy50d2VlblRvKHRvUG9zaXRpb24sIF9zZXREZWZhdWx0cyh7XG4gICAgICBzdGFydEF0OiB7XG4gICAgICAgIHRpbWU6IF9wYXJzZVBvc2l0aW9uKHRoaXMsIGZyb21Qb3NpdGlvbilcbiAgICAgIH1cbiAgICB9LCB2YXJzKSk7XG4gIH07XG5cbiAgX3Byb3RvMi5yZWNlbnQgPSBmdW5jdGlvbiByZWNlbnQoKSB7XG4gICAgcmV0dXJuIHRoaXMuX3JlY2VudDtcbiAgfTtcblxuICBfcHJvdG8yLm5leHRMYWJlbCA9IGZ1bmN0aW9uIG5leHRMYWJlbChhZnRlclRpbWUpIHtcbiAgICBpZiAoYWZ0ZXJUaW1lID09PSB2b2lkIDApIHtcbiAgICAgIGFmdGVyVGltZSA9IHRoaXMuX3RpbWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIF9nZXRMYWJlbEluRGlyZWN0aW9uKHRoaXMsIF9wYXJzZVBvc2l0aW9uKHRoaXMsIGFmdGVyVGltZSkpO1xuICB9O1xuXG4gIF9wcm90bzIucHJldmlvdXNMYWJlbCA9IGZ1bmN0aW9uIHByZXZpb3VzTGFiZWwoYmVmb3JlVGltZSkge1xuICAgIGlmIChiZWZvcmVUaW1lID09PSB2b2lkIDApIHtcbiAgICAgIGJlZm9yZVRpbWUgPSB0aGlzLl90aW1lO1xuICAgIH1cblxuICAgIHJldHVybiBfZ2V0TGFiZWxJbkRpcmVjdGlvbih0aGlzLCBfcGFyc2VQb3NpdGlvbih0aGlzLCBiZWZvcmVUaW1lKSwgMSk7XG4gIH07XG5cbiAgX3Byb3RvMi5jdXJyZW50TGFiZWwgPSBmdW5jdGlvbiBjdXJyZW50TGFiZWwodmFsdWUpIHtcbiAgICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA/IHRoaXMuc2Vlayh2YWx1ZSwgdHJ1ZSkgOiB0aGlzLnByZXZpb3VzTGFiZWwodGhpcy5fdGltZSArIF90aW55TnVtKTtcbiAgfTtcblxuICBfcHJvdG8yLnNoaWZ0Q2hpbGRyZW4gPSBmdW5jdGlvbiBzaGlmdENoaWxkcmVuKGFtb3VudCwgYWRqdXN0TGFiZWxzLCBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgaWYgKGlnbm9yZUJlZm9yZVRpbWUgPT09IHZvaWQgMCkge1xuICAgICAgaWdub3JlQmVmb3JlVGltZSA9IDA7XG4gICAgfVxuXG4gICAgdmFyIGNoaWxkID0gdGhpcy5fZmlyc3QsXG4gICAgICAgIGxhYmVscyA9IHRoaXMubGFiZWxzLFxuICAgICAgICBwO1xuICAgIGFtb3VudCA9IF9yb3VuZFByZWNpc2UoYW1vdW50KTtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgIGNoaWxkLl9zdGFydCArPSBhbW91bnQ7XG4gICAgICAgIGNoaWxkLl9lbmQgKz0gYW1vdW50O1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cblxuICAgIGlmIChhZGp1c3RMYWJlbHMpIHtcbiAgICAgIGZvciAocCBpbiBsYWJlbHMpIHtcbiAgICAgICAgaWYgKGxhYmVsc1twXSA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgICAgbGFiZWxzW3BdICs9IGFtb3VudDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBfdW5jYWNoZSh0aGlzKTtcbiAgfTtcblxuICBfcHJvdG8yLmludmFsaWRhdGUgPSBmdW5jdGlvbiBpbnZhbGlkYXRlKHNvZnQpIHtcbiAgICB2YXIgY2hpbGQgPSB0aGlzLl9maXJzdDtcbiAgICB0aGlzLl9sb2NrID0gMDtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgY2hpbGQuaW52YWxpZGF0ZShzb2Z0KTtcbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIF9BbmltYXRpb24ucHJvdG90eXBlLmludmFsaWRhdGUuY2FsbCh0aGlzLCBzb2Z0KTtcbiAgfTtcblxuICBfcHJvdG8yLmNsZWFyID0gZnVuY3Rpb24gY2xlYXIoaW5jbHVkZUxhYmVscykge1xuICAgIGlmIChpbmNsdWRlTGFiZWxzID09PSB2b2lkIDApIHtcbiAgICAgIGluY2x1ZGVMYWJlbHMgPSB0cnVlO1xuICAgIH1cblxuICAgIHZhciBjaGlsZCA9IHRoaXMuX2ZpcnN0LFxuICAgICAgICBuZXh0O1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG4gICAgICB0aGlzLnJlbW92ZShjaGlsZCk7XG4gICAgICBjaGlsZCA9IG5leHQ7XG4gICAgfVxuXG4gICAgdGhpcy5fZHAgJiYgKHRoaXMuX3RpbWUgPSB0aGlzLl90VGltZSA9IHRoaXMuX3BUaW1lID0gMCk7XG4gICAgaW5jbHVkZUxhYmVscyAmJiAodGhpcy5sYWJlbHMgPSB7fSk7XG4gICAgcmV0dXJuIF91bmNhY2hlKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90bzIudG90YWxEdXJhdGlvbiA9IGZ1bmN0aW9uIHRvdGFsRHVyYXRpb24odmFsdWUpIHtcbiAgICB2YXIgbWF4ID0gMCxcbiAgICAgICAgc2VsZiA9IHRoaXMsXG4gICAgICAgIGNoaWxkID0gc2VsZi5fbGFzdCxcbiAgICAgICAgcHJldlN0YXJ0ID0gX2JpZ051bSxcbiAgICAgICAgcHJldixcbiAgICAgICAgc3RhcnQsXG4gICAgICAgIHBhcmVudDtcblxuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gc2VsZi50aW1lU2NhbGUoKHNlbGYuX3JlcGVhdCA8IDAgPyBzZWxmLmR1cmF0aW9uKCkgOiBzZWxmLnRvdGFsRHVyYXRpb24oKSkgLyAoc2VsZi5yZXZlcnNlZCgpID8gLXZhbHVlIDogdmFsdWUpKTtcbiAgICB9XG5cbiAgICBpZiAoc2VsZi5fZGlydHkpIHtcbiAgICAgIHBhcmVudCA9IHNlbGYucGFyZW50O1xuXG4gICAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgICAgcHJldiA9IGNoaWxkLl9wcmV2OyAvL3JlY29yZCBpdCBoZXJlIGluIGNhc2UgdGhlIHR3ZWVuIGNoYW5nZXMgcG9zaXRpb24gaW4gdGhlIHNlcXVlbmNlLi4uXG5cbiAgICAgICAgY2hpbGQuX2RpcnR5ICYmIGNoaWxkLnRvdGFsRHVyYXRpb24oKTsgLy9jb3VsZCBjaGFuZ2UgdGhlIHR3ZWVuLl9zdGFydFRpbWUsIHNvIG1ha2Ugc3VyZSB0aGUgYW5pbWF0aW9uJ3MgY2FjaGUgaXMgY2xlYW4gYmVmb3JlIGFuYWx5emluZyBpdC5cblxuICAgICAgICBzdGFydCA9IGNoaWxkLl9zdGFydDtcblxuICAgICAgICBpZiAoc3RhcnQgPiBwcmV2U3RhcnQgJiYgc2VsZi5fc29ydCAmJiBjaGlsZC5fdHMgJiYgIXNlbGYuX2xvY2spIHtcbiAgICAgICAgICAvL2luIGNhc2Ugb25lIG9mIHRoZSB0d2VlbnMgc2hpZnRlZCBvdXQgb2Ygb3JkZXIsIGl0IG5lZWRzIHRvIGJlIHJlLWluc2VydGVkIGludG8gdGhlIGNvcnJlY3QgcG9zaXRpb24gaW4gdGhlIHNlcXVlbmNlXG4gICAgICAgICAgc2VsZi5fbG9jayA9IDE7IC8vcHJldmVudCBlbmRsZXNzIHJlY3Vyc2l2ZSBjYWxscyAtIHRoZXJlIGFyZSBtZXRob2RzIHRoYXQgZ2V0IHRyaWdnZXJlZCB0aGF0IGNoZWNrIGR1cmF0aW9uL3RvdGFsRHVyYXRpb24gd2hlbiB3ZSBhZGQoKS5cblxuICAgICAgICAgIF9hZGRUb1RpbWVsaW5lKHNlbGYsIGNoaWxkLCBzdGFydCAtIGNoaWxkLl9kZWxheSwgMSkuX2xvY2sgPSAwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHByZXZTdGFydCA9IHN0YXJ0O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHN0YXJ0IDwgMCAmJiBjaGlsZC5fdHMpIHtcbiAgICAgICAgICAvL2NoaWxkcmVuIGFyZW4ndCBhbGxvd2VkIHRvIGhhdmUgbmVnYXRpdmUgc3RhcnRUaW1lcyB1bmxlc3Mgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSwgc28gYWRqdXN0IGhlcmUgaWYgb25lIGlzIGZvdW5kLlxuICAgICAgICAgIG1heCAtPSBzdGFydDtcblxuICAgICAgICAgIGlmICghcGFyZW50ICYmICFzZWxmLl9kcCB8fCBwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGFydCArPSBfcm91bmRQcmVjaXNlKHN0YXJ0IC8gc2VsZi5fdHMpO1xuICAgICAgICAgICAgc2VsZi5fdGltZSAtPSBzdGFydDtcbiAgICAgICAgICAgIHNlbGYuX3RUaW1lIC09IHN0YXJ0O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuc2hpZnRDaGlsZHJlbigtc3RhcnQsIGZhbHNlLCAtMWU5OTkpO1xuICAgICAgICAgIHByZXZTdGFydCA9IDA7XG4gICAgICAgIH1cblxuICAgICAgICBjaGlsZC5fZW5kID4gbWF4ICYmIGNoaWxkLl90cyAmJiAobWF4ID0gY2hpbGQuX2VuZCk7XG4gICAgICAgIGNoaWxkID0gcHJldjtcbiAgICAgIH1cblxuICAgICAgX3NldER1cmF0aW9uKHNlbGYsIHNlbGYgPT09IF9nbG9iYWxUaW1lbGluZSAmJiBzZWxmLl90aW1lID4gbWF4ID8gc2VsZi5fdGltZSA6IG1heCwgMSwgMSk7XG5cbiAgICAgIHNlbGYuX2RpcnR5ID0gMDtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZi5fdER1cjtcbiAgfTtcblxuICBUaW1lbGluZS51cGRhdGVSb290ID0gZnVuY3Rpb24gdXBkYXRlUm9vdCh0aW1lKSB7XG4gICAgaWYgKF9nbG9iYWxUaW1lbGluZS5fdHMpIHtcbiAgICAgIF9sYXp5U2FmZVJlbmRlcihfZ2xvYmFsVGltZWxpbmUsIF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lKHRpbWUsIF9nbG9iYWxUaW1lbGluZSkpO1xuXG4gICAgICBfbGFzdFJlbmRlcmVkRnJhbWUgPSBfdGlja2VyLmZyYW1lO1xuICAgIH1cblxuICAgIGlmIChfdGlja2VyLmZyYW1lID49IF9uZXh0R0NGcmFtZSkge1xuICAgICAgX25leHRHQ0ZyYW1lICs9IF9jb25maWcuYXV0b1NsZWVwIHx8IDEyMDtcbiAgICAgIHZhciBjaGlsZCA9IF9nbG9iYWxUaW1lbGluZS5fZmlyc3Q7XG4gICAgICBpZiAoIWNoaWxkIHx8ICFjaGlsZC5fdHMpIGlmIChfY29uZmlnLmF1dG9TbGVlcCAmJiBfdGlja2VyLl9saXN0ZW5lcnMubGVuZ3RoIDwgMikge1xuICAgICAgICB3aGlsZSAoY2hpbGQgJiYgIWNoaWxkLl90cykge1xuICAgICAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgICAgIH1cblxuICAgICAgICBjaGlsZCB8fCBfdGlja2VyLnNsZWVwKCk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHJldHVybiBUaW1lbGluZTtcbn0oQW5pbWF0aW9uKTtcblxuX3NldERlZmF1bHRzKFRpbWVsaW5lLnByb3RvdHlwZSwge1xuICBfbG9jazogMCxcbiAgX2hhc1BhdXNlOiAwLFxuICBfZm9yY2luZzogMFxufSk7XG5cbnZhciBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2VlbiA9IGZ1bmN0aW9uIF9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuKHRhcmdldCwgcHJvcCwgc3RhcnQsIGVuZCwgc2V0dGVyLCBzdHJpbmdGaWx0ZXIsIGZ1bmNQYXJhbSkge1xuICAvL25vdGU6IHdlIGNhbGwgX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4uY2FsbCh0d2Vlbkluc3RhbmNlLi4uKSB0byBlbnN1cmUgdGhhdCBpdCdzIHNjb3BlZCBwcm9wZXJseS4gV2UgbWF5IGNhbGwgaXQgZnJvbSB3aXRoaW4gYSBwbHVnaW4gdG9vLCB0aHVzIFwidGhpc1wiIHdvdWxkIHJlZmVyIHRvIHRoZSBwbHVnaW4uXG4gIHZhciBwdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIHRhcmdldCwgcHJvcCwgMCwgMSwgX3JlbmRlckNvbXBsZXhTdHJpbmcsIG51bGwsIHNldHRlciksXG4gICAgICBpbmRleCA9IDAsXG4gICAgICBtYXRjaEluZGV4ID0gMCxcbiAgICAgIHJlc3VsdCxcbiAgICAgIHN0YXJ0TnVtcyxcbiAgICAgIGNvbG9yLFxuICAgICAgZW5kTnVtLFxuICAgICAgY2h1bmssXG4gICAgICBzdGFydE51bSxcbiAgICAgIGhhc1JhbmRvbSxcbiAgICAgIGE7XG4gIHB0LmIgPSBzdGFydDtcbiAgcHQuZSA9IGVuZDtcbiAgc3RhcnQgKz0gXCJcIjsgLy9lbnN1cmUgdmFsdWVzIGFyZSBzdHJpbmdzXG5cbiAgZW5kICs9IFwiXCI7XG5cbiAgaWYgKGhhc1JhbmRvbSA9IH5lbmQuaW5kZXhPZihcInJhbmRvbShcIikpIHtcbiAgICBlbmQgPSBfcmVwbGFjZVJhbmRvbShlbmQpO1xuICB9XG5cbiAgaWYgKHN0cmluZ0ZpbHRlcikge1xuICAgIGEgPSBbc3RhcnQsIGVuZF07XG4gICAgc3RyaW5nRmlsdGVyKGEsIHRhcmdldCwgcHJvcCk7IC8vcGFzcyBhbiBhcnJheSB3aXRoIHRoZSBzdGFydGluZyBhbmQgZW5kaW5nIHZhbHVlcyBhbmQgbGV0IHRoZSBmaWx0ZXIgZG8gd2hhdGV2ZXIgaXQgbmVlZHMgdG8gdGhlIHZhbHVlcy5cblxuICAgIHN0YXJ0ID0gYVswXTtcbiAgICBlbmQgPSBhWzFdO1xuICB9XG5cbiAgc3RhcnROdW1zID0gc3RhcnQubWF0Y2goX2NvbXBsZXhTdHJpbmdOdW1FeHApIHx8IFtdO1xuXG4gIHdoaWxlIChyZXN1bHQgPSBfY29tcGxleFN0cmluZ051bUV4cC5leGVjKGVuZCkpIHtcbiAgICBlbmROdW0gPSByZXN1bHRbMF07XG4gICAgY2h1bmsgPSBlbmQuc3Vic3RyaW5nKGluZGV4LCByZXN1bHQuaW5kZXgpO1xuXG4gICAgaWYgKGNvbG9yKSB7XG4gICAgICBjb2xvciA9IChjb2xvciArIDEpICUgNTtcbiAgICB9IGVsc2UgaWYgKGNodW5rLnN1YnN0cigtNSkgPT09IFwicmdiYShcIikge1xuICAgICAgY29sb3IgPSAxO1xuICAgIH1cblxuICAgIGlmIChlbmROdW0gIT09IHN0YXJ0TnVtc1ttYXRjaEluZGV4KytdKSB7XG4gICAgICBzdGFydE51bSA9IHBhcnNlRmxvYXQoc3RhcnROdW1zW21hdGNoSW5kZXggLSAxXSkgfHwgMDsgLy90aGVzZSBuZXN0ZWQgUHJvcFR3ZWVucyBhcmUgaGFuZGxlZCBpbiBhIHNwZWNpYWwgd2F5IC0gd2UnbGwgbmV2ZXIgYWN0dWFsbHkgY2FsbCBhIHJlbmRlciBvciBzZXR0ZXIgbWV0aG9kIG9uIHRoZW0uIFdlJ2xsIGp1c3QgbG9vcCB0aHJvdWdoIHRoZW0gaW4gdGhlIHBhcmVudCBjb21wbGV4IHN0cmluZyBQcm9wVHdlZW4ncyByZW5kZXIgbWV0aG9kLlxuXG4gICAgICBwdC5fcHQgPSB7XG4gICAgICAgIF9uZXh0OiBwdC5fcHQsXG4gICAgICAgIHA6IGNodW5rIHx8IG1hdGNoSW5kZXggPT09IDEgPyBjaHVuayA6IFwiLFwiLFxuICAgICAgICAvL25vdGU6IFNWRyBzcGVjIGFsbG93cyBvbWlzc2lvbiBvZiBjb21tYS9zcGFjZSB3aGVuIGEgbmVnYXRpdmUgc2lnbiBpcyB3ZWRnZWQgYmV0d2VlbiB0d28gbnVtYmVycywgbGlrZSAyLjUtNS4zIGluc3RlYWQgb2YgMi41LC01LjMgYnV0IHdoZW4gdHdlZW5pbmcsIHRoZSBuZWdhdGl2ZSB2YWx1ZSBtYXkgc3dpdGNoIHRvIHBvc2l0aXZlLCBzbyB3ZSBpbnNlcnQgdGhlIGNvbW1hIGp1c3QgaW4gY2FzZS5cbiAgICAgICAgczogc3RhcnROdW0sXG4gICAgICAgIGM6IGVuZE51bS5jaGFyQXQoMSkgPT09IFwiPVwiID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIGVuZE51bSkgLSBzdGFydE51bSA6IHBhcnNlRmxvYXQoZW5kTnVtKSAtIHN0YXJ0TnVtLFxuICAgICAgICBtOiBjb2xvciAmJiBjb2xvciA8IDQgPyBNYXRoLnJvdW5kIDogMFxuICAgICAgfTtcbiAgICAgIGluZGV4ID0gX2NvbXBsZXhTdHJpbmdOdW1FeHAubGFzdEluZGV4O1xuICAgIH1cbiAgfVxuXG4gIHB0LmMgPSBpbmRleCA8IGVuZC5sZW5ndGggPyBlbmQuc3Vic3RyaW5nKGluZGV4LCBlbmQubGVuZ3RoKSA6IFwiXCI7IC8vd2UgdXNlIHRoZSBcImNcIiBvZiB0aGUgUHJvcFR3ZWVuIHRvIHN0b3JlIHRoZSBmaW5hbCBwYXJ0IG9mIHRoZSBzdHJpbmcgKGFmdGVyIHRoZSBsYXN0IG51bWJlcilcblxuICBwdC5mcCA9IGZ1bmNQYXJhbTtcblxuICBpZiAoX3JlbEV4cC50ZXN0KGVuZCkgfHwgaGFzUmFuZG9tKSB7XG4gICAgcHQuZSA9IDA7IC8vaWYgdGhlIGVuZCBzdHJpbmcgY29udGFpbnMgcmVsYXRpdmUgdmFsdWVzIG9yIGR5bmFtaWMgcmFuZG9tKC4uLikgdmFsdWVzLCBkZWxldGUgdGhlIGVuZCBpdCBzbyB0aGF0IG9uIHRoZSBmaW5hbCByZW5kZXIgd2UgZG9uJ3QgYWN0dWFsbHkgc2V0IGl0IHRvIHRoZSBzdHJpbmcgd2l0aCArPSBvciAtPSBjaGFyYWN0ZXJzIChmb3JjZXMgaXQgdG8gdXNlIHRoZSBjYWxjdWxhdGVkIHZhbHVlKS5cbiAgfVxuXG4gIHRoaXMuX3B0ID0gcHQ7IC8vc3RhcnQgdGhlIGxpbmtlZCBsaXN0IHdpdGggdGhpcyBuZXcgUHJvcFR3ZWVuLiBSZW1lbWJlciwgd2UgY2FsbCBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2Vlbi5jYWxsKHR3ZWVuSW5zdGFuY2UuLi4pIHRvIGVuc3VyZSB0aGF0IGl0J3Mgc2NvcGVkIHByb3Blcmx5LiBXZSBtYXkgY2FsbCBpdCBmcm9tIHdpdGhpbiBhIHBsdWdpbiB0b28sIHRodXMgXCJ0aGlzXCIgd291bGQgcmVmZXIgdG8gdGhlIHBsdWdpbi5cblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hZGRQcm9wVHdlZW4gPSBmdW5jdGlvbiBfYWRkUHJvcFR3ZWVuKHRhcmdldCwgcHJvcCwgc3RhcnQsIGVuZCwgaW5kZXgsIHRhcmdldHMsIG1vZGlmaWVyLCBzdHJpbmdGaWx0ZXIsIGZ1bmNQYXJhbSwgb3B0aW9uYWwpIHtcbiAgX2lzRnVuY3Rpb24oZW5kKSAmJiAoZW5kID0gZW5kKGluZGV4IHx8IDAsIHRhcmdldCwgdGFyZ2V0cykpO1xuICB2YXIgY3VycmVudFZhbHVlID0gdGFyZ2V0W3Byb3BdLFxuICAgICAgcGFyc2VkU3RhcnQgPSBzdGFydCAhPT0gXCJnZXRcIiA/IHN0YXJ0IDogIV9pc0Z1bmN0aW9uKGN1cnJlbnRWYWx1ZSkgPyBjdXJyZW50VmFsdWUgOiBmdW5jUGFyYW0gPyB0YXJnZXRbcHJvcC5pbmRleE9mKFwic2V0XCIpIHx8ICFfaXNGdW5jdGlvbih0YXJnZXRbXCJnZXRcIiArIHByb3Auc3Vic3RyKDMpXSkgPyBwcm9wIDogXCJnZXRcIiArIHByb3Auc3Vic3RyKDMpXShmdW5jUGFyYW0pIDogdGFyZ2V0W3Byb3BdKCksXG4gICAgICBzZXR0ZXIgPSAhX2lzRnVuY3Rpb24oY3VycmVudFZhbHVlKSA/IF9zZXR0ZXJQbGFpbiA6IGZ1bmNQYXJhbSA/IF9zZXR0ZXJGdW5jV2l0aFBhcmFtIDogX3NldHRlckZ1bmMsXG4gICAgICBwdDtcblxuICBpZiAoX2lzU3RyaW5nKGVuZCkpIHtcbiAgICBpZiAofmVuZC5pbmRleE9mKFwicmFuZG9tKFwiKSkge1xuICAgICAgZW5kID0gX3JlcGxhY2VSYW5kb20oZW5kKTtcbiAgICB9XG5cbiAgICBpZiAoZW5kLmNoYXJBdCgxKSA9PT0gXCI9XCIpIHtcbiAgICAgIHB0ID0gX3BhcnNlUmVsYXRpdmUocGFyc2VkU3RhcnQsIGVuZCkgKyAoZ2V0VW5pdChwYXJzZWRTdGFydCkgfHwgMCk7XG5cbiAgICAgIGlmIChwdCB8fCBwdCA9PT0gMCkge1xuICAgICAgICAvLyB0byBhdm9pZCBpc05hTiwgbGlrZSBpZiBzb21lb25lIHBhc3NlcyBpbiBhIHZhbHVlIGxpa2UgXCIhPSB3aGF0ZXZlclwiXG4gICAgICAgIGVuZCA9IHB0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGlmICghb3B0aW9uYWwgfHwgcGFyc2VkU3RhcnQgIT09IGVuZCB8fCBfZm9yY2VBbGxQcm9wVHdlZW5zKSB7XG4gICAgaWYgKCFpc05hTihwYXJzZWRTdGFydCAqIGVuZCkgJiYgZW5kICE9PSBcIlwiKSB7XG4gICAgICAvLyBmdW4gZmFjdDogYW55IG51bWJlciBtdWx0aXBsaWVkIGJ5IFwiXCIgaXMgZXZhbHVhdGVkIGFzIHRoZSBudW1iZXIgMCFcbiAgICAgIHB0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgdGFyZ2V0LCBwcm9wLCArcGFyc2VkU3RhcnQgfHwgMCwgZW5kIC0gKHBhcnNlZFN0YXJ0IHx8IDApLCB0eXBlb2YgY3VycmVudFZhbHVlID09PSBcImJvb2xlYW5cIiA/IF9yZW5kZXJCb29sZWFuIDogX3JlbmRlclBsYWluLCAwLCBzZXR0ZXIpO1xuICAgICAgZnVuY1BhcmFtICYmIChwdC5mcCA9IGZ1bmNQYXJhbSk7XG4gICAgICBtb2RpZmllciAmJiBwdC5tb2RpZmllcihtb2RpZmllciwgdGhpcywgdGFyZ2V0KTtcbiAgICAgIHJldHVybiB0aGlzLl9wdCA9IHB0O1xuICAgIH1cblxuICAgICFjdXJyZW50VmFsdWUgJiYgIShwcm9wIGluIHRhcmdldCkgJiYgX21pc3NpbmdQbHVnaW4ocHJvcCwgZW5kKTtcbiAgICByZXR1cm4gX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4uY2FsbCh0aGlzLCB0YXJnZXQsIHByb3AsIHBhcnNlZFN0YXJ0LCBlbmQsIHNldHRlciwgc3RyaW5nRmlsdGVyIHx8IF9jb25maWcuc3RyaW5nRmlsdGVyLCBmdW5jUGFyYW0pO1xuICB9XG59LFxuICAgIC8vY3JlYXRlcyBhIGNvcHkgb2YgdGhlIHZhcnMgb2JqZWN0IGFuZCBwcm9jZXNzZXMgYW55IGZ1bmN0aW9uLWJhc2VkIHZhbHVlcyAocHV0dGluZyB0aGUgcmVzdWx0aW5nIHZhbHVlcyBkaXJlY3RseSBpbnRvIHRoZSBjb3B5KSBhcyB3ZWxsIGFzIHN0cmluZ3Mgd2l0aCBcInJhbmRvbSgpXCIgaW4gdGhlbS4gSXQgZG9lcyBOT1QgcHJvY2VzcyByZWxhdGl2ZSB2YWx1ZXMuXG5fcHJvY2Vzc1ZhcnMgPSBmdW5jdGlvbiBfcHJvY2Vzc1ZhcnModmFycywgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cywgdHdlZW4pIHtcbiAgX2lzRnVuY3Rpb24odmFycykgJiYgKHZhcnMgPSBfcGFyc2VGdW5jT3JTdHJpbmcodmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpKTtcblxuICBpZiAoIV9pc09iamVjdCh2YXJzKSB8fCB2YXJzLnN0eWxlICYmIHZhcnMubm9kZVR5cGUgfHwgX2lzQXJyYXkodmFycykgfHwgX2lzVHlwZWRBcnJheSh2YXJzKSkge1xuICAgIHJldHVybiBfaXNTdHJpbmcodmFycykgPyBfcGFyc2VGdW5jT3JTdHJpbmcodmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpIDogdmFycztcbiAgfVxuXG4gIHZhciBjb3B5ID0ge30sXG4gICAgICBwO1xuXG4gIGZvciAocCBpbiB2YXJzKSB7XG4gICAgY29weVtwXSA9IF9wYXJzZUZ1bmNPclN0cmluZyh2YXJzW3BdLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cyk7XG4gIH1cblxuICByZXR1cm4gY29weTtcbn0sXG4gICAgX2NoZWNrUGx1Z2luID0gZnVuY3Rpb24gX2NoZWNrUGx1Z2luKHByb3BlcnR5LCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykge1xuICB2YXIgcGx1Z2luLCBwdCwgcHRMb29rdXAsIGk7XG5cbiAgaWYgKF9wbHVnaW5zW3Byb3BlcnR5XSAmJiAocGx1Z2luID0gbmV3IF9wbHVnaW5zW3Byb3BlcnR5XSgpKS5pbml0KHRhcmdldCwgcGx1Z2luLnJhd1ZhcnMgPyB2YXJzW3Byb3BlcnR5XSA6IF9wcm9jZXNzVmFycyh2YXJzW3Byb3BlcnR5XSwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cywgdHdlZW4pLCB0d2VlbiwgaW5kZXgsIHRhcmdldHMpICE9PSBmYWxzZSkge1xuICAgIHR3ZWVuLl9wdCA9IHB0ID0gbmV3IFByb3BUd2Vlbih0d2Vlbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDEsIHBsdWdpbi5yZW5kZXIsIHBsdWdpbiwgMCwgcGx1Z2luLnByaW9yaXR5KTtcblxuICAgIGlmICh0d2VlbiAhPT0gX3F1aWNrVHdlZW4pIHtcbiAgICAgIHB0TG9va3VwID0gdHdlZW4uX3B0TG9va3VwW3R3ZWVuLl90YXJnZXRzLmluZGV4T2YodGFyZ2V0KV07IC8vbm90ZTogd2UgY2FuJ3QgdXNlIHR3ZWVuLl9wdExvb2t1cFtpbmRleF0gYmVjYXVzZSBmb3Igc3RhZ2dlcmVkIHR3ZWVucywgdGhlIGluZGV4IGZyb20gdGhlIGZ1bGxUYXJnZXRzIGFycmF5IHdvbid0IG1hdGNoIHdoYXQgaXQgaXMgaW4gZWFjaCBpbmRpdmlkdWFsIHR3ZWVuIHRoYXQgc3Bhd25zIGZyb20gdGhlIHN0YWdnZXIuXG5cbiAgICAgIGkgPSBwbHVnaW4uX3Byb3BzLmxlbmd0aDtcblxuICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICBwdExvb2t1cFtwbHVnaW4uX3Byb3BzW2ldXSA9IHB0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBwbHVnaW47XG59LFxuICAgIF9vdmVyd3JpdGluZ1R3ZWVuLFxuICAgIC8vc3RvcmUgYSByZWZlcmVuY2UgdGVtcG9yYXJpbHkgc28gd2UgY2FuIGF2b2lkIG92ZXJ3cml0aW5nIGl0c2VsZi5cbl9mb3JjZUFsbFByb3BUd2VlbnMsXG4gICAgX2luaXRUd2VlbiA9IGZ1bmN0aW9uIF9pbml0VHdlZW4odHdlZW4sIHRpbWUsIHRUaW1lKSB7XG4gIHZhciB2YXJzID0gdHdlZW4udmFycyxcbiAgICAgIGVhc2UgPSB2YXJzLmVhc2UsXG4gICAgICBzdGFydEF0ID0gdmFycy5zdGFydEF0LFxuICAgICAgaW1tZWRpYXRlUmVuZGVyID0gdmFycy5pbW1lZGlhdGVSZW5kZXIsXG4gICAgICBsYXp5ID0gdmFycy5sYXp5LFxuICAgICAgb25VcGRhdGUgPSB2YXJzLm9uVXBkYXRlLFxuICAgICAgcnVuQmFja3dhcmRzID0gdmFycy5ydW5CYWNrd2FyZHMsXG4gICAgICB5b3lvRWFzZSA9IHZhcnMueW95b0Vhc2UsXG4gICAgICBrZXlmcmFtZXMgPSB2YXJzLmtleWZyYW1lcyxcbiAgICAgIGF1dG9SZXZlcnQgPSB2YXJzLmF1dG9SZXZlcnQsXG4gICAgICBkdXIgPSB0d2Vlbi5fZHVyLFxuICAgICAgcHJldlN0YXJ0QXQgPSB0d2Vlbi5fc3RhcnRBdCxcbiAgICAgIHRhcmdldHMgPSB0d2Vlbi5fdGFyZ2V0cyxcbiAgICAgIHBhcmVudCA9IHR3ZWVuLnBhcmVudCxcbiAgICAgIGZ1bGxUYXJnZXRzID0gcGFyZW50ICYmIHBhcmVudC5kYXRhID09PSBcIm5lc3RlZFwiID8gcGFyZW50LnZhcnMudGFyZ2V0cyA6IHRhcmdldHMsXG4gICAgICBhdXRvT3ZlcndyaXRlID0gdHdlZW4uX292ZXJ3cml0ZSA9PT0gXCJhdXRvXCIgJiYgIV9zdXBwcmVzc092ZXJ3cml0ZXMsXG4gICAgICB0bCA9IHR3ZWVuLnRpbWVsaW5lLFxuICAgICAgcmV2ZXJzZUVhc2UgPSB2YXJzLmVhc2VSZXZlcnNlIHx8IHlveW9FYXNlLFxuICAgICAgY2xlYW5WYXJzLFxuICAgICAgaSxcbiAgICAgIHAsXG4gICAgICBwdCxcbiAgICAgIHRhcmdldCxcbiAgICAgIGhhc1ByaW9yaXR5LFxuICAgICAgZ3NEYXRhLFxuICAgICAgaGFybmVzcyxcbiAgICAgIHBsdWdpbixcbiAgICAgIHB0TG9va3VwLFxuICAgICAgaW5kZXgsXG4gICAgICBoYXJuZXNzVmFycyxcbiAgICAgIG92ZXJ3cml0dGVuO1xuICB0bCAmJiAoIWtleWZyYW1lcyB8fCAhZWFzZSkgJiYgKGVhc2UgPSBcIm5vbmVcIik7XG4gIHR3ZWVuLl9lYXNlID0gX3BhcnNlRWFzZShlYXNlLCBfZGVmYXVsdHMuZWFzZSk7XG4gIHR3ZWVuLl9yRWFzZSA9IHJldmVyc2VFYXNlICYmIChfcGFyc2VFYXNlKHJldmVyc2VFYXNlKSB8fCB0d2Vlbi5fZWFzZSk7XG4gIHR3ZWVuLl9mcm9tID0gIXRsICYmICEhdmFycy5ydW5CYWNrd2FyZHM7IC8vbmVzdGVkIHRpbWVsaW5lcyBzaG91bGQgbmV2ZXIgcnVuIGJhY2t3YXJkcyAtIHRoZSBiYWNrd2FyZHMtbmVzcyBpcyBpbiB0aGUgY2hpbGQgdHdlZW5zLlxuXG4gIGlmICh0d2Vlbi5fZnJvbSkgdHdlZW4ucmF0aW8gPSAxO1xuXG4gIGlmICghdGwgfHwga2V5ZnJhbWVzICYmICF2YXJzLnN0YWdnZXIpIHtcbiAgICAvL2lmIHRoZXJlJ3MgYW4gaW50ZXJuYWwgdGltZWxpbmUsIHNraXAgYWxsIHRoZSBwYXJzaW5nIGJlY2F1c2Ugd2UgcGFzc2VkIHRoYXQgdGFzayBkb3duIHRoZSBjaGFpbi5cbiAgICBoYXJuZXNzID0gdGFyZ2V0c1swXSA/IF9nZXRDYWNoZSh0YXJnZXRzWzBdKS5oYXJuZXNzIDogMDtcbiAgICBoYXJuZXNzVmFycyA9IGhhcm5lc3MgJiYgdmFyc1toYXJuZXNzLnByb3BdOyAvL3NvbWVvbmUgbWF5IG5lZWQgdG8gc3BlY2lmeSBDU1Mtc3BlY2lmaWMgdmFsdWVzIEFORCBub24tQ1NTIHZhbHVlcywgbGlrZSBpZiB0aGUgZWxlbWVudCBoYXMgYW4gXCJ4XCIgcHJvcGVydHkgcGx1cyBpdCdzIGEgc3RhbmRhcmQgRE9NIGVsZW1lbnQuIFdlIGFsbG93IHBlb3BsZSB0byBkaXN0aW5ndWlzaCBieSB3cmFwcGluZyBwbHVnaW4tc3BlY2lmaWMgc3R1ZmYgaW4gYSBjc3M6e30gb2JqZWN0IGZvciBleGFtcGxlLlxuXG4gICAgY2xlYW5WYXJzID0gX2NvcHlFeGNsdWRpbmcodmFycywgX3Jlc2VydmVkUHJvcHMpO1xuXG4gICAgaWYgKHByZXZTdGFydEF0KSB7XG4gICAgICBwcmV2U3RhcnRBdC5felRpbWUgPCAwICYmIHByZXZTdGFydEF0LnByb2dyZXNzKDEpOyAvLyBpbiBjYXNlIGl0J3MgYSBsYXp5IHN0YXJ0QXQgdGhhdCBoYXNuJ3QgcmVuZGVyZWQgeWV0LlxuXG4gICAgICB0aW1lIDwgMCAmJiBydW5CYWNrd2FyZHMgJiYgaW1tZWRpYXRlUmVuZGVyICYmICFhdXRvUmV2ZXJ0ID8gcHJldlN0YXJ0QXQucmVuZGVyKC0xLCB0cnVlKSA6IHByZXZTdGFydEF0LnJldmVydChydW5CYWNrd2FyZHMgJiYgZHVyID8gX3JldmVydENvbmZpZ05vS2lsbCA6IF9zdGFydEF0UmV2ZXJ0Q29uZmlnKTsgLy8gaWYgaXQncyBhIFwic3RhcnRBdFwiIChub3QgXCJmcm9tKClcIiBvciBydW5CYWNrd2FyZHM6IHRydWUpLCB3ZSBvbmx5IG5lZWQgdG8gZG8gYSBzaGFsbG93IHJldmVydCAoa2VlcCB0cmFuc2Zvcm1zIGNhY2hlZCBpbiBDU1NQbHVnaW4pXG4gICAgICAvLyBkb24ndCBqdXN0IF9yZW1vdmVGcm9tUGFyZW50KHByZXZTdGFydEF0LnJlbmRlcigtMSwgdHJ1ZSkpIGJlY2F1c2UgdGhhdCdsbCBsZWF2ZSBpbmxpbmUgc3R5bGVzLiBXZSdyZSBjcmVhdGluZyBhIG5ldyBfc3RhcnRBdCBmb3IgXCJzdGFydEF0XCIgdHdlZW5zIHRoYXQgcmUtY2FwdHVyZSB0aGluZ3MgdG8gZW5zdXJlIHRoYXQgaWYgdGhlIHByZS10d2VlbiB2YWx1ZXMgY2hhbmdlZCBzaW5jZSB0aGUgdHdlZW4gd2FzIGNyZWF0ZWQsIHRoZXkncmUgcmVjb3JkZWQuXG5cbiAgICAgIHByZXZTdGFydEF0Ll9sYXp5ID0gMDtcbiAgICB9XG5cbiAgICBpZiAoc3RhcnRBdCkge1xuICAgICAgX3JlbW92ZUZyb21QYXJlbnQodHdlZW4uX3N0YXJ0QXQgPSBUd2Vlbi5zZXQodGFyZ2V0cywgX3NldERlZmF1bHRzKHtcbiAgICAgICAgZGF0YTogXCJpc1N0YXJ0XCIsXG4gICAgICAgIG92ZXJ3cml0ZTogZmFsc2UsXG4gICAgICAgIHBhcmVudDogcGFyZW50LFxuICAgICAgICBpbW1lZGlhdGVSZW5kZXI6IHRydWUsXG4gICAgICAgIGxhenk6ICFwcmV2U3RhcnRBdCAmJiBfaXNOb3RGYWxzZShsYXp5KSxcbiAgICAgICAgc3RhcnRBdDogbnVsbCxcbiAgICAgICAgZGVsYXk6IDAsXG4gICAgICAgIG9uVXBkYXRlOiBvblVwZGF0ZSAmJiBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgcmV0dXJuIF9jYWxsYmFjayh0d2VlbiwgXCJvblVwZGF0ZVwiKTtcbiAgICAgICAgfSxcbiAgICAgICAgc3RhZ2dlcjogMFxuICAgICAgfSwgc3RhcnRBdCkpKTsgLy9jb3B5IHRoZSBwcm9wZXJ0aWVzL3ZhbHVlcyBpbnRvIGEgbmV3IG9iamVjdCB0byBhdm9pZCBjb2xsaXNpb25zLCBsaWtlIHZhciB0byA9IHt4OjB9LCBmcm9tID0ge3g6NTAwfTsgdGltZWxpbmUuZnJvbVRvKGUsIGZyb20sIHRvKS5mcm9tVG8oZSwgdG8sIGZyb20pO1xuXG5cbiAgICAgIHR3ZWVuLl9zdGFydEF0Ll9kcCA9IDA7IC8vIGRvbid0IGFsbG93IGl0IHRvIGdldCBwdXQgYmFjayBpbnRvIHJvb3QgdGltZWxpbmUhIExpa2Ugd2hlbiByZXZlcnQoKSBpcyBjYWxsZWQgYW5kIHRvdGFsVGltZSgpIGdldHMgc2V0LlxuXG4gICAgICB0d2Vlbi5fc3RhcnRBdC5fc2F0ID0gdHdlZW47IC8vIHVzZWQgaW4gZ2xvYmFsVGltZSgpLiBfc2F0IHN0YW5kcyBmb3IgX3N0YXJ0QXRUd2VlblxuXG4gICAgICB0aW1lIDwgMCAmJiAoX3JldmVydGluZyB8fCAhaW1tZWRpYXRlUmVuZGVyICYmICFhdXRvUmV2ZXJ0KSAmJiB0d2Vlbi5fc3RhcnRBdC5yZXZlcnQoX3JldmVydENvbmZpZ05vS2lsbCk7IC8vIHJhcmUgZWRnZSBjYXNlLCBsaWtlIGlmIGEgcmVuZGVyIGlzIGZvcmNlZCBpbiB0aGUgbmVnYXRpdmUgZGlyZWN0aW9uIG9mIGEgbm9uLWluaXR0ZWQgdHdlZW4uXG5cbiAgICAgIGlmIChpbW1lZGlhdGVSZW5kZXIpIHtcbiAgICAgICAgaWYgKGR1ciAmJiB0aW1lIDw9IDAgJiYgdFRpbWUgPD0gMCkge1xuICAgICAgICAgIC8vIGNoZWNrIHRUaW1lIGhlcmUgYmVjYXVzZSBpbiB0aGUgY2FzZSBvZiBhIHlveW8gdHdlZW4gd2hvc2UgcGxheWhlYWQgZ2V0cyBwdXNoZWQgdG8gdGhlIGVuZCBsaWtlIHR3ZWVuLnByb2dyZXNzKDEpLCB3ZSBzaG91bGQgYWxsb3cgaXQgdGhyb3VnaCBzbyB0aGF0IHRoZSBvbkNvbXBsZXRlIGdldHMgZmlyZWQgcHJvcGVybHkuXG4gICAgICAgICAgdGltZSAmJiAodHdlZW4uX3pUaW1lID0gdGltZSk7XG4gICAgICAgICAgcmV0dXJuOyAvL3dlIHNraXAgaW5pdGlhbGl6YXRpb24gaGVyZSBzbyB0aGF0IG92ZXJ3cml0aW5nIGRvZXNuJ3Qgb2NjdXIgdW50aWwgdGhlIHR3ZWVuIGFjdHVhbGx5IGJlZ2lucy4gT3RoZXJ3aXNlLCBpZiB5b3UgY3JlYXRlIHNldmVyYWwgaW1tZWRpYXRlUmVuZGVyOnRydWUgdHdlZW5zIG9mIHRoZSBzYW1lIHRhcmdldC9wcm9wZXJ0aWVzIHRvIGRyb3AgaW50byBhIFRpbWVsaW5lLCB0aGUgbGFzdCBvbmUgY3JlYXRlZCB3b3VsZCBvdmVyd3JpdGUgdGhlIGZpcnN0IG9uZXMgYmVjYXVzZSB0aGV5IGRpZG4ndCBnZXQgcGxhY2VkIGludG8gdGhlIHRpbWVsaW5lIHlldCBiZWZvcmUgdGhlIGZpcnN0IHJlbmRlciBvY2N1cnMgYW5kIGtpY2tzIGluIG92ZXJ3cml0aW5nLlxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChydW5CYWNrd2FyZHMgJiYgZHVyKSB7XG4gICAgICAvLyBmcm9tKCkgdHdlZW5zIG11c3QgYmUgaGFuZGxlZCB1bmlxdWVseTogdGhlaXIgYmVnaW5uaW5nIHZhbHVlcyBtdXN0IGJlIHJlbmRlcmVkIGJ1dCB3ZSBkb24ndCB3YW50IG92ZXJ3cml0aW5nIHRvIG9jY3VyIHlldCAod2hlbiB0aW1lIGlzIHN0aWxsIDApLiBXYWl0IHVudGlsIHRoZSB0d2VlbiBhY3R1YWxseSBiZWdpbnMgYmVmb3JlIGRvaW5nIGFsbCB0aGUgcm91dGluZXMgbGlrZSBvdmVyd3JpdGluZy4gQXQgdGhhdCB0aW1lLCB3ZSBzaG91bGQgcmVuZGVyIGF0IHRoZSBFTkQgb2YgdGhlIHR3ZWVuIHRvIGVuc3VyZSB0aGF0IHRoaW5ncyBpbml0aWFsaXplIGNvcnJlY3RseSAocmVtZW1iZXIsIGZyb20oKSB0d2VlbnMgZ28gYmFja3dhcmRzKVxuICAgICAgaWYgKCFwcmV2U3RhcnRBdCkge1xuICAgICAgICB0aW1lICYmIChpbW1lZGlhdGVSZW5kZXIgPSBmYWxzZSk7IC8vaW4gcmFyZSBjYXNlcyAobGlrZSBpZiBhIGZyb20oKSB0d2VlbiBydW5zIGFuZCB0aGVuIGlzIGludmFsaWRhdGUoKS1lZCksIGltbWVkaWF0ZVJlbmRlciBjb3VsZCBiZSB0cnVlIGJ1dCB0aGUgaW5pdGlhbCBmb3JjZWQtcmVuZGVyIGdldHMgc2tpcHBlZCwgc28gdGhlcmUncyBubyBuZWVkIHRvIGZvcmNlIHRoZSByZW5kZXIgaW4gdGhpcyBjb250ZXh0IHdoZW4gdGhlIF90aW1lIGlzIGdyZWF0ZXIgdGhhbiAwXG5cbiAgICAgICAgcCA9IF9zZXREZWZhdWx0cyh7XG4gICAgICAgICAgb3ZlcndyaXRlOiBmYWxzZSxcbiAgICAgICAgICBkYXRhOiBcImlzRnJvbVN0YXJ0XCIsXG4gICAgICAgICAgLy93ZSB0YWcgdGhlIHR3ZWVuIHdpdGggYXMgXCJpc0Zyb21TdGFydFwiIHNvIHRoYXQgaWYgW2luc2lkZSBhIHBsdWdpbl0gd2UgbmVlZCB0byBvbmx5IGRvIHNvbWV0aGluZyBhdCB0aGUgdmVyeSBFTkQgb2YgYSB0d2Vlbiwgd2UgaGF2ZSBhIHdheSBvZiBpZGVudGlmeWluZyB0aGlzIHR3ZWVuIGFzIG1lcmVseSB0aGUgb25lIHRoYXQncyBzZXR0aW5nIHRoZSBiZWdpbm5pbmcgdmFsdWVzIGZvciBhIFwiZnJvbSgpXCIgdHdlZW4uIEZvciBleGFtcGxlLCBjbGVhclByb3BzIGluIENTU1BsdWdpbiBzaG91bGQgb25seSBnZXQgYXBwbGllZCBhdCB0aGUgdmVyeSBFTkQgb2YgYSB0d2VlbiBhbmQgd2l0aG91dCB0aGlzIHRhZywgZnJvbSguLi57aGVpZ2h0OjEwMCwgY2xlYXJQcm9wczpcImhlaWdodFwiLCBkZWxheToxfSkgd291bGQgd2lwZSB0aGUgaGVpZ2h0IGF0IHRoZSBiZWdpbm5pbmcgb2YgdGhlIHR3ZWVuIGFuZCBhZnRlciAxIHNlY29uZCwgaXQnZCBraWNrIGJhY2sgaW4uXG4gICAgICAgICAgbGF6eTogaW1tZWRpYXRlUmVuZGVyICYmICFwcmV2U3RhcnRBdCAmJiBfaXNOb3RGYWxzZShsYXp5KSxcbiAgICAgICAgICBpbW1lZGlhdGVSZW5kZXI6IGltbWVkaWF0ZVJlbmRlcixcbiAgICAgICAgICAvL3plcm8tZHVyYXRpb24gdHdlZW5zIHJlbmRlciBpbW1lZGlhdGVseSBieSBkZWZhdWx0LCBidXQgaWYgd2UncmUgbm90IHNwZWNpZmljYWxseSBpbnN0cnVjdGVkIHRvIHJlbmRlciB0aGlzIHR3ZWVuIGltbWVkaWF0ZWx5LCB3ZSBzaG91bGQgc2tpcCB0aGlzIGFuZCBtZXJlbHkgX2luaXQoKSB0byByZWNvcmQgdGhlIHN0YXJ0aW5nIHZhbHVlcyAocmVuZGVyaW5nIHRoZW0gaW1tZWRpYXRlbHkgd291bGQgcHVzaCB0aGVtIHRvIGNvbXBsZXRpb24gd2hpY2ggaXMgd2FzdGVmdWwgaW4gdGhhdCBjYXNlIC0gd2UnZCBoYXZlIHRvIHJlbmRlcigtMSkgaW1tZWRpYXRlbHkgYWZ0ZXIpXG4gICAgICAgICAgc3RhZ2dlcjogMCxcbiAgICAgICAgICBwYXJlbnQ6IHBhcmVudCAvL2Vuc3VyZXMgdGhhdCBuZXN0ZWQgdHdlZW5zIHRoYXQgaGFkIGEgc3RhZ2dlciBhcmUgaGFuZGxlZCBwcm9wZXJseSwgbGlrZSBnc2FwLmZyb20oXCIuY2xhc3NcIiwge3k6IGdzYXAudXRpbHMud3JhcChbLTEwMCwxMDBdKSwgc3RhZ2dlcjogMC41fSlcblxuICAgICAgICB9LCBjbGVhblZhcnMpO1xuICAgICAgICBoYXJuZXNzVmFycyAmJiAocFtoYXJuZXNzLnByb3BdID0gaGFybmVzc1ZhcnMpOyAvLyBpbiBjYXNlIHNvbWVvbmUgZG9lcyBzb21ldGhpbmcgbGlrZSAuZnJvbSguLi4sIHtjc3M6e319KVxuXG4gICAgICAgIF9yZW1vdmVGcm9tUGFyZW50KHR3ZWVuLl9zdGFydEF0ID0gVHdlZW4uc2V0KHRhcmdldHMsIHApKTtcblxuICAgICAgICB0d2Vlbi5fc3RhcnRBdC5fZHAgPSAwOyAvLyBkb24ndCBhbGxvdyBpdCB0byBnZXQgcHV0IGJhY2sgaW50byByb290IHRpbWVsaW5lIVxuXG4gICAgICAgIHR3ZWVuLl9zdGFydEF0Ll9zYXQgPSB0d2VlbjsgLy8gdXNlZCBpbiBnbG9iYWxUaW1lKClcblxuICAgICAgICB0aW1lIDwgMCAmJiAoX3JldmVydGluZyA/IHR3ZWVuLl9zdGFydEF0LnJldmVydChfcmV2ZXJ0Q29uZmlnTm9LaWxsKSA6IHR3ZWVuLl9zdGFydEF0LnJlbmRlcigtMSwgdHJ1ZSkpO1xuICAgICAgICB0d2Vlbi5felRpbWUgPSB0aW1lO1xuXG4gICAgICAgIGlmICghaW1tZWRpYXRlUmVuZGVyKSB7XG4gICAgICAgICAgX2luaXRUd2Vlbih0d2Vlbi5fc3RhcnRBdCwgX3RpbnlOdW0sIF90aW55TnVtKTsgLy9lbnN1cmVzIHRoYXQgdGhlIGluaXRpYWwgdmFsdWVzIGFyZSByZWNvcmRlZFxuXG4gICAgICAgIH0gZWxzZSBpZiAoIXRpbWUpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0d2Vlbi5fcHQgPSB0d2Vlbi5fcHRDYWNoZSA9IDA7XG4gICAgbGF6eSA9IGR1ciAmJiBfaXNOb3RGYWxzZShsYXp5KSB8fCBsYXp5ICYmICFkdXI7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgdGFyZ2V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGFyZ2V0ID0gdGFyZ2V0c1tpXTtcbiAgICAgIGdzRGF0YSA9IHRhcmdldC5fZ3NhcCB8fCBfaGFybmVzcyh0YXJnZXRzKVtpXS5fZ3NhcDtcbiAgICAgIHR3ZWVuLl9wdExvb2t1cFtpXSA9IHB0TG9va3VwID0ge307XG4gICAgICBfbGF6eUxvb2t1cFtnc0RhdGEuaWRdICYmIF9sYXp5VHdlZW5zLmxlbmd0aCAmJiBfbGF6eVJlbmRlcigpOyAvL2lmIG90aGVyIHR3ZWVucyBvZiB0aGUgc2FtZSB0YXJnZXQgaGF2ZSByZWNlbnRseSBpbml0dGVkIGJ1dCBoYXZlbid0IHJlbmRlcmVkIHlldCwgd2UndmUgZ290IHRvIGZvcmNlIHRoZSByZW5kZXIgc28gdGhhdCB0aGUgc3RhcnRpbmcgdmFsdWVzIGFyZSBjb3JyZWN0IChpbWFnaW5lIHBvcHVsYXRpbmcgYSB0aW1lbGluZSB3aXRoIGEgYnVuY2ggb2Ygc2VxdWVudGlhbCB0d2VlbnMgYW5kIHRoZW4ganVtcGluZyB0byB0aGUgZW5kKVxuXG4gICAgICBpbmRleCA9IGZ1bGxUYXJnZXRzID09PSB0YXJnZXRzID8gaSA6IGZ1bGxUYXJnZXRzLmluZGV4T2YodGFyZ2V0KTtcblxuICAgICAgaWYgKGhhcm5lc3MgJiYgKHBsdWdpbiA9IG5ldyBoYXJuZXNzKCkpLmluaXQodGFyZ2V0LCBoYXJuZXNzVmFycyB8fCBjbGVhblZhcnMsIHR3ZWVuLCBpbmRleCwgZnVsbFRhcmdldHMpICE9PSBmYWxzZSkge1xuICAgICAgICB0d2Vlbi5fcHQgPSBwdCA9IG5ldyBQcm9wVHdlZW4odHdlZW4uX3B0LCB0YXJnZXQsIHBsdWdpbi5uYW1lLCAwLCAxLCBwbHVnaW4ucmVuZGVyLCBwbHVnaW4sIDAsIHBsdWdpbi5wcmlvcml0eSk7XG5cbiAgICAgICAgcGx1Z2luLl9wcm9wcy5mb3JFYWNoKGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgICAgICAgcHRMb29rdXBbbmFtZV0gPSBwdDtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcGx1Z2luLnByaW9yaXR5ICYmIChoYXNQcmlvcml0eSA9IDEpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWhhcm5lc3MgfHwgaGFybmVzc1ZhcnMpIHtcbiAgICAgICAgZm9yIChwIGluIGNsZWFuVmFycykge1xuICAgICAgICAgIGlmIChfcGx1Z2luc1twXSAmJiAocGx1Z2luID0gX2NoZWNrUGx1Z2luKHAsIGNsZWFuVmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIGZ1bGxUYXJnZXRzKSkpIHtcbiAgICAgICAgICAgIHBsdWdpbi5wcmlvcml0eSAmJiAoaGFzUHJpb3JpdHkgPSAxKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcHRMb29rdXBbcF0gPSBwdCA9IF9hZGRQcm9wVHdlZW4uY2FsbCh0d2VlbiwgdGFyZ2V0LCBwLCBcImdldFwiLCBjbGVhblZhcnNbcF0sIGluZGV4LCBmdWxsVGFyZ2V0cywgMCwgdmFycy5zdHJpbmdGaWx0ZXIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0d2Vlbi5fb3AgJiYgdHdlZW4uX29wW2ldICYmIHR3ZWVuLmtpbGwodGFyZ2V0LCB0d2Vlbi5fb3BbaV0pO1xuXG4gICAgICBpZiAoYXV0b092ZXJ3cml0ZSAmJiB0d2Vlbi5fcHQpIHtcbiAgICAgICAgX292ZXJ3cml0aW5nVHdlZW4gPSB0d2VlbjtcblxuICAgICAgICBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHRhcmdldCwgcHRMb29rdXAsIHR3ZWVuLmdsb2JhbFRpbWUodGltZSkpOyAvLyBtYWtlIHN1cmUgdGhlIG92ZXJ3cml0aW5nIGRvZXNuJ3Qgb3ZlcndyaXRlIFRISVMgdHdlZW4hISFcblxuXG4gICAgICAgIG92ZXJ3cml0dGVuID0gIXR3ZWVuLnBhcmVudDtcbiAgICAgICAgX292ZXJ3cml0aW5nVHdlZW4gPSAwO1xuICAgICAgfVxuXG4gICAgICB0d2Vlbi5fcHQgJiYgbGF6eSAmJiAoX2xhenlMb29rdXBbZ3NEYXRhLmlkXSA9IDEpO1xuICAgIH1cblxuICAgIGhhc1ByaW9yaXR5ICYmIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkodHdlZW4pO1xuICAgIHR3ZWVuLl9vbkluaXQgJiYgdHdlZW4uX29uSW5pdCh0d2Vlbik7IC8vcGx1Z2lucyBsaWtlIFJvdW5kUHJvcHMgbXVzdCB3YWl0IHVudGlsIEFMTCBvZiB0aGUgUHJvcFR3ZWVucyBhcmUgaW5zdGFudGlhdGVkLiBJbiB0aGUgcGx1Z2luJ3MgaW5pdCgpIGZ1bmN0aW9uLCBpdCBzZXRzIHRoZSBfb25Jbml0IG9uIHRoZSB0d2VlbiBpbnN0YW5jZS4gTWF5IG5vdCBiZSBwcmV0dHkvaW50dWl0aXZlLCBidXQgaXQncyBmYXN0IGFuZCBrZWVwcyBmaWxlIHNpemUgZG93bi5cbiAgfVxuXG4gIHR3ZWVuLl9vblVwZGF0ZSA9IG9uVXBkYXRlO1xuICB0d2Vlbi5faW5pdHRlZCA9ICghdHdlZW4uX29wIHx8IHR3ZWVuLl9wdCkgJiYgIW92ZXJ3cml0dGVuOyAvLyBpZiBvdmVyd3JpdHRlblByb3BzIHJlc3VsdGVkIGluIHRoZSBlbnRpcmUgdHdlZW4gYmVpbmcga2lsbGVkLCBkbyBOT1QgZmxhZyBpdCBhcyBpbml0dGVkIG9yIGVsc2UgaXQgbWF5IHJlbmRlciBmb3Igb25lIHRpY2suXG5cbiAga2V5ZnJhbWVzICYmIHRpbWUgPD0gMCAmJiB0bC5yZW5kZXIoX2JpZ051bSwgdHJ1ZSwgdHJ1ZSk7IC8vIGlmIHRoZXJlJ3MgYSAwJSBrZXlmcmFtZSwgaXQnbGwgcmVuZGVyIGluIHRoZSBcImJlZm9yZVwiIHN0YXRlIGZvciBhbnkgc3RhZ2dlcmVkL2RlbGF5ZWQgYW5pbWF0aW9ucyB0aHVzIHdoZW4gdGhlIGZvbGxvd2luZyB0d2VlbiBpbml0aWFsaXplcywgaXQnbGwgdXNlIHRoZSBcImJlZm9yZVwiIHN0YXRlIGluc3RlYWQgb2YgdGhlIFwiYWZ0ZXJcIiBzdGF0ZSBhcyB0aGUgaW5pdGlhbCB2YWx1ZXMuXG59LFxuICAgIF91cGRhdGVQcm9wVHdlZW5zID0gZnVuY3Rpb24gX3VwZGF0ZVByb3BUd2VlbnModHdlZW4sIHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSwgcmF0aW8sIHRpbWUsIHNraXBSZWN1cnNpb24pIHtcbiAgdmFyIHB0Q2FjaGUgPSAodHdlZW4uX3B0ICYmIHR3ZWVuLl9wdENhY2hlIHx8ICh0d2Vlbi5fcHRDYWNoZSA9IHt9KSlbcHJvcGVydHldLFxuICAgICAgcHQsXG4gICAgICByb290UFQsXG4gICAgICBsb29rdXAsXG4gICAgICBpO1xuXG4gIGlmICghcHRDYWNoZSkge1xuICAgIHB0Q2FjaGUgPSB0d2Vlbi5fcHRDYWNoZVtwcm9wZXJ0eV0gPSBbXTtcbiAgICBsb29rdXAgPSB0d2Vlbi5fcHRMb29rdXA7XG4gICAgaSA9IHR3ZWVuLl90YXJnZXRzLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIHB0ID0gbG9va3VwW2ldW3Byb3BlcnR5XTtcblxuICAgICAgaWYgKHB0ICYmIHB0LmQgJiYgcHQuZC5fcHQpIHtcbiAgICAgICAgLy8gaXQncyBhIHBsdWdpbiwgc28gZmluZCB0aGUgbmVzdGVkIFByb3BUd2VlblxuICAgICAgICBwdCA9IHB0LmQuX3B0O1xuXG4gICAgICAgIHdoaWxlIChwdCAmJiBwdC5wICE9PSBwcm9wZXJ0eSAmJiBwdC5mcCAhPT0gcHJvcGVydHkpIHtcbiAgICAgICAgICAvLyBcImZwXCIgaXMgZnVuY3Rpb25QYXJhbSBmb3IgdGhpbmdzIGxpa2Ugc2V0dGluZyBDU1MgdmFyaWFibGVzIHdoaWNoIHJlcXVpcmUgLnNldFByb3BlcnR5KFwiLS12YXItbmFtZVwiLCB2YWx1ZSlcbiAgICAgICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghcHQpIHtcbiAgICAgICAgLy8gdGhlcmUgaXMgbm8gUHJvcFR3ZWVuIGFzc29jaWF0ZWQgd2l0aCB0aGF0IHByb3BlcnR5LCBzbyB3ZSBtdXN0IEZPUkNFIG9uZSB0byBiZSBjcmVhdGVkIGFuZCBkaXRjaCBvdXQgb2YgdGhpc1xuICAgICAgICAvLyBpZiB0aGUgdHdlZW4gaGFzIG90aGVyIHByb3BlcnRpZXMgdGhhdCBhbHJlYWR5IHJlbmRlcmVkIGF0IG5ldyBwb3NpdGlvbnMsIHdlJ2Qgbm9ybWFsbHkgaGF2ZSB0byByZXdpbmQgdG8gcHV0IHRoZW0gYmFjayBsaWtlIHR3ZWVuLnJlbmRlcigwLCB0cnVlKSBiZWZvcmUgZm9yY2luZyBhbiBfaW5pdFR3ZWVuKCksIGJ1dCB0aGF0IGNhbiBjcmVhdGUgYW5vdGhlciBlZGdlIGNhc2UgbGlrZSB0d2VlbmluZyBhIHRpbWVsaW5lJ3MgcHJvZ3Jlc3Mgd291bGQgdHJpZ2dlciBvblVwZGF0ZXMgdG8gZmlyZSB3aGljaCBjb3VsZCBtb3ZlIG90aGVyIHRoaW5ncyBhcm91bmQuIEl0J3MgYmV0dGVyIHRvIGp1c3QgaW5mb3JtIHVzZXJzIHRoYXQgLnJlc2V0VG8oKSBzaG91bGQgT05MWSBiZSB1c2VkIGZvciB0d2VlbnMgdGhhdCBhbHJlYWR5IGhhdmUgdGhhdCBwcm9wZXJ0eS4gRm9yIGV4YW1wbGUsIHlvdSBjYW4ndCBnc2FwLnRvKC4uLnsgeTogMCB9KSBhbmQgdGhlbiB0d2Vlbi5yZXN0VG8oXCJ4XCIsIDIwMCkgZm9yIGV4YW1wbGUuXG4gICAgICAgIF9mb3JjZUFsbFByb3BUd2VlbnMgPSAxOyAvLyBvdGhlcndpc2UsIHdoZW4gd2UgX2FkZFByb3BUd2VlbigpIGFuZCBpdCBmaW5kcyBubyBjaGFuZ2UgYmV0d2VlbiB0aGUgc3RhcnQgYW5kIGVuZCB2YWx1ZXMsIGl0IHNraXBzIGNyZWF0aW5nIGEgUHJvcFR3ZWVuIChmb3IgZWZmaWNpZW5jeS4uLndoeSB0d2VlbiB3aGVuIHRoZXJlJ3Mgbm8gZGlmZmVyZW5jZT8pIGJ1dCBpbiB0aGlzIGNhc2Ugd2UgTkVFRCB0aGF0IFByb3BUd2VlbiBjcmVhdGVkIHNvIHdlIGNhbiBlZGl0IGl0LlxuXG4gICAgICAgIHR3ZWVuLnZhcnNbcHJvcGVydHldID0gXCIrPTBcIjtcblxuICAgICAgICBfaW5pdFR3ZWVuKHR3ZWVuLCB0aW1lKTtcblxuICAgICAgICBfZm9yY2VBbGxQcm9wVHdlZW5zID0gMDtcbiAgICAgICAgcmV0dXJuIHNraXBSZWN1cnNpb24gPyBfd2Fybihwcm9wZXJ0eSArIFwiIG5vdCBlbGlnaWJsZSBmb3IgcmVzZXQuIFRyeSBzcGxpdHRpbmcgaW50byBpbmRpdmlkdWFsIHByb3BlcnRpZXNcIikgOiAxOyAvLyBpZiBzb21lb25lIHRyaWVzIHRvIGRvIGEgcXVpY2tUbygpIG9uIGEgc3BlY2lhbCBwcm9wZXJ0eSBsaWtlIGJvcmRlclJhZGl1cyB3aGljaCBtdXN0IGdldCBzcGxpdCBpbnRvIDQgZGlmZmVyZW50IHByb3BlcnRpZXMsIHRoYXQncyBub3QgZWxpZ2libGUgZm9yIC5yZXNldFRvKCkuXG4gICAgICB9XG5cbiAgICAgIHB0Q2FjaGUucHVzaChwdCk7XG4gICAgfVxuICB9XG5cbiAgaSA9IHB0Q2FjaGUubGVuZ3RoO1xuXG4gIHdoaWxlIChpLS0pIHtcbiAgICByb290UFQgPSBwdENhY2hlW2ldO1xuICAgIHB0ID0gcm9vdFBULl9wdCB8fCByb290UFQ7IC8vIGNvbXBsZXggdmFsdWVzIG1heSBoYXZlIG5lc3RlZCBQcm9wVHdlZW5zLiBXZSBvbmx5IGFjY29tbW9kYXRlIHRoZSBGSVJTVCB2YWx1ZS5cblxuICAgIHB0LnMgPSAoc3RhcnQgfHwgc3RhcnQgPT09IDApICYmICFzdGFydElzUmVsYXRpdmUgPyBzdGFydCA6IHB0LnMgKyAoc3RhcnQgfHwgMCkgKyByYXRpbyAqIHB0LmM7XG4gICAgcHQuYyA9IHZhbHVlIC0gcHQucztcbiAgICByb290UFQuZSAmJiAocm9vdFBULmUgPSBfcm91bmQodmFsdWUpICsgZ2V0VW5pdChyb290UFQuZSkpOyAvLyBtYWlubHkgZm9yIENTU1BsdWdpbiAoZW5kIHZhbHVlKVxuXG4gICAgcm9vdFBULmIgJiYgKHJvb3RQVC5iID0gcHQucyArIGdldFVuaXQocm9vdFBULmIpKTsgLy8gKGJlZ2lubmluZyB2YWx1ZSlcbiAgfVxufSxcbiAgICBfYWRkQWxpYXNlc1RvVmFycyA9IGZ1bmN0aW9uIF9hZGRBbGlhc2VzVG9WYXJzKHRhcmdldHMsIHZhcnMpIHtcbiAgdmFyIGhhcm5lc3MgPSB0YXJnZXRzWzBdID8gX2dldENhY2hlKHRhcmdldHNbMF0pLmhhcm5lc3MgOiAwLFxuICAgICAgcHJvcGVydHlBbGlhc2VzID0gaGFybmVzcyAmJiBoYXJuZXNzLmFsaWFzZXMsXG4gICAgICBjb3B5LFxuICAgICAgcCxcbiAgICAgIGksXG4gICAgICBhbGlhc2VzO1xuXG4gIGlmICghcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgcmV0dXJuIHZhcnM7XG4gIH1cblxuICBjb3B5ID0gX21lcmdlKHt9LCB2YXJzKTtcblxuICBmb3IgKHAgaW4gcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgaWYgKHAgaW4gY29weSkge1xuICAgICAgYWxpYXNlcyA9IHByb3BlcnR5QWxpYXNlc1twXS5zcGxpdChcIixcIik7XG4gICAgICBpID0gYWxpYXNlcy5sZW5ndGg7XG5cbiAgICAgIHdoaWxlIChpLS0pIHtcbiAgICAgICAgY29weVthbGlhc2VzW2ldXSA9IGNvcHlbcF07XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGNvcHk7XG59LFxuICAgIC8vIHBhcnNlcyBtdWx0aXBsZSBmb3JtYXRzLCBsaWtlIHtcIjAlXCI6IHt4OiAxMDB9LCB7XCI1MCVcIjoge3g6IC0yMH19IGFuZCB7IHg6IHtcIjAlXCI6IDEwMCwgXCI1MCVcIjogLTIwfSB9LCBhbmQgYW4gXCJlYXNlXCIgY2FuIGJlIHNldCBvbiBhbnkgb2JqZWN0LiBXZSBwb3B1bGF0ZSBhbiBcImFsbFByb3BzXCIgb2JqZWN0IHdpdGggYW4gQXJyYXkgZm9yIGVhY2ggcHJvcGVydHksIGxpa2Uge3g6IFt7fSwge31dLCB5Olt7fSwge31dfSB3aXRoIGRhdGEgZm9yIGVhY2ggcHJvcGVydHkgdHdlZW4uIFRoZSBvYmplY3RzIGhhdmUgYSBcInRcIiAodGltZSksIFwidlwiLCAodmFsdWUpLCBhbmQgXCJlXCIgKGVhc2UpIHByb3BlcnR5LiBUaGlzIGFsbG93cyB1cyB0byBwaWVjZSB0b2dldGhlciBhIHRpbWVsaW5lIGxhdGVyLlxuX3BhcnNlS2V5ZnJhbWUgPSBmdW5jdGlvbiBfcGFyc2VLZXlmcmFtZShwcm9wLCBvYmosIGFsbFByb3BzLCBlYXNlRWFjaCkge1xuICB2YXIgZWFzZSA9IG9iai5lYXNlIHx8IGVhc2VFYWNoIHx8IFwicG93ZXIxLmluT3V0XCIsXG4gICAgICBwLFxuICAgICAgYTtcblxuICBpZiAoX2lzQXJyYXkob2JqKSkge1xuICAgIGEgPSBhbGxQcm9wc1twcm9wXSB8fCAoYWxsUHJvcHNbcHJvcF0gPSBbXSk7IC8vIHQgPSB0aW1lIChvdXQgb2YgMTAwKSwgdiA9IHZhbHVlLCBlID0gZWFzZVxuXG4gICAgb2JqLmZvckVhY2goZnVuY3Rpb24gKHZhbHVlLCBpKSB7XG4gICAgICByZXR1cm4gYS5wdXNoKHtcbiAgICAgICAgdDogaSAvIChvYmoubGVuZ3RoIC0gMSkgKiAxMDAsXG4gICAgICAgIHY6IHZhbHVlLFxuICAgICAgICBlOiBlYXNlXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBmb3IgKHAgaW4gb2JqKSB7XG4gICAgICBhID0gYWxsUHJvcHNbcF0gfHwgKGFsbFByb3BzW3BdID0gW10pO1xuICAgICAgcCA9PT0gXCJlYXNlXCIgfHwgYS5wdXNoKHtcbiAgICAgICAgdDogcGFyc2VGbG9hdChwcm9wKSxcbiAgICAgICAgdjogb2JqW3BdLFxuICAgICAgICBlOiBlYXNlXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn0sXG4gICAgX3BhcnNlRnVuY09yU3RyaW5nID0gZnVuY3Rpb24gX3BhcnNlRnVuY09yU3RyaW5nKHZhbHVlLCB0d2VlbiwgaSwgdGFyZ2V0LCB0YXJnZXRzKSB7XG4gIHJldHVybiBfaXNGdW5jdGlvbih2YWx1ZSkgPyB2YWx1ZS5jYWxsKHR3ZWVuLCBpLCB0YXJnZXQsIHRhcmdldHMpIDogX2lzU3RyaW5nKHZhbHVlKSAmJiB+dmFsdWUuaW5kZXhPZihcInJhbmRvbShcIikgPyBfcmVwbGFjZVJhbmRvbSh2YWx1ZSkgOiB2YWx1ZTtcbn0sXG4gICAgX3N0YWdnZXJUd2VlblByb3BzID0gX2NhbGxiYWNrTmFtZXMgKyBcInJlcGVhdCxyZXBlYXREZWxheSx5b3lvLHJlcGVhdFJlZnJlc2gseW95b0Vhc2UsZWFzZVJldmVyc2UsYXV0b1JldmVydFwiLFxuICAgIF9zdGFnZ2VyUHJvcHNUb1NraXAgPSB7fTtcblxuX2ZvckVhY2hOYW1lKF9zdGFnZ2VyVHdlZW5Qcm9wcyArIFwiLGlkLHN0YWdnZXIsZGVsYXksZHVyYXRpb24scGF1c2VkLHNjcm9sbFRyaWdnZXJcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgcmV0dXJuIF9zdGFnZ2VyUHJvcHNUb1NraXBbbmFtZV0gPSAxO1xufSk7XG5cbl9zdGFnZ2VyVHdlZW5Qcm9wcyA9IF9zdGFnZ2VyVHdlZW5Qcm9wcy5zcGxpdChcIixcIik7XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIFRXRUVOXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cbmV4cG9ydCB2YXIgVHdlZW4gPSAvKiNfX1BVUkVfXyovZnVuY3Rpb24gKF9BbmltYXRpb24yKSB7XG4gIF9pbmhlcml0c0xvb3NlKFR3ZWVuLCBfQW5pbWF0aW9uMik7XG5cbiAgZnVuY3Rpb24gVHdlZW4odGFyZ2V0cywgdmFycywgcG9zaXRpb24sIHNraXBJbmhlcml0KSB7XG4gICAgdmFyIF90aGlzMztcblxuICAgIGlmICh0eXBlb2YgdmFycyA9PT0gXCJudW1iZXJcIikge1xuICAgICAgcG9zaXRpb24uZHVyYXRpb24gPSB2YXJzO1xuICAgICAgdmFycyA9IHBvc2l0aW9uO1xuICAgICAgcG9zaXRpb24gPSBudWxsO1xuICAgIH1cblxuICAgIF90aGlzMyA9IF9BbmltYXRpb24yLmNhbGwodGhpcywgc2tpcEluaGVyaXQgPyB2YXJzIDogX2luaGVyaXREZWZhdWx0cyh2YXJzKSkgfHwgdGhpcztcbiAgICB2YXIgX3RoaXMzJHZhcnMgPSBfdGhpczMudmFycyxcbiAgICAgICAgZHVyYXRpb24gPSBfdGhpczMkdmFycy5kdXJhdGlvbixcbiAgICAgICAgZGVsYXkgPSBfdGhpczMkdmFycy5kZWxheSxcbiAgICAgICAgaW1tZWRpYXRlUmVuZGVyID0gX3RoaXMzJHZhcnMuaW1tZWRpYXRlUmVuZGVyLFxuICAgICAgICBzdGFnZ2VyID0gX3RoaXMzJHZhcnMuc3RhZ2dlcixcbiAgICAgICAgb3ZlcndyaXRlID0gX3RoaXMzJHZhcnMub3ZlcndyaXRlLFxuICAgICAgICBrZXlmcmFtZXMgPSBfdGhpczMkdmFycy5rZXlmcmFtZXMsXG4gICAgICAgIGRlZmF1bHRzID0gX3RoaXMzJHZhcnMuZGVmYXVsdHMsXG4gICAgICAgIHNjcm9sbFRyaWdnZXIgPSBfdGhpczMkdmFycy5zY3JvbGxUcmlnZ2VyLFxuICAgICAgICBwYXJlbnQgPSB2YXJzLnBhcmVudCB8fCBfZ2xvYmFsVGltZWxpbmUsXG4gICAgICAgIHBhcnNlZFRhcmdldHMgPSAoX2lzQXJyYXkodGFyZ2V0cykgfHwgX2lzVHlwZWRBcnJheSh0YXJnZXRzKSA/IF9pc051bWJlcih0YXJnZXRzWzBdKSA6IFwibGVuZ3RoXCIgaW4gdmFycykgPyBbdGFyZ2V0c10gOiB0b0FycmF5KHRhcmdldHMpLFxuICAgICAgICB0bCxcbiAgICAgICAgaSxcbiAgICAgICAgY29weSxcbiAgICAgICAgbCxcbiAgICAgICAgcCxcbiAgICAgICAgY3VyVGFyZ2V0LFxuICAgICAgICBzdGFnZ2VyRnVuYyxcbiAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlO1xuICAgIF90aGlzMy5fdGFyZ2V0cyA9IHBhcnNlZFRhcmdldHMubGVuZ3RoID8gX2hhcm5lc3MocGFyc2VkVGFyZ2V0cykgOiBfd2FybihcIkdTQVAgdGFyZ2V0IFwiICsgdGFyZ2V0cyArIFwiIG5vdCBmb3VuZC4gaHR0cHM6Ly9nc2FwLmNvbVwiLCAhX2NvbmZpZy5udWxsVGFyZ2V0V2FybikgfHwgW107XG4gICAgX3RoaXMzLl9wdExvb2t1cCA9IFtdOyAvL1Byb3BUd2VlbiBsb29rdXAuIEFuIGFycmF5IGNvbnRhaW5pbmcgYW4gb2JqZWN0IGZvciBlYWNoIHRhcmdldCwgaGF2aW5nIGtleXMgZm9yIGVhY2ggdHdlZW5pbmcgcHJvcGVydHlcblxuICAgIF90aGlzMy5fb3ZlcndyaXRlID0gb3ZlcndyaXRlO1xuXG4gICAgaWYgKGtleWZyYW1lcyB8fCBzdGFnZ2VyIHx8IF9pc0Z1bmNPclN0cmluZyhkdXJhdGlvbikgfHwgX2lzRnVuY09yU3RyaW5nKGRlbGF5KSkge1xuICAgICAgdmFycyA9IF90aGlzMy52YXJzO1xuICAgICAgdmFyIGVhc2VSZXZlcnNlID0gdmFycy5lYXNlUmV2ZXJzZSB8fCB2YXJzLnlveW9FYXNlO1xuICAgICAgdGwgPSBfdGhpczMudGltZWxpbmUgPSBuZXcgVGltZWxpbmUoe1xuICAgICAgICBkYXRhOiBcIm5lc3RlZFwiLFxuICAgICAgICBkZWZhdWx0czogZGVmYXVsdHMgfHwge30sXG4gICAgICAgIHRhcmdldHM6IHBhcmVudCAmJiBwYXJlbnQuZGF0YSA9PT0gXCJuZXN0ZWRcIiA/IHBhcmVudC52YXJzLnRhcmdldHMgOiBwYXJzZWRUYXJnZXRzXG4gICAgICB9KTsgLy8gd2UgbmVlZCB0byBzdG9yZSB0aGUgdGFyZ2V0cyBiZWNhdXNlIGZvciBzdGFnZ2VycyBhbmQga2V5ZnJhbWVzLCB3ZSBlbmQgdXAgY3JlYXRpbmcgYW4gaW5kaXZpZHVhbCB0d2VlbiBmb3IgZWFjaCBidXQgZnVuY3Rpb24tYmFzZWQgdmFsdWVzIG5lZWQgdG8ga25vdyB0aGUgaW5kZXggYW5kIHRoZSB3aG9sZSBBcnJheSBvZiB0YXJnZXRzLlxuXG4gICAgICB0bC5raWxsKCk7XG4gICAgICB0bC5wYXJlbnQgPSB0bC5fZHAgPSBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyk7XG4gICAgICB0bC5fc3RhcnQgPSAwO1xuXG4gICAgICBpZiAoc3RhZ2dlciB8fCBfaXNGdW5jT3JTdHJpbmcoZHVyYXRpb24pIHx8IF9pc0Z1bmNPclN0cmluZyhkZWxheSkpIHtcbiAgICAgICAgbCA9IHBhcnNlZFRhcmdldHMubGVuZ3RoO1xuICAgICAgICBzdGFnZ2VyRnVuYyA9IHN0YWdnZXIgJiYgZGlzdHJpYnV0ZShzdGFnZ2VyKTtcblxuICAgICAgICBpZiAoX2lzT2JqZWN0KHN0YWdnZXIpKSB7XG4gICAgICAgICAgLy91c2VycyBjYW4gcGFzcyBpbiBjYWxsYmFja3MgbGlrZSBvblN0YXJ0L29uQ29tcGxldGUgaW4gdGhlIHN0YWdnZXIgb2JqZWN0LiBUaGVzZSBzaG91bGQgZmlyZSB3aXRoIGVhY2ggaW5kaXZpZHVhbCB0d2Vlbi5cbiAgICAgICAgICBmb3IgKHAgaW4gc3RhZ2dlcikge1xuICAgICAgICAgICAgaWYgKH5fc3RhZ2dlclR3ZWVuUHJvcHMuaW5kZXhPZihwKSkge1xuICAgICAgICAgICAgICBzdGFnZ2VyVmFyc1RvTWVyZ2UgfHwgKHN0YWdnZXJWYXJzVG9NZXJnZSA9IHt9KTtcbiAgICAgICAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlW3BdID0gc3RhZ2dlcltwXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBmb3IgKGkgPSAwOyBpIDwgbDsgaSsrKSB7XG4gICAgICAgICAgY29weSA9IF9jb3B5RXhjbHVkaW5nKHZhcnMsIF9zdGFnZ2VyUHJvcHNUb1NraXApO1xuICAgICAgICAgIGNvcHkuc3RhZ2dlciA9IDA7XG4gICAgICAgICAgZWFzZVJldmVyc2UgJiYgKGNvcHkuZWFzZVJldmVyc2UgPSBlYXNlUmV2ZXJzZSk7XG4gICAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlICYmIF9tZXJnZShjb3B5LCBzdGFnZ2VyVmFyc1RvTWVyZ2UpO1xuICAgICAgICAgIGN1clRhcmdldCA9IHBhcnNlZFRhcmdldHNbaV07IC8vZG9uJ3QganVzdCBjb3B5IGR1cmF0aW9uIG9yIGRlbGF5IGJlY2F1c2UgaWYgdGhleSdyZSBhIHN0cmluZyBvciBmdW5jdGlvbiwgd2UnZCBlbmQgdXAgaW4gYW4gaW5maW5pdGUgbG9vcCBiZWNhdXNlIF9pc0Z1bmNPclN0cmluZygpIHdvdWxkIGV2YWx1YXRlIGFzIHRydWUgaW4gdGhlIGNoaWxkIHR3ZWVucywgZW50ZXJpbmcgdGhpcyBsb29wLCBldGMuIFNvIHdlIHBhcnNlIHRoZSB2YWx1ZSBzdHJhaWdodCBmcm9tIHZhcnMgYW5kIGRlZmF1bHQgdG8gMC5cblxuICAgICAgICAgIGNvcHkuZHVyYXRpb24gPSArX3BhcnNlRnVuY09yU3RyaW5nKGR1cmF0aW9uLCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIGksIGN1clRhcmdldCwgcGFyc2VkVGFyZ2V0cyk7XG4gICAgICAgICAgY29weS5kZWxheSA9ICgrX3BhcnNlRnVuY09yU3RyaW5nKGRlbGF5LCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIGksIGN1clRhcmdldCwgcGFyc2VkVGFyZ2V0cykgfHwgMCkgLSBfdGhpczMuX2RlbGF5O1xuXG4gICAgICAgICAgaWYgKCFzdGFnZ2VyICYmIGwgPT09IDEgJiYgY29weS5kZWxheSkge1xuICAgICAgICAgICAgLy8gaWYgc29tZW9uZSBkb2VzIGRlbGF5OlwicmFuZG9tKDEsIDUpXCIsIHJlcGVhdDotMSwgZm9yIGV4YW1wbGUsIHRoZSBkZWxheSBzaG91bGRuJ3QgYmUgaW5zaWRlIHRoZSByZXBlYXQuXG4gICAgICAgICAgICBfdGhpczMuX2RlbGF5ID0gZGVsYXkgPSBjb3B5LmRlbGF5O1xuICAgICAgICAgICAgX3RoaXMzLl9zdGFydCArPSBkZWxheTtcbiAgICAgICAgICAgIGNvcHkuZGVsYXkgPSAwO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRsLnRvKGN1clRhcmdldCwgY29weSwgc3RhZ2dlckZ1bmMgPyBzdGFnZ2VyRnVuYyhpLCBjdXJUYXJnZXQsIHBhcnNlZFRhcmdldHMpIDogMCk7XG4gICAgICAgICAgdGwuX2Vhc2UgPSBfZWFzZU1hcC5ub25lO1xuICAgICAgICB9XG5cbiAgICAgICAgdGwuZHVyYXRpb24oKSA/IGR1cmF0aW9uID0gZGVsYXkgPSAwIDogX3RoaXMzLnRpbWVsaW5lID0gMDsgLy8gaWYgdGhlIHRpbWVsaW5lJ3MgZHVyYXRpb24gaXMgMCwgd2UgZG9uJ3QgbmVlZCBhIHRpbWVsaW5lIGludGVybmFsbHkhXG4gICAgICB9IGVsc2UgaWYgKGtleWZyYW1lcykge1xuICAgICAgICBfaW5oZXJpdERlZmF1bHRzKF9zZXREZWZhdWx0cyh0bC52YXJzLmRlZmF1bHRzLCB7XG4gICAgICAgICAgZWFzZTogXCJub25lXCJcbiAgICAgICAgfSkpO1xuXG4gICAgICAgIHRsLl9lYXNlID0gX3BhcnNlRWFzZShrZXlmcmFtZXMuZWFzZSB8fCB2YXJzLmVhc2UgfHwgXCJub25lXCIpO1xuICAgICAgICB2YXIgdGltZSA9IDAsXG4gICAgICAgICAgICBhLFxuICAgICAgICAgICAga2YsXG4gICAgICAgICAgICB2O1xuXG4gICAgICAgIGlmIChfaXNBcnJheShrZXlmcmFtZXMpKSB7XG4gICAgICAgICAga2V5ZnJhbWVzLmZvckVhY2goZnVuY3Rpb24gKGZyYW1lKSB7XG4gICAgICAgICAgICByZXR1cm4gdGwudG8ocGFyc2VkVGFyZ2V0cywgZnJhbWUsIFwiPlwiKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0bC5kdXJhdGlvbigpOyAvLyB0byBlbnN1cmUgdGwuX2R1ciBpcyBjYWNoZWQgYmVjYXVzZSB3ZSB0YXAgaW50byBpdCBmb3IgcGVyZm9ybWFuY2UgcHVycG9zZXMgaW4gdGhlIHJlbmRlcigpIG1ldGhvZC5cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb3B5ID0ge307XG5cbiAgICAgICAgICBmb3IgKHAgaW4ga2V5ZnJhbWVzKSB7XG4gICAgICAgICAgICBwID09PSBcImVhc2VcIiB8fCBwID09PSBcImVhc2VFYWNoXCIgfHwgX3BhcnNlS2V5ZnJhbWUocCwga2V5ZnJhbWVzW3BdLCBjb3B5LCBrZXlmcmFtZXMuZWFzZUVhY2gpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGZvciAocCBpbiBjb3B5KSB7XG4gICAgICAgICAgICBhID0gY29weVtwXS5zb3J0KGZ1bmN0aW9uIChhLCBiKSB7XG4gICAgICAgICAgICAgIHJldHVybiBhLnQgLSBiLnQ7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIHRpbWUgPSAwO1xuXG4gICAgICAgICAgICBmb3IgKGkgPSAwOyBpIDwgYS5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICBrZiA9IGFbaV07XG4gICAgICAgICAgICAgIHYgPSB7XG4gICAgICAgICAgICAgICAgZWFzZToga2YuZSxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogKGtmLnQgLSAoaSA/IGFbaSAtIDFdLnQgOiAwKSkgLyAxMDAgKiBkdXJhdGlvblxuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICB2W3BdID0ga2YudjtcbiAgICAgICAgICAgICAgdGwudG8ocGFyc2VkVGFyZ2V0cywgdiwgdGltZSk7XG4gICAgICAgICAgICAgIHRpbWUgKz0gdi5kdXJhdGlvbjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0bC5kdXJhdGlvbigpIDwgZHVyYXRpb24gJiYgdGwudG8oe30sIHtcbiAgICAgICAgICAgIGR1cmF0aW9uOiBkdXJhdGlvbiAtIHRsLmR1cmF0aW9uKClcbiAgICAgICAgICB9KTsgLy8gaW4gY2FzZSBrZXlmcmFtZXMgZGlkbid0IGdvIHRvIDEwMCVcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBkdXJhdGlvbiB8fCBfdGhpczMuZHVyYXRpb24oZHVyYXRpb24gPSB0bC5kdXJhdGlvbigpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgX3RoaXMzLnRpbWVsaW5lID0gMDsgLy9zcGVlZCBvcHRpbWl6YXRpb24sIGZhc3RlciBsb29rdXBzIChubyBnb2luZyB1cCB0aGUgcHJvdG90eXBlIGNoYWluKVxuICAgIH1cblxuICAgIGlmIChvdmVyd3JpdGUgPT09IHRydWUgJiYgIV9zdXBwcmVzc092ZXJ3cml0ZXMpIHtcbiAgICAgIF9vdmVyd3JpdGluZ1R3ZWVuID0gX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpczMpO1xuXG4gICAgICBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHBhcnNlZFRhcmdldHMpO1xuXG4gICAgICBfb3ZlcndyaXRpbmdUd2VlbiA9IDA7XG4gICAgfVxuXG4gICAgX2FkZFRvVGltZWxpbmUocGFyZW50LCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIHBvc2l0aW9uKTtcblxuICAgIHZhcnMucmV2ZXJzZWQgJiYgX3RoaXMzLnJldmVyc2UoKTtcbiAgICB2YXJzLnBhdXNlZCAmJiBfdGhpczMucGF1c2VkKHRydWUpO1xuXG4gICAgaWYgKGltbWVkaWF0ZVJlbmRlciB8fCAhZHVyYXRpb24gJiYgIWtleWZyYW1lcyAmJiBfdGhpczMuX3N0YXJ0ID09PSBfcm91bmRQcmVjaXNlKHBhcmVudC5fdGltZSkgJiYgX2lzTm90RmFsc2UoaW1tZWRpYXRlUmVuZGVyKSAmJiBfaGFzTm9QYXVzZWRBbmNlc3RvcnMoX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpczMpKSAmJiBwYXJlbnQuZGF0YSAhPT0gXCJuZXN0ZWRcIikge1xuICAgICAgX3RoaXMzLl90VGltZSA9IC1fdGlueU51bTsgLy9mb3JjZXMgYSByZW5kZXIgd2l0aG91dCBoYXZpbmcgdG8gc2V0IHRoZSByZW5kZXIoKSBcImZvcmNlXCIgcGFyYW1ldGVyIHRvIHRydWUgYmVjYXVzZSB3ZSB3YW50IHRvIGFsbG93IGxhenlpbmcgYnkgZGVmYXVsdCAodXNpbmcgdGhlIFwiZm9yY2VcIiBwYXJhbWV0ZXIgYWx3YXlzIGZvcmNlcyBhbiBpbW1lZGlhdGUgZnVsbCByZW5kZXIpXG5cbiAgICAgIF90aGlzMy5yZW5kZXIoTWF0aC5tYXgoMCwgLWRlbGF5KSB8fCAwKTsgLy9pbiBjYXNlIGRlbGF5IGlzIG5lZ2F0aXZlXG5cbiAgICB9XG5cbiAgICBzY3JvbGxUcmlnZ2VyICYmIF9zY3JvbGxUcmlnZ2VyKF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKSwgc2Nyb2xsVHJpZ2dlcik7XG4gICAgcmV0dXJuIF90aGlzMztcbiAgfVxuXG4gIHZhciBfcHJvdG8zID0gVHdlZW4ucHJvdG90eXBlO1xuXG4gIF9wcm90bzMucmVuZGVyID0gZnVuY3Rpb24gcmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gICAgdmFyIHByZXZUaW1lID0gdGhpcy5fdGltZSxcbiAgICAgICAgdER1ciA9IHRoaXMuX3REdXIsXG4gICAgICAgIGR1ciA9IHRoaXMuX2R1cixcbiAgICAgICAgaXNOZWdhdGl2ZSA9IHRvdGFsVGltZSA8IDAsXG4gICAgICAgIHRUaW1lID0gdG90YWxUaW1lID4gdER1ciAtIF90aW55TnVtICYmICFpc05lZ2F0aXZlID8gdER1ciA6IHRvdGFsVGltZSA8IF90aW55TnVtID8gMCA6IHRvdGFsVGltZSxcbiAgICAgICAgdGltZSxcbiAgICAgICAgcHQsXG4gICAgICAgIGl0ZXJhdGlvbixcbiAgICAgICAgY3ljbGVEdXJhdGlvbixcbiAgICAgICAgcHJldkl0ZXJhdGlvbixcbiAgICAgICAgaXNZb3lvLFxuICAgICAgICByYXRpbyxcbiAgICAgICAgdGltZWxpbmU7XG5cbiAgICBpZiAoIWR1cikge1xuICAgICAgX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuKHRoaXMsIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICB9IGVsc2UgaWYgKHRUaW1lICE9PSB0aGlzLl90VGltZSB8fCAhdG90YWxUaW1lIHx8IGZvcmNlIHx8ICF0aGlzLl9pbml0dGVkICYmIHRoaXMuX3RUaW1lIHx8IHRoaXMuX3N0YXJ0QXQgJiYgdGhpcy5felRpbWUgPCAwICE9PSBpc05lZ2F0aXZlIHx8IHRoaXMuX2xhenkpIHtcbiAgICAgIC8vIHRoaXMgc2Vuc2VzIGlmIHdlJ3JlIGNyb3NzaW5nIG92ZXIgdGhlIHN0YXJ0IHRpbWUsIGluIHdoaWNoIGNhc2Ugd2UgbXVzdCByZWNvcmQgX3pUaW1lIGFuZCBmb3JjZSB0aGUgcmVuZGVyLCBidXQgd2UgZG8gaXQgaW4gdGhpcyBsZW5ndGh5IGNvbmRpdGlvbmFsIHdheSBmb3IgcGVyZm9ybWFuY2UgcmVhc29ucyAodXN1YWxseSB3ZSBjYW4gc2tpcCB0aGUgY2FsY3VsYXRpb25zKTogdGhpcy5faW5pdHRlZCAmJiAodGhpcy5felRpbWUgPCAwKSAhPT0gKHRvdGFsVGltZSA8IDApXG4gICAgICB0aW1lID0gdFRpbWU7XG4gICAgICB0aW1lbGluZSA9IHRoaXMudGltZWxpbmU7XG5cbiAgICAgIGlmICh0aGlzLl9yZXBlYXQpIHtcbiAgICAgICAgLy9hZGp1c3QgdGhlIHRpbWUgZm9yIHJlcGVhdHMgYW5kIHlveW9zXG4gICAgICAgIGN5Y2xlRHVyYXRpb24gPSBkdXIgKyB0aGlzLl9yRGVsYXk7XG5cbiAgICAgICAgaWYgKHRoaXMuX3JlcGVhdCA8IC0xICYmIGlzTmVnYXRpdmUpIHtcbiAgICAgICAgICByZXR1cm4gdGhpcy50b3RhbFRpbWUoY3ljbGVEdXJhdGlvbiAqIDEwMCArIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRpbWUgPSBfcm91bmRQcmVjaXNlKHRUaW1lICUgY3ljbGVEdXJhdGlvbik7IC8vcm91bmQgdG8gYXZvaWQgZmxvYXRpbmcgcG9pbnQgZXJyb3JzLiAoNCAlIDAuOCBzaG91bGQgYmUgMCBidXQgc29tZSBicm93c2VycyByZXBvcnQgaXQgYXMgMC43OTk5OTk5OSEpXG5cbiAgICAgICAgaWYgKHRUaW1lID09PSB0RHVyKSB7XG4gICAgICAgICAgLy8gdGhlIHREdXIgPT09IHRUaW1lIGlzIGZvciBlZGdlIGNhc2VzIHdoZXJlIHRoZXJlJ3MgYSBsZW5ndGh5IGRlY2ltYWwgb24gdGhlIGR1cmF0aW9uIGFuZCBpdCBtYXkgcmVhY2ggdGhlIHZlcnkgZW5kIGJ1dCB0aGUgdGltZSBpcyByZW5kZXJlZCBhcyBub3QtcXVpdGUtdGhlcmUgKHJlbWVtYmVyLCB0RHVyIGlzIHJvdW5kZWQgdG8gNCBkZWNpbWFscyB3aGVyZWFzIGR1ciBpc24ndClcbiAgICAgICAgICBpdGVyYXRpb24gPSB0aGlzLl9yZXBlYXQ7XG4gICAgICAgICAgdGltZSA9IGR1cjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwcmV2SXRlcmF0aW9uID0gX3JvdW5kUHJlY2lzZSh0VGltZSAvIGN5Y2xlRHVyYXRpb24pOyAvLyBmdWxsIGRlY2ltYWwgdmVyc2lvbiBvZiBpdGVyYXRpb25zLCBub3QgdGhlIHByZXZpb3VzIGl0ZXJhdGlvbiAod2UncmUgcmV1c2luZyBwcmV2SXRlcmF0aW9uIHZhcmlhYmxlIGZvciBlZmZpY2llbmN5KVxuXG4gICAgICAgICAgaXRlcmF0aW9uID0gfn5wcmV2SXRlcmF0aW9uO1xuXG4gICAgICAgICAgaWYgKGl0ZXJhdGlvbiAmJiBpdGVyYXRpb24gPT09IHByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgICAgICBpdGVyYXRpb24tLTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRpbWUgPiBkdXIpIHtcbiAgICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaXNZb3lvID0gdGhpcy5feW95byAmJiBpdGVyYXRpb24gJiAxO1xuICAgICAgICBpZiAoaXNZb3lvKSB0aW1lID0gZHVyIC0gdGltZTtcbiAgICAgICAgcHJldkl0ZXJhdGlvbiA9IF9hbmltYXRpb25DeWNsZSh0aGlzLl90VGltZSwgY3ljbGVEdXJhdGlvbik7XG5cbiAgICAgICAgaWYgKHRpbWUgPT09IHByZXZUaW1lICYmICFmb3JjZSAmJiB0aGlzLl9pbml0dGVkICYmIGl0ZXJhdGlvbiA9PT0gcHJldkl0ZXJhdGlvbikge1xuICAgICAgICAgIC8vY291bGQgYmUgZHVyaW5nIHRoZSByZXBlYXREZWxheSBwYXJ0LiBObyBuZWVkIHRvIHJlbmRlciBhbmQgZmlyZSBjYWxsYmFja3MuXG4gICAgICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTtcbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpdGVyYXRpb24gIT09IHByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgICAvL3JlcGVhdFJlZnJlc2ggZnVuY3Rpb25hbGl0eVxuICAgICAgICAgIGlmICh0aGlzLnZhcnMucmVwZWF0UmVmcmVzaCAmJiAhaXNZb3lvICYmICF0aGlzLl9sb2NrICYmIHRpbWUgIT09IGN5Y2xlRHVyYXRpb24gJiYgdGhpcy5faW5pdHRlZCkge1xuICAgICAgICAgICAgLy8gdGhpcy5fdGltZSB3aWxsID09PSBjeWNsZUR1cmF0aW9uIHdoZW4gd2UgcmVuZGVyIGF0IEVYQUNUTFkgdGhlIGVuZCBvZiBhbiBpdGVyYXRpb24uIFdpdGhvdXQgdGhpcyBjb25kaXRpb24sIGl0J2Qgb2Z0ZW4gZG8gdGhlIHJlcGVhdFJlZnJlc2ggcmVuZGVyIFRXSUNFIChhZ2FpbiBvbiB0aGUgdmVyeSBuZXh0IHRpY2spLlxuICAgICAgICAgICAgdGhpcy5fbG9jayA9IGZvcmNlID0gMTsgLy9mb3JjZSwgb3RoZXJ3aXNlIGlmIGxhenkgaXMgdHJ1ZSwgdGhlIF9hdHRlbXB0SW5pdFR3ZWVuKCkgd2lsbCByZXR1cm4gYW5kIHdlJ2xsIGp1bXAgb3V0IGFuZCBnZXQgY2F1Z2h0IGJvdW5jaW5nIG9uIGVhY2ggdGljay5cblxuICAgICAgICAgICAgdGhpcy5yZW5kZXIoX3JvdW5kUHJlY2lzZShjeWNsZUR1cmF0aW9uICogaXRlcmF0aW9uKSwgdHJ1ZSkuaW52YWxpZGF0ZSgpLl9sb2NrID0gMDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLl9pbml0dGVkKSB7XG4gICAgICAgIGlmIChfYXR0ZW1wdEluaXRUd2Vlbih0aGlzLCBpc05lZ2F0aXZlID8gdG90YWxUaW1lIDogdGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkpIHtcbiAgICAgICAgICB0aGlzLl90VGltZSA9IDA7IC8vIGluIGNvbnN0cnVjdG9yIGlmIGltbWVkaWF0ZVJlbmRlciBpcyB0cnVlLCB3ZSBzZXQgX3RUaW1lIHRvIC1fdGlueU51bSB0byBoYXZlIHRoZSBwbGF5aGVhZCBjcm9zcyB0aGUgc3RhcnRpbmcgcG9pbnQgYnV0IHdlIGNhbid0IGxlYXZlIF90VGltZSBhcyBhIG5lZ2F0aXZlIG51bWJlci5cblxuICAgICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHByZXZUaW1lICE9PSB0aGlzLl90aW1lICYmICEoZm9yY2UgJiYgdGhpcy52YXJzLnJlcGVhdFJlZnJlc2ggJiYgaXRlcmF0aW9uICE9PSBwcmV2SXRlcmF0aW9uKSkge1xuICAgICAgICAgIC8vIHJhcmUgZWRnZSBjYXNlIC0gZHVyaW5nIGluaXRpYWxpemF0aW9uLCBhbiBvblVwZGF0ZSBpbiB0aGUgX3N0YXJ0QXQgKC5mcm9tVG8oKSkgbWlnaHQgZm9yY2UgdGhpcyB0d2VlbiB0byByZW5kZXIgYXQgYSBkaWZmZXJlbnQgc3BvdCBpbiB3aGljaCBjYXNlIHdlIHNob3VsZCBkaXRjaCB0aGlzIHJlbmRlcigpIGNhbGwgc28gdGhhdCBpdCBkb2Vzbid0IHJldmVydCB0aGUgdmFsdWVzLiBCdXQgd2UgYWxzbyBkb24ndCB3YW50IHRvIGR1bXAgaWYgd2UncmUgZG9pbmcgYSByZXBlYXRSZWZyZXNoIHJlbmRlciFcbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChkdXIgIT09IHRoaXMuX2R1cikge1xuICAgICAgICAgIC8vIHdoaWxlIGluaXR0aW5nLCBhIHBsdWdpbiBsaWtlIEluZXJ0aWFQbHVnaW4gbWlnaHQgYWx0ZXIgdGhlIGR1cmF0aW9uLCBzbyByZXJ1biBmcm9tIHRoZSBzdGFydCB0byBlbnN1cmUgZXZlcnl0aGluZyByZW5kZXJzIGFzIGl0IHNob3VsZC5cbiAgICAgICAgICByZXR1cm4gdGhpcy5yZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9yRWFzZSkge1xuICAgICAgICB2YXIgaW52ID0gdGltZSA8IHByZXZUaW1lO1xuXG4gICAgICAgIGlmIChpbnYgIT09IHRoaXMuX2ludikge1xuICAgICAgICAgIHZhciBzZWdEdXIgPSBpbnYgPyBwcmV2VGltZSA6IGR1ciAtIHByZXZUaW1lO1xuICAgICAgICAgIHRoaXMuX2ludiA9IGludjtcbiAgICAgICAgICBpZiAodGhpcy5fZnJvbSkgdGhpcy5yYXRpbyA9IDEgLSB0aGlzLnJhdGlvO1xuICAgICAgICAgIHRoaXMuX2ludlJhdGlvID0gdGhpcy5yYXRpbztcbiAgICAgICAgICB0aGlzLl9pbnZUaW1lID0gcHJldlRpbWU7XG4gICAgICAgICAgdGhpcy5faW52UmVjaXAgPSBzZWdEdXIgPyAoaW52ID8gLTEgOiAxKSAvIHNlZ0R1ciA6IDA7XG4gICAgICAgICAgdGhpcy5faW52U2NhbGUgPSBpbnYgPyAtdGhpcy5yYXRpbyA6IDEgLSB0aGlzLnJhdGlvO1xuICAgICAgICAgIHRoaXMuX2ludkVhc2UgPSBpbnYgPyB0aGlzLl9yRWFzZSA6IHRoaXMuX2Vhc2U7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnJhdGlvID0gcmF0aW8gPSB0aGlzLl9pbnZSYXRpbyArIHRoaXMuX2ludlNjYWxlICogdGhpcy5faW52RWFzZSgodGltZSAtIHRoaXMuX2ludlRpbWUpICogdGhpcy5faW52UmVjaXApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yYXRpbyA9IHJhdGlvID0gdGhpcy5fZWFzZSh0aW1lIC8gZHVyKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuX2Zyb20pIHRoaXMucmF0aW8gPSByYXRpbyA9IDEgLSByYXRpbztcbiAgICAgIHRoaXMuX3RUaW1lID0gdFRpbWU7XG4gICAgICB0aGlzLl90aW1lID0gdGltZTtcblxuICAgICAgaWYgKCF0aGlzLl9hY3QgJiYgdGhpcy5fdHMpIHtcbiAgICAgICAgdGhpcy5fYWN0ID0gMTsgLy9hcyBsb25nIGFzIGl0J3Mgbm90IHBhdXNlZCwgZm9yY2UgaXQgdG8gYmUgYWN0aXZlIHNvIHRoYXQgaWYgdGhlIHVzZXIgcmVuZGVycyBpbmRlcGVuZGVudCBvZiB0aGUgcGFyZW50IHRpbWVsaW5lLCBpdCdsbCBiZSBmb3JjZWQgdG8gcmUtcmVuZGVyIG9uIHRoZSBuZXh0IHRpY2suXG5cbiAgICAgICAgdGhpcy5fbGF6eSA9IDA7XG4gICAgICB9XG5cbiAgICAgIGlmICghcHJldlRpbWUgJiYgdFRpbWUgJiYgIXN1cHByZXNzRXZlbnRzICYmICFwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgIF9jYWxsYmFjayh0aGlzLCBcIm9uU3RhcnRcIik7XG5cbiAgICAgICAgaWYgKHRoaXMuX3RUaW1lICE9PSB0VGltZSkge1xuICAgICAgICAgIC8vIGluIGNhc2UgdGhlIG9uU3RhcnQgdHJpZ2dlcmVkIGEgcmVuZGVyIGF0IGEgZGlmZmVyZW50IHNwb3QsIGVqZWN0LiBMaWtlIGlmIHNvbWVvbmUgZGlkIGFuaW1hdGlvbi5wYXVzZSgwLjUpIG9yIHNvbWV0aGluZyBpbnNpZGUgdGhlIG9uU3RhcnQuXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcHQgPSB0aGlzLl9wdDtcblxuICAgICAgd2hpbGUgKHB0KSB7XG4gICAgICAgIHB0LnIocmF0aW8sIHB0LmQpO1xuICAgICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgICAgfVxuXG4gICAgICB0aW1lbGluZSAmJiB0aW1lbGluZS5yZW5kZXIodG90YWxUaW1lIDwgMCA/IHRvdGFsVGltZSA6IHRpbWVsaW5lLl9kdXIgKiB0aW1lbGluZS5fZWFzZSh0aW1lIC8gdGhpcy5fZHVyKSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB8fCB0aGlzLl9zdGFydEF0ICYmICh0aGlzLl96VGltZSA9IHRvdGFsVGltZSk7XG5cbiAgICAgIGlmICh0aGlzLl9vblVwZGF0ZSAmJiAhc3VwcHJlc3NFdmVudHMpIHtcbiAgICAgICAgaXNOZWdhdGl2ZSAmJiBfcmV3aW5kU3RhcnRBdCh0aGlzLCB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7IC8vbm90ZTogZm9yIHBlcmZvcm1hbmNlIHJlYXNvbnMsIHdlIHR1Y2sgdGhpcyBjb25kaXRpb25hbCBsb2dpYyBpbnNpZGUgbGVzcyB0cmF2ZWxlZCBhcmVhcyAobW9zdCB0d2VlbnMgZG9uJ3QgaGF2ZSBhbiBvblVwZGF0ZSkuIFdlJ2QganVzdCBoYXZlIGl0IGF0IHRoZSBlbmQgYmVmb3JlIHRoZSBvbkNvbXBsZXRlLCBidXQgdGhlIHZhbHVlcyBzaG91bGQgYmUgdXBkYXRlZCBiZWZvcmUgYW55IG9uVXBkYXRlIGlzIGNhbGxlZCwgc28gd2UgQUxTTyBwdXQgaXQgaGVyZSBhbmQgdGhlbiBpZiBpdCdzIG5vdCBjYWxsZWQsIHdlIGRvIHNvIGxhdGVyIG5lYXIgdGhlIG9uQ29tcGxldGUuXG5cbiAgICAgICAgX2NhbGxiYWNrKHRoaXMsIFwib25VcGRhdGVcIik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuX3JlcGVhdCAmJiBpdGVyYXRpb24gIT09IHByZXZJdGVyYXRpb24gJiYgdGhpcy52YXJzLm9uUmVwZWF0ICYmICFzdXBwcmVzc0V2ZW50cyAmJiB0aGlzLnBhcmVudCAmJiBfY2FsbGJhY2sodGhpcywgXCJvblJlcGVhdFwiKTtcblxuICAgICAgaWYgKCh0VGltZSA9PT0gdGhpcy5fdER1ciB8fCAhdFRpbWUpICYmIHRoaXMuX3RUaW1lID09PSB0VGltZSkge1xuICAgICAgICBpc05lZ2F0aXZlICYmICF0aGlzLl9vblVwZGF0ZSAmJiBfcmV3aW5kU3RhcnRBdCh0aGlzLCB0b3RhbFRpbWUsIHRydWUsIHRydWUpO1xuICAgICAgICAodG90YWxUaW1lIHx8ICFkdXIpICYmICh0VGltZSA9PT0gdGhpcy5fdER1ciAmJiB0aGlzLl90cyA+IDAgfHwgIXRUaW1lICYmIHRoaXMuX3RzIDwgMCkgJiYgX3JlbW92ZUZyb21QYXJlbnQodGhpcywgMSk7IC8vIGRvbid0IHJlbW92ZSBpZiB3ZSdyZSByZW5kZXJpbmcgYXQgZXhhY3RseSBhIHRpbWUgb2YgMCwgYXMgdGhlcmUgY291bGQgYmUgYXV0b1JldmVydCB2YWx1ZXMgdGhhdCBzaG91bGQgZ2V0IHNldCBvbiB0aGUgbmV4dCB0aWNrIChpZiB0aGUgcGxheWhlYWQgZ29lcyBiYWNrd2FyZCBiZXlvbmQgdGhlIHN0YXJ0VGltZSwgbmVnYXRpdmUgdG90YWxUaW1lKS4gRG9uJ3QgcmVtb3ZlIGlmIHRoZSB0aW1lbGluZSBpcyByZXZlcnNlZCBhbmQgdGhlIHBsYXloZWFkIGlzbid0IGF0IDAsIG90aGVyd2lzZSB0bC5wcm9ncmVzcygxKS5yZXZlcnNlKCkgd29uJ3Qgd29yay4gT25seSByZW1vdmUgaWYgdGhlIHBsYXloZWFkIGlzIGF0IHRoZSBlbmQgYW5kIHRpbWVTY2FsZSBpcyBwb3NpdGl2ZSwgb3IgaWYgdGhlIHBsYXloZWFkIGlzIGF0IDAgYW5kIHRoZSB0aW1lU2NhbGUgaXMgbmVnYXRpdmUuXG5cbiAgICAgICAgaWYgKCFzdXBwcmVzc0V2ZW50cyAmJiAhKGlzTmVnYXRpdmUgJiYgIXByZXZUaW1lKSAmJiAodFRpbWUgfHwgcHJldlRpbWUgfHwgaXNZb3lvKSkge1xuICAgICAgICAgIC8vIGlmIHByZXZUaW1lIGFuZCB0VGltZSBhcmUgemVybywgd2Ugc2hvdWxkbid0IGZpcmUgdGhlIG9uUmV2ZXJzZUNvbXBsZXRlLiBUaGlzIGNvdWxkIGhhcHBlbiBpZiB5b3UgZ3NhcC50byguLi4ge3BhdXNlZDp0cnVlfSkucGxheSgpO1xuICAgICAgICAgIF9jYWxsYmFjayh0aGlzLCB0VGltZSA9PT0gdER1ciA/IFwib25Db21wbGV0ZVwiIDogXCJvblJldmVyc2VDb21wbGV0ZVwiLCB0cnVlKTtcblxuICAgICAgICAgIHRoaXMuX3Byb20gJiYgISh0VGltZSA8IHREdXIgJiYgdGhpcy50aW1lU2NhbGUoKSA+IDApICYmIHRoaXMuX3Byb20oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzMudGFyZ2V0cyA9IGZ1bmN0aW9uIHRhcmdldHMoKSB7XG4gICAgcmV0dXJuIHRoaXMuX3RhcmdldHM7XG4gIH07XG5cbiAgX3Byb3RvMy5pbnZhbGlkYXRlID0gZnVuY3Rpb24gaW52YWxpZGF0ZShzb2Z0KSB7XG4gICAgLy8gXCJzb2Z0XCIgZ2l2ZXMgdXMgYSB3YXkgdG8gY2xlYXIgb3V0IGV2ZXJ5dGhpbmcgRVhDRVBUIHRoZSByZWNvcmRlZCBwcmUtXCJmcm9tXCIgcG9ydGlvbiBvZiBmcm9tKCkgdHdlZW5zLiBPdGhlcndpc2UsIGZvciBleGFtcGxlLCBpZiB5b3UgdHdlZW4ucHJvZ3Jlc3MoMSkucmVuZGVyKDAsIHRydWUgdHJ1ZSkuaW52YWxpZGF0ZSgpLCB0aGUgXCJmcm9tXCIgdmFsdWVzIHdvdWxkIHBlcnNpc3QgYW5kIHRoZW4gb24gdGhlIG5leHQgcmVuZGVyLCB0aGUgZnJvbSgpIHR3ZWVucyB3b3VsZCBpbml0aWFsaXplIGFuZCB0aGUgY3VycmVudCB2YWx1ZSB3b3VsZCBtYXRjaCB0aGUgXCJmcm9tXCIgdmFsdWVzLCB0aHVzIGFuaW1hdGUgZnJvbSB0aGUgc2FtZSB2YWx1ZSB0byB0aGUgc2FtZSB2YWx1ZSAobm8gYW5pbWF0aW9uKS4gV2UgdGFwIGludG8gdGhpcyBpbiBTY3JvbGxUcmlnZ2VyJ3MgcmVmcmVzaCgpIHdoZXJlIHdlIG11c3QgcHVzaCBhIHR3ZWVuIHRvIGNvbXBsZXRpb24gYW5kIHRoZW4gYmFjayBhZ2FpbiBidXQgaG9ub3IgaXRzIGluaXQgc3RhdGUgaW4gY2FzZSB0aGUgdHdlZW4gaXMgZGVwZW5kZW50IG9uIGFub3RoZXIgdHdlZW4gZnVydGhlciB1cCBvbiB0aGUgcGFnZS5cbiAgICAoIXNvZnQgfHwgIXRoaXMudmFycy5ydW5CYWNrd2FyZHMpICYmICh0aGlzLl9zdGFydEF0ID0gMCk7XG4gICAgdGhpcy5fcHQgPSB0aGlzLl9vcCA9IHRoaXMuX29uVXBkYXRlID0gdGhpcy5fbGF6eSA9IHRoaXMucmF0aW8gPSAwO1xuICAgIHRoaXMuX3B0TG9va3VwID0gW107XG4gICAgdGhpcy50aW1lbGluZSAmJiB0aGlzLnRpbWVsaW5lLmludmFsaWRhdGUoc29mdCk7XG4gICAgcmV0dXJuIF9BbmltYXRpb24yLnByb3RvdHlwZS5pbnZhbGlkYXRlLmNhbGwodGhpcywgc29mdCk7XG4gIH07XG5cbiAgX3Byb3RvMy5yZXNldFRvID0gZnVuY3Rpb24gcmVzZXRUbyhwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIHNraXBSZWN1cnNpb24pIHtcbiAgICBfdGlja2VyQWN0aXZlIHx8IF90aWNrZXIud2FrZSgpO1xuICAgIHRoaXMuX3RzIHx8IHRoaXMucGxheSgpO1xuICAgIHZhciB0aW1lID0gTWF0aC5taW4odGhpcy5fZHVyLCAodGhpcy5fZHAuX3RpbWUgLSB0aGlzLl9zdGFydCkgKiB0aGlzLl90cyksXG4gICAgICAgIHJhdGlvO1xuICAgIHRoaXMuX2luaXR0ZWQgfHwgX2luaXRUd2Vlbih0aGlzLCB0aW1lKTtcbiAgICByYXRpbyA9IHRoaXMuX2Vhc2UodGltZSAvIHRoaXMuX2R1cik7IC8vIGRvbid0IGp1c3QgZ2V0IHR3ZWVuLnJhdGlvIGJlY2F1c2UgaXQgbWF5IG5vdCBoYXZlIHJlbmRlcmVkIHlldC5cbiAgICAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gdG8gYWxsb3cgYW4gb2JqZWN0IHdpdGggbXVsdGlwbGUgdmFsdWVzIHRvIHVwZGF0ZSwgbGlrZSB0d2Vlbi5yZXNldFRvKHt4OiAxMDAsIHk6IDIwMH0pOyBBdCB0aGlzIHBvaW50LCBpdCBkb2Vzbid0IHNlZW0gd29ydGggdGhlIGFkZGVkIGtiIGdpdmVuIHRoZSBmYWN0IHRoYXQgbW9zdCB1c2VycyB3aWxsIGxpa2VseSBvcHQgZm9yIHRoZSBjb252ZW5pZW50IGdzYXAucXVpY2tUbygpIHdheSBvZiBpbnRlcmFjdGluZyB3aXRoIHRoaXMgbWV0aG9kLlxuICAgIC8vIGlmIChfaXNPYmplY3QocHJvcGVydHkpKSB7IC8vIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvblxuICAgIC8vIFx0Zm9yIChwIGluIHByb3BlcnR5KSB7XG4gICAgLy8gXHRcdGlmIChfdXBkYXRlUHJvcFR3ZWVucyh0aGlzLCBwLCBwcm9wZXJ0eVtwXSwgdmFsdWUgPyB2YWx1ZVtwXSA6IG51bGwsIHN0YXJ0LCByYXRpbywgdGltZSkpIHtcbiAgICAvLyBcdFx0XHRyZXR1cm4gdGhpcy5yZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSk7IC8vIGlmIGEgUHJvcFR3ZWVuIHdhc24ndCBmb3VuZCBmb3IgdGhlIHByb3BlcnR5LCBpdCdsbCBnZXQgZm9yY2VkIHdpdGggYSByZS1pbml0aWFsaXphdGlvbiBzbyB3ZSBuZWVkIHRvIGp1bXAgb3V0IGFuZCBzdGFydCBvdmVyIGFnYWluLlxuICAgIC8vIFx0XHR9XG4gICAgLy8gXHR9XG4gICAgLy8gfSBlbHNlIHtcblxuICAgIGlmIChfdXBkYXRlUHJvcFR3ZWVucyh0aGlzLCBwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIHJhdGlvLCB0aW1lLCBza2lwUmVjdXJzaW9uKSkge1xuICAgICAgcmV0dXJuIHRoaXMucmVzZXRUbyhwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIDEpOyAvLyBpZiBhIFByb3BUd2VlbiB3YXNuJ3QgZm91bmQgZm9yIHRoZSBwcm9wZXJ0eSwgaXQnbGwgZ2V0IGZvcmNlZCB3aXRoIGEgcmUtaW5pdGlhbGl6YXRpb24gc28gd2UgbmVlZCB0byBqdW1wIG91dCBhbmQgc3RhcnQgb3ZlciBhZ2Fpbi5cbiAgICB9IC8vfVxuXG5cbiAgICBfYWxpZ25QbGF5aGVhZCh0aGlzLCAwKTtcblxuICAgIHRoaXMucGFyZW50IHx8IF9hZGRMaW5rZWRMaXN0SXRlbSh0aGlzLl9kcCwgdGhpcywgXCJfZmlyc3RcIiwgXCJfbGFzdFwiLCB0aGlzLl9kcC5fc29ydCA/IFwiX3N0YXJ0XCIgOiAwKTtcbiAgICByZXR1cm4gdGhpcy5yZW5kZXIoMCk7XG4gIH07XG5cbiAgX3Byb3RvMy5raWxsID0gZnVuY3Rpb24ga2lsbCh0YXJnZXRzLCB2YXJzKSB7XG4gICAgaWYgKHZhcnMgPT09IHZvaWQgMCkge1xuICAgICAgdmFycyA9IFwiYWxsXCI7XG4gICAgfVxuXG4gICAgaWYgKCF0YXJnZXRzICYmICghdmFycyB8fCB2YXJzID09PSBcImFsbFwiKSkge1xuICAgICAgdGhpcy5fbGF6eSA9IHRoaXMuX3B0ID0gMDtcbiAgICAgIHRoaXMucGFyZW50ID8gX2ludGVycnVwdCh0aGlzKSA6IHRoaXMuc2Nyb2xsVHJpZ2dlciAmJiB0aGlzLnNjcm9sbFRyaWdnZXIua2lsbCghIV9yZXZlcnRpbmcpO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGltZWxpbmUpIHtcbiAgICAgIHZhciB0RHVyID0gdGhpcy50aW1lbGluZS50b3RhbER1cmF0aW9uKCk7XG4gICAgICB0aGlzLnRpbWVsaW5lLmtpbGxUd2VlbnNPZih0YXJnZXRzLCB2YXJzLCBfb3ZlcndyaXRpbmdUd2VlbiAmJiBfb3ZlcndyaXRpbmdUd2Vlbi52YXJzLm92ZXJ3cml0ZSAhPT0gdHJ1ZSkuX2ZpcnN0IHx8IF9pbnRlcnJ1cHQodGhpcyk7IC8vIGlmIG5vdGhpbmcgaXMgbGVmdCB0d2VlbmluZywgaW50ZXJydXB0LlxuXG4gICAgICB0aGlzLnBhcmVudCAmJiB0RHVyICE9PSB0aGlzLnRpbWVsaW5lLnRvdGFsRHVyYXRpb24oKSAmJiBfc2V0RHVyYXRpb24odGhpcywgdGhpcy5fZHVyICogdGhpcy50aW1lbGluZS5fdER1ciAvIHREdXIsIDAsIDEpOyAvLyBpZiBhIG5lc3RlZCB0d2VlbiBpcyBraWxsZWQgdGhhdCBjaGFuZ2VzIHRoZSBkdXJhdGlvbiwgaXQgc2hvdWxkIGFmZmVjdCB0aGlzIHR3ZWVuJ3MgZHVyYXRpb24uIFdlIG11c3QgdXNlIHRoZSByYXRpbywgdGhvdWdoLCBiZWNhdXNlIHNvbWV0aW1lcyB0aGUgaW50ZXJuYWwgdGltZWxpbmUgaXMgc3RyZXRjaGVkIGxpa2UgZm9yIGtleWZyYW1lcyB3aGVyZSB0aGV5IGRvbid0IGFsbCBhZGQgdXAgdG8gd2hhdGV2ZXIgdGhlIHBhcmVudCB0d2VlbidzIGR1cmF0aW9uIHdhcyBzZXQgdG8uXG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHZhciBwYXJzZWRUYXJnZXRzID0gdGhpcy5fdGFyZ2V0cyxcbiAgICAgICAga2lsbGluZ1RhcmdldHMgPSB0YXJnZXRzID8gdG9BcnJheSh0YXJnZXRzKSA6IHBhcnNlZFRhcmdldHMsXG4gICAgICAgIHByb3BUd2Vlbkxvb2t1cCA9IHRoaXMuX3B0TG9va3VwLFxuICAgICAgICBmaXJzdFBUID0gdGhpcy5fcHQsXG4gICAgICAgIG92ZXJ3cml0dGVuUHJvcHMsXG4gICAgICAgIGN1ckxvb2t1cCxcbiAgICAgICAgY3VyT3ZlcndyaXRlUHJvcHMsXG4gICAgICAgIHByb3BzLFxuICAgICAgICBwLFxuICAgICAgICBwdCxcbiAgICAgICAgaTtcblxuICAgIGlmICgoIXZhcnMgfHwgdmFycyA9PT0gXCJhbGxcIikgJiYgX2FycmF5c01hdGNoKHBhcnNlZFRhcmdldHMsIGtpbGxpbmdUYXJnZXRzKSkge1xuICAgICAgdmFycyA9PT0gXCJhbGxcIiAmJiAodGhpcy5fcHQgPSAwKTtcbiAgICAgIHJldHVybiBfaW50ZXJydXB0KHRoaXMpO1xuICAgIH1cblxuICAgIG92ZXJ3cml0dGVuUHJvcHMgPSB0aGlzLl9vcCA9IHRoaXMuX29wIHx8IFtdO1xuXG4gICAgaWYgKHZhcnMgIT09IFwiYWxsXCIpIHtcbiAgICAgIC8vc28gcGVvcGxlIGNhbiBwYXNzIGluIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgcHJvcGVydHkgbmFtZXNcbiAgICAgIGlmIChfaXNTdHJpbmcodmFycykpIHtcbiAgICAgICAgcCA9IHt9O1xuXG4gICAgICAgIF9mb3JFYWNoTmFtZSh2YXJzLCBmdW5jdGlvbiAobmFtZSkge1xuICAgICAgICAgIHJldHVybiBwW25hbWVdID0gMTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdmFycyA9IHA7XG4gICAgICB9XG5cbiAgICAgIHZhcnMgPSBfYWRkQWxpYXNlc1RvVmFycyhwYXJzZWRUYXJnZXRzLCB2YXJzKTtcbiAgICB9XG5cbiAgICBpID0gcGFyc2VkVGFyZ2V0cy5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tKSB7XG4gICAgICBpZiAofmtpbGxpbmdUYXJnZXRzLmluZGV4T2YocGFyc2VkVGFyZ2V0c1tpXSkpIHtcbiAgICAgICAgY3VyTG9va3VwID0gcHJvcFR3ZWVuTG9va3VwW2ldO1xuXG4gICAgICAgIGlmICh2YXJzID09PSBcImFsbFwiKSB7XG4gICAgICAgICAgb3ZlcndyaXR0ZW5Qcm9wc1tpXSA9IHZhcnM7XG4gICAgICAgICAgcHJvcHMgPSBjdXJMb29rdXA7XG4gICAgICAgICAgY3VyT3ZlcndyaXRlUHJvcHMgPSB7fTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdXJPdmVyd3JpdGVQcm9wcyA9IG92ZXJ3cml0dGVuUHJvcHNbaV0gPSBvdmVyd3JpdHRlblByb3BzW2ldIHx8IHt9O1xuICAgICAgICAgIHByb3BzID0gdmFycztcbiAgICAgICAgfVxuXG4gICAgICAgIGZvciAocCBpbiBwcm9wcykge1xuICAgICAgICAgIHB0ID0gY3VyTG9va3VwICYmIGN1ckxvb2t1cFtwXTtcblxuICAgICAgICAgIGlmIChwdCkge1xuICAgICAgICAgICAgaWYgKCEoXCJraWxsXCIgaW4gcHQuZCkgfHwgcHQuZC5raWxsKHApID09PSB0cnVlKSB7XG4gICAgICAgICAgICAgIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSh0aGlzLCBwdCwgXCJfcHRcIik7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGRlbGV0ZSBjdXJMb29rdXBbcF07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGN1ck92ZXJ3cml0ZVByb3BzICE9PSBcImFsbFwiKSB7XG4gICAgICAgICAgICBjdXJPdmVyd3JpdGVQcm9wc1twXSA9IDE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5faW5pdHRlZCAmJiAhdGhpcy5fcHQgJiYgZmlyc3RQVCAmJiBfaW50ZXJydXB0KHRoaXMpOyAvL2lmIGFsbCB0d2VlbmluZyBwcm9wZXJ0aWVzIGFyZSBraWxsZWQsIGtpbGwgdGhlIHR3ZWVuLiBXaXRob3V0IHRoaXMgbGluZSwgaWYgdGhlcmUncyBhIHR3ZWVuIHdpdGggbXVsdGlwbGUgdGFyZ2V0cyBhbmQgdGhlbiB5b3Uga2lsbFR3ZWVuc09mKCkgZWFjaCB0YXJnZXQgaW5kaXZpZHVhbGx5LCB0aGUgdHdlZW4gd291bGQgdGVjaG5pY2FsbHkgc3RpbGwgcmVtYWluIGFjdGl2ZSBhbmQgZmlyZSBpdHMgb25Db21wbGV0ZSBldmVuIHRob3VnaCB0aGVyZSBhcmVuJ3QgYW55IG1vcmUgcHJvcGVydGllcyB0d2VlbmluZy5cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIFR3ZWVuLnRvID0gZnVuY3Rpb24gdG8odGFyZ2V0cywgdmFycykge1xuICAgIHJldHVybiBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgYXJndW1lbnRzWzJdKTtcbiAgfTtcblxuICBUd2Vlbi5mcm9tID0gZnVuY3Rpb24gZnJvbSh0YXJnZXRzLCB2YXJzKSB7XG4gICAgcmV0dXJuIF9jcmVhdGVUd2VlblR5cGUoMSwgYXJndW1lbnRzKTtcbiAgfTtcblxuICBUd2Vlbi5kZWxheWVkQ2FsbCA9IGZ1bmN0aW9uIGRlbGF5ZWRDYWxsKGRlbGF5LCBjYWxsYmFjaywgcGFyYW1zLCBzY29wZSkge1xuICAgIHJldHVybiBuZXcgVHdlZW4oY2FsbGJhY2ssIDAsIHtcbiAgICAgIGltbWVkaWF0ZVJlbmRlcjogZmFsc2UsXG4gICAgICBsYXp5OiBmYWxzZSxcbiAgICAgIG92ZXJ3cml0ZTogZmFsc2UsXG4gICAgICBkZWxheTogZGVsYXksXG4gICAgICBvbkNvbXBsZXRlOiBjYWxsYmFjayxcbiAgICAgIG9uUmV2ZXJzZUNvbXBsZXRlOiBjYWxsYmFjayxcbiAgICAgIG9uQ29tcGxldGVQYXJhbXM6IHBhcmFtcyxcbiAgICAgIG9uUmV2ZXJzZUNvbXBsZXRlUGFyYW1zOiBwYXJhbXMsXG4gICAgICBjYWxsYmFja1Njb3BlOiBzY29wZVxuICAgIH0pOyAvLyB3ZSBtdXN0IHVzZSBvblJldmVyc2VDb21wbGV0ZSB0b28gZm9yIHRoaW5ncyBsaWtlIHRpbWVsaW5lLmFkZCgoKSA9PiB7Li4ufSkgd2hpY2ggc2hvdWxkIGJlIHRyaWdnZXJlZCBpbiBCT1RIIGRpcmVjdGlvbnMgKGZvcndhcmQgYW5kIHJldmVyc2UpXG4gIH07XG5cbiAgVHdlZW4uZnJvbVRvID0gZnVuY3Rpb24gZnJvbVRvKHRhcmdldHMsIGZyb21WYXJzLCB0b1ZhcnMpIHtcbiAgICByZXR1cm4gX2NyZWF0ZVR3ZWVuVHlwZSgyLCBhcmd1bWVudHMpO1xuICB9O1xuXG4gIFR3ZWVuLnNldCA9IGZ1bmN0aW9uIHNldCh0YXJnZXRzLCB2YXJzKSB7XG4gICAgdmFycy5kdXJhdGlvbiA9IDA7XG4gICAgdmFycy5yZXBlYXREZWxheSB8fCAodmFycy5yZXBlYXQgPSAwKTtcbiAgICByZXR1cm4gbmV3IFR3ZWVuKHRhcmdldHMsIHZhcnMpO1xuICB9O1xuXG4gIFR3ZWVuLmtpbGxUd2VlbnNPZiA9IGZ1bmN0aW9uIGtpbGxUd2VlbnNPZih0YXJnZXRzLCBwcm9wcywgb25seUFjdGl2ZSkge1xuICAgIHJldHVybiBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHRhcmdldHMsIHByb3BzLCBvbmx5QWN0aXZlKTtcbiAgfTtcblxuICByZXR1cm4gVHdlZW47XG59KEFuaW1hdGlvbik7XG5cbl9zZXREZWZhdWx0cyhUd2Vlbi5wcm90b3R5cGUsIHtcbiAgX3RhcmdldHM6IFtdLFxuICBfbGF6eTogMCxcbiAgX3N0YXJ0QXQ6IDAsXG4gIF9vcDogMCxcbiAgX29uSW5pdDogMFxufSk7IC8vYWRkIHRoZSBwZXJ0aW5lbnQgdGltZWxpbmUgbWV0aG9kcyB0byBUd2VlbiBpbnN0YW5jZXMgc28gdGhhdCB1c2VycyBjYW4gY2hhaW4gY29udmVuaWVudGx5IGFuZCBjcmVhdGUgYSB0aW1lbGluZSBhdXRvbWF0aWNhbGx5LiAocmVtb3ZlZCBkdWUgdG8gY29uY2VybnMgdGhhdCBpdCdkIHVsdGltYXRlbHkgYWRkIHRvIG1vcmUgY29uZnVzaW9uIGVzcGVjaWFsbHkgZm9yIGJlZ2lubmVycylcbi8vIF9mb3JFYWNoTmFtZShcInRvLGZyb20sZnJvbVRvLHNldCxjYWxsLGFkZCxhZGRMYWJlbCxhZGRQYXVzZVwiLCBuYW1lID0+IHtcbi8vIFx0VHdlZW4ucHJvdG90eXBlW25hbWVdID0gZnVuY3Rpb24oKSB7XG4vLyBcdFx0bGV0IHRsID0gbmV3IFRpbWVsaW5lKCk7XG4vLyBcdFx0cmV0dXJuIF9hZGRUb1RpbWVsaW5lKHRsLCB0aGlzKVtuYW1lXS5hcHBseSh0bCwgdG9BcnJheShhcmd1bWVudHMpKTtcbi8vIFx0fVxuLy8gfSk7XG4vL2ZvciBiYWNrd2FyZCBjb21wYXRpYmlsaXR5LiBMZXZlcmFnZSB0aGUgdGltZWxpbmUgY2FsbHMuXG5cblxuX2ZvckVhY2hOYW1lKFwic3RhZ2dlclRvLHN0YWdnZXJGcm9tLHN0YWdnZXJGcm9tVG9cIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgVHdlZW5bbmFtZV0gPSBmdW5jdGlvbiAoKSB7XG4gICAgdmFyIHRsID0gbmV3IFRpbWVsaW5lKCksXG4gICAgICAgIHBhcmFtcyA9IF9zbGljZS5jYWxsKGFyZ3VtZW50cywgMCk7XG5cbiAgICBwYXJhbXMuc3BsaWNlKG5hbWUgPT09IFwic3RhZ2dlckZyb21Ub1wiID8gNSA6IDQsIDAsIDApO1xuICAgIHJldHVybiB0bFtuYW1lXS5hcHBseSh0bCwgcGFyYW1zKTtcbiAgfTtcbn0pO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBQUk9QVFdFRU5cbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cblxuXG52YXIgX3NldHRlclBsYWluID0gZnVuY3Rpb24gX3NldHRlclBsYWluKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXRbcHJvcGVydHldID0gdmFsdWU7XG59LFxuICAgIF9zZXR0ZXJGdW5jID0gZnVuY3Rpb24gX3NldHRlckZ1bmModGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldFtwcm9wZXJ0eV0odmFsdWUpO1xufSxcbiAgICBfc2V0dGVyRnVuY1dpdGhQYXJhbSA9IGZ1bmN0aW9uIF9zZXR0ZXJGdW5jV2l0aFBhcmFtKHRhcmdldCwgcHJvcGVydHksIHZhbHVlLCBkYXRhKSB7XG4gIHJldHVybiB0YXJnZXRbcHJvcGVydHldKGRhdGEuZnAsIHZhbHVlKTtcbn0sXG4gICAgX3NldHRlckF0dHJpYnV0ZSA9IGZ1bmN0aW9uIF9zZXR0ZXJBdHRyaWJ1dGUodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldC5zZXRBdHRyaWJ1dGUocHJvcGVydHksIHZhbHVlKTtcbn0sXG4gICAgX2dldFNldHRlciA9IGZ1bmN0aW9uIF9nZXRTZXR0ZXIodGFyZ2V0LCBwcm9wZXJ0eSkge1xuICByZXR1cm4gX2lzRnVuY3Rpb24odGFyZ2V0W3Byb3BlcnR5XSkgPyBfc2V0dGVyRnVuYyA6IF9pc1VuZGVmaW5lZCh0YXJnZXRbcHJvcGVydHldKSAmJiB0YXJnZXQuc2V0QXR0cmlidXRlID8gX3NldHRlckF0dHJpYnV0ZSA6IF9zZXR0ZXJQbGFpbjtcbn0sXG4gICAgX3JlbmRlclBsYWluID0gZnVuY3Rpb24gX3JlbmRlclBsYWluKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgTWF0aC5yb3VuZCgoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pICogMTAwMDAwMCkgLyAxMDAwMDAwLCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlckJvb2xlYW4gPSBmdW5jdGlvbiBfcmVuZGVyQm9vbGVhbihyYXRpbywgZGF0YSkge1xuICByZXR1cm4gZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsICEhKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSwgZGF0YSk7XG59LFxuICAgIF9yZW5kZXJDb21wbGV4U3RyaW5nID0gZnVuY3Rpb24gX3JlbmRlckNvbXBsZXhTdHJpbmcocmF0aW8sIGRhdGEpIHtcbiAgdmFyIHB0ID0gZGF0YS5fcHQsXG4gICAgICBzID0gXCJcIjtcblxuICBpZiAoIXJhdGlvICYmIGRhdGEuYikge1xuICAgIC8vYiA9IGJlZ2lubmluZyBzdHJpbmdcbiAgICBzID0gZGF0YS5iO1xuICB9IGVsc2UgaWYgKHJhdGlvID09PSAxICYmIGRhdGEuZSkge1xuICAgIC8vZSA9IGVuZGluZyBzdHJpbmdcbiAgICBzID0gZGF0YS5lO1xuICB9IGVsc2Uge1xuICAgIHdoaWxlIChwdCkge1xuICAgICAgcyA9IHB0LnAgKyAocHQubSA/IHB0Lm0ocHQucyArIHB0LmMgKiByYXRpbykgOiBNYXRoLnJvdW5kKChwdC5zICsgcHQuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwKSArIHM7IC8vd2UgdXNlIHRoZSBcInBcIiBwcm9wZXJ0eSBmb3IgdGhlIHRleHQgaW5iZXR3ZWVuIChsaWtlIGEgc3VmZml4KS4gQW5kIGluIHRoZSBjb250ZXh0IG9mIGEgY29tcGxleCBzdHJpbmcsIHRoZSBtb2RpZmllciAobSkgaXMgdHlwaWNhbGx5IGp1c3QgTWF0aC5yb3VuZCgpLCBsaWtlIGZvciBSR0IgY29sb3JzLlxuXG4gICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgIH1cblxuICAgIHMgKz0gZGF0YS5jOyAvL3dlIHVzZSB0aGUgXCJjXCIgb2YgdGhlIFByb3BUd2VlbiB0byBzdG9yZSB0aGUgZmluYWwgY2h1bmsgb2Ygbm9uLW51bWVyaWMgdGV4dC5cbiAgfVxuXG4gIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCBzLCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlclByb3BUd2VlbnMgPSBmdW5jdGlvbiBfcmVuZGVyUHJvcFR3ZWVucyhyYXRpbywgZGF0YSkge1xuICB2YXIgcHQgPSBkYXRhLl9wdDtcblxuICB3aGlsZSAocHQpIHtcbiAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICBwdCA9IHB0Ll9uZXh0O1xuICB9XG59LFxuICAgIF9hZGRQbHVnaW5Nb2RpZmllciA9IGZ1bmN0aW9uIF9hZGRQbHVnaW5Nb2RpZmllcihtb2RpZmllciwgdHdlZW4sIHRhcmdldCwgcHJvcGVydHkpIHtcbiAgdmFyIHB0ID0gdGhpcy5fcHQsXG4gICAgICBuZXh0O1xuXG4gIHdoaWxlIChwdCkge1xuICAgIG5leHQgPSBwdC5fbmV4dDtcbiAgICBwdC5wID09PSBwcm9wZXJ0eSAmJiBwdC5tb2RpZmllcihtb2RpZmllciwgdHdlZW4sIHRhcmdldCk7XG4gICAgcHQgPSBuZXh0O1xuICB9XG59LFxuICAgIF9raWxsUHJvcFR3ZWVuc09mID0gZnVuY3Rpb24gX2tpbGxQcm9wVHdlZW5zT2YocHJvcGVydHkpIHtcbiAgdmFyIHB0ID0gdGhpcy5fcHQsXG4gICAgICBoYXNOb25EZXBlbmRlbnRSZW1haW5pbmcsXG4gICAgICBuZXh0O1xuXG4gIHdoaWxlIChwdCkge1xuICAgIG5leHQgPSBwdC5fbmV4dDtcblxuICAgIGlmIChwdC5wID09PSBwcm9wZXJ0eSAmJiAhcHQub3AgfHwgcHQub3AgPT09IHByb3BlcnR5KSB7XG4gICAgICBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0odGhpcywgcHQsIFwiX3B0XCIpO1xuICAgIH0gZWxzZSBpZiAoIXB0LmRlcCkge1xuICAgICAgaGFzTm9uRGVwZW5kZW50UmVtYWluaW5nID0gMTtcbiAgICB9XG5cbiAgICBwdCA9IG5leHQ7XG4gIH1cblxuICByZXR1cm4gIWhhc05vbkRlcGVuZGVudFJlbWFpbmluZztcbn0sXG4gICAgX3NldHRlcldpdGhNb2RpZmllciA9IGZ1bmN0aW9uIF9zZXR0ZXJXaXRoTW9kaWZpZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEpIHtcbiAgZGF0YS5tU2V0KHRhcmdldCwgcHJvcGVydHksIGRhdGEubS5jYWxsKGRhdGEudHdlZW4sIHZhbHVlLCBkYXRhLm10KSwgZGF0YSk7XG59LFxuICAgIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkgPSBmdW5jdGlvbiBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5KHBhcmVudCkge1xuICB2YXIgcHQgPSBwYXJlbnQuX3B0LFxuICAgICAgbmV4dCxcbiAgICAgIHB0MixcbiAgICAgIGZpcnN0LFxuICAgICAgbGFzdDsgLy9zb3J0cyB0aGUgUHJvcFR3ZWVuIGxpbmtlZCBsaXN0IGluIG9yZGVyIG9mIHByaW9yaXR5IGJlY2F1c2Ugc29tZSBwbHVnaW5zIG5lZWQgdG8gZG8gdGhlaXIgd29yayBhZnRlciBBTEwgb2YgdGhlIFByb3BUd2VlbnMgd2VyZSBjcmVhdGVkIChsaWtlIFJvdW5kUHJvcHNQbHVnaW4gYW5kIE1vZGlmaWVyc1BsdWdpbilcblxuICB3aGlsZSAocHQpIHtcbiAgICBuZXh0ID0gcHQuX25leHQ7XG4gICAgcHQyID0gZmlyc3Q7XG5cbiAgICB3aGlsZSAocHQyICYmIHB0Mi5wciA+IHB0LnByKSB7XG4gICAgICBwdDIgPSBwdDIuX25leHQ7XG4gICAgfVxuXG4gICAgaWYgKHB0Ll9wcmV2ID0gcHQyID8gcHQyLl9wcmV2IDogbGFzdCkge1xuICAgICAgcHQuX3ByZXYuX25leHQgPSBwdDtcbiAgICB9IGVsc2Uge1xuICAgICAgZmlyc3QgPSBwdDtcbiAgICB9XG5cbiAgICBpZiAocHQuX25leHQgPSBwdDIpIHtcbiAgICAgIHB0Mi5fcHJldiA9IHB0O1xuICAgIH0gZWxzZSB7XG4gICAgICBsYXN0ID0gcHQ7XG4gICAgfVxuXG4gICAgcHQgPSBuZXh0O1xuICB9XG5cbiAgcGFyZW50Ll9wdCA9IGZpcnN0O1xufTsgLy9Qcm9wVHdlZW4ga2V5OiB0ID0gdGFyZ2V0LCBwID0gcHJvcCwgciA9IHJlbmRlcmVyLCBkID0gZGF0YSwgcyA9IHN0YXJ0LCBjID0gY2hhbmdlLCBvcCA9IG92ZXJ3cml0ZVByb3BlcnR5IChPTkxZIHBvcHVsYXRlZCB3aGVuIGl0J3MgZGlmZmVyZW50IHRoYW4gcCksIHByID0gcHJpb3JpdHksIF9uZXh0L19wcmV2IGZvciB0aGUgbGlua2VkIGxpc3Qgc2libGluZ3MsIHNldCA9IHNldHRlciwgbSA9IG1vZGlmaWVyLCBtU2V0ID0gbW9kaWZpZXJTZXR0ZXIgKHRoZSBvcmlnaW5hbCBzZXR0ZXIsIGJlZm9yZSBhIG1vZGlmaWVyIHdhcyBhZGRlZClcblxuXG5leHBvcnQgdmFyIFByb3BUd2VlbiA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoKSB7XG4gIGZ1bmN0aW9uIFByb3BUd2VlbihuZXh0LCB0YXJnZXQsIHByb3AsIHN0YXJ0LCBjaGFuZ2UsIHJlbmRlcmVyLCBkYXRhLCBzZXR0ZXIsIHByaW9yaXR5KSB7XG4gICAgdGhpcy50ID0gdGFyZ2V0O1xuICAgIHRoaXMucyA9IHN0YXJ0O1xuICAgIHRoaXMuYyA9IGNoYW5nZTtcbiAgICB0aGlzLnAgPSBwcm9wO1xuICAgIHRoaXMuciA9IHJlbmRlcmVyIHx8IF9yZW5kZXJQbGFpbjtcbiAgICB0aGlzLmQgPSBkYXRhIHx8IHRoaXM7XG4gICAgdGhpcy5zZXQgPSBzZXR0ZXIgfHwgX3NldHRlclBsYWluO1xuICAgIHRoaXMucHIgPSBwcmlvcml0eSB8fCAwO1xuICAgIHRoaXMuX25leHQgPSBuZXh0O1xuXG4gICAgaWYgKG5leHQpIHtcbiAgICAgIG5leHQuX3ByZXYgPSB0aGlzO1xuICAgIH1cbiAgfVxuXG4gIHZhciBfcHJvdG80ID0gUHJvcFR3ZWVuLnByb3RvdHlwZTtcblxuICBfcHJvdG80Lm1vZGlmaWVyID0gZnVuY3Rpb24gbW9kaWZpZXIoZnVuYywgdHdlZW4sIHRhcmdldCkge1xuICAgIHRoaXMubVNldCA9IHRoaXMubVNldCB8fCB0aGlzLnNldDsgLy9pbiBjYXNlIGl0IHdhcyBhbHJlYWR5IHNldCAoYSBQcm9wVHdlZW4gY2FuIG9ubHkgaGF2ZSBvbmUgbW9kaWZpZXIpXG5cbiAgICB0aGlzLnNldCA9IF9zZXR0ZXJXaXRoTW9kaWZpZXI7XG4gICAgdGhpcy5tID0gZnVuYztcbiAgICB0aGlzLm10ID0gdGFyZ2V0OyAvL21vZGlmaWVyIHRhcmdldFxuXG4gICAgdGhpcy50d2VlbiA9IHR3ZWVuO1xuICB9O1xuXG4gIHJldHVybiBQcm9wVHdlZW47XG59KCk7IC8vSW5pdGlhbGl6YXRpb24gdGFza3NcblxuX2ZvckVhY2hOYW1lKF9jYWxsYmFja05hbWVzICsgXCJwYXJlbnQsZHVyYXRpb24sZWFzZSxkZWxheSxvdmVyd3JpdGUscnVuQmFja3dhcmRzLHN0YXJ0QXQseW95byxpbW1lZGlhdGVSZW5kZXIscmVwZWF0LHJlcGVhdERlbGF5LGRhdGEscGF1c2VkLHJldmVyc2VkLGxhenksY2FsbGJhY2tTY29wZSxzdHJpbmdGaWx0ZXIsaWQseW95b0Vhc2Usc3RhZ2dlcixpbmhlcml0LHJlcGVhdFJlZnJlc2gsa2V5ZnJhbWVzLGF1dG9SZXZlcnQsc2Nyb2xsVHJpZ2dlcixlYXNlUmV2ZXJzZVwiLCBmdW5jdGlvbiAobmFtZSkge1xuICByZXR1cm4gX3Jlc2VydmVkUHJvcHNbbmFtZV0gPSAxO1xufSk7XG5cbl9nbG9iYWxzLlR3ZWVuTWF4ID0gX2dsb2JhbHMuVHdlZW5MaXRlID0gVHdlZW47XG5fZ2xvYmFscy5UaW1lbGluZUxpdGUgPSBfZ2xvYmFscy5UaW1lbGluZU1heCA9IFRpbWVsaW5lO1xuX2dsb2JhbFRpbWVsaW5lID0gbmV3IFRpbWVsaW5lKHtcbiAgc29ydENoaWxkcmVuOiBmYWxzZSxcbiAgZGVmYXVsdHM6IF9kZWZhdWx0cyxcbiAgYXV0b1JlbW92ZUNoaWxkcmVuOiB0cnVlLFxuICBpZDogXCJyb290XCIsXG4gIHNtb290aENoaWxkVGltaW5nOiB0cnVlXG59KTtcbl9jb25maWcuc3RyaW5nRmlsdGVyID0gX2NvbG9yU3RyaW5nRmlsdGVyO1xuXG52YXIgX21lZGlhID0gW10sXG4gICAgX2xpc3RlbmVycyA9IHt9LFxuICAgIF9lbXB0eUFycmF5ID0gW10sXG4gICAgX2xhc3RNZWRpYVRpbWUgPSAwLFxuICAgIF9jb250ZXh0SUQgPSAwLFxuICAgIF9kaXNwYXRjaCA9IGZ1bmN0aW9uIF9kaXNwYXRjaCh0eXBlKSB7XG4gIHJldHVybiAoX2xpc3RlbmVyc1t0eXBlXSB8fCBfZW1wdHlBcnJheSkubWFwKGZ1bmN0aW9uIChmKSB7XG4gICAgcmV0dXJuIGYoKTtcbiAgfSk7XG59LFxuICAgIF9vbk1lZGlhQ2hhbmdlID0gZnVuY3Rpb24gX29uTWVkaWFDaGFuZ2UoKSB7XG4gIHZhciB0aW1lID0gRGF0ZS5ub3coKSxcbiAgICAgIG1hdGNoZXMgPSBbXTtcblxuICBpZiAodGltZSAtIF9sYXN0TWVkaWFUaW1lID4gMikge1xuICAgIF9kaXNwYXRjaChcIm1hdGNoTWVkaWFJbml0XCIpO1xuXG4gICAgX21lZGlhLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHZhciBxdWVyaWVzID0gYy5xdWVyaWVzLFxuICAgICAgICAgIGNvbmRpdGlvbnMgPSBjLmNvbmRpdGlvbnMsXG4gICAgICAgICAgbWF0Y2gsXG4gICAgICAgICAgcCxcbiAgICAgICAgICBhbnlNYXRjaCxcbiAgICAgICAgICB0b2dnbGVkO1xuXG4gICAgICBmb3IgKHAgaW4gcXVlcmllcykge1xuICAgICAgICBtYXRjaCA9IF93aW4ubWF0Y2hNZWRpYShxdWVyaWVzW3BdKS5tYXRjaGVzOyAvLyBGaXJlZm94IGRvZXNuJ3QgdXBkYXRlIHRoZSBcIm1hdGNoZXNcIiBwcm9wZXJ0eSBvZiB0aGUgTWVkaWFRdWVyeUxpc3Qgb2JqZWN0IGNvcnJlY3RseSAtIGl0IG9ubHkgZG9lcyBzbyBhcyBpdCBjYWxscyBpdHMgY2hhbmdlIGhhbmRsZXIgLSBzbyB3ZSBtdXN0IHJlLWNyZWF0ZSBhIG1lZGlhIHF1ZXJ5IGhlcmUgdG8gZW5zdXJlIGl0J3MgYWNjdXJhdGUuXG5cbiAgICAgICAgbWF0Y2ggJiYgKGFueU1hdGNoID0gMSk7XG5cbiAgICAgICAgaWYgKG1hdGNoICE9PSBjb25kaXRpb25zW3BdKSB7XG4gICAgICAgICAgY29uZGl0aW9uc1twXSA9IG1hdGNoO1xuICAgICAgICAgIHRvZ2dsZWQgPSAxO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0b2dnbGVkKSB7XG4gICAgICAgIGMucmV2ZXJ0KCk7XG4gICAgICAgIGFueU1hdGNoICYmIG1hdGNoZXMucHVzaChjKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIF9kaXNwYXRjaChcIm1hdGNoTWVkaWFSZXZlcnRcIik7XG5cbiAgICBtYXRjaGVzLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHJldHVybiBjLm9uTWF0Y2goYywgZnVuY3Rpb24gKGZ1bmMpIHtcbiAgICAgICAgcmV0dXJuIGMuYWRkKG51bGwsIGZ1bmMpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgX2xhc3RNZWRpYVRpbWUgPSB0aW1lO1xuXG4gICAgX2Rpc3BhdGNoKFwibWF0Y2hNZWRpYVwiKTtcbiAgfVxufTtcblxudmFyIENvbnRleHQgPSAvKiNfX1BVUkVfXyovZnVuY3Rpb24gKCkge1xuICBmdW5jdGlvbiBDb250ZXh0KGZ1bmMsIHNjb3BlKSB7XG4gICAgdGhpcy5zZWxlY3RvciA9IHNjb3BlICYmIHNlbGVjdG9yKHNjb3BlKTtcbiAgICB0aGlzLmRhdGEgPSBbXTtcbiAgICB0aGlzLl9yID0gW107IC8vIHJldHVybmVkL2NsZWFudXAgZnVuY3Rpb25zXG5cbiAgICB0aGlzLmlzUmV2ZXJ0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlkID0gX2NvbnRleHRJRCsrOyAvLyB0byB3b3JrIGFyb3VuZCBpc3N1ZXMgdGhhdCBmcmFtZXdvcmtzIGxpa2UgVnVlIGNhdXNlIGJ5IG1ha2luZyB0aGluZ3MgaW50byBQcm94aWVzIHdoaWNoIG1ha2UgaXQgaW1wb3NzaWJsZSB0byBkbyBzb21ldGhpbmcgbGlrZSBfbWVkaWEuaW5kZXhPZih0aGlzKSBiZWNhdXNlIFwidGhpc1wiIHdvdWxkIG5vIGxvbmdlciByZWZlciB0byB0aGUgQ29udGV4dCBpbnN0YW5jZSBpdHNlbGYgLSBpdCdkIHJlZmVyIHRvIGEgUHJveHkhIFdlIG5lZWRlZCBhIHdheSB0byBpZGVudGlmeSB0aGUgY29udGV4dCB1bmlxdWVseVxuXG4gICAgZnVuYyAmJiB0aGlzLmFkZChmdW5jKTtcbiAgfVxuXG4gIHZhciBfcHJvdG81ID0gQ29udGV4dC5wcm90b3R5cGU7XG5cbiAgX3Byb3RvNS5hZGQgPSBmdW5jdGlvbiBhZGQobmFtZSwgZnVuYywgc2NvcGUpIHtcbiAgICAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gaWYgd2UgbmVlZCB0aGUgYWJpbGl0eSB0byBhZGQoKSBhbiBhbmltYXRpb24gdG8gYSBjb250ZXh0IGFuZCBmb3Igd2hhdGV2ZXIgcmVhc29uIGNhbm5vdCBjcmVhdGUgdGhhdCBhbmltYXRpb24gaW5zaWRlIG9mIGEgY29udGV4dC5hZGQoKCkgPT4gey4uLn0pIGZ1bmN0aW9uLlxuICAgIC8vIGlmIChuYW1lICYmIF9pc0Z1bmN0aW9uKG5hbWUucmV2ZXJ0KSkge1xuICAgIC8vIFx0dGhpcy5kYXRhLnB1c2gobmFtZSk7XG4gICAgLy8gXHRyZXR1cm4gKG5hbWUuX2N0eCA9IHRoaXMpO1xuICAgIC8vIH1cbiAgICBpZiAoX2lzRnVuY3Rpb24obmFtZSkpIHtcbiAgICAgIHNjb3BlID0gZnVuYztcbiAgICAgIGZ1bmMgPSBuYW1lO1xuICAgICAgbmFtZSA9IF9pc0Z1bmN0aW9uO1xuICAgIH1cblxuICAgIHZhciBzZWxmID0gdGhpcyxcbiAgICAgICAgZiA9IGZ1bmN0aW9uIGYoKSB7XG4gICAgICB2YXIgcHJldiA9IF9jb250ZXh0LFxuICAgICAgICAgIHByZXZTZWxlY3RvciA9IHNlbGYuc2VsZWN0b3IsXG4gICAgICAgICAgcmVzdWx0O1xuICAgICAgcHJldiAmJiBwcmV2ICE9PSBzZWxmICYmIHByZXYuZGF0YS5wdXNoKHNlbGYpO1xuICAgICAgc2NvcGUgJiYgKHNlbGYuc2VsZWN0b3IgPSBzZWxlY3RvcihzY29wZSkpO1xuICAgICAgX2NvbnRleHQgPSBzZWxmO1xuICAgICAgcmVzdWx0ID0gZnVuYy5hcHBseShzZWxmLCBhcmd1bWVudHMpO1xuICAgICAgX2lzRnVuY3Rpb24ocmVzdWx0KSAmJiBzZWxmLl9yLnB1c2gocmVzdWx0KTtcbiAgICAgIF9jb250ZXh0ID0gcHJldjtcbiAgICAgIHNlbGYuc2VsZWN0b3IgPSBwcmV2U2VsZWN0b3I7XG4gICAgICBzZWxmLmlzUmV2ZXJ0ZWQgPSBmYWxzZTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfTtcblxuICAgIHNlbGYubGFzdCA9IGY7XG4gICAgcmV0dXJuIG5hbWUgPT09IF9pc0Z1bmN0aW9uID8gZihzZWxmLCBmdW5jdGlvbiAoZnVuYykge1xuICAgICAgcmV0dXJuIHNlbGYuYWRkKG51bGwsIGZ1bmMpO1xuICAgIH0pIDogbmFtZSA/IHNlbGZbbmFtZV0gPSBmIDogZjtcbiAgfTtcblxuICBfcHJvdG81Lmlnbm9yZSA9IGZ1bmN0aW9uIGlnbm9yZShmdW5jKSB7XG4gICAgdmFyIHByZXYgPSBfY29udGV4dDtcbiAgICBfY29udGV4dCA9IG51bGw7XG4gICAgZnVuYyh0aGlzKTtcbiAgICBfY29udGV4dCA9IHByZXY7XG4gIH07XG5cbiAgX3Byb3RvNS5nZXRUd2VlbnMgPSBmdW5jdGlvbiBnZXRUd2VlbnMoKSB7XG4gICAgdmFyIGEgPSBbXTtcbiAgICB0aGlzLmRhdGEuZm9yRWFjaChmdW5jdGlvbiAoZSkge1xuICAgICAgcmV0dXJuIGUgaW5zdGFuY2VvZiBDb250ZXh0ID8gYS5wdXNoLmFwcGx5KGEsIGUuZ2V0VHdlZW5zKCkpIDogZSBpbnN0YW5jZW9mIFR3ZWVuICYmICEoZS5wYXJlbnQgJiYgZS5wYXJlbnQuZGF0YSA9PT0gXCJuZXN0ZWRcIikgJiYgYS5wdXNoKGUpO1xuICAgIH0pO1xuICAgIHJldHVybiBhO1xuICB9O1xuXG4gIF9wcm90bzUuY2xlYXIgPSBmdW5jdGlvbiBjbGVhcigpIHtcbiAgICB0aGlzLl9yLmxlbmd0aCA9IHRoaXMuZGF0YS5sZW5ndGggPSAwO1xuICB9O1xuXG4gIF9wcm90bzUua2lsbCA9IGZ1bmN0aW9uIGtpbGwocmV2ZXJ0LCBtYXRjaE1lZGlhKSB7XG4gICAgdmFyIF90aGlzNCA9IHRoaXM7XG5cbiAgICBpZiAocmV2ZXJ0KSB7XG4gICAgICAoZnVuY3Rpb24gKCkge1xuICAgICAgICB2YXIgdHdlZW5zID0gX3RoaXM0LmdldFR3ZWVucygpLFxuICAgICAgICAgICAgaSA9IF90aGlzNC5kYXRhLmxlbmd0aCxcbiAgICAgICAgICAgIHQ7XG5cbiAgICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICAgIC8vIEZsaXAgcGx1Z2luIHR3ZWVucyBhcmUgdmVyeSBkaWZmZXJlbnQgaW4gdGhhdCB0aGV5IHNob3VsZCBhY3R1YWxseSBiZSBwdXNoZWQgdG8gdGhlaXIgZW5kLiBUaGUgcGx1Z2luIHJlcGxhY2VzIHRoZSB0aW1lbGluZSdzIC5yZXZlcnQoKSBtZXRob2QgdG8gZG8gZXhhY3RseSB0aGF0LiBCdXQgd2UgYWxzbyBuZWVkIHRvIHJlbW92ZSBhbnkgb2YgdGhvc2UgbmVzdGVkIHR3ZWVucyBpbnNpZGUgdGhlIGZsaXAgdGltZWxpbmUgc28gdGhhdCB0aGV5IGRvbid0IGdldCBpbmRpdmlkdWFsbHkgcmV2ZXJ0ZWQuXG4gICAgICAgICAgdCA9IF90aGlzNC5kYXRhW2ldO1xuXG4gICAgICAgICAgaWYgKHQuZGF0YSA9PT0gXCJpc0ZsaXBcIikge1xuICAgICAgICAgICAgdC5yZXZlcnQoKTtcbiAgICAgICAgICAgIHQuZ2V0Q2hpbGRyZW4odHJ1ZSwgdHJ1ZSwgZmFsc2UpLmZvckVhY2goZnVuY3Rpb24gKHR3ZWVuKSB7XG4gICAgICAgICAgICAgIHJldHVybiB0d2VlbnMuc3BsaWNlKHR3ZWVucy5pbmRleE9mKHR3ZWVuKSwgMSk7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gLy8gc2F2ZSBhcyBhbiBvYmplY3Qgc28gdGhhdCB3ZSBjYW4gY2FjaGUgdGhlIGdsb2JhbFRpbWUgZm9yIGVhY2ggdHdlZW4gdG8gb3B0aW1pemUgcGVyZm9ybWFuY2UgZHVyaW5nIHRoZSBzb3J0XG5cblxuICAgICAgICB0d2VlbnMubWFwKGZ1bmN0aW9uICh0KSB7XG4gICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIGc6IHQuX2R1ciB8fCB0Ll9kZWxheSB8fCB0Ll9zYXQgJiYgIXQuX3NhdC52YXJzLmltbWVkaWF0ZVJlbmRlciA/IHQuZ2xvYmFsVGltZSgwKSA6IC1JbmZpbml0eSxcbiAgICAgICAgICAgIHQ6IHRcbiAgICAgICAgICB9O1xuICAgICAgICB9KS5zb3J0KGZ1bmN0aW9uIChhLCBiKSB7XG4gICAgICAgICAgcmV0dXJuIGIuZyAtIGEuZyB8fCAtSW5maW5pdHk7XG4gICAgICAgIH0pLmZvckVhY2goZnVuY3Rpb24gKG8pIHtcbiAgICAgICAgICByZXR1cm4gby50LnJldmVydChyZXZlcnQpO1xuICAgICAgICB9KTsgLy8gbm90ZTogYWxsIG9mIHRoZSBfc3RhcnRBdCB0d2VlbnMgc2hvdWxkIGJlIHJldmVydGVkIGluIHJldmVyc2Ugb3JkZXIgdGhhdCB0aGV5IHdlcmUgY3JlYXRlZCwgYW5kIHRoZXknbGwgYWxsIGhhdmUgdGhlIHNhbWUgZ2xvYmFsVGltZSAoLTEpIHNvIHRoZSBcIiB8fCAtMVwiIGluIHRoZSBzb3J0IGtlZXBzIHRoZSBvcmRlciBwcm9wZXJseS5cblxuICAgICAgICBpID0gX3RoaXM0LmRhdGEubGVuZ3RoO1xuXG4gICAgICAgIHdoaWxlIChpLS0pIHtcbiAgICAgICAgICAvLyBtYWtlIHN1cmUgd2UgbG9vcCBiYWNrd2FyZHMgc28gdGhhdCwgZm9yIGV4YW1wbGUsIFNwbGl0VGV4dHMgdGhhdCB3ZXJlIGNyZWF0ZWQgbGF0ZXIgb24gdGhlIHNhbWUgZWxlbWVudCBnZXQgcmV2ZXJ0ZWQgZmlyc3RcbiAgICAgICAgICB0ID0gX3RoaXM0LmRhdGFbaV07XG5cbiAgICAgICAgICBpZiAodCBpbnN0YW5jZW9mIFRpbWVsaW5lKSB7XG4gICAgICAgICAgICBpZiAodC5kYXRhICE9PSBcIm5lc3RlZFwiKSB7XG4gICAgICAgICAgICAgIHQuc2Nyb2xsVHJpZ2dlciAmJiB0LnNjcm9sbFRyaWdnZXIucmV2ZXJ0KCk7XG4gICAgICAgICAgICAgIHQua2lsbCgpOyAvLyBkb24ndCByZXZlcnQoKSB0aGUgdGltZWxpbmUgYmVjYXVzZSB0aGF0J3MgZHVwbGljYXRpbmcgZWZmb3J0cyBzaW5jZSB3ZSBhbHJlYWR5IHJldmVydGVkIGFsbCB0aGUgdHdlZW5zXG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICEodCBpbnN0YW5jZW9mIFR3ZWVuKSAmJiB0LnJldmVydCAmJiB0LnJldmVydChyZXZlcnQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIF90aGlzNC5fci5mb3JFYWNoKGZ1bmN0aW9uIChmKSB7XG4gICAgICAgICAgcmV0dXJuIGYocmV2ZXJ0LCBfdGhpczQpO1xuICAgICAgICB9KTtcblxuICAgICAgICBfdGhpczQuaXNSZXZlcnRlZCA9IHRydWU7XG4gICAgICB9KSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRhdGEuZm9yRWFjaChmdW5jdGlvbiAoZSkge1xuICAgICAgICByZXR1cm4gZS5raWxsICYmIGUua2lsbCgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5jbGVhcigpO1xuXG4gICAgaWYgKG1hdGNoTWVkaWEpIHtcbiAgICAgIHZhciBpID0gX21lZGlhLmxlbmd0aDtcblxuICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICAvLyBwcmV2aW91c2x5LCB3ZSBjaGVja2VkIF9tZWRpYS5pbmRleE9mKHRoaXMpLCBidXQgc29tZSBmcmFtZXdvcmtzIGxpa2UgVnVlIGVuZm9yY2UgUHJveHkgb2JqZWN0cyB0aGF0IG1ha2UgaXQgaW1wb3NzaWJsZSB0byBnZXQgdGhlIHByb3BlciByZXN1bHQgdGhhdCB3YXksIHNvIHdlIG11c3QgdXNlIGEgdW5pcXVlIElEIG51bWJlciBpbnN0ZWFkLlxuICAgICAgICBfbWVkaWFbaV0uaWQgPT09IHRoaXMuaWQgJiYgX21lZGlhLnNwbGljZShpLCAxKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5fbXFzICYmIHRoaXMuX21xcy5mb3JFYWNoKGZ1bmN0aW9uIChtcSkge1xuICAgICAgICByZXR1cm4gbXEucmVtb3ZlTGlzdGVuZXIgPyBtcS5yZW1vdmVMaXN0ZW5lcihfb25NZWRpYUNoYW5nZSkgOiBtcS5yZW1vdmVFdmVudExpc3RlbmVyKFwiY2hhbmdlXCIsIF9vbk1lZGlhQ2hhbmdlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5fbXFzID0gbnVsbDtcbiAgICB9XG4gIH0gLy8ga2lsbFdpdGhDbGVhbnVwKCkge1xuICAvLyBcdHRoaXMua2lsbCgpO1xuICAvLyBcdHRoaXMuX3IuZm9yRWFjaChmID0+IGYoZmFsc2UsIHRoaXMpKTtcbiAgLy8gfVxuICA7XG5cbiAgX3Byb3RvNS5yZXZlcnQgPSBmdW5jdGlvbiByZXZlcnQoY29uZmlnKSB7XG4gICAgdGhpcy5raWxsKGNvbmZpZyB8fCB7fSk7XG4gIH07XG5cbiAgcmV0dXJuIENvbnRleHQ7XG59KCk7XG5cbnZhciBNYXRjaE1lZGlhID0gLyojX19QVVJFX18qL2Z1bmN0aW9uICgpIHtcbiAgZnVuY3Rpb24gTWF0Y2hNZWRpYShzY29wZSkge1xuICAgIHRoaXMuY29udGV4dHMgPSBbXTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgX2NvbnRleHQgJiYgX2NvbnRleHQuZGF0YS5wdXNoKHRoaXMpO1xuICB9XG5cbiAgdmFyIF9wcm90bzYgPSBNYXRjaE1lZGlhLnByb3RvdHlwZTtcblxuICBfcHJvdG82LmFkZCA9IGZ1bmN0aW9uIGFkZChjb25kaXRpb25zLCBmdW5jLCBzY29wZSkge1xuICAgIF9pc09iamVjdChjb25kaXRpb25zKSB8fCAoY29uZGl0aW9ucyA9IHtcbiAgICAgIG1hdGNoZXM6IGNvbmRpdGlvbnNcbiAgICB9KTtcbiAgICB2YXIgY29udGV4dCA9IG5ldyBDb250ZXh0KDAsIHNjb3BlIHx8IHRoaXMuc2NvcGUpLFxuICAgICAgICBjb25kID0gY29udGV4dC5jb25kaXRpb25zID0ge30sXG4gICAgICAgIG1xLFxuICAgICAgICBwLFxuICAgICAgICBhY3RpdmU7XG4gICAgX2NvbnRleHQgJiYgIWNvbnRleHQuc2VsZWN0b3IgJiYgKGNvbnRleHQuc2VsZWN0b3IgPSBfY29udGV4dC5zZWxlY3Rvcik7IC8vIGluIGNhc2UgYSBjb250ZXh0IGlzIGNyZWF0ZWQgaW5zaWRlIGEgY29udGV4dC4gTGlrZSBhIGdzYXAubWF0Y2hNZWRpYSgpIHRoYXQncyBpbnNpZGUgYSBzY29wZWQgZ3NhcC5jb250ZXh0KClcblxuICAgIHRoaXMuY29udGV4dHMucHVzaChjb250ZXh0KTtcbiAgICBmdW5jID0gY29udGV4dC5hZGQoXCJvbk1hdGNoXCIsIGZ1bmMpO1xuICAgIGNvbnRleHQucXVlcmllcyA9IGNvbmRpdGlvbnM7XG5cbiAgICBmb3IgKHAgaW4gY29uZGl0aW9ucykge1xuICAgICAgaWYgKHAgPT09IFwiYWxsXCIpIHtcbiAgICAgICAgYWN0aXZlID0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG1xID0gX3dpbi5tYXRjaE1lZGlhKGNvbmRpdGlvbnNbcF0pO1xuXG4gICAgICAgIGlmIChtcSkge1xuICAgICAgICAgIF9tZWRpYS5pbmRleE9mKGNvbnRleHQpIDwgMCAmJiBfbWVkaWEucHVzaChjb250ZXh0KTtcbiAgICAgICAgICAoY29uZFtwXSA9IG1xLm1hdGNoZXMpICYmIChhY3RpdmUgPSAxKTtcbiAgICAgICAgICBtcS5hZGRMaXN0ZW5lciA/IG1xLmFkZExpc3RlbmVyKF9vbk1lZGlhQ2hhbmdlKSA6IG1xLmFkZEV2ZW50TGlzdGVuZXIoXCJjaGFuZ2VcIiwgX29uTWVkaWFDaGFuZ2UpO1xuICAgICAgICAgIChjb250ZXh0Ll9tcXMgfHwgKGNvbnRleHQuX21xcyA9IFtdKSkucHVzaChtcSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBhY3RpdmUgJiYgZnVuYyhjb250ZXh0LCBmdW5jdGlvbiAoZikge1xuICAgICAgcmV0dXJuIGNvbnRleHQuYWRkKG51bGwsIGYpO1xuICAgIH0pO1xuICAgIHJldHVybiB0aGlzO1xuICB9IC8vIHJlZnJlc2goKSB7XG4gIC8vIFx0bGV0IHRpbWUgPSBfbGFzdE1lZGlhVGltZSxcbiAgLy8gXHRcdG1lZGlhID0gX21lZGlhO1xuICAvLyBcdF9sYXN0TWVkaWFUaW1lID0gLTE7XG4gIC8vIFx0X21lZGlhID0gdGhpcy5jb250ZXh0cztcbiAgLy8gXHRfb25NZWRpYUNoYW5nZSgpO1xuICAvLyBcdF9sYXN0TWVkaWFUaW1lID0gdGltZTtcbiAgLy8gXHRfbWVkaWEgPSBtZWRpYTtcbiAgLy8gfVxuICA7XG5cbiAgX3Byb3RvNi5yZXZlcnQgPSBmdW5jdGlvbiByZXZlcnQoY29uZmlnKSB7XG4gICAgdGhpcy5raWxsKGNvbmZpZyB8fCB7fSk7XG4gIH07XG5cbiAgX3Byb3RvNi5raWxsID0gZnVuY3Rpb24ga2lsbChyZXZlcnQpIHtcbiAgICB0aGlzLmNvbnRleHRzLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHJldHVybiBjLmtpbGwocmV2ZXJ0LCB0cnVlKTtcbiAgICB9KTtcbiAgfTtcblxuICByZXR1cm4gTWF0Y2hNZWRpYTtcbn0oKTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogR1NBUFxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5cbnZhciBfZ3NhcCA9IHtcbiAgcmVnaXN0ZXJQbHVnaW46IGZ1bmN0aW9uIHJlZ2lzdGVyUGx1Z2luKCkge1xuICAgIGZvciAodmFyIF9sZW4yID0gYXJndW1lbnRzLmxlbmd0aCwgYXJncyA9IG5ldyBBcnJheShfbGVuMiksIF9rZXkyID0gMDsgX2tleTIgPCBfbGVuMjsgX2tleTIrKykge1xuICAgICAgYXJnc1tfa2V5Ml0gPSBhcmd1bWVudHNbX2tleTJdO1xuICAgIH1cblxuICAgIGFyZ3MuZm9yRWFjaChmdW5jdGlvbiAoY29uZmlnKSB7XG4gICAgICByZXR1cm4gX2NyZWF0ZVBsdWdpbihjb25maWcpO1xuICAgIH0pO1xuICB9LFxuICB0aW1lbGluZTogZnVuY3Rpb24gdGltZWxpbmUodmFycykge1xuICAgIHJldHVybiBuZXcgVGltZWxpbmUodmFycyk7XG4gIH0sXG4gIGdldFR3ZWVuc09mOiBmdW5jdGlvbiBnZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5nZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKTtcbiAgfSxcbiAgZ2V0UHJvcGVydHk6IGZ1bmN0aW9uIGdldFByb3BlcnR5KHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpIHtcbiAgICBfaXNTdHJpbmcodGFyZ2V0KSAmJiAodGFyZ2V0ID0gdG9BcnJheSh0YXJnZXQpWzBdKTsgLy9pbiBjYXNlIHNlbGVjdG9yIHRleHQgb3IgYW4gYXJyYXkgaXMgcGFzc2VkIGluXG5cbiAgICB2YXIgZ2V0dGVyID0gX2dldENhY2hlKHRhcmdldCB8fCB7fSkuZ2V0LFxuICAgICAgICBmb3JtYXQgPSB1bml0ID8gX3Bhc3NUaHJvdWdoIDogX251bWVyaWNJZlBvc3NpYmxlO1xuXG4gICAgdW5pdCA9PT0gXCJuYXRpdmVcIiAmJiAodW5pdCA9IFwiXCIpO1xuICAgIHJldHVybiAhdGFyZ2V0ID8gdGFyZ2V0IDogIXByb3BlcnR5ID8gZnVuY3Rpb24gKHByb3BlcnR5LCB1bml0LCB1bmNhY2hlKSB7XG4gICAgICByZXR1cm4gZm9ybWF0KChfcGx1Z2luc1twcm9wZXJ0eV0gJiYgX3BsdWdpbnNbcHJvcGVydHldLmdldCB8fCBnZXR0ZXIpKHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpKTtcbiAgICB9IDogZm9ybWF0KChfcGx1Z2luc1twcm9wZXJ0eV0gJiYgX3BsdWdpbnNbcHJvcGVydHldLmdldCB8fCBnZXR0ZXIpKHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpKTtcbiAgfSxcbiAgcXVpY2tTZXR0ZXI6IGZ1bmN0aW9uIHF1aWNrU2V0dGVyKHRhcmdldCwgcHJvcGVydHksIHVuaXQpIHtcbiAgICB0YXJnZXQgPSB0b0FycmF5KHRhcmdldCk7XG5cbiAgICBpZiAodGFyZ2V0Lmxlbmd0aCA+IDEpIHtcbiAgICAgIHZhciBzZXR0ZXJzID0gdGFyZ2V0Lm1hcChmdW5jdGlvbiAodCkge1xuICAgICAgICByZXR1cm4gZ3NhcC5xdWlja1NldHRlcih0LCBwcm9wZXJ0eSwgdW5pdCk7XG4gICAgICB9KSxcbiAgICAgICAgICBsID0gc2V0dGVycy5sZW5ndGg7XG4gICAgICByZXR1cm4gZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgICAgIHZhciBpID0gbDtcblxuICAgICAgICB3aGlsZSAoaS0tKSB7XG4gICAgICAgICAgc2V0dGVyc1tpXSh2YWx1ZSk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGFyZ2V0ID0gdGFyZ2V0WzBdIHx8IHt9O1xuXG4gICAgdmFyIFBsdWdpbiA9IF9wbHVnaW5zW3Byb3BlcnR5XSxcbiAgICAgICAgY2FjaGUgPSBfZ2V0Q2FjaGUodGFyZ2V0KSxcbiAgICAgICAgcCA9IGNhY2hlLmhhcm5lc3MgJiYgKGNhY2hlLmhhcm5lc3MuYWxpYXNlcyB8fCB7fSlbcHJvcGVydHldIHx8IHByb3BlcnR5LFxuICAgICAgICAvLyBpbiBjYXNlIGl0J3MgYW4gYWxpYXMsIGxpa2UgXCJyb3RhdGVcIiBmb3IgXCJyb3RhdGlvblwiLlxuICAgIHNldHRlciA9IFBsdWdpbiA/IGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgICAgdmFyIHAgPSBuZXcgUGx1Z2luKCk7XG4gICAgICBfcXVpY2tUd2Vlbi5fcHQgPSAwO1xuICAgICAgcC5pbml0KHRhcmdldCwgdW5pdCA/IHZhbHVlICsgdW5pdCA6IHZhbHVlLCBfcXVpY2tUd2VlbiwgMCwgW3RhcmdldF0pO1xuICAgICAgcC5yZW5kZXIoMSwgcCk7XG4gICAgICBfcXVpY2tUd2Vlbi5fcHQgJiYgX3JlbmRlclByb3BUd2VlbnMoMSwgX3F1aWNrVHdlZW4pO1xuICAgIH0gOiBjYWNoZS5zZXQodGFyZ2V0LCBwKTtcblxuICAgIHJldHVybiBQbHVnaW4gPyBzZXR0ZXIgOiBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICAgIHJldHVybiBzZXR0ZXIodGFyZ2V0LCBwLCB1bml0ID8gdmFsdWUgKyB1bml0IDogdmFsdWUsIGNhY2hlLCAxKTtcbiAgICB9O1xuICB9LFxuICBxdWlja1RvOiBmdW5jdGlvbiBxdWlja1RvKHRhcmdldCwgcHJvcGVydHksIHZhcnMpIHtcbiAgICB2YXIgX3NldERlZmF1bHRzMjtcblxuICAgIHZhciB0d2VlbiA9IGdzYXAudG8odGFyZ2V0LCBfc2V0RGVmYXVsdHMoKF9zZXREZWZhdWx0czIgPSB7fSwgX3NldERlZmF1bHRzMltwcm9wZXJ0eV0gPSBcIis9MC4xXCIsIF9zZXREZWZhdWx0czIucGF1c2VkID0gdHJ1ZSwgX3NldERlZmF1bHRzMi5zdGFnZ2VyID0gMCwgX3NldERlZmF1bHRzMiksIHZhcnMgfHwge30pKSxcbiAgICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmModmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUpIHtcbiAgICAgIHJldHVybiB0d2Vlbi5yZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSk7XG4gICAgfTtcblxuICAgIGZ1bmMudHdlZW4gPSB0d2VlbjtcbiAgICByZXR1cm4gZnVuYztcbiAgfSxcbiAgaXNUd2VlbmluZzogZnVuY3Rpb24gaXNUd2VlbmluZyh0YXJnZXRzKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5nZXRUd2VlbnNPZih0YXJnZXRzLCB0cnVlKS5sZW5ndGggPiAwO1xuICB9LFxuICBkZWZhdWx0czogZnVuY3Rpb24gZGVmYXVsdHModmFsdWUpIHtcbiAgICB2YWx1ZSAmJiB2YWx1ZS5lYXNlICYmICh2YWx1ZS5lYXNlID0gX3BhcnNlRWFzZSh2YWx1ZS5lYXNlLCBfZGVmYXVsdHMuZWFzZSkpO1xuICAgIHJldHVybiBfbWVyZ2VEZWVwKF9kZWZhdWx0cywgdmFsdWUgfHwge30pO1xuICB9LFxuICBjb25maWc6IGZ1bmN0aW9uIGNvbmZpZyh2YWx1ZSkge1xuICAgIHJldHVybiBfbWVyZ2VEZWVwKF9jb25maWcsIHZhbHVlIHx8IHt9KTtcbiAgfSxcbiAgcmVnaXN0ZXJFZmZlY3Q6IGZ1bmN0aW9uIHJlZ2lzdGVyRWZmZWN0KF9yZWYzKSB7XG4gICAgdmFyIG5hbWUgPSBfcmVmMy5uYW1lLFxuICAgICAgICBlZmZlY3QgPSBfcmVmMy5lZmZlY3QsXG4gICAgICAgIHBsdWdpbnMgPSBfcmVmMy5wbHVnaW5zLFxuICAgICAgICBkZWZhdWx0cyA9IF9yZWYzLmRlZmF1bHRzLFxuICAgICAgICBleHRlbmRUaW1lbGluZSA9IF9yZWYzLmV4dGVuZFRpbWVsaW5lO1xuICAgIChwbHVnaW5zIHx8IFwiXCIpLnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChwbHVnaW5OYW1lKSB7XG4gICAgICByZXR1cm4gcGx1Z2luTmFtZSAmJiAhX3BsdWdpbnNbcGx1Z2luTmFtZV0gJiYgIV9nbG9iYWxzW3BsdWdpbk5hbWVdICYmIF93YXJuKG5hbWUgKyBcIiBlZmZlY3QgcmVxdWlyZXMgXCIgKyBwbHVnaW5OYW1lICsgXCIgcGx1Z2luLlwiKTtcbiAgICB9KTtcblxuICAgIF9lZmZlY3RzW25hbWVdID0gZnVuY3Rpb24gKHRhcmdldHMsIHZhcnMsIHRsKSB7XG4gICAgICByZXR1cm4gZWZmZWN0KHRvQXJyYXkodGFyZ2V0cyksIF9zZXREZWZhdWx0cyh2YXJzIHx8IHt9LCBkZWZhdWx0cyksIHRsKTtcbiAgICB9O1xuXG4gICAgaWYgKGV4dGVuZFRpbWVsaW5lKSB7XG4gICAgICBUaW1lbGluZS5wcm90b3R5cGVbbmFtZV0gPSBmdW5jdGlvbiAodGFyZ2V0cywgdmFycywgcG9zaXRpb24pIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYWRkKF9lZmZlY3RzW25hbWVdKHRhcmdldHMsIF9pc09iamVjdCh2YXJzKSA/IHZhcnMgOiAocG9zaXRpb24gPSB2YXJzKSAmJiB7fSwgdGhpcyksIHBvc2l0aW9uKTtcbiAgICAgIH07XG4gICAgfVxuICB9LFxuICByZWdpc3RlckVhc2U6IGZ1bmN0aW9uIHJlZ2lzdGVyRWFzZShuYW1lLCBlYXNlKSB7XG4gICAgX2Vhc2VNYXBbbmFtZV0gPSBfcGFyc2VFYXNlKGVhc2UpO1xuICB9LFxuICBwYXJzZUVhc2U6IGZ1bmN0aW9uIHBhcnNlRWFzZShlYXNlLCBkZWZhdWx0RWFzZSkge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gX3BhcnNlRWFzZShlYXNlLCBkZWZhdWx0RWFzZSkgOiBfZWFzZU1hcDtcbiAgfSxcbiAgZ2V0QnlJZDogZnVuY3Rpb24gZ2V0QnlJZChpZCkge1xuICAgIHJldHVybiBfZ2xvYmFsVGltZWxpbmUuZ2V0QnlJZChpZCk7XG4gIH0sXG4gIGV4cG9ydFJvb3Q6IGZ1bmN0aW9uIGV4cG9ydFJvb3QodmFycywgaW5jbHVkZURlbGF5ZWRDYWxscykge1xuICAgIGlmICh2YXJzID09PSB2b2lkIDApIHtcbiAgICAgIHZhcnMgPSB7fTtcbiAgICB9XG5cbiAgICB2YXIgdGwgPSBuZXcgVGltZWxpbmUodmFycyksXG4gICAgICAgIGNoaWxkLFxuICAgICAgICBuZXh0O1xuICAgIHRsLnNtb290aENoaWxkVGltaW5nID0gX2lzTm90RmFsc2UodmFycy5zbW9vdGhDaGlsZFRpbWluZyk7XG5cbiAgICBfZ2xvYmFsVGltZWxpbmUucmVtb3ZlKHRsKTtcblxuICAgIHRsLl9kcCA9IDA7IC8vb3RoZXJ3aXNlIGl0J2xsIGdldCByZS1hY3RpdmF0ZWQgd2hlbiBhZGRpbmcgY2hpbGRyZW4gYW5kIGJlIHJlLWludHJvZHVjZWQgaW50byBfZ2xvYmFsVGltZWxpbmUncyBsaW5rZWQgbGlzdCAodGhlbiBhZGRlZCB0byBpdHNlbGYpLlxuXG4gICAgdGwuX3RpbWUgPSB0bC5fdFRpbWUgPSBfZ2xvYmFsVGltZWxpbmUuX3RpbWU7XG4gICAgY2hpbGQgPSBfZ2xvYmFsVGltZWxpbmUuX2ZpcnN0O1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG5cbiAgICAgIGlmIChpbmNsdWRlRGVsYXllZENhbGxzIHx8ICEoIWNoaWxkLl9kdXIgJiYgY2hpbGQgaW5zdGFuY2VvZiBUd2VlbiAmJiBjaGlsZC52YXJzLm9uQ29tcGxldGUgPT09IGNoaWxkLl90YXJnZXRzWzBdKSkge1xuICAgICAgICBfYWRkVG9UaW1lbGluZSh0bCwgY2hpbGQsIGNoaWxkLl9zdGFydCAtIGNoaWxkLl9kZWxheSk7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gbmV4dDtcbiAgICB9XG5cbiAgICBfYWRkVG9UaW1lbGluZShfZ2xvYmFsVGltZWxpbmUsIHRsLCAwKTtcblxuICAgIHJldHVybiB0bDtcbiAgfSxcbiAgY29udGV4dDogZnVuY3Rpb24gY29udGV4dChmdW5jLCBzY29wZSkge1xuICAgIHJldHVybiBmdW5jID8gbmV3IENvbnRleHQoZnVuYywgc2NvcGUpIDogX2NvbnRleHQ7XG4gIH0sXG4gIG1hdGNoTWVkaWE6IGZ1bmN0aW9uIG1hdGNoTWVkaWEoc2NvcGUpIHtcbiAgICByZXR1cm4gbmV3IE1hdGNoTWVkaWEoc2NvcGUpO1xuICB9LFxuICBtYXRjaE1lZGlhUmVmcmVzaDogZnVuY3Rpb24gbWF0Y2hNZWRpYVJlZnJlc2goKSB7XG4gICAgcmV0dXJuIF9tZWRpYS5mb3JFYWNoKGZ1bmN0aW9uIChjKSB7XG4gICAgICB2YXIgY29uZCA9IGMuY29uZGl0aW9ucyxcbiAgICAgICAgICBmb3VuZCxcbiAgICAgICAgICBwO1xuXG4gICAgICBmb3IgKHAgaW4gY29uZCkge1xuICAgICAgICBpZiAoY29uZFtwXSkge1xuICAgICAgICAgIGNvbmRbcF0gPSBmYWxzZTtcbiAgICAgICAgICBmb3VuZCA9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZm91bmQgJiYgYy5yZXZlcnQoKTtcbiAgICB9KSB8fCBfb25NZWRpYUNoYW5nZSgpO1xuICB9LFxuICBhZGRFdmVudExpc3RlbmVyOiBmdW5jdGlvbiBhZGRFdmVudExpc3RlbmVyKHR5cGUsIGNhbGxiYWNrKSB7XG4gICAgdmFyIGEgPSBfbGlzdGVuZXJzW3R5cGVdIHx8IChfbGlzdGVuZXJzW3R5cGVdID0gW10pO1xuICAgIH5hLmluZGV4T2YoY2FsbGJhY2spIHx8IGEucHVzaChjYWxsYmFjayk7XG4gIH0sXG4gIHJlbW92ZUV2ZW50TGlzdGVuZXI6IGZ1bmN0aW9uIHJlbW92ZUV2ZW50TGlzdGVuZXIodHlwZSwgY2FsbGJhY2spIHtcbiAgICB2YXIgYSA9IF9saXN0ZW5lcnNbdHlwZV0sXG4gICAgICAgIGkgPSBhICYmIGEuaW5kZXhPZihjYWxsYmFjayk7XG4gICAgaSA+PSAwICYmIGEuc3BsaWNlKGksIDEpO1xuICB9LFxuICB1dGlsczoge1xuICAgIHdyYXA6IHdyYXAsXG4gICAgd3JhcFlveW86IHdyYXBZb3lvLFxuICAgIGRpc3RyaWJ1dGU6IGRpc3RyaWJ1dGUsXG4gICAgcmFuZG9tOiByYW5kb20sXG4gICAgc25hcDogc25hcCxcbiAgICBub3JtYWxpemU6IG5vcm1hbGl6ZSxcbiAgICBnZXRVbml0OiBnZXRVbml0LFxuICAgIGNsYW1wOiBjbGFtcCxcbiAgICBzcGxpdENvbG9yOiBzcGxpdENvbG9yLFxuICAgIHRvQXJyYXk6IHRvQXJyYXksXG4gICAgc2VsZWN0b3I6IHNlbGVjdG9yLFxuICAgIG1hcFJhbmdlOiBtYXBSYW5nZSxcbiAgICBwaXBlOiBwaXBlLFxuICAgIHVuaXRpemU6IHVuaXRpemUsXG4gICAgaW50ZXJwb2xhdGU6IGludGVycG9sYXRlLFxuICAgIHNodWZmbGU6IHNodWZmbGVcbiAgfSxcbiAgaW5zdGFsbDogX2luc3RhbGwsXG4gIGVmZmVjdHM6IF9lZmZlY3RzLFxuICB0aWNrZXI6IF90aWNrZXIsXG4gIHVwZGF0ZVJvb3Q6IFRpbWVsaW5lLnVwZGF0ZVJvb3QsXG4gIHBsdWdpbnM6IF9wbHVnaW5zLFxuICBnbG9iYWxUaW1lbGluZTogX2dsb2JhbFRpbWVsaW5lLFxuICBjb3JlOiB7XG4gICAgUHJvcFR3ZWVuOiBQcm9wVHdlZW4sXG4gICAgZ2xvYmFsczogX2FkZEdsb2JhbCxcbiAgICBUd2VlbjogVHdlZW4sXG4gICAgVGltZWxpbmU6IFRpbWVsaW5lLFxuICAgIEFuaW1hdGlvbjogQW5pbWF0aW9uLFxuICAgIGdldENhY2hlOiBfZ2V0Q2FjaGUsXG4gICAgX3JlbW92ZUxpbmtlZExpc3RJdGVtOiBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0sXG4gICAgcmV2ZXJ0aW5nOiBmdW5jdGlvbiByZXZlcnRpbmcoKSB7XG4gICAgICByZXR1cm4gX3JldmVydGluZztcbiAgICB9LFxuICAgIGNvbnRleHQ6IGZ1bmN0aW9uIGNvbnRleHQodG9BZGQpIHtcbiAgICAgIGlmICh0b0FkZCAmJiBfY29udGV4dCkge1xuICAgICAgICBfY29udGV4dC5kYXRhLnB1c2godG9BZGQpO1xuXG4gICAgICAgIHRvQWRkLl9jdHggPSBfY29udGV4dDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIF9jb250ZXh0O1xuICAgIH0sXG4gICAgc3VwcHJlc3NPdmVyd3JpdGVzOiBmdW5jdGlvbiBzdXBwcmVzc092ZXJ3cml0ZXModmFsdWUpIHtcbiAgICAgIHJldHVybiBfc3VwcHJlc3NPdmVyd3JpdGVzID0gdmFsdWU7XG4gICAgfVxuICB9XG59O1xuXG5fZm9yRWFjaE5hbWUoXCJ0byxmcm9tLGZyb21UbyxkZWxheWVkQ2FsbCxzZXQsa2lsbFR3ZWVuc09mXCIsIGZ1bmN0aW9uIChuYW1lKSB7XG4gIHJldHVybiBfZ3NhcFtuYW1lXSA9IFR3ZWVuW25hbWVdO1xufSk7XG5cbl90aWNrZXIuYWRkKFRpbWVsaW5lLnVwZGF0ZVJvb3QpO1xuXG5fcXVpY2tUd2VlbiA9IF9nc2FwLnRvKHt9LCB7XG4gIGR1cmF0aW9uOiAwXG59KTsgLy8gLS0tLSBFWFRSQSBQTFVHSU5TIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbnZhciBfZ2V0UGx1Z2luUHJvcFR3ZWVuID0gZnVuY3Rpb24gX2dldFBsdWdpblByb3BUd2VlbihwbHVnaW4sIHByb3ApIHtcbiAgdmFyIHB0ID0gcGx1Z2luLl9wdDtcblxuICB3aGlsZSAocHQgJiYgcHQucCAhPT0gcHJvcCAmJiBwdC5vcCAhPT0gcHJvcCAmJiBwdC5mcCAhPT0gcHJvcCkge1xuICAgIHB0ID0gcHQuX25leHQ7XG4gIH1cblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hZGRNb2RpZmllcnMgPSBmdW5jdGlvbiBfYWRkTW9kaWZpZXJzKHR3ZWVuLCBtb2RpZmllcnMpIHtcbiAgdmFyIHRhcmdldHMgPSB0d2Vlbi5fdGFyZ2V0cyxcbiAgICAgIHAsXG4gICAgICBpLFxuICAgICAgcHQ7XG5cbiAgZm9yIChwIGluIG1vZGlmaWVycykge1xuICAgIGkgPSB0YXJnZXRzLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIHB0ID0gdHdlZW4uX3B0TG9va3VwW2ldW3BdO1xuXG4gICAgICBpZiAocHQgJiYgKHB0ID0gcHQuZCkpIHtcbiAgICAgICAgaWYgKHB0Ll9wdCkge1xuICAgICAgICAgIC8vIGlzIGEgcGx1Z2luXG4gICAgICAgICAgcHQgPSBfZ2V0UGx1Z2luUHJvcFR3ZWVuKHB0LCBwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHB0ICYmIHB0Lm1vZGlmaWVyICYmIHB0Lm1vZGlmaWVyKG1vZGlmaWVyc1twXSwgdHdlZW4sIHRhcmdldHNbaV0sIHApO1xuICAgICAgfVxuICAgIH1cbiAgfVxufSxcbiAgICBfYnVpbGRNb2RpZmllclBsdWdpbiA9IGZ1bmN0aW9uIF9idWlsZE1vZGlmaWVyUGx1Z2luKG5hbWUsIG1vZGlmaWVyKSB7XG4gIHJldHVybiB7XG4gICAgbmFtZTogbmFtZSxcbiAgICBoZWFkbGVzczogMSxcbiAgICByYXdWYXJzOiAxLFxuICAgIC8vZG9uJ3QgcHJlLXByb2Nlc3MgZnVuY3Rpb24tYmFzZWQgdmFsdWVzIG9yIFwicmFuZG9tKClcIiBzdHJpbmdzLlxuICAgIGluaXQ6IGZ1bmN0aW9uIGluaXQodGFyZ2V0LCB2YXJzLCB0d2Vlbikge1xuICAgICAgdHdlZW4uX29uSW5pdCA9IGZ1bmN0aW9uICh0d2Vlbikge1xuICAgICAgICB2YXIgdGVtcCwgcDtcblxuICAgICAgICBpZiAoX2lzU3RyaW5nKHZhcnMpKSB7XG4gICAgICAgICAgdGVtcCA9IHt9O1xuXG4gICAgICAgICAgX2ZvckVhY2hOYW1lKHZhcnMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgICAgICAgICByZXR1cm4gdGVtcFtuYW1lXSA9IDE7XG4gICAgICAgICAgfSk7IC8vaWYgdGhlIHVzZXIgcGFzc2VzIGluIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgcHJvcGVydHkgbmFtZXMgdG8gcm91bmRQcm9wcywgbGlrZSBcIngseVwiLCB3ZSByb3VuZCB0byB3aG9sZSBudW1iZXJzLlxuXG5cbiAgICAgICAgICB2YXJzID0gdGVtcDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChtb2RpZmllcikge1xuICAgICAgICAgIHRlbXAgPSB7fTtcblxuICAgICAgICAgIGZvciAocCBpbiB2YXJzKSB7XG4gICAgICAgICAgICB0ZW1wW3BdID0gbW9kaWZpZXIodmFyc1twXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdmFycyA9IHRlbXA7XG4gICAgICAgIH1cblxuICAgICAgICBfYWRkTW9kaWZpZXJzKHR3ZWVuLCB2YXJzKTtcbiAgICAgIH07XG4gICAgfVxuICB9O1xufTsgLy9yZWdpc3RlciBjb3JlIHBsdWdpbnNcblxuXG5leHBvcnQgdmFyIGdzYXAgPSBfZ3NhcC5yZWdpc3RlclBsdWdpbih7XG4gIG5hbWU6IFwiYXR0clwiLFxuICBpbml0OiBmdW5jdGlvbiBpbml0KHRhcmdldCwgdmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXRzKSB7XG4gICAgdmFyIHAsIHB0LCB2O1xuICAgIHRoaXMudHdlZW4gPSB0d2VlbjtcblxuICAgIGZvciAocCBpbiB2YXJzKSB7XG4gICAgICB2ID0gdGFyZ2V0LmdldEF0dHJpYnV0ZShwKSB8fCBcIlwiO1xuICAgICAgcHQgPSB0aGlzLmFkZCh0YXJnZXQsIFwic2V0QXR0cmlidXRlXCIsICh2IHx8IDApICsgXCJcIiwgdmFyc1twXSwgaW5kZXgsIHRhcmdldHMsIDAsIDAsIHApO1xuICAgICAgcHQub3AgPSBwO1xuICAgICAgcHQuYiA9IHY7IC8vIHJlY29yZCB0aGUgYmVnaW5uaW5nIHZhbHVlIHNvIHdlIGNhbiByZXZlcnQoKVxuXG4gICAgICB0aGlzLl9wcm9wcy5wdXNoKHApO1xuICAgIH1cbiAgfSxcbiAgcmVuZGVyOiBmdW5jdGlvbiByZW5kZXIocmF0aW8sIGRhdGEpIHtcbiAgICB2YXIgcHQgPSBkYXRhLl9wdDtcblxuICAgIHdoaWxlIChwdCkge1xuICAgICAgX3JldmVydGluZyA/IHB0LnNldChwdC50LCBwdC5wLCBwdC5iLCBwdCkgOiBwdC5yKHJhdGlvLCBwdC5kKTsgLy8gaWYgcmV2ZXJ0aW5nLCBnbyBiYWNrIHRvIHRoZSBvcmlnaW5hbCAocHQuYilcblxuICAgICAgcHQgPSBwdC5fbmV4dDtcbiAgICB9XG4gIH1cbn0sIHtcbiAgbmFtZTogXCJlbmRBcnJheVwiLFxuICBoZWFkbGVzczogMSxcbiAgaW5pdDogZnVuY3Rpb24gaW5pdCh0YXJnZXQsIHZhbHVlKSB7XG4gICAgdmFyIGkgPSB2YWx1ZS5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tKSB7XG4gICAgICB0aGlzLmFkZCh0YXJnZXQsIGksIHRhcmdldFtpXSB8fCAwLCB2YWx1ZVtpXSwgMCwgMCwgMCwgMCwgMCwgMSk7XG4gICAgfVxuICB9XG59LCBfYnVpbGRNb2RpZmllclBsdWdpbihcInJvdW5kUHJvcHNcIiwgX3JvdW5kTW9kaWZpZXIpLCBfYnVpbGRNb2RpZmllclBsdWdpbihcIm1vZGlmaWVyc1wiKSwgX2J1aWxkTW9kaWZpZXJQbHVnaW4oXCJzbmFwXCIsIHNuYXApKSB8fCBfZ3NhcDsgLy90byBwcmV2ZW50IHRoZSBjb3JlIHBsdWdpbnMgZnJvbSBiZWluZyBkcm9wcGVkIHZpYSBhZ2dyZXNzaXZlIHRyZWUgc2hha2luZywgd2UgbXVzdCBpbmNsdWRlIHRoZW0gaW4gdGhlIHZhcmlhYmxlIGRlY2xhcmF0aW9uIGluIHRoaXMgd2F5LlxuXG5Ud2Vlbi52ZXJzaW9uID0gVGltZWxpbmUudmVyc2lvbiA9IGdzYXAudmVyc2lvbiA9IFwiMy4xNS4xXCI7XG5fY29yZVJlYWR5ID0gMTtcbl93aW5kb3dFeGlzdHMoKSAmJiBfd2FrZSgpO1xudmFyIFBvd2VyMCA9IF9lYXNlTWFwLlBvd2VyMCxcbiAgICBQb3dlcjEgPSBfZWFzZU1hcC5Qb3dlcjEsXG4gICAgUG93ZXIyID0gX2Vhc2VNYXAuUG93ZXIyLFxuICAgIFBvd2VyMyA9IF9lYXNlTWFwLlBvd2VyMyxcbiAgICBQb3dlcjQgPSBfZWFzZU1hcC5Qb3dlcjQsXG4gICAgTGluZWFyID0gX2Vhc2VNYXAuTGluZWFyLFxuICAgIFF1YWQgPSBfZWFzZU1hcC5RdWFkLFxuICAgIEN1YmljID0gX2Vhc2VNYXAuQ3ViaWMsXG4gICAgUXVhcnQgPSBfZWFzZU1hcC5RdWFydCxcbiAgICBRdWludCA9IF9lYXNlTWFwLlF1aW50LFxuICAgIFN0cm9uZyA9IF9lYXNlTWFwLlN0cm9uZyxcbiAgICBFbGFzdGljID0gX2Vhc2VNYXAuRWxhc3RpYyxcbiAgICBCYWNrID0gX2Vhc2VNYXAuQmFjayxcbiAgICBTdGVwcGVkRWFzZSA9IF9lYXNlTWFwLlN0ZXBwZWRFYXNlLFxuICAgIEJvdW5jZSA9IF9lYXNlTWFwLkJvdW5jZSxcbiAgICBTaW5lID0gX2Vhc2VNYXAuU2luZSxcbiAgICBFeHBvID0gX2Vhc2VNYXAuRXhwbyxcbiAgICBDaXJjID0gX2Vhc2VNYXAuQ2lyYztcbmV4cG9ydCB7IFBvd2VyMCwgUG93ZXIxLCBQb3dlcjIsIFBvd2VyMywgUG93ZXI0LCBMaW5lYXIsIFF1YWQsIEN1YmljLCBRdWFydCwgUXVpbnQsIFN0cm9uZywgRWxhc3RpYywgQmFjaywgU3RlcHBlZEVhc2UsIEJvdW5jZSwgU2luZSwgRXhwbywgQ2lyYyB9O1xuZXhwb3J0IHsgVHdlZW4gYXMgVHdlZW5NYXgsIFR3ZWVuIGFzIFR3ZWVuTGl0ZSwgVGltZWxpbmUgYXMgVGltZWxpbmVNYXgsIFRpbWVsaW5lIGFzIFRpbWVsaW5lTGl0ZSwgZ3NhcCBhcyBkZWZhdWx0LCB3cmFwLCB3cmFwWW95bywgZGlzdHJpYnV0ZSwgcmFuZG9tLCBzbmFwLCBub3JtYWxpemUsIGdldFVuaXQsIGNsYW1wLCBzcGxpdENvbG9yLCB0b0FycmF5LCBzZWxlY3RvciwgbWFwUmFuZ2UsIHBpcGUsIHVuaXRpemUsIGludGVycG9sYXRlLCBzaHVmZmxlIH07IC8vZXhwb3J0IHNvbWUgaW50ZXJuYWwgbWV0aG9kcy9vcm9qZWN0cyBmb3IgdXNlIGluIENTU1BsdWdpbiBzbyB0aGF0IHdlIGNhbiBleHRlcm5hbGl6ZSB0aGF0IGZpbGUgYW5kIGFsbG93IGN1c3RvbSBidWlsZHMgdGhhdCBleGNsdWRlIGl0LlxuXG5leHBvcnQgeyBfZ2V0UHJvcGVydHksIF9udW1FeHAsIF9udW1XaXRoVW5pdEV4cCwgX2lzU3RyaW5nLCBfaXNVbmRlZmluZWQsIF9yZW5kZXJDb21wbGV4U3RyaW5nLCBfcmVsRXhwLCBfc2V0RGVmYXVsdHMsIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSwgX2ZvckVhY2hOYW1lLCBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5LCBfY29sb3JTdHJpbmdGaWx0ZXIsIF9yZXBsYWNlUmFuZG9tLCBfY2hlY2tQbHVnaW4sIF9wbHVnaW5zLCBfdGlja2VyLCBfY29uZmlnLCBfcm91bmRNb2RpZmllciwgX3JvdW5kLCBfbWlzc2luZ1BsdWdpbiwgX2dldFNldHRlciwgX2dldENhY2hlLCBfY29sb3JFeHAsIF9wYXJzZVJlbGF0aXZlIH07IiwgIi8qIVxuICogQ1NTUGx1Z2luIDMuMTUuMVxuICogaHR0cHM6Ly9nc2FwLmNvbVxuICpcbiAqIENvcHlyaWdodCAyMDA4LTIwMjYsIEdyZWVuU29jay4gQWxsIHJpZ2h0cyByZXNlcnZlZC5cbiAqIFN1YmplY3QgdG8gdGhlIHRlcm1zIGF0IGh0dHBzOi8vZ3NhcC5jb20vc3RhbmRhcmQtbGljZW5zZVxuICogQGF1dGhvcjogSmFjayBEb3lsZSwgamFja0BncmVlbnNvY2suY29tXG4qL1xuXG4vKiBlc2xpbnQtZGlzYWJsZSAqL1xuaW1wb3J0IHsgZ3NhcCwgX2dldFByb3BlcnR5LCBfbnVtRXhwLCBfbnVtV2l0aFVuaXRFeHAsIGdldFVuaXQsIF9pc1N0cmluZywgX2lzVW5kZWZpbmVkLCBfcmVuZGVyQ29tcGxleFN0cmluZywgX3JlbEV4cCwgX2ZvckVhY2hOYW1lLCBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5LCBfY29sb3JTdHJpbmdGaWx0ZXIsIF9jaGVja1BsdWdpbiwgX3JlcGxhY2VSYW5kb20sIF9wbHVnaW5zLCBHU0NhY2hlLCBQcm9wVHdlZW4sIF9jb25maWcsIF90aWNrZXIsIF9yb3VuZCwgX21pc3NpbmdQbHVnaW4sIF9nZXRTZXR0ZXIsIF9nZXRDYWNoZSwgX2NvbG9yRXhwLCBfcGFyc2VSZWxhdGl2ZSwgX3NldERlZmF1bHRzLCBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0gLy9mb3IgdGhlIGNvbW1lbnRlZC1vdXQgY2xhc3NOYW1lIGZlYXR1cmUuXG59IGZyb20gXCIuL2dzYXAtY29yZS5qc1wiO1xuXG52YXIgX3dpbixcbiAgICBfZG9jLFxuICAgIF9kb2NFbGVtZW50LFxuICAgIF9wbHVnaW5Jbml0dGVkLFxuICAgIF90ZW1wRGl2LFxuICAgIF90ZW1wRGl2U3R5bGVyLFxuICAgIF9yZWNlbnRTZXR0ZXJQbHVnaW4sXG4gICAgX3JldmVydGluZyxcbiAgICBfd2luZG93RXhpc3RzID0gZnVuY3Rpb24gX3dpbmRvd0V4aXN0cygpIHtcbiAgcmV0dXJuIHR5cGVvZiB3aW5kb3cgIT09IFwidW5kZWZpbmVkXCI7XG59LFxuICAgIF90cmFuc2Zvcm1Qcm9wcyA9IHt9LFxuICAgIF9SQUQyREVHID0gMTgwIC8gTWF0aC5QSSxcbiAgICBfREVHMlJBRCA9IE1hdGguUEkgLyAxODAsXG4gICAgX2F0YW4yID0gTWF0aC5hdGFuMixcbiAgICBfYmlnTnVtID0gMWU4LFxuICAgIF9jYXBzRXhwID0gLyhbQS1aXSkvZyxcbiAgICBfaG9yaXpvbnRhbEV4cCA9IC8obGVmdHxyaWdodHx3aWR0aHxtYXJnaW58cGFkZGluZ3x4KS9pLFxuICAgIF9jb21wbGV4RXhwID0gL1tcXHMsXFwoXVxcUy8sXG4gICAgX3Byb3BlcnR5QWxpYXNlcyA9IHtcbiAgYXV0b0FscGhhOiBcIm9wYWNpdHksdmlzaWJpbGl0eVwiLFxuICBzY2FsZTogXCJzY2FsZVgsc2NhbGVZXCIsXG4gIGFscGhhOiBcIm9wYWNpdHlcIlxufSxcbiAgICBfcmVuZGVyQ1NTUHJvcCA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NQcm9wKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgTWF0aC5yb3VuZCgoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pICogMTAwMDApIC8gMTAwMDAgKyBkYXRhLnUsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyUHJvcFdpdGhFbmQgPSBmdW5jdGlvbiBfcmVuZGVyUHJvcFdpdGhFbmQocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCByYXRpbyA9PT0gMSA/IGRhdGEuZSA6IE1hdGgucm91bmQoKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwICsgZGF0YS51LCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nID0gZnVuY3Rpb24gX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gPyBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMCkgLyAxMDAwMCArIGRhdGEudSA6IGRhdGEuYiwgZGF0YSk7XG59LFxuICAgIC8vaWYgdW5pdHMgY2hhbmdlLCB3ZSBuZWVkIGEgd2F5IHRvIHJlbmRlciB0aGUgb3JpZ2luYWwgdW5pdC92YWx1ZSB3aGVuIHRoZSB0d2VlbiBnb2VzIGFsbCB0aGUgd2F5IGJhY2sgdG8gdGhlIGJlZ2lubmluZyAocmF0aW86MClcbl9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZCA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZChyYXRpbywgZGF0YSkge1xuICByZXR1cm4gZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIHJhdGlvID09PSAxID8gZGF0YS5lIDogcmF0aW8gPyBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMCkgLyAxMDAwMCArIGRhdGEudSA6IGRhdGEuYiwgZGF0YSk7XG59LFxuICAgIC8vaWYgdW5pdHMgY2hhbmdlLCB3ZSBuZWVkIGEgd2F5IHRvIHJlbmRlciB0aGUgb3JpZ2luYWwgdW5pdC92YWx1ZSB3aGVuIHRoZSB0d2VlbiBnb2VzIGFsbCB0aGUgd2F5IGJhY2sgdG8gdGhlIGJlZ2lubmluZyAocmF0aW86MClcbl9yZW5kZXJSb3VuZGVkQ1NTUHJvcCA9IGZ1bmN0aW9uIF9yZW5kZXJSb3VuZGVkQ1NTUHJvcChyYXRpbywgZGF0YSkge1xuICB2YXIgdmFsdWUgPSBkYXRhLnMgKyBkYXRhLmMgKiByYXRpbztcbiAgZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIH5+KHZhbHVlICsgKHZhbHVlIDwgMCA/IC0uNSA6IC41KSkgKyBkYXRhLnUsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZSA9IGZ1bmN0aW9uIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gPyBkYXRhLmUgOiBkYXRhLmIsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZU9ubHlBdEVuZCA9IGZ1bmN0aW9uIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gIT09IDEgPyBkYXRhLmIgOiBkYXRhLmUsIGRhdGEpO1xufSxcbiAgICBfc2V0dGVyQ1NTU3R5bGUgPSBmdW5jdGlvbiBfc2V0dGVyQ1NTU3R5bGUodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0gPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlckNTU1Byb3AgPSBmdW5jdGlvbiBfc2V0dGVyQ1NTUHJvcCh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0LnN0eWxlLnNldFByb3BlcnR5KHByb3BlcnR5LCB2YWx1ZSk7XG59LFxuICAgIF9zZXR0ZXJUcmFuc2Zvcm0gPSBmdW5jdGlvbiBfc2V0dGVyVHJhbnNmb3JtKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXQuX2dzYXBbcHJvcGVydHldID0gdmFsdWU7XG59LFxuICAgIF9zZXR0ZXJTY2FsZSA9IGZ1bmN0aW9uIF9zZXR0ZXJTY2FsZSh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0Ll9nc2FwLnNjYWxlWCA9IHRhcmdldC5fZ3NhcC5zY2FsZVkgPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlclNjYWxlV2l0aFJlbmRlciA9IGZ1bmN0aW9uIF9zZXR0ZXJTY2FsZVdpdGhSZW5kZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEsIHJhdGlvKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcDtcbiAgY2FjaGUuc2NhbGVYID0gY2FjaGUuc2NhbGVZID0gdmFsdWU7XG4gIGNhY2hlLnJlbmRlclRyYW5zZm9ybShyYXRpbywgY2FjaGUpO1xufSxcbiAgICBfc2V0dGVyVHJhbnNmb3JtV2l0aFJlbmRlciA9IGZ1bmN0aW9uIF9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyKHRhcmdldCwgcHJvcGVydHksIHZhbHVlLCBkYXRhLCByYXRpbykge1xuICB2YXIgY2FjaGUgPSB0YXJnZXQuX2dzYXA7XG4gIGNhY2hlW3Byb3BlcnR5XSA9IHZhbHVlO1xuICBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0ocmF0aW8sIGNhY2hlKTtcbn0sXG4gICAgX3RyYW5zZm9ybVByb3AgPSBcInRyYW5zZm9ybVwiLFxuICAgIF90cmFuc2Zvcm1PcmlnaW5Qcm9wID0gX3RyYW5zZm9ybVByb3AgKyBcIk9yaWdpblwiLFxuICAgIF9zYXZlU3R5bGUgPSBmdW5jdGlvbiBfc2F2ZVN0eWxlKHByb3BlcnR5LCBpc05vdENTUykge1xuICB2YXIgX3RoaXMgPSB0aGlzO1xuXG4gIHZhciB0YXJnZXQgPSB0aGlzLnRhcmdldCxcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgY2FjaGUgPSB0YXJnZXQuX2dzYXA7XG5cbiAgaWYgKHByb3BlcnR5IGluIF90cmFuc2Zvcm1Qcm9wcyAmJiBzdHlsZSkge1xuICAgIHRoaXMudGZtID0gdGhpcy50Zm0gfHwge307XG5cbiAgICBpZiAocHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICAgIHByb3BlcnR5ID0gX3Byb3BlcnR5QWxpYXNlc1twcm9wZXJ0eV0gfHwgcHJvcGVydHk7XG4gICAgICB+cHJvcGVydHkuaW5kZXhPZihcIixcIikgPyBwcm9wZXJ0eS5zcGxpdChcIixcIikuZm9yRWFjaChmdW5jdGlvbiAoYSkge1xuICAgICAgICByZXR1cm4gX3RoaXMudGZtW2FdID0gX2dldCh0YXJnZXQsIGEpO1xuICAgICAgfSkgOiB0aGlzLnRmbVtwcm9wZXJ0eV0gPSBjYWNoZS54ID8gY2FjaGVbcHJvcGVydHldIDogX2dldCh0YXJnZXQsIHByb3BlcnR5KTsgLy8gbm90ZTogc2NhbGUgd291bGQgbWFwIHRvIFwic2NhbGVYLHNjYWxlWVwiLCB0aHVzIHdlIGxvb3AgYW5kIGFwcGx5IHRoZW0gYm90aC5cblxuICAgICAgcHJvcGVydHkgPT09IF90cmFuc2Zvcm1PcmlnaW5Qcm9wICYmICh0aGlzLnRmbS56T3JpZ2luID0gY2FjaGUuek9yaWdpbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBfcHJvcGVydHlBbGlhc2VzLnRyYW5zZm9ybS5zcGxpdChcIixcIikuZm9yRWFjaChmdW5jdGlvbiAocCkge1xuICAgICAgICByZXR1cm4gX3NhdmVTdHlsZS5jYWxsKF90aGlzLCBwLCBpc05vdENTUyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wcm9wcy5pbmRleE9mKF90cmFuc2Zvcm1Qcm9wKSA+PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgdGhpcy5zdmdvID0gdGFyZ2V0LmdldEF0dHJpYnV0ZShcImRhdGEtc3ZnLW9yaWdpblwiKTtcbiAgICAgIHRoaXMucHJvcHMucHVzaChfdHJhbnNmb3JtT3JpZ2luUHJvcCwgaXNOb3RDU1MsIFwiXCIpO1xuICAgIH1cblxuICAgIHByb3BlcnR5ID0gX3RyYW5zZm9ybVByb3A7XG4gIH1cblxuICAoc3R5bGUgfHwgaXNOb3RDU1MpICYmIHRoaXMucHJvcHMucHVzaChwcm9wZXJ0eSwgaXNOb3RDU1MsIHN0eWxlW3Byb3BlcnR5XSk7XG59LFxuICAgIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMgPSBmdW5jdGlvbiBfcmVtb3ZlSW5kZXBlbmRlbnRUcmFuc2Zvcm1zKHN0eWxlKSB7XG4gIGlmIChzdHlsZS50cmFuc2xhdGUpIHtcbiAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShcInRyYW5zbGF0ZVwiKTtcbiAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShcInNjYWxlXCIpO1xuICAgIHN0eWxlLnJlbW92ZVByb3BlcnR5KFwicm90YXRlXCIpO1xuICB9XG59LFxuICAgIF9yZXZlcnRTdHlsZSA9IGZ1bmN0aW9uIF9yZXZlcnRTdHlsZSgpIHtcbiAgdmFyIHByb3BzID0gdGhpcy5wcm9wcyxcbiAgICAgIHRhcmdldCA9IHRoaXMudGFyZ2V0LFxuICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICBjYWNoZSA9IHRhcmdldC5fZ3NhcCxcbiAgICAgIGksXG4gICAgICBwO1xuXG4gIGZvciAoaSA9IDA7IGkgPCBwcm9wcy5sZW5ndGg7IGkgKz0gMykge1xuICAgIC8vIHN0b3JlZCBsaWtlIHRoaXM6IHByb3BlcnR5LCBpc05vdENTUywgdmFsdWVcbiAgICBpZiAoIXByb3BzW2kgKyAxXSkge1xuICAgICAgcHJvcHNbaSArIDJdID8gc3R5bGVbcHJvcHNbaV1dID0gcHJvcHNbaSArIDJdIDogc3R5bGUucmVtb3ZlUHJvcGVydHkocHJvcHNbaV0uc3Vic3RyKDAsIDIpID09PSBcIi0tXCIgPyBwcm9wc1tpXSA6IHByb3BzW2ldLnJlcGxhY2UoX2NhcHNFeHAsIFwiLSQxXCIpLnRvTG93ZXJDYXNlKCkpO1xuICAgIH0gZWxzZSBpZiAocHJvcHNbaSArIDFdID09PSAyKSB7XG4gICAgICAvLyBub24tQ1NTIHZhbHVlIChmdW5jdGlvbi1iYXNlZClcbiAgICAgIHRhcmdldFtwcm9wc1tpXV0ocHJvcHNbaSArIDJdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gbm9uLUNTUyB2YWx1ZSAobm90IGZ1bmN0aW9uLWJhc2VkKVxuICAgICAgdGFyZ2V0W3Byb3BzW2ldXSA9IHByb3BzW2kgKyAyXTtcbiAgICB9XG4gIH1cblxuICBpZiAodGhpcy50Zm0pIHtcbiAgICBmb3IgKHAgaW4gdGhpcy50Zm0pIHtcbiAgICAgIGNhY2hlW3BdID0gdGhpcy50Zm1bcF07XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgY2FjaGUucmVuZGVyVHJhbnNmb3JtKCk7XG4gICAgICB0YXJnZXQuc2V0QXR0cmlidXRlKFwiZGF0YS1zdmctb3JpZ2luXCIsIHRoaXMuc3ZnbyB8fCBcIlwiKTtcbiAgICB9XG5cbiAgICBpID0gX3JldmVydGluZygpO1xuXG4gICAgaWYgKCghaSB8fCAhaS5pc1N0YXJ0KSAmJiAhc3R5bGVbX3RyYW5zZm9ybVByb3BdKSB7XG4gICAgICBfcmVtb3ZlSW5kZXBlbmRlbnRUcmFuc2Zvcm1zKHN0eWxlKTtcblxuICAgICAgaWYgKGNhY2hlLnpPcmlnaW4gJiYgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdKSB7XG4gICAgICAgIHN0eWxlW190cmFuc2Zvcm1PcmlnaW5Qcm9wXSArPSBcIiBcIiArIGNhY2hlLnpPcmlnaW4gKyBcInB4XCI7IC8vIHNpbmNlIHdlJ3JlIHVuY2FjaGluZywgd2UgbXVzdCBwdXQgdGhlIHpPcmlnaW4gYmFjayBpbnRvIHRoZSB0cmFuc2Zvcm1PcmlnaW4gc28gdGhhdCB3ZSBjYW4gcHVsbCBpdCBvdXQgYWNjdXJhdGVseSB3aGVuIHdlIHBhcnNlIGFnYWluLiBPdGhlcndpc2UsIHdlJ2QgbG9zZSB0aGUgeiBwb3J0aW9uIG9mIHRoZSBvcmlnaW4gc2luY2Ugd2UgZXh0cmFjdCBpdCB0byBwcm90ZWN0IGZyb20gU2FmYXJpIGJ1Z3MuXG5cbiAgICAgICAgY2FjaGUuek9yaWdpbiA9IDA7XG4gICAgICAgIGNhY2hlLnJlbmRlclRyYW5zZm9ybSgpO1xuICAgICAgfVxuXG4gICAgICBjYWNoZS51bmNhY2hlID0gMTsgLy8gaWYgaXQncyBhIHN0YXJ0QXQgdGhhdCdzIGJlaW5nIHJldmVydGVkIGluIHRoZSBfaW5pdFR3ZWVuKCkgb2YgdGhlIGNvcmUsIHdlIGRvbid0IG5lZWQgdG8gdW5jYWNoZSB0cmFuc2Zvcm1zLiBUaGlzIGlzIHB1cmVseSBhIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvbi5cbiAgICB9XG4gIH1cbn0sXG4gICAgX2dldFN0eWxlU2F2ZXIgPSBmdW5jdGlvbiBfZ2V0U3R5bGVTYXZlcih0YXJnZXQsIHByb3BlcnRpZXMpIHtcbiAgdmFyIHNhdmVyID0ge1xuICAgIHRhcmdldDogdGFyZ2V0LFxuICAgIHByb3BzOiBbXSxcbiAgICByZXZlcnQ6IF9yZXZlcnRTdHlsZSxcbiAgICBzYXZlOiBfc2F2ZVN0eWxlXG4gIH07XG4gIHRhcmdldC5fZ3NhcCB8fCBnc2FwLmNvcmUuZ2V0Q2FjaGUodGFyZ2V0KTsgLy8ganVzdCBtYWtlIHN1cmUgdGhlcmUncyBhIF9nc2FwIGNhY2hlIGRlZmluZWQgYmVjYXVzZSB3ZSByZWFkIGZyb20gaXQgaW4gX3NhdmVTdHlsZSgpIGFuZCBpdCdzIG1vcmUgZWZmaWNpZW50IHRvIGp1c3QgY2hlY2sgaXQgaGVyZSBvbmNlLlxuXG4gIHByb3BlcnRpZXMgJiYgdGFyZ2V0LnN0eWxlICYmIHRhcmdldC5ub2RlVHlwZSAmJiBwcm9wZXJ0aWVzLnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHNhdmVyLnNhdmUocCk7XG4gIH0pOyAvLyBtYWtlIHN1cmUgaXQncyBhIERPTSBub2RlIHRvby5cblxuICByZXR1cm4gc2F2ZXI7XG59LFxuICAgIF9zdXBwb3J0czNELFxuICAgIF9jcmVhdGVFbGVtZW50ID0gZnVuY3Rpb24gX2NyZWF0ZUVsZW1lbnQodHlwZSwgbnMpIHtcbiAgdmFyIGUgPSBfZG9jLmNyZWF0ZUVsZW1lbnROUyA/IF9kb2MuY3JlYXRlRWxlbWVudE5TKChucyB8fCBcImh0dHA6Ly93d3cudzMub3JnLzE5OTkveGh0bWxcIikucmVwbGFjZSgvXmh0dHBzLywgXCJodHRwXCIpLCB0eXBlKSA6IF9kb2MuY3JlYXRlRWxlbWVudCh0eXBlKTsgLy9zb21lIHNlcnZlcnMgc3dhcCBpbiBodHRwcyBmb3IgaHR0cCBpbiB0aGUgbmFtZXNwYWNlIHdoaWNoIGNhbiBicmVhayB0aGluZ3MsIG1ha2luZyBcInN0eWxlXCIgaW5hY2Nlc3NpYmxlLlxuXG4gIHJldHVybiBlICYmIGUuc3R5bGUgPyBlIDogX2RvYy5jcmVhdGVFbGVtZW50KHR5cGUpOyAvL3NvbWUgZW52aXJvbm1lbnRzIHdvbid0IGFsbG93IGFjY2VzcyB0byB0aGUgZWxlbWVudCdzIHN0eWxlIHdoZW4gY3JlYXRlZCB3aXRoIGEgbmFtZXNwYWNlIGluIHdoaWNoIGNhc2Ugd2UgZGVmYXVsdCB0byB0aGUgc3RhbmRhcmQgY3JlYXRlRWxlbWVudCgpIHRvIHdvcmsgYXJvdW5kIHRoZSBpc3N1ZS4gQWxzbyBub3RlIHRoYXQgd2hlbiBHU0FQIGlzIGVtYmVkZGVkIGRpcmVjdGx5IGluc2lkZSBhbiBTVkcgZmlsZSwgY3JlYXRlRWxlbWVudCgpIHdvbid0IGFsbG93IGFjY2VzcyB0byB0aGUgc3R5bGUgb2JqZWN0IGluIEZpcmVmb3ggKHNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMDIxNS1wcm9ibGVtLXVzaW5nLXR3ZWVubWF4LWluLXN0YW5kYWxvbmUtc2VsZi1jb250YWluaW5nLXN2Zy1maWxlLWVyci1jYW5ub3Qtc2V0LXByb3BlcnR5LWNzc3RleHQtb2YtdW5kZWZpbmVkLykuXG59LFxuICAgIF9nZXRDb21wdXRlZFByb3BlcnR5ID0gZnVuY3Rpb24gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSwgc2tpcFByZWZpeEZhbGxiYWNrKSB7XG4gIHZhciBjcyA9IGdldENvbXB1dGVkU3R5bGUodGFyZ2V0KTtcbiAgcmV0dXJuIGNzW3Byb3BlcnR5XSB8fCBjcy5nZXRQcm9wZXJ0eVZhbHVlKHByb3BlcnR5LnJlcGxhY2UoX2NhcHNFeHAsIFwiLSQxXCIpLnRvTG93ZXJDYXNlKCkpIHx8IGNzLmdldFByb3BlcnR5VmFsdWUocHJvcGVydHkpIHx8ICFza2lwUHJlZml4RmFsbGJhY2sgJiYgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfY2hlY2tQcm9wUHJlZml4KHByb3BlcnR5KSB8fCBwcm9wZXJ0eSwgMSkgfHwgXCJcIjsgLy9jc3MgdmFyaWFibGVzIG1heSBub3QgbmVlZCBjYXBzIHN3YXBwZWQgb3V0IGZvciBkYXNoZXMgYW5kIGxvd2VyY2FzZS5cbn0sXG4gICAgX3ByZWZpeGVzID0gXCJPLE1veixtcyxNcyxXZWJraXRcIi5zcGxpdChcIixcIiksXG4gICAgX2NoZWNrUHJvcFByZWZpeCA9IGZ1bmN0aW9uIF9jaGVja1Byb3BQcmVmaXgocHJvcGVydHksIGVsZW1lbnQsIHByZWZlclByZWZpeCkge1xuICB2YXIgZSA9IGVsZW1lbnQgfHwgX3RlbXBEaXYsXG4gICAgICBzID0gZS5zdHlsZSxcbiAgICAgIGkgPSA1O1xuXG4gIGlmIChwcm9wZXJ0eSBpbiBzICYmICFwcmVmZXJQcmVmaXgpIHtcbiAgICByZXR1cm4gcHJvcGVydHk7XG4gIH1cblxuICBwcm9wZXJ0eSA9IHByb3BlcnR5LmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgcHJvcGVydHkuc3Vic3RyKDEpO1xuXG4gIHdoaWxlIChpLS0gJiYgIShfcHJlZml4ZXNbaV0gKyBwcm9wZXJ0eSBpbiBzKSkge31cblxuICByZXR1cm4gaSA8IDAgPyBudWxsIDogKGkgPT09IDMgPyBcIm1zXCIgOiBpID49IDAgPyBfcHJlZml4ZXNbaV0gOiBcIlwiKSArIHByb3BlcnR5O1xufSxcbiAgICBfaW5pdENvcmUgPSBmdW5jdGlvbiBfaW5pdENvcmUoKSB7XG4gIGlmIChfd2luZG93RXhpc3RzKCkgJiYgd2luZG93LmRvY3VtZW50KSB7XG4gICAgX3dpbiA9IHdpbmRvdztcbiAgICBfZG9jID0gX3dpbi5kb2N1bWVudDtcbiAgICBfZG9jRWxlbWVudCA9IF9kb2MuZG9jdW1lbnRFbGVtZW50O1xuICAgIF90ZW1wRGl2ID0gX2NyZWF0ZUVsZW1lbnQoXCJkaXZcIikgfHwge1xuICAgICAgc3R5bGU6IHt9XG4gICAgfTtcbiAgICBfdGVtcERpdlN0eWxlciA9IF9jcmVhdGVFbGVtZW50KFwiZGl2XCIpO1xuICAgIF90cmFuc2Zvcm1Qcm9wID0gX2NoZWNrUHJvcFByZWZpeChfdHJhbnNmb3JtUHJvcCk7XG4gICAgX3RyYW5zZm9ybU9yaWdpblByb3AgPSBfdHJhbnNmb3JtUHJvcCArIFwiT3JpZ2luXCI7XG4gICAgX3RlbXBEaXYuc3R5bGUuY3NzVGV4dCA9IFwiYm9yZGVyLXdpZHRoOjA7bGluZS1oZWlnaHQ6MDtwb3NpdGlvbjphYnNvbHV0ZTtwYWRkaW5nOjBcIjsgLy9tYWtlIHN1cmUgdG8gb3ZlcnJpZGUgY2VydGFpbiBwcm9wZXJ0aWVzIHRoYXQgbWF5IGNvbnRhbWluYXRlIG1lYXN1cmVtZW50cywgaW4gY2FzZSB0aGUgdXNlciBoYXMgb3ZlcnJlYWNoaW5nIHN0eWxlIHNoZWV0cy5cblxuICAgIF9zdXBwb3J0czNEID0gISFfY2hlY2tQcm9wUHJlZml4KFwicGVyc3BlY3RpdmVcIik7XG4gICAgX3JldmVydGluZyA9IGdzYXAuY29yZS5yZXZlcnRpbmc7XG4gICAgX3BsdWdpbkluaXR0ZWQgPSAxO1xuICB9XG59LFxuICAgIF9nZXRSZXBhcmVudGVkQ2xvbmVCQm94ID0gZnVuY3Rpb24gX2dldFJlcGFyZW50ZWRDbG9uZUJCb3godGFyZ2V0KSB7XG4gIC8vd29ya3MgYXJvdW5kIGlzc3VlcyBpbiBzb21lIGJyb3dzZXJzIChsaWtlIEZpcmVmb3gpIHRoYXQgZG9uJ3QgY29ycmVjdGx5IHJlcG9ydCBnZXRCQm94KCkgb24gU1ZHIGVsZW1lbnRzIGluc2lkZSBhIDxkZWZzPiBlbGVtZW50IGFuZC9vciA8bWFzaz4uIFdlIHRyeSBjcmVhdGluZyBhbiBTVkcsIGFkZGluZyBpdCB0byB0aGUgZG9jdW1lbnRFbGVtZW50IGFuZCB0b3NzIHRoZSBlbGVtZW50IGluIHRoZXJlIHNvIHRoYXQgaXQncyBkZWZpbml0ZWx5IHBhcnQgb2YgdGhlIHJlbmRlcmluZyB0cmVlLCB0aGVuIGdyYWIgdGhlIGJib3ggYW5kIGlmIGl0IHdvcmtzLCB3ZSBhY3R1YWxseSBzd2FwIG91dCB0aGUgb3JpZ2luYWwgZ2V0QkJveCgpIG1ldGhvZCBmb3Igb3VyIG93biB0aGF0IGRvZXMgdGhlc2UgZXh0cmEgc3RlcHMgd2hlbmV2ZXIgZ2V0QkJveCBpcyBuZWVkZWQuIFRoaXMgaGVscHMgZW5zdXJlIHRoYXQgcGVyZm9ybWFuY2UgaXMgb3B0aW1hbCAob25seSBkbyBhbGwgdGhlc2UgZXh0cmEgc3RlcHMgd2hlbiBhYnNvbHV0ZWx5IG5lY2Vzc2FyeS4uLm1vc3QgZWxlbWVudHMgZG9uJ3QgbmVlZCBpdCkuXG4gIHZhciBvd25lciA9IHRhcmdldC5vd25lclNWR0VsZW1lbnQsXG4gICAgICBzdmcgPSBfY3JlYXRlRWxlbWVudChcInN2Z1wiLCBvd25lciAmJiBvd25lci5nZXRBdHRyaWJ1dGUoXCJ4bWxuc1wiKSB8fCBcImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIpLFxuICAgICAgY2xvbmUgPSB0YXJnZXQuY2xvbmVOb2RlKHRydWUpLFxuICAgICAgYmJveDtcblxuICBjbG9uZS5zdHlsZS5kaXNwbGF5ID0gXCJibG9ja1wiO1xuICBzdmcuYXBwZW5kQ2hpbGQoY2xvbmUpO1xuXG4gIF9kb2NFbGVtZW50LmFwcGVuZENoaWxkKHN2Zyk7XG5cbiAgdHJ5IHtcbiAgICBiYm94ID0gY2xvbmUuZ2V0QkJveCgpO1xuICB9IGNhdGNoIChlKSB7fVxuXG4gIHN2Zy5yZW1vdmVDaGlsZChjbG9uZSk7XG5cbiAgX2RvY0VsZW1lbnQucmVtb3ZlQ2hpbGQoc3ZnKTtcblxuICByZXR1cm4gYmJveDtcbn0sXG4gICAgX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyA9IGZ1bmN0aW9uIF9nZXRBdHRyaWJ1dGVGYWxsYmFja3ModGFyZ2V0LCBhdHRyaWJ1dGVzQXJyYXkpIHtcbiAgdmFyIGkgPSBhdHRyaWJ1dGVzQXJyYXkubGVuZ3RoO1xuXG4gIHdoaWxlIChpLS0pIHtcbiAgICBpZiAodGFyZ2V0Lmhhc0F0dHJpYnV0ZShhdHRyaWJ1dGVzQXJyYXlbaV0pKSB7XG4gICAgICByZXR1cm4gdGFyZ2V0LmdldEF0dHJpYnV0ZShhdHRyaWJ1dGVzQXJyYXlbaV0pO1xuICAgIH1cbiAgfVxufSxcbiAgICBfZ2V0QkJveCA9IGZ1bmN0aW9uIF9nZXRCQm94KHRhcmdldCkge1xuICB2YXIgYm91bmRzLCBjbG9uZWQ7XG5cbiAgdHJ5IHtcbiAgICBib3VuZHMgPSB0YXJnZXQuZ2V0QkJveCgpOyAvL0ZpcmVmb3ggdGhyb3dzIGVycm9ycyBpZiB5b3UgdHJ5IGNhbGxpbmcgZ2V0QkJveCgpIG9uIGFuIFNWRyBlbGVtZW50IHRoYXQncyBub3QgcmVuZGVyZWQgKGxpa2UgaW4gYSA8c3ltYm9sPiBvciA8ZGVmcz4pLiBodHRwczovL2J1Z3ppbGxhLm1vemlsbGEub3JnL3Nob3dfYnVnLmNnaT9pZD02MTIxMThcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBib3VuZHMgPSBfZ2V0UmVwYXJlbnRlZENsb25lQkJveCh0YXJnZXQpO1xuICAgIGNsb25lZCA9IDE7XG4gIH1cblxuICBib3VuZHMgJiYgKGJvdW5kcy53aWR0aCB8fCBib3VuZHMuaGVpZ2h0KSB8fCBjbG9uZWQgfHwgKGJvdW5kcyA9IF9nZXRSZXBhcmVudGVkQ2xvbmVCQm94KHRhcmdldCkpOyAvL3NvbWUgYnJvd3NlcnMgKGxpa2UgRmlyZWZveCkgbWlzcmVwb3J0IHRoZSBib3VuZHMgaWYgdGhlIGVsZW1lbnQgaGFzIHplcm8gd2lkdGggYW5kIGhlaWdodCAoaXQganVzdCBhc3N1bWVzIGl0J3MgYXQgeDowLCB5OjApLCB0aHVzIHdlIG5lZWQgdG8gbWFudWFsbHkgZ3JhYiB0aGUgcG9zaXRpb24gaW4gdGhhdCBjYXNlLlxuXG4gIHJldHVybiBib3VuZHMgJiYgIWJvdW5kcy53aWR0aCAmJiAhYm91bmRzLnggJiYgIWJvdW5kcy55ID8ge1xuICAgIHg6ICtfZ2V0QXR0cmlidXRlRmFsbGJhY2tzKHRhcmdldCwgW1wieFwiLCBcImN4XCIsIFwieDFcIl0pIHx8IDAsXG4gICAgeTogK19nZXRBdHRyaWJ1dGVGYWxsYmFja3ModGFyZ2V0LCBbXCJ5XCIsIFwiY3lcIiwgXCJ5MVwiXSkgfHwgMCxcbiAgICB3aWR0aDogMCxcbiAgICBoZWlnaHQ6IDBcbiAgfSA6IGJvdW5kcztcbn0sXG4gICAgX2lzU1ZHID0gZnVuY3Rpb24gX2lzU1ZHKGUpIHtcbiAgcmV0dXJuICEhKGUuZ2V0Q1RNICYmICghZS5wYXJlbnROb2RlIHx8IGUub3duZXJTVkdFbGVtZW50KSAmJiBfZ2V0QkJveChlKSk7XG59LFxuICAgIC8vcmVwb3J0cyBpZiB0aGUgZWxlbWVudCBpcyBhbiBTVkcgb24gd2hpY2ggZ2V0QkJveCgpIGFjdHVhbGx5IHdvcmtzXG5fcmVtb3ZlUHJvcGVydHkgPSBmdW5jdGlvbiBfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSkge1xuICBpZiAocHJvcGVydHkpIHtcbiAgICB2YXIgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICAgIGZpcnN0MkNoYXJzO1xuXG4gICAgaWYgKHByb3BlcnR5IGluIF90cmFuc2Zvcm1Qcm9wcyAmJiBwcm9wZXJ0eSAhPT0gX3RyYW5zZm9ybU9yaWdpblByb3ApIHtcbiAgICAgIHByb3BlcnR5ID0gX3RyYW5zZm9ybVByb3A7XG4gICAgfVxuXG4gICAgaWYgKHN0eWxlLnJlbW92ZVByb3BlcnR5KSB7XG4gICAgICBmaXJzdDJDaGFycyA9IHByb3BlcnR5LnN1YnN0cigwLCAyKTtcblxuICAgICAgaWYgKGZpcnN0MkNoYXJzID09PSBcIm1zXCIgfHwgcHJvcGVydHkuc3Vic3RyKDAsIDYpID09PSBcIndlYmtpdFwiKSB7XG4gICAgICAgIC8vTWljcm9zb2Z0IGFuZCBzb21lIFdlYmtpdCBicm93c2VycyBkb24ndCBjb25mb3JtIHRvIHRoZSBzdGFuZGFyZCBvZiBjYXBpdGFsaXppbmcgdGhlIGZpcnN0IHByZWZpeCBjaGFyYWN0ZXIsIHNvIHdlIGFkanVzdCBzbyB0aGF0IHdoZW4gd2UgcHJlZml4IHRoZSBjYXBzIHdpdGggYSBkYXNoLCBpdCdzIGNvcnJlY3QgKG90aGVyd2lzZSBpdCdkIGJlIFwibXMtdHJhbnNmb3JtXCIgaW5zdGVhZCBvZiBcIi1tcy10cmFuc2Zvcm1cIiBmb3IgSUU5LCBmb3IgZXhhbXBsZSlcbiAgICAgICAgcHJvcGVydHkgPSBcIi1cIiArIHByb3BlcnR5O1xuICAgICAgfVxuXG4gICAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShmaXJzdDJDaGFycyA9PT0gXCItLVwiID8gcHJvcGVydHkgOiBwcm9wZXJ0eS5yZXBsYWNlKF9jYXBzRXhwLCBcIi0kMVwiKS50b0xvd2VyQ2FzZSgpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy9ub3RlOiBvbGQgdmVyc2lvbnMgb2YgSUUgdXNlIFwicmVtb3ZlQXR0cmlidXRlKClcIiBpbnN0ZWFkIG9mIFwicmVtb3ZlUHJvcGVydHkoKVwiXG4gICAgICBzdHlsZS5yZW1vdmVBdHRyaWJ1dGUocHJvcGVydHkpO1xuICAgIH1cbiAgfVxufSxcbiAgICBfYWRkTm9uVHdlZW5pbmdQVCA9IGZ1bmN0aW9uIF9hZGROb25Ud2VlbmluZ1BUKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgYmVnaW5uaW5nLCBlbmQsIG9ubHlTZXRBdEVuZCkge1xuICB2YXIgcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDEsIG9ubHlTZXRBdEVuZCA/IF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIDogX3JlbmRlck5vblR3ZWVuaW5nVmFsdWUpO1xuICBwbHVnaW4uX3B0ID0gcHQ7XG4gIHB0LmIgPSBiZWdpbm5pbmc7XG4gIHB0LmUgPSBlbmQ7XG5cbiAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9ub25Db252ZXJ0aWJsZVVuaXRzID0ge1xuICBkZWc6IDEsXG4gIHJhZDogMSxcbiAgdHVybjogMVxufSxcbiAgICBfbm9uU3RhbmRhcmRMYXlvdXRzID0ge1xuICBncmlkOiAxLFxuICBmbGV4OiAxXG59LFxuICAgIC8vdGFrZXMgYSBzaW5nbGUgdmFsdWUgbGlrZSAyMHB4IGFuZCBjb252ZXJ0cyBpdCB0byB0aGUgdW5pdCBzcGVjaWZpZWQsIGxpa2UgXCIlXCIsIHJldHVybmluZyBvbmx5IHRoZSBudW1lcmljIGFtb3VudC5cbl9jb252ZXJ0VG9Vbml0ID0gZnVuY3Rpb24gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIHVuaXQpIHtcbiAgdmFyIGN1clZhbHVlID0gcGFyc2VGbG9hdCh2YWx1ZSkgfHwgMCxcbiAgICAgIGN1clVuaXQgPSAodmFsdWUgKyBcIlwiKS50cmltKCkuc3Vic3RyKChjdXJWYWx1ZSArIFwiXCIpLmxlbmd0aCkgfHwgXCJweFwiLFxuICAgICAgLy8gc29tZSBicm93c2VycyBsZWF2ZSBleHRyYSB3aGl0ZXNwYWNlIGF0IHRoZSBiZWdpbm5pbmcgb2YgQ1NTIHZhcmlhYmxlcywgaGVuY2UgdGhlIG5lZWQgdG8gdHJpbSgpXG4gIHN0eWxlID0gX3RlbXBEaXYuc3R5bGUsXG4gICAgICBob3Jpem9udGFsID0gX2hvcml6b250YWxFeHAudGVzdChwcm9wZXJ0eSksXG4gICAgICBpc1Jvb3RTVkcgPSB0YXJnZXQudGFnTmFtZS50b0xvd2VyQ2FzZSgpID09PSBcInN2Z1wiLFxuICAgICAgbWVhc3VyZVByb3BlcnR5ID0gKGlzUm9vdFNWRyA/IFwiY2xpZW50XCIgOiBcIm9mZnNldFwiKSArIChob3Jpem9udGFsID8gXCJXaWR0aFwiIDogXCJIZWlnaHRcIiksXG4gICAgICBhbW91bnQgPSAxMDAsXG4gICAgICB0b1BpeGVscyA9IHVuaXQgPT09IFwicHhcIixcbiAgICAgIHRvUGVyY2VudCA9IHVuaXQgPT09IFwiJVwiLFxuICAgICAgcHgsXG4gICAgICBwYXJlbnQsXG4gICAgICBjYWNoZSxcbiAgICAgIGlzU1ZHO1xuXG4gIGlmICh1bml0ID09PSBjdXJVbml0IHx8ICFjdXJWYWx1ZSB8fCBfbm9uQ29udmVydGlibGVVbml0c1t1bml0XSB8fCBfbm9uQ29udmVydGlibGVVbml0c1tjdXJVbml0XSkge1xuICAgIHJldHVybiBjdXJWYWx1ZTtcbiAgfVxuXG4gIGN1clVuaXQgIT09IFwicHhcIiAmJiAhdG9QaXhlbHMgJiYgKGN1clZhbHVlID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIFwicHhcIikpO1xuICBpc1NWRyA9IHRhcmdldC5nZXRDVE0gJiYgX2lzU1ZHKHRhcmdldCk7XG5cbiAgaWYgKCh0b1BlcmNlbnQgfHwgY3VyVW5pdCA9PT0gXCIlXCIpICYmIChfdHJhbnNmb3JtUHJvcHNbcHJvcGVydHldIHx8IH5wcm9wZXJ0eS5pbmRleE9mKFwiYWRpdXNcIikpKSB7XG4gICAgcHggPSBpc1NWRyA/IHRhcmdldC5nZXRCQm94KClbaG9yaXpvbnRhbCA/IFwid2lkdGhcIiA6IFwiaGVpZ2h0XCJdIDogdGFyZ2V0W21lYXN1cmVQcm9wZXJ0eV07XG4gICAgcmV0dXJuIF9yb3VuZCh0b1BlcmNlbnQgPyBjdXJWYWx1ZSAvIHB4ICogYW1vdW50IDogY3VyVmFsdWUgLyAxMDAgKiBweCk7XG4gIH1cblxuICBzdHlsZVtob3Jpem9udGFsID8gXCJ3aWR0aFwiIDogXCJoZWlnaHRcIl0gPSBhbW91bnQgKyAodG9QaXhlbHMgPyBjdXJVbml0IDogdW5pdCk7XG4gIHBhcmVudCA9IHVuaXQgIT09IFwicmVtXCIgJiYgfnByb3BlcnR5LmluZGV4T2YoXCJhZGl1c1wiKSB8fCB1bml0ID09PSBcImVtXCIgJiYgdGFyZ2V0LmFwcGVuZENoaWxkICYmICFpc1Jvb3RTVkcgPyB0YXJnZXQgOiB0YXJnZXQucGFyZW50Tm9kZTtcblxuICBpZiAoaXNTVkcpIHtcbiAgICBwYXJlbnQgPSAodGFyZ2V0Lm93bmVyU1ZHRWxlbWVudCB8fCB7fSkucGFyZW50Tm9kZTtcbiAgfVxuXG4gIGlmICghcGFyZW50IHx8IHBhcmVudCA9PT0gX2RvYyB8fCAhcGFyZW50LmFwcGVuZENoaWxkKSB7XG4gICAgcGFyZW50ID0gX2RvYy5ib2R5O1xuICB9XG5cbiAgY2FjaGUgPSBwYXJlbnQuX2dzYXA7XG5cbiAgaWYgKGNhY2hlICYmIHRvUGVyY2VudCAmJiBjYWNoZS53aWR0aCAmJiBob3Jpem9udGFsICYmIGNhY2hlLnRpbWUgPT09IF90aWNrZXIudGltZSAmJiAhY2FjaGUudW5jYWNoZSkge1xuICAgIHJldHVybiBfcm91bmQoY3VyVmFsdWUgLyBjYWNoZS53aWR0aCAqIGFtb3VudCk7XG4gIH0gZWxzZSB7XG4gICAgaWYgKHRvUGVyY2VudCAmJiAocHJvcGVydHkgPT09IFwiaGVpZ2h0XCIgfHwgcHJvcGVydHkgPT09IFwid2lkdGhcIikpIHtcbiAgICAgIC8vIGlmIHdlJ3JlIGRlYWxpbmcgd2l0aCB3aWR0aC9oZWlnaHQgdGhhdCdzIGluc2lkZSBhIGNvbnRhaW5lciB3aXRoIHBhZGRpbmcgYW5kL29yIGl0J3MgYSBmbGV4Ym94L2dyaWQgY29udGFpbmVyLCB3ZSBtdXN0IGFwcGx5IGl0IHRvIHRoZSB0YXJnZXQgaXRzZWxmIHJhdGhlciB0aGFuIHRoZSBfdGVtcERpdiBpbiBvcmRlciB0byBlbnN1cmUgY29tcGxldGUgYWNjdXJhY3ksIGZhY3RvcmluZyBpbiB0aGUgcGFyZW50J3MgcGFkZGluZy5cbiAgICAgIHZhciB2ID0gdGFyZ2V0LnN0eWxlW3Byb3BlcnR5XTtcbiAgICAgIHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0gPSBhbW91bnQgKyB1bml0O1xuICAgICAgcHggPSB0YXJnZXRbbWVhc3VyZVByb3BlcnR5XTtcbiAgICAgIHYgPyB0YXJnZXQuc3R5bGVbcHJvcGVydHldID0gdiA6IF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5KTtcbiAgICB9IGVsc2Uge1xuICAgICAgKHRvUGVyY2VudCB8fCBjdXJVbml0ID09PSBcIiVcIikgJiYgIV9ub25TdGFuZGFyZExheW91dHNbX2dldENvbXB1dGVkUHJvcGVydHkocGFyZW50LCBcImRpc3BsYXlcIildICYmIChzdHlsZS5wb3NpdGlvbiA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgXCJwb3NpdGlvblwiKSk7XG4gICAgICBwYXJlbnQgPT09IHRhcmdldCAmJiAoc3R5bGUucG9zaXRpb24gPSBcInN0YXRpY1wiKTsgLy8gbGlrZSBmb3IgYm9yZGVyUmFkaXVzLCBpZiBpdCdzIGEgJSB3ZSBtdXN0IGhhdmUgaXQgcmVsYXRpdmUgdG8gdGhlIHRhcmdldCBpdHNlbGYgYnV0IHRoYXQgbWF5IG5vdCBoYXZlIHBvc2l0aW9uOiByZWxhdGl2ZSBvciBwb3NpdGlvbjogYWJzb2x1dGUgaW4gd2hpY2ggY2FzZSBpdCdkIGdvIHVwIHRoZSBjaGFpbiB1bnRpbCBpdCBmaW5kcyBpdHMgb2Zmc2V0UGFyZW50IChiYWQpLiBwb3NpdGlvbjogc3RhdGljIHByb3RlY3RzIGFnYWluc3QgdGhhdC5cblxuICAgICAgcGFyZW50LmFwcGVuZENoaWxkKF90ZW1wRGl2KTtcbiAgICAgIHB4ID0gX3RlbXBEaXZbbWVhc3VyZVByb3BlcnR5XTtcbiAgICAgIHBhcmVudC5yZW1vdmVDaGlsZChfdGVtcERpdik7XG4gICAgICBzdHlsZS5wb3NpdGlvbiA9IFwiYWJzb2x1dGVcIjtcbiAgICB9XG5cbiAgICBpZiAoaG9yaXpvbnRhbCAmJiB0b1BlcmNlbnQpIHtcbiAgICAgIGNhY2hlID0gX2dldENhY2hlKHBhcmVudCk7XG4gICAgICBjYWNoZS50aW1lID0gX3RpY2tlci50aW1lO1xuICAgICAgY2FjaGUud2lkdGggPSBwYXJlbnRbbWVhc3VyZVByb3BlcnR5XTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gX3JvdW5kKHRvUGl4ZWxzID8gcHggKiBjdXJWYWx1ZSAvIGFtb3VudCA6IHB4ICYmIGN1clZhbHVlID8gYW1vdW50IC8gcHggKiBjdXJWYWx1ZSA6IDApO1xufSxcbiAgICBfZ2V0ID0gZnVuY3Rpb24gX2dldCh0YXJnZXQsIHByb3BlcnR5LCB1bml0LCB1bmNhY2hlKSB7XG4gIHZhciB2YWx1ZTtcbiAgX3BsdWdpbkluaXR0ZWQgfHwgX2luaXRDb3JlKCk7XG5cbiAgaWYgKHByb3BlcnR5IGluIF9wcm9wZXJ0eUFsaWFzZXMgJiYgcHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICBwcm9wZXJ0eSA9IF9wcm9wZXJ0eUFsaWFzZXNbcHJvcGVydHldO1xuXG4gICAgaWYgKH5wcm9wZXJ0eS5pbmRleE9mKFwiLFwiKSkge1xuICAgICAgcHJvcGVydHkgPSBwcm9wZXJ0eS5zcGxpdChcIixcIilbMF07XG4gICAgfVxuICB9XG5cbiAgaWYgKF90cmFuc2Zvcm1Qcm9wc1twcm9wZXJ0eV0gJiYgcHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICB2YWx1ZSA9IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHVuY2FjaGUpO1xuICAgIHZhbHVlID0gcHJvcGVydHkgIT09IFwidHJhbnNmb3JtT3JpZ2luXCIgPyB2YWx1ZVtwcm9wZXJ0eV0gOiB2YWx1ZS5zdmcgPyB2YWx1ZS5vcmlnaW4gOiBfZmlyc3RUd29Pbmx5KF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgX3RyYW5zZm9ybU9yaWdpblByb3ApKSArIFwiIFwiICsgdmFsdWUuek9yaWdpbiArIFwicHhcIjtcbiAgfSBlbHNlIHtcbiAgICB2YWx1ZSA9IHRhcmdldC5zdHlsZVtwcm9wZXJ0eV07XG5cbiAgICBpZiAoIXZhbHVlIHx8IHZhbHVlID09PSBcImF1dG9cIiB8fCB1bmNhY2hlIHx8IH4odmFsdWUgKyBcIlwiKS5pbmRleE9mKFwiY2FsYyhcIikpIHtcbiAgICAgIHZhbHVlID0gX3NwZWNpYWxQcm9wc1twcm9wZXJ0eV0gJiYgX3NwZWNpYWxQcm9wc1twcm9wZXJ0eV0odGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCkgfHwgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSkgfHwgX2dldFByb3BlcnR5KHRhcmdldCwgcHJvcGVydHkpIHx8IChwcm9wZXJ0eSA9PT0gXCJvcGFjaXR5XCIgPyAxIDogMCk7IC8vIG5vdGU6IHNvbWUgYnJvd3NlcnMsIGxpa2UgRmlyZWZveCwgZG9uJ3QgcmVwb3J0IGJvcmRlclJhZGl1cyBjb3JyZWN0bHkhIEluc3RlYWQsIGl0IG9ubHkgcmVwb3J0cyBldmVyeSBjb3JuZXIgbGlrZSAgYm9yZGVyVG9wTGVmdFJhZGl1c1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB1bml0ICYmICF+KHZhbHVlICsgXCJcIikudHJpbSgpLmluZGV4T2YoXCIgXCIpID8gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIHVuaXQpICsgdW5pdCA6IHZhbHVlO1xufSxcbiAgICBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nID0gZnVuY3Rpb24gX3R3ZWVuQ29tcGxleENTU1N0cmluZyh0YXJnZXQsIHByb3AsIHN0YXJ0LCBlbmQpIHtcbiAgLy8gbm90ZTogd2UgY2FsbCBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nLmNhbGwocGx1Z2luSW5zdGFuY2UuLi4pIHRvIGVuc3VyZSB0aGF0IGl0J3Mgc2NvcGVkIHByb3Blcmx5LiBXZSBtYXkgY2FsbCBpdCBmcm9tIHdpdGhpbiBhIHBsdWdpbiB0b28sIHRodXMgXCJ0aGlzXCIgd291bGQgcmVmZXIgdG8gdGhlIHBsdWdpbi5cbiAgaWYgKCFzdGFydCB8fCBzdGFydCA9PT0gXCJub25lXCIpIHtcbiAgICAvLyBzb21lIGJyb3dzZXJzIGxpa2UgU2FmYXJpIGFjdHVhbGx5IFBSRUZFUiB0aGUgcHJlZml4ZWQgcHJvcGVydHkgYW5kIG1pcy1yZXBvcnQgdGhlIHVucHJlZml4ZWQgdmFsdWUgbGlrZSBjbGlwUGF0aCAoQlVHKS4gSW4gb3RoZXIgd29yZHMsIGV2ZW4gdGhvdWdoIGNsaXBQYXRoIGV4aXN0cyBpbiB0aGUgc3R5bGUgKFwiY2xpcFBhdGhcIiBpbiB0YXJnZXQuc3R5bGUpIGFuZCBpdCdzIHNldCBpbiB0aGUgQ1NTIHByb3Blcmx5IChhbG9uZyB3aXRoIC13ZWJraXQtY2xpcC1wYXRoKSwgU2FmYXJpIHJlcG9ydHMgY2xpcFBhdGggYXMgXCJub25lXCIgd2hlcmVhcyBXZWJraXRDbGlwUGF0aCByZXBvcnRzIGFjY3VyYXRlbHkgbGlrZSBcImVsbGlwc2UoMTAwJSAwJSBhdCA1MCUgMCUpXCIsIHNvIGluIHRoaXMgY2FzZSB3ZSBtdXN0IFNXSVRDSCB0byB1c2luZyB0aGUgcHJlZml4ZWQgcHJvcGVydHkgaW5zdGVhZC4gU2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzE4MzEwLWNsaXBwYXRoLWRvZXNudC13b3JrLW9uLWlvcy9cbiAgICB2YXIgcCA9IF9jaGVja1Byb3BQcmVmaXgocHJvcCwgdGFyZ2V0LCAxKSxcbiAgICAgICAgcyA9IHAgJiYgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwLCAxKTtcblxuICAgIGlmIChzICYmIHMgIT09IHN0YXJ0KSB7XG4gICAgICBwcm9wID0gcDtcbiAgICAgIHN0YXJ0ID0gcztcbiAgICB9IGVsc2UgaWYgKHByb3AgPT09IFwiYm9yZGVyQ29sb3JcIikge1xuICAgICAgc3RhcnQgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIFwiYm9yZGVyVG9wQ29sb3JcIik7IC8vIEZpcmVmb3ggYnVnOiBhbHdheXMgcmVwb3J0cyBcImJvcmRlckNvbG9yXCIgYXMgXCJcIiwgc28gd2UgbXVzdCBmYWxsIGJhY2sgdG8gYm9yZGVyVG9wQ29sb3IuIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yNDU4My1ob3ctdG8tcmV0dXJuLWNvbG9ycy10aGF0LWktaGFkLWFmdGVyLXJldmVyc2UvXG4gICAgfVxuICB9XG5cbiAgdmFyIHB0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgdGFyZ2V0LnN0eWxlLCBwcm9wLCAwLCAxLCBfcmVuZGVyQ29tcGxleFN0cmluZyksXG4gICAgICBpbmRleCA9IDAsXG4gICAgICBtYXRjaEluZGV4ID0gMCxcbiAgICAgIGEsXG4gICAgICByZXN1bHQsXG4gICAgICBzdGFydFZhbHVlcyxcbiAgICAgIHN0YXJ0TnVtLFxuICAgICAgY29sb3IsXG4gICAgICBzdGFydFZhbHVlLFxuICAgICAgZW5kVmFsdWUsXG4gICAgICBlbmROdW0sXG4gICAgICBjaHVuayxcbiAgICAgIGVuZFVuaXQsXG4gICAgICBzdGFydFVuaXQsXG4gICAgICBlbmRWYWx1ZXM7XG4gIHB0LmIgPSBzdGFydDtcbiAgcHQuZSA9IGVuZDtcbiAgc3RhcnQgKz0gXCJcIjsgLy8gZW5zdXJlIHZhbHVlcyBhcmUgc3RyaW5nc1xuXG4gIGVuZCArPSBcIlwiO1xuXG4gIGlmIChlbmQuc3Vic3RyaW5nKDAsIDYpID09PSBcInZhcigtLVwiKSB7XG4gICAgZW5kID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBlbmQuc3Vic3RyaW5nKDQsIGVuZC5pbmRleE9mKFwiKVwiKSkpO1xuICB9XG5cbiAgaWYgKGVuZCA9PT0gXCJhdXRvXCIpIHtcbiAgICBzdGFydFZhbHVlID0gdGFyZ2V0LnN0eWxlW3Byb3BdO1xuICAgIHRhcmdldC5zdHlsZVtwcm9wXSA9IGVuZDtcbiAgICBlbmQgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIHByb3ApIHx8IGVuZDtcbiAgICBzdGFydFZhbHVlID8gdGFyZ2V0LnN0eWxlW3Byb3BdID0gc3RhcnRWYWx1ZSA6IF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3ApO1xuICB9XG5cbiAgYSA9IFtzdGFydCwgZW5kXTtcblxuICBfY29sb3JTdHJpbmdGaWx0ZXIoYSk7IC8vIHBhc3MgYW4gYXJyYXkgd2l0aCB0aGUgc3RhcnRpbmcgYW5kIGVuZGluZyB2YWx1ZXMgYW5kIGxldCB0aGUgZmlsdGVyIGRvIHdoYXRldmVyIGl0IG5lZWRzIHRvIHRoZSB2YWx1ZXMuIElmIGNvbG9ycyBhcmUgZm91bmQsIGl0IHJldHVybnMgdHJ1ZSBhbmQgdGhlbiB3ZSBtdXN0IG1hdGNoIHdoZXJlIHRoZSBjb2xvciBzaG93cyB1cCBvcmRlci13aXNlIGJlY2F1c2UgZm9yIHRoaW5ncyBsaWtlIGJveFNoYWRvdywgc29tZXRpbWVzIHRoZSBicm93c2VyIHByb3ZpZGVzIHRoZSBjb21wdXRlZCB2YWx1ZXMgd2l0aCB0aGUgY29sb3IgRklSU1QsIGJ1dCB0aGUgdXNlciBwcm92aWRlcyBpdCB3aXRoIHRoZSBjb2xvciBMQVNULCBzbyBmbGlwIHRoZW0gaWYgbmVjZXNzYXJ5LiBTYW1lIGZvciBkcm9wLXNoYWRvdygpLlxuXG5cbiAgc3RhcnQgPSBhWzBdO1xuICBlbmQgPSBhWzFdO1xuICBzdGFydFZhbHVlcyA9IHN0YXJ0Lm1hdGNoKF9udW1XaXRoVW5pdEV4cCkgfHwgW107XG4gIGVuZFZhbHVlcyA9IGVuZC5tYXRjaChfbnVtV2l0aFVuaXRFeHApIHx8IFtdO1xuXG4gIGlmIChlbmRWYWx1ZXMubGVuZ3RoKSB7XG4gICAgd2hpbGUgKHJlc3VsdCA9IF9udW1XaXRoVW5pdEV4cC5leGVjKGVuZCkpIHtcbiAgICAgIGVuZFZhbHVlID0gcmVzdWx0WzBdO1xuICAgICAgY2h1bmsgPSBlbmQuc3Vic3RyaW5nKGluZGV4LCByZXN1bHQuaW5kZXgpO1xuXG4gICAgICBpZiAoY29sb3IpIHtcbiAgICAgICAgY29sb3IgPSAoY29sb3IgKyAxKSAlIDU7XG4gICAgICB9IGVsc2UgaWYgKGNodW5rLnN1YnN0cigtNSkgPT09IFwicmdiYShcIiB8fCBjaHVuay5zdWJzdHIoLTUpID09PSBcImhzbGEoXCIpIHtcbiAgICAgICAgY29sb3IgPSAxO1xuICAgICAgfVxuXG4gICAgICBpZiAoZW5kVmFsdWUgIT09IChzdGFydFZhbHVlID0gc3RhcnRWYWx1ZXNbbWF0Y2hJbmRleCsrXSB8fCBcIlwiKSkge1xuICAgICAgICBzdGFydE51bSA9IHBhcnNlRmxvYXQoc3RhcnRWYWx1ZSkgfHwgMDtcbiAgICAgICAgc3RhcnRVbml0ID0gc3RhcnRWYWx1ZS5zdWJzdHIoKHN0YXJ0TnVtICsgXCJcIikubGVuZ3RoKTtcbiAgICAgICAgZW5kVmFsdWUuY2hhckF0KDEpID09PSBcIj1cIiAmJiAoZW5kVmFsdWUgPSBfcGFyc2VSZWxhdGl2ZShzdGFydE51bSwgZW5kVmFsdWUpICsgc3RhcnRVbml0KTtcbiAgICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICAgIGVuZFVuaXQgPSBlbmRWYWx1ZS5zdWJzdHIoKGVuZE51bSArIFwiXCIpLmxlbmd0aCk7XG4gICAgICAgIGluZGV4ID0gX251bVdpdGhVbml0RXhwLmxhc3RJbmRleCAtIGVuZFVuaXQubGVuZ3RoO1xuXG4gICAgICAgIGlmICghZW5kVW5pdCkge1xuICAgICAgICAgIC8vaWYgc29tZXRoaW5nIGxpa2UgXCJwZXJzcGVjdGl2ZTozMDBcIiBpcyBwYXNzZWQgaW4gYW5kIHdlIG11c3QgYWRkIGEgdW5pdCB0byB0aGUgZW5kXG4gICAgICAgICAgZW5kVW5pdCA9IGVuZFVuaXQgfHwgX2NvbmZpZy51bml0c1twcm9wXSB8fCBzdGFydFVuaXQ7XG5cbiAgICAgICAgICBpZiAoaW5kZXggPT09IGVuZC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGVuZCArPSBlbmRVbml0O1xuICAgICAgICAgICAgcHQuZSArPSBlbmRVbml0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzdGFydFVuaXQgIT09IGVuZFVuaXQpIHtcbiAgICAgICAgICBzdGFydE51bSA9IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcHJvcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgfHwgMDtcbiAgICAgICAgfSAvLyB0aGVzZSBuZXN0ZWQgUHJvcFR3ZWVucyBhcmUgaGFuZGxlZCBpbiBhIHNwZWNpYWwgd2F5IC0gd2UnbGwgbmV2ZXIgYWN0dWFsbHkgY2FsbCBhIHJlbmRlciBvciBzZXR0ZXIgbWV0aG9kIG9uIHRoZW0uIFdlJ2xsIGp1c3QgbG9vcCB0aHJvdWdoIHRoZW0gaW4gdGhlIHBhcmVudCBjb21wbGV4IHN0cmluZyBQcm9wVHdlZW4ncyByZW5kZXIgbWV0aG9kLlxuXG5cbiAgICAgICAgcHQuX3B0ID0ge1xuICAgICAgICAgIF9uZXh0OiBwdC5fcHQsXG4gICAgICAgICAgcDogY2h1bmsgfHwgbWF0Y2hJbmRleCA9PT0gMSA/IGNodW5rIDogXCIsXCIsXG4gICAgICAgICAgLy9ub3RlOiBTVkcgc3BlYyBhbGxvd3Mgb21pc3Npb24gb2YgY29tbWEvc3BhY2Ugd2hlbiBhIG5lZ2F0aXZlIHNpZ24gaXMgd2VkZ2VkIGJldHdlZW4gdHdvIG51bWJlcnMsIGxpa2UgMi41LTUuMyBpbnN0ZWFkIG9mIDIuNSwtNS4zIGJ1dCB3aGVuIHR3ZWVuaW5nLCB0aGUgbmVnYXRpdmUgdmFsdWUgbWF5IHN3aXRjaCB0byBwb3NpdGl2ZSwgc28gd2UgaW5zZXJ0IHRoZSBjb21tYSBqdXN0IGluIGNhc2UuXG4gICAgICAgICAgczogc3RhcnROdW0sXG4gICAgICAgICAgYzogZW5kTnVtIC0gc3RhcnROdW0sXG4gICAgICAgICAgbTogY29sb3IgJiYgY29sb3IgPCA0IHx8IHByb3AgPT09IFwiekluZGV4XCIgPyBNYXRoLnJvdW5kIDogMFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIHB0LmMgPSBpbmRleCA8IGVuZC5sZW5ndGggPyBlbmQuc3Vic3RyaW5nKGluZGV4LCBlbmQubGVuZ3RoKSA6IFwiXCI7IC8vd2UgdXNlIHRoZSBcImNcIiBvZiB0aGUgUHJvcFR3ZWVuIHRvIHN0b3JlIHRoZSBmaW5hbCBwYXJ0IG9mIHRoZSBzdHJpbmcgKGFmdGVyIHRoZSBsYXN0IG51bWJlcilcbiAgfSBlbHNlIHtcbiAgICBwdC5yID0gcHJvcCA9PT0gXCJkaXNwbGF5XCIgJiYgZW5kID09PSBcIm5vbmVcIiA/IF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIDogX3JlbmRlck5vblR3ZWVuaW5nVmFsdWU7XG4gIH1cblxuICBfcmVsRXhwLnRlc3QoZW5kKSAmJiAocHQuZSA9IDApOyAvL2lmIHRoZSBlbmQgc3RyaW5nIGNvbnRhaW5zIHJlbGF0aXZlIHZhbHVlcyBvciBkeW5hbWljIHJhbmRvbSguLi4pIHZhbHVlcywgZGVsZXRlIHRoZSBlbmQgaXQgc28gdGhhdCBvbiB0aGUgZmluYWwgcmVuZGVyIHdlIGRvbid0IGFjdHVhbGx5IHNldCBpdCB0byB0aGUgc3RyaW5nIHdpdGggKz0gb3IgLT0gY2hhcmFjdGVycyAoZm9yY2VzIGl0IHRvIHVzZSB0aGUgY2FsY3VsYXRlZCB2YWx1ZSkuXG5cbiAgdGhpcy5fcHQgPSBwdDsgLy9zdGFydCB0aGUgbGlua2VkIGxpc3Qgd2l0aCB0aGlzIG5ldyBQcm9wVHdlZW4uIFJlbWVtYmVyLCB3ZSBjYWxsIF90d2VlbkNvbXBsZXhDU1NTdHJpbmcuY2FsbChwbHVnaW5JbnN0YW5jZS4uLikgdG8gZW5zdXJlIHRoYXQgaXQncyBzY29wZWQgcHJvcGVybHkuIFdlIG1heSBjYWxsIGl0IGZyb20gd2l0aGluIGFub3RoZXIgcGx1Z2luIHRvbywgdGh1cyBcInRoaXNcIiB3b3VsZCByZWZlciB0byB0aGUgcGx1Z2luLlxuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX2tleXdvcmRUb1BlcmNlbnQgPSB7XG4gIHRvcDogXCIwJVwiLFxuICBib3R0b206IFwiMTAwJVwiLFxuICBsZWZ0OiBcIjAlXCIsXG4gIHJpZ2h0OiBcIjEwMCVcIixcbiAgY2VudGVyOiBcIjUwJVwiXG59LFxuICAgIF9jb252ZXJ0S2V5d29yZHNUb1BlcmNlbnRhZ2VzID0gZnVuY3Rpb24gX2NvbnZlcnRLZXl3b3Jkc1RvUGVyY2VudGFnZXModmFsdWUpIHtcbiAgdmFyIHNwbGl0ID0gdmFsdWUuc3BsaXQoXCIgXCIpLFxuICAgICAgeCA9IHNwbGl0WzBdLFxuICAgICAgeSA9IHNwbGl0WzFdIHx8IFwiNTAlXCI7XG5cbiAgaWYgKHggPT09IFwidG9wXCIgfHwgeCA9PT0gXCJib3R0b21cIiB8fCB5ID09PSBcImxlZnRcIiB8fCB5ID09PSBcInJpZ2h0XCIpIHtcbiAgICAvL3RoZSB1c2VyIHByb3ZpZGVkIHRoZW0gaW4gdGhlIHdyb25nIG9yZGVyLCBzbyBmbGlwIHRoZW1cbiAgICB2YWx1ZSA9IHg7XG4gICAgeCA9IHk7XG4gICAgeSA9IHZhbHVlO1xuICB9XG5cbiAgc3BsaXRbMF0gPSBfa2V5d29yZFRvUGVyY2VudFt4XSB8fCB4O1xuICBzcGxpdFsxXSA9IF9rZXl3b3JkVG9QZXJjZW50W3ldIHx8IHk7XG4gIHJldHVybiBzcGxpdC5qb2luKFwiIFwiKTtcbn0sXG4gICAgX3JlbmRlckNsZWFyUHJvcHMgPSBmdW5jdGlvbiBfcmVuZGVyQ2xlYXJQcm9wcyhyYXRpbywgZGF0YSkge1xuICBpZiAoZGF0YS50d2VlbiAmJiBkYXRhLnR3ZWVuLl90aW1lID09PSBkYXRhLnR3ZWVuLl9kdXIpIHtcbiAgICB2YXIgdGFyZ2V0ID0gZGF0YS50LFxuICAgICAgICBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgICAgcHJvcHMgPSBkYXRhLnUsXG4gICAgICAgIGNhY2hlID0gdGFyZ2V0Ll9nc2FwLFxuICAgICAgICBwcm9wLFxuICAgICAgICBjbGVhclRyYW5zZm9ybXMsXG4gICAgICAgIGk7XG5cbiAgICBpZiAocHJvcHMgPT09IFwiYWxsXCIgfHwgcHJvcHMgPT09IHRydWUpIHtcbiAgICAgIHN0eWxlLmNzc1RleHQgPSBcIlwiO1xuICAgICAgY2xlYXJUcmFuc2Zvcm1zID0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgcHJvcHMgPSBwcm9wcy5zcGxpdChcIixcIik7XG4gICAgICBpID0gcHJvcHMubGVuZ3RoO1xuXG4gICAgICB3aGlsZSAoLS1pID4gLTEpIHtcbiAgICAgICAgcHJvcCA9IHByb3BzW2ldO1xuXG4gICAgICAgIGlmIChfdHJhbnNmb3JtUHJvcHNbcHJvcF0pIHtcbiAgICAgICAgICBjbGVhclRyYW5zZm9ybXMgPSAxO1xuICAgICAgICAgIHByb3AgPSBwcm9wID09PSBcInRyYW5zZm9ybU9yaWdpblwiID8gX3RyYW5zZm9ybU9yaWdpblByb3AgOiBfdHJhbnNmb3JtUHJvcDtcbiAgICAgICAgfVxuXG4gICAgICAgIF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3ApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbGVhclRyYW5zZm9ybXMpIHtcbiAgICAgIF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIF90cmFuc2Zvcm1Qcm9wKTtcblxuICAgICAgaWYgKGNhY2hlKSB7XG4gICAgICAgIGNhY2hlLnN2ZyAmJiB0YXJnZXQucmVtb3ZlQXR0cmlidXRlKFwidHJhbnNmb3JtXCIpO1xuICAgICAgICBzdHlsZS5zY2FsZSA9IHN0eWxlLnJvdGF0ZSA9IHN0eWxlLnRyYW5zbGF0ZSA9IFwibm9uZVwiO1xuXG4gICAgICAgIF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIDEpOyAvLyBmb3JjZSBhbGwgdGhlIGNhY2hlZCB2YWx1ZXMgYmFjayB0byBcIm5vcm1hbFwiL2lkZW50aXR5LCBvdGhlcndpc2UgaWYgdGhlcmUncyBhbm90aGVyIHR3ZWVuIHRoYXQncyBhbHJlYWR5IHNldCB0byByZW5kZXIgdHJhbnNmb3JtcyBvbiB0aGlzIGVsZW1lbnQsIGl0IGNvdWxkIGRpc3BsYXkgdGhlIHdyb25nIHZhbHVlcy5cblxuXG4gICAgICAgIGNhY2hlLnVuY2FjaGUgPSAxO1xuXG4gICAgICAgIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMoc3R5bGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufSxcbiAgICAvLyBub3RlOiBzcGVjaWFsUHJvcHMgc2hvdWxkIHJldHVybiAxIGlmIChhbmQgb25seSBpZikgdGhleSBoYXZlIGEgbm9uLXplcm8gcHJpb3JpdHkuIEl0IGluZGljYXRlcyB3ZSBuZWVkIHRvIHNvcnQgdGhlIGxpbmtlZCBsaXN0LlxuX3NwZWNpYWxQcm9wcyA9IHtcbiAgY2xlYXJQcm9wczogZnVuY3Rpb24gY2xlYXJQcm9wcyhwbHVnaW4sIHRhcmdldCwgcHJvcGVydHksIGVuZFZhbHVlLCB0d2Vlbikge1xuICAgIGlmICh0d2Vlbi5kYXRhICE9PSBcImlzRnJvbVN0YXJ0XCIpIHtcbiAgICAgIHZhciBwdCA9IHBsdWdpbi5fcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDAsIF9yZW5kZXJDbGVhclByb3BzKTtcbiAgICAgIHB0LnUgPSBlbmRWYWx1ZTtcbiAgICAgIHB0LnByID0gLTEwO1xuICAgICAgcHQudHdlZW4gPSB0d2VlbjtcblxuICAgICAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICAgICAgcmV0dXJuIDE7XG4gICAgfVxuICB9XG4gIC8qIGNsYXNzTmFtZSBmZWF0dXJlIChhYm91dCAwLjRrYiBnemlwcGVkKS5cbiAgLCBjbGFzc05hbWUocGx1Z2luLCB0YXJnZXQsIHByb3BlcnR5LCBlbmRWYWx1ZSwgdHdlZW4pIHtcbiAgXHRsZXQgX3JlbmRlckNsYXNzTmFtZSA9IChyYXRpbywgZGF0YSkgPT4ge1xuICBcdFx0XHRkYXRhLmNzcy5yZW5kZXIocmF0aW8sIGRhdGEuY3NzKTtcbiAgXHRcdFx0aWYgKCFyYXRpbyB8fCByYXRpbyA9PT0gMSkge1xuICBcdFx0XHRcdGxldCBpbmxpbmUgPSBkYXRhLnJtdixcbiAgXHRcdFx0XHRcdHRhcmdldCA9IGRhdGEudCxcbiAgXHRcdFx0XHRcdHA7XG4gIFx0XHRcdFx0dGFyZ2V0LnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIHJhdGlvID8gZGF0YS5lIDogZGF0YS5iKTtcbiAgXHRcdFx0XHRmb3IgKHAgaW4gaW5saW5lKSB7XG4gIFx0XHRcdFx0XHRfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBwKTtcbiAgXHRcdFx0XHR9XG4gIFx0XHRcdH1cbiAgXHRcdH0sXG4gIFx0XHRfZ2V0QWxsU3R5bGVzID0gKHRhcmdldCkgPT4ge1xuICBcdFx0XHRsZXQgc3R5bGVzID0ge30sXG4gIFx0XHRcdFx0Y29tcHV0ZWQgPSBnZXRDb21wdXRlZFN0eWxlKHRhcmdldCksXG4gIFx0XHRcdFx0cDtcbiAgXHRcdFx0Zm9yIChwIGluIGNvbXB1dGVkKSB7XG4gIFx0XHRcdFx0aWYgKGlzTmFOKHApICYmIHAgIT09IFwiY3NzVGV4dFwiICYmIHAgIT09IFwibGVuZ3RoXCIpIHtcbiAgXHRcdFx0XHRcdHN0eWxlc1twXSA9IGNvbXB1dGVkW3BdO1xuICBcdFx0XHRcdH1cbiAgXHRcdFx0fVxuICBcdFx0XHRfc2V0RGVmYXVsdHMoc3R5bGVzLCBfcGFyc2VUcmFuc2Zvcm0odGFyZ2V0LCAxKSk7XG4gIFx0XHRcdHJldHVybiBzdHlsZXM7XG4gIFx0XHR9LFxuICBcdFx0c3RhcnRDbGFzc0xpc3QgPSB0YXJnZXQuZ2V0QXR0cmlidXRlKFwiY2xhc3NcIiksXG4gIFx0XHRzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgXHRcdGNzc1RleHQgPSBzdHlsZS5jc3NUZXh0LFxuICBcdFx0Y2FjaGUgPSB0YXJnZXQuX2dzYXAsXG4gIFx0XHRjbGFzc1BUID0gY2FjaGUuY2xhc3NQVCxcbiAgXHRcdGlubGluZVRvUmVtb3ZlQXRFbmQgPSB7fSxcbiAgXHRcdGRhdGEgPSB7dDp0YXJnZXQsIHBsdWdpbjpwbHVnaW4sIHJtdjppbmxpbmVUb1JlbW92ZUF0RW5kLCBiOnN0YXJ0Q2xhc3NMaXN0LCBlOihlbmRWYWx1ZS5jaGFyQXQoMSkgIT09IFwiPVwiKSA/IGVuZFZhbHVlIDogc3RhcnRDbGFzc0xpc3QucmVwbGFjZShuZXcgUmVnRXhwKFwiKD86XFxcXHN8XilcIiArIGVuZFZhbHVlLnN1YnN0cigyKSArIFwiKD8hW1xcXFx3LV0pXCIpLCBcIlwiKSArICgoZW5kVmFsdWUuY2hhckF0KDApID09PSBcIitcIikgPyBcIiBcIiArIGVuZFZhbHVlLnN1YnN0cigyKSA6IFwiXCIpfSxcbiAgXHRcdGNoYW5naW5nVmFycyA9IHt9LFxuICBcdFx0c3RhcnRWYXJzID0gX2dldEFsbFN0eWxlcyh0YXJnZXQpLFxuICBcdFx0dHJhbnNmb3JtUmVsYXRlZCA9IC8odHJhbnNmb3JtfHBlcnNwZWN0aXZlKS9pLFxuICBcdFx0ZW5kVmFycywgcDtcbiAgXHRpZiAoY2xhc3NQVCkge1xuICBcdFx0Y2xhc3NQVC5yKDEsIGNsYXNzUFQuZCk7XG4gIFx0XHRfcmVtb3ZlTGlua2VkTGlzdEl0ZW0oY2xhc3NQVC5kLnBsdWdpbiwgY2xhc3NQVCwgXCJfcHRcIik7XG4gIFx0fVxuICBcdHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJjbGFzc1wiLCBkYXRhLmUpO1xuICBcdGVuZFZhcnMgPSBfZ2V0QWxsU3R5bGVzKHRhcmdldCwgdHJ1ZSk7XG4gIFx0dGFyZ2V0LnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIHN0YXJ0Q2xhc3NMaXN0KTtcbiAgXHRmb3IgKHAgaW4gZW5kVmFycykge1xuICBcdFx0aWYgKGVuZFZhcnNbcF0gIT09IHN0YXJ0VmFyc1twXSAmJiAhdHJhbnNmb3JtUmVsYXRlZC50ZXN0KHApKSB7XG4gIFx0XHRcdGNoYW5naW5nVmFyc1twXSA9IGVuZFZhcnNbcF07XG4gIFx0XHRcdGlmICghc3R5bGVbcF0gJiYgc3R5bGVbcF0gIT09IFwiMFwiKSB7XG4gIFx0XHRcdFx0aW5saW5lVG9SZW1vdmVBdEVuZFtwXSA9IDE7XG4gIFx0XHRcdH1cbiAgXHRcdH1cbiAgXHR9XG4gIFx0Y2FjaGUuY2xhc3NQVCA9IHBsdWdpbi5fcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgXCJjbGFzc05hbWVcIiwgMCwgMCwgX3JlbmRlckNsYXNzTmFtZSwgZGF0YSwgMCwgLTExKTtcbiAgXHRpZiAoc3R5bGUuY3NzVGV4dCAhPT0gY3NzVGV4dCkgeyAvL29ubHkgYXBwbHkgaWYgdGhpbmdzIGNoYW5nZS4gT3RoZXJ3aXNlLCBpbiBjYXNlcyBsaWtlIGEgYmFja2dyb3VuZC1pbWFnZSB0aGF0J3MgcHVsbGVkIGR5bmFtaWNhbGx5LCBpdCBjb3VsZCBjYXVzZSBhIHJlZnJlc2guIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMDM2OC1wb3NzaWJsZS1nc2FwLWJ1Zy1zd2l0Y2hpbmctY2xhc3NuYW1lcy1pbi1jaHJvbWUvLlxuICBcdFx0c3R5bGUuY3NzVGV4dCA9IGNzc1RleHQ7IC8vd2UgcmVjb3JkZWQgY3NzVGV4dCBiZWZvcmUgd2Ugc3dhcHBlZCBjbGFzc2VzIGFuZCByYW4gX2dldEFsbFN0eWxlcygpIGJlY2F1c2UgaW4gY2FzZXMgd2hlbiBhIGNsYXNzTmFtZSB0d2VlbiBpcyBvdmVyd3JpdHRlbiwgd2UgcmVtb3ZlIGFsbCB0aGUgcmVsYXRlZCB0d2VlbmluZyBwcm9wZXJ0aWVzIGZyb20gdGhhdCBjbGFzcyBjaGFuZ2UgKG90aGVyd2lzZSBjbGFzcy1zcGVjaWZpYyBzdHVmZiBjYW4ndCBvdmVycmlkZSBwcm9wZXJ0aWVzIHdlJ3ZlIGRpcmVjdGx5IHNldCBvbiB0aGUgdGFyZ2V0J3Mgc3R5bGUgb2JqZWN0IGR1ZSB0byBzcGVjaWZpY2l0eSkuXG4gIFx0fVxuICBcdF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHRydWUpOyAvL3RvIGNsZWFyIHRoZSBjYWNoaW5nIG9mIHRyYW5zZm9ybXNcbiAgXHRkYXRhLmNzcyA9IG5ldyBnc2FwLnBsdWdpbnMuY3NzKCk7XG4gIFx0ZGF0YS5jc3MuaW5pdCh0YXJnZXQsIGNoYW5naW5nVmFycywgdHdlZW4pO1xuICBcdHBsdWdpbi5fcHJvcHMucHVzaCguLi5kYXRhLmNzcy5fcHJvcHMpO1xuICBcdHJldHVybiAxO1xuICB9XG4gICovXG5cbn0sXG5cbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogVFJBTlNGT1JNU1xuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuX2lkZW50aXR5MkRNYXRyaXggPSBbMSwgMCwgMCwgMSwgMCwgMF0sXG4gICAgX3JvdGF0aW9uYWxQcm9wZXJ0aWVzID0ge30sXG4gICAgX2lzTnVsbFRyYW5zZm9ybSA9IGZ1bmN0aW9uIF9pc051bGxUcmFuc2Zvcm0odmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlID09PSBcIm1hdHJpeCgxLCAwLCAwLCAxLCAwLCAwKVwiIHx8IHZhbHVlID09PSBcIm5vbmVcIiB8fCAhdmFsdWU7XG59LFxuICAgIF9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkgPSBmdW5jdGlvbiBfZ2V0Q29tcHV0ZWRUcmFuc2Zvcm1NYXRyaXhBc0FycmF5KHRhcmdldCkge1xuICB2YXIgbWF0cml4U3RyaW5nID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtUHJvcCk7XG5cbiAgcmV0dXJuIF9pc051bGxUcmFuc2Zvcm0obWF0cml4U3RyaW5nKSA/IF9pZGVudGl0eTJETWF0cml4IDogbWF0cml4U3RyaW5nLnN1YnN0cig3KS5tYXRjaChfbnVtRXhwKS5tYXAoX3JvdW5kKTtcbn0sXG4gICAgX2dldE1hdHJpeCA9IGZ1bmN0aW9uIF9nZXRNYXRyaXgodGFyZ2V0LCBmb3JjZTJEKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCB8fCBfZ2V0Q2FjaGUodGFyZ2V0KSxcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgbWF0cml4ID0gX2dldENvbXB1dGVkVHJhbnNmb3JtTWF0cml4QXNBcnJheSh0YXJnZXQpLFxuICAgICAgcGFyZW50LFxuICAgICAgbmV4dFNpYmxpbmcsXG4gICAgICB0ZW1wLFxuICAgICAgYWRkZWRUb0RPTTtcblxuICBpZiAoY2FjaGUuc3ZnICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIikpIHtcbiAgICB0ZW1wID0gdGFyZ2V0LnRyYW5zZm9ybS5iYXNlVmFsLmNvbnNvbGlkYXRlKCkubWF0cml4OyAvL2Vuc3VyZXMgdGhhdCBldmVuIGNvbXBsZXggdmFsdWVzIGxpa2UgXCJ0cmFuc2xhdGUoNTAsNjApIHJvdGF0ZSgxMzUsMCwwKVwiIGFyZSBwYXJzZWQgYmVjYXVzZSBpdCBtYXNoZXMgaXQgaW50byBhIG1hdHJpeC5cblxuICAgIG1hdHJpeCA9IFt0ZW1wLmEsIHRlbXAuYiwgdGVtcC5jLCB0ZW1wLmQsIHRlbXAuZSwgdGVtcC5mXTtcbiAgICByZXR1cm4gbWF0cml4LmpvaW4oXCIsXCIpID09PSBcIjEsMCwwLDEsMCwwXCIgPyBfaWRlbnRpdHkyRE1hdHJpeCA6IG1hdHJpeDtcbiAgfSBlbHNlIGlmIChtYXRyaXggPT09IF9pZGVudGl0eTJETWF0cml4ICYmICF0YXJnZXQub2Zmc2V0UGFyZW50ICYmIHRhcmdldCAhPT0gX2RvY0VsZW1lbnQgJiYgIWNhY2hlLnN2Zykge1xuICAgIC8vbm90ZTogaWYgb2Zmc2V0UGFyZW50IGlzIG51bGwsIHRoYXQgbWVhbnMgdGhlIGVsZW1lbnQgaXNuJ3QgaW4gdGhlIG5vcm1hbCBkb2N1bWVudCBmbG93LCBsaWtlIGlmIGl0IGhhcyBkaXNwbGF5Om5vbmUgb3Igb25lIG9mIGl0cyBhbmNlc3RvcnMgaGFzIGRpc3BsYXk6bm9uZSkuIEZpcmVmb3ggcmV0dXJucyBudWxsIGZvciBnZXRDb21wdXRlZFN0eWxlKCkgaWYgdGhlIGVsZW1lbnQgaXMgaW4gYW4gaWZyYW1lIHRoYXQgaGFzIGRpc3BsYXk6bm9uZS4gaHR0cHM6Ly9idWd6aWxsYS5tb3ppbGxhLm9yZy9zaG93X2J1Zy5jZ2k/aWQ9NTQ4Mzk3XG4gICAgLy9icm93c2VycyBkb24ndCByZXBvcnQgdHJhbnNmb3JtcyBhY2N1cmF0ZWx5IHVubGVzcyB0aGUgZWxlbWVudCBpcyBpbiB0aGUgRE9NIGFuZCBoYXMgYSBkaXNwbGF5IHZhbHVlIHRoYXQncyBub3QgXCJub25lXCIuIEZpcmVmb3ggYW5kIE1pY3Jvc29mdCBicm93c2VycyBoYXZlIGEgcGFydGlhbCBidWcgd2hlcmUgdGhleSdsbCByZXBvcnQgdHJhbnNmb3JtcyBldmVuIGlmIGRpc3BsYXk6bm9uZSBCVVQgbm90IGFueSBwZXJjZW50YWdlLWJhc2VkIHZhbHVlcyBsaWtlIHRyYW5zbGF0ZSgtNTAlLCA4cHgpIHdpbGwgYmUgcmVwb3J0ZWQgYXMgaWYgaXQncyB0cmFuc2xhdGUoMCwgOHB4KS5cbiAgICB0ZW1wID0gc3R5bGUuZGlzcGxheTtcbiAgICBzdHlsZS5kaXNwbGF5ID0gXCJibG9ja1wiO1xuICAgIHBhcmVudCA9IHRhcmdldC5wYXJlbnROb2RlO1xuXG4gICAgaWYgKCFwYXJlbnQgfHwgIXRhcmdldC5vZmZzZXRQYXJlbnQgJiYgIXRhcmdldC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS53aWR0aCkge1xuICAgICAgLy8gbm90ZTogaW4gMy4zLjAgd2Ugc3dpdGNoZWQgdGFyZ2V0Lm9mZnNldFBhcmVudCB0byBfZG9jLmJvZHkuY29udGFpbnModGFyZ2V0KSB0byBhdm9pZCBbc29tZXRpbWVzIHVubmVjZXNzYXJ5XSBNdXRhdGlvbk9ic2VydmVyIGNhbGxzIGJ1dCB0aGF0IHdhc24ndCBhZGVxdWF0ZSBiZWNhdXNlIHRoZXJlIGFyZSBlZGdlIGNhc2VzIHdoZXJlIG5lc3RlZCBwb3NpdGlvbjogZml4ZWQgZWxlbWVudHMgbmVlZCB0byBnZXQgcmVwYXJlbnRlZCB0byBhY2N1cmF0ZWx5IHNlbnNlIHRyYW5zZm9ybXMuIFNlZSBodHRwczovL2dpdGh1Yi5jb20vZ3JlZW5zb2NrL0dTQVAvaXNzdWVzLzM4OCBhbmQgaHR0cHM6Ly9naXRodWIuY29tL2dyZWVuc29jay9HU0FQL2lzc3Vlcy8zNzUuIE5vdGU6IHBvc2l0aW9uOiBmaXhlZCBlbGVtZW50cyByZXBvcnQgYSBudWxsIG9mZnNldFBhcmVudCBidXQgdGhleSBjb3VsZCBhbHNvIGJlIGludmlzaWJsZSBiZWNhdXNlIHRoZXkncmUgaW4gYW4gYW5jZXN0b3Igd2l0aCBkaXNwbGF5OiBub25lLCBzbyB3ZSBjaGVjayBnZXRCb3VuZGluZ0NsaWVudFJlY3QoKS4gV2Ugb25seSB3YW50IHRvIGFsdGVyIHRoZSBET00gaWYgd2UgYWJzb2x1dGVseSBoYXZlIHRvIGJlY2F1c2UgaXQgY2FuIGNhdXNlIGlmcmFtZSBjb250ZW50IHRvIHJlbG9hZCwgbGlrZSBhIFZpbWVvIHZpZGVvLlxuICAgICAgYWRkZWRUb0RPTSA9IDE7IC8vZmxhZ1xuXG4gICAgICBuZXh0U2libGluZyA9IHRhcmdldC5uZXh0RWxlbWVudFNpYmxpbmc7XG5cbiAgICAgIF9kb2NFbGVtZW50LmFwcGVuZENoaWxkKHRhcmdldCk7IC8vd2UgbXVzdCBhZGQgaXQgdG8gdGhlIERPTSBpbiBvcmRlciB0byBnZXQgdmFsdWVzIHByb3Blcmx5XG5cbiAgICB9XG5cbiAgICBtYXRyaXggPSBfZ2V0Q29tcHV0ZWRUcmFuc2Zvcm1NYXRyaXhBc0FycmF5KHRhcmdldCk7XG4gICAgdGVtcCA/IHN0eWxlLmRpc3BsYXkgPSB0ZW1wIDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgXCJkaXNwbGF5XCIpO1xuXG4gICAgaWYgKGFkZGVkVG9ET00pIHtcbiAgICAgIG5leHRTaWJsaW5nID8gcGFyZW50Lmluc2VydEJlZm9yZSh0YXJnZXQsIG5leHRTaWJsaW5nKSA6IHBhcmVudCA/IHBhcmVudC5hcHBlbmRDaGlsZCh0YXJnZXQpIDogX2RvY0VsZW1lbnQucmVtb3ZlQ2hpbGQodGFyZ2V0KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gZm9yY2UyRCAmJiBtYXRyaXgubGVuZ3RoID4gNiA/IFttYXRyaXhbMF0sIG1hdHJpeFsxXSwgbWF0cml4WzRdLCBtYXRyaXhbNV0sIG1hdHJpeFsxMl0sIG1hdHJpeFsxM11dIDogbWF0cml4O1xufSxcbiAgICBfYXBwbHlTVkdPcmlnaW4gPSBmdW5jdGlvbiBfYXBwbHlTVkdPcmlnaW4odGFyZ2V0LCBvcmlnaW4sIG9yaWdpbklzQWJzb2x1dGUsIHNtb290aCwgbWF0cml4QXJyYXksIHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCxcbiAgICAgIG1hdHJpeCA9IG1hdHJpeEFycmF5IHx8IF9nZXRNYXRyaXgodGFyZ2V0LCB0cnVlKSxcbiAgICAgIHhPcmlnaW5PbGQgPSBjYWNoZS54T3JpZ2luIHx8IDAsXG4gICAgICB5T3JpZ2luT2xkID0gY2FjaGUueU9yaWdpbiB8fCAwLFxuICAgICAgeE9mZnNldE9sZCA9IGNhY2hlLnhPZmZzZXQgfHwgMCxcbiAgICAgIHlPZmZzZXRPbGQgPSBjYWNoZS55T2Zmc2V0IHx8IDAsXG4gICAgICBhID0gbWF0cml4WzBdLFxuICAgICAgYiA9IG1hdHJpeFsxXSxcbiAgICAgIGMgPSBtYXRyaXhbMl0sXG4gICAgICBkID0gbWF0cml4WzNdLFxuICAgICAgdHggPSBtYXRyaXhbNF0sXG4gICAgICB0eSA9IG1hdHJpeFs1XSxcbiAgICAgIG9yaWdpblNwbGl0ID0gb3JpZ2luLnNwbGl0KFwiIFwiKSxcbiAgICAgIHhPcmlnaW4gPSBwYXJzZUZsb2F0KG9yaWdpblNwbGl0WzBdKSB8fCAwLFxuICAgICAgeU9yaWdpbiA9IHBhcnNlRmxvYXQob3JpZ2luU3BsaXRbMV0pIHx8IDAsXG4gICAgICBib3VuZHMsXG4gICAgICBkZXRlcm1pbmFudCxcbiAgICAgIHgsXG4gICAgICB5O1xuXG4gIGlmICghb3JpZ2luSXNBYnNvbHV0ZSkge1xuICAgIGJvdW5kcyA9IF9nZXRCQm94KHRhcmdldCk7XG4gICAgeE9yaWdpbiA9IGJvdW5kcy54ICsgKH5vcmlnaW5TcGxpdFswXS5pbmRleE9mKFwiJVwiKSA/IHhPcmlnaW4gLyAxMDAgKiBib3VuZHMud2lkdGggOiB4T3JpZ2luKTtcbiAgICB5T3JpZ2luID0gYm91bmRzLnkgKyAofihvcmlnaW5TcGxpdFsxXSB8fCBvcmlnaW5TcGxpdFswXSkuaW5kZXhPZihcIiVcIikgPyB5T3JpZ2luIC8gMTAwICogYm91bmRzLmhlaWdodCA6IHlPcmlnaW4pOyAvLyBpZiAoIShcInhPcmlnaW5cIiBpbiBjYWNoZSkgJiYgKHhPcmlnaW4gfHwgeU9yaWdpbikpIHsgLy8gYWRkZWQgaW4gMy4xMi4zLCByZXZlcnRlZCBpbiAzLjEyLjQ7IHJlcXVpcmVzIG1vcmUgZXhwbG9yYXRpb25cbiAgICAvLyBcdHhPcmlnaW4gLT0gYm91bmRzLng7XG4gICAgLy8gXHR5T3JpZ2luIC09IGJvdW5kcy55O1xuICAgIC8vIH1cbiAgfSBlbHNlIGlmIChtYXRyaXggIT09IF9pZGVudGl0eTJETWF0cml4ICYmIChkZXRlcm1pbmFudCA9IGEgKiBkIC0gYiAqIGMpKSB7XG4gICAgLy9pZiBpdCdzIHplcm8gKGxpa2UgaWYgc2NhbGVYIGFuZCBzY2FsZVkgYXJlIHplcm8pLCBza2lwIGl0IHRvIGF2b2lkIGVycm9ycyB3aXRoIGRpdmlkaW5nIGJ5IHplcm8uXG4gICAgeCA9IHhPcmlnaW4gKiAoZCAvIGRldGVybWluYW50KSArIHlPcmlnaW4gKiAoLWMgLyBkZXRlcm1pbmFudCkgKyAoYyAqIHR5IC0gZCAqIHR4KSAvIGRldGVybWluYW50O1xuICAgIHkgPSB4T3JpZ2luICogKC1iIC8gZGV0ZXJtaW5hbnQpICsgeU9yaWdpbiAqIChhIC8gZGV0ZXJtaW5hbnQpIC0gKGEgKiB0eSAtIGIgKiB0eCkgLyBkZXRlcm1pbmFudDtcbiAgICB4T3JpZ2luID0geDtcbiAgICB5T3JpZ2luID0geTsgLy8gdGhlb3J5OiB3ZSBvbmx5IGhhZCB0byBkbyB0aGlzIGZvciBzbW9vdGhpbmcgYW5kIGl0IGFzc3VtZXMgdGhhdCB0aGUgcHJldmlvdXMgb25lIHdhcyBub3Qgb3JpZ2luSXNBYnNvbHV0ZS5cbiAgfVxuXG4gIGlmIChzbW9vdGggfHwgc21vb3RoICE9PSBmYWxzZSAmJiBjYWNoZS5zbW9vdGgpIHtcbiAgICB0eCA9IHhPcmlnaW4gLSB4T3JpZ2luT2xkO1xuICAgIHR5ID0geU9yaWdpbiAtIHlPcmlnaW5PbGQ7XG4gICAgY2FjaGUueE9mZnNldCA9IHhPZmZzZXRPbGQgKyAodHggKiBhICsgdHkgKiBjKSAtIHR4O1xuICAgIGNhY2hlLnlPZmZzZXQgPSB5T2Zmc2V0T2xkICsgKHR4ICogYiArIHR5ICogZCkgLSB0eTtcbiAgfSBlbHNlIHtcbiAgICBjYWNoZS54T2Zmc2V0ID0gY2FjaGUueU9mZnNldCA9IDA7XG4gIH1cblxuICBjYWNoZS54T3JpZ2luID0geE9yaWdpbjtcbiAgY2FjaGUueU9yaWdpbiA9IHlPcmlnaW47XG4gIGNhY2hlLnNtb290aCA9ICEhc21vb3RoO1xuICBjYWNoZS5vcmlnaW4gPSBvcmlnaW47XG4gIGNhY2hlLm9yaWdpbklzQWJzb2x1dGUgPSAhIW9yaWdpbklzQWJzb2x1dGU7XG4gIHRhcmdldC5zdHlsZVtfdHJhbnNmb3JtT3JpZ2luUHJvcF0gPSBcIjBweCAwcHhcIjsgLy9vdGhlcndpc2UsIGlmIHNvbWVvbmUgc2V0cyAgYW4gb3JpZ2luIHZpYSBDU1MsIGl0IHdpbGwgbGlrZWx5IGludGVyZmVyZSB3aXRoIHRoZSBTVkcgdHJhbnNmb3JtIGF0dHJpYnV0ZSBvbmVzIChiZWNhdXNlIHJlbWVtYmVyLCB3ZSdyZSBiYWtpbmcgdGhlIG9yaWdpbiBpbnRvIHRoZSBtYXRyaXgoKSB2YWx1ZSkuXG5cbiAgaWYgKHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvKSB7XG4gICAgX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8sIGNhY2hlLCBcInhPcmlnaW5cIiwgeE9yaWdpbk9sZCwgeE9yaWdpbik7XG5cbiAgICBfYWRkTm9uVHdlZW5pbmdQVChwbHVnaW5Ub0FkZFByb3BUd2VlbnNUbywgY2FjaGUsIFwieU9yaWdpblwiLCB5T3JpZ2luT2xkLCB5T3JpZ2luKTtcblxuICAgIF9hZGROb25Ud2VlbmluZ1BUKHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvLCBjYWNoZSwgXCJ4T2Zmc2V0XCIsIHhPZmZzZXRPbGQsIGNhY2hlLnhPZmZzZXQpO1xuXG4gICAgX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8sIGNhY2hlLCBcInlPZmZzZXRcIiwgeU9mZnNldE9sZCwgY2FjaGUueU9mZnNldCk7XG4gIH1cblxuICB0YXJnZXQuc2V0QXR0cmlidXRlKFwiZGF0YS1zdmctb3JpZ2luXCIsIHhPcmlnaW4gKyBcIiBcIiArIHlPcmlnaW4pO1xufSxcbiAgICBfcGFyc2VUcmFuc2Zvcm0gPSBmdW5jdGlvbiBfcGFyc2VUcmFuc2Zvcm0odGFyZ2V0LCB1bmNhY2hlKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCB8fCBuZXcgR1NDYWNoZSh0YXJnZXQpO1xuXG4gIGlmIChcInhcIiBpbiBjYWNoZSAmJiAhdW5jYWNoZSAmJiAhY2FjaGUudW5jYWNoZSkge1xuICAgIHJldHVybiBjYWNoZTtcbiAgfVxuXG4gIHZhciBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgIGludmVydGVkU2NhbGVYID0gY2FjaGUuc2NhbGVYIDwgMCxcbiAgICAgIHB4ID0gXCJweFwiLFxuICAgICAgZGVnID0gXCJkZWdcIixcbiAgICAgIGNzID0gZ2V0Q29tcHV0ZWRTdHlsZSh0YXJnZXQpLFxuICAgICAgb3JpZ2luID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtT3JpZ2luUHJvcCkgfHwgXCIwXCIsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHosXG4gICAgICBzY2FsZVgsXG4gICAgICBzY2FsZVksXG4gICAgICByb3RhdGlvbixcbiAgICAgIHJvdGF0aW9uWCxcbiAgICAgIHJvdGF0aW9uWSxcbiAgICAgIHNrZXdYLFxuICAgICAgc2tld1ksXG4gICAgICBwZXJzcGVjdGl2ZSxcbiAgICAgIHhPcmlnaW4sXG4gICAgICB5T3JpZ2luLFxuICAgICAgbWF0cml4LFxuICAgICAgYW5nbGUsXG4gICAgICBjb3MsXG4gICAgICBzaW4sXG4gICAgICBhLFxuICAgICAgYixcbiAgICAgIGMsXG4gICAgICBkLFxuICAgICAgYTEyLFxuICAgICAgYTIyLFxuICAgICAgdDEsXG4gICAgICB0MixcbiAgICAgIHQzLFxuICAgICAgYTEzLFxuICAgICAgYTIzLFxuICAgICAgYTMzLFxuICAgICAgYTQyLFxuICAgICAgYTQzLFxuICAgICAgYTMyO1xuICB4ID0geSA9IHogPSByb3RhdGlvbiA9IHJvdGF0aW9uWCA9IHJvdGF0aW9uWSA9IHNrZXdYID0gc2tld1kgPSBwZXJzcGVjdGl2ZSA9IDA7XG4gIHNjYWxlWCA9IHNjYWxlWSA9IDE7XG4gIGNhY2hlLnN2ZyA9ICEhKHRhcmdldC5nZXRDVE0gJiYgX2lzU1ZHKHRhcmdldCkpO1xuXG4gIGlmIChjcy50cmFuc2xhdGUpIHtcbiAgICAvLyBhY2NvbW1vZGF0ZSBpbmRlcGVuZGVudCB0cmFuc2Zvcm1zIGJ5IGNvbWJpbmluZyB0aGVtIGludG8gbm9ybWFsIG9uZXMuXG4gICAgaWYgKGNzLnRyYW5zbGF0ZSAhPT0gXCJub25lXCIgfHwgY3Muc2NhbGUgIT09IFwibm9uZVwiIHx8IGNzLnJvdGF0ZSAhPT0gXCJub25lXCIpIHtcbiAgICAgIHN0eWxlW190cmFuc2Zvcm1Qcm9wXSA9IChjcy50cmFuc2xhdGUgIT09IFwibm9uZVwiID8gXCJ0cmFuc2xhdGUzZChcIiArIChjcy50cmFuc2xhdGUgKyBcIiAwIDBcIikuc3BsaXQoXCIgXCIpLnNsaWNlKDAsIDMpLmpvaW4oXCIsIFwiKSArIFwiKSBcIiA6IFwiXCIpICsgKGNzLnJvdGF0ZSAhPT0gXCJub25lXCIgPyBcInJvdGF0ZShcIiArIGNzLnJvdGF0ZSArIFwiKSBcIiA6IFwiXCIpICsgKGNzLnNjYWxlICE9PSBcIm5vbmVcIiA/IFwic2NhbGUoXCIgKyBjcy5zY2FsZS5zcGxpdChcIiBcIikuam9pbihcIixcIikgKyBcIikgXCIgOiBcIlwiKSArIChjc1tfdHJhbnNmb3JtUHJvcF0gIT09IFwibm9uZVwiID8gY3NbX3RyYW5zZm9ybVByb3BdIDogXCJcIik7XG4gICAgfVxuXG4gICAgc3R5bGUuc2NhbGUgPSBzdHlsZS5yb3RhdGUgPSBzdHlsZS50cmFuc2xhdGUgPSBcIm5vbmVcIjtcbiAgfVxuXG4gIG1hdHJpeCA9IF9nZXRNYXRyaXgodGFyZ2V0LCBjYWNoZS5zdmcpO1xuXG4gIGlmIChjYWNoZS5zdmcpIHtcbiAgICBpZiAoY2FjaGUudW5jYWNoZSkge1xuICAgICAgLy8gaWYgY2FjaGUudW5jYWNoZSBpcyB0cnVlIChhbmQgbWF5YmUgaWYgb3JpZ2luIGlzIDAsMCksIHdlIG5lZWQgdG8gc2V0IGVsZW1lbnQuc3R5bGUudHJhbnNmb3JtT3JpZ2luID0gKGNhY2hlLnhPcmlnaW4gLSBiYm94LngpICsgXCJweCBcIiArIChjYWNoZS55T3JpZ2luIC0gYmJveC55KSArIFwicHhcIi4gUHJldmlvdXNseSB3ZSBsZXQgdGhlIGRhdGEtc3ZnLW9yaWdpbiBzdGF5IGluc3RlYWQsIGJ1dCB3aGVuIGludHJvZHVjaW5nIHJldmVydCgpLCBpdCBjb21wbGljYXRlZCB0aGluZ3MuXG4gICAgICB0MiA9IHRhcmdldC5nZXRCQm94KCk7XG4gICAgICBvcmlnaW4gPSBjYWNoZS54T3JpZ2luIC0gdDIueCArIFwicHggXCIgKyAoY2FjaGUueU9yaWdpbiAtIHQyLnkpICsgXCJweFwiO1xuICAgICAgdDEgPSBcIlwiO1xuICAgIH0gZWxzZSB7XG4gICAgICB0MSA9ICF1bmNhY2hlICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJkYXRhLXN2Zy1vcmlnaW5cIik7IC8vICBSZW1lbWJlciwgdG8gd29yayBhcm91bmQgYnJvd3NlciBpbmNvbnNpc3RlbmNpZXMgd2UgYWx3YXlzIGZvcmNlIFNWRyBlbGVtZW50cycgdHJhbnNmb3JtT3JpZ2luIHRvIDAsMCBhbmQgb2Zmc2V0IHRoZSB0cmFuc2xhdGlvbiBhY2NvcmRpbmdseS5cbiAgICB9XG5cbiAgICBfYXBwbHlTVkdPcmlnaW4odGFyZ2V0LCB0MSB8fCBvcmlnaW4sICEhdDEgfHwgY2FjaGUub3JpZ2luSXNBYnNvbHV0ZSwgY2FjaGUuc21vb3RoICE9PSBmYWxzZSwgbWF0cml4KTtcbiAgfVxuXG4gIHhPcmlnaW4gPSBjYWNoZS54T3JpZ2luIHx8IDA7XG4gIHlPcmlnaW4gPSBjYWNoZS55T3JpZ2luIHx8IDA7XG5cbiAgaWYgKG1hdHJpeCAhPT0gX2lkZW50aXR5MkRNYXRyaXgpIHtcbiAgICBhID0gbWF0cml4WzBdOyAvL2ExMVxuXG4gICAgYiA9IG1hdHJpeFsxXTsgLy9hMjFcblxuICAgIGMgPSBtYXRyaXhbMl07IC8vYTMxXG5cbiAgICBkID0gbWF0cml4WzNdOyAvL2E0MVxuXG4gICAgeCA9IGExMiA9IG1hdHJpeFs0XTtcbiAgICB5ID0gYTIyID0gbWF0cml4WzVdOyAvLzJEIG1hdHJpeFxuXG4gICAgaWYgKG1hdHJpeC5sZW5ndGggPT09IDYpIHtcbiAgICAgIHNjYWxlWCA9IE1hdGguc3FydChhICogYSArIGIgKiBiKTtcbiAgICAgIHNjYWxlWSA9IE1hdGguc3FydChkICogZCArIGMgKiBjKTtcbiAgICAgIHJvdGF0aW9uID0gYSB8fCBiID8gX2F0YW4yKGIsIGEpICogX1JBRDJERUcgOiAwOyAvL25vdGU6IGlmIHNjYWxlWCBpcyAwLCB3ZSBjYW5ub3QgYWNjdXJhdGVseSBtZWFzdXJlIHJvdGF0aW9uLiBTYW1lIGZvciBza2V3WCB3aXRoIGEgc2NhbGVZIG9mIDAuIFRoZXJlZm9yZSwgd2UgZGVmYXVsdCB0byB0aGUgcHJldmlvdXNseSByZWNvcmRlZCB2YWx1ZSAob3IgemVybyBpZiB0aGF0IGRvZXNuJ3QgZXhpc3QpLlxuXG4gICAgICBza2V3WCA9IGMgfHwgZCA/IF9hdGFuMihjLCBkKSAqIF9SQUQyREVHICsgcm90YXRpb24gOiAwO1xuICAgICAgc2tld1ggJiYgKHNjYWxlWSAqPSBNYXRoLmFicyhNYXRoLmNvcyhza2V3WCAqIF9ERUcyUkFEKSkpO1xuXG4gICAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICAgIHggLT0geE9yaWdpbiAtICh4T3JpZ2luICogYSArIHlPcmlnaW4gKiBjKTtcbiAgICAgICAgeSAtPSB5T3JpZ2luIC0gKHhPcmlnaW4gKiBiICsgeU9yaWdpbiAqIGQpO1xuICAgICAgfSAvLzNEIG1hdHJpeFxuXG4gICAgfSBlbHNlIHtcbiAgICAgIGEzMiA9IG1hdHJpeFs2XTtcbiAgICAgIGE0MiA9IG1hdHJpeFs3XTtcbiAgICAgIGExMyA9IG1hdHJpeFs4XTtcbiAgICAgIGEyMyA9IG1hdHJpeFs5XTtcbiAgICAgIGEzMyA9IG1hdHJpeFsxMF07XG4gICAgICBhNDMgPSBtYXRyaXhbMTFdO1xuICAgICAgeCA9IG1hdHJpeFsxMl07XG4gICAgICB5ID0gbWF0cml4WzEzXTtcbiAgICAgIHogPSBtYXRyaXhbMTRdO1xuICAgICAgYW5nbGUgPSBfYXRhbjIoYTMyLCBhMzMpO1xuICAgICAgcm90YXRpb25YID0gYW5nbGUgKiBfUkFEMkRFRzsgLy9yb3RhdGlvblhcblxuICAgICAgaWYgKGFuZ2xlKSB7XG4gICAgICAgIGNvcyA9IE1hdGguY29zKC1hbmdsZSk7XG4gICAgICAgIHNpbiA9IE1hdGguc2luKC1hbmdsZSk7XG4gICAgICAgIHQxID0gYTEyICogY29zICsgYTEzICogc2luO1xuICAgICAgICB0MiA9IGEyMiAqIGNvcyArIGEyMyAqIHNpbjtcbiAgICAgICAgdDMgPSBhMzIgKiBjb3MgKyBhMzMgKiBzaW47XG4gICAgICAgIGExMyA9IGExMiAqIC1zaW4gKyBhMTMgKiBjb3M7XG4gICAgICAgIGEyMyA9IGEyMiAqIC1zaW4gKyBhMjMgKiBjb3M7XG4gICAgICAgIGEzMyA9IGEzMiAqIC1zaW4gKyBhMzMgKiBjb3M7XG4gICAgICAgIGE0MyA9IGE0MiAqIC1zaW4gKyBhNDMgKiBjb3M7XG4gICAgICAgIGExMiA9IHQxO1xuICAgICAgICBhMjIgPSB0MjtcbiAgICAgICAgYTMyID0gdDM7XG4gICAgICB9IC8vcm90YXRpb25ZXG5cblxuICAgICAgYW5nbGUgPSBfYXRhbjIoLWMsIGEzMyk7XG4gICAgICByb3RhdGlvblkgPSBhbmdsZSAqIF9SQUQyREVHO1xuXG4gICAgICBpZiAoYW5nbGUpIHtcbiAgICAgICAgY29zID0gTWF0aC5jb3MoLWFuZ2xlKTtcbiAgICAgICAgc2luID0gTWF0aC5zaW4oLWFuZ2xlKTtcbiAgICAgICAgdDEgPSBhICogY29zIC0gYTEzICogc2luO1xuICAgICAgICB0MiA9IGIgKiBjb3MgLSBhMjMgKiBzaW47XG4gICAgICAgIHQzID0gYyAqIGNvcyAtIGEzMyAqIHNpbjtcbiAgICAgICAgYTQzID0gZCAqIHNpbiArIGE0MyAqIGNvcztcbiAgICAgICAgYSA9IHQxO1xuICAgICAgICBiID0gdDI7XG4gICAgICAgIGMgPSB0MztcbiAgICAgIH0gLy9yb3RhdGlvblpcblxuXG4gICAgICBhbmdsZSA9IF9hdGFuMihiLCBhKTtcbiAgICAgIHJvdGF0aW9uID0gYW5nbGUgKiBfUkFEMkRFRztcblxuICAgICAgaWYgKGFuZ2xlKSB7XG4gICAgICAgIGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgICAgc2luID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgICB0MSA9IGEgKiBjb3MgKyBiICogc2luO1xuICAgICAgICB0MiA9IGExMiAqIGNvcyArIGEyMiAqIHNpbjtcbiAgICAgICAgYiA9IGIgKiBjb3MgLSBhICogc2luO1xuICAgICAgICBhMjIgPSBhMjIgKiBjb3MgLSBhMTIgKiBzaW47XG4gICAgICAgIGEgPSB0MTtcbiAgICAgICAgYTEyID0gdDI7XG4gICAgICB9XG5cbiAgICAgIGlmIChyb3RhdGlvblggJiYgTWF0aC5hYnMocm90YXRpb25YKSArIE1hdGguYWJzKHJvdGF0aW9uKSA+IDM1OS45KSB7XG4gICAgICAgIC8vd2hlbiByb3RhdGlvblkgaXMgc2V0LCBpdCB3aWxsIG9mdGVuIGJlIHBhcnNlZCBhcyAxODAgZGVncmVlcyBkaWZmZXJlbnQgdGhhbiBpdCBzaG91bGQgYmUsIGFuZCByb3RhdGlvblggYW5kIHJvdGF0aW9uIGJvdGggYmVpbmcgMTgwIChpdCBsb29rcyB0aGUgc2FtZSksIHNvIHdlIGFkanVzdCBmb3IgdGhhdCBoZXJlLlxuICAgICAgICByb3RhdGlvblggPSByb3RhdGlvbiA9IDA7XG4gICAgICAgIHJvdGF0aW9uWSA9IDE4MCAtIHJvdGF0aW9uWTtcbiAgICAgIH1cblxuICAgICAgc2NhbGVYID0gX3JvdW5kKE1hdGguc3FydChhICogYSArIGIgKiBiICsgYyAqIGMpKTtcbiAgICAgIHNjYWxlWSA9IF9yb3VuZChNYXRoLnNxcnQoYTIyICogYTIyICsgYTMyICogYTMyKSk7XG4gICAgICBhbmdsZSA9IF9hdGFuMihhMTIsIGEyMik7XG4gICAgICBza2V3WCA9IE1hdGguYWJzKGFuZ2xlKSA+IDAuMDAwMiA/IGFuZ2xlICogX1JBRDJERUcgOiAwO1xuICAgICAgcGVyc3BlY3RpdmUgPSBhNDMgPyAxIC8gKGE0MyA8IDAgPyAtYTQzIDogYTQzKSA6IDA7XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgLy9zZW5zZSBpZiB0aGVyZSBhcmUgQ1NTIHRyYW5zZm9ybXMgYXBwbGllZCBvbiBhbiBTVkcgZWxlbWVudCBpbiB3aGljaCBjYXNlIHdlIG11c3Qgb3ZlcndyaXRlIHRoZW0gd2hlbiByZW5kZXJpbmcuIFRoZSB0cmFuc2Zvcm0gYXR0cmlidXRlIGlzIG1vcmUgcmVsaWFibGUgY3Jvc3MtYnJvd3NlciwgYnV0IHdlIGNhbid0IGp1c3QgcmVtb3ZlIHRoZSBDU1Mgb25lcyBiZWNhdXNlIHRoZXkgbWF5IGJlIGFwcGxpZWQgaW4gYSBDU1MgcnVsZSBzb21ld2hlcmUgKG5vdCBqdXN0IGlubGluZSkuXG4gICAgICB0MSA9IHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIik7XG4gICAgICBjYWNoZS5mb3JjZUNTUyA9IHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIiwgXCJcIikgfHwgIV9pc051bGxUcmFuc2Zvcm0oX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtUHJvcCkpO1xuICAgICAgdDEgJiYgdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCB0MSk7XG4gICAgfVxuICB9XG5cbiAgaWYgKE1hdGguYWJzKHNrZXdYKSA+IDkwICYmIE1hdGguYWJzKHNrZXdYKSA8IDI3MCkge1xuICAgIGlmIChpbnZlcnRlZFNjYWxlWCkge1xuICAgICAgc2NhbGVYICo9IC0xO1xuICAgICAgc2tld1ggKz0gcm90YXRpb24gPD0gMCA/IDE4MCA6IC0xODA7XG4gICAgICByb3RhdGlvbiArPSByb3RhdGlvbiA8PSAwID8gMTgwIDogLTE4MDtcbiAgICB9IGVsc2Uge1xuICAgICAgc2NhbGVZICo9IC0xO1xuICAgICAgc2tld1ggKz0gc2tld1ggPD0gMCA/IDE4MCA6IC0xODA7XG4gICAgfVxuICB9XG5cbiAgdW5jYWNoZSA9IHVuY2FjaGUgfHwgY2FjaGUudW5jYWNoZTtcbiAgY2FjaGUueCA9IHggLSAoKGNhY2hlLnhQZXJjZW50ID0geCAmJiAoIXVuY2FjaGUgJiYgY2FjaGUueFBlcmNlbnQgfHwgKE1hdGgucm91bmQodGFyZ2V0Lm9mZnNldFdpZHRoIC8gMikgPT09IE1hdGgucm91bmQoLXgpID8gLTUwIDogMCkpKSA/IHRhcmdldC5vZmZzZXRXaWR0aCAqIGNhY2hlLnhQZXJjZW50IC8gMTAwIDogMCkgKyBweDtcbiAgY2FjaGUueSA9IHkgLSAoKGNhY2hlLnlQZXJjZW50ID0geSAmJiAoIXVuY2FjaGUgJiYgY2FjaGUueVBlcmNlbnQgfHwgKE1hdGgucm91bmQodGFyZ2V0Lm9mZnNldEhlaWdodCAvIDIpID09PSBNYXRoLnJvdW5kKC15KSA/IC01MCA6IDApKSkgPyB0YXJnZXQub2Zmc2V0SGVpZ2h0ICogY2FjaGUueVBlcmNlbnQgLyAxMDAgOiAwKSArIHB4O1xuICBjYWNoZS56ID0geiArIHB4O1xuICBjYWNoZS5zY2FsZVggPSBfcm91bmQoc2NhbGVYKTtcbiAgY2FjaGUuc2NhbGVZID0gX3JvdW5kKHNjYWxlWSk7XG4gIGNhY2hlLnJvdGF0aW9uID0gX3JvdW5kKHJvdGF0aW9uKSArIGRlZztcbiAgY2FjaGUucm90YXRpb25YID0gX3JvdW5kKHJvdGF0aW9uWCkgKyBkZWc7XG4gIGNhY2hlLnJvdGF0aW9uWSA9IF9yb3VuZChyb3RhdGlvblkpICsgZGVnO1xuICBjYWNoZS5za2V3WCA9IHNrZXdYICsgZGVnO1xuICBjYWNoZS5za2V3WSA9IHNrZXdZICsgZGVnO1xuICBjYWNoZS50cmFuc2Zvcm1QZXJzcGVjdGl2ZSA9IHBlcnNwZWN0aXZlICsgcHg7XG5cbiAgaWYgKGNhY2hlLnpPcmlnaW4gPSBwYXJzZUZsb2F0KG9yaWdpbi5zcGxpdChcIiBcIilbMl0pIHx8ICF1bmNhY2hlICYmIGNhY2hlLnpPcmlnaW4gfHwgMCkge1xuICAgIHN0eWxlW190cmFuc2Zvcm1PcmlnaW5Qcm9wXSA9IF9maXJzdFR3b09ubHkob3JpZ2luKTtcbiAgfVxuXG4gIGNhY2hlLnhPZmZzZXQgPSBjYWNoZS55T2Zmc2V0ID0gMDtcbiAgY2FjaGUuZm9yY2UzRCA9IF9jb25maWcuZm9yY2UzRDtcbiAgY2FjaGUucmVuZGVyVHJhbnNmb3JtID0gY2FjaGUuc3ZnID8gX3JlbmRlclNWR1RyYW5zZm9ybXMgOiBfc3VwcG9ydHMzRCA/IF9yZW5kZXJDU1NUcmFuc2Zvcm1zIDogX3JlbmRlck5vbjNEVHJhbnNmb3JtcztcbiAgY2FjaGUudW5jYWNoZSA9IDA7XG4gIHJldHVybiBjYWNoZTtcbn0sXG4gICAgX2ZpcnN0VHdvT25seSA9IGZ1bmN0aW9uIF9maXJzdFR3b09ubHkodmFsdWUpIHtcbiAgcmV0dXJuICh2YWx1ZSA9IHZhbHVlLnNwbGl0KFwiIFwiKSlbMF0gKyBcIiBcIiArIHZhbHVlWzFdO1xufSxcbiAgICAvL2ZvciBoYW5kbGluZyB0cmFuc2Zvcm1PcmlnaW4gdmFsdWVzLCBzdHJpcHBpbmcgb3V0IHRoZSAzcmQgZGltZW5zaW9uXG5fYWRkUHhUcmFuc2xhdGUgPSBmdW5jdGlvbiBfYWRkUHhUcmFuc2xhdGUodGFyZ2V0LCBzdGFydCwgdmFsdWUpIHtcbiAgdmFyIHVuaXQgPSBnZXRVbml0KHN0YXJ0KTtcbiAgcmV0dXJuIF9yb3VuZChwYXJzZUZsb2F0KHN0YXJ0KSArIHBhcnNlRmxvYXQoX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBcInhcIiwgdmFsdWUgKyBcInB4XCIsIHVuaXQpKSkgKyB1bml0O1xufSxcbiAgICBfcmVuZGVyTm9uM0RUcmFuc2Zvcm1zID0gZnVuY3Rpb24gX3JlbmRlck5vbjNEVHJhbnNmb3JtcyhyYXRpbywgY2FjaGUpIHtcbiAgY2FjaGUueiA9IFwiMHB4XCI7XG4gIGNhY2hlLnJvdGF0aW9uWSA9IGNhY2hlLnJvdGF0aW9uWCA9IFwiMGRlZ1wiO1xuICBjYWNoZS5mb3JjZTNEID0gMDtcblxuICBfcmVuZGVyQ1NTVHJhbnNmb3JtcyhyYXRpbywgY2FjaGUpO1xufSxcbiAgICBfemVyb0RlZyA9IFwiMGRlZ1wiLFxuICAgIF96ZXJvUHggPSBcIjBweFwiLFxuICAgIF9lbmRQYXJlbnRoZXNpcyA9IFwiKSBcIixcbiAgICBfcmVuZGVyQ1NTVHJhbnNmb3JtcyA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSkge1xuICB2YXIgX3JlZiA9IGNhY2hlIHx8IHRoaXMsXG4gICAgICB4UGVyY2VudCA9IF9yZWYueFBlcmNlbnQsXG4gICAgICB5UGVyY2VudCA9IF9yZWYueVBlcmNlbnQsXG4gICAgICB4ID0gX3JlZi54LFxuICAgICAgeSA9IF9yZWYueSxcbiAgICAgIHogPSBfcmVmLnosXG4gICAgICByb3RhdGlvbiA9IF9yZWYucm90YXRpb24sXG4gICAgICByb3RhdGlvblkgPSBfcmVmLnJvdGF0aW9uWSxcbiAgICAgIHJvdGF0aW9uWCA9IF9yZWYucm90YXRpb25YLFxuICAgICAgc2tld1ggPSBfcmVmLnNrZXdYLFxuICAgICAgc2tld1kgPSBfcmVmLnNrZXdZLFxuICAgICAgc2NhbGVYID0gX3JlZi5zY2FsZVgsXG4gICAgICBzY2FsZVkgPSBfcmVmLnNjYWxlWSxcbiAgICAgIHRyYW5zZm9ybVBlcnNwZWN0aXZlID0gX3JlZi50cmFuc2Zvcm1QZXJzcGVjdGl2ZSxcbiAgICAgIGZvcmNlM0QgPSBfcmVmLmZvcmNlM0QsXG4gICAgICB0YXJnZXQgPSBfcmVmLnRhcmdldCxcbiAgICAgIHpPcmlnaW4gPSBfcmVmLnpPcmlnaW4sXG4gICAgICB0cmFuc2Zvcm1zID0gXCJcIixcbiAgICAgIHVzZTNEID0gZm9yY2UzRCA9PT0gXCJhdXRvXCIgJiYgcmF0aW8gJiYgcmF0aW8gIT09IDEgfHwgZm9yY2UzRCA9PT0gdHJ1ZTsgLy8gU2FmYXJpIGhhcyBhIGJ1ZyB0aGF0IGNhdXNlcyBpdCBub3QgdG8gcmVuZGVyIDNEIHRyYW5zZm9ybS1vcmlnaW4gdmFsdWVzIHByb3Blcmx5LCBzbyB3ZSBmb3JjZSB0aGUgeiBvcmlnaW4gdG8gMCwgcmVjb3JkIGl0IGluIHRoZSBjYWNoZSwgYW5kIHRoZW4gZG8gdGhlIG1hdGggaGVyZSB0byBvZmZzZXQgdGhlIHRyYW5zbGF0ZSB2YWx1ZXMgYWNjb3JkaW5nbHkgKGJhc2ljYWxseSBkbyB0aGUgM0QgdHJhbnNmb3JtLW9yaWdpbiBwYXJ0IG1hbnVhbGx5KVxuXG5cbiAgaWYgKHpPcmlnaW4gJiYgKHJvdGF0aW9uWCAhPT0gX3plcm9EZWcgfHwgcm90YXRpb25ZICE9PSBfemVyb0RlZykpIHtcbiAgICB2YXIgYW5nbGUgPSBwYXJzZUZsb2F0KHJvdGF0aW9uWSkgKiBfREVHMlJBRCxcbiAgICAgICAgYTEzID0gTWF0aC5zaW4oYW5nbGUpLFxuICAgICAgICBhMzMgPSBNYXRoLmNvcyhhbmdsZSksXG4gICAgICAgIGNvcztcblxuICAgIGFuZ2xlID0gcGFyc2VGbG9hdChyb3RhdGlvblgpICogX0RFRzJSQUQ7XG4gICAgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIHggPSBfYWRkUHhUcmFuc2xhdGUodGFyZ2V0LCB4LCBhMTMgKiBjb3MgKiAtek9yaWdpbik7XG4gICAgeSA9IF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHksIC1NYXRoLnNpbihhbmdsZSkgKiAtek9yaWdpbik7XG4gICAgeiA9IF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHosIGEzMyAqIGNvcyAqIC16T3JpZ2luICsgek9yaWdpbik7XG4gIH1cblxuICBpZiAodHJhbnNmb3JtUGVyc3BlY3RpdmUgIT09IF96ZXJvUHgpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicGVyc3BlY3RpdmUoXCIgKyB0cmFuc2Zvcm1QZXJzcGVjdGl2ZSArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmICh4UGVyY2VudCB8fCB5UGVyY2VudCkge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJ0cmFuc2xhdGUoXCIgKyB4UGVyY2VudCArIFwiJSwgXCIgKyB5UGVyY2VudCArIFwiJSkgXCI7XG4gIH1cblxuICBpZiAodXNlM0QgfHwgeCAhPT0gX3plcm9QeCB8fCB5ICE9PSBfemVyb1B4IHx8IHogIT09IF96ZXJvUHgpIHtcbiAgICB0cmFuc2Zvcm1zICs9IHogIT09IF96ZXJvUHggfHwgdXNlM0QgPyBcInRyYW5zbGF0ZTNkKFwiICsgeCArIFwiLCBcIiArIHkgKyBcIiwgXCIgKyB6ICsgXCIpIFwiIDogXCJ0cmFuc2xhdGUoXCIgKyB4ICsgXCIsIFwiICsgeSArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmIChyb3RhdGlvbiAhPT0gX3plcm9EZWcpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicm90YXRlKFwiICsgcm90YXRpb24gKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICBpZiAocm90YXRpb25ZICE9PSBfemVyb0RlZykge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJyb3RhdGVZKFwiICsgcm90YXRpb25ZICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHJvdGF0aW9uWCAhPT0gX3plcm9EZWcpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicm90YXRlWChcIiArIHJvdGF0aW9uWCArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmIChza2V3WCAhPT0gX3plcm9EZWcgfHwgc2tld1kgIT09IF96ZXJvRGVnKSB7XG4gICAgdHJhbnNmb3JtcyArPSBcInNrZXcoXCIgKyBza2V3WCArIFwiLCBcIiArIHNrZXdZICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHNjYWxlWCAhPT0gMSB8fCBzY2FsZVkgIT09IDEpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwic2NhbGUoXCIgKyBzY2FsZVggKyBcIiwgXCIgKyBzY2FsZVkgKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICB0YXJnZXQuc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gdHJhbnNmb3JtcyB8fCBcInRyYW5zbGF0ZSgwLCAwKVwiO1xufSxcbiAgICBfcmVuZGVyU1ZHVHJhbnNmb3JtcyA9IGZ1bmN0aW9uIF9yZW5kZXJTVkdUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSkge1xuICB2YXIgX3JlZjIgPSBjYWNoZSB8fCB0aGlzLFxuICAgICAgeFBlcmNlbnQgPSBfcmVmMi54UGVyY2VudCxcbiAgICAgIHlQZXJjZW50ID0gX3JlZjIueVBlcmNlbnQsXG4gICAgICB4ID0gX3JlZjIueCxcbiAgICAgIHkgPSBfcmVmMi55LFxuICAgICAgcm90YXRpb24gPSBfcmVmMi5yb3RhdGlvbixcbiAgICAgIHNrZXdYID0gX3JlZjIuc2tld1gsXG4gICAgICBza2V3WSA9IF9yZWYyLnNrZXdZLFxuICAgICAgc2NhbGVYID0gX3JlZjIuc2NhbGVYLFxuICAgICAgc2NhbGVZID0gX3JlZjIuc2NhbGVZLFxuICAgICAgdGFyZ2V0ID0gX3JlZjIudGFyZ2V0LFxuICAgICAgeE9yaWdpbiA9IF9yZWYyLnhPcmlnaW4sXG4gICAgICB5T3JpZ2luID0gX3JlZjIueU9yaWdpbixcbiAgICAgIHhPZmZzZXQgPSBfcmVmMi54T2Zmc2V0LFxuICAgICAgeU9mZnNldCA9IF9yZWYyLnlPZmZzZXQsXG4gICAgICBmb3JjZUNTUyA9IF9yZWYyLmZvcmNlQ1NTLFxuICAgICAgdHggPSBwYXJzZUZsb2F0KHgpLFxuICAgICAgdHkgPSBwYXJzZUZsb2F0KHkpLFxuICAgICAgYTExLFxuICAgICAgYTIxLFxuICAgICAgYTEyLFxuICAgICAgYTIyLFxuICAgICAgdGVtcDtcblxuICByb3RhdGlvbiA9IHBhcnNlRmxvYXQocm90YXRpb24pO1xuICBza2V3WCA9IHBhcnNlRmxvYXQoc2tld1gpO1xuICBza2V3WSA9IHBhcnNlRmxvYXQoc2tld1kpO1xuXG4gIGlmIChza2V3WSkge1xuICAgIC8vZm9yIHBlcmZvcm1hbmNlIHJlYXNvbnMsIHdlIGNvbWJpbmUgYWxsIHNrZXdpbmcgaW50byB0aGUgc2tld1ggYW5kIHJvdGF0aW9uIHZhbHVlcy4gUmVtZW1iZXIsIGEgc2tld1kgb2YgMTAgZGVncmVlcyBsb29rcyB0aGUgc2FtZSBhcyBhIHJvdGF0aW9uIG9mIDEwIGRlZ3JlZXMgcGx1cyBhIHNrZXdYIG9mIDEwIGRlZ3JlZXMuXG4gICAgc2tld1kgPSBwYXJzZUZsb2F0KHNrZXdZKTtcbiAgICBza2V3WCArPSBza2V3WTtcbiAgICByb3RhdGlvbiArPSBza2V3WTtcbiAgfVxuXG4gIGlmIChyb3RhdGlvbiB8fCBza2V3WCkge1xuICAgIHJvdGF0aW9uICo9IF9ERUcyUkFEO1xuICAgIHNrZXdYICo9IF9ERUcyUkFEO1xuICAgIGExMSA9IE1hdGguY29zKHJvdGF0aW9uKSAqIHNjYWxlWDtcbiAgICBhMjEgPSBNYXRoLnNpbihyb3RhdGlvbikgKiBzY2FsZVg7XG4gICAgYTEyID0gTWF0aC5zaW4ocm90YXRpb24gLSBza2V3WCkgKiAtc2NhbGVZO1xuICAgIGEyMiA9IE1hdGguY29zKHJvdGF0aW9uIC0gc2tld1gpICogc2NhbGVZO1xuXG4gICAgaWYgKHNrZXdYKSB7XG4gICAgICBza2V3WSAqPSBfREVHMlJBRDtcbiAgICAgIHRlbXAgPSBNYXRoLnRhbihza2V3WCAtIHNrZXdZKTtcbiAgICAgIHRlbXAgPSBNYXRoLnNxcnQoMSArIHRlbXAgKiB0ZW1wKTtcbiAgICAgIGExMiAqPSB0ZW1wO1xuICAgICAgYTIyICo9IHRlbXA7XG5cbiAgICAgIGlmIChza2V3WSkge1xuICAgICAgICB0ZW1wID0gTWF0aC50YW4oc2tld1kpO1xuICAgICAgICB0ZW1wID0gTWF0aC5zcXJ0KDEgKyB0ZW1wICogdGVtcCk7XG4gICAgICAgIGExMSAqPSB0ZW1wO1xuICAgICAgICBhMjEgKj0gdGVtcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhMTEgPSBfcm91bmQoYTExKTtcbiAgICBhMjEgPSBfcm91bmQoYTIxKTtcbiAgICBhMTIgPSBfcm91bmQoYTEyKTtcbiAgICBhMjIgPSBfcm91bmQoYTIyKTtcbiAgfSBlbHNlIHtcbiAgICBhMTEgPSBzY2FsZVg7XG4gICAgYTIyID0gc2NhbGVZO1xuICAgIGEyMSA9IGExMiA9IDA7XG4gIH1cblxuICBpZiAodHggJiYgIX4oeCArIFwiXCIpLmluZGV4T2YoXCJweFwiKSB8fCB0eSAmJiAhfih5ICsgXCJcIikuaW5kZXhPZihcInB4XCIpKSB7XG4gICAgdHggPSBfY29udmVydFRvVW5pdCh0YXJnZXQsIFwieFwiLCB4LCBcInB4XCIpO1xuICAgIHR5ID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBcInlcIiwgeSwgXCJweFwiKTtcbiAgfVxuXG4gIGlmICh4T3JpZ2luIHx8IHlPcmlnaW4gfHwgeE9mZnNldCB8fCB5T2Zmc2V0KSB7XG4gICAgdHggPSBfcm91bmQodHggKyB4T3JpZ2luIC0gKHhPcmlnaW4gKiBhMTEgKyB5T3JpZ2luICogYTEyKSArIHhPZmZzZXQpO1xuICAgIHR5ID0gX3JvdW5kKHR5ICsgeU9yaWdpbiAtICh4T3JpZ2luICogYTIxICsgeU9yaWdpbiAqIGEyMikgKyB5T2Zmc2V0KTtcbiAgfVxuXG4gIGlmICh4UGVyY2VudCB8fCB5UGVyY2VudCkge1xuICAgIC8vVGhlIFNWRyBzcGVjIGRvZXNuJ3Qgc3VwcG9ydCBwZXJjZW50YWdlLWJhc2VkIHRyYW5zbGF0aW9uIGluIHRoZSBcInRyYW5zZm9ybVwiIGF0dHJpYnV0ZSwgc28gd2UgbWVyZ2UgaXQgaW50byB0aGUgdHJhbnNsYXRpb24gdG8gc2ltdWxhdGUgaXQuXG4gICAgdGVtcCA9IHRhcmdldC5nZXRCQm94KCk7XG4gICAgdHggPSBfcm91bmQodHggKyB4UGVyY2VudCAvIDEwMCAqIHRlbXAud2lkdGgpO1xuICAgIHR5ID0gX3JvdW5kKHR5ICsgeVBlcmNlbnQgLyAxMDAgKiB0ZW1wLmhlaWdodCk7XG4gIH1cblxuICB0ZW1wID0gXCJtYXRyaXgoXCIgKyBhMTEgKyBcIixcIiArIGEyMSArIFwiLFwiICsgYTEyICsgXCIsXCIgKyBhMjIgKyBcIixcIiArIHR4ICsgXCIsXCIgKyB0eSArIFwiKVwiO1xuICB0YXJnZXQuc2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIsIHRlbXApO1xuICBmb3JjZUNTUyAmJiAodGFyZ2V0LnN0eWxlW190cmFuc2Zvcm1Qcm9wXSA9IHRlbXApOyAvL3NvbWUgYnJvd3NlcnMgcHJpb3JpdGl6ZSBDU1MgdHJhbnNmb3JtcyBvdmVyIHRoZSB0cmFuc2Zvcm0gYXR0cmlidXRlLiBXaGVuIHdlIHNlbnNlIHRoYXQgdGhlIHVzZXIgaGFzIENTUyB0cmFuc2Zvcm1zIGFwcGxpZWQsIHdlIG11c3Qgb3ZlcndyaXRlIHRoZW0gdGhpcyB3YXkgKG90aGVyd2lzZSBzb21lIGJyb3dzZXIgc2ltcGx5IHdvbid0IHJlbmRlciB0aGUgdHJhbnNmb3JtIGF0dHJpYnV0ZSBjaGFuZ2VzISlcbn0sXG4gICAgX2FkZFJvdGF0aW9uYWxQcm9wVHdlZW4gPSBmdW5jdGlvbiBfYWRkUm90YXRpb25hbFByb3BUd2VlbihwbHVnaW4sIHRhcmdldCwgcHJvcGVydHksIHN0YXJ0TnVtLCBlbmRWYWx1ZSkge1xuICB2YXIgY2FwID0gMzYwLFxuICAgICAgaXNTdHJpbmcgPSBfaXNTdHJpbmcoZW5kVmFsdWUpLFxuICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSkgKiAoaXNTdHJpbmcgJiYgfmVuZFZhbHVlLmluZGV4T2YoXCJyYWRcIikgPyBfUkFEMkRFRyA6IDEpLFxuICAgICAgY2hhbmdlID0gZW5kTnVtIC0gc3RhcnROdW0sXG4gICAgICBmaW5hbFZhbHVlID0gc3RhcnROdW0gKyBjaGFuZ2UgKyBcImRlZ1wiLFxuICAgICAgZGlyZWN0aW9uLFxuICAgICAgcHQ7XG5cbiAgaWYgKGlzU3RyaW5nKSB7XG4gICAgZGlyZWN0aW9uID0gZW5kVmFsdWUuc3BsaXQoXCJfXCIpWzFdO1xuXG4gICAgaWYgKGRpcmVjdGlvbiA9PT0gXCJzaG9ydFwiKSB7XG4gICAgICBjaGFuZ2UgJT0gY2FwO1xuXG4gICAgICBpZiAoY2hhbmdlICE9PSBjaGFuZ2UgJSAoY2FwIC8gMikpIHtcbiAgICAgICAgY2hhbmdlICs9IGNoYW5nZSA8IDAgPyBjYXAgOiAtY2FwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkaXJlY3Rpb24gPT09IFwiY3dcIiAmJiBjaGFuZ2UgPCAwKSB7XG4gICAgICBjaGFuZ2UgPSAoY2hhbmdlICsgY2FwICogX2JpZ051bSkgJSBjYXAgLSB+fihjaGFuZ2UgLyBjYXApICogY2FwO1xuICAgIH0gZWxzZSBpZiAoZGlyZWN0aW9uID09PSBcImNjd1wiICYmIGNoYW5nZSA+IDApIHtcbiAgICAgIGNoYW5nZSA9IChjaGFuZ2UgLSBjYXAgKiBfYmlnTnVtKSAlIGNhcCAtIH5+KGNoYW5nZSAvIGNhcCkgKiBjYXA7XG4gICAgfVxuICB9XG5cbiAgcGx1Z2luLl9wdCA9IHB0ID0gbmV3IFByb3BUd2VlbihwbHVnaW4uX3B0LCB0YXJnZXQsIHByb3BlcnR5LCBzdGFydE51bSwgY2hhbmdlLCBfcmVuZGVyUHJvcFdpdGhFbmQpO1xuICBwdC5lID0gZmluYWxWYWx1ZTtcbiAgcHQudSA9IFwiZGVnXCI7XG5cbiAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hc3NpZ24gPSBmdW5jdGlvbiBfYXNzaWduKHRhcmdldCwgc291cmNlKSB7XG4gIC8vIEludGVybmV0IEV4cGxvcmVyIGRvZXNuJ3QgaGF2ZSBPYmplY3QuYXNzaWduKCksIHNvIHdlIHJlY3JlYXRlIGl0IGhlcmUuXG4gIGZvciAodmFyIHAgaW4gc291cmNlKSB7XG4gICAgdGFyZ2V0W3BdID0gc291cmNlW3BdO1xuICB9XG5cbiAgcmV0dXJuIHRhcmdldDtcbn0sXG4gICAgX2FkZFJhd1RyYW5zZm9ybVBUcyA9IGZ1bmN0aW9uIF9hZGRSYXdUcmFuc2Zvcm1QVHMocGx1Z2luLCB0cmFuc2Zvcm1zLCB0YXJnZXQpIHtcbiAgLy9mb3IgaGFuZGxpbmcgY2FzZXMgd2hlcmUgc29tZW9uZSBwYXNzZXMgaW4gYSB3aG9sZSB0cmFuc2Zvcm0gc3RyaW5nLCBsaWtlIHRyYW5zZm9ybTogXCJzY2FsZSgyLCAzKSByb3RhdGUoMjBkZWcpIHRyYW5zbGF0ZVkoMzBlbSlcIlxuICB2YXIgc3RhcnRDYWNoZSA9IF9hc3NpZ24oe30sIHRhcmdldC5fZ3NhcCksXG4gICAgICBleGNsdWRlID0gXCJwZXJzcGVjdGl2ZSxmb3JjZTNELHRyYW5zZm9ybU9yaWdpbixzdmdPcmlnaW5cIixcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgZW5kQ2FjaGUsXG4gICAgICBwLFxuICAgICAgc3RhcnRWYWx1ZSxcbiAgICAgIGVuZFZhbHVlLFxuICAgICAgc3RhcnROdW0sXG4gICAgICBlbmROdW0sXG4gICAgICBzdGFydFVuaXQsXG4gICAgICBlbmRVbml0O1xuXG4gIGlmIChzdGFydENhY2hlLnN2Zykge1xuICAgIHN0YXJ0VmFsdWUgPSB0YXJnZXQuZ2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIpO1xuICAgIHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIiwgXCJcIik7XG4gICAgc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gdHJhbnNmb3JtcztcbiAgICBlbmRDYWNoZSA9IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIDEpO1xuXG4gICAgX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgX3RyYW5zZm9ybVByb3ApO1xuXG4gICAgdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCBzdGFydFZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICBzdGFydFZhbHVlID0gZ2V0Q29tcHV0ZWRTdHlsZSh0YXJnZXQpW190cmFuc2Zvcm1Qcm9wXTtcbiAgICBzdHlsZVtfdHJhbnNmb3JtUHJvcF0gPSB0cmFuc2Zvcm1zO1xuICAgIGVuZENhY2hlID0gX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgMSk7XG4gICAgc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gc3RhcnRWYWx1ZTtcbiAgfVxuXG4gIGZvciAocCBpbiBfdHJhbnNmb3JtUHJvcHMpIHtcbiAgICBzdGFydFZhbHVlID0gc3RhcnRDYWNoZVtwXTtcbiAgICBlbmRWYWx1ZSA9IGVuZENhY2hlW3BdO1xuXG4gICAgaWYgKHN0YXJ0VmFsdWUgIT09IGVuZFZhbHVlICYmIGV4Y2x1ZGUuaW5kZXhPZihwKSA8IDApIHtcbiAgICAgIC8vdHdlZW5pbmcgdG8gbm8gcGVyc3BlY3RpdmUgZ2l2ZXMgdmVyeSB1bmludHVpdGl2ZSByZXN1bHRzIC0ganVzdCBrZWVwIHRoZSBzYW1lIHBlcnNwZWN0aXZlIGluIHRoYXQgY2FzZS5cbiAgICAgIHN0YXJ0VW5pdCA9IGdldFVuaXQoc3RhcnRWYWx1ZSk7XG4gICAgICBlbmRVbml0ID0gZ2V0VW5pdChlbmRWYWx1ZSk7XG4gICAgICBzdGFydE51bSA9IHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCA/IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgOiBwYXJzZUZsb2F0KHN0YXJ0VmFsdWUpO1xuICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICBwbHVnaW4uX3B0ID0gbmV3IFByb3BUd2VlbihwbHVnaW4uX3B0LCBlbmRDYWNoZSwgcCwgc3RhcnROdW0sIGVuZE51bSAtIHN0YXJ0TnVtLCBfcmVuZGVyQ1NTUHJvcCk7XG4gICAgICBwbHVnaW4uX3B0LnUgPSBlbmRVbml0IHx8IDA7XG5cbiAgICAgIHBsdWdpbi5fcHJvcHMucHVzaChwKTtcbiAgICB9XG4gIH1cblxuICBfYXNzaWduKGVuZENhY2hlLCBzdGFydENhY2hlKTtcbn07IC8vIGhhbmRsZSBzcGxpdHRpbmcgYXBhcnQgcGFkZGluZywgbWFyZ2luLCBib3JkZXJXaWR0aCwgYW5kIGJvcmRlclJhZGl1cyBpbnRvIHRoZWlyIDQgY29tcG9uZW50cy4gRmlyZWZveCwgZm9yIGV4YW1wbGUsIHdvbid0IHJlcG9ydCBib3JkZXJSYWRpdXMgY29ycmVjdGx5IC0gaXQgd2lsbCBvbmx5IGRvIGJvcmRlclRvcExlZnRSYWRpdXMgYW5kIHRoZSBvdGhlciBjb3JuZXJzLiBXZSBhbHNvIHdhbnQgdG8gaGFuZGxlIHBhZGRpbmdUb3AsIG1hcmdpbkxlZnQsIGJvcmRlclJpZ2h0V2lkdGgsIGV0Yy5cblxuXG5fZm9yRWFjaE5hbWUoXCJwYWRkaW5nLG1hcmdpbixXaWR0aCxSYWRpdXNcIiwgZnVuY3Rpb24gKG5hbWUsIGluZGV4KSB7XG4gIHZhciB0ID0gXCJUb3BcIixcbiAgICAgIHIgPSBcIlJpZ2h0XCIsXG4gICAgICBiID0gXCJCb3R0b21cIixcbiAgICAgIGwgPSBcIkxlZnRcIixcbiAgICAgIHByb3BzID0gKGluZGV4IDwgMyA/IFt0LCByLCBiLCBsXSA6IFt0ICsgbCwgdCArIHIsIGIgKyByLCBiICsgbF0pLm1hcChmdW5jdGlvbiAoc2lkZSkge1xuICAgIHJldHVybiBpbmRleCA8IDIgPyBuYW1lICsgc2lkZSA6IFwiYm9yZGVyXCIgKyBzaWRlICsgbmFtZTtcbiAgfSk7XG5cbiAgX3NwZWNpYWxQcm9wc1tpbmRleCA+IDEgPyBcImJvcmRlclwiICsgbmFtZSA6IG5hbWVdID0gZnVuY3Rpb24gKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgZW5kVmFsdWUsIHR3ZWVuKSB7XG4gICAgdmFyIGEsIHZhcnM7XG5cbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCA8IDQpIHtcbiAgICAgIC8vIGdldHRlciwgcGFzc2VkIHRhcmdldCwgcHJvcGVydHksIGFuZCB1bml0IChmcm9tIF9nZXQoKSlcbiAgICAgIGEgPSBwcm9wcy5tYXAoZnVuY3Rpb24gKHByb3ApIHtcbiAgICAgICAgcmV0dXJuIF9nZXQocGx1Z2luLCBwcm9wLCBwcm9wZXJ0eSk7XG4gICAgICB9KTtcbiAgICAgIHZhcnMgPSBhLmpvaW4oXCIgXCIpO1xuICAgICAgcmV0dXJuIHZhcnMuc3BsaXQoYVswXSkubGVuZ3RoID09PSA1ID8gYVswXSA6IHZhcnM7XG4gICAgfVxuXG4gICAgYSA9IChlbmRWYWx1ZSArIFwiXCIpLnNwbGl0KFwiIFwiKTtcbiAgICB2YXJzID0ge307XG4gICAgcHJvcHMuZm9yRWFjaChmdW5jdGlvbiAocHJvcCwgaSkge1xuICAgICAgcmV0dXJuIHZhcnNbcHJvcF0gPSBhW2ldID0gYVtpXSB8fCBhWyhpIC0gMSkgLyAyIHwgMF07XG4gICAgfSk7XG4gICAgcGx1Z2luLmluaXQodGFyZ2V0LCB2YXJzLCB0d2Vlbik7XG4gIH07XG59KTtcblxuZXhwb3J0IHZhciBDU1NQbHVnaW4gPSB7XG4gIG5hbWU6IFwiY3NzXCIsXG4gIHJlZ2lzdGVyOiBfaW5pdENvcmUsXG4gIHRhcmdldFRlc3Q6IGZ1bmN0aW9uIHRhcmdldFRlc3QodGFyZ2V0KSB7XG4gICAgcmV0dXJuIHRhcmdldC5zdHlsZSAmJiB0YXJnZXQubm9kZVR5cGU7XG4gIH0sXG4gIGluaXQ6IGZ1bmN0aW9uIGluaXQodGFyZ2V0LCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldHMpIHtcbiAgICB2YXIgcHJvcHMgPSB0aGlzLl9wcm9wcyxcbiAgICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICAgIHN0YXJ0QXQgPSB0d2Vlbi52YXJzLnN0YXJ0QXQsXG4gICAgICAgIHN0YXJ0VmFsdWUsXG4gICAgICAgIGVuZFZhbHVlLFxuICAgICAgICBlbmROdW0sXG4gICAgICAgIHN0YXJ0TnVtLFxuICAgICAgICB0eXBlLFxuICAgICAgICBzcGVjaWFsUHJvcCxcbiAgICAgICAgcCxcbiAgICAgICAgc3RhcnRVbml0LFxuICAgICAgICBlbmRVbml0LFxuICAgICAgICByZWxhdGl2ZSxcbiAgICAgICAgaXNUcmFuc2Zvcm1SZWxhdGVkLFxuICAgICAgICB0cmFuc2Zvcm1Qcm9wVHdlZW4sXG4gICAgICAgIGNhY2hlLFxuICAgICAgICBzbW9vdGgsXG4gICAgICAgIGhhc1ByaW9yaXR5LFxuICAgICAgICBpbmxpbmVQcm9wcyxcbiAgICAgICAgZmluYWxUcmFuc2Zvcm1WYWx1ZTtcbiAgICBfcGx1Z2luSW5pdHRlZCB8fCBfaW5pdENvcmUoKTsgLy8gd2UgbWF5IGNhbGwgaW5pdCgpIG11bHRpcGxlIHRpbWVzIG9uIHRoZSBzYW1lIHBsdWdpbiBpbnN0YW5jZSwgbGlrZSB3aGVuIGFkZGluZyBzcGVjaWFsIHByb3BlcnRpZXMsIHNvIG1ha2Ugc3VyZSB3ZSBkb24ndCBvdmVyd3JpdGUgdGhlIHJldmVydCBkYXRhIG9yIGlubGluZVByb3BzXG5cbiAgICB0aGlzLnN0eWxlcyA9IHRoaXMuc3R5bGVzIHx8IF9nZXRTdHlsZVNhdmVyKHRhcmdldCk7XG4gICAgaW5saW5lUHJvcHMgPSB0aGlzLnN0eWxlcy5wcm9wcztcbiAgICB0aGlzLnR3ZWVuID0gdHdlZW47XG5cbiAgICBmb3IgKHAgaW4gdmFycykge1xuICAgICAgaWYgKHAgPT09IFwiYXV0b1JvdW5kXCIpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGVuZFZhbHVlID0gdmFyc1twXTtcblxuICAgICAgaWYgKF9wbHVnaW5zW3BdICYmIF9jaGVja1BsdWdpbihwLCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykpIHtcbiAgICAgICAgLy8gcGx1Z2luc1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgdHlwZSA9IHR5cGVvZiBlbmRWYWx1ZTtcbiAgICAgIHNwZWNpYWxQcm9wID0gX3NwZWNpYWxQcm9wc1twXTtcblxuICAgICAgaWYgKHR5cGUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgICBlbmRWYWx1ZSA9IGVuZFZhbHVlLmNhbGwodHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpO1xuICAgICAgICB0eXBlID0gdHlwZW9mIGVuZFZhbHVlO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZSA9PT0gXCJzdHJpbmdcIiAmJiB+ZW5kVmFsdWUuaW5kZXhPZihcInJhbmRvbShcIikpIHtcbiAgICAgICAgZW5kVmFsdWUgPSBfcmVwbGFjZVJhbmRvbShlbmRWYWx1ZSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChzcGVjaWFsUHJvcCkge1xuICAgICAgICBzcGVjaWFsUHJvcCh0aGlzLCB0YXJnZXQsIHAsIGVuZFZhbHVlLCB0d2VlbikgJiYgKGhhc1ByaW9yaXR5ID0gMSk7XG4gICAgICB9IGVsc2UgaWYgKHAuc3Vic3RyKDAsIDIpID09PSBcIi0tXCIpIHtcbiAgICAgICAgLy9DU1MgdmFyaWFibGVcbiAgICAgICAgc3RhcnRWYWx1ZSA9IChnZXRDb21wdXRlZFN0eWxlKHRhcmdldCkuZ2V0UHJvcGVydHlWYWx1ZShwKSArIFwiXCIpLnRyaW0oKTtcbiAgICAgICAgZW5kVmFsdWUgKz0gXCJcIjtcbiAgICAgICAgX2NvbG9yRXhwLmxhc3RJbmRleCA9IDA7XG5cbiAgICAgICAgaWYgKCFfY29sb3JFeHAudGVzdChzdGFydFZhbHVlKSkge1xuICAgICAgICAgIC8vIGNvbG9ycyBkb24ndCBoYXZlIHVuaXRzXG4gICAgICAgICAgc3RhcnRVbml0ID0gZ2V0VW5pdChzdGFydFZhbHVlKTtcbiAgICAgICAgICBlbmRVbml0ID0gZ2V0VW5pdChlbmRWYWx1ZSk7XG4gICAgICAgICAgZW5kVW5pdCA/IHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCAmJiAoc3RhcnRWYWx1ZSA9IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgKyBlbmRVbml0KSA6IHN0YXJ0VW5pdCAmJiAoZW5kVmFsdWUgKz0gc3RhcnRVbml0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYWRkKHN0eWxlLCBcInNldFByb3BlcnR5XCIsIHN0YXJ0VmFsdWUsIGVuZFZhbHVlLCBpbmRleCwgdGFyZ2V0cywgMCwgMCwgcCk7XG4gICAgICAgIHByb3BzLnB1c2gocCk7XG4gICAgICAgIGlubGluZVByb3BzLnB1c2gocCwgMCwgc3R5bGVbcF0pO1xuICAgICAgfSBlbHNlIGlmICh0eXBlICE9PSBcInVuZGVmaW5lZFwiKSB7XG4gICAgICAgIGlmIChzdGFydEF0ICYmIHAgaW4gc3RhcnRBdCkge1xuICAgICAgICAgIC8vIGluIGNhc2Ugc29tZW9uZSBoYXJkLWNvZGVzIGEgY29tcGxleCB2YWx1ZSBhcyB0aGUgc3RhcnQsIGxpa2UgdG9wOiBcImNhbGMoMnZoIC8gMilcIi4gV2l0aG91dCB0aGlzLCBpdCdkIHVzZSB0aGUgY29tcHV0ZWQgdmFsdWUgKGFsd2F5cyBpbiBweClcbiAgICAgICAgICBzdGFydFZhbHVlID0gdHlwZW9mIHN0YXJ0QXRbcF0gPT09IFwiZnVuY3Rpb25cIiA/IHN0YXJ0QXRbcF0uY2FsbCh0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykgOiBzdGFydEF0W3BdO1xuICAgICAgICAgIF9pc1N0cmluZyhzdGFydFZhbHVlKSAmJiB+c3RhcnRWYWx1ZS5pbmRleE9mKFwicmFuZG9tKFwiKSAmJiAoc3RhcnRWYWx1ZSA9IF9yZXBsYWNlUmFuZG9tKHN0YXJ0VmFsdWUpKTtcbiAgICAgICAgICBnZXRVbml0KHN0YXJ0VmFsdWUgKyBcIlwiKSB8fCBzdGFydFZhbHVlID09PSBcImF1dG9cIiB8fCAoc3RhcnRWYWx1ZSArPSBfY29uZmlnLnVuaXRzW3BdIHx8IGdldFVuaXQoX2dldCh0YXJnZXQsIHApKSB8fCBcIlwiKTsgLy8gZm9yIGNhc2VzIHdoZW4gc29tZW9uZSBwYXNzZXMgaW4gYSB1bml0bGVzcyB2YWx1ZSBsaWtlIHt4OiAxMDB9OyBpZiB3ZSB0cnkgc2V0dGluZyB0cmFuc2xhdGUoMTAwLCAwcHgpIGl0IHdvbid0IHdvcmsuXG5cbiAgICAgICAgICAoc3RhcnRWYWx1ZSArIFwiXCIpLmNoYXJBdCgxKSA9PT0gXCI9XCIgJiYgKHN0YXJ0VmFsdWUgPSBfZ2V0KHRhcmdldCwgcCkpOyAvLyBjYW4ndCB3b3JrIHdpdGggcmVsYXRpdmUgdmFsdWVzXG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3RhcnRWYWx1ZSA9IF9nZXQodGFyZ2V0LCBwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHN0YXJ0TnVtID0gcGFyc2VGbG9hdChzdGFydFZhbHVlKTtcbiAgICAgICAgcmVsYXRpdmUgPSB0eXBlID09PSBcInN0cmluZ1wiICYmIGVuZFZhbHVlLmNoYXJBdCgxKSA9PT0gXCI9XCIgJiYgZW5kVmFsdWUuc3Vic3RyKDAsIDIpO1xuICAgICAgICByZWxhdGl2ZSAmJiAoZW5kVmFsdWUgPSBlbmRWYWx1ZS5zdWJzdHIoMikpO1xuICAgICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKTtcblxuICAgICAgICBpZiAocCBpbiBfcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgICAgICAgaWYgKHAgPT09IFwiYXV0b0FscGhhXCIpIHtcbiAgICAgICAgICAgIC8vc3BlY2lhbCBjYXNlIHdoZXJlIHdlIGNvbnRyb2wgdGhlIHZpc2liaWxpdHkgYWxvbmcgd2l0aCBvcGFjaXR5LiBXZSBzdGlsbCBhbGxvdyB0aGUgb3BhY2l0eSB2YWx1ZSB0byBwYXNzIHRocm91Z2ggYW5kIGdldCB0d2VlbmVkLlxuICAgICAgICAgICAgaWYgKHN0YXJ0TnVtID09PSAxICYmIF9nZXQodGFyZ2V0LCBcInZpc2liaWxpdHlcIikgPT09IFwiaGlkZGVuXCIgJiYgZW5kTnVtKSB7XG4gICAgICAgICAgICAgIC8vaWYgdmlzaWJpbGl0eSBpcyBpbml0aWFsbHkgc2V0IHRvIFwiaGlkZGVuXCIsIHdlIHNob3VsZCBpbnRlcnByZXQgdGhhdCBhcyBpbnRlbnQgdG8gbWFrZSBvcGFjaXR5IDAgKGEgY29udmVuaWVuY2UpXG4gICAgICAgICAgICAgIHN0YXJ0TnVtID0gMDtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaW5saW5lUHJvcHMucHVzaChcInZpc2liaWxpdHlcIiwgMCwgc3R5bGUudmlzaWJpbGl0eSk7XG5cbiAgICAgICAgICAgIF9hZGROb25Ud2VlbmluZ1BUKHRoaXMsIHN0eWxlLCBcInZpc2liaWxpdHlcIiwgc3RhcnROdW0gPyBcImluaGVyaXRcIiA6IFwiaGlkZGVuXCIsIGVuZE51bSA/IFwiaW5oZXJpdFwiIDogXCJoaWRkZW5cIiwgIWVuZE51bSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHAgIT09IFwic2NhbGVcIiAmJiBwICE9PSBcInRyYW5zZm9ybVwiKSB7XG4gICAgICAgICAgICBwID0gX3Byb3BlcnR5QWxpYXNlc1twXTtcbiAgICAgICAgICAgIH5wLmluZGV4T2YoXCIsXCIpICYmIChwID0gcC5zcGxpdChcIixcIilbMF0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlzVHJhbnNmb3JtUmVsYXRlZCA9IHAgaW4gX3RyYW5zZm9ybVByb3BzOyAvLy0tLSBUUkFOU0ZPUk0tUkVMQVRFRCAtLS1cblxuICAgICAgICBpZiAoaXNUcmFuc2Zvcm1SZWxhdGVkKSB7XG4gICAgICAgICAgdGhpcy5zdHlsZXMuc2F2ZShwKTtcbiAgICAgICAgICBmaW5hbFRyYW5zZm9ybVZhbHVlID0gZW5kVmFsdWU7IC8vIHRoaXMgaXMgYWx3YXlzIHRoZSBzYW1lIGFzIGVuZFZhbHVlIGV4Y2VwdCB3aGVuIGl0J3MgYSB2YXIoLS0pIHZhbHVlLCBpbiB3aGljaCBjYXNlIHdlIG5lZWQgdG8gY2FsY3VsYXRlIHRoZSBlbmQgdmFsdWUuXG5cbiAgICAgICAgICBpZiAodHlwZSA9PT0gXCJzdHJpbmdcIiAmJiBlbmRWYWx1ZS5zdWJzdHJpbmcoMCwgNikgPT09IFwidmFyKC0tXCIpIHtcbiAgICAgICAgICAgIGVuZFZhbHVlID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBlbmRWYWx1ZS5zdWJzdHJpbmcoNCwgZW5kVmFsdWUuaW5kZXhPZihcIilcIikpKTtcblxuICAgICAgICAgICAgaWYgKGVuZFZhbHVlLnN1YnN0cmluZygwLCA1KSA9PT0gXCJjYWxjKFwiKSB7XG4gICAgICAgICAgICAgIHZhciBvcmlnUGVyc3BlY3RpdmUgPSB0YXJnZXQuc3R5bGUucGVyc3BlY3RpdmU7XG4gICAgICAgICAgICAgIHRhcmdldC5zdHlsZS5wZXJzcGVjdGl2ZSA9IGVuZFZhbHVlO1xuICAgICAgICAgICAgICBlbmRWYWx1ZSA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgXCJwZXJzcGVjdGl2ZVwiKTtcbiAgICAgICAgICAgICAgb3JpZ1BlcnNwZWN0aXZlID8gdGFyZ2V0LnN0eWxlLnBlcnNwZWN0aXZlID0gb3JpZ1BlcnNwZWN0aXZlIDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgXCJwZXJzcGVjdGl2ZVwiKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCF0cmFuc2Zvcm1Qcm9wVHdlZW4pIHtcbiAgICAgICAgICAgIGNhY2hlID0gdGFyZ2V0Ll9nc2FwO1xuICAgICAgICAgICAgY2FjaGUucmVuZGVyVHJhbnNmb3JtICYmICF2YXJzLnBhcnNlVHJhbnNmb3JtIHx8IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHZhcnMucGFyc2VUcmFuc2Zvcm0pOyAvLyBpZiwgZm9yIGV4YW1wbGUsIGdzYXAuc2V0KC4uLiB7dHJhbnNmb3JtOlwidHJhbnNsYXRlWCg1MHZ3KVwifSksIHRoZSBfZ2V0KCkgY2FsbCBkb2Vzbid0IHBhcnNlIHRoZSB0cmFuc2Zvcm0sIHRodXMgY2FjaGUucmVuZGVyVHJhbnNmb3JtIHdvbid0IGJlIHNldCB5ZXQgc28gZm9yY2UgdGhlIHBhcnNpbmcgb2YgdGhlIHRyYW5zZm9ybSBoZXJlLlxuXG4gICAgICAgICAgICBzbW9vdGggPSB2YXJzLnNtb290aE9yaWdpbiAhPT0gZmFsc2UgJiYgY2FjaGUuc21vb3RoO1xuICAgICAgICAgICAgdHJhbnNmb3JtUHJvcFR3ZWVuID0gdGhpcy5fcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCBzdHlsZSwgX3RyYW5zZm9ybVByb3AsIDAsIDEsIGNhY2hlLnJlbmRlclRyYW5zZm9ybSwgY2FjaGUsIDAsIC0xKTsgLy90aGUgZmlyc3QgdGltZSB0aHJvdWdoLCBjcmVhdGUgdGhlIHJlbmRlcmluZyBQcm9wVHdlZW4gc28gdGhhdCBpdCBydW5zIExBU1QgKGluIHRoZSBsaW5rZWQgbGlzdCwgd2Uga2VlcCBhZGRpbmcgdG8gdGhlIGJlZ2lubmluZylcblxuICAgICAgICAgICAgdHJhbnNmb3JtUHJvcFR3ZWVuLmRlcCA9IDE7IC8vZmxhZyBpdCBhcyBkZXBlbmRlbnQgc28gdGhhdCBpZiB0aGluZ3MgZ2V0IGtpbGxlZC9vdmVyd3JpdHRlbiBhbmQgdGhpcyBpcyB0aGUgb25seSBQcm9wVHdlZW4gbGVmdCwgd2UgY2FuIHNhZmVseSBraWxsIHRoZSB3aG9sZSB0d2Vlbi5cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAocCA9PT0gXCJzY2FsZVwiKSB7XG4gICAgICAgICAgICB0aGlzLl9wdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIGNhY2hlLCBcInNjYWxlWVwiLCBjYWNoZS5zY2FsZVksIChyZWxhdGl2ZSA/IF9wYXJzZVJlbGF0aXZlKGNhY2hlLnNjYWxlWSwgcmVsYXRpdmUgKyBlbmROdW0pIDogZW5kTnVtKSAtIGNhY2hlLnNjYWxlWSB8fCAwLCBfcmVuZGVyQ1NTUHJvcCk7XG4gICAgICAgICAgICB0aGlzLl9wdC51ID0gMDtcbiAgICAgICAgICAgIHByb3BzLnB1c2goXCJzY2FsZVlcIiwgcCk7XG4gICAgICAgICAgICBwICs9IFwiWFwiO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJ0cmFuc2Zvcm1PcmlnaW5cIikge1xuICAgICAgICAgICAgaW5saW5lUHJvcHMucHVzaChfdHJhbnNmb3JtT3JpZ2luUHJvcCwgMCwgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdKTtcbiAgICAgICAgICAgIGVuZFZhbHVlID0gX2NvbnZlcnRLZXl3b3Jkc1RvUGVyY2VudGFnZXMoZW5kVmFsdWUpOyAvL2luIGNhc2Ugc29tZXRoaW5nIGxpa2UgXCJsZWZ0IHRvcFwiIG9yIFwiYm90dG9tIHJpZ2h0XCIgaXMgcGFzc2VkIGluLiBDb252ZXJ0IHRvIHBlcmNlbnRhZ2VzLlxuXG4gICAgICAgICAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICAgICAgICAgIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIGVuZFZhbHVlLCAwLCBzbW9vdGgsIDAsIHRoaXMpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgZW5kVW5pdCA9IHBhcnNlRmxvYXQoZW5kVmFsdWUuc3BsaXQoXCIgXCIpWzJdKSB8fCAwOyAvL2hhbmRsZSB0aGUgek9yaWdpbiBzZXBhcmF0ZWx5IVxuXG4gICAgICAgICAgICAgIGVuZFVuaXQgIT09IGNhY2hlLnpPcmlnaW4gJiYgX2FkZE5vblR3ZWVuaW5nUFQodGhpcywgY2FjaGUsIFwiek9yaWdpblwiLCBjYWNoZS56T3JpZ2luLCBlbmRVbml0KTtcblxuICAgICAgICAgICAgICBfYWRkTm9uVHdlZW5pbmdQVCh0aGlzLCBzdHlsZSwgcCwgX2ZpcnN0VHdvT25seShzdGFydFZhbHVlKSwgX2ZpcnN0VHdvT25seShlbmRWYWx1ZSkpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgPT09IFwic3ZnT3JpZ2luXCIpIHtcbiAgICAgICAgICAgIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIGVuZFZhbHVlLCAxLCBzbW9vdGgsIDAsIHRoaXMpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgaW4gX3JvdGF0aW9uYWxQcm9wZXJ0aWVzKSB7XG4gICAgICAgICAgICBfYWRkUm90YXRpb25hbFByb3BUd2Vlbih0aGlzLCBjYWNoZSwgcCwgc3RhcnROdW0sIHJlbGF0aXZlID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIHJlbGF0aXZlICsgZW5kVmFsdWUpIDogZW5kVmFsdWUpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgPT09IFwic21vb3RoT3JpZ2luXCIpIHtcbiAgICAgICAgICAgIF9hZGROb25Ud2VlbmluZ1BUKHRoaXMsIGNhY2hlLCBcInNtb290aFwiLCBjYWNoZS5zbW9vdGgsIGVuZFZhbHVlKTtcblxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfSBlbHNlIGlmIChwID09PSBcImZvcmNlM0RcIikge1xuICAgICAgICAgICAgY2FjaGVbcF0gPSBlbmRWYWx1ZTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJ0cmFuc2Zvcm1cIikge1xuICAgICAgICAgICAgX2FkZFJhd1RyYW5zZm9ybVBUcyh0aGlzLCBlbmRWYWx1ZSwgdGFyZ2V0KTtcblxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKCEocCBpbiBzdHlsZSkpIHtcbiAgICAgICAgICBwID0gX2NoZWNrUHJvcFByZWZpeChwKSB8fCBwO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlzVHJhbnNmb3JtUmVsYXRlZCB8fCAoZW5kTnVtIHx8IGVuZE51bSA9PT0gMCkgJiYgKHN0YXJ0TnVtIHx8IHN0YXJ0TnVtID09PSAwKSAmJiAhX2NvbXBsZXhFeHAudGVzdChlbmRWYWx1ZSkgJiYgcCBpbiBzdHlsZSkge1xuICAgICAgICAgIHN0YXJ0VW5pdCA9IChzdGFydFZhbHVlICsgXCJcIikuc3Vic3RyKChzdGFydE51bSArIFwiXCIpLmxlbmd0aCk7XG4gICAgICAgICAgZW5kTnVtIHx8IChlbmROdW0gPSAwKTsgLy8gcHJvdGVjdCBhZ2FpbnN0IE5hTlxuXG4gICAgICAgICAgZW5kVW5pdCA9IGdldFVuaXQoZW5kVmFsdWUpIHx8IChwIGluIF9jb25maWcudW5pdHMgPyBfY29uZmlnLnVuaXRzW3BdIDogc3RhcnRVbml0KTtcbiAgICAgICAgICBzdGFydFVuaXQgIT09IGVuZFVuaXQgJiYgKHN0YXJ0TnVtID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwLCBzdGFydFZhbHVlLCBlbmRVbml0KSk7XG4gICAgICAgICAgdGhpcy5fcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCBpc1RyYW5zZm9ybVJlbGF0ZWQgPyBjYWNoZSA6IHN0eWxlLCBwLCBzdGFydE51bSwgKHJlbGF0aXZlID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIHJlbGF0aXZlICsgZW5kTnVtKSA6IGVuZE51bSkgLSBzdGFydE51bSwgIWlzVHJhbnNmb3JtUmVsYXRlZCAmJiAoZW5kVW5pdCA9PT0gXCJweFwiIHx8IHAgPT09IFwiekluZGV4XCIpICYmIHZhcnMuYXV0b1JvdW5kICE9PSBmYWxzZSA/IF9yZW5kZXJSb3VuZGVkQ1NTUHJvcCA6IF9yZW5kZXJDU1NQcm9wKTtcbiAgICAgICAgICB0aGlzLl9wdC51ID0gZW5kVW5pdCB8fCAwO1xuXG4gICAgICAgICAgaWYgKGlzVHJhbnNmb3JtUmVsYXRlZCAmJiBmaW5hbFRyYW5zZm9ybVZhbHVlICE9PSBlbmRWYWx1ZSkge1xuICAgICAgICAgICAgdGhpcy5fcHQuYiA9IHN0YXJ0VmFsdWU7XG4gICAgICAgICAgICB0aGlzLl9wdC5lID0gZmluYWxUcmFuc2Zvcm1WYWx1ZTtcbiAgICAgICAgICAgIHRoaXMuX3B0LnIgPSBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmdBbmRFbmQ7XG4gICAgICAgICAgfSBlbHNlIGlmIChzdGFydFVuaXQgIT09IGVuZFVuaXQgJiYgZW5kVW5pdCAhPT0gXCIlXCIpIHtcbiAgICAgICAgICAgIC8vd2hlbiB0aGUgdHdlZW4gZ29lcyBhbGwgdGhlIHdheSBiYWNrIHRvIHRoZSBiZWdpbm5pbmcsIHdlIG5lZWQgdG8gcmV2ZXJ0IGl0IHRvIHRoZSBPTEQvT1JJR0lOQUwgdmFsdWUgKHdpdGggdGhvc2UgdW5pdHMpLiBXZSByZWNvcmQgdGhhdCBhcyBhIFwiYlwiIChiZWdpbm5pbmcpIHByb3BlcnR5IGFuZCBwb2ludCB0byBhIHJlbmRlciBtZXRob2QgdGhhdCBoYW5kbGVzIHRoYXQuIChwZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24pXG4gICAgICAgICAgICB0aGlzLl9wdC5iID0gc3RhcnRWYWx1ZTtcbiAgICAgICAgICAgIHRoaXMuX3B0LnIgPSBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmc7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKCEocCBpbiBzdHlsZSkpIHtcbiAgICAgICAgICBpZiAocCBpbiB0YXJnZXQpIHtcbiAgICAgICAgICAgIC8vbWF5YmUgaXQncyBub3QgYSBzdHlsZSAtIGl0IGNvdWxkIGJlIGEgcHJvcGVydHkgYWRkZWQgZGlyZWN0bHkgdG8gYW4gZWxlbWVudCBpbiB3aGljaCBjYXNlIHdlJ2xsIHRyeSB0byBhbmltYXRlIHRoYXQuXG4gICAgICAgICAgICB0aGlzLmFkZCh0YXJnZXQsIHAsIHN0YXJ0VmFsdWUgfHwgdGFyZ2V0W3BdLCByZWxhdGl2ZSA/IHJlbGF0aXZlICsgZW5kVmFsdWUgOiBlbmRWYWx1ZSwgaW5kZXgsIHRhcmdldHMpO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCAhPT0gXCJwYXJzZVRyYW5zZm9ybVwiKSB7XG4gICAgICAgICAgICBfbWlzc2luZ1BsdWdpbihwLCBlbmRWYWx1ZSk7XG5cbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nLmNhbGwodGhpcywgdGFyZ2V0LCBwLCBzdGFydFZhbHVlLCByZWxhdGl2ZSA/IHJlbGF0aXZlICsgZW5kVmFsdWUgOiBlbmRWYWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpc1RyYW5zZm9ybVJlbGF0ZWQgfHwgKHAgaW4gc3R5bGUgPyBpbmxpbmVQcm9wcy5wdXNoKHAsIDAsIHN0eWxlW3BdKSA6IHR5cGVvZiB0YXJnZXRbcF0gPT09IFwiZnVuY3Rpb25cIiA/IGlubGluZVByb3BzLnB1c2gocCwgMiwgdGFyZ2V0W3BdKCkpIDogaW5saW5lUHJvcHMucHVzaChwLCAxLCBzdGFydFZhbHVlIHx8IHRhcmdldFtwXSkpO1xuICAgICAgICBwcm9wcy5wdXNoKHApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGhhc1ByaW9yaXR5ICYmIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkodGhpcyk7XG4gIH0sXG4gIHJlbmRlcjogZnVuY3Rpb24gcmVuZGVyKHJhdGlvLCBkYXRhKSB7XG4gICAgaWYgKGRhdGEudHdlZW4uX3RpbWUgfHwgIV9yZXZlcnRpbmcoKSkge1xuICAgICAgdmFyIHB0ID0gZGF0YS5fcHQ7XG5cbiAgICAgIHdoaWxlIChwdCkge1xuICAgICAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICAgICAgcHQgPSBwdC5fbmV4dDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgZGF0YS5zdHlsZXMucmV2ZXJ0KCk7XG4gICAgfVxuICB9LFxuICBnZXQ6IF9nZXQsXG4gIGFsaWFzZXM6IF9wcm9wZXJ0eUFsaWFzZXMsXG4gIGdldFNldHRlcjogZnVuY3Rpb24gZ2V0U2V0dGVyKHRhcmdldCwgcHJvcGVydHksIHBsdWdpbikge1xuICAgIC8vcmV0dXJucyBhIHNldHRlciBmdW5jdGlvbiB0aGF0IGFjY2VwdHMgdGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUgYW5kIGFwcGxpZXMgaXQgYWNjb3JkaW5nbHkuIFJlbWVtYmVyLCBwcm9wZXJ0aWVzIGxpa2UgXCJ4XCIgYXJlbid0IGFzIHNpbXBsZSBhcyB0YXJnZXQuc3R5bGUucHJvcGVydHkgPSB2YWx1ZSBiZWNhdXNlIHRoZXkndmUgZ290IHRvIGJlIGFwcGxpZWQgdG8gYSBwcm94eSBvYmplY3QgYW5kIHRoZW4gbWVyZ2VkIGludG8gYSB0cmFuc2Zvcm0gc3RyaW5nIGluIGEgcmVuZGVyZXIuXG4gICAgdmFyIHAgPSBfcHJvcGVydHlBbGlhc2VzW3Byb3BlcnR5XTtcbiAgICBwICYmIHAuaW5kZXhPZihcIixcIikgPCAwICYmIChwcm9wZXJ0eSA9IHApO1xuICAgIHJldHVybiBwcm9wZXJ0eSBpbiBfdHJhbnNmb3JtUHJvcHMgJiYgcHJvcGVydHkgIT09IF90cmFuc2Zvcm1PcmlnaW5Qcm9wICYmICh0YXJnZXQuX2dzYXAueCB8fCBfZ2V0KHRhcmdldCwgXCJ4XCIpKSA/IHBsdWdpbiAmJiBfcmVjZW50U2V0dGVyUGx1Z2luID09PSBwbHVnaW4gPyBwcm9wZXJ0eSA9PT0gXCJzY2FsZVwiID8gX3NldHRlclNjYWxlIDogX3NldHRlclRyYW5zZm9ybSA6IChfcmVjZW50U2V0dGVyUGx1Z2luID0gcGx1Z2luIHx8IHt9KSAmJiAocHJvcGVydHkgPT09IFwic2NhbGVcIiA/IF9zZXR0ZXJTY2FsZVdpdGhSZW5kZXIgOiBfc2V0dGVyVHJhbnNmb3JtV2l0aFJlbmRlcikgOiB0YXJnZXQuc3R5bGUgJiYgIV9pc1VuZGVmaW5lZCh0YXJnZXQuc3R5bGVbcHJvcGVydHldKSA/IF9zZXR0ZXJDU1NTdHlsZSA6IH5wcm9wZXJ0eS5pbmRleE9mKFwiLVwiKSA/IF9zZXR0ZXJDU1NQcm9wIDogX2dldFNldHRlcih0YXJnZXQsIHByb3BlcnR5KTtcbiAgfSxcbiAgY29yZToge1xuICAgIF9yZW1vdmVQcm9wZXJ0eTogX3JlbW92ZVByb3BlcnR5LFxuICAgIF9nZXRNYXRyaXg6IF9nZXRNYXRyaXhcbiAgfVxufTtcbmdzYXAudXRpbHMuY2hlY2tQcmVmaXggPSBfY2hlY2tQcm9wUHJlZml4O1xuZ3NhcC5jb3JlLmdldFN0eWxlU2F2ZXIgPSBfZ2V0U3R5bGVTYXZlcjtcblxuKGZ1bmN0aW9uIChwb3NpdGlvbkFuZFNjYWxlLCByb3RhdGlvbiwgb3RoZXJzLCBhbGlhc2VzKSB7XG4gIHZhciBhbGwgPSBfZm9yRWFjaE5hbWUocG9zaXRpb25BbmRTY2FsZSArIFwiLFwiICsgcm90YXRpb24gKyBcIixcIiArIG90aGVycywgZnVuY3Rpb24gKG5hbWUpIHtcbiAgICBfdHJhbnNmb3JtUHJvcHNbbmFtZV0gPSAxO1xuICB9KTtcblxuICBfZm9yRWFjaE5hbWUocm90YXRpb24sIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgX2NvbmZpZy51bml0c1tuYW1lXSA9IFwiZGVnXCI7XG4gICAgX3JvdGF0aW9uYWxQcm9wZXJ0aWVzW25hbWVdID0gMTtcbiAgfSk7XG5cbiAgX3Byb3BlcnR5QWxpYXNlc1thbGxbMTNdXSA9IHBvc2l0aW9uQW5kU2NhbGUgKyBcIixcIiArIHJvdGF0aW9uO1xuXG4gIF9mb3JFYWNoTmFtZShhbGlhc2VzLCBmdW5jdGlvbiAobmFtZSkge1xuICAgIHZhciBzcGxpdCA9IG5hbWUuc3BsaXQoXCI6XCIpO1xuICAgIF9wcm9wZXJ0eUFsaWFzZXNbc3BsaXRbMV1dID0gYWxsW3NwbGl0WzBdXTtcbiAgfSk7XG59KShcIngseSx6LHNjYWxlLHNjYWxlWCxzY2FsZVkseFBlcmNlbnQseVBlcmNlbnRcIiwgXCJyb3RhdGlvbixyb3RhdGlvblgscm90YXRpb25ZLHNrZXdYLHNrZXdZXCIsIFwidHJhbnNmb3JtLHRyYW5zZm9ybU9yaWdpbixzdmdPcmlnaW4sZm9yY2UzRCxzbW9vdGhPcmlnaW4sdHJhbnNmb3JtUGVyc3BlY3RpdmVcIiwgXCIwOnRyYW5zbGF0ZVgsMTp0cmFuc2xhdGVZLDI6dHJhbnNsYXRlWiw4OnJvdGF0ZSw4OnJvdGF0aW9uWiw4OnJvdGF0ZVosOTpyb3RhdGVYLDEwOnJvdGF0ZVlcIik7XG5cbl9mb3JFYWNoTmFtZShcIngseSx6LHRvcCxyaWdodCxib3R0b20sbGVmdCx3aWR0aCxoZWlnaHQsZm9udFNpemUscGFkZGluZyxtYXJnaW4scGVyc3BlY3RpdmVcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgX2NvbmZpZy51bml0c1tuYW1lXSA9IFwicHhcIjtcbn0pO1xuXG5nc2FwLnJlZ2lzdGVyUGx1Z2luKENTU1BsdWdpbik7XG5leHBvcnQgeyBDU1NQbHVnaW4gYXMgZGVmYXVsdCwgX2dldEJCb3gsIF9jcmVhdGVFbGVtZW50LCBfY2hlY2tQcm9wUHJlZml4IGFzIGNoZWNrUHJlZml4IH07IiwgImltcG9ydCB7IGdzYXAsIFBvd2VyMCwgUG93ZXIxLCBQb3dlcjIsIFBvd2VyMywgUG93ZXI0LCBMaW5lYXIsIFF1YWQsIEN1YmljLCBRdWFydCwgUXVpbnQsIFN0cm9uZywgRWxhc3RpYywgQmFjaywgU3RlcHBlZEVhc2UsIEJvdW5jZSwgU2luZSwgRXhwbywgQ2lyYywgVHdlZW5MaXRlLCBUaW1lbGluZUxpdGUsIFRpbWVsaW5lTWF4IH0gZnJvbSBcIi4vZ3NhcC1jb3JlLmpzXCI7XG5pbXBvcnQgeyBDU1NQbHVnaW4gfSBmcm9tIFwiLi9DU1NQbHVnaW4uanNcIjtcbnZhciBnc2FwV2l0aENTUyA9IGdzYXAucmVnaXN0ZXJQbHVnaW4oQ1NTUGx1Z2luKSB8fCBnc2FwLFxuICAgIC8vIHRvIHByb3RlY3QgZnJvbSB0cmVlIHNoYWtpbmdcblR3ZWVuTWF4V2l0aENTUyA9IGdzYXBXaXRoQ1NTLmNvcmUuVHdlZW47XG5leHBvcnQgeyBnc2FwV2l0aENTUyBhcyBnc2FwLCBnc2FwV2l0aENTUyBhcyBkZWZhdWx0LCBDU1NQbHVnaW4sIFR3ZWVuTWF4V2l0aENTUyBhcyBUd2Vlbk1heCwgVHdlZW5MaXRlLCBUaW1lbGluZU1heCwgVGltZWxpbmVMaXRlLCBQb3dlcjAsIFBvd2VyMSwgUG93ZXIyLCBQb3dlcjMsIFBvd2VyNCwgTGluZWFyLCBRdWFkLCBDdWJpYywgUXVhcnQsIFF1aW50LCBTdHJvbmcsIEVsYXN0aWMsIEJhY2ssIFN0ZXBwZWRFYXNlLCBCb3VuY2UsIFNpbmUsIEV4cG8sIENpcmMgfTsiLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMZXhpY29uRW50cnkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVhJQ09OX0VOVFJJRVM6IExleGljb25FbnRyeVtdID0gW1xuICB7XG4gICAgaWQ6ICdiYXJrJyxcbiAgICBlbnRyeUNvZGU6ICdMT0cgIzA0JyxcbiAgICBkYXRlTGFiZWw6ICdPY3QgMTInLFxuICAgIGxvY2F0aW9uOiAnQ2VkYXIgVmFsbGV5IFJpZGdlJyxcbiAgICBoZWFkd29yZDogJ2JhcmsnLFxuICAgIGd1aWRlV29yZHM6ICdiYXIgXHUyMDIyIGJhcnJlbCcsXG4gICAgcHJvbnVuY2lhdGlvbjogJ2JhaHJrJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ0RlZXAgaW4gdGhlIENlZGFyIFZhbGxleSwgb3VyIHNjb3V0IHBlZWxlZCBhIHN0cmlwIG9mIHJvdWdoICcsXG4gICAgdGFyZ2V0V29yZDogJ2JhcmsnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICcgZnJvbSBhIGZhbGxlbiB0cnVuayB0byBtYXAgdGhlIGJlZXRsZSB0dW5uZWxzLicsXG4gICAgY29ycmVjdFBvczogJ25vdW4nLFxuICAgIGFyY2hpdmlzdEZhY3Q6ICdVc2VkIGFzIGEgbm91biBoZXJlOiBcInJvdWdoXCIgZGVzY3JpYmVzIHRoZSB0cmVlIGNvdmVyaW5nLicsXG4gICAgcG9zR3JvdXBzOiBbXG4gICAgICB7XG4gICAgICAgIHBvczogJ25vdW4nLFxuICAgICAgICBsYWJlbDogJ05vdW4nLFxuICAgICAgICBhYmJyOiAnbi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0aGUgdG91Z2ggb3V0ZXIgY292ZXJpbmcgb2YgYSB0cmVlIHRydW5rIGFuZCBicmFuY2hlcycsXG4gICAgICAgICAgICBleGFtcGxlOiAnbW9zcyBncm93aW5nIG9uIG9hayBiYXJrJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnYmFya190cmVlJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdDZWRhciB0cnVuayBiYXJrJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2Egc2hhcnAsIGxvdWQgc291bmQgbWFkZSBieSBhIGRvZywgd29sZiwgb3IgZm94JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIHN1ZGRlbiBiYXJrIGVjaG9lZCBhY3Jvc3MgY2FtcCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2JhcmtfZG9nJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdBIGZveCBiYXJraW5nIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnWW91IGNhbm5vdCBwZWVsIGEgc291bmQgb2ZmIGEgZmFsbGVuIHRyZWUgdHJ1bmshJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcG9zOiAndmVyYicsXG4gICAgICAgIGxhYmVsOiAnVmVyYicsXG4gICAgICAgIGFiYnI6ICd2LicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RvIG1ha2UgYSBsb3VkLCBzaGFycCBiYXJraW5nIHNvdW5kJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICd0aGUgc2xlZCBkb2dzIGJhcmsgYXQgZHVzaycsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2JhcmtfZG9nJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdIb3VuZHMgYmFya2luZyEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ0luIHRoaXMgc2VudGVuY2UsIFwiYmFya1wiIGlzIGEgdGhpbmcgYmVpbmcgcGVlbGVkIChhIG5vdW4pLCBub3QgYW4gYWN0aW9uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMixcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBzaG91dCBhIGNvbW1hbmQgaW4gYSBzaGFycCwgbG91ZCB2b2ljZScsXG4gICAgICAgICAgICBleGFtcGxlOiAnYmFyayBvcmRlcnMgb3ZlciB0aGUgd2luZCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2Jhcmtfc2hvdXQnLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1Nob3V0aW5nIG9yZGVycyEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ0NoZWNrIHRoZSBwYXJ0IG9mIHNwZWVjaDogXCJyb3VnaCBiYXJrXCIgbmFtZXMgYW4gb2JqZWN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ByaW5nJyxcbiAgICBlbnRyeUNvZGU6ICdMT0cgIzA3JyxcbiAgICBkYXRlTGFiZWw6ICdPY3QgMTUnLFxuICAgIGxvY2F0aW9uOiAnUmVkcm9jayBNZXNhJyxcbiAgICBoZWFkd29yZDogJ3NwcmluZycsXG4gICAgZ3VpZGVXb3JkczogJ3NwcmlnIFx1MjAyMiBzcHJvdXQnLFxuICAgIHByb251bmNpYXRpb246ICdzcHJpbmcnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnQWZ0ZXIgaGlraW5nIGFjcm9zcyB0aGUgZHJ5IG1lc2EsIHdlIHJlZmlsbGVkIG91ciBicmFzcyBjYW50ZWVucyBhdCBhIGNvb2wgbW91bnRhaW4gJyxcbiAgICB0YXJnZXRXb3JkOiAnc3ByaW5nJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAnIGJ1YmJsaW5nIHRocm91Z2ggdGhlIG1vc3MuJyxcbiAgICBjb3JyZWN0UG9zOiAnbm91bicsXG4gICAgYXJjaGl2aXN0RmFjdDogJ0NsdWUgd29yZHMgXCJyZWZpbGxlZCBvdXIgY2FudGVlbnNcIiBhbmQgXCJidWJibGluZ1wiIHBvaW50IHRvIGZyZXNoIHdhdGVyLicsXG4gICAgcG9zR3JvdXBzOiBbXG4gICAgICB7XG4gICAgICAgIHBvczogJ25vdW4nLFxuICAgICAgICBsYWJlbDogJ05vdW4nLFxuICAgICAgICBhYmJyOiAnbi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhIGNvaWxlZCBwaWVjZSBvZiBtZXRhbCB0aGF0IGJvdW5jZXMgYmFjayB3aGVuIHByZXNzZWQnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ2EgdGlueSBicmFzcyBzcHJpbmcgaW5zaWRlIGEgY29tcGFzcycsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3NwcmluZ19jb2lsJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdCb3VuY3kgbWV0YWwgY29pbCEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ0EgbWV0YWwgY29pbCBjYW5ub3QgcmVmaWxsIGEgY2FudGVlbiB3aXRoIGNvb2wgd2F0ZXIhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2EgcGxhY2Ugd2hlcmUgZnJlc2ggd2F0ZXIgZmxvd3MgbmF0dXJhbGx5IG91dCBvZiB0aGUgZ3JvdW5kJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIGNsZWFyIGRlc2VydCBzcHJpbmcgYW1vbmcgdGhlIHJvY2tzJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnc3ByaW5nX3dhdGVyJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdNb3VudGFpbiB3YXRlciBzcHJpbmcnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDMsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndGhlIHNlYXNvbiBiZXR3ZWVuIHdpbnRlciBhbmQgc3VtbWVyIHdoZW4gcGxhbnRzIGJsb29tJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICd3aWxkZmxvd2VycyBibG9vbWluZyBpbiBlYXJseSBzcHJpbmcnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdzcHJpbmdfc2Vhc29uJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdTcHJpbmd0aW1lIGJsb3Nzb21zIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnTG9vayBhdCBcImEgY29vbCBtb3VudGFpbiBzcHJpbmcgYnViYmxpbmdcIlx1MjAxNGl0IGlzIGEgcGxhY2Ugd2l0aCB3YXRlciwgbm90IGEgc2Vhc29uLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvczogJ3ZlcmInLFxuICAgICAgICBsYWJlbDogJ1ZlcmInLFxuICAgICAgICBhYmJyOiAndi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBsZWFwIG9yIGp1bXAgdXB3YXJkIHN1ZGRlbmx5JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdzcHJpbmcgYWNyb3NzIHRoZSBuYXJyb3cgY3JlZWsnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdzcHJpbmdfbGVhcCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnTGVhcGluZyBmcm9nIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnTm90aWNlIFwiYSBjb29sIG1vdW50YWluIHNwcmluZ1wiXHUyMDE0aGVyZSBpdCBpcyBhIG5vdW4sIG5vdCBhbiBhY3Rpb24gdmVyYi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JhdCcsXG4gICAgZW50cnlDb2RlOiAnTE9HICMxMScsXG4gICAgZGF0ZUxhYmVsOiAnT2N0IDE5JyxcbiAgICBsb2NhdGlvbjogJ0VjaG8gTGltZXN0b25lIENhdmVybicsXG4gICAgaGVhZHdvcmQ6ICdiYXQnLFxuICAgIGd1aWRlV29yZHM6ICdiYXNrIFx1MjAyMiBiYXRjaCcsXG4gICAgcHJvbnVuY2lhdGlvbjogJ2JhdCcsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdKdXN0IGJlZm9yZSBkdXNrLCBhIHNtYWxsIGJyb3duICcsXG4gICAgdGFyZ2V0V29yZDogJ2JhdCcsXG4gICAgc2VudGVuY2VBZnRlcjogJyBkYXJ0ZWQgb3V0IG9mIHRoZSBsaW1lc3RvbmUgY2F2ZXJuIHRvIGh1bnQgbW90aHMgb3ZlciB0aGUgcml2ZXIuJyxcbiAgICBjb3JyZWN0UG9zOiAnbm91bicsXG4gICAgYXJjaGl2aXN0RmFjdDogJ1wiRGFydGVkXCIgYW5kIFwiaHVudCBtb3Roc1wiIHNob3cgdGhpcyBub3VuIGlzIGEgZmx5aW5nIG5vY3R1cm5hbCBhbmltYWwuJyxcbiAgICBwb3NHcm91cHM6IFtcbiAgICAgIHtcbiAgICAgICAgcG9zOiAnbm91bicsXG4gICAgICAgIGxhYmVsOiAnTm91bicsXG4gICAgICAgIGFiYnI6ICduLicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2Egc21vb3RoIHdvb2RlbiBvciBtZXRhbCBjbHViIHVzZWQgdG8gaGl0IGEgYmFsbCcsXG4gICAgICAgICAgICBleGFtcGxlOiAnc3dpbmcgYSBzdHVyZHkgd29vZGVuIGJhdCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2JhdF9jbHViJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdXb29kZW4gYmFzZWJhbGwgYmF0IScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnQSB3b29kZW4gc3BvcnRzIGJhdCBkb2VzIG5vdCBmbHkgb3V0IG9mIGNhdmVzIHRvIGh1bnQgbW90aHMhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2Egbm9jdHVybmFsIGZseWluZyBtYW1tYWwgd2l0aCB0aGluLCBsZWF0aGVyeSB3aW5ncycsXG4gICAgICAgICAgICBleGFtcGxlOiAnYSBicm93biBjYXZlIGJhdCBzd29vcGluZyBhdCBkdXNrJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnYmF0X2FuaW1hbCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnTm9jdHVybmFsIGNhdmUgYmF0JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcG9zOiAndmVyYicsXG4gICAgICAgIGxhYmVsOiAnVmVyYicsXG4gICAgICAgIGFiYnI6ICd2LicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RvIHN0cmlrZSBvciBzd2F0IGxpZ2h0bHkgd2l0aCBhIGhhbmQgb3IgcGF3JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdiYXQgYXdheSBhIGJ1enppbmcgbW9zcXVpdG8nLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdiYXRfc3dhdCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnU3dhdHRpbmcgYSBmbHkhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdcIkEgc21hbGwgYnJvd24gYmF0XCIgaXMgdGhlIHN1YmplY3QgZG9pbmcgdGhlIGRhcnRpbmdcdTIwMTRpdCBpcyBhIG5vdW4uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RvIGZsdXR0ZXIgb3IgYmxpbmsgdGhlIGV5ZWxpZHMgcXVpY2tseScsXG4gICAgICAgICAgICBleGFtcGxlOiAnZGlkIG5vdCBiYXQgYW4gZXllIGF0IHRoZSB0aHVuZGVyJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnYmF0X2JsaW5rJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdCbGlua2luZyBleWVzIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnSGVyZSBcImJhdFwiIGlzIGEgY3JlYXR1cmUgKFwiYSBzbWFsbCBicm93biBiYXRcIiksIG5vdCBhbiBhY3Rpb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWFsJyxcbiAgICBlbnRyeUNvZGU6ICdMT0cgIzE0JyxcbiAgICBkYXRlTGFiZWw6ICdPY3QgMjMnLFxuICAgIGxvY2F0aW9uOiAnTm9ydGh3aW5kIE91dHBvc3QnLFxuICAgIGhlYWR3b3JkOiAnc2VhbCcsXG4gICAgZ3VpZGVXb3JkczogJ3NlYSBcdTIwMjIgc2VhbScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ3NlZWwnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnQmVmb3JlIHNlbmRpbmcgdGhlIG1hcCBiYWNrIHRvIGhlYWRxdWFydGVycywgdGhlIGNhcHRhaW4gcHJlc3NlZCBoZXIgYnJhc3MgcmluZyBpbnRvIHJlZCB3YXggdG8gJyxcbiAgICB0YXJnZXRXb3JkOiAnc2VhbCcsXG4gICAgc2VudGVuY2VBZnRlcjogJyB0aGUgaGVhdnkgZW52ZWxvcGUuJyxcbiAgICBjb3JyZWN0UG9zOiAndmVyYicsXG4gICAgYXJjaGl2aXN0RmFjdDogJ1wiVG8gc2VhbCB0aGUgaGVhdnkgZW52ZWxvcGVcIiB0ZWxscyB1cyB0aGUgYWN0aW9uIHRoZSBjYXB0YWluIHBlcmZvcm1lZCAoYSB2ZXJiKS4nLFxuICAgIHBvc0dyb3VwczogW1xuICAgICAge1xuICAgICAgICBwb3M6ICdub3VuJyxcbiAgICAgICAgbGFiZWw6ICdOb3VuJyxcbiAgICAgICAgYWJicjogJ24uJyxcbiAgICAgICAgc2Vuc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDEsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnYSBzbGVlayBzZWEgbWFtbWFsIHdpdGggZmxpcHBlcnMgdGhhdCBsaXZlcyBpbiBjb2xkIG9jZWFucycsXG4gICAgICAgICAgICBleGFtcGxlOiAnYSBzcG90dGVkIGhhcmJvciBzZWFsIG9uIHRoZSByb2NrcycsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3NlYWxfbWFtbWFsJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdIYXJib3Igc2VhbCEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ0EgaGFyYm9yIHNlYWwgZG9lcyBub3QgYmVsb25nIGluc2lkZSByZWQgZW52ZWxvcGUgd2F4IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMixcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhIHN0YW1wZWQgd2F4IGVtYmxlbSBwcmVzc2VkIG9udG8gcGFwZXIgdG8gc2hvdyBhdXRob3JpdHknLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3RoZSBjYXB0YWluXHUyMDE5cyBjcmltc29uIHdheCBzZWFsJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnc2VhbF9lbWJsZW0nLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1dheCBlbWJsZW0hJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdDbG9zZSEgTG9vayBhdCB0aGUgd29yZCBcInRvXCIgcmlnaHQgYmVmb3JlIFwic2VhbFwiXHUyMDE0aXQgaXMgYSB2ZXJiIGFjdGlvbiBoZXJlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvczogJ3ZlcmInLFxuICAgICAgICBsYWJlbDogJ1ZlcmInLFxuICAgICAgICBhYmJyOiAndi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBjbG9zZSBvciBmYXN0ZW4gc29tZXRoaW5nIHRpZ2h0bHkgc28gaXQgc3RheXMgc2h1dCcsXG4gICAgICAgICAgICBleGFtcGxlOiAnc2VhbCB0aGUgbGV0dGVyIGJlZm9yZSB0aGUgcmFpbiBzdGFydHMnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdzZWFsX3dheF9jbG9zZScsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnU2VhbGluZyB0aGUgZW52ZWxvcGUnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gY29hdCBhIHN1cmZhY2UgdG8ga2VlcCBvdXQgd2F0ZXIgb3IgYWlyJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdzZWFsIHRoZSB3b29kZW4gY2Fub2Ugc2VhbXMgd2l0aCByZXNpbicsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3NlYWxfY29hdCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnQ29hdGluZyBwbGFua3MhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdTaGUgaXMgY2xvc2luZyBhbiBlbnZlbG9wZSB3aXRoIHdheCwgbm90IHdhdGVycHJvb2ZpbmcgYSBib2F0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3JhbmUnLFxuICAgIGVudHJ5Q29kZTogJ0xPRyAjMTgnLFxuICAgIGRhdGVMYWJlbDogJ09jdCAyNycsXG4gICAgbG9jYXRpb246ICdTdW5zcGlyZSBDYW55b24gUmltJyxcbiAgICBoZWFkd29yZDogJ2NyYW5lJyxcbiAgICBndWlkZVdvcmRzOiAnY3JhZnQgXHUyMDIyIGNyYXNoJyxcbiAgICBwcm9udW5jaWF0aW9uOiAna3JheW4nLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnQXQgZGF3biwgd2UgaGFkIHRvICcsXG4gICAgdGFyZ2V0V29yZDogJ2NyYW5lJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAnIG91ciBuZWNrcyBvdmVyIHRoZSBjYW55b24gcmltIHRvIHNwb3QgdGhlIGhpZGRlbiBjbGlmZiBkd2VsbGluZ3MgZmFyIGJlbG93LicsXG4gICAgY29ycmVjdFBvczogJ3ZlcmInLFxuICAgIGFyY2hpdmlzdEZhY3Q6ICdcIkhhZCB0byBjcmFuZSBvdXIgbmVja3NcIiBzaG93cyBhbiBhY3Rpb25cdTIwMTRzdHJldGNoaW5nIHRvIGdldCBhIGJldHRlciB2aWV3LicsXG4gICAgcG9zR3JvdXBzOiBbXG4gICAgICB7XG4gICAgICAgIHBvczogJ25vdW4nLFxuICAgICAgICBsYWJlbDogJ05vdW4nLFxuICAgICAgICBhYmJyOiAnbi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhIHRhbGwgd2FkaW5nIGJpcmQgd2l0aCBsb25nIGxlZ3MgYW5kIGEgc2xlbmRlciBuZWNrJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIHdoaXRlIGNyYW5lIHN0YW5kaW5nIGluIHRoZSBtYXJzaCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2NyYW5lX2JpcmQnLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1dhZGluZyBjcmFuZSBiaXJkIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnVGhlIGV4cGxvcmVycyBhcmUgZG9pbmcgYW4gYWN0aW9uIChcImhhZCB0byBjcmFuZVwiKSwgbm90IHNwb3R0aW5nIGEgYmlyZC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnYSB0YWxsIG1hY2hpbmUgd2l0aCBhIHN3aW5naW5nIGFybSB1c2VkIHRvIGxpZnQgaGVhdnkgbG9hZHMnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ2EgaGFyYm9yIGNyYW5lIGhvaXN0aW5nIHN1cHBseSBjcmF0ZXMnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdjcmFuZV9tYWNoaW5lJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdMaWZ0aW5nIGNyYW5lIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnTm8gaGVhdnkgbWFjaGluZXJ5IGhlcmVcdTIwMTRjaGVjayB0aGUgVmVyYiB0YWIgZm9yIFwiaGFkIHRvIGNyYW5lXCIhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcG9zOiAndmVyYicsXG4gICAgICAgIGxhYmVsOiAnVmVyYicsXG4gICAgICAgIGFiYnI6ICd2LicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RvIHN0cmV0Y2ggb25lXHUyMDE5cyBuZWNrIGZvcndhcmQgb3IgdXB3YXJkIHRvIHNlZSBiZXR0ZXInLFxuICAgICAgICAgICAgZXhhbXBsZTogJ2NyYW5lIG92ZXIgdGhlIGxlZGdlIHRvIHNwb3QgdGhlIHRyYWlsJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnY3JhbmVfc3RyZXRjaCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnUGVlcmluZyBvdmVyIHRoZSByaW0nLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gaG9pc3Qgb3IgbGlmdCBoZWF2eSBjYXJnbyB1c2luZyBhIGNyYW5lIG1hY2hpbmUnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ2NyYW5lIHRoZSB0cnVua3Mgb250byB0aGUgcml2ZXJib2F0JyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnY3JhbmVfaG9pc3QnLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ0hvaXN0aW5nIGNyYXRlcyEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ1RoZXkgYXJlIHN0cmV0Y2hpbmcgdGhlaXIgbmVja3MsIG5vdCBob2lzdGluZyBjYXJnbyEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjYWxlJyxcbiAgICBlbnRyeUNvZGU6ICdMT0cgIzIyJyxcbiAgICBkYXRlTGFiZWw6ICdOb3YgMDInLFxuICAgIGxvY2F0aW9uOiAnR3Jhbml0ZSBOZWVkbGUgUGVhaycsXG4gICAgaGVhZHdvcmQ6ICdzY2FsZScsXG4gICAgZ3VpZGVXb3JkczogJ3NjYWxkIFx1MjAyMiBzY2FscCcsXG4gICAgcHJvbnVuY2lhdGlvbjogJ3NrYXlsJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ1VzaW5nIHJvcGVzIGFuZCBpcm9uIHNwaWtlcywgdGhlIG1vdW50YWluZWVycyBiZWdhbiB0byAnLFxuICAgIHRhcmdldFdvcmQ6ICdzY2FsZScsXG4gICAgc2VudGVuY2VBZnRlcjogJyB0aGUgc2hlZXIgZ3Jhbml0ZSBjbGlmZiBiZWZvcmUgdGhlIGFmdGVybm9vbiBjbG91ZHMgcm9sbGVkIGluLicsXG4gICAgY29ycmVjdFBvczogJ3ZlcmInLFxuICAgIGFyY2hpdmlzdEZhY3Q6ICdcIkJlZ2FuIHRvIHNjYWxlIHRoZSBzaGVlciBncmFuaXRlIGNsaWZmXCIgdXNlcyBzY2FsZSBhcyBhIGNsaW1iaW5nIHZlcmIuJyxcbiAgICBwb3NHcm91cHM6IFtcbiAgICAgIHtcbiAgICAgICAgcG9zOiAnbm91bicsXG4gICAgICAgIGxhYmVsOiAnTm91bicsXG4gICAgICAgIGFiYnI6ICduLicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ29uZSBvZiB0aGUgc21hbGwgb3ZlcmxhcHBpbmcgcGxhdGVzIGNvdmVyaW5nIGEgZmlzaCBvciByZXB0aWxlJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIHNoaW1tZXJpbmcgc2lsdmVyIHRyb3V0IHNjYWxlJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnc2NhbGVfZmlzaCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnRmlzaCBzY2FsZXMhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdMb29rIGF0IFwiYmVnYW4gdG8gc2NhbGVcIlx1MjAxNHRoYXQgaXMgYW4gYWN0aW9uIHZlcmIsIG5vdCBhIGZpc2ggcGFydCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnYSBkZXZpY2UgdXNlZCBmb3Igd2VpZ2hpbmcgb2JqZWN0cyBvciBtaW5lcmFscycsXG4gICAgICAgICAgICBleGFtcGxlOiAnd2VpZ2ggdGhlIHF1YXJ0eiBjcnlzdGFscyBvbiBhIGJhbGFuY2Ugc2NhbGUnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdzY2FsZV93ZWlnaCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnQnJhc3MgYmFsYW5jZSBzY2FsZSEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ1RoZXkgYXJlIHVzaW5nIHJvcGVzIG9uIGEgY2xpZmYsIG5vdCB3ZWlnaGluZyByb2NrcyBvbiBhIHNjYWxlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvczogJ3ZlcmInLFxuICAgICAgICBsYWJlbDogJ1ZlcmInLFxuICAgICAgICBhYmJyOiAndi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBjbGltYiB1cCBvciBvdmVyIGEgc3RlZXAgd2FsbCwgY2xpZmYsIG9yIHBlYWsnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3NjYWxlIHRoZSByb2NreSByaWRnZSBiZWZvcmUgc3Vuc2V0JyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAnc2NhbGVfY2xpbWInLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1NjYWxpbmcgdGhlIGdyYW5pdGUgY2xpZmYnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gc2NyYXBlIHRoZSBvdXRlciBzY2FsZXMgb2ZmIGEgZmlzaCcsXG4gICAgICAgICAgICBleGFtcGxlOiAnc2NhbGUgdGhlIGZyZXNoIHRyb3V0IGJ5IHRoZSBzdHJlYW0nLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdzY2FsZV9zY3JhcGUnLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1NjcmFwaW5nIGEgZmlzaCEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ1RoZXkgYXJlIGNsaW1iaW5nIGEgc2hlZXIgZ3Jhbml0ZSBjbGlmZiwgbm90IHByZXBhcmluZyBmaXNoIGZvciBkaW5uZXIhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdXJyZW50JyxcbiAgICBlbnRyeUNvZGU6ICdMT0cgIzI2JyxcbiAgICBkYXRlTGFiZWw6ICdOb3YgMDYnLFxuICAgIGxvY2F0aW9uOiAnU2lsdmVyIEJlbmQgUml2ZXInLFxuICAgIGhlYWR3b3JkOiAnY3VycmVudCcsXG4gICAgZ3VpZGVXb3JkczogJ2N1cmIgXHUyMDIyIGN1cnJ5JyxcbiAgICBwcm9udW5jaWF0aW9uOiAnS1VSLXVobnQnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnT3VyIHdvb2RlbiByYWZ0IGRyaWZ0ZWQgZmFzdGVyIGFzIHRoZSBzdHJvbmcgcml2ZXIgJyxcbiAgICB0YXJnZXRXb3JkOiAnY3VycmVudCcsXG4gICAgc2VudGVuY2VBZnRlcjogJyBwdWxsZWQgdXMgYXJvdW5kIHRoZSByb2NreSBiZW5kLicsXG4gICAgY29ycmVjdFBvczogJ25vdW4nLFxuICAgIGFyY2hpdmlzdEZhY3Q6ICdcIlRoZSBzdHJvbmcgcml2ZXIgY3VycmVudFwiIGlzIGEgbm91biBtZWFuaW5nIHN0ZWFkeSBmbG93aW5nIHdhdGVyLicsXG4gICAgcG9zR3JvdXBzOiBbXG4gICAgICB7XG4gICAgICAgIHBvczogJ25vdW4nLFxuICAgICAgICBsYWJlbDogJ05vdW4nLFxuICAgICAgICBhYmJyOiAnbi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhIHN0ZWFkeSBmbG93aW5nIG1vdmVtZW50IG9mIHdhdGVyIG9yIGFpciBpbiBvbmUgZGlyZWN0aW9uJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIHN3aWZ0IG1vdW50YWluIHJpdmVyIGN1cnJlbnQnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdjdXJyZW50X3JpdmVyJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdTd2lmdCByaXZlciBjdXJyZW50JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RoZSBmbG93IG9mIGVsZWN0cmljaXR5IG1vdmluZyB0aHJvdWdoIGEgd2lyZScsXG4gICAgICAgICAgICBleGFtcGxlOiAnYW4gZWxlY3RyaWMgY3VycmVudCBwb3dlcmluZyB0aGUgcmFkaW8nLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdjdXJyZW50X2VsZWN0cmljJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdFbGVjdHJpYyBzcGFya3MhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdUaGUgd29vZGVuIHJhZnQgaXMgcHVzaGVkIGJ5IHJpdmVyIHdhdGVyLCBub3QgZWxlY3RyaWNpdHkhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcG9zOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgbGFiZWw6ICdBZGplY3RpdmUnLFxuICAgICAgICBhYmJyOiAnYWRqLicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2hhcHBlbmluZyByaWdodCBub3cgb3IgYmVsb25naW5nIHRvIHRoZSBwcmVzZW50IHRpbWUnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3JlY29yZCBvdXIgY3VycmVudCBjb21wYXNzIGhlYWRpbmcnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdjdXJyZW50X3RvZGF5JyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdUb2RheVx1MjAxOXMgY2FsZW5kYXIhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdIZXJlIFwiY3VycmVudFwiIGlzIGEgdGhpbmcgKFwidGhlIHN0cm9uZyByaXZlciBjdXJyZW50XCIpLCBub3QgYSBkZXNjcmliaW5nIGFkamVjdGl2ZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnY29tbW9ubHkgdXNlZCBvciBhY2NlcHRlZCBhdCB0aGUgbW9tZW50JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdjaGVjayB0aGUgY3VycmVudCBtYXAgb2YgdGhlIGJheScsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ2N1cnJlbnRfbWFwJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdNb2Rlcm4gbWFwIScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnTm90aWNlIFwic3Ryb25nXCIgZGVzY3JpYmVzIFwiY3VycmVudFwiXHUyMDE0c28gXCJjdXJyZW50XCIgaXMgYSBub3VuIGhlcmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3YXRjaCcsXG4gICAgZW50cnlDb2RlOiAnTE9HICMyOScsXG4gICAgZGF0ZUxhYmVsOiAnTm92IDA5JyxcbiAgICBsb2NhdGlvbjogJ1BpbmVjcmVzdCBDYW1wJyxcbiAgICBoZWFkd29yZDogJ3dhdGNoJyxcbiAgICBndWlkZVdvcmRzOiAnd2FzcCBcdTIwMjIgd2F0ZXInLFxuICAgIHByb251bmNpYXRpb246ICd3YWhjaCcsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdXaGlsZSB0aGUgcmVzdCBvZiB0aGUgY2FtcCBzbGVwdCB1bmRlciB0aGUgc3RhcnMsIFByaXlhIGtlcHQgJyxcbiAgICB0YXJnZXRXb3JkOiAnd2F0Y2gnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICcgYnkgdGhlIGxhbnRlcm4gdG8gbGlzdGVuIGZvciBwcm93bGluZyBiZWFycy4nLFxuICAgIGNvcnJlY3RQb3M6ICdub3VuJyxcbiAgICBhcmNoaXZpc3RGYWN0OiAnSW4gXCJrZXB0IHdhdGNoXCIsIFwia2VwdFwiIGlzIHRoZSB2ZXJiIGFuZCBcIndhdGNoXCIgaXMgYSBub3VuIG1lYW5pbmcgZ3VhcmQgZHV0eS4nLFxuICAgIHBvc0dyb3VwczogW1xuICAgICAge1xuICAgICAgICBwb3M6ICdub3VuJyxcbiAgICAgICAgbGFiZWw6ICdOb3VuJyxcbiAgICAgICAgYWJicjogJ24uJyxcbiAgICAgICAgc2Vuc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDEsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnYSBzbWFsbCB0aW1lcGllY2Ugd29ybiBvbiB0aGUgd3Jpc3Qgb3IgY2FycmllZCBpbiBhIHBvY2tldCcsXG4gICAgICAgICAgICBleGFtcGxlOiAnYSB0aWNraW5nIGJyYXNzIHBvY2tldCB3YXRjaCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3dhdGNoX2Nsb2NrJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdCcmFzcyBwb2NrZXQgd2F0Y2ghJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdTaGUgaXMgc3RheWluZyBhbGVydCBmb3IgYmVhcnMsIG5vdCBob2xkaW5nIGEgdGlja2luZyBjbG9jay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAnYSBwZXJpb2Qgb2YgZ3VhcmRpbmcgb3Igc3RheWluZyBhbGVydCBmb3IgZGFuZ2VyJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICd0YWtlIHRoZSBtaWRuaWdodCB3YXRjaCBiZXNpZGUgdGhlIGZpcmUnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICd3YXRjaF9ndWFyZCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnTmlnaHQgbGFudGVybiB3YXRjaCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvczogJ3ZlcmInLFxuICAgICAgICBsYWJlbDogJ1ZlcmInLFxuICAgICAgICBhYmJyOiAndi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBsb29rIGF0IG9yIG9ic2VydmUgc29tZXRoaW5nIGNhcmVmdWxseSBvdmVyIHRpbWUnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3dhdGNoIHRoZSBoYXdrcyBjaXJjbGUgb3ZlcmhlYWQnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICd3YXRjaF9vYnNlcnZlJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdCaXJkd2F0Y2hpbmchJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdUcmlja3khIFwiS2VwdFwiIGlzIGFscmVhZHkgdGhlIHZlcmJcdTIwMTRzbyBcImtlcHQgd2F0Y2hcIiB1c2VzIHdhdGNoIGFzIGEgbm91bi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gYmUgY2FyZWZ1bCBvciBsb29rIG91dCBmb3IgYSBoYXphcmQnLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3dhdGNoIHlvdXIgc3RlcCBvbiBsb29zZSBncmF2ZWwnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICd3YXRjaF9zdGVwJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdMb29zZSBzdG9uZXMhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdMb29rIGF0IFwiUHJpeWEga2VwdCB3YXRjaFwiXHUyMDE0Y2hlY2sgdGhlIE5vdW4gdGFiIGZvciBndWFyZCBkdXR5IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncGl0Y2gnLFxuICAgIGVudHJ5Q29kZTogJ0xPRyAjMzEnLFxuICAgIGRhdGVMYWJlbDogJ05vdiAxMicsXG4gICAgbG9jYXRpb246ICdXaGlzcGVyaW5nIE1lYWRvdycsXG4gICAgaGVhZHdvcmQ6ICdwaXRjaCcsXG4gICAgZ3VpZGVXb3JkczogJ3BpdCBcdTIwMjIgcGl2b3QnLFxuICAgIHByb251bmNpYXRpb246ICdwaWNoJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ0JlZm9yZSBzdW5zZXQgdHVybmVkIHRoZSBwaW5lcyBwdXJwbGUsIHRoZSBndWlkZXMgaGVscGVkIHVzICcsXG4gICAgdGFyZ2V0V29yZDogJ3BpdGNoJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAnIG91ciBjYW52YXMgdGVudHMgb24gdGhlIGZsYXQgbWVhZG93LicsXG4gICAgY29ycmVjdFBvczogJ3ZlcmInLFxuICAgIGFyY2hpdmlzdEZhY3Q6ICdcIkhlbHBlZCB1cyBwaXRjaCBvdXIgY2FudmFzIHRlbnRzXCIgaXMgYSB2ZXJiIG1lYW5pbmcgdG8gc2V0IHVwIGNhbXAuJyxcbiAgICBwb3NHcm91cHM6IFtcbiAgICAgIHtcbiAgICAgICAgcG9zOiAnbm91bicsXG4gICAgICAgIGxhYmVsOiAnTm91bicsXG4gICAgICAgIGFiYnI6ICduLicsXG4gICAgICAgIHNlbnNlczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAxLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2EgdGhpY2ssIHN0aWNreSBibGFjayB0YXIgbWFkZSBmcm9tIHBpbmUgcmVzaW4nLFxuICAgICAgICAgICAgZXhhbXBsZTogJ2NvYXQgdGhlIGJvYXQgaHVsbCB3aXRoIGRhcmsgcGl0Y2gnLFxuICAgICAgICAgICAgc2tldGNoSWQ6ICdwaXRjaF90YXInLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1N0aWNreSBwaW5lIHRhciEnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIHdyb25nTm90ZTogJ1N0aWNreSB0YXIgd291bGQgcnVpbiB0aGUgY2FudmFzIHRlbnRzISBMb29rIGZvciB0aGUgVmVyYiB0YWIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ2hvdyBoaWdoIG9yIGxvdyBhIG11c2ljYWwgbm90ZSBvciBzb3VuZCBpcycsXG4gICAgICAgICAgICBleGFtcGxlOiAndGhlIGhpZ2ggcGl0Y2ggb2YgYSBtZWFkb3dsYXJrJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAncGl0Y2hfbXVzaWMnLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ011c2ljYWwgbm90ZXMhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdUaGV5IGFyZSBzZXR0aW5nIHVwIHRlbnRzLCBub3Qgc2luZ2luZyBhIGhpZ2ggbm90ZS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBwb3M6ICd2ZXJiJyxcbiAgICAgICAgbGFiZWw6ICdWZXJiJyxcbiAgICAgICAgYWJicjogJ3YuJyxcbiAgICAgICAgc2Vuc2VzOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDEsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gc2V0IHVwIGFuZCBzdGFrZSBkb3duIGEgdGVudCBvciBjYW1wJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdwaXRjaCBjYW1wIGJlc2lkZSB0aGUgcXVpZXQgc3RyZWFtJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAncGl0Y2hfdGVudCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnUGl0Y2hpbmcgY2FudmFzIHRlbnRzJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHNlbnNlTnVtYmVyOiAyLFxuICAgICAgICAgICAgZGVmaW5pdGlvbjogJ3RvIHRocm93IG9yIHRvc3MgYW4gb2JqZWN0IHRvd2FyZCBhIHRhcmdldCcsXG4gICAgICAgICAgICBleGFtcGxlOiAncGl0Y2ggYSBzbW9vdGggcGViYmxlIGFjcm9zcyB0aGUgcG9uZCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3BpdGNoX3Rocm93JyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdUb3NzaW5nIGEgc3RvbmUhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdZb3Ugc3Rha2UgdGVudHMgaW50byB0aGUgZ3JvdW5kXHUyMDE0eW91IGRvIG5vdCB0aHJvdyB0aGVtIGFjcm9zcyB0aGUgbWVhZG93IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncG91bmQnLFxuICAgIGVudHJ5Q29kZTogJ0xPRyAjMzUnLFxuICAgIGRhdGVMYWJlbDogJ05vdiAxNicsXG4gICAgbG9jYXRpb246ICdTdG9ybXdhdGNoIENhYmluJyxcbiAgICBoZWFkd29yZDogJ3BvdW5kJyxcbiAgICBndWlkZVdvcmRzOiAncG91Y2ggXHUyMDIyIHBvdXInLFxuICAgIHByb251bmNpYXRpb246ICdwb3duZCcsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdSYWluIGJlZ2FuIHRvICcsXG4gICAgdGFyZ2V0V29yZDogJ3BvdW5kJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAnIGFnYWluc3QgdGhlIHRpbiByb29mIG9mIHRoZSBvdXRwb3N0IHdoaWxlIHdlIGRyaWVkIG91ciBzb2dneSBmaWVsZCBub3RlcyBieSB0aGUgc3RvdmUuJyxcbiAgICBjb3JyZWN0UG9zOiAndmVyYicsXG4gICAgYXJjaGl2aXN0RmFjdDogJ1wiQmVnYW4gdG8gcG91bmQgYWdhaW5zdCB0aGUgdGluIHJvb2ZcIiBkZXNjcmliZXMgdGhlIGhlYXZ5IGRydW1taW5nIGFjdGlvbiBvZiByYWluLicsXG4gICAgcG9zR3JvdXBzOiBbXG4gICAgICB7XG4gICAgICAgIHBvczogJ25vdW4nLFxuICAgICAgICBsYWJlbDogJ05vdW4nLFxuICAgICAgICBhYmJyOiAnbi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhIHVuaXQgb2Ygd2VpZ2h0IGVxdWFsIHRvIHNpeHRlZW4gb3VuY2VzJyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhIHRocmVlLXBvdW5kIGFtZXRoeXN0IGdlb2RlJyxcbiAgICAgICAgICAgIHNrZXRjaElkOiAncG91bmRfd2VpZ2h0JyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdJcm9uIDEtbGIgd2VpZ2h0IScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgd3JvbmdOb3RlOiAnUmFpbiBpcyBkb2luZyBhbiBhY3Rpb24gKFwiYmVnYW4gdG8gcG91bmRcIiksIG5vdCBtZWFzdXJpbmcgd2VpZ2h0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMixcbiAgICAgICAgICAgIGRlZmluaXRpb246ICdhbiBlbmNsb3N1cmUgb3Igc2hlbHRlciB3aGVyZSBzdHJheSBhbmltYWxzIGFyZSBrZXB0JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdhZG9wdCBhIGZyaWVuZGx5IHB1cCBmcm9tIHRoZSBwb3VuZCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3BvdW5kX2tlbm5lbCcsXG4gICAgICAgICAgICBza2V0Y2hDYXB0aW9uOiAnQW5pbWFsIHNoZWx0ZXIhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdDaGVjayBcImJlZ2FuIHRvIHBvdW5kXCJcdTIwMTR0aGF0IHNpZ25hbHMgYSBWZXJiIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHBvczogJ3ZlcmInLFxuICAgICAgICBsYWJlbDogJ1ZlcmInLFxuICAgICAgICBhYmJyOiAndi4nLFxuICAgICAgICBzZW5zZXM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICBzZW5zZU51bWJlcjogMSxcbiAgICAgICAgICAgIGRlZmluaXRpb246ICd0byBzdHJpa2Ugb3IgYmVhdCBoZWF2aWx5IGFuZCByZXBlYXRlZGx5JyxcbiAgICAgICAgICAgIGV4YW1wbGU6ICdoZWF2eSByYWluIHBvdW5kIG9uIHRoZSB0aW4gcm9vZicsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3BvdW5kX3JhaW4nLFxuICAgICAgICAgICAgc2tldGNoQ2FwdGlvbjogJ1JhaW4gcG91bmRpbmcgdGhlIHJvb2YnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgc2Vuc2VOdW1iZXI6IDIsXG4gICAgICAgICAgICBkZWZpbml0aW9uOiAndG8gY3J1c2ggb3IgZ3JpbmQgaW50byB0aW55IHBpZWNlcyBvciBwb3dkZXInLFxuICAgICAgICAgICAgZXhhbXBsZTogJ3BvdW5kIGRyaWVkIHJvb3RzIGluIGEgc3RvbmUgYm93bCcsXG4gICAgICAgICAgICBza2V0Y2hJZDogJ3BvdW5kX2dyaW5kJyxcbiAgICAgICAgICAgIHNrZXRjaENhcHRpb246ICdNb3J0YXIgJiBwZXN0bGUhJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICB3cm9uZ05vdGU6ICdUaGUgcmFpbiBpcyBkcnVtbWluZyBhZ2FpbnN0IHRoZSByb29mLCBub3QgZ3JpbmRpbmcgc3BpY2VzIGluIGEgYm93bC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB0eXBlIHsgU2tldGNoSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTa2V0Y2hTdGF0ZSB7XG4gIHNrZXRjaElkOiBTa2V0Y2hJZCB8IG51bGw7XG4gIHJldmVhbDogbnVtYmVyOyAvLyAwLi4xXG4gIHdyb25nQ3Jvc3M6IG51bWJlcjsgLy8gMC4uMVxuICBpc1dyb25nOiBib29sZWFuO1xufVxuXG5jb25zdCBJTksgPSAnIzNiMjgxOCc7XG5jb25zdCBJTktfU09GVCA9ICdyZ2JhKDU5LCA0MCwgMjQsIDAuNTUpJztcbmNvbnN0IFJFRF9JTksgPSAnI2I4MzIyNyc7XG5cbmZ1bmN0aW9uIHdhc2hDaXJjbGUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBjb2xvcjogc3RyaW5nLFxuICBhbHBoYSA9IDAuNDJcbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHggLSByICogMC4xNSwgeSAtIHIgKiAwLjE1LCByICogMC4xLCB4LCB5LCByKTtcbiAgZy5hZGRDb2xvclN0b3AoMCwgY29sb3IpO1xuICBnLmFkZENvbG9yU3RvcCgwLjc4LCBjb2xvcik7XG4gIGcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICBjdHguZmlsbFN0eWxlID0gZztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gd2FzaEVsbGlwc2UoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcng6IG51bWJlcixcbiAgcnk6IG51bWJlcixcbiAgcm90OiBudW1iZXIsXG4gIGNvbG9yOiBzdHJpbmcsXG4gIGFscGhhID0gMC40NVxuKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gIGN0eC5yb3RhdGUocm90KTtcbiAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gIGN0eC5maWxsU3R5bGUgPSBjb2xvcjtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguZWxsaXBzZSgwLCAwLCByeCwgcnksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZnVuY3Rpb24gZHJhd1BhcGVyQmFja2Ryb3AoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG4gIC8vIFN1YnRsZSBjcmVhbSBwYXJjaG1lbnQgd2FzaFxuICBjb25zdCBiZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40NSwgMTAsIHcgKiAwLjUsIGggKiAwLjUsIHcgKiAwLjY1KTtcbiAgYmcuYWRkQ29sb3JTdG9wKDAsICcjZmNmNmU2Jyk7XG4gIGJnLmFkZENvbG9yU3RvcCgxLCAnI2YxZTNjNCcpO1xuICBjdHguZmlsbFN0eWxlID0gYmc7XG4gIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAvLyBEZWxpY2F0ZSBoYW5kLWRyYXduIG1hcmdpbiBmcmFtZSBjb3JuZXJzXG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEyMiwgOTIsIDU4LCAwLjM1KSc7XG4gIGN0eC5saW5lV2lkdGggPSAxLjI1O1xuICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgY3R4LnN0cm9rZVJlY3QoOCwgOCwgdyAtIDE2LCBoIC0gMTYpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3UGxhY2Vob2xkZXIoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC50cmFuc2xhdGUodyAvIDIsIGggLyAyKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTEwLCA4MiwgNTAsIDAuMjgpJztcbiAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgY3R4LnNldExpbmVEYXNoKFs1LCA1XSk7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygwLCAtNiwgMzYsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gIC8vIFRpbnkgY29tcGFzcyByb3NlIHBlbmNpbCBndWlkZVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oMCwgLTI2KTtcbiAgY3R4LmxpbmVUbyg1LCAtNik7XG4gIGN0eC5saW5lVG8oMCwgMTQpO1xuICBjdHgubGluZVRvKC01LCAtNik7XG4gIGN0eC5jbG9zZVBhdGgoKTtcbiAgY3R4LnN0cm9rZSgpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oLTIwLCAtNik7XG4gIGN0eC5saW5lVG8oMjAsIC02KTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMDIsIDc0LCA0NCwgMC41NSknO1xuICBjdHguZm9udCA9ICdpdGFsaWMgMTJweCBTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnO1xuICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gIGN0eC5maWxsVGV4dCgnQXdhaXRpbmcgZmllbGQgc2tldGNoLi4uJywgMCwgNDgpO1xuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3SWxsdXN0cmF0aW9uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBpZDogU2tldGNoSWQpOiB2b2lkIHtcbiAgLy8gTm9ybWFsaXplZCBjb29yZGluYXRlIHNwYWNlOiAyMjAgeCAxNTYgY2VudGVyZWQgYXQgKDExMCwgNzgpXG4gIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICBjdHgubGluZVdpZHRoID0gMi4xO1xuXG4gIHN3aXRjaCAoaWQpIHtcbiAgICBjYXNlICdiYXJrX3RyZWUnOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3NiwgNTYsICcjYzdiODhhJywgMC4zOCk7XG4gICAgICB3YXNoRWxsaXBzZShjdHgsIDExMiwgODIsIDM0LCA1MiwgMC4wNCwgJyM4YjVlM2MnLCAwLjUyKTtcbiAgICAgIHdhc2hFbGxpcHNlKGN0eCwgMTQwLCA5NiwgMTgsIDEyLCAtMC4zLCAnIzVkOGE0ZCcsIDAuNDUpO1xuICAgICAgLy8gVHJ1bmtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oODIsIDI0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDg2LCA3OCwgNzgsIDEzNCk7XG4gICAgICBjdHgubW92ZVRvKDEzOCwgMjQpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTMyLCA3OCwgMTQyLCAxMzQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQmFyayByaWRnZXNcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBmb3IgKGNvbnN0IHggb2YgWzk0LCAxMDgsIDEyMl0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHgsIDMwKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oeCArIDQsIDYwLCB4IC0gMywgOTApO1xuICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyh4ICsgMywgMTEwLCB4IC0gMiwgMTMwKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gUGVlbGluZyBiYXJrIHN0cmlwIGN1cmxpbmcgb2ZmIHJpZ2h0IHNpZGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M1OGY1Yic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEyOCwgNTYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTU2LCA2MiwgMTUyLCA4Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNDAsIDgyLCAxMjgsIDc4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBUaW55IGJlZXRsZSBvbiB0cnVua1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMmQ0NzM5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDEwNiwgODYsIDUsIDcsIDAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JhcmtfZG9nJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDEwMiwgODQsIDUyLCAnI2UzYTY2OCcsIDAuNDIpO1xuICAgICAgd2FzaENpcmNsZShjdHgsIDE1NCwgNDgsIDI0LCAnI2YyY2M4ZicsIDAuNCk7XG4gICAgICAvLyBGb3gvaG91bmQgaGVhZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDQ4MjQ0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzQsIDExNCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg3MiwgNjgsIDkyLCA1NCk7XG4gICAgICBjdHgubGluZVRvKDEwMCwgMzQpO1xuICAgICAgY3R4LmxpbmVUbygxMTQsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oMTMyLCA1Nik7XG4gICAgICBjdHgubGluZVRvKDEzNiwgNzApO1xuICAgICAgY3R4LmxpbmVUbygxMTgsIDc2KTtcbiAgICAgIGN0eC5saW5lVG8oMTMwLCA4OCk7XG4gICAgICBjdHgubGluZVRvKDExNCwgOTYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTEwLCAxMTYsIDExNiwgMTI0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEV5ZSAmIG5vc2VcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBJTks7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDEwOCwgNjIsIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYygxMzUsIDYyLCAzLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBTb3VuZCB3YXZlcyBcIldPT0YhXCJcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOWM0YTJkJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMTQwLCA2NCwgMTQgKyBpICogOSwgLTAuNywgMC41NSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Jhcmtfc2hvdXQnOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3OCwgNTIsICcjZThiOTgyJywgMC4zOCk7XG4gICAgICAvLyBNZWdhcGhvbmVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q0YTM1OSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA3Mik7XG4gICAgICBjdHgubGluZVRvKDEyNiwgNDQpO1xuICAgICAgY3R4LmxpbmVUbygxMjYsIDExMik7XG4gICAgICBjdHgubGluZVRvKDY0LCA4Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg3NCwgODYpO1xuICAgICAgY3R4LmxpbmVUbyg3MCwgMTEyKTtcbiAgICAgIGN0eC5saW5lVG8oODQsIDExMik7XG4gICAgICBjdHgubGluZVRvKDg2LCA5MCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTaG91dCBsaW5lc1xuICAgICAgZm9yIChjb25zdCBkeSBvZiBbLTIyLCAwLCAyMl0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDEzOCwgNzggKyBkeSAqIDAuNCk7XG4gICAgICAgIGN0eC5saW5lVG8oMTY0LCA3OCArIGR5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3ByaW5nX3dhdGVyJzoge1xuICAgICAgd2FzaEVsbGlwc2UoY3R4LCAxMTAsIDEwOCwgNjYsIDI2LCAwLCAnIzVhYTljNycsIDAuNTIpO1xuICAgICAgd2FzaENpcmNsZShjdHgsIDEwOCwgNjYsIDQwLCAnIzhjYzQ5ZScsIDAuMzUpO1xuICAgICAgLy8gTW9zc3kgcm9ja3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhiODM3OCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDQ2LCAxMDYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNjQsIDUyLCAxMDgsIDU2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDE1NCwgNTIsIDE3NCwgMTA2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBCdWJibGluZyB3YXRlciBzdHJlYW1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmQ3ZmEzJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBmb3IgKGNvbnN0IGR4IG9mIFstMTAsIDAsIDEwXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMTEwICsgZHggKiAwLjQsIDcyKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTEwICsgZHggKiAxLjQsIDkyLCAxMTAgKyBkeCAqIDIsIDExNCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIFJpcHBsZXNcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMTAsIDExNCwgMzgsIDEwLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMTAsIDExNCwgMjAsIDUsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3NwcmluZ19jb2lsJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDUwLCAnI2Q5YjU2NicsIDAuMzgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzVjNGIzNyc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCB5ID0gMzQgKyBpICogMTc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoMTEwLCB5LCAyOCwgOSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzcHJpbmdfc2Vhc29uJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDUyLCAnI2Y1ZDc4MicsIDAuNCk7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA5NiwgMzYsICcjOGFiZjc1JywgMC4zNSk7XG4gICAgICAvLyBTdGVtICYgbGVhdmVzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzNkNmUzNSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMTAsIDEyOCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDYsIDk4LCAxMTAsIDY4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZkYTM1OCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg5MiwgMTA2LCAxNiwgNywgLTAuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmVsbGlwc2UoMTI4LCAxMDIsIDE2LCA3LCAwLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBUdWxpcCBwZXRhbHNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UwNmQ1Myc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgNTYsIDE4LCAwLCBNYXRoLlBJKTtcbiAgICAgIGN0eC5saW5lVG8oOTQsIDQyKTtcbiAgICAgIGN0eC5saW5lVG8oMTA0LCA1Mik7XG4gICAgICBjdHgubGluZVRvKDExMCwgMzYpO1xuICAgICAgY3R4LmxpbmVUbygxMTYsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oMTI2LCA0Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3ByaW5nX2xlYXAnOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3OCwgNTIsICcjOGFjNzg2JywgMC40Mik7XG4gICAgICAvLyBEYXNoZWQganVtcCBhcmNcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOS19TT0ZUO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg0OCwgMTE4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwOCwgMzIsIDE2OCwgMTEyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAvLyBUaW55IGZyb2cgc2lsaG91ZXR0ZSBtaWQtbGVhcFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNWM5NDUyJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDExMiwgNjYsIDE4LCAxMiwgLTAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDk2LCA3Mik7XG4gICAgICBjdHgubGluZVRvKDgyLCA4Nik7XG4gICAgICBjdHgubGluZVRvKDk2LCA4NCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYXRfYW5pbWFsJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzIsIDU0LCAnIzZiN2ZhNicsIDAuMzUpO1xuICAgICAgLy8gQ3Jlc2NlbnQgbW9vblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjJkMzg4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTU0LCA0MiwgMTYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlN2RlYzUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNjEsIDM5LCAxMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIEJhdCB3aW5nc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNWM0NjM4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTEwLCA2OCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg3OCwgNDIsIDQ2LCA2Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg2NCwgNzgsIDY2LCA5NCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg4NCwgODIsIDk4LCA5Mik7XG4gICAgICBjdHgubGluZVRvKDExMCwgOTgpO1xuICAgICAgY3R4LmxpbmVUbygxMjIsIDkyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEzNiwgODIsIDE1NCwgOTQpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTU2LCA3OCwgMTc0LCA2Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNDIsIDQyLCAxMTAsIDY4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBFYXJzICYgY3V0ZSBleWVzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDEwMywgNjgpO1xuICAgICAgY3R4LmxpbmVUbygxMDAsIDU2KTtcbiAgICAgIGN0eC5saW5lVG8oMTA4LCA2NCk7XG4gICAgICBjdHgubW92ZVRvKDExNywgNjgpO1xuICAgICAgY3R4LmxpbmVUbygxMjAsIDU2KTtcbiAgICAgIGN0eC5saW5lVG8oMTEyLCA2NCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmY2Y2ZTYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMDYsIDczLCAyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKDExNCwgNzMsIDIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYXRfY2x1Yic6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1MiwgJyNkZWI4NzgnLCAwLjQpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoMTEwLCA3OCk7XG4gICAgICBjdHgucm90YXRlKC0wLjYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzQ4ZDRlJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oLTU4LCAtNCk7XG4gICAgICBjdHgubGluZVRvKDM4LCAtMTEpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNTYsIC0xMSwgNTYsIDApO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNTYsIDExLCAzOCwgMTEpO1xuICAgICAgY3R4LmxpbmVUbygtNTgsIDQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAvLyBCYXNlYmFsbFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFmNWU4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTQ2LCAxMDIsIDEzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmF0X3N3YXQnOlxuICAgIGNhc2UgJ2JhdF9ibGluayc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1MCwgJyNkOWMzOWUnLCAwLjQyKTtcbiAgICAgIC8vIEV4cHJlc3NpdmUgYmxpbmtpbmcgZXllIG9yIHN3YXQgYXJjXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWY2ZWInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1OCwgNzgpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTEwLCA0MCwgMTYyLCA3OCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMTAsIDExNiwgNTgsIDc4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1YTc4NjInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTAsIDc4LCAxNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBJTks7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgNzgsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzZWFsX3dheF9jbG9zZSc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1NCwgJyNlNmNjOTknLCAwLjQpO1xuICAgICAgLy8gUGFyY2htZW50IGVudmVsb3BlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNWU3YzQnO1xuICAgICAgY3R4LmZpbGxSZWN0KDUyLCA0NiwgMTE2LCA3Mik7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg1MiwgNDYsIDExNiwgNzIpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1MiwgNDYpO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDg4KTtcbiAgICAgIGN0eC5saW5lVG8oMTY4LCA0Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDcmltc29uIHdheCBzZWFsIGJlaW5nIHByZXNzZWRcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDg4LCAxOCwgJyNiODMyMjcnLCAwLjY1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2I4MzIyNyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgODgsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQnJhc3Mgc2lnbmV0IHJpbmcgcHJlc3NpbmcgZnJvbSBhYm92ZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDRhNjRhJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDEyNiwgNjgsIDEyLCA4LCAtMC40LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2VhbF9tYW1tYWwnOiB7XG4gICAgICB3YXNoRWxsaXBzZShjdHgsIDExMCwgOTgsIDYyLCAyOCwgMCwgJyM2YmEzYmUnLCAwLjQ4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdiOGI5NCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCAxMDgpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODIsIDU0LCAxMTIsIDU2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEzMiwgNTgsIDEzMCwgODYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTU0LCA5NiwgMTYyLCAxMTIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTEyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gSU5LO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTgsIDY4LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTI4LCA3MiwgMi44LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2VhbF9lbWJsZW0nOlxuICAgIGNhc2UgJ3NlYWxfY29hdCc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA0NiwgJyNjOTVmNDknLCAwLjQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjgzMjI3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTEwLCA3OCwgMzAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2YyZDM4OCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgNzgsIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjcmFuZV9zdHJldGNoJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDU0LCAnI2UwYjM3OScsIDAuMzgpO1xuICAgICAgLy8gQ2FueW9uIHJpbSBjbGlmZlxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjg3YTRiJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzgsIDEzMik7XG4gICAgICBjdHgubGluZVRvKDM4LCA5Mik7XG4gICAgICBjdHgubGluZVRvKDExNiwgOTIpO1xuICAgICAgY3R4LmxpbmVUbygxMjYsIDEzMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRXhwbG9yZXIgbGVhbmluZyBmb3J3YXJkIHdpdGggcGl0aCBoZWxtZXQgJiBiaW5vY3VsYXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1YzdhNTYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoOTgsIDgwLCAxNCwgMTgsIDAuMzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTdHJldGNoZWQgbmVjayAmIGhlYWRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U4YzQ5YSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDEyNCwgNjAsIDExLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUGl0aCBoZWxtZXRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q5YzU5OCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMjIsIDUyLCAxOCwgNiwgMC4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFNpZ2h0IGxpbmVzIGxvb2tpbmcgZG93biBjYW55b25cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjM2I2YTgyJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTM2LCA2NCk7XG4gICAgICBjdHgubGluZVRvKDE3NCwgMTA4KTtcbiAgICAgIGN0eC5tb3ZlVG8oMTM2LCA2NCk7XG4gICAgICBjdHgubGluZVRvKDE3OCwgODYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NyYW5lX2JpcmQnOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3OCwgNTIsICcjOGNiOGM0JywgMC4zOCk7XG4gICAgICAvLyBMb25nIGxlZ3NcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTA0LCA4OCk7XG4gICAgICBjdHgubGluZVRvKDEwMCwgMTMwKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTE0LCA4OCk7XG4gICAgICBjdHgubGluZVRvKDExOCwgMTE0KTtcbiAgICAgIGN0eC5saW5lVG8oMTA2LCAxMTYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQm9keSAmIGdyYWNlZnVsIFMtbmVja1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVmMmU4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDEwNiwgODAsIDIyLCAxMywgLTAuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTIyLCA3NCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMzQsIDU4LCAxMjQsIDQwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMjYsIDM4KTtcbiAgICAgIGN0eC5saW5lVG8oMTQ2LCA0Mik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjcmFuZV9tYWNoaW5lJzpcbiAgICBjYXNlICdjcmFuZV9ob2lzdCc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1MiwgJyNlM2JlNjgnLCAwLjM2KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYjU3YjI0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg3NiwgMTMwKTtcbiAgICAgIGN0eC5saW5lVG8oNzYsIDM4KTtcbiAgICAgIGN0eC5saW5lVG8oMTU2LCAzOCk7XG4gICAgICBjdHgubW92ZVRvKDc2LCA1Nik7XG4gICAgICBjdHgubGluZVRvKDEwNiwgMzgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTQ0LCAzOCk7XG4gICAgICBjdHgubGluZVRvKDE0NCwgODYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzQ4ZjVhJztcbiAgICAgIGN0eC5maWxsUmVjdCgxMzAsIDg2LCAyOCwgMjIpO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoMTMwLCA4NiwgMjgsIDIyKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3dhdGNoX2d1YXJkJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzQsIDU2LCAnIzM5NGM2ZScsIDAuNDIpO1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgODgsIDM0LCAnI2Y1Yzc2NycsIDAuNik7XG4gICAgICAvLyBHbG93aW5nIGNhbXAgbGFudGVyblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjdkOTdlJztcbiAgICAgIGN0eC5maWxsUmVjdCg5NiwgNjYsIDI4LCAzOCk7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg5NiwgNjYsIDI4LCAzOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM0YTNkMzEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg5MCwgNjYpO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDUwKTtcbiAgICAgIGN0eC5saW5lVG8oMTMwLCA2Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxSZWN0KDkyLCAxMDQsIDM2LCA4KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDkyLCAxMDQsIDM2LCA4KTtcbiAgICAgIC8vIFN0YXJzIG92ZXJoZWFkXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmY2Y2ZTYnO1xuICAgICAgZm9yIChjb25zdCBbc3gsIHN5XSBvZiBbWzYyLCA0Ml0sIFsxNTIsIDM4XSwgWzE2NCwgNjJdLCBbNzQsIDYwXV0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBzeSwgMi4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3YXRjaF9jbG9jayc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDgwLCA0OCwgJyNlM2JlNjgnLCAwLjQyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q0YTY0YSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgODIsIDM0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmNmNmU2JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTEwLCA4MiwgMjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDExMCwgODIpO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDY0KTtcbiAgICAgIGN0eC5tb3ZlVG8oMTEwLCA4Mik7XG4gICAgICBjdHgubGluZVRvKDEyNCwgODgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTAsIDQwLCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3YXRjaF9vYnNlcnZlJzpcbiAgICBjYXNlICd3YXRjaF9zdGVwJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDUwLCAnIzhjYjg5YicsIDAuMzgpO1xuICAgICAgLy8gQmlub2N1bGFyc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNGE0MzNkJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoODgsIDgyLCAyMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYygxMzIsIDgyLCAyMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzdiYjBjOSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDg4LCA4MiwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTMyLCA4MiwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzY2FsZV9jbGltYic6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1NiwgJyM5Y2I2YzknLCAwLjM4KTtcbiAgICAgIC8vIFNoZWVyIGdyYW5pdGUgcGVha1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTE4Yjg0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDYsIDEzNCk7XG4gICAgICBjdHgubGluZVRvKDk0LCAzNCk7XG4gICAgICBjdHgubGluZVRvKDEyNiwgNTIpO1xuICAgICAgY3R4LmxpbmVUbygxNzIsIDEzNCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQ2xpbWJpbmcgcm9wZSAmIHRpbnkgY2xpbWJlclxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNjNDVjM2UnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDk2LCA0MCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDYsIDc2LCAxMjAsIDExNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkNGE2NGEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMDgsIDc2LCA2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2NhbGVfZmlzaCc6XG4gICAgY2FzZSAnc2NhbGVfc2NyYXBlJzoge1xuICAgICAgd2FzaEVsbGlwc2UoY3R4LCAxMTAsIDc4LCA1OCwgMzQsIDAsICcjNzJhZWM0JywgMC40Mik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4OWI4YzcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTA0LCA3OCwgMzgsIDIwLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNDAsIDc4KTtcbiAgICAgIGN0eC5saW5lVG8oMTY0LCA2MCk7XG4gICAgICBjdHgubGluZVRvKDE2MCwgOTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIE92ZXJsYXBwaW5nIHNjYWxlc1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGZvciAoY29uc3Qgc3ggb2YgWzkwLCAxMDIsIDExNF0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCA3OCwgNywgLTEuMSwgMS4xKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2NhbGVfd2VpZ2gnOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3OCwgNTIsICcjZGZjMDdhJywgMC4zOCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDExMCwgMzYpO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDEyNCk7XG4gICAgICBjdHgubW92ZVRvKDg2LCAxMjQpO1xuICAgICAgY3R4LmxpbmVUbygxMzQsIDEyNCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA1Mik7XG4gICAgICBjdHgubGluZVRvKDE1NiwgNTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGFuZ2luZyBwYW5zXG4gICAgICBmb3IgKGNvbnN0IHB4IG9mIFs2NCwgMTU2XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHgsIDUyKTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCAtIDE0LCA5Mik7XG4gICAgICAgIGN0eC5tb3ZlVG8ocHgsIDUyKTtcbiAgICAgICAgY3R4LmxpbmVUbyhweCArIDE0LCA5Mik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDRhNjRhJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCA5MiwgMTYsIDAsIE1hdGguUEkpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjdXJyZW50X3JpdmVyJzoge1xuICAgICAgd2FzaEVsbGlwc2UoY3R4LCAxMTAsIDg2LCA2OCwgNDIsIC0wLjA4LCAnIzRhOWJiZicsIDAuNDgpO1xuICAgICAgLy8gU3dpcmxpbmcgcml2ZXIgbGluZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWY1ZTdhJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBmb3IgKGNvbnN0IHkgb2YgWzU2LCA3NiwgOTgsIDExNl0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDQyLCB5KTtcbiAgICAgICAgY3R4LmJlemllckN1cnZlVG8oODQsIHkgLSAxNCwgMTM2LCB5ICsgMTQsIDE3OCwgeSAtIDQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICAvLyBTbWFsbCB3b29kZW4gcmFmdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjU3YzQ2JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDExMCwgNzgpO1xuICAgICAgY3R4LnJvdGF0ZSgtMC4xNSk7XG4gICAgICBjdHguZmlsbFJlY3QoLTIwLCAtMTAsIDQwLCAyMCk7XG4gICAgICBjdHguc3Ryb2tlUmVjdCgtMjAsIC0xMCwgNDAsIDIwKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjdXJyZW50X2VsZWN0cmljJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDUwLCAnI2YyZDA2YicsIDAuNDgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVjMjQyJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTE4LCAzMCk7XG4gICAgICBjdHgubGluZVRvKDg0LCA4Mik7XG4gICAgICBjdHgubGluZVRvKDEwOCwgODIpO1xuICAgICAgY3R4LmxpbmVUbyg5OCwgMTI4KTtcbiAgICAgIGN0eC5saW5lVG8oMTM4LCA3Mik7XG4gICAgICBjdHgubGluZVRvKDExMiwgNzIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2N1cnJlbnRfdG9kYXknOlxuICAgIGNhc2UgJ2N1cnJlbnRfbWFwJzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNzgsIDUwLCAnI2Q5YjU4OScsIDAuMzgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFmNGU2JztcbiAgICAgIGN0eC5maWxsUmVjdCg3MiwgNDIsIDc2LCA3Nik7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg3MiwgNDIsIDc2LCA3Nik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNiODQ2MzcnO1xuICAgICAgY3R4LmZpbGxSZWN0KDcyLCA0MiwgNzYsIDIwKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDcyLCA0MiwgNzYsIDIwKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBJTks7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDE4cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnTk9XJywgMTEwLCA5Nik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaXRjaF90ZW50Jzoge1xuICAgICAgd2FzaEVsbGlwc2UoY3R4LCAxMTAsIDEwOCwgNjYsIDI0LCAwLCAnIzc4YTM2MycsIDAuNDUpO1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgNjIsIDQ0LCAnI2U2Yjg3ZCcsIDAuMzUpO1xuICAgICAgLy8gQ2FudmFzIEEtZnJhbWUgdGVudFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWZlMmMwJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTEwLCA0MCk7XG4gICAgICBjdHgubGluZVRvKDU4LCAxMTQpO1xuICAgICAgY3R4LmxpbmVUbygxNjIsIDExNCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gVGVudCBvcGVuaW5nXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1YzQ5MzgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMTAsIDY4KTtcbiAgICAgIGN0eC5saW5lVG8oOTIsIDExNCk7XG4gICAgICBjdHgubGluZVRvKDEyOCwgMTE0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBHdXkgcm9wZXMgJiBzdGFrZXNcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDU4LCAxMTQpO1xuICAgICAgY3R4LmxpbmVUbyg0NCwgMTIwKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTYyLCAxMTQpO1xuICAgICAgY3R4LmxpbmVUbygxNzYsIDEyMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaXRjaF90YXInOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3OCwgNDgsICcjN2E3NTcwJywgMC4zOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4YzdhNjYnO1xuICAgICAgY3R4LmZpbGxSZWN0KDc4LCA1NiwgNjQsIDYyKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDc4LCA1NiwgNjQsIDYyKTtcbiAgICAgIC8vIFRoaWNrIGJsYWNrIHBpdGNoIGRyaXBwaW5nIG92ZXIgcmltXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyNjIzMjEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTEwLCA1NiwgMzIsIDksIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDkyLCA1OCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg5NiwgOTQsIDEwNCwgODYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTA4LCA3MiwgMTE0LCA5OCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMjIsIDgyLCAxMjYsIDYwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaXRjaF9tdXNpYyc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1MCwgJyNkOWEzYjgnLCAwLjM2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBJTks7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg4NiwgOTgsIDExLCA4LCAtMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSgxMzQsIDg2LCAxMSwgOCwgLTAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg5NSwgOTYpO1xuICAgICAgY3R4LmxpbmVUbyg5NSwgNDYpO1xuICAgICAgY3R4LmxpbmVUbygxNDMsIDM2KTtcbiAgICAgIGN0eC5saW5lVG8oMTQzLCA4NCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaXRjaF90aHJvdyc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDc4LCA1MCwgJyM5NmJkZDQnLCAwLjM4KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDYsIDEwNik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDQsIDM4LCAxNTgsIDY2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhMzk5OGInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNTgsIDY2LCAxMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3BvdW5kX3JhaW4nOiB7XG4gICAgICB3YXNoQ2lyY2xlKGN0eCwgMTEwLCA3NCwgNTYsICcjNmQ4Y2E4JywgMC40Mik7XG4gICAgICAvLyBUaW4gY2FiaW4gcm9vZlxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGI5OWEzJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDQsIDExNik7XG4gICAgICBjdHgubGluZVRvKDExMCwgNzIpO1xuICAgICAgY3R4LmxpbmVUbygxNzYsIDExNik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGVhdnkgc2xhbnRlZCByYWluIHN0cmVha3NcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmQ1YzgyJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjI7XG4gICAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIFtcbiAgICAgICAgWzY4LCAzNF0sIFs5MiwgMjZdLCBbMTE2LCAzMF0sIFsxNDAsIDI4XSwgWzE2MCwgNDBdLFxuICAgICAgICBbNzgsIDYwXSwgWzEwNCwgNTJdLCBbMTMwLCA1Nl0sIFsxNTAsIDY4XSxcbiAgICAgIF0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCByeSk7XG4gICAgICAgIGN0eC5saW5lVG8ocnggLSA4LCByeSArIDIwKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncG91bmRfd2VpZ2h0Jzoge1xuICAgICAgd2FzaENpcmNsZShjdHgsIDExMCwgODIsIDQ4LCAnI2E2OWQ5MicsIDAuNCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM0YzQ5NDYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg3NiwgMTE4KTtcbiAgICAgIGN0eC5saW5lVG8oODYsIDYyKTtcbiAgICAgIGN0eC5saW5lVG8oMTM0LCA2Mik7XG4gICAgICBjdHgubGluZVRvKDE0NCwgMTE4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMCwgNTIsIDEyLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1ZTdjNCc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDE2cHggU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC5maWxsVGV4dCgnMSBMQicsIDExMCwgOTgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncG91bmRfa2VubmVsJzpcbiAgICBjYXNlICdwb3VuZF9ncmluZCc6IHtcbiAgICAgIHdhc2hDaXJjbGUoY3R4LCAxMTAsIDgyLCA0OCwgJyNjN2E0N2InLCAwLjQpO1xuICAgICAgLy8gU3RvbmUgbW9ydGFyICYgcGVzdGxlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4Zjg3N2QnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTAsIDg0LCAzMiwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjVhYjllJztcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDEyNCwgNjYpO1xuICAgICAgY3R4LnJvdGF0ZSgwLjQ1KTtcbiAgICAgIGN0eC5maWxsUmVjdCgtNiwgLTI0LCAxMiwgNDQpO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoLTYsIC0yNCwgMTIsIDQ0KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFdhdGVyY29sb3JTa2V0Y2hDYW52YXMge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgc3RhdGU6IFNrZXRjaFN0YXRlID0ge1xuICAgIHNrZXRjaElkOiBudWxsLFxuICAgIHJldmVhbDogMCxcbiAgICB3cm9uZ0Nyb3NzOiAwLFxuICAgIGlzV3Jvbmc6IGZhbHNlLFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciB3YXRlcmNvbG9yIHNrZXRjaCBjYW52YXMuJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMucmVuZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZSA9IHsgc2tldGNoSWQ6IG51bGwsIHJldmVhbDogMCwgd3JvbmdDcm9zczogMCwgaXNXcm9uZzogZmFsc2UgfTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHNob3dTa2V0Y2goc2tldGNoSWQ6IFNrZXRjaElkLCBpc1dyb25nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNrZXRjaElkLFxuICAgICAgcmV2ZWFsOiAwLjA1LFxuICAgICAgd3JvbmdDcm9zczogMCxcbiAgICAgIGlzV3JvbmcsXG4gICAgfTtcbiAgICB0aGlzLnJlbmRlcigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGRpcnR5ID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2tldGNoSWQgJiYgdGhpcy5zdGF0ZS5yZXZlYWwgPCAxKSB7XG4gICAgICB0aGlzLnN0YXRlLnJldmVhbCA9IE1hdGgubWluKDEsIHRoaXMuc3RhdGUucmV2ZWFsICsgZHQgKiAyLjYpO1xuICAgICAgZGlydHkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdGF0ZS5pc1dyb25nICYmIHRoaXMuc3RhdGUucmV2ZWFsID49IDAuNzIgJiYgdGhpcy5zdGF0ZS53cm9uZ0Nyb3NzIDwgMSkge1xuICAgICAgdGhpcy5zdGF0ZS53cm9uZ0Nyb3NzID0gTWF0aC5taW4oMSwgdGhpcy5zdGF0ZS53cm9uZ0Nyb3NzICsgZHQgKiAzLjQpO1xuICAgICAgZGlydHkgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoZGlydHkpIHtcbiAgICAgIHRoaXMucmVuZGVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5jYW52YXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuY2FudmFzLmhlaWdodDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBkcmF3UGFwZXJCYWNrZHJvcChjdHgsIHcsIGgpO1xuXG4gICAgaWYgKCF0aGlzLnN0YXRlLnNrZXRjaElkKSB7XG4gICAgICBkcmF3UGxhY2Vob2xkZXIoY3R4LCB3LCBoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIFNtb290aCB3YXRlcmNvbG9yIGJydXNoIHdpcGUgZnJvbSBsZWZ0LXRvLXJpZ2h0ICsgZ2VudGxlIGFscGhhIGZhZGVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJlY3QoMCwgMCwgdyAqIE1hdGgubWluKDEsIHRoaXMuc3RhdGUucmV2ZWFsICogMS4xNSksIGgpO1xuICAgIGN0eC5jbGlwKCk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5taW4oMSwgdGhpcy5zdGF0ZS5yZXZlYWwgKiAxLjI1KTtcbiAgICBjdHguc2NhbGUodyAvIDIyMCwgaCAvIDE1Nik7XG4gICAgZHJhd0lsbHVzdHJhdGlvbihjdHgsIHRoaXMuc3RhdGUuc2tldGNoSWQpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBSZWQtaW5rIGhhbmQtZHJhd24gWCBzY3JpYmJsZSB3aGVuIHRoZSBzZW5zZSB3YXMgd3JvbmdcbiAgICBpZiAodGhpcy5zdGF0ZS5pc1dyb25nICYmIHRoaXMuc3RhdGUud3JvbmdDcm9zcyA+IDApIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnN0YXRlLndyb25nQ3Jvc3M7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gUkVEX0lOSztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjg1O1xuICAgICAgY29uc3QgcDEgPSBNYXRoLm1pbigxLCBwICogMik7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHcgKiAwLjIyLCBoICogMC4yKTtcbiAgICAgIGN0eC5saW5lVG8odyAqICgwLjIyICsgMC41NiAqIHAxKSwgaCAqICgwLjIgKyAwLjYgKiBwMSkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBpZiAocCA+IDAuNSkge1xuICAgICAgICBjb25zdCBwMiA9IChwIC0gMC41KSAqIDI7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyh3ICogMC43OCwgaCAqIDAuMik7XG4gICAgICAgIGN0eC5saW5lVG8odyAqICgwLjc4IC0gMC41NiAqIHAyKSwgaCAqICgwLjIgKyAwLjYgKiBwMikpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxufVxuIiwgImludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNrQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGRlc2tJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgcHJpdmF0ZSBjb21wYXNzSW1nID0gbmV3IEltYWdlKCk7XG4gIHByaXZhdGUgaW5rd2VsbEltZyA9IG5ldyBJbWFnZSgpO1xuICBwcml2YXRlIHN0YW1wSW1nID0gbmV3IEltYWdlKCk7XG4gIHByaXZhdGUgaW1hZ2VzTG9hZGVkID0ge1xuICAgIGRlc2s6IGZhbHNlLFxuICAgIGNvbXBhc3M6IGZhbHNlLFxuICAgIGlua3dlbGw6IGZhbHNlLFxuICAgIHN0YW1wOiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBjb250ZXh0IGZvciBkZXNrIGNhbnZhcy4nKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5zZWVkTW90ZXMoKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2VzKCk6IHZvaWQge1xuICAgIHRoaXMuZGVza0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmltYWdlc0xvYWRlZC5kZXNrID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuZGVza0ltZy5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2V4cGxvcmVyX2Rlc2sucG5nJztcblxuICAgIHRoaXMuY29tcGFzc0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmltYWdlc0xvYWRlZC5jb21wYXNzID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuY29tcGFzc0ltZy5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfY29tcGFzcy5wbmcnO1xuXG4gICAgdGhpcy5pbmt3ZWxsSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuaW1hZ2VzTG9hZGVkLmlua3dlbGwgPSB0cnVlO1xuICAgIH07XG4gICAgdGhpcy5pbmt3ZWxsSW1nLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9pbmt3ZWxsX3Blbi5wbmcnO1xuXG4gICAgdGhpcy5zdGFtcEltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmltYWdlc0xvYWRlZC5zdGFtcCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLnN0YW1wSW1nLnNyYyA9ICdhc3NldHMvc3ByaXRlcy9hcmNoaXZpc3Rfc3RhbXAucG5nJztcbiAgfVxuXG4gIHByaXZhdGUgc2VlZE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOSxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOCxcbiAgICAgICAgYWxwaGE6IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC4yOCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy53aWR0aCA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLndpZHRoICogZHByKSk7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIGRwcikpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBwdWJsaWMgYnVyc3RWZXJpZmllZChub3JtWCA9IDAuMzQsIG5vcm1ZID0gMC41NSk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIG5vcm1YO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiBub3JtWTtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyMyZjllNWInLCAnI2U2Yjg0YycsICcjNThjOTdlJywgJyNmZmYzYzQnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAyNiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDc1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjA1KSBtLnkgPSAxLjA1O1xuICAgICAgaWYgKG0ueCA8IC0wLjA1KSBtLnggPSAxLjA1O1xuICAgICAgaWYgKG0ueCA+IDEuMDUpIG0ueCA9IC0wLjA1O1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eSArPSAxODAgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NjtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgdyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgLy8gV2FybSB3YWxudXQgZmFsbGJhY2sgZmlsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzJkMWMxMic7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRHJhdyBjb3Zlci1maXR0ZWQgd29vZGVuIGV4cGxvcmVyIGRlc2sgYmFja2Ryb3BcbiAgICBpZiAodGhpcy5pbWFnZXNMb2FkZWQuZGVzaykge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmRlc2tJbWcud2lkdGggLyB0aGlzLmRlc2tJbWcuaGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdyAvIGg7XG4gICAgICBsZXQgZHcgPSB3O1xuICAgICAgbGV0IGRoID0gaDtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHZpZXdSYXRpbyA+IGltZ1JhdGlvKSB7XG4gICAgICAgIGRoID0gdyAvIGltZ1JhdGlvO1xuICAgICAgICBkeSA9IChoIC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHcgPSBoICogaW1nUmF0aW87XG4gICAgICAgIGR4ID0gKHcgLSBkdykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuZGVza0ltZywgZHgsIGR5LCBkdywgZGgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBicmVhdGhpbmcgd2FybSBsYW50ZXJuIHBvb2wgaW4gdGhlIGNlbnRlciBvZiB0aGUgZGVza1xuICAgIGNvbnN0IHB1bHNlID0gMC45NiArIDAuMDQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjEpO1xuICAgIGNvbnN0IGxhbXAgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB3ICogMC40OCxcbiAgICAgIGggKiAwLjQ2LFxuICAgICAgdyAqIDAuMDYsXG4gICAgICB3ICogMC40OCxcbiAgICAgIGggKiAwLjQ2LFxuICAgICAgTWF0aC5tYXgodywgaCkgKiAwLjY1ICogcHVsc2VcbiAgICApO1xuICAgIGxhbXAuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjI0LCAxNTgsIDAuMTQpJyk7XG4gICAgbGFtcC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LCAxOTgsIDExOCwgMC4wMyknKTtcbiAgICBsYW1wLmFkZENvbG9yU3RvcCgxLCAncmdiYSgxOCwgOSwgNCwgMC40MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIHRvcC1kb3duIGRlc2sgcHJvcHMgYW5jaG9yZWQgY2xlYW5seSBpbiBvdXRlciBjb3JuZXJzIG9uIHdpZGUgdmlld3BvcnRzXG4gICAgY29uc3QgcHJvcFNjYWxlID0gTWF0aC5taW4odywgaCkgLyA3MjA7XG4gICAgaWYgKHcgPj0gNzYwKSB7XG4gICAgICBpZiAodGhpcy5pbWFnZXNMb2FkZWQuY29tcGFzcykge1xuICAgICAgICBjb25zdCBzaXplID0gTWF0aC5tYXgoNzIsIE1hdGgubWluKDExOCwgMTA4ICogcHJvcFNjYWxlKSk7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuNDUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSA2O1xuICAgICAgICBjdHguZHJhd0ltYWdlKHRoaXMuY29tcGFzc0ltZywgMTYsIGggLSBzaXplIC0gMTQsIHNpemUsIHNpemUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaW1hZ2VzTG9hZGVkLmlua3dlbGwpIHtcbiAgICAgICAgY29uc3Qgc2l6ZSA9IE1hdGgubWF4KDc2LCBNYXRoLm1pbigxMjYsIDExOCAqIHByb3BTY2FsZSkpO1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjQ1KSc7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gNjtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmlua3dlbGxJbWcsIHcgLSBzaXplIC0gMTQsIGggLSBzaXplIC0gMTAsIHNpemUsIHNpemUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaW1hZ2VzTG9hZGVkLnN0YW1wICYmIHcgPj0gMTAyMCkge1xuICAgICAgICBjb25zdCBzaXplID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEwMiwgOTIgKiBwcm9wU2NhbGUpKTtcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45MjtcbiAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwgMCwgMCwgMC40NSknO1xuICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDU7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5zdGFtcEltZywgdyAtIHNpemUgLSAxOCwgNjgsIHNpemUsIHNpemUpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdlbnRsZSBzdW5saXQgZ29sZGVuIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3Qgc2hpbW1lciA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS42ICsgbS5waGFzZSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyMzYsIDE4NSwgJHsobS5hbHBoYSAqIHNoaW1tZXIpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBDZWxlYnJhdG9yeSB2ZXJpZmllZCBpbmsvZ29sZCBzcGFya2xlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzIsXG4gIHNmeFZvbHVtZTogMC43OCxcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdmaWVsZF9sb2dfbGV4aWNvbl9tdXRlZCcsXG4gIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG59KTtcblxubGV0IGxvYWRlZCA9IGZhbHNlO1xubGV0IGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGluaXRBdWRpbygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGxvYWRlZCkgcmV0dXJuO1xuICBsb2FkZWQgPSB0cnVlO1xuICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vZXhwZWRpdGlvbl9iZ20ubXAzJyxcbiAgICBwYWdlX3R1cm46ICdhc3NldHMvYXVkaW8vcGFnZV90dXJuLndhdicsXG4gICAgdGFiX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3RhYl9jbGljay53YXYnLFxuICAgIHN0YW1wX3RodWQ6ICdhc3NldHMvYXVkaW8vc3RhbXBfdGh1ZC53YXYnLFxuICAgIHNjcmliYmxlX3dyb25nOiAnYXNzZXRzL2F1ZGlvL3NjcmliYmxlX3dyb25nLndhdicsXG4gICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9leHBlZGl0aW9uX2ZhbmZhcmUud2F2JyxcbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghYmdtU3RhcnRlZCkge1xuICAgIGJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheVBhZ2VUdXJuKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgYXVkaW8ucGxheVNmeCgncGFnZV90dXJuJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNiB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlUYWJDbGljaygpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ3RhYl9jbGljaycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDUgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U3RhbXBUaHVkKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgYXVkaW8ucGxheVNmeCgnc3RhbXBfdGh1ZCcsIHsgdm9sdW1lOiAwLjksIGppdHRlcjogMC4wMyB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlTY3JpYmJsZVdyb25nKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgYXVkaW8ucGxheVNmeCgnc2NyaWJibGVfd3JvbmcnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDQgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5RmFuZmFyZSgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGF1ZGlvLnBsYXlTZngoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICByZXR1cm4gYXVkaW8udG9nZ2xlTXV0ZSgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgcmV0dXJuIGF1ZGlvLmlzTXV0ZWQoKTtcbn1cbiIsICJpbXBvcnQgZ3NhcCBmcm9tICdnc2FwJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMRVhJQ09OX0VOVFJJRVMgfSBmcm9tICcuL2RhdGEvZW50cmllcyc7XG5pbXBvcnQgeyBXYXRlcmNvbG9yU2tldGNoQ2FudmFzIH0gZnJvbSAnLi9hcnQvd2F0ZXJjb2xvclJlbmRlcmVyJztcbmltcG9ydCB7IERlc2tDYW52YXMgfSBmcm9tICcuL2Rlc2svZGVza0NhbnZhcyc7XG5pbXBvcnQge1xuICBpbml0QXVkaW8sXG4gIGlzTXV0ZWQsXG4gIHBsYXlGYW5mYXJlLFxuICBwbGF5UGFnZVR1cm4sXG4gIHBsYXlTY3JpYmJsZVdyb25nLFxuICBwbGF5U3RhbXBUaHVkLFxuICBwbGF5VGFiQ2xpY2ssXG4gIHRvZ2dsZU11dGUsXG4gIHVubG9ja0FuZFN0YXJ0QmdtLFxufSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB0eXBlIHtcbiAgRGVmaW5pdGlvblNlbnNlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV4aWNvbkVudHJ5LFxuICBQYXJ0T2ZTcGVlY2gsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBFTlRSSUVTX1BFUl9FWFBFRElUSU9OID0gODtcbmNvbnN0IE1BWF9QQUdFX1RVUk5TID0gNTtcblxuaW50ZXJmYWNlIFNhdmVkUmVjb3JkcyB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBleHBlZGl0aW9uc0NvbXBsZXRlZDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFNhdmVkUmVjb3JkcyA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBleHBlZGl0aW9uc0NvbXBsZXRlZDogMCxcbn07XG5cbmZ1bmN0aW9uIGdldEVsPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIHJlcXVpcmVkIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbCBhcyBUO1xufVxuXG5jbGFzcyBGaWVsZExvZ0xleGljb25HYW1lIHtcbiAgcHJpdmF0ZSBkZXNrQ2FudmFzOiBEZXNrQ2FudmFzO1xuICBwcml2YXRlIHNrZXRjaENhbnZhczogV2F0ZXJjb2xvclNrZXRjaENhbnZhcztcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZEJhciA9IGdldEVsPEhUTUxFbGVtZW50PignaHVkLWJhcicpO1xuICBwcml2YXRlIGRlc2tTdGFnZSA9IGdldEVsPEhUTUxFbGVtZW50PignZGVzay1zdGFnZScpO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGdldEVsPEhUTUxFbGVtZW50PigndGl0bGUtb3ZlcmxheScpO1xuICBwcml2YXRlIHJlc3VsdE92ZXJsYXkgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3Jlc3VsdC1vdmVybGF5Jyk7XG4gIHByaXZhdGUgdmFsRW50cnkgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3ZhbC1lbnRyeScpO1xuICBwcml2YXRlIHZhbFNjb3JlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCd2YWwtc2NvcmUnKTtcbiAgcHJpdmF0ZSB2YWxTdHJlYWsgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3ZhbC1zdHJlYWsnKTtcbiAgcHJpdmF0ZSBwYWdlUGlwcyA9IGdldEVsPEhUTUxFbGVtZW50PigncGFnZS1waXBzJyk7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gIHByaXZhdGUgYnRuUmVwbGF5ID0gZ2V0RWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVwbGF5Jyk7XG4gIHByaXZhdGUgYnRuTmV4dCA9IGdldEVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQtZW50cnknKTtcblxuICBwcml2YXRlIG5vdGVib29rUGFnZSA9IGdldEVsPEhUTUxFbGVtZW50Pignbm90ZWJvb2stcGFnZScpO1xuICBwcml2YXRlIGxvZ0NvZGUgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2xvZy1jb2RlJyk7XG4gIHByaXZhdGUgbG9nTG9jYXRpb24gPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2xvZy1sb2NhdGlvbicpO1xuICBwcml2YXRlIGxvZ1NlbnRlbmNlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdsb2ctc2VudGVuY2UnKTtcbiAgcHJpdmF0ZSBza2V0Y2hDYXB0aW9uID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdza2V0Y2gtY2FwdGlvbicpO1xuICBwcml2YXRlIGZlZWRiYWNrU3RyaXAgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2ZlZWRiYWNrLXN0cmlwJyk7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdmZWVkYmFjay10ZXh0Jyk7XG4gIHByaXZhdGUgdmVyaWZpZWRTdGFtcCA9IGdldEVsPEhUTUxFbGVtZW50PigndmVyaWZpZWQtc3RhbXAnKTtcblxuICBwcml2YXRlIHBvc1RhYnNFbCA9IGdldEVsPEhUTUxFbGVtZW50PigncG9zLXRhYnMnKTtcbiAgcHJpdmF0ZSBpbmRleENhcmQgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2luZGV4LWNhcmQnKTtcbiAgcHJpdmF0ZSBjYXJkR3VpZGVXb3JkcyA9IGdldEVsPEhUTUxFbGVtZW50PignY2FyZC1ndWlkZS13b3JkcycpO1xuICBwcml2YXRlIGNhcmRIZWFkd29yZCA9IGdldEVsPEhUTUxFbGVtZW50PignY2FyZC1oZWFkd29yZCcpO1xuICBwcml2YXRlIGNhcmRQcm9udW5jaWF0aW9uID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdjYXJkLXByb251bmNpYXRpb24nKTtcbiAgcHJpdmF0ZSBjYXJkUG9zQmFkZ2UgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ2NhcmQtcG9zLWJhZGdlJyk7XG4gIHByaXZhdGUgc2Vuc2VzTGlzdCA9IGdldEVsPEhUTUxFbGVtZW50Pignc2Vuc2VzLWxpc3QnKTtcblxuICBwcml2YXRlIHJlc3VsdEJhZGdlID0gZ2V0RWw8SFRNTEVsZW1lbnQ+KCdyZXN1bHQtYmFkZ2UnKTtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGdldEVsPEhUTUxFbGVtZW50PigncmVzdWx0LXRpdGxlJyk7XG4gIHByaXZhdGUgcmVzdWx0RGVzYyA9IGdldEVsPEhUTUxFbGVtZW50PigncmVzdWx0LWRlc2MnKTtcbiAgcHJpdmF0ZSByZXNTY29yZSA9IGdldEVsPEhUTUxFbGVtZW50PigncmVzLXNjb3JlJyk7XG4gIHByaXZhdGUgcmVzQWNjdXJhY3kgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3Jlcy1hY2N1cmFjeScpO1xuICBwcml2YXRlIHJlc0Jlc3QgPSBnZXRFbDxIVE1MRWxlbWVudD4oJ3Jlcy1iZXN0Jyk7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgZXhwZWRpdGlvbkVudHJpZXM6IExleGljb25FbnRyeVtdID0gW107XG4gIHByaXZhdGUgZW50cnlJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlUG9zOiBQYXJ0T2ZTcGVlY2ggPSAnbm91bic7XG4gIHByaXZhdGUgZW50cnlTb2x2ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3cm9uZ1NlbnNlS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9QQUdFX1RVUk5TO1xuICBwcml2YXRlIGF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0Q291bnQgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgcnVuTnVtYmVyID0gMDtcbiAgcHJpdmF0ZSByZWNvcmRzOiBTYXZlZFJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgZGVza0NhbnZhc0VsID0gZ2V0RWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdkZXNrLWNhbnZhcycpO1xuICAgIGNvbnN0IHNrZXRjaENhbnZhc0VsID0gZ2V0RWw8SFRNTENhbnZhc0VsZW1lbnQ+KCdza2V0Y2gtY2FudmFzJyk7XG4gICAgdGhpcy5kZXNrQ2FudmFzID0gbmV3IERlc2tDYW52YXMoZGVza0NhbnZhc0VsKTtcbiAgICB0aGlzLnNrZXRjaENhbnZhcyA9IG5ldyBXYXRlcmNvbG9yU2tldGNoQ2FudmFzKHNrZXRjaENhbnZhc0VsKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy5yZWdpc3RlckRlYnVnSGFuZGxlKCk7XG5cbiAgICAvLyBMb2FkIGF1ZGlvICYgc2F2ZWQgcmVjb3JkcyBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgcmVuZGVyXG4gICAgdm9pZCBpbml0QXVkaW8oKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVJlY29yZHMoKTtcblxuICAgIC8vIFdhaXQgZm9yIGN1c3RvbSBmb250cywgdGhlbiByZWZyZXNoIHdhdGVyY29sb3IgcGxhY2Vob2xkZXIgdGV4dFxuICAgIGRvY3VtZW50LmZvbnRzPy5yZWFkeS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMuc2tldGNoQ2FudmFzLnJlbmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHRzKSA9PiB0aGlzLmxvb3AodHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVJlY29yZHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRSZWNvcmRzPignbGV4aWNvbl9yZWNvcmRzJywgREVGQVVMVF9SRUNPUkRTKTtcbiAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkID09PSAnb2JqZWN0Jykge1xuICAgICAgdGhpcy5yZWNvcmRzID0ge1xuICAgICAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5iZXN0U2NvcmUpID8gc2F2ZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgICAgZXhwZWRpdGlvbnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShzYXZlZC5leHBlZGl0aW9uc0NvbXBsZXRlZClcbiAgICAgICAgICA/IHNhdmVkLmV4cGVkaXRpb25zQ29tcGxldGVkXG4gICAgICAgICAgOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuZGVza0NhbnZhcy5yZXNpemUoKSk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEV4cGVkaXRpb24oKSk7XG4gICAgdGhpcy5idG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0RXhwZWRpdGlvbigpKTtcbiAgICB0aGlzLmJ0bk5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm5leHRFbnRyeSgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBhY2Nlc3NpYmlsaXR5ICgxLTMgZm9yIGRlZmluaXRpb25zLCBUYWIvQXJyb3dMZWZ0L0Fycm93UmlnaHQgZm9yIFBPUyB0YWJzLCBFbnRlciBmb3IgTmV4dC9TdGFydClcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydEV4cGVkaXRpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKCh0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSAmJiBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRFeHBlZGl0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIGlmICh0aGlzLmVudHJ5U29sdmVkICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMubmV4dEVudHJ5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5jdXJyZW50RW50cnkoKTtcbiAgICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgICBjb25zdCBpZHggPSBlbnRyeS5wb3NHcm91cHMuZmluZEluZGV4KChnKSA9PiBnLnBvcyA9PT0gdGhpcy5hY3RpdmVQb3MpO1xuICAgICAgICBjb25zdCBkaXIgPSBlLmtleSA9PT0gJ0Fycm93UmlnaHQnID8gMSA6IC0xO1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKGlkeCArIGRpciArIGVudHJ5LnBvc0dyb3Vwcy5sZW5ndGgpICUgZW50cnkucG9zR3JvdXBzLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zZWxlY3RQb3MoZW50cnkucG9zR3JvdXBzW25leHRJZHhdLnBvcyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnMycpIHtcbiAgICAgICAgY29uc3Qgc2Vuc2VJZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgdGhpcy5zZWxlY3RTZW5zZShzZW5zZUlkeCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IGlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcgTXV0ZWQnIDogJ1x1RDgzRFx1REQwQSBTb3VuZCc7XG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRFbnRyeSgpOiBMZXhpY29uRW50cnkgfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmV4cGVkaXRpb25FbnRyaWVzW3RoaXMuZW50cnlJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRXhwZWRpdGlvblBvb2woKTogTGV4aWNvbkVudHJ5W10ge1xuICAgIC8vIEZpcnN0IGV4cGVkaXRpb24gdXNlcyB0aGUgY3VyYXRlZCBvcGVuaW5nIHNlcXVlbmNlOyBzdWJzZXF1ZW50IGV4cGVkaXRpb25zIHNodWZmbGUgYWxsIDEwIGVudHJpZXNcbiAgICBpZiAodGhpcy5ydW5OdW1iZXIgPT09IDApIHtcbiAgICAgIHJldHVybiBMRVhJQ09OX0VOVFJJRVMuc2xpY2UoMCwgRU5UUklFU19QRVJfRVhQRURJVElPTik7XG4gICAgfVxuICAgIGNvbnN0IGNvcHkgPSBbLi4uTEVYSUNPTl9FTlRSSUVTXTtcbiAgICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gICAgfVxuICAgIHJldHVybiBjb3B5LnNsaWNlKDAsIEVOVFJJRVNfUEVSX0VYUEVESVRJT04pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHBsYXlQYWdlVHVybigpO1xuXG4gICAgdGhpcy5leHBlZGl0aW9uRW50cmllcyA9IHRoaXMuYnVpbGRFeHBlZGl0aW9uUG9vbCgpO1xuICAgIHRoaXMucnVuTnVtYmVyICs9IDE7XG4gICAgdGhpcy5lbnRyeUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX1BBR0VfVFVSTlM7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0Q291bnQgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5kZXNrU3RhZ2UuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgdGhpcy5sb2FkRW50cnkoMCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkRW50cnkoaW5kZXg6IG51bWJlciwgYW5pbWF0ZVR1cm46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmVudHJ5SW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmVudHJ5U29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy53cm9uZ1NlbnNlS2V5cy5jbGVhcigpO1xuXG4gICAgY29uc3QgZW50cnkgPSB0aGlzLmN1cnJlbnRFbnRyeSgpO1xuICAgIGlmICghZW50cnkpIHJldHVybjtcblxuICAgIC8vIERlZmF1bHQgdG8gdGhlIGZpcnN0IFBPUyB0YWIgKHBsYXllcnMgbXVzdCBpbnNwZWN0IGFuZCBzd2l0Y2ggUE9TIHRhYnMgd2hlbiBuZWVkZWQhKVxuICAgIHRoaXMuYWN0aXZlUG9zID0gZW50cnkucG9zR3JvdXBzWzBdLnBvcztcblxuICAgIC8vIFJlc2V0IHZlcmlmaWVkIHN0YW1wXG4gICAgZ3NhcC5raWxsVHdlZW5zT2YodGhpcy52ZXJpZmllZFN0YW1wKTtcbiAgICBnc2FwLnNldCh0aGlzLnZlcmlmaWVkU3RhbXAsIHsgb3BhY2l0eTogMCwgc2NhbGU6IDIuMiwgcm90YXRpb246IC0xNCB9KTtcblxuICAgIC8vIFBvcHVsYXRlIG5vdGVib29rIHBhZ2VcbiAgICB0aGlzLmxvZ0NvZGUudGV4dENvbnRlbnQgPSBlbnRyeS5lbnRyeUNvZGU7XG4gICAgdGhpcy5sb2dMb2NhdGlvbi50ZXh0Q29udGVudCA9IGAke2VudHJ5LmRhdGVMYWJlbH0gXHUyMDE0ICR7ZW50cnkubG9jYXRpb259YDtcbiAgICB0aGlzLmxvZ1NlbnRlbmNlLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMubG9nU2VudGVuY2UuYXBwZW5kKFxuICAgICAgZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoZW50cnkuc2VudGVuY2VCZWZvcmUpLFxuICAgICAgdGhpcy5jcmVhdGVUYXJnZXRXb3JkU3BhbihlbnRyeS50YXJnZXRXb3JkKSxcbiAgICAgIGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGVudHJ5LnNlbnRlbmNlQWZ0ZXIpXG4gICAgKTtcblxuICAgIHRoaXMuc2tldGNoQ2FudmFzLmNsZWFyKCk7XG4gICAgdGhpcy5za2V0Y2hDYXB0aW9uLnRleHRDb250ZW50ID0gJ01hcmdpbiBTa2V0Y2gnO1xuICAgIHRoaXMuZmVlZGJhY2tTdHJpcC5jbGFzc05hbWUgPSAnZmVlZGJhY2stc3RyaXAnO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnRleHRDb250ZW50ID1cbiAgICAgICdTZWxlY3QgdGhlIG1hdGNoaW5nIFBhcnQtb2YtU3BlZWNoIHRhYiwgdGhlbiB0YXAgdGhlIGV4YWN0IG51bWJlcmVkIGRlZmluaXRpb24uJztcbiAgICB0aGlzLmJ0bk5leHQuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuXG4gICAgLy8gUG9wdWxhdGUgZGljdGlvbmFyeSBpbmRleCBjYXJkIGhlYWRlclxuICAgIHRoaXMuY2FyZEd1aWRlV29yZHMudGV4dENvbnRlbnQgPSBlbnRyeS5ndWlkZVdvcmRzO1xuICAgIHRoaXMuY2FyZEhlYWR3b3JkLnRleHRDb250ZW50ID0gZW50cnkuaGVhZHdvcmQ7XG4gICAgdGhpcy5jYXJkUHJvbnVuY2lhdGlvbi50ZXh0Q29udGVudCA9IGAvJHtlbnRyeS5wcm9udW5jaWF0aW9ufS9gO1xuXG4gICAgdGhpcy5yZW5kZXJQb3NUYWJzKGVudHJ5KTtcbiAgICB0aGlzLnJlbmRlclNlbnNlcyhlbnRyeSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGlmIChhbmltYXRlVHVybikge1xuICAgICAgZ3NhcC5mcm9tVG8oXG4gICAgICAgIHRoaXMubm90ZWJvb2tQYWdlLFxuICAgICAgICB7IHg6IC0xOCwgb3BhY2l0eTogMC41NSB9LFxuICAgICAgICB7IHg6IDAsIG9wYWNpdHk6IDEsIGR1cmF0aW9uOiAwLjMyLCBlYXNlOiAncG93ZXIyLm91dCcgfVxuICAgICAgKTtcbiAgICAgIGdzYXAuZnJvbVRvKFxuICAgICAgICB0aGlzLmluZGV4Q2FyZCxcbiAgICAgICAgeyB5OiAxNCwgb3BhY2l0eTogMC42IH0sXG4gICAgICAgIHsgeTogMCwgb3BhY2l0eTogMSwgZHVyYXRpb246IDAuMzIsIGVhc2U6ICdwb3dlcjIub3V0JyB9XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGFyZ2V0V29yZFNwYW4od29yZDogc3RyaW5nKTogSFRNTFNwYW5FbGVtZW50IHtcbiAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHNwYW4uY2xhc3NOYW1lID0gJ3RhcmdldC13b3JkJztcbiAgICBzcGFuLnRleHRDb250ZW50ID0gd29yZDtcbiAgICByZXR1cm4gc3BhbjtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG9zVGFicyhlbnRyeTogTGV4aWNvbkVudHJ5KTogdm9pZCB7XG4gICAgdGhpcy5wb3NUYWJzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBncm91cCBvZiBlbnRyeS5wb3NHcm91cHMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5yb2xlID0gJ3RhYic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHBvcy10YWIke2dyb3VwLnBvcyA9PT0gdGhpcy5hY3RpdmVQb3MgPyAnIGFjdGl2ZScgOiAnJ31gO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyhncm91cC5wb3MgPT09IHRoaXMuYWN0aXZlUG9zKSk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYCR7Z3JvdXAubGFiZWx9IDxzcGFuIGNsYXNzPVwicG9zLWFiYnJcIj4oJHtncm91cC5hYmJyfSk8L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0UG9zKGdyb3VwLnBvcykpO1xuICAgICAgdGhpcy5wb3NUYWJzRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UG9zKHBvczogUGFydE9mU3BlZWNoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMuY3VycmVudEVudHJ5KCk7XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIGlmICghZW50cnkucG9zR3JvdXBzLnNvbWUoKGcpID0+IGcucG9zID09PSBwb3MpKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5hY3RpdmVQb3MgIT09IHBvcykge1xuICAgICAgdGhpcy5hY3RpdmVQb3MgPSBwb3M7XG4gICAgICBwbGF5VGFiQ2xpY2soKTtcbiAgICAgIHRoaXMucmVuZGVyUG9zVGFicyhlbnRyeSk7XG4gICAgICB0aGlzLnJlbmRlclNlbnNlcyhlbnRyeSk7XG4gICAgICBnc2FwLmZyb21UbyhcbiAgICAgICAgdGhpcy5zZW5zZXNMaXN0LFxuICAgICAgICB7IHk6IDYsIG9wYWNpdHk6IDAuNTUgfSxcbiAgICAgICAgeyB5OiAwLCBvcGFjaXR5OiAxLCBkdXJhdGlvbjogMC4xOCwgZWFzZTogJ3Bvd2VyMi5vdXQnIH1cbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTZW5zZXMoZW50cnk6IExleGljb25FbnRyeSk6IHZvaWQge1xuICAgIGNvbnN0IGdyb3VwID0gZW50cnkucG9zR3JvdXBzLmZpbmQoKGcpID0+IGcucG9zID09PSB0aGlzLmFjdGl2ZVBvcykgPz8gZW50cnkucG9zR3JvdXBzWzBdO1xuICAgIHRoaXMuY2FyZFBvc0JhZGdlLnRleHRDb250ZW50ID0gYCR7Z3JvdXAubGFiZWx9ICgke2dyb3VwLmFiYnJ9KWA7XG4gICAgdGhpcy5zZW5zZXNMaXN0LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZ3JvdXAuc2Vuc2VzLmZvckVhY2goKHNlbnNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGtleSA9IGAke2dyb3VwLnBvc306JHtzZW5zZS5zZW5zZU51bWJlcn1gO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzZW5zZS1idG4nO1xuXG4gICAgICBpZiAodGhpcy5lbnRyeVNvbHZlZCAmJiBzZW5zZS5pc0NvcnJlY3QpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QnKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy53cm9uZ1NlbnNlS2V5cy5oYXMoa2V5KSkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnd3JvbmcnKTtcbiAgICAgIH1cblxuICAgICAgYnRuLmRpc2FibGVkID0gdGhpcy5lbnRyeVNvbHZlZCB8fCB0aGlzLndyb25nU2Vuc2VLZXlzLmhhcyhrZXkpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzZW5zZS1udW1cIj4ke3NlbnNlLnNlbnNlTnVtYmVyfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJzZW5zZS10ZXh0XCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzZW5zZS1kZWZcIj4ke3NlbnNlLmRlZmluaXRpb259PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2Vuc2UtZXhcIj5cdTIwMUMke3NlbnNlLmV4YW1wbGV9XHUyMDFEPC9zcGFuPlxuICAgICAgICA8L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zZWxlY3RTZW5zZShpZHgpKTtcbiAgICAgIHRoaXMuc2Vuc2VzTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNlbnNlKHNlbnNlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZW50cnlTb2x2ZWQpIHJldHVybjtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMuY3VycmVudEVudHJ5KCk7XG4gICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgIGNvbnN0IGdyb3VwID0gZW50cnkucG9zR3JvdXBzLmZpbmQoKGcpID0+IGcucG9zID09PSB0aGlzLmFjdGl2ZVBvcyk7XG4gICAgaWYgKCFncm91cCkgcmV0dXJuO1xuICAgIGNvbnN0IHNlbnNlOiBEZWZpbml0aW9uU2Vuc2UgfCB1bmRlZmluZWQgPSBncm91cC5zZW5zZXNbc2Vuc2VJbmRleF07XG4gICAgaWYgKCFzZW5zZSkgcmV0dXJuO1xuXG4gICAgY29uc3Qga2V5ID0gYCR7Z3JvdXAucG9zfToke3NlbnNlLnNlbnNlTnVtYmVyfWA7XG4gICAgaWYgKHRoaXMud3JvbmdTZW5zZUtleXMuaGFzKGtleSkpIHJldHVybjtcblxuICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcblxuICAgIGlmIChzZW5zZS5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdFNlbnNlKGVudHJ5LCBzZW5zZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlV3JvbmdTZW5zZShlbnRyeSwgZ3JvdXAucG9zLCBzZW5zZSwga2V5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvcnJlY3RTZW5zZShlbnRyeTogTGV4aWNvbkVudHJ5LCBzZW5zZTogRGVmaW5pdGlvblNlbnNlKTogdm9pZCB7XG4gICAgdGhpcy5lbnRyeVNvbHZlZCA9IHRydWU7XG4gICAgdGhpcy5jb3JyZWN0Q291bnQgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGNvbnN0IGJvbnVzID0gTWF0aC5taW4oNDAsICh0aGlzLnN0cmVhayAtIDEpICogMTUpO1xuICAgIHRoaXMuc2NvcmUgKz0gMTAwICsgYm9udXM7XG5cbiAgICBwbGF5U3RhbXBUaHVkKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAvLyBEcmF3IGFjY3VyYXRlIHdhdGVyY29sb3IgbWFyZ2luIHNrZXRjaFxuICAgIHRoaXMuc2tldGNoQ2FudmFzLnNob3dTa2V0Y2goc2Vuc2Uuc2tldGNoSWQsIGZhbHNlKTtcbiAgICB0aGlzLnNrZXRjaENhcHRpb24udGV4dENvbnRlbnQgPSBzZW5zZS5za2V0Y2hDYXB0aW9uO1xuXG4gICAgLy8gSW5rIHN0YW1wIHRodWQgYW5pbWF0aW9uICsgc3BhcmtsZSBidXJzdFxuICAgIGdzYXAuZnJvbVRvKFxuICAgICAgdGhpcy52ZXJpZmllZFN0YW1wLFxuICAgICAgeyBvcGFjaXR5OiAwLCBzY2FsZTogMi4zLCByb3RhdGlvbjogLTE2IH0sXG4gICAgICB7XG4gICAgICAgIG9wYWNpdHk6IDEsXG4gICAgICAgIHNjYWxlOiAxLFxuICAgICAgICByb3RhdGlvbjogLTcsXG4gICAgICAgIGR1cmF0aW9uOiAwLjI4LFxuICAgICAgICBlYXNlOiAnYmFjay5vdXQoMS43KScsXG4gICAgICB9XG4gICAgKTtcbiAgICBnc2FwLmZyb21UbyhcbiAgICAgIHRoaXMubm90ZWJvb2tQYWdlLFxuICAgICAgeyBzY2FsZTogMC45OTIgfSxcbiAgICAgIHsgc2NhbGU6IDEsIGR1cmF0aW9uOiAwLjIyLCBlYXNlOiAnZWxhc3RpYy5vdXQoMSwgMC41KScgfVxuICAgICk7XG4gICAgdGhpcy5kZXNrQ2FudmFzLmJ1cnN0VmVyaWZpZWQoMC4zOCwgMC41OCk7XG5cbiAgICAvLyBVcGRhdGUgZmVlZGJhY2sgc3RyaXAgJiBOZXh0IGJ1dHRvblxuICAgIHRoaXMuZmVlZGJhY2tTdHJpcC5jbGFzc05hbWUgPSAnZmVlZGJhY2stc3RyaXAgc3VjY2Vzcyc7XG4gICAgdGhpcy5mZWVkYmFja1RleHQudGV4dENvbnRlbnQgPSBgRGVjb2RlZCEgJHtlbnRyeS5hcmNoaXZpc3RGYWN0fWA7XG4gICAgY29uc3QgaXNMYXN0ID0gdGhpcy5lbnRyeUluZGV4ID49IHRoaXMuZXhwZWRpdGlvbkVudHJpZXMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmJ0bk5leHQudGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnRmluaXNoIExvZyBcdTI3MTMnIDogJ05leHQgRW50cnkgXHUyMTkyJztcbiAgICB0aGlzLmJ0bk5leHQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuXG4gICAgdGhpcy5yZW5kZXJTZW5zZXMoZW50cnkpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdyb25nU2Vuc2UoXG4gICAgZW50cnk6IExleGljb25FbnRyeSxcbiAgICBwb3M6IFBhcnRPZlNwZWVjaCxcbiAgICBzZW5zZTogRGVmaW5pdGlvblNlbnNlLFxuICAgIGtleTogc3RyaW5nXG4gICk6IHZvaWQge1xuICAgIHRoaXMud3JvbmdTZW5zZUtleXMuYWRkKGtleSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICBwbGF5U2NyaWJibGVXcm9uZygpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuXG4gICAgLy8gRHJhdyBjb21pY2FsIHdyb25nIHdhdGVyY29sb3IgbWFyZ2luIHNrZXRjaCB3aXRoIHJlZC1pbmsgWCBzY3JpYmJsZVxuICAgIHRoaXMuc2tldGNoQ2FudmFzLnNob3dTa2V0Y2goc2Vuc2Uuc2tldGNoSWQsIHRydWUpO1xuICAgIHRoaXMuc2tldGNoQ2FwdGlvbi50ZXh0Q29udGVudCA9IGBPb3BzOiAke3NlbnNlLnNrZXRjaENhcHRpb259YDtcblxuICAgIC8vIE1pbGQgc2V0YmFjayBzaGFrZSBvbiBpbmRleCBjYXJkXG4gICAgZ3NhcC5mcm9tVG8oXG4gICAgICB0aGlzLmluZGV4Q2FyZCxcbiAgICAgIHsgeDogLTcgfSxcbiAgICAgIHsgeDogMCwgZHVyYXRpb246IDAuMzIsIGVhc2U6ICdlbGFzdGljLm91dCgxLjIsIDAuMzUpJyB9XG4gICAgKTtcblxuICAgIGNvbnN0IHBvc0hpbnQgPVxuICAgICAgcG9zICE9PSBlbnRyeS5jb3JyZWN0UG9zXG4gICAgICAgID8gYCBUcnkgc3dpdGNoaW5nIHRvIGFub3RoZXIgUGFydC1vZi1TcGVlY2ggdGFiIWBcbiAgICAgICAgOiAnJztcbiAgICB0aGlzLmZlZWRiYWNrU3RyaXAuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLXN0cmlwIGVycm9yJztcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC50ZXh0Q29udGVudCA9IGAke3NlbnNlLndyb25nTm90ZSA/PyAnVGhhdCBzZW5zZSBkb2VzIG5vdCBmaXQgdGhlIHNlbnRlbmNlLid9JHtwb3NIaW50fWA7XG5cbiAgICB0aGlzLnJlbmRlclNlbnNlcyhlbnRyeSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIC8vIEJyaWVmIHBhdXNlIHNvIHRoZSBwbGF5ZXIgc2VlcyB0aGUgY3Jvc3NlZC1vdXQgc2tldGNoIGJlZm9yZSBPdXQgb2YgUGFnZSBUdXJuc1xuICAgICAgZ3NhcC5kZWxheWVkQ2FsbCgwLjg1LCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoRXhwZWRpdGlvbihmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBuZXh0RW50cnkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuZW50cnlTb2x2ZWQpIHJldHVybjtcblxuICAgIGlmICh0aGlzLmVudHJ5SW5kZXggKyAxID49IHRoaXMuZXhwZWRpdGlvbkVudHJpZXMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmZpbmlzaEV4cGVkaXRpb24odHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBsYXlQYWdlVHVybigpO1xuICAgICAgdGhpcy5sb2FkRW50cnkodGhpcy5lbnRyeUluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hFeHBlZGl0aW9uKHdvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gd29uID8gJ3ZpY3RvcnknIDogJ2dhbWVvdmVyJztcbiAgICBpZiAod29uKSB7XG4gICAgICAvLyBCb251cyBmb3IgcmVtYWluaW5nIHBhZ2UgdHVybnNcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5saXZlcyAqIDI1O1xuICAgICAgdGhpcy5yZWNvcmRzLmV4cGVkaXRpb25zQ29tcGxldGVkICs9IDE7XG4gICAgICBwbGF5RmFuZmFyZSgpO1xuICAgICAgdGhpcy5kZXNrQ2FudmFzLmJ1cnN0VmVyaWZpZWQoMC41LCAwLjQ1KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICB2b2lkIHNhdmVTdGF0ZSgnbGV4aWNvbl9yZWNvcmRzJywgdGhpcy5yZWNvcmRzKTtcblxuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHRoaXMuYXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5jb3JyZWN0Q291bnQgLyB0aGlzLmF0dGVtcHRzKSAqIDEwMCkgOiAwO1xuXG4gICAgdGhpcy5yZXN1bHRCYWRnZS50ZXh0Q29udGVudCA9IHdvbiA/ICdFeHBlZGl0aW9uIENvbXBsZXRlJyA6ICdPdXQgb2YgUGFnZSBUdXJucyc7XG4gICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IHdvbiA/ICdGaWVsZCBMb2cgVmVyaWZpZWQhJyA6ICdJbmt3ZWxsIFJhbiBEcnkhJztcbiAgICB0aGlzLnJlc3VsdERlc2MudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gYFlvdSBkZWNvZGVkIGFsbCAke3RoaXMuZXhwZWRpdGlvbkVudHJpZXMubGVuZ3RofSBleHBsb3JlciBlbnRyaWVzIGFuZCBpbGx1c3RyYXRlZCB0aGUgbWFyZ2luIGFyY2hpdmUgd2l0aCAke2FjY3VyYWN5fSUgYWNjdXJhY3kuYFxuICAgICAgOiBgWW91IGRlY29kZWQgJHt0aGlzLmNvcnJlY3RDb3VudH0gb2YgJHt0aGlzLmV4cGVkaXRpb25FbnRyaWVzLmxlbmd0aH0gZW50cmllcyBiZWZvcmUgcnVubmluZyBvdXQgb2YgcGFnZSB0dXJucy4gUmVhZHkgdG8gdHJ5IGFnYWluP2A7XG4gICAgdGhpcy5yZXNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnJlc0FjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gICAgdGhpcy5yZXNCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMucmVjb3Jkcy5iZXN0U2NvcmUpO1xuICAgIHRoaXMuYnRuUmVwbGF5LnRleHRDb250ZW50ID0gd29uID8gJ05ldyBFeHBlZGl0aW9uJyA6ICdSZXRyeSBFeHBlZGl0aW9uJztcblxuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmV4cGVkaXRpb25FbnRyaWVzLmxlbmd0aCB8fCBFTlRSSUVTX1BFUl9FWFBFRElUSU9OO1xuICAgIHRoaXMudmFsRW50cnkudGV4dENvbnRlbnQgPSBgJHtNYXRoLm1pbih0aGlzLmVudHJ5SW5kZXggKyAxLCB0b3RhbCl9IC8gJHt0b3RhbH1gO1xuICAgIHRoaXMudmFsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy52YWxTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zdHJlYWspO1xuXG4gICAgdGhpcy5wYWdlUGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1BWF9QQUdFX1RVUk5TOyBpKyspIHtcbiAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpcC5jbGFzc05hbWUgPSBgcGFnZS1waXAke2kgPj0gdGhpcy5saXZlcyA/ICcgc3BlbnQnIDogJyd9YDtcbiAgICAgIHRoaXMucGFnZVBpcHMuYXBwZW5kQ2hpbGQocGlwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRlc2tDYW52YXMudXBkYXRlKGR0KTtcbiAgICB0aGlzLnNrZXRjaENhbnZhcy51cGRhdGUoZHQpO1xuICAgIHRoaXMuZGVza0NhbnZhcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCh0czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0VHMgPSB0cztcbiAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKChuZXh0VHMpID0+IHRoaXMubG9vcChuZXh0VHMpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5jdXJyZW50RW50cnkoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX1BBR0VfVFVSTlMsXG4gICAgICBlbnRyeUluZGV4OiB0aGlzLmVudHJ5SW5kZXgsXG4gICAgICB0b3RhbEVudHJpZXM6IHRoaXMuZXhwZWRpdGlvbkVudHJpZXMubGVuZ3RoIHx8IEVOVFJJRVNfUEVSX0VYUEVESVRJT04sXG4gICAgICBjdXJyZW50V29yZDogZW50cnk/LmhlYWR3b3JkID8/ICcnLFxuICAgICAgYWN0aXZlUG9zOiB0aGlzLmFjdGl2ZVBvcyxcbiAgICAgIGVudHJ5U29sdmVkOiB0aGlzLmVudHJ5U29sdmVkLFxuICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHMsXG4gICAgICBjb3JyZWN0Q291bnQ6IHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5yZWNvcmRzLmJlc3RTY29yZSxcbiAgICAgIG11dGVkOiBpc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogdGhpcy5lbnRyeUluZGV4LFxuICAgICAgICB5OiB0aGlzLmxpdmVzLFxuICAgICAgICByYW5rOiB0aGlzLnNjb3JlID49IDgwMCA/ICdNYXN0ZXIgQXJjaGl2aXN0JyA6ICdGaWVsZCBBcmNoaXZpc3QnLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckRlYnVnSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RQb3MocG9zOiBQYXJ0T2ZTcGVlY2gpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zZWxlY3RQb3MocG9zKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RTZW5zZShzZW5zZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zZWxlY3RTZW5zZShzZW5zZUluZGV4KTtcbiAgICAgIH0sXG4gICAgICBuZXh0RW50cnkoKTogdm9pZCB7XG4gICAgICAgIHNlbGYubmV4dEVudHJ5KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRFeHBlZGl0aW9uKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0RXhwZWRpdGlvbigpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbm5ldyBGaWVsZExvZ0xleGljb25HYW1lKCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQUFBLFdBQVMsdUJBQXVCLE1BQU07QUFBRSxRQUFJLFNBQVMsUUFBUTtBQUFFLFlBQU0sSUFBSSxlQUFlLDJEQUEyRDtBQUFBLElBQUc7QUFBRSxXQUFPO0FBQUEsRUFBTTtBQUVySyxXQUFTLGVBQWUsVUFBVSxZQUFZO0FBQUUsYUFBUyxZQUFZLE9BQU8sT0FBTyxXQUFXLFNBQVM7QUFBRyxhQUFTLFVBQVUsY0FBYztBQUFVLGFBQVMsWUFBWTtBQUFBLEVBQVk7QUFZdEwsTUFBSSxVQUFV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O0FBQ2hCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxrQkFBd0I7QUFDdEIsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQUksb0JBQW9COyIsCiAgIm5hbWVzIjogWyJfaXNTdHJpbmciLCAiX2lzRnVuY3Rpb24iLCAiX2lzTnVtYmVyIiwgIl9pc1VuZGVmaW5lZCIsICJfaXNPYmplY3QiLCAiX2lzTm90RmFsc2UiLCAiX3dpbmRvd0V4aXN0cyIsICJfaXNGdW5jT3JTdHJpbmciLCAiX2luc3RhbGwiLCAiX21pc3NpbmdQbHVnaW4iLCAiX3dhcm4iLCAiX2FkZEdsb2JhbCIsICJfZW1wdHlGdW5jIiwgIl9oYXJuZXNzIiwgIl9nZXRDYWNoZSIsICJfZ2V0UHJvcGVydHkiLCAiX2ZvckVhY2hOYW1lIiwgIl9yb3VuZCIsICJfcm91bmRQcmVjaXNlIiwgIl9wYXJzZVJlbGF0aXZlIiwgIl9hcnJheUNvbnRhaW5zQW55IiwgIl9sYXp5UmVuZGVyIiwgIl9pc1JldmVydFdvcnRoeSIsICJfbGF6eVNhZmVSZW5kZXIiLCAiX251bWVyaWNJZlBvc3NpYmxlIiwgIl9wYXNzVGhyb3VnaCIsICJfc2V0RGVmYXVsdHMiLCAiZGVmYXVsdHMiLCAiX3NldEtleWZyYW1lRGVmYXVsdHMiLCAiX21lcmdlIiwgIl9tZXJnZURlZXAiLCAiX2NvcHlFeGNsdWRpbmciLCAiX2luaGVyaXREZWZhdWx0cyIsICJfYXJyYXlzTWF0Y2giLCAiX2FkZExpbmtlZExpc3RJdGVtIiwgIl9yZW1vdmVMaW5rZWRMaXN0SXRlbSIsICJfcmVtb3ZlRnJvbVBhcmVudCIsICJfdW5jYWNoZSIsICJfcmVjYWNoZUFuY2VzdG9ycyIsICJfcmV3aW5kU3RhcnRBdCIsICJfaGFzTm9QYXVzZWRBbmNlc3RvcnMiLCAiX2VsYXBzZWRDeWNsZUR1cmF0aW9uIiwgIl9hbmltYXRpb25DeWNsZSIsICJfcGFyZW50VG9DaGlsZFRvdGFsVGltZSIsICJfc2V0RW5kIiwgIl9hbGlnblBsYXloZWFkIiwgIl9wb3N0QWRkQ2hlY2tzIiwgInRpbWVsaW5lIiwgIl9hZGRUb1RpbWVsaW5lIiwgIl9zY3JvbGxUcmlnZ2VyIiwgIl9hdHRlbXB0SW5pdFR3ZWVuIiwgIl9wYXJlbnRQbGF5aGVhZElzQmVmb3JlU3RhcnQiLCAiX2lzRnJvbU9yRnJvbVN0YXJ0IiwgIl9yZW5kZXJaZXJvRHVyYXRpb25Ud2VlbiIsICJfZmluZE5leHRQYXVzZVR3ZWVuIiwgIl9zZXREdXJhdGlvbiIsICJfb25VcGRhdGVUb3RhbER1cmF0aW9uIiwgIl9wYXJzZVBvc2l0aW9uIiwgIl9jcmVhdGVUd2VlblR5cGUiLCAiX2NvbmRpdGlvbmFsUmV0dXJuIiwgIl9jbGFtcCIsICJnZXRVbml0IiwgImNsYW1wIiwgIl9pc0FycmF5TGlrZSIsICJfZmxhdHRlbiIsICJ0b0FycmF5IiwgInNlbGVjdG9yIiwgInNodWZmbGUiLCAiZGlzdHJpYnV0ZSIsICJfcm91bmRNb2RpZmllciIsICJzbmFwIiwgInJhbmRvbSIsICJwaXBlIiwgInVuaXRpemUiLCAibm9ybWFsaXplIiwgIl93cmFwQXJyYXkiLCAid3JhcCIsICJ2YWx1ZSIsICJ3cmFwWW95byIsICJfcmVwbGFjZVJhbmRvbSIsICJtYXBSYW5nZSIsICJpbnRlcnBvbGF0ZSIsICJwIiwgImZ1bmMiLCAiaSIsICJfZ2V0TGFiZWxJbkRpcmVjdGlvbiIsICJfY2FsbGJhY2siLCAiY29udGV4dCIsICJfaW50ZXJydXB0IiwgIl9jcmVhdGVQbHVnaW4iLCAiY29uZmlnIiwgIl9odWUiLCAic3BsaXRDb2xvciIsICJfY29sb3JPcmRlckRhdGEiLCAidiIsICJfZm9ybWF0Q29sb3JzIiwgIl9jb2xvclN0cmluZ0ZpbHRlciIsICJfbGlzdGVuZXJzIiwgIl90aWNrIiwgIl93YWtlIiwgIl9wYXJzZU9iamVjdEluU3RyaW5nIiwgIl92YWx1ZUluUGFyZW50aGVzZXMiLCAiX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nIiwgIl9pbnZlcnRFYXNlIiwgIl9wYXJzZUVhc2UiLCAiX2luc2VydEVhc2UiLCAiZWFzZU91dCIsICJlYXNlSW5PdXQiLCAiX2Vhc2VJbk91dEZyb21PdXQiLCAiX2NvbmZpZ0VsYXN0aWMiLCAiYW1wbGl0dWRlIiwgInBlcmlvZCIsICJfY29uZmlnQmFjayIsICJvdmVyc2hvb3QiLCAiR1NDYWNoZSIsICJBbmltYXRpb24iLCAiX3Jlc29sdmUiLCAiVGltZWxpbmUiLCAicmVuZGVyIiwgImdldEJ5SWQiLCAiZ2V0VHdlZW5zT2YiLCAiX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4iLCAiX2FkZFByb3BUd2VlbiIsICJfcHJvY2Vzc1ZhcnMiLCAiX2NoZWNrUGx1Z2luIiwgIl9pbml0VHdlZW4iLCAiX3VwZGF0ZVByb3BUd2VlbnMiLCAiX2FkZEFsaWFzZXNUb1ZhcnMiLCAiX3BhcnNlS2V5ZnJhbWUiLCAiX3BhcnNlRnVuY09yU3RyaW5nIiwgIlR3ZWVuIiwgImEiLCAiX3NldHRlclBsYWluIiwgIl9zZXR0ZXJGdW5jIiwgIl9zZXR0ZXJGdW5jV2l0aFBhcmFtIiwgIl9zZXR0ZXJBdHRyaWJ1dGUiLCAiX2dldFNldHRlciIsICJfcmVuZGVyUGxhaW4iLCAiX3JlbmRlckJvb2xlYW4iLCAiX3JlbmRlckNvbXBsZXhTdHJpbmciLCAiX3JlbmRlclByb3BUd2VlbnMiLCAiX2FkZFBsdWdpbk1vZGlmaWVyIiwgIl9raWxsUHJvcFR3ZWVuc09mIiwgIl9zZXR0ZXJXaXRoTW9kaWZpZXIiLCAiX3NvcnRQcm9wVHdlZW5zQnlQcmlvcml0eSIsICJQcm9wVHdlZW4iLCAiX2Rpc3BhdGNoIiwgIl9vbk1lZGlhQ2hhbmdlIiwgIkNvbnRleHQiLCAiZiIsICJtYXRjaE1lZGlhIiwgInQiLCAiTWF0Y2hNZWRpYSIsICJwcm9wZXJ0eSIsICJ1bml0IiwgInVuY2FjaGUiLCAiX3NldERlZmF1bHRzMiIsICJfZ2V0UGx1Z2luUHJvcFR3ZWVuIiwgIl9hZGRNb2RpZmllcnMiLCAiX2J1aWxkTW9kaWZpZXJQbHVnaW4iLCAiaW5pdCIsICJ0d2VlbiIsICJuYW1lIiwgIl93aW4iLCAiX2RvYyIsICJfcmV2ZXJ0aW5nIiwgIl93aW5kb3dFeGlzdHMiLCAiX2JpZ051bSIsICJfcmVuZGVyQ1NTUHJvcCIsICJfcmVuZGVyUHJvcFdpdGhFbmQiLCAiX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nIiwgIl9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZCIsICJfcmVuZGVyUm91bmRlZENTU1Byb3AiLCAiX3JlbmRlck5vblR3ZWVuaW5nVmFsdWUiLCAiX3JlbmRlck5vblR3ZWVuaW5nVmFsdWVPbmx5QXRFbmQiLCAiX3NldHRlckNTU1N0eWxlIiwgIl9zZXR0ZXJDU1NQcm9wIiwgIl9zZXR0ZXJUcmFuc2Zvcm0iLCAiX3NldHRlclNjYWxlIiwgIl9zZXR0ZXJTY2FsZVdpdGhSZW5kZXIiLCAiX3NldHRlclRyYW5zZm9ybVdpdGhSZW5kZXIiLCAiX3NhdmVTdHlsZSIsICJfcmVtb3ZlSW5kZXBlbmRlbnRUcmFuc2Zvcm1zIiwgIl9yZXZlcnRTdHlsZSIsICJfZ2V0U3R5bGVTYXZlciIsICJfY3JlYXRlRWxlbWVudCIsICJfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSIsICJfY2hlY2tQcm9wUHJlZml4IiwgIl9pbml0Q29yZSIsICJfZ2V0UmVwYXJlbnRlZENsb25lQkJveCIsICJfZ2V0QXR0cmlidXRlRmFsbGJhY2tzIiwgIl9nZXRCQm94IiwgIl9pc1NWRyIsICJfcmVtb3ZlUHJvcGVydHkiLCAiX2FkZE5vblR3ZWVuaW5nUFQiLCAiX2NvbnZlcnRUb1VuaXQiLCAiX2dldCIsICJfdHdlZW5Db21wbGV4Q1NTU3RyaW5nIiwgIl9jb252ZXJ0S2V5d29yZHNUb1BlcmNlbnRhZ2VzIiwgIl9yZW5kZXJDbGVhclByb3BzIiwgIl9pc051bGxUcmFuc2Zvcm0iLCAiX2dldENvbXB1dGVkVHJhbnNmb3JtTWF0cml4QXNBcnJheSIsICJfZ2V0TWF0cml4IiwgIl9hcHBseVNWR09yaWdpbiIsICJfcGFyc2VUcmFuc2Zvcm0iLCAiX2ZpcnN0VHdvT25seSIsICJfYWRkUHhUcmFuc2xhdGUiLCAiX3JlbmRlck5vbjNEVHJhbnNmb3JtcyIsICJfcmVuZGVyQ1NTVHJhbnNmb3JtcyIsICJfcmVuZGVyU1ZHVHJhbnNmb3JtcyIsICJfYWRkUm90YXRpb25hbFByb3BUd2VlbiIsICJfYXNzaWduIiwgIl9hZGRSYXdUcmFuc2Zvcm1QVHMiLCAiaW5pdCIsICJyZW5kZXIiLCAibG9hZGVkIl0KfQo=
