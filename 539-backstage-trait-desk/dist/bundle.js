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

  // src/data/files.ts
  var CHARACTER_FILES = [
    {
      id: "pippa",
      fileNumber: 1,
      name: "Pippa Quill",
      roleTitle: "Rooftop Inventor",
      storyTitle: "The Clockwork Glider Contest",
      synopsis: "A sudden gust snaps Pippa\u2019s wooden glider wing two minutes before the town showcase.",
      portraitPath: "assets/portraits/pippa.png",
      difficultyLabel: "Act I \xB7 Apprentice",
      timeLimitSec: 75,
      traits: [
        {
          id: "resourceful",
          label: "Resourceful",
          tagline: "Solves problems with whatever is on hand",
          color: "#2c6e58"
        },
        {
          id: "generous",
          label: "Generous",
          tagline: "Shares willingly to help someone else",
          color: "#8f4a22"
        }
      ],
      evidence: [
        {
          id: "pippa-1",
          kind: "action",
          text: "Pippa bent a broken umbrella spoke, tied it with her shoelace, and rebuilt the glider wing in two minutes.",
          matchesTraitId: "resourceful",
          hint: "Using everyday scraps to fix a broken wing proves she is Resourceful!"
        },
        {
          id: "pippa-2",
          kind: "dialogue",
          text: "\u201CHere, take my last spare brass spring!\u201D Pippa called, tossing the part to a rival whose kite had stalled.",
          matchesTraitId: "generous",
          hint: "Giving away her last spare part to a rival shows she is Generous!"
        },
        {
          id: "pippa-3",
          kind: "action",
          text: "Pippa pushed her brass goggles up onto her curls and watched white clouds drift over the square.",
          matchesTraitId: null,
          hint: "That is just a setting detail\u2014it does not prove either trait."
        }
      ]
    },
    {
      id: "bram",
      fileNumber: 2,
      name: "Bram Bramble",
      roleTitle: "Lantern Apprentice",
      storyTitle: "The Misty River Bridge",
      synopsis: "At dusk, Bram spots a stray puppy stranded near the swaying wooden footbridge.",
      portraitPath: "assets/portraits/bram.png",
      difficultyLabel: "Act II \xB7 Rising Star",
      timeLimitSec: 80,
      traits: [
        {
          id: "impulsive",
          label: "Impulsive",
          tagline: "Acts quickly without stopping to think",
          color: "#a1382d"
        },
        {
          id: "courageous",
          label: "Courageous",
          tagline: "Faces danger bravely to protect others",
          color: "#2d5c88"
        }
      ],
      evidence: [
        {
          id: "bram-1",
          kind: "action",
          text: "Without reading the warning sign or testing the loose planks, Bram sprinted straight onto the creaking bridge.",
          matchesTraitId: "impulsive",
          hint: "Rushing onto a loose bridge without checking first shows he is Impulsive!"
        },
        {
          id: "bram-2",
          kind: "dialogue",
          text: "\u201CStay behind my lantern!\u201D Bram shouted, stepping into the howling wind to guide the frightened puppy home.",
          matchesTraitId: "courageous",
          hint: "Braving the howling storm to protect a frightened puppy proves he is Courageous!"
        },
        {
          id: "bram-3",
          kind: "action",
          text: "Bram rolled his parchment map neatly and tucked it beside his ochre wool scarf.",
          matchesTraitId: null,
          hint: "Packing a map is an ordinary habit, not proof of a bold character trait."
        },
        {
          id: "bram-4",
          kind: "dialogue",
          text: "\u201CThis lantern oil smells like warm pine needles,\u201D Bram remarked as twilight settled.",
          matchesTraitId: null,
          hint: "Commenting on a smell is just sensory description, not trait evidence."
        }
      ]
    },
    {
      id: "mira",
      fileNumber: 3,
      name: "Mira Tidecaller",
      roleTitle: "Harbor Courier",
      storyTitle: "Storm at Pebble Pier",
      synopsis: "Sideways rain pelts the stone docks while Mira finishes her evening parcel route.",
      portraitPath: "assets/portraits/mira.png",
      difficultyLabel: "Act III \xB7 Featured Lead",
      timeLimitSec: 95,
      traits: [
        {
          id: "empathetic",
          label: "Empathetic",
          tagline: "Notices and cares deeply about others\u2019 feelings",
          color: "#7d3f75"
        },
        {
          id: "cautious",
          label: "Cautious",
          tagline: "Checks carefully to avoid unnecessary danger",
          color: "#2c6e58"
        },
        {
          id: "determined",
          label: "Determined",
          tagline: "Keeps going even when things get tough",
          color: "#8f4a22"
        }
      ],
      evidence: [
        {
          id: "mira-1",
          kind: "action",
          text: "Seeing a shivering hedgehog under a crate, Mira wrapped it in her own dry blanket and hummed softly to calm it.",
          matchesTraitId: "empathetic",
          hint: "Comforting and warming a shivering creature proves Mira is Empathetic!"
        },
        {
          id: "mira-2",
          kind: "dialogue",
          text: "\u201CLet\u2019s test the slick stones with our boots first,\u201D Mira warned. \u201COne hasty step could send us into the tide.\u201D",
          matchesTraitId: "cautious",
          hint: "Testing slippery rocks before stepping shows she is Cautious!"
        },
        {
          id: "mira-3",
          kind: "action",
          text: "Even as cold gusts soaked her coat, Mira gripped her wicker basket tighter and marched on to the lighthouse door.",
          matchesTraitId: "determined",
          hint: "Refusing to quit in a storm shows Mira is Determined!"
        },
        {
          id: "mira-4",
          kind: "action",
          text: "Mira counted three harbor seagulls perched in a row atop the red brass bell.",
          matchesTraitId: null,
          hint: "Counting seagulls is background flavor\u2014look for actions that reveal her traits."
        }
      ]
    },
    {
      id: "otto",
      fileNumber: 4,
      name: "Otto Gearhart",
      roleTitle: "Clocktower Apprentice",
      storyTitle: "The Silent Noon Chime",
      synopsis: "The grand town clock stops ringing at noon, and everyone assumes the mainspring broke.",
      portraitPath: "assets/portraits/otto.png",
      difficultyLabel: "Act IV \xB7 Headliner",
      timeLimitSec: 100,
      traits: [
        {
          id: "observant",
          label: "Observant",
          tagline: "Spots tiny details others overlook",
          color: "#2d5c88"
        },
        {
          id: "patient",
          label: "Patient",
          tagline: "Stays calm and steady without rushing",
          color: "#2c6e58"
        },
        {
          id: "humble",
          label: "Humble",
          tagline: "Shares credit instead of bragging",
          color: "#7d3f75"
        }
      ],
      evidence: [
        {
          id: "otto-1",
          kind: "action",
          text: "Peering through his magnifying glass, Otto spotted a single silver thread jammed inside the third gear tooth.",
          matchesTraitId: "observant",
          hint: "Noticing a tiny thread everyone else missed proves Otto is Observant!"
        },
        {
          id: "otto-2",
          kind: "dialogue",
          text: "\u201CNo need to hurry,\u201D Otto murmured, calmly testing each brass pin one by one for half an hour until the chime clicked.",
          matchesTraitId: "patient",
          hint: "Working steadily for half an hour without rushing shows he is Patient!"
        },
        {
          id: "otto-3",
          kind: "dialogue",
          text: "\u201CI only saw it because the baker opened the high window for light,\u201D Otto smiled, sharing the applause with everyone.",
          matchesTraitId: "humble",
          hint: "Giving credit to others instead of boasting shows Otto is Humble!"
        },
        {
          id: "otto-4",
          kind: "action",
          text: "Otto polished his round brass spectacles on his tweed sleeve before sitting down to tea.",
          matchesTraitId: null,
          hint: "Cleaning glasses is an everyday motion, not evidence for any badge here."
        },
        {
          id: "otto-5",
          kind: "action",
          text: "The tall oak doors of the belfry creaked slightly whenever the noon breeze blew.",
          matchesTraitId: null,
          hint: "That describes the building, not Otto\u2019s own actions or words!"
        }
      ]
    },
    {
      id: "zara",
      fileNumber: 5,
      name: "Zara Starling",
      roleTitle: "Backstage Stagehand",
      storyTitle: "Opening Night Curtain",
      synopsis: "Ten seconds before curtain rise, the painted moon backdrop jams halfway up the rafters.",
      portraitPath: "assets/portraits/zara.png",
      difficultyLabel: "Act V \xB7 Grand Finale",
      timeLimitSec: 105,
      traits: [
        {
          id: "stubborn",
          label: "Stubborn",
          tagline: "Refuses to back down or change course",
          color: "#a1382d"
        },
        {
          id: "resourceful",
          label: "Resourceful",
          tagline: "Invents clever fixes using nearby tools",
          color: "#2c6e58"
        },
        {
          id: "encouraging",
          label: "Encouraging",
          tagline: "Lifts others\u2019 confidence with warm support",
          color: "#8f4a22"
        }
      ],
      evidence: [
        {
          id: "zara-1",
          kind: "dialogue",
          text: "\u201CI don\u2019t care if the pulley is jammed\u2014we are NOT canceling tonight\u2019s show!\u201D Zara insisted, planting her boots by the ropes.",
          matchesTraitId: "stubborn",
          hint: "Refusing to budge or cancel despite the jam shows Zara is Stubborn!"
        },
        {
          id: "zara-2",
          kind: "action",
          text: "Grabbing a wooden broomstick and a spare sandbag, Zara rigged a makeshift lever to lift the stuck moon smooth and high.",
          matchesTraitId: "resourceful",
          hint: "Turning a broomstick and sandbag into a working lever proves she is Resourceful!"
        },
        {
          id: "zara-3",
          kind: "dialogue",
          text: "\u201CYou know every single line\u2014take a deep breath and go shine!\u201D Zara cheered, giving the nervous lead actor a thumbs-up.",
          matchesTraitId: "encouraging",
          hint: "Cheering up a nervous actor right before showtime shows she is Encouraging!"
        },
        {
          id: "zara-4",
          kind: "action",
          text: "Zara coiled twenty feet of hemp stage rope beside the burgundy velvet curtain wings.",
          matchesTraitId: null,
          hint: "Coiling rope is routine stage work\u2014it doesn\u2019t match any of the three badges."
        },
        {
          id: "zara-5",
          kind: "dialogue",
          text: "\u201CThe brass footlights look extra bright from the catwalk tonight,\u201D Zara noted.",
          matchesTraitId: null,
          hint: "That is just a comment about the theater lights, not trait evidence."
        }
      ]
    }
  ];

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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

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
        const loaded = [];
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
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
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
        return { loaded, failed };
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
  var TRACKS = {
    bgm: "assets/audio/backstage_bgm.mp3",
    paper_rustle: "assets/audio/paper_rustle.wav",
    pushpin_snap: "assets/audio/pushpin_snap.wav",
    wrong_buzz: "assets/audio/wrong_buzz.wav",
    clock_tick: "assets/audio/clock_tick.wav",
    bell_chime: "assets/audio/bell_chime.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    applause: "assets/audio/applause.wav"
  };
  var BackstageAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.85,
        muted: initialMuted,
        muteStorageKey: "backstage_trait_desk_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      });
    }
    playSfx(key, volume = 0.85, jitter = 0.04) {
      this.manager.playSfx(key, { volume, jitter });
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    setMuted(muted) {
      this.manager.setMuted(muted);
    }
  };

  // src/canvasFx.ts
  var CONFETTI_COLORS = ["#f4c44e", "#38a169", "#e05a47", "#fff8e8", "#4aa3df", "#d97736"];
  var DeskCanvasFx = class {
    bgCanvas;
    bgCtx;
    fxCanvas;
    fxCtx;
    bgImg;
    bgLoaded = false;
    width = 1280;
    height = 720;
    dpr = 1;
    time = 0;
    dust = [];
    confetti = [];
    sparkles = [];
    shakeTimer = 0;
    shakeIntensity = 0;
    onResizeBound;
    constructor(bgCanvas, fxCanvas) {
      this.bgCanvas = bgCanvas;
      this.fxCanvas = fxCanvas;
      const bgCtx = bgCanvas.getContext("2d");
      const fxCtx = fxCanvas.getContext("2d");
      if (!bgCtx || !fxCtx) {
        throw new Error("Could not initialize 2D desk canvas contexts");
      }
      this.bgCtx = bgCtx;
      this.fxCtx = fxCtx;
      this.bgImg = new Image();
      this.bgImg.onload = () => {
        this.bgLoaded = true;
      };
      this.bgImg.src = "assets/backgrounds/desk_bg.png";
      this.initDust();
      this.onResizeBound = () => this.resize();
      window.addEventListener("resize", this.onResizeBound);
      this.resize();
    }
    initDust() {
      this.dust = [];
      for (let i = 0; i < 28; i++) {
        this.dust.push({
          x: Math.random(),
          y: Math.random(),
          r: 1.2 + Math.random() * 2.2,
          vx: 4e-3 + Math.random() * 8e-3,
          vy: -3e-3 + Math.random() * 6e-3,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      for (const [canvas, ctx] of [
        [this.bgCanvas, this.bgCtx],
        [this.fxCanvas, this.fxCtx]
      ]) {
        canvas.width = Math.floor(this.width * this.dpr);
        canvas.height = Math.floor(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      }
    }
    burstSparkles(clientX, clientY, color = "#f7d16c", count = 20) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 80 + Math.random() * 150;
        this.sparkles.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3.5 + Math.random() * 4.5,
          color: i % 3 === 0 ? "#fff6d6" : color,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.3
        });
      }
    }
    burstConfetti(originX, originY) {
      const cx = originX ?? this.width * 0.45;
      const cy = originY ?? this.height * 0.45;
      this.triggerShake(0.3, 6);
      for (let i = 0; i < 95; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
        const speed = 200 + Math.random() * 420;
        this.confetti.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 100,
          w: 8 + Math.random() * 6,
          h: 5 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 11,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          life: 0,
          maxLife: 1.9 + Math.random() * 1.1
        });
      }
    }
    triggerShake(duration = 0.2, intensity = 5) {
      this.shakeTimer = Math.max(this.shakeTimer, duration);
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }
    step(dt) {
      const clamped = Math.min(Math.max(dt, 0), 0.1);
      this.time += clamped;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - clamped);
      }
      for (const m of this.dust) {
        m.x = (m.x + m.vx * clamped) % 1;
        m.y = (m.y + m.vy * clamped + 1) % 1;
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += clamped;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        s.x += s.vx * clamped;
        s.y += s.vy * clamped;
        s.vx *= Math.pow(0.08, clamped);
        s.vy *= Math.pow(0.08, clamped);
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += clamped;
        if (c.life >= c.maxLife) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.x += c.vx * clamped;
        c.y += c.vy * clamped;
        c.vy += 460 * clamped;
        c.vx *= Math.pow(0.45, clamped);
        c.rot += c.vrot * clamped;
      }
    }
    render() {
      this.renderBackdrop();
      this.renderForegroundFx();
    }
    renderBackdrop() {
      const ctx = this.bgCtx;
      const w = this.width;
      const h = this.height;
      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeIntensity * (this.shakeTimer / 0.3);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      if (this.bgLoaded && this.bgImg.naturalWidth > 0) {
        const imgRatio = this.bgImg.naturalWidth / this.bgImg.naturalHeight;
        const viewRatio = w / h;
        let drawW = w;
        let drawH = h;
        let offsetX = 0;
        let offsetY = 0;
        if (viewRatio > imgRatio) {
          drawH = w / imgRatio;
          offsetY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgRatio;
          offsetX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImg, offsetX, offsetY, drawW, drawH);
      } else {
        const fallback = ctx.createRadialGradient(w * 0.2, h * 0.15, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
        fallback.addColorStop(0, "#8d5730");
        fallback.addColorStop(0.55, "#593118");
        fallback.addColorStop(1, "#2b160a");
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, w, h);
      }
      const pulse = 0.94 + Math.sin(this.time * 1.4) * 0.06;
      const lampGrad = ctx.createRadialGradient(
        w * 0.14,
        h * 0.08,
        20,
        w * 0.25,
        h * 0.22,
        Math.max(w, h) * 0.72 * pulse
      );
      lampGrad.addColorStop(0, "rgba(255, 224, 150, 0.22)");
      lampGrad.addColorStop(0.45, "rgba(255, 195, 110, 0.08)");
      lampGrad.addColorStop(1, "rgba(25, 10, 4, 0.28)");
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);
      for (const m of this.dust) {
        const twinkle = 0.55 + 0.45 * Math.sin(this.time * 1.8 + m.phase);
        const px = m.x * w;
        const py = m.y * h;
        const lampBoost = Math.max(0.25, 1 - px / w * 0.65);
        ctx.fillStyle = `rgba(255, 238, 190, ${m.alpha * twinkle * lampBoost})`;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    renderForegroundFx() {
      const ctx = this.fxCtx;
      ctx.clearRect(0, 0, this.width, this.height);
      for (const s of this.sparkles) {
        const t = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, t);
        ctx.translate(s.x, s.y);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        const r = s.size * (0.4 + 0.6 * t);
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? r : r * 0.35;
          const ang = k * Math.PI / 4;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      for (const c of this.confetti) {
        const fade = Math.min(1, (c.maxLife - c.life) / 0.45);
        ctx.save();
        ctx.globalAlpha = Math.max(0, fade);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
        ctx.restore();
      }
    }
    dispose() {
      window.removeEventListener("resize", this.onResizeBound);
    }
  };

  // src/storage.ts
  var STORAGE_KEY = "backstage_trait_desk_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedCount: 1,
    records: {},
    muted: false
  };
  function sanitizeRecord(raw) {
    const obj = raw && typeof raw === "object" ? raw : {};
    const grade = obj.bestGrade === "S" || obj.bestGrade === "A" || obj.bestGrade === "B" ? obj.bestGrade : null;
    return {
      completed: Boolean(obj.completed),
      bestStars: Number.isFinite(obj.bestStars) ? Math.max(0, Math.min(3, Number(obj.bestStars))) : 0,
      bestGrade: grade,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0
    };
  }
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_SAVE);
    const records = {};
    if (raw?.records && typeof raw.records === "object") {
      for (const file of CHARACTER_FILES) {
        if (raw.records[file.id]) {
          records[file.id] = sanitizeRecord(raw.records[file.id]);
        }
      }
    }
    const unlockedCount = Number.isFinite(raw?.unlockedCount) ? Math.max(1, Math.min(CHARACTER_FILES.length, Number(raw.unlockedCount))) : 1;
    return {
      schemaVersion: 1,
      unlockedCount,
      records,
      muted: Boolean(raw?.muted)
    };
  }
  async function saveProgress(data) {
    await saveState(STORAGE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: STORAGE_KEY
    });
  }

  // src/game.ts
  var WRONG_TIME_PENALTY = 8;
  var LOW_TIME_THRESHOLD = 15;
  var MAX_LIVES_DISPLAY = 3;
  function shuffleCards(cards, seed) {
    const arr = [...cards];
    let s = seed || 1;
    for (let i = arr.length - 1; i > 0; i--) {
      s = s * 1664525 + 1013904223 >>> 0;
      const j = s % (i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  function formatClock(sec) {
    const clamped = Math.max(0, Math.ceil(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }
  var BackstageTraitGame = class {
    uiRoot;
    fx;
    audio;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    activeFileIndex = 0;
    shuffledCards = [];
    pinnedByTrait = {};
    usedCardIds = /* @__PURE__ */ new Set();
    selectedCardId = null;
    timeRemaining = 75;
    lastTickSecond = -1;
    mistakes = 0;
    score = 0;
    totalScore = 0;
    paused = false;
    roundLocked = false;
    lastResult = null;
    feedbackText = "";
    feedbackKind = "neutral";
    showApprovedModal = false;
    approvedTimerId = null;
    // Pointer drag state
    dragCardId = null;
    dragGhostEl = null;
    dragOriginEl = null;
    dragStartX = 0;
    dragStartY = 0;
    dragOffsetX = 0;
    dragOffsetY = 0;
    dragMoved = false;
    hoveredTraitId = null;
    rafId = 0;
    lastFrameMs = 0;
    unsubscribeAutoSave = null;
    isCoarsePointer = false;
    constructor(canvas, fxCanvas, uiRoot) {
      this.uiRoot = uiRoot;
      this.fx = new DeskCanvasFx(canvas, fxCanvas);
      this.audio = new BackstageAudio(false);
      this.isCoarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.bindGlobalInputs();
      this.renderUI();
      this.startLoop();
      void this.hydrateSave();
    }
    async hydrateSave() {
      this.save = await loadProgress();
      this.audio.setMuted(this.save.muted);
      this.recomputeTotalScore();
      this.unsubscribeAutoSave = bindAutoSave(() => ({
        ...this.save,
        muted: this.audio.isMuted()
      }));
      this.renderUI();
    }
    recomputeTotalScore() {
      let sum = 0;
      for (const rec of Object.values(this.save.records)) {
        sum += rec.bestScore || 0;
      }
      this.totalScore = sum;
    }
    persistSave() {
      this.save.muted = this.audio.isMuted();
      this.recomputeTotalScore();
      void saveProgress(this.save);
    }
    getActiveFile() {
      return CHARACTER_FILES[this.activeFileIndex] ?? CHARACTER_FILES[0];
    }
    bindGlobalInputs() {
      window.addEventListener("pointerdown", () => {
        this.audio.unlockAndStartBgm();
      }, { once: true });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.toggleMute();
          return;
        }
        if (e.key === "Escape") {
          if (this.selectedCardId) {
            this.selectedCardId = null;
            this.renderUI();
          } else if (this.screen === "playing" || this.screen === "approved" || this.screen === "timeout") {
            this.openFileSelect();
          } else if (this.screen === "select") {
            this.goTitle();
          }
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startNextPlayableFile();
          return;
        }
        if (this.screen === "playing" && !this.roundLocked) {
          const num = Number(e.key);
          if (num >= 1 && num <= 9) {
            const remaining = this.shuffledCards.filter((c) => !this.usedCardIds.has(c.id));
            const card = remaining[num - 1];
            if (card) {
              this.selectCard(card.id);
            }
          }
          const traitHotkeys = ["q", "w", "e"];
          const tIdx = traitHotkeys.indexOf(e.key.toLowerCase());
          if (tIdx >= 0 && this.selectedCardId) {
            const trait = this.getActiveFile().traits[tIdx];
            if (trait && !this.pinnedByTrait[trait.id]) {
              this.attemptPin(this.selectedCardId, trait.id);
            }
          }
        }
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
    }
    startLoop() {
      this.lastFrameMs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameMs) / 1e3));
        this.lastFrameMs = now;
        this.step(dt);
        this.fx.render();
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }
    step(dt) {
      this.fx.step(dt);
      if (this.paused || this.screen !== "playing" || this.roundLocked) {
        return;
      }
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      const wholeSec = Math.ceil(this.timeRemaining);
      if (wholeSec !== this.lastTickSecond) {
        this.lastTickSecond = wholeSec;
        this.updateClockDom();
        if (wholeSec > 0 && wholeSec <= LOW_TIME_THRESHOLD) {
          this.audio.playSfx("clock_tick", 0.6, 0.02);
        }
      }
      if (this.timeRemaining <= 0) {
        this.handleTimeout();
      }
    }
    updateClockDom() {
      const clockEl = this.uiRoot.querySelector("[data-clock]");
      const clockWrap = this.uiRoot.querySelector("[data-clock-wrap]");
      if (clockEl) {
        clockEl.textContent = formatClock(this.timeRemaining);
      }
      if (clockWrap) {
        const isLow = this.timeRemaining <= LOW_TIME_THRESHOLD;
        clockWrap.classList.toggle("is-low", isLow);
      }
    }
    goTitle() {
      this.clearPendingTimers();
      this.cancelDrag();
      this.screen = "title";
      this.renderUI();
    }
    openFileSelect() {
      this.clearPendingTimers();
      this.cancelDrag();
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("paper_rustle", 0.65);
      this.screen = "select";
      this.renderUI();
    }
    startNextPlayableFile() {
      let targetIdx = 0;
      for (let i = 0; i < Math.min(this.save.unlockedCount, CHARACTER_FILES.length); i++) {
        const rec = this.save.records[CHARACTER_FILES[i].id];
        if (!rec?.completed) {
          targetIdx = i;
          break;
        }
        targetIdx = i;
      }
      this.startFile(targetIdx);
    }
    startFile(index) {
      this.clearPendingTimers();
      this.cancelDrag();
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("paper_rustle", 0.75);
      const safeIdx = Math.max(0, Math.min(CHARACTER_FILES.length - 1, index));
      this.activeFileIndex = safeIdx;
      const file = this.getActiveFile();
      this.shuffledCards = shuffleCards(file.evidence, (safeIdx + 1) * 7919 + Date.now() % 997);
      this.pinnedByTrait = {};
      this.usedCardIds.clear();
      this.selectedCardId = null;
      this.timeRemaining = file.timeLimitSec;
      this.lastTickSecond = Math.ceil(this.timeRemaining);
      this.mistakes = 0;
      this.score = 0;
      this.roundLocked = false;
      this.lastResult = null;
      this.showApprovedModal = false;
      this.feedbackKind = "neutral";
      this.feedbackText = this.isCoarsePointer ? "Tap or drag a script card onto its matching Trait Badge." : "Drag a script card onto its matching Trait Badge, or click to select & pin.";
      this.screen = "playing";
      this.renderUI();
      const portfolio = this.uiRoot.querySelector(".portfolio-sheet");
      if (portfolio) {
        gsapWithCSS.fromTo(
          portfolio,
          { y: 18, opacity: 0.7, rotate: -1.5 },
          { y: 0, opacity: 1, rotate: -0.6, duration: 0.36, ease: "power2.out" }
        );
      }
    }
    clearPendingTimers() {
      if (this.approvedTimerId !== null) {
        window.clearTimeout(this.approvedTimerId);
        this.approvedTimerId = null;
      }
    }
    toggleMute() {
      this.audio.toggleMute();
      this.persistSave();
      this.renderUI();
    }
    selectCard(cardId) {
      if (this.roundLocked || this.usedCardIds.has(cardId)) return;
      this.audio.playSfx("paper_rustle", 0.55, 0.06);
      if (this.selectedCardId === cardId) {
        this.selectedCardId = null;
        this.feedbackKind = "neutral";
        this.feedbackText = "Card deselected. Pick an evidence card to pin.";
      } else {
        this.selectedCardId = cardId;
        this.feedbackKind = "neutral";
        this.feedbackText = "Now tap a matching Trait Badge on the portfolio to pin it!";
      }
      this.renderUI();
    }
    attemptPin(cardId, traitId, dropClientX, dropClientY) {
      if (this.screen !== "playing" || this.roundLocked) return false;
      const file = this.getActiveFile();
      const card = file.evidence.find((c) => c.id === cardId);
      const trait = file.traits.find((t) => t.id === traitId);
      if (!card || !trait) return false;
      if (this.usedCardIds.has(card.id) || this.pinnedByTrait[trait.id]) return false;
      const slotEl = this.uiRoot.querySelector(`[data-trait-slot="${trait.id}"]`);
      const slotRect = slotEl?.getBoundingClientRect();
      const fxX = dropClientX ?? (slotRect ? slotRect.left + slotRect.width * 0.5 : window.innerWidth * 0.35);
      const fxY = dropClientY ?? (slotRect ? slotRect.top + slotRect.height * 0.5 : window.innerHeight * 0.5);
      if (card.matchesTraitId === trait.id) {
        this.pinnedByTrait[trait.id] = card;
        this.usedCardIds.add(card.id);
        this.selectedCardId = null;
        this.score += 250;
        this.feedbackKind = "good";
        this.feedbackText = `Pinned! ${card.hint}`;
        this.audio.playSfx("pushpin_snap", 0.9);
        this.audio.playSfx("bell_chime", 0.55, 0.02);
        this.fx.burstSparkles(fxX, fxY, "#f5cc58", 22);
        navigator.vibrate?.(15);
        const allPinned = file.traits.every((t) => Boolean(this.pinnedByTrait[t.id]));
        this.renderUI();
        const updatedSlot = this.uiRoot.querySelector(`[data-trait-slot="${trait.id}"]`);
        if (updatedSlot) {
          gsapWithCSS.fromTo(
            updatedSlot,
            { scale: 1.05 },
            { scale: 1, duration: 0.28, ease: "back.out(2.2)" }
          );
        }
        if (allPinned) {
          this.completeFile();
        }
        return true;
      }
      this.mistakes += 1;
      this.timeRemaining = Math.max(0, this.timeRemaining - WRONG_TIME_PENALTY);
      this.lastTickSecond = Math.ceil(this.timeRemaining);
      this.score = Math.max(0, this.score - 50);
      this.selectedCardId = null;
      this.feedbackKind = "bad";
      if (card.matchesTraitId === null) {
        this.feedbackText = `\u2212${WRONG_TIME_PENALTY}s \xB7 Not quite! ${card.hint}`;
      } else {
        this.feedbackText = `\u2212${WRONG_TIME_PENALTY}s \xB7 That line doesn\u2019t prove "${trait.label}". Re-read what ${file.name.split(" ")[0]} does or says!`;
      }
      this.audio.playSfx("wrong_buzz", 0.85, 0.03);
      this.fx.triggerShake(0.18, 4);
      navigator.vibrate?.(30);
      this.renderUI();
      const badSlot = this.uiRoot.querySelector(`[data-trait-slot="${trait.id}"]`);
      if (badSlot) {
        badSlot.classList.add("is-wrong");
        gsapWithCSS.fromTo(
          badSlot,
          { x: -7 },
          {
            x: 0,
            duration: 0.36,
            ease: "elastic.out(1.2, 0.3)",
            onComplete: () => badSlot.classList.remove("is-wrong")
          }
        );
      }
      if (this.timeRemaining <= 0) {
        this.handleTimeout();
      }
      return false;
    }
    completeFile() {
      this.roundLocked = true;
      this.screen = "approved";
      const file = this.getActiveFile();
      const timeRatio = this.timeRemaining / file.timeLimitSec;
      const timeBonus = Math.round(this.timeRemaining * 8);
      const accuracyBonus = this.mistakes === 0 ? 300 : this.mistakes === 1 ? 150 : 0;
      const finalScore = Math.max(100, this.score + timeBonus + accuracyBonus);
      this.score = finalScore;
      let stars = 1;
      let grade = "B";
      if (this.mistakes === 0 && timeRatio >= 0.35) {
        stars = 3;
        grade = "S";
      } else if (this.mistakes <= 1 && timeRatio >= 0.18) {
        stars = 2;
        grade = "A";
      }
      const prev = this.save.records[file.id];
      const gradeRank = (g) => g === "S" ? 3 : g === "A" ? 2 : g === "B" ? 1 : 0;
      this.save.records[file.id] = {
        completed: true,
        bestStars: Math.max(prev?.bestStars ?? 0, stars),
        bestGrade: gradeRank(grade) >= gradeRank(prev?.bestGrade ?? null) ? grade : prev?.bestGrade ?? grade,
        bestScore: Math.max(prev?.bestScore ?? 0, finalScore)
      };
      const prevUnlocked = this.save.unlockedCount;
      const nextUnlock = Math.min(CHARACTER_FILES.length, Math.max(this.save.unlockedCount, this.activeFileIndex + 2));
      this.save.unlockedCount = nextUnlock;
      const unlockedNext = nextUnlock > prevUnlocked;
      this.lastResult = {
        fileId: file.id,
        score: finalScore,
        stars,
        grade,
        mistakes: this.mistakes,
        timeRemaining: this.timeRemaining,
        unlockedNext
      };
      this.persistSave();
      this.renderUI();
      const stampEl = this.uiRoot.querySelector(".approved-stamp");
      const portfolioEl = this.uiRoot.querySelector(".portfolio-sheet");
      const rect = portfolioEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.55 : window.innerWidth * 0.45;
      const cy = rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.45;
      if (stampEl) {
        this.audio.playSfx("stamp_thud", 0.95, 0.02);
        this.audio.playSfx("applause", 0.78, 0.01);
        this.fx.burstConfetti(cx, cy);
        navigator.vibrate?.(25);
        gsapWithCSS.fromTo(
          stampEl,
          { scale: 2.3, opacity: 0.7, rotate: -22 },
          {
            scale: 1,
            opacity: 1,
            rotate: -12,
            duration: 0.24,
            ease: "back.out(1.6)"
          }
        );
      } else {
        this.audio.playSfx("stamp_thud", 0.95);
        this.audio.playSfx("applause", 0.78);
        this.fx.burstConfetti(cx, cy);
      }
      this.approvedTimerId = window.setTimeout(() => {
        this.showApprovedModal = true;
        this.renderUI();
      }, 1050);
    }
    handleTimeout() {
      if (this.roundLocked) return;
      this.roundLocked = true;
      this.cancelDrag();
      this.screen = "timeout";
      this.audio.playSfx("wrong_buzz", 0.9);
      this.renderUI();
    }
    // ---- Pointer Drag-and-Drop ----
    onCardPointerDown(e, cardId, cardEl) {
      if (this.screen !== "playing" || this.roundLocked || this.usedCardIds.has(cardId)) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      this.audio.unlockAndStartBgm();
      this.dragCardId = cardId;
      this.dragOriginEl = cardEl;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
      const rect = cardEl.getBoundingClientRect();
      this.dragOffsetX = e.clientX - rect.left;
      this.dragOffsetY = e.clientY - rect.top;
    }
    onPointerMove(e) {
      if (!this.dragCardId || !this.dragOriginEl) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 7) {
        this.dragMoved = true;
        this.audio.playSfx("paper_rustle", 0.6, 0.05);
        this.spawnDragGhost(this.dragOriginEl, e.clientX, e.clientY);
        this.dragOriginEl.classList.add("is-dragging-origin");
        this.selectedCardId = this.dragCardId;
        this.highlightDropZones(true);
      }
      if (this.dragMoved && this.dragGhostEl) {
        this.dragGhostEl.style.left = `${e.clientX - this.dragOffsetX}px`;
        this.dragGhostEl.style.top = `${e.clientY - this.dragOffsetY}px`;
        this.updateHoveredTrait(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.dragCardId) return;
      const cardId = this.dragCardId;
      const moved = this.dragMoved;
      const dropTraitId = moved ? this.findTraitAtPoint(e.clientX, e.clientY) : null;
      this.cleanupDragVisuals();
      if (moved) {
        if (dropTraitId) {
          this.attemptPin(cardId, dropTraitId, e.clientX, e.clientY);
        } else {
          this.selectedCardId = null;
          this.renderUI();
        }
      } else {
        this.selectCard(cardId);
      }
    }
    cancelDrag() {
      this.cleanupDragVisuals();
    }
    spawnDragGhost(originEl, clientX, clientY) {
      const rect = originEl.getBoundingClientRect();
      const ghost = originEl.cloneNode(true);
      ghost.classList.add("drag-ghost");
      ghost.style.width = `${rect.width}px`;
      ghost.style.left = `${clientX - this.dragOffsetX}px`;
      ghost.style.top = `${clientY - this.dragOffsetY}px`;
      document.body.appendChild(ghost);
      this.dragGhostEl = ghost;
    }
    highlightDropZones(active) {
      const slots = this.uiRoot.querySelectorAll("[data-trait-slot]");
      slots.forEach((el) => {
        if (!el.classList.contains("is-pinned")) {
          el.classList.toggle("is-drop-ready", active);
        }
      });
    }
    findTraitAtPoint(clientX, clientY) {
      const slots = this.uiRoot.querySelectorAll("[data-trait-slot]");
      for (const el of Array.from(slots)) {
        if (el.classList.contains("is-pinned")) continue;
        const r = el.getBoundingClientRect();
        if (clientX >= r.left - 8 && clientX <= r.right + 8 && clientY >= r.top - 8 && clientY <= r.bottom + 8) {
          return el.dataset.traitSlot ?? null;
        }
      }
      return null;
    }
    updateHoveredTrait(clientX, clientY) {
      const hit = this.findTraitAtPoint(clientX, clientY);
      if (hit === this.hoveredTraitId) return;
      this.hoveredTraitId = hit;
      const slots = this.uiRoot.querySelectorAll("[data-trait-slot]");
      slots.forEach((el) => {
        el.classList.toggle("is-drag-over", Boolean(hit && el.dataset.traitSlot === hit));
      });
    }
    cleanupDragVisuals() {
      if (this.dragGhostEl) {
        this.dragGhostEl.remove();
        this.dragGhostEl = null;
      }
      if (this.dragOriginEl) {
        this.dragOriginEl.classList.remove("is-dragging-origin");
        this.dragOriginEl = null;
      }
      this.highlightDropZones(false);
      const slots = this.uiRoot.querySelectorAll("[data-trait-slot]");
      slots.forEach((el) => el.classList.remove("is-drag-over"));
      this.dragCardId = null;
      this.dragMoved = false;
      this.hoveredTraitId = null;
    }
    // ---- Rendering ----
    renderUI() {
      if (this.screen === "title") {
        this.renderTitleScreen();
      } else if (this.screen === "select") {
        this.renderFileSelect();
      } else {
        this.renderDeskScreen();
      }
    }
    renderStars(count, max = 3) {
      let out = "";
      for (let i = 0; i < max; i++) {
        out += `<span class="star ${i < count ? "is-lit" : ""}" aria-hidden="true">\u2605</span>`;
      }
      return out;
    }
    renderTitleScreen() {
      const totalStars = Object.values(this.save.records).reduce((acc, r) => acc + (r.bestStars || 0), 0);
      const maxStars = CHARACTER_FILES.length * 3;
      const completedCount = Object.values(this.save.records).filter((r) => r.completed).length;
      this.uiRoot.innerHTML = `
      <div class="screen-overlay title-screen">
        <div class="top-utility-row">
          <div class="agency-pill">
            <span class="pill-dot"></span>
            <span>${completedCount}/${CHARACTER_FILES.length} Files Approved \xB7 ${totalStars}/${maxStars} \u2605</span>
          </div>
          <button class="icon-btn" data-action="mute" aria-label="Toggle sound">
            ${this.audio.isMuted() ? "\u{1F507} Muted" : "\u{1F50A} Sound"}
          </button>
        </div>

        <div class="title-center">
          <div class="polaroid-fan" aria-hidden="true">
            <div class="mini-polaroid tilt-left">
              <div class="mini-photo"><img src="assets/portraits/pippa.png" alt="" /></div>
              <div class="mini-caption">Pippa Quill</div>
            </div>
            <div class="mini-polaroid tilt-center">
              <div class="mini-photo"><img src="assets/portraits/mira.png" alt="" /></div>
              <div class="mini-caption">Mira Tidecaller</div>
            </div>
            <div class="mini-polaroid tilt-right">
              <div class="mini-photo"><img src="assets/portraits/otto.png" alt="" /></div>
              <div class="mini-caption">Otto Gearhart</div>
            </div>
          </div>

          <div class="playbill-card">
            <div class="playbill-eyebrow">LITERARY CASTING AGENCY</div>
            <h1 class="playbill-title">Backstage Trait Desk</h1>
            <p class="playbill-hint">
              Pin direct quote &amp; action script cards onto each hero\u2019s Trait Badges to approve their casting portfolio!
            </p>
            <div class="title-actions">
              <button class="btn-primary" data-action="play-start">Play</button>
              <button class="btn-secondary" data-action="open-files">Casting Files</button>
            </div>
          </div>
        </div>
      </div>
    `;
      this.uiRoot.querySelector('[data-action="play-start"]')?.addEventListener("click", () => {
        this.startNextPlayableFile();
      });
      this.uiRoot.querySelector('[data-action="open-files"]')?.addEventListener("click", () => {
        this.openFileSelect();
      });
      this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener("click", () => {
        this.toggleMute();
      });
    }
    renderFileSelect() {
      const totalStars = Object.values(this.save.records).reduce((acc, r) => acc + (r.bestStars || 0), 0);
      const maxStars = CHARACTER_FILES.length * 3;
      const cardsHtml = CHARACTER_FILES.map((file, idx) => {
        const unlocked = idx < this.save.unlockedCount;
        const rec = this.save.records[file.id];
        const stars = rec?.bestStars ?? 0;
        const grade = rec?.bestGrade;
        return `
        <button
          class="file-card ${unlocked ? "is-unlocked" : "is-locked"} ${rec?.completed ? "is-complete" : ""}"
          data-open-file="${idx}"
          ${unlocked ? "" : "disabled"}
        >
          <div class="file-tab-row">
            <span class="file-num">FILE #${file.fileNumber}</span>
            ${grade ? `<span class="grade-chip grade-${grade}">${grade}</span>` : `<span class="diff-chip">${file.traits.length} Traits</span>`}
          </div>
          <div class="file-polaroid">
            <img src="${file.portraitPath}" alt="${file.name}" />
            ${unlocked ? "" : '<div class="lock-veil">\u{1F512} Locked</div>'}
          </div>
          <div class="file-name">${file.name}</div>
          <div class="file-role">${file.roleTitle}</div>
          <div class="file-stars">${this.renderStars(stars)}</div>
        </button>
      `;
      }).join("");
      this.uiRoot.innerHTML = `
      <div class="screen-overlay select-screen">
        <div class="hud-bar">
          <div class="hud-left">
            <button class="btn-ghost" data-action="go-title">\u2190 Title</button>
            <div class="hud-title">Casting Portfolio Board</div>
          </div>
          <div class="hud-right">
            <div class="agency-pill">\u2605 ${totalStars} / ${maxStars} \xB7 Score ${this.totalScore}</div>
            <button class="icon-btn" data-action="mute">${this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}"}</button>
          </div>
        </div>

        <div class="file-grid-wrap">
          <div class="file-grid">${cardsHtml}</div>
          <p class="select-subnote">Approve each hero\u2019s portfolio with evidence to unlock the next casting file!</p>
        </div>
      </div>
    `;
      this.uiRoot.querySelector('[data-action="go-title"]')?.addEventListener("click", () => this.goTitle());
      this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener("click", () => this.toggleMute());
      this.uiRoot.querySelectorAll("[data-open-file]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.openFile);
          if (Number.isFinite(idx) && idx < this.save.unlockedCount) {
            this.startFile(idx);
          }
        });
      });
    }
    renderDeskScreen() {
      const file = this.getActiveFile();
      const pinnedCount = Object.keys(this.pinnedByTrait).length;
      const isLowClock = this.timeRemaining <= LOW_TIME_THRESHOLD;
      const remainingCards = this.shuffledCards.filter((c) => !this.usedCardIds.has(c.id));
      const traitsHtml = file.traits.map((trait, idx) => {
        const pinnedCard = this.pinnedByTrait[trait.id];
        const isReady = Boolean(this.selectedCardId && !pinnedCard && this.screen === "playing");
        const hotkey = ["Q", "W", "E"][idx] ?? "";
        return `
          <div
            class="trait-slot ${pinnedCard ? "is-pinned" : ""} ${isReady ? "is-drop-ready" : ""}"
            data-trait-slot="${trait.id}"
            style="--trait-accent: ${trait.color}"
            role="button"
            tabindex="0"
            aria-label="Trait badge ${trait.label}"
          >
            <div class="trait-header">
              <span class="trait-badge-pill">${trait.label}</span>
              <span class="trait-tagline">${trait.tagline}</span>
              ${!pinnedCard && !this.isCoarsePointer ? `<span class="key-hint">${hotkey}</span>` : ""}
            </div>
            ${pinnedCard ? `
                  <div class="pinned-evidence">
                    <span class="pushpin" aria-hidden="true"></span>
                    <div class="pinned-meta">
                      <span class="kind-tag kind-${pinnedCard.kind}">${pinnedCard.kind === "dialogue" ? "QUOTE" : "ACTION"}</span>
                      <span class="verified-tag">\u2713 Verified</span>
                    </div>
                    <p class="pinned-text">${pinnedCard.text}</p>
                  </div>
                ` : `
                  <div class="slot-placeholder">
                    ${isReady ? "Tap here to pin selected card!" : "Drop or tap evidence card here"}
                  </div>
                `}
          </div>
        `;
      }).join("");
      const cardsHtml = remainingCards.map((card, idx) => {
        const isSelected = this.selectedCardId === card.id;
        return `
          <div
            class="evidence-card ${isSelected ? "is-selected" : ""}"
            data-evidence-card="${card.id}"
            role="button"
            tabindex="0"
          >
            <div class="card-top-row">
              <span class="kind-tag kind-${card.kind}">${card.kind === "dialogue" ? "DIALOGUE QUOTE" : "STAGE ACTION"}</span>
              ${!this.isCoarsePointer ? `<span class="key-hint">${idx + 1}</span>` : ""}
            </div>
            <p class="card-text">${card.text}</p>
          </div>
        `;
      }).join("");
      const showStamp = this.screen === "approved";
      const approvedModalHtml = this.screen === "approved" && this.showApprovedModal && this.lastResult ? this.buildApprovedModalHtml(file, this.lastResult) : "";
      const timeoutModalHtml = this.screen === "timeout" ? this.buildTimeoutModalHtml(file) : "";
      this.uiRoot.innerHTML = `
      <div class="screen-overlay desk-screen">
        <header class="hud-bar">
          <div class="hud-left">
            <button class="btn-ghost" data-action="open-files">\u2190 Files</button>
            <div class="hud-file-tag">File #${file.fileNumber}/${CHARACTER_FILES.length} \xB7 ${file.difficultyLabel}</div>
          </div>

          <div class="hud-center">
            <div class="hud-stat clock-stat ${isLowClock ? "is-low" : ""}" data-clock-wrap>
              <span class="stat-label">STUDIO CLOCK</span>
              <span class="stat-val" data-clock>${formatClock(this.timeRemaining)}</span>
            </div>
            <div class="hud-stat">
              <span class="stat-label">BADGES</span>
              <span class="stat-val">${pinnedCount} / ${file.traits.length}</span>
            </div>
            <div class="hud-stat">
              <span class="stat-label">SCORE</span>
              <span class="stat-val">${this.score}</span>
            </div>
          </div>

          <div class="hud-right">
            <button class="icon-btn" data-action="mute" aria-label="Toggle audio">
              ${this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}"}
            </button>
          </div>
        </header>

        <main class="desk-workspace">
          <section class="portfolio-column">
            <div class="portfolio-sheet">
              <div class="portfolio-header">
                <div class="polaroid-frame">
                  <div class="polaroid-well">
                    <img src="${file.portraitPath}" alt="${file.name}" />
                  </div>
                  <div class="polaroid-name">${file.name}</div>
                </div>
                <div class="portfolio-bio">
                  <div class="portfolio-kicker">CASTING PORTFOLIO \xB7 #0${file.fileNumber}</div>
                  <h2 class="portfolio-name">${file.name}</h2>
                  <div class="portfolio-story">\u201C${file.storyTitle}\u201D \xB7 ${file.roleTitle}</div>
                  <p class="portfolio-synopsis">${file.synopsis}</p>
                </div>
              </div>

              <div class="traits-list">
                ${traitsHtml}
              </div>

              <div class="portfolio-footer">
                <span>BACKSTAGE LITERARY CASTING AGENCY</span>
                <span class="status-pill ${showStamp ? "is-approved" : ""}">
                  ${showStamp ? "\u2713 SEALED & APPROVED" : `PENDING \xB7 ${pinnedCount}/${file.traits.length} VERIFIED`}
                </span>
              </div>

              ${showStamp ? '<div class="approved-stamp" aria-label="Approved">APPROVED</div>' : ""}
            </div>
          </section>

          <section class="tray-column">
            <div class="script-tray">
              <div class="tray-header">
                <div>
                  <h3 class="tray-title">Script Evidence Cards</h3>
                  <div class="tray-subtitle">Match quotes &amp; actions to prove each trait</div>
                </div>
                <span class="tray-count">${remainingCards.length} left</span>
              </div>

              <div class="feedback-bar feedback-${this.feedbackKind}" role="status">
                ${this.feedbackText}
              </div>

              <div class="cards-stack">
                ${remainingCards.length > 0 ? cardsHtml : '<div class="tray-empty">All needed evidence has been pinned!</div>'}
              </div>
            </div>
          </section>
        </main>

        ${approvedModalHtml}
        ${timeoutModalHtml}
      </div>
    `;
      this.uiRoot.querySelector('[data-action="open-files"]')?.addEventListener("click", () => this.openFileSelect());
      this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener("click", () => this.toggleMute());
      this.uiRoot.querySelectorAll("[data-trait-slot]").forEach((slotEl) => {
        const traitId = slotEl.dataset.traitSlot;
        if (!traitId) return;
        slotEl.addEventListener("click", () => {
          if (this.selectedCardId && !this.pinnedByTrait[traitId]) {
            this.attemptPin(this.selectedCardId, traitId);
          }
        });
      });
      this.uiRoot.querySelectorAll("[data-evidence-card]").forEach((cardEl) => {
        const cardId = cardEl.dataset.evidenceCard;
        if (!cardId) return;
        cardEl.addEventListener("pointerdown", (e) => this.onCardPointerDown(e, cardId, cardEl));
      });
      this.uiRoot.querySelector('[data-action="next-file"]')?.addEventListener("click", () => {
        const nextIdx = (this.activeFileIndex + 1) % CHARACTER_FILES.length;
        this.startFile(nextIdx);
      });
      this.uiRoot.querySelector('[data-action="retry-file"]')?.addEventListener("click", () => {
        this.startFile(this.activeFileIndex);
      });
      this.uiRoot.querySelector('[data-action="modal-files"]')?.addEventListener("click", () => {
        this.openFileSelect();
      });
    }
    buildApprovedModalHtml(file, result) {
      const hasNext = this.activeFileIndex < CHARACTER_FILES.length - 1;
      const nextFile = hasNext ? CHARACTER_FILES[this.activeFileIndex + 1] : null;
      const praise = result.grade === "S" ? "Casting Gem! Flawless literary eye!" : result.grade === "A" ? "Stellar Casting Call!" : "Portfolio Approved!";
      return `
      <div class="modal-backdrop">
        <div class="result-modal">
          <div class="result-seal grade-${result.grade}">${result.grade}</div>
          <h2 class="result-title">${praise}</h2>
          <p class="result-sub">${file.name}\u2019s portfolio is officially approved for the stage.</p>
          <div class="result-stars">${this.renderStars(result.stars)}</div>

          <div class="result-stats">
            <div><span>Score</span><strong>${result.score}</strong></div>
            <div><span>Time Left</span><strong>${formatClock(result.timeRemaining)}</strong></div>
            <div><span>Mistakes</span><strong>${result.mistakes}</strong></div>
          </div>

          ${result.unlockedNext && nextFile ? `<div class="unlock-banner">\u2605 Unlocked File #${nextFile.fileNumber}: ${nextFile.name}!</div>` : !hasNext ? `<div class="unlock-banner">\u{1F3AD} All 5 Storybook Heroes Approved! Bravo, Director!</div>` : ""}

          <div class="modal-actions">
            ${hasNext ? `<button class="btn-primary" data-action="next-file">Next File \u2192</button>` : `<button class="btn-primary" data-action="modal-files">Casting Board</button>`}
            <button class="btn-secondary" data-action="retry-file">Replay</button>
            ${hasNext ? `<button class="btn-ghost-dark" data-action="modal-files">All Files</button>` : ""}
          </div>
        </div>
      </div>
    `;
    }
    buildTimeoutModalHtml(file) {
      return `
      <div class="modal-backdrop">
        <div class="result-modal is-timeout">
          <div class="timeout-icon">\u23F0</div>
          <h2 class="result-title">Curtain Call \u2014 Time\u2019s Up!</h2>
          <p class="result-sub">
            The studio clock ran out before ${file.name}\u2019s traits were all backed by evidence. Give it another take!
          </p>
          <div class="modal-actions">
            <button class="btn-primary" data-action="retry-file">Try Again</button>
            <button class="btn-secondary" data-action="modal-files">All Files</button>
          </div>
        </div>
      </div>
    `;
    }
    // ---- Public GameHandle for pf-playtest & debugging ----
    getHandle() {
      const self = this;
      return {
        get state() {
          const file = self.getActiveFile();
          const mappedScreen = self.screen === "title" || self.screen === "select" ? "title" : self.screen === "timeout" ? "gameover" : "playing";
          return {
            screen: mappedScreen,
            uiScreen: self.screen,
            score: self.screen === "playing" || self.screen === "approved" ? self.score : self.totalScore,
            lives: Math.max(0, MAX_LIVES_DISPLAY - self.mistakes),
            player: {
              fileIndex: self.activeFileIndex,
              fileName: file.name,
              pinnedCount: Object.keys(self.pinnedByTrait).length,
              totalTraits: file.traits.length,
              timeRemaining: Math.round(self.timeRemaining * 100) / 100,
              mistakes: self.mistakes
            },
            unlockedCount: self.save.unlockedCount,
            muted: self.audio.isMuted()
          };
        },
        sim(seconds) {
          const total = Math.max(0, seconds);
          const dt = 1 / 60;
          let elapsed = 0;
          while (elapsed < total) {
            const stepDt = Math.min(dt, total - elapsed);
            self.step(stepDt);
            elapsed += stepDt;
          }
          self.fx.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame(fileIndex) {
          if (typeof fileIndex === "number") {
            self.startFile(fileIndex);
          } else {
            self.startNextPlayableFile();
          }
        },
        openFileSelect() {
          self.openFileSelect();
        },
        pinEvidence(cardId, traitId) {
          return self.attemptPin(cardId, traitId);
        }
      };
    }
    dispose() {
      this.clearPendingTimers();
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.unsubscribeAutoSave?.();
      this.fx.dispose();
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const canvas = document.getElementById("desk-canvas");
    const fxCanvas = document.getElementById("fx-canvas");
    const uiRoot = document.getElementById("ui-root");
    if (!canvas || !fxCanvas || !uiRoot) {
      throw new Error("Missing #desk-canvas, #fx-canvas, or #ui-root mount elements");
    }
    const game = new BackstageTraitGame(canvas, fxCanvas, uiRoot);
    window.game = game.getHandle();
  }
  void boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9nc2FwL2dzYXAtY29yZS5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2dzYXAvQ1NTUGx1Z2luLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZ3NhcC9pbmRleC5qcyIsICIuLi9zcmMvZGF0YS9maWxlcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9jYW52YXNGeC50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvZ2FtZS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiZnVuY3Rpb24gX2Fzc2VydFRoaXNJbml0aWFsaXplZChzZWxmKSB7IGlmIChzZWxmID09PSB2b2lkIDApIHsgdGhyb3cgbmV3IFJlZmVyZW5jZUVycm9yKFwidGhpcyBoYXNuJ3QgYmVlbiBpbml0aWFsaXNlZCAtIHN1cGVyKCkgaGFzbid0IGJlZW4gY2FsbGVkXCIpOyB9IHJldHVybiBzZWxmOyB9XG5cbmZ1bmN0aW9uIF9pbmhlcml0c0xvb3NlKHN1YkNsYXNzLCBzdXBlckNsYXNzKSB7IHN1YkNsYXNzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUoc3VwZXJDbGFzcy5wcm90b3R5cGUpOyBzdWJDbGFzcy5wcm90b3R5cGUuY29uc3RydWN0b3IgPSBzdWJDbGFzczsgc3ViQ2xhc3MuX19wcm90b19fID0gc3VwZXJDbGFzczsgfVxuXG4vKiFcbiAqIEdTQVAgMy4xNS4xXG4gKiBodHRwczovL2dzYXAuY29tXG4gKlxuICogQGxpY2Vuc2UgQ29weXJpZ2h0IDIwMDgtMjAyNiwgR3JlZW5Tb2NrLiBBbGwgcmlnaHRzIHJlc2VydmVkLlxuICogU3ViamVjdCB0byB0aGUgdGVybXMgYXQgaHR0cHM6Ly9nc2FwLmNvbS9zdGFuZGFyZC1saWNlbnNlXG4gKiBAYXV0aG9yOiBKYWNrIERveWxlLCBqYWNrQGdyZWVuc29jay5jb21cbiovXG5cbi8qIGVzbGludC1kaXNhYmxlICovXG52YXIgX2NvbmZpZyA9IHtcbiAgYXV0b1NsZWVwOiAxMjAsXG4gIGZvcmNlM0Q6IFwiYXV0b1wiLFxuICBudWxsVGFyZ2V0V2FybjogMSxcbiAgdW5pdHM6IHtcbiAgICBsaW5lSGVpZ2h0OiBcIlwiXG4gIH1cbn0sXG4gICAgX2RlZmF1bHRzID0ge1xuICBkdXJhdGlvbjogLjUsXG4gIG92ZXJ3cml0ZTogZmFsc2UsXG4gIGRlbGF5OiAwXG59LFxuICAgIF9zdXBwcmVzc092ZXJ3cml0ZXMsXG4gICAgX3JldmVydGluZyxcbiAgICBfY29udGV4dCxcbiAgICBfYmlnTnVtID0gMWU4LFxuICAgIF90aW55TnVtID0gMSAvIF9iaWdOdW0sXG4gICAgXzJQSSA9IE1hdGguUEkgKiAyLFxuICAgIF9IQUxGX1BJID0gXzJQSSAvIDQsXG4gICAgX2dzSUQgPSAwLFxuICAgIF9zcXJ0ID0gTWF0aC5zcXJ0LFxuICAgIF9jb3MgPSBNYXRoLmNvcyxcbiAgICBfc2luID0gTWF0aC5zaW4sXG4gICAgX2lzU3RyaW5nID0gZnVuY3Rpb24gX2lzU3RyaW5nKHZhbHVlKSB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09IFwic3RyaW5nXCI7XG59LFxuICAgIF9pc0Z1bmN0aW9uID0gZnVuY3Rpb24gX2lzRnVuY3Rpb24odmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xufSxcbiAgICBfaXNOdW1iZXIgPSBmdW5jdGlvbiBfaXNOdW1iZXIodmFsdWUpIHtcbiAgcmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gXCJudW1iZXJcIjtcbn0sXG4gICAgX2lzVW5kZWZpbmVkID0gZnVuY3Rpb24gX2lzVW5kZWZpbmVkKHZhbHVlKSB7XG4gIHJldHVybiB0eXBlb2YgdmFsdWUgPT09IFwidW5kZWZpbmVkXCI7XG59LFxuICAgIF9pc09iamVjdCA9IGZ1bmN0aW9uIF9pc09iamVjdCh2YWx1ZSkge1xuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiO1xufSxcbiAgICBfaXNOb3RGYWxzZSA9IGZ1bmN0aW9uIF9pc05vdEZhbHNlKHZhbHVlKSB7XG4gIHJldHVybiB2YWx1ZSAhPT0gZmFsc2U7XG59LFxuICAgIF93aW5kb3dFeGlzdHMgPSBmdW5jdGlvbiBfd2luZG93RXhpc3RzKCkge1xuICByZXR1cm4gdHlwZW9mIHdpbmRvdyAhPT0gXCJ1bmRlZmluZWRcIjtcbn0sXG4gICAgX2lzRnVuY09yU3RyaW5nID0gZnVuY3Rpb24gX2lzRnVuY09yU3RyaW5nKHZhbHVlKSB7XG4gIHJldHVybiBfaXNGdW5jdGlvbih2YWx1ZSkgfHwgX2lzU3RyaW5nKHZhbHVlKTtcbn0sXG4gICAgX2lzVHlwZWRBcnJheSA9IHR5cGVvZiBBcnJheUJ1ZmZlciA9PT0gXCJmdW5jdGlvblwiICYmIEFycmF5QnVmZmVyLmlzVmlldyB8fCBmdW5jdGlvbiAoKSB7fSxcbiAgICAvLyBub3RlOiBJRTEwIGhhcyBBcnJheUJ1ZmZlciwgYnV0IE5PVCBBcnJheUJ1ZmZlci5pc1ZpZXcoKS5cbl9pc0FycmF5ID0gQXJyYXkuaXNBcnJheSxcbiAgICBfcmFuZG9tRXhwID0gL3JhbmRvbVxcKFteKV0rXFwpL2csXG4gICAgX2NvbW1hRGVsaW1FeHAgPSAvLFxccyovZyxcbiAgICBfc3RyaWN0TnVtRXhwID0gLyg/Oi0/XFwuP1xcZHxcXC4pKy9naSxcbiAgICAvL29ubHkgbnVtYmVycyAoaW5jbHVkaW5nIG5lZ2F0aXZlcyBhbmQgZGVjaW1hbHMpIGJ1dCBOT1QgcmVsYXRpdmUgdmFsdWVzLlxuX251bUV4cCA9IC9bLSs9Ll0qXFxkK1suZVxcLStdKlxcZCpbZVxcLStdKlxcZCovZyxcbiAgICAvL2ZpbmRzIGFueSBudW1iZXJzLCBpbmNsdWRpbmcgb25lcyB0aGF0IHN0YXJ0IHdpdGggKz0gb3IgLT0sIG5lZ2F0aXZlIG51bWJlcnMsIGFuZCBvbmVzIGluIHNjaWVudGlmaWMgbm90YXRpb24gbGlrZSAxZS04LlxuX251bVdpdGhVbml0RXhwID0gL1stKz0uXSpcXGQrWy5lLV0qXFxkKlthLXolXSovZyxcbiAgICBfY29tcGxleFN0cmluZ051bUV4cCA9IC9bLSs9Ll0qXFxkK1xcLj9cXGQqKD86ZS18ZVxcKyk/XFxkKi9naSxcbiAgICAvL2R1cGxpY2F0ZSBzbyB0aGF0IHdoaWxlIHdlJ3JlIGxvb3BpbmcgdGhyb3VnaCBtYXRjaGVzIGZyb20gZXhlYygpLCBpdCBkb2Vzbid0IGNvbnRhbWluYXRlIHRoZSBsYXN0SW5kZXggb2YgX251bUV4cCB3aGljaCB3ZSB1c2UgdG8gc2VhcmNoIGZvciBjb2xvcnMgdG9vLlxuX3JlbEV4cCA9IC9bKy1dPS0/Wy5cXGRdKy8sXG4gICAgX2RlbGltaXRlZFZhbHVlRXhwID0gL1teLCdcIlxcW1xcXVxcc10rL2dpLFxuICAgIC8vIHByZXZpb3VzbHkgL1sjXFwtKy5dKlxcYlthLXpcXGRcXC09KyUuXSsvZ2kgYnV0IGRpZG4ndCBjYXRjaCBzcGVjaWFsIGNoYXJhY3RlcnMuXG5fdW5pdEV4cCA9IC9eWytcXC09ZVxcc1xcZF0qXFxkK1suXFxkXSooW2Etel0qfCUpXFxzKiQvaSxcbiAgICBfZ2xvYmFsVGltZWxpbmUsXG4gICAgX3dpbixcbiAgICBfY29yZUluaXR0ZWQsXG4gICAgX2RvYyxcbiAgICBfZ2xvYmFscyA9IHt9LFxuICAgIF9pbnN0YWxsU2NvcGUgPSB7fSxcbiAgICBfY29yZVJlYWR5LFxuICAgIF9pbnN0YWxsID0gZnVuY3Rpb24gX2luc3RhbGwoc2NvcGUpIHtcbiAgcmV0dXJuIChfaW5zdGFsbFNjb3BlID0gX21lcmdlKHNjb3BlLCBfZ2xvYmFscykpICYmIGdzYXA7XG59LFxuICAgIF9taXNzaW5nUGx1Z2luID0gZnVuY3Rpb24gX21pc3NpbmdQbHVnaW4ocHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiBjb25zb2xlLndhcm4oXCJJbnZhbGlkIHByb3BlcnR5XCIsIHByb3BlcnR5LCBcInNldCB0b1wiLCB2YWx1ZSwgXCJNaXNzaW5nIHBsdWdpbj8gZ3NhcC5yZWdpc3RlclBsdWdpbigpXCIpO1xufSxcbiAgICBfd2FybiA9IGZ1bmN0aW9uIF93YXJuKG1lc3NhZ2UsIHN1cHByZXNzKSB7XG4gIHJldHVybiAhc3VwcHJlc3MgJiYgY29uc29sZS53YXJuKG1lc3NhZ2UpO1xufSxcbiAgICBfYWRkR2xvYmFsID0gZnVuY3Rpb24gX2FkZEdsb2JhbChuYW1lLCBvYmopIHtcbiAgcmV0dXJuIG5hbWUgJiYgKF9nbG9iYWxzW25hbWVdID0gb2JqKSAmJiBfaW5zdGFsbFNjb3BlICYmIChfaW5zdGFsbFNjb3BlW25hbWVdID0gb2JqKSB8fCBfZ2xvYmFscztcbn0sXG4gICAgX2VtcHR5RnVuYyA9IGZ1bmN0aW9uIF9lbXB0eUZ1bmMoKSB7XG4gIHJldHVybiAwO1xufSxcbiAgICBfc3RhcnRBdFJldmVydENvbmZpZyA9IHtcbiAgc3VwcHJlc3NFdmVudHM6IHRydWUsXG4gIGlzU3RhcnQ6IHRydWUsXG4gIGtpbGw6IGZhbHNlXG59LFxuICAgIF9yZXZlcnRDb25maWdOb0tpbGwgPSB7XG4gIHN1cHByZXNzRXZlbnRzOiB0cnVlLFxuICBraWxsOiBmYWxzZVxufSxcbiAgICBfcmV2ZXJ0Q29uZmlnID0ge1xuICBzdXBwcmVzc0V2ZW50czogdHJ1ZVxufSxcbiAgICBfcmVzZXJ2ZWRQcm9wcyA9IHt9LFxuICAgIF9sYXp5VHdlZW5zID0gW10sXG4gICAgX2xhenlMb29rdXAgPSB7fSxcbiAgICBfbGFzdFJlbmRlcmVkRnJhbWUsXG4gICAgX3BsdWdpbnMgPSB7fSxcbiAgICBfZWZmZWN0cyA9IHt9LFxuICAgIF9uZXh0R0NGcmFtZSA9IDMwLFxuICAgIF9oYXJuZXNzUGx1Z2lucyA9IFtdLFxuICAgIF9jYWxsYmFja05hbWVzID0gXCJcIixcbiAgICBfaGFybmVzcyA9IGZ1bmN0aW9uIF9oYXJuZXNzKHRhcmdldHMpIHtcbiAgdmFyIHRhcmdldCA9IHRhcmdldHNbMF0sXG4gICAgICBoYXJuZXNzUGx1Z2luLFxuICAgICAgaTtcbiAgX2lzT2JqZWN0KHRhcmdldCkgfHwgX2lzRnVuY3Rpb24odGFyZ2V0KSB8fCAodGFyZ2V0cyA9IFt0YXJnZXRzXSk7XG5cbiAgaWYgKCEoaGFybmVzc1BsdWdpbiA9ICh0YXJnZXQuX2dzYXAgfHwge30pLmhhcm5lc3MpKSB7XG4gICAgLy8gZmluZCB0aGUgZmlyc3QgdGFyZ2V0IHdpdGggYSBoYXJuZXNzLiBXZSBhc3N1bWUgdGFyZ2V0cyBwYXNzZWQgaW50byBhbiBhbmltYXRpb24gd2lsbCBiZSBvZiBzaW1pbGFyIHR5cGUsIG1lYW5pbmcgdGhlIHNhbWUga2luZCBvZiBoYXJuZXNzIGNhbiBiZSB1c2VkIGZvciB0aGVtIGFsbCAocGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uKVxuICAgIGkgPSBfaGFybmVzc1BsdWdpbnMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSAmJiAhX2hhcm5lc3NQbHVnaW5zW2ldLnRhcmdldFRlc3QodGFyZ2V0KSkge31cblxuICAgIGhhcm5lc3NQbHVnaW4gPSBfaGFybmVzc1BsdWdpbnNbaV07XG4gIH1cblxuICBpID0gdGFyZ2V0cy5sZW5ndGg7XG5cbiAgd2hpbGUgKGktLSkge1xuICAgIHRhcmdldHNbaV0gJiYgKHRhcmdldHNbaV0uX2dzYXAgfHwgKHRhcmdldHNbaV0uX2dzYXAgPSBuZXcgR1NDYWNoZSh0YXJnZXRzW2ldLCBoYXJuZXNzUGx1Z2luKSkpIHx8IHRhcmdldHMuc3BsaWNlKGksIDEpO1xuICB9XG5cbiAgcmV0dXJuIHRhcmdldHM7XG59LFxuICAgIF9nZXRDYWNoZSA9IGZ1bmN0aW9uIF9nZXRDYWNoZSh0YXJnZXQpIHtcbiAgcmV0dXJuIHRhcmdldC5fZ3NhcCB8fCBfaGFybmVzcyh0b0FycmF5KHRhcmdldCkpWzBdLl9nc2FwO1xufSxcbiAgICBfZ2V0UHJvcGVydHkgPSBmdW5jdGlvbiBfZ2V0UHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSwgdikge1xuICByZXR1cm4gKHYgPSB0YXJnZXRbcHJvcGVydHldKSAmJiBfaXNGdW5jdGlvbih2KSA/IHRhcmdldFtwcm9wZXJ0eV0oKSA6IF9pc1VuZGVmaW5lZCh2KSAmJiB0YXJnZXQuZ2V0QXR0cmlidXRlICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUocHJvcGVydHkpIHx8IHY7XG59LFxuICAgIF9mb3JFYWNoTmFtZSA9IGZ1bmN0aW9uIF9mb3JFYWNoTmFtZShuYW1lcywgZnVuYykge1xuICByZXR1cm4gKG5hbWVzID0gbmFtZXMuc3BsaXQoXCIsXCIpKS5mb3JFYWNoKGZ1bmMpIHx8IG5hbWVzO1xufSxcbiAgICAvL3NwbGl0IGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgbmFtZXMgaW50byBhbiBhcnJheSwgdGhlbiBydW4gYSBmb3JFYWNoKCkgZnVuY3Rpb24gYW5kIHJldHVybiB0aGUgc3BsaXQgYXJyYXkgKHRoaXMgaXMganVzdCBhIHdheSB0byBjb25zb2xpZGF0ZS9zaG9ydGVuIHNvbWUgY29kZSkuXG5fcm91bmQgPSBmdW5jdGlvbiBfcm91bmQodmFsdWUpIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodmFsdWUgKiAxMDAwMDApIC8gMTAwMDAwIHx8IDA7XG59LFxuICAgIF9yb3VuZFByZWNpc2UgPSBmdW5jdGlvbiBfcm91bmRQcmVjaXNlKHZhbHVlKSB7XG4gIHJldHVybiBNYXRoLnJvdW5kKHZhbHVlICogMTAwMDAwMDApIC8gMTAwMDAwMDAgfHwgMDtcbn0sXG4gICAgLy8gaW5jcmVhc2VkIHByZWNpc2lvbiBtb3N0bHkgZm9yIHRpbWluZyB2YWx1ZXMuXG5fcGFyc2VSZWxhdGl2ZSA9IGZ1bmN0aW9uIF9wYXJzZVJlbGF0aXZlKHN0YXJ0LCB2YWx1ZSkge1xuICB2YXIgb3BlcmF0b3IgPSB2YWx1ZS5jaGFyQXQoMCksXG4gICAgICBlbmQgPSBwYXJzZUZsb2F0KHZhbHVlLnN1YnN0cigyKSk7XG4gIHN0YXJ0ID0gcGFyc2VGbG9hdChzdGFydCk7XG4gIHJldHVybiBvcGVyYXRvciA9PT0gXCIrXCIgPyBzdGFydCArIGVuZCA6IG9wZXJhdG9yID09PSBcIi1cIiA/IHN0YXJ0IC0gZW5kIDogb3BlcmF0b3IgPT09IFwiKlwiID8gc3RhcnQgKiBlbmQgOiBzdGFydCAvIGVuZDtcbn0sXG4gICAgX2FycmF5Q29udGFpbnNBbnkgPSBmdW5jdGlvbiBfYXJyYXlDb250YWluc0FueSh0b1NlYXJjaCwgdG9GaW5kKSB7XG4gIC8vc2VhcmNoZXMgb25lIGFycmF5IHRvIGZpbmQgbWF0Y2hlcyBmb3IgYW55IG9mIHRoZSBpdGVtcyBpbiB0aGUgdG9GaW5kIGFycmF5LiBBcyBzb29uIGFzIG9uZSBpcyBmb3VuZCwgaXQgcmV0dXJucyB0cnVlLiBJdCBkb2VzIE5PVCByZXR1cm4gYWxsIHRoZSBtYXRjaGVzOyBpdCdzIHNpbXBseSBhIGJvb2xlYW4gc2VhcmNoLlxuICB2YXIgbCA9IHRvRmluZC5sZW5ndGgsXG4gICAgICBpID0gMDtcblxuICBmb3IgKDsgdG9TZWFyY2guaW5kZXhPZih0b0ZpbmRbaV0pIDwgMCAmJiArK2kgPCBsOykge31cblxuICByZXR1cm4gaSA8IGw7XG59LFxuICAgIF9sYXp5UmVuZGVyID0gZnVuY3Rpb24gX2xhenlSZW5kZXIoKSB7XG4gIHZhciBsID0gX2xhenlUd2VlbnMubGVuZ3RoLFxuICAgICAgYSA9IF9sYXp5VHdlZW5zLnNsaWNlKDApLFxuICAgICAgaSxcbiAgICAgIHR3ZWVuO1xuXG4gIF9sYXp5TG9va3VwID0ge307XG4gIF9sYXp5VHdlZW5zLmxlbmd0aCA9IDA7XG5cbiAgZm9yIChpID0gMDsgaSA8IGw7IGkrKykge1xuICAgIHR3ZWVuID0gYVtpXTtcbiAgICB0d2VlbiAmJiB0d2Vlbi5fbGF6eSAmJiAodHdlZW4ucmVuZGVyKHR3ZWVuLl9sYXp5WzBdLCB0d2Vlbi5fbGF6eVsxXSwgdHJ1ZSkuX2xhenkgPSAwKTtcbiAgfVxufSxcbiAgICBfaXNSZXZlcnRXb3J0aHkgPSBmdW5jdGlvbiBfaXNSZXZlcnRXb3J0aHkoYW5pbWF0aW9uKSB7XG4gIHJldHVybiAhIShhbmltYXRpb24uX2luaXR0ZWQgfHwgYW5pbWF0aW9uLl9zdGFydEF0IHx8IGFuaW1hdGlvbi5hZGQpO1xufSxcbiAgICBfbGF6eVNhZmVSZW5kZXIgPSBmdW5jdGlvbiBfbGF6eVNhZmVSZW5kZXIoYW5pbWF0aW9uLCB0aW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpIHtcbiAgX2xhenlUd2VlbnMubGVuZ3RoICYmICFfcmV2ZXJ0aW5nICYmIF9sYXp5UmVuZGVyKCk7XG4gIGFuaW1hdGlvbi5yZW5kZXIodGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlIHx8ICEhKF9yZXZlcnRpbmcgJiYgdGltZSA8IDAgJiYgX2lzUmV2ZXJ0V29ydGh5KGFuaW1hdGlvbikpKTtcbiAgX2xhenlUd2VlbnMubGVuZ3RoICYmICFfcmV2ZXJ0aW5nICYmIF9sYXp5UmVuZGVyKCk7IC8vaW4gY2FzZSByZW5kZXJpbmcgY2F1c2VkIGFueSB0d2VlbnMgdG8gbGF6eS1pbml0LCB3ZSBzaG91bGQgcmVuZGVyIHRoZW0gYmVjYXVzZSB0eXBpY2FsbHkgd2hlbiBzb21lb25lIGNhbGxzIHNlZWsoKSBvciB0aW1lKCkgb3IgcHJvZ3Jlc3MoKSwgdGhleSBleHBlY3QgYW4gaW1tZWRpYXRlIHJlbmRlci5cbn0sXG4gICAgX251bWVyaWNJZlBvc3NpYmxlID0gZnVuY3Rpb24gX251bWVyaWNJZlBvc3NpYmxlKHZhbHVlKSB7XG4gIHZhciBuID0gcGFyc2VGbG9hdCh2YWx1ZSk7XG4gIHJldHVybiAobiB8fCBuID09PSAwKSAmJiAodmFsdWUgKyBcIlwiKS5tYXRjaChfZGVsaW1pdGVkVmFsdWVFeHApLmxlbmd0aCA8IDIgPyBuIDogX2lzU3RyaW5nKHZhbHVlKSA/IHZhbHVlLnRyaW0oKSA6IHZhbHVlO1xufSxcbiAgICBfcGFzc1Rocm91Z2ggPSBmdW5jdGlvbiBfcGFzc1Rocm91Z2gocCkge1xuICByZXR1cm4gcDtcbn0sXG4gICAgX3NldERlZmF1bHRzID0gZnVuY3Rpb24gX3NldERlZmF1bHRzKG9iaiwgZGVmYXVsdHMpIHtcbiAgZm9yICh2YXIgcCBpbiBkZWZhdWx0cykge1xuICAgIHAgaW4gb2JqIHx8IChvYmpbcF0gPSBkZWZhdWx0c1twXSk7XG4gIH1cblxuICByZXR1cm4gb2JqO1xufSxcbiAgICBfc2V0S2V5ZnJhbWVEZWZhdWx0cyA9IGZ1bmN0aW9uIF9zZXRLZXlmcmFtZURlZmF1bHRzKGV4Y2x1ZGVEdXJhdGlvbikge1xuICByZXR1cm4gZnVuY3Rpb24gKG9iaiwgZGVmYXVsdHMpIHtcbiAgICBmb3IgKHZhciBwIGluIGRlZmF1bHRzKSB7XG4gICAgICBwIGluIG9iaiB8fCBwID09PSBcImR1cmF0aW9uXCIgJiYgZXhjbHVkZUR1cmF0aW9uIHx8IHAgPT09IFwiZWFzZVwiIHx8IChvYmpbcF0gPSBkZWZhdWx0c1twXSk7XG4gICAgfVxuICB9O1xufSxcbiAgICBfbWVyZ2UgPSBmdW5jdGlvbiBfbWVyZ2UoYmFzZSwgdG9NZXJnZSkge1xuICBmb3IgKHZhciBwIGluIHRvTWVyZ2UpIHtcbiAgICBiYXNlW3BdID0gdG9NZXJnZVtwXTtcbiAgfVxuXG4gIHJldHVybiBiYXNlO1xufSxcbiAgICBfbWVyZ2VEZWVwID0gZnVuY3Rpb24gX21lcmdlRGVlcChiYXNlLCB0b01lcmdlKSB7XG4gIGZvciAodmFyIHAgaW4gdG9NZXJnZSkge1xuICAgIHAgIT09IFwiX19wcm90b19fXCIgJiYgcCAhPT0gXCJjb25zdHJ1Y3RvclwiICYmIHAgIT09IFwicHJvdG90eXBlXCIgJiYgKGJhc2VbcF0gPSBfaXNPYmplY3QodG9NZXJnZVtwXSkgPyBfbWVyZ2VEZWVwKGJhc2VbcF0gfHwgKGJhc2VbcF0gPSB7fSksIHRvTWVyZ2VbcF0pIDogdG9NZXJnZVtwXSk7XG4gIH1cblxuICByZXR1cm4gYmFzZTtcbn0sXG4gICAgX2NvcHlFeGNsdWRpbmcgPSBmdW5jdGlvbiBfY29weUV4Y2x1ZGluZyhvYmosIGV4Y2x1ZGluZykge1xuICB2YXIgY29weSA9IHt9LFxuICAgICAgcDtcblxuICBmb3IgKHAgaW4gb2JqKSB7XG4gICAgcCBpbiBleGNsdWRpbmcgfHwgKGNvcHlbcF0gPSBvYmpbcF0pO1xuICB9XG5cbiAgcmV0dXJuIGNvcHk7XG59LFxuICAgIF9pbmhlcml0RGVmYXVsdHMgPSBmdW5jdGlvbiBfaW5oZXJpdERlZmF1bHRzKHZhcnMpIHtcbiAgdmFyIHBhcmVudCA9IHZhcnMucGFyZW50IHx8IF9nbG9iYWxUaW1lbGluZSxcbiAgICAgIGZ1bmMgPSB2YXJzLmtleWZyYW1lcyA/IF9zZXRLZXlmcmFtZURlZmF1bHRzKF9pc0FycmF5KHZhcnMua2V5ZnJhbWVzKSkgOiBfc2V0RGVmYXVsdHM7XG5cbiAgaWYgKF9pc05vdEZhbHNlKHZhcnMuaW5oZXJpdCkpIHtcbiAgICB3aGlsZSAocGFyZW50KSB7XG4gICAgICBmdW5jKHZhcnMsIHBhcmVudC52YXJzLmRlZmF1bHRzKTtcbiAgICAgIHBhcmVudCA9IHBhcmVudC5wYXJlbnQgfHwgcGFyZW50Ll9kcDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gdmFycztcbn0sXG4gICAgX2FycmF5c01hdGNoID0gZnVuY3Rpb24gX2FycmF5c01hdGNoKGExLCBhMikge1xuICB2YXIgaSA9IGExLmxlbmd0aCxcbiAgICAgIG1hdGNoID0gaSA9PT0gYTIubGVuZ3RoO1xuXG4gIHdoaWxlIChtYXRjaCAmJiBpLS0gJiYgYTFbaV0gPT09IGEyW2ldKSB7fVxuXG4gIHJldHVybiBpIDwgMDtcbn0sXG4gICAgX2FkZExpbmtlZExpc3RJdGVtID0gZnVuY3Rpb24gX2FkZExpbmtlZExpc3RJdGVtKHBhcmVudCwgY2hpbGQsIGZpcnN0UHJvcCwgbGFzdFByb3AsIHNvcnRCeSkge1xuICBpZiAoZmlyc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBmaXJzdFByb3AgPSBcIl9maXJzdFwiO1xuICB9XG5cbiAgaWYgKGxhc3RQcm9wID09PSB2b2lkIDApIHtcbiAgICBsYXN0UHJvcCA9IFwiX2xhc3RcIjtcbiAgfVxuXG4gIHZhciBwcmV2ID0gcGFyZW50W2xhc3RQcm9wXSxcbiAgICAgIHQ7XG5cbiAgaWYgKHNvcnRCeSkge1xuICAgIHQgPSBjaGlsZFtzb3J0QnldO1xuXG4gICAgd2hpbGUgKHByZXYgJiYgcHJldltzb3J0QnldID4gdCkge1xuICAgICAgcHJldiA9IHByZXYuX3ByZXY7XG4gICAgfVxuICB9XG5cbiAgaWYgKHByZXYpIHtcbiAgICBjaGlsZC5fbmV4dCA9IHByZXYuX25leHQ7XG4gICAgcHJldi5fbmV4dCA9IGNoaWxkO1xuICB9IGVsc2Uge1xuICAgIGNoaWxkLl9uZXh0ID0gcGFyZW50W2ZpcnN0UHJvcF07XG4gICAgcGFyZW50W2ZpcnN0UHJvcF0gPSBjaGlsZDtcbiAgfVxuXG4gIGlmIChjaGlsZC5fbmV4dCkge1xuICAgIGNoaWxkLl9uZXh0Ll9wcmV2ID0gY2hpbGQ7XG4gIH0gZWxzZSB7XG4gICAgcGFyZW50W2xhc3RQcm9wXSA9IGNoaWxkO1xuICB9XG5cbiAgY2hpbGQuX3ByZXYgPSBwcmV2O1xuICBjaGlsZC5wYXJlbnQgPSBjaGlsZC5fZHAgPSBwYXJlbnQ7XG4gIHJldHVybiBjaGlsZDtcbn0sXG4gICAgX3JlbW92ZUxpbmtlZExpc3RJdGVtID0gZnVuY3Rpb24gX3JlbW92ZUxpbmtlZExpc3RJdGVtKHBhcmVudCwgY2hpbGQsIGZpcnN0UHJvcCwgbGFzdFByb3ApIHtcbiAgaWYgKGZpcnN0UHJvcCA9PT0gdm9pZCAwKSB7XG4gICAgZmlyc3RQcm9wID0gXCJfZmlyc3RcIjtcbiAgfVxuXG4gIGlmIChsYXN0UHJvcCA9PT0gdm9pZCAwKSB7XG4gICAgbGFzdFByb3AgPSBcIl9sYXN0XCI7XG4gIH1cblxuICB2YXIgcHJldiA9IGNoaWxkLl9wcmV2LFxuICAgICAgbmV4dCA9IGNoaWxkLl9uZXh0O1xuXG4gIGlmIChwcmV2KSB7XG4gICAgcHJldi5fbmV4dCA9IG5leHQ7XG4gIH0gZWxzZSBpZiAocGFyZW50W2ZpcnN0UHJvcF0gPT09IGNoaWxkKSB7XG4gICAgcGFyZW50W2ZpcnN0UHJvcF0gPSBuZXh0O1xuICB9XG5cbiAgaWYgKG5leHQpIHtcbiAgICBuZXh0Ll9wcmV2ID0gcHJldjtcbiAgfSBlbHNlIGlmIChwYXJlbnRbbGFzdFByb3BdID09PSBjaGlsZCkge1xuICAgIHBhcmVudFtsYXN0UHJvcF0gPSBwcmV2O1xuICB9XG5cbiAgY2hpbGQuX25leHQgPSBjaGlsZC5fcHJldiA9IGNoaWxkLnBhcmVudCA9IG51bGw7IC8vIGRvbid0IGRlbGV0ZSB0aGUgX2RwIGp1c3Qgc28gd2UgY2FuIHJldmVydCBpZiBuZWNlc3NhcnkuIEJ1dCBwYXJlbnQgc2hvdWxkIGJlIG51bGwgdG8gaW5kaWNhdGUgdGhlIGl0ZW0gaXNuJ3QgaW4gYSBsaW5rZWQgbGlzdC5cbn0sXG4gICAgX3JlbW92ZUZyb21QYXJlbnQgPSBmdW5jdGlvbiBfcmVtb3ZlRnJvbVBhcmVudChjaGlsZCwgb25seUlmUGFyZW50SGFzQXV0b1JlbW92ZSkge1xuICBjaGlsZC5wYXJlbnQgJiYgKCFvbmx5SWZQYXJlbnRIYXNBdXRvUmVtb3ZlIHx8IGNoaWxkLnBhcmVudC5hdXRvUmVtb3ZlQ2hpbGRyZW4pICYmIGNoaWxkLnBhcmVudC5yZW1vdmUgJiYgY2hpbGQucGFyZW50LnJlbW92ZShjaGlsZCk7XG4gIGNoaWxkLl9hY3QgPSAwO1xufSxcbiAgICBfdW5jYWNoZSA9IGZ1bmN0aW9uIF91bmNhY2hlKGFuaW1hdGlvbiwgY2hpbGQpIHtcbiAgaWYgKGFuaW1hdGlvbiAmJiAoIWNoaWxkIHx8IGNoaWxkLl9lbmQgPiBhbmltYXRpb24uX2R1ciB8fCBjaGlsZC5fc3RhcnQgPCAwKSkge1xuICAgIC8vIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvbjogaWYgYSBjaGlsZCBhbmltYXRpb24gaXMgcGFzc2VkIGluIHdlIHNob3VsZCBvbmx5IHVuY2FjaGUgaWYgdGhhdCBjaGlsZCBFWFRFTkRTIHRoZSBhbmltYXRpb24gKGl0cyBlbmQgdGltZSBpcyBiZXlvbmQgdGhlIGVuZClcbiAgICB2YXIgYSA9IGFuaW1hdGlvbjtcblxuICAgIHdoaWxlIChhKSB7XG4gICAgICBhLl9kaXJ0eSA9IDE7XG4gICAgICBhID0gYS5wYXJlbnQ7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX3JlY2FjaGVBbmNlc3RvcnMgPSBmdW5jdGlvbiBfcmVjYWNoZUFuY2VzdG9ycyhhbmltYXRpb24pIHtcbiAgdmFyIHBhcmVudCA9IGFuaW1hdGlvbi5wYXJlbnQ7XG5cbiAgd2hpbGUgKHBhcmVudCAmJiBwYXJlbnQucGFyZW50KSB7XG4gICAgLy9zb21ldGltZXMgd2UgbXVzdCBmb3JjZSBhIHJlLXNvcnQgb2YgYWxsIGNoaWxkcmVuIGFuZCB1cGRhdGUgdGhlIGR1cmF0aW9uL3RvdGFsRHVyYXRpb24gb2YgYWxsIGFuY2VzdG9yIHRpbWVsaW5lcyBpbW1lZGlhdGVseSBpbiBjYXNlLCBmb3IgZXhhbXBsZSwgaW4gdGhlIG1pZGRsZSBvZiBhIHJlbmRlciBsb29wLCBvbmUgdHdlZW4gYWx0ZXJzIGFub3RoZXIgdHdlZW4ncyB0aW1lU2NhbGUgd2hpY2ggc2hvdmVzIGl0cyBzdGFydFRpbWUgYmVmb3JlIDAsIGZvcmNpbmcgdGhlIHBhcmVudCB0aW1lbGluZSB0byBzaGlmdCBhcm91bmQgYW5kIHNoaWZ0Q2hpbGRyZW4oKSB3aGljaCBjb3VsZCBhZmZlY3QgdGhhdCBuZXh0IHR3ZWVuJ3MgcmVuZGVyIChzdGFydFRpbWUpLiBEb2Vzbid0IG1hdHRlciBmb3IgdGhlIHJvb3QgdGltZWxpbmUgdGhvdWdoLlxuICAgIHBhcmVudC5fZGlydHkgPSAxO1xuICAgIHBhcmVudC50b3RhbER1cmF0aW9uKCk7XG4gICAgcGFyZW50ID0gcGFyZW50LnBhcmVudDtcbiAgfVxuXG4gIHJldHVybiBhbmltYXRpb247XG59LFxuICAgIF9yZXdpbmRTdGFydEF0ID0gZnVuY3Rpb24gX3Jld2luZFN0YXJ0QXQodHdlZW4sIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gIHJldHVybiB0d2Vlbi5fc3RhcnRBdCAmJiAoX3JldmVydGluZyA/IHR3ZWVuLl9zdGFydEF0LnJldmVydChfcmV2ZXJ0Q29uZmlnTm9LaWxsKSA6IHR3ZWVuLnZhcnMuaW1tZWRpYXRlUmVuZGVyICYmICF0d2Vlbi52YXJzLmF1dG9SZXZlcnQgfHwgdHdlZW4uX3N0YXJ0QXQucmVuZGVyKHRvdGFsVGltZSwgdHJ1ZSwgZm9yY2UpKTtcbn0sXG4gICAgX2hhc05vUGF1c2VkQW5jZXN0b3JzID0gZnVuY3Rpb24gX2hhc05vUGF1c2VkQW5jZXN0b3JzKGFuaW1hdGlvbikge1xuICByZXR1cm4gIWFuaW1hdGlvbiB8fCBhbmltYXRpb24uX3RzICYmIF9oYXNOb1BhdXNlZEFuY2VzdG9ycyhhbmltYXRpb24ucGFyZW50KTtcbn0sXG4gICAgX2VsYXBzZWRDeWNsZUR1cmF0aW9uID0gZnVuY3Rpb24gX2VsYXBzZWRDeWNsZUR1cmF0aW9uKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uLl9yZXBlYXQgPyBfYW5pbWF0aW9uQ3ljbGUoYW5pbWF0aW9uLl90VGltZSwgYW5pbWF0aW9uID0gYW5pbWF0aW9uLmR1cmF0aW9uKCkgKyBhbmltYXRpb24uX3JEZWxheSkgKiBhbmltYXRpb24gOiAwO1xufSxcbiAgICAvLyBmZWVkIGluIHRoZSB0b3RhbFRpbWUgYW5kIGN5Y2xlRHVyYXRpb24gYW5kIGl0J2xsIHJldHVybiB0aGUgY3ljbGUgKGl0ZXJhdGlvbiBtaW51cyAxKSBhbmQgaWYgdGhlIHBsYXloZWFkIGlzIGV4YWN0bHkgYXQgdGhlIHZlcnkgRU5ELCBpdCB3aWxsIE5PVCBidW1wIHVwIHRvIHRoZSBuZXh0IGN5Y2xlLlxuX2FuaW1hdGlvbkN5Y2xlID0gZnVuY3Rpb24gX2FuaW1hdGlvbkN5Y2xlKHRUaW1lLCBjeWNsZUR1cmF0aW9uKSB7XG4gIHZhciB3aG9sZSA9IE1hdGguZmxvb3IodFRpbWUgPSBfcm91bmRQcmVjaXNlKHRUaW1lIC8gY3ljbGVEdXJhdGlvbikpO1xuICByZXR1cm4gdFRpbWUgJiYgd2hvbGUgPT09IHRUaW1lID8gd2hvbGUgLSAxIDogd2hvbGU7XG59LFxuICAgIF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lID0gZnVuY3Rpb24gX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUocGFyZW50VGltZSwgY2hpbGQpIHtcbiAgcmV0dXJuIChwYXJlbnRUaW1lIC0gY2hpbGQuX3N0YXJ0KSAqIGNoaWxkLl90cyArIChjaGlsZC5fdHMgPj0gMCA/IDAgOiBjaGlsZC5fZGlydHkgPyBjaGlsZC50b3RhbER1cmF0aW9uKCkgOiBjaGlsZC5fdER1cik7XG59LFxuICAgIF9zZXRFbmQgPSBmdW5jdGlvbiBfc2V0RW5kKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uLl9lbmQgPSBfcm91bmRQcmVjaXNlKGFuaW1hdGlvbi5fc3RhcnQgKyAoYW5pbWF0aW9uLl90RHVyIC8gTWF0aC5hYnMoYW5pbWF0aW9uLl90cyB8fCBhbmltYXRpb24uX3J0cyB8fCBfdGlueU51bSkgfHwgMCkpO1xufSxcbiAgICBfYWxpZ25QbGF5aGVhZCA9IGZ1bmN0aW9uIF9hbGlnblBsYXloZWFkKGFuaW1hdGlvbiwgdG90YWxUaW1lKSB7XG4gIC8vIGFkanVzdHMgdGhlIGFuaW1hdGlvbidzIF9zdGFydCBhbmQgX2VuZCBhY2NvcmRpbmcgdG8gdGhlIHByb3ZpZGVkIHRvdGFsVGltZSAob25seSBpZiB0aGUgcGFyZW50J3Mgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSBhbmQgdGhlIGFuaW1hdGlvbiBpc24ndCBwYXVzZWQpLiBJdCBkb2Vzbid0IGRvIGFueSByZW5kZXJpbmcgb3IgZm9yY2luZyB0aGluZ3MgYmFjayBpbnRvIHBhcmVudCB0aW1lbGluZXMsIGV0Yy4gLSB0aGF0J3Mgd2hhdCB0b3RhbFRpbWUoKSBpcyBmb3IuXG4gIHZhciBwYXJlbnQgPSBhbmltYXRpb24uX2RwO1xuXG4gIGlmIChwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nICYmIGFuaW1hdGlvbi5fdHMpIHtcbiAgICBhbmltYXRpb24uX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZShwYXJlbnQuX3RpbWUgLSAoYW5pbWF0aW9uLl90cyA+IDAgPyB0b3RhbFRpbWUgLyBhbmltYXRpb24uX3RzIDogKChhbmltYXRpb24uX2RpcnR5ID8gYW5pbWF0aW9uLnRvdGFsRHVyYXRpb24oKSA6IGFuaW1hdGlvbi5fdER1cikgLSB0b3RhbFRpbWUpIC8gLWFuaW1hdGlvbi5fdHMpKTtcblxuICAgIF9zZXRFbmQoYW5pbWF0aW9uKTtcblxuICAgIHBhcmVudC5fZGlydHkgfHwgX3VuY2FjaGUocGFyZW50LCBhbmltYXRpb24pOyAvL2ZvciBwZXJmb3JtYW5jZSBpbXByb3ZlbWVudC4gSWYgdGhlIHBhcmVudCdzIGNhY2hlIGlzIGFscmVhZHkgZGlydHksIGl0IGFscmVhZHkgdG9vayBjYXJlIG9mIG1hcmtpbmcgdGhlIGFuY2VzdG9ycyBhcyBkaXJ0eSB0b28sIHNvIHNraXAgdGhlIGZ1bmN0aW9uIGNhbGwgaGVyZS5cbiAgfVxuXG4gIHJldHVybiBhbmltYXRpb247XG59LFxuXG4vKlxuX3RvdGFsVGltZVRvVGltZSA9IChjbGFtcGVkVG90YWxUaW1lLCBkdXJhdGlvbiwgcmVwZWF0LCByZXBlYXREZWxheSwgeW95bykgPT4ge1xuXHRsZXQgY3ljbGVEdXJhdGlvbiA9IGR1cmF0aW9uICsgcmVwZWF0RGVsYXksXG5cdFx0dGltZSA9IF9yb3VuZChjbGFtcGVkVG90YWxUaW1lICUgY3ljbGVEdXJhdGlvbik7XG5cdGlmICh0aW1lID4gZHVyYXRpb24pIHtcblx0XHR0aW1lID0gZHVyYXRpb247XG5cdH1cblx0cmV0dXJuICh5b3lvICYmICh+fihjbGFtcGVkVG90YWxUaW1lIC8gY3ljbGVEdXJhdGlvbikgJiAxKSkgPyBkdXJhdGlvbiAtIHRpbWUgOiB0aW1lO1xufSxcbiovXG5fcG9zdEFkZENoZWNrcyA9IGZ1bmN0aW9uIF9wb3N0QWRkQ2hlY2tzKHRpbWVsaW5lLCBjaGlsZCkge1xuICB2YXIgdDtcblxuICBpZiAoY2hpbGQuX3RpbWUgfHwgIWNoaWxkLl9kdXIgJiYgY2hpbGQuX2luaXR0ZWQgfHwgY2hpbGQuX3N0YXJ0IDwgdGltZWxpbmUuX3RpbWUgJiYgKGNoaWxkLl9kdXIgfHwgIWNoaWxkLmFkZCkpIHtcbiAgICAvLyBpbiBjYXNlLCBmb3IgZXhhbXBsZSwgdGhlIF9zdGFydCBpcyBtb3ZlZCBvbiBhIHR3ZWVuIHRoYXQgaGFzIGFscmVhZHkgcmVuZGVyZWQsIG9yIGlmIGl0J3MgYmVpbmcgaW5zZXJ0ZWQgaW50byBhIHRpbWVsaW5lIEJFRk9SRSB3aGVyZSB0aGUgcGxheWhlYWQgaXMgY3VycmVudGx5LiBJbWFnaW5lIGl0J3MgYXQgaXRzIGVuZCBzdGF0ZSwgdGhlbiB0aGUgc3RhcnRUaW1lIGlzIG1vdmVkIFdBWSBsYXRlciAoYWZ0ZXIgdGhlIGVuZCBvZiB0aGlzIHRpbWVsaW5lKSwgaXQgc2hvdWxkIHJlbmRlciBhdCBpdHMgYmVnaW5uaW5nLiBTcGVjaWFsIGNhc2U6IGlmIGl0J3MgYSB0aW1lbGluZSAoaGFzIC5hZGQoKSBtZXRob2QpIGFuZCBubyBkdXJhdGlvbiwgd2UgY2FuIHNraXAgcmVuZGVyaW5nIGJlY2F1c2UgdGhlIHVzZXIgbWF5IGJlIHBvcHVsYXRpbmcgaXQgQUZURVIgYWRkaW5nIGl0IHRvIGEgcGFyZW50IHRpbWVsaW5lICh1bmNvbnZlbnRpb25hbCwgYnV0IHBvc3NpYmxlLCBhbmQgd2Ugd291bGRuJ3Qgd2FudCBpdCB0byBnZXQgcmVtb3ZlZCBpZiB0aGUgcGFyZW50J3MgYXV0b1JlbW92ZUNoaWxkcmVuIGlzIHRydWUpLlxuICAgIHQgPSBfcGFyZW50VG9DaGlsZFRvdGFsVGltZSh0aW1lbGluZS5yYXdUaW1lKCksIGNoaWxkKTtcblxuICAgIGlmICghY2hpbGQuX2R1ciB8fCBfY2xhbXAoMCwgY2hpbGQudG90YWxEdXJhdGlvbigpLCB0KSAtIGNoaWxkLl90VGltZSA+IF90aW55TnVtKSB7XG4gICAgICBjaGlsZC5yZW5kZXIodCwgdHJ1ZSk7XG4gICAgfVxuICB9IC8vaWYgdGhlIHRpbWVsaW5lIGhhcyBhbHJlYWR5IGVuZGVkIGJ1dCB0aGUgaW5zZXJ0ZWQgdHdlZW4vdGltZWxpbmUgZXh0ZW5kcyB0aGUgZHVyYXRpb24sIHdlIHNob3VsZCBlbmFibGUgdGhpcyB0aW1lbGluZSBhZ2FpbiBzbyB0aGF0IGl0IHJlbmRlcnMgcHJvcGVybHkuIFdlIHNob3VsZCBhbHNvIGFsaWduIHRoZSBwbGF5aGVhZCB3aXRoIHRoZSBwYXJlbnQgdGltZWxpbmUncyB3aGVuIGFwcHJvcHJpYXRlLlxuXG5cbiAgaWYgKF91bmNhY2hlKHRpbWVsaW5lLCBjaGlsZCkuX2RwICYmIHRpbWVsaW5lLl9pbml0dGVkICYmIHRpbWVsaW5lLl90aW1lID49IHRpbWVsaW5lLl9kdXIgJiYgdGltZWxpbmUuX3RzKSB7XG4gICAgLy9pbiBjYXNlIGFueSBvZiB0aGUgYW5jZXN0b3JzIGhhZCBjb21wbGV0ZWQgYnV0IHNob3VsZCBub3cgYmUgZW5hYmxlZC4uLlxuICAgIGlmICh0aW1lbGluZS5fZHVyIDwgdGltZWxpbmUuZHVyYXRpb24oKSkge1xuICAgICAgdCA9IHRpbWVsaW5lO1xuXG4gICAgICB3aGlsZSAodC5fZHApIHtcbiAgICAgICAgdC5yYXdUaW1lKCkgPj0gMCAmJiB0LnRvdGFsVGltZSh0Ll90VGltZSk7IC8vbW92ZXMgdGhlIHRpbWVsaW5lIChzaGlmdHMgaXRzIHN0YXJ0VGltZSkgaWYgbmVjZXNzYXJ5LCBhbmQgYWxzbyBlbmFibGVzIGl0LiBJZiBpdCdzIGN1cnJlbnRseSB6ZXJvLCB0aG91Z2gsIGl0IG1heSBub3QgYmUgc2NoZWR1bGVkIHRvIHJlbmRlciB1bnRpbCBsYXRlciBzbyB0aGVyZSdzIG5vIG5lZWQgdG8gZm9yY2UgaXQgdG8gYWxpZ24gd2l0aCB0aGUgY3VycmVudCBwbGF5aGVhZCBwb3NpdGlvbi4gT25seSBtb3ZlIHRvIGNhdGNoIHVwIHdpdGggdGhlIHBsYXloZWFkLlxuXG4gICAgICAgIHQgPSB0Ll9kcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aW1lbGluZS5felRpbWUgPSAtX3RpbnlOdW07IC8vIGhlbHBzIGVuc3VyZSB0aGF0IHRoZSBuZXh0IHJlbmRlcigpIHdpbGwgYmUgZm9yY2VkIChjcm9zc2luZ1N0YXJ0ID0gdHJ1ZSBpbiByZW5kZXIoKSksIGV2ZW4gaWYgdGhlIGR1cmF0aW9uIGhhc24ndCBjaGFuZ2VkICh3ZSdyZSBhZGRpbmcgYSBjaGlsZCB3aGljaCB3b3VsZCBuZWVkIHRvIGdldCByZW5kZXJlZCkuIERlZmluaXRlbHkgYW4gZWRnZSBjYXNlLiBOb3RlOiB3ZSBNVVNUIGRvIHRoaXMgQUZURVIgdGhlIGxvb3AgYWJvdmUgd2hlcmUgdGhlIHRvdGFsVGltZSgpIG1pZ2h0IHRyaWdnZXIgYSByZW5kZXIoKSBiZWNhdXNlIHRoaXMgX2FkZFRvVGltZWxpbmUoKSBtZXRob2QgZ2V0cyBjYWxsZWQgZnJvbSB0aGUgQW5pbWF0aW9uIGNvbnN0cnVjdG9yLCBCRUZPUkUgdHdlZW5zIGV2ZW4gcmVjb3JkIHRoZWlyIHRhcmdldHMsIGV0Yy4gc28gd2Ugd291bGRuJ3Qgd2FudCB0aGluZ3MgdG8gZ2V0IHRyaWdnZXJlZCBpbiB0aGUgd3Jvbmcgb3JkZXIuXG4gIH1cbn0sXG4gICAgX2FkZFRvVGltZWxpbmUgPSBmdW5jdGlvbiBfYWRkVG9UaW1lbGluZSh0aW1lbGluZSwgY2hpbGQsIHBvc2l0aW9uLCBza2lwQ2hlY2tzKSB7XG4gIGNoaWxkLnBhcmVudCAmJiBfcmVtb3ZlRnJvbVBhcmVudChjaGlsZCk7XG4gIGNoaWxkLl9zdGFydCA9IF9yb3VuZFByZWNpc2UoKF9pc051bWJlcihwb3NpdGlvbikgPyBwb3NpdGlvbiA6ICFwb3NpdGlvbiAmJiBfaXNGcm9tT3JGcm9tU3RhcnQoY2hpbGQpICYmICghdGltZWxpbmUuX2xhc3QgfHwgdGltZWxpbmUuX2xhc3QuX3N0YXJ0ID49IHRpbWVsaW5lLl90aW1lKSA/IHRpbWVsaW5lLl9sYXN0ID8gdGltZWxpbmUuX2xhc3QuX3N0YXJ0IDogdGltZWxpbmUuX3RpbWUgOiBwb3NpdGlvbiB8fCB0aW1lbGluZSAhPT0gX2dsb2JhbFRpbWVsaW5lID8gX3BhcnNlUG9zaXRpb24odGltZWxpbmUsIHBvc2l0aW9uLCBjaGlsZCkgOiB0aW1lbGluZS5fdGltZSkgKyBjaGlsZC5fZGVsYXkpOyAvLyBhIGZyb20oKS9zdGFydEF0IHR3ZWVuJ3MgaW50ZXJuYWwgX3N0YXJ0QXQgZ2V0cyBhZGRlZCBhbmQgdGhlbiBpbW1lZGlhdGVseSByZW1vdmVkLCBzbyBza2lwIF9wYXJzZVBvc2l0aW9uKCkgd2hpY2ggY2FsbHMgZHVyYXRpb24oKSAoYSBmdWxsIHdhbGsgb2YgYSBkaXJ0eSB0aW1lbGluZSwgbWFraW5nIGxhcmdlIGZyb20oKSB0aW1lbGluZXMgTyhuXHUwMEIyKSkuIERyb3BwaW5nIGl0IGF0IHRoZSBfbGFzdCBjaGlsZCdzIF9zdGFydCBrZWVwcyB0aGUgc29ydGVkIGluc2VydCBPKDEpLCBhbmQgdGhlIHBsYXloZWFkIGNoZWNrIGF2b2lkcyBhIHJlbmRlciBpbiBfcG9zdEFkZENoZWNrcygpLlxuXG4gIGNoaWxkLl9lbmQgPSBfcm91bmRQcmVjaXNlKGNoaWxkLl9zdGFydCArIChjaGlsZC50b3RhbER1cmF0aW9uKCkgLyBNYXRoLmFicyhjaGlsZC50aW1lU2NhbGUoKSkgfHwgMCkpO1xuXG4gIF9hZGRMaW5rZWRMaXN0SXRlbSh0aW1lbGluZSwgY2hpbGQsIFwiX2ZpcnN0XCIsIFwiX2xhc3RcIiwgdGltZWxpbmUuX3NvcnQgPyBcIl9zdGFydFwiIDogMCk7XG5cbiAgX2lzRnJvbU9yRnJvbVN0YXJ0KGNoaWxkKSB8fCAodGltZWxpbmUuX3JlY2VudCA9IGNoaWxkKTtcbiAgc2tpcENoZWNrcyB8fCBfcG9zdEFkZENoZWNrcyh0aW1lbGluZSwgY2hpbGQpO1xuICB0aW1lbGluZS5fdHMgPCAwICYmIF9hbGlnblBsYXloZWFkKHRpbWVsaW5lLCB0aW1lbGluZS5fdFRpbWUpOyAvLyBpZiB0aGUgdGltZWxpbmUgaXMgcmV2ZXJzZWQgYW5kIHRoZSBuZXcgY2hpbGQgbWFrZXMgaXQgbG9uZ2VyLCB3ZSBtYXkgbmVlZCB0byBhZGp1c3QgdGhlIHBhcmVudCdzIF9zdGFydCAocHVzaCBpdCBiYWNrKVxuXG4gIHJldHVybiB0aW1lbGluZTtcbn0sXG4gICAgX3Njcm9sbFRyaWdnZXIgPSBmdW5jdGlvbiBfc2Nyb2xsVHJpZ2dlcihhbmltYXRpb24sIHRyaWdnZXIpIHtcbiAgcmV0dXJuIChfZ2xvYmFscy5TY3JvbGxUcmlnZ2VyIHx8IF9taXNzaW5nUGx1Z2luKFwic2Nyb2xsVHJpZ2dlclwiLCB0cmlnZ2VyKSkgJiYgX2dsb2JhbHMuU2Nyb2xsVHJpZ2dlci5jcmVhdGUodHJpZ2dlciwgYW5pbWF0aW9uKTtcbn0sXG4gICAgX2F0dGVtcHRJbml0VHdlZW4gPSBmdW5jdGlvbiBfYXR0ZW1wdEluaXRUd2Vlbih0d2VlbiwgdGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkge1xuICBfaW5pdFR3ZWVuKHR3ZWVuLCB0aW1lLCB0VGltZSk7XG5cbiAgaWYgKCF0d2Vlbi5faW5pdHRlZCkge1xuICAgIHJldHVybiAxO1xuICB9XG5cbiAgaWYgKCFmb3JjZSAmJiB0d2Vlbi5fcHQgJiYgIV9yZXZlcnRpbmcgJiYgKHR3ZWVuLl9kdXIgJiYgdHdlZW4udmFycy5sYXp5ICE9PSBmYWxzZSB8fCAhdHdlZW4uX2R1ciAmJiB0d2Vlbi52YXJzLmxhenkpICYmIF9sYXN0UmVuZGVyZWRGcmFtZSAhPT0gX3RpY2tlci5mcmFtZSkge1xuICAgIF9sYXp5VHdlZW5zLnB1c2godHdlZW4pO1xuXG4gICAgdHdlZW4uX2xhenkgPSBbdFRpbWUsIHN1cHByZXNzRXZlbnRzXTtcbiAgICByZXR1cm4gMTtcbiAgfVxufSxcbiAgICBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0ID0gZnVuY3Rpb24gX3BhcmVudFBsYXloZWFkSXNCZWZvcmVTdGFydChfcmVmKSB7XG4gIHZhciBwYXJlbnQgPSBfcmVmLnBhcmVudDtcbiAgcmV0dXJuIHBhcmVudCAmJiBwYXJlbnQuX3RzICYmIHBhcmVudC5faW5pdHRlZCAmJiAhcGFyZW50Ll9sb2NrICYmIChwYXJlbnQucmF3VGltZSgpIDwgMCB8fCBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0KHBhcmVudCkpO1xufSxcbiAgICAvLyBjaGVjayBwYXJlbnQncyBfbG9jayBiZWNhdXNlIHdoZW4gYSB0aW1lbGluZSByZXBlYXRzL3lveW9zIGFuZCBkb2VzIGl0cyBhcnRpZmljaWFsIHdyYXBwaW5nLCB3ZSBzaG91bGRuJ3QgZm9yY2UgdGhlIHJhdGlvIGJhY2sgdG8gMFxuX2lzRnJvbU9yRnJvbVN0YXJ0ID0gZnVuY3Rpb24gX2lzRnJvbU9yRnJvbVN0YXJ0KF9yZWYyKSB7XG4gIHZhciBkYXRhID0gX3JlZjIuZGF0YTtcbiAgcmV0dXJuIGRhdGEgPT09IFwiaXNGcm9tU3RhcnRcIiB8fCBkYXRhID09PSBcImlzU3RhcnRcIjtcbn0sXG4gICAgX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuID0gZnVuY3Rpb24gX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuKHR3ZWVuLCB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSkge1xuICB2YXIgcHJldlJhdGlvID0gdHdlZW4ucmF0aW8sXG4gICAgICByYXRpbyA9IHRvdGFsVGltZSA8IDAgfHwgIXRvdGFsVGltZSAmJiAoIXR3ZWVuLl9zdGFydCAmJiBfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0KHR3ZWVuKSAmJiAhKCF0d2Vlbi5faW5pdHRlZCAmJiBfaXNGcm9tT3JGcm9tU3RhcnQodHdlZW4pKSB8fCAodHdlZW4uX3RzIDwgMCB8fCB0d2Vlbi5fZHAuX3RzIDwgMCkgJiYgIV9pc0Zyb21PckZyb21TdGFydCh0d2VlbikpID8gMCA6IDEsXG4gICAgICAvLyBpZiB0aGUgdHdlZW4gb3IgaXRzIHBhcmVudCBpcyByZXZlcnNlZCBhbmQgdGhlIHRvdGFsVGltZSBpcyAwLCB3ZSBzaG91bGQgZ28gdG8gYSByYXRpbyBvZiAwLiBFZGdlIGNhc2U6IGlmIGEgZnJvbSgpIG9yIGZyb21UbygpIHN0YWdnZXIgdHdlZW4gaXMgcGxhY2VkIGxhdGVyIGluIGEgdGltZWxpbmUsIHRoZSBcInN0YXJ0QXRcIiB6ZXJvLWR1cmF0aW9uIHR3ZWVuIGNvdWxkIGluaXRpYWxseSByZW5kZXIgYXQgYSB0aW1lIHdoZW4gdGhlIHBhcmVudCB0aW1lbGluZSdzIHBsYXloZWFkIGlzIHRlY2huaWNhbGx5IEJFRk9SRSB3aGVyZSB0aGlzIHR3ZWVuIGlzLCBzbyBtYWtlIHN1cmUgdGhhdCBhbnkgXCJmcm9tXCIgYW5kIFwiZnJvbVRvXCIgc3RhcnRBdCB0d2VlbnMgYXJlIHJlbmRlcmVkIHRoZSBmaXJzdCB0aW1lIGF0IGEgcmF0aW8gb2YgMS5cbiAgcmVwZWF0RGVsYXkgPSB0d2Vlbi5fckRlbGF5LFxuICAgICAgdFRpbWUgPSAwLFxuICAgICAgcHQsXG4gICAgICBpdGVyYXRpb24sXG4gICAgICBwcmV2SXRlcmF0aW9uO1xuXG4gIGlmIChyZXBlYXREZWxheSAmJiB0d2Vlbi5fcmVwZWF0KSB7XG4gICAgLy8gaW4gY2FzZSB0aGVyZSdzIGEgemVyby1kdXJhdGlvbiB0d2VlbiB0aGF0IGhhcyBhIHJlcGVhdCB3aXRoIGEgcmVwZWF0RGVsYXlcbiAgICB0VGltZSA9IF9jbGFtcCgwLCB0d2Vlbi5fdER1ciwgdG90YWxUaW1lKTtcbiAgICBpdGVyYXRpb24gPSBfYW5pbWF0aW9uQ3ljbGUodFRpbWUsIHJlcGVhdERlbGF5KTtcbiAgICB0d2Vlbi5feW95byAmJiBpdGVyYXRpb24gJiAxICYmIChyYXRpbyA9IDEgLSByYXRpbyk7XG5cbiAgICBpZiAoaXRlcmF0aW9uICE9PSBfYW5pbWF0aW9uQ3ljbGUodHdlZW4uX3RUaW1lLCByZXBlYXREZWxheSkpIHtcbiAgICAgIC8vIGlmIGl0ZXJhdGlvbiBjaGFuZ2VkXG4gICAgICBwcmV2UmF0aW8gPSAxIC0gcmF0aW87XG4gICAgICB0d2Vlbi52YXJzLnJlcGVhdFJlZnJlc2ggJiYgdHdlZW4uX2luaXR0ZWQgJiYgdHdlZW4uaW52YWxpZGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIGlmIChyYXRpbyAhPT0gcHJldlJhdGlvIHx8IF9yZXZlcnRpbmcgfHwgZm9yY2UgfHwgdHdlZW4uX3pUaW1lID09PSBfdGlueU51bSB8fCAhdG90YWxUaW1lICYmIHR3ZWVuLl96VGltZSkge1xuICAgIGlmICghdHdlZW4uX2luaXR0ZWQgJiYgX2F0dGVtcHRJbml0VHdlZW4odHdlZW4sIHRvdGFsVGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkpIHtcbiAgICAgIC8vIGlmIHdlIHJlbmRlciB0aGUgdmVyeSBiZWdpbm5pbmcgKHRpbWUgPT0gMCkgb2YgYSBmcm9tVG8oKSwgd2UgbXVzdCBmb3JjZSB0aGUgcmVuZGVyIChub3JtYWwgdHdlZW5zIHdvdWxkbid0IG5lZWQgdG8gcmVuZGVyIGF0IGEgdGltZSBvZiAwIHdoZW4gdGhlIHByZXZUaW1lIHdhcyBhbHNvIDApLiBUaGlzIGlzIGFsc28gbWFuZGF0b3J5IHRvIG1ha2Ugc3VyZSBvdmVyd3JpdGluZyBraWNrcyBpbiBpbW1lZGlhdGVseS5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBwcmV2SXRlcmF0aW9uID0gdHdlZW4uX3pUaW1lO1xuICAgIHR3ZWVuLl96VGltZSA9IHRvdGFsVGltZSB8fCAoc3VwcHJlc3NFdmVudHMgPyBfdGlueU51bSA6IDApOyAvLyB3aGVuIHRoZSBwbGF5aGVhZCBhcnJpdmVzIGF0IEVYQUNUTFkgdGltZSAwIChyaWdodCBvbiB0b3ApIG9mIGEgemVyby1kdXJhdGlvbiB0d2Vlbiwgd2UgbmVlZCB0byBkaXNjZXJuIGlmIGV2ZW50cyBhcmUgc3VwcHJlc3NlZCBzbyB0aGF0IHdoZW4gdGhlIHBsYXloZWFkIG1vdmVzIGFnYWluIChuZXh0IHRpbWUpLCBpdCdsbCB0cmlnZ2VyIHRoZSBjYWxsYmFjay4gSWYgZXZlbnRzIGFyZSBOT1Qgc3VwcHJlc3NlZCwgb2J2aW91c2x5IHRoZSBjYWxsYmFjayB3b3VsZCBiZSB0cmlnZ2VyZWQgaW4gdGhpcyByZW5kZXIuIEJhc2ljYWxseSwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlIGVpdGhlciB3aGVuIHRoZSBwbGF5aGVhZCBBUlJJVkVTIG9yIExFQVZFUyB0aGlzIGV4YWN0IHNwb3QsIG5vdCBib3RoLiBJbWFnaW5lIGRvaW5nIGEgdGltZWxpbmUuc2VlaygwKSBhbmQgdGhlcmUncyBhIGNhbGxiYWNrIHRoYXQgc2l0cyBhdCAwLiBTaW5jZSBldmVudHMgYXJlIHN1cHByZXNzZWQgb24gdGhhdCBzZWVrKCkgYnkgZGVmYXVsdCwgbm90aGluZyB3aWxsIGZpcmUsIGJ1dCB3aGVuIHRoZSBwbGF5aGVhZCBtb3ZlcyBvZmYgb2YgdGhhdCBwb3NpdGlvbiwgdGhlIGNhbGxiYWNrIHNob3VsZCBmaXJlLiBUaGlzIGJlaGF2aW9yIGlzIHdoYXQgcGVvcGxlIGludHVpdGl2ZWx5IGV4cGVjdC5cblxuICAgIHN1cHByZXNzRXZlbnRzIHx8IChzdXBwcmVzc0V2ZW50cyA9IHRvdGFsVGltZSAmJiAhcHJldkl0ZXJhdGlvbik7IC8vIGlmIGl0IHdhcyByZW5kZXJlZCBwcmV2aW91c2x5IGF0IGV4YWN0bHkgMCAoX3pUaW1lKSBhbmQgbm93IHRoZSBwbGF5aGVhZCBpcyBtb3ZpbmcgYXdheSwgRE9OJ1QgZmlyZSBjYWxsYmFja3Mgb3RoZXJ3aXNlIHRoZXknbGwgc2VlbSBsaWtlIGR1cGxpY2F0ZXMuXG5cbiAgICB0d2Vlbi5yYXRpbyA9IHJhdGlvO1xuICAgIHR3ZWVuLl9mcm9tICYmIChyYXRpbyA9IDEgLSByYXRpbyk7XG4gICAgdHdlZW4uX3RpbWUgPSAwO1xuICAgIHR3ZWVuLl90VGltZSA9IHRUaW1lO1xuICAgIHB0ID0gdHdlZW4uX3B0O1xuXG4gICAgd2hpbGUgKHB0KSB7XG4gICAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICAgIHB0ID0gcHQuX25leHQ7XG4gICAgfVxuXG4gICAgdG90YWxUaW1lIDwgMCAmJiBfcmV3aW5kU3RhcnRBdCh0d2VlbiwgdG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgdHJ1ZSk7XG4gICAgdHdlZW4uX29uVXBkYXRlICYmICFzdXBwcmVzc0V2ZW50cyAmJiBfY2FsbGJhY2sodHdlZW4sIFwib25VcGRhdGVcIik7XG4gICAgdFRpbWUgJiYgdHdlZW4uX3JlcGVhdCAmJiAhc3VwcHJlc3NFdmVudHMgJiYgdHdlZW4ucGFyZW50ICYmIF9jYWxsYmFjayh0d2VlbiwgXCJvblJlcGVhdFwiKTtcblxuICAgIGlmICgodG90YWxUaW1lID49IHR3ZWVuLl90RHVyIHx8IHRvdGFsVGltZSA8IDApICYmIHR3ZWVuLnJhdGlvID09PSByYXRpbykge1xuICAgICAgcmF0aW8gJiYgX3JlbW92ZUZyb21QYXJlbnQodHdlZW4sIDEpO1xuXG4gICAgICBpZiAoIXN1cHByZXNzRXZlbnRzICYmICFfcmV2ZXJ0aW5nKSB7XG4gICAgICAgIF9jYWxsYmFjayh0d2VlbiwgcmF0aW8gPyBcIm9uQ29tcGxldGVcIiA6IFwib25SZXZlcnNlQ29tcGxldGVcIiwgdHJ1ZSk7XG5cbiAgICAgICAgdHdlZW4uX3Byb20gJiYgdHdlZW4uX3Byb20oKTtcbiAgICAgIH1cbiAgICB9XG4gIH0gZWxzZSBpZiAoIXR3ZWVuLl96VGltZSkge1xuICAgIHR3ZWVuLl96VGltZSA9IHRvdGFsVGltZTtcbiAgfVxufSxcbiAgICBfZmluZE5leHRQYXVzZVR3ZWVuID0gZnVuY3Rpb24gX2ZpbmROZXh0UGF1c2VUd2VlbihhbmltYXRpb24sIHByZXZUaW1lLCB0aW1lKSB7XG4gIHZhciBjaGlsZDtcblxuICBpZiAodGltZSA+IHByZXZUaW1lKSB7XG4gICAgY2hpbGQgPSBhbmltYXRpb24uX2ZpcnN0O1xuXG4gICAgd2hpbGUgKGNoaWxkICYmIGNoaWxkLl9zdGFydCA8PSB0aW1lKSB7XG4gICAgICBpZiAoY2hpbGQuZGF0YSA9PT0gXCJpc1BhdXNlXCIgJiYgY2hpbGQuX3N0YXJ0ID4gcHJldlRpbWUpIHtcbiAgICAgICAgcmV0dXJuIGNoaWxkO1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBjaGlsZCA9IGFuaW1hdGlvbi5fbGFzdDtcblxuICAgIHdoaWxlIChjaGlsZCAmJiBjaGlsZC5fc3RhcnQgPj0gdGltZSkge1xuICAgICAgaWYgKGNoaWxkLmRhdGEgPT09IFwiaXNQYXVzZVwiICYmIGNoaWxkLl9zdGFydCA8IHByZXZUaW1lKSB7XG4gICAgICAgIHJldHVybiBjaGlsZDtcbiAgICAgIH1cblxuICAgICAgY2hpbGQgPSBjaGlsZC5fcHJldjtcbiAgICB9XG4gIH1cbn0sXG4gICAgX3NldER1cmF0aW9uID0gZnVuY3Rpb24gX3NldER1cmF0aW9uKGFuaW1hdGlvbiwgZHVyYXRpb24sIHNraXBVbmNhY2hlLCBsZWF2ZVBsYXloZWFkKSB7XG4gIHZhciByZXBlYXQgPSBhbmltYXRpb24uX3JlcGVhdCxcbiAgICAgIGR1ciA9IF9yb3VuZFByZWNpc2UoZHVyYXRpb24pIHx8IDAsXG4gICAgICB0b3RhbFByb2dyZXNzID0gYW5pbWF0aW9uLl90VGltZSAvIGFuaW1hdGlvbi5fdER1cjtcbiAgdG90YWxQcm9ncmVzcyAmJiAhbGVhdmVQbGF5aGVhZCAmJiAoYW5pbWF0aW9uLl90aW1lICo9IGR1ciAvIGFuaW1hdGlvbi5fZHVyKTtcbiAgYW5pbWF0aW9uLl9kdXIgPSBkdXI7XG4gIGFuaW1hdGlvbi5fdER1ciA9ICFyZXBlYXQgPyBkdXIgOiByZXBlYXQgPCAwID8gMWUxMCA6IF9yb3VuZFByZWNpc2UoZHVyICogKHJlcGVhdCArIDEpICsgYW5pbWF0aW9uLl9yRGVsYXkgKiByZXBlYXQpO1xuICB0b3RhbFByb2dyZXNzID4gMCAmJiAhbGVhdmVQbGF5aGVhZCAmJiBfYWxpZ25QbGF5aGVhZChhbmltYXRpb24sIGFuaW1hdGlvbi5fdFRpbWUgPSBhbmltYXRpb24uX3REdXIgKiB0b3RhbFByb2dyZXNzKTtcbiAgYW5pbWF0aW9uLnBhcmVudCAmJiBfc2V0RW5kKGFuaW1hdGlvbik7XG4gIHNraXBVbmNhY2hlIHx8IF91bmNhY2hlKGFuaW1hdGlvbi5wYXJlbnQsIGFuaW1hdGlvbik7XG4gIHJldHVybiBhbmltYXRpb247XG59LFxuICAgIF9vblVwZGF0ZVRvdGFsRHVyYXRpb24gPSBmdW5jdGlvbiBfb25VcGRhdGVUb3RhbER1cmF0aW9uKGFuaW1hdGlvbikge1xuICByZXR1cm4gYW5pbWF0aW9uIGluc3RhbmNlb2YgVGltZWxpbmUgPyBfdW5jYWNoZShhbmltYXRpb24pIDogX3NldER1cmF0aW9uKGFuaW1hdGlvbiwgYW5pbWF0aW9uLl9kdXIpO1xufSxcbiAgICBfemVyb1Bvc2l0aW9uID0ge1xuICBfc3RhcnQ6IDAsXG4gIGVuZFRpbWU6IF9lbXB0eUZ1bmMsXG4gIHRvdGFsRHVyYXRpb246IF9lbXB0eUZ1bmNcbn0sXG4gICAgX3BhcnNlUG9zaXRpb24gPSBmdW5jdGlvbiBfcGFyc2VQb3NpdGlvbihhbmltYXRpb24sIHBvc2l0aW9uLCBwZXJjZW50QW5pbWF0aW9uKSB7XG4gIHZhciBsYWJlbHMgPSBhbmltYXRpb24ubGFiZWxzLFxuICAgICAgcmVjZW50ID0gYW5pbWF0aW9uLl9yZWNlbnQgfHwgX3plcm9Qb3NpdGlvbixcbiAgICAgIGNsaXBwZWREdXJhdGlvbiA9IGFuaW1hdGlvbi5kdXJhdGlvbigpID49IF9iaWdOdW0gPyByZWNlbnQuZW5kVGltZShmYWxzZSkgOiBhbmltYXRpb24uX2R1cixcbiAgICAgIC8vaW4gY2FzZSB0aGVyZSdzIGEgY2hpbGQgdGhhdCBpbmZpbml0ZWx5IHJlcGVhdHMsIHVzZXJzIGFsbW9zdCBuZXZlciBpbnRlbmQgZm9yIHRoZSBpbnNlcnRpb24gcG9pbnQgb2YgYSBuZXcgY2hpbGQgdG8gYmUgYmFzZWQgb24gYSBTVVBFUiBsb25nIHZhbHVlIGxpa2UgdGhhdCBzbyB3ZSBjbGlwIGl0IGFuZCBhc3N1bWUgdGhlIG1vc3QgcmVjZW50bHktYWRkZWQgY2hpbGQncyBlbmRUaW1lIHNob3VsZCBiZSB1c2VkIGluc3RlYWQuXG4gIGksXG4gICAgICBvZmZzZXQsXG4gICAgICBpc1BlcmNlbnQ7XG5cbiAgaWYgKF9pc1N0cmluZyhwb3NpdGlvbikgJiYgKGlzTmFOKHBvc2l0aW9uKSB8fCBwb3NpdGlvbiBpbiBsYWJlbHMpKSB7XG4gICAgLy9pZiB0aGUgc3RyaW5nIGlzIGEgbnVtYmVyIGxpa2UgXCIxXCIsIGNoZWNrIHRvIHNlZSBpZiB0aGVyZSdzIGEgbGFiZWwgd2l0aCB0aGF0IG5hbWUsIG90aGVyd2lzZSBpbnRlcnByZXQgaXQgYXMgYSBudW1iZXIgKGFic29sdXRlIHZhbHVlKS5cbiAgICBvZmZzZXQgPSBwb3NpdGlvbi5jaGFyQXQoMCk7XG4gICAgaXNQZXJjZW50ID0gcG9zaXRpb24uc3Vic3RyKC0xKSA9PT0gXCIlXCI7XG4gICAgaSA9IHBvc2l0aW9uLmluZGV4T2YoXCI9XCIpO1xuXG4gICAgaWYgKG9mZnNldCA9PT0gXCI8XCIgfHwgb2Zmc2V0ID09PSBcIj5cIikge1xuICAgICAgaSA+PSAwICYmIChwb3NpdGlvbiA9IHBvc2l0aW9uLnJlcGxhY2UoLz0vLCBcIlwiKSk7XG4gICAgICByZXR1cm4gKG9mZnNldCA9PT0gXCI8XCIgPyByZWNlbnQuX3N0YXJ0IDogcmVjZW50LmVuZFRpbWUocmVjZW50Ll9yZXBlYXQgPj0gMCkpICsgKHBhcnNlRmxvYXQocG9zaXRpb24uc3Vic3RyKDEpKSB8fCAwKSAqIChpc1BlcmNlbnQgPyAoaSA8IDAgPyByZWNlbnQgOiBwZXJjZW50QW5pbWF0aW9uKS50b3RhbER1cmF0aW9uKCkgLyAxMDAgOiAxKTtcbiAgICB9XG5cbiAgICBpZiAoaSA8IDApIHtcbiAgICAgIHBvc2l0aW9uIGluIGxhYmVscyB8fCAobGFiZWxzW3Bvc2l0aW9uXSA9IGNsaXBwZWREdXJhdGlvbik7XG4gICAgICByZXR1cm4gbGFiZWxzW3Bvc2l0aW9uXTtcbiAgICB9XG5cbiAgICBvZmZzZXQgPSBwYXJzZUZsb2F0KHBvc2l0aW9uLmNoYXJBdChpIC0gMSkgKyBwb3NpdGlvbi5zdWJzdHIoaSArIDEpKTtcblxuICAgIGlmIChpc1BlcmNlbnQgJiYgcGVyY2VudEFuaW1hdGlvbikge1xuICAgICAgb2Zmc2V0ID0gb2Zmc2V0IC8gMTAwICogKF9pc0FycmF5KHBlcmNlbnRBbmltYXRpb24pID8gcGVyY2VudEFuaW1hdGlvblswXSA6IHBlcmNlbnRBbmltYXRpb24pLnRvdGFsRHVyYXRpb24oKTtcbiAgICB9XG5cbiAgICByZXR1cm4gaSA+IDEgPyBfcGFyc2VQb3NpdGlvbihhbmltYXRpb24sIHBvc2l0aW9uLnN1YnN0cigwLCBpIC0gMSksIHBlcmNlbnRBbmltYXRpb24pICsgb2Zmc2V0IDogY2xpcHBlZER1cmF0aW9uICsgb2Zmc2V0O1xuICB9XG5cbiAgcmV0dXJuIHBvc2l0aW9uID09IG51bGwgPyBjbGlwcGVkRHVyYXRpb24gOiArcG9zaXRpb247XG59LFxuICAgIF9jcmVhdGVUd2VlblR5cGUgPSBmdW5jdGlvbiBfY3JlYXRlVHdlZW5UeXBlKHR5cGUsIHBhcmFtcywgdGltZWxpbmUpIHtcbiAgdmFyIGlzTGVnYWN5ID0gX2lzTnVtYmVyKHBhcmFtc1sxXSksXG4gICAgICB2YXJzSW5kZXggPSAoaXNMZWdhY3kgPyAyIDogMSkgKyAodHlwZSA8IDIgPyAwIDogMSksXG4gICAgICB2YXJzID0gcGFyYW1zW3ZhcnNJbmRleF0sXG4gICAgICBpclZhcnMsXG4gICAgICBwYXJlbnQ7XG5cbiAgaXNMZWdhY3kgJiYgKHZhcnMuZHVyYXRpb24gPSBwYXJhbXNbMV0pO1xuICB2YXJzLnBhcmVudCA9IHRpbWVsaW5lO1xuXG4gIGlmICh0eXBlKSB7XG4gICAgaXJWYXJzID0gdmFycztcbiAgICBwYXJlbnQgPSB0aW1lbGluZTtcblxuICAgIHdoaWxlIChwYXJlbnQgJiYgIShcImltbWVkaWF0ZVJlbmRlclwiIGluIGlyVmFycykpIHtcbiAgICAgIC8vIGluaGVyaXRhbmNlIGhhc24ndCBoYXBwZW5lZCB5ZXQsIGJ1dCBzb21lb25lIG1heSBoYXZlIHNldCBhIGRlZmF1bHQgaW4gYW4gYW5jZXN0b3IgdGltZWxpbmUuIFdlIGNvdWxkIGRvIHZhcnMuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UoX2luaGVyaXREZWZhdWx0cyh2YXJzKS5pbW1lZGlhdGVSZW5kZXIpIGJ1dCB0aGF0J2QgZXhhY3QgYSBzbGlnaHQgcGVyZm9ybWFuY2UgcGVuYWx0eSBiZWNhdXNlIF9pbmhlcml0RGVmYXVsdHMoKSBhbHNvIHJ1bnMgaW4gdGhlIFR3ZWVuIGNvbnN0cnVjdG9yLiBXZSdyZSBwYXlpbmcgYSBzbWFsbCBrYiBwcmljZSBoZXJlIHRvIGdhaW4gc3BlZWQuXG4gICAgICBpclZhcnMgPSBwYXJlbnQudmFycy5kZWZhdWx0cyB8fCB7fTtcbiAgICAgIHBhcmVudCA9IF9pc05vdEZhbHNlKHBhcmVudC52YXJzLmluaGVyaXQpICYmIHBhcmVudC5wYXJlbnQ7XG4gICAgfVxuXG4gICAgdmFycy5pbW1lZGlhdGVSZW5kZXIgPSBfaXNOb3RGYWxzZShpclZhcnMuaW1tZWRpYXRlUmVuZGVyKTtcbiAgICB0eXBlIDwgMiA/IHZhcnMucnVuQmFja3dhcmRzID0gMSA6IHZhcnMuc3RhcnRBdCA9IHBhcmFtc1t2YXJzSW5kZXggLSAxXTsgLy8gXCJmcm9tXCIgdmFyc1xuICB9XG5cbiAgcmV0dXJuIG5ldyBUd2VlbihwYXJhbXNbMF0sIHZhcnMsIHBhcmFtc1t2YXJzSW5kZXggKyAxXSk7XG59LFxuICAgIF9jb25kaXRpb25hbFJldHVybiA9IGZ1bmN0aW9uIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuYykge1xuICByZXR1cm4gdmFsdWUgfHwgdmFsdWUgPT09IDAgPyBmdW5jKHZhbHVlKSA6IGZ1bmM7XG59LFxuICAgIF9jbGFtcCA9IGZ1bmN0aW9uIF9jbGFtcChtaW4sIG1heCwgdmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlIDwgbWluID8gbWluIDogdmFsdWUgPiBtYXggPyBtYXggOiB2YWx1ZTtcbn0sXG4gICAgZ2V0VW5pdCA9IGZ1bmN0aW9uIGdldFVuaXQodmFsdWUsIHYpIHtcbiAgcmV0dXJuICFfaXNTdHJpbmcodmFsdWUpIHx8ICEodiA9IF91bml0RXhwLmV4ZWModmFsdWUpKSA/IFwiXCIgOiB2WzFdO1xufSxcbiAgICAvLyBub3RlOiBwcm90ZWN0IGFnYWluc3QgcGFkZGVkIG51bWJlcnMgYXMgc3RyaW5ncywgbGlrZSBcIjEwMC4xMDBcIi4gVGhhdCBzaG91bGRuJ3QgcmV0dXJuIFwiMDBcIiBhcyB0aGUgdW5pdC4gSWYgaXQncyBudW1lcmljLCByZXR1cm4gbm8gdW5pdC5cbmNsYW1wID0gZnVuY3Rpb24gY2xhbXAobWluLCBtYXgsIHZhbHVlKSB7XG4gIHJldHVybiBfY29uZGl0aW9uYWxSZXR1cm4odmFsdWUsIGZ1bmN0aW9uICh2KSB7XG4gICAgcmV0dXJuIF9jbGFtcChtaW4sIG1heCwgdik7XG4gIH0pO1xufSxcbiAgICBfc2xpY2UgPSBbXS5zbGljZSxcbiAgICBfaXNBcnJheUxpa2UgPSBmdW5jdGlvbiBfaXNBcnJheUxpa2UodmFsdWUsIG5vbkVtcHR5KSB7XG4gIHJldHVybiB2YWx1ZSAmJiBfaXNPYmplY3QodmFsdWUpICYmIFwibGVuZ3RoXCIgaW4gdmFsdWUgJiYgKCFub25FbXB0eSAmJiAhdmFsdWUubGVuZ3RoIHx8IHZhbHVlLmxlbmd0aCAtIDEgaW4gdmFsdWUgJiYgX2lzT2JqZWN0KHZhbHVlWzBdKSkgJiYgIXZhbHVlLm5vZGVUeXBlICYmIHZhbHVlICE9PSBfd2luO1xufSxcbiAgICBfZmxhdHRlbiA9IGZ1bmN0aW9uIF9mbGF0dGVuKGFyLCBsZWF2ZVN0cmluZ3MsIGFjY3VtdWxhdG9yKSB7XG4gIGlmIChhY2N1bXVsYXRvciA9PT0gdm9pZCAwKSB7XG4gICAgYWNjdW11bGF0b3IgPSBbXTtcbiAgfVxuXG4gIHJldHVybiBhci5mb3JFYWNoKGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHZhciBfYWNjdW11bGF0b3I7XG5cbiAgICByZXR1cm4gX2lzU3RyaW5nKHZhbHVlKSAmJiAhbGVhdmVTdHJpbmdzIHx8IF9pc0FycmF5TGlrZSh2YWx1ZSwgMSkgPyAoX2FjY3VtdWxhdG9yID0gYWNjdW11bGF0b3IpLnB1c2guYXBwbHkoX2FjY3VtdWxhdG9yLCB0b0FycmF5KHZhbHVlKSkgOiBhY2N1bXVsYXRvci5wdXNoKHZhbHVlKTtcbiAgfSkgfHwgYWNjdW11bGF0b3I7XG59LFxuICAgIC8vIHRha2VzIGFueSB2YWx1ZSBhbmQgcmV0dXJucyBhbiBBcnJheS4gSWYgaXQncyBhIHN0cmluZyAoYW5kIGxlYXZlU3RyaW5ncyBpc24ndCB0cnVlKSwgaXQnbGwgdXNlIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoKSBhbmQgY29udmVydCB0aGF0IHRvIGFuIGFycmF5LiBJdCdsbCBhbHNvIGFjY2VwdCBpdGVyYWJsZXMgbGlrZSBqUXVlcnkgb2JqZWN0cy5cbnRvQXJyYXkgPSBmdW5jdGlvbiB0b0FycmF5KHZhbHVlLCBzY29wZSwgbGVhdmVTdHJpbmdzKSB7XG4gIHJldHVybiBfY29udGV4dCAmJiAhc2NvcGUgJiYgX2NvbnRleHQuc2VsZWN0b3IgPyBfY29udGV4dC5zZWxlY3Rvcih2YWx1ZSkgOiBfaXNTdHJpbmcodmFsdWUpICYmICFsZWF2ZVN0cmluZ3MgJiYgKF9jb3JlSW5pdHRlZCB8fCAhX3dha2UoKSkgPyBfc2xpY2UuY2FsbCgoc2NvcGUgfHwgX2RvYykucXVlcnlTZWxlY3RvckFsbCh2YWx1ZSksIDApIDogX2lzQXJyYXkodmFsdWUpID8gX2ZsYXR0ZW4odmFsdWUsIGxlYXZlU3RyaW5ncykgOiBfaXNBcnJheUxpa2UodmFsdWUpID8gX3NsaWNlLmNhbGwodmFsdWUsIDApIDogdmFsdWUgPyBbdmFsdWVdIDogW107XG59LFxuICAgIHNlbGVjdG9yID0gZnVuY3Rpb24gc2VsZWN0b3IodmFsdWUpIHtcbiAgdmFsdWUgPSB0b0FycmF5KHZhbHVlKVswXSB8fCBfd2FybihcIkludmFsaWQgc2NvcGVcIikgfHwge307XG4gIHJldHVybiBmdW5jdGlvbiAodikge1xuICAgIHZhciBlbCA9IHZhbHVlLmN1cnJlbnQgfHwgdmFsdWUubmF0aXZlRWxlbWVudCB8fCB2YWx1ZTtcbiAgICByZXR1cm4gdG9BcnJheSh2LCBlbC5xdWVyeVNlbGVjdG9yQWxsID8gZWwgOiBlbCA9PT0gdmFsdWUgPyBfd2FybihcIkludmFsaWQgc2NvcGVcIikgfHwgX2RvYy5jcmVhdGVFbGVtZW50KFwiZGl2XCIpIDogdmFsdWUpO1xuICB9O1xufSxcbiAgICBzaHVmZmxlID0gZnVuY3Rpb24gc2h1ZmZsZShhKSB7XG4gIHJldHVybiBhLnNvcnQoZnVuY3Rpb24gKCkge1xuICAgIHJldHVybiAuNSAtIE1hdGgucmFuZG9tKCk7XG4gIH0pO1xufSxcbiAgICAvLyBhbHRlcm5hdGl2ZSB0aGF0J3MgYSBiaXQgZmFzdGVyIGFuZCBtb3JlIHJlbGlhYmx5IGRpdmVyc2UgYnV0IGJpZ2dlcjogICBmb3IgKGxldCBqLCB2LCBpID0gYS5sZW5ndGg7IGk7IGogPSAoTWF0aC5yYW5kb20oKSAqIGkpIHwgMCwgdiA9IGFbLS1pXSwgYVtpXSA9IGFbal0sIGFbal0gPSB2KTsgcmV0dXJuIGE7XG4vLyBmb3IgZGlzdHJpYnV0aW5nIHZhbHVlcyBhY3Jvc3MgYW4gQXJyYXkuIENhbiBhY2NlcHQgYSBudW1iZXIsIGEgZnVuY3Rpb24gb3IgKG1vc3QgY29tbW9ubHkpIGFuIG9iamVjdCB3aGljaCBjYW4gY29udGFpbiB0aGUgZm9sbG93aW5nIHByb3BlcnRpZXM6IHtiYXNlLCBhbW91bnQsIGZyb20sIGVhc2UsIGdyaWQsIGF4aXMsIGxlbmd0aCwgZWFjaH0uIFJldHVybnMgYSBmdW5jdGlvbiB0aGF0IGV4cGVjdHMgdGhlIGZvbGxvd2luZyBwYXJhbWV0ZXJzOiBpbmRleCwgdGFyZ2V0LCBhcnJheS5cbmRpc3RyaWJ1dGUgPSBmdW5jdGlvbiBkaXN0cmlidXRlKHYpIHtcbiAgaWYgKF9pc0Z1bmN0aW9uKHYpKSB7XG4gICAgcmV0dXJuIHY7XG4gIH1cblxuICB2YXIgdmFycyA9IF9pc09iamVjdCh2KSA/IHYgOiB7XG4gICAgZWFjaDogdlxuICB9LFxuICAgICAgLy9uOjEgaXMganVzdCB0byBpbmRpY2F0ZSB2IHdhcyBhIG51bWJlcjsgd2UgbGV2ZXJhZ2UgdGhhdCBsYXRlciB0byBzZXQgdiBhY2NvcmRpbmcgdG8gdGhlIGxlbmd0aCB3ZSBnZXQuIElmIGEgbnVtYmVyIGlzIHBhc3NlZCBpbiwgd2UgdHJlYXQgaXQgbGlrZSB0aGUgb2xkIHN0YWdnZXIgdmFsdWUgd2hlcmUgMC4xLCBmb3IgZXhhbXBsZSwgd291bGQgbWVhbiB0aGF0IHRoaW5ncyB3b3VsZCBiZSBkaXN0cmlidXRlZCB3aXRoIDAuMSBiZXR3ZWVuIGVhY2ggZWxlbWVudCBpbiB0aGUgYXJyYXkgcmF0aGVyIHRoYW4gYSB0b3RhbCBcImFtb3VudFwiIHRoYXQncyBjaHVua2VkIG91dCBhbW9uZyB0aGVtIGFsbC5cbiAgZWFzZSA9IF9wYXJzZUVhc2UodmFycy5lYXNlKSxcbiAgICAgIGZyb20gPSB2YXJzLmZyb20gfHwgMCxcbiAgICAgIGJhc2UgPSBwYXJzZUZsb2F0KHZhcnMuYmFzZSkgfHwgMCxcbiAgICAgIGNhY2hlID0ge30sXG4gICAgICBpc0RlY2ltYWwgPSBmcm9tID4gMCAmJiBmcm9tIDwgMSxcbiAgICAgIHJhdGlvcyA9IGlzTmFOKGZyb20pIHx8IGlzRGVjaW1hbCxcbiAgICAgIGF4aXMgPSB2YXJzLmF4aXMsXG4gICAgICByYXRpb1ggPSBmcm9tLFxuICAgICAgcmF0aW9ZID0gZnJvbTtcblxuICBpZiAoX2lzU3RyaW5nKGZyb20pKSB7XG4gICAgcmF0aW9YID0gcmF0aW9ZID0ge1xuICAgICAgY2VudGVyOiAuNSxcbiAgICAgIGVkZ2VzOiAuNSxcbiAgICAgIGVuZDogMVxuICAgIH1bZnJvbV0gfHwgMDtcbiAgfSBlbHNlIGlmICghaXNEZWNpbWFsICYmIHJhdGlvcykge1xuICAgIHJhdGlvWCA9IGZyb21bMF07XG4gICAgcmF0aW9ZID0gZnJvbVsxXTtcbiAgfVxuXG4gIHJldHVybiBmdW5jdGlvbiAoaSwgdGFyZ2V0LCBhKSB7XG4gICAgdmFyIGwgPSAoYSB8fCB2YXJzKS5sZW5ndGgsXG4gICAgICAgIGRpc3RhbmNlcyA9IGNhY2hlW2xdLFxuICAgICAgICBvcmlnaW5YLFxuICAgICAgICBvcmlnaW5ZLFxuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICBkLFxuICAgICAgICBqLFxuICAgICAgICBtYXgsXG4gICAgICAgIG1pbixcbiAgICAgICAgd3JhcEF0O1xuXG4gICAgaWYgKCFkaXN0YW5jZXMpIHtcbiAgICAgIHdyYXBBdCA9IHZhcnMuZ3JpZCA9PT0gXCJhdXRvXCIgPyAwIDogKHZhcnMuZ3JpZCB8fCBbMSwgX2JpZ051bV0pWzFdO1xuXG4gICAgICBpZiAoIXdyYXBBdCkge1xuICAgICAgICBtYXggPSAtX2JpZ051bTtcblxuICAgICAgICB3aGlsZSAobWF4IDwgKG1heCA9IGFbd3JhcEF0KytdLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpLmxlZnQpICYmIHdyYXBBdCA8IGwpIHt9XG5cbiAgICAgICAgd3JhcEF0IDwgbCAmJiB3cmFwQXQtLTtcbiAgICAgIH1cblxuICAgICAgZGlzdGFuY2VzID0gY2FjaGVbbF0gPSBbXTtcbiAgICAgIG9yaWdpblggPSByYXRpb3MgPyBNYXRoLm1pbih3cmFwQXQsIGwpICogcmF0aW9YIC0gLjUgOiBmcm9tICUgd3JhcEF0O1xuICAgICAgb3JpZ2luWSA9IHdyYXBBdCA9PT0gX2JpZ051bSA/IDAgOiByYXRpb3MgPyBsICogcmF0aW9ZIC8gd3JhcEF0IC0gLjUgOiBmcm9tIC8gd3JhcEF0IHwgMDtcbiAgICAgIG1heCA9IDA7XG4gICAgICBtaW4gPSBfYmlnTnVtO1xuXG4gICAgICBmb3IgKGogPSAwOyBqIDwgbDsgaisrKSB7XG4gICAgICAgIHggPSBqICUgd3JhcEF0IC0gb3JpZ2luWDtcbiAgICAgICAgeSA9IG9yaWdpblkgLSAoaiAvIHdyYXBBdCB8IDApO1xuICAgICAgICBkaXN0YW5jZXNbal0gPSBkID0gIWF4aXMgPyBfc3FydCh4ICogeCArIHkgKiB5KSA6IE1hdGguYWJzKGF4aXMgPT09IFwieVwiID8geSA6IHgpO1xuICAgICAgICBkID4gbWF4ICYmIChtYXggPSBkKTtcbiAgICAgICAgZCA8IG1pbiAmJiAobWluID0gZCk7XG4gICAgICB9XG5cbiAgICAgIGZyb20gPT09IFwicmFuZG9tXCIgJiYgc2h1ZmZsZShkaXN0YW5jZXMpO1xuICAgICAgZGlzdGFuY2VzLm1heCA9IG1heCAtIG1pbjtcbiAgICAgIGRpc3RhbmNlcy5taW4gPSBtaW47XG4gICAgICBkaXN0YW5jZXMudiA9IGwgPSAocGFyc2VGbG9hdCh2YXJzLmFtb3VudCkgfHwgcGFyc2VGbG9hdCh2YXJzLmVhY2gpICogKHdyYXBBdCA+IGwgPyBsIC0gMSA6ICFheGlzID8gTWF0aC5tYXgod3JhcEF0LCBsIC8gd3JhcEF0KSA6IGF4aXMgPT09IFwieVwiID8gbCAvIHdyYXBBdCA6IHdyYXBBdCkgfHwgMCkgKiAoZnJvbSA9PT0gXCJlZGdlc1wiID8gLTEgOiAxKTtcbiAgICAgIGRpc3RhbmNlcy5iID0gbCA8IDAgPyBiYXNlIC0gbCA6IGJhc2U7XG4gICAgICBkaXN0YW5jZXMudSA9IGdldFVuaXQodmFycy5hbW91bnQgfHwgdmFycy5lYWNoKSB8fCAwOyAvL3VuaXRcblxuICAgICAgZWFzZSA9IGVhc2UgJiYgbCA8IDAgPyBfaW52ZXJ0RWFzZShlYXNlKSA6IGVhc2U7XG4gICAgfVxuXG4gICAgbCA9IChkaXN0YW5jZXNbaV0gLSBkaXN0YW5jZXMubWluKSAvIGRpc3RhbmNlcy5tYXggfHwgMDtcbiAgICByZXR1cm4gX3JvdW5kUHJlY2lzZShkaXN0YW5jZXMuYiArIChlYXNlID8gZWFzZShsKSA6IGwpICogZGlzdGFuY2VzLnYpICsgZGlzdGFuY2VzLnU7IC8vcm91bmQgaW4gb3JkZXIgdG8gd29yayBhcm91bmQgZmxvYXRpbmcgcG9pbnQgZXJyb3JzXG4gIH07XG59LFxuICAgIF9yb3VuZE1vZGlmaWVyID0gZnVuY3Rpb24gX3JvdW5kTW9kaWZpZXIodikge1xuICAvL3Bhc3MgaW4gMC4xIGdldCBhIGZ1bmN0aW9uIHRoYXQnbGwgcm91bmQgdG8gdGhlIG5lYXJlc3QgdGVudGgsIG9yIDUgdG8gcm91bmQgdG8gdGhlIGNsb3Nlc3QgNSwgb3IgMC4wMDEgdG8gdGhlIGNsb3Nlc3QgMTAwMHRoLCBldGMuXG4gIHZhciBwID0gTWF0aC5wb3coMTAsICgodiArIFwiXCIpLnNwbGl0KFwiLlwiKVsxXSB8fCBcIlwiKS5sZW5ndGgpOyAvL3RvIGF2b2lkIGZsb2F0aW5nIHBvaW50IG1hdGggZXJyb3JzIChsaWtlIDI0ICogMC4xID09IDIuNDAwMDAwMDAwMDAwMDAwNCksIHdlIGNob3Agb2ZmIGF0IGEgc3BlY2lmaWMgbnVtYmVyIG9mIGRlY2ltYWwgcGxhY2VzIChtdWNoIGZhc3RlciB0aGFuIHRvRml4ZWQoKSlcblxuICByZXR1cm4gZnVuY3Rpb24gKHJhdykge1xuICAgIHZhciBuID0gX3JvdW5kUHJlY2lzZShNYXRoLnJvdW5kKHBhcnNlRmxvYXQocmF3KSAvIHYpICogdiAqIHApO1xuXG4gICAgcmV0dXJuIChuIC0gbiAlIDEpIC8gcCArIChfaXNOdW1iZXIocmF3KSA/IDAgOiBnZXRVbml0KHJhdykpOyAvLyBuIC0gbiAlIDEgcmVwbGFjZXMgTWF0aC5mbG9vcigpIGluIG9yZGVyIHRvIGhhbmRsZSBuZWdhdGl2ZSB2YWx1ZXMgcHJvcGVybHkuIEZvciBleGFtcGxlLCBNYXRoLmZsb29yKC0xNTAuMDAwMDAwMDAwMDAwMDMpIGlzIDE1MSFcbiAgfTtcbn0sXG4gICAgc25hcCA9IGZ1bmN0aW9uIHNuYXAoc25hcFRvLCB2YWx1ZSkge1xuICB2YXIgaXNBcnJheSA9IF9pc0FycmF5KHNuYXBUbyksXG4gICAgICByYWRpdXMsXG4gICAgICBpczJEO1xuXG4gIGlmICghaXNBcnJheSAmJiBfaXNPYmplY3Qoc25hcFRvKSkge1xuICAgIHJhZGl1cyA9IGlzQXJyYXkgPSBzbmFwVG8ucmFkaXVzIHx8IF9iaWdOdW07XG5cbiAgICBpZiAoc25hcFRvLnZhbHVlcykge1xuICAgICAgc25hcFRvID0gdG9BcnJheShzbmFwVG8udmFsdWVzKTtcblxuICAgICAgaWYgKGlzMkQgPSAhX2lzTnVtYmVyKHNuYXBUb1swXSkpIHtcbiAgICAgICAgcmFkaXVzICo9IHJhZGl1czsgLy9wZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24gc28gd2UgZG9uJ3QgaGF2ZSB0byBNYXRoLnNxcnQoKSBpbiB0aGUgbG9vcC5cbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc25hcFRvID0gX3JvdW5kTW9kaWZpZXIoc25hcFRvLmluY3JlbWVudCk7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgIWlzQXJyYXkgPyBfcm91bmRNb2RpZmllcihzbmFwVG8pIDogX2lzRnVuY3Rpb24oc25hcFRvKSA/IGZ1bmN0aW9uIChyYXcpIHtcbiAgICBpczJEID0gc25hcFRvKHJhdyk7XG4gICAgcmV0dXJuIE1hdGguYWJzKGlzMkQgLSByYXcpIDw9IHJhZGl1cyA/IGlzMkQgOiByYXc7XG4gIH0gOiBmdW5jdGlvbiAocmF3KSB7XG4gICAgdmFyIHggPSBwYXJzZUZsb2F0KGlzMkQgPyByYXcueCA6IHJhdyksXG4gICAgICAgIHkgPSBwYXJzZUZsb2F0KGlzMkQgPyByYXcueSA6IDApLFxuICAgICAgICBtaW4gPSBfYmlnTnVtLFxuICAgICAgICBjbG9zZXN0ID0gMCxcbiAgICAgICAgaSA9IHNuYXBUby5sZW5ndGgsXG4gICAgICAgIGR4LFxuICAgICAgICBkeTtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIGlmIChpczJEKSB7XG4gICAgICAgIGR4ID0gc25hcFRvW2ldLnggLSB4O1xuICAgICAgICBkeSA9IHNuYXBUb1tpXS55IC0geTtcbiAgICAgICAgZHggPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGR4ID0gTWF0aC5hYnMoc25hcFRvW2ldIC0geCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChkeCA8IG1pbikge1xuICAgICAgICBtaW4gPSBkeDtcbiAgICAgICAgY2xvc2VzdCA9IGk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY2xvc2VzdCA9ICFyYWRpdXMgfHwgbWluIDw9IHJhZGl1cyA/IHNuYXBUb1tjbG9zZXN0XSA6IHJhdztcbiAgICByZXR1cm4gaXMyRCB8fCBjbG9zZXN0ID09PSByYXcgfHwgX2lzTnVtYmVyKHJhdykgPyBjbG9zZXN0IDogY2xvc2VzdCArIGdldFVuaXQocmF3KTtcbiAgfSk7XG59LFxuICAgIHJhbmRvbSA9IGZ1bmN0aW9uIHJhbmRvbShtaW4sIG1heCwgcm91bmRpbmdJbmNyZW1lbnQsIHJldHVybkZ1bmN0aW9uKSB7XG4gIHJldHVybiBfY29uZGl0aW9uYWxSZXR1cm4oX2lzQXJyYXkobWluKSA/ICFtYXggOiByb3VuZGluZ0luY3JlbWVudCA9PT0gdHJ1ZSA/ICEhKHJvdW5kaW5nSW5jcmVtZW50ID0gMCkgOiAhcmV0dXJuRnVuY3Rpb24sIGZ1bmN0aW9uICgpIHtcbiAgICByZXR1cm4gX2lzQXJyYXkobWluKSA/IG1pblt+fihNYXRoLnJhbmRvbSgpICogbWluLmxlbmd0aCldIDogKHJvdW5kaW5nSW5jcmVtZW50ID0gcm91bmRpbmdJbmNyZW1lbnQgfHwgMWUtNSkgJiYgKHJldHVybkZ1bmN0aW9uID0gcm91bmRpbmdJbmNyZW1lbnQgPCAxID8gTWF0aC5wb3coMTAsIChyb3VuZGluZ0luY3JlbWVudCArIFwiXCIpLmxlbmd0aCAtIDIpIDogMSkgJiYgTWF0aC5mbG9vcihNYXRoLnJvdW5kKChtaW4gLSByb3VuZGluZ0luY3JlbWVudCAvIDIgKyBNYXRoLnJhbmRvbSgpICogKG1heCAtIG1pbiArIHJvdW5kaW5nSW5jcmVtZW50ICogLjk5KSkgLyByb3VuZGluZ0luY3JlbWVudCkgKiByb3VuZGluZ0luY3JlbWVudCAqIHJldHVybkZ1bmN0aW9uKSAvIHJldHVybkZ1bmN0aW9uO1xuICB9KTtcbn0sXG4gICAgcGlwZSA9IGZ1bmN0aW9uIHBpcGUoKSB7XG4gIGZvciAodmFyIF9sZW4gPSBhcmd1bWVudHMubGVuZ3RoLCBmdW5jdGlvbnMgPSBuZXcgQXJyYXkoX2xlbiksIF9rZXkgPSAwOyBfa2V5IDwgX2xlbjsgX2tleSsrKSB7XG4gICAgZnVuY3Rpb25zW19rZXldID0gYXJndW1lbnRzW19rZXldO1xuICB9XG5cbiAgcmV0dXJuIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiBmdW5jdGlvbnMucmVkdWNlKGZ1bmN0aW9uICh2LCBmKSB7XG4gICAgICByZXR1cm4gZih2KTtcbiAgICB9LCB2YWx1ZSk7XG4gIH07XG59LFxuICAgIHVuaXRpemUgPSBmdW5jdGlvbiB1bml0aXplKGZ1bmMsIHVuaXQpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiBmdW5jKHBhcnNlRmxvYXQodmFsdWUpKSArICh1bml0IHx8IGdldFVuaXQodmFsdWUpKTtcbiAgfTtcbn0sXG4gICAgbm9ybWFsaXplID0gZnVuY3Rpb24gbm9ybWFsaXplKG1pbiwgbWF4LCB2YWx1ZSkge1xuICByZXR1cm4gbWFwUmFuZ2UobWluLCBtYXgsIDAsIDEsIHZhbHVlKTtcbn0sXG4gICAgX3dyYXBBcnJheSA9IGZ1bmN0aW9uIF93cmFwQXJyYXkoYSwgd3JhcHBlciwgdmFsdWUpIHtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKGluZGV4KSB7XG4gICAgcmV0dXJuIGFbfn53cmFwcGVyKGluZGV4KV07XG4gIH0pO1xufSxcbiAgICB3cmFwID0gZnVuY3Rpb24gd3JhcChtaW4sIG1heCwgdmFsdWUpIHtcbiAgLy8gTk9URTogd3JhcCgpIENBTk5PVCBiZSBhbiBhcnJvdyBmdW5jdGlvbiEgQSB2ZXJ5IG9kZCBjb21waWxpbmcgYnVnIGNhdXNlcyBwcm9ibGVtcyAodW5yZWxhdGVkIHRvIEdTQVApLlxuICB2YXIgcmFuZ2UgPSBtYXggLSBtaW47XG4gIHJldHVybiBfaXNBcnJheShtaW4pID8gX3dyYXBBcnJheShtaW4sIHdyYXAoMCwgbWluLmxlbmd0aCksIG1heCkgOiBfY29uZGl0aW9uYWxSZXR1cm4odmFsdWUsIGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgIHJldHVybiAocmFuZ2UgKyAodmFsdWUgLSBtaW4pICUgcmFuZ2UpICUgcmFuZ2UgKyBtaW47XG4gIH0pO1xufSxcbiAgICB3cmFwWW95byA9IGZ1bmN0aW9uIHdyYXBZb3lvKG1pbiwgbWF4LCB2YWx1ZSkge1xuICB2YXIgcmFuZ2UgPSBtYXggLSBtaW4sXG4gICAgICB0b3RhbCA9IHJhbmdlICogMjtcbiAgcmV0dXJuIF9pc0FycmF5KG1pbikgPyBfd3JhcEFycmF5KG1pbiwgd3JhcFlveW8oMCwgbWluLmxlbmd0aCAtIDEpLCBtYXgpIDogX2NvbmRpdGlvbmFsUmV0dXJuKHZhbHVlLCBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICB2YWx1ZSA9ICh0b3RhbCArICh2YWx1ZSAtIG1pbikgJSB0b3RhbCkgJSB0b3RhbCB8fCAwO1xuICAgIHJldHVybiBtaW4gKyAodmFsdWUgPiByYW5nZSA/IHRvdGFsIC0gdmFsdWUgOiB2YWx1ZSk7XG4gIH0pO1xufSxcbiAgICBfcmVwbGFjZVJhbmRvbSA9IGZ1bmN0aW9uIF9yZXBsYWNlUmFuZG9tKHMpIHtcbiAgcmV0dXJuIHMucmVwbGFjZShfcmFuZG9tRXhwLCBmdW5jdGlvbiAobWF0Y2gpIHtcbiAgICAvL3JlcGxhY2VzIGFsbCBvY2N1cnJlbmNlcyBvZiByYW5kb20oLi4uKSBpbiBhIHN0cmluZyB3aXRoIHRoZSBjYWxjdWxhdGVkIHJhbmRvbSB2YWx1ZS4gY2FuIGJlIGEgcmFuZ2UgbGlrZSByYW5kb20oLTEwMCwgMTAwLCA1KSBvciBhbiBhcnJheSBsaWtlIHJhbmRvbShbMCwgMTAwLCA1MDBdKVxuICAgIHZhciBhckluZGV4ID0gbWF0Y2guaW5kZXhPZihcIltcIikgKyAxLFxuICAgICAgICB2YWx1ZXMgPSBtYXRjaC5zdWJzdHJpbmcoYXJJbmRleCB8fCA3LCBhckluZGV4ID8gbWF0Y2guaW5kZXhPZihcIl1cIikgOiBtYXRjaC5sZW5ndGggLSAxKS5zcGxpdChfY29tbWFEZWxpbUV4cCk7XG4gICAgcmV0dXJuIHJhbmRvbShhckluZGV4ID8gdmFsdWVzIDogK3ZhbHVlc1swXSwgYXJJbmRleCA/IDAgOiArdmFsdWVzWzFdLCArdmFsdWVzWzJdIHx8IDFlLTUpO1xuICB9KTtcbn0sXG4gICAgbWFwUmFuZ2UgPSBmdW5jdGlvbiBtYXBSYW5nZShpbk1pbiwgaW5NYXgsIG91dE1pbiwgb3V0TWF4LCB2YWx1ZSkge1xuICB2YXIgaW5SYW5nZSA9IGluTWF4IC0gaW5NaW4sXG4gICAgICBvdXRSYW5nZSA9IG91dE1heCAtIG91dE1pbjtcbiAgcmV0dXJuIF9jb25kaXRpb25hbFJldHVybih2YWx1ZSwgZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgcmV0dXJuIG91dE1pbiArICgodmFsdWUgLSBpbk1pbikgLyBpblJhbmdlICogb3V0UmFuZ2UgfHwgMCk7XG4gIH0pO1xufSxcbiAgICBpbnRlcnBvbGF0ZSA9IGZ1bmN0aW9uIGludGVycG9sYXRlKHN0YXJ0LCBlbmQsIHByb2dyZXNzLCBtdXRhdGUpIHtcbiAgdmFyIGZ1bmMgPSBpc05hTihzdGFydCArIGVuZCkgPyAwIDogZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gKDEgLSBwKSAqIHN0YXJ0ICsgcCAqIGVuZDtcbiAgfTtcblxuICBpZiAoIWZ1bmMpIHtcbiAgICB2YXIgaXNTdHJpbmcgPSBfaXNTdHJpbmcoc3RhcnQpLFxuICAgICAgICBtYXN0ZXIgPSB7fSxcbiAgICAgICAgcCxcbiAgICAgICAgaSxcbiAgICAgICAgaW50ZXJwb2xhdG9ycyxcbiAgICAgICAgbCxcbiAgICAgICAgaWw7XG5cbiAgICBwcm9ncmVzcyA9PT0gdHJ1ZSAmJiAobXV0YXRlID0gMSkgJiYgKHByb2dyZXNzID0gbnVsbCk7XG5cbiAgICBpZiAoaXNTdHJpbmcpIHtcbiAgICAgIHN0YXJ0ID0ge1xuICAgICAgICBwOiBzdGFydFxuICAgICAgfTtcbiAgICAgIGVuZCA9IHtcbiAgICAgICAgcDogZW5kXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAoX2lzQXJyYXkoc3RhcnQpICYmICFfaXNBcnJheShlbmQpKSB7XG4gICAgICBpbnRlcnBvbGF0b3JzID0gW107XG4gICAgICBsID0gc3RhcnQubGVuZ3RoO1xuICAgICAgaWwgPSBsIC0gMjtcblxuICAgICAgZm9yIChpID0gMTsgaSA8IGw7IGkrKykge1xuICAgICAgICBpbnRlcnBvbGF0b3JzLnB1c2goaW50ZXJwb2xhdGUoc3RhcnRbaSAtIDFdLCBzdGFydFtpXSkpOyAvL2J1aWxkIHRoZSBpbnRlcnBvbGF0b3JzIHVwIGZyb250IGFzIGEgcGVyZm9ybWFuY2Ugb3B0aW1pemF0aW9uIHNvIHRoYXQgd2hlbiB0aGUgZnVuY3Rpb24gaXMgY2FsbGVkIG1hbnkgdGltZXMsIGl0IGNhbiBqdXN0IHJldXNlIHRoZW0uXG4gICAgICB9XG5cbiAgICAgIGwtLTtcblxuICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmMocCkge1xuICAgICAgICBwICo9IGw7XG4gICAgICAgIHZhciBpID0gTWF0aC5taW4oaWwsIH5+cCk7XG4gICAgICAgIHJldHVybiBpbnRlcnBvbGF0b3JzW2ldKHAgLSBpKTtcbiAgICAgIH07XG5cbiAgICAgIHByb2dyZXNzID0gZW5kO1xuICAgIH0gZWxzZSBpZiAoIW11dGF0ZSkge1xuICAgICAgc3RhcnQgPSBfbWVyZ2UoX2lzQXJyYXkoc3RhcnQpID8gW10gOiB7fSwgc3RhcnQpO1xuICAgIH1cblxuICAgIGlmICghaW50ZXJwb2xhdG9ycykge1xuICAgICAgZm9yIChwIGluIGVuZCkge1xuICAgICAgICBfYWRkUHJvcFR3ZWVuLmNhbGwobWFzdGVyLCBzdGFydCwgcCwgXCJnZXRcIiwgZW5kW3BdKTtcbiAgICAgIH1cblxuICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmMocCkge1xuICAgICAgICByZXR1cm4gX3JlbmRlclByb3BUd2VlbnMocCwgbWFzdGVyKSB8fCAoaXNTdHJpbmcgPyBzdGFydC5wIDogc3RhcnQpO1xuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gX2NvbmRpdGlvbmFsUmV0dXJuKHByb2dyZXNzLCBmdW5jKTtcbn0sXG4gICAgX2dldExhYmVsSW5EaXJlY3Rpb24gPSBmdW5jdGlvbiBfZ2V0TGFiZWxJbkRpcmVjdGlvbih0aW1lbGluZSwgZnJvbVRpbWUsIGJhY2t3YXJkKSB7XG4gIC8vdXNlZCBmb3IgbmV4dExhYmVsKCkgYW5kIHByZXZpb3VzTGFiZWwoKVxuICB2YXIgbGFiZWxzID0gdGltZWxpbmUubGFiZWxzLFxuICAgICAgbWluID0gX2JpZ051bSxcbiAgICAgIHAsXG4gICAgICBkaXN0YW5jZSxcbiAgICAgIGxhYmVsO1xuXG4gIGZvciAocCBpbiBsYWJlbHMpIHtcbiAgICBkaXN0YW5jZSA9IGxhYmVsc1twXSAtIGZyb21UaW1lO1xuXG4gICAgaWYgKGRpc3RhbmNlIDwgMCA9PT0gISFiYWNrd2FyZCAmJiBkaXN0YW5jZSAmJiBtaW4gPiAoZGlzdGFuY2UgPSBNYXRoLmFicyhkaXN0YW5jZSkpKSB7XG4gICAgICBsYWJlbCA9IHA7XG4gICAgICBtaW4gPSBkaXN0YW5jZTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gbGFiZWw7XG59LFxuICAgIF9jYWxsYmFjayA9IGZ1bmN0aW9uIF9jYWxsYmFjayhhbmltYXRpb24sIHR5cGUsIGV4ZWN1dGVMYXp5Rmlyc3QpIHtcbiAgdmFyIHYgPSBhbmltYXRpb24udmFycyxcbiAgICAgIGNhbGxiYWNrID0gdlt0eXBlXSxcbiAgICAgIHByZXZDb250ZXh0ID0gX2NvbnRleHQsXG4gICAgICBjb250ZXh0ID0gYW5pbWF0aW9uLl9jdHgsXG4gICAgICBwYXJhbXMsXG4gICAgICBzY29wZSxcbiAgICAgIHJlc3VsdDtcblxuICBpZiAoIWNhbGxiYWNrKSB7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgcGFyYW1zID0gdlt0eXBlICsgXCJQYXJhbXNcIl07XG4gIHNjb3BlID0gdi5jYWxsYmFja1Njb3BlIHx8IGFuaW1hdGlvbjtcbiAgZXhlY3V0ZUxhenlGaXJzdCAmJiBfbGF6eVR3ZWVucy5sZW5ndGggJiYgX2xhenlSZW5kZXIoKTsgLy9pbiBjYXNlIHJlbmRlcmluZyBjYXVzZWQgYW55IHR3ZWVucyB0byBsYXp5LWluaXQsIHdlIHNob3VsZCByZW5kZXIgdGhlbSBiZWNhdXNlIHR5cGljYWxseSB3aGVuIGEgdGltZWxpbmUgZmluaXNoZXMsIHVzZXJzIGV4cGVjdCB0aGluZ3MgdG8gaGF2ZSByZW5kZXJlZCBmdWxseS4gSW1hZ2luZSBhbiBvblVwZGF0ZSBvbiBhIHRpbWVsaW5lIHRoYXQgcmVwb3J0cy9jaGVja3MgdHdlZW5lZCB2YWx1ZXMuXG5cbiAgY29udGV4dCAmJiAoX2NvbnRleHQgPSBjb250ZXh0KTtcbiAgcmVzdWx0ID0gcGFyYW1zID8gY2FsbGJhY2suYXBwbHkoc2NvcGUsIHBhcmFtcykgOiBjYWxsYmFjay5jYWxsKHNjb3BlKTtcbiAgX2NvbnRleHQgPSBwcmV2Q29udGV4dDtcbiAgcmV0dXJuIHJlc3VsdDtcbn0sXG4gICAgX2ludGVycnVwdCA9IGZ1bmN0aW9uIF9pbnRlcnJ1cHQoYW5pbWF0aW9uKSB7XG4gIF9yZW1vdmVGcm9tUGFyZW50KGFuaW1hdGlvbik7XG5cbiAgYW5pbWF0aW9uLnNjcm9sbFRyaWdnZXIgJiYgYW5pbWF0aW9uLnNjcm9sbFRyaWdnZXIua2lsbCghIV9yZXZlcnRpbmcpO1xuICBhbmltYXRpb24ucHJvZ3Jlc3MoKSA8IDEgJiYgX2NhbGxiYWNrKGFuaW1hdGlvbiwgXCJvbkludGVycnVwdFwiKTtcbiAgcmV0dXJuIGFuaW1hdGlvbjtcbn0sXG4gICAgX3F1aWNrVHdlZW4sXG4gICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUgPSBbXSxcbiAgICBfY3JlYXRlUGx1Z2luID0gZnVuY3Rpb24gX2NyZWF0ZVBsdWdpbihjb25maWcpIHtcbiAgaWYgKCFjb25maWcpIHJldHVybjtcbiAgY29uZmlnID0gIWNvbmZpZy5uYW1lICYmIGNvbmZpZ1tcImRlZmF1bHRcIl0gfHwgY29uZmlnOyAvLyBVTUQgcGFja2FnaW5nIHdyYXBzIHRoaW5ncyBvZGRseSwgc28gZm9yIGV4YW1wbGUgTW90aW9uUGF0aEhlbHBlciBiZWNvbWVzIHtNb3Rpb25QYXRoSGVscGVyOk1vdGlvblBhdGhIZWxwZXIsIGRlZmF1bHQ6TW90aW9uUGF0aEhlbHBlcn0uXG5cbiAgaWYgKF93aW5kb3dFeGlzdHMoKSB8fCBjb25maWcuaGVhZGxlc3MpIHtcbiAgICAvLyBlZGdlIGNhc2U6IHNvbWUgYnVpbGQgdG9vbHMgbWF5IHBhc3MgaW4gYSBudWxsL3VuZGVmaW5lZCB2YWx1ZVxuICAgIHZhciBuYW1lID0gY29uZmlnLm5hbWUsXG4gICAgICAgIGlzRnVuYyA9IF9pc0Z1bmN0aW9uKGNvbmZpZyksXG4gICAgICAgIFBsdWdpbiA9IG5hbWUgJiYgIWlzRnVuYyAmJiBjb25maWcuaW5pdCA/IGZ1bmN0aW9uICgpIHtcbiAgICAgIHRoaXMuX3Byb3BzID0gW107XG4gICAgfSA6IGNvbmZpZyxcbiAgICAgICAgLy9pbiBjYXNlIHNvbWVvbmUgcGFzc2VzIGluIGFuIG9iamVjdCB0aGF0J3Mgbm90IGEgcGx1Z2luLCBsaWtlIEN1c3RvbUVhc2VcbiAgICBpbnN0YW5jZURlZmF1bHRzID0ge1xuICAgICAgaW5pdDogX2VtcHR5RnVuYyxcbiAgICAgIHJlbmRlcjogX3JlbmRlclByb3BUd2VlbnMsXG4gICAgICBhZGQ6IF9hZGRQcm9wVHdlZW4sXG4gICAgICBraWxsOiBfa2lsbFByb3BUd2VlbnNPZixcbiAgICAgIG1vZGlmaWVyOiBfYWRkUGx1Z2luTW9kaWZpZXIsXG4gICAgICByYXdWYXJzOiAwXG4gICAgfSxcbiAgICAgICAgc3RhdGljcyA9IHtcbiAgICAgIHRhcmdldFRlc3Q6IDAsXG4gICAgICBnZXQ6IDAsXG4gICAgICBnZXRTZXR0ZXI6IF9nZXRTZXR0ZXIsXG4gICAgICBhbGlhc2VzOiB7fSxcbiAgICAgIHJlZ2lzdGVyOiAwXG4gICAgfTtcblxuICAgIF93YWtlKCk7XG5cbiAgICBpZiAoY29uZmlnICE9PSBQbHVnaW4pIHtcbiAgICAgIGlmIChfcGx1Z2luc1tuYW1lXSkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIF9zZXREZWZhdWx0cyhQbHVnaW4sIF9zZXREZWZhdWx0cyhfY29weUV4Y2x1ZGluZyhjb25maWcsIGluc3RhbmNlRGVmYXVsdHMpLCBzdGF0aWNzKSk7IC8vc3RhdGljIG1ldGhvZHNcblxuXG4gICAgICBfbWVyZ2UoUGx1Z2luLnByb3RvdHlwZSwgX21lcmdlKGluc3RhbmNlRGVmYXVsdHMsIF9jb3B5RXhjbHVkaW5nKGNvbmZpZywgc3RhdGljcykpKTsgLy9pbnN0YW5jZSBtZXRob2RzXG5cblxuICAgICAgX3BsdWdpbnNbUGx1Z2luLnByb3AgPSBuYW1lXSA9IFBsdWdpbjtcblxuICAgICAgaWYgKGNvbmZpZy50YXJnZXRUZXN0KSB7XG4gICAgICAgIF9oYXJuZXNzUGx1Z2lucy5wdXNoKFBsdWdpbik7XG5cbiAgICAgICAgX3Jlc2VydmVkUHJvcHNbbmFtZV0gPSAxO1xuICAgICAgfVxuXG4gICAgICBuYW1lID0gKG5hbWUgPT09IFwiY3NzXCIgPyBcIkNTU1wiIDogbmFtZS5jaGFyQXQoMCkudG9VcHBlckNhc2UoKSArIG5hbWUuc3Vic3RyKDEpKSArIFwiUGx1Z2luXCI7IC8vZm9yIHRoZSBnbG9iYWwgbmFtZS4gXCJtb3Rpb25QYXRoXCIgc2hvdWxkIGJlY29tZSBNb3Rpb25QYXRoUGx1Z2luXG4gICAgfVxuXG4gICAgX2FkZEdsb2JhbChuYW1lLCBQbHVnaW4pO1xuXG4gICAgY29uZmlnLnJlZ2lzdGVyICYmIGNvbmZpZy5yZWdpc3Rlcihnc2FwLCBQbHVnaW4sIFByb3BUd2Vlbik7XG4gIH0gZWxzZSB7XG4gICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUucHVzaChjb25maWcpO1xuICB9XG59LFxuXG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIENPTE9SU1xuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXzI1NSA9IDI1NSxcbiAgICBfY29sb3JMb29rdXAgPSB7XG4gIGFxdWE6IFswLCBfMjU1LCBfMjU1XSxcbiAgbGltZTogWzAsIF8yNTUsIDBdLFxuICBzaWx2ZXI6IFsxOTIsIDE5MiwgMTkyXSxcbiAgYmxhY2s6IFswLCAwLCAwXSxcbiAgbWFyb29uOiBbMTI4LCAwLCAwXSxcbiAgdGVhbDogWzAsIDEyOCwgMTI4XSxcbiAgYmx1ZTogWzAsIDAsIF8yNTVdLFxuICBuYXZ5OiBbMCwgMCwgMTI4XSxcbiAgd2hpdGU6IFtfMjU1LCBfMjU1LCBfMjU1XSxcbiAgb2xpdmU6IFsxMjgsIDEyOCwgMF0sXG4gIHllbGxvdzogW18yNTUsIF8yNTUsIDBdLFxuICBvcmFuZ2U6IFtfMjU1LCAxNjUsIDBdLFxuICBncmF5OiBbMTI4LCAxMjgsIDEyOF0sXG4gIHB1cnBsZTogWzEyOCwgMCwgMTI4XSxcbiAgZ3JlZW46IFswLCAxMjgsIDBdLFxuICByZWQ6IFtfMjU1LCAwLCAwXSxcbiAgcGluazogW18yNTUsIDE5MiwgMjAzXSxcbiAgY3lhbjogWzAsIF8yNTUsIF8yNTVdLFxuICB0cmFuc3BhcmVudDogW18yNTUsIF8yNTUsIF8yNTUsIDBdXG59LFxuICAgIC8vIHBvc3NpYmxlIGZ1dHVyZSBpZGVhIHRvIHJlcGxhY2UgdGhlIGhhcmQtY29kZWQgY29sb3IgbmFtZSB2YWx1ZXMgLSBwdXQgdGhpcyBpbiB0aGUgdGlja2VyLndha2UoKSB3aGVyZSB3ZSBzZXQgdGhlIF9kb2M6XG4vLyBsZXQgY3R4ID0gX2RvYy5jcmVhdGVFbGVtZW50KFwiY2FudmFzXCIpLmdldENvbnRleHQoXCIyZFwiKTtcbi8vIF9mb3JFYWNoTmFtZShcImFxdWEsbGltZSxzaWx2ZXIsYmxhY2ssbWFyb29uLHRlYWwsYmx1ZSxuYXZ5LHdoaXRlLG9saXZlLHllbGxvdyxvcmFuZ2UsZ3JheSxwdXJwbGUsZ3JlZW4scmVkLHBpbmssY3lhblwiLCBjb2xvciA9PiB7Y3R4LmZpbGxTdHlsZSA9IGNvbG9yOyBfY29sb3JMb29rdXBbY29sb3JdID0gc3BsaXRDb2xvcihjdHguZmlsbFN0eWxlKX0pO1xuX2h1ZSA9IGZ1bmN0aW9uIF9odWUoaCwgbTEsIG0yKSB7XG4gIGggKz0gaCA8IDAgPyAxIDogaCA+IDEgPyAtMSA6IDA7XG4gIHJldHVybiAoaCAqIDYgPCAxID8gbTEgKyAobTIgLSBtMSkgKiBoICogNiA6IGggPCAuNSA/IG0yIDogaCAqIDMgPCAyID8gbTEgKyAobTIgLSBtMSkgKiAoMiAvIDMgLSBoKSAqIDYgOiBtMSkgKiBfMjU1ICsgLjUgfCAwO1xufSxcbiAgICBzcGxpdENvbG9yID0gZnVuY3Rpb24gc3BsaXRDb2xvcih2LCB0b0hTTCwgZm9yY2VBbHBoYSkge1xuICB2YXIgYSA9ICF2ID8gX2NvbG9yTG9va3VwLmJsYWNrIDogX2lzTnVtYmVyKHYpID8gW3YgPj4gMTYsIHYgPj4gOCAmIF8yNTUsIHYgJiBfMjU1XSA6IDAsXG4gICAgICByLFxuICAgICAgZyxcbiAgICAgIGIsXG4gICAgICBoLFxuICAgICAgcyxcbiAgICAgIGwsXG4gICAgICBtYXgsXG4gICAgICBtaW4sXG4gICAgICBkLFxuICAgICAgd2FzSFNMO1xuXG4gIGlmICghYSkge1xuICAgIGlmICh2LnN1YnN0cigtMSkgPT09IFwiLFwiKSB7XG4gICAgICAvL3NvbWV0aW1lcyBhIHRyYWlsaW5nIGNvbW1hIGlzIGluY2x1ZGVkIGFuZCB3ZSBzaG91bGQgY2hvcCBpdCBvZmYgKHR5cGljYWxseSBmcm9tIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgdmFsdWVzIGxpa2UgYSB0ZXh0U2hhZG93OlwiMnB4IDJweCAycHggYmx1ZSwgNXB4IDVweCA1cHggcmdiKDI1NSwwLDApXCIgLSBpbiB0aGlzIGV4YW1wbGUgXCJibHVlLFwiIGhhcyBhIHRyYWlsaW5nIGNvbW1hLiBXZSBjb3VsZCBzdHJpcCBpdCBvdXQgaW5zaWRlIHBhcnNlQ29tcGxleCgpIGJ1dCB3ZSdkIG5lZWQgdG8gZG8gaXQgdG8gdGhlIGJlZ2lubmluZyBhbmQgZW5kaW5nIHZhbHVlcyBwbHVzIGl0IHdvdWxkbid0IHByb3ZpZGUgcHJvdGVjdGlvbiBmcm9tIG90aGVyIHBvdGVudGlhbCBzY2VuYXJpb3MgbGlrZSBpZiB0aGUgdXNlciBwYXNzZXMgaW4gYSBzaW1pbGFyIHZhbHVlLlxuICAgICAgdiA9IHYuc3Vic3RyKDAsIHYubGVuZ3RoIC0gMSk7XG4gICAgfVxuXG4gICAgaWYgKF9jb2xvckxvb2t1cFt2XSkge1xuICAgICAgYSA9IF9jb2xvckxvb2t1cFt2XTtcbiAgICB9IGVsc2UgaWYgKHYuY2hhckF0KDApID09PSBcIiNcIikge1xuICAgICAgaWYgKHYubGVuZ3RoIDwgNikge1xuICAgICAgICAvL2ZvciBzaG9ydGhhbmQgbGlrZSAjOUYwIG9yICM5RjBGIChjb3VsZCBoYXZlIGFscGhhKVxuICAgICAgICByID0gdi5jaGFyQXQoMSk7XG4gICAgICAgIGcgPSB2LmNoYXJBdCgyKTtcbiAgICAgICAgYiA9IHYuY2hhckF0KDMpO1xuICAgICAgICB2ID0gXCIjXCIgKyByICsgciArIGcgKyBnICsgYiArIGIgKyAodi5sZW5ndGggPT09IDUgPyB2LmNoYXJBdCg0KSArIHYuY2hhckF0KDQpIDogXCJcIik7XG4gICAgICB9XG5cbiAgICAgIGlmICh2Lmxlbmd0aCA9PT0gOSkge1xuICAgICAgICAvLyBoZXggd2l0aCBhbHBoYSwgbGlrZSAjZmQ1ZTUzZmZcbiAgICAgICAgYSA9IHBhcnNlSW50KHYuc3Vic3RyKDEsIDYpLCAxNik7XG4gICAgICAgIHJldHVybiBbYSA+PiAxNiwgYSA+PiA4ICYgXzI1NSwgYSAmIF8yNTUsIHBhcnNlSW50KHYuc3Vic3RyKDcpLCAxNikgLyAyNTVdO1xuICAgICAgfVxuXG4gICAgICB2ID0gcGFyc2VJbnQodi5zdWJzdHIoMSksIDE2KTtcbiAgICAgIGEgPSBbdiA+PiAxNiwgdiA+PiA4ICYgXzI1NSwgdiAmIF8yNTVdO1xuICAgIH0gZWxzZSBpZiAodi5zdWJzdHIoMCwgMykgPT09IFwiaHNsXCIpIHtcbiAgICAgIGEgPSB3YXNIU0wgPSB2Lm1hdGNoKF9zdHJpY3ROdW1FeHApO1xuXG4gICAgICBpZiAoIXRvSFNMKSB7XG4gICAgICAgIGggPSArYVswXSAlIDM2MCAvIDM2MDtcbiAgICAgICAgcyA9ICthWzFdIC8gMTAwO1xuICAgICAgICBsID0gK2FbMl0gLyAxMDA7XG4gICAgICAgIGcgPSBsIDw9IC41ID8gbCAqIChzICsgMSkgOiBsICsgcyAtIGwgKiBzO1xuICAgICAgICByID0gbCAqIDIgLSBnO1xuICAgICAgICBhLmxlbmd0aCA+IDMgJiYgKGFbM10gKj0gMSk7IC8vY2FzdCBhcyBudW1iZXJcblxuICAgICAgICBhWzBdID0gX2h1ZShoICsgMSAvIDMsIHIsIGcpO1xuICAgICAgICBhWzFdID0gX2h1ZShoLCByLCBnKTtcbiAgICAgICAgYVsyXSA9IF9odWUoaCAtIDEgLyAzLCByLCBnKTtcbiAgICAgIH0gZWxzZSBpZiAofnYuaW5kZXhPZihcIj1cIikpIHtcbiAgICAgICAgLy9pZiByZWxhdGl2ZSB2YWx1ZXMgYXJlIGZvdW5kLCBqdXN0IHJldHVybiB0aGUgcmF3IHN0cmluZ3Mgd2l0aCB0aGUgcmVsYXRpdmUgcHJlZml4ZXMgaW4gcGxhY2UuXG4gICAgICAgIGEgPSB2Lm1hdGNoKF9udW1FeHApO1xuICAgICAgICBmb3JjZUFscGhhICYmIGEubGVuZ3RoIDwgNCAmJiAoYVszXSA9IDEpO1xuICAgICAgICByZXR1cm4gYTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgYSA9IHYubWF0Y2goX3N0cmljdE51bUV4cCkgfHwgX2NvbG9yTG9va3VwLnRyYW5zcGFyZW50O1xuICAgIH1cblxuICAgIGEgPSBhLm1hcChOdW1iZXIpO1xuICB9XG5cbiAgaWYgKHRvSFNMICYmICF3YXNIU0wpIHtcbiAgICByID0gYVswXSAvIF8yNTU7XG4gICAgZyA9IGFbMV0gLyBfMjU1O1xuICAgIGIgPSBhWzJdIC8gXzI1NTtcbiAgICBtYXggPSBNYXRoLm1heChyLCBnLCBiKTtcbiAgICBtaW4gPSBNYXRoLm1pbihyLCBnLCBiKTtcbiAgICBsID0gKG1heCArIG1pbikgLyAyO1xuXG4gICAgaWYgKG1heCA9PT0gbWluKSB7XG4gICAgICBoID0gcyA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGQgPSBtYXggLSBtaW47XG4gICAgICBzID0gbCA+IDAuNSA/IGQgLyAoMiAtIG1heCAtIG1pbikgOiBkIC8gKG1heCArIG1pbik7XG4gICAgICBoID0gbWF4ID09PSByID8gKGcgLSBiKSAvIGQgKyAoZyA8IGIgPyA2IDogMCkgOiBtYXggPT09IGcgPyAoYiAtIHIpIC8gZCArIDIgOiAociAtIGcpIC8gZCArIDQ7XG4gICAgICBoICo9IDYwO1xuICAgIH1cblxuICAgIGFbMF0gPSB+fihoICsgLjUpO1xuICAgIGFbMV0gPSB+fihzICogMTAwICsgLjUpO1xuICAgIGFbMl0gPSB+fihsICogMTAwICsgLjUpO1xuICB9XG5cbiAgZm9yY2VBbHBoYSAmJiBhLmxlbmd0aCA8IDQgJiYgKGFbM10gPSAxKTtcbiAgcmV0dXJuIGE7XG59LFxuICAgIF9jb2xvck9yZGVyRGF0YSA9IGZ1bmN0aW9uIF9jb2xvck9yZGVyRGF0YSh2KSB7XG4gIC8vIHN0cmlwcyBvdXQgdGhlIGNvbG9ycyBmcm9tIHRoZSBzdHJpbmcsIGZpbmRzIGFsbCB0aGUgbnVtZXJpYyBzbG90cyAod2l0aCB1bml0cykgYW5kIHJldHVybnMgYW4gYXJyYXkgb2YgdGhvc2UuIFRoZSBBcnJheSBhbHNvIGhhcyBhIFwiY1wiIHByb3BlcnR5IHdoaWNoIGlzIGFuIEFycmF5IG9mIHRoZSBpbmRleCB2YWx1ZXMgd2hlcmUgdGhlIGNvbG9ycyBiZWxvbmcuIFRoaXMgaXMgdG8gaGVscCB3b3JrIGFyb3VuZCBpc3N1ZXMgd2hlcmUgdGhlcmUncyBhIG1pcy1tYXRjaGVkIG9yZGVyIG9mIGNvbG9yL251bWVyaWMgZGF0YSBsaWtlIGRyb3Atc2hhZG93KCNmMDAgMHB4IDFweCAycHgpIGFuZCBkcm9wLXNoYWRvdygweCAxcHggMnB4ICNmMDApLiBUaGlzIGlzIGJhc2ljYWxseSBhIGhlbHBlciBmdW5jdGlvbiB1c2VkIGluIF9mb3JtYXRDb2xvcnMoKVxuICB2YXIgdmFsdWVzID0gW10sXG4gICAgICBjID0gW10sXG4gICAgICBpID0gLTE7XG4gIHYuc3BsaXQoX2NvbG9yRXhwKS5mb3JFYWNoKGZ1bmN0aW9uICh2KSB7XG4gICAgdmFyIGEgPSB2Lm1hdGNoKF9udW1XaXRoVW5pdEV4cCkgfHwgW107XG4gICAgdmFsdWVzLnB1c2guYXBwbHkodmFsdWVzLCBhKTtcbiAgICBjLnB1c2goaSArPSBhLmxlbmd0aCArIDEpO1xuICB9KTtcbiAgdmFsdWVzLmMgPSBjO1xuICByZXR1cm4gdmFsdWVzO1xufSxcbiAgICBfZm9ybWF0Q29sb3JzID0gZnVuY3Rpb24gX2Zvcm1hdENvbG9ycyhzLCB0b0hTTCwgb3JkZXJNYXRjaERhdGEpIHtcbiAgdmFyIHJlc3VsdCA9IFwiXCIsXG4gICAgICBjb2xvcnMgPSAocyArIHJlc3VsdCkubWF0Y2goX2NvbG9yRXhwKSxcbiAgICAgIHR5cGUgPSB0b0hTTCA/IFwiaHNsYShcIiA6IFwicmdiYShcIixcbiAgICAgIGkgPSAwLFxuICAgICAgYyxcbiAgICAgIHNoZWxsLFxuICAgICAgZCxcbiAgICAgIGw7XG5cbiAgaWYgKCFjb2xvcnMpIHtcbiAgICByZXR1cm4gcztcbiAgfVxuXG4gIGNvbG9ycyA9IGNvbG9ycy5tYXAoZnVuY3Rpb24gKGNvbG9yKSB7XG4gICAgcmV0dXJuIChjb2xvciA9IHNwbGl0Q29sb3IoY29sb3IsIHRvSFNMLCAxKSkgJiYgdHlwZSArICh0b0hTTCA/IGNvbG9yWzBdICsgXCIsXCIgKyBjb2xvclsxXSArIFwiJSxcIiArIGNvbG9yWzJdICsgXCIlLFwiICsgY29sb3JbM10gOiBjb2xvci5qb2luKFwiLFwiKSkgKyBcIilcIjtcbiAgfSk7XG5cbiAgaWYgKG9yZGVyTWF0Y2hEYXRhKSB7XG4gICAgZCA9IF9jb2xvck9yZGVyRGF0YShzKTtcbiAgICBjID0gb3JkZXJNYXRjaERhdGEuYztcblxuICAgIGlmIChjLmpvaW4ocmVzdWx0KSAhPT0gZC5jLmpvaW4ocmVzdWx0KSkge1xuICAgICAgc2hlbGwgPSBzLnJlcGxhY2UoX2NvbG9yRXhwLCBcIjFcIikuc3BsaXQoX251bVdpdGhVbml0RXhwKTtcbiAgICAgIGwgPSBzaGVsbC5sZW5ndGggLSAxO1xuXG4gICAgICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgICAgICByZXN1bHQgKz0gc2hlbGxbaV0gKyAofmMuaW5kZXhPZihpKSA/IGNvbG9ycy5zaGlmdCgpIHx8IHR5cGUgKyBcIjAsMCwwLDApXCIgOiAoZC5sZW5ndGggPyBkIDogY29sb3JzLmxlbmd0aCA/IGNvbG9ycyA6IG9yZGVyTWF0Y2hEYXRhKS5zaGlmdCgpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpZiAoIXNoZWxsKSB7XG4gICAgc2hlbGwgPSBzLnNwbGl0KF9jb2xvckV4cCk7XG4gICAgbCA9IHNoZWxsLmxlbmd0aCAtIDE7XG5cbiAgICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgICAgcmVzdWx0ICs9IHNoZWxsW2ldICsgY29sb3JzW2ldO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiByZXN1bHQgKyBzaGVsbFtsXTtcbn0sXG4gICAgX2NvbG9yRXhwID0gZnVuY3Rpb24gKCkge1xuICB2YXIgcyA9IFwiKD86XFxcXGIoPzooPzpyZ2J8cmdiYXxoc2x8aHNsYSlcXFxcKC4rP1xcXFwpKXxcXFxcQiMoPzpbMC05YS1mXXszLDR9KXsxLDJ9XFxcXGJcIixcbiAgICAgIC8vd2UnbGwgZHluYW1pY2FsbHkgYnVpbGQgdGhpcyBSZWd1bGFyIEV4cHJlc3Npb24gdG8gY29uc2VydmUgZmlsZSBzaXplLiBBZnRlciBidWlsZGluZyBpdCwgaXQgd2lsbCBiZSBhYmxlIHRvIGZpbmQgcmdiKCksIHJnYmEoKSwgIyAoaGV4YWRlY2ltYWwpLCBhbmQgbmFtZWQgY29sb3IgdmFsdWVzIGxpa2UgcmVkLCBibHVlLCBwdXJwbGUsIGV0Yy4sXG4gIHA7XG5cbiAgZm9yIChwIGluIF9jb2xvckxvb2t1cCkge1xuICAgIHMgKz0gXCJ8XCIgKyBwICsgXCJcXFxcYlwiO1xuICB9XG5cbiAgcmV0dXJuIG5ldyBSZWdFeHAocyArIFwiKVwiLCBcImdpXCIpO1xufSgpLFxuICAgIF9oc2xFeHAgPSAvaHNsW2FdP1xcKC8sXG4gICAgX2NvbG9yU3RyaW5nRmlsdGVyID0gZnVuY3Rpb24gX2NvbG9yU3RyaW5nRmlsdGVyKGEpIHtcbiAgdmFyIGNvbWJpbmVkID0gYS5qb2luKFwiIFwiKSxcbiAgICAgIHRvSFNMO1xuICBfY29sb3JFeHAubGFzdEluZGV4ID0gMDtcblxuICBpZiAoX2NvbG9yRXhwLnRlc3QoY29tYmluZWQpKSB7XG4gICAgdG9IU0wgPSBfaHNsRXhwLnRlc3QoY29tYmluZWQpO1xuICAgIGFbMV0gPSBfZm9ybWF0Q29sb3JzKGFbMV0sIHRvSFNMKTtcbiAgICBhWzBdID0gX2Zvcm1hdENvbG9ycyhhWzBdLCB0b0hTTCwgX2NvbG9yT3JkZXJEYXRhKGFbMV0pKTsgLy8gbWFrZSBzdXJlIHRoZSBvcmRlciBvZiBudW1iZXJzL2NvbG9ycyBtYXRjaCB3aXRoIHRoZSBFTkQgdmFsdWUuXG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxufSxcblxuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBUSUNLRVJcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cbl90aWNrZXJBY3RpdmUsXG4gICAgX3RpY2tlciA9IGZ1bmN0aW9uICgpIHtcbiAgdmFyIF9nZXRUaW1lID0gRGF0ZS5ub3csXG4gICAgICBfbGFnVGhyZXNob2xkID0gNTAwLFxuICAgICAgX2FkanVzdGVkTGFnID0gMzMsXG4gICAgICBfc3RhcnRUaW1lID0gX2dldFRpbWUoKSxcbiAgICAgIF9sYXN0VXBkYXRlID0gX3N0YXJ0VGltZSxcbiAgICAgIF9nYXAgPSAxMDAwIC8gMjQwLFxuICAgICAgX25leHRUaW1lID0gX2dhcCxcbiAgICAgIF9saXN0ZW5lcnMgPSBbXSxcbiAgICAgIF9pZCxcbiAgICAgIF9yZXEsXG4gICAgICBfcmFmLFxuICAgICAgX3NlbGYsXG4gICAgICBfZGVsdGEsXG4gICAgICBfaSxcbiAgICAgIF90aWNrID0gZnVuY3Rpb24gX3RpY2sodikge1xuICAgIHZhciBlbGFwc2VkID0gX2dldFRpbWUoKSAtIF9sYXN0VXBkYXRlLFxuICAgICAgICBtYW51YWwgPSB2ID09PSB0cnVlLFxuICAgICAgICBvdmVybGFwLFxuICAgICAgICBkaXNwYXRjaCxcbiAgICAgICAgdGltZSxcbiAgICAgICAgZnJhbWU7XG5cbiAgICAoZWxhcHNlZCA+IF9sYWdUaHJlc2hvbGQgfHwgZWxhcHNlZCA8IDApICYmIChfc3RhcnRUaW1lICs9IGVsYXBzZWQgLSBfYWRqdXN0ZWRMYWcpO1xuICAgIF9sYXN0VXBkYXRlICs9IGVsYXBzZWQ7XG4gICAgdGltZSA9IF9sYXN0VXBkYXRlIC0gX3N0YXJ0VGltZTtcbiAgICBvdmVybGFwID0gdGltZSAtIF9uZXh0VGltZTtcblxuICAgIGlmIChvdmVybGFwID4gMCB8fCBtYW51YWwpIHtcbiAgICAgIGZyYW1lID0gKytfc2VsZi5mcmFtZTtcbiAgICAgIF9kZWx0YSA9IHRpbWUgLSBfc2VsZi50aW1lICogMTAwMDtcbiAgICAgIF9zZWxmLnRpbWUgPSB0aW1lID0gdGltZSAvIDEwMDA7XG4gICAgICBfbmV4dFRpbWUgKz0gb3ZlcmxhcCArIChvdmVybGFwID49IF9nYXAgPyAwIDogX2dhcCAtIG92ZXJsYXApO1xuICAgICAgZGlzcGF0Y2ggPSAxO1xuICAgIH1cblxuICAgIG1hbnVhbCB8fCAoX2lkID0gX3JlcShfdGljaykpOyAvL21ha2Ugc3VyZSB0aGUgcmVxdWVzdCBpcyBtYWRlIGJlZm9yZSB3ZSBkaXNwYXRjaCB0aGUgXCJ0aWNrXCIgZXZlbnQgc28gdGhhdCB0aW1pbmcgaXMgbWFpbnRhaW5lZC4gT3RoZXJ3aXNlLCBpZiBwcm9jZXNzaW5nIHRoZSBcInRpY2tcIiByZXF1aXJlcyBhIGJ1bmNoIG9mIHRpbWUgKGxpa2UgMTVtcykgYW5kIHdlJ3JlIHVzaW5nIGEgc2V0VGltZW91dCgpIHRoYXQncyBiYXNlZCBvbiAxNi43bXMsIGl0J2QgdGVjaG5pY2FsbHkgdGFrZSAzMS43bXMgYmV0d2VlbiBmcmFtZXMgb3RoZXJ3aXNlLlxuXG4gICAgaWYgKGRpc3BhdGNoKSB7XG4gICAgICBmb3IgKF9pID0gMDsgX2kgPCBfbGlzdGVuZXJzLmxlbmd0aDsgX2krKykge1xuICAgICAgICAvLyB1c2UgX2kgYW5kIGNoZWNrIF9saXN0ZW5lcnMubGVuZ3RoIGluc3RlYWQgb2YgYSB2YXJpYWJsZSBiZWNhdXNlIGEgbGlzdGVuZXIgY291bGQgZ2V0IHJlbW92ZWQgZHVyaW5nIHRoZSBsb29wLCBhbmQgaWYgdGhhdCBoYXBwZW5zIHRvIGFuIGVsZW1lbnQgbGVzcyB0aGFuIHRoZSBjdXJyZW50IGluZGV4LCBpdCdkIHRocm93IHRoaW5ncyBvZmYgaW4gdGhlIGxvb3AuXG4gICAgICAgIF9saXN0ZW5lcnNbX2ldKHRpbWUsIF9kZWx0YSwgZnJhbWUsIHYpO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBfc2VsZiA9IHtcbiAgICB0aW1lOiAwLFxuICAgIGZyYW1lOiAwLFxuICAgIHRpY2s6IGZ1bmN0aW9uIHRpY2soKSB7XG4gICAgICBfdGljayh0cnVlKTtcbiAgICB9LFxuICAgIGRlbHRhUmF0aW86IGZ1bmN0aW9uIGRlbHRhUmF0aW8oZnBzKSB7XG4gICAgICByZXR1cm4gX2RlbHRhIC8gKDEwMDAgLyAoZnBzIHx8IDYwKSk7XG4gICAgfSxcbiAgICB3YWtlOiBmdW5jdGlvbiB3YWtlKCkge1xuICAgICAgaWYgKF9jb3JlUmVhZHkpIHtcbiAgICAgICAgaWYgKCFfY29yZUluaXR0ZWQgJiYgX3dpbmRvd0V4aXN0cygpKSB7XG4gICAgICAgICAgX3dpbiA9IF9jb3JlSW5pdHRlZCA9IHdpbmRvdztcbiAgICAgICAgICBfZG9jID0gX3dpbi5kb2N1bWVudCB8fCB7fTtcbiAgICAgICAgICBfZ2xvYmFscy5nc2FwID0gZ3NhcDtcbiAgICAgICAgICAoX3dpbi5nc2FwVmVyc2lvbnMgfHwgKF93aW4uZ3NhcFZlcnNpb25zID0gW10pKS5wdXNoKGdzYXAudmVyc2lvbik7XG5cbiAgICAgICAgICBfaW5zdGFsbChfaW5zdGFsbFNjb3BlIHx8IF93aW4uR3JlZW5Tb2NrR2xvYmFscyB8fCAhX3dpbi5nc2FwICYmIF93aW4gfHwge30pO1xuXG4gICAgICAgICAgX3JlZ2lzdGVyUGx1Z2luUXVldWUuZm9yRWFjaChfY3JlYXRlUGx1Z2luKTtcbiAgICAgICAgfVxuXG4gICAgICAgIF9yYWYgPSB0eXBlb2YgcmVxdWVzdEFuaW1hdGlvbkZyYW1lICE9PSBcInVuZGVmaW5lZFwiICYmIHJlcXVlc3RBbmltYXRpb25GcmFtZTtcbiAgICAgICAgX2lkICYmIF9zZWxmLnNsZWVwKCk7XG5cbiAgICAgICAgX3JlcSA9IF9yYWYgfHwgZnVuY3Rpb24gKGYpIHtcbiAgICAgICAgICByZXR1cm4gc2V0VGltZW91dChmLCBfbmV4dFRpbWUgLSBfc2VsZi50aW1lICogMTAwMCArIDEgfCAwKTtcbiAgICAgICAgfTtcblxuICAgICAgICBfdGlja2VyQWN0aXZlID0gMTtcblxuICAgICAgICBfdGljaygyKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHNsZWVwOiBmdW5jdGlvbiBzbGVlcCgpIHtcbiAgICAgIChfcmFmID8gY2FuY2VsQW5pbWF0aW9uRnJhbWUgOiBjbGVhclRpbWVvdXQpKF9pZCk7XG4gICAgICBfdGlja2VyQWN0aXZlID0gMDtcbiAgICAgIF9yZXEgPSBfZW1wdHlGdW5jO1xuICAgIH0sXG4gICAgbGFnU21vb3RoaW5nOiBmdW5jdGlvbiBsYWdTbW9vdGhpbmcodGhyZXNob2xkLCBhZGp1c3RlZExhZykge1xuICAgICAgX2xhZ1RocmVzaG9sZCA9IHRocmVzaG9sZCB8fCBJbmZpbml0eTsgLy8gemVybyBzaG91bGQgYmUgaW50ZXJwcmV0ZWQgYXMgYmFzaWNhbGx5IHVubGltaXRlZFxuXG4gICAgICBfYWRqdXN0ZWRMYWcgPSBNYXRoLm1pbihhZGp1c3RlZExhZyB8fCAzMywgX2xhZ1RocmVzaG9sZCk7XG4gICAgfSxcbiAgICBmcHM6IGZ1bmN0aW9uIGZwcyhfZnBzKSB7XG4gICAgICBfZ2FwID0gMTAwMCAvIChfZnBzIHx8IDI0MCk7XG4gICAgICBfbmV4dFRpbWUgPSBfc2VsZi50aW1lICogMTAwMCArIF9nYXA7XG4gICAgfSxcbiAgICBhZGQ6IGZ1bmN0aW9uIGFkZChjYWxsYmFjaywgb25jZSwgcHJpb3JpdGl6ZSkge1xuICAgICAgdmFyIGZ1bmMgPSBvbmNlID8gZnVuY3Rpb24gKHQsIGQsIGYsIHYpIHtcbiAgICAgICAgY2FsbGJhY2sodCwgZCwgZiwgdik7XG5cbiAgICAgICAgX3NlbGYucmVtb3ZlKGZ1bmMpO1xuICAgICAgfSA6IGNhbGxiYWNrO1xuXG4gICAgICBfc2VsZi5yZW1vdmUoY2FsbGJhY2spO1xuXG4gICAgICBfbGlzdGVuZXJzW3ByaW9yaXRpemUgPyBcInVuc2hpZnRcIiA6IFwicHVzaFwiXShmdW5jKTtcblxuICAgICAgX3dha2UoKTtcblxuICAgICAgcmV0dXJuIGZ1bmM7XG4gICAgfSxcbiAgICByZW1vdmU6IGZ1bmN0aW9uIHJlbW92ZShjYWxsYmFjaywgaSkge1xuICAgICAgfihpID0gX2xpc3RlbmVycy5pbmRleE9mKGNhbGxiYWNrKSkgJiYgX2xpc3RlbmVycy5zcGxpY2UoaSwgMSkgJiYgX2kgPj0gaSAmJiBfaS0tO1xuICAgIH0sXG4gICAgX2xpc3RlbmVyczogX2xpc3RlbmVyc1xuICB9O1xuICByZXR1cm4gX3NlbGY7XG59KCksXG4gICAgX3dha2UgPSBmdW5jdGlvbiBfd2FrZSgpIHtcbiAgcmV0dXJuICFfdGlja2VyQWN0aXZlICYmIF90aWNrZXIud2FrZSgpO1xufSxcbiAgICAvL2Fsc28gZW5zdXJlcyB0aGUgY29yZSBjbGFzc2VzIGFyZSBpbml0aWFsaXplZC5cblxuLypcbiogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuKiBFQVNJTkdcbiogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuKi9cbl9lYXNlTWFwID0ge30sXG4gICAgX2N1c3RvbUVhc2VFeHAgPSAvXltcXGQuXFwtTV1bXFxkLlxcLSxcXHNdLyxcbiAgICBfcXVvdGVzRXhwID0gL1tcIiddL2csXG4gICAgX3BhcnNlT2JqZWN0SW5TdHJpbmcgPSBmdW5jdGlvbiBfcGFyc2VPYmplY3RJblN0cmluZyh2YWx1ZSkge1xuICAvL3Rha2VzIGEgc3RyaW5nIGxpa2UgXCJ7d2lnZ2xlczoxMCwgdHlwZTphbnRpY2lwYXRlfSlcIiBhbmQgdHVybnMgaXQgaW50byBhIHJlYWwgb2JqZWN0LiBOb3RpY2UgaXQgZW5kcyBpbiBcIilcIiBhbmQgaW5jbHVkZXMgdGhlIHt9IHdyYXBwZXJzLiBUaGlzIGlzIGJlY2F1c2Ugd2Ugb25seSB1c2UgdGhpcyBmdW5jdGlvbiBmb3IgcGFyc2luZyBlYXNlIGNvbmZpZ3MgYW5kIHByaW9yaXRpemVkIG9wdGltaXphdGlvbiByYXRoZXIgdGhhbiByZXVzYWJpbGl0eS5cbiAgdmFyIG9iaiA9IHt9LFxuICAgICAgc3BsaXQgPSB2YWx1ZS5zdWJzdHIoMSwgdmFsdWUubGVuZ3RoIC0gMykuc3BsaXQoXCI6XCIpLFxuICAgICAga2V5ID0gc3BsaXRbMF0sXG4gICAgICBpID0gMSxcbiAgICAgIGwgPSBzcGxpdC5sZW5ndGgsXG4gICAgICBpbmRleCxcbiAgICAgIHZhbCxcbiAgICAgIHBhcnNlZFZhbDtcblxuICBmb3IgKDsgaSA8IGw7IGkrKykge1xuICAgIHZhbCA9IHNwbGl0W2ldO1xuICAgIGluZGV4ID0gaSAhPT0gbCAtIDEgPyB2YWwubGFzdEluZGV4T2YoXCIsXCIpIDogdmFsLmxlbmd0aDtcbiAgICBwYXJzZWRWYWwgPSB2YWwuc3Vic3RyKDAsIGluZGV4KTtcbiAgICBvYmpba2V5XSA9IGlzTmFOKHBhcnNlZFZhbCkgPyBwYXJzZWRWYWwucmVwbGFjZShfcXVvdGVzRXhwLCBcIlwiKS50cmltKCkgOiArcGFyc2VkVmFsO1xuICAgIGtleSA9IHZhbC5zdWJzdHIoaW5kZXggKyAxKS50cmltKCk7XG4gIH1cblxuICByZXR1cm4gb2JqO1xufSxcbiAgICBfdmFsdWVJblBhcmVudGhlc2VzID0gZnVuY3Rpb24gX3ZhbHVlSW5QYXJlbnRoZXNlcyh2YWx1ZSkge1xuICB2YXIgb3BlbiA9IHZhbHVlLmluZGV4T2YoXCIoXCIpICsgMSxcbiAgICAgIGNsb3NlID0gdmFsdWUuaW5kZXhPZihcIilcIiksXG4gICAgICBuZXN0ZWQgPSB2YWx1ZS5pbmRleE9mKFwiKFwiLCBvcGVuKTtcbiAgcmV0dXJuIHZhbHVlLnN1YnN0cmluZyhvcGVuLCB+bmVzdGVkICYmIG5lc3RlZCA8IGNsb3NlID8gdmFsdWUuaW5kZXhPZihcIilcIiwgY2xvc2UgKyAxKSA6IGNsb3NlKTtcbn0sXG4gICAgX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nID0gZnVuY3Rpb24gX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nKG5hbWUpIHtcbiAgLy9uYW1lIGNhbiBiZSBhIHN0cmluZyBsaWtlIFwiZWxhc3RpYy5vdXQoMSwwLjUpXCIsIGFuZCBwYXNzIGluIF9lYXNlTWFwIGFzIG9iaiBhbmQgaXQnbGwgcGFyc2UgaXQgb3V0IGFuZCBjYWxsIHRoZSBhY3R1YWwgZnVuY3Rpb24gbGlrZSBfZWFzZU1hcC5FbGFzdGljLmVhc2VPdXQuY29uZmlnKDEsMC41KS4gSXQgd2lsbCBhbHNvIHBhcnNlIGN1c3RvbSBlYXNlIHN0cmluZ3MgYXMgbG9uZyBhcyBDdXN0b21FYXNlIGlzIGxvYWRlZCBhbmQgcmVnaXN0ZXJlZCAoaW50ZXJuYWxseSBhcyBfZWFzZU1hcC5fQ0UpLlxuICB2YXIgc3BsaXQgPSAobmFtZSArIFwiXCIpLnNwbGl0KFwiKFwiKSxcbiAgICAgIGVhc2UgPSBfZWFzZU1hcFtzcGxpdFswXV07XG4gIHJldHVybiBlYXNlICYmIHNwbGl0Lmxlbmd0aCA+IDEgJiYgZWFzZS5jb25maWcgPyBlYXNlLmNvbmZpZy5hcHBseShudWxsLCB+bmFtZS5pbmRleE9mKFwie1wiKSA/IFtfcGFyc2VPYmplY3RJblN0cmluZyhzcGxpdFsxXSldIDogX3ZhbHVlSW5QYXJlbnRoZXNlcyhuYW1lKS5zcGxpdChcIixcIikubWFwKF9udW1lcmljSWZQb3NzaWJsZSkpIDogX2Vhc2VNYXAuX0NFICYmIF9jdXN0b21FYXNlRXhwLnRlc3QobmFtZSkgPyBfZWFzZU1hcC5fQ0UoXCJcIiwgbmFtZSkgOiBlYXNlO1xufSxcbiAgICBfaW52ZXJ0RWFzZSA9IGZ1bmN0aW9uIF9pbnZlcnRFYXNlKGVhc2UpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBlYXNlKDEgLSBwKTtcbiAgfTtcbn0sXG4gICAgX3BhcnNlRWFzZSA9IGZ1bmN0aW9uIF9wYXJzZUVhc2UoZWFzZSwgZGVmYXVsdEVhc2UpIHtcbiAgcmV0dXJuICFlYXNlID8gZGVmYXVsdEVhc2UgOiAoX2lzRnVuY3Rpb24oZWFzZSkgPyBlYXNlIDogX2Vhc2VNYXBbZWFzZV0gfHwgX2NvbmZpZ0Vhc2VGcm9tU3RyaW5nKGVhc2UpKSB8fCBkZWZhdWx0RWFzZTtcbn0sXG4gICAgX2luc2VydEVhc2UgPSBmdW5jdGlvbiBfaW5zZXJ0RWFzZShuYW1lcywgZWFzZUluLCBlYXNlT3V0LCBlYXNlSW5PdXQpIHtcbiAgaWYgKGVhc2VPdXQgPT09IHZvaWQgMCkge1xuICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICAgIHJldHVybiAxIC0gZWFzZUluKDEgLSBwKTtcbiAgICB9O1xuICB9XG5cbiAgaWYgKGVhc2VJbk91dCA9PT0gdm9pZCAwKSB7XG4gICAgZWFzZUluT3V0ID0gZnVuY3Rpb24gZWFzZUluT3V0KHApIHtcbiAgICAgIHJldHVybiBwIDwgLjUgPyBlYXNlSW4ocCAqIDIpIC8gMiA6IDEgLSBlYXNlSW4oKDEgLSBwKSAqIDIpIC8gMjtcbiAgICB9O1xuICB9XG5cbiAgdmFyIGVhc2UgPSB7XG4gICAgZWFzZUluOiBlYXNlSW4sXG4gICAgZWFzZU91dDogZWFzZU91dCxcbiAgICBlYXNlSW5PdXQ6IGVhc2VJbk91dFxuICB9LFxuICAgICAgbG93ZXJjYXNlTmFtZTtcblxuICBfZm9yRWFjaE5hbWUobmFtZXMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgX2Vhc2VNYXBbbmFtZV0gPSBfZ2xvYmFsc1tuYW1lXSA9IGVhc2U7XG4gICAgX2Vhc2VNYXBbbG93ZXJjYXNlTmFtZSA9IG5hbWUudG9Mb3dlckNhc2UoKV0gPSBlYXNlT3V0O1xuXG4gICAgZm9yICh2YXIgcCBpbiBlYXNlKSB7XG4gICAgICBfZWFzZU1hcFtsb3dlcmNhc2VOYW1lICsgKHAgPT09IFwiZWFzZUluXCIgPyBcIi5pblwiIDogcCA9PT0gXCJlYXNlT3V0XCIgPyBcIi5vdXRcIiA6IFwiLmluT3V0XCIpXSA9IF9lYXNlTWFwW25hbWUgKyBcIi5cIiArIHBdID0gZWFzZVtwXTtcbiAgICB9XG4gIH0pO1xuXG4gIHJldHVybiBlYXNlO1xufSxcbiAgICBfZWFzZUluT3V0RnJvbU91dCA9IGZ1bmN0aW9uIF9lYXNlSW5PdXRGcm9tT3V0KGVhc2VPdXQpIHtcbiAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHAgPCAuNSA/ICgxIC0gZWFzZU91dCgxIC0gcCAqIDIpKSAvIDIgOiAuNSArIGVhc2VPdXQoKHAgLSAuNSkgKiAyKSAvIDI7XG4gIH07XG59LFxuICAgIF9jb25maWdFbGFzdGljID0gZnVuY3Rpb24gX2NvbmZpZ0VsYXN0aWModHlwZSwgYW1wbGl0dWRlLCBwZXJpb2QpIHtcbiAgdmFyIHAxID0gYW1wbGl0dWRlID49IDEgPyBhbXBsaXR1ZGUgOiAxLFxuICAgICAgLy9ub3RlOiBpZiBhbXBsaXR1ZGUgaXMgPCAxLCB3ZSBzaW1wbHkgYWRqdXN0IHRoZSBwZXJpb2QgZm9yIGEgbW9yZSBuYXR1cmFsIGZlZWwuIE90aGVyd2lzZSB0aGUgbWF0aCBkb2Vzbid0IHdvcmsgcmlnaHQgYW5kIHRoZSBjdXJ2ZSBzdGFydHMgYXQgMS5cbiAgcDIgPSAocGVyaW9kIHx8ICh0eXBlID8gLjMgOiAuNDUpKSAvIChhbXBsaXR1ZGUgPCAxID8gYW1wbGl0dWRlIDogMSksXG4gICAgICBwMyA9IHAyIC8gXzJQSSAqIChNYXRoLmFzaW4oMSAvIHAxKSB8fCAwKSxcbiAgICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICByZXR1cm4gcCA9PT0gMSA/IDEgOiBwMSAqIE1hdGgucG93KDIsIC0xMCAqIHApICogX3NpbigocCAtIHAzKSAqIHAyKSArIDE7XG4gIH0sXG4gICAgICBlYXNlID0gdHlwZSA9PT0gXCJvdXRcIiA/IGVhc2VPdXQgOiB0eXBlID09PSBcImluXCIgPyBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiAxIC0gZWFzZU91dCgxIC0gcCk7XG4gIH0gOiBfZWFzZUluT3V0RnJvbU91dChlYXNlT3V0KTtcblxuICBwMiA9IF8yUEkgLyBwMjsgLy9wcmVjYWxjdWxhdGUgdG8gb3B0aW1pemVcblxuICBlYXNlLmNvbmZpZyA9IGZ1bmN0aW9uIChhbXBsaXR1ZGUsIHBlcmlvZCkge1xuICAgIHJldHVybiBfY29uZmlnRWxhc3RpYyh0eXBlLCBhbXBsaXR1ZGUsIHBlcmlvZCk7XG4gIH07XG5cbiAgcmV0dXJuIGVhc2U7XG59LFxuICAgIF9jb25maWdCYWNrID0gZnVuY3Rpb24gX2NvbmZpZ0JhY2sodHlwZSwgb3ZlcnNob290KSB7XG4gIGlmIChvdmVyc2hvb3QgPT09IHZvaWQgMCkge1xuICAgIG92ZXJzaG9vdCA9IDEuNzAxNTg7XG4gIH1cblxuICB2YXIgZWFzZU91dCA9IGZ1bmN0aW9uIGVhc2VPdXQocCkge1xuICAgIHJldHVybiBwID8gLS1wICogcCAqICgob3ZlcnNob290ICsgMSkgKiBwICsgb3ZlcnNob290KSArIDEgOiAwO1xuICB9LFxuICAgICAgZWFzZSA9IHR5cGUgPT09IFwib3V0XCIgPyBlYXNlT3V0IDogdHlwZSA9PT0gXCJpblwiID8gZnVuY3Rpb24gKHApIHtcbiAgICByZXR1cm4gMSAtIGVhc2VPdXQoMSAtIHApO1xuICB9IDogX2Vhc2VJbk91dEZyb21PdXQoZWFzZU91dCk7XG5cbiAgZWFzZS5jb25maWcgPSBmdW5jdGlvbiAob3ZlcnNob290KSB7XG4gICAgcmV0dXJuIF9jb25maWdCYWNrKHR5cGUsIG92ZXJzaG9vdCk7XG4gIH07XG5cbiAgcmV0dXJuIGVhc2U7XG59OyAvLyBhIGNoZWFwZXIgKGtiIGFuZCBjcHUpIGJ1dCBtb3JlIG1pbGQgd2F5IHRvIGdldCBhIHBhcmFtZXRlcml6ZWQgd2VpZ2h0ZWQgZWFzZSBieSBmZWVkaW5nIGluIGEgdmFsdWUgYmV0d2VlbiAtMSAoZWFzZUluKSBhbmQgMSAoZWFzZU91dCkgd2hlcmUgMCBpcyBsaW5lYXIuXG4vLyBfd2VpZ2h0ZWRFYXNlID0gcmF0aW8gPT4ge1xuLy8gXHRsZXQgeSA9IDAuNSArIHJhdGlvIC8gMjtcbi8vIFx0cmV0dXJuIHAgPT4gKDIgKiAoMSAtIHApICogcCAqIHkgKyBwICogcCk7XG4vLyB9LFxuLy8gYSBzdHJvbmdlciAoYnV0IG1vcmUgZXhwZW5zaXZlIGtiL2NwdSkgcGFyYW1ldGVyaXplZCB3ZWlnaHRlZCBlYXNlIHRoYXQgbGV0cyB5b3UgZmVlZCBpbiBhIHZhbHVlIGJldHdlZW4gLTEgKGVhc2VJbikgYW5kIDEgKGVhc2VPdXQpIHdoZXJlIDAgaXMgbGluZWFyLlxuLy8gX3dlaWdodGVkRWFzZVN0cm9uZyA9IHJhdGlvID0+IHtcbi8vIFx0cmF0aW8gPSAuNSArIHJhdGlvIC8gMjtcbi8vIFx0bGV0IG8gPSAxIC8gMyAqIChyYXRpbyA8IC41ID8gcmF0aW8gOiAxIC0gcmF0aW8pLFxuLy8gXHRcdGIgPSByYXRpbyAtIG8sXG4vLyBcdFx0YyA9IHJhdGlvICsgbztcbi8vIFx0cmV0dXJuIHAgPT4gcCA9PT0gMSA/IHAgOiAzICogYiAqICgxIC0gcCkgKiAoMSAtIHApICogcCArIDMgKiBjICogKDEgLSBwKSAqIHAgKiBwICsgcCAqIHAgKiBwO1xuLy8gfTtcblxuXG5fZm9yRWFjaE5hbWUoXCJMaW5lYXIsUXVhZCxDdWJpYyxRdWFydCxRdWludCxTdHJvbmdcIiwgZnVuY3Rpb24gKG5hbWUsIGkpIHtcbiAgdmFyIHBvd2VyID0gaSA8IDUgPyBpICsgMSA6IGk7XG5cbiAgX2luc2VydEVhc2UobmFtZSArIFwiLFBvd2VyXCIgKyAocG93ZXIgLSAxKSwgaSA/IGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIE1hdGgucG93KHAsIHBvd2VyKTtcbiAgfSA6IGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHA7XG4gIH0sIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBNYXRoLnBvdygxIC0gcCwgcG93ZXIpO1xuICB9LCBmdW5jdGlvbiAocCkge1xuICAgIHJldHVybiBwIDwgLjUgPyBNYXRoLnBvdyhwICogMiwgcG93ZXIpIC8gMiA6IDEgLSBNYXRoLnBvdygoMSAtIHApICogMiwgcG93ZXIpIC8gMjtcbiAgfSk7XG59KTtcblxuX2Vhc2VNYXAuTGluZWFyLmVhc2VOb25lID0gX2Vhc2VNYXAubm9uZSA9IF9lYXNlTWFwLkxpbmVhci5lYXNlSW47XG5cbl9pbnNlcnRFYXNlKFwiRWxhc3RpY1wiLCBfY29uZmlnRWxhc3RpYyhcImluXCIpLCBfY29uZmlnRWxhc3RpYyhcIm91dFwiKSwgX2NvbmZpZ0VsYXN0aWMoKSk7XG5cbihmdW5jdGlvbiAobiwgYykge1xuICB2YXIgbjEgPSAxIC8gYyxcbiAgICAgIG4yID0gMiAqIG4xLFxuICAgICAgbjMgPSAyLjUgKiBuMSxcbiAgICAgIGVhc2VPdXQgPSBmdW5jdGlvbiBlYXNlT3V0KHApIHtcbiAgICByZXR1cm4gcCA8IG4xID8gbiAqIHAgKiBwIDogcCA8IG4yID8gbiAqIE1hdGgucG93KHAgLSAxLjUgLyBjLCAyKSArIC43NSA6IHAgPCBuMyA/IG4gKiAocCAtPSAyLjI1IC8gYykgKiBwICsgLjkzNzUgOiBuICogTWF0aC5wb3cocCAtIDIuNjI1IC8gYywgMikgKyAuOTg0Mzc1O1xuICB9O1xuXG4gIF9pbnNlcnRFYXNlKFwiQm91bmNlXCIsIGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIDEgLSBlYXNlT3V0KDEgLSBwKTtcbiAgfSwgZWFzZU91dCk7XG59KSg3LjU2MjUsIDIuNzUpO1xuXG5faW5zZXJ0RWFzZShcIkV4cG9cIiwgZnVuY3Rpb24gKHApIHtcbiAgcmV0dXJuIE1hdGgucG93KDIsIDEwICogKHAgLSAxKSkgKiBwICsgcCAqIHAgKiBwICogcCAqIHAgKiBwICogKDEgLSBwKTtcbn0pOyAvLyBwcmV2aW91c2x5IDIgKiogKDEwICogKHAgLSAxKSkgYnV0IHRoYXQgZG9lc24ndCBlbmQgdXAgd2l0aCB0aGUgdmFsdWUgcXVpdGUgYXQgdGhlIHJpZ2h0IHNwb3Qgc28gd2UgZG8gYSBibGVuZGVkIGVhc2UgdG8gZW5zdXJlIGl0IGxhbmRzIHdoZXJlIGl0IHNob3VsZCBwZXJmZWN0bHkuXG5cblxuX2luc2VydEVhc2UoXCJDaXJjXCIsIGZ1bmN0aW9uIChwKSB7XG4gIHJldHVybiAtKF9zcXJ0KDEgLSBwICogcCkgLSAxKTtcbn0pO1xuXG5faW5zZXJ0RWFzZShcIlNpbmVcIiwgZnVuY3Rpb24gKHApIHtcbiAgcmV0dXJuIHAgPT09IDEgPyAxIDogLV9jb3MocCAqIF9IQUxGX1BJKSArIDE7XG59KTtcblxuX2luc2VydEVhc2UoXCJCYWNrXCIsIF9jb25maWdCYWNrKFwiaW5cIiksIF9jb25maWdCYWNrKFwib3V0XCIpLCBfY29uZmlnQmFjaygpKTtcblxuX2Vhc2VNYXAuU3RlcHBlZEVhc2UgPSBfZWFzZU1hcC5zdGVwcyA9IF9nbG9iYWxzLlN0ZXBwZWRFYXNlID0ge1xuICBjb25maWc6IGZ1bmN0aW9uIGNvbmZpZyhzdGVwcywgaW1tZWRpYXRlU3RhcnQpIHtcbiAgICBpZiAoc3RlcHMgPT09IHZvaWQgMCkge1xuICAgICAgc3RlcHMgPSAxO1xuICAgIH1cblxuICAgIHZhciBwMSA9IDEgLyBzdGVwcyxcbiAgICAgICAgcDIgPSBzdGVwcyArIChpbW1lZGlhdGVTdGFydCA/IDAgOiAxKSxcbiAgICAgICAgcDMgPSBpbW1lZGlhdGVTdGFydCA/IDEgOiAwLFxuICAgICAgICBtYXggPSAxIC0gX3RpbnlOdW07XG4gICAgcmV0dXJuIGZ1bmN0aW9uIChwKSB7XG4gICAgICByZXR1cm4gKChwMiAqIF9jbGFtcCgwLCBtYXgsIHApIHwgMCkgKyBwMykgKiBwMTtcbiAgICB9O1xuICB9XG59O1xuX2RlZmF1bHRzLmVhc2UgPSBfZWFzZU1hcFtcInF1YWQub3V0XCJdO1xuXG5fZm9yRWFjaE5hbWUoXCJvbkNvbXBsZXRlLG9uVXBkYXRlLG9uU3RhcnQsb25SZXBlYXQsb25SZXZlcnNlQ29tcGxldGUsb25JbnRlcnJ1cHRcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgcmV0dXJuIF9jYWxsYmFja05hbWVzICs9IG5hbWUgKyBcIixcIiArIG5hbWUgKyBcIlBhcmFtcyxcIjtcbn0pO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBDQUNIRVxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5cbmV4cG9ydCB2YXIgR1NDYWNoZSA9IGZ1bmN0aW9uIEdTQ2FjaGUodGFyZ2V0LCBoYXJuZXNzKSB7XG4gIHRoaXMuaWQgPSBfZ3NJRCsrO1xuICB0YXJnZXQuX2dzYXAgPSB0aGlzO1xuICB0aGlzLnRhcmdldCA9IHRhcmdldDtcbiAgdGhpcy5oYXJuZXNzID0gaGFybmVzcztcbiAgdGhpcy5nZXQgPSBoYXJuZXNzID8gaGFybmVzcy5nZXQgOiBfZ2V0UHJvcGVydHk7XG4gIHRoaXMuc2V0ID0gaGFybmVzcyA/IGhhcm5lc3MuZ2V0U2V0dGVyIDogX2dldFNldHRlcjtcbn07XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIEFOSU1BVElPTlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5leHBvcnQgdmFyIEFuaW1hdGlvbiA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoKSB7XG4gIGZ1bmN0aW9uIEFuaW1hdGlvbih2YXJzKSB7XG4gICAgdGhpcy52YXJzID0gdmFycztcbiAgICB0aGlzLl9kZWxheSA9ICt2YXJzLmRlbGF5IHx8IDA7XG5cbiAgICBpZiAodGhpcy5fcmVwZWF0ID0gdmFycy5yZXBlYXQgPT09IEluZmluaXR5ID8gLTIgOiB2YXJzLnJlcGVhdCB8fCAwKSB7XG4gICAgICAvLyBUT0RPOiByZXBlYXQ6IEluZmluaXR5IG9uIGEgdGltZWxpbmUncyBjaGlsZHJlbiBtdXN0IGZsYWcgdGhhdCB0aW1lbGluZSBpbnRlcm5hbGx5IGFuZCBhZmZlY3QgaXRzIHRvdGFsRHVyYXRpb24sIG90aGVyd2lzZSBpdCdsbCBzdG9wIGluIHRoZSBuZWdhdGl2ZSBkaXJlY3Rpb24gd2hlbiByZWFjaGluZyB0aGUgc3RhcnQuXG4gICAgICB0aGlzLl9yRGVsYXkgPSB2YXJzLnJlcGVhdERlbGF5IHx8IDA7XG4gICAgICB0aGlzLl95b3lvID0gISF2YXJzLnlveW8gfHwgISF2YXJzLnlveW9FYXNlO1xuICAgIH1cblxuICAgIHRoaXMuX3RzID0gMTtcblxuICAgIF9zZXREdXJhdGlvbih0aGlzLCArdmFycy5kdXJhdGlvbiwgMSwgMSk7XG5cbiAgICB0aGlzLmRhdGEgPSB2YXJzLmRhdGE7XG5cbiAgICBpZiAoX2NvbnRleHQpIHtcbiAgICAgIHRoaXMuX2N0eCA9IF9jb250ZXh0O1xuXG4gICAgICBfY29udGV4dC5kYXRhLnB1c2godGhpcyk7XG4gICAgfVxuXG4gICAgX3RpY2tlckFjdGl2ZSB8fCBfdGlja2VyLndha2UoKTtcbiAgfVxuXG4gIHZhciBfcHJvdG8gPSBBbmltYXRpb24ucHJvdG90eXBlO1xuXG4gIF9wcm90by5kZWxheSA9IGZ1bmN0aW9uIGRlbGF5KHZhbHVlKSB7XG4gICAgaWYgKHZhbHVlIHx8IHZhbHVlID09PSAwKSB7XG4gICAgICB0aGlzLnBhcmVudCAmJiB0aGlzLnBhcmVudC5zbW9vdGhDaGlsZFRpbWluZyAmJiB0aGlzLnN0YXJ0VGltZSh0aGlzLl9zdGFydCArIHZhbHVlIC0gdGhpcy5fZGVsYXkpO1xuICAgICAgdGhpcy5fZGVsYXkgPSB2YWx1ZTtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9kZWxheTtcbiAgfTtcblxuICBfcHJvdG8uZHVyYXRpb24gPSBmdW5jdGlvbiBkdXJhdGlvbih2YWx1ZSkge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gdGhpcy50b3RhbER1cmF0aW9uKHRoaXMuX3JlcGVhdCA+IDAgPyB2YWx1ZSArICh2YWx1ZSArIHRoaXMuX3JEZWxheSkgKiB0aGlzLl9yZXBlYXQgOiB2YWx1ZSkgOiB0aGlzLnRvdGFsRHVyYXRpb24oKSAmJiB0aGlzLl9kdXI7XG4gIH07XG5cbiAgX3Byb3RvLnRvdGFsRHVyYXRpb24gPSBmdW5jdGlvbiB0b3RhbER1cmF0aW9uKHZhbHVlKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fdER1cjtcbiAgICB9XG5cbiAgICB0aGlzLl9kaXJ0eSA9IDA7XG4gICAgcmV0dXJuIF9zZXREdXJhdGlvbih0aGlzLCB0aGlzLl9yZXBlYXQgPCAwID8gdmFsdWUgOiAodmFsdWUgLSB0aGlzLl9yZXBlYXQgKiB0aGlzLl9yRGVsYXkpIC8gKHRoaXMuX3JlcGVhdCArIDEpKTtcbiAgfTtcblxuICBfcHJvdG8udG90YWxUaW1lID0gZnVuY3Rpb24gdG90YWxUaW1lKF90b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgX3dha2UoKTtcblxuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3RUaW1lO1xuICAgIH1cblxuICAgIHZhciBwYXJlbnQgPSB0aGlzLl9kcDtcblxuICAgIGlmIChwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nICYmIHRoaXMuX3RzKSB7XG4gICAgICBfYWxpZ25QbGF5aGVhZCh0aGlzLCBfdG90YWxUaW1lKTtcblxuICAgICAgIXBhcmVudC5fZHAgfHwgcGFyZW50LnBhcmVudCB8fCBfcG9zdEFkZENoZWNrcyhwYXJlbnQsIHRoaXMpOyAvLyBlZGdlIGNhc2U6IGlmIHRoaXMgaXMgYSBjaGlsZCBvZiBhIHRpbWVsaW5lIHRoYXQgYWxyZWFkeSBjb21wbGV0ZWQsIGZvciBleGFtcGxlLCB3ZSBtdXN0IHJlLWFjdGl2YXRlIHRoZSBwYXJlbnQuXG4gICAgICAvL2luIGNhc2UgYW55IG9mIHRoZSBhbmNlc3RvciB0aW1lbGluZXMgaGFkIGNvbXBsZXRlZCBidXQgc2hvdWxkIG5vdyBiZSBlbmFibGVkLCB3ZSBzaG91bGQgcmVzZXQgdGhlaXIgdG90YWxUaW1lKCkgd2hpY2ggd2lsbCBhbHNvIGVuc3VyZSB0aGF0IHRoZXkncmUgbGluZWQgdXAgcHJvcGVybHkgYW5kIGVuYWJsZWQuIFNraXAgZm9yIGFuaW1hdGlvbnMgdGhhdCBhcmUgb24gdGhlIHJvb3QgKHdhc3RlZnVsKS4gRXhhbXBsZTogYSBUaW1lbGluZUxpdGUuZXhwb3J0Um9vdCgpIGlzIHBlcmZvcm1lZCB3aGVuIHRoZXJlJ3MgYSBwYXVzZWQgdHdlZW4gb24gdGhlIHJvb3QsIHRoZSBleHBvcnQgd2lsbCBub3QgY29tcGxldGUgdW50aWwgdGhhdCB0d2VlbiBpcyB1bnBhdXNlZCwgYnV0IGltYWdpbmUgYSBjaGlsZCBnZXRzIHJlc3RhcnRlZCBsYXRlciwgYWZ0ZXIgYWxsIFt1bnBhdXNlZF0gdHdlZW5zIGhhdmUgY29tcGxldGVkLiBUaGUgc3RhcnQgb2YgdGhhdCBjaGlsZCB3b3VsZCBnZXQgcHVzaGVkIG91dCwgYnV0IG9uZSBvZiB0aGUgYW5jZXN0b3JzIG1heSBoYXZlIGNvbXBsZXRlZC5cblxuICAgICAgd2hpbGUgKHBhcmVudCAmJiBwYXJlbnQucGFyZW50KSB7XG4gICAgICAgIGlmIChwYXJlbnQucGFyZW50Ll90aW1lICE9PSBwYXJlbnQuX3N0YXJ0ICsgKHBhcmVudC5fdHMgPj0gMCA/IHBhcmVudC5fdFRpbWUgLyBwYXJlbnQuX3RzIDogKHBhcmVudC50b3RhbER1cmF0aW9uKCkgLSBwYXJlbnQuX3RUaW1lKSAvIC1wYXJlbnQuX3RzKSkge1xuICAgICAgICAgIHBhcmVudC50b3RhbFRpbWUocGFyZW50Ll90VGltZSwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBwYXJlbnQgPSBwYXJlbnQucGFyZW50O1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMucGFyZW50ICYmIHRoaXMuX2RwLmF1dG9SZW1vdmVDaGlsZHJlbiAmJiAodGhpcy5fdHMgPiAwICYmIF90b3RhbFRpbWUgPCB0aGlzLl90RHVyIHx8IHRoaXMuX3RzIDwgMCAmJiBfdG90YWxUaW1lID4gMCB8fCAhdGhpcy5fdER1ciAmJiAhX3RvdGFsVGltZSkpIHtcbiAgICAgICAgLy9pZiB0aGUgYW5pbWF0aW9uIGRvZXNuJ3QgaGF2ZSBhIHBhcmVudCwgcHV0IGl0IGJhY2sgaW50byBpdHMgbGFzdCBwYXJlbnQgKHJlY29yZGVkIGFzIF9kcCBmb3IgZXhhY3RseSBjYXNlcyBsaWtlIHRoaXMpLiBMaW1pdCB0byBwYXJlbnRzIHdpdGggYXV0b1JlbW92ZUNoaWxkcmVuIChsaWtlIGdsb2JhbFRpbWVsaW5lKSBzbyB0aGF0IGlmIHRoZSB1c2VyIG1hbnVhbGx5IHJlbW92ZXMgYW4gYW5pbWF0aW9uIGZyb20gYSB0aW1lbGluZSBhbmQgdGhlbiBhbHRlcnMgaXRzIHBsYXloZWFkLCBpdCBkb2Vzbid0IGdldCBhZGRlZCBiYWNrIGluLlxuICAgICAgICBfYWRkVG9UaW1lbGluZSh0aGlzLl9kcCwgdGhpcywgdGhpcy5fc3RhcnQgLSB0aGlzLl9kZWxheSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuX3RUaW1lICE9PSBfdG90YWxUaW1lIHx8ICF0aGlzLl9kdXIgJiYgIXN1cHByZXNzRXZlbnRzIHx8IHRoaXMuX2luaXR0ZWQgJiYgTWF0aC5hYnModGhpcy5felRpbWUpID09PSBfdGlueU51bSB8fCAhdGhpcy5faW5pdHRlZCAmJiB0aGlzLl9kdXIgJiYgX3RvdGFsVGltZSB8fCAhX3RvdGFsVGltZSAmJiAhdGhpcy5faW5pdHRlZCAmJiAodGhpcy5hZGQgfHwgdGhpcy5fcHRMb29rdXApKSB7XG4gICAgICAvLyBjaGVjayBmb3IgX3B0TG9va3VwIG9uIGEgVHdlZW4gaW5zdGFuY2UgdG8gZW5zdXJlIGl0IGhhcyBhY3R1YWxseSBmaW5pc2hlZCBiZWluZyBpbnN0YW50aWF0ZWQsIG90aGVyd2lzZSBpZiB0aGlzLnJldmVyc2UoKSBnZXRzIGNhbGxlZCBpbiB0aGUgQW5pbWF0aW9uIGNvbnN0cnVjdG9yLCBpdCBjb3VsZCB0cmlnZ2VyIGEgcmVuZGVyKCkgaGVyZSBldmVuIHRob3VnaCB0aGUgX3RhcmdldHMgd2VyZW4ndCBwb3B1bGF0ZWQsIHRodXMgd2hlbiBfaW5pdCgpIGlzIGNhbGxlZCB0aGVyZSB3b24ndCBiZSBhbnkgUHJvcFR3ZWVucyAoaXQnbGwgYWN0IGxpa2UgdGhlIHR3ZWVuIGlzIG5vbi1mdW5jdGlvbmFsKVxuICAgICAgdGhpcy5fdHMgfHwgKHRoaXMuX3BUaW1lID0gX3RvdGFsVGltZSk7IC8vIG90aGVyd2lzZSwgaWYgYW4gYW5pbWF0aW9uIGlzIHBhdXNlZCwgdGhlbiB0aGUgcGxheWhlYWQgaXMgbW92ZWQgYmFjayB0byB6ZXJvLCB0aGVuIHJlc3VtZWQsIGl0J2QgcmV2ZXJ0IGJhY2sgdG8gdGhlIG9yaWdpbmFsIHRpbWUgYXQgdGhlIHBhdXNlXG4gICAgICAvL2lmICghdGhpcy5fbG9jaykgeyAvLyBhdm9pZCBlbmRsZXNzIHJlY3Vyc2lvbiAobm90IHN1cmUgd2UgbmVlZCB0aGlzIHlldCBvciBpZiBpdCdzIHdvcnRoIHRoZSBwZXJmb3JtYW5jZSBoaXQpXG4gICAgICAvLyAgIHRoaXMuX2xvY2sgPSAxO1xuXG4gICAgICBfbGF6eVNhZmVSZW5kZXIodGhpcywgX3RvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMpOyAvLyAgIHRoaXMuX2xvY2sgPSAwO1xuICAgICAgLy99XG5cbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8udGltZSA9IGZ1bmN0aW9uIHRpbWUodmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZShNYXRoLm1pbih0aGlzLnRvdGFsRHVyYXRpb24oKSwgdmFsdWUgKyBfZWxhcHNlZEN5Y2xlRHVyYXRpb24odGhpcykpICUgKHRoaXMuX2R1ciArIHRoaXMuX3JEZWxheSkgfHwgKHZhbHVlID8gdGhpcy5fZHVyIDogMCksIHN1cHByZXNzRXZlbnRzKSA6IHRoaXMuX3RpbWU7IC8vIG5vdGU6IGlmIHRoZSBtb2R1bHVzIHJlc3VsdHMgaW4gMCwgdGhlIHBsYXloZWFkIGNvdWxkIGJlIGV4YWN0bHkgYXQgdGhlIGVuZCBvciB0aGUgYmVnaW5uaW5nLCBhbmQgd2UgYWx3YXlzIGRlZmVyIHRvIHRoZSBFTkQgd2l0aCBhIG5vbi16ZXJvIHZhbHVlLCBvdGhlcndpc2UgaWYgeW91IHNldCB0aGUgdGltZSgpIHRvIHRoZSB2ZXJ5IGVuZCAoZHVyYXRpb24oKSksIGl0IHdvdWxkIHJlbmRlciBhdCB0aGUgU1RBUlQhXG4gIH07XG5cbiAgX3Byb3RvLnRvdGFsUHJvZ3Jlc3MgPSBmdW5jdGlvbiB0b3RhbFByb2dyZXNzKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gdGhpcy50b3RhbFRpbWUodGhpcy50b3RhbER1cmF0aW9uKCkgKiB2YWx1ZSwgc3VwcHJlc3NFdmVudHMpIDogdGhpcy50b3RhbER1cmF0aW9uKCkgPyBNYXRoLm1pbigxLCB0aGlzLl90VGltZSAvIHRoaXMuX3REdXIpIDogdGhpcy5yYXdUaW1lKCkgPj0gMCAmJiB0aGlzLl9pbml0dGVkID8gMSA6IDA7XG4gIH07XG5cbiAgX3Byb3RvLnByb2dyZXNzID0gZnVuY3Rpb24gcHJvZ3Jlc3ModmFsdWUsIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZSh0aGlzLmR1cmF0aW9uKCkgKiAodGhpcy5feW95byAmJiAhKHRoaXMuaXRlcmF0aW9uKCkgJiAxKSA/IDEgLSB2YWx1ZSA6IHZhbHVlKSArIF9lbGFwc2VkQ3ljbGVEdXJhdGlvbih0aGlzKSwgc3VwcHJlc3NFdmVudHMpIDogdGhpcy5kdXJhdGlvbigpID8gTWF0aC5taW4oMSwgdGhpcy5fdGltZSAvIHRoaXMuX2R1cikgOiB0aGlzLnJhd1RpbWUoKSA+IDAgPyAxIDogMDtcbiAgfTtcblxuICBfcHJvdG8uaXRlcmF0aW9uID0gZnVuY3Rpb24gaXRlcmF0aW9uKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIHZhciBjeWNsZUR1cmF0aW9uID0gdGhpcy5kdXJhdGlvbigpICsgdGhpcy5fckRlbGF5O1xuXG4gICAgcmV0dXJuIGFyZ3VtZW50cy5sZW5ndGggPyB0aGlzLnRvdGFsVGltZSh0aGlzLl90aW1lICsgKHZhbHVlIC0gMSkgKiBjeWNsZUR1cmF0aW9uLCBzdXBwcmVzc0V2ZW50cykgOiB0aGlzLl9yZXBlYXQgPyBfYW5pbWF0aW9uQ3ljbGUodGhpcy5fdFRpbWUsIGN5Y2xlRHVyYXRpb24pICsgMSA6IDE7XG4gIH0gLy8gcG90ZW50aWFsIGZ1dHVyZSBhZGRpdGlvbjpcbiAgLy8gaXNQbGF5aW5nQmFja3dhcmRzKCkge1xuICAvLyBcdGxldCBhbmltYXRpb24gPSB0aGlzLFxuICAvLyBcdFx0b3JpZW50YXRpb24gPSAxOyAvLyAxID0gZm9yd2FyZCwgLTEgPSBiYWNrd2FyZFxuICAvLyBcdHdoaWxlIChhbmltYXRpb24pIHtcbiAgLy8gXHRcdG9yaWVudGF0aW9uICo9IGFuaW1hdGlvbi5yZXZlcnNlZCgpIHx8IChhbmltYXRpb24ucmVwZWF0KCkgJiYgIShhbmltYXRpb24uaXRlcmF0aW9uKCkgJiAxKSkgPyAtMSA6IDE7XG4gIC8vIFx0XHRhbmltYXRpb24gPSBhbmltYXRpb24ucGFyZW50O1xuICAvLyBcdH1cbiAgLy8gXHRyZXR1cm4gb3JpZW50YXRpb24gPCAwO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG8udGltZVNjYWxlID0gZnVuY3Rpb24gdGltZVNjYWxlKHZhbHVlLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3J0cyA9PT0gLV90aW55TnVtID8gMCA6IHRoaXMuX3J0czsgLy8gcmVjb3JkZWQgdGltZVNjYWxlLiBTcGVjaWFsIGNhc2U6IGlmIHNvbWVvbmUgY2FsbHMgcmV2ZXJzZSgpIG9uIGFuIGFuaW1hdGlvbiB3aXRoIHRpbWVTY2FsZSBvZiAwLCB3ZSBhc3NpZ24gaXQgLV90aW55TnVtIHRvIHJlbWVtYmVyIGl0J3MgcmV2ZXJzZWQuXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuX3J0cyA9PT0gdmFsdWUpIHtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHZhciB0VGltZSA9IHRoaXMucGFyZW50ICYmIHRoaXMuX3RzID8gX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUodGhpcy5wYXJlbnQuX3RpbWUsIHRoaXMpIDogdGhpcy5fdFRpbWUsXG4gICAgICAgIC8vIG1ha2Ugc3VyZSB0byBkbyB0aGUgcGFyZW50VG9DaGlsZFRvdGFsVGltZSgpIEJFRk9SRSBzZXR0aW5nIHRoZSBuZXcgX3RzIGJlY2F1c2UgdGhlIG9sZCBvbmUgbXVzdCBiZSB1c2VkIGluIHRoYXQgY2FsY3VsYXRpb24uXG4gICAgd2FzUmV2ZXJzZWQgPSB0aGlzLl9ydHMgPCAwOyAvLyBmdXR1cmUgYWRkaXRpb24/IFVwIHNpZGU6IGZhc3QgYW5kIG1pbmltYWwgZmlsZSBzaXplLiBEb3duIHNpZGU6IG9ubHkgd29ya3Mgb24gdGhpcyBhbmltYXRpb247IGlmIGEgdGltZWxpbmUgaXMgcmV2ZXJzZWQsIGZvciBleGFtcGxlLCBpdHMgY2hpbGRyZW5zJyBvblJldmVyc2Ugd291bGRuJ3QgZ2V0IGNhbGxlZC5cbiAgICAvLygrdmFsdWUgPCAwICYmIHRoaXMuX3J0cyA+PSAwKSAmJiBfY2FsbGJhY2sodGhpcywgXCJvblJldmVyc2VcIiwgdHJ1ZSk7XG4gICAgLy8gcHJpb3JpdGl6ZSByZW5kZXJpbmcgd2hlcmUgdGhlIHBhcmVudCdzIHBsYXloZWFkIGxpbmVzIHVwIGluc3RlYWQgb2YgdGhpcy5fdFRpbWUgYmVjYXVzZSB0aGVyZSBjb3VsZCBiZSBhIHR3ZWVuIHRoYXQncyBhbmltYXRpbmcgYW5vdGhlciB0d2VlbidzIHRpbWVTY2FsZSBpbiB0aGUgc2FtZSByZW5kZXJpbmcgbG9vcCAoc2FtZSBwYXJlbnQpLCB0aHVzIGlmIHRoZSB0aW1lU2NhbGUgdHdlZW4gcmVuZGVycyBmaXJzdCwgaXQgd291bGQgYWx0ZXIgX3N0YXJ0IEJFRk9SRSBfdFRpbWUgd2FzIHNldCBvbiB0aGF0IHRpY2sgKGluIHRoZSByZW5kZXJpbmcgbG9vcCksIGVmZmVjdGl2ZWx5IGZyZWV6aW5nIGl0IHVudGlsIHRoZSB0aW1lU2NhbGUgdHdlZW4gZmluaXNoZXMuXG5cbiAgICB0aGlzLl9ydHMgPSArdmFsdWUgfHwgMDtcbiAgICB0aGlzLl90cyA9IHRoaXMuX3BzIHx8IHZhbHVlID09PSAtX3RpbnlOdW0gPyAwIDogdGhpcy5fcnRzOyAvLyBfdHMgaXMgdGhlIGZ1bmN0aW9uYWwgdGltZVNjYWxlIHdoaWNoIHdvdWxkIGJlIDAgaWYgdGhlIGFuaW1hdGlvbiBpcyBwYXVzZWQuXG5cbiAgICB2YXIgdER1ciA9IHRoaXMudG90YWxEdXJhdGlvbigpO1xuICAgIGlmICh3YXNSZXZlcnNlZCAhPT0gdGhpcy5fcnRzIDwgMCB8fCB0VGltZSA+IDAgJiYgdFRpbWUgPCB0RHVyKSB0aGlzLnRvdGFsVGltZShfY2xhbXAoLU1hdGguYWJzKHRoaXMuX2RlbGF5KSwgdER1ciwgdFRpbWUpLCBzdXBwcmVzc0V2ZW50cyAhPT0gZmFsc2UpO1xuXG4gICAgX3NldEVuZCh0aGlzKTsgLy8gaWYgcGFyZW50LnNtb290aENoaWxkVGltaW5nIHdhcyBmYWxzZSwgdGhlIGVuZCB0aW1lIGRpZG4ndCBnZXQgdXBkYXRlZCBpbiB0aGUgX2FsaWduUGxheWhlYWQoKSBtZXRob2QsIHNvIGRvIGl0IGhlcmUuXG5cblxuICAgIHJldHVybiBfcmVjYWNoZUFuY2VzdG9ycyh0aGlzKTtcbiAgfTtcblxuICBfcHJvdG8ucGF1c2VkID0gZnVuY3Rpb24gcGF1c2VkKHZhbHVlKSB7XG4gICAgaWYgKCFhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gdGhpcy5fcHM7XG4gICAgfSAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gLSBpZiBhbiBhbmltYXRpb24gaXMgcmVtb3ZlZCBmcm9tIGl0cyBwYXJlbnQgYW5kIHRoZW4gLnJlc3RhcnQoKSBvciAucGxheSgpIG9yIC5yZXN1bWUoKSBpcyBjYWxsZWQsIHBlcmhhcHMgd2Ugc2hvdWxkIGZvcmNlIGl0IGJhY2sgaW50byB0aGUgZ2xvYmFsVGltZWxpbmUgYnV0IGJlIGNhcmVmdWwgYmVjYXVzZSB3aGF0IGlmIGl0J3MgYWxyZWFkeSBhdCBpdHMgZW5kPyBXZSBkb24ndCB3YW50IGl0IHRvIGp1c3QgcGVyc2lzdCBmb3JldmVyIGFuZCBub3QgZ2V0IHJlbGVhc2VkIGZvciBHQy5cbiAgICAvLyAhdGhpcy5wYXJlbnQgJiYgIXZhbHVlICYmIHRoaXMuX3RUaW1lIDwgdGhpcy5fdER1ciAmJiB0aGlzICE9PSBfZ2xvYmFsVGltZWxpbmUgJiYgX2dsb2JhbFRpbWVsaW5lLmFkZCh0aGlzKTtcblxuXG4gICAgaWYgKHRoaXMuX3BzICE9PSB2YWx1ZSkge1xuICAgICAgdGhpcy5fcHMgPSB2YWx1ZTtcblxuICAgICAgaWYgKHZhbHVlKSB7XG4gICAgICAgIHRoaXMuX3BUaW1lID0gdGhpcy5fdFRpbWUgfHwgTWF0aC5tYXgoLXRoaXMuX2RlbGF5LCB0aGlzLnJhd1RpbWUoKSk7IC8vIGlmIHRoZSBwYXVzZSBvY2N1cnMgZHVyaW5nIHRoZSBkZWxheSBwaGFzZSwgbWFrZSBzdXJlIHRoYXQncyBmYWN0b3JlZCBpbiB3aGVuIHJlc3VtaW5nLlxuXG4gICAgICAgIHRoaXMuX3RzID0gdGhpcy5fYWN0ID0gMDsgLy8gX3RzIGlzIHRoZSBmdW5jdGlvbmFsIHRpbWVTY2FsZSwgc28gYSBwYXVzZWQgdHdlZW4gd291bGQgZWZmZWN0aXZlbHkgaGF2ZSBhIHRpbWVTY2FsZSBvZiAwLiBXZSByZWNvcmQgdGhlIFwicmVhbFwiIHRpbWVTY2FsZSBhcyBfcnRzIChyZWNvcmRlZCB0aW1lIHNjYWxlKVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgX3dha2UoKTtcblxuICAgICAgICB0aGlzLl90cyA9IHRoaXMuX3J0czsgLy9vbmx5IGRlZmVyIHRvIF9wVGltZSAocGF1c2VUaW1lKSBpZiB0VGltZSBpcyB6ZXJvLiBSZW1lbWJlciwgc29tZW9uZSBjb3VsZCBwYXVzZSgpIGFuIGFuaW1hdGlvbiwgdGhlbiBzY3J1YiB0aGUgcGxheWhlYWQgYW5kIHJlc3VtZSgpLiBJZiB0aGUgcGFyZW50IGRvZXNuJ3QgaGF2ZSBzbW9vdGhDaGlsZFRpbWluZywgd2UgcmVuZGVyIGF0IHRoZSByYXdUaW1lKCkgYmVjYXVzZSB0aGUgc3RhcnRUaW1lIHdvbid0IGdldCB1cGRhdGVkLlxuICAgICAgICAvLyBBdCBwcm9ncmVzcz09PTEsIG51ZGdlIF90VGltZSBzbyB0aGUgcmVzdW1lIHJlbmRlciBydW5zIChhdXRvUmVtb3ZlQ2hpbGRyZW4gLyBwcm9ncmVzcygxKS5wYXVzZSgpLnBsYXkoKSkuIERvbid0IHN1cHByZXNzIGlmIGEgbmV2ZXItcmVuZGVyZWQgemVyby1kdXJhdGlvbiBjaGlsZCAoZS5nLiBkZWxheWVkQ2FsbCgwKSBzY2hlZHVsZWQgd2hpbGUgaWRsZSkgc2l0cyBvbiB0aGUgcGxheWhlYWQgXHUyMDE0IHN1cHByZXNzIHdvdWxkIGNvbXBsZXRlIGl0IHNpbGVudGx5IGFuZCBpdCB3b3VsZCBuZXZlciBmaXJlLlxuXG4gICAgICAgIHZhciB0VGltZSA9IHRoaXMucGFyZW50ICYmICF0aGlzLnBhcmVudC5zbW9vdGhDaGlsZFRpbWluZyA/IHRoaXMucmF3VGltZSgpIDogdGhpcy5fdFRpbWUgfHwgdGhpcy5fcFRpbWUsXG4gICAgICAgICAgICBzdXBwcmVzcyA9IHRoaXMucHJvZ3Jlc3MoKSA9PT0gMSAmJiBNYXRoLmFicyh0aGlzLl96VGltZSkgIT09IF90aW55TnVtLFxuICAgICAgICAgICAgY2hpbGQ7XG5cbiAgICAgICAgaWYgKHN1cHByZXNzKSB7XG4gICAgICAgICAgdGhpcy5fdFRpbWUgLT0gX3RpbnlOdW07XG4gICAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgICAgICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgICAgICAgaWYgKCFjaGlsZC5fZHVyICYmIGNoaWxkLl96VGltZSA8IDAgJiYgY2hpbGQuX3RzICYmIGNoaWxkLl9zdGFydCA8PSB0VGltZSArIF90aW55TnVtKSB7XG4gICAgICAgICAgICAgIHN1cHByZXNzID0gZmFsc2U7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMudG90YWxUaW1lKHRUaW1lLCBzdXBwcmVzcyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvLnN0YXJ0VGltZSA9IGZ1bmN0aW9uIHN0YXJ0VGltZSh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLl9zdGFydCA9IF9yb3VuZFByZWNpc2UodmFsdWUpO1xuICAgICAgdmFyIHBhcmVudCA9IHRoaXMucGFyZW50IHx8IHRoaXMuX2RwO1xuICAgICAgcGFyZW50ICYmIChwYXJlbnQuX3NvcnQgfHwgIXRoaXMucGFyZW50KSAmJiBfYWRkVG9UaW1lbGluZShwYXJlbnQsIHRoaXMsIHRoaXMuX3N0YXJ0IC0gdGhpcy5fZGVsYXkpO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3N0YXJ0O1xuICB9O1xuXG4gIF9wcm90by5lbmRUaW1lID0gZnVuY3Rpb24gZW5kVGltZShpbmNsdWRlUmVwZWF0cykge1xuICAgIHJldHVybiB0aGlzLl9zdGFydCArIChfaXNOb3RGYWxzZShpbmNsdWRlUmVwZWF0cykgPyB0aGlzLnRvdGFsRHVyYXRpb24oKSA6IHRoaXMuZHVyYXRpb24oKSkgLyBNYXRoLmFicyh0aGlzLl90cyB8fCAxKTtcbiAgfTtcblxuICBfcHJvdG8ucmF3VGltZSA9IGZ1bmN0aW9uIHJhd1RpbWUod3JhcFJlcGVhdHMpIHtcbiAgICB2YXIgcGFyZW50ID0gdGhpcy5wYXJlbnQgfHwgdGhpcy5fZHA7IC8vIF9kcCA9IGRldGFjaGVkIHBhcmVudFxuXG4gICAgcmV0dXJuICFwYXJlbnQgPyB0aGlzLl90VGltZSA6IHdyYXBSZXBlYXRzICYmICghdGhpcy5fdHMgfHwgdGhpcy5fcmVwZWF0ICYmIHRoaXMuX3RpbWUgJiYgdGhpcy50b3RhbFByb2dyZXNzKCkgPCAxKSA/IHRoaXMuX3RUaW1lICUgKHRoaXMuX2R1ciArIHRoaXMuX3JEZWxheSkgOiAhdGhpcy5fdHMgPyB0aGlzLl90VGltZSA6IF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lKHBhcmVudC5yYXdUaW1lKHdyYXBSZXBlYXRzKSwgdGhpcyk7XG4gIH07XG5cbiAgX3Byb3RvLnJldmVydCA9IGZ1bmN0aW9uIHJldmVydChjb25maWcpIHtcbiAgICBpZiAoY29uZmlnID09PSB2b2lkIDApIHtcbiAgICAgIGNvbmZpZyA9IF9yZXZlcnRDb25maWc7XG4gICAgfVxuXG4gICAgdmFyIHByZXZJc1JldmVydGluZyA9IF9yZXZlcnRpbmc7XG4gICAgX3JldmVydGluZyA9IGNvbmZpZztcblxuICAgIGlmIChfaXNSZXZlcnRXb3J0aHkodGhpcykpIHtcbiAgICAgIHRoaXMudGltZWxpbmUgJiYgdGhpcy50aW1lbGluZS5yZXZlcnQoY29uZmlnKTtcbiAgICAgIHRoaXMudG90YWxUaW1lKC0wLjAxLCBjb25maWcuc3VwcHJlc3NFdmVudHMpO1xuICAgIH1cblxuICAgIHRoaXMuZGF0YSAhPT0gXCJuZXN0ZWRcIiAmJiBjb25maWcua2lsbCAhPT0gZmFsc2UgJiYgdGhpcy5raWxsKCk7XG4gICAgX3JldmVydGluZyA9IHByZXZJc1JldmVydGluZztcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8uZ2xvYmFsVGltZSA9IGZ1bmN0aW9uIGdsb2JhbFRpbWUocmF3VGltZSkge1xuICAgIHZhciBhbmltYXRpb24gPSB0aGlzLFxuICAgICAgICB0aW1lID0gYXJndW1lbnRzLmxlbmd0aCA/IHJhd1RpbWUgOiBhbmltYXRpb24ucmF3VGltZSgpO1xuXG4gICAgd2hpbGUgKGFuaW1hdGlvbikge1xuICAgICAgdGltZSA9IGFuaW1hdGlvbi5fc3RhcnQgKyB0aW1lIC8gKE1hdGguYWJzKGFuaW1hdGlvbi5fdHMpIHx8IDEpO1xuICAgICAgYW5pbWF0aW9uID0gYW5pbWF0aW9uLl9kcDtcbiAgICB9XG5cbiAgICByZXR1cm4gIXRoaXMucGFyZW50ICYmIHRoaXMuX3NhdCA/IHRoaXMuX3NhdC5nbG9iYWxUaW1lKHJhd1RpbWUpIDogdGltZTsgLy8gdGhlIF9zdGFydEF0IHR3ZWVucyBmb3IgLmZyb21UbygpIGFuZCAuZnJvbSgpIHRoYXQgaGF2ZSBpbW1lZGlhdGVSZW5kZXIgc2hvdWxkIGFsd2F5cyBiZSBGSVJTVCBpbiB0aGUgdGltZWxpbmUgKGltcG9ydGFudCBmb3IgY29udGV4dC5yZXZlcnQoKSkuIFwiX3NhdFwiIHN0YW5kcyBmb3IgX3N0YXJ0QXRUd2VlbiwgcmVmZXJyaW5nIHRvIHRoZSBwYXJlbnQgdHdlZW4gdGhhdCBjcmVhdGVkIHRoZSBfc3RhcnRBdC4gV2UgbXVzdCBkaXNjZXJuIGlmIHRoYXQgdHdlZW4gaGFkIGltbWVkaWF0ZVJlbmRlciBzbyB0aGF0IHdlIGNhbiBrbm93IHdoZXRoZXIgb3Igbm90IHRvIHByaW9yaXRpemUgaXQgaW4gcmV2ZXJ0KCkuXG4gIH07XG5cbiAgX3Byb3RvLnJlcGVhdCA9IGZ1bmN0aW9uIHJlcGVhdCh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLl9yZXBlYXQgPSB2YWx1ZSA9PT0gSW5maW5pdHkgPyAtMiA6IHZhbHVlO1xuICAgICAgcmV0dXJuIF9vblVwZGF0ZVRvdGFsRHVyYXRpb24odGhpcyk7XG4gICAgfVxuXG4gICAgcmV0dXJuIHRoaXMuX3JlcGVhdCA9PT0gLTIgPyBJbmZpbml0eSA6IHRoaXMuX3JlcGVhdDtcbiAgfTtcblxuICBfcHJvdG8ucmVwZWF0RGVsYXkgPSBmdW5jdGlvbiByZXBlYXREZWxheSh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICB2YXIgdGltZSA9IHRoaXMuX3RpbWU7XG4gICAgICB0aGlzLl9yRGVsYXkgPSB2YWx1ZTtcblxuICAgICAgX29uVXBkYXRlVG90YWxEdXJhdGlvbih0aGlzKTtcblxuICAgICAgcmV0dXJuIHRpbWUgPyB0aGlzLnRpbWUodGltZSkgOiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9yRGVsYXk7XG4gIH07XG5cbiAgX3Byb3RvLnlveW8gPSBmdW5jdGlvbiB5b3lvKHZhbHVlKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuX3lveW8gPSB2YWx1ZTtcbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl95b3lvO1xuICB9O1xuXG4gIF9wcm90by5zZWVrID0gZnVuY3Rpb24gc2Vlayhwb3NpdGlvbiwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICByZXR1cm4gdGhpcy50b3RhbFRpbWUoX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pLCBfaXNOb3RGYWxzZShzdXBwcmVzc0V2ZW50cykpO1xuICB9O1xuXG4gIF9wcm90by5yZXN0YXJ0ID0gZnVuY3Rpb24gcmVzdGFydChpbmNsdWRlRGVsYXksIHN1cHByZXNzRXZlbnRzKSB7XG4gICAgdGhpcy5wbGF5KCkudG90YWxUaW1lKGluY2x1ZGVEZWxheSA/IC10aGlzLl9kZWxheSA6IDAsIF9pc05vdEZhbHNlKHN1cHByZXNzRXZlbnRzKSk7XG4gICAgdGhpcy5fZHVyIHx8ICh0aGlzLl96VGltZSA9IC1fdGlueU51bSk7IC8vIGVuc3VyZXMgb25Db21wbGV0ZSBmaXJlcyBvbiBhIHplcm8tZHVyYXRpb24gYW5pbWF0aW9uIHRoYXQgZ2V0cyByZXN0YXJ0ZWQuXG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8ucGxheSA9IGZ1bmN0aW9uIHBsYXkoZnJvbSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBmcm9tICE9IG51bGwgJiYgdGhpcy5zZWVrKGZyb20sIHN1cHByZXNzRXZlbnRzKTtcbiAgICByZXR1cm4gdGhpcy5yZXZlcnNlZChmYWxzZSkucGF1c2VkKGZhbHNlKTtcbiAgfTtcblxuICBfcHJvdG8ucmV2ZXJzZSA9IGZ1bmN0aW9uIHJldmVyc2UoZnJvbSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBmcm9tICE9IG51bGwgJiYgdGhpcy5zZWVrKGZyb20gfHwgdGhpcy50b3RhbER1cmF0aW9uKCksIHN1cHByZXNzRXZlbnRzKTtcbiAgICByZXR1cm4gdGhpcy5yZXZlcnNlZCh0cnVlKS5wYXVzZWQoZmFsc2UpO1xuICB9O1xuXG4gIF9wcm90by5wYXVzZSA9IGZ1bmN0aW9uIHBhdXNlKGF0VGltZSwgc3VwcHJlc3NFdmVudHMpIHtcbiAgICBhdFRpbWUgIT0gbnVsbCAmJiB0aGlzLnNlZWsoYXRUaW1lLCBzdXBwcmVzc0V2ZW50cyk7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkKHRydWUpO1xuICB9O1xuXG4gIF9wcm90by5yZXN1bWUgPSBmdW5jdGlvbiByZXN1bWUoKSB7XG4gICAgcmV0dXJuIHRoaXMucGF1c2VkKGZhbHNlKTtcbiAgfTtcblxuICBfcHJvdG8ucmV2ZXJzZWQgPSBmdW5jdGlvbiByZXZlcnNlZCh2YWx1ZSkge1xuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICAhIXZhbHVlICE9PSB0aGlzLnJldmVyc2VkKCkgJiYgdGhpcy50aW1lU2NhbGUoLXRoaXMuX3J0cyB8fCAodmFsdWUgPyAtX3RpbnlOdW0gOiAwKSk7IC8vIGluIGNhc2UgdGltZVNjYWxlIGlzIHplcm8sIHJldmVyc2luZyB3b3VsZCBoYXZlIG5vIGVmZmVjdCBzbyB3ZSB1c2UgX3RpbnlOdW0uXG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzLl9ydHMgPCAwO1xuICB9O1xuXG4gIF9wcm90by5pbnZhbGlkYXRlID0gZnVuY3Rpb24gaW52YWxpZGF0ZSgpIHtcbiAgICB0aGlzLl9pbml0dGVkID0gdGhpcy5fYWN0ID0gMDtcbiAgICB0aGlzLl96VGltZSA9IC1fdGlueU51bTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8uaXNBY3RpdmUgPSBmdW5jdGlvbiBpc0FjdGl2ZSgpIHtcbiAgICB2YXIgcGFyZW50ID0gdGhpcy5wYXJlbnQgfHwgdGhpcy5fZHAsXG4gICAgICAgIHN0YXJ0ID0gdGhpcy5fc3RhcnQsXG4gICAgICAgIHJhd1RpbWU7XG4gICAgcmV0dXJuICEhKCFwYXJlbnQgfHwgdGhpcy5fdHMgJiYgdGhpcy5faW5pdHRlZCAmJiBwYXJlbnQuaXNBY3RpdmUoKSAmJiAocmF3VGltZSA9IHBhcmVudC5yYXdUaW1lKHRydWUpKSA+PSBzdGFydCAmJiByYXdUaW1lIDwgdGhpcy5lbmRUaW1lKHRydWUpIC0gX3RpbnlOdW0pO1xuICB9O1xuXG4gIF9wcm90by5ldmVudENhbGxiYWNrID0gZnVuY3Rpb24gZXZlbnRDYWxsYmFjayh0eXBlLCBjYWxsYmFjaywgcGFyYW1zKSB7XG4gICAgdmFyIHZhcnMgPSB0aGlzLnZhcnM7XG5cbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCA+IDEpIHtcbiAgICAgIGlmICghY2FsbGJhY2spIHtcbiAgICAgICAgZGVsZXRlIHZhcnNbdHlwZV07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2YXJzW3R5cGVdID0gY2FsbGJhY2s7XG4gICAgICAgIHBhcmFtcyAmJiAodmFyc1t0eXBlICsgXCJQYXJhbXNcIl0gPSBwYXJhbXMpO1xuICAgICAgICB0eXBlID09PSBcIm9uVXBkYXRlXCIgJiYgKHRoaXMuX29uVXBkYXRlID0gY2FsbGJhY2spO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gdGhpcztcbiAgICB9XG5cbiAgICByZXR1cm4gdmFyc1t0eXBlXTtcbiAgfTtcblxuICBfcHJvdG8udGhlbiA9IGZ1bmN0aW9uIHRoZW4ob25GdWxmaWxsZWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXMsXG4gICAgICAgIHByZXZQcm9tID0gc2VsZi5fcHJvbTtcbiAgICByZXR1cm4gbmV3IFByb21pc2UoZnVuY3Rpb24gKHJlc29sdmUpIHtcbiAgICAgIHZhciBmID0gX2lzRnVuY3Rpb24ob25GdWxmaWxsZWQpID8gb25GdWxmaWxsZWQgOiBfcGFzc1Rocm91Z2gsXG4gICAgICAgICAgX3Jlc29sdmUgPSBmdW5jdGlvbiBfcmVzb2x2ZSgpIHtcbiAgICAgICAgdmFyIF90aGVuID0gc2VsZi50aGVuO1xuICAgICAgICBzZWxmLnRoZW4gPSBudWxsOyAvLyB0ZW1wb3JhcmlseSBudWxsIHRoZSB0aGVuKCkgbWV0aG9kIHRvIGF2b2lkIGFuIGluZmluaXRlIGxvb3AgKHNlZSBodHRwczovL2dpdGh1Yi5jb20vZ3JlZW5zb2NrL0dTQVAvaXNzdWVzLzMyMilcblxuICAgICAgICBwcmV2UHJvbSAmJiBwcmV2UHJvbSgpO1xuICAgICAgICBfaXNGdW5jdGlvbihmKSAmJiAoZiA9IGYoc2VsZikpICYmIChmLnRoZW4gfHwgZiA9PT0gc2VsZikgJiYgKHNlbGYudGhlbiA9IF90aGVuKTtcbiAgICAgICAgcmVzb2x2ZShmKTtcbiAgICAgICAgc2VsZi50aGVuID0gX3RoZW47XG4gICAgICB9O1xuXG4gICAgICBpZiAoc2VsZi5faW5pdHRlZCAmJiBzZWxmLnRvdGFsUHJvZ3Jlc3MoKSA9PT0gMSAmJiBzZWxmLl90cyA+PSAwIHx8ICFzZWxmLl90VGltZSAmJiBzZWxmLl90cyA8IDApIHtcbiAgICAgICAgX3Jlc29sdmUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuX3Byb20gPSBfcmVzb2x2ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfTtcblxuICBfcHJvdG8ua2lsbCA9IGZ1bmN0aW9uIGtpbGwoKSB7XG4gICAgX2ludGVycnVwdCh0aGlzKTtcbiAgfTtcblxuICByZXR1cm4gQW5pbWF0aW9uO1xufSgpO1xuXG5fc2V0RGVmYXVsdHMoQW5pbWF0aW9uLnByb3RvdHlwZSwge1xuICBfdGltZTogMCxcbiAgX3N0YXJ0OiAwLFxuICBfZW5kOiAwLFxuICBfdFRpbWU6IDAsXG4gIF90RHVyOiAwLFxuICBfZGlydHk6IDAsXG4gIF9yZXBlYXQ6IDAsXG4gIF95b3lvOiBmYWxzZSxcbiAgcGFyZW50OiBudWxsLFxuICBfaW5pdHRlZDogZmFsc2UsXG4gIF9yRGVsYXk6IDAsXG4gIF90czogMSxcbiAgX2RwOiAwLFxuICByYXRpbzogMCxcbiAgX3pUaW1lOiAtX3RpbnlOdW0sXG4gIF9wcm9tOiAwLFxuICBfcHM6IGZhbHNlLFxuICBfcnRzOiAxXG59KTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBUSU1FTElORVxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cblxuZXhwb3J0IHZhciBUaW1lbGluZSA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoX0FuaW1hdGlvbikge1xuICBfaW5oZXJpdHNMb29zZShUaW1lbGluZSwgX0FuaW1hdGlvbik7XG5cbiAgZnVuY3Rpb24gVGltZWxpbmUodmFycywgcG9zaXRpb24pIHtcbiAgICB2YXIgX3RoaXM7XG5cbiAgICBpZiAodmFycyA9PT0gdm9pZCAwKSB7XG4gICAgICB2YXJzID0ge307XG4gICAgfVxuXG4gICAgX3RoaXMgPSBfQW5pbWF0aW9uLmNhbGwodGhpcywgdmFycykgfHwgdGhpcztcbiAgICBfdGhpcy5sYWJlbHMgPSB7fTtcbiAgICBfdGhpcy5zbW9vdGhDaGlsZFRpbWluZyA9ICEhdmFycy5zbW9vdGhDaGlsZFRpbWluZztcbiAgICBfdGhpcy5hdXRvUmVtb3ZlQ2hpbGRyZW4gPSAhIXZhcnMuYXV0b1JlbW92ZUNoaWxkcmVuO1xuICAgIF90aGlzLl9zb3J0ID0gX2lzTm90RmFsc2UodmFycy5zb3J0Q2hpbGRyZW4pO1xuICAgIF9nbG9iYWxUaW1lbGluZSAmJiBfYWRkVG9UaW1lbGluZSh2YXJzLnBhcmVudCB8fCBfZ2xvYmFsVGltZWxpbmUsIF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMpLCBwb3NpdGlvbik7XG4gICAgdmFycy5yZXZlcnNlZCAmJiBfdGhpcy5yZXZlcnNlKCk7XG4gICAgdmFycy5wYXVzZWQgJiYgX3RoaXMucGF1c2VkKHRydWUpO1xuICAgIHZhcnMuc2Nyb2xsVHJpZ2dlciAmJiBfc2Nyb2xsVHJpZ2dlcihfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzKSwgdmFycy5zY3JvbGxUcmlnZ2VyKTtcbiAgICByZXR1cm4gX3RoaXM7XG4gIH1cblxuICB2YXIgX3Byb3RvMiA9IFRpbWVsaW5lLnByb3RvdHlwZTtcblxuICBfcHJvdG8yLnRvID0gZnVuY3Rpb24gdG8odGFyZ2V0cywgdmFycywgcG9zaXRpb24pIHtcbiAgICBfY3JlYXRlVHdlZW5UeXBlKDAsIGFyZ3VtZW50cywgdGhpcyk7XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmZyb20gPSBmdW5jdGlvbiBmcm9tKHRhcmdldHMsIHZhcnMsIHBvc2l0aW9uKSB7XG4gICAgX2NyZWF0ZVR3ZWVuVHlwZSgxLCBhcmd1bWVudHMsIHRoaXMpO1xuXG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5mcm9tVG8gPSBmdW5jdGlvbiBmcm9tVG8odGFyZ2V0cywgZnJvbVZhcnMsIHRvVmFycywgcG9zaXRpb24pIHtcbiAgICBfY3JlYXRlVHdlZW5UeXBlKDIsIGFyZ3VtZW50cywgdGhpcyk7XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLnNldCA9IGZ1bmN0aW9uIHNldCh0YXJnZXRzLCB2YXJzLCBwb3NpdGlvbikge1xuICAgIHZhcnMuZHVyYXRpb24gPSAwO1xuICAgIHZhcnMucGFyZW50ID0gdGhpcztcbiAgICBfaW5oZXJpdERlZmF1bHRzKHZhcnMpLnJlcGVhdERlbGF5IHx8ICh2YXJzLnJlcGVhdCA9IDApO1xuICAgIHZhcnMuaW1tZWRpYXRlUmVuZGVyID0gISF2YXJzLmltbWVkaWF0ZVJlbmRlcjtcbiAgICBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pLCAxKTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmNhbGwgPSBmdW5jdGlvbiBjYWxsKGNhbGxiYWNrLCBwYXJhbXMsIHBvc2l0aW9uKSB7XG4gICAgcmV0dXJuIF9hZGRUb1RpbWVsaW5lKHRoaXMsIFR3ZWVuLmRlbGF5ZWRDYWxsKDAsIGNhbGxiYWNrLCBwYXJhbXMpLCBwb3NpdGlvbik7XG4gIH0gLy9PTkxZIGZvciBiYWNrd2FyZCBjb21wYXRpYmlsaXR5ISBNYXliZSBkZWxldGU/XG4gIDtcblxuICBfcHJvdG8yLnN0YWdnZXJUbyA9IGZ1bmN0aW9uIHN0YWdnZXJUbyh0YXJnZXRzLCBkdXJhdGlvbiwgdmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpIHtcbiAgICB2YXJzLmR1cmF0aW9uID0gZHVyYXRpb247XG4gICAgdmFycy5zdGFnZ2VyID0gdmFycy5zdGFnZ2VyIHx8IHN0YWdnZXI7XG4gICAgdmFycy5vbkNvbXBsZXRlID0gb25Db21wbGV0ZUFsbDtcbiAgICB2YXJzLm9uQ29tcGxldGVQYXJhbXMgPSBvbkNvbXBsZXRlQWxsUGFyYW1zO1xuICAgIHZhcnMucGFyZW50ID0gdGhpcztcbiAgICBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pKTtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLnN0YWdnZXJGcm9tID0gZnVuY3Rpb24gc3RhZ2dlckZyb20odGFyZ2V0cywgZHVyYXRpb24sIHZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKSB7XG4gICAgdmFycy5ydW5CYWNrd2FyZHMgPSAxO1xuICAgIF9pbmhlcml0RGVmYXVsdHModmFycykuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UodmFycy5pbW1lZGlhdGVSZW5kZXIpO1xuICAgIHJldHVybiB0aGlzLnN0YWdnZXJUbyh0YXJnZXRzLCBkdXJhdGlvbiwgdmFycywgc3RhZ2dlciwgcG9zaXRpb24sIG9uQ29tcGxldGVBbGwsIG9uQ29tcGxldGVBbGxQYXJhbXMpO1xuICB9O1xuXG4gIF9wcm90bzIuc3RhZ2dlckZyb21UbyA9IGZ1bmN0aW9uIHN0YWdnZXJGcm9tVG8odGFyZ2V0cywgZHVyYXRpb24sIGZyb21WYXJzLCB0b1ZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKSB7XG4gICAgdG9WYXJzLnN0YXJ0QXQgPSBmcm9tVmFycztcbiAgICBfaW5oZXJpdERlZmF1bHRzKHRvVmFycykuaW1tZWRpYXRlUmVuZGVyID0gX2lzTm90RmFsc2UodG9WYXJzLmltbWVkaWF0ZVJlbmRlcik7XG4gICAgcmV0dXJuIHRoaXMuc3RhZ2dlclRvKHRhcmdldHMsIGR1cmF0aW9uLCB0b1ZhcnMsIHN0YWdnZXIsIHBvc2l0aW9uLCBvbkNvbXBsZXRlQWxsLCBvbkNvbXBsZXRlQWxsUGFyYW1zKTtcbiAgfTtcblxuICBfcHJvdG8yLnJlbmRlciA9IGZ1bmN0aW9uIHJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSkge1xuICAgIHZhciBwcmV2VGltZSA9IHRoaXMuX3RpbWUsXG4gICAgICAgIHREdXIgPSB0aGlzLl9kaXJ0eSA/IHRoaXMudG90YWxEdXJhdGlvbigpIDogdGhpcy5fdER1cixcbiAgICAgICAgZHVyID0gdGhpcy5fZHVyLFxuICAgICAgICB0VGltZSA9IHRvdGFsVGltZSA8PSAwID8gMCA6IF9yb3VuZFByZWNpc2UodG90YWxUaW1lKSxcbiAgICAgICAgLy8gaWYgYSBwYXVzZWQgdGltZWxpbmUgaXMgcmVzdW1lZCAob3IgaXRzIF9zdGFydCBpcyB1cGRhdGVkIGZvciBhbm90aGVyIHJlYXNvbi4uLndoaWNoIHJvdW5kcyBpdCksIHRoYXQgY291bGQgcmVzdWx0IGluIHRoZSBwbGF5aGVhZCBzaGlmdGluZyBhICoqdGlueSoqIGFtb3VudCBhbmQgYSB6ZXJvLWR1cmF0aW9uIGNoaWxkIGF0IHRoYXQgc3BvdCBtYXkgZ2V0IHJlbmRlcmVkIGF0IGEgZGlmZmVyZW50IHJhdGlvLCBsaWtlIGl0cyB0b3RhbFRpbWUgaW4gcmVuZGVyKCkgbWF5IGJlIDFlLTE3IGluc3RlYWQgb2YgMCwgZm9yIGV4YW1wbGUuXG4gICAgY3Jvc3NpbmdTdGFydCA9IHRoaXMuX3pUaW1lIDwgMCAhPT0gdG90YWxUaW1lIDwgMCAmJiAodGhpcy5faW5pdHRlZCB8fCAhZHVyKSxcbiAgICAgICAgdGltZSxcbiAgICAgICAgY2hpbGQsXG4gICAgICAgIG5leHQsXG4gICAgICAgIGl0ZXJhdGlvbixcbiAgICAgICAgY3ljbGVEdXJhdGlvbixcbiAgICAgICAgcHJldlBhdXNlZCxcbiAgICAgICAgcGF1c2VUd2VlbixcbiAgICAgICAgdGltZVNjYWxlLFxuICAgICAgICBwcmV2U3RhcnQsXG4gICAgICAgIHByZXZJdGVyYXRpb24sXG4gICAgICAgIHlveW8sXG4gICAgICAgIGlzWW95bztcbiAgICB0aGlzICE9PSBfZ2xvYmFsVGltZWxpbmUgJiYgdFRpbWUgPiB0RHVyICYmIHRvdGFsVGltZSA+PSAwICYmICh0VGltZSA9IHREdXIpO1xuXG4gICAgaWYgKHRUaW1lICE9PSB0aGlzLl90VGltZSB8fCBmb3JjZSB8fCBjcm9zc2luZ1N0YXJ0KSB7XG4gICAgICBpZiAocHJldlRpbWUgIT09IHRoaXMuX3RpbWUgJiYgZHVyKSB7XG4gICAgICAgIC8vaWYgdG90YWxEdXJhdGlvbigpIGZpbmRzIGEgY2hpbGQgd2l0aCBhIG5lZ2F0aXZlIHN0YXJ0VGltZSBhbmQgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSwgdGhpbmdzIGdldCBzaGlmdGVkIGFyb3VuZCBpbnRlcm5hbGx5IHNvIHdlIG5lZWQgdG8gYWRqdXN0IHRoZSB0aW1lIGFjY29yZGluZ2x5LiBGb3IgZXhhbXBsZSwgaWYgYSB0d2VlbiBzdGFydHMgYXQgLTMwIHdlIG11c3Qgc2hpZnQgRVZFUllUSElORyBmb3J3YXJkIDMwIHNlY29uZHMgYW5kIG1vdmUgdGhpcyB0aW1lbGluZSdzIHN0YXJ0VGltZSBiYWNrd2FyZCBieSAzMCBzZWNvbmRzIHNvIHRoYXQgdGhpbmdzIGFsaWduIHdpdGggdGhlIHBsYXloZWFkIChubyBqdW1wKS5cbiAgICAgICAgdFRpbWUgKz0gdGhpcy5fdGltZSAtIHByZXZUaW1lO1xuICAgICAgICB0b3RhbFRpbWUgKz0gdGhpcy5fdGltZSAtIHByZXZUaW1lO1xuICAgICAgfVxuXG4gICAgICB0aW1lID0gdFRpbWU7XG4gICAgICBwcmV2U3RhcnQgPSB0aGlzLl9zdGFydDtcbiAgICAgIHRpbWVTY2FsZSA9IHRoaXMuX3RzO1xuICAgICAgcHJldlBhdXNlZCA9ICF0aW1lU2NhbGU7XG5cbiAgICAgIGlmIChjcm9zc2luZ1N0YXJ0KSB7XG4gICAgICAgIGR1ciB8fCAocHJldlRpbWUgPSB0aGlzLl96VGltZSk7IC8vd2hlbiB0aGUgcGxheWhlYWQgYXJyaXZlcyBhdCBFWEFDVExZIHRpbWUgMCAocmlnaHQgb24gdG9wKSBvZiBhIHplcm8tZHVyYXRpb24gdGltZWxpbmUsIHdlIG5lZWQgdG8gZGlzY2VybiBpZiBldmVudHMgYXJlIHN1cHByZXNzZWQgc28gdGhhdCB3aGVuIHRoZSBwbGF5aGVhZCBtb3ZlcyBhZ2FpbiAobmV4dCB0aW1lKSwgaXQnbGwgdHJpZ2dlciB0aGUgY2FsbGJhY2suIElmIGV2ZW50cyBhcmUgTk9UIHN1cHByZXNzZWQsIG9idmlvdXNseSB0aGUgY2FsbGJhY2sgd291bGQgYmUgdHJpZ2dlcmVkIGluIHRoaXMgcmVuZGVyLiBCYXNpY2FsbHksIHRoZSBjYWxsYmFjayBzaG91bGQgZmlyZSBlaXRoZXIgd2hlbiB0aGUgcGxheWhlYWQgQVJSSVZFUyBvciBMRUFWRVMgdGhpcyBleGFjdCBzcG90LCBub3QgYm90aC4gSW1hZ2luZSBkb2luZyBhIHRpbWVsaW5lLnNlZWsoMCkgYW5kIHRoZXJlJ3MgYSBjYWxsYmFjayB0aGF0IHNpdHMgYXQgMC4gU2luY2UgZXZlbnRzIGFyZSBzdXBwcmVzc2VkIG9uIHRoYXQgc2VlaygpIGJ5IGRlZmF1bHQsIG5vdGhpbmcgd2lsbCBmaXJlLCBidXQgd2hlbiB0aGUgcGxheWhlYWQgbW92ZXMgb2ZmIG9mIHRoYXQgcG9zaXRpb24sIHRoZSBjYWxsYmFjayBzaG91bGQgZmlyZS4gVGhpcyBiZWhhdmlvciBpcyB3aGF0IHBlb3BsZSBpbnR1aXRpdmVseSBleHBlY3QuXG5cbiAgICAgICAgKHRvdGFsVGltZSB8fCAhc3VwcHJlc3NFdmVudHMpICYmICh0aGlzLl96VGltZSA9IHRvdGFsVGltZSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9yZXBlYXQpIHtcbiAgICAgICAgLy9hZGp1c3QgdGhlIHRpbWUgZm9yIHJlcGVhdHMgYW5kIHlveW9zXG4gICAgICAgIHlveW8gPSB0aGlzLl95b3lvO1xuICAgICAgICBjeWNsZUR1cmF0aW9uID0gZHVyICsgdGhpcy5fckRlbGF5O1xuXG4gICAgICAgIGlmICh0aGlzLl9yZXBlYXQgPCAtMSAmJiB0b3RhbFRpbWUgPCAwKSB7XG4gICAgICAgICAgcmV0dXJuIHRoaXMudG90YWxUaW1lKGN5Y2xlRHVyYXRpb24gKiAxMDAgKyB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aW1lID0gX3JvdW5kUHJlY2lzZSh0VGltZSAlIGN5Y2xlRHVyYXRpb24pOyAvL3JvdW5kIHRvIGF2b2lkIGZsb2F0aW5nIHBvaW50IGVycm9ycy4gKDQgJSAwLjggc2hvdWxkIGJlIDAgYnV0IHNvbWUgYnJvd3NlcnMgcmVwb3J0IGl0IGFzIDAuNzk5OTk5OTkhKVxuXG4gICAgICAgIGlmICh0VGltZSA9PT0gdER1cikge1xuICAgICAgICAgIC8vIHRoZSB0RHVyID09PSB0VGltZSBpcyBmb3IgZWRnZSBjYXNlcyB3aGVyZSB0aGVyZSdzIGEgbGVuZ3RoeSBkZWNpbWFsIG9uIHRoZSBkdXJhdGlvbiBhbmQgaXQgbWF5IHJlYWNoIHRoZSB2ZXJ5IGVuZCBidXQgdGhlIHRpbWUgaXMgcmVuZGVyZWQgYXMgbm90LXF1aXRlLXRoZXJlIChyZW1lbWJlciwgdER1ciBpcyByb3VuZGVkIHRvIDQgZGVjaW1hbHMgd2hlcmVhcyBkdXIgaXNuJ3QpXG4gICAgICAgICAgaXRlcmF0aW9uID0gdGhpcy5fcmVwZWF0O1xuICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcHJldkl0ZXJhdGlvbiA9IF9yb3VuZFByZWNpc2UodFRpbWUgLyBjeWNsZUR1cmF0aW9uKTsgLy8gZnVsbCBkZWNpbWFsIHZlcnNpb24gb2YgaXRlcmF0aW9ucywgbm90IHRoZSBwcmV2aW91cyBpdGVyYXRpb24gKHdlJ3JlIHJldXNpbmcgcHJldkl0ZXJhdGlvbiB2YXJpYWJsZSBmb3IgZWZmaWNpZW5jeSlcblxuICAgICAgICAgIGl0ZXJhdGlvbiA9IH5+cHJldkl0ZXJhdGlvbjtcblxuICAgICAgICAgIGlmIChpdGVyYXRpb24gJiYgaXRlcmF0aW9uID09PSBwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgICAgICB0aW1lID0gZHVyO1xuICAgICAgICAgICAgaXRlcmF0aW9uLS07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGltZSA+IGR1ciAmJiAodGltZSA9IGR1cik7XG4gICAgICAgIH1cblxuICAgICAgICBwcmV2SXRlcmF0aW9uID0gX2FuaW1hdGlvbkN5Y2xlKHRoaXMuX3RUaW1lLCBjeWNsZUR1cmF0aW9uKTtcbiAgICAgICAgIXByZXZUaW1lICYmIHRoaXMuX3RUaW1lICYmIHByZXZJdGVyYXRpb24gIT09IGl0ZXJhdGlvbiAmJiB0aGlzLl90VGltZSAtIHByZXZJdGVyYXRpb24gKiBjeWNsZUR1cmF0aW9uIC0gdGhpcy5fZHVyIDw9IDAgJiYgKHByZXZJdGVyYXRpb24gPSBpdGVyYXRpb24pOyAvLyBlZGdlIGNhc2UgLSBpZiBzb21lb25lIGRvZXMgYWRkUGF1c2UoKSBhdCB0aGUgdmVyeSBiZWdpbm5pbmcgb2YgYSByZXBlYXRpbmcgdGltZWxpbmUsIHRoYXQgcGF1c2UgaXMgdGVjaG5pY2FsbHkgYXQgdGhlIHNhbWUgc3BvdCBhcyB0aGUgZW5kIHdoaWNoIGNhdXNlcyB0aGlzLl90aW1lIHRvIGdldCBzZXQgdG8gMCB3aGVuIHRoZSB0b3RhbFRpbWUgd291bGQgbm9ybWFsbHkgcGxhY2UgdGhlIHBsYXloZWFkIGF0IHRoZSBlbmQuIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMzgyMy1jbG9zaW5nLW5hdi1hbmltYXRpb24tbm90LXdvcmtpbmctb24taWUtYW5kLWlwaG9uZS02LW1heWJlLW90aGVyLW9sZGVyLWJyb3dzZXIvP3RhYj1jb21tZW50cyNjb21tZW50LTExMzAwNSBhbHNvLCB0aGlzLl90VGltZSAtIHByZXZJdGVyYXRpb24gKiBjeWNsZUR1cmF0aW9uIC0gdGhpcy5fZHVyIDw9IDAganVzdCBjaGVja3MgdG8gbWFrZSBzdXJlIGl0IHdhc24ndCBwcmV2aW91c2x5IGluIHRoZSBcInJlcGVhdERlbGF5XCIgcG9ydGlvblxuXG4gICAgICAgIGlmICh5b3lvICYmIGl0ZXJhdGlvbiAmIDEpIHtcbiAgICAgICAgICB0aW1lID0gZHVyIC0gdGltZTtcbiAgICAgICAgICBpc1lveW8gPSAxO1xuICAgICAgICB9XG4gICAgICAgIC8qXG4gICAgICAgIG1ha2Ugc3VyZSBjaGlsZHJlbiBhdCB0aGUgZW5kL2JlZ2lubmluZyBvZiB0aGUgdGltZWxpbmUgYXJlIHJlbmRlcmVkIHByb3Blcmx5LiBJZiwgZm9yIGV4YW1wbGUsXG4gICAgICAgIGEgMy1zZWNvbmQgbG9uZyB0aW1lbGluZSByZW5kZXJlZCBhdCAyLjkgc2Vjb25kcyBwcmV2aW91c2x5LCBhbmQgbm93IHJlbmRlcnMgYXQgMy4yIHNlY29uZHMgKHdoaWNoXG4gICAgICAgIHdvdWxkIGdldCB0cmFuc2xhdGVkIHRvIDIuOCBzZWNvbmRzIGlmIHRoZSB0aW1lbGluZSB5b3lvcyBvciAwLjIgc2Vjb25kcyBpZiBpdCBqdXN0IHJlcGVhdHMpLCB0aGVyZVxuICAgICAgICBjb3VsZCBiZSBhIGNhbGxiYWNrIG9yIGEgc2hvcnQgdHdlZW4gdGhhdCdzIGF0IDIuOTUgb3IgMyBzZWNvbmRzIGluIHdoaWNoIHdvdWxkbid0IHJlbmRlci4gU29cbiAgICAgICAgd2UgbmVlZCB0byBwdXNoIHRoZSB0aW1lbGluZSB0byB0aGUgZW5kIChhbmQvb3IgYmVnaW5uaW5nIGRlcGVuZGluZyBvbiBpdHMgeW95byB2YWx1ZSkuIEFsc28gd2UgbXVzdFxuICAgICAgICBlbnN1cmUgdGhhdCB6ZXJvLWR1cmF0aW9uIHR3ZWVucyBhdCB0aGUgdmVyeSBiZWdpbm5pbmcgb3IgZW5kIG9mIHRoZSBUaW1lbGluZSB3b3JrLlxuICAgICAgICAqL1xuXG5cbiAgICAgICAgaWYgKGl0ZXJhdGlvbiAhPT0gcHJldkl0ZXJhdGlvbiAmJiAhdGhpcy5fbG9jaykge1xuICAgICAgICAgIHZhciByZXdpbmRpbmcgPSB5b3lvICYmIHByZXZJdGVyYXRpb24gJiAxLFxuICAgICAgICAgICAgICBkb2VzV3JhcCA9IHJld2luZGluZyA9PT0gKHlveW8gJiYgaXRlcmF0aW9uICYgMSk7XG4gICAgICAgICAgaXRlcmF0aW9uIDwgcHJldkl0ZXJhdGlvbiAmJiAocmV3aW5kaW5nID0gIXJld2luZGluZyk7XG4gICAgICAgICAgcHJldlRpbWUgPSByZXdpbmRpbmcgPyAwIDogdFRpbWUgJSBkdXIgPyBkdXIgOiB0VGltZTsgLy8gaWYgdGhlIHBsYXloZWFkIGlzIGxhbmRpbmcgZXhhY3RseSBhdCB0aGUgZW5kIG9mIGFuIGl0ZXJhdGlvbiwgdXNlIHRoYXQgdG90YWxUaW1lIHJhdGhlciB0aGFuIG9ubHkgdGhlIGR1cmF0aW9uLCBvdGhlcndpc2UgaXQnbGwgc2tpcCB0aGUgMm5kIHJlbmRlciBzaW5jZSBpdCdzIGVmZmVjdGl2ZWx5IGF0IHRoZSBzYW1lIHRpbWUuXG5cbiAgICAgICAgICB0aGlzLl9sb2NrID0gMTtcbiAgICAgICAgICB0aGlzLnJlbmRlcihwcmV2VGltZSB8fCAoaXNZb3lvID8gMCA6IF9yb3VuZFByZWNpc2UoaXRlcmF0aW9uICogY3ljbGVEdXJhdGlvbikpLCBzdXBwcmVzc0V2ZW50cywgIWR1cikuX2xvY2sgPSAwO1xuICAgICAgICAgIHRoaXMuX3RUaW1lID0gdFRpbWU7IC8vIGlmIGEgdXNlciBnZXRzIHRoZSBpdGVyYXRpb24oKSBpbnNpZGUgdGhlIG9uUmVwZWF0LCBmb3IgZXhhbXBsZSwgaXQgc2hvdWxkIGJlIGFjY3VyYXRlLlxuXG4gICAgICAgICAgIXN1cHByZXNzRXZlbnRzICYmIHRoaXMucGFyZW50ICYmIF9jYWxsYmFjayh0aGlzLCBcIm9uUmVwZWF0XCIpO1xuXG4gICAgICAgICAgaWYgKHRoaXMudmFycy5yZXBlYXRSZWZyZXNoICYmICFpc1lveW8pIHtcbiAgICAgICAgICAgIHRoaXMuaW52YWxpZGF0ZSgpLl9sb2NrID0gMTtcbiAgICAgICAgICAgIHByZXZJdGVyYXRpb24gPSBpdGVyYXRpb247IC8vIG90aGVyd2lzZSwgdGhlIG9uU3RhcnQoKSBtYXkgZmlyZSBvbiB0aGUgMm5kIGl0ZXJhdGlvbi5cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAocHJldlRpbWUgJiYgcHJldlRpbWUgIT09IHRoaXMuX3RpbWUgfHwgcHJldlBhdXNlZCAhPT0gIXRoaXMuX3RzIHx8IHRoaXMudmFycy5vblJlcGVhdCAmJiAhdGhpcy5wYXJlbnQgJiYgIXRoaXMuX2FjdCkge1xuICAgICAgICAgICAgLy8gaWYgcHJldlRpbWUgaXMgMCBhbmQgd2UgcmVuZGVyIGF0IHRoZSB2ZXJ5IGVuZCwgX3RpbWUgd2lsbCBiZSB0aGUgZW5kLCB0aHVzIHdvbid0IG1hdGNoLiBTbyBpbiB0aGlzIGVkZ2UgY2FzZSwgcHJldlRpbWUgd29uJ3QgbWF0Y2ggX3RpbWUgYnV0IHRoYXQncyBva2F5LiBJZiBpdCBnZXRzIGtpbGxlZCBpbiB0aGUgb25SZXBlYXQsIGVqZWN0IGFzIHdlbGwuXG4gICAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBkdXIgPSB0aGlzLl9kdXI7IC8vIGluIGNhc2UgdGhlIGR1cmF0aW9uIGNoYW5nZWQgaW4gdGhlIG9uUmVwZWF0XG5cbiAgICAgICAgICB0RHVyID0gdGhpcy5fdER1cjtcblxuICAgICAgICAgIGlmIChkb2VzV3JhcCkge1xuICAgICAgICAgICAgdGhpcy5fbG9jayA9IDI7XG4gICAgICAgICAgICBwcmV2VGltZSA9IHJld2luZGluZyA/IGR1ciA6IC0wLjAwMDE7XG4gICAgICAgICAgICB0aGlzLnJlbmRlcihwcmV2VGltZSwgdHJ1ZSk7XG4gICAgICAgICAgICB0aGlzLnZhcnMucmVwZWF0UmVmcmVzaCAmJiAhaXNZb3lvICYmIHRoaXMuaW52YWxpZGF0ZSgpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuX2xvY2sgPSAwO1xuXG4gICAgICAgICAgaWYgKCF0aGlzLl90cyAmJiAhcHJldlBhdXNlZCkge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9oYXNQYXVzZSAmJiAhdGhpcy5fZm9yY2luZyAmJiB0aGlzLl9sb2NrIDwgMikge1xuICAgICAgICBwYXVzZVR3ZWVuID0gX2ZpbmROZXh0UGF1c2VUd2Vlbih0aGlzLCBfcm91bmRQcmVjaXNlKHByZXZUaW1lKSwgX3JvdW5kUHJlY2lzZSh0aW1lKSk7XG5cbiAgICAgICAgaWYgKHBhdXNlVHdlZW4pIHtcbiAgICAgICAgICB0VGltZSAtPSB0aW1lIC0gKHRpbWUgPSBwYXVzZVR3ZWVuLl9zdGFydCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTtcbiAgICAgIHRoaXMuX3RpbWUgPSB0aW1lO1xuICAgICAgdGhpcy5fYWN0ID0gISF0aW1lU2NhbGU7IC8vIGFzIGxvbmcgYXMgaXQncyBub3QgcGF1c2VkLCBmb3JjZSBpdCB0byBiZSBhY3RpdmUgc28gdGhhdCBpZiB0aGUgdXNlciByZW5kZXJzIGluZGVwZW5kZW50IG9mIHRoZSBwYXJlbnQgdGltZWxpbmUsIGl0J2xsIGJlIGZvcmNlZCB0byByZS1yZW5kZXIgb24gdGhlIG5leHQgdGljay5cblxuICAgICAgaWYgKCF0aGlzLl9pbml0dGVkKSB7XG4gICAgICAgIHRoaXMuX29uVXBkYXRlID0gdGhpcy52YXJzLm9uVXBkYXRlO1xuICAgICAgICB0aGlzLl9pbml0dGVkID0gMTtcbiAgICAgICAgdGhpcy5felRpbWUgPSB0b3RhbFRpbWU7XG4gICAgICAgIHByZXZUaW1lID0gMDsgLy8gdXBvbiBpbml0LCB0aGUgcGxheWhlYWQgc2hvdWxkIGFsd2F5cyBnbyBmb3J3YXJkOyBzb21lb25lIGNvdWxkIGludmFsaWRhdGUoKSBhIGNvbXBsZXRlZCB0aW1lbGluZSBhbmQgdGhlbiBpZiB0aGV5IHJlc3RhcnQoKSwgdGhhdCB3b3VsZCBtYWtlIGNoaWxkIHR3ZWVucyByZW5kZXIgaW4gcmV2ZXJzZSBvcmRlciB3aGljaCBjb3VsZCBsb2NrIGluIHRoZSB3cm9uZyBzdGFydGluZyB2YWx1ZXMgaWYgdGhleSBidWlsZCBvbiBlYWNoIG90aGVyLCBsaWtlIHRsLnRvKG9iaiwge3g6IDEwMH0pLnRvKG9iaiwge3g6IDB9KS5cbiAgICAgIH1cblxuICAgICAgaWYgKCFwcmV2VGltZSAmJiB0VGltZSAmJiBkdXIgJiYgIXN1cHByZXNzRXZlbnRzICYmICFwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgIF9jYWxsYmFjayh0aGlzLCBcIm9uU3RhcnRcIik7XG5cbiAgICAgICAgaWYgKHRoaXMuX3RUaW1lICE9PSB0VGltZSkge1xuICAgICAgICAgIC8vIGluIGNhc2UgdGhlIG9uU3RhcnQgdHJpZ2dlcmVkIGEgcmVuZGVyIGF0IGEgZGlmZmVyZW50IHNwb3QsIGVqZWN0LiBMaWtlIGlmIHNvbWVvbmUgZGlkIGFuaW1hdGlvbi5wYXVzZSgwLjUpIG9yIHNvbWV0aGluZyBpbnNpZGUgdGhlIG9uU3RhcnQuXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRpbWUgPj0gcHJldlRpbWUgJiYgdG90YWxUaW1lID49IDApIHtcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgICAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG5cbiAgICAgICAgICBpZiAoKGNoaWxkLl9hY3QgfHwgdGltZSA+PSBjaGlsZC5fc3RhcnQpICYmIGNoaWxkLl90cyAmJiBwYXVzZVR3ZWVuICE9PSBjaGlsZCkge1xuICAgICAgICAgICAgaWYgKGNoaWxkLnBhcmVudCAhPT0gdGhpcykge1xuICAgICAgICAgICAgICAvLyBhbiBleHRyZW1lIGVkZ2UgY2FzZSAtIHRoZSBjaGlsZCdzIHJlbmRlciBjb3VsZCBkbyBzb21ldGhpbmcgbGlrZSBraWxsKCkgdGhlIFwibmV4dFwiIG9uZSBpbiB0aGUgbGlua2VkIGxpc3QsIG9yIHJlcGFyZW50IGl0LiBJbiB0aGF0IGNhc2Ugd2UgbXVzdCByZS1pbml0aWF0ZSB0aGUgd2hvbGUgcmVuZGVyIHRvIGJlIHNhZmUuXG4gICAgICAgICAgICAgIHJldHVybiB0aGlzLnJlbmRlcih0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNoaWxkLnJlbmRlcihjaGlsZC5fdHMgPiAwID8gKHRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzIDogKGNoaWxkLl9kaXJ0eSA/IGNoaWxkLnRvdGFsRHVyYXRpb24oKSA6IGNoaWxkLl90RHVyKSArICh0aW1lIC0gY2hpbGQuX3N0YXJ0KSAqIGNoaWxkLl90cywgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcblxuICAgICAgICAgICAgaWYgKHRpbWUgIT09IHRoaXMuX3RpbWUgfHwgIXRoaXMuX3RzICYmICFwcmV2UGF1c2VkKSB7XG4gICAgICAgICAgICAgIC8vaW4gY2FzZSBhIHR3ZWVuIHBhdXNlcyBvciBzZWVrcyB0aGUgdGltZWxpbmUgd2hlbiByZW5kZXJpbmcsIGxpa2UgaW5zaWRlIG9mIGFuIG9uVXBkYXRlL29uQ29tcGxldGVcbiAgICAgICAgICAgICAgcGF1c2VUd2VlbiA9IDA7XG4gICAgICAgICAgICAgIG5leHQgJiYgKHRUaW1lICs9IHRoaXMuX3pUaW1lID0gLV90aW55TnVtKTsgLy8gaXQgZGlkbid0IGZpbmlzaCByZW5kZXJpbmcsIHNvIGZsYWcgelRpbWUgYXMgbmVnYXRpdmUgc28gdGhhdCB0aGUgbmV4dCB0aW1lIHJlbmRlcigpIGlzIGNhbGxlZCBpdCdsbCBiZSBmb3JjZWQgKHRvIHJlbmRlciBhbnkgcmVtYWluaW5nIGNoaWxkcmVuKVxuXG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGNoaWxkID0gbmV4dDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9sYXN0O1xuICAgICAgICB2YXIgYWRqdXN0ZWRUaW1lID0gdG90YWxUaW1lIDwgMCA/IHRvdGFsVGltZSA6IHRpbWU7IC8vd2hlbiB0aGUgcGxheWhlYWQgZ29lcyBiYWNrd2FyZCBiZXlvbmQgdGhlIHN0YXJ0IG9mIHRoaXMgdGltZWxpbmUsIHdlIG11c3QgcGFzcyB0aGF0IGluZm9ybWF0aW9uIGRvd24gdG8gdGhlIGNoaWxkIGFuaW1hdGlvbnMgc28gdGhhdCB6ZXJvLWR1cmF0aW9uIHR3ZWVucyBrbm93IHdoZXRoZXIgdG8gcmVuZGVyIHRoZWlyIHN0YXJ0aW5nIG9yIGVuZGluZyB2YWx1ZXMuXG5cbiAgICAgICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICAgICAgbmV4dCA9IGNoaWxkLl9wcmV2O1xuXG4gICAgICAgICAgaWYgKChjaGlsZC5fYWN0IHx8IGFkanVzdGVkVGltZSA8PSBjaGlsZC5fZW5kKSAmJiBjaGlsZC5fdHMgJiYgcGF1c2VUd2VlbiAhPT0gY2hpbGQpIHtcbiAgICAgICAgICAgIGlmIChjaGlsZC5wYXJlbnQgIT09IHRoaXMpIHtcbiAgICAgICAgICAgICAgLy8gYW4gZXh0cmVtZSBlZGdlIGNhc2UgLSB0aGUgY2hpbGQncyByZW5kZXIgY291bGQgZG8gc29tZXRoaW5nIGxpa2Uga2lsbCgpIHRoZSBcIm5leHRcIiBvbmUgaW4gdGhlIGxpbmtlZCBsaXN0LCBvciByZXBhcmVudCBpdC4gSW4gdGhhdCBjYXNlIHdlIG11c3QgcmUtaW5pdGlhdGUgdGhlIHdob2xlIHJlbmRlciB0byBiZSBzYWZlLlxuICAgICAgICAgICAgICByZXR1cm4gdGhpcy5yZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjaGlsZC5yZW5kZXIoY2hpbGQuX3RzID4gMCA/IChhZGp1c3RlZFRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzIDogKGNoaWxkLl9kaXJ0eSA/IGNoaWxkLnRvdGFsRHVyYXRpb24oKSA6IGNoaWxkLl90RHVyKSArIChhZGp1c3RlZFRpbWUgLSBjaGlsZC5fc3RhcnQpICogY2hpbGQuX3RzLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UgfHwgX3JldmVydGluZyAmJiBfaXNSZXZlcnRXb3J0aHkoY2hpbGQpKTsgLy8gaWYgcmV2ZXJ0aW5nLCB3ZSBzaG91bGQgYWx3YXlzIGZvcmNlIHJlbmRlcnMgb2YgaW5pdHRlZCB0d2VlbnMgKGJ1dCByZW1lbWJlciB0aGF0IC5mcm9tVG8oKSBvciAuZnJvbSgpIG1heSBoYXZlIGEgX3N0YXJ0QXQgYnV0IG5vdCBfaW5pdHRlZCB5ZXQpLiBJZiwgZm9yIGV4YW1wbGUsIGEgLmZyb21UbygpIHR3ZWVuIHdpdGggYSBzdGFnZ2VyICh3aGljaCBjcmVhdGVzIGFuIGludGVybmFsIHRpbWVsaW5lKSBnZXRzIHJldmVydGVkIEJFRk9SRSBzb21lIG9mIGl0cyBjaGlsZCB0d2VlbnMgcmVuZGVyIGZvciB0aGUgZmlyc3QgdGltZSwgaXQgbWF5IG5vdCBwcm9wZXJseSB0cmlnZ2VyIHRoZW0gdG8gcmV2ZXJ0LlxuXG4gICAgICAgICAgICBpZiAodGltZSAhPT0gdGhpcy5fdGltZSB8fCAhdGhpcy5fdHMgJiYgIXByZXZQYXVzZWQpIHtcbiAgICAgICAgICAgICAgLy9pbiBjYXNlIGEgdHdlZW4gcGF1c2VzIG9yIHNlZWtzIHRoZSB0aW1lbGluZSB3aGVuIHJlbmRlcmluZywgbGlrZSBpbnNpZGUgb2YgYW4gb25VcGRhdGUvb25Db21wbGV0ZVxuICAgICAgICAgICAgICBwYXVzZVR3ZWVuID0gMDtcbiAgICAgICAgICAgICAgbmV4dCAmJiAodFRpbWUgKz0gdGhpcy5felRpbWUgPSBhZGp1c3RlZFRpbWUgPyAtX3RpbnlOdW0gOiBfdGlueU51bSk7IC8vIGl0IGRpZG4ndCBmaW5pc2ggcmVuZGVyaW5nLCBzbyBhZGp1c3QgelRpbWUgc28gdGhhdCBzbyB0aGF0IHRoZSBuZXh0IHRpbWUgcmVuZGVyKCkgaXMgY2FsbGVkIGl0J2xsIGJlIGZvcmNlZCAodG8gcmVuZGVyIGFueSByZW1haW5pbmcgY2hpbGRyZW4pXG5cbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY2hpbGQgPSBuZXh0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXVzZVR3ZWVuICYmICFzdXBwcmVzc0V2ZW50cykge1xuICAgICAgICB0aGlzLnBhdXNlKCk7XG4gICAgICAgIHBhdXNlVHdlZW4ucmVuZGVyKHRpbWUgPj0gcHJldlRpbWUgPyAwIDogLV90aW55TnVtKS5felRpbWUgPSB0aW1lID49IHByZXZUaW1lID8gMSA6IC0xO1xuXG4gICAgICAgIGlmICh0aGlzLl90cykge1xuICAgICAgICAgIC8vdGhlIGNhbGxiYWNrIHJlc3VtZWQgcGxheWJhY2shIFNvIHNpbmNlIHdlIG1heSBoYXZlIGhlbGQgYmFjayB0aGUgcGxheWhlYWQgZHVlIHRvIHdoZXJlIHRoZSBwYXVzZSBpcyBwb3NpdGlvbmVkLCBnbyBhaGVhZCBhbmQganVtcCB0byB3aGVyZSBpdCdzIFNVUFBPU0VEIHRvIGJlIChpZiBubyBwYXVzZSBoYXBwZW5lZCkuXG4gICAgICAgICAgdGhpcy5fc3RhcnQgPSBwcmV2U3RhcnQ7IC8vaWYgdGhlIHBhdXNlIHdhcyBhdCBhbiBlYXJsaWVyIHRpbWUgYW5kIHRoZSB1c2VyIHJlc3VtZWQgaW4gdGhlIGNhbGxiYWNrLCBpdCBjb3VsZCByZXBvc2l0aW9uIHRoZSB0aW1lbGluZSAoY2hhbmdpbmcgaXRzIHN0YXJ0VGltZSksIHRocm93aW5nIHRoaW5ncyBvZmYgc2xpZ2h0bHksIHNvIHdlIG1ha2Ugc3VyZSB0aGUgX3N0YXJ0IGRvZXNuJ3Qgc2hpZnQuXG5cbiAgICAgICAgICBfc2V0RW5kKHRoaXMpO1xuXG4gICAgICAgICAgcmV0dXJuIHRoaXMucmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLl9vblVwZGF0ZSAmJiAhc3VwcHJlc3NFdmVudHMgJiYgX2NhbGxiYWNrKHRoaXMsIFwib25VcGRhdGVcIiwgdHJ1ZSk7XG4gICAgICBpZiAodFRpbWUgPT09IHREdXIgJiYgdGhpcy5fdFRpbWUgPj0gdGhpcy50b3RhbER1cmF0aW9uKCkgfHwgIXRUaW1lICYmIHByZXZUaW1lKSBpZiAocHJldlN0YXJ0ID09PSB0aGlzLl9zdGFydCB8fCBNYXRoLmFicyh0aW1lU2NhbGUpICE9PSBNYXRoLmFicyh0aGlzLl90cykpIGlmICghdGhpcy5fbG9jaykge1xuICAgICAgICAvLyByZW1lbWJlciwgYSBjaGlsZCdzIGNhbGxiYWNrIG1heSBhbHRlciB0aGlzIHRpbWVsaW5lJ3MgcGxheWhlYWQgb3IgdGltZVNjYWxlIHdoaWNoIGlzIHdoeSB3ZSBuZWVkIHRvIGFkZCBzb21lIG9mIHRoZXNlIGNoZWNrcy5cbiAgICAgICAgKHRvdGFsVGltZSB8fCAhZHVyKSAmJiAodFRpbWUgPT09IHREdXIgJiYgdGhpcy5fdHMgPiAwIHx8ICF0VGltZSAmJiB0aGlzLl90cyA8IDApICYmIF9yZW1vdmVGcm9tUGFyZW50KHRoaXMsIDEpOyAvLyBkb24ndCByZW1vdmUgaWYgdGhlIHRpbWVsaW5lIGlzIHJldmVyc2VkIGFuZCB0aGUgcGxheWhlYWQgaXNuJ3QgYXQgMCwgb3RoZXJ3aXNlIHRsLnByb2dyZXNzKDEpLnJldmVyc2UoKSB3b24ndCB3b3JrLiBPbmx5IHJlbW92ZSBpZiB0aGUgcGxheWhlYWQgaXMgYXQgdGhlIGVuZCBhbmQgdGltZVNjYWxlIGlzIHBvc2l0aXZlLCBvciBpZiB0aGUgcGxheWhlYWQgaXMgYXQgMCBhbmQgdGhlIHRpbWVTY2FsZSBpcyBuZWdhdGl2ZS5cblxuICAgICAgICBpZiAoIXN1cHByZXNzRXZlbnRzICYmICEodG90YWxUaW1lIDwgMCAmJiAhcHJldlRpbWUpICYmICh0VGltZSB8fCBwcmV2VGltZSB8fCAhdER1cikpIHtcbiAgICAgICAgICBfY2FsbGJhY2sodGhpcywgdFRpbWUgPT09IHREdXIgJiYgdG90YWxUaW1lID49IDAgPyBcIm9uQ29tcGxldGVcIiA6IFwib25SZXZlcnNlQ29tcGxldGVcIiwgdHJ1ZSk7XG5cbiAgICAgICAgICB0aGlzLl9wcm9tICYmICEodFRpbWUgPCB0RHVyICYmIHRoaXMudGltZVNjYWxlKCkgPiAwKSAmJiB0aGlzLl9wcm9tKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmFkZCA9IGZ1bmN0aW9uIGFkZChjaGlsZCwgcG9zaXRpb24pIHtcbiAgICB2YXIgX3RoaXMyID0gdGhpcztcblxuICAgIF9pc051bWJlcihwb3NpdGlvbikgfHwgKHBvc2l0aW9uID0gX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24sIGNoaWxkKSk7XG5cbiAgICBpZiAoIShjaGlsZCBpbnN0YW5jZW9mIEFuaW1hdGlvbikpIHtcbiAgICAgIGlmIChfaXNBcnJheShjaGlsZCkpIHtcbiAgICAgICAgY2hpbGQuZm9yRWFjaChmdW5jdGlvbiAob2JqKSB7XG4gICAgICAgICAgcmV0dXJuIF90aGlzMi5hZGQob2JqLCBwb3NpdGlvbik7XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgIH1cblxuICAgICAgaWYgKF9pc1N0cmluZyhjaGlsZCkpIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYWRkTGFiZWwoY2hpbGQsIHBvc2l0aW9uKTtcbiAgICAgIH1cblxuICAgICAgaWYgKF9pc0Z1bmN0aW9uKGNoaWxkKSkge1xuICAgICAgICBjaGlsZCA9IFR3ZWVuLmRlbGF5ZWRDYWxsKDAsIGNoaWxkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzICE9PSBjaGlsZCA/IF9hZGRUb1RpbWVsaW5lKHRoaXMsIGNoaWxkLCBwb3NpdGlvbikgOiB0aGlzOyAvL2Rvbid0IGFsbG93IGEgdGltZWxpbmUgdG8gYmUgYWRkZWQgdG8gaXRzZWxmIGFzIGEgY2hpbGQhXG4gIH07XG5cbiAgX3Byb3RvMi5nZXRDaGlsZHJlbiA9IGZ1bmN0aW9uIGdldENoaWxkcmVuKG5lc3RlZCwgdHdlZW5zLCB0aW1lbGluZXMsIGlnbm9yZUJlZm9yZVRpbWUpIHtcbiAgICBpZiAobmVzdGVkID09PSB2b2lkIDApIHtcbiAgICAgIG5lc3RlZCA9IHRydWU7XG4gICAgfVxuXG4gICAgaWYgKHR3ZWVucyA9PT0gdm9pZCAwKSB7XG4gICAgICB0d2VlbnMgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmICh0aW1lbGluZXMgPT09IHZvaWQgMCkge1xuICAgICAgdGltZWxpbmVzID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoaWdub3JlQmVmb3JlVGltZSA9PT0gdm9pZCAwKSB7XG4gICAgICBpZ25vcmVCZWZvcmVUaW1lID0gLV9iaWdOdW07XG4gICAgfVxuXG4gICAgdmFyIGEgPSBbXSxcbiAgICAgICAgY2hpbGQgPSB0aGlzLl9maXJzdDtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgIGlmIChjaGlsZCBpbnN0YW5jZW9mIFR3ZWVuKSB7XG4gICAgICAgICAgdHdlZW5zICYmIGEucHVzaChjaGlsZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGltZWxpbmVzICYmIGEucHVzaChjaGlsZCk7XG4gICAgICAgICAgbmVzdGVkICYmIGEucHVzaC5hcHBseShhLCBjaGlsZC5nZXRDaGlsZHJlbih0cnVlLCB0d2VlbnMsIHRpbWVsaW5lcykpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIGE7XG4gIH07XG5cbiAgX3Byb3RvMi5nZXRCeUlkID0gZnVuY3Rpb24gZ2V0QnlJZChpZCkge1xuICAgIHZhciBhbmltYXRpb25zID0gdGhpcy5nZXRDaGlsZHJlbigxLCAxLCAxKSxcbiAgICAgICAgaSA9IGFuaW1hdGlvbnMubGVuZ3RoO1xuXG4gICAgd2hpbGUgKGktLSkge1xuICAgICAgaWYgKGFuaW1hdGlvbnNbaV0udmFycy5pZCA9PT0gaWQpIHtcbiAgICAgICAgcmV0dXJuIGFuaW1hdGlvbnNbaV07XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIF9wcm90bzIucmVtb3ZlID0gZnVuY3Rpb24gcmVtb3ZlKGNoaWxkKSB7XG4gICAgaWYgKF9pc1N0cmluZyhjaGlsZCkpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlbW92ZUxhYmVsKGNoaWxkKTtcbiAgICB9XG5cbiAgICBpZiAoX2lzRnVuY3Rpb24oY2hpbGQpKSB7XG4gICAgICByZXR1cm4gdGhpcy5raWxsVHdlZW5zT2YoY2hpbGQpO1xuICAgIH1cblxuICAgIGNoaWxkLnBhcmVudCA9PT0gdGhpcyAmJiBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0odGhpcywgY2hpbGQpO1xuXG4gICAgaWYgKGNoaWxkID09PSB0aGlzLl9yZWNlbnQpIHtcbiAgICAgIHRoaXMuX3JlY2VudCA9IHRoaXMuX2xhc3Q7XG4gICAgfVxuXG4gICAgcmV0dXJuIF91bmNhY2hlKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90bzIudG90YWxUaW1lID0gZnVuY3Rpb24gdG90YWxUaW1lKF90b3RhbFRpbWUyLCBzdXBwcmVzc0V2ZW50cykge1xuICAgIGlmICghYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3RUaW1lO1xuICAgIH1cblxuICAgIHRoaXMuX2ZvcmNpbmcgPSAxO1xuXG4gICAgaWYgKCF0aGlzLl9kcCAmJiB0aGlzLl90cykge1xuICAgICAgLy9zcGVjaWFsIGNhc2UgZm9yIHRoZSBnbG9iYWwgdGltZWxpbmUgKG9yIGFueSBvdGhlciB0aGF0IGhhcyBubyBwYXJlbnQgb3IgZGV0YWNoZWQgcGFyZW50KS5cbiAgICAgIHRoaXMuX3N0YXJ0ID0gX3JvdW5kUHJlY2lzZShfdGlja2VyLnRpbWUgLSAodGhpcy5fdHMgPiAwID8gX3RvdGFsVGltZTIgLyB0aGlzLl90cyA6ICh0aGlzLnRvdGFsRHVyYXRpb24oKSAtIF90b3RhbFRpbWUyKSAvIC10aGlzLl90cykpO1xuICAgIH1cblxuICAgIF9BbmltYXRpb24ucHJvdG90eXBlLnRvdGFsVGltZS5jYWxsKHRoaXMsIF90b3RhbFRpbWUyLCBzdXBwcmVzc0V2ZW50cyk7XG5cbiAgICB0aGlzLl9mb3JjaW5nID0gMDtcbiAgICByZXR1cm4gdGhpcztcbiAgfTtcblxuICBfcHJvdG8yLmFkZExhYmVsID0gZnVuY3Rpb24gYWRkTGFiZWwobGFiZWwsIHBvc2l0aW9uKSB7XG4gICAgdGhpcy5sYWJlbHNbbGFiZWxdID0gX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pO1xuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIucmVtb3ZlTGFiZWwgPSBmdW5jdGlvbiByZW1vdmVMYWJlbChsYWJlbCkge1xuICAgIGRlbGV0ZSB0aGlzLmxhYmVsc1tsYWJlbF07XG4gICAgcmV0dXJuIHRoaXM7XG4gIH07XG5cbiAgX3Byb3RvMi5hZGRQYXVzZSA9IGZ1bmN0aW9uIGFkZFBhdXNlKHBvc2l0aW9uLCBjYWxsYmFjaywgcGFyYW1zKSB7XG4gICAgdmFyIHQgPSBUd2Vlbi5kZWxheWVkQ2FsbCgwLCBjYWxsYmFjayB8fCBfZW1wdHlGdW5jLCBwYXJhbXMpO1xuICAgIHQuZGF0YSA9IFwiaXNQYXVzZVwiO1xuICAgIHRoaXMuX2hhc1BhdXNlID0gMTtcbiAgICByZXR1cm4gX2FkZFRvVGltZWxpbmUodGhpcywgdCwgX3BhcnNlUG9zaXRpb24odGhpcywgcG9zaXRpb24pKTtcbiAgfTtcblxuICBfcHJvdG8yLnJlbW92ZVBhdXNlID0gZnVuY3Rpb24gcmVtb3ZlUGF1c2UocG9zaXRpb24pIHtcbiAgICB2YXIgY2hpbGQgPSB0aGlzLl9maXJzdDtcbiAgICBwb3NpdGlvbiA9IF9wYXJzZVBvc2l0aW9uKHRoaXMsIHBvc2l0aW9uKTtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA9PT0gcG9zaXRpb24gJiYgY2hpbGQuZGF0YSA9PT0gXCJpc1BhdXNlXCIpIHtcbiAgICAgICAgX3JlbW92ZUZyb21QYXJlbnQoY2hpbGQpO1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cbiAgfTtcblxuICBfcHJvdG8yLmtpbGxUd2VlbnNPZiA9IGZ1bmN0aW9uIGtpbGxUd2VlbnNPZih0YXJnZXRzLCBwcm9wcywgb25seUFjdGl2ZSkge1xuICAgIHZhciB0d2VlbnMgPSB0aGlzLmdldFR3ZWVuc09mKHRhcmdldHMsIG9ubHlBY3RpdmUpLFxuICAgICAgICBpID0gdHdlZW5zLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIF9vdmVyd3JpdGluZ1R3ZWVuICE9PSB0d2VlbnNbaV0gJiYgdHdlZW5zW2ldLmtpbGwodGFyZ2V0cywgcHJvcHMpO1xuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzIuZ2V0VHdlZW5zT2YgPSBmdW5jdGlvbiBnZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKSB7XG4gICAgdmFyIGEgPSBbXSxcbiAgICAgICAgcGFyc2VkVGFyZ2V0cyA9IHRvQXJyYXkodGFyZ2V0cyksXG4gICAgICAgIGNoaWxkID0gdGhpcy5fZmlyc3QsXG4gICAgICAgIGlzR2xvYmFsVGltZSA9IF9pc051bWJlcihvbmx5QWN0aXZlKSxcbiAgICAgICAgLy8gYSBudW1iZXIgaXMgaW50ZXJwcmV0ZWQgYXMgYSBnbG9iYWwgdGltZS4gSWYgdGhlIGFuaW1hdGlvbiBzcGFuc1xuICAgIGNoaWxkcmVuO1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBpZiAoY2hpbGQgaW5zdGFuY2VvZiBUd2Vlbikge1xuICAgICAgICBpZiAoX2FycmF5Q29udGFpbnNBbnkoY2hpbGQuX3RhcmdldHMsIHBhcnNlZFRhcmdldHMpICYmIChpc0dsb2JhbFRpbWUgPyAoIV9vdmVyd3JpdGluZ1R3ZWVuIHx8IGNoaWxkLl9pbml0dGVkICYmIGNoaWxkLl90cykgJiYgY2hpbGQuZ2xvYmFsVGltZSgwKSA8PSBvbmx5QWN0aXZlICYmIGNoaWxkLmdsb2JhbFRpbWUoY2hpbGQudG90YWxEdXJhdGlvbigpKSA+IG9ubHlBY3RpdmUgOiAhb25seUFjdGl2ZSB8fCBjaGlsZC5pc0FjdGl2ZSgpKSkge1xuICAgICAgICAgIC8vIG5vdGU6IGlmIHRoaXMgaXMgZm9yIG92ZXJ3cml0aW5nLCBpdCBzaG91bGQgb25seSBiZSBmb3IgdHdlZW5zIHRoYXQgYXJlbid0IHBhdXNlZCBhbmQgYXJlIGluaXR0ZWQuXG4gICAgICAgICAgYS5wdXNoKGNoaWxkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICgoY2hpbGRyZW4gPSBjaGlsZC5nZXRUd2VlbnNPZihwYXJzZWRUYXJnZXRzLCBvbmx5QWN0aXZlKSkubGVuZ3RoKSB7XG4gICAgICAgIGEucHVzaC5hcHBseShhLCBjaGlsZHJlbik7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIGE7XG4gIH0gLy8gcG90ZW50aWFsIGZ1dHVyZSBmZWF0dXJlIC0gdGFyZ2V0cygpIG9uIHRpbWVsaW5lc1xuICAvLyB0YXJnZXRzKCkge1xuICAvLyBcdGxldCByZXN1bHQgPSBbXTtcbiAgLy8gXHR0aGlzLmdldENoaWxkcmVuKHRydWUsIHRydWUsIGZhbHNlKS5mb3JFYWNoKHQgPT4gcmVzdWx0LnB1c2goLi4udC50YXJnZXRzKCkpKTtcbiAgLy8gXHRyZXR1cm4gcmVzdWx0LmZpbHRlcigodiwgaSkgPT4gcmVzdWx0LmluZGV4T2YodikgPT09IGkpO1xuICAvLyB9XG4gIDtcblxuICBfcHJvdG8yLnR3ZWVuVG8gPSBmdW5jdGlvbiB0d2VlblRvKHBvc2l0aW9uLCB2YXJzKSB7XG4gICAgdmFycyA9IHZhcnMgfHwge307XG5cbiAgICB2YXIgdGwgPSB0aGlzLFxuICAgICAgICBlbmRUaW1lID0gX3BhcnNlUG9zaXRpb24odGwsIHBvc2l0aW9uKSxcbiAgICAgICAgX3ZhcnMgPSB2YXJzLFxuICAgICAgICBzdGFydEF0ID0gX3ZhcnMuc3RhcnRBdCxcbiAgICAgICAgX29uU3RhcnQgPSBfdmFycy5vblN0YXJ0LFxuICAgICAgICBvblN0YXJ0UGFyYW1zID0gX3ZhcnMub25TdGFydFBhcmFtcyxcbiAgICAgICAgaW1tZWRpYXRlUmVuZGVyID0gX3ZhcnMuaW1tZWRpYXRlUmVuZGVyLFxuICAgICAgICBpbml0dGVkLFxuICAgICAgICB0d2VlbiA9IFR3ZWVuLnRvKHRsLCBfc2V0RGVmYXVsdHMoe1xuICAgICAgZWFzZTogdmFycy5lYXNlIHx8IFwibm9uZVwiLFxuICAgICAgbGF6eTogZmFsc2UsXG4gICAgICBpbW1lZGlhdGVSZW5kZXI6IGZhbHNlLFxuICAgICAgdGltZTogZW5kVGltZSxcbiAgICAgIG92ZXJ3cml0ZTogXCJhdXRvXCIsXG4gICAgICBkdXJhdGlvbjogdmFycy5kdXJhdGlvbiB8fCBNYXRoLmFicygoZW5kVGltZSAtIChzdGFydEF0ICYmIFwidGltZVwiIGluIHN0YXJ0QXQgPyBzdGFydEF0LnRpbWUgOiB0bC5fdGltZSkpIC8gdGwudGltZVNjYWxlKCkpIHx8IF90aW55TnVtLFxuICAgICAgb25TdGFydDogZnVuY3Rpb24gb25TdGFydCgpIHtcbiAgICAgICAgdGwucGF1c2UoKTtcblxuICAgICAgICBpZiAoIWluaXR0ZWQpIHtcbiAgICAgICAgICB2YXIgZHVyYXRpb24gPSB2YXJzLmR1cmF0aW9uIHx8IE1hdGguYWJzKChlbmRUaW1lIC0gKHN0YXJ0QXQgJiYgXCJ0aW1lXCIgaW4gc3RhcnRBdCA/IHN0YXJ0QXQudGltZSA6IHRsLl90aW1lKSkgLyB0bC50aW1lU2NhbGUoKSk7XG4gICAgICAgICAgdHdlZW4uX2R1ciAhPT0gZHVyYXRpb24gJiYgX3NldER1cmF0aW9uKHR3ZWVuLCBkdXJhdGlvbiwgMCwgMSkucmVuZGVyKHR3ZWVuLl90aW1lLCB0cnVlLCB0cnVlKTtcbiAgICAgICAgICBpbml0dGVkID0gMTtcbiAgICAgICAgfVxuXG4gICAgICAgIF9vblN0YXJ0ICYmIF9vblN0YXJ0LmFwcGx5KHR3ZWVuLCBvblN0YXJ0UGFyYW1zIHx8IFtdKTsgLy9pbiBjYXNlIHRoZSB1c2VyIGhhZCBhbiBvblN0YXJ0IGluIHRoZSB2YXJzIC0gd2UgZG9uJ3Qgd2FudCB0byBvdmVyd3JpdGUgaXQuXG4gICAgICB9XG4gICAgfSwgdmFycykpO1xuXG4gICAgcmV0dXJuIGltbWVkaWF0ZVJlbmRlciA/IHR3ZWVuLnJlbmRlcigwKSA6IHR3ZWVuO1xuICB9O1xuXG4gIF9wcm90bzIudHdlZW5Gcm9tVG8gPSBmdW5jdGlvbiB0d2VlbkZyb21Ubyhmcm9tUG9zaXRpb24sIHRvUG9zaXRpb24sIHZhcnMpIHtcbiAgICByZXR1cm4gdGhpcy50d2VlblRvKHRvUG9zaXRpb24sIF9zZXREZWZhdWx0cyh7XG4gICAgICBzdGFydEF0OiB7XG4gICAgICAgIHRpbWU6IF9wYXJzZVBvc2l0aW9uKHRoaXMsIGZyb21Qb3NpdGlvbilcbiAgICAgIH1cbiAgICB9LCB2YXJzKSk7XG4gIH07XG5cbiAgX3Byb3RvMi5yZWNlbnQgPSBmdW5jdGlvbiByZWNlbnQoKSB7XG4gICAgcmV0dXJuIHRoaXMuX3JlY2VudDtcbiAgfTtcblxuICBfcHJvdG8yLm5leHRMYWJlbCA9IGZ1bmN0aW9uIG5leHRMYWJlbChhZnRlclRpbWUpIHtcbiAgICBpZiAoYWZ0ZXJUaW1lID09PSB2b2lkIDApIHtcbiAgICAgIGFmdGVyVGltZSA9IHRoaXMuX3RpbWU7XG4gICAgfVxuXG4gICAgcmV0dXJuIF9nZXRMYWJlbEluRGlyZWN0aW9uKHRoaXMsIF9wYXJzZVBvc2l0aW9uKHRoaXMsIGFmdGVyVGltZSkpO1xuICB9O1xuXG4gIF9wcm90bzIucHJldmlvdXNMYWJlbCA9IGZ1bmN0aW9uIHByZXZpb3VzTGFiZWwoYmVmb3JlVGltZSkge1xuICAgIGlmIChiZWZvcmVUaW1lID09PSB2b2lkIDApIHtcbiAgICAgIGJlZm9yZVRpbWUgPSB0aGlzLl90aW1lO1xuICAgIH1cblxuICAgIHJldHVybiBfZ2V0TGFiZWxJbkRpcmVjdGlvbih0aGlzLCBfcGFyc2VQb3NpdGlvbih0aGlzLCBiZWZvcmVUaW1lKSwgMSk7XG4gIH07XG5cbiAgX3Byb3RvMi5jdXJyZW50TGFiZWwgPSBmdW5jdGlvbiBjdXJyZW50TGFiZWwodmFsdWUpIHtcbiAgICByZXR1cm4gYXJndW1lbnRzLmxlbmd0aCA/IHRoaXMuc2Vlayh2YWx1ZSwgdHJ1ZSkgOiB0aGlzLnByZXZpb3VzTGFiZWwodGhpcy5fdGltZSArIF90aW55TnVtKTtcbiAgfTtcblxuICBfcHJvdG8yLnNoaWZ0Q2hpbGRyZW4gPSBmdW5jdGlvbiBzaGlmdENoaWxkcmVuKGFtb3VudCwgYWRqdXN0TGFiZWxzLCBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgaWYgKGlnbm9yZUJlZm9yZVRpbWUgPT09IHZvaWQgMCkge1xuICAgICAgaWdub3JlQmVmb3JlVGltZSA9IDA7XG4gICAgfVxuXG4gICAgdmFyIGNoaWxkID0gdGhpcy5fZmlyc3QsXG4gICAgICAgIGxhYmVscyA9IHRoaXMubGFiZWxzLFxuICAgICAgICBwO1xuICAgIGFtb3VudCA9IF9yb3VuZFByZWNpc2UoYW1vdW50KTtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgaWYgKGNoaWxkLl9zdGFydCA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgIGNoaWxkLl9zdGFydCArPSBhbW91bnQ7XG4gICAgICAgIGNoaWxkLl9lbmQgKz0gYW1vdW50O1xuICAgICAgfVxuXG4gICAgICBjaGlsZCA9IGNoaWxkLl9uZXh0O1xuICAgIH1cblxuICAgIGlmIChhZGp1c3RMYWJlbHMpIHtcbiAgICAgIGZvciAocCBpbiBsYWJlbHMpIHtcbiAgICAgICAgaWYgKGxhYmVsc1twXSA+PSBpZ25vcmVCZWZvcmVUaW1lKSB7XG4gICAgICAgICAgbGFiZWxzW3BdICs9IGFtb3VudDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBfdW5jYWNoZSh0aGlzKTtcbiAgfTtcblxuICBfcHJvdG8yLmludmFsaWRhdGUgPSBmdW5jdGlvbiBpbnZhbGlkYXRlKHNvZnQpIHtcbiAgICB2YXIgY2hpbGQgPSB0aGlzLl9maXJzdDtcbiAgICB0aGlzLl9sb2NrID0gMDtcblxuICAgIHdoaWxlIChjaGlsZCkge1xuICAgICAgY2hpbGQuaW52YWxpZGF0ZShzb2Z0KTtcbiAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgfVxuXG4gICAgcmV0dXJuIF9BbmltYXRpb24ucHJvdG90eXBlLmludmFsaWRhdGUuY2FsbCh0aGlzLCBzb2Z0KTtcbiAgfTtcblxuICBfcHJvdG8yLmNsZWFyID0gZnVuY3Rpb24gY2xlYXIoaW5jbHVkZUxhYmVscykge1xuICAgIGlmIChpbmNsdWRlTGFiZWxzID09PSB2b2lkIDApIHtcbiAgICAgIGluY2x1ZGVMYWJlbHMgPSB0cnVlO1xuICAgIH1cblxuICAgIHZhciBjaGlsZCA9IHRoaXMuX2ZpcnN0LFxuICAgICAgICBuZXh0O1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG4gICAgICB0aGlzLnJlbW92ZShjaGlsZCk7XG4gICAgICBjaGlsZCA9IG5leHQ7XG4gICAgfVxuXG4gICAgdGhpcy5fZHAgJiYgKHRoaXMuX3RpbWUgPSB0aGlzLl90VGltZSA9IHRoaXMuX3BUaW1lID0gMCk7XG4gICAgaW5jbHVkZUxhYmVscyAmJiAodGhpcy5sYWJlbHMgPSB7fSk7XG4gICAgcmV0dXJuIF91bmNhY2hlKHRoaXMpO1xuICB9O1xuXG4gIF9wcm90bzIudG90YWxEdXJhdGlvbiA9IGZ1bmN0aW9uIHRvdGFsRHVyYXRpb24odmFsdWUpIHtcbiAgICB2YXIgbWF4ID0gMCxcbiAgICAgICAgc2VsZiA9IHRoaXMsXG4gICAgICAgIGNoaWxkID0gc2VsZi5fbGFzdCxcbiAgICAgICAgcHJldlN0YXJ0ID0gX2JpZ051bSxcbiAgICAgICAgcHJldixcbiAgICAgICAgc3RhcnQsXG4gICAgICAgIHBhcmVudDtcblxuICAgIGlmIChhcmd1bWVudHMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gc2VsZi50aW1lU2NhbGUoKHNlbGYuX3JlcGVhdCA8IDAgPyBzZWxmLmR1cmF0aW9uKCkgOiBzZWxmLnRvdGFsRHVyYXRpb24oKSkgLyAoc2VsZi5yZXZlcnNlZCgpID8gLXZhbHVlIDogdmFsdWUpKTtcbiAgICB9XG5cbiAgICBpZiAoc2VsZi5fZGlydHkpIHtcbiAgICAgIHBhcmVudCA9IHNlbGYucGFyZW50O1xuXG4gICAgICB3aGlsZSAoY2hpbGQpIHtcbiAgICAgICAgcHJldiA9IGNoaWxkLl9wcmV2OyAvL3JlY29yZCBpdCBoZXJlIGluIGNhc2UgdGhlIHR3ZWVuIGNoYW5nZXMgcG9zaXRpb24gaW4gdGhlIHNlcXVlbmNlLi4uXG5cbiAgICAgICAgY2hpbGQuX2RpcnR5ICYmIGNoaWxkLnRvdGFsRHVyYXRpb24oKTsgLy9jb3VsZCBjaGFuZ2UgdGhlIHR3ZWVuLl9zdGFydFRpbWUsIHNvIG1ha2Ugc3VyZSB0aGUgYW5pbWF0aW9uJ3MgY2FjaGUgaXMgY2xlYW4gYmVmb3JlIGFuYWx5emluZyBpdC5cblxuICAgICAgICBzdGFydCA9IGNoaWxkLl9zdGFydDtcblxuICAgICAgICBpZiAoc3RhcnQgPiBwcmV2U3RhcnQgJiYgc2VsZi5fc29ydCAmJiBjaGlsZC5fdHMgJiYgIXNlbGYuX2xvY2spIHtcbiAgICAgICAgICAvL2luIGNhc2Ugb25lIG9mIHRoZSB0d2VlbnMgc2hpZnRlZCBvdXQgb2Ygb3JkZXIsIGl0IG5lZWRzIHRvIGJlIHJlLWluc2VydGVkIGludG8gdGhlIGNvcnJlY3QgcG9zaXRpb24gaW4gdGhlIHNlcXVlbmNlXG4gICAgICAgICAgc2VsZi5fbG9jayA9IDE7IC8vcHJldmVudCBlbmRsZXNzIHJlY3Vyc2l2ZSBjYWxscyAtIHRoZXJlIGFyZSBtZXRob2RzIHRoYXQgZ2V0IHRyaWdnZXJlZCB0aGF0IGNoZWNrIGR1cmF0aW9uL3RvdGFsRHVyYXRpb24gd2hlbiB3ZSBhZGQoKS5cblxuICAgICAgICAgIF9hZGRUb1RpbWVsaW5lKHNlbGYsIGNoaWxkLCBzdGFydCAtIGNoaWxkLl9kZWxheSwgMSkuX2xvY2sgPSAwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHByZXZTdGFydCA9IHN0YXJ0O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHN0YXJ0IDwgMCAmJiBjaGlsZC5fdHMpIHtcbiAgICAgICAgICAvL2NoaWxkcmVuIGFyZW4ndCBhbGxvd2VkIHRvIGhhdmUgbmVnYXRpdmUgc3RhcnRUaW1lcyB1bmxlc3Mgc21vb3RoQ2hpbGRUaW1pbmcgaXMgdHJ1ZSwgc28gYWRqdXN0IGhlcmUgaWYgb25lIGlzIGZvdW5kLlxuICAgICAgICAgIG1heCAtPSBzdGFydDtcblxuICAgICAgICAgIGlmICghcGFyZW50ICYmICFzZWxmLl9kcCB8fCBwYXJlbnQgJiYgcGFyZW50LnNtb290aENoaWxkVGltaW5nKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGFydCArPSBfcm91bmRQcmVjaXNlKHN0YXJ0IC8gc2VsZi5fdHMpO1xuICAgICAgICAgICAgc2VsZi5fdGltZSAtPSBzdGFydDtcbiAgICAgICAgICAgIHNlbGYuX3RUaW1lIC09IHN0YXJ0O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuc2hpZnRDaGlsZHJlbigtc3RhcnQsIGZhbHNlLCAtMWU5OTkpO1xuICAgICAgICAgIHByZXZTdGFydCA9IDA7XG4gICAgICAgIH1cblxuICAgICAgICBjaGlsZC5fZW5kID4gbWF4ICYmIGNoaWxkLl90cyAmJiAobWF4ID0gY2hpbGQuX2VuZCk7XG4gICAgICAgIGNoaWxkID0gcHJldjtcbiAgICAgIH1cblxuICAgICAgX3NldER1cmF0aW9uKHNlbGYsIHNlbGYgPT09IF9nbG9iYWxUaW1lbGluZSAmJiBzZWxmLl90aW1lID4gbWF4ID8gc2VsZi5fdGltZSA6IG1heCwgMSwgMSk7XG5cbiAgICAgIHNlbGYuX2RpcnR5ID0gMDtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZi5fdER1cjtcbiAgfTtcblxuICBUaW1lbGluZS51cGRhdGVSb290ID0gZnVuY3Rpb24gdXBkYXRlUm9vdCh0aW1lKSB7XG4gICAgaWYgKF9nbG9iYWxUaW1lbGluZS5fdHMpIHtcbiAgICAgIF9sYXp5U2FmZVJlbmRlcihfZ2xvYmFsVGltZWxpbmUsIF9wYXJlbnRUb0NoaWxkVG90YWxUaW1lKHRpbWUsIF9nbG9iYWxUaW1lbGluZSkpO1xuXG4gICAgICBfbGFzdFJlbmRlcmVkRnJhbWUgPSBfdGlja2VyLmZyYW1lO1xuICAgIH1cblxuICAgIGlmIChfdGlja2VyLmZyYW1lID49IF9uZXh0R0NGcmFtZSkge1xuICAgICAgX25leHRHQ0ZyYW1lICs9IF9jb25maWcuYXV0b1NsZWVwIHx8IDEyMDtcbiAgICAgIHZhciBjaGlsZCA9IF9nbG9iYWxUaW1lbGluZS5fZmlyc3Q7XG4gICAgICBpZiAoIWNoaWxkIHx8ICFjaGlsZC5fdHMpIGlmIChfY29uZmlnLmF1dG9TbGVlcCAmJiBfdGlja2VyLl9saXN0ZW5lcnMubGVuZ3RoIDwgMikge1xuICAgICAgICB3aGlsZSAoY2hpbGQgJiYgIWNoaWxkLl90cykge1xuICAgICAgICAgIGNoaWxkID0gY2hpbGQuX25leHQ7XG4gICAgICAgIH1cblxuICAgICAgICBjaGlsZCB8fCBfdGlja2VyLnNsZWVwKCk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHJldHVybiBUaW1lbGluZTtcbn0oQW5pbWF0aW9uKTtcblxuX3NldERlZmF1bHRzKFRpbWVsaW5lLnByb3RvdHlwZSwge1xuICBfbG9jazogMCxcbiAgX2hhc1BhdXNlOiAwLFxuICBfZm9yY2luZzogMFxufSk7XG5cbnZhciBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2VlbiA9IGZ1bmN0aW9uIF9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuKHRhcmdldCwgcHJvcCwgc3RhcnQsIGVuZCwgc2V0dGVyLCBzdHJpbmdGaWx0ZXIsIGZ1bmNQYXJhbSkge1xuICAvL25vdGU6IHdlIGNhbGwgX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4uY2FsbCh0d2Vlbkluc3RhbmNlLi4uKSB0byBlbnN1cmUgdGhhdCBpdCdzIHNjb3BlZCBwcm9wZXJseS4gV2UgbWF5IGNhbGwgaXQgZnJvbSB3aXRoaW4gYSBwbHVnaW4gdG9vLCB0aHVzIFwidGhpc1wiIHdvdWxkIHJlZmVyIHRvIHRoZSBwbHVnaW4uXG4gIHZhciBwdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIHRhcmdldCwgcHJvcCwgMCwgMSwgX3JlbmRlckNvbXBsZXhTdHJpbmcsIG51bGwsIHNldHRlciksXG4gICAgICBpbmRleCA9IDAsXG4gICAgICBtYXRjaEluZGV4ID0gMCxcbiAgICAgIHJlc3VsdCxcbiAgICAgIHN0YXJ0TnVtcyxcbiAgICAgIGNvbG9yLFxuICAgICAgZW5kTnVtLFxuICAgICAgY2h1bmssXG4gICAgICBzdGFydE51bSxcbiAgICAgIGhhc1JhbmRvbSxcbiAgICAgIGE7XG4gIHB0LmIgPSBzdGFydDtcbiAgcHQuZSA9IGVuZDtcbiAgc3RhcnQgKz0gXCJcIjsgLy9lbnN1cmUgdmFsdWVzIGFyZSBzdHJpbmdzXG5cbiAgZW5kICs9IFwiXCI7XG5cbiAgaWYgKGhhc1JhbmRvbSA9IH5lbmQuaW5kZXhPZihcInJhbmRvbShcIikpIHtcbiAgICBlbmQgPSBfcmVwbGFjZVJhbmRvbShlbmQpO1xuICB9XG5cbiAgaWYgKHN0cmluZ0ZpbHRlcikge1xuICAgIGEgPSBbc3RhcnQsIGVuZF07XG4gICAgc3RyaW5nRmlsdGVyKGEsIHRhcmdldCwgcHJvcCk7IC8vcGFzcyBhbiBhcnJheSB3aXRoIHRoZSBzdGFydGluZyBhbmQgZW5kaW5nIHZhbHVlcyBhbmQgbGV0IHRoZSBmaWx0ZXIgZG8gd2hhdGV2ZXIgaXQgbmVlZHMgdG8gdGhlIHZhbHVlcy5cblxuICAgIHN0YXJ0ID0gYVswXTtcbiAgICBlbmQgPSBhWzFdO1xuICB9XG5cbiAgc3RhcnROdW1zID0gc3RhcnQubWF0Y2goX2NvbXBsZXhTdHJpbmdOdW1FeHApIHx8IFtdO1xuXG4gIHdoaWxlIChyZXN1bHQgPSBfY29tcGxleFN0cmluZ051bUV4cC5leGVjKGVuZCkpIHtcbiAgICBlbmROdW0gPSByZXN1bHRbMF07XG4gICAgY2h1bmsgPSBlbmQuc3Vic3RyaW5nKGluZGV4LCByZXN1bHQuaW5kZXgpO1xuXG4gICAgaWYgKGNvbG9yKSB7XG4gICAgICBjb2xvciA9IChjb2xvciArIDEpICUgNTtcbiAgICB9IGVsc2UgaWYgKGNodW5rLnN1YnN0cigtNSkgPT09IFwicmdiYShcIikge1xuICAgICAgY29sb3IgPSAxO1xuICAgIH1cblxuICAgIGlmIChlbmROdW0gIT09IHN0YXJ0TnVtc1ttYXRjaEluZGV4KytdKSB7XG4gICAgICBzdGFydE51bSA9IHBhcnNlRmxvYXQoc3RhcnROdW1zW21hdGNoSW5kZXggLSAxXSkgfHwgMDsgLy90aGVzZSBuZXN0ZWQgUHJvcFR3ZWVucyBhcmUgaGFuZGxlZCBpbiBhIHNwZWNpYWwgd2F5IC0gd2UnbGwgbmV2ZXIgYWN0dWFsbHkgY2FsbCBhIHJlbmRlciBvciBzZXR0ZXIgbWV0aG9kIG9uIHRoZW0uIFdlJ2xsIGp1c3QgbG9vcCB0aHJvdWdoIHRoZW0gaW4gdGhlIHBhcmVudCBjb21wbGV4IHN0cmluZyBQcm9wVHdlZW4ncyByZW5kZXIgbWV0aG9kLlxuXG4gICAgICBwdC5fcHQgPSB7XG4gICAgICAgIF9uZXh0OiBwdC5fcHQsXG4gICAgICAgIHA6IGNodW5rIHx8IG1hdGNoSW5kZXggPT09IDEgPyBjaHVuayA6IFwiLFwiLFxuICAgICAgICAvL25vdGU6IFNWRyBzcGVjIGFsbG93cyBvbWlzc2lvbiBvZiBjb21tYS9zcGFjZSB3aGVuIGEgbmVnYXRpdmUgc2lnbiBpcyB3ZWRnZWQgYmV0d2VlbiB0d28gbnVtYmVycywgbGlrZSAyLjUtNS4zIGluc3RlYWQgb2YgMi41LC01LjMgYnV0IHdoZW4gdHdlZW5pbmcsIHRoZSBuZWdhdGl2ZSB2YWx1ZSBtYXkgc3dpdGNoIHRvIHBvc2l0aXZlLCBzbyB3ZSBpbnNlcnQgdGhlIGNvbW1hIGp1c3QgaW4gY2FzZS5cbiAgICAgICAgczogc3RhcnROdW0sXG4gICAgICAgIGM6IGVuZE51bS5jaGFyQXQoMSkgPT09IFwiPVwiID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIGVuZE51bSkgLSBzdGFydE51bSA6IHBhcnNlRmxvYXQoZW5kTnVtKSAtIHN0YXJ0TnVtLFxuICAgICAgICBtOiBjb2xvciAmJiBjb2xvciA8IDQgPyBNYXRoLnJvdW5kIDogMFxuICAgICAgfTtcbiAgICAgIGluZGV4ID0gX2NvbXBsZXhTdHJpbmdOdW1FeHAubGFzdEluZGV4O1xuICAgIH1cbiAgfVxuXG4gIHB0LmMgPSBpbmRleCA8IGVuZC5sZW5ndGggPyBlbmQuc3Vic3RyaW5nKGluZGV4LCBlbmQubGVuZ3RoKSA6IFwiXCI7IC8vd2UgdXNlIHRoZSBcImNcIiBvZiB0aGUgUHJvcFR3ZWVuIHRvIHN0b3JlIHRoZSBmaW5hbCBwYXJ0IG9mIHRoZSBzdHJpbmcgKGFmdGVyIHRoZSBsYXN0IG51bWJlcilcblxuICBwdC5mcCA9IGZ1bmNQYXJhbTtcblxuICBpZiAoX3JlbEV4cC50ZXN0KGVuZCkgfHwgaGFzUmFuZG9tKSB7XG4gICAgcHQuZSA9IDA7IC8vaWYgdGhlIGVuZCBzdHJpbmcgY29udGFpbnMgcmVsYXRpdmUgdmFsdWVzIG9yIGR5bmFtaWMgcmFuZG9tKC4uLikgdmFsdWVzLCBkZWxldGUgdGhlIGVuZCBpdCBzbyB0aGF0IG9uIHRoZSBmaW5hbCByZW5kZXIgd2UgZG9uJ3QgYWN0dWFsbHkgc2V0IGl0IHRvIHRoZSBzdHJpbmcgd2l0aCArPSBvciAtPSBjaGFyYWN0ZXJzIChmb3JjZXMgaXQgdG8gdXNlIHRoZSBjYWxjdWxhdGVkIHZhbHVlKS5cbiAgfVxuXG4gIHRoaXMuX3B0ID0gcHQ7IC8vc3RhcnQgdGhlIGxpbmtlZCBsaXN0IHdpdGggdGhpcyBuZXcgUHJvcFR3ZWVuLiBSZW1lbWJlciwgd2UgY2FsbCBfYWRkQ29tcGxleFN0cmluZ1Byb3BUd2Vlbi5jYWxsKHR3ZWVuSW5zdGFuY2UuLi4pIHRvIGVuc3VyZSB0aGF0IGl0J3Mgc2NvcGVkIHByb3Blcmx5LiBXZSBtYXkgY2FsbCBpdCBmcm9tIHdpdGhpbiBhIHBsdWdpbiB0b28sIHRodXMgXCJ0aGlzXCIgd291bGQgcmVmZXIgdG8gdGhlIHBsdWdpbi5cblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hZGRQcm9wVHdlZW4gPSBmdW5jdGlvbiBfYWRkUHJvcFR3ZWVuKHRhcmdldCwgcHJvcCwgc3RhcnQsIGVuZCwgaW5kZXgsIHRhcmdldHMsIG1vZGlmaWVyLCBzdHJpbmdGaWx0ZXIsIGZ1bmNQYXJhbSwgb3B0aW9uYWwpIHtcbiAgX2lzRnVuY3Rpb24oZW5kKSAmJiAoZW5kID0gZW5kKGluZGV4IHx8IDAsIHRhcmdldCwgdGFyZ2V0cykpO1xuICB2YXIgY3VycmVudFZhbHVlID0gdGFyZ2V0W3Byb3BdLFxuICAgICAgcGFyc2VkU3RhcnQgPSBzdGFydCAhPT0gXCJnZXRcIiA/IHN0YXJ0IDogIV9pc0Z1bmN0aW9uKGN1cnJlbnRWYWx1ZSkgPyBjdXJyZW50VmFsdWUgOiBmdW5jUGFyYW0gPyB0YXJnZXRbcHJvcC5pbmRleE9mKFwic2V0XCIpIHx8ICFfaXNGdW5jdGlvbih0YXJnZXRbXCJnZXRcIiArIHByb3Auc3Vic3RyKDMpXSkgPyBwcm9wIDogXCJnZXRcIiArIHByb3Auc3Vic3RyKDMpXShmdW5jUGFyYW0pIDogdGFyZ2V0W3Byb3BdKCksXG4gICAgICBzZXR0ZXIgPSAhX2lzRnVuY3Rpb24oY3VycmVudFZhbHVlKSA/IF9zZXR0ZXJQbGFpbiA6IGZ1bmNQYXJhbSA/IF9zZXR0ZXJGdW5jV2l0aFBhcmFtIDogX3NldHRlckZ1bmMsXG4gICAgICBwdDtcblxuICBpZiAoX2lzU3RyaW5nKGVuZCkpIHtcbiAgICBpZiAofmVuZC5pbmRleE9mKFwicmFuZG9tKFwiKSkge1xuICAgICAgZW5kID0gX3JlcGxhY2VSYW5kb20oZW5kKTtcbiAgICB9XG5cbiAgICBpZiAoZW5kLmNoYXJBdCgxKSA9PT0gXCI9XCIpIHtcbiAgICAgIHB0ID0gX3BhcnNlUmVsYXRpdmUocGFyc2VkU3RhcnQsIGVuZCkgKyAoZ2V0VW5pdChwYXJzZWRTdGFydCkgfHwgMCk7XG5cbiAgICAgIGlmIChwdCB8fCBwdCA9PT0gMCkge1xuICAgICAgICAvLyB0byBhdm9pZCBpc05hTiwgbGlrZSBpZiBzb21lb25lIHBhc3NlcyBpbiBhIHZhbHVlIGxpa2UgXCIhPSB3aGF0ZXZlclwiXG4gICAgICAgIGVuZCA9IHB0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGlmICghb3B0aW9uYWwgfHwgcGFyc2VkU3RhcnQgIT09IGVuZCB8fCBfZm9yY2VBbGxQcm9wVHdlZW5zKSB7XG4gICAgaWYgKCFpc05hTihwYXJzZWRTdGFydCAqIGVuZCkgJiYgZW5kICE9PSBcIlwiKSB7XG4gICAgICAvLyBmdW4gZmFjdDogYW55IG51bWJlciBtdWx0aXBsaWVkIGJ5IFwiXCIgaXMgZXZhbHVhdGVkIGFzIHRoZSBudW1iZXIgMCFcbiAgICAgIHB0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgdGFyZ2V0LCBwcm9wLCArcGFyc2VkU3RhcnQgfHwgMCwgZW5kIC0gKHBhcnNlZFN0YXJ0IHx8IDApLCB0eXBlb2YgY3VycmVudFZhbHVlID09PSBcImJvb2xlYW5cIiA/IF9yZW5kZXJCb29sZWFuIDogX3JlbmRlclBsYWluLCAwLCBzZXR0ZXIpO1xuICAgICAgZnVuY1BhcmFtICYmIChwdC5mcCA9IGZ1bmNQYXJhbSk7XG4gICAgICBtb2RpZmllciAmJiBwdC5tb2RpZmllcihtb2RpZmllciwgdGhpcywgdGFyZ2V0KTtcbiAgICAgIHJldHVybiB0aGlzLl9wdCA9IHB0O1xuICAgIH1cblxuICAgICFjdXJyZW50VmFsdWUgJiYgIShwcm9wIGluIHRhcmdldCkgJiYgX21pc3NpbmdQbHVnaW4ocHJvcCwgZW5kKTtcbiAgICByZXR1cm4gX2FkZENvbXBsZXhTdHJpbmdQcm9wVHdlZW4uY2FsbCh0aGlzLCB0YXJnZXQsIHByb3AsIHBhcnNlZFN0YXJ0LCBlbmQsIHNldHRlciwgc3RyaW5nRmlsdGVyIHx8IF9jb25maWcuc3RyaW5nRmlsdGVyLCBmdW5jUGFyYW0pO1xuICB9XG59LFxuICAgIC8vY3JlYXRlcyBhIGNvcHkgb2YgdGhlIHZhcnMgb2JqZWN0IGFuZCBwcm9jZXNzZXMgYW55IGZ1bmN0aW9uLWJhc2VkIHZhbHVlcyAocHV0dGluZyB0aGUgcmVzdWx0aW5nIHZhbHVlcyBkaXJlY3RseSBpbnRvIHRoZSBjb3B5KSBhcyB3ZWxsIGFzIHN0cmluZ3Mgd2l0aCBcInJhbmRvbSgpXCIgaW4gdGhlbS4gSXQgZG9lcyBOT1QgcHJvY2VzcyByZWxhdGl2ZSB2YWx1ZXMuXG5fcHJvY2Vzc1ZhcnMgPSBmdW5jdGlvbiBfcHJvY2Vzc1ZhcnModmFycywgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cywgdHdlZW4pIHtcbiAgX2lzRnVuY3Rpb24odmFycykgJiYgKHZhcnMgPSBfcGFyc2VGdW5jT3JTdHJpbmcodmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpKTtcblxuICBpZiAoIV9pc09iamVjdCh2YXJzKSB8fCB2YXJzLnN0eWxlICYmIHZhcnMubm9kZVR5cGUgfHwgX2lzQXJyYXkodmFycykgfHwgX2lzVHlwZWRBcnJheSh2YXJzKSkge1xuICAgIHJldHVybiBfaXNTdHJpbmcodmFycykgPyBfcGFyc2VGdW5jT3JTdHJpbmcodmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpIDogdmFycztcbiAgfVxuXG4gIHZhciBjb3B5ID0ge30sXG4gICAgICBwO1xuXG4gIGZvciAocCBpbiB2YXJzKSB7XG4gICAgY29weVtwXSA9IF9wYXJzZUZ1bmNPclN0cmluZyh2YXJzW3BdLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cyk7XG4gIH1cblxuICByZXR1cm4gY29weTtcbn0sXG4gICAgX2NoZWNrUGx1Z2luID0gZnVuY3Rpb24gX2NoZWNrUGx1Z2luKHByb3BlcnR5LCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykge1xuICB2YXIgcGx1Z2luLCBwdCwgcHRMb29rdXAsIGk7XG5cbiAgaWYgKF9wbHVnaW5zW3Byb3BlcnR5XSAmJiAocGx1Z2luID0gbmV3IF9wbHVnaW5zW3Byb3BlcnR5XSgpKS5pbml0KHRhcmdldCwgcGx1Z2luLnJhd1ZhcnMgPyB2YXJzW3Byb3BlcnR5XSA6IF9wcm9jZXNzVmFycyh2YXJzW3Byb3BlcnR5XSwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cywgdHdlZW4pLCB0d2VlbiwgaW5kZXgsIHRhcmdldHMpICE9PSBmYWxzZSkge1xuICAgIHR3ZWVuLl9wdCA9IHB0ID0gbmV3IFByb3BUd2Vlbih0d2Vlbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDEsIHBsdWdpbi5yZW5kZXIsIHBsdWdpbiwgMCwgcGx1Z2luLnByaW9yaXR5KTtcblxuICAgIGlmICh0d2VlbiAhPT0gX3F1aWNrVHdlZW4pIHtcbiAgICAgIHB0TG9va3VwID0gdHdlZW4uX3B0TG9va3VwW3R3ZWVuLl90YXJnZXRzLmluZGV4T2YodGFyZ2V0KV07IC8vbm90ZTogd2UgY2FuJ3QgdXNlIHR3ZWVuLl9wdExvb2t1cFtpbmRleF0gYmVjYXVzZSBmb3Igc3RhZ2dlcmVkIHR3ZWVucywgdGhlIGluZGV4IGZyb20gdGhlIGZ1bGxUYXJnZXRzIGFycmF5IHdvbid0IG1hdGNoIHdoYXQgaXQgaXMgaW4gZWFjaCBpbmRpdmlkdWFsIHR3ZWVuIHRoYXQgc3Bhd25zIGZyb20gdGhlIHN0YWdnZXIuXG5cbiAgICAgIGkgPSBwbHVnaW4uX3Byb3BzLmxlbmd0aDtcblxuICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICBwdExvb2t1cFtwbHVnaW4uX3Byb3BzW2ldXSA9IHB0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBwbHVnaW47XG59LFxuICAgIF9vdmVyd3JpdGluZ1R3ZWVuLFxuICAgIC8vc3RvcmUgYSByZWZlcmVuY2UgdGVtcG9yYXJpbHkgc28gd2UgY2FuIGF2b2lkIG92ZXJ3cml0aW5nIGl0c2VsZi5cbl9mb3JjZUFsbFByb3BUd2VlbnMsXG4gICAgX2luaXRUd2VlbiA9IGZ1bmN0aW9uIF9pbml0VHdlZW4odHdlZW4sIHRpbWUsIHRUaW1lKSB7XG4gIHZhciB2YXJzID0gdHdlZW4udmFycyxcbiAgICAgIGVhc2UgPSB2YXJzLmVhc2UsXG4gICAgICBzdGFydEF0ID0gdmFycy5zdGFydEF0LFxuICAgICAgaW1tZWRpYXRlUmVuZGVyID0gdmFycy5pbW1lZGlhdGVSZW5kZXIsXG4gICAgICBsYXp5ID0gdmFycy5sYXp5LFxuICAgICAgb25VcGRhdGUgPSB2YXJzLm9uVXBkYXRlLFxuICAgICAgcnVuQmFja3dhcmRzID0gdmFycy5ydW5CYWNrd2FyZHMsXG4gICAgICB5b3lvRWFzZSA9IHZhcnMueW95b0Vhc2UsXG4gICAgICBrZXlmcmFtZXMgPSB2YXJzLmtleWZyYW1lcyxcbiAgICAgIGF1dG9SZXZlcnQgPSB2YXJzLmF1dG9SZXZlcnQsXG4gICAgICBkdXIgPSB0d2Vlbi5fZHVyLFxuICAgICAgcHJldlN0YXJ0QXQgPSB0d2Vlbi5fc3RhcnRBdCxcbiAgICAgIHRhcmdldHMgPSB0d2Vlbi5fdGFyZ2V0cyxcbiAgICAgIHBhcmVudCA9IHR3ZWVuLnBhcmVudCxcbiAgICAgIGZ1bGxUYXJnZXRzID0gcGFyZW50ICYmIHBhcmVudC5kYXRhID09PSBcIm5lc3RlZFwiID8gcGFyZW50LnZhcnMudGFyZ2V0cyA6IHRhcmdldHMsXG4gICAgICBhdXRvT3ZlcndyaXRlID0gdHdlZW4uX292ZXJ3cml0ZSA9PT0gXCJhdXRvXCIgJiYgIV9zdXBwcmVzc092ZXJ3cml0ZXMsXG4gICAgICB0bCA9IHR3ZWVuLnRpbWVsaW5lLFxuICAgICAgcmV2ZXJzZUVhc2UgPSB2YXJzLmVhc2VSZXZlcnNlIHx8IHlveW9FYXNlLFxuICAgICAgY2xlYW5WYXJzLFxuICAgICAgaSxcbiAgICAgIHAsXG4gICAgICBwdCxcbiAgICAgIHRhcmdldCxcbiAgICAgIGhhc1ByaW9yaXR5LFxuICAgICAgZ3NEYXRhLFxuICAgICAgaGFybmVzcyxcbiAgICAgIHBsdWdpbixcbiAgICAgIHB0TG9va3VwLFxuICAgICAgaW5kZXgsXG4gICAgICBoYXJuZXNzVmFycyxcbiAgICAgIG92ZXJ3cml0dGVuO1xuICB0bCAmJiAoIWtleWZyYW1lcyB8fCAhZWFzZSkgJiYgKGVhc2UgPSBcIm5vbmVcIik7XG4gIHR3ZWVuLl9lYXNlID0gX3BhcnNlRWFzZShlYXNlLCBfZGVmYXVsdHMuZWFzZSk7XG4gIHR3ZWVuLl9yRWFzZSA9IHJldmVyc2VFYXNlICYmIChfcGFyc2VFYXNlKHJldmVyc2VFYXNlKSB8fCB0d2Vlbi5fZWFzZSk7XG4gIHR3ZWVuLl9mcm9tID0gIXRsICYmICEhdmFycy5ydW5CYWNrd2FyZHM7IC8vbmVzdGVkIHRpbWVsaW5lcyBzaG91bGQgbmV2ZXIgcnVuIGJhY2t3YXJkcyAtIHRoZSBiYWNrd2FyZHMtbmVzcyBpcyBpbiB0aGUgY2hpbGQgdHdlZW5zLlxuXG4gIGlmICh0d2Vlbi5fZnJvbSkgdHdlZW4ucmF0aW8gPSAxO1xuXG4gIGlmICghdGwgfHwga2V5ZnJhbWVzICYmICF2YXJzLnN0YWdnZXIpIHtcbiAgICAvL2lmIHRoZXJlJ3MgYW4gaW50ZXJuYWwgdGltZWxpbmUsIHNraXAgYWxsIHRoZSBwYXJzaW5nIGJlY2F1c2Ugd2UgcGFzc2VkIHRoYXQgdGFzayBkb3duIHRoZSBjaGFpbi5cbiAgICBoYXJuZXNzID0gdGFyZ2V0c1swXSA/IF9nZXRDYWNoZSh0YXJnZXRzWzBdKS5oYXJuZXNzIDogMDtcbiAgICBoYXJuZXNzVmFycyA9IGhhcm5lc3MgJiYgdmFyc1toYXJuZXNzLnByb3BdOyAvL3NvbWVvbmUgbWF5IG5lZWQgdG8gc3BlY2lmeSBDU1Mtc3BlY2lmaWMgdmFsdWVzIEFORCBub24tQ1NTIHZhbHVlcywgbGlrZSBpZiB0aGUgZWxlbWVudCBoYXMgYW4gXCJ4XCIgcHJvcGVydHkgcGx1cyBpdCdzIGEgc3RhbmRhcmQgRE9NIGVsZW1lbnQuIFdlIGFsbG93IHBlb3BsZSB0byBkaXN0aW5ndWlzaCBieSB3cmFwcGluZyBwbHVnaW4tc3BlY2lmaWMgc3R1ZmYgaW4gYSBjc3M6e30gb2JqZWN0IGZvciBleGFtcGxlLlxuXG4gICAgY2xlYW5WYXJzID0gX2NvcHlFeGNsdWRpbmcodmFycywgX3Jlc2VydmVkUHJvcHMpO1xuXG4gICAgaWYgKHByZXZTdGFydEF0KSB7XG4gICAgICBwcmV2U3RhcnRBdC5felRpbWUgPCAwICYmIHByZXZTdGFydEF0LnByb2dyZXNzKDEpOyAvLyBpbiBjYXNlIGl0J3MgYSBsYXp5IHN0YXJ0QXQgdGhhdCBoYXNuJ3QgcmVuZGVyZWQgeWV0LlxuXG4gICAgICB0aW1lIDwgMCAmJiBydW5CYWNrd2FyZHMgJiYgaW1tZWRpYXRlUmVuZGVyICYmICFhdXRvUmV2ZXJ0ID8gcHJldlN0YXJ0QXQucmVuZGVyKC0xLCB0cnVlKSA6IHByZXZTdGFydEF0LnJldmVydChydW5CYWNrd2FyZHMgJiYgZHVyID8gX3JldmVydENvbmZpZ05vS2lsbCA6IF9zdGFydEF0UmV2ZXJ0Q29uZmlnKTsgLy8gaWYgaXQncyBhIFwic3RhcnRBdFwiIChub3QgXCJmcm9tKClcIiBvciBydW5CYWNrd2FyZHM6IHRydWUpLCB3ZSBvbmx5IG5lZWQgdG8gZG8gYSBzaGFsbG93IHJldmVydCAoa2VlcCB0cmFuc2Zvcm1zIGNhY2hlZCBpbiBDU1NQbHVnaW4pXG4gICAgICAvLyBkb24ndCBqdXN0IF9yZW1vdmVGcm9tUGFyZW50KHByZXZTdGFydEF0LnJlbmRlcigtMSwgdHJ1ZSkpIGJlY2F1c2UgdGhhdCdsbCBsZWF2ZSBpbmxpbmUgc3R5bGVzLiBXZSdyZSBjcmVhdGluZyBhIG5ldyBfc3RhcnRBdCBmb3IgXCJzdGFydEF0XCIgdHdlZW5zIHRoYXQgcmUtY2FwdHVyZSB0aGluZ3MgdG8gZW5zdXJlIHRoYXQgaWYgdGhlIHByZS10d2VlbiB2YWx1ZXMgY2hhbmdlZCBzaW5jZSB0aGUgdHdlZW4gd2FzIGNyZWF0ZWQsIHRoZXkncmUgcmVjb3JkZWQuXG5cbiAgICAgIHByZXZTdGFydEF0Ll9sYXp5ID0gMDtcbiAgICB9XG5cbiAgICBpZiAoc3RhcnRBdCkge1xuICAgICAgX3JlbW92ZUZyb21QYXJlbnQodHdlZW4uX3N0YXJ0QXQgPSBUd2Vlbi5zZXQodGFyZ2V0cywgX3NldERlZmF1bHRzKHtcbiAgICAgICAgZGF0YTogXCJpc1N0YXJ0XCIsXG4gICAgICAgIG92ZXJ3cml0ZTogZmFsc2UsXG4gICAgICAgIHBhcmVudDogcGFyZW50LFxuICAgICAgICBpbW1lZGlhdGVSZW5kZXI6IHRydWUsXG4gICAgICAgIGxhenk6ICFwcmV2U3RhcnRBdCAmJiBfaXNOb3RGYWxzZShsYXp5KSxcbiAgICAgICAgc3RhcnRBdDogbnVsbCxcbiAgICAgICAgZGVsYXk6IDAsXG4gICAgICAgIG9uVXBkYXRlOiBvblVwZGF0ZSAmJiBmdW5jdGlvbiAoKSB7XG4gICAgICAgICAgcmV0dXJuIF9jYWxsYmFjayh0d2VlbiwgXCJvblVwZGF0ZVwiKTtcbiAgICAgICAgfSxcbiAgICAgICAgc3RhZ2dlcjogMFxuICAgICAgfSwgc3RhcnRBdCkpKTsgLy9jb3B5IHRoZSBwcm9wZXJ0aWVzL3ZhbHVlcyBpbnRvIGEgbmV3IG9iamVjdCB0byBhdm9pZCBjb2xsaXNpb25zLCBsaWtlIHZhciB0byA9IHt4OjB9LCBmcm9tID0ge3g6NTAwfTsgdGltZWxpbmUuZnJvbVRvKGUsIGZyb20sIHRvKS5mcm9tVG8oZSwgdG8sIGZyb20pO1xuXG5cbiAgICAgIHR3ZWVuLl9zdGFydEF0Ll9kcCA9IDA7IC8vIGRvbid0IGFsbG93IGl0IHRvIGdldCBwdXQgYmFjayBpbnRvIHJvb3QgdGltZWxpbmUhIExpa2Ugd2hlbiByZXZlcnQoKSBpcyBjYWxsZWQgYW5kIHRvdGFsVGltZSgpIGdldHMgc2V0LlxuXG4gICAgICB0d2Vlbi5fc3RhcnRBdC5fc2F0ID0gdHdlZW47IC8vIHVzZWQgaW4gZ2xvYmFsVGltZSgpLiBfc2F0IHN0YW5kcyBmb3IgX3N0YXJ0QXRUd2VlblxuXG4gICAgICB0aW1lIDwgMCAmJiAoX3JldmVydGluZyB8fCAhaW1tZWRpYXRlUmVuZGVyICYmICFhdXRvUmV2ZXJ0KSAmJiB0d2Vlbi5fc3RhcnRBdC5yZXZlcnQoX3JldmVydENvbmZpZ05vS2lsbCk7IC8vIHJhcmUgZWRnZSBjYXNlLCBsaWtlIGlmIGEgcmVuZGVyIGlzIGZvcmNlZCBpbiB0aGUgbmVnYXRpdmUgZGlyZWN0aW9uIG9mIGEgbm9uLWluaXR0ZWQgdHdlZW4uXG5cbiAgICAgIGlmIChpbW1lZGlhdGVSZW5kZXIpIHtcbiAgICAgICAgaWYgKGR1ciAmJiB0aW1lIDw9IDAgJiYgdFRpbWUgPD0gMCkge1xuICAgICAgICAgIC8vIGNoZWNrIHRUaW1lIGhlcmUgYmVjYXVzZSBpbiB0aGUgY2FzZSBvZiBhIHlveW8gdHdlZW4gd2hvc2UgcGxheWhlYWQgZ2V0cyBwdXNoZWQgdG8gdGhlIGVuZCBsaWtlIHR3ZWVuLnByb2dyZXNzKDEpLCB3ZSBzaG91bGQgYWxsb3cgaXQgdGhyb3VnaCBzbyB0aGF0IHRoZSBvbkNvbXBsZXRlIGdldHMgZmlyZWQgcHJvcGVybHkuXG4gICAgICAgICAgdGltZSAmJiAodHdlZW4uX3pUaW1lID0gdGltZSk7XG4gICAgICAgICAgcmV0dXJuOyAvL3dlIHNraXAgaW5pdGlhbGl6YXRpb24gaGVyZSBzbyB0aGF0IG92ZXJ3cml0aW5nIGRvZXNuJ3Qgb2NjdXIgdW50aWwgdGhlIHR3ZWVuIGFjdHVhbGx5IGJlZ2lucy4gT3RoZXJ3aXNlLCBpZiB5b3UgY3JlYXRlIHNldmVyYWwgaW1tZWRpYXRlUmVuZGVyOnRydWUgdHdlZW5zIG9mIHRoZSBzYW1lIHRhcmdldC9wcm9wZXJ0aWVzIHRvIGRyb3AgaW50byBhIFRpbWVsaW5lLCB0aGUgbGFzdCBvbmUgY3JlYXRlZCB3b3VsZCBvdmVyd3JpdGUgdGhlIGZpcnN0IG9uZXMgYmVjYXVzZSB0aGV5IGRpZG4ndCBnZXQgcGxhY2VkIGludG8gdGhlIHRpbWVsaW5lIHlldCBiZWZvcmUgdGhlIGZpcnN0IHJlbmRlciBvY2N1cnMgYW5kIGtpY2tzIGluIG92ZXJ3cml0aW5nLlxuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChydW5CYWNrd2FyZHMgJiYgZHVyKSB7XG4gICAgICAvLyBmcm9tKCkgdHdlZW5zIG11c3QgYmUgaGFuZGxlZCB1bmlxdWVseTogdGhlaXIgYmVnaW5uaW5nIHZhbHVlcyBtdXN0IGJlIHJlbmRlcmVkIGJ1dCB3ZSBkb24ndCB3YW50IG92ZXJ3cml0aW5nIHRvIG9jY3VyIHlldCAod2hlbiB0aW1lIGlzIHN0aWxsIDApLiBXYWl0IHVudGlsIHRoZSB0d2VlbiBhY3R1YWxseSBiZWdpbnMgYmVmb3JlIGRvaW5nIGFsbCB0aGUgcm91dGluZXMgbGlrZSBvdmVyd3JpdGluZy4gQXQgdGhhdCB0aW1lLCB3ZSBzaG91bGQgcmVuZGVyIGF0IHRoZSBFTkQgb2YgdGhlIHR3ZWVuIHRvIGVuc3VyZSB0aGF0IHRoaW5ncyBpbml0aWFsaXplIGNvcnJlY3RseSAocmVtZW1iZXIsIGZyb20oKSB0d2VlbnMgZ28gYmFja3dhcmRzKVxuICAgICAgaWYgKCFwcmV2U3RhcnRBdCkge1xuICAgICAgICB0aW1lICYmIChpbW1lZGlhdGVSZW5kZXIgPSBmYWxzZSk7IC8vaW4gcmFyZSBjYXNlcyAobGlrZSBpZiBhIGZyb20oKSB0d2VlbiBydW5zIGFuZCB0aGVuIGlzIGludmFsaWRhdGUoKS1lZCksIGltbWVkaWF0ZVJlbmRlciBjb3VsZCBiZSB0cnVlIGJ1dCB0aGUgaW5pdGlhbCBmb3JjZWQtcmVuZGVyIGdldHMgc2tpcHBlZCwgc28gdGhlcmUncyBubyBuZWVkIHRvIGZvcmNlIHRoZSByZW5kZXIgaW4gdGhpcyBjb250ZXh0IHdoZW4gdGhlIF90aW1lIGlzIGdyZWF0ZXIgdGhhbiAwXG5cbiAgICAgICAgcCA9IF9zZXREZWZhdWx0cyh7XG4gICAgICAgICAgb3ZlcndyaXRlOiBmYWxzZSxcbiAgICAgICAgICBkYXRhOiBcImlzRnJvbVN0YXJ0XCIsXG4gICAgICAgICAgLy93ZSB0YWcgdGhlIHR3ZWVuIHdpdGggYXMgXCJpc0Zyb21TdGFydFwiIHNvIHRoYXQgaWYgW2luc2lkZSBhIHBsdWdpbl0gd2UgbmVlZCB0byBvbmx5IGRvIHNvbWV0aGluZyBhdCB0aGUgdmVyeSBFTkQgb2YgYSB0d2Vlbiwgd2UgaGF2ZSBhIHdheSBvZiBpZGVudGlmeWluZyB0aGlzIHR3ZWVuIGFzIG1lcmVseSB0aGUgb25lIHRoYXQncyBzZXR0aW5nIHRoZSBiZWdpbm5pbmcgdmFsdWVzIGZvciBhIFwiZnJvbSgpXCIgdHdlZW4uIEZvciBleGFtcGxlLCBjbGVhclByb3BzIGluIENTU1BsdWdpbiBzaG91bGQgb25seSBnZXQgYXBwbGllZCBhdCB0aGUgdmVyeSBFTkQgb2YgYSB0d2VlbiBhbmQgd2l0aG91dCB0aGlzIHRhZywgZnJvbSguLi57aGVpZ2h0OjEwMCwgY2xlYXJQcm9wczpcImhlaWdodFwiLCBkZWxheToxfSkgd291bGQgd2lwZSB0aGUgaGVpZ2h0IGF0IHRoZSBiZWdpbm5pbmcgb2YgdGhlIHR3ZWVuIGFuZCBhZnRlciAxIHNlY29uZCwgaXQnZCBraWNrIGJhY2sgaW4uXG4gICAgICAgICAgbGF6eTogaW1tZWRpYXRlUmVuZGVyICYmICFwcmV2U3RhcnRBdCAmJiBfaXNOb3RGYWxzZShsYXp5KSxcbiAgICAgICAgICBpbW1lZGlhdGVSZW5kZXI6IGltbWVkaWF0ZVJlbmRlcixcbiAgICAgICAgICAvL3plcm8tZHVyYXRpb24gdHdlZW5zIHJlbmRlciBpbW1lZGlhdGVseSBieSBkZWZhdWx0LCBidXQgaWYgd2UncmUgbm90IHNwZWNpZmljYWxseSBpbnN0cnVjdGVkIHRvIHJlbmRlciB0aGlzIHR3ZWVuIGltbWVkaWF0ZWx5LCB3ZSBzaG91bGQgc2tpcCB0aGlzIGFuZCBtZXJlbHkgX2luaXQoKSB0byByZWNvcmQgdGhlIHN0YXJ0aW5nIHZhbHVlcyAocmVuZGVyaW5nIHRoZW0gaW1tZWRpYXRlbHkgd291bGQgcHVzaCB0aGVtIHRvIGNvbXBsZXRpb24gd2hpY2ggaXMgd2FzdGVmdWwgaW4gdGhhdCBjYXNlIC0gd2UnZCBoYXZlIHRvIHJlbmRlcigtMSkgaW1tZWRpYXRlbHkgYWZ0ZXIpXG4gICAgICAgICAgc3RhZ2dlcjogMCxcbiAgICAgICAgICBwYXJlbnQ6IHBhcmVudCAvL2Vuc3VyZXMgdGhhdCBuZXN0ZWQgdHdlZW5zIHRoYXQgaGFkIGEgc3RhZ2dlciBhcmUgaGFuZGxlZCBwcm9wZXJseSwgbGlrZSBnc2FwLmZyb20oXCIuY2xhc3NcIiwge3k6IGdzYXAudXRpbHMud3JhcChbLTEwMCwxMDBdKSwgc3RhZ2dlcjogMC41fSlcblxuICAgICAgICB9LCBjbGVhblZhcnMpO1xuICAgICAgICBoYXJuZXNzVmFycyAmJiAocFtoYXJuZXNzLnByb3BdID0gaGFybmVzc1ZhcnMpOyAvLyBpbiBjYXNlIHNvbWVvbmUgZG9lcyBzb21ldGhpbmcgbGlrZSAuZnJvbSguLi4sIHtjc3M6e319KVxuXG4gICAgICAgIF9yZW1vdmVGcm9tUGFyZW50KHR3ZWVuLl9zdGFydEF0ID0gVHdlZW4uc2V0KHRhcmdldHMsIHApKTtcblxuICAgICAgICB0d2Vlbi5fc3RhcnRBdC5fZHAgPSAwOyAvLyBkb24ndCBhbGxvdyBpdCB0byBnZXQgcHV0IGJhY2sgaW50byByb290IHRpbWVsaW5lIVxuXG4gICAgICAgIHR3ZWVuLl9zdGFydEF0Ll9zYXQgPSB0d2VlbjsgLy8gdXNlZCBpbiBnbG9iYWxUaW1lKClcblxuICAgICAgICB0aW1lIDwgMCAmJiAoX3JldmVydGluZyA/IHR3ZWVuLl9zdGFydEF0LnJldmVydChfcmV2ZXJ0Q29uZmlnTm9LaWxsKSA6IHR3ZWVuLl9zdGFydEF0LnJlbmRlcigtMSwgdHJ1ZSkpO1xuICAgICAgICB0d2Vlbi5felRpbWUgPSB0aW1lO1xuXG4gICAgICAgIGlmICghaW1tZWRpYXRlUmVuZGVyKSB7XG4gICAgICAgICAgX2luaXRUd2Vlbih0d2Vlbi5fc3RhcnRBdCwgX3RpbnlOdW0sIF90aW55TnVtKTsgLy9lbnN1cmVzIHRoYXQgdGhlIGluaXRpYWwgdmFsdWVzIGFyZSByZWNvcmRlZFxuXG4gICAgICAgIH0gZWxzZSBpZiAoIXRpbWUpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0d2Vlbi5fcHQgPSB0d2Vlbi5fcHRDYWNoZSA9IDA7XG4gICAgbGF6eSA9IGR1ciAmJiBfaXNOb3RGYWxzZShsYXp5KSB8fCBsYXp5ICYmICFkdXI7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgdGFyZ2V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGFyZ2V0ID0gdGFyZ2V0c1tpXTtcbiAgICAgIGdzRGF0YSA9IHRhcmdldC5fZ3NhcCB8fCBfaGFybmVzcyh0YXJnZXRzKVtpXS5fZ3NhcDtcbiAgICAgIHR3ZWVuLl9wdExvb2t1cFtpXSA9IHB0TG9va3VwID0ge307XG4gICAgICBfbGF6eUxvb2t1cFtnc0RhdGEuaWRdICYmIF9sYXp5VHdlZW5zLmxlbmd0aCAmJiBfbGF6eVJlbmRlcigpOyAvL2lmIG90aGVyIHR3ZWVucyBvZiB0aGUgc2FtZSB0YXJnZXQgaGF2ZSByZWNlbnRseSBpbml0dGVkIGJ1dCBoYXZlbid0IHJlbmRlcmVkIHlldCwgd2UndmUgZ290IHRvIGZvcmNlIHRoZSByZW5kZXIgc28gdGhhdCB0aGUgc3RhcnRpbmcgdmFsdWVzIGFyZSBjb3JyZWN0IChpbWFnaW5lIHBvcHVsYXRpbmcgYSB0aW1lbGluZSB3aXRoIGEgYnVuY2ggb2Ygc2VxdWVudGlhbCB0d2VlbnMgYW5kIHRoZW4ganVtcGluZyB0byB0aGUgZW5kKVxuXG4gICAgICBpbmRleCA9IGZ1bGxUYXJnZXRzID09PSB0YXJnZXRzID8gaSA6IGZ1bGxUYXJnZXRzLmluZGV4T2YodGFyZ2V0KTtcblxuICAgICAgaWYgKGhhcm5lc3MgJiYgKHBsdWdpbiA9IG5ldyBoYXJuZXNzKCkpLmluaXQodGFyZ2V0LCBoYXJuZXNzVmFycyB8fCBjbGVhblZhcnMsIHR3ZWVuLCBpbmRleCwgZnVsbFRhcmdldHMpICE9PSBmYWxzZSkge1xuICAgICAgICB0d2Vlbi5fcHQgPSBwdCA9IG5ldyBQcm9wVHdlZW4odHdlZW4uX3B0LCB0YXJnZXQsIHBsdWdpbi5uYW1lLCAwLCAxLCBwbHVnaW4ucmVuZGVyLCBwbHVnaW4sIDAsIHBsdWdpbi5wcmlvcml0eSk7XG5cbiAgICAgICAgcGx1Z2luLl9wcm9wcy5mb3JFYWNoKGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgICAgICAgcHRMb29rdXBbbmFtZV0gPSBwdDtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcGx1Z2luLnByaW9yaXR5ICYmIChoYXNQcmlvcml0eSA9IDEpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWhhcm5lc3MgfHwgaGFybmVzc1ZhcnMpIHtcbiAgICAgICAgZm9yIChwIGluIGNsZWFuVmFycykge1xuICAgICAgICAgIGlmIChfcGx1Z2luc1twXSAmJiAocGx1Z2luID0gX2NoZWNrUGx1Z2luKHAsIGNsZWFuVmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXQsIGZ1bGxUYXJnZXRzKSkpIHtcbiAgICAgICAgICAgIHBsdWdpbi5wcmlvcml0eSAmJiAoaGFzUHJpb3JpdHkgPSAxKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcHRMb29rdXBbcF0gPSBwdCA9IF9hZGRQcm9wVHdlZW4uY2FsbCh0d2VlbiwgdGFyZ2V0LCBwLCBcImdldFwiLCBjbGVhblZhcnNbcF0sIGluZGV4LCBmdWxsVGFyZ2V0cywgMCwgdmFycy5zdHJpbmdGaWx0ZXIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0d2Vlbi5fb3AgJiYgdHdlZW4uX29wW2ldICYmIHR3ZWVuLmtpbGwodGFyZ2V0LCB0d2Vlbi5fb3BbaV0pO1xuXG4gICAgICBpZiAoYXV0b092ZXJ3cml0ZSAmJiB0d2Vlbi5fcHQpIHtcbiAgICAgICAgX292ZXJ3cml0aW5nVHdlZW4gPSB0d2VlbjtcblxuICAgICAgICBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHRhcmdldCwgcHRMb29rdXAsIHR3ZWVuLmdsb2JhbFRpbWUodGltZSkpOyAvLyBtYWtlIHN1cmUgdGhlIG92ZXJ3cml0aW5nIGRvZXNuJ3Qgb3ZlcndyaXRlIFRISVMgdHdlZW4hISFcblxuXG4gICAgICAgIG92ZXJ3cml0dGVuID0gIXR3ZWVuLnBhcmVudDtcbiAgICAgICAgX292ZXJ3cml0aW5nVHdlZW4gPSAwO1xuICAgICAgfVxuXG4gICAgICB0d2Vlbi5fcHQgJiYgbGF6eSAmJiAoX2xhenlMb29rdXBbZ3NEYXRhLmlkXSA9IDEpO1xuICAgIH1cblxuICAgIGhhc1ByaW9yaXR5ICYmIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkodHdlZW4pO1xuICAgIHR3ZWVuLl9vbkluaXQgJiYgdHdlZW4uX29uSW5pdCh0d2Vlbik7IC8vcGx1Z2lucyBsaWtlIFJvdW5kUHJvcHMgbXVzdCB3YWl0IHVudGlsIEFMTCBvZiB0aGUgUHJvcFR3ZWVucyBhcmUgaW5zdGFudGlhdGVkLiBJbiB0aGUgcGx1Z2luJ3MgaW5pdCgpIGZ1bmN0aW9uLCBpdCBzZXRzIHRoZSBfb25Jbml0IG9uIHRoZSB0d2VlbiBpbnN0YW5jZS4gTWF5IG5vdCBiZSBwcmV0dHkvaW50dWl0aXZlLCBidXQgaXQncyBmYXN0IGFuZCBrZWVwcyBmaWxlIHNpemUgZG93bi5cbiAgfVxuXG4gIHR3ZWVuLl9vblVwZGF0ZSA9IG9uVXBkYXRlO1xuICB0d2Vlbi5faW5pdHRlZCA9ICghdHdlZW4uX29wIHx8IHR3ZWVuLl9wdCkgJiYgIW92ZXJ3cml0dGVuOyAvLyBpZiBvdmVyd3JpdHRlblByb3BzIHJlc3VsdGVkIGluIHRoZSBlbnRpcmUgdHdlZW4gYmVpbmcga2lsbGVkLCBkbyBOT1QgZmxhZyBpdCBhcyBpbml0dGVkIG9yIGVsc2UgaXQgbWF5IHJlbmRlciBmb3Igb25lIHRpY2suXG5cbiAga2V5ZnJhbWVzICYmIHRpbWUgPD0gMCAmJiB0bC5yZW5kZXIoX2JpZ051bSwgdHJ1ZSwgdHJ1ZSk7IC8vIGlmIHRoZXJlJ3MgYSAwJSBrZXlmcmFtZSwgaXQnbGwgcmVuZGVyIGluIHRoZSBcImJlZm9yZVwiIHN0YXRlIGZvciBhbnkgc3RhZ2dlcmVkL2RlbGF5ZWQgYW5pbWF0aW9ucyB0aHVzIHdoZW4gdGhlIGZvbGxvd2luZyB0d2VlbiBpbml0aWFsaXplcywgaXQnbGwgdXNlIHRoZSBcImJlZm9yZVwiIHN0YXRlIGluc3RlYWQgb2YgdGhlIFwiYWZ0ZXJcIiBzdGF0ZSBhcyB0aGUgaW5pdGlhbCB2YWx1ZXMuXG59LFxuICAgIF91cGRhdGVQcm9wVHdlZW5zID0gZnVuY3Rpb24gX3VwZGF0ZVByb3BUd2VlbnModHdlZW4sIHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSwgcmF0aW8sIHRpbWUsIHNraXBSZWN1cnNpb24pIHtcbiAgdmFyIHB0Q2FjaGUgPSAodHdlZW4uX3B0ICYmIHR3ZWVuLl9wdENhY2hlIHx8ICh0d2Vlbi5fcHRDYWNoZSA9IHt9KSlbcHJvcGVydHldLFxuICAgICAgcHQsXG4gICAgICByb290UFQsXG4gICAgICBsb29rdXAsXG4gICAgICBpO1xuXG4gIGlmICghcHRDYWNoZSkge1xuICAgIHB0Q2FjaGUgPSB0d2Vlbi5fcHRDYWNoZVtwcm9wZXJ0eV0gPSBbXTtcbiAgICBsb29rdXAgPSB0d2Vlbi5fcHRMb29rdXA7XG4gICAgaSA9IHR3ZWVuLl90YXJnZXRzLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIHB0ID0gbG9va3VwW2ldW3Byb3BlcnR5XTtcblxuICAgICAgaWYgKHB0ICYmIHB0LmQgJiYgcHQuZC5fcHQpIHtcbiAgICAgICAgLy8gaXQncyBhIHBsdWdpbiwgc28gZmluZCB0aGUgbmVzdGVkIFByb3BUd2VlblxuICAgICAgICBwdCA9IHB0LmQuX3B0O1xuXG4gICAgICAgIHdoaWxlIChwdCAmJiBwdC5wICE9PSBwcm9wZXJ0eSAmJiBwdC5mcCAhPT0gcHJvcGVydHkpIHtcbiAgICAgICAgICAvLyBcImZwXCIgaXMgZnVuY3Rpb25QYXJhbSBmb3IgdGhpbmdzIGxpa2Ugc2V0dGluZyBDU1MgdmFyaWFibGVzIHdoaWNoIHJlcXVpcmUgLnNldFByb3BlcnR5KFwiLS12YXItbmFtZVwiLCB2YWx1ZSlcbiAgICAgICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghcHQpIHtcbiAgICAgICAgLy8gdGhlcmUgaXMgbm8gUHJvcFR3ZWVuIGFzc29jaWF0ZWQgd2l0aCB0aGF0IHByb3BlcnR5LCBzbyB3ZSBtdXN0IEZPUkNFIG9uZSB0byBiZSBjcmVhdGVkIGFuZCBkaXRjaCBvdXQgb2YgdGhpc1xuICAgICAgICAvLyBpZiB0aGUgdHdlZW4gaGFzIG90aGVyIHByb3BlcnRpZXMgdGhhdCBhbHJlYWR5IHJlbmRlcmVkIGF0IG5ldyBwb3NpdGlvbnMsIHdlJ2Qgbm9ybWFsbHkgaGF2ZSB0byByZXdpbmQgdG8gcHV0IHRoZW0gYmFjayBsaWtlIHR3ZWVuLnJlbmRlcigwLCB0cnVlKSBiZWZvcmUgZm9yY2luZyBhbiBfaW5pdFR3ZWVuKCksIGJ1dCB0aGF0IGNhbiBjcmVhdGUgYW5vdGhlciBlZGdlIGNhc2UgbGlrZSB0d2VlbmluZyBhIHRpbWVsaW5lJ3MgcHJvZ3Jlc3Mgd291bGQgdHJpZ2dlciBvblVwZGF0ZXMgdG8gZmlyZSB3aGljaCBjb3VsZCBtb3ZlIG90aGVyIHRoaW5ncyBhcm91bmQuIEl0J3MgYmV0dGVyIHRvIGp1c3QgaW5mb3JtIHVzZXJzIHRoYXQgLnJlc2V0VG8oKSBzaG91bGQgT05MWSBiZSB1c2VkIGZvciB0d2VlbnMgdGhhdCBhbHJlYWR5IGhhdmUgdGhhdCBwcm9wZXJ0eS4gRm9yIGV4YW1wbGUsIHlvdSBjYW4ndCBnc2FwLnRvKC4uLnsgeTogMCB9KSBhbmQgdGhlbiB0d2Vlbi5yZXN0VG8oXCJ4XCIsIDIwMCkgZm9yIGV4YW1wbGUuXG4gICAgICAgIF9mb3JjZUFsbFByb3BUd2VlbnMgPSAxOyAvLyBvdGhlcndpc2UsIHdoZW4gd2UgX2FkZFByb3BUd2VlbigpIGFuZCBpdCBmaW5kcyBubyBjaGFuZ2UgYmV0d2VlbiB0aGUgc3RhcnQgYW5kIGVuZCB2YWx1ZXMsIGl0IHNraXBzIGNyZWF0aW5nIGEgUHJvcFR3ZWVuIChmb3IgZWZmaWNpZW5jeS4uLndoeSB0d2VlbiB3aGVuIHRoZXJlJ3Mgbm8gZGlmZmVyZW5jZT8pIGJ1dCBpbiB0aGlzIGNhc2Ugd2UgTkVFRCB0aGF0IFByb3BUd2VlbiBjcmVhdGVkIHNvIHdlIGNhbiBlZGl0IGl0LlxuXG4gICAgICAgIHR3ZWVuLnZhcnNbcHJvcGVydHldID0gXCIrPTBcIjtcblxuICAgICAgICBfaW5pdFR3ZWVuKHR3ZWVuLCB0aW1lKTtcblxuICAgICAgICBfZm9yY2VBbGxQcm9wVHdlZW5zID0gMDtcbiAgICAgICAgcmV0dXJuIHNraXBSZWN1cnNpb24gPyBfd2Fybihwcm9wZXJ0eSArIFwiIG5vdCBlbGlnaWJsZSBmb3IgcmVzZXQuIFRyeSBzcGxpdHRpbmcgaW50byBpbmRpdmlkdWFsIHByb3BlcnRpZXNcIikgOiAxOyAvLyBpZiBzb21lb25lIHRyaWVzIHRvIGRvIGEgcXVpY2tUbygpIG9uIGEgc3BlY2lhbCBwcm9wZXJ0eSBsaWtlIGJvcmRlclJhZGl1cyB3aGljaCBtdXN0IGdldCBzcGxpdCBpbnRvIDQgZGlmZmVyZW50IHByb3BlcnRpZXMsIHRoYXQncyBub3QgZWxpZ2libGUgZm9yIC5yZXNldFRvKCkuXG4gICAgICB9XG5cbiAgICAgIHB0Q2FjaGUucHVzaChwdCk7XG4gICAgfVxuICB9XG5cbiAgaSA9IHB0Q2FjaGUubGVuZ3RoO1xuXG4gIHdoaWxlIChpLS0pIHtcbiAgICByb290UFQgPSBwdENhY2hlW2ldO1xuICAgIHB0ID0gcm9vdFBULl9wdCB8fCByb290UFQ7IC8vIGNvbXBsZXggdmFsdWVzIG1heSBoYXZlIG5lc3RlZCBQcm9wVHdlZW5zLiBXZSBvbmx5IGFjY29tbW9kYXRlIHRoZSBGSVJTVCB2YWx1ZS5cblxuICAgIHB0LnMgPSAoc3RhcnQgfHwgc3RhcnQgPT09IDApICYmICFzdGFydElzUmVsYXRpdmUgPyBzdGFydCA6IHB0LnMgKyAoc3RhcnQgfHwgMCkgKyByYXRpbyAqIHB0LmM7XG4gICAgcHQuYyA9IHZhbHVlIC0gcHQucztcbiAgICByb290UFQuZSAmJiAocm9vdFBULmUgPSBfcm91bmQodmFsdWUpICsgZ2V0VW5pdChyb290UFQuZSkpOyAvLyBtYWlubHkgZm9yIENTU1BsdWdpbiAoZW5kIHZhbHVlKVxuXG4gICAgcm9vdFBULmIgJiYgKHJvb3RQVC5iID0gcHQucyArIGdldFVuaXQocm9vdFBULmIpKTsgLy8gKGJlZ2lubmluZyB2YWx1ZSlcbiAgfVxufSxcbiAgICBfYWRkQWxpYXNlc1RvVmFycyA9IGZ1bmN0aW9uIF9hZGRBbGlhc2VzVG9WYXJzKHRhcmdldHMsIHZhcnMpIHtcbiAgdmFyIGhhcm5lc3MgPSB0YXJnZXRzWzBdID8gX2dldENhY2hlKHRhcmdldHNbMF0pLmhhcm5lc3MgOiAwLFxuICAgICAgcHJvcGVydHlBbGlhc2VzID0gaGFybmVzcyAmJiBoYXJuZXNzLmFsaWFzZXMsXG4gICAgICBjb3B5LFxuICAgICAgcCxcbiAgICAgIGksXG4gICAgICBhbGlhc2VzO1xuXG4gIGlmICghcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgcmV0dXJuIHZhcnM7XG4gIH1cblxuICBjb3B5ID0gX21lcmdlKHt9LCB2YXJzKTtcblxuICBmb3IgKHAgaW4gcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgaWYgKHAgaW4gY29weSkge1xuICAgICAgYWxpYXNlcyA9IHByb3BlcnR5QWxpYXNlc1twXS5zcGxpdChcIixcIik7XG4gICAgICBpID0gYWxpYXNlcy5sZW5ndGg7XG5cbiAgICAgIHdoaWxlIChpLS0pIHtcbiAgICAgICAgY29weVthbGlhc2VzW2ldXSA9IGNvcHlbcF07XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIGNvcHk7XG59LFxuICAgIC8vIHBhcnNlcyBtdWx0aXBsZSBmb3JtYXRzLCBsaWtlIHtcIjAlXCI6IHt4OiAxMDB9LCB7XCI1MCVcIjoge3g6IC0yMH19IGFuZCB7IHg6IHtcIjAlXCI6IDEwMCwgXCI1MCVcIjogLTIwfSB9LCBhbmQgYW4gXCJlYXNlXCIgY2FuIGJlIHNldCBvbiBhbnkgb2JqZWN0LiBXZSBwb3B1bGF0ZSBhbiBcImFsbFByb3BzXCIgb2JqZWN0IHdpdGggYW4gQXJyYXkgZm9yIGVhY2ggcHJvcGVydHksIGxpa2Uge3g6IFt7fSwge31dLCB5Olt7fSwge31dfSB3aXRoIGRhdGEgZm9yIGVhY2ggcHJvcGVydHkgdHdlZW4uIFRoZSBvYmplY3RzIGhhdmUgYSBcInRcIiAodGltZSksIFwidlwiLCAodmFsdWUpLCBhbmQgXCJlXCIgKGVhc2UpIHByb3BlcnR5LiBUaGlzIGFsbG93cyB1cyB0byBwaWVjZSB0b2dldGhlciBhIHRpbWVsaW5lIGxhdGVyLlxuX3BhcnNlS2V5ZnJhbWUgPSBmdW5jdGlvbiBfcGFyc2VLZXlmcmFtZShwcm9wLCBvYmosIGFsbFByb3BzLCBlYXNlRWFjaCkge1xuICB2YXIgZWFzZSA9IG9iai5lYXNlIHx8IGVhc2VFYWNoIHx8IFwicG93ZXIxLmluT3V0XCIsXG4gICAgICBwLFxuICAgICAgYTtcblxuICBpZiAoX2lzQXJyYXkob2JqKSkge1xuICAgIGEgPSBhbGxQcm9wc1twcm9wXSB8fCAoYWxsUHJvcHNbcHJvcF0gPSBbXSk7IC8vIHQgPSB0aW1lIChvdXQgb2YgMTAwKSwgdiA9IHZhbHVlLCBlID0gZWFzZVxuXG4gICAgb2JqLmZvckVhY2goZnVuY3Rpb24gKHZhbHVlLCBpKSB7XG4gICAgICByZXR1cm4gYS5wdXNoKHtcbiAgICAgICAgdDogaSAvIChvYmoubGVuZ3RoIC0gMSkgKiAxMDAsXG4gICAgICAgIHY6IHZhbHVlLFxuICAgICAgICBlOiBlYXNlXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBmb3IgKHAgaW4gb2JqKSB7XG4gICAgICBhID0gYWxsUHJvcHNbcF0gfHwgKGFsbFByb3BzW3BdID0gW10pO1xuICAgICAgcCA9PT0gXCJlYXNlXCIgfHwgYS5wdXNoKHtcbiAgICAgICAgdDogcGFyc2VGbG9hdChwcm9wKSxcbiAgICAgICAgdjogb2JqW3BdLFxuICAgICAgICBlOiBlYXNlXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn0sXG4gICAgX3BhcnNlRnVuY09yU3RyaW5nID0gZnVuY3Rpb24gX3BhcnNlRnVuY09yU3RyaW5nKHZhbHVlLCB0d2VlbiwgaSwgdGFyZ2V0LCB0YXJnZXRzKSB7XG4gIHJldHVybiBfaXNGdW5jdGlvbih2YWx1ZSkgPyB2YWx1ZS5jYWxsKHR3ZWVuLCBpLCB0YXJnZXQsIHRhcmdldHMpIDogX2lzU3RyaW5nKHZhbHVlKSAmJiB+dmFsdWUuaW5kZXhPZihcInJhbmRvbShcIikgPyBfcmVwbGFjZVJhbmRvbSh2YWx1ZSkgOiB2YWx1ZTtcbn0sXG4gICAgX3N0YWdnZXJUd2VlblByb3BzID0gX2NhbGxiYWNrTmFtZXMgKyBcInJlcGVhdCxyZXBlYXREZWxheSx5b3lvLHJlcGVhdFJlZnJlc2gseW95b0Vhc2UsZWFzZVJldmVyc2UsYXV0b1JldmVydFwiLFxuICAgIF9zdGFnZ2VyUHJvcHNUb1NraXAgPSB7fTtcblxuX2ZvckVhY2hOYW1lKF9zdGFnZ2VyVHdlZW5Qcm9wcyArIFwiLGlkLHN0YWdnZXIsZGVsYXksZHVyYXRpb24scGF1c2VkLHNjcm9sbFRyaWdnZXJcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgcmV0dXJuIF9zdGFnZ2VyUHJvcHNUb1NraXBbbmFtZV0gPSAxO1xufSk7XG5cbl9zdGFnZ2VyVHdlZW5Qcm9wcyA9IF9zdGFnZ2VyVHdlZW5Qcm9wcy5zcGxpdChcIixcIik7XG4vKlxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqIFRXRUVOXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICovXG5cbmV4cG9ydCB2YXIgVHdlZW4gPSAvKiNfX1BVUkVfXyovZnVuY3Rpb24gKF9BbmltYXRpb24yKSB7XG4gIF9pbmhlcml0c0xvb3NlKFR3ZWVuLCBfQW5pbWF0aW9uMik7XG5cbiAgZnVuY3Rpb24gVHdlZW4odGFyZ2V0cywgdmFycywgcG9zaXRpb24sIHNraXBJbmhlcml0KSB7XG4gICAgdmFyIF90aGlzMztcblxuICAgIGlmICh0eXBlb2YgdmFycyA9PT0gXCJudW1iZXJcIikge1xuICAgICAgcG9zaXRpb24uZHVyYXRpb24gPSB2YXJzO1xuICAgICAgdmFycyA9IHBvc2l0aW9uO1xuICAgICAgcG9zaXRpb24gPSBudWxsO1xuICAgIH1cblxuICAgIF90aGlzMyA9IF9BbmltYXRpb24yLmNhbGwodGhpcywgc2tpcEluaGVyaXQgPyB2YXJzIDogX2luaGVyaXREZWZhdWx0cyh2YXJzKSkgfHwgdGhpcztcbiAgICB2YXIgX3RoaXMzJHZhcnMgPSBfdGhpczMudmFycyxcbiAgICAgICAgZHVyYXRpb24gPSBfdGhpczMkdmFycy5kdXJhdGlvbixcbiAgICAgICAgZGVsYXkgPSBfdGhpczMkdmFycy5kZWxheSxcbiAgICAgICAgaW1tZWRpYXRlUmVuZGVyID0gX3RoaXMzJHZhcnMuaW1tZWRpYXRlUmVuZGVyLFxuICAgICAgICBzdGFnZ2VyID0gX3RoaXMzJHZhcnMuc3RhZ2dlcixcbiAgICAgICAgb3ZlcndyaXRlID0gX3RoaXMzJHZhcnMub3ZlcndyaXRlLFxuICAgICAgICBrZXlmcmFtZXMgPSBfdGhpczMkdmFycy5rZXlmcmFtZXMsXG4gICAgICAgIGRlZmF1bHRzID0gX3RoaXMzJHZhcnMuZGVmYXVsdHMsXG4gICAgICAgIHNjcm9sbFRyaWdnZXIgPSBfdGhpczMkdmFycy5zY3JvbGxUcmlnZ2VyLFxuICAgICAgICBwYXJlbnQgPSB2YXJzLnBhcmVudCB8fCBfZ2xvYmFsVGltZWxpbmUsXG4gICAgICAgIHBhcnNlZFRhcmdldHMgPSAoX2lzQXJyYXkodGFyZ2V0cykgfHwgX2lzVHlwZWRBcnJheSh0YXJnZXRzKSA/IF9pc051bWJlcih0YXJnZXRzWzBdKSA6IFwibGVuZ3RoXCIgaW4gdmFycykgPyBbdGFyZ2V0c10gOiB0b0FycmF5KHRhcmdldHMpLFxuICAgICAgICB0bCxcbiAgICAgICAgaSxcbiAgICAgICAgY29weSxcbiAgICAgICAgbCxcbiAgICAgICAgcCxcbiAgICAgICAgY3VyVGFyZ2V0LFxuICAgICAgICBzdGFnZ2VyRnVuYyxcbiAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlO1xuICAgIF90aGlzMy5fdGFyZ2V0cyA9IHBhcnNlZFRhcmdldHMubGVuZ3RoID8gX2hhcm5lc3MocGFyc2VkVGFyZ2V0cykgOiBfd2FybihcIkdTQVAgdGFyZ2V0IFwiICsgdGFyZ2V0cyArIFwiIG5vdCBmb3VuZC4gaHR0cHM6Ly9nc2FwLmNvbVwiLCAhX2NvbmZpZy5udWxsVGFyZ2V0V2FybikgfHwgW107XG4gICAgX3RoaXMzLl9wdExvb2t1cCA9IFtdOyAvL1Byb3BUd2VlbiBsb29rdXAuIEFuIGFycmF5IGNvbnRhaW5pbmcgYW4gb2JqZWN0IGZvciBlYWNoIHRhcmdldCwgaGF2aW5nIGtleXMgZm9yIGVhY2ggdHdlZW5pbmcgcHJvcGVydHlcblxuICAgIF90aGlzMy5fb3ZlcndyaXRlID0gb3ZlcndyaXRlO1xuXG4gICAgaWYgKGtleWZyYW1lcyB8fCBzdGFnZ2VyIHx8IF9pc0Z1bmNPclN0cmluZyhkdXJhdGlvbikgfHwgX2lzRnVuY09yU3RyaW5nKGRlbGF5KSkge1xuICAgICAgdmFycyA9IF90aGlzMy52YXJzO1xuICAgICAgdmFyIGVhc2VSZXZlcnNlID0gdmFycy5lYXNlUmV2ZXJzZSB8fCB2YXJzLnlveW9FYXNlO1xuICAgICAgdGwgPSBfdGhpczMudGltZWxpbmUgPSBuZXcgVGltZWxpbmUoe1xuICAgICAgICBkYXRhOiBcIm5lc3RlZFwiLFxuICAgICAgICBkZWZhdWx0czogZGVmYXVsdHMgfHwge30sXG4gICAgICAgIHRhcmdldHM6IHBhcmVudCAmJiBwYXJlbnQuZGF0YSA9PT0gXCJuZXN0ZWRcIiA/IHBhcmVudC52YXJzLnRhcmdldHMgOiBwYXJzZWRUYXJnZXRzXG4gICAgICB9KTsgLy8gd2UgbmVlZCB0byBzdG9yZSB0aGUgdGFyZ2V0cyBiZWNhdXNlIGZvciBzdGFnZ2VycyBhbmQga2V5ZnJhbWVzLCB3ZSBlbmQgdXAgY3JlYXRpbmcgYW4gaW5kaXZpZHVhbCB0d2VlbiBmb3IgZWFjaCBidXQgZnVuY3Rpb24tYmFzZWQgdmFsdWVzIG5lZWQgdG8ga25vdyB0aGUgaW5kZXggYW5kIHRoZSB3aG9sZSBBcnJheSBvZiB0YXJnZXRzLlxuXG4gICAgICB0bC5raWxsKCk7XG4gICAgICB0bC5wYXJlbnQgPSB0bC5fZHAgPSBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyk7XG4gICAgICB0bC5fc3RhcnQgPSAwO1xuXG4gICAgICBpZiAoc3RhZ2dlciB8fCBfaXNGdW5jT3JTdHJpbmcoZHVyYXRpb24pIHx8IF9pc0Z1bmNPclN0cmluZyhkZWxheSkpIHtcbiAgICAgICAgbCA9IHBhcnNlZFRhcmdldHMubGVuZ3RoO1xuICAgICAgICBzdGFnZ2VyRnVuYyA9IHN0YWdnZXIgJiYgZGlzdHJpYnV0ZShzdGFnZ2VyKTtcblxuICAgICAgICBpZiAoX2lzT2JqZWN0KHN0YWdnZXIpKSB7XG4gICAgICAgICAgLy91c2VycyBjYW4gcGFzcyBpbiBjYWxsYmFja3MgbGlrZSBvblN0YXJ0L29uQ29tcGxldGUgaW4gdGhlIHN0YWdnZXIgb2JqZWN0LiBUaGVzZSBzaG91bGQgZmlyZSB3aXRoIGVhY2ggaW5kaXZpZHVhbCB0d2Vlbi5cbiAgICAgICAgICBmb3IgKHAgaW4gc3RhZ2dlcikge1xuICAgICAgICAgICAgaWYgKH5fc3RhZ2dlclR3ZWVuUHJvcHMuaW5kZXhPZihwKSkge1xuICAgICAgICAgICAgICBzdGFnZ2VyVmFyc1RvTWVyZ2UgfHwgKHN0YWdnZXJWYXJzVG9NZXJnZSA9IHt9KTtcbiAgICAgICAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlW3BdID0gc3RhZ2dlcltwXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBmb3IgKGkgPSAwOyBpIDwgbDsgaSsrKSB7XG4gICAgICAgICAgY29weSA9IF9jb3B5RXhjbHVkaW5nKHZhcnMsIF9zdGFnZ2VyUHJvcHNUb1NraXApO1xuICAgICAgICAgIGNvcHkuc3RhZ2dlciA9IDA7XG4gICAgICAgICAgZWFzZVJldmVyc2UgJiYgKGNvcHkuZWFzZVJldmVyc2UgPSBlYXNlUmV2ZXJzZSk7XG4gICAgICAgICAgc3RhZ2dlclZhcnNUb01lcmdlICYmIF9tZXJnZShjb3B5LCBzdGFnZ2VyVmFyc1RvTWVyZ2UpO1xuICAgICAgICAgIGN1clRhcmdldCA9IHBhcnNlZFRhcmdldHNbaV07IC8vZG9uJ3QganVzdCBjb3B5IGR1cmF0aW9uIG9yIGRlbGF5IGJlY2F1c2UgaWYgdGhleSdyZSBhIHN0cmluZyBvciBmdW5jdGlvbiwgd2UnZCBlbmQgdXAgaW4gYW4gaW5maW5pdGUgbG9vcCBiZWNhdXNlIF9pc0Z1bmNPclN0cmluZygpIHdvdWxkIGV2YWx1YXRlIGFzIHRydWUgaW4gdGhlIGNoaWxkIHR3ZWVucywgZW50ZXJpbmcgdGhpcyBsb29wLCBldGMuIFNvIHdlIHBhcnNlIHRoZSB2YWx1ZSBzdHJhaWdodCBmcm9tIHZhcnMgYW5kIGRlZmF1bHQgdG8gMC5cblxuICAgICAgICAgIGNvcHkuZHVyYXRpb24gPSArX3BhcnNlRnVuY09yU3RyaW5nKGR1cmF0aW9uLCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIGksIGN1clRhcmdldCwgcGFyc2VkVGFyZ2V0cyk7XG4gICAgICAgICAgY29weS5kZWxheSA9ICgrX3BhcnNlRnVuY09yU3RyaW5nKGRlbGF5LCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIGksIGN1clRhcmdldCwgcGFyc2VkVGFyZ2V0cykgfHwgMCkgLSBfdGhpczMuX2RlbGF5O1xuXG4gICAgICAgICAgaWYgKCFzdGFnZ2VyICYmIGwgPT09IDEgJiYgY29weS5kZWxheSkge1xuICAgICAgICAgICAgLy8gaWYgc29tZW9uZSBkb2VzIGRlbGF5OlwicmFuZG9tKDEsIDUpXCIsIHJlcGVhdDotMSwgZm9yIGV4YW1wbGUsIHRoZSBkZWxheSBzaG91bGRuJ3QgYmUgaW5zaWRlIHRoZSByZXBlYXQuXG4gICAgICAgICAgICBfdGhpczMuX2RlbGF5ID0gZGVsYXkgPSBjb3B5LmRlbGF5O1xuICAgICAgICAgICAgX3RoaXMzLl9zdGFydCArPSBkZWxheTtcbiAgICAgICAgICAgIGNvcHkuZGVsYXkgPSAwO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRsLnRvKGN1clRhcmdldCwgY29weSwgc3RhZ2dlckZ1bmMgPyBzdGFnZ2VyRnVuYyhpLCBjdXJUYXJnZXQsIHBhcnNlZFRhcmdldHMpIDogMCk7XG4gICAgICAgICAgdGwuX2Vhc2UgPSBfZWFzZU1hcC5ub25lO1xuICAgICAgICB9XG5cbiAgICAgICAgdGwuZHVyYXRpb24oKSA/IGR1cmF0aW9uID0gZGVsYXkgPSAwIDogX3RoaXMzLnRpbWVsaW5lID0gMDsgLy8gaWYgdGhlIHRpbWVsaW5lJ3MgZHVyYXRpb24gaXMgMCwgd2UgZG9uJ3QgbmVlZCBhIHRpbWVsaW5lIGludGVybmFsbHkhXG4gICAgICB9IGVsc2UgaWYgKGtleWZyYW1lcykge1xuICAgICAgICBfaW5oZXJpdERlZmF1bHRzKF9zZXREZWZhdWx0cyh0bC52YXJzLmRlZmF1bHRzLCB7XG4gICAgICAgICAgZWFzZTogXCJub25lXCJcbiAgICAgICAgfSkpO1xuXG4gICAgICAgIHRsLl9lYXNlID0gX3BhcnNlRWFzZShrZXlmcmFtZXMuZWFzZSB8fCB2YXJzLmVhc2UgfHwgXCJub25lXCIpO1xuICAgICAgICB2YXIgdGltZSA9IDAsXG4gICAgICAgICAgICBhLFxuICAgICAgICAgICAga2YsXG4gICAgICAgICAgICB2O1xuXG4gICAgICAgIGlmIChfaXNBcnJheShrZXlmcmFtZXMpKSB7XG4gICAgICAgICAga2V5ZnJhbWVzLmZvckVhY2goZnVuY3Rpb24gKGZyYW1lKSB7XG4gICAgICAgICAgICByZXR1cm4gdGwudG8ocGFyc2VkVGFyZ2V0cywgZnJhbWUsIFwiPlwiKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0bC5kdXJhdGlvbigpOyAvLyB0byBlbnN1cmUgdGwuX2R1ciBpcyBjYWNoZWQgYmVjYXVzZSB3ZSB0YXAgaW50byBpdCBmb3IgcGVyZm9ybWFuY2UgcHVycG9zZXMgaW4gdGhlIHJlbmRlcigpIG1ldGhvZC5cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjb3B5ID0ge307XG5cbiAgICAgICAgICBmb3IgKHAgaW4ga2V5ZnJhbWVzKSB7XG4gICAgICAgICAgICBwID09PSBcImVhc2VcIiB8fCBwID09PSBcImVhc2VFYWNoXCIgfHwgX3BhcnNlS2V5ZnJhbWUocCwga2V5ZnJhbWVzW3BdLCBjb3B5LCBrZXlmcmFtZXMuZWFzZUVhY2gpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGZvciAocCBpbiBjb3B5KSB7XG4gICAgICAgICAgICBhID0gY29weVtwXS5zb3J0KGZ1bmN0aW9uIChhLCBiKSB7XG4gICAgICAgICAgICAgIHJldHVybiBhLnQgLSBiLnQ7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIHRpbWUgPSAwO1xuXG4gICAgICAgICAgICBmb3IgKGkgPSAwOyBpIDwgYS5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgICBrZiA9IGFbaV07XG4gICAgICAgICAgICAgIHYgPSB7XG4gICAgICAgICAgICAgICAgZWFzZToga2YuZSxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogKGtmLnQgLSAoaSA/IGFbaSAtIDFdLnQgOiAwKSkgLyAxMDAgKiBkdXJhdGlvblxuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICB2W3BdID0ga2YudjtcbiAgICAgICAgICAgICAgdGwudG8ocGFyc2VkVGFyZ2V0cywgdiwgdGltZSk7XG4gICAgICAgICAgICAgIHRpbWUgKz0gdi5kdXJhdGlvbjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0bC5kdXJhdGlvbigpIDwgZHVyYXRpb24gJiYgdGwudG8oe30sIHtcbiAgICAgICAgICAgIGR1cmF0aW9uOiBkdXJhdGlvbiAtIHRsLmR1cmF0aW9uKClcbiAgICAgICAgICB9KTsgLy8gaW4gY2FzZSBrZXlmcmFtZXMgZGlkbid0IGdvIHRvIDEwMCVcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBkdXJhdGlvbiB8fCBfdGhpczMuZHVyYXRpb24oZHVyYXRpb24gPSB0bC5kdXJhdGlvbigpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgX3RoaXMzLnRpbWVsaW5lID0gMDsgLy9zcGVlZCBvcHRpbWl6YXRpb24sIGZhc3RlciBsb29rdXBzIChubyBnb2luZyB1cCB0aGUgcHJvdG90eXBlIGNoYWluKVxuICAgIH1cblxuICAgIGlmIChvdmVyd3JpdGUgPT09IHRydWUgJiYgIV9zdXBwcmVzc092ZXJ3cml0ZXMpIHtcbiAgICAgIF9vdmVyd3JpdGluZ1R3ZWVuID0gX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpczMpO1xuXG4gICAgICBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHBhcnNlZFRhcmdldHMpO1xuXG4gICAgICBfb3ZlcndyaXRpbmdUd2VlbiA9IDA7XG4gICAgfVxuXG4gICAgX2FkZFRvVGltZWxpbmUocGFyZW50LCBfYXNzZXJ0VGhpc0luaXRpYWxpemVkKF90aGlzMyksIHBvc2l0aW9uKTtcblxuICAgIHZhcnMucmV2ZXJzZWQgJiYgX3RoaXMzLnJldmVyc2UoKTtcbiAgICB2YXJzLnBhdXNlZCAmJiBfdGhpczMucGF1c2VkKHRydWUpO1xuXG4gICAgaWYgKGltbWVkaWF0ZVJlbmRlciB8fCAhZHVyYXRpb24gJiYgIWtleWZyYW1lcyAmJiBfdGhpczMuX3N0YXJ0ID09PSBfcm91bmRQcmVjaXNlKHBhcmVudC5fdGltZSkgJiYgX2lzTm90RmFsc2UoaW1tZWRpYXRlUmVuZGVyKSAmJiBfaGFzTm9QYXVzZWRBbmNlc3RvcnMoX2Fzc2VydFRoaXNJbml0aWFsaXplZChfdGhpczMpKSAmJiBwYXJlbnQuZGF0YSAhPT0gXCJuZXN0ZWRcIikge1xuICAgICAgX3RoaXMzLl90VGltZSA9IC1fdGlueU51bTsgLy9mb3JjZXMgYSByZW5kZXIgd2l0aG91dCBoYXZpbmcgdG8gc2V0IHRoZSByZW5kZXIoKSBcImZvcmNlXCIgcGFyYW1ldGVyIHRvIHRydWUgYmVjYXVzZSB3ZSB3YW50IHRvIGFsbG93IGxhenlpbmcgYnkgZGVmYXVsdCAodXNpbmcgdGhlIFwiZm9yY2VcIiBwYXJhbWV0ZXIgYWx3YXlzIGZvcmNlcyBhbiBpbW1lZGlhdGUgZnVsbCByZW5kZXIpXG5cbiAgICAgIF90aGlzMy5yZW5kZXIoTWF0aC5tYXgoMCwgLWRlbGF5KSB8fCAwKTsgLy9pbiBjYXNlIGRlbGF5IGlzIG5lZ2F0aXZlXG5cbiAgICB9XG5cbiAgICBzY3JvbGxUcmlnZ2VyICYmIF9zY3JvbGxUcmlnZ2VyKF9hc3NlcnRUaGlzSW5pdGlhbGl6ZWQoX3RoaXMzKSwgc2Nyb2xsVHJpZ2dlcik7XG4gICAgcmV0dXJuIF90aGlzMztcbiAgfVxuXG4gIHZhciBfcHJvdG8zID0gVHdlZW4ucHJvdG90eXBlO1xuXG4gIF9wcm90bzMucmVuZGVyID0gZnVuY3Rpb24gcmVuZGVyKHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB7XG4gICAgdmFyIHByZXZUaW1lID0gdGhpcy5fdGltZSxcbiAgICAgICAgdER1ciA9IHRoaXMuX3REdXIsXG4gICAgICAgIGR1ciA9IHRoaXMuX2R1cixcbiAgICAgICAgaXNOZWdhdGl2ZSA9IHRvdGFsVGltZSA8IDAsXG4gICAgICAgIHRUaW1lID0gdG90YWxUaW1lID4gdER1ciAtIF90aW55TnVtICYmICFpc05lZ2F0aXZlID8gdER1ciA6IHRvdGFsVGltZSA8IF90aW55TnVtID8gMCA6IHRvdGFsVGltZSxcbiAgICAgICAgdGltZSxcbiAgICAgICAgcHQsXG4gICAgICAgIGl0ZXJhdGlvbixcbiAgICAgICAgY3ljbGVEdXJhdGlvbixcbiAgICAgICAgcHJldkl0ZXJhdGlvbixcbiAgICAgICAgaXNZb3lvLFxuICAgICAgICByYXRpbyxcbiAgICAgICAgdGltZWxpbmU7XG5cbiAgICBpZiAoIWR1cikge1xuICAgICAgX3JlbmRlclplcm9EdXJhdGlvblR3ZWVuKHRoaXMsIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICB9IGVsc2UgaWYgKHRUaW1lICE9PSB0aGlzLl90VGltZSB8fCAhdG90YWxUaW1lIHx8IGZvcmNlIHx8ICF0aGlzLl9pbml0dGVkICYmIHRoaXMuX3RUaW1lIHx8IHRoaXMuX3N0YXJ0QXQgJiYgdGhpcy5felRpbWUgPCAwICE9PSBpc05lZ2F0aXZlIHx8IHRoaXMuX2xhenkpIHtcbiAgICAgIC8vIHRoaXMgc2Vuc2VzIGlmIHdlJ3JlIGNyb3NzaW5nIG92ZXIgdGhlIHN0YXJ0IHRpbWUsIGluIHdoaWNoIGNhc2Ugd2UgbXVzdCByZWNvcmQgX3pUaW1lIGFuZCBmb3JjZSB0aGUgcmVuZGVyLCBidXQgd2UgZG8gaXQgaW4gdGhpcyBsZW5ndGh5IGNvbmRpdGlvbmFsIHdheSBmb3IgcGVyZm9ybWFuY2UgcmVhc29ucyAodXN1YWxseSB3ZSBjYW4gc2tpcCB0aGUgY2FsY3VsYXRpb25zKTogdGhpcy5faW5pdHRlZCAmJiAodGhpcy5felRpbWUgPCAwKSAhPT0gKHRvdGFsVGltZSA8IDApXG4gICAgICB0aW1lID0gdFRpbWU7XG4gICAgICB0aW1lbGluZSA9IHRoaXMudGltZWxpbmU7XG5cbiAgICAgIGlmICh0aGlzLl9yZXBlYXQpIHtcbiAgICAgICAgLy9hZGp1c3QgdGhlIHRpbWUgZm9yIHJlcGVhdHMgYW5kIHlveW9zXG4gICAgICAgIGN5Y2xlRHVyYXRpb24gPSBkdXIgKyB0aGlzLl9yRGVsYXk7XG5cbiAgICAgICAgaWYgKHRoaXMuX3JlcGVhdCA8IC0xICYmIGlzTmVnYXRpdmUpIHtcbiAgICAgICAgICByZXR1cm4gdGhpcy50b3RhbFRpbWUoY3ljbGVEdXJhdGlvbiAqIDEwMCArIHRvdGFsVGltZSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRpbWUgPSBfcm91bmRQcmVjaXNlKHRUaW1lICUgY3ljbGVEdXJhdGlvbik7IC8vcm91bmQgdG8gYXZvaWQgZmxvYXRpbmcgcG9pbnQgZXJyb3JzLiAoNCAlIDAuOCBzaG91bGQgYmUgMCBidXQgc29tZSBicm93c2VycyByZXBvcnQgaXQgYXMgMC43OTk5OTk5OSEpXG5cbiAgICAgICAgaWYgKHRUaW1lID09PSB0RHVyKSB7XG4gICAgICAgICAgLy8gdGhlIHREdXIgPT09IHRUaW1lIGlzIGZvciBlZGdlIGNhc2VzIHdoZXJlIHRoZXJlJ3MgYSBsZW5ndGh5IGRlY2ltYWwgb24gdGhlIGR1cmF0aW9uIGFuZCBpdCBtYXkgcmVhY2ggdGhlIHZlcnkgZW5kIGJ1dCB0aGUgdGltZSBpcyByZW5kZXJlZCBhcyBub3QtcXVpdGUtdGhlcmUgKHJlbWVtYmVyLCB0RHVyIGlzIHJvdW5kZWQgdG8gNCBkZWNpbWFscyB3aGVyZWFzIGR1ciBpc24ndClcbiAgICAgICAgICBpdGVyYXRpb24gPSB0aGlzLl9yZXBlYXQ7XG4gICAgICAgICAgdGltZSA9IGR1cjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwcmV2SXRlcmF0aW9uID0gX3JvdW5kUHJlY2lzZSh0VGltZSAvIGN5Y2xlRHVyYXRpb24pOyAvLyBmdWxsIGRlY2ltYWwgdmVyc2lvbiBvZiBpdGVyYXRpb25zLCBub3QgdGhlIHByZXZpb3VzIGl0ZXJhdGlvbiAod2UncmUgcmV1c2luZyBwcmV2SXRlcmF0aW9uIHZhcmlhYmxlIGZvciBlZmZpY2llbmN5KVxuXG4gICAgICAgICAgaXRlcmF0aW9uID0gfn5wcmV2SXRlcmF0aW9uO1xuXG4gICAgICAgICAgaWYgKGl0ZXJhdGlvbiAmJiBpdGVyYXRpb24gPT09IHByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgICAgICBpdGVyYXRpb24tLTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHRpbWUgPiBkdXIpIHtcbiAgICAgICAgICAgIHRpbWUgPSBkdXI7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgaXNZb3lvID0gdGhpcy5feW95byAmJiBpdGVyYXRpb24gJiAxO1xuICAgICAgICBpZiAoaXNZb3lvKSB0aW1lID0gZHVyIC0gdGltZTtcbiAgICAgICAgcHJldkl0ZXJhdGlvbiA9IF9hbmltYXRpb25DeWNsZSh0aGlzLl90VGltZSwgY3ljbGVEdXJhdGlvbik7XG5cbiAgICAgICAgaWYgKHRpbWUgPT09IHByZXZUaW1lICYmICFmb3JjZSAmJiB0aGlzLl9pbml0dGVkICYmIGl0ZXJhdGlvbiA9PT0gcHJldkl0ZXJhdGlvbikge1xuICAgICAgICAgIC8vY291bGQgYmUgZHVyaW5nIHRoZSByZXBlYXREZWxheSBwYXJ0LiBObyBuZWVkIHRvIHJlbmRlciBhbmQgZmlyZSBjYWxsYmFja3MuXG4gICAgICAgICAgdGhpcy5fdFRpbWUgPSB0VGltZTtcbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpdGVyYXRpb24gIT09IHByZXZJdGVyYXRpb24pIHtcbiAgICAgICAgICAvL3JlcGVhdFJlZnJlc2ggZnVuY3Rpb25hbGl0eVxuICAgICAgICAgIGlmICh0aGlzLnZhcnMucmVwZWF0UmVmcmVzaCAmJiAhaXNZb3lvICYmICF0aGlzLl9sb2NrICYmIHRpbWUgIT09IGN5Y2xlRHVyYXRpb24gJiYgdGhpcy5faW5pdHRlZCkge1xuICAgICAgICAgICAgLy8gdGhpcy5fdGltZSB3aWxsID09PSBjeWNsZUR1cmF0aW9uIHdoZW4gd2UgcmVuZGVyIGF0IEVYQUNUTFkgdGhlIGVuZCBvZiBhbiBpdGVyYXRpb24uIFdpdGhvdXQgdGhpcyBjb25kaXRpb24sIGl0J2Qgb2Z0ZW4gZG8gdGhlIHJlcGVhdFJlZnJlc2ggcmVuZGVyIFRXSUNFIChhZ2FpbiBvbiB0aGUgdmVyeSBuZXh0IHRpY2spLlxuICAgICAgICAgICAgdGhpcy5fbG9jayA9IGZvcmNlID0gMTsgLy9mb3JjZSwgb3RoZXJ3aXNlIGlmIGxhenkgaXMgdHJ1ZSwgdGhlIF9hdHRlbXB0SW5pdFR3ZWVuKCkgd2lsbCByZXR1cm4gYW5kIHdlJ2xsIGp1bXAgb3V0IGFuZCBnZXQgY2F1Z2h0IGJvdW5jaW5nIG9uIGVhY2ggdGljay5cblxuICAgICAgICAgICAgdGhpcy5yZW5kZXIoX3JvdW5kUHJlY2lzZShjeWNsZUR1cmF0aW9uICogaXRlcmF0aW9uKSwgdHJ1ZSkuaW52YWxpZGF0ZSgpLl9sb2NrID0gMDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLl9pbml0dGVkKSB7XG4gICAgICAgIGlmIChfYXR0ZW1wdEluaXRUd2Vlbih0aGlzLCBpc05lZ2F0aXZlID8gdG90YWxUaW1lIDogdGltZSwgZm9yY2UsIHN1cHByZXNzRXZlbnRzLCB0VGltZSkpIHtcbiAgICAgICAgICB0aGlzLl90VGltZSA9IDA7IC8vIGluIGNvbnN0cnVjdG9yIGlmIGltbWVkaWF0ZVJlbmRlciBpcyB0cnVlLCB3ZSBzZXQgX3RUaW1lIHRvIC1fdGlueU51bSB0byBoYXZlIHRoZSBwbGF5aGVhZCBjcm9zcyB0aGUgc3RhcnRpbmcgcG9pbnQgYnV0IHdlIGNhbid0IGxlYXZlIF90VGltZSBhcyBhIG5lZ2F0aXZlIG51bWJlci5cblxuICAgICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHByZXZUaW1lICE9PSB0aGlzLl90aW1lICYmICEoZm9yY2UgJiYgdGhpcy52YXJzLnJlcGVhdFJlZnJlc2ggJiYgaXRlcmF0aW9uICE9PSBwcmV2SXRlcmF0aW9uKSkge1xuICAgICAgICAgIC8vIHJhcmUgZWRnZSBjYXNlIC0gZHVyaW5nIGluaXRpYWxpemF0aW9uLCBhbiBvblVwZGF0ZSBpbiB0aGUgX3N0YXJ0QXQgKC5mcm9tVG8oKSkgbWlnaHQgZm9yY2UgdGhpcyB0d2VlbiB0byByZW5kZXIgYXQgYSBkaWZmZXJlbnQgc3BvdCBpbiB3aGljaCBjYXNlIHdlIHNob3VsZCBkaXRjaCB0aGlzIHJlbmRlcigpIGNhbGwgc28gdGhhdCBpdCBkb2Vzbid0IHJldmVydCB0aGUgdmFsdWVzLiBCdXQgd2UgYWxzbyBkb24ndCB3YW50IHRvIGR1bXAgaWYgd2UncmUgZG9pbmcgYSByZXBlYXRSZWZyZXNoIHJlbmRlciFcbiAgICAgICAgICByZXR1cm4gdGhpcztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChkdXIgIT09IHRoaXMuX2R1cikge1xuICAgICAgICAgIC8vIHdoaWxlIGluaXR0aW5nLCBhIHBsdWdpbiBsaWtlIEluZXJ0aWFQbHVnaW4gbWlnaHQgYWx0ZXIgdGhlIGR1cmF0aW9uLCBzbyByZXJ1biBmcm9tIHRoZSBzdGFydCB0byBlbnN1cmUgZXZlcnl0aGluZyByZW5kZXJzIGFzIGl0IHNob3VsZC5cbiAgICAgICAgICByZXR1cm4gdGhpcy5yZW5kZXIodG90YWxUaW1lLCBzdXBwcmVzc0V2ZW50cywgZm9yY2UpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLl9yRWFzZSkge1xuICAgICAgICB2YXIgaW52ID0gdGltZSA8IHByZXZUaW1lO1xuXG4gICAgICAgIGlmIChpbnYgIT09IHRoaXMuX2ludikge1xuICAgICAgICAgIHZhciBzZWdEdXIgPSBpbnYgPyBwcmV2VGltZSA6IGR1ciAtIHByZXZUaW1lO1xuICAgICAgICAgIHRoaXMuX2ludiA9IGludjtcbiAgICAgICAgICBpZiAodGhpcy5fZnJvbSkgdGhpcy5yYXRpbyA9IDEgLSB0aGlzLnJhdGlvO1xuICAgICAgICAgIHRoaXMuX2ludlJhdGlvID0gdGhpcy5yYXRpbztcbiAgICAgICAgICB0aGlzLl9pbnZUaW1lID0gcHJldlRpbWU7XG4gICAgICAgICAgdGhpcy5faW52UmVjaXAgPSBzZWdEdXIgPyAoaW52ID8gLTEgOiAxKSAvIHNlZ0R1ciA6IDA7XG4gICAgICAgICAgdGhpcy5faW52U2NhbGUgPSBpbnYgPyAtdGhpcy5yYXRpbyA6IDEgLSB0aGlzLnJhdGlvO1xuICAgICAgICAgIHRoaXMuX2ludkVhc2UgPSBpbnYgPyB0aGlzLl9yRWFzZSA6IHRoaXMuX2Vhc2U7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnJhdGlvID0gcmF0aW8gPSB0aGlzLl9pbnZSYXRpbyArIHRoaXMuX2ludlNjYWxlICogdGhpcy5faW52RWFzZSgodGltZSAtIHRoaXMuX2ludlRpbWUpICogdGhpcy5faW52UmVjaXApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yYXRpbyA9IHJhdGlvID0gdGhpcy5fZWFzZSh0aW1lIC8gZHVyKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuX2Zyb20pIHRoaXMucmF0aW8gPSByYXRpbyA9IDEgLSByYXRpbztcbiAgICAgIHRoaXMuX3RUaW1lID0gdFRpbWU7XG4gICAgICB0aGlzLl90aW1lID0gdGltZTtcblxuICAgICAgaWYgKCF0aGlzLl9hY3QgJiYgdGhpcy5fdHMpIHtcbiAgICAgICAgdGhpcy5fYWN0ID0gMTsgLy9hcyBsb25nIGFzIGl0J3Mgbm90IHBhdXNlZCwgZm9yY2UgaXQgdG8gYmUgYWN0aXZlIHNvIHRoYXQgaWYgdGhlIHVzZXIgcmVuZGVycyBpbmRlcGVuZGVudCBvZiB0aGUgcGFyZW50IHRpbWVsaW5lLCBpdCdsbCBiZSBmb3JjZWQgdG8gcmUtcmVuZGVyIG9uIHRoZSBuZXh0IHRpY2suXG5cbiAgICAgICAgdGhpcy5fbGF6eSA9IDA7XG4gICAgICB9XG5cbiAgICAgIGlmICghcHJldlRpbWUgJiYgdFRpbWUgJiYgIXN1cHByZXNzRXZlbnRzICYmICFwcmV2SXRlcmF0aW9uKSB7XG4gICAgICAgIF9jYWxsYmFjayh0aGlzLCBcIm9uU3RhcnRcIik7XG5cbiAgICAgICAgaWYgKHRoaXMuX3RUaW1lICE9PSB0VGltZSkge1xuICAgICAgICAgIC8vIGluIGNhc2UgdGhlIG9uU3RhcnQgdHJpZ2dlcmVkIGEgcmVuZGVyIGF0IGEgZGlmZmVyZW50IHNwb3QsIGVqZWN0LiBMaWtlIGlmIHNvbWVvbmUgZGlkIGFuaW1hdGlvbi5wYXVzZSgwLjUpIG9yIHNvbWV0aGluZyBpbnNpZGUgdGhlIG9uU3RhcnQuXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcHQgPSB0aGlzLl9wdDtcblxuICAgICAgd2hpbGUgKHB0KSB7XG4gICAgICAgIHB0LnIocmF0aW8sIHB0LmQpO1xuICAgICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgICAgfVxuXG4gICAgICB0aW1lbGluZSAmJiB0aW1lbGluZS5yZW5kZXIodG90YWxUaW1lIDwgMCA/IHRvdGFsVGltZSA6IHRpbWVsaW5lLl9kdXIgKiB0aW1lbGluZS5fZWFzZSh0aW1lIC8gdGhpcy5fZHVyKSwgc3VwcHJlc3NFdmVudHMsIGZvcmNlKSB8fCB0aGlzLl9zdGFydEF0ICYmICh0aGlzLl96VGltZSA9IHRvdGFsVGltZSk7XG5cbiAgICAgIGlmICh0aGlzLl9vblVwZGF0ZSAmJiAhc3VwcHJlc3NFdmVudHMpIHtcbiAgICAgICAgaXNOZWdhdGl2ZSAmJiBfcmV3aW5kU3RhcnRBdCh0aGlzLCB0b3RhbFRpbWUsIHN1cHByZXNzRXZlbnRzLCBmb3JjZSk7IC8vbm90ZTogZm9yIHBlcmZvcm1hbmNlIHJlYXNvbnMsIHdlIHR1Y2sgdGhpcyBjb25kaXRpb25hbCBsb2dpYyBpbnNpZGUgbGVzcyB0cmF2ZWxlZCBhcmVhcyAobW9zdCB0d2VlbnMgZG9uJ3QgaGF2ZSBhbiBvblVwZGF0ZSkuIFdlJ2QganVzdCBoYXZlIGl0IGF0IHRoZSBlbmQgYmVmb3JlIHRoZSBvbkNvbXBsZXRlLCBidXQgdGhlIHZhbHVlcyBzaG91bGQgYmUgdXBkYXRlZCBiZWZvcmUgYW55IG9uVXBkYXRlIGlzIGNhbGxlZCwgc28gd2UgQUxTTyBwdXQgaXQgaGVyZSBhbmQgdGhlbiBpZiBpdCdzIG5vdCBjYWxsZWQsIHdlIGRvIHNvIGxhdGVyIG5lYXIgdGhlIG9uQ29tcGxldGUuXG5cbiAgICAgICAgX2NhbGxiYWNrKHRoaXMsIFwib25VcGRhdGVcIik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuX3JlcGVhdCAmJiBpdGVyYXRpb24gIT09IHByZXZJdGVyYXRpb24gJiYgdGhpcy52YXJzLm9uUmVwZWF0ICYmICFzdXBwcmVzc0V2ZW50cyAmJiB0aGlzLnBhcmVudCAmJiBfY2FsbGJhY2sodGhpcywgXCJvblJlcGVhdFwiKTtcblxuICAgICAgaWYgKCh0VGltZSA9PT0gdGhpcy5fdER1ciB8fCAhdFRpbWUpICYmIHRoaXMuX3RUaW1lID09PSB0VGltZSkge1xuICAgICAgICBpc05lZ2F0aXZlICYmICF0aGlzLl9vblVwZGF0ZSAmJiBfcmV3aW5kU3RhcnRBdCh0aGlzLCB0b3RhbFRpbWUsIHRydWUsIHRydWUpO1xuICAgICAgICAodG90YWxUaW1lIHx8ICFkdXIpICYmICh0VGltZSA9PT0gdGhpcy5fdER1ciAmJiB0aGlzLl90cyA+IDAgfHwgIXRUaW1lICYmIHRoaXMuX3RzIDwgMCkgJiYgX3JlbW92ZUZyb21QYXJlbnQodGhpcywgMSk7IC8vIGRvbid0IHJlbW92ZSBpZiB3ZSdyZSByZW5kZXJpbmcgYXQgZXhhY3RseSBhIHRpbWUgb2YgMCwgYXMgdGhlcmUgY291bGQgYmUgYXV0b1JldmVydCB2YWx1ZXMgdGhhdCBzaG91bGQgZ2V0IHNldCBvbiB0aGUgbmV4dCB0aWNrIChpZiB0aGUgcGxheWhlYWQgZ29lcyBiYWNrd2FyZCBiZXlvbmQgdGhlIHN0YXJ0VGltZSwgbmVnYXRpdmUgdG90YWxUaW1lKS4gRG9uJ3QgcmVtb3ZlIGlmIHRoZSB0aW1lbGluZSBpcyByZXZlcnNlZCBhbmQgdGhlIHBsYXloZWFkIGlzbid0IGF0IDAsIG90aGVyd2lzZSB0bC5wcm9ncmVzcygxKS5yZXZlcnNlKCkgd29uJ3Qgd29yay4gT25seSByZW1vdmUgaWYgdGhlIHBsYXloZWFkIGlzIGF0IHRoZSBlbmQgYW5kIHRpbWVTY2FsZSBpcyBwb3NpdGl2ZSwgb3IgaWYgdGhlIHBsYXloZWFkIGlzIGF0IDAgYW5kIHRoZSB0aW1lU2NhbGUgaXMgbmVnYXRpdmUuXG5cbiAgICAgICAgaWYgKCFzdXBwcmVzc0V2ZW50cyAmJiAhKGlzTmVnYXRpdmUgJiYgIXByZXZUaW1lKSAmJiAodFRpbWUgfHwgcHJldlRpbWUgfHwgaXNZb3lvKSkge1xuICAgICAgICAgIC8vIGlmIHByZXZUaW1lIGFuZCB0VGltZSBhcmUgemVybywgd2Ugc2hvdWxkbid0IGZpcmUgdGhlIG9uUmV2ZXJzZUNvbXBsZXRlLiBUaGlzIGNvdWxkIGhhcHBlbiBpZiB5b3UgZ3NhcC50byguLi4ge3BhdXNlZDp0cnVlfSkucGxheSgpO1xuICAgICAgICAgIF9jYWxsYmFjayh0aGlzLCB0VGltZSA9PT0gdER1ciA/IFwib25Db21wbGV0ZVwiIDogXCJvblJldmVyc2VDb21wbGV0ZVwiLCB0cnVlKTtcblxuICAgICAgICAgIHRoaXMuX3Byb20gJiYgISh0VGltZSA8IHREdXIgJiYgdGhpcy50aW1lU2NhbGUoKSA+IDApICYmIHRoaXMuX3Byb20oKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIF9wcm90bzMudGFyZ2V0cyA9IGZ1bmN0aW9uIHRhcmdldHMoKSB7XG4gICAgcmV0dXJuIHRoaXMuX3RhcmdldHM7XG4gIH07XG5cbiAgX3Byb3RvMy5pbnZhbGlkYXRlID0gZnVuY3Rpb24gaW52YWxpZGF0ZShzb2Z0KSB7XG4gICAgLy8gXCJzb2Z0XCIgZ2l2ZXMgdXMgYSB3YXkgdG8gY2xlYXIgb3V0IGV2ZXJ5dGhpbmcgRVhDRVBUIHRoZSByZWNvcmRlZCBwcmUtXCJmcm9tXCIgcG9ydGlvbiBvZiBmcm9tKCkgdHdlZW5zLiBPdGhlcndpc2UsIGZvciBleGFtcGxlLCBpZiB5b3UgdHdlZW4ucHJvZ3Jlc3MoMSkucmVuZGVyKDAsIHRydWUgdHJ1ZSkuaW52YWxpZGF0ZSgpLCB0aGUgXCJmcm9tXCIgdmFsdWVzIHdvdWxkIHBlcnNpc3QgYW5kIHRoZW4gb24gdGhlIG5leHQgcmVuZGVyLCB0aGUgZnJvbSgpIHR3ZWVucyB3b3VsZCBpbml0aWFsaXplIGFuZCB0aGUgY3VycmVudCB2YWx1ZSB3b3VsZCBtYXRjaCB0aGUgXCJmcm9tXCIgdmFsdWVzLCB0aHVzIGFuaW1hdGUgZnJvbSB0aGUgc2FtZSB2YWx1ZSB0byB0aGUgc2FtZSB2YWx1ZSAobm8gYW5pbWF0aW9uKS4gV2UgdGFwIGludG8gdGhpcyBpbiBTY3JvbGxUcmlnZ2VyJ3MgcmVmcmVzaCgpIHdoZXJlIHdlIG11c3QgcHVzaCBhIHR3ZWVuIHRvIGNvbXBsZXRpb24gYW5kIHRoZW4gYmFjayBhZ2FpbiBidXQgaG9ub3IgaXRzIGluaXQgc3RhdGUgaW4gY2FzZSB0aGUgdHdlZW4gaXMgZGVwZW5kZW50IG9uIGFub3RoZXIgdHdlZW4gZnVydGhlciB1cCBvbiB0aGUgcGFnZS5cbiAgICAoIXNvZnQgfHwgIXRoaXMudmFycy5ydW5CYWNrd2FyZHMpICYmICh0aGlzLl9zdGFydEF0ID0gMCk7XG4gICAgdGhpcy5fcHQgPSB0aGlzLl9vcCA9IHRoaXMuX29uVXBkYXRlID0gdGhpcy5fbGF6eSA9IHRoaXMucmF0aW8gPSAwO1xuICAgIHRoaXMuX3B0TG9va3VwID0gW107XG4gICAgdGhpcy50aW1lbGluZSAmJiB0aGlzLnRpbWVsaW5lLmludmFsaWRhdGUoc29mdCk7XG4gICAgcmV0dXJuIF9BbmltYXRpb24yLnByb3RvdHlwZS5pbnZhbGlkYXRlLmNhbGwodGhpcywgc29mdCk7XG4gIH07XG5cbiAgX3Byb3RvMy5yZXNldFRvID0gZnVuY3Rpb24gcmVzZXRUbyhwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIHNraXBSZWN1cnNpb24pIHtcbiAgICBfdGlja2VyQWN0aXZlIHx8IF90aWNrZXIud2FrZSgpO1xuICAgIHRoaXMuX3RzIHx8IHRoaXMucGxheSgpO1xuICAgIHZhciB0aW1lID0gTWF0aC5taW4odGhpcy5fZHVyLCAodGhpcy5fZHAuX3RpbWUgLSB0aGlzLl9zdGFydCkgKiB0aGlzLl90cyksXG4gICAgICAgIHJhdGlvO1xuICAgIHRoaXMuX2luaXR0ZWQgfHwgX2luaXRUd2Vlbih0aGlzLCB0aW1lKTtcbiAgICByYXRpbyA9IHRoaXMuX2Vhc2UodGltZSAvIHRoaXMuX2R1cik7IC8vIGRvbid0IGp1c3QgZ2V0IHR3ZWVuLnJhdGlvIGJlY2F1c2UgaXQgbWF5IG5vdCBoYXZlIHJlbmRlcmVkIHlldC5cbiAgICAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gdG8gYWxsb3cgYW4gb2JqZWN0IHdpdGggbXVsdGlwbGUgdmFsdWVzIHRvIHVwZGF0ZSwgbGlrZSB0d2Vlbi5yZXNldFRvKHt4OiAxMDAsIHk6IDIwMH0pOyBBdCB0aGlzIHBvaW50LCBpdCBkb2Vzbid0IHNlZW0gd29ydGggdGhlIGFkZGVkIGtiIGdpdmVuIHRoZSBmYWN0IHRoYXQgbW9zdCB1c2VycyB3aWxsIGxpa2VseSBvcHQgZm9yIHRoZSBjb252ZW5pZW50IGdzYXAucXVpY2tUbygpIHdheSBvZiBpbnRlcmFjdGluZyB3aXRoIHRoaXMgbWV0aG9kLlxuICAgIC8vIGlmIChfaXNPYmplY3QocHJvcGVydHkpKSB7IC8vIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvblxuICAgIC8vIFx0Zm9yIChwIGluIHByb3BlcnR5KSB7XG4gICAgLy8gXHRcdGlmIChfdXBkYXRlUHJvcFR3ZWVucyh0aGlzLCBwLCBwcm9wZXJ0eVtwXSwgdmFsdWUgPyB2YWx1ZVtwXSA6IG51bGwsIHN0YXJ0LCByYXRpbywgdGltZSkpIHtcbiAgICAvLyBcdFx0XHRyZXR1cm4gdGhpcy5yZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSk7IC8vIGlmIGEgUHJvcFR3ZWVuIHdhc24ndCBmb3VuZCBmb3IgdGhlIHByb3BlcnR5LCBpdCdsbCBnZXQgZm9yY2VkIHdpdGggYSByZS1pbml0aWFsaXphdGlvbiBzbyB3ZSBuZWVkIHRvIGp1bXAgb3V0IGFuZCBzdGFydCBvdmVyIGFnYWluLlxuICAgIC8vIFx0XHR9XG4gICAgLy8gXHR9XG4gICAgLy8gfSBlbHNlIHtcblxuICAgIGlmIChfdXBkYXRlUHJvcFR3ZWVucyh0aGlzLCBwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIHJhdGlvLCB0aW1lLCBza2lwUmVjdXJzaW9uKSkge1xuICAgICAgcmV0dXJuIHRoaXMucmVzZXRUbyhwcm9wZXJ0eSwgdmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUsIDEpOyAvLyBpZiBhIFByb3BUd2VlbiB3YXNuJ3QgZm91bmQgZm9yIHRoZSBwcm9wZXJ0eSwgaXQnbGwgZ2V0IGZvcmNlZCB3aXRoIGEgcmUtaW5pdGlhbGl6YXRpb24gc28gd2UgbmVlZCB0byBqdW1wIG91dCBhbmQgc3RhcnQgb3ZlciBhZ2Fpbi5cbiAgICB9IC8vfVxuXG5cbiAgICBfYWxpZ25QbGF5aGVhZCh0aGlzLCAwKTtcblxuICAgIHRoaXMucGFyZW50IHx8IF9hZGRMaW5rZWRMaXN0SXRlbSh0aGlzLl9kcCwgdGhpcywgXCJfZmlyc3RcIiwgXCJfbGFzdFwiLCB0aGlzLl9kcC5fc29ydCA/IFwiX3N0YXJ0XCIgOiAwKTtcbiAgICByZXR1cm4gdGhpcy5yZW5kZXIoMCk7XG4gIH07XG5cbiAgX3Byb3RvMy5raWxsID0gZnVuY3Rpb24ga2lsbCh0YXJnZXRzLCB2YXJzKSB7XG4gICAgaWYgKHZhcnMgPT09IHZvaWQgMCkge1xuICAgICAgdmFycyA9IFwiYWxsXCI7XG4gICAgfVxuXG4gICAgaWYgKCF0YXJnZXRzICYmICghdmFycyB8fCB2YXJzID09PSBcImFsbFwiKSkge1xuICAgICAgdGhpcy5fbGF6eSA9IHRoaXMuX3B0ID0gMDtcbiAgICAgIHRoaXMucGFyZW50ID8gX2ludGVycnVwdCh0aGlzKSA6IHRoaXMuc2Nyb2xsVHJpZ2dlciAmJiB0aGlzLnNjcm9sbFRyaWdnZXIua2lsbCghIV9yZXZlcnRpbmcpO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGltZWxpbmUpIHtcbiAgICAgIHZhciB0RHVyID0gdGhpcy50aW1lbGluZS50b3RhbER1cmF0aW9uKCk7XG4gICAgICB0aGlzLnRpbWVsaW5lLmtpbGxUd2VlbnNPZih0YXJnZXRzLCB2YXJzLCBfb3ZlcndyaXRpbmdUd2VlbiAmJiBfb3ZlcndyaXRpbmdUd2Vlbi52YXJzLm92ZXJ3cml0ZSAhPT0gdHJ1ZSkuX2ZpcnN0IHx8IF9pbnRlcnJ1cHQodGhpcyk7IC8vIGlmIG5vdGhpbmcgaXMgbGVmdCB0d2VlbmluZywgaW50ZXJydXB0LlxuXG4gICAgICB0aGlzLnBhcmVudCAmJiB0RHVyICE9PSB0aGlzLnRpbWVsaW5lLnRvdGFsRHVyYXRpb24oKSAmJiBfc2V0RHVyYXRpb24odGhpcywgdGhpcy5fZHVyICogdGhpcy50aW1lbGluZS5fdER1ciAvIHREdXIsIDAsIDEpOyAvLyBpZiBhIG5lc3RlZCB0d2VlbiBpcyBraWxsZWQgdGhhdCBjaGFuZ2VzIHRoZSBkdXJhdGlvbiwgaXQgc2hvdWxkIGFmZmVjdCB0aGlzIHR3ZWVuJ3MgZHVyYXRpb24uIFdlIG11c3QgdXNlIHRoZSByYXRpbywgdGhvdWdoLCBiZWNhdXNlIHNvbWV0aW1lcyB0aGUgaW50ZXJuYWwgdGltZWxpbmUgaXMgc3RyZXRjaGVkIGxpa2UgZm9yIGtleWZyYW1lcyB3aGVyZSB0aGV5IGRvbid0IGFsbCBhZGQgdXAgdG8gd2hhdGV2ZXIgdGhlIHBhcmVudCB0d2VlbidzIGR1cmF0aW9uIHdhcyBzZXQgdG8uXG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH1cblxuICAgIHZhciBwYXJzZWRUYXJnZXRzID0gdGhpcy5fdGFyZ2V0cyxcbiAgICAgICAga2lsbGluZ1RhcmdldHMgPSB0YXJnZXRzID8gdG9BcnJheSh0YXJnZXRzKSA6IHBhcnNlZFRhcmdldHMsXG4gICAgICAgIHByb3BUd2Vlbkxvb2t1cCA9IHRoaXMuX3B0TG9va3VwLFxuICAgICAgICBmaXJzdFBUID0gdGhpcy5fcHQsXG4gICAgICAgIG92ZXJ3cml0dGVuUHJvcHMsXG4gICAgICAgIGN1ckxvb2t1cCxcbiAgICAgICAgY3VyT3ZlcndyaXRlUHJvcHMsXG4gICAgICAgIHByb3BzLFxuICAgICAgICBwLFxuICAgICAgICBwdCxcbiAgICAgICAgaTtcblxuICAgIGlmICgoIXZhcnMgfHwgdmFycyA9PT0gXCJhbGxcIikgJiYgX2FycmF5c01hdGNoKHBhcnNlZFRhcmdldHMsIGtpbGxpbmdUYXJnZXRzKSkge1xuICAgICAgdmFycyA9PT0gXCJhbGxcIiAmJiAodGhpcy5fcHQgPSAwKTtcbiAgICAgIHJldHVybiBfaW50ZXJydXB0KHRoaXMpO1xuICAgIH1cblxuICAgIG92ZXJ3cml0dGVuUHJvcHMgPSB0aGlzLl9vcCA9IHRoaXMuX29wIHx8IFtdO1xuXG4gICAgaWYgKHZhcnMgIT09IFwiYWxsXCIpIHtcbiAgICAgIC8vc28gcGVvcGxlIGNhbiBwYXNzIGluIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgcHJvcGVydHkgbmFtZXNcbiAgICAgIGlmIChfaXNTdHJpbmcodmFycykpIHtcbiAgICAgICAgcCA9IHt9O1xuXG4gICAgICAgIF9mb3JFYWNoTmFtZSh2YXJzLCBmdW5jdGlvbiAobmFtZSkge1xuICAgICAgICAgIHJldHVybiBwW25hbWVdID0gMTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgdmFycyA9IHA7XG4gICAgICB9XG5cbiAgICAgIHZhcnMgPSBfYWRkQWxpYXNlc1RvVmFycyhwYXJzZWRUYXJnZXRzLCB2YXJzKTtcbiAgICB9XG5cbiAgICBpID0gcGFyc2VkVGFyZ2V0cy5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tKSB7XG4gICAgICBpZiAofmtpbGxpbmdUYXJnZXRzLmluZGV4T2YocGFyc2VkVGFyZ2V0c1tpXSkpIHtcbiAgICAgICAgY3VyTG9va3VwID0gcHJvcFR3ZWVuTG9va3VwW2ldO1xuXG4gICAgICAgIGlmICh2YXJzID09PSBcImFsbFwiKSB7XG4gICAgICAgICAgb3ZlcndyaXR0ZW5Qcm9wc1tpXSA9IHZhcnM7XG4gICAgICAgICAgcHJvcHMgPSBjdXJMb29rdXA7XG4gICAgICAgICAgY3VyT3ZlcndyaXRlUHJvcHMgPSB7fTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdXJPdmVyd3JpdGVQcm9wcyA9IG92ZXJ3cml0dGVuUHJvcHNbaV0gPSBvdmVyd3JpdHRlblByb3BzW2ldIHx8IHt9O1xuICAgICAgICAgIHByb3BzID0gdmFycztcbiAgICAgICAgfVxuXG4gICAgICAgIGZvciAocCBpbiBwcm9wcykge1xuICAgICAgICAgIHB0ID0gY3VyTG9va3VwICYmIGN1ckxvb2t1cFtwXTtcblxuICAgICAgICAgIGlmIChwdCkge1xuICAgICAgICAgICAgaWYgKCEoXCJraWxsXCIgaW4gcHQuZCkgfHwgcHQuZC5raWxsKHApID09PSB0cnVlKSB7XG4gICAgICAgICAgICAgIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSh0aGlzLCBwdCwgXCJfcHRcIik7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGRlbGV0ZSBjdXJMb29rdXBbcF07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGN1ck92ZXJ3cml0ZVByb3BzICE9PSBcImFsbFwiKSB7XG4gICAgICAgICAgICBjdXJPdmVyd3JpdGVQcm9wc1twXSA9IDE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5faW5pdHRlZCAmJiAhdGhpcy5fcHQgJiYgZmlyc3RQVCAmJiBfaW50ZXJydXB0KHRoaXMpOyAvL2lmIGFsbCB0d2VlbmluZyBwcm9wZXJ0aWVzIGFyZSBraWxsZWQsIGtpbGwgdGhlIHR3ZWVuLiBXaXRob3V0IHRoaXMgbGluZSwgaWYgdGhlcmUncyBhIHR3ZWVuIHdpdGggbXVsdGlwbGUgdGFyZ2V0cyBhbmQgdGhlbiB5b3Uga2lsbFR3ZWVuc09mKCkgZWFjaCB0YXJnZXQgaW5kaXZpZHVhbGx5LCB0aGUgdHdlZW4gd291bGQgdGVjaG5pY2FsbHkgc3RpbGwgcmVtYWluIGFjdGl2ZSBhbmQgZmlyZSBpdHMgb25Db21wbGV0ZSBldmVuIHRob3VnaCB0aGVyZSBhcmVuJ3QgYW55IG1vcmUgcHJvcGVydGllcyB0d2VlbmluZy5cblxuICAgIHJldHVybiB0aGlzO1xuICB9O1xuXG4gIFR3ZWVuLnRvID0gZnVuY3Rpb24gdG8odGFyZ2V0cywgdmFycykge1xuICAgIHJldHVybiBuZXcgVHdlZW4odGFyZ2V0cywgdmFycywgYXJndW1lbnRzWzJdKTtcbiAgfTtcblxuICBUd2Vlbi5mcm9tID0gZnVuY3Rpb24gZnJvbSh0YXJnZXRzLCB2YXJzKSB7XG4gICAgcmV0dXJuIF9jcmVhdGVUd2VlblR5cGUoMSwgYXJndW1lbnRzKTtcbiAgfTtcblxuICBUd2Vlbi5kZWxheWVkQ2FsbCA9IGZ1bmN0aW9uIGRlbGF5ZWRDYWxsKGRlbGF5LCBjYWxsYmFjaywgcGFyYW1zLCBzY29wZSkge1xuICAgIHJldHVybiBuZXcgVHdlZW4oY2FsbGJhY2ssIDAsIHtcbiAgICAgIGltbWVkaWF0ZVJlbmRlcjogZmFsc2UsXG4gICAgICBsYXp5OiBmYWxzZSxcbiAgICAgIG92ZXJ3cml0ZTogZmFsc2UsXG4gICAgICBkZWxheTogZGVsYXksXG4gICAgICBvbkNvbXBsZXRlOiBjYWxsYmFjayxcbiAgICAgIG9uUmV2ZXJzZUNvbXBsZXRlOiBjYWxsYmFjayxcbiAgICAgIG9uQ29tcGxldGVQYXJhbXM6IHBhcmFtcyxcbiAgICAgIG9uUmV2ZXJzZUNvbXBsZXRlUGFyYW1zOiBwYXJhbXMsXG4gICAgICBjYWxsYmFja1Njb3BlOiBzY29wZVxuICAgIH0pOyAvLyB3ZSBtdXN0IHVzZSBvblJldmVyc2VDb21wbGV0ZSB0b28gZm9yIHRoaW5ncyBsaWtlIHRpbWVsaW5lLmFkZCgoKSA9PiB7Li4ufSkgd2hpY2ggc2hvdWxkIGJlIHRyaWdnZXJlZCBpbiBCT1RIIGRpcmVjdGlvbnMgKGZvcndhcmQgYW5kIHJldmVyc2UpXG4gIH07XG5cbiAgVHdlZW4uZnJvbVRvID0gZnVuY3Rpb24gZnJvbVRvKHRhcmdldHMsIGZyb21WYXJzLCB0b1ZhcnMpIHtcbiAgICByZXR1cm4gX2NyZWF0ZVR3ZWVuVHlwZSgyLCBhcmd1bWVudHMpO1xuICB9O1xuXG4gIFR3ZWVuLnNldCA9IGZ1bmN0aW9uIHNldCh0YXJnZXRzLCB2YXJzKSB7XG4gICAgdmFycy5kdXJhdGlvbiA9IDA7XG4gICAgdmFycy5yZXBlYXREZWxheSB8fCAodmFycy5yZXBlYXQgPSAwKTtcbiAgICByZXR1cm4gbmV3IFR3ZWVuKHRhcmdldHMsIHZhcnMpO1xuICB9O1xuXG4gIFR3ZWVuLmtpbGxUd2VlbnNPZiA9IGZ1bmN0aW9uIGtpbGxUd2VlbnNPZih0YXJnZXRzLCBwcm9wcywgb25seUFjdGl2ZSkge1xuICAgIHJldHVybiBfZ2xvYmFsVGltZWxpbmUua2lsbFR3ZWVuc09mKHRhcmdldHMsIHByb3BzLCBvbmx5QWN0aXZlKTtcbiAgfTtcblxuICByZXR1cm4gVHdlZW47XG59KEFuaW1hdGlvbik7XG5cbl9zZXREZWZhdWx0cyhUd2Vlbi5wcm90b3R5cGUsIHtcbiAgX3RhcmdldHM6IFtdLFxuICBfbGF6eTogMCxcbiAgX3N0YXJ0QXQ6IDAsXG4gIF9vcDogMCxcbiAgX29uSW5pdDogMFxufSk7IC8vYWRkIHRoZSBwZXJ0aW5lbnQgdGltZWxpbmUgbWV0aG9kcyB0byBUd2VlbiBpbnN0YW5jZXMgc28gdGhhdCB1c2VycyBjYW4gY2hhaW4gY29udmVuaWVudGx5IGFuZCBjcmVhdGUgYSB0aW1lbGluZSBhdXRvbWF0aWNhbGx5LiAocmVtb3ZlZCBkdWUgdG8gY29uY2VybnMgdGhhdCBpdCdkIHVsdGltYXRlbHkgYWRkIHRvIG1vcmUgY29uZnVzaW9uIGVzcGVjaWFsbHkgZm9yIGJlZ2lubmVycylcbi8vIF9mb3JFYWNoTmFtZShcInRvLGZyb20sZnJvbVRvLHNldCxjYWxsLGFkZCxhZGRMYWJlbCxhZGRQYXVzZVwiLCBuYW1lID0+IHtcbi8vIFx0VHdlZW4ucHJvdG90eXBlW25hbWVdID0gZnVuY3Rpb24oKSB7XG4vLyBcdFx0bGV0IHRsID0gbmV3IFRpbWVsaW5lKCk7XG4vLyBcdFx0cmV0dXJuIF9hZGRUb1RpbWVsaW5lKHRsLCB0aGlzKVtuYW1lXS5hcHBseSh0bCwgdG9BcnJheShhcmd1bWVudHMpKTtcbi8vIFx0fVxuLy8gfSk7XG4vL2ZvciBiYWNrd2FyZCBjb21wYXRpYmlsaXR5LiBMZXZlcmFnZSB0aGUgdGltZWxpbmUgY2FsbHMuXG5cblxuX2ZvckVhY2hOYW1lKFwic3RhZ2dlclRvLHN0YWdnZXJGcm9tLHN0YWdnZXJGcm9tVG9cIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgVHdlZW5bbmFtZV0gPSBmdW5jdGlvbiAoKSB7XG4gICAgdmFyIHRsID0gbmV3IFRpbWVsaW5lKCksXG4gICAgICAgIHBhcmFtcyA9IF9zbGljZS5jYWxsKGFyZ3VtZW50cywgMCk7XG5cbiAgICBwYXJhbXMuc3BsaWNlKG5hbWUgPT09IFwic3RhZ2dlckZyb21Ub1wiID8gNSA6IDQsIDAsIDApO1xuICAgIHJldHVybiB0bFtuYW1lXS5hcHBseSh0bCwgcGFyYW1zKTtcbiAgfTtcbn0pO1xuLypcbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKiBQUk9QVFdFRU5cbiAqIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gKi9cblxuXG52YXIgX3NldHRlclBsYWluID0gZnVuY3Rpb24gX3NldHRlclBsYWluKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXRbcHJvcGVydHldID0gdmFsdWU7XG59LFxuICAgIF9zZXR0ZXJGdW5jID0gZnVuY3Rpb24gX3NldHRlckZ1bmModGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldFtwcm9wZXJ0eV0odmFsdWUpO1xufSxcbiAgICBfc2V0dGVyRnVuY1dpdGhQYXJhbSA9IGZ1bmN0aW9uIF9zZXR0ZXJGdW5jV2l0aFBhcmFtKHRhcmdldCwgcHJvcGVydHksIHZhbHVlLCBkYXRhKSB7XG4gIHJldHVybiB0YXJnZXRbcHJvcGVydHldKGRhdGEuZnAsIHZhbHVlKTtcbn0sXG4gICAgX3NldHRlckF0dHJpYnV0ZSA9IGZ1bmN0aW9uIF9zZXR0ZXJBdHRyaWJ1dGUodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldC5zZXRBdHRyaWJ1dGUocHJvcGVydHksIHZhbHVlKTtcbn0sXG4gICAgX2dldFNldHRlciA9IGZ1bmN0aW9uIF9nZXRTZXR0ZXIodGFyZ2V0LCBwcm9wZXJ0eSkge1xuICByZXR1cm4gX2lzRnVuY3Rpb24odGFyZ2V0W3Byb3BlcnR5XSkgPyBfc2V0dGVyRnVuYyA6IF9pc1VuZGVmaW5lZCh0YXJnZXRbcHJvcGVydHldKSAmJiB0YXJnZXQuc2V0QXR0cmlidXRlID8gX3NldHRlckF0dHJpYnV0ZSA6IF9zZXR0ZXJQbGFpbjtcbn0sXG4gICAgX3JlbmRlclBsYWluID0gZnVuY3Rpb24gX3JlbmRlclBsYWluKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgTWF0aC5yb3VuZCgoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pICogMTAwMDAwMCkgLyAxMDAwMDAwLCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlckJvb2xlYW4gPSBmdW5jdGlvbiBfcmVuZGVyQm9vbGVhbihyYXRpbywgZGF0YSkge1xuICByZXR1cm4gZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsICEhKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSwgZGF0YSk7XG59LFxuICAgIF9yZW5kZXJDb21wbGV4U3RyaW5nID0gZnVuY3Rpb24gX3JlbmRlckNvbXBsZXhTdHJpbmcocmF0aW8sIGRhdGEpIHtcbiAgdmFyIHB0ID0gZGF0YS5fcHQsXG4gICAgICBzID0gXCJcIjtcblxuICBpZiAoIXJhdGlvICYmIGRhdGEuYikge1xuICAgIC8vYiA9IGJlZ2lubmluZyBzdHJpbmdcbiAgICBzID0gZGF0YS5iO1xuICB9IGVsc2UgaWYgKHJhdGlvID09PSAxICYmIGRhdGEuZSkge1xuICAgIC8vZSA9IGVuZGluZyBzdHJpbmdcbiAgICBzID0gZGF0YS5lO1xuICB9IGVsc2Uge1xuICAgIHdoaWxlIChwdCkge1xuICAgICAgcyA9IHB0LnAgKyAocHQubSA/IHB0Lm0ocHQucyArIHB0LmMgKiByYXRpbykgOiBNYXRoLnJvdW5kKChwdC5zICsgcHQuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwKSArIHM7IC8vd2UgdXNlIHRoZSBcInBcIiBwcm9wZXJ0eSBmb3IgdGhlIHRleHQgaW5iZXR3ZWVuIChsaWtlIGEgc3VmZml4KS4gQW5kIGluIHRoZSBjb250ZXh0IG9mIGEgY29tcGxleCBzdHJpbmcsIHRoZSBtb2RpZmllciAobSkgaXMgdHlwaWNhbGx5IGp1c3QgTWF0aC5yb3VuZCgpLCBsaWtlIGZvciBSR0IgY29sb3JzLlxuXG4gICAgICBwdCA9IHB0Ll9uZXh0O1xuICAgIH1cblxuICAgIHMgKz0gZGF0YS5jOyAvL3dlIHVzZSB0aGUgXCJjXCIgb2YgdGhlIFByb3BUd2VlbiB0byBzdG9yZSB0aGUgZmluYWwgY2h1bmsgb2Ygbm9uLW51bWVyaWMgdGV4dC5cbiAgfVxuXG4gIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCBzLCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlclByb3BUd2VlbnMgPSBmdW5jdGlvbiBfcmVuZGVyUHJvcFR3ZWVucyhyYXRpbywgZGF0YSkge1xuICB2YXIgcHQgPSBkYXRhLl9wdDtcblxuICB3aGlsZSAocHQpIHtcbiAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICBwdCA9IHB0Ll9uZXh0O1xuICB9XG59LFxuICAgIF9hZGRQbHVnaW5Nb2RpZmllciA9IGZ1bmN0aW9uIF9hZGRQbHVnaW5Nb2RpZmllcihtb2RpZmllciwgdHdlZW4sIHRhcmdldCwgcHJvcGVydHkpIHtcbiAgdmFyIHB0ID0gdGhpcy5fcHQsXG4gICAgICBuZXh0O1xuXG4gIHdoaWxlIChwdCkge1xuICAgIG5leHQgPSBwdC5fbmV4dDtcbiAgICBwdC5wID09PSBwcm9wZXJ0eSAmJiBwdC5tb2RpZmllcihtb2RpZmllciwgdHdlZW4sIHRhcmdldCk7XG4gICAgcHQgPSBuZXh0O1xuICB9XG59LFxuICAgIF9raWxsUHJvcFR3ZWVuc09mID0gZnVuY3Rpb24gX2tpbGxQcm9wVHdlZW5zT2YocHJvcGVydHkpIHtcbiAgdmFyIHB0ID0gdGhpcy5fcHQsXG4gICAgICBoYXNOb25EZXBlbmRlbnRSZW1haW5pbmcsXG4gICAgICBuZXh0O1xuXG4gIHdoaWxlIChwdCkge1xuICAgIG5leHQgPSBwdC5fbmV4dDtcblxuICAgIGlmIChwdC5wID09PSBwcm9wZXJ0eSAmJiAhcHQub3AgfHwgcHQub3AgPT09IHByb3BlcnR5KSB7XG4gICAgICBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0odGhpcywgcHQsIFwiX3B0XCIpO1xuICAgIH0gZWxzZSBpZiAoIXB0LmRlcCkge1xuICAgICAgaGFzTm9uRGVwZW5kZW50UmVtYWluaW5nID0gMTtcbiAgICB9XG5cbiAgICBwdCA9IG5leHQ7XG4gIH1cblxuICByZXR1cm4gIWhhc05vbkRlcGVuZGVudFJlbWFpbmluZztcbn0sXG4gICAgX3NldHRlcldpdGhNb2RpZmllciA9IGZ1bmN0aW9uIF9zZXR0ZXJXaXRoTW9kaWZpZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEpIHtcbiAgZGF0YS5tU2V0KHRhcmdldCwgcHJvcGVydHksIGRhdGEubS5jYWxsKGRhdGEudHdlZW4sIHZhbHVlLCBkYXRhLm10KSwgZGF0YSk7XG59LFxuICAgIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkgPSBmdW5jdGlvbiBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5KHBhcmVudCkge1xuICB2YXIgcHQgPSBwYXJlbnQuX3B0LFxuICAgICAgbmV4dCxcbiAgICAgIHB0MixcbiAgICAgIGZpcnN0LFxuICAgICAgbGFzdDsgLy9zb3J0cyB0aGUgUHJvcFR3ZWVuIGxpbmtlZCBsaXN0IGluIG9yZGVyIG9mIHByaW9yaXR5IGJlY2F1c2Ugc29tZSBwbHVnaW5zIG5lZWQgdG8gZG8gdGhlaXIgd29yayBhZnRlciBBTEwgb2YgdGhlIFByb3BUd2VlbnMgd2VyZSBjcmVhdGVkIChsaWtlIFJvdW5kUHJvcHNQbHVnaW4gYW5kIE1vZGlmaWVyc1BsdWdpbilcblxuICB3aGlsZSAocHQpIHtcbiAgICBuZXh0ID0gcHQuX25leHQ7XG4gICAgcHQyID0gZmlyc3Q7XG5cbiAgICB3aGlsZSAocHQyICYmIHB0Mi5wciA+IHB0LnByKSB7XG4gICAgICBwdDIgPSBwdDIuX25leHQ7XG4gICAgfVxuXG4gICAgaWYgKHB0Ll9wcmV2ID0gcHQyID8gcHQyLl9wcmV2IDogbGFzdCkge1xuICAgICAgcHQuX3ByZXYuX25leHQgPSBwdDtcbiAgICB9IGVsc2Uge1xuICAgICAgZmlyc3QgPSBwdDtcbiAgICB9XG5cbiAgICBpZiAocHQuX25leHQgPSBwdDIpIHtcbiAgICAgIHB0Mi5fcHJldiA9IHB0O1xuICAgIH0gZWxzZSB7XG4gICAgICBsYXN0ID0gcHQ7XG4gICAgfVxuXG4gICAgcHQgPSBuZXh0O1xuICB9XG5cbiAgcGFyZW50Ll9wdCA9IGZpcnN0O1xufTsgLy9Qcm9wVHdlZW4ga2V5OiB0ID0gdGFyZ2V0LCBwID0gcHJvcCwgciA9IHJlbmRlcmVyLCBkID0gZGF0YSwgcyA9IHN0YXJ0LCBjID0gY2hhbmdlLCBvcCA9IG92ZXJ3cml0ZVByb3BlcnR5IChPTkxZIHBvcHVsYXRlZCB3aGVuIGl0J3MgZGlmZmVyZW50IHRoYW4gcCksIHByID0gcHJpb3JpdHksIF9uZXh0L19wcmV2IGZvciB0aGUgbGlua2VkIGxpc3Qgc2libGluZ3MsIHNldCA9IHNldHRlciwgbSA9IG1vZGlmaWVyLCBtU2V0ID0gbW9kaWZpZXJTZXR0ZXIgKHRoZSBvcmlnaW5hbCBzZXR0ZXIsIGJlZm9yZSBhIG1vZGlmaWVyIHdhcyBhZGRlZClcblxuXG5leHBvcnQgdmFyIFByb3BUd2VlbiA9IC8qI19fUFVSRV9fKi9mdW5jdGlvbiAoKSB7XG4gIGZ1bmN0aW9uIFByb3BUd2VlbihuZXh0LCB0YXJnZXQsIHByb3AsIHN0YXJ0LCBjaGFuZ2UsIHJlbmRlcmVyLCBkYXRhLCBzZXR0ZXIsIHByaW9yaXR5KSB7XG4gICAgdGhpcy50ID0gdGFyZ2V0O1xuICAgIHRoaXMucyA9IHN0YXJ0O1xuICAgIHRoaXMuYyA9IGNoYW5nZTtcbiAgICB0aGlzLnAgPSBwcm9wO1xuICAgIHRoaXMuciA9IHJlbmRlcmVyIHx8IF9yZW5kZXJQbGFpbjtcbiAgICB0aGlzLmQgPSBkYXRhIHx8IHRoaXM7XG4gICAgdGhpcy5zZXQgPSBzZXR0ZXIgfHwgX3NldHRlclBsYWluO1xuICAgIHRoaXMucHIgPSBwcmlvcml0eSB8fCAwO1xuICAgIHRoaXMuX25leHQgPSBuZXh0O1xuXG4gICAgaWYgKG5leHQpIHtcbiAgICAgIG5leHQuX3ByZXYgPSB0aGlzO1xuICAgIH1cbiAgfVxuXG4gIHZhciBfcHJvdG80ID0gUHJvcFR3ZWVuLnByb3RvdHlwZTtcblxuICBfcHJvdG80Lm1vZGlmaWVyID0gZnVuY3Rpb24gbW9kaWZpZXIoZnVuYywgdHdlZW4sIHRhcmdldCkge1xuICAgIHRoaXMubVNldCA9IHRoaXMubVNldCB8fCB0aGlzLnNldDsgLy9pbiBjYXNlIGl0IHdhcyBhbHJlYWR5IHNldCAoYSBQcm9wVHdlZW4gY2FuIG9ubHkgaGF2ZSBvbmUgbW9kaWZpZXIpXG5cbiAgICB0aGlzLnNldCA9IF9zZXR0ZXJXaXRoTW9kaWZpZXI7XG4gICAgdGhpcy5tID0gZnVuYztcbiAgICB0aGlzLm10ID0gdGFyZ2V0OyAvL21vZGlmaWVyIHRhcmdldFxuXG4gICAgdGhpcy50d2VlbiA9IHR3ZWVuO1xuICB9O1xuXG4gIHJldHVybiBQcm9wVHdlZW47XG59KCk7IC8vSW5pdGlhbGl6YXRpb24gdGFza3NcblxuX2ZvckVhY2hOYW1lKF9jYWxsYmFja05hbWVzICsgXCJwYXJlbnQsZHVyYXRpb24sZWFzZSxkZWxheSxvdmVyd3JpdGUscnVuQmFja3dhcmRzLHN0YXJ0QXQseW95byxpbW1lZGlhdGVSZW5kZXIscmVwZWF0LHJlcGVhdERlbGF5LGRhdGEscGF1c2VkLHJldmVyc2VkLGxhenksY2FsbGJhY2tTY29wZSxzdHJpbmdGaWx0ZXIsaWQseW95b0Vhc2Usc3RhZ2dlcixpbmhlcml0LHJlcGVhdFJlZnJlc2gsa2V5ZnJhbWVzLGF1dG9SZXZlcnQsc2Nyb2xsVHJpZ2dlcixlYXNlUmV2ZXJzZVwiLCBmdW5jdGlvbiAobmFtZSkge1xuICByZXR1cm4gX3Jlc2VydmVkUHJvcHNbbmFtZV0gPSAxO1xufSk7XG5cbl9nbG9iYWxzLlR3ZWVuTWF4ID0gX2dsb2JhbHMuVHdlZW5MaXRlID0gVHdlZW47XG5fZ2xvYmFscy5UaW1lbGluZUxpdGUgPSBfZ2xvYmFscy5UaW1lbGluZU1heCA9IFRpbWVsaW5lO1xuX2dsb2JhbFRpbWVsaW5lID0gbmV3IFRpbWVsaW5lKHtcbiAgc29ydENoaWxkcmVuOiBmYWxzZSxcbiAgZGVmYXVsdHM6IF9kZWZhdWx0cyxcbiAgYXV0b1JlbW92ZUNoaWxkcmVuOiB0cnVlLFxuICBpZDogXCJyb290XCIsXG4gIHNtb290aENoaWxkVGltaW5nOiB0cnVlXG59KTtcbl9jb25maWcuc3RyaW5nRmlsdGVyID0gX2NvbG9yU3RyaW5nRmlsdGVyO1xuXG52YXIgX21lZGlhID0gW10sXG4gICAgX2xpc3RlbmVycyA9IHt9LFxuICAgIF9lbXB0eUFycmF5ID0gW10sXG4gICAgX2xhc3RNZWRpYVRpbWUgPSAwLFxuICAgIF9jb250ZXh0SUQgPSAwLFxuICAgIF9kaXNwYXRjaCA9IGZ1bmN0aW9uIF9kaXNwYXRjaCh0eXBlKSB7XG4gIHJldHVybiAoX2xpc3RlbmVyc1t0eXBlXSB8fCBfZW1wdHlBcnJheSkubWFwKGZ1bmN0aW9uIChmKSB7XG4gICAgcmV0dXJuIGYoKTtcbiAgfSk7XG59LFxuICAgIF9vbk1lZGlhQ2hhbmdlID0gZnVuY3Rpb24gX29uTWVkaWFDaGFuZ2UoKSB7XG4gIHZhciB0aW1lID0gRGF0ZS5ub3coKSxcbiAgICAgIG1hdGNoZXMgPSBbXTtcblxuICBpZiAodGltZSAtIF9sYXN0TWVkaWFUaW1lID4gMikge1xuICAgIF9kaXNwYXRjaChcIm1hdGNoTWVkaWFJbml0XCIpO1xuXG4gICAgX21lZGlhLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHZhciBxdWVyaWVzID0gYy5xdWVyaWVzLFxuICAgICAgICAgIGNvbmRpdGlvbnMgPSBjLmNvbmRpdGlvbnMsXG4gICAgICAgICAgbWF0Y2gsXG4gICAgICAgICAgcCxcbiAgICAgICAgICBhbnlNYXRjaCxcbiAgICAgICAgICB0b2dnbGVkO1xuXG4gICAgICBmb3IgKHAgaW4gcXVlcmllcykge1xuICAgICAgICBtYXRjaCA9IF93aW4ubWF0Y2hNZWRpYShxdWVyaWVzW3BdKS5tYXRjaGVzOyAvLyBGaXJlZm94IGRvZXNuJ3QgdXBkYXRlIHRoZSBcIm1hdGNoZXNcIiBwcm9wZXJ0eSBvZiB0aGUgTWVkaWFRdWVyeUxpc3Qgb2JqZWN0IGNvcnJlY3RseSAtIGl0IG9ubHkgZG9lcyBzbyBhcyBpdCBjYWxscyBpdHMgY2hhbmdlIGhhbmRsZXIgLSBzbyB3ZSBtdXN0IHJlLWNyZWF0ZSBhIG1lZGlhIHF1ZXJ5IGhlcmUgdG8gZW5zdXJlIGl0J3MgYWNjdXJhdGUuXG5cbiAgICAgICAgbWF0Y2ggJiYgKGFueU1hdGNoID0gMSk7XG5cbiAgICAgICAgaWYgKG1hdGNoICE9PSBjb25kaXRpb25zW3BdKSB7XG4gICAgICAgICAgY29uZGl0aW9uc1twXSA9IG1hdGNoO1xuICAgICAgICAgIHRvZ2dsZWQgPSAxO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0b2dnbGVkKSB7XG4gICAgICAgIGMucmV2ZXJ0KCk7XG4gICAgICAgIGFueU1hdGNoICYmIG1hdGNoZXMucHVzaChjKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIF9kaXNwYXRjaChcIm1hdGNoTWVkaWFSZXZlcnRcIik7XG5cbiAgICBtYXRjaGVzLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHJldHVybiBjLm9uTWF0Y2goYywgZnVuY3Rpb24gKGZ1bmMpIHtcbiAgICAgICAgcmV0dXJuIGMuYWRkKG51bGwsIGZ1bmMpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgX2xhc3RNZWRpYVRpbWUgPSB0aW1lO1xuXG4gICAgX2Rpc3BhdGNoKFwibWF0Y2hNZWRpYVwiKTtcbiAgfVxufTtcblxudmFyIENvbnRleHQgPSAvKiNfX1BVUkVfXyovZnVuY3Rpb24gKCkge1xuICBmdW5jdGlvbiBDb250ZXh0KGZ1bmMsIHNjb3BlKSB7XG4gICAgdGhpcy5zZWxlY3RvciA9IHNjb3BlICYmIHNlbGVjdG9yKHNjb3BlKTtcbiAgICB0aGlzLmRhdGEgPSBbXTtcbiAgICB0aGlzLl9yID0gW107IC8vIHJldHVybmVkL2NsZWFudXAgZnVuY3Rpb25zXG5cbiAgICB0aGlzLmlzUmV2ZXJ0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlkID0gX2NvbnRleHRJRCsrOyAvLyB0byB3b3JrIGFyb3VuZCBpc3N1ZXMgdGhhdCBmcmFtZXdvcmtzIGxpa2UgVnVlIGNhdXNlIGJ5IG1ha2luZyB0aGluZ3MgaW50byBQcm94aWVzIHdoaWNoIG1ha2UgaXQgaW1wb3NzaWJsZSB0byBkbyBzb21ldGhpbmcgbGlrZSBfbWVkaWEuaW5kZXhPZih0aGlzKSBiZWNhdXNlIFwidGhpc1wiIHdvdWxkIG5vIGxvbmdlciByZWZlciB0byB0aGUgQ29udGV4dCBpbnN0YW5jZSBpdHNlbGYgLSBpdCdkIHJlZmVyIHRvIGEgUHJveHkhIFdlIG5lZWRlZCBhIHdheSB0byBpZGVudGlmeSB0aGUgY29udGV4dCB1bmlxdWVseVxuXG4gICAgZnVuYyAmJiB0aGlzLmFkZChmdW5jKTtcbiAgfVxuXG4gIHZhciBfcHJvdG81ID0gQ29udGV4dC5wcm90b3R5cGU7XG5cbiAgX3Byb3RvNS5hZGQgPSBmdW5jdGlvbiBhZGQobmFtZSwgZnVuYywgc2NvcGUpIHtcbiAgICAvLyBwb3NzaWJsZSBmdXR1cmUgYWRkaXRpb24gaWYgd2UgbmVlZCB0aGUgYWJpbGl0eSB0byBhZGQoKSBhbiBhbmltYXRpb24gdG8gYSBjb250ZXh0IGFuZCBmb3Igd2hhdGV2ZXIgcmVhc29uIGNhbm5vdCBjcmVhdGUgdGhhdCBhbmltYXRpb24gaW5zaWRlIG9mIGEgY29udGV4dC5hZGQoKCkgPT4gey4uLn0pIGZ1bmN0aW9uLlxuICAgIC8vIGlmIChuYW1lICYmIF9pc0Z1bmN0aW9uKG5hbWUucmV2ZXJ0KSkge1xuICAgIC8vIFx0dGhpcy5kYXRhLnB1c2gobmFtZSk7XG4gICAgLy8gXHRyZXR1cm4gKG5hbWUuX2N0eCA9IHRoaXMpO1xuICAgIC8vIH1cbiAgICBpZiAoX2lzRnVuY3Rpb24obmFtZSkpIHtcbiAgICAgIHNjb3BlID0gZnVuYztcbiAgICAgIGZ1bmMgPSBuYW1lO1xuICAgICAgbmFtZSA9IF9pc0Z1bmN0aW9uO1xuICAgIH1cblxuICAgIHZhciBzZWxmID0gdGhpcyxcbiAgICAgICAgZiA9IGZ1bmN0aW9uIGYoKSB7XG4gICAgICB2YXIgcHJldiA9IF9jb250ZXh0LFxuICAgICAgICAgIHByZXZTZWxlY3RvciA9IHNlbGYuc2VsZWN0b3IsXG4gICAgICAgICAgcmVzdWx0O1xuICAgICAgcHJldiAmJiBwcmV2ICE9PSBzZWxmICYmIHByZXYuZGF0YS5wdXNoKHNlbGYpO1xuICAgICAgc2NvcGUgJiYgKHNlbGYuc2VsZWN0b3IgPSBzZWxlY3RvcihzY29wZSkpO1xuICAgICAgX2NvbnRleHQgPSBzZWxmO1xuICAgICAgcmVzdWx0ID0gZnVuYy5hcHBseShzZWxmLCBhcmd1bWVudHMpO1xuICAgICAgX2lzRnVuY3Rpb24ocmVzdWx0KSAmJiBzZWxmLl9yLnB1c2gocmVzdWx0KTtcbiAgICAgIF9jb250ZXh0ID0gcHJldjtcbiAgICAgIHNlbGYuc2VsZWN0b3IgPSBwcmV2U2VsZWN0b3I7XG4gICAgICBzZWxmLmlzUmV2ZXJ0ZWQgPSBmYWxzZTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfTtcblxuICAgIHNlbGYubGFzdCA9IGY7XG4gICAgcmV0dXJuIG5hbWUgPT09IF9pc0Z1bmN0aW9uID8gZihzZWxmLCBmdW5jdGlvbiAoZnVuYykge1xuICAgICAgcmV0dXJuIHNlbGYuYWRkKG51bGwsIGZ1bmMpO1xuICAgIH0pIDogbmFtZSA/IHNlbGZbbmFtZV0gPSBmIDogZjtcbiAgfTtcblxuICBfcHJvdG81Lmlnbm9yZSA9IGZ1bmN0aW9uIGlnbm9yZShmdW5jKSB7XG4gICAgdmFyIHByZXYgPSBfY29udGV4dDtcbiAgICBfY29udGV4dCA9IG51bGw7XG4gICAgZnVuYyh0aGlzKTtcbiAgICBfY29udGV4dCA9IHByZXY7XG4gIH07XG5cbiAgX3Byb3RvNS5nZXRUd2VlbnMgPSBmdW5jdGlvbiBnZXRUd2VlbnMoKSB7XG4gICAgdmFyIGEgPSBbXTtcbiAgICB0aGlzLmRhdGEuZm9yRWFjaChmdW5jdGlvbiAoZSkge1xuICAgICAgcmV0dXJuIGUgaW5zdGFuY2VvZiBDb250ZXh0ID8gYS5wdXNoLmFwcGx5KGEsIGUuZ2V0VHdlZW5zKCkpIDogZSBpbnN0YW5jZW9mIFR3ZWVuICYmICEoZS5wYXJlbnQgJiYgZS5wYXJlbnQuZGF0YSA9PT0gXCJuZXN0ZWRcIikgJiYgYS5wdXNoKGUpO1xuICAgIH0pO1xuICAgIHJldHVybiBhO1xuICB9O1xuXG4gIF9wcm90bzUuY2xlYXIgPSBmdW5jdGlvbiBjbGVhcigpIHtcbiAgICB0aGlzLl9yLmxlbmd0aCA9IHRoaXMuZGF0YS5sZW5ndGggPSAwO1xuICB9O1xuXG4gIF9wcm90bzUua2lsbCA9IGZ1bmN0aW9uIGtpbGwocmV2ZXJ0LCBtYXRjaE1lZGlhKSB7XG4gICAgdmFyIF90aGlzNCA9IHRoaXM7XG5cbiAgICBpZiAocmV2ZXJ0KSB7XG4gICAgICAoZnVuY3Rpb24gKCkge1xuICAgICAgICB2YXIgdHdlZW5zID0gX3RoaXM0LmdldFR3ZWVucygpLFxuICAgICAgICAgICAgaSA9IF90aGlzNC5kYXRhLmxlbmd0aCxcbiAgICAgICAgICAgIHQ7XG5cbiAgICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICAgIC8vIEZsaXAgcGx1Z2luIHR3ZWVucyBhcmUgdmVyeSBkaWZmZXJlbnQgaW4gdGhhdCB0aGV5IHNob3VsZCBhY3R1YWxseSBiZSBwdXNoZWQgdG8gdGhlaXIgZW5kLiBUaGUgcGx1Z2luIHJlcGxhY2VzIHRoZSB0aW1lbGluZSdzIC5yZXZlcnQoKSBtZXRob2QgdG8gZG8gZXhhY3RseSB0aGF0LiBCdXQgd2UgYWxzbyBuZWVkIHRvIHJlbW92ZSBhbnkgb2YgdGhvc2UgbmVzdGVkIHR3ZWVucyBpbnNpZGUgdGhlIGZsaXAgdGltZWxpbmUgc28gdGhhdCB0aGV5IGRvbid0IGdldCBpbmRpdmlkdWFsbHkgcmV2ZXJ0ZWQuXG4gICAgICAgICAgdCA9IF90aGlzNC5kYXRhW2ldO1xuXG4gICAgICAgICAgaWYgKHQuZGF0YSA9PT0gXCJpc0ZsaXBcIikge1xuICAgICAgICAgICAgdC5yZXZlcnQoKTtcbiAgICAgICAgICAgIHQuZ2V0Q2hpbGRyZW4odHJ1ZSwgdHJ1ZSwgZmFsc2UpLmZvckVhY2goZnVuY3Rpb24gKHR3ZWVuKSB7XG4gICAgICAgICAgICAgIHJldHVybiB0d2VlbnMuc3BsaWNlKHR3ZWVucy5pbmRleE9mKHR3ZWVuKSwgMSk7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gLy8gc2F2ZSBhcyBhbiBvYmplY3Qgc28gdGhhdCB3ZSBjYW4gY2FjaGUgdGhlIGdsb2JhbFRpbWUgZm9yIGVhY2ggdHdlZW4gdG8gb3B0aW1pemUgcGVyZm9ybWFuY2UgZHVyaW5nIHRoZSBzb3J0XG5cblxuICAgICAgICB0d2VlbnMubWFwKGZ1bmN0aW9uICh0KSB7XG4gICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIGc6IHQuX2R1ciB8fCB0Ll9kZWxheSB8fCB0Ll9zYXQgJiYgIXQuX3NhdC52YXJzLmltbWVkaWF0ZVJlbmRlciA/IHQuZ2xvYmFsVGltZSgwKSA6IC1JbmZpbml0eSxcbiAgICAgICAgICAgIHQ6IHRcbiAgICAgICAgICB9O1xuICAgICAgICB9KS5zb3J0KGZ1bmN0aW9uIChhLCBiKSB7XG4gICAgICAgICAgcmV0dXJuIGIuZyAtIGEuZyB8fCAtSW5maW5pdHk7XG4gICAgICAgIH0pLmZvckVhY2goZnVuY3Rpb24gKG8pIHtcbiAgICAgICAgICByZXR1cm4gby50LnJldmVydChyZXZlcnQpO1xuICAgICAgICB9KTsgLy8gbm90ZTogYWxsIG9mIHRoZSBfc3RhcnRBdCB0d2VlbnMgc2hvdWxkIGJlIHJldmVydGVkIGluIHJldmVyc2Ugb3JkZXIgdGhhdCB0aGV5IHdlcmUgY3JlYXRlZCwgYW5kIHRoZXknbGwgYWxsIGhhdmUgdGhlIHNhbWUgZ2xvYmFsVGltZSAoLTEpIHNvIHRoZSBcIiB8fCAtMVwiIGluIHRoZSBzb3J0IGtlZXBzIHRoZSBvcmRlciBwcm9wZXJseS5cblxuICAgICAgICBpID0gX3RoaXM0LmRhdGEubGVuZ3RoO1xuXG4gICAgICAgIHdoaWxlIChpLS0pIHtcbiAgICAgICAgICAvLyBtYWtlIHN1cmUgd2UgbG9vcCBiYWNrd2FyZHMgc28gdGhhdCwgZm9yIGV4YW1wbGUsIFNwbGl0VGV4dHMgdGhhdCB3ZXJlIGNyZWF0ZWQgbGF0ZXIgb24gdGhlIHNhbWUgZWxlbWVudCBnZXQgcmV2ZXJ0ZWQgZmlyc3RcbiAgICAgICAgICB0ID0gX3RoaXM0LmRhdGFbaV07XG5cbiAgICAgICAgICBpZiAodCBpbnN0YW5jZW9mIFRpbWVsaW5lKSB7XG4gICAgICAgICAgICBpZiAodC5kYXRhICE9PSBcIm5lc3RlZFwiKSB7XG4gICAgICAgICAgICAgIHQuc2Nyb2xsVHJpZ2dlciAmJiB0LnNjcm9sbFRyaWdnZXIucmV2ZXJ0KCk7XG4gICAgICAgICAgICAgIHQua2lsbCgpOyAvLyBkb24ndCByZXZlcnQoKSB0aGUgdGltZWxpbmUgYmVjYXVzZSB0aGF0J3MgZHVwbGljYXRpbmcgZWZmb3J0cyBzaW5jZSB3ZSBhbHJlYWR5IHJldmVydGVkIGFsbCB0aGUgdHdlZW5zXG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICEodCBpbnN0YW5jZW9mIFR3ZWVuKSAmJiB0LnJldmVydCAmJiB0LnJldmVydChyZXZlcnQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIF90aGlzNC5fci5mb3JFYWNoKGZ1bmN0aW9uIChmKSB7XG4gICAgICAgICAgcmV0dXJuIGYocmV2ZXJ0LCBfdGhpczQpO1xuICAgICAgICB9KTtcblxuICAgICAgICBfdGhpczQuaXNSZXZlcnRlZCA9IHRydWU7XG4gICAgICB9KSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRhdGEuZm9yRWFjaChmdW5jdGlvbiAoZSkge1xuICAgICAgICByZXR1cm4gZS5raWxsICYmIGUua2lsbCgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5jbGVhcigpO1xuXG4gICAgaWYgKG1hdGNoTWVkaWEpIHtcbiAgICAgIHZhciBpID0gX21lZGlhLmxlbmd0aDtcblxuICAgICAgd2hpbGUgKGktLSkge1xuICAgICAgICAvLyBwcmV2aW91c2x5LCB3ZSBjaGVja2VkIF9tZWRpYS5pbmRleE9mKHRoaXMpLCBidXQgc29tZSBmcmFtZXdvcmtzIGxpa2UgVnVlIGVuZm9yY2UgUHJveHkgb2JqZWN0cyB0aGF0IG1ha2UgaXQgaW1wb3NzaWJsZSB0byBnZXQgdGhlIHByb3BlciByZXN1bHQgdGhhdCB3YXksIHNvIHdlIG11c3QgdXNlIGEgdW5pcXVlIElEIG51bWJlciBpbnN0ZWFkLlxuICAgICAgICBfbWVkaWFbaV0uaWQgPT09IHRoaXMuaWQgJiYgX21lZGlhLnNwbGljZShpLCAxKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5fbXFzICYmIHRoaXMuX21xcy5mb3JFYWNoKGZ1bmN0aW9uIChtcSkge1xuICAgICAgICByZXR1cm4gbXEucmVtb3ZlTGlzdGVuZXIgPyBtcS5yZW1vdmVMaXN0ZW5lcihfb25NZWRpYUNoYW5nZSkgOiBtcS5yZW1vdmVFdmVudExpc3RlbmVyKFwiY2hhbmdlXCIsIF9vbk1lZGlhQ2hhbmdlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5fbXFzID0gbnVsbDtcbiAgICB9XG4gIH0gLy8ga2lsbFdpdGhDbGVhbnVwKCkge1xuICAvLyBcdHRoaXMua2lsbCgpO1xuICAvLyBcdHRoaXMuX3IuZm9yRWFjaChmID0+IGYoZmFsc2UsIHRoaXMpKTtcbiAgLy8gfVxuICA7XG5cbiAgX3Byb3RvNS5yZXZlcnQgPSBmdW5jdGlvbiByZXZlcnQoY29uZmlnKSB7XG4gICAgdGhpcy5raWxsKGNvbmZpZyB8fCB7fSk7XG4gIH07XG5cbiAgcmV0dXJuIENvbnRleHQ7XG59KCk7XG5cbnZhciBNYXRjaE1lZGlhID0gLyojX19QVVJFX18qL2Z1bmN0aW9uICgpIHtcbiAgZnVuY3Rpb24gTWF0Y2hNZWRpYShzY29wZSkge1xuICAgIHRoaXMuY29udGV4dHMgPSBbXTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgX2NvbnRleHQgJiYgX2NvbnRleHQuZGF0YS5wdXNoKHRoaXMpO1xuICB9XG5cbiAgdmFyIF9wcm90bzYgPSBNYXRjaE1lZGlhLnByb3RvdHlwZTtcblxuICBfcHJvdG82LmFkZCA9IGZ1bmN0aW9uIGFkZChjb25kaXRpb25zLCBmdW5jLCBzY29wZSkge1xuICAgIF9pc09iamVjdChjb25kaXRpb25zKSB8fCAoY29uZGl0aW9ucyA9IHtcbiAgICAgIG1hdGNoZXM6IGNvbmRpdGlvbnNcbiAgICB9KTtcbiAgICB2YXIgY29udGV4dCA9IG5ldyBDb250ZXh0KDAsIHNjb3BlIHx8IHRoaXMuc2NvcGUpLFxuICAgICAgICBjb25kID0gY29udGV4dC5jb25kaXRpb25zID0ge30sXG4gICAgICAgIG1xLFxuICAgICAgICBwLFxuICAgICAgICBhY3RpdmU7XG4gICAgX2NvbnRleHQgJiYgIWNvbnRleHQuc2VsZWN0b3IgJiYgKGNvbnRleHQuc2VsZWN0b3IgPSBfY29udGV4dC5zZWxlY3Rvcik7IC8vIGluIGNhc2UgYSBjb250ZXh0IGlzIGNyZWF0ZWQgaW5zaWRlIGEgY29udGV4dC4gTGlrZSBhIGdzYXAubWF0Y2hNZWRpYSgpIHRoYXQncyBpbnNpZGUgYSBzY29wZWQgZ3NhcC5jb250ZXh0KClcblxuICAgIHRoaXMuY29udGV4dHMucHVzaChjb250ZXh0KTtcbiAgICBmdW5jID0gY29udGV4dC5hZGQoXCJvbk1hdGNoXCIsIGZ1bmMpO1xuICAgIGNvbnRleHQucXVlcmllcyA9IGNvbmRpdGlvbnM7XG5cbiAgICBmb3IgKHAgaW4gY29uZGl0aW9ucykge1xuICAgICAgaWYgKHAgPT09IFwiYWxsXCIpIHtcbiAgICAgICAgYWN0aXZlID0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG1xID0gX3dpbi5tYXRjaE1lZGlhKGNvbmRpdGlvbnNbcF0pO1xuXG4gICAgICAgIGlmIChtcSkge1xuICAgICAgICAgIF9tZWRpYS5pbmRleE9mKGNvbnRleHQpIDwgMCAmJiBfbWVkaWEucHVzaChjb250ZXh0KTtcbiAgICAgICAgICAoY29uZFtwXSA9IG1xLm1hdGNoZXMpICYmIChhY3RpdmUgPSAxKTtcbiAgICAgICAgICBtcS5hZGRMaXN0ZW5lciA/IG1xLmFkZExpc3RlbmVyKF9vbk1lZGlhQ2hhbmdlKSA6IG1xLmFkZEV2ZW50TGlzdGVuZXIoXCJjaGFuZ2VcIiwgX29uTWVkaWFDaGFuZ2UpO1xuICAgICAgICAgIChjb250ZXh0Ll9tcXMgfHwgKGNvbnRleHQuX21xcyA9IFtdKSkucHVzaChtcSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBhY3RpdmUgJiYgZnVuYyhjb250ZXh0LCBmdW5jdGlvbiAoZikge1xuICAgICAgcmV0dXJuIGNvbnRleHQuYWRkKG51bGwsIGYpO1xuICAgIH0pO1xuICAgIHJldHVybiB0aGlzO1xuICB9IC8vIHJlZnJlc2goKSB7XG4gIC8vIFx0bGV0IHRpbWUgPSBfbGFzdE1lZGlhVGltZSxcbiAgLy8gXHRcdG1lZGlhID0gX21lZGlhO1xuICAvLyBcdF9sYXN0TWVkaWFUaW1lID0gLTE7XG4gIC8vIFx0X21lZGlhID0gdGhpcy5jb250ZXh0cztcbiAgLy8gXHRfb25NZWRpYUNoYW5nZSgpO1xuICAvLyBcdF9sYXN0TWVkaWFUaW1lID0gdGltZTtcbiAgLy8gXHRfbWVkaWEgPSBtZWRpYTtcbiAgLy8gfVxuICA7XG5cbiAgX3Byb3RvNi5yZXZlcnQgPSBmdW5jdGlvbiByZXZlcnQoY29uZmlnKSB7XG4gICAgdGhpcy5raWxsKGNvbmZpZyB8fCB7fSk7XG4gIH07XG5cbiAgX3Byb3RvNi5raWxsID0gZnVuY3Rpb24ga2lsbChyZXZlcnQpIHtcbiAgICB0aGlzLmNvbnRleHRzLmZvckVhY2goZnVuY3Rpb24gKGMpIHtcbiAgICAgIHJldHVybiBjLmtpbGwocmV2ZXJ0LCB0cnVlKTtcbiAgICB9KTtcbiAgfTtcblxuICByZXR1cm4gTWF0Y2hNZWRpYTtcbn0oKTtcbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogR1NBUFxuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuXG5cbnZhciBfZ3NhcCA9IHtcbiAgcmVnaXN0ZXJQbHVnaW46IGZ1bmN0aW9uIHJlZ2lzdGVyUGx1Z2luKCkge1xuICAgIGZvciAodmFyIF9sZW4yID0gYXJndW1lbnRzLmxlbmd0aCwgYXJncyA9IG5ldyBBcnJheShfbGVuMiksIF9rZXkyID0gMDsgX2tleTIgPCBfbGVuMjsgX2tleTIrKykge1xuICAgICAgYXJnc1tfa2V5Ml0gPSBhcmd1bWVudHNbX2tleTJdO1xuICAgIH1cblxuICAgIGFyZ3MuZm9yRWFjaChmdW5jdGlvbiAoY29uZmlnKSB7XG4gICAgICByZXR1cm4gX2NyZWF0ZVBsdWdpbihjb25maWcpO1xuICAgIH0pO1xuICB9LFxuICB0aW1lbGluZTogZnVuY3Rpb24gdGltZWxpbmUodmFycykge1xuICAgIHJldHVybiBuZXcgVGltZWxpbmUodmFycyk7XG4gIH0sXG4gIGdldFR3ZWVuc09mOiBmdW5jdGlvbiBnZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5nZXRUd2VlbnNPZih0YXJnZXRzLCBvbmx5QWN0aXZlKTtcbiAgfSxcbiAgZ2V0UHJvcGVydHk6IGZ1bmN0aW9uIGdldFByb3BlcnR5KHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpIHtcbiAgICBfaXNTdHJpbmcodGFyZ2V0KSAmJiAodGFyZ2V0ID0gdG9BcnJheSh0YXJnZXQpWzBdKTsgLy9pbiBjYXNlIHNlbGVjdG9yIHRleHQgb3IgYW4gYXJyYXkgaXMgcGFzc2VkIGluXG5cbiAgICB2YXIgZ2V0dGVyID0gX2dldENhY2hlKHRhcmdldCB8fCB7fSkuZ2V0LFxuICAgICAgICBmb3JtYXQgPSB1bml0ID8gX3Bhc3NUaHJvdWdoIDogX251bWVyaWNJZlBvc3NpYmxlO1xuXG4gICAgdW5pdCA9PT0gXCJuYXRpdmVcIiAmJiAodW5pdCA9IFwiXCIpO1xuICAgIHJldHVybiAhdGFyZ2V0ID8gdGFyZ2V0IDogIXByb3BlcnR5ID8gZnVuY3Rpb24gKHByb3BlcnR5LCB1bml0LCB1bmNhY2hlKSB7XG4gICAgICByZXR1cm4gZm9ybWF0KChfcGx1Z2luc1twcm9wZXJ0eV0gJiYgX3BsdWdpbnNbcHJvcGVydHldLmdldCB8fCBnZXR0ZXIpKHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpKTtcbiAgICB9IDogZm9ybWF0KChfcGx1Z2luc1twcm9wZXJ0eV0gJiYgX3BsdWdpbnNbcHJvcGVydHldLmdldCB8fCBnZXR0ZXIpKHRhcmdldCwgcHJvcGVydHksIHVuaXQsIHVuY2FjaGUpKTtcbiAgfSxcbiAgcXVpY2tTZXR0ZXI6IGZ1bmN0aW9uIHF1aWNrU2V0dGVyKHRhcmdldCwgcHJvcGVydHksIHVuaXQpIHtcbiAgICB0YXJnZXQgPSB0b0FycmF5KHRhcmdldCk7XG5cbiAgICBpZiAodGFyZ2V0Lmxlbmd0aCA+IDEpIHtcbiAgICAgIHZhciBzZXR0ZXJzID0gdGFyZ2V0Lm1hcChmdW5jdGlvbiAodCkge1xuICAgICAgICByZXR1cm4gZ3NhcC5xdWlja1NldHRlcih0LCBwcm9wZXJ0eSwgdW5pdCk7XG4gICAgICB9KSxcbiAgICAgICAgICBsID0gc2V0dGVycy5sZW5ndGg7XG4gICAgICByZXR1cm4gZnVuY3Rpb24gKHZhbHVlKSB7XG4gICAgICAgIHZhciBpID0gbDtcblxuICAgICAgICB3aGlsZSAoaS0tKSB7XG4gICAgICAgICAgc2V0dGVyc1tpXSh2YWx1ZSk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGFyZ2V0ID0gdGFyZ2V0WzBdIHx8IHt9O1xuXG4gICAgdmFyIFBsdWdpbiA9IF9wbHVnaW5zW3Byb3BlcnR5XSxcbiAgICAgICAgY2FjaGUgPSBfZ2V0Q2FjaGUodGFyZ2V0KSxcbiAgICAgICAgcCA9IGNhY2hlLmhhcm5lc3MgJiYgKGNhY2hlLmhhcm5lc3MuYWxpYXNlcyB8fCB7fSlbcHJvcGVydHldIHx8IHByb3BlcnR5LFxuICAgICAgICAvLyBpbiBjYXNlIGl0J3MgYW4gYWxpYXMsIGxpa2UgXCJyb3RhdGVcIiBmb3IgXCJyb3RhdGlvblwiLlxuICAgIHNldHRlciA9IFBsdWdpbiA/IGZ1bmN0aW9uICh2YWx1ZSkge1xuICAgICAgdmFyIHAgPSBuZXcgUGx1Z2luKCk7XG4gICAgICBfcXVpY2tUd2Vlbi5fcHQgPSAwO1xuICAgICAgcC5pbml0KHRhcmdldCwgdW5pdCA/IHZhbHVlICsgdW5pdCA6IHZhbHVlLCBfcXVpY2tUd2VlbiwgMCwgW3RhcmdldF0pO1xuICAgICAgcC5yZW5kZXIoMSwgcCk7XG4gICAgICBfcXVpY2tUd2Vlbi5fcHQgJiYgX3JlbmRlclByb3BUd2VlbnMoMSwgX3F1aWNrVHdlZW4pO1xuICAgIH0gOiBjYWNoZS5zZXQodGFyZ2V0LCBwKTtcblxuICAgIHJldHVybiBQbHVnaW4gPyBzZXR0ZXIgOiBmdW5jdGlvbiAodmFsdWUpIHtcbiAgICAgIHJldHVybiBzZXR0ZXIodGFyZ2V0LCBwLCB1bml0ID8gdmFsdWUgKyB1bml0IDogdmFsdWUsIGNhY2hlLCAxKTtcbiAgICB9O1xuICB9LFxuICBxdWlja1RvOiBmdW5jdGlvbiBxdWlja1RvKHRhcmdldCwgcHJvcGVydHksIHZhcnMpIHtcbiAgICB2YXIgX3NldERlZmF1bHRzMjtcblxuICAgIHZhciB0d2VlbiA9IGdzYXAudG8odGFyZ2V0LCBfc2V0RGVmYXVsdHMoKF9zZXREZWZhdWx0czIgPSB7fSwgX3NldERlZmF1bHRzMltwcm9wZXJ0eV0gPSBcIis9MC4xXCIsIF9zZXREZWZhdWx0czIucGF1c2VkID0gdHJ1ZSwgX3NldERlZmF1bHRzMi5zdGFnZ2VyID0gMCwgX3NldERlZmF1bHRzMiksIHZhcnMgfHwge30pKSxcbiAgICAgICAgZnVuYyA9IGZ1bmN0aW9uIGZ1bmModmFsdWUsIHN0YXJ0LCBzdGFydElzUmVsYXRpdmUpIHtcbiAgICAgIHJldHVybiB0d2Vlbi5yZXNldFRvKHByb3BlcnR5LCB2YWx1ZSwgc3RhcnQsIHN0YXJ0SXNSZWxhdGl2ZSk7XG4gICAgfTtcblxuICAgIGZ1bmMudHdlZW4gPSB0d2VlbjtcbiAgICByZXR1cm4gZnVuYztcbiAgfSxcbiAgaXNUd2VlbmluZzogZnVuY3Rpb24gaXNUd2VlbmluZyh0YXJnZXRzKSB7XG4gICAgcmV0dXJuIF9nbG9iYWxUaW1lbGluZS5nZXRUd2VlbnNPZih0YXJnZXRzLCB0cnVlKS5sZW5ndGggPiAwO1xuICB9LFxuICBkZWZhdWx0czogZnVuY3Rpb24gZGVmYXVsdHModmFsdWUpIHtcbiAgICB2YWx1ZSAmJiB2YWx1ZS5lYXNlICYmICh2YWx1ZS5lYXNlID0gX3BhcnNlRWFzZSh2YWx1ZS5lYXNlLCBfZGVmYXVsdHMuZWFzZSkpO1xuICAgIHJldHVybiBfbWVyZ2VEZWVwKF9kZWZhdWx0cywgdmFsdWUgfHwge30pO1xuICB9LFxuICBjb25maWc6IGZ1bmN0aW9uIGNvbmZpZyh2YWx1ZSkge1xuICAgIHJldHVybiBfbWVyZ2VEZWVwKF9jb25maWcsIHZhbHVlIHx8IHt9KTtcbiAgfSxcbiAgcmVnaXN0ZXJFZmZlY3Q6IGZ1bmN0aW9uIHJlZ2lzdGVyRWZmZWN0KF9yZWYzKSB7XG4gICAgdmFyIG5hbWUgPSBfcmVmMy5uYW1lLFxuICAgICAgICBlZmZlY3QgPSBfcmVmMy5lZmZlY3QsXG4gICAgICAgIHBsdWdpbnMgPSBfcmVmMy5wbHVnaW5zLFxuICAgICAgICBkZWZhdWx0cyA9IF9yZWYzLmRlZmF1bHRzLFxuICAgICAgICBleHRlbmRUaW1lbGluZSA9IF9yZWYzLmV4dGVuZFRpbWVsaW5lO1xuICAgIChwbHVnaW5zIHx8IFwiXCIpLnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChwbHVnaW5OYW1lKSB7XG4gICAgICByZXR1cm4gcGx1Z2luTmFtZSAmJiAhX3BsdWdpbnNbcGx1Z2luTmFtZV0gJiYgIV9nbG9iYWxzW3BsdWdpbk5hbWVdICYmIF93YXJuKG5hbWUgKyBcIiBlZmZlY3QgcmVxdWlyZXMgXCIgKyBwbHVnaW5OYW1lICsgXCIgcGx1Z2luLlwiKTtcbiAgICB9KTtcblxuICAgIF9lZmZlY3RzW25hbWVdID0gZnVuY3Rpb24gKHRhcmdldHMsIHZhcnMsIHRsKSB7XG4gICAgICByZXR1cm4gZWZmZWN0KHRvQXJyYXkodGFyZ2V0cyksIF9zZXREZWZhdWx0cyh2YXJzIHx8IHt9LCBkZWZhdWx0cyksIHRsKTtcbiAgICB9O1xuXG4gICAgaWYgKGV4dGVuZFRpbWVsaW5lKSB7XG4gICAgICBUaW1lbGluZS5wcm90b3R5cGVbbmFtZV0gPSBmdW5jdGlvbiAodGFyZ2V0cywgdmFycywgcG9zaXRpb24pIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuYWRkKF9lZmZlY3RzW25hbWVdKHRhcmdldHMsIF9pc09iamVjdCh2YXJzKSA/IHZhcnMgOiAocG9zaXRpb24gPSB2YXJzKSAmJiB7fSwgdGhpcyksIHBvc2l0aW9uKTtcbiAgICAgIH07XG4gICAgfVxuICB9LFxuICByZWdpc3RlckVhc2U6IGZ1bmN0aW9uIHJlZ2lzdGVyRWFzZShuYW1lLCBlYXNlKSB7XG4gICAgX2Vhc2VNYXBbbmFtZV0gPSBfcGFyc2VFYXNlKGVhc2UpO1xuICB9LFxuICBwYXJzZUVhc2U6IGZ1bmN0aW9uIHBhcnNlRWFzZShlYXNlLCBkZWZhdWx0RWFzZSkge1xuICAgIHJldHVybiBhcmd1bWVudHMubGVuZ3RoID8gX3BhcnNlRWFzZShlYXNlLCBkZWZhdWx0RWFzZSkgOiBfZWFzZU1hcDtcbiAgfSxcbiAgZ2V0QnlJZDogZnVuY3Rpb24gZ2V0QnlJZChpZCkge1xuICAgIHJldHVybiBfZ2xvYmFsVGltZWxpbmUuZ2V0QnlJZChpZCk7XG4gIH0sXG4gIGV4cG9ydFJvb3Q6IGZ1bmN0aW9uIGV4cG9ydFJvb3QodmFycywgaW5jbHVkZURlbGF5ZWRDYWxscykge1xuICAgIGlmICh2YXJzID09PSB2b2lkIDApIHtcbiAgICAgIHZhcnMgPSB7fTtcbiAgICB9XG5cbiAgICB2YXIgdGwgPSBuZXcgVGltZWxpbmUodmFycyksXG4gICAgICAgIGNoaWxkLFxuICAgICAgICBuZXh0O1xuICAgIHRsLnNtb290aENoaWxkVGltaW5nID0gX2lzTm90RmFsc2UodmFycy5zbW9vdGhDaGlsZFRpbWluZyk7XG5cbiAgICBfZ2xvYmFsVGltZWxpbmUucmVtb3ZlKHRsKTtcblxuICAgIHRsLl9kcCA9IDA7IC8vb3RoZXJ3aXNlIGl0J2xsIGdldCByZS1hY3RpdmF0ZWQgd2hlbiBhZGRpbmcgY2hpbGRyZW4gYW5kIGJlIHJlLWludHJvZHVjZWQgaW50byBfZ2xvYmFsVGltZWxpbmUncyBsaW5rZWQgbGlzdCAodGhlbiBhZGRlZCB0byBpdHNlbGYpLlxuXG4gICAgdGwuX3RpbWUgPSB0bC5fdFRpbWUgPSBfZ2xvYmFsVGltZWxpbmUuX3RpbWU7XG4gICAgY2hpbGQgPSBfZ2xvYmFsVGltZWxpbmUuX2ZpcnN0O1xuXG4gICAgd2hpbGUgKGNoaWxkKSB7XG4gICAgICBuZXh0ID0gY2hpbGQuX25leHQ7XG5cbiAgICAgIGlmIChpbmNsdWRlRGVsYXllZENhbGxzIHx8ICEoIWNoaWxkLl9kdXIgJiYgY2hpbGQgaW5zdGFuY2VvZiBUd2VlbiAmJiBjaGlsZC52YXJzLm9uQ29tcGxldGUgPT09IGNoaWxkLl90YXJnZXRzWzBdKSkge1xuICAgICAgICBfYWRkVG9UaW1lbGluZSh0bCwgY2hpbGQsIGNoaWxkLl9zdGFydCAtIGNoaWxkLl9kZWxheSk7XG4gICAgICB9XG5cbiAgICAgIGNoaWxkID0gbmV4dDtcbiAgICB9XG5cbiAgICBfYWRkVG9UaW1lbGluZShfZ2xvYmFsVGltZWxpbmUsIHRsLCAwKTtcblxuICAgIHJldHVybiB0bDtcbiAgfSxcbiAgY29udGV4dDogZnVuY3Rpb24gY29udGV4dChmdW5jLCBzY29wZSkge1xuICAgIHJldHVybiBmdW5jID8gbmV3IENvbnRleHQoZnVuYywgc2NvcGUpIDogX2NvbnRleHQ7XG4gIH0sXG4gIG1hdGNoTWVkaWE6IGZ1bmN0aW9uIG1hdGNoTWVkaWEoc2NvcGUpIHtcbiAgICByZXR1cm4gbmV3IE1hdGNoTWVkaWEoc2NvcGUpO1xuICB9LFxuICBtYXRjaE1lZGlhUmVmcmVzaDogZnVuY3Rpb24gbWF0Y2hNZWRpYVJlZnJlc2goKSB7XG4gICAgcmV0dXJuIF9tZWRpYS5mb3JFYWNoKGZ1bmN0aW9uIChjKSB7XG4gICAgICB2YXIgY29uZCA9IGMuY29uZGl0aW9ucyxcbiAgICAgICAgICBmb3VuZCxcbiAgICAgICAgICBwO1xuXG4gICAgICBmb3IgKHAgaW4gY29uZCkge1xuICAgICAgICBpZiAoY29uZFtwXSkge1xuICAgICAgICAgIGNvbmRbcF0gPSBmYWxzZTtcbiAgICAgICAgICBmb3VuZCA9IDE7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZm91bmQgJiYgYy5yZXZlcnQoKTtcbiAgICB9KSB8fCBfb25NZWRpYUNoYW5nZSgpO1xuICB9LFxuICBhZGRFdmVudExpc3RlbmVyOiBmdW5jdGlvbiBhZGRFdmVudExpc3RlbmVyKHR5cGUsIGNhbGxiYWNrKSB7XG4gICAgdmFyIGEgPSBfbGlzdGVuZXJzW3R5cGVdIHx8IChfbGlzdGVuZXJzW3R5cGVdID0gW10pO1xuICAgIH5hLmluZGV4T2YoY2FsbGJhY2spIHx8IGEucHVzaChjYWxsYmFjayk7XG4gIH0sXG4gIHJlbW92ZUV2ZW50TGlzdGVuZXI6IGZ1bmN0aW9uIHJlbW92ZUV2ZW50TGlzdGVuZXIodHlwZSwgY2FsbGJhY2spIHtcbiAgICB2YXIgYSA9IF9saXN0ZW5lcnNbdHlwZV0sXG4gICAgICAgIGkgPSBhICYmIGEuaW5kZXhPZihjYWxsYmFjayk7XG4gICAgaSA+PSAwICYmIGEuc3BsaWNlKGksIDEpO1xuICB9LFxuICB1dGlsczoge1xuICAgIHdyYXA6IHdyYXAsXG4gICAgd3JhcFlveW86IHdyYXBZb3lvLFxuICAgIGRpc3RyaWJ1dGU6IGRpc3RyaWJ1dGUsXG4gICAgcmFuZG9tOiByYW5kb20sXG4gICAgc25hcDogc25hcCxcbiAgICBub3JtYWxpemU6IG5vcm1hbGl6ZSxcbiAgICBnZXRVbml0OiBnZXRVbml0LFxuICAgIGNsYW1wOiBjbGFtcCxcbiAgICBzcGxpdENvbG9yOiBzcGxpdENvbG9yLFxuICAgIHRvQXJyYXk6IHRvQXJyYXksXG4gICAgc2VsZWN0b3I6IHNlbGVjdG9yLFxuICAgIG1hcFJhbmdlOiBtYXBSYW5nZSxcbiAgICBwaXBlOiBwaXBlLFxuICAgIHVuaXRpemU6IHVuaXRpemUsXG4gICAgaW50ZXJwb2xhdGU6IGludGVycG9sYXRlLFxuICAgIHNodWZmbGU6IHNodWZmbGVcbiAgfSxcbiAgaW5zdGFsbDogX2luc3RhbGwsXG4gIGVmZmVjdHM6IF9lZmZlY3RzLFxuICB0aWNrZXI6IF90aWNrZXIsXG4gIHVwZGF0ZVJvb3Q6IFRpbWVsaW5lLnVwZGF0ZVJvb3QsXG4gIHBsdWdpbnM6IF9wbHVnaW5zLFxuICBnbG9iYWxUaW1lbGluZTogX2dsb2JhbFRpbWVsaW5lLFxuICBjb3JlOiB7XG4gICAgUHJvcFR3ZWVuOiBQcm9wVHdlZW4sXG4gICAgZ2xvYmFsczogX2FkZEdsb2JhbCxcbiAgICBUd2VlbjogVHdlZW4sXG4gICAgVGltZWxpbmU6IFRpbWVsaW5lLFxuICAgIEFuaW1hdGlvbjogQW5pbWF0aW9uLFxuICAgIGdldENhY2hlOiBfZ2V0Q2FjaGUsXG4gICAgX3JlbW92ZUxpbmtlZExpc3RJdGVtOiBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0sXG4gICAgcmV2ZXJ0aW5nOiBmdW5jdGlvbiByZXZlcnRpbmcoKSB7XG4gICAgICByZXR1cm4gX3JldmVydGluZztcbiAgICB9LFxuICAgIGNvbnRleHQ6IGZ1bmN0aW9uIGNvbnRleHQodG9BZGQpIHtcbiAgICAgIGlmICh0b0FkZCAmJiBfY29udGV4dCkge1xuICAgICAgICBfY29udGV4dC5kYXRhLnB1c2godG9BZGQpO1xuXG4gICAgICAgIHRvQWRkLl9jdHggPSBfY29udGV4dDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIF9jb250ZXh0O1xuICAgIH0sXG4gICAgc3VwcHJlc3NPdmVyd3JpdGVzOiBmdW5jdGlvbiBzdXBwcmVzc092ZXJ3cml0ZXModmFsdWUpIHtcbiAgICAgIHJldHVybiBfc3VwcHJlc3NPdmVyd3JpdGVzID0gdmFsdWU7XG4gICAgfVxuICB9XG59O1xuXG5fZm9yRWFjaE5hbWUoXCJ0byxmcm9tLGZyb21UbyxkZWxheWVkQ2FsbCxzZXQsa2lsbFR3ZWVuc09mXCIsIGZ1bmN0aW9uIChuYW1lKSB7XG4gIHJldHVybiBfZ3NhcFtuYW1lXSA9IFR3ZWVuW25hbWVdO1xufSk7XG5cbl90aWNrZXIuYWRkKFRpbWVsaW5lLnVwZGF0ZVJvb3QpO1xuXG5fcXVpY2tUd2VlbiA9IF9nc2FwLnRvKHt9LCB7XG4gIGR1cmF0aW9uOiAwXG59KTsgLy8gLS0tLSBFWFRSQSBQTFVHSU5TIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG5cbnZhciBfZ2V0UGx1Z2luUHJvcFR3ZWVuID0gZnVuY3Rpb24gX2dldFBsdWdpblByb3BUd2VlbihwbHVnaW4sIHByb3ApIHtcbiAgdmFyIHB0ID0gcGx1Z2luLl9wdDtcblxuICB3aGlsZSAocHQgJiYgcHQucCAhPT0gcHJvcCAmJiBwdC5vcCAhPT0gcHJvcCAmJiBwdC5mcCAhPT0gcHJvcCkge1xuICAgIHB0ID0gcHQuX25leHQ7XG4gIH1cblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hZGRNb2RpZmllcnMgPSBmdW5jdGlvbiBfYWRkTW9kaWZpZXJzKHR3ZWVuLCBtb2RpZmllcnMpIHtcbiAgdmFyIHRhcmdldHMgPSB0d2Vlbi5fdGFyZ2V0cyxcbiAgICAgIHAsXG4gICAgICBpLFxuICAgICAgcHQ7XG5cbiAgZm9yIChwIGluIG1vZGlmaWVycykge1xuICAgIGkgPSB0YXJnZXRzLmxlbmd0aDtcblxuICAgIHdoaWxlIChpLS0pIHtcbiAgICAgIHB0ID0gdHdlZW4uX3B0TG9va3VwW2ldW3BdO1xuXG4gICAgICBpZiAocHQgJiYgKHB0ID0gcHQuZCkpIHtcbiAgICAgICAgaWYgKHB0Ll9wdCkge1xuICAgICAgICAgIC8vIGlzIGEgcGx1Z2luXG4gICAgICAgICAgcHQgPSBfZ2V0UGx1Z2luUHJvcFR3ZWVuKHB0LCBwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHB0ICYmIHB0Lm1vZGlmaWVyICYmIHB0Lm1vZGlmaWVyKG1vZGlmaWVyc1twXSwgdHdlZW4sIHRhcmdldHNbaV0sIHApO1xuICAgICAgfVxuICAgIH1cbiAgfVxufSxcbiAgICBfYnVpbGRNb2RpZmllclBsdWdpbiA9IGZ1bmN0aW9uIF9idWlsZE1vZGlmaWVyUGx1Z2luKG5hbWUsIG1vZGlmaWVyKSB7XG4gIHJldHVybiB7XG4gICAgbmFtZTogbmFtZSxcbiAgICBoZWFkbGVzczogMSxcbiAgICByYXdWYXJzOiAxLFxuICAgIC8vZG9uJ3QgcHJlLXByb2Nlc3MgZnVuY3Rpb24tYmFzZWQgdmFsdWVzIG9yIFwicmFuZG9tKClcIiBzdHJpbmdzLlxuICAgIGluaXQ6IGZ1bmN0aW9uIGluaXQodGFyZ2V0LCB2YXJzLCB0d2Vlbikge1xuICAgICAgdHdlZW4uX29uSW5pdCA9IGZ1bmN0aW9uICh0d2Vlbikge1xuICAgICAgICB2YXIgdGVtcCwgcDtcblxuICAgICAgICBpZiAoX2lzU3RyaW5nKHZhcnMpKSB7XG4gICAgICAgICAgdGVtcCA9IHt9O1xuXG4gICAgICAgICAgX2ZvckVhY2hOYW1lKHZhcnMsIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgICAgICAgICByZXR1cm4gdGVtcFtuYW1lXSA9IDE7XG4gICAgICAgICAgfSk7IC8vaWYgdGhlIHVzZXIgcGFzc2VzIGluIGEgY29tbWEtZGVsaW1pdGVkIGxpc3Qgb2YgcHJvcGVydHkgbmFtZXMgdG8gcm91bmRQcm9wcywgbGlrZSBcIngseVwiLCB3ZSByb3VuZCB0byB3aG9sZSBudW1iZXJzLlxuXG5cbiAgICAgICAgICB2YXJzID0gdGVtcDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChtb2RpZmllcikge1xuICAgICAgICAgIHRlbXAgPSB7fTtcblxuICAgICAgICAgIGZvciAocCBpbiB2YXJzKSB7XG4gICAgICAgICAgICB0ZW1wW3BdID0gbW9kaWZpZXIodmFyc1twXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdmFycyA9IHRlbXA7XG4gICAgICAgIH1cblxuICAgICAgICBfYWRkTW9kaWZpZXJzKHR3ZWVuLCB2YXJzKTtcbiAgICAgIH07XG4gICAgfVxuICB9O1xufTsgLy9yZWdpc3RlciBjb3JlIHBsdWdpbnNcblxuXG5leHBvcnQgdmFyIGdzYXAgPSBfZ3NhcC5yZWdpc3RlclBsdWdpbih7XG4gIG5hbWU6IFwiYXR0clwiLFxuICBpbml0OiBmdW5jdGlvbiBpbml0KHRhcmdldCwgdmFycywgdHdlZW4sIGluZGV4LCB0YXJnZXRzKSB7XG4gICAgdmFyIHAsIHB0LCB2O1xuICAgIHRoaXMudHdlZW4gPSB0d2VlbjtcblxuICAgIGZvciAocCBpbiB2YXJzKSB7XG4gICAgICB2ID0gdGFyZ2V0LmdldEF0dHJpYnV0ZShwKSB8fCBcIlwiO1xuICAgICAgcHQgPSB0aGlzLmFkZCh0YXJnZXQsIFwic2V0QXR0cmlidXRlXCIsICh2IHx8IDApICsgXCJcIiwgdmFyc1twXSwgaW5kZXgsIHRhcmdldHMsIDAsIDAsIHApO1xuICAgICAgcHQub3AgPSBwO1xuICAgICAgcHQuYiA9IHY7IC8vIHJlY29yZCB0aGUgYmVnaW5uaW5nIHZhbHVlIHNvIHdlIGNhbiByZXZlcnQoKVxuXG4gICAgICB0aGlzLl9wcm9wcy5wdXNoKHApO1xuICAgIH1cbiAgfSxcbiAgcmVuZGVyOiBmdW5jdGlvbiByZW5kZXIocmF0aW8sIGRhdGEpIHtcbiAgICB2YXIgcHQgPSBkYXRhLl9wdDtcblxuICAgIHdoaWxlIChwdCkge1xuICAgICAgX3JldmVydGluZyA/IHB0LnNldChwdC50LCBwdC5wLCBwdC5iLCBwdCkgOiBwdC5yKHJhdGlvLCBwdC5kKTsgLy8gaWYgcmV2ZXJ0aW5nLCBnbyBiYWNrIHRvIHRoZSBvcmlnaW5hbCAocHQuYilcblxuICAgICAgcHQgPSBwdC5fbmV4dDtcbiAgICB9XG4gIH1cbn0sIHtcbiAgbmFtZTogXCJlbmRBcnJheVwiLFxuICBoZWFkbGVzczogMSxcbiAgaW5pdDogZnVuY3Rpb24gaW5pdCh0YXJnZXQsIHZhbHVlKSB7XG4gICAgdmFyIGkgPSB2YWx1ZS5sZW5ndGg7XG5cbiAgICB3aGlsZSAoaS0tKSB7XG4gICAgICB0aGlzLmFkZCh0YXJnZXQsIGksIHRhcmdldFtpXSB8fCAwLCB2YWx1ZVtpXSwgMCwgMCwgMCwgMCwgMCwgMSk7XG4gICAgfVxuICB9XG59LCBfYnVpbGRNb2RpZmllclBsdWdpbihcInJvdW5kUHJvcHNcIiwgX3JvdW5kTW9kaWZpZXIpLCBfYnVpbGRNb2RpZmllclBsdWdpbihcIm1vZGlmaWVyc1wiKSwgX2J1aWxkTW9kaWZpZXJQbHVnaW4oXCJzbmFwXCIsIHNuYXApKSB8fCBfZ3NhcDsgLy90byBwcmV2ZW50IHRoZSBjb3JlIHBsdWdpbnMgZnJvbSBiZWluZyBkcm9wcGVkIHZpYSBhZ2dyZXNzaXZlIHRyZWUgc2hha2luZywgd2UgbXVzdCBpbmNsdWRlIHRoZW0gaW4gdGhlIHZhcmlhYmxlIGRlY2xhcmF0aW9uIGluIHRoaXMgd2F5LlxuXG5Ud2Vlbi52ZXJzaW9uID0gVGltZWxpbmUudmVyc2lvbiA9IGdzYXAudmVyc2lvbiA9IFwiMy4xNS4xXCI7XG5fY29yZVJlYWR5ID0gMTtcbl93aW5kb3dFeGlzdHMoKSAmJiBfd2FrZSgpO1xudmFyIFBvd2VyMCA9IF9lYXNlTWFwLlBvd2VyMCxcbiAgICBQb3dlcjEgPSBfZWFzZU1hcC5Qb3dlcjEsXG4gICAgUG93ZXIyID0gX2Vhc2VNYXAuUG93ZXIyLFxuICAgIFBvd2VyMyA9IF9lYXNlTWFwLlBvd2VyMyxcbiAgICBQb3dlcjQgPSBfZWFzZU1hcC5Qb3dlcjQsXG4gICAgTGluZWFyID0gX2Vhc2VNYXAuTGluZWFyLFxuICAgIFF1YWQgPSBfZWFzZU1hcC5RdWFkLFxuICAgIEN1YmljID0gX2Vhc2VNYXAuQ3ViaWMsXG4gICAgUXVhcnQgPSBfZWFzZU1hcC5RdWFydCxcbiAgICBRdWludCA9IF9lYXNlTWFwLlF1aW50LFxuICAgIFN0cm9uZyA9IF9lYXNlTWFwLlN0cm9uZyxcbiAgICBFbGFzdGljID0gX2Vhc2VNYXAuRWxhc3RpYyxcbiAgICBCYWNrID0gX2Vhc2VNYXAuQmFjayxcbiAgICBTdGVwcGVkRWFzZSA9IF9lYXNlTWFwLlN0ZXBwZWRFYXNlLFxuICAgIEJvdW5jZSA9IF9lYXNlTWFwLkJvdW5jZSxcbiAgICBTaW5lID0gX2Vhc2VNYXAuU2luZSxcbiAgICBFeHBvID0gX2Vhc2VNYXAuRXhwbyxcbiAgICBDaXJjID0gX2Vhc2VNYXAuQ2lyYztcbmV4cG9ydCB7IFBvd2VyMCwgUG93ZXIxLCBQb3dlcjIsIFBvd2VyMywgUG93ZXI0LCBMaW5lYXIsIFF1YWQsIEN1YmljLCBRdWFydCwgUXVpbnQsIFN0cm9uZywgRWxhc3RpYywgQmFjaywgU3RlcHBlZEVhc2UsIEJvdW5jZSwgU2luZSwgRXhwbywgQ2lyYyB9O1xuZXhwb3J0IHsgVHdlZW4gYXMgVHdlZW5NYXgsIFR3ZWVuIGFzIFR3ZWVuTGl0ZSwgVGltZWxpbmUgYXMgVGltZWxpbmVNYXgsIFRpbWVsaW5lIGFzIFRpbWVsaW5lTGl0ZSwgZ3NhcCBhcyBkZWZhdWx0LCB3cmFwLCB3cmFwWW95bywgZGlzdHJpYnV0ZSwgcmFuZG9tLCBzbmFwLCBub3JtYWxpemUsIGdldFVuaXQsIGNsYW1wLCBzcGxpdENvbG9yLCB0b0FycmF5LCBzZWxlY3RvciwgbWFwUmFuZ2UsIHBpcGUsIHVuaXRpemUsIGludGVycG9sYXRlLCBzaHVmZmxlIH07IC8vZXhwb3J0IHNvbWUgaW50ZXJuYWwgbWV0aG9kcy9vcm9qZWN0cyBmb3IgdXNlIGluIENTU1BsdWdpbiBzbyB0aGF0IHdlIGNhbiBleHRlcm5hbGl6ZSB0aGF0IGZpbGUgYW5kIGFsbG93IGN1c3RvbSBidWlsZHMgdGhhdCBleGNsdWRlIGl0LlxuXG5leHBvcnQgeyBfZ2V0UHJvcGVydHksIF9udW1FeHAsIF9udW1XaXRoVW5pdEV4cCwgX2lzU3RyaW5nLCBfaXNVbmRlZmluZWQsIF9yZW5kZXJDb21wbGV4U3RyaW5nLCBfcmVsRXhwLCBfc2V0RGVmYXVsdHMsIF9yZW1vdmVMaW5rZWRMaXN0SXRlbSwgX2ZvckVhY2hOYW1lLCBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5LCBfY29sb3JTdHJpbmdGaWx0ZXIsIF9yZXBsYWNlUmFuZG9tLCBfY2hlY2tQbHVnaW4sIF9wbHVnaW5zLCBfdGlja2VyLCBfY29uZmlnLCBfcm91bmRNb2RpZmllciwgX3JvdW5kLCBfbWlzc2luZ1BsdWdpbiwgX2dldFNldHRlciwgX2dldENhY2hlLCBfY29sb3JFeHAsIF9wYXJzZVJlbGF0aXZlIH07IiwgIi8qIVxuICogQ1NTUGx1Z2luIDMuMTUuMVxuICogaHR0cHM6Ly9nc2FwLmNvbVxuICpcbiAqIENvcHlyaWdodCAyMDA4LTIwMjYsIEdyZWVuU29jay4gQWxsIHJpZ2h0cyByZXNlcnZlZC5cbiAqIFN1YmplY3QgdG8gdGhlIHRlcm1zIGF0IGh0dHBzOi8vZ3NhcC5jb20vc3RhbmRhcmQtbGljZW5zZVxuICogQGF1dGhvcjogSmFjayBEb3lsZSwgamFja0BncmVlbnNvY2suY29tXG4qL1xuXG4vKiBlc2xpbnQtZGlzYWJsZSAqL1xuaW1wb3J0IHsgZ3NhcCwgX2dldFByb3BlcnR5LCBfbnVtRXhwLCBfbnVtV2l0aFVuaXRFeHAsIGdldFVuaXQsIF9pc1N0cmluZywgX2lzVW5kZWZpbmVkLCBfcmVuZGVyQ29tcGxleFN0cmluZywgX3JlbEV4cCwgX2ZvckVhY2hOYW1lLCBfc29ydFByb3BUd2VlbnNCeVByaW9yaXR5LCBfY29sb3JTdHJpbmdGaWx0ZXIsIF9jaGVja1BsdWdpbiwgX3JlcGxhY2VSYW5kb20sIF9wbHVnaW5zLCBHU0NhY2hlLCBQcm9wVHdlZW4sIF9jb25maWcsIF90aWNrZXIsIF9yb3VuZCwgX21pc3NpbmdQbHVnaW4sIF9nZXRTZXR0ZXIsIF9nZXRDYWNoZSwgX2NvbG9yRXhwLCBfcGFyc2VSZWxhdGl2ZSwgX3NldERlZmF1bHRzLCBfcmVtb3ZlTGlua2VkTGlzdEl0ZW0gLy9mb3IgdGhlIGNvbW1lbnRlZC1vdXQgY2xhc3NOYW1lIGZlYXR1cmUuXG59IGZyb20gXCIuL2dzYXAtY29yZS5qc1wiO1xuXG52YXIgX3dpbixcbiAgICBfZG9jLFxuICAgIF9kb2NFbGVtZW50LFxuICAgIF9wbHVnaW5Jbml0dGVkLFxuICAgIF90ZW1wRGl2LFxuICAgIF90ZW1wRGl2U3R5bGVyLFxuICAgIF9yZWNlbnRTZXR0ZXJQbHVnaW4sXG4gICAgX3JldmVydGluZyxcbiAgICBfd2luZG93RXhpc3RzID0gZnVuY3Rpb24gX3dpbmRvd0V4aXN0cygpIHtcbiAgcmV0dXJuIHR5cGVvZiB3aW5kb3cgIT09IFwidW5kZWZpbmVkXCI7XG59LFxuICAgIF90cmFuc2Zvcm1Qcm9wcyA9IHt9LFxuICAgIF9SQUQyREVHID0gMTgwIC8gTWF0aC5QSSxcbiAgICBfREVHMlJBRCA9IE1hdGguUEkgLyAxODAsXG4gICAgX2F0YW4yID0gTWF0aC5hdGFuMixcbiAgICBfYmlnTnVtID0gMWU4LFxuICAgIF9jYXBzRXhwID0gLyhbQS1aXSkvZyxcbiAgICBfaG9yaXpvbnRhbEV4cCA9IC8obGVmdHxyaWdodHx3aWR0aHxtYXJnaW58cGFkZGluZ3x4KS9pLFxuICAgIF9jb21wbGV4RXhwID0gL1tcXHMsXFwoXVxcUy8sXG4gICAgX3Byb3BlcnR5QWxpYXNlcyA9IHtcbiAgYXV0b0FscGhhOiBcIm9wYWNpdHksdmlzaWJpbGl0eVwiLFxuICBzY2FsZTogXCJzY2FsZVgsc2NhbGVZXCIsXG4gIGFscGhhOiBcIm9wYWNpdHlcIlxufSxcbiAgICBfcmVuZGVyQ1NTUHJvcCA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NQcm9wKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgTWF0aC5yb3VuZCgoZGF0YS5zICsgZGF0YS5jICogcmF0aW8pICogMTAwMDApIC8gMTAwMDAgKyBkYXRhLnUsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyUHJvcFdpdGhFbmQgPSBmdW5jdGlvbiBfcmVuZGVyUHJvcFdpdGhFbmQocmF0aW8sIGRhdGEpIHtcbiAgcmV0dXJuIGRhdGEuc2V0KGRhdGEudCwgZGF0YS5wLCByYXRpbyA9PT0gMSA/IGRhdGEuZSA6IE1hdGgucm91bmQoKGRhdGEucyArIGRhdGEuYyAqIHJhdGlvKSAqIDEwMDAwKSAvIDEwMDAwICsgZGF0YS51LCBkYXRhKTtcbn0sXG4gICAgX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nID0gZnVuY3Rpb24gX3JlbmRlckNTU1Byb3BXaXRoQmVnaW5uaW5nKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gPyBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMCkgLyAxMDAwMCArIGRhdGEudSA6IGRhdGEuYiwgZGF0YSk7XG59LFxuICAgIC8vaWYgdW5pdHMgY2hhbmdlLCB3ZSBuZWVkIGEgd2F5IHRvIHJlbmRlciB0aGUgb3JpZ2luYWwgdW5pdC92YWx1ZSB3aGVuIHRoZSB0d2VlbiBnb2VzIGFsbCB0aGUgd2F5IGJhY2sgdG8gdGhlIGJlZ2lubmluZyAocmF0aW86MClcbl9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZCA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZ0FuZEVuZChyYXRpbywgZGF0YSkge1xuICByZXR1cm4gZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIHJhdGlvID09PSAxID8gZGF0YS5lIDogcmF0aW8gPyBNYXRoLnJvdW5kKChkYXRhLnMgKyBkYXRhLmMgKiByYXRpbykgKiAxMDAwMCkgLyAxMDAwMCArIGRhdGEudSA6IGRhdGEuYiwgZGF0YSk7XG59LFxuICAgIC8vaWYgdW5pdHMgY2hhbmdlLCB3ZSBuZWVkIGEgd2F5IHRvIHJlbmRlciB0aGUgb3JpZ2luYWwgdW5pdC92YWx1ZSB3aGVuIHRoZSB0d2VlbiBnb2VzIGFsbCB0aGUgd2F5IGJhY2sgdG8gdGhlIGJlZ2lubmluZyAocmF0aW86MClcbl9yZW5kZXJSb3VuZGVkQ1NTUHJvcCA9IGZ1bmN0aW9uIF9yZW5kZXJSb3VuZGVkQ1NTUHJvcChyYXRpbywgZGF0YSkge1xuICB2YXIgdmFsdWUgPSBkYXRhLnMgKyBkYXRhLmMgKiByYXRpbztcbiAgZGF0YS5zZXQoZGF0YS50LCBkYXRhLnAsIH5+KHZhbHVlICsgKHZhbHVlIDwgMCA/IC0uNSA6IC41KSkgKyBkYXRhLnUsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZSA9IGZ1bmN0aW9uIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gPyBkYXRhLmUgOiBkYXRhLmIsIGRhdGEpO1xufSxcbiAgICBfcmVuZGVyTm9uVHdlZW5pbmdWYWx1ZU9ubHlBdEVuZCA9IGZ1bmN0aW9uIF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kKHJhdGlvLCBkYXRhKSB7XG4gIHJldHVybiBkYXRhLnNldChkYXRhLnQsIGRhdGEucCwgcmF0aW8gIT09IDEgPyBkYXRhLmIgOiBkYXRhLmUsIGRhdGEpO1xufSxcbiAgICBfc2V0dGVyQ1NTU3R5bGUgPSBmdW5jdGlvbiBfc2V0dGVyQ1NTU3R5bGUodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUpIHtcbiAgcmV0dXJuIHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0gPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlckNTU1Byb3AgPSBmdW5jdGlvbiBfc2V0dGVyQ1NTUHJvcCh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0LnN0eWxlLnNldFByb3BlcnR5KHByb3BlcnR5LCB2YWx1ZSk7XG59LFxuICAgIF9zZXR0ZXJUcmFuc2Zvcm0gPSBmdW5jdGlvbiBfc2V0dGVyVHJhbnNmb3JtKHRhcmdldCwgcHJvcGVydHksIHZhbHVlKSB7XG4gIHJldHVybiB0YXJnZXQuX2dzYXBbcHJvcGVydHldID0gdmFsdWU7XG59LFxuICAgIF9zZXR0ZXJTY2FsZSA9IGZ1bmN0aW9uIF9zZXR0ZXJTY2FsZSh0YXJnZXQsIHByb3BlcnR5LCB2YWx1ZSkge1xuICByZXR1cm4gdGFyZ2V0Ll9nc2FwLnNjYWxlWCA9IHRhcmdldC5fZ3NhcC5zY2FsZVkgPSB2YWx1ZTtcbn0sXG4gICAgX3NldHRlclNjYWxlV2l0aFJlbmRlciA9IGZ1bmN0aW9uIF9zZXR0ZXJTY2FsZVdpdGhSZW5kZXIodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIGRhdGEsIHJhdGlvKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcDtcbiAgY2FjaGUuc2NhbGVYID0gY2FjaGUuc2NhbGVZID0gdmFsdWU7XG4gIGNhY2hlLnJlbmRlclRyYW5zZm9ybShyYXRpbywgY2FjaGUpO1xufSxcbiAgICBfc2V0dGVyVHJhbnNmb3JtV2l0aFJlbmRlciA9IGZ1bmN0aW9uIF9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyKHRhcmdldCwgcHJvcGVydHksIHZhbHVlLCBkYXRhLCByYXRpbykge1xuICB2YXIgY2FjaGUgPSB0YXJnZXQuX2dzYXA7XG4gIGNhY2hlW3Byb3BlcnR5XSA9IHZhbHVlO1xuICBjYWNoZS5yZW5kZXJUcmFuc2Zvcm0ocmF0aW8sIGNhY2hlKTtcbn0sXG4gICAgX3RyYW5zZm9ybVByb3AgPSBcInRyYW5zZm9ybVwiLFxuICAgIF90cmFuc2Zvcm1PcmlnaW5Qcm9wID0gX3RyYW5zZm9ybVByb3AgKyBcIk9yaWdpblwiLFxuICAgIF9zYXZlU3R5bGUgPSBmdW5jdGlvbiBfc2F2ZVN0eWxlKHByb3BlcnR5LCBpc05vdENTUykge1xuICB2YXIgX3RoaXMgPSB0aGlzO1xuXG4gIHZhciB0YXJnZXQgPSB0aGlzLnRhcmdldCxcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgY2FjaGUgPSB0YXJnZXQuX2dzYXA7XG5cbiAgaWYgKHByb3BlcnR5IGluIF90cmFuc2Zvcm1Qcm9wcyAmJiBzdHlsZSkge1xuICAgIHRoaXMudGZtID0gdGhpcy50Zm0gfHwge307XG5cbiAgICBpZiAocHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICAgIHByb3BlcnR5ID0gX3Byb3BlcnR5QWxpYXNlc1twcm9wZXJ0eV0gfHwgcHJvcGVydHk7XG4gICAgICB+cHJvcGVydHkuaW5kZXhPZihcIixcIikgPyBwcm9wZXJ0eS5zcGxpdChcIixcIikuZm9yRWFjaChmdW5jdGlvbiAoYSkge1xuICAgICAgICByZXR1cm4gX3RoaXMudGZtW2FdID0gX2dldCh0YXJnZXQsIGEpO1xuICAgICAgfSkgOiB0aGlzLnRmbVtwcm9wZXJ0eV0gPSBjYWNoZS54ID8gY2FjaGVbcHJvcGVydHldIDogX2dldCh0YXJnZXQsIHByb3BlcnR5KTsgLy8gbm90ZTogc2NhbGUgd291bGQgbWFwIHRvIFwic2NhbGVYLHNjYWxlWVwiLCB0aHVzIHdlIGxvb3AgYW5kIGFwcGx5IHRoZW0gYm90aC5cblxuICAgICAgcHJvcGVydHkgPT09IF90cmFuc2Zvcm1PcmlnaW5Qcm9wICYmICh0aGlzLnRmbS56T3JpZ2luID0gY2FjaGUuek9yaWdpbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBfcHJvcGVydHlBbGlhc2VzLnRyYW5zZm9ybS5zcGxpdChcIixcIikuZm9yRWFjaChmdW5jdGlvbiAocCkge1xuICAgICAgICByZXR1cm4gX3NhdmVTdHlsZS5jYWxsKF90aGlzLCBwLCBpc05vdENTUyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wcm9wcy5pbmRleE9mKF90cmFuc2Zvcm1Qcm9wKSA+PSAwKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgdGhpcy5zdmdvID0gdGFyZ2V0LmdldEF0dHJpYnV0ZShcImRhdGEtc3ZnLW9yaWdpblwiKTtcbiAgICAgIHRoaXMucHJvcHMucHVzaChfdHJhbnNmb3JtT3JpZ2luUHJvcCwgaXNOb3RDU1MsIFwiXCIpO1xuICAgIH1cblxuICAgIHByb3BlcnR5ID0gX3RyYW5zZm9ybVByb3A7XG4gIH1cblxuICAoc3R5bGUgfHwgaXNOb3RDU1MpICYmIHRoaXMucHJvcHMucHVzaChwcm9wZXJ0eSwgaXNOb3RDU1MsIHN0eWxlW3Byb3BlcnR5XSk7XG59LFxuICAgIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMgPSBmdW5jdGlvbiBfcmVtb3ZlSW5kZXBlbmRlbnRUcmFuc2Zvcm1zKHN0eWxlKSB7XG4gIGlmIChzdHlsZS50cmFuc2xhdGUpIHtcbiAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShcInRyYW5zbGF0ZVwiKTtcbiAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShcInNjYWxlXCIpO1xuICAgIHN0eWxlLnJlbW92ZVByb3BlcnR5KFwicm90YXRlXCIpO1xuICB9XG59LFxuICAgIF9yZXZlcnRTdHlsZSA9IGZ1bmN0aW9uIF9yZXZlcnRTdHlsZSgpIHtcbiAgdmFyIHByb3BzID0gdGhpcy5wcm9wcyxcbiAgICAgIHRhcmdldCA9IHRoaXMudGFyZ2V0LFxuICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICBjYWNoZSA9IHRhcmdldC5fZ3NhcCxcbiAgICAgIGksXG4gICAgICBwO1xuXG4gIGZvciAoaSA9IDA7IGkgPCBwcm9wcy5sZW5ndGg7IGkgKz0gMykge1xuICAgIC8vIHN0b3JlZCBsaWtlIHRoaXM6IHByb3BlcnR5LCBpc05vdENTUywgdmFsdWVcbiAgICBpZiAoIXByb3BzW2kgKyAxXSkge1xuICAgICAgcHJvcHNbaSArIDJdID8gc3R5bGVbcHJvcHNbaV1dID0gcHJvcHNbaSArIDJdIDogc3R5bGUucmVtb3ZlUHJvcGVydHkocHJvcHNbaV0uc3Vic3RyKDAsIDIpID09PSBcIi0tXCIgPyBwcm9wc1tpXSA6IHByb3BzW2ldLnJlcGxhY2UoX2NhcHNFeHAsIFwiLSQxXCIpLnRvTG93ZXJDYXNlKCkpO1xuICAgIH0gZWxzZSBpZiAocHJvcHNbaSArIDFdID09PSAyKSB7XG4gICAgICAvLyBub24tQ1NTIHZhbHVlIChmdW5jdGlvbi1iYXNlZClcbiAgICAgIHRhcmdldFtwcm9wc1tpXV0ocHJvcHNbaSArIDJdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gbm9uLUNTUyB2YWx1ZSAobm90IGZ1bmN0aW9uLWJhc2VkKVxuICAgICAgdGFyZ2V0W3Byb3BzW2ldXSA9IHByb3BzW2kgKyAyXTtcbiAgICB9XG4gIH1cblxuICBpZiAodGhpcy50Zm0pIHtcbiAgICBmb3IgKHAgaW4gdGhpcy50Zm0pIHtcbiAgICAgIGNhY2hlW3BdID0gdGhpcy50Zm1bcF07XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgY2FjaGUucmVuZGVyVHJhbnNmb3JtKCk7XG4gICAgICB0YXJnZXQuc2V0QXR0cmlidXRlKFwiZGF0YS1zdmctb3JpZ2luXCIsIHRoaXMuc3ZnbyB8fCBcIlwiKTtcbiAgICB9XG5cbiAgICBpID0gX3JldmVydGluZygpO1xuXG4gICAgaWYgKCghaSB8fCAhaS5pc1N0YXJ0KSAmJiAhc3R5bGVbX3RyYW5zZm9ybVByb3BdKSB7XG4gICAgICBfcmVtb3ZlSW5kZXBlbmRlbnRUcmFuc2Zvcm1zKHN0eWxlKTtcblxuICAgICAgaWYgKGNhY2hlLnpPcmlnaW4gJiYgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdKSB7XG4gICAgICAgIHN0eWxlW190cmFuc2Zvcm1PcmlnaW5Qcm9wXSArPSBcIiBcIiArIGNhY2hlLnpPcmlnaW4gKyBcInB4XCI7IC8vIHNpbmNlIHdlJ3JlIHVuY2FjaGluZywgd2UgbXVzdCBwdXQgdGhlIHpPcmlnaW4gYmFjayBpbnRvIHRoZSB0cmFuc2Zvcm1PcmlnaW4gc28gdGhhdCB3ZSBjYW4gcHVsbCBpdCBvdXQgYWNjdXJhdGVseSB3aGVuIHdlIHBhcnNlIGFnYWluLiBPdGhlcndpc2UsIHdlJ2QgbG9zZSB0aGUgeiBwb3J0aW9uIG9mIHRoZSBvcmlnaW4gc2luY2Ugd2UgZXh0cmFjdCBpdCB0byBwcm90ZWN0IGZyb20gU2FmYXJpIGJ1Z3MuXG5cbiAgICAgICAgY2FjaGUuek9yaWdpbiA9IDA7XG4gICAgICAgIGNhY2hlLnJlbmRlclRyYW5zZm9ybSgpO1xuICAgICAgfVxuXG4gICAgICBjYWNoZS51bmNhY2hlID0gMTsgLy8gaWYgaXQncyBhIHN0YXJ0QXQgdGhhdCdzIGJlaW5nIHJldmVydGVkIGluIHRoZSBfaW5pdFR3ZWVuKCkgb2YgdGhlIGNvcmUsIHdlIGRvbid0IG5lZWQgdG8gdW5jYWNoZSB0cmFuc2Zvcm1zLiBUaGlzIGlzIHB1cmVseSBhIHBlcmZvcm1hbmNlIG9wdGltaXphdGlvbi5cbiAgICB9XG4gIH1cbn0sXG4gICAgX2dldFN0eWxlU2F2ZXIgPSBmdW5jdGlvbiBfZ2V0U3R5bGVTYXZlcih0YXJnZXQsIHByb3BlcnRpZXMpIHtcbiAgdmFyIHNhdmVyID0ge1xuICAgIHRhcmdldDogdGFyZ2V0LFxuICAgIHByb3BzOiBbXSxcbiAgICByZXZlcnQ6IF9yZXZlcnRTdHlsZSxcbiAgICBzYXZlOiBfc2F2ZVN0eWxlXG4gIH07XG4gIHRhcmdldC5fZ3NhcCB8fCBnc2FwLmNvcmUuZ2V0Q2FjaGUodGFyZ2V0KTsgLy8ganVzdCBtYWtlIHN1cmUgdGhlcmUncyBhIF9nc2FwIGNhY2hlIGRlZmluZWQgYmVjYXVzZSB3ZSByZWFkIGZyb20gaXQgaW4gX3NhdmVTdHlsZSgpIGFuZCBpdCdzIG1vcmUgZWZmaWNpZW50IHRvIGp1c3QgY2hlY2sgaXQgaGVyZSBvbmNlLlxuXG4gIHByb3BlcnRpZXMgJiYgdGFyZ2V0LnN0eWxlICYmIHRhcmdldC5ub2RlVHlwZSAmJiBwcm9wZXJ0aWVzLnNwbGl0KFwiLFwiKS5mb3JFYWNoKGZ1bmN0aW9uIChwKSB7XG4gICAgcmV0dXJuIHNhdmVyLnNhdmUocCk7XG4gIH0pOyAvLyBtYWtlIHN1cmUgaXQncyBhIERPTSBub2RlIHRvby5cblxuICByZXR1cm4gc2F2ZXI7XG59LFxuICAgIF9zdXBwb3J0czNELFxuICAgIF9jcmVhdGVFbGVtZW50ID0gZnVuY3Rpb24gX2NyZWF0ZUVsZW1lbnQodHlwZSwgbnMpIHtcbiAgdmFyIGUgPSBfZG9jLmNyZWF0ZUVsZW1lbnROUyA/IF9kb2MuY3JlYXRlRWxlbWVudE5TKChucyB8fCBcImh0dHA6Ly93d3cudzMub3JnLzE5OTkveGh0bWxcIikucmVwbGFjZSgvXmh0dHBzLywgXCJodHRwXCIpLCB0eXBlKSA6IF9kb2MuY3JlYXRlRWxlbWVudCh0eXBlKTsgLy9zb21lIHNlcnZlcnMgc3dhcCBpbiBodHRwcyBmb3IgaHR0cCBpbiB0aGUgbmFtZXNwYWNlIHdoaWNoIGNhbiBicmVhayB0aGluZ3MsIG1ha2luZyBcInN0eWxlXCIgaW5hY2Nlc3NpYmxlLlxuXG4gIHJldHVybiBlICYmIGUuc3R5bGUgPyBlIDogX2RvYy5jcmVhdGVFbGVtZW50KHR5cGUpOyAvL3NvbWUgZW52aXJvbm1lbnRzIHdvbid0IGFsbG93IGFjY2VzcyB0byB0aGUgZWxlbWVudCdzIHN0eWxlIHdoZW4gY3JlYXRlZCB3aXRoIGEgbmFtZXNwYWNlIGluIHdoaWNoIGNhc2Ugd2UgZGVmYXVsdCB0byB0aGUgc3RhbmRhcmQgY3JlYXRlRWxlbWVudCgpIHRvIHdvcmsgYXJvdW5kIHRoZSBpc3N1ZS4gQWxzbyBub3RlIHRoYXQgd2hlbiBHU0FQIGlzIGVtYmVkZGVkIGRpcmVjdGx5IGluc2lkZSBhbiBTVkcgZmlsZSwgY3JlYXRlRWxlbWVudCgpIHdvbid0IGFsbG93IGFjY2VzcyB0byB0aGUgc3R5bGUgb2JqZWN0IGluIEZpcmVmb3ggKHNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMDIxNS1wcm9ibGVtLXVzaW5nLXR3ZWVubWF4LWluLXN0YW5kYWxvbmUtc2VsZi1jb250YWluaW5nLXN2Zy1maWxlLWVyci1jYW5ub3Qtc2V0LXByb3BlcnR5LWNzc3RleHQtb2YtdW5kZWZpbmVkLykuXG59LFxuICAgIF9nZXRDb21wdXRlZFByb3BlcnR5ID0gZnVuY3Rpb24gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSwgc2tpcFByZWZpeEZhbGxiYWNrKSB7XG4gIHZhciBjcyA9IGdldENvbXB1dGVkU3R5bGUodGFyZ2V0KTtcbiAgcmV0dXJuIGNzW3Byb3BlcnR5XSB8fCBjcy5nZXRQcm9wZXJ0eVZhbHVlKHByb3BlcnR5LnJlcGxhY2UoX2NhcHNFeHAsIFwiLSQxXCIpLnRvTG93ZXJDYXNlKCkpIHx8IGNzLmdldFByb3BlcnR5VmFsdWUocHJvcGVydHkpIHx8ICFza2lwUHJlZml4RmFsbGJhY2sgJiYgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfY2hlY2tQcm9wUHJlZml4KHByb3BlcnR5KSB8fCBwcm9wZXJ0eSwgMSkgfHwgXCJcIjsgLy9jc3MgdmFyaWFibGVzIG1heSBub3QgbmVlZCBjYXBzIHN3YXBwZWQgb3V0IGZvciBkYXNoZXMgYW5kIGxvd2VyY2FzZS5cbn0sXG4gICAgX3ByZWZpeGVzID0gXCJPLE1veixtcyxNcyxXZWJraXRcIi5zcGxpdChcIixcIiksXG4gICAgX2NoZWNrUHJvcFByZWZpeCA9IGZ1bmN0aW9uIF9jaGVja1Byb3BQcmVmaXgocHJvcGVydHksIGVsZW1lbnQsIHByZWZlclByZWZpeCkge1xuICB2YXIgZSA9IGVsZW1lbnQgfHwgX3RlbXBEaXYsXG4gICAgICBzID0gZS5zdHlsZSxcbiAgICAgIGkgPSA1O1xuXG4gIGlmIChwcm9wZXJ0eSBpbiBzICYmICFwcmVmZXJQcmVmaXgpIHtcbiAgICByZXR1cm4gcHJvcGVydHk7XG4gIH1cblxuICBwcm9wZXJ0eSA9IHByb3BlcnR5LmNoYXJBdCgwKS50b1VwcGVyQ2FzZSgpICsgcHJvcGVydHkuc3Vic3RyKDEpO1xuXG4gIHdoaWxlIChpLS0gJiYgIShfcHJlZml4ZXNbaV0gKyBwcm9wZXJ0eSBpbiBzKSkge31cblxuICByZXR1cm4gaSA8IDAgPyBudWxsIDogKGkgPT09IDMgPyBcIm1zXCIgOiBpID49IDAgPyBfcHJlZml4ZXNbaV0gOiBcIlwiKSArIHByb3BlcnR5O1xufSxcbiAgICBfaW5pdENvcmUgPSBmdW5jdGlvbiBfaW5pdENvcmUoKSB7XG4gIGlmIChfd2luZG93RXhpc3RzKCkgJiYgd2luZG93LmRvY3VtZW50KSB7XG4gICAgX3dpbiA9IHdpbmRvdztcbiAgICBfZG9jID0gX3dpbi5kb2N1bWVudDtcbiAgICBfZG9jRWxlbWVudCA9IF9kb2MuZG9jdW1lbnRFbGVtZW50O1xuICAgIF90ZW1wRGl2ID0gX2NyZWF0ZUVsZW1lbnQoXCJkaXZcIikgfHwge1xuICAgICAgc3R5bGU6IHt9XG4gICAgfTtcbiAgICBfdGVtcERpdlN0eWxlciA9IF9jcmVhdGVFbGVtZW50KFwiZGl2XCIpO1xuICAgIF90cmFuc2Zvcm1Qcm9wID0gX2NoZWNrUHJvcFByZWZpeChfdHJhbnNmb3JtUHJvcCk7XG4gICAgX3RyYW5zZm9ybU9yaWdpblByb3AgPSBfdHJhbnNmb3JtUHJvcCArIFwiT3JpZ2luXCI7XG4gICAgX3RlbXBEaXYuc3R5bGUuY3NzVGV4dCA9IFwiYm9yZGVyLXdpZHRoOjA7bGluZS1oZWlnaHQ6MDtwb3NpdGlvbjphYnNvbHV0ZTtwYWRkaW5nOjBcIjsgLy9tYWtlIHN1cmUgdG8gb3ZlcnJpZGUgY2VydGFpbiBwcm9wZXJ0aWVzIHRoYXQgbWF5IGNvbnRhbWluYXRlIG1lYXN1cmVtZW50cywgaW4gY2FzZSB0aGUgdXNlciBoYXMgb3ZlcnJlYWNoaW5nIHN0eWxlIHNoZWV0cy5cblxuICAgIF9zdXBwb3J0czNEID0gISFfY2hlY2tQcm9wUHJlZml4KFwicGVyc3BlY3RpdmVcIik7XG4gICAgX3JldmVydGluZyA9IGdzYXAuY29yZS5yZXZlcnRpbmc7XG4gICAgX3BsdWdpbkluaXR0ZWQgPSAxO1xuICB9XG59LFxuICAgIF9nZXRSZXBhcmVudGVkQ2xvbmVCQm94ID0gZnVuY3Rpb24gX2dldFJlcGFyZW50ZWRDbG9uZUJCb3godGFyZ2V0KSB7XG4gIC8vd29ya3MgYXJvdW5kIGlzc3VlcyBpbiBzb21lIGJyb3dzZXJzIChsaWtlIEZpcmVmb3gpIHRoYXQgZG9uJ3QgY29ycmVjdGx5IHJlcG9ydCBnZXRCQm94KCkgb24gU1ZHIGVsZW1lbnRzIGluc2lkZSBhIDxkZWZzPiBlbGVtZW50IGFuZC9vciA8bWFzaz4uIFdlIHRyeSBjcmVhdGluZyBhbiBTVkcsIGFkZGluZyBpdCB0byB0aGUgZG9jdW1lbnRFbGVtZW50IGFuZCB0b3NzIHRoZSBlbGVtZW50IGluIHRoZXJlIHNvIHRoYXQgaXQncyBkZWZpbml0ZWx5IHBhcnQgb2YgdGhlIHJlbmRlcmluZyB0cmVlLCB0aGVuIGdyYWIgdGhlIGJib3ggYW5kIGlmIGl0IHdvcmtzLCB3ZSBhY3R1YWxseSBzd2FwIG91dCB0aGUgb3JpZ2luYWwgZ2V0QkJveCgpIG1ldGhvZCBmb3Igb3VyIG93biB0aGF0IGRvZXMgdGhlc2UgZXh0cmEgc3RlcHMgd2hlbmV2ZXIgZ2V0QkJveCBpcyBuZWVkZWQuIFRoaXMgaGVscHMgZW5zdXJlIHRoYXQgcGVyZm9ybWFuY2UgaXMgb3B0aW1hbCAob25seSBkbyBhbGwgdGhlc2UgZXh0cmEgc3RlcHMgd2hlbiBhYnNvbHV0ZWx5IG5lY2Vzc2FyeS4uLm1vc3QgZWxlbWVudHMgZG9uJ3QgbmVlZCBpdCkuXG4gIHZhciBvd25lciA9IHRhcmdldC5vd25lclNWR0VsZW1lbnQsXG4gICAgICBzdmcgPSBfY3JlYXRlRWxlbWVudChcInN2Z1wiLCBvd25lciAmJiBvd25lci5nZXRBdHRyaWJ1dGUoXCJ4bWxuc1wiKSB8fCBcImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCIpLFxuICAgICAgY2xvbmUgPSB0YXJnZXQuY2xvbmVOb2RlKHRydWUpLFxuICAgICAgYmJveDtcblxuICBjbG9uZS5zdHlsZS5kaXNwbGF5ID0gXCJibG9ja1wiO1xuICBzdmcuYXBwZW5kQ2hpbGQoY2xvbmUpO1xuXG4gIF9kb2NFbGVtZW50LmFwcGVuZENoaWxkKHN2Zyk7XG5cbiAgdHJ5IHtcbiAgICBiYm94ID0gY2xvbmUuZ2V0QkJveCgpO1xuICB9IGNhdGNoIChlKSB7fVxuXG4gIHN2Zy5yZW1vdmVDaGlsZChjbG9uZSk7XG5cbiAgX2RvY0VsZW1lbnQucmVtb3ZlQ2hpbGQoc3ZnKTtcblxuICByZXR1cm4gYmJveDtcbn0sXG4gICAgX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyA9IGZ1bmN0aW9uIF9nZXRBdHRyaWJ1dGVGYWxsYmFja3ModGFyZ2V0LCBhdHRyaWJ1dGVzQXJyYXkpIHtcbiAgdmFyIGkgPSBhdHRyaWJ1dGVzQXJyYXkubGVuZ3RoO1xuXG4gIHdoaWxlIChpLS0pIHtcbiAgICBpZiAodGFyZ2V0Lmhhc0F0dHJpYnV0ZShhdHRyaWJ1dGVzQXJyYXlbaV0pKSB7XG4gICAgICByZXR1cm4gdGFyZ2V0LmdldEF0dHJpYnV0ZShhdHRyaWJ1dGVzQXJyYXlbaV0pO1xuICAgIH1cbiAgfVxufSxcbiAgICBfZ2V0QkJveCA9IGZ1bmN0aW9uIF9nZXRCQm94KHRhcmdldCkge1xuICB2YXIgYm91bmRzLCBjbG9uZWQ7XG5cbiAgdHJ5IHtcbiAgICBib3VuZHMgPSB0YXJnZXQuZ2V0QkJveCgpOyAvL0ZpcmVmb3ggdGhyb3dzIGVycm9ycyBpZiB5b3UgdHJ5IGNhbGxpbmcgZ2V0QkJveCgpIG9uIGFuIFNWRyBlbGVtZW50IHRoYXQncyBub3QgcmVuZGVyZWQgKGxpa2UgaW4gYSA8c3ltYm9sPiBvciA8ZGVmcz4pLiBodHRwczovL2J1Z3ppbGxhLm1vemlsbGEub3JnL3Nob3dfYnVnLmNnaT9pZD02MTIxMThcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBib3VuZHMgPSBfZ2V0UmVwYXJlbnRlZENsb25lQkJveCh0YXJnZXQpO1xuICAgIGNsb25lZCA9IDE7XG4gIH1cblxuICBib3VuZHMgJiYgKGJvdW5kcy53aWR0aCB8fCBib3VuZHMuaGVpZ2h0KSB8fCBjbG9uZWQgfHwgKGJvdW5kcyA9IF9nZXRSZXBhcmVudGVkQ2xvbmVCQm94KHRhcmdldCkpOyAvL3NvbWUgYnJvd3NlcnMgKGxpa2UgRmlyZWZveCkgbWlzcmVwb3J0IHRoZSBib3VuZHMgaWYgdGhlIGVsZW1lbnQgaGFzIHplcm8gd2lkdGggYW5kIGhlaWdodCAoaXQganVzdCBhc3N1bWVzIGl0J3MgYXQgeDowLCB5OjApLCB0aHVzIHdlIG5lZWQgdG8gbWFudWFsbHkgZ3JhYiB0aGUgcG9zaXRpb24gaW4gdGhhdCBjYXNlLlxuXG4gIHJldHVybiBib3VuZHMgJiYgIWJvdW5kcy53aWR0aCAmJiAhYm91bmRzLnggJiYgIWJvdW5kcy55ID8ge1xuICAgIHg6ICtfZ2V0QXR0cmlidXRlRmFsbGJhY2tzKHRhcmdldCwgW1wieFwiLCBcImN4XCIsIFwieDFcIl0pIHx8IDAsXG4gICAgeTogK19nZXRBdHRyaWJ1dGVGYWxsYmFja3ModGFyZ2V0LCBbXCJ5XCIsIFwiY3lcIiwgXCJ5MVwiXSkgfHwgMCxcbiAgICB3aWR0aDogMCxcbiAgICBoZWlnaHQ6IDBcbiAgfSA6IGJvdW5kcztcbn0sXG4gICAgX2lzU1ZHID0gZnVuY3Rpb24gX2lzU1ZHKGUpIHtcbiAgcmV0dXJuICEhKGUuZ2V0Q1RNICYmICghZS5wYXJlbnROb2RlIHx8IGUub3duZXJTVkdFbGVtZW50KSAmJiBfZ2V0QkJveChlKSk7XG59LFxuICAgIC8vcmVwb3J0cyBpZiB0aGUgZWxlbWVudCBpcyBhbiBTVkcgb24gd2hpY2ggZ2V0QkJveCgpIGFjdHVhbGx5IHdvcmtzXG5fcmVtb3ZlUHJvcGVydHkgPSBmdW5jdGlvbiBfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSkge1xuICBpZiAocHJvcGVydHkpIHtcbiAgICB2YXIgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICAgIGZpcnN0MkNoYXJzO1xuXG4gICAgaWYgKHByb3BlcnR5IGluIF90cmFuc2Zvcm1Qcm9wcyAmJiBwcm9wZXJ0eSAhPT0gX3RyYW5zZm9ybU9yaWdpblByb3ApIHtcbiAgICAgIHByb3BlcnR5ID0gX3RyYW5zZm9ybVByb3A7XG4gICAgfVxuXG4gICAgaWYgKHN0eWxlLnJlbW92ZVByb3BlcnR5KSB7XG4gICAgICBmaXJzdDJDaGFycyA9IHByb3BlcnR5LnN1YnN0cigwLCAyKTtcblxuICAgICAgaWYgKGZpcnN0MkNoYXJzID09PSBcIm1zXCIgfHwgcHJvcGVydHkuc3Vic3RyKDAsIDYpID09PSBcIndlYmtpdFwiKSB7XG4gICAgICAgIC8vTWljcm9zb2Z0IGFuZCBzb21lIFdlYmtpdCBicm93c2VycyBkb24ndCBjb25mb3JtIHRvIHRoZSBzdGFuZGFyZCBvZiBjYXBpdGFsaXppbmcgdGhlIGZpcnN0IHByZWZpeCBjaGFyYWN0ZXIsIHNvIHdlIGFkanVzdCBzbyB0aGF0IHdoZW4gd2UgcHJlZml4IHRoZSBjYXBzIHdpdGggYSBkYXNoLCBpdCdzIGNvcnJlY3QgKG90aGVyd2lzZSBpdCdkIGJlIFwibXMtdHJhbnNmb3JtXCIgaW5zdGVhZCBvZiBcIi1tcy10cmFuc2Zvcm1cIiBmb3IgSUU5LCBmb3IgZXhhbXBsZSlcbiAgICAgICAgcHJvcGVydHkgPSBcIi1cIiArIHByb3BlcnR5O1xuICAgICAgfVxuXG4gICAgICBzdHlsZS5yZW1vdmVQcm9wZXJ0eShmaXJzdDJDaGFycyA9PT0gXCItLVwiID8gcHJvcGVydHkgOiBwcm9wZXJ0eS5yZXBsYWNlKF9jYXBzRXhwLCBcIi0kMVwiKS50b0xvd2VyQ2FzZSgpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy9ub3RlOiBvbGQgdmVyc2lvbnMgb2YgSUUgdXNlIFwicmVtb3ZlQXR0cmlidXRlKClcIiBpbnN0ZWFkIG9mIFwicmVtb3ZlUHJvcGVydHkoKVwiXG4gICAgICBzdHlsZS5yZW1vdmVBdHRyaWJ1dGUocHJvcGVydHkpO1xuICAgIH1cbiAgfVxufSxcbiAgICBfYWRkTm9uVHdlZW5pbmdQVCA9IGZ1bmN0aW9uIF9hZGROb25Ud2VlbmluZ1BUKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgYmVnaW5uaW5nLCBlbmQsIG9ubHlTZXRBdEVuZCkge1xuICB2YXIgcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDEsIG9ubHlTZXRBdEVuZCA/IF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIDogX3JlbmRlck5vblR3ZWVuaW5nVmFsdWUpO1xuICBwbHVnaW4uX3B0ID0gcHQ7XG4gIHB0LmIgPSBiZWdpbm5pbmc7XG4gIHB0LmUgPSBlbmQ7XG5cbiAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9ub25Db252ZXJ0aWJsZVVuaXRzID0ge1xuICBkZWc6IDEsXG4gIHJhZDogMSxcbiAgdHVybjogMVxufSxcbiAgICBfbm9uU3RhbmRhcmRMYXlvdXRzID0ge1xuICBncmlkOiAxLFxuICBmbGV4OiAxXG59LFxuICAgIC8vdGFrZXMgYSBzaW5nbGUgdmFsdWUgbGlrZSAyMHB4IGFuZCBjb252ZXJ0cyBpdCB0byB0aGUgdW5pdCBzcGVjaWZpZWQsIGxpa2UgXCIlXCIsIHJldHVybmluZyBvbmx5IHRoZSBudW1lcmljIGFtb3VudC5cbl9jb252ZXJ0VG9Vbml0ID0gZnVuY3Rpb24gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIHVuaXQpIHtcbiAgdmFyIGN1clZhbHVlID0gcGFyc2VGbG9hdCh2YWx1ZSkgfHwgMCxcbiAgICAgIGN1clVuaXQgPSAodmFsdWUgKyBcIlwiKS50cmltKCkuc3Vic3RyKChjdXJWYWx1ZSArIFwiXCIpLmxlbmd0aCkgfHwgXCJweFwiLFxuICAgICAgLy8gc29tZSBicm93c2VycyBsZWF2ZSBleHRyYSB3aGl0ZXNwYWNlIGF0IHRoZSBiZWdpbm5pbmcgb2YgQ1NTIHZhcmlhYmxlcywgaGVuY2UgdGhlIG5lZWQgdG8gdHJpbSgpXG4gIHN0eWxlID0gX3RlbXBEaXYuc3R5bGUsXG4gICAgICBob3Jpem9udGFsID0gX2hvcml6b250YWxFeHAudGVzdChwcm9wZXJ0eSksXG4gICAgICBpc1Jvb3RTVkcgPSB0YXJnZXQudGFnTmFtZS50b0xvd2VyQ2FzZSgpID09PSBcInN2Z1wiLFxuICAgICAgbWVhc3VyZVByb3BlcnR5ID0gKGlzUm9vdFNWRyA/IFwiY2xpZW50XCIgOiBcIm9mZnNldFwiKSArIChob3Jpem9udGFsID8gXCJXaWR0aFwiIDogXCJIZWlnaHRcIiksXG4gICAgICBhbW91bnQgPSAxMDAsXG4gICAgICB0b1BpeGVscyA9IHVuaXQgPT09IFwicHhcIixcbiAgICAgIHRvUGVyY2VudCA9IHVuaXQgPT09IFwiJVwiLFxuICAgICAgcHgsXG4gICAgICBwYXJlbnQsXG4gICAgICBjYWNoZSxcbiAgICAgIGlzU1ZHO1xuXG4gIGlmICh1bml0ID09PSBjdXJVbml0IHx8ICFjdXJWYWx1ZSB8fCBfbm9uQ29udmVydGlibGVVbml0c1t1bml0XSB8fCBfbm9uQ29udmVydGlibGVVbml0c1tjdXJVbml0XSkge1xuICAgIHJldHVybiBjdXJWYWx1ZTtcbiAgfVxuXG4gIGN1clVuaXQgIT09IFwicHhcIiAmJiAhdG9QaXhlbHMgJiYgKGN1clZhbHVlID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIFwicHhcIikpO1xuICBpc1NWRyA9IHRhcmdldC5nZXRDVE0gJiYgX2lzU1ZHKHRhcmdldCk7XG5cbiAgaWYgKCh0b1BlcmNlbnQgfHwgY3VyVW5pdCA9PT0gXCIlXCIpICYmIChfdHJhbnNmb3JtUHJvcHNbcHJvcGVydHldIHx8IH5wcm9wZXJ0eS5pbmRleE9mKFwiYWRpdXNcIikpKSB7XG4gICAgcHggPSBpc1NWRyA/IHRhcmdldC5nZXRCQm94KClbaG9yaXpvbnRhbCA/IFwid2lkdGhcIiA6IFwiaGVpZ2h0XCJdIDogdGFyZ2V0W21lYXN1cmVQcm9wZXJ0eV07XG4gICAgcmV0dXJuIF9yb3VuZCh0b1BlcmNlbnQgPyBjdXJWYWx1ZSAvIHB4ICogYW1vdW50IDogY3VyVmFsdWUgLyAxMDAgKiBweCk7XG4gIH1cblxuICBzdHlsZVtob3Jpem9udGFsID8gXCJ3aWR0aFwiIDogXCJoZWlnaHRcIl0gPSBhbW91bnQgKyAodG9QaXhlbHMgPyBjdXJVbml0IDogdW5pdCk7XG4gIHBhcmVudCA9IHVuaXQgIT09IFwicmVtXCIgJiYgfnByb3BlcnR5LmluZGV4T2YoXCJhZGl1c1wiKSB8fCB1bml0ID09PSBcImVtXCIgJiYgdGFyZ2V0LmFwcGVuZENoaWxkICYmICFpc1Jvb3RTVkcgPyB0YXJnZXQgOiB0YXJnZXQucGFyZW50Tm9kZTtcblxuICBpZiAoaXNTVkcpIHtcbiAgICBwYXJlbnQgPSAodGFyZ2V0Lm93bmVyU1ZHRWxlbWVudCB8fCB7fSkucGFyZW50Tm9kZTtcbiAgfVxuXG4gIGlmICghcGFyZW50IHx8IHBhcmVudCA9PT0gX2RvYyB8fCAhcGFyZW50LmFwcGVuZENoaWxkKSB7XG4gICAgcGFyZW50ID0gX2RvYy5ib2R5O1xuICB9XG5cbiAgY2FjaGUgPSBwYXJlbnQuX2dzYXA7XG5cbiAgaWYgKGNhY2hlICYmIHRvUGVyY2VudCAmJiBjYWNoZS53aWR0aCAmJiBob3Jpem9udGFsICYmIGNhY2hlLnRpbWUgPT09IF90aWNrZXIudGltZSAmJiAhY2FjaGUudW5jYWNoZSkge1xuICAgIHJldHVybiBfcm91bmQoY3VyVmFsdWUgLyBjYWNoZS53aWR0aCAqIGFtb3VudCk7XG4gIH0gZWxzZSB7XG4gICAgaWYgKHRvUGVyY2VudCAmJiAocHJvcGVydHkgPT09IFwiaGVpZ2h0XCIgfHwgcHJvcGVydHkgPT09IFwid2lkdGhcIikpIHtcbiAgICAgIC8vIGlmIHdlJ3JlIGRlYWxpbmcgd2l0aCB3aWR0aC9oZWlnaHQgdGhhdCdzIGluc2lkZSBhIGNvbnRhaW5lciB3aXRoIHBhZGRpbmcgYW5kL29yIGl0J3MgYSBmbGV4Ym94L2dyaWQgY29udGFpbmVyLCB3ZSBtdXN0IGFwcGx5IGl0IHRvIHRoZSB0YXJnZXQgaXRzZWxmIHJhdGhlciB0aGFuIHRoZSBfdGVtcERpdiBpbiBvcmRlciB0byBlbnN1cmUgY29tcGxldGUgYWNjdXJhY3ksIGZhY3RvcmluZyBpbiB0aGUgcGFyZW50J3MgcGFkZGluZy5cbiAgICAgIHZhciB2ID0gdGFyZ2V0LnN0eWxlW3Byb3BlcnR5XTtcbiAgICAgIHRhcmdldC5zdHlsZVtwcm9wZXJ0eV0gPSBhbW91bnQgKyB1bml0O1xuICAgICAgcHggPSB0YXJnZXRbbWVhc3VyZVByb3BlcnR5XTtcbiAgICAgIHYgPyB0YXJnZXQuc3R5bGVbcHJvcGVydHldID0gdiA6IF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3BlcnR5KTtcbiAgICB9IGVsc2Uge1xuICAgICAgKHRvUGVyY2VudCB8fCBjdXJVbml0ID09PSBcIiVcIikgJiYgIV9ub25TdGFuZGFyZExheW91dHNbX2dldENvbXB1dGVkUHJvcGVydHkocGFyZW50LCBcImRpc3BsYXlcIildICYmIChzdHlsZS5wb3NpdGlvbiA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgXCJwb3NpdGlvblwiKSk7XG4gICAgICBwYXJlbnQgPT09IHRhcmdldCAmJiAoc3R5bGUucG9zaXRpb24gPSBcInN0YXRpY1wiKTsgLy8gbGlrZSBmb3IgYm9yZGVyUmFkaXVzLCBpZiBpdCdzIGEgJSB3ZSBtdXN0IGhhdmUgaXQgcmVsYXRpdmUgdG8gdGhlIHRhcmdldCBpdHNlbGYgYnV0IHRoYXQgbWF5IG5vdCBoYXZlIHBvc2l0aW9uOiByZWxhdGl2ZSBvciBwb3NpdGlvbjogYWJzb2x1dGUgaW4gd2hpY2ggY2FzZSBpdCdkIGdvIHVwIHRoZSBjaGFpbiB1bnRpbCBpdCBmaW5kcyBpdHMgb2Zmc2V0UGFyZW50IChiYWQpLiBwb3NpdGlvbjogc3RhdGljIHByb3RlY3RzIGFnYWluc3QgdGhhdC5cblxuICAgICAgcGFyZW50LmFwcGVuZENoaWxkKF90ZW1wRGl2KTtcbiAgICAgIHB4ID0gX3RlbXBEaXZbbWVhc3VyZVByb3BlcnR5XTtcbiAgICAgIHBhcmVudC5yZW1vdmVDaGlsZChfdGVtcERpdik7XG4gICAgICBzdHlsZS5wb3NpdGlvbiA9IFwiYWJzb2x1dGVcIjtcbiAgICB9XG5cbiAgICBpZiAoaG9yaXpvbnRhbCAmJiB0b1BlcmNlbnQpIHtcbiAgICAgIGNhY2hlID0gX2dldENhY2hlKHBhcmVudCk7XG4gICAgICBjYWNoZS50aW1lID0gX3RpY2tlci50aW1lO1xuICAgICAgY2FjaGUud2lkdGggPSBwYXJlbnRbbWVhc3VyZVByb3BlcnR5XTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gX3JvdW5kKHRvUGl4ZWxzID8gcHggKiBjdXJWYWx1ZSAvIGFtb3VudCA6IHB4ICYmIGN1clZhbHVlID8gYW1vdW50IC8gcHggKiBjdXJWYWx1ZSA6IDApO1xufSxcbiAgICBfZ2V0ID0gZnVuY3Rpb24gX2dldCh0YXJnZXQsIHByb3BlcnR5LCB1bml0LCB1bmNhY2hlKSB7XG4gIHZhciB2YWx1ZTtcbiAgX3BsdWdpbkluaXR0ZWQgfHwgX2luaXRDb3JlKCk7XG5cbiAgaWYgKHByb3BlcnR5IGluIF9wcm9wZXJ0eUFsaWFzZXMgJiYgcHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICBwcm9wZXJ0eSA9IF9wcm9wZXJ0eUFsaWFzZXNbcHJvcGVydHldO1xuXG4gICAgaWYgKH5wcm9wZXJ0eS5pbmRleE9mKFwiLFwiKSkge1xuICAgICAgcHJvcGVydHkgPSBwcm9wZXJ0eS5zcGxpdChcIixcIilbMF07XG4gICAgfVxuICB9XG5cbiAgaWYgKF90cmFuc2Zvcm1Qcm9wc1twcm9wZXJ0eV0gJiYgcHJvcGVydHkgIT09IFwidHJhbnNmb3JtXCIpIHtcbiAgICB2YWx1ZSA9IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHVuY2FjaGUpO1xuICAgIHZhbHVlID0gcHJvcGVydHkgIT09IFwidHJhbnNmb3JtT3JpZ2luXCIgPyB2YWx1ZVtwcm9wZXJ0eV0gOiB2YWx1ZS5zdmcgPyB2YWx1ZS5vcmlnaW4gOiBfZmlyc3RUd29Pbmx5KF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgX3RyYW5zZm9ybU9yaWdpblByb3ApKSArIFwiIFwiICsgdmFsdWUuek9yaWdpbiArIFwicHhcIjtcbiAgfSBlbHNlIHtcbiAgICB2YWx1ZSA9IHRhcmdldC5zdHlsZVtwcm9wZXJ0eV07XG5cbiAgICBpZiAoIXZhbHVlIHx8IHZhbHVlID09PSBcImF1dG9cIiB8fCB1bmNhY2hlIHx8IH4odmFsdWUgKyBcIlwiKS5pbmRleE9mKFwiY2FsYyhcIikpIHtcbiAgICAgIHZhbHVlID0gX3NwZWNpYWxQcm9wc1twcm9wZXJ0eV0gJiYgX3NwZWNpYWxQcm9wc1twcm9wZXJ0eV0odGFyZ2V0LCBwcm9wZXJ0eSwgdW5pdCkgfHwgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwcm9wZXJ0eSkgfHwgX2dldFByb3BlcnR5KHRhcmdldCwgcHJvcGVydHkpIHx8IChwcm9wZXJ0eSA9PT0gXCJvcGFjaXR5XCIgPyAxIDogMCk7IC8vIG5vdGU6IHNvbWUgYnJvd3NlcnMsIGxpa2UgRmlyZWZveCwgZG9uJ3QgcmVwb3J0IGJvcmRlclJhZGl1cyBjb3JyZWN0bHkhIEluc3RlYWQsIGl0IG9ubHkgcmVwb3J0cyBldmVyeSBjb3JuZXIgbGlrZSAgYm9yZGVyVG9wTGVmdFJhZGl1c1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB1bml0ICYmICF+KHZhbHVlICsgXCJcIikudHJpbSgpLmluZGV4T2YoXCIgXCIpID8gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUsIHVuaXQpICsgdW5pdCA6IHZhbHVlO1xufSxcbiAgICBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nID0gZnVuY3Rpb24gX3R3ZWVuQ29tcGxleENTU1N0cmluZyh0YXJnZXQsIHByb3AsIHN0YXJ0LCBlbmQpIHtcbiAgLy8gbm90ZTogd2UgY2FsbCBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nLmNhbGwocGx1Z2luSW5zdGFuY2UuLi4pIHRvIGVuc3VyZSB0aGF0IGl0J3Mgc2NvcGVkIHByb3Blcmx5LiBXZSBtYXkgY2FsbCBpdCBmcm9tIHdpdGhpbiBhIHBsdWdpbiB0b28sIHRodXMgXCJ0aGlzXCIgd291bGQgcmVmZXIgdG8gdGhlIHBsdWdpbi5cbiAgaWYgKCFzdGFydCB8fCBzdGFydCA9PT0gXCJub25lXCIpIHtcbiAgICAvLyBzb21lIGJyb3dzZXJzIGxpa2UgU2FmYXJpIGFjdHVhbGx5IFBSRUZFUiB0aGUgcHJlZml4ZWQgcHJvcGVydHkgYW5kIG1pcy1yZXBvcnQgdGhlIHVucHJlZml4ZWQgdmFsdWUgbGlrZSBjbGlwUGF0aCAoQlVHKS4gSW4gb3RoZXIgd29yZHMsIGV2ZW4gdGhvdWdoIGNsaXBQYXRoIGV4aXN0cyBpbiB0aGUgc3R5bGUgKFwiY2xpcFBhdGhcIiBpbiB0YXJnZXQuc3R5bGUpIGFuZCBpdCdzIHNldCBpbiB0aGUgQ1NTIHByb3Blcmx5IChhbG9uZyB3aXRoIC13ZWJraXQtY2xpcC1wYXRoKSwgU2FmYXJpIHJlcG9ydHMgY2xpcFBhdGggYXMgXCJub25lXCIgd2hlcmVhcyBXZWJraXRDbGlwUGF0aCByZXBvcnRzIGFjY3VyYXRlbHkgbGlrZSBcImVsbGlwc2UoMTAwJSAwJSBhdCA1MCUgMCUpXCIsIHNvIGluIHRoaXMgY2FzZSB3ZSBtdXN0IFNXSVRDSCB0byB1c2luZyB0aGUgcHJlZml4ZWQgcHJvcGVydHkgaW5zdGVhZC4gU2VlIGh0dHBzOi8vZ3NhcC5jb20vZm9ydW1zL3RvcGljLzE4MzEwLWNsaXBwYXRoLWRvZXNudC13b3JrLW9uLWlvcy9cbiAgICB2YXIgcCA9IF9jaGVja1Byb3BQcmVmaXgocHJvcCwgdGFyZ2V0LCAxKSxcbiAgICAgICAgcyA9IHAgJiYgX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBwLCAxKTtcblxuICAgIGlmIChzICYmIHMgIT09IHN0YXJ0KSB7XG4gICAgICBwcm9wID0gcDtcbiAgICAgIHN0YXJ0ID0gcztcbiAgICB9IGVsc2UgaWYgKHByb3AgPT09IFwiYm9yZGVyQ29sb3JcIikge1xuICAgICAgc3RhcnQgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIFwiYm9yZGVyVG9wQ29sb3JcIik7IC8vIEZpcmVmb3ggYnVnOiBhbHdheXMgcmVwb3J0cyBcImJvcmRlckNvbG9yXCIgYXMgXCJcIiwgc28gd2UgbXVzdCBmYWxsIGJhY2sgdG8gYm9yZGVyVG9wQ29sb3IuIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yNDU4My1ob3ctdG8tcmV0dXJuLWNvbG9ycy10aGF0LWktaGFkLWFmdGVyLXJldmVyc2UvXG4gICAgfVxuICB9XG5cbiAgdmFyIHB0ID0gbmV3IFByb3BUd2Vlbih0aGlzLl9wdCwgdGFyZ2V0LnN0eWxlLCBwcm9wLCAwLCAxLCBfcmVuZGVyQ29tcGxleFN0cmluZyksXG4gICAgICBpbmRleCA9IDAsXG4gICAgICBtYXRjaEluZGV4ID0gMCxcbiAgICAgIGEsXG4gICAgICByZXN1bHQsXG4gICAgICBzdGFydFZhbHVlcyxcbiAgICAgIHN0YXJ0TnVtLFxuICAgICAgY29sb3IsXG4gICAgICBzdGFydFZhbHVlLFxuICAgICAgZW5kVmFsdWUsXG4gICAgICBlbmROdW0sXG4gICAgICBjaHVuayxcbiAgICAgIGVuZFVuaXQsXG4gICAgICBzdGFydFVuaXQsXG4gICAgICBlbmRWYWx1ZXM7XG4gIHB0LmIgPSBzdGFydDtcbiAgcHQuZSA9IGVuZDtcbiAgc3RhcnQgKz0gXCJcIjsgLy8gZW5zdXJlIHZhbHVlcyBhcmUgc3RyaW5nc1xuXG4gIGVuZCArPSBcIlwiO1xuXG4gIGlmIChlbmQuc3Vic3RyaW5nKDAsIDYpID09PSBcInZhcigtLVwiKSB7XG4gICAgZW5kID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBlbmQuc3Vic3RyaW5nKDQsIGVuZC5pbmRleE9mKFwiKVwiKSkpO1xuICB9XG5cbiAgaWYgKGVuZCA9PT0gXCJhdXRvXCIpIHtcbiAgICBzdGFydFZhbHVlID0gdGFyZ2V0LnN0eWxlW3Byb3BdO1xuICAgIHRhcmdldC5zdHlsZVtwcm9wXSA9IGVuZDtcbiAgICBlbmQgPSBfZ2V0Q29tcHV0ZWRQcm9wZXJ0eSh0YXJnZXQsIHByb3ApIHx8IGVuZDtcbiAgICBzdGFydFZhbHVlID8gdGFyZ2V0LnN0eWxlW3Byb3BdID0gc3RhcnRWYWx1ZSA6IF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3ApO1xuICB9XG5cbiAgYSA9IFtzdGFydCwgZW5kXTtcblxuICBfY29sb3JTdHJpbmdGaWx0ZXIoYSk7IC8vIHBhc3MgYW4gYXJyYXkgd2l0aCB0aGUgc3RhcnRpbmcgYW5kIGVuZGluZyB2YWx1ZXMgYW5kIGxldCB0aGUgZmlsdGVyIGRvIHdoYXRldmVyIGl0IG5lZWRzIHRvIHRoZSB2YWx1ZXMuIElmIGNvbG9ycyBhcmUgZm91bmQsIGl0IHJldHVybnMgdHJ1ZSBhbmQgdGhlbiB3ZSBtdXN0IG1hdGNoIHdoZXJlIHRoZSBjb2xvciBzaG93cyB1cCBvcmRlci13aXNlIGJlY2F1c2UgZm9yIHRoaW5ncyBsaWtlIGJveFNoYWRvdywgc29tZXRpbWVzIHRoZSBicm93c2VyIHByb3ZpZGVzIHRoZSBjb21wdXRlZCB2YWx1ZXMgd2l0aCB0aGUgY29sb3IgRklSU1QsIGJ1dCB0aGUgdXNlciBwcm92aWRlcyBpdCB3aXRoIHRoZSBjb2xvciBMQVNULCBzbyBmbGlwIHRoZW0gaWYgbmVjZXNzYXJ5LiBTYW1lIGZvciBkcm9wLXNoYWRvdygpLlxuXG5cbiAgc3RhcnQgPSBhWzBdO1xuICBlbmQgPSBhWzFdO1xuICBzdGFydFZhbHVlcyA9IHN0YXJ0Lm1hdGNoKF9udW1XaXRoVW5pdEV4cCkgfHwgW107XG4gIGVuZFZhbHVlcyA9IGVuZC5tYXRjaChfbnVtV2l0aFVuaXRFeHApIHx8IFtdO1xuXG4gIGlmIChlbmRWYWx1ZXMubGVuZ3RoKSB7XG4gICAgd2hpbGUgKHJlc3VsdCA9IF9udW1XaXRoVW5pdEV4cC5leGVjKGVuZCkpIHtcbiAgICAgIGVuZFZhbHVlID0gcmVzdWx0WzBdO1xuICAgICAgY2h1bmsgPSBlbmQuc3Vic3RyaW5nKGluZGV4LCByZXN1bHQuaW5kZXgpO1xuXG4gICAgICBpZiAoY29sb3IpIHtcbiAgICAgICAgY29sb3IgPSAoY29sb3IgKyAxKSAlIDU7XG4gICAgICB9IGVsc2UgaWYgKGNodW5rLnN1YnN0cigtNSkgPT09IFwicmdiYShcIiB8fCBjaHVuay5zdWJzdHIoLTUpID09PSBcImhzbGEoXCIpIHtcbiAgICAgICAgY29sb3IgPSAxO1xuICAgICAgfVxuXG4gICAgICBpZiAoZW5kVmFsdWUgIT09IChzdGFydFZhbHVlID0gc3RhcnRWYWx1ZXNbbWF0Y2hJbmRleCsrXSB8fCBcIlwiKSkge1xuICAgICAgICBzdGFydE51bSA9IHBhcnNlRmxvYXQoc3RhcnRWYWx1ZSkgfHwgMDtcbiAgICAgICAgc3RhcnRVbml0ID0gc3RhcnRWYWx1ZS5zdWJzdHIoKHN0YXJ0TnVtICsgXCJcIikubGVuZ3RoKTtcbiAgICAgICAgZW5kVmFsdWUuY2hhckF0KDEpID09PSBcIj1cIiAmJiAoZW5kVmFsdWUgPSBfcGFyc2VSZWxhdGl2ZShzdGFydE51bSwgZW5kVmFsdWUpICsgc3RhcnRVbml0KTtcbiAgICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICAgIGVuZFVuaXQgPSBlbmRWYWx1ZS5zdWJzdHIoKGVuZE51bSArIFwiXCIpLmxlbmd0aCk7XG4gICAgICAgIGluZGV4ID0gX251bVdpdGhVbml0RXhwLmxhc3RJbmRleCAtIGVuZFVuaXQubGVuZ3RoO1xuXG4gICAgICAgIGlmICghZW5kVW5pdCkge1xuICAgICAgICAgIC8vaWYgc29tZXRoaW5nIGxpa2UgXCJwZXJzcGVjdGl2ZTozMDBcIiBpcyBwYXNzZWQgaW4gYW5kIHdlIG11c3QgYWRkIGEgdW5pdCB0byB0aGUgZW5kXG4gICAgICAgICAgZW5kVW5pdCA9IGVuZFVuaXQgfHwgX2NvbmZpZy51bml0c1twcm9wXSB8fCBzdGFydFVuaXQ7XG5cbiAgICAgICAgICBpZiAoaW5kZXggPT09IGVuZC5sZW5ndGgpIHtcbiAgICAgICAgICAgIGVuZCArPSBlbmRVbml0O1xuICAgICAgICAgICAgcHQuZSArPSBlbmRVbml0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzdGFydFVuaXQgIT09IGVuZFVuaXQpIHtcbiAgICAgICAgICBzdGFydE51bSA9IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcHJvcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgfHwgMDtcbiAgICAgICAgfSAvLyB0aGVzZSBuZXN0ZWQgUHJvcFR3ZWVucyBhcmUgaGFuZGxlZCBpbiBhIHNwZWNpYWwgd2F5IC0gd2UnbGwgbmV2ZXIgYWN0dWFsbHkgY2FsbCBhIHJlbmRlciBvciBzZXR0ZXIgbWV0aG9kIG9uIHRoZW0uIFdlJ2xsIGp1c3QgbG9vcCB0aHJvdWdoIHRoZW0gaW4gdGhlIHBhcmVudCBjb21wbGV4IHN0cmluZyBQcm9wVHdlZW4ncyByZW5kZXIgbWV0aG9kLlxuXG5cbiAgICAgICAgcHQuX3B0ID0ge1xuICAgICAgICAgIF9uZXh0OiBwdC5fcHQsXG4gICAgICAgICAgcDogY2h1bmsgfHwgbWF0Y2hJbmRleCA9PT0gMSA/IGNodW5rIDogXCIsXCIsXG4gICAgICAgICAgLy9ub3RlOiBTVkcgc3BlYyBhbGxvd3Mgb21pc3Npb24gb2YgY29tbWEvc3BhY2Ugd2hlbiBhIG5lZ2F0aXZlIHNpZ24gaXMgd2VkZ2VkIGJldHdlZW4gdHdvIG51bWJlcnMsIGxpa2UgMi41LTUuMyBpbnN0ZWFkIG9mIDIuNSwtNS4zIGJ1dCB3aGVuIHR3ZWVuaW5nLCB0aGUgbmVnYXRpdmUgdmFsdWUgbWF5IHN3aXRjaCB0byBwb3NpdGl2ZSwgc28gd2UgaW5zZXJ0IHRoZSBjb21tYSBqdXN0IGluIGNhc2UuXG4gICAgICAgICAgczogc3RhcnROdW0sXG4gICAgICAgICAgYzogZW5kTnVtIC0gc3RhcnROdW0sXG4gICAgICAgICAgbTogY29sb3IgJiYgY29sb3IgPCA0IHx8IHByb3AgPT09IFwiekluZGV4XCIgPyBNYXRoLnJvdW5kIDogMFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIHB0LmMgPSBpbmRleCA8IGVuZC5sZW5ndGggPyBlbmQuc3Vic3RyaW5nKGluZGV4LCBlbmQubGVuZ3RoKSA6IFwiXCI7IC8vd2UgdXNlIHRoZSBcImNcIiBvZiB0aGUgUHJvcFR3ZWVuIHRvIHN0b3JlIHRoZSBmaW5hbCBwYXJ0IG9mIHRoZSBzdHJpbmcgKGFmdGVyIHRoZSBsYXN0IG51bWJlcilcbiAgfSBlbHNlIHtcbiAgICBwdC5yID0gcHJvcCA9PT0gXCJkaXNwbGF5XCIgJiYgZW5kID09PSBcIm5vbmVcIiA/IF9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIDogX3JlbmRlck5vblR3ZWVuaW5nVmFsdWU7XG4gIH1cblxuICBfcmVsRXhwLnRlc3QoZW5kKSAmJiAocHQuZSA9IDApOyAvL2lmIHRoZSBlbmQgc3RyaW5nIGNvbnRhaW5zIHJlbGF0aXZlIHZhbHVlcyBvciBkeW5hbWljIHJhbmRvbSguLi4pIHZhbHVlcywgZGVsZXRlIHRoZSBlbmQgaXQgc28gdGhhdCBvbiB0aGUgZmluYWwgcmVuZGVyIHdlIGRvbid0IGFjdHVhbGx5IHNldCBpdCB0byB0aGUgc3RyaW5nIHdpdGggKz0gb3IgLT0gY2hhcmFjdGVycyAoZm9yY2VzIGl0IHRvIHVzZSB0aGUgY2FsY3VsYXRlZCB2YWx1ZSkuXG5cbiAgdGhpcy5fcHQgPSBwdDsgLy9zdGFydCB0aGUgbGlua2VkIGxpc3Qgd2l0aCB0aGlzIG5ldyBQcm9wVHdlZW4uIFJlbWVtYmVyLCB3ZSBjYWxsIF90d2VlbkNvbXBsZXhDU1NTdHJpbmcuY2FsbChwbHVnaW5JbnN0YW5jZS4uLikgdG8gZW5zdXJlIHRoYXQgaXQncyBzY29wZWQgcHJvcGVybHkuIFdlIG1heSBjYWxsIGl0IGZyb20gd2l0aGluIGFub3RoZXIgcGx1Z2luIHRvbywgdGh1cyBcInRoaXNcIiB3b3VsZCByZWZlciB0byB0aGUgcGx1Z2luLlxuXG4gIHJldHVybiBwdDtcbn0sXG4gICAgX2tleXdvcmRUb1BlcmNlbnQgPSB7XG4gIHRvcDogXCIwJVwiLFxuICBib3R0b206IFwiMTAwJVwiLFxuICBsZWZ0OiBcIjAlXCIsXG4gIHJpZ2h0OiBcIjEwMCVcIixcbiAgY2VudGVyOiBcIjUwJVwiXG59LFxuICAgIF9jb252ZXJ0S2V5d29yZHNUb1BlcmNlbnRhZ2VzID0gZnVuY3Rpb24gX2NvbnZlcnRLZXl3b3Jkc1RvUGVyY2VudGFnZXModmFsdWUpIHtcbiAgdmFyIHNwbGl0ID0gdmFsdWUuc3BsaXQoXCIgXCIpLFxuICAgICAgeCA9IHNwbGl0WzBdLFxuICAgICAgeSA9IHNwbGl0WzFdIHx8IFwiNTAlXCI7XG5cbiAgaWYgKHggPT09IFwidG9wXCIgfHwgeCA9PT0gXCJib3R0b21cIiB8fCB5ID09PSBcImxlZnRcIiB8fCB5ID09PSBcInJpZ2h0XCIpIHtcbiAgICAvL3RoZSB1c2VyIHByb3ZpZGVkIHRoZW0gaW4gdGhlIHdyb25nIG9yZGVyLCBzbyBmbGlwIHRoZW1cbiAgICB2YWx1ZSA9IHg7XG4gICAgeCA9IHk7XG4gICAgeSA9IHZhbHVlO1xuICB9XG5cbiAgc3BsaXRbMF0gPSBfa2V5d29yZFRvUGVyY2VudFt4XSB8fCB4O1xuICBzcGxpdFsxXSA9IF9rZXl3b3JkVG9QZXJjZW50W3ldIHx8IHk7XG4gIHJldHVybiBzcGxpdC5qb2luKFwiIFwiKTtcbn0sXG4gICAgX3JlbmRlckNsZWFyUHJvcHMgPSBmdW5jdGlvbiBfcmVuZGVyQ2xlYXJQcm9wcyhyYXRpbywgZGF0YSkge1xuICBpZiAoZGF0YS50d2VlbiAmJiBkYXRhLnR3ZWVuLl90aW1lID09PSBkYXRhLnR3ZWVuLl9kdXIpIHtcbiAgICB2YXIgdGFyZ2V0ID0gZGF0YS50LFxuICAgICAgICBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgICAgcHJvcHMgPSBkYXRhLnUsXG4gICAgICAgIGNhY2hlID0gdGFyZ2V0Ll9nc2FwLFxuICAgICAgICBwcm9wLFxuICAgICAgICBjbGVhclRyYW5zZm9ybXMsXG4gICAgICAgIGk7XG5cbiAgICBpZiAocHJvcHMgPT09IFwiYWxsXCIgfHwgcHJvcHMgPT09IHRydWUpIHtcbiAgICAgIHN0eWxlLmNzc1RleHQgPSBcIlwiO1xuICAgICAgY2xlYXJUcmFuc2Zvcm1zID0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgcHJvcHMgPSBwcm9wcy5zcGxpdChcIixcIik7XG4gICAgICBpID0gcHJvcHMubGVuZ3RoO1xuXG4gICAgICB3aGlsZSAoLS1pID4gLTEpIHtcbiAgICAgICAgcHJvcCA9IHByb3BzW2ldO1xuXG4gICAgICAgIGlmIChfdHJhbnNmb3JtUHJvcHNbcHJvcF0pIHtcbiAgICAgICAgICBjbGVhclRyYW5zZm9ybXMgPSAxO1xuICAgICAgICAgIHByb3AgPSBwcm9wID09PSBcInRyYW5zZm9ybU9yaWdpblwiID8gX3RyYW5zZm9ybU9yaWdpblByb3AgOiBfdHJhbnNmb3JtUHJvcDtcbiAgICAgICAgfVxuXG4gICAgICAgIF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIHByb3ApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChjbGVhclRyYW5zZm9ybXMpIHtcbiAgICAgIF9yZW1vdmVQcm9wZXJ0eSh0YXJnZXQsIF90cmFuc2Zvcm1Qcm9wKTtcblxuICAgICAgaWYgKGNhY2hlKSB7XG4gICAgICAgIGNhY2hlLnN2ZyAmJiB0YXJnZXQucmVtb3ZlQXR0cmlidXRlKFwidHJhbnNmb3JtXCIpO1xuICAgICAgICBzdHlsZS5zY2FsZSA9IHN0eWxlLnJvdGF0ZSA9IHN0eWxlLnRyYW5zbGF0ZSA9IFwibm9uZVwiO1xuXG4gICAgICAgIF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIDEpOyAvLyBmb3JjZSBhbGwgdGhlIGNhY2hlZCB2YWx1ZXMgYmFjayB0byBcIm5vcm1hbFwiL2lkZW50aXR5LCBvdGhlcndpc2UgaWYgdGhlcmUncyBhbm90aGVyIHR3ZWVuIHRoYXQncyBhbHJlYWR5IHNldCB0byByZW5kZXIgdHJhbnNmb3JtcyBvbiB0aGlzIGVsZW1lbnQsIGl0IGNvdWxkIGRpc3BsYXkgdGhlIHdyb25nIHZhbHVlcy5cblxuXG4gICAgICAgIGNhY2hlLnVuY2FjaGUgPSAxO1xuXG4gICAgICAgIF9yZW1vdmVJbmRlcGVuZGVudFRyYW5zZm9ybXMoc3R5bGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufSxcbiAgICAvLyBub3RlOiBzcGVjaWFsUHJvcHMgc2hvdWxkIHJldHVybiAxIGlmIChhbmQgb25seSBpZikgdGhleSBoYXZlIGEgbm9uLXplcm8gcHJpb3JpdHkuIEl0IGluZGljYXRlcyB3ZSBuZWVkIHRvIHNvcnQgdGhlIGxpbmtlZCBsaXN0LlxuX3NwZWNpYWxQcm9wcyA9IHtcbiAgY2xlYXJQcm9wczogZnVuY3Rpb24gY2xlYXJQcm9wcyhwbHVnaW4sIHRhcmdldCwgcHJvcGVydHksIGVuZFZhbHVlLCB0d2Vlbikge1xuICAgIGlmICh0d2Vlbi5kYXRhICE9PSBcImlzRnJvbVN0YXJ0XCIpIHtcbiAgICAgIHZhciBwdCA9IHBsdWdpbi5fcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgcHJvcGVydHksIDAsIDAsIF9yZW5kZXJDbGVhclByb3BzKTtcbiAgICAgIHB0LnUgPSBlbmRWYWx1ZTtcbiAgICAgIHB0LnByID0gLTEwO1xuICAgICAgcHQudHdlZW4gPSB0d2VlbjtcblxuICAgICAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICAgICAgcmV0dXJuIDE7XG4gICAgfVxuICB9XG4gIC8qIGNsYXNzTmFtZSBmZWF0dXJlIChhYm91dCAwLjRrYiBnemlwcGVkKS5cbiAgLCBjbGFzc05hbWUocGx1Z2luLCB0YXJnZXQsIHByb3BlcnR5LCBlbmRWYWx1ZSwgdHdlZW4pIHtcbiAgXHRsZXQgX3JlbmRlckNsYXNzTmFtZSA9IChyYXRpbywgZGF0YSkgPT4ge1xuICBcdFx0XHRkYXRhLmNzcy5yZW5kZXIocmF0aW8sIGRhdGEuY3NzKTtcbiAgXHRcdFx0aWYgKCFyYXRpbyB8fCByYXRpbyA9PT0gMSkge1xuICBcdFx0XHRcdGxldCBpbmxpbmUgPSBkYXRhLnJtdixcbiAgXHRcdFx0XHRcdHRhcmdldCA9IGRhdGEudCxcbiAgXHRcdFx0XHRcdHA7XG4gIFx0XHRcdFx0dGFyZ2V0LnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIHJhdGlvID8gZGF0YS5lIDogZGF0YS5iKTtcbiAgXHRcdFx0XHRmb3IgKHAgaW4gaW5saW5lKSB7XG4gIFx0XHRcdFx0XHRfcmVtb3ZlUHJvcGVydHkodGFyZ2V0LCBwKTtcbiAgXHRcdFx0XHR9XG4gIFx0XHRcdH1cbiAgXHRcdH0sXG4gIFx0XHRfZ2V0QWxsU3R5bGVzID0gKHRhcmdldCkgPT4ge1xuICBcdFx0XHRsZXQgc3R5bGVzID0ge30sXG4gIFx0XHRcdFx0Y29tcHV0ZWQgPSBnZXRDb21wdXRlZFN0eWxlKHRhcmdldCksXG4gIFx0XHRcdFx0cDtcbiAgXHRcdFx0Zm9yIChwIGluIGNvbXB1dGVkKSB7XG4gIFx0XHRcdFx0aWYgKGlzTmFOKHApICYmIHAgIT09IFwiY3NzVGV4dFwiICYmIHAgIT09IFwibGVuZ3RoXCIpIHtcbiAgXHRcdFx0XHRcdHN0eWxlc1twXSA9IGNvbXB1dGVkW3BdO1xuICBcdFx0XHRcdH1cbiAgXHRcdFx0fVxuICBcdFx0XHRfc2V0RGVmYXVsdHMoc3R5bGVzLCBfcGFyc2VUcmFuc2Zvcm0odGFyZ2V0LCAxKSk7XG4gIFx0XHRcdHJldHVybiBzdHlsZXM7XG4gIFx0XHR9LFxuICBcdFx0c3RhcnRDbGFzc0xpc3QgPSB0YXJnZXQuZ2V0QXR0cmlidXRlKFwiY2xhc3NcIiksXG4gIFx0XHRzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgXHRcdGNzc1RleHQgPSBzdHlsZS5jc3NUZXh0LFxuICBcdFx0Y2FjaGUgPSB0YXJnZXQuX2dzYXAsXG4gIFx0XHRjbGFzc1BUID0gY2FjaGUuY2xhc3NQVCxcbiAgXHRcdGlubGluZVRvUmVtb3ZlQXRFbmQgPSB7fSxcbiAgXHRcdGRhdGEgPSB7dDp0YXJnZXQsIHBsdWdpbjpwbHVnaW4sIHJtdjppbmxpbmVUb1JlbW92ZUF0RW5kLCBiOnN0YXJ0Q2xhc3NMaXN0LCBlOihlbmRWYWx1ZS5jaGFyQXQoMSkgIT09IFwiPVwiKSA/IGVuZFZhbHVlIDogc3RhcnRDbGFzc0xpc3QucmVwbGFjZShuZXcgUmVnRXhwKFwiKD86XFxcXHN8XilcIiArIGVuZFZhbHVlLnN1YnN0cigyKSArIFwiKD8hW1xcXFx3LV0pXCIpLCBcIlwiKSArICgoZW5kVmFsdWUuY2hhckF0KDApID09PSBcIitcIikgPyBcIiBcIiArIGVuZFZhbHVlLnN1YnN0cigyKSA6IFwiXCIpfSxcbiAgXHRcdGNoYW5naW5nVmFycyA9IHt9LFxuICBcdFx0c3RhcnRWYXJzID0gX2dldEFsbFN0eWxlcyh0YXJnZXQpLFxuICBcdFx0dHJhbnNmb3JtUmVsYXRlZCA9IC8odHJhbnNmb3JtfHBlcnNwZWN0aXZlKS9pLFxuICBcdFx0ZW5kVmFycywgcDtcbiAgXHRpZiAoY2xhc3NQVCkge1xuICBcdFx0Y2xhc3NQVC5yKDEsIGNsYXNzUFQuZCk7XG4gIFx0XHRfcmVtb3ZlTGlua2VkTGlzdEl0ZW0oY2xhc3NQVC5kLnBsdWdpbiwgY2xhc3NQVCwgXCJfcHRcIik7XG4gIFx0fVxuICBcdHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJjbGFzc1wiLCBkYXRhLmUpO1xuICBcdGVuZFZhcnMgPSBfZ2V0QWxsU3R5bGVzKHRhcmdldCwgdHJ1ZSk7XG4gIFx0dGFyZ2V0LnNldEF0dHJpYnV0ZShcImNsYXNzXCIsIHN0YXJ0Q2xhc3NMaXN0KTtcbiAgXHRmb3IgKHAgaW4gZW5kVmFycykge1xuICBcdFx0aWYgKGVuZFZhcnNbcF0gIT09IHN0YXJ0VmFyc1twXSAmJiAhdHJhbnNmb3JtUmVsYXRlZC50ZXN0KHApKSB7XG4gIFx0XHRcdGNoYW5naW5nVmFyc1twXSA9IGVuZFZhcnNbcF07XG4gIFx0XHRcdGlmICghc3R5bGVbcF0gJiYgc3R5bGVbcF0gIT09IFwiMFwiKSB7XG4gIFx0XHRcdFx0aW5saW5lVG9SZW1vdmVBdEVuZFtwXSA9IDE7XG4gIFx0XHRcdH1cbiAgXHRcdH1cbiAgXHR9XG4gIFx0Y2FjaGUuY2xhc3NQVCA9IHBsdWdpbi5fcHQgPSBuZXcgUHJvcFR3ZWVuKHBsdWdpbi5fcHQsIHRhcmdldCwgXCJjbGFzc05hbWVcIiwgMCwgMCwgX3JlbmRlckNsYXNzTmFtZSwgZGF0YSwgMCwgLTExKTtcbiAgXHRpZiAoc3R5bGUuY3NzVGV4dCAhPT0gY3NzVGV4dCkgeyAvL29ubHkgYXBwbHkgaWYgdGhpbmdzIGNoYW5nZS4gT3RoZXJ3aXNlLCBpbiBjYXNlcyBsaWtlIGEgYmFja2dyb3VuZC1pbWFnZSB0aGF0J3MgcHVsbGVkIGR5bmFtaWNhbGx5LCBpdCBjb3VsZCBjYXVzZSBhIHJlZnJlc2guIFNlZSBodHRwczovL2dzYXAuY29tL2ZvcnVtcy90b3BpYy8yMDM2OC1wb3NzaWJsZS1nc2FwLWJ1Zy1zd2l0Y2hpbmctY2xhc3NuYW1lcy1pbi1jaHJvbWUvLlxuICBcdFx0c3R5bGUuY3NzVGV4dCA9IGNzc1RleHQ7IC8vd2UgcmVjb3JkZWQgY3NzVGV4dCBiZWZvcmUgd2Ugc3dhcHBlZCBjbGFzc2VzIGFuZCByYW4gX2dldEFsbFN0eWxlcygpIGJlY2F1c2UgaW4gY2FzZXMgd2hlbiBhIGNsYXNzTmFtZSB0d2VlbiBpcyBvdmVyd3JpdHRlbiwgd2UgcmVtb3ZlIGFsbCB0aGUgcmVsYXRlZCB0d2VlbmluZyBwcm9wZXJ0aWVzIGZyb20gdGhhdCBjbGFzcyBjaGFuZ2UgKG90aGVyd2lzZSBjbGFzcy1zcGVjaWZpYyBzdHVmZiBjYW4ndCBvdmVycmlkZSBwcm9wZXJ0aWVzIHdlJ3ZlIGRpcmVjdGx5IHNldCBvbiB0aGUgdGFyZ2V0J3Mgc3R5bGUgb2JqZWN0IGR1ZSB0byBzcGVjaWZpY2l0eSkuXG4gIFx0fVxuICBcdF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHRydWUpOyAvL3RvIGNsZWFyIHRoZSBjYWNoaW5nIG9mIHRyYW5zZm9ybXNcbiAgXHRkYXRhLmNzcyA9IG5ldyBnc2FwLnBsdWdpbnMuY3NzKCk7XG4gIFx0ZGF0YS5jc3MuaW5pdCh0YXJnZXQsIGNoYW5naW5nVmFycywgdHdlZW4pO1xuICBcdHBsdWdpbi5fcHJvcHMucHVzaCguLi5kYXRhLmNzcy5fcHJvcHMpO1xuICBcdHJldHVybiAxO1xuICB9XG4gICovXG5cbn0sXG5cbi8qXG4gKiAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICogVFJBTlNGT1JNU1xuICogLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAqL1xuX2lkZW50aXR5MkRNYXRyaXggPSBbMSwgMCwgMCwgMSwgMCwgMF0sXG4gICAgX3JvdGF0aW9uYWxQcm9wZXJ0aWVzID0ge30sXG4gICAgX2lzTnVsbFRyYW5zZm9ybSA9IGZ1bmN0aW9uIF9pc051bGxUcmFuc2Zvcm0odmFsdWUpIHtcbiAgcmV0dXJuIHZhbHVlID09PSBcIm1hdHJpeCgxLCAwLCAwLCAxLCAwLCAwKVwiIHx8IHZhbHVlID09PSBcIm5vbmVcIiB8fCAhdmFsdWU7XG59LFxuICAgIF9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkgPSBmdW5jdGlvbiBfZ2V0Q29tcHV0ZWRUcmFuc2Zvcm1NYXRyaXhBc0FycmF5KHRhcmdldCkge1xuICB2YXIgbWF0cml4U3RyaW5nID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtUHJvcCk7XG5cbiAgcmV0dXJuIF9pc051bGxUcmFuc2Zvcm0obWF0cml4U3RyaW5nKSA/IF9pZGVudGl0eTJETWF0cml4IDogbWF0cml4U3RyaW5nLnN1YnN0cig3KS5tYXRjaChfbnVtRXhwKS5tYXAoX3JvdW5kKTtcbn0sXG4gICAgX2dldE1hdHJpeCA9IGZ1bmN0aW9uIF9nZXRNYXRyaXgodGFyZ2V0LCBmb3JjZTJEKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCB8fCBfZ2V0Q2FjaGUodGFyZ2V0KSxcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgbWF0cml4ID0gX2dldENvbXB1dGVkVHJhbnNmb3JtTWF0cml4QXNBcnJheSh0YXJnZXQpLFxuICAgICAgcGFyZW50LFxuICAgICAgbmV4dFNpYmxpbmcsXG4gICAgICB0ZW1wLFxuICAgICAgYWRkZWRUb0RPTTtcblxuICBpZiAoY2FjaGUuc3ZnICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIikpIHtcbiAgICB0ZW1wID0gdGFyZ2V0LnRyYW5zZm9ybS5iYXNlVmFsLmNvbnNvbGlkYXRlKCkubWF0cml4OyAvL2Vuc3VyZXMgdGhhdCBldmVuIGNvbXBsZXggdmFsdWVzIGxpa2UgXCJ0cmFuc2xhdGUoNTAsNjApIHJvdGF0ZSgxMzUsMCwwKVwiIGFyZSBwYXJzZWQgYmVjYXVzZSBpdCBtYXNoZXMgaXQgaW50byBhIG1hdHJpeC5cblxuICAgIG1hdHJpeCA9IFt0ZW1wLmEsIHRlbXAuYiwgdGVtcC5jLCB0ZW1wLmQsIHRlbXAuZSwgdGVtcC5mXTtcbiAgICByZXR1cm4gbWF0cml4LmpvaW4oXCIsXCIpID09PSBcIjEsMCwwLDEsMCwwXCIgPyBfaWRlbnRpdHkyRE1hdHJpeCA6IG1hdHJpeDtcbiAgfSBlbHNlIGlmIChtYXRyaXggPT09IF9pZGVudGl0eTJETWF0cml4ICYmICF0YXJnZXQub2Zmc2V0UGFyZW50ICYmIHRhcmdldCAhPT0gX2RvY0VsZW1lbnQgJiYgIWNhY2hlLnN2Zykge1xuICAgIC8vbm90ZTogaWYgb2Zmc2V0UGFyZW50IGlzIG51bGwsIHRoYXQgbWVhbnMgdGhlIGVsZW1lbnQgaXNuJ3QgaW4gdGhlIG5vcm1hbCBkb2N1bWVudCBmbG93LCBsaWtlIGlmIGl0IGhhcyBkaXNwbGF5Om5vbmUgb3Igb25lIG9mIGl0cyBhbmNlc3RvcnMgaGFzIGRpc3BsYXk6bm9uZSkuIEZpcmVmb3ggcmV0dXJucyBudWxsIGZvciBnZXRDb21wdXRlZFN0eWxlKCkgaWYgdGhlIGVsZW1lbnQgaXMgaW4gYW4gaWZyYW1lIHRoYXQgaGFzIGRpc3BsYXk6bm9uZS4gaHR0cHM6Ly9idWd6aWxsYS5tb3ppbGxhLm9yZy9zaG93X2J1Zy5jZ2k/aWQ9NTQ4Mzk3XG4gICAgLy9icm93c2VycyBkb24ndCByZXBvcnQgdHJhbnNmb3JtcyBhY2N1cmF0ZWx5IHVubGVzcyB0aGUgZWxlbWVudCBpcyBpbiB0aGUgRE9NIGFuZCBoYXMgYSBkaXNwbGF5IHZhbHVlIHRoYXQncyBub3QgXCJub25lXCIuIEZpcmVmb3ggYW5kIE1pY3Jvc29mdCBicm93c2VycyBoYXZlIGEgcGFydGlhbCBidWcgd2hlcmUgdGhleSdsbCByZXBvcnQgdHJhbnNmb3JtcyBldmVuIGlmIGRpc3BsYXk6bm9uZSBCVVQgbm90IGFueSBwZXJjZW50YWdlLWJhc2VkIHZhbHVlcyBsaWtlIHRyYW5zbGF0ZSgtNTAlLCA4cHgpIHdpbGwgYmUgcmVwb3J0ZWQgYXMgaWYgaXQncyB0cmFuc2xhdGUoMCwgOHB4KS5cbiAgICB0ZW1wID0gc3R5bGUuZGlzcGxheTtcbiAgICBzdHlsZS5kaXNwbGF5ID0gXCJibG9ja1wiO1xuICAgIHBhcmVudCA9IHRhcmdldC5wYXJlbnROb2RlO1xuXG4gICAgaWYgKCFwYXJlbnQgfHwgIXRhcmdldC5vZmZzZXRQYXJlbnQgJiYgIXRhcmdldC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKS53aWR0aCkge1xuICAgICAgLy8gbm90ZTogaW4gMy4zLjAgd2Ugc3dpdGNoZWQgdGFyZ2V0Lm9mZnNldFBhcmVudCB0byBfZG9jLmJvZHkuY29udGFpbnModGFyZ2V0KSB0byBhdm9pZCBbc29tZXRpbWVzIHVubmVjZXNzYXJ5XSBNdXRhdGlvbk9ic2VydmVyIGNhbGxzIGJ1dCB0aGF0IHdhc24ndCBhZGVxdWF0ZSBiZWNhdXNlIHRoZXJlIGFyZSBlZGdlIGNhc2VzIHdoZXJlIG5lc3RlZCBwb3NpdGlvbjogZml4ZWQgZWxlbWVudHMgbmVlZCB0byBnZXQgcmVwYXJlbnRlZCB0byBhY2N1cmF0ZWx5IHNlbnNlIHRyYW5zZm9ybXMuIFNlZSBodHRwczovL2dpdGh1Yi5jb20vZ3JlZW5zb2NrL0dTQVAvaXNzdWVzLzM4OCBhbmQgaHR0cHM6Ly9naXRodWIuY29tL2dyZWVuc29jay9HU0FQL2lzc3Vlcy8zNzUuIE5vdGU6IHBvc2l0aW9uOiBmaXhlZCBlbGVtZW50cyByZXBvcnQgYSBudWxsIG9mZnNldFBhcmVudCBidXQgdGhleSBjb3VsZCBhbHNvIGJlIGludmlzaWJsZSBiZWNhdXNlIHRoZXkncmUgaW4gYW4gYW5jZXN0b3Igd2l0aCBkaXNwbGF5OiBub25lLCBzbyB3ZSBjaGVjayBnZXRCb3VuZGluZ0NsaWVudFJlY3QoKS4gV2Ugb25seSB3YW50IHRvIGFsdGVyIHRoZSBET00gaWYgd2UgYWJzb2x1dGVseSBoYXZlIHRvIGJlY2F1c2UgaXQgY2FuIGNhdXNlIGlmcmFtZSBjb250ZW50IHRvIHJlbG9hZCwgbGlrZSBhIFZpbWVvIHZpZGVvLlxuICAgICAgYWRkZWRUb0RPTSA9IDE7IC8vZmxhZ1xuXG4gICAgICBuZXh0U2libGluZyA9IHRhcmdldC5uZXh0RWxlbWVudFNpYmxpbmc7XG5cbiAgICAgIF9kb2NFbGVtZW50LmFwcGVuZENoaWxkKHRhcmdldCk7IC8vd2UgbXVzdCBhZGQgaXQgdG8gdGhlIERPTSBpbiBvcmRlciB0byBnZXQgdmFsdWVzIHByb3Blcmx5XG5cbiAgICB9XG5cbiAgICBtYXRyaXggPSBfZ2V0Q29tcHV0ZWRUcmFuc2Zvcm1NYXRyaXhBc0FycmF5KHRhcmdldCk7XG4gICAgdGVtcCA/IHN0eWxlLmRpc3BsYXkgPSB0ZW1wIDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgXCJkaXNwbGF5XCIpO1xuXG4gICAgaWYgKGFkZGVkVG9ET00pIHtcbiAgICAgIG5leHRTaWJsaW5nID8gcGFyZW50Lmluc2VydEJlZm9yZSh0YXJnZXQsIG5leHRTaWJsaW5nKSA6IHBhcmVudCA/IHBhcmVudC5hcHBlbmRDaGlsZCh0YXJnZXQpIDogX2RvY0VsZW1lbnQucmVtb3ZlQ2hpbGQodGFyZ2V0KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gZm9yY2UyRCAmJiBtYXRyaXgubGVuZ3RoID4gNiA/IFttYXRyaXhbMF0sIG1hdHJpeFsxXSwgbWF0cml4WzRdLCBtYXRyaXhbNV0sIG1hdHJpeFsxMl0sIG1hdHJpeFsxM11dIDogbWF0cml4O1xufSxcbiAgICBfYXBwbHlTVkdPcmlnaW4gPSBmdW5jdGlvbiBfYXBwbHlTVkdPcmlnaW4odGFyZ2V0LCBvcmlnaW4sIG9yaWdpbklzQWJzb2x1dGUsIHNtb290aCwgbWF0cml4QXJyYXksIHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCxcbiAgICAgIG1hdHJpeCA9IG1hdHJpeEFycmF5IHx8IF9nZXRNYXRyaXgodGFyZ2V0LCB0cnVlKSxcbiAgICAgIHhPcmlnaW5PbGQgPSBjYWNoZS54T3JpZ2luIHx8IDAsXG4gICAgICB5T3JpZ2luT2xkID0gY2FjaGUueU9yaWdpbiB8fCAwLFxuICAgICAgeE9mZnNldE9sZCA9IGNhY2hlLnhPZmZzZXQgfHwgMCxcbiAgICAgIHlPZmZzZXRPbGQgPSBjYWNoZS55T2Zmc2V0IHx8IDAsXG4gICAgICBhID0gbWF0cml4WzBdLFxuICAgICAgYiA9IG1hdHJpeFsxXSxcbiAgICAgIGMgPSBtYXRyaXhbMl0sXG4gICAgICBkID0gbWF0cml4WzNdLFxuICAgICAgdHggPSBtYXRyaXhbNF0sXG4gICAgICB0eSA9IG1hdHJpeFs1XSxcbiAgICAgIG9yaWdpblNwbGl0ID0gb3JpZ2luLnNwbGl0KFwiIFwiKSxcbiAgICAgIHhPcmlnaW4gPSBwYXJzZUZsb2F0KG9yaWdpblNwbGl0WzBdKSB8fCAwLFxuICAgICAgeU9yaWdpbiA9IHBhcnNlRmxvYXQob3JpZ2luU3BsaXRbMV0pIHx8IDAsXG4gICAgICBib3VuZHMsXG4gICAgICBkZXRlcm1pbmFudCxcbiAgICAgIHgsXG4gICAgICB5O1xuXG4gIGlmICghb3JpZ2luSXNBYnNvbHV0ZSkge1xuICAgIGJvdW5kcyA9IF9nZXRCQm94KHRhcmdldCk7XG4gICAgeE9yaWdpbiA9IGJvdW5kcy54ICsgKH5vcmlnaW5TcGxpdFswXS5pbmRleE9mKFwiJVwiKSA/IHhPcmlnaW4gLyAxMDAgKiBib3VuZHMud2lkdGggOiB4T3JpZ2luKTtcbiAgICB5T3JpZ2luID0gYm91bmRzLnkgKyAofihvcmlnaW5TcGxpdFsxXSB8fCBvcmlnaW5TcGxpdFswXSkuaW5kZXhPZihcIiVcIikgPyB5T3JpZ2luIC8gMTAwICogYm91bmRzLmhlaWdodCA6IHlPcmlnaW4pOyAvLyBpZiAoIShcInhPcmlnaW5cIiBpbiBjYWNoZSkgJiYgKHhPcmlnaW4gfHwgeU9yaWdpbikpIHsgLy8gYWRkZWQgaW4gMy4xMi4zLCByZXZlcnRlZCBpbiAzLjEyLjQ7IHJlcXVpcmVzIG1vcmUgZXhwbG9yYXRpb25cbiAgICAvLyBcdHhPcmlnaW4gLT0gYm91bmRzLng7XG4gICAgLy8gXHR5T3JpZ2luIC09IGJvdW5kcy55O1xuICAgIC8vIH1cbiAgfSBlbHNlIGlmIChtYXRyaXggIT09IF9pZGVudGl0eTJETWF0cml4ICYmIChkZXRlcm1pbmFudCA9IGEgKiBkIC0gYiAqIGMpKSB7XG4gICAgLy9pZiBpdCdzIHplcm8gKGxpa2UgaWYgc2NhbGVYIGFuZCBzY2FsZVkgYXJlIHplcm8pLCBza2lwIGl0IHRvIGF2b2lkIGVycm9ycyB3aXRoIGRpdmlkaW5nIGJ5IHplcm8uXG4gICAgeCA9IHhPcmlnaW4gKiAoZCAvIGRldGVybWluYW50KSArIHlPcmlnaW4gKiAoLWMgLyBkZXRlcm1pbmFudCkgKyAoYyAqIHR5IC0gZCAqIHR4KSAvIGRldGVybWluYW50O1xuICAgIHkgPSB4T3JpZ2luICogKC1iIC8gZGV0ZXJtaW5hbnQpICsgeU9yaWdpbiAqIChhIC8gZGV0ZXJtaW5hbnQpIC0gKGEgKiB0eSAtIGIgKiB0eCkgLyBkZXRlcm1pbmFudDtcbiAgICB4T3JpZ2luID0geDtcbiAgICB5T3JpZ2luID0geTsgLy8gdGhlb3J5OiB3ZSBvbmx5IGhhZCB0byBkbyB0aGlzIGZvciBzbW9vdGhpbmcgYW5kIGl0IGFzc3VtZXMgdGhhdCB0aGUgcHJldmlvdXMgb25lIHdhcyBub3Qgb3JpZ2luSXNBYnNvbHV0ZS5cbiAgfVxuXG4gIGlmIChzbW9vdGggfHwgc21vb3RoICE9PSBmYWxzZSAmJiBjYWNoZS5zbW9vdGgpIHtcbiAgICB0eCA9IHhPcmlnaW4gLSB4T3JpZ2luT2xkO1xuICAgIHR5ID0geU9yaWdpbiAtIHlPcmlnaW5PbGQ7XG4gICAgY2FjaGUueE9mZnNldCA9IHhPZmZzZXRPbGQgKyAodHggKiBhICsgdHkgKiBjKSAtIHR4O1xuICAgIGNhY2hlLnlPZmZzZXQgPSB5T2Zmc2V0T2xkICsgKHR4ICogYiArIHR5ICogZCkgLSB0eTtcbiAgfSBlbHNlIHtcbiAgICBjYWNoZS54T2Zmc2V0ID0gY2FjaGUueU9mZnNldCA9IDA7XG4gIH1cblxuICBjYWNoZS54T3JpZ2luID0geE9yaWdpbjtcbiAgY2FjaGUueU9yaWdpbiA9IHlPcmlnaW47XG4gIGNhY2hlLnNtb290aCA9ICEhc21vb3RoO1xuICBjYWNoZS5vcmlnaW4gPSBvcmlnaW47XG4gIGNhY2hlLm9yaWdpbklzQWJzb2x1dGUgPSAhIW9yaWdpbklzQWJzb2x1dGU7XG4gIHRhcmdldC5zdHlsZVtfdHJhbnNmb3JtT3JpZ2luUHJvcF0gPSBcIjBweCAwcHhcIjsgLy9vdGhlcndpc2UsIGlmIHNvbWVvbmUgc2V0cyAgYW4gb3JpZ2luIHZpYSBDU1MsIGl0IHdpbGwgbGlrZWx5IGludGVyZmVyZSB3aXRoIHRoZSBTVkcgdHJhbnNmb3JtIGF0dHJpYnV0ZSBvbmVzIChiZWNhdXNlIHJlbWVtYmVyLCB3ZSdyZSBiYWtpbmcgdGhlIG9yaWdpbiBpbnRvIHRoZSBtYXRyaXgoKSB2YWx1ZSkuXG5cbiAgaWYgKHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvKSB7XG4gICAgX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8sIGNhY2hlLCBcInhPcmlnaW5cIiwgeE9yaWdpbk9sZCwgeE9yaWdpbik7XG5cbiAgICBfYWRkTm9uVHdlZW5pbmdQVChwbHVnaW5Ub0FkZFByb3BUd2VlbnNUbywgY2FjaGUsIFwieU9yaWdpblwiLCB5T3JpZ2luT2xkLCB5T3JpZ2luKTtcblxuICAgIF9hZGROb25Ud2VlbmluZ1BUKHBsdWdpblRvQWRkUHJvcFR3ZWVuc1RvLCBjYWNoZSwgXCJ4T2Zmc2V0XCIsIHhPZmZzZXRPbGQsIGNhY2hlLnhPZmZzZXQpO1xuXG4gICAgX2FkZE5vblR3ZWVuaW5nUFQocGx1Z2luVG9BZGRQcm9wVHdlZW5zVG8sIGNhY2hlLCBcInlPZmZzZXRcIiwgeU9mZnNldE9sZCwgY2FjaGUueU9mZnNldCk7XG4gIH1cblxuICB0YXJnZXQuc2V0QXR0cmlidXRlKFwiZGF0YS1zdmctb3JpZ2luXCIsIHhPcmlnaW4gKyBcIiBcIiArIHlPcmlnaW4pO1xufSxcbiAgICBfcGFyc2VUcmFuc2Zvcm0gPSBmdW5jdGlvbiBfcGFyc2VUcmFuc2Zvcm0odGFyZ2V0LCB1bmNhY2hlKSB7XG4gIHZhciBjYWNoZSA9IHRhcmdldC5fZ3NhcCB8fCBuZXcgR1NDYWNoZSh0YXJnZXQpO1xuXG4gIGlmIChcInhcIiBpbiBjYWNoZSAmJiAhdW5jYWNoZSAmJiAhY2FjaGUudW5jYWNoZSkge1xuICAgIHJldHVybiBjYWNoZTtcbiAgfVxuXG4gIHZhciBzdHlsZSA9IHRhcmdldC5zdHlsZSxcbiAgICAgIGludmVydGVkU2NhbGVYID0gY2FjaGUuc2NhbGVYIDwgMCxcbiAgICAgIHB4ID0gXCJweFwiLFxuICAgICAgZGVnID0gXCJkZWdcIixcbiAgICAgIGNzID0gZ2V0Q29tcHV0ZWRTdHlsZSh0YXJnZXQpLFxuICAgICAgb3JpZ2luID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtT3JpZ2luUHJvcCkgfHwgXCIwXCIsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHosXG4gICAgICBzY2FsZVgsXG4gICAgICBzY2FsZVksXG4gICAgICByb3RhdGlvbixcbiAgICAgIHJvdGF0aW9uWCxcbiAgICAgIHJvdGF0aW9uWSxcbiAgICAgIHNrZXdYLFxuICAgICAgc2tld1ksXG4gICAgICBwZXJzcGVjdGl2ZSxcbiAgICAgIHhPcmlnaW4sXG4gICAgICB5T3JpZ2luLFxuICAgICAgbWF0cml4LFxuICAgICAgYW5nbGUsXG4gICAgICBjb3MsXG4gICAgICBzaW4sXG4gICAgICBhLFxuICAgICAgYixcbiAgICAgIGMsXG4gICAgICBkLFxuICAgICAgYTEyLFxuICAgICAgYTIyLFxuICAgICAgdDEsXG4gICAgICB0MixcbiAgICAgIHQzLFxuICAgICAgYTEzLFxuICAgICAgYTIzLFxuICAgICAgYTMzLFxuICAgICAgYTQyLFxuICAgICAgYTQzLFxuICAgICAgYTMyO1xuICB4ID0geSA9IHogPSByb3RhdGlvbiA9IHJvdGF0aW9uWCA9IHJvdGF0aW9uWSA9IHNrZXdYID0gc2tld1kgPSBwZXJzcGVjdGl2ZSA9IDA7XG4gIHNjYWxlWCA9IHNjYWxlWSA9IDE7XG4gIGNhY2hlLnN2ZyA9ICEhKHRhcmdldC5nZXRDVE0gJiYgX2lzU1ZHKHRhcmdldCkpO1xuXG4gIGlmIChjcy50cmFuc2xhdGUpIHtcbiAgICAvLyBhY2NvbW1vZGF0ZSBpbmRlcGVuZGVudCB0cmFuc2Zvcm1zIGJ5IGNvbWJpbmluZyB0aGVtIGludG8gbm9ybWFsIG9uZXMuXG4gICAgaWYgKGNzLnRyYW5zbGF0ZSAhPT0gXCJub25lXCIgfHwgY3Muc2NhbGUgIT09IFwibm9uZVwiIHx8IGNzLnJvdGF0ZSAhPT0gXCJub25lXCIpIHtcbiAgICAgIHN0eWxlW190cmFuc2Zvcm1Qcm9wXSA9IChjcy50cmFuc2xhdGUgIT09IFwibm9uZVwiID8gXCJ0cmFuc2xhdGUzZChcIiArIChjcy50cmFuc2xhdGUgKyBcIiAwIDBcIikuc3BsaXQoXCIgXCIpLnNsaWNlKDAsIDMpLmpvaW4oXCIsIFwiKSArIFwiKSBcIiA6IFwiXCIpICsgKGNzLnJvdGF0ZSAhPT0gXCJub25lXCIgPyBcInJvdGF0ZShcIiArIGNzLnJvdGF0ZSArIFwiKSBcIiA6IFwiXCIpICsgKGNzLnNjYWxlICE9PSBcIm5vbmVcIiA/IFwic2NhbGUoXCIgKyBjcy5zY2FsZS5zcGxpdChcIiBcIikuam9pbihcIixcIikgKyBcIikgXCIgOiBcIlwiKSArIChjc1tfdHJhbnNmb3JtUHJvcF0gIT09IFwibm9uZVwiID8gY3NbX3RyYW5zZm9ybVByb3BdIDogXCJcIik7XG4gICAgfVxuXG4gICAgc3R5bGUuc2NhbGUgPSBzdHlsZS5yb3RhdGUgPSBzdHlsZS50cmFuc2xhdGUgPSBcIm5vbmVcIjtcbiAgfVxuXG4gIG1hdHJpeCA9IF9nZXRNYXRyaXgodGFyZ2V0LCBjYWNoZS5zdmcpO1xuXG4gIGlmIChjYWNoZS5zdmcpIHtcbiAgICBpZiAoY2FjaGUudW5jYWNoZSkge1xuICAgICAgLy8gaWYgY2FjaGUudW5jYWNoZSBpcyB0cnVlIChhbmQgbWF5YmUgaWYgb3JpZ2luIGlzIDAsMCksIHdlIG5lZWQgdG8gc2V0IGVsZW1lbnQuc3R5bGUudHJhbnNmb3JtT3JpZ2luID0gKGNhY2hlLnhPcmlnaW4gLSBiYm94LngpICsgXCJweCBcIiArIChjYWNoZS55T3JpZ2luIC0gYmJveC55KSArIFwicHhcIi4gUHJldmlvdXNseSB3ZSBsZXQgdGhlIGRhdGEtc3ZnLW9yaWdpbiBzdGF5IGluc3RlYWQsIGJ1dCB3aGVuIGludHJvZHVjaW5nIHJldmVydCgpLCBpdCBjb21wbGljYXRlZCB0aGluZ3MuXG4gICAgICB0MiA9IHRhcmdldC5nZXRCQm94KCk7XG4gICAgICBvcmlnaW4gPSBjYWNoZS54T3JpZ2luIC0gdDIueCArIFwicHggXCIgKyAoY2FjaGUueU9yaWdpbiAtIHQyLnkpICsgXCJweFwiO1xuICAgICAgdDEgPSBcIlwiO1xuICAgIH0gZWxzZSB7XG4gICAgICB0MSA9ICF1bmNhY2hlICYmIHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJkYXRhLXN2Zy1vcmlnaW5cIik7IC8vICBSZW1lbWJlciwgdG8gd29yayBhcm91bmQgYnJvd3NlciBpbmNvbnNpc3RlbmNpZXMgd2UgYWx3YXlzIGZvcmNlIFNWRyBlbGVtZW50cycgdHJhbnNmb3JtT3JpZ2luIHRvIDAsMCBhbmQgb2Zmc2V0IHRoZSB0cmFuc2xhdGlvbiBhY2NvcmRpbmdseS5cbiAgICB9XG5cbiAgICBfYXBwbHlTVkdPcmlnaW4odGFyZ2V0LCB0MSB8fCBvcmlnaW4sICEhdDEgfHwgY2FjaGUub3JpZ2luSXNBYnNvbHV0ZSwgY2FjaGUuc21vb3RoICE9PSBmYWxzZSwgbWF0cml4KTtcbiAgfVxuXG4gIHhPcmlnaW4gPSBjYWNoZS54T3JpZ2luIHx8IDA7XG4gIHlPcmlnaW4gPSBjYWNoZS55T3JpZ2luIHx8IDA7XG5cbiAgaWYgKG1hdHJpeCAhPT0gX2lkZW50aXR5MkRNYXRyaXgpIHtcbiAgICBhID0gbWF0cml4WzBdOyAvL2ExMVxuXG4gICAgYiA9IG1hdHJpeFsxXTsgLy9hMjFcblxuICAgIGMgPSBtYXRyaXhbMl07IC8vYTMxXG5cbiAgICBkID0gbWF0cml4WzNdOyAvL2E0MVxuXG4gICAgeCA9IGExMiA9IG1hdHJpeFs0XTtcbiAgICB5ID0gYTIyID0gbWF0cml4WzVdOyAvLzJEIG1hdHJpeFxuXG4gICAgaWYgKG1hdHJpeC5sZW5ndGggPT09IDYpIHtcbiAgICAgIHNjYWxlWCA9IE1hdGguc3FydChhICogYSArIGIgKiBiKTtcbiAgICAgIHNjYWxlWSA9IE1hdGguc3FydChkICogZCArIGMgKiBjKTtcbiAgICAgIHJvdGF0aW9uID0gYSB8fCBiID8gX2F0YW4yKGIsIGEpICogX1JBRDJERUcgOiAwOyAvL25vdGU6IGlmIHNjYWxlWCBpcyAwLCB3ZSBjYW5ub3QgYWNjdXJhdGVseSBtZWFzdXJlIHJvdGF0aW9uLiBTYW1lIGZvciBza2V3WCB3aXRoIGEgc2NhbGVZIG9mIDAuIFRoZXJlZm9yZSwgd2UgZGVmYXVsdCB0byB0aGUgcHJldmlvdXNseSByZWNvcmRlZCB2YWx1ZSAob3IgemVybyBpZiB0aGF0IGRvZXNuJ3QgZXhpc3QpLlxuXG4gICAgICBza2V3WCA9IGMgfHwgZCA/IF9hdGFuMihjLCBkKSAqIF9SQUQyREVHICsgcm90YXRpb24gOiAwO1xuICAgICAgc2tld1ggJiYgKHNjYWxlWSAqPSBNYXRoLmFicyhNYXRoLmNvcyhza2V3WCAqIF9ERUcyUkFEKSkpO1xuXG4gICAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICAgIHggLT0geE9yaWdpbiAtICh4T3JpZ2luICogYSArIHlPcmlnaW4gKiBjKTtcbiAgICAgICAgeSAtPSB5T3JpZ2luIC0gKHhPcmlnaW4gKiBiICsgeU9yaWdpbiAqIGQpO1xuICAgICAgfSAvLzNEIG1hdHJpeFxuXG4gICAgfSBlbHNlIHtcbiAgICAgIGEzMiA9IG1hdHJpeFs2XTtcbiAgICAgIGE0MiA9IG1hdHJpeFs3XTtcbiAgICAgIGExMyA9IG1hdHJpeFs4XTtcbiAgICAgIGEyMyA9IG1hdHJpeFs5XTtcbiAgICAgIGEzMyA9IG1hdHJpeFsxMF07XG4gICAgICBhNDMgPSBtYXRyaXhbMTFdO1xuICAgICAgeCA9IG1hdHJpeFsxMl07XG4gICAgICB5ID0gbWF0cml4WzEzXTtcbiAgICAgIHogPSBtYXRyaXhbMTRdO1xuICAgICAgYW5nbGUgPSBfYXRhbjIoYTMyLCBhMzMpO1xuICAgICAgcm90YXRpb25YID0gYW5nbGUgKiBfUkFEMkRFRzsgLy9yb3RhdGlvblhcblxuICAgICAgaWYgKGFuZ2xlKSB7XG4gICAgICAgIGNvcyA9IE1hdGguY29zKC1hbmdsZSk7XG4gICAgICAgIHNpbiA9IE1hdGguc2luKC1hbmdsZSk7XG4gICAgICAgIHQxID0gYTEyICogY29zICsgYTEzICogc2luO1xuICAgICAgICB0MiA9IGEyMiAqIGNvcyArIGEyMyAqIHNpbjtcbiAgICAgICAgdDMgPSBhMzIgKiBjb3MgKyBhMzMgKiBzaW47XG4gICAgICAgIGExMyA9IGExMiAqIC1zaW4gKyBhMTMgKiBjb3M7XG4gICAgICAgIGEyMyA9IGEyMiAqIC1zaW4gKyBhMjMgKiBjb3M7XG4gICAgICAgIGEzMyA9IGEzMiAqIC1zaW4gKyBhMzMgKiBjb3M7XG4gICAgICAgIGE0MyA9IGE0MiAqIC1zaW4gKyBhNDMgKiBjb3M7XG4gICAgICAgIGExMiA9IHQxO1xuICAgICAgICBhMjIgPSB0MjtcbiAgICAgICAgYTMyID0gdDM7XG4gICAgICB9IC8vcm90YXRpb25ZXG5cblxuICAgICAgYW5nbGUgPSBfYXRhbjIoLWMsIGEzMyk7XG4gICAgICByb3RhdGlvblkgPSBhbmdsZSAqIF9SQUQyREVHO1xuXG4gICAgICBpZiAoYW5nbGUpIHtcbiAgICAgICAgY29zID0gTWF0aC5jb3MoLWFuZ2xlKTtcbiAgICAgICAgc2luID0gTWF0aC5zaW4oLWFuZ2xlKTtcbiAgICAgICAgdDEgPSBhICogY29zIC0gYTEzICogc2luO1xuICAgICAgICB0MiA9IGIgKiBjb3MgLSBhMjMgKiBzaW47XG4gICAgICAgIHQzID0gYyAqIGNvcyAtIGEzMyAqIHNpbjtcbiAgICAgICAgYTQzID0gZCAqIHNpbiArIGE0MyAqIGNvcztcbiAgICAgICAgYSA9IHQxO1xuICAgICAgICBiID0gdDI7XG4gICAgICAgIGMgPSB0MztcbiAgICAgIH0gLy9yb3RhdGlvblpcblxuXG4gICAgICBhbmdsZSA9IF9hdGFuMihiLCBhKTtcbiAgICAgIHJvdGF0aW9uID0gYW5nbGUgKiBfUkFEMkRFRztcblxuICAgICAgaWYgKGFuZ2xlKSB7XG4gICAgICAgIGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgICAgc2luID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgICB0MSA9IGEgKiBjb3MgKyBiICogc2luO1xuICAgICAgICB0MiA9IGExMiAqIGNvcyArIGEyMiAqIHNpbjtcbiAgICAgICAgYiA9IGIgKiBjb3MgLSBhICogc2luO1xuICAgICAgICBhMjIgPSBhMjIgKiBjb3MgLSBhMTIgKiBzaW47XG4gICAgICAgIGEgPSB0MTtcbiAgICAgICAgYTEyID0gdDI7XG4gICAgICB9XG5cbiAgICAgIGlmIChyb3RhdGlvblggJiYgTWF0aC5hYnMocm90YXRpb25YKSArIE1hdGguYWJzKHJvdGF0aW9uKSA+IDM1OS45KSB7XG4gICAgICAgIC8vd2hlbiByb3RhdGlvblkgaXMgc2V0LCBpdCB3aWxsIG9mdGVuIGJlIHBhcnNlZCBhcyAxODAgZGVncmVlcyBkaWZmZXJlbnQgdGhhbiBpdCBzaG91bGQgYmUsIGFuZCByb3RhdGlvblggYW5kIHJvdGF0aW9uIGJvdGggYmVpbmcgMTgwIChpdCBsb29rcyB0aGUgc2FtZSksIHNvIHdlIGFkanVzdCBmb3IgdGhhdCBoZXJlLlxuICAgICAgICByb3RhdGlvblggPSByb3RhdGlvbiA9IDA7XG4gICAgICAgIHJvdGF0aW9uWSA9IDE4MCAtIHJvdGF0aW9uWTtcbiAgICAgIH1cblxuICAgICAgc2NhbGVYID0gX3JvdW5kKE1hdGguc3FydChhICogYSArIGIgKiBiICsgYyAqIGMpKTtcbiAgICAgIHNjYWxlWSA9IF9yb3VuZChNYXRoLnNxcnQoYTIyICogYTIyICsgYTMyICogYTMyKSk7XG4gICAgICBhbmdsZSA9IF9hdGFuMihhMTIsIGEyMik7XG4gICAgICBza2V3WCA9IE1hdGguYWJzKGFuZ2xlKSA+IDAuMDAwMiA/IGFuZ2xlICogX1JBRDJERUcgOiAwO1xuICAgICAgcGVyc3BlY3RpdmUgPSBhNDMgPyAxIC8gKGE0MyA8IDAgPyAtYTQzIDogYTQzKSA6IDA7XG4gICAgfVxuXG4gICAgaWYgKGNhY2hlLnN2Zykge1xuICAgICAgLy9zZW5zZSBpZiB0aGVyZSBhcmUgQ1NTIHRyYW5zZm9ybXMgYXBwbGllZCBvbiBhbiBTVkcgZWxlbWVudCBpbiB3aGljaCBjYXNlIHdlIG11c3Qgb3ZlcndyaXRlIHRoZW0gd2hlbiByZW5kZXJpbmcuIFRoZSB0cmFuc2Zvcm0gYXR0cmlidXRlIGlzIG1vcmUgcmVsaWFibGUgY3Jvc3MtYnJvd3NlciwgYnV0IHdlIGNhbid0IGp1c3QgcmVtb3ZlIHRoZSBDU1Mgb25lcyBiZWNhdXNlIHRoZXkgbWF5IGJlIGFwcGxpZWQgaW4gYSBDU1MgcnVsZSBzb21ld2hlcmUgKG5vdCBqdXN0IGlubGluZSkuXG4gICAgICB0MSA9IHRhcmdldC5nZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIik7XG4gICAgICBjYWNoZS5mb3JjZUNTUyA9IHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIiwgXCJcIikgfHwgIV9pc051bGxUcmFuc2Zvcm0oX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBfdHJhbnNmb3JtUHJvcCkpO1xuICAgICAgdDEgJiYgdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCB0MSk7XG4gICAgfVxuICB9XG5cbiAgaWYgKE1hdGguYWJzKHNrZXdYKSA+IDkwICYmIE1hdGguYWJzKHNrZXdYKSA8IDI3MCkge1xuICAgIGlmIChpbnZlcnRlZFNjYWxlWCkge1xuICAgICAgc2NhbGVYICo9IC0xO1xuICAgICAgc2tld1ggKz0gcm90YXRpb24gPD0gMCA/IDE4MCA6IC0xODA7XG4gICAgICByb3RhdGlvbiArPSByb3RhdGlvbiA8PSAwID8gMTgwIDogLTE4MDtcbiAgICB9IGVsc2Uge1xuICAgICAgc2NhbGVZICo9IC0xO1xuICAgICAgc2tld1ggKz0gc2tld1ggPD0gMCA/IDE4MCA6IC0xODA7XG4gICAgfVxuICB9XG5cbiAgdW5jYWNoZSA9IHVuY2FjaGUgfHwgY2FjaGUudW5jYWNoZTtcbiAgY2FjaGUueCA9IHggLSAoKGNhY2hlLnhQZXJjZW50ID0geCAmJiAoIXVuY2FjaGUgJiYgY2FjaGUueFBlcmNlbnQgfHwgKE1hdGgucm91bmQodGFyZ2V0Lm9mZnNldFdpZHRoIC8gMikgPT09IE1hdGgucm91bmQoLXgpID8gLTUwIDogMCkpKSA/IHRhcmdldC5vZmZzZXRXaWR0aCAqIGNhY2hlLnhQZXJjZW50IC8gMTAwIDogMCkgKyBweDtcbiAgY2FjaGUueSA9IHkgLSAoKGNhY2hlLnlQZXJjZW50ID0geSAmJiAoIXVuY2FjaGUgJiYgY2FjaGUueVBlcmNlbnQgfHwgKE1hdGgucm91bmQodGFyZ2V0Lm9mZnNldEhlaWdodCAvIDIpID09PSBNYXRoLnJvdW5kKC15KSA/IC01MCA6IDApKSkgPyB0YXJnZXQub2Zmc2V0SGVpZ2h0ICogY2FjaGUueVBlcmNlbnQgLyAxMDAgOiAwKSArIHB4O1xuICBjYWNoZS56ID0geiArIHB4O1xuICBjYWNoZS5zY2FsZVggPSBfcm91bmQoc2NhbGVYKTtcbiAgY2FjaGUuc2NhbGVZID0gX3JvdW5kKHNjYWxlWSk7XG4gIGNhY2hlLnJvdGF0aW9uID0gX3JvdW5kKHJvdGF0aW9uKSArIGRlZztcbiAgY2FjaGUucm90YXRpb25YID0gX3JvdW5kKHJvdGF0aW9uWCkgKyBkZWc7XG4gIGNhY2hlLnJvdGF0aW9uWSA9IF9yb3VuZChyb3RhdGlvblkpICsgZGVnO1xuICBjYWNoZS5za2V3WCA9IHNrZXdYICsgZGVnO1xuICBjYWNoZS5za2V3WSA9IHNrZXdZICsgZGVnO1xuICBjYWNoZS50cmFuc2Zvcm1QZXJzcGVjdGl2ZSA9IHBlcnNwZWN0aXZlICsgcHg7XG5cbiAgaWYgKGNhY2hlLnpPcmlnaW4gPSBwYXJzZUZsb2F0KG9yaWdpbi5zcGxpdChcIiBcIilbMl0pIHx8ICF1bmNhY2hlICYmIGNhY2hlLnpPcmlnaW4gfHwgMCkge1xuICAgIHN0eWxlW190cmFuc2Zvcm1PcmlnaW5Qcm9wXSA9IF9maXJzdFR3b09ubHkob3JpZ2luKTtcbiAgfVxuXG4gIGNhY2hlLnhPZmZzZXQgPSBjYWNoZS55T2Zmc2V0ID0gMDtcbiAgY2FjaGUuZm9yY2UzRCA9IF9jb25maWcuZm9yY2UzRDtcbiAgY2FjaGUucmVuZGVyVHJhbnNmb3JtID0gY2FjaGUuc3ZnID8gX3JlbmRlclNWR1RyYW5zZm9ybXMgOiBfc3VwcG9ydHMzRCA/IF9yZW5kZXJDU1NUcmFuc2Zvcm1zIDogX3JlbmRlck5vbjNEVHJhbnNmb3JtcztcbiAgY2FjaGUudW5jYWNoZSA9IDA7XG4gIHJldHVybiBjYWNoZTtcbn0sXG4gICAgX2ZpcnN0VHdvT25seSA9IGZ1bmN0aW9uIF9maXJzdFR3b09ubHkodmFsdWUpIHtcbiAgcmV0dXJuICh2YWx1ZSA9IHZhbHVlLnNwbGl0KFwiIFwiKSlbMF0gKyBcIiBcIiArIHZhbHVlWzFdO1xufSxcbiAgICAvL2ZvciBoYW5kbGluZyB0cmFuc2Zvcm1PcmlnaW4gdmFsdWVzLCBzdHJpcHBpbmcgb3V0IHRoZSAzcmQgZGltZW5zaW9uXG5fYWRkUHhUcmFuc2xhdGUgPSBmdW5jdGlvbiBfYWRkUHhUcmFuc2xhdGUodGFyZ2V0LCBzdGFydCwgdmFsdWUpIHtcbiAgdmFyIHVuaXQgPSBnZXRVbml0KHN0YXJ0KTtcbiAgcmV0dXJuIF9yb3VuZChwYXJzZUZsb2F0KHN0YXJ0KSArIHBhcnNlRmxvYXQoX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBcInhcIiwgdmFsdWUgKyBcInB4XCIsIHVuaXQpKSkgKyB1bml0O1xufSxcbiAgICBfcmVuZGVyTm9uM0RUcmFuc2Zvcm1zID0gZnVuY3Rpb24gX3JlbmRlck5vbjNEVHJhbnNmb3JtcyhyYXRpbywgY2FjaGUpIHtcbiAgY2FjaGUueiA9IFwiMHB4XCI7XG4gIGNhY2hlLnJvdGF0aW9uWSA9IGNhY2hlLnJvdGF0aW9uWCA9IFwiMGRlZ1wiO1xuICBjYWNoZS5mb3JjZTNEID0gMDtcblxuICBfcmVuZGVyQ1NTVHJhbnNmb3JtcyhyYXRpbywgY2FjaGUpO1xufSxcbiAgICBfemVyb0RlZyA9IFwiMGRlZ1wiLFxuICAgIF96ZXJvUHggPSBcIjBweFwiLFxuICAgIF9lbmRQYXJlbnRoZXNpcyA9IFwiKSBcIixcbiAgICBfcmVuZGVyQ1NTVHJhbnNmb3JtcyA9IGZ1bmN0aW9uIF9yZW5kZXJDU1NUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSkge1xuICB2YXIgX3JlZiA9IGNhY2hlIHx8IHRoaXMsXG4gICAgICB4UGVyY2VudCA9IF9yZWYueFBlcmNlbnQsXG4gICAgICB5UGVyY2VudCA9IF9yZWYueVBlcmNlbnQsXG4gICAgICB4ID0gX3JlZi54LFxuICAgICAgeSA9IF9yZWYueSxcbiAgICAgIHogPSBfcmVmLnosXG4gICAgICByb3RhdGlvbiA9IF9yZWYucm90YXRpb24sXG4gICAgICByb3RhdGlvblkgPSBfcmVmLnJvdGF0aW9uWSxcbiAgICAgIHJvdGF0aW9uWCA9IF9yZWYucm90YXRpb25YLFxuICAgICAgc2tld1ggPSBfcmVmLnNrZXdYLFxuICAgICAgc2tld1kgPSBfcmVmLnNrZXdZLFxuICAgICAgc2NhbGVYID0gX3JlZi5zY2FsZVgsXG4gICAgICBzY2FsZVkgPSBfcmVmLnNjYWxlWSxcbiAgICAgIHRyYW5zZm9ybVBlcnNwZWN0aXZlID0gX3JlZi50cmFuc2Zvcm1QZXJzcGVjdGl2ZSxcbiAgICAgIGZvcmNlM0QgPSBfcmVmLmZvcmNlM0QsXG4gICAgICB0YXJnZXQgPSBfcmVmLnRhcmdldCxcbiAgICAgIHpPcmlnaW4gPSBfcmVmLnpPcmlnaW4sXG4gICAgICB0cmFuc2Zvcm1zID0gXCJcIixcbiAgICAgIHVzZTNEID0gZm9yY2UzRCA9PT0gXCJhdXRvXCIgJiYgcmF0aW8gJiYgcmF0aW8gIT09IDEgfHwgZm9yY2UzRCA9PT0gdHJ1ZTsgLy8gU2FmYXJpIGhhcyBhIGJ1ZyB0aGF0IGNhdXNlcyBpdCBub3QgdG8gcmVuZGVyIDNEIHRyYW5zZm9ybS1vcmlnaW4gdmFsdWVzIHByb3Blcmx5LCBzbyB3ZSBmb3JjZSB0aGUgeiBvcmlnaW4gdG8gMCwgcmVjb3JkIGl0IGluIHRoZSBjYWNoZSwgYW5kIHRoZW4gZG8gdGhlIG1hdGggaGVyZSB0byBvZmZzZXQgdGhlIHRyYW5zbGF0ZSB2YWx1ZXMgYWNjb3JkaW5nbHkgKGJhc2ljYWxseSBkbyB0aGUgM0QgdHJhbnNmb3JtLW9yaWdpbiBwYXJ0IG1hbnVhbGx5KVxuXG5cbiAgaWYgKHpPcmlnaW4gJiYgKHJvdGF0aW9uWCAhPT0gX3plcm9EZWcgfHwgcm90YXRpb25ZICE9PSBfemVyb0RlZykpIHtcbiAgICB2YXIgYW5nbGUgPSBwYXJzZUZsb2F0KHJvdGF0aW9uWSkgKiBfREVHMlJBRCxcbiAgICAgICAgYTEzID0gTWF0aC5zaW4oYW5nbGUpLFxuICAgICAgICBhMzMgPSBNYXRoLmNvcyhhbmdsZSksXG4gICAgICAgIGNvcztcblxuICAgIGFuZ2xlID0gcGFyc2VGbG9hdChyb3RhdGlvblgpICogX0RFRzJSQUQ7XG4gICAgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIHggPSBfYWRkUHhUcmFuc2xhdGUodGFyZ2V0LCB4LCBhMTMgKiBjb3MgKiAtek9yaWdpbik7XG4gICAgeSA9IF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHksIC1NYXRoLnNpbihhbmdsZSkgKiAtek9yaWdpbik7XG4gICAgeiA9IF9hZGRQeFRyYW5zbGF0ZSh0YXJnZXQsIHosIGEzMyAqIGNvcyAqIC16T3JpZ2luICsgek9yaWdpbik7XG4gIH1cblxuICBpZiAodHJhbnNmb3JtUGVyc3BlY3RpdmUgIT09IF96ZXJvUHgpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicGVyc3BlY3RpdmUoXCIgKyB0cmFuc2Zvcm1QZXJzcGVjdGl2ZSArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmICh4UGVyY2VudCB8fCB5UGVyY2VudCkge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJ0cmFuc2xhdGUoXCIgKyB4UGVyY2VudCArIFwiJSwgXCIgKyB5UGVyY2VudCArIFwiJSkgXCI7XG4gIH1cblxuICBpZiAodXNlM0QgfHwgeCAhPT0gX3plcm9QeCB8fCB5ICE9PSBfemVyb1B4IHx8IHogIT09IF96ZXJvUHgpIHtcbiAgICB0cmFuc2Zvcm1zICs9IHogIT09IF96ZXJvUHggfHwgdXNlM0QgPyBcInRyYW5zbGF0ZTNkKFwiICsgeCArIFwiLCBcIiArIHkgKyBcIiwgXCIgKyB6ICsgXCIpIFwiIDogXCJ0cmFuc2xhdGUoXCIgKyB4ICsgXCIsIFwiICsgeSArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmIChyb3RhdGlvbiAhPT0gX3plcm9EZWcpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicm90YXRlKFwiICsgcm90YXRpb24gKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICBpZiAocm90YXRpb25ZICE9PSBfemVyb0RlZykge1xuICAgIHRyYW5zZm9ybXMgKz0gXCJyb3RhdGVZKFwiICsgcm90YXRpb25ZICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHJvdGF0aW9uWCAhPT0gX3plcm9EZWcpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwicm90YXRlWChcIiArIHJvdGF0aW9uWCArIF9lbmRQYXJlbnRoZXNpcztcbiAgfVxuXG4gIGlmIChza2V3WCAhPT0gX3plcm9EZWcgfHwgc2tld1kgIT09IF96ZXJvRGVnKSB7XG4gICAgdHJhbnNmb3JtcyArPSBcInNrZXcoXCIgKyBza2V3WCArIFwiLCBcIiArIHNrZXdZICsgX2VuZFBhcmVudGhlc2lzO1xuICB9XG5cbiAgaWYgKHNjYWxlWCAhPT0gMSB8fCBzY2FsZVkgIT09IDEpIHtcbiAgICB0cmFuc2Zvcm1zICs9IFwic2NhbGUoXCIgKyBzY2FsZVggKyBcIiwgXCIgKyBzY2FsZVkgKyBfZW5kUGFyZW50aGVzaXM7XG4gIH1cblxuICB0YXJnZXQuc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gdHJhbnNmb3JtcyB8fCBcInRyYW5zbGF0ZSgwLCAwKVwiO1xufSxcbiAgICBfcmVuZGVyU1ZHVHJhbnNmb3JtcyA9IGZ1bmN0aW9uIF9yZW5kZXJTVkdUcmFuc2Zvcm1zKHJhdGlvLCBjYWNoZSkge1xuICB2YXIgX3JlZjIgPSBjYWNoZSB8fCB0aGlzLFxuICAgICAgeFBlcmNlbnQgPSBfcmVmMi54UGVyY2VudCxcbiAgICAgIHlQZXJjZW50ID0gX3JlZjIueVBlcmNlbnQsXG4gICAgICB4ID0gX3JlZjIueCxcbiAgICAgIHkgPSBfcmVmMi55LFxuICAgICAgcm90YXRpb24gPSBfcmVmMi5yb3RhdGlvbixcbiAgICAgIHNrZXdYID0gX3JlZjIuc2tld1gsXG4gICAgICBza2V3WSA9IF9yZWYyLnNrZXdZLFxuICAgICAgc2NhbGVYID0gX3JlZjIuc2NhbGVYLFxuICAgICAgc2NhbGVZID0gX3JlZjIuc2NhbGVZLFxuICAgICAgdGFyZ2V0ID0gX3JlZjIudGFyZ2V0LFxuICAgICAgeE9yaWdpbiA9IF9yZWYyLnhPcmlnaW4sXG4gICAgICB5T3JpZ2luID0gX3JlZjIueU9yaWdpbixcbiAgICAgIHhPZmZzZXQgPSBfcmVmMi54T2Zmc2V0LFxuICAgICAgeU9mZnNldCA9IF9yZWYyLnlPZmZzZXQsXG4gICAgICBmb3JjZUNTUyA9IF9yZWYyLmZvcmNlQ1NTLFxuICAgICAgdHggPSBwYXJzZUZsb2F0KHgpLFxuICAgICAgdHkgPSBwYXJzZUZsb2F0KHkpLFxuICAgICAgYTExLFxuICAgICAgYTIxLFxuICAgICAgYTEyLFxuICAgICAgYTIyLFxuICAgICAgdGVtcDtcblxuICByb3RhdGlvbiA9IHBhcnNlRmxvYXQocm90YXRpb24pO1xuICBza2V3WCA9IHBhcnNlRmxvYXQoc2tld1gpO1xuICBza2V3WSA9IHBhcnNlRmxvYXQoc2tld1kpO1xuXG4gIGlmIChza2V3WSkge1xuICAgIC8vZm9yIHBlcmZvcm1hbmNlIHJlYXNvbnMsIHdlIGNvbWJpbmUgYWxsIHNrZXdpbmcgaW50byB0aGUgc2tld1ggYW5kIHJvdGF0aW9uIHZhbHVlcy4gUmVtZW1iZXIsIGEgc2tld1kgb2YgMTAgZGVncmVlcyBsb29rcyB0aGUgc2FtZSBhcyBhIHJvdGF0aW9uIG9mIDEwIGRlZ3JlZXMgcGx1cyBhIHNrZXdYIG9mIDEwIGRlZ3JlZXMuXG4gICAgc2tld1kgPSBwYXJzZUZsb2F0KHNrZXdZKTtcbiAgICBza2V3WCArPSBza2V3WTtcbiAgICByb3RhdGlvbiArPSBza2V3WTtcbiAgfVxuXG4gIGlmIChyb3RhdGlvbiB8fCBza2V3WCkge1xuICAgIHJvdGF0aW9uICo9IF9ERUcyUkFEO1xuICAgIHNrZXdYICo9IF9ERUcyUkFEO1xuICAgIGExMSA9IE1hdGguY29zKHJvdGF0aW9uKSAqIHNjYWxlWDtcbiAgICBhMjEgPSBNYXRoLnNpbihyb3RhdGlvbikgKiBzY2FsZVg7XG4gICAgYTEyID0gTWF0aC5zaW4ocm90YXRpb24gLSBza2V3WCkgKiAtc2NhbGVZO1xuICAgIGEyMiA9IE1hdGguY29zKHJvdGF0aW9uIC0gc2tld1gpICogc2NhbGVZO1xuXG4gICAgaWYgKHNrZXdYKSB7XG4gICAgICBza2V3WSAqPSBfREVHMlJBRDtcbiAgICAgIHRlbXAgPSBNYXRoLnRhbihza2V3WCAtIHNrZXdZKTtcbiAgICAgIHRlbXAgPSBNYXRoLnNxcnQoMSArIHRlbXAgKiB0ZW1wKTtcbiAgICAgIGExMiAqPSB0ZW1wO1xuICAgICAgYTIyICo9IHRlbXA7XG5cbiAgICAgIGlmIChza2V3WSkge1xuICAgICAgICB0ZW1wID0gTWF0aC50YW4oc2tld1kpO1xuICAgICAgICB0ZW1wID0gTWF0aC5zcXJ0KDEgKyB0ZW1wICogdGVtcCk7XG4gICAgICAgIGExMSAqPSB0ZW1wO1xuICAgICAgICBhMjEgKj0gdGVtcDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhMTEgPSBfcm91bmQoYTExKTtcbiAgICBhMjEgPSBfcm91bmQoYTIxKTtcbiAgICBhMTIgPSBfcm91bmQoYTEyKTtcbiAgICBhMjIgPSBfcm91bmQoYTIyKTtcbiAgfSBlbHNlIHtcbiAgICBhMTEgPSBzY2FsZVg7XG4gICAgYTIyID0gc2NhbGVZO1xuICAgIGEyMSA9IGExMiA9IDA7XG4gIH1cblxuICBpZiAodHggJiYgIX4oeCArIFwiXCIpLmluZGV4T2YoXCJweFwiKSB8fCB0eSAmJiAhfih5ICsgXCJcIikuaW5kZXhPZihcInB4XCIpKSB7XG4gICAgdHggPSBfY29udmVydFRvVW5pdCh0YXJnZXQsIFwieFwiLCB4LCBcInB4XCIpO1xuICAgIHR5ID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBcInlcIiwgeSwgXCJweFwiKTtcbiAgfVxuXG4gIGlmICh4T3JpZ2luIHx8IHlPcmlnaW4gfHwgeE9mZnNldCB8fCB5T2Zmc2V0KSB7XG4gICAgdHggPSBfcm91bmQodHggKyB4T3JpZ2luIC0gKHhPcmlnaW4gKiBhMTEgKyB5T3JpZ2luICogYTEyKSArIHhPZmZzZXQpO1xuICAgIHR5ID0gX3JvdW5kKHR5ICsgeU9yaWdpbiAtICh4T3JpZ2luICogYTIxICsgeU9yaWdpbiAqIGEyMikgKyB5T2Zmc2V0KTtcbiAgfVxuXG4gIGlmICh4UGVyY2VudCB8fCB5UGVyY2VudCkge1xuICAgIC8vVGhlIFNWRyBzcGVjIGRvZXNuJ3Qgc3VwcG9ydCBwZXJjZW50YWdlLWJhc2VkIHRyYW5zbGF0aW9uIGluIHRoZSBcInRyYW5zZm9ybVwiIGF0dHJpYnV0ZSwgc28gd2UgbWVyZ2UgaXQgaW50byB0aGUgdHJhbnNsYXRpb24gdG8gc2ltdWxhdGUgaXQuXG4gICAgdGVtcCA9IHRhcmdldC5nZXRCQm94KCk7XG4gICAgdHggPSBfcm91bmQodHggKyB4UGVyY2VudCAvIDEwMCAqIHRlbXAud2lkdGgpO1xuICAgIHR5ID0gX3JvdW5kKHR5ICsgeVBlcmNlbnQgLyAxMDAgKiB0ZW1wLmhlaWdodCk7XG4gIH1cblxuICB0ZW1wID0gXCJtYXRyaXgoXCIgKyBhMTEgKyBcIixcIiArIGEyMSArIFwiLFwiICsgYTEyICsgXCIsXCIgKyBhMjIgKyBcIixcIiArIHR4ICsgXCIsXCIgKyB0eSArIFwiKVwiO1xuICB0YXJnZXQuc2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIsIHRlbXApO1xuICBmb3JjZUNTUyAmJiAodGFyZ2V0LnN0eWxlW190cmFuc2Zvcm1Qcm9wXSA9IHRlbXApOyAvL3NvbWUgYnJvd3NlcnMgcHJpb3JpdGl6ZSBDU1MgdHJhbnNmb3JtcyBvdmVyIHRoZSB0cmFuc2Zvcm0gYXR0cmlidXRlLiBXaGVuIHdlIHNlbnNlIHRoYXQgdGhlIHVzZXIgaGFzIENTUyB0cmFuc2Zvcm1zIGFwcGxpZWQsIHdlIG11c3Qgb3ZlcndyaXRlIHRoZW0gdGhpcyB3YXkgKG90aGVyd2lzZSBzb21lIGJyb3dzZXIgc2ltcGx5IHdvbid0IHJlbmRlciB0aGUgdHJhbnNmb3JtIGF0dHJpYnV0ZSBjaGFuZ2VzISlcbn0sXG4gICAgX2FkZFJvdGF0aW9uYWxQcm9wVHdlZW4gPSBmdW5jdGlvbiBfYWRkUm90YXRpb25hbFByb3BUd2VlbihwbHVnaW4sIHRhcmdldCwgcHJvcGVydHksIHN0YXJ0TnVtLCBlbmRWYWx1ZSkge1xuICB2YXIgY2FwID0gMzYwLFxuICAgICAgaXNTdHJpbmcgPSBfaXNTdHJpbmcoZW5kVmFsdWUpLFxuICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSkgKiAoaXNTdHJpbmcgJiYgfmVuZFZhbHVlLmluZGV4T2YoXCJyYWRcIikgPyBfUkFEMkRFRyA6IDEpLFxuICAgICAgY2hhbmdlID0gZW5kTnVtIC0gc3RhcnROdW0sXG4gICAgICBmaW5hbFZhbHVlID0gc3RhcnROdW0gKyBjaGFuZ2UgKyBcImRlZ1wiLFxuICAgICAgZGlyZWN0aW9uLFxuICAgICAgcHQ7XG5cbiAgaWYgKGlzU3RyaW5nKSB7XG4gICAgZGlyZWN0aW9uID0gZW5kVmFsdWUuc3BsaXQoXCJfXCIpWzFdO1xuXG4gICAgaWYgKGRpcmVjdGlvbiA9PT0gXCJzaG9ydFwiKSB7XG4gICAgICBjaGFuZ2UgJT0gY2FwO1xuXG4gICAgICBpZiAoY2hhbmdlICE9PSBjaGFuZ2UgJSAoY2FwIC8gMikpIHtcbiAgICAgICAgY2hhbmdlICs9IGNoYW5nZSA8IDAgPyBjYXAgOiAtY2FwO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChkaXJlY3Rpb24gPT09IFwiY3dcIiAmJiBjaGFuZ2UgPCAwKSB7XG4gICAgICBjaGFuZ2UgPSAoY2hhbmdlICsgY2FwICogX2JpZ051bSkgJSBjYXAgLSB+fihjaGFuZ2UgLyBjYXApICogY2FwO1xuICAgIH0gZWxzZSBpZiAoZGlyZWN0aW9uID09PSBcImNjd1wiICYmIGNoYW5nZSA+IDApIHtcbiAgICAgIGNoYW5nZSA9IChjaGFuZ2UgLSBjYXAgKiBfYmlnTnVtKSAlIGNhcCAtIH5+KGNoYW5nZSAvIGNhcCkgKiBjYXA7XG4gICAgfVxuICB9XG5cbiAgcGx1Z2luLl9wdCA9IHB0ID0gbmV3IFByb3BUd2VlbihwbHVnaW4uX3B0LCB0YXJnZXQsIHByb3BlcnR5LCBzdGFydE51bSwgY2hhbmdlLCBfcmVuZGVyUHJvcFdpdGhFbmQpO1xuICBwdC5lID0gZmluYWxWYWx1ZTtcbiAgcHQudSA9IFwiZGVnXCI7XG5cbiAgcGx1Z2luLl9wcm9wcy5wdXNoKHByb3BlcnR5KTtcblxuICByZXR1cm4gcHQ7XG59LFxuICAgIF9hc3NpZ24gPSBmdW5jdGlvbiBfYXNzaWduKHRhcmdldCwgc291cmNlKSB7XG4gIC8vIEludGVybmV0IEV4cGxvcmVyIGRvZXNuJ3QgaGF2ZSBPYmplY3QuYXNzaWduKCksIHNvIHdlIHJlY3JlYXRlIGl0IGhlcmUuXG4gIGZvciAodmFyIHAgaW4gc291cmNlKSB7XG4gICAgdGFyZ2V0W3BdID0gc291cmNlW3BdO1xuICB9XG5cbiAgcmV0dXJuIHRhcmdldDtcbn0sXG4gICAgX2FkZFJhd1RyYW5zZm9ybVBUcyA9IGZ1bmN0aW9uIF9hZGRSYXdUcmFuc2Zvcm1QVHMocGx1Z2luLCB0cmFuc2Zvcm1zLCB0YXJnZXQpIHtcbiAgLy9mb3IgaGFuZGxpbmcgY2FzZXMgd2hlcmUgc29tZW9uZSBwYXNzZXMgaW4gYSB3aG9sZSB0cmFuc2Zvcm0gc3RyaW5nLCBsaWtlIHRyYW5zZm9ybTogXCJzY2FsZSgyLCAzKSByb3RhdGUoMjBkZWcpIHRyYW5zbGF0ZVkoMzBlbSlcIlxuICB2YXIgc3RhcnRDYWNoZSA9IF9hc3NpZ24oe30sIHRhcmdldC5fZ3NhcCksXG4gICAgICBleGNsdWRlID0gXCJwZXJzcGVjdGl2ZSxmb3JjZTNELHRyYW5zZm9ybU9yaWdpbixzdmdPcmlnaW5cIixcbiAgICAgIHN0eWxlID0gdGFyZ2V0LnN0eWxlLFxuICAgICAgZW5kQ2FjaGUsXG4gICAgICBwLFxuICAgICAgc3RhcnRWYWx1ZSxcbiAgICAgIGVuZFZhbHVlLFxuICAgICAgc3RhcnROdW0sXG4gICAgICBlbmROdW0sXG4gICAgICBzdGFydFVuaXQsXG4gICAgICBlbmRVbml0O1xuXG4gIGlmIChzdGFydENhY2hlLnN2Zykge1xuICAgIHN0YXJ0VmFsdWUgPSB0YXJnZXQuZ2V0QXR0cmlidXRlKFwidHJhbnNmb3JtXCIpO1xuICAgIHRhcmdldC5zZXRBdHRyaWJ1dGUoXCJ0cmFuc2Zvcm1cIiwgXCJcIik7XG4gICAgc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gdHJhbnNmb3JtcztcbiAgICBlbmRDYWNoZSA9IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIDEpO1xuXG4gICAgX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgX3RyYW5zZm9ybVByb3ApO1xuXG4gICAgdGFyZ2V0LnNldEF0dHJpYnV0ZShcInRyYW5zZm9ybVwiLCBzdGFydFZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICBzdGFydFZhbHVlID0gZ2V0Q29tcHV0ZWRTdHlsZSh0YXJnZXQpW190cmFuc2Zvcm1Qcm9wXTtcbiAgICBzdHlsZVtfdHJhbnNmb3JtUHJvcF0gPSB0cmFuc2Zvcm1zO1xuICAgIGVuZENhY2hlID0gX3BhcnNlVHJhbnNmb3JtKHRhcmdldCwgMSk7XG4gICAgc3R5bGVbX3RyYW5zZm9ybVByb3BdID0gc3RhcnRWYWx1ZTtcbiAgfVxuXG4gIGZvciAocCBpbiBfdHJhbnNmb3JtUHJvcHMpIHtcbiAgICBzdGFydFZhbHVlID0gc3RhcnRDYWNoZVtwXTtcbiAgICBlbmRWYWx1ZSA9IGVuZENhY2hlW3BdO1xuXG4gICAgaWYgKHN0YXJ0VmFsdWUgIT09IGVuZFZhbHVlICYmIGV4Y2x1ZGUuaW5kZXhPZihwKSA8IDApIHtcbiAgICAgIC8vdHdlZW5pbmcgdG8gbm8gcGVyc3BlY3RpdmUgZ2l2ZXMgdmVyeSB1bmludHVpdGl2ZSByZXN1bHRzIC0ganVzdCBrZWVwIHRoZSBzYW1lIHBlcnNwZWN0aXZlIGluIHRoYXQgY2FzZS5cbiAgICAgIHN0YXJ0VW5pdCA9IGdldFVuaXQoc3RhcnRWYWx1ZSk7XG4gICAgICBlbmRVbml0ID0gZ2V0VW5pdChlbmRWYWx1ZSk7XG4gICAgICBzdGFydE51bSA9IHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCA/IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgOiBwYXJzZUZsb2F0KHN0YXJ0VmFsdWUpO1xuICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICBwbHVnaW4uX3B0ID0gbmV3IFByb3BUd2VlbihwbHVnaW4uX3B0LCBlbmRDYWNoZSwgcCwgc3RhcnROdW0sIGVuZE51bSAtIHN0YXJ0TnVtLCBfcmVuZGVyQ1NTUHJvcCk7XG4gICAgICBwbHVnaW4uX3B0LnUgPSBlbmRVbml0IHx8IDA7XG5cbiAgICAgIHBsdWdpbi5fcHJvcHMucHVzaChwKTtcbiAgICB9XG4gIH1cblxuICBfYXNzaWduKGVuZENhY2hlLCBzdGFydENhY2hlKTtcbn07IC8vIGhhbmRsZSBzcGxpdHRpbmcgYXBhcnQgcGFkZGluZywgbWFyZ2luLCBib3JkZXJXaWR0aCwgYW5kIGJvcmRlclJhZGl1cyBpbnRvIHRoZWlyIDQgY29tcG9uZW50cy4gRmlyZWZveCwgZm9yIGV4YW1wbGUsIHdvbid0IHJlcG9ydCBib3JkZXJSYWRpdXMgY29ycmVjdGx5IC0gaXQgd2lsbCBvbmx5IGRvIGJvcmRlclRvcExlZnRSYWRpdXMgYW5kIHRoZSBvdGhlciBjb3JuZXJzLiBXZSBhbHNvIHdhbnQgdG8gaGFuZGxlIHBhZGRpbmdUb3AsIG1hcmdpbkxlZnQsIGJvcmRlclJpZ2h0V2lkdGgsIGV0Yy5cblxuXG5fZm9yRWFjaE5hbWUoXCJwYWRkaW5nLG1hcmdpbixXaWR0aCxSYWRpdXNcIiwgZnVuY3Rpb24gKG5hbWUsIGluZGV4KSB7XG4gIHZhciB0ID0gXCJUb3BcIixcbiAgICAgIHIgPSBcIlJpZ2h0XCIsXG4gICAgICBiID0gXCJCb3R0b21cIixcbiAgICAgIGwgPSBcIkxlZnRcIixcbiAgICAgIHByb3BzID0gKGluZGV4IDwgMyA/IFt0LCByLCBiLCBsXSA6IFt0ICsgbCwgdCArIHIsIGIgKyByLCBiICsgbF0pLm1hcChmdW5jdGlvbiAoc2lkZSkge1xuICAgIHJldHVybiBpbmRleCA8IDIgPyBuYW1lICsgc2lkZSA6IFwiYm9yZGVyXCIgKyBzaWRlICsgbmFtZTtcbiAgfSk7XG5cbiAgX3NwZWNpYWxQcm9wc1tpbmRleCA+IDEgPyBcImJvcmRlclwiICsgbmFtZSA6IG5hbWVdID0gZnVuY3Rpb24gKHBsdWdpbiwgdGFyZ2V0LCBwcm9wZXJ0eSwgZW5kVmFsdWUsIHR3ZWVuKSB7XG4gICAgdmFyIGEsIHZhcnM7XG5cbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCA8IDQpIHtcbiAgICAgIC8vIGdldHRlciwgcGFzc2VkIHRhcmdldCwgcHJvcGVydHksIGFuZCB1bml0IChmcm9tIF9nZXQoKSlcbiAgICAgIGEgPSBwcm9wcy5tYXAoZnVuY3Rpb24gKHByb3ApIHtcbiAgICAgICAgcmV0dXJuIF9nZXQocGx1Z2luLCBwcm9wLCBwcm9wZXJ0eSk7XG4gICAgICB9KTtcbiAgICAgIHZhcnMgPSBhLmpvaW4oXCIgXCIpO1xuICAgICAgcmV0dXJuIHZhcnMuc3BsaXQoYVswXSkubGVuZ3RoID09PSA1ID8gYVswXSA6IHZhcnM7XG4gICAgfVxuXG4gICAgYSA9IChlbmRWYWx1ZSArIFwiXCIpLnNwbGl0KFwiIFwiKTtcbiAgICB2YXJzID0ge307XG4gICAgcHJvcHMuZm9yRWFjaChmdW5jdGlvbiAocHJvcCwgaSkge1xuICAgICAgcmV0dXJuIHZhcnNbcHJvcF0gPSBhW2ldID0gYVtpXSB8fCBhWyhpIC0gMSkgLyAyIHwgMF07XG4gICAgfSk7XG4gICAgcGx1Z2luLmluaXQodGFyZ2V0LCB2YXJzLCB0d2Vlbik7XG4gIH07XG59KTtcblxuZXhwb3J0IHZhciBDU1NQbHVnaW4gPSB7XG4gIG5hbWU6IFwiY3NzXCIsXG4gIHJlZ2lzdGVyOiBfaW5pdENvcmUsXG4gIHRhcmdldFRlc3Q6IGZ1bmN0aW9uIHRhcmdldFRlc3QodGFyZ2V0KSB7XG4gICAgcmV0dXJuIHRhcmdldC5zdHlsZSAmJiB0YXJnZXQubm9kZVR5cGU7XG4gIH0sXG4gIGluaXQ6IGZ1bmN0aW9uIGluaXQodGFyZ2V0LCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldHMpIHtcbiAgICB2YXIgcHJvcHMgPSB0aGlzLl9wcm9wcyxcbiAgICAgICAgc3R5bGUgPSB0YXJnZXQuc3R5bGUsXG4gICAgICAgIHN0YXJ0QXQgPSB0d2Vlbi52YXJzLnN0YXJ0QXQsXG4gICAgICAgIHN0YXJ0VmFsdWUsXG4gICAgICAgIGVuZFZhbHVlLFxuICAgICAgICBlbmROdW0sXG4gICAgICAgIHN0YXJ0TnVtLFxuICAgICAgICB0eXBlLFxuICAgICAgICBzcGVjaWFsUHJvcCxcbiAgICAgICAgcCxcbiAgICAgICAgc3RhcnRVbml0LFxuICAgICAgICBlbmRVbml0LFxuICAgICAgICByZWxhdGl2ZSxcbiAgICAgICAgaXNUcmFuc2Zvcm1SZWxhdGVkLFxuICAgICAgICB0cmFuc2Zvcm1Qcm9wVHdlZW4sXG4gICAgICAgIGNhY2hlLFxuICAgICAgICBzbW9vdGgsXG4gICAgICAgIGhhc1ByaW9yaXR5LFxuICAgICAgICBpbmxpbmVQcm9wcyxcbiAgICAgICAgZmluYWxUcmFuc2Zvcm1WYWx1ZTtcbiAgICBfcGx1Z2luSW5pdHRlZCB8fCBfaW5pdENvcmUoKTsgLy8gd2UgbWF5IGNhbGwgaW5pdCgpIG11bHRpcGxlIHRpbWVzIG9uIHRoZSBzYW1lIHBsdWdpbiBpbnN0YW5jZSwgbGlrZSB3aGVuIGFkZGluZyBzcGVjaWFsIHByb3BlcnRpZXMsIHNvIG1ha2Ugc3VyZSB3ZSBkb24ndCBvdmVyd3JpdGUgdGhlIHJldmVydCBkYXRhIG9yIGlubGluZVByb3BzXG5cbiAgICB0aGlzLnN0eWxlcyA9IHRoaXMuc3R5bGVzIHx8IF9nZXRTdHlsZVNhdmVyKHRhcmdldCk7XG4gICAgaW5saW5lUHJvcHMgPSB0aGlzLnN0eWxlcy5wcm9wcztcbiAgICB0aGlzLnR3ZWVuID0gdHdlZW47XG5cbiAgICBmb3IgKHAgaW4gdmFycykge1xuICAgICAgaWYgKHAgPT09IFwiYXV0b1JvdW5kXCIpIHtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGVuZFZhbHVlID0gdmFyc1twXTtcblxuICAgICAgaWYgKF9wbHVnaW5zW3BdICYmIF9jaGVja1BsdWdpbihwLCB2YXJzLCB0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykpIHtcbiAgICAgICAgLy8gcGx1Z2luc1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgdHlwZSA9IHR5cGVvZiBlbmRWYWx1ZTtcbiAgICAgIHNwZWNpYWxQcm9wID0gX3NwZWNpYWxQcm9wc1twXTtcblxuICAgICAgaWYgKHR5cGUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgICBlbmRWYWx1ZSA9IGVuZFZhbHVlLmNhbGwodHdlZW4sIGluZGV4LCB0YXJnZXQsIHRhcmdldHMpO1xuICAgICAgICB0eXBlID0gdHlwZW9mIGVuZFZhbHVlO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZSA9PT0gXCJzdHJpbmdcIiAmJiB+ZW5kVmFsdWUuaW5kZXhPZihcInJhbmRvbShcIikpIHtcbiAgICAgICAgZW5kVmFsdWUgPSBfcmVwbGFjZVJhbmRvbShlbmRWYWx1ZSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChzcGVjaWFsUHJvcCkge1xuICAgICAgICBzcGVjaWFsUHJvcCh0aGlzLCB0YXJnZXQsIHAsIGVuZFZhbHVlLCB0d2VlbikgJiYgKGhhc1ByaW9yaXR5ID0gMSk7XG4gICAgICB9IGVsc2UgaWYgKHAuc3Vic3RyKDAsIDIpID09PSBcIi0tXCIpIHtcbiAgICAgICAgLy9DU1MgdmFyaWFibGVcbiAgICAgICAgc3RhcnRWYWx1ZSA9IChnZXRDb21wdXRlZFN0eWxlKHRhcmdldCkuZ2V0UHJvcGVydHlWYWx1ZShwKSArIFwiXCIpLnRyaW0oKTtcbiAgICAgICAgZW5kVmFsdWUgKz0gXCJcIjtcbiAgICAgICAgX2NvbG9yRXhwLmxhc3RJbmRleCA9IDA7XG5cbiAgICAgICAgaWYgKCFfY29sb3JFeHAudGVzdChzdGFydFZhbHVlKSkge1xuICAgICAgICAgIC8vIGNvbG9ycyBkb24ndCBoYXZlIHVuaXRzXG4gICAgICAgICAgc3RhcnRVbml0ID0gZ2V0VW5pdChzdGFydFZhbHVlKTtcbiAgICAgICAgICBlbmRVbml0ID0gZ2V0VW5pdChlbmRWYWx1ZSk7XG4gICAgICAgICAgZW5kVW5pdCA/IHN0YXJ0VW5pdCAhPT0gZW5kVW5pdCAmJiAoc3RhcnRWYWx1ZSA9IF9jb252ZXJ0VG9Vbml0KHRhcmdldCwgcCwgc3RhcnRWYWx1ZSwgZW5kVW5pdCkgKyBlbmRVbml0KSA6IHN0YXJ0VW5pdCAmJiAoZW5kVmFsdWUgKz0gc3RhcnRVbml0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYWRkKHN0eWxlLCBcInNldFByb3BlcnR5XCIsIHN0YXJ0VmFsdWUsIGVuZFZhbHVlLCBpbmRleCwgdGFyZ2V0cywgMCwgMCwgcCk7XG4gICAgICAgIHByb3BzLnB1c2gocCk7XG4gICAgICAgIGlubGluZVByb3BzLnB1c2gocCwgMCwgc3R5bGVbcF0pO1xuICAgICAgfSBlbHNlIGlmICh0eXBlICE9PSBcInVuZGVmaW5lZFwiKSB7XG4gICAgICAgIGlmIChzdGFydEF0ICYmIHAgaW4gc3RhcnRBdCkge1xuICAgICAgICAgIC8vIGluIGNhc2Ugc29tZW9uZSBoYXJkLWNvZGVzIGEgY29tcGxleCB2YWx1ZSBhcyB0aGUgc3RhcnQsIGxpa2UgdG9wOiBcImNhbGMoMnZoIC8gMilcIi4gV2l0aG91dCB0aGlzLCBpdCdkIHVzZSB0aGUgY29tcHV0ZWQgdmFsdWUgKGFsd2F5cyBpbiBweClcbiAgICAgICAgICBzdGFydFZhbHVlID0gdHlwZW9mIHN0YXJ0QXRbcF0gPT09IFwiZnVuY3Rpb25cIiA/IHN0YXJ0QXRbcF0uY2FsbCh0d2VlbiwgaW5kZXgsIHRhcmdldCwgdGFyZ2V0cykgOiBzdGFydEF0W3BdO1xuICAgICAgICAgIF9pc1N0cmluZyhzdGFydFZhbHVlKSAmJiB+c3RhcnRWYWx1ZS5pbmRleE9mKFwicmFuZG9tKFwiKSAmJiAoc3RhcnRWYWx1ZSA9IF9yZXBsYWNlUmFuZG9tKHN0YXJ0VmFsdWUpKTtcbiAgICAgICAgICBnZXRVbml0KHN0YXJ0VmFsdWUgKyBcIlwiKSB8fCBzdGFydFZhbHVlID09PSBcImF1dG9cIiB8fCAoc3RhcnRWYWx1ZSArPSBfY29uZmlnLnVuaXRzW3BdIHx8IGdldFVuaXQoX2dldCh0YXJnZXQsIHApKSB8fCBcIlwiKTsgLy8gZm9yIGNhc2VzIHdoZW4gc29tZW9uZSBwYXNzZXMgaW4gYSB1bml0bGVzcyB2YWx1ZSBsaWtlIHt4OiAxMDB9OyBpZiB3ZSB0cnkgc2V0dGluZyB0cmFuc2xhdGUoMTAwLCAwcHgpIGl0IHdvbid0IHdvcmsuXG5cbiAgICAgICAgICAoc3RhcnRWYWx1ZSArIFwiXCIpLmNoYXJBdCgxKSA9PT0gXCI9XCIgJiYgKHN0YXJ0VmFsdWUgPSBfZ2V0KHRhcmdldCwgcCkpOyAvLyBjYW4ndCB3b3JrIHdpdGggcmVsYXRpdmUgdmFsdWVzXG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3RhcnRWYWx1ZSA9IF9nZXQodGFyZ2V0LCBwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHN0YXJ0TnVtID0gcGFyc2VGbG9hdChzdGFydFZhbHVlKTtcbiAgICAgICAgcmVsYXRpdmUgPSB0eXBlID09PSBcInN0cmluZ1wiICYmIGVuZFZhbHVlLmNoYXJBdCgxKSA9PT0gXCI9XCIgJiYgZW5kVmFsdWUuc3Vic3RyKDAsIDIpO1xuICAgICAgICByZWxhdGl2ZSAmJiAoZW5kVmFsdWUgPSBlbmRWYWx1ZS5zdWJzdHIoMikpO1xuICAgICAgICBlbmROdW0gPSBwYXJzZUZsb2F0KGVuZFZhbHVlKTtcblxuICAgICAgICBpZiAocCBpbiBfcHJvcGVydHlBbGlhc2VzKSB7XG4gICAgICAgICAgaWYgKHAgPT09IFwiYXV0b0FscGhhXCIpIHtcbiAgICAgICAgICAgIC8vc3BlY2lhbCBjYXNlIHdoZXJlIHdlIGNvbnRyb2wgdGhlIHZpc2liaWxpdHkgYWxvbmcgd2l0aCBvcGFjaXR5LiBXZSBzdGlsbCBhbGxvdyB0aGUgb3BhY2l0eSB2YWx1ZSB0byBwYXNzIHRocm91Z2ggYW5kIGdldCB0d2VlbmVkLlxuICAgICAgICAgICAgaWYgKHN0YXJ0TnVtID09PSAxICYmIF9nZXQodGFyZ2V0LCBcInZpc2liaWxpdHlcIikgPT09IFwiaGlkZGVuXCIgJiYgZW5kTnVtKSB7XG4gICAgICAgICAgICAgIC8vaWYgdmlzaWJpbGl0eSBpcyBpbml0aWFsbHkgc2V0IHRvIFwiaGlkZGVuXCIsIHdlIHNob3VsZCBpbnRlcnByZXQgdGhhdCBhcyBpbnRlbnQgdG8gbWFrZSBvcGFjaXR5IDAgKGEgY29udmVuaWVuY2UpXG4gICAgICAgICAgICAgIHN0YXJ0TnVtID0gMDtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaW5saW5lUHJvcHMucHVzaChcInZpc2liaWxpdHlcIiwgMCwgc3R5bGUudmlzaWJpbGl0eSk7XG5cbiAgICAgICAgICAgIF9hZGROb25Ud2VlbmluZ1BUKHRoaXMsIHN0eWxlLCBcInZpc2liaWxpdHlcIiwgc3RhcnROdW0gPyBcImluaGVyaXRcIiA6IFwiaGlkZGVuXCIsIGVuZE51bSA/IFwiaW5oZXJpdFwiIDogXCJoaWRkZW5cIiwgIWVuZE51bSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHAgIT09IFwic2NhbGVcIiAmJiBwICE9PSBcInRyYW5zZm9ybVwiKSB7XG4gICAgICAgICAgICBwID0gX3Byb3BlcnR5QWxpYXNlc1twXTtcbiAgICAgICAgICAgIH5wLmluZGV4T2YoXCIsXCIpICYmIChwID0gcC5zcGxpdChcIixcIilbMF0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlzVHJhbnNmb3JtUmVsYXRlZCA9IHAgaW4gX3RyYW5zZm9ybVByb3BzOyAvLy0tLSBUUkFOU0ZPUk0tUkVMQVRFRCAtLS1cblxuICAgICAgICBpZiAoaXNUcmFuc2Zvcm1SZWxhdGVkKSB7XG4gICAgICAgICAgdGhpcy5zdHlsZXMuc2F2ZShwKTtcbiAgICAgICAgICBmaW5hbFRyYW5zZm9ybVZhbHVlID0gZW5kVmFsdWU7IC8vIHRoaXMgaXMgYWx3YXlzIHRoZSBzYW1lIGFzIGVuZFZhbHVlIGV4Y2VwdCB3aGVuIGl0J3MgYSB2YXIoLS0pIHZhbHVlLCBpbiB3aGljaCBjYXNlIHdlIG5lZWQgdG8gY2FsY3VsYXRlIHRoZSBlbmQgdmFsdWUuXG5cbiAgICAgICAgICBpZiAodHlwZSA9PT0gXCJzdHJpbmdcIiAmJiBlbmRWYWx1ZS5zdWJzdHJpbmcoMCwgNikgPT09IFwidmFyKC0tXCIpIHtcbiAgICAgICAgICAgIGVuZFZhbHVlID0gX2dldENvbXB1dGVkUHJvcGVydHkodGFyZ2V0LCBlbmRWYWx1ZS5zdWJzdHJpbmcoNCwgZW5kVmFsdWUuaW5kZXhPZihcIilcIikpKTtcblxuICAgICAgICAgICAgaWYgKGVuZFZhbHVlLnN1YnN0cmluZygwLCA1KSA9PT0gXCJjYWxjKFwiKSB7XG4gICAgICAgICAgICAgIHZhciBvcmlnUGVyc3BlY3RpdmUgPSB0YXJnZXQuc3R5bGUucGVyc3BlY3RpdmU7XG4gICAgICAgICAgICAgIHRhcmdldC5zdHlsZS5wZXJzcGVjdGl2ZSA9IGVuZFZhbHVlO1xuICAgICAgICAgICAgICBlbmRWYWx1ZSA9IF9nZXRDb21wdXRlZFByb3BlcnR5KHRhcmdldCwgXCJwZXJzcGVjdGl2ZVwiKTtcbiAgICAgICAgICAgICAgb3JpZ1BlcnNwZWN0aXZlID8gdGFyZ2V0LnN0eWxlLnBlcnNwZWN0aXZlID0gb3JpZ1BlcnNwZWN0aXZlIDogX3JlbW92ZVByb3BlcnR5KHRhcmdldCwgXCJwZXJzcGVjdGl2ZVwiKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgZW5kTnVtID0gcGFyc2VGbG9hdChlbmRWYWx1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCF0cmFuc2Zvcm1Qcm9wVHdlZW4pIHtcbiAgICAgICAgICAgIGNhY2hlID0gdGFyZ2V0Ll9nc2FwO1xuICAgICAgICAgICAgY2FjaGUucmVuZGVyVHJhbnNmb3JtICYmICF2YXJzLnBhcnNlVHJhbnNmb3JtIHx8IF9wYXJzZVRyYW5zZm9ybSh0YXJnZXQsIHZhcnMucGFyc2VUcmFuc2Zvcm0pOyAvLyBpZiwgZm9yIGV4YW1wbGUsIGdzYXAuc2V0KC4uLiB7dHJhbnNmb3JtOlwidHJhbnNsYXRlWCg1MHZ3KVwifSksIHRoZSBfZ2V0KCkgY2FsbCBkb2Vzbid0IHBhcnNlIHRoZSB0cmFuc2Zvcm0sIHRodXMgY2FjaGUucmVuZGVyVHJhbnNmb3JtIHdvbid0IGJlIHNldCB5ZXQgc28gZm9yY2UgdGhlIHBhcnNpbmcgb2YgdGhlIHRyYW5zZm9ybSBoZXJlLlxuXG4gICAgICAgICAgICBzbW9vdGggPSB2YXJzLnNtb290aE9yaWdpbiAhPT0gZmFsc2UgJiYgY2FjaGUuc21vb3RoO1xuICAgICAgICAgICAgdHJhbnNmb3JtUHJvcFR3ZWVuID0gdGhpcy5fcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCBzdHlsZSwgX3RyYW5zZm9ybVByb3AsIDAsIDEsIGNhY2hlLnJlbmRlclRyYW5zZm9ybSwgY2FjaGUsIDAsIC0xKTsgLy90aGUgZmlyc3QgdGltZSB0aHJvdWdoLCBjcmVhdGUgdGhlIHJlbmRlcmluZyBQcm9wVHdlZW4gc28gdGhhdCBpdCBydW5zIExBU1QgKGluIHRoZSBsaW5rZWQgbGlzdCwgd2Uga2VlcCBhZGRpbmcgdG8gdGhlIGJlZ2lubmluZylcblxuICAgICAgICAgICAgdHJhbnNmb3JtUHJvcFR3ZWVuLmRlcCA9IDE7IC8vZmxhZyBpdCBhcyBkZXBlbmRlbnQgc28gdGhhdCBpZiB0aGluZ3MgZ2V0IGtpbGxlZC9vdmVyd3JpdHRlbiBhbmQgdGhpcyBpcyB0aGUgb25seSBQcm9wVHdlZW4gbGVmdCwgd2UgY2FuIHNhZmVseSBraWxsIHRoZSB3aG9sZSB0d2Vlbi5cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAocCA9PT0gXCJzY2FsZVwiKSB7XG4gICAgICAgICAgICB0aGlzLl9wdCA9IG5ldyBQcm9wVHdlZW4odGhpcy5fcHQsIGNhY2hlLCBcInNjYWxlWVwiLCBjYWNoZS5zY2FsZVksIChyZWxhdGl2ZSA/IF9wYXJzZVJlbGF0aXZlKGNhY2hlLnNjYWxlWSwgcmVsYXRpdmUgKyBlbmROdW0pIDogZW5kTnVtKSAtIGNhY2hlLnNjYWxlWSB8fCAwLCBfcmVuZGVyQ1NTUHJvcCk7XG4gICAgICAgICAgICB0aGlzLl9wdC51ID0gMDtcbiAgICAgICAgICAgIHByb3BzLnB1c2goXCJzY2FsZVlcIiwgcCk7XG4gICAgICAgICAgICBwICs9IFwiWFwiO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJ0cmFuc2Zvcm1PcmlnaW5cIikge1xuICAgICAgICAgICAgaW5saW5lUHJvcHMucHVzaChfdHJhbnNmb3JtT3JpZ2luUHJvcCwgMCwgc3R5bGVbX3RyYW5zZm9ybU9yaWdpblByb3BdKTtcbiAgICAgICAgICAgIGVuZFZhbHVlID0gX2NvbnZlcnRLZXl3b3Jkc1RvUGVyY2VudGFnZXMoZW5kVmFsdWUpOyAvL2luIGNhc2Ugc29tZXRoaW5nIGxpa2UgXCJsZWZ0IHRvcFwiIG9yIFwiYm90dG9tIHJpZ2h0XCIgaXMgcGFzc2VkIGluLiBDb252ZXJ0IHRvIHBlcmNlbnRhZ2VzLlxuXG4gICAgICAgICAgICBpZiAoY2FjaGUuc3ZnKSB7XG4gICAgICAgICAgICAgIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIGVuZFZhbHVlLCAwLCBzbW9vdGgsIDAsIHRoaXMpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgZW5kVW5pdCA9IHBhcnNlRmxvYXQoZW5kVmFsdWUuc3BsaXQoXCIgXCIpWzJdKSB8fCAwOyAvL2hhbmRsZSB0aGUgek9yaWdpbiBzZXBhcmF0ZWx5IVxuXG4gICAgICAgICAgICAgIGVuZFVuaXQgIT09IGNhY2hlLnpPcmlnaW4gJiYgX2FkZE5vblR3ZWVuaW5nUFQodGhpcywgY2FjaGUsIFwiek9yaWdpblwiLCBjYWNoZS56T3JpZ2luLCBlbmRVbml0KTtcblxuICAgICAgICAgICAgICBfYWRkTm9uVHdlZW5pbmdQVCh0aGlzLCBzdHlsZSwgcCwgX2ZpcnN0VHdvT25seShzdGFydFZhbHVlKSwgX2ZpcnN0VHdvT25seShlbmRWYWx1ZSkpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgPT09IFwic3ZnT3JpZ2luXCIpIHtcbiAgICAgICAgICAgIF9hcHBseVNWR09yaWdpbih0YXJnZXQsIGVuZFZhbHVlLCAxLCBzbW9vdGgsIDAsIHRoaXMpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgaW4gX3JvdGF0aW9uYWxQcm9wZXJ0aWVzKSB7XG4gICAgICAgICAgICBfYWRkUm90YXRpb25hbFByb3BUd2Vlbih0aGlzLCBjYWNoZSwgcCwgc3RhcnROdW0sIHJlbGF0aXZlID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIHJlbGF0aXZlICsgZW5kVmFsdWUpIDogZW5kVmFsdWUpO1xuXG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHAgPT09IFwic21vb3RoT3JpZ2luXCIpIHtcbiAgICAgICAgICAgIF9hZGROb25Ud2VlbmluZ1BUKHRoaXMsIGNhY2hlLCBcInNtb290aFwiLCBjYWNoZS5zbW9vdGgsIGVuZFZhbHVlKTtcblxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfSBlbHNlIGlmIChwID09PSBcImZvcmNlM0RcIikge1xuICAgICAgICAgICAgY2FjaGVbcF0gPSBlbmRWYWx1ZTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCA9PT0gXCJ0cmFuc2Zvcm1cIikge1xuICAgICAgICAgICAgX2FkZFJhd1RyYW5zZm9ybVBUcyh0aGlzLCBlbmRWYWx1ZSwgdGFyZ2V0KTtcblxuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKCEocCBpbiBzdHlsZSkpIHtcbiAgICAgICAgICBwID0gX2NoZWNrUHJvcFByZWZpeChwKSB8fCBwO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlzVHJhbnNmb3JtUmVsYXRlZCB8fCAoZW5kTnVtIHx8IGVuZE51bSA9PT0gMCkgJiYgKHN0YXJ0TnVtIHx8IHN0YXJ0TnVtID09PSAwKSAmJiAhX2NvbXBsZXhFeHAudGVzdChlbmRWYWx1ZSkgJiYgcCBpbiBzdHlsZSkge1xuICAgICAgICAgIHN0YXJ0VW5pdCA9IChzdGFydFZhbHVlICsgXCJcIikuc3Vic3RyKChzdGFydE51bSArIFwiXCIpLmxlbmd0aCk7XG4gICAgICAgICAgZW5kTnVtIHx8IChlbmROdW0gPSAwKTsgLy8gcHJvdGVjdCBhZ2FpbnN0IE5hTlxuXG4gICAgICAgICAgZW5kVW5pdCA9IGdldFVuaXQoZW5kVmFsdWUpIHx8IChwIGluIF9jb25maWcudW5pdHMgPyBfY29uZmlnLnVuaXRzW3BdIDogc3RhcnRVbml0KTtcbiAgICAgICAgICBzdGFydFVuaXQgIT09IGVuZFVuaXQgJiYgKHN0YXJ0TnVtID0gX2NvbnZlcnRUb1VuaXQodGFyZ2V0LCBwLCBzdGFydFZhbHVlLCBlbmRVbml0KSk7XG4gICAgICAgICAgdGhpcy5fcHQgPSBuZXcgUHJvcFR3ZWVuKHRoaXMuX3B0LCBpc1RyYW5zZm9ybVJlbGF0ZWQgPyBjYWNoZSA6IHN0eWxlLCBwLCBzdGFydE51bSwgKHJlbGF0aXZlID8gX3BhcnNlUmVsYXRpdmUoc3RhcnROdW0sIHJlbGF0aXZlICsgZW5kTnVtKSA6IGVuZE51bSkgLSBzdGFydE51bSwgIWlzVHJhbnNmb3JtUmVsYXRlZCAmJiAoZW5kVW5pdCA9PT0gXCJweFwiIHx8IHAgPT09IFwiekluZGV4XCIpICYmIHZhcnMuYXV0b1JvdW5kICE9PSBmYWxzZSA/IF9yZW5kZXJSb3VuZGVkQ1NTUHJvcCA6IF9yZW5kZXJDU1NQcm9wKTtcbiAgICAgICAgICB0aGlzLl9wdC51ID0gZW5kVW5pdCB8fCAwO1xuXG4gICAgICAgICAgaWYgKGlzVHJhbnNmb3JtUmVsYXRlZCAmJiBmaW5hbFRyYW5zZm9ybVZhbHVlICE9PSBlbmRWYWx1ZSkge1xuICAgICAgICAgICAgdGhpcy5fcHQuYiA9IHN0YXJ0VmFsdWU7XG4gICAgICAgICAgICB0aGlzLl9wdC5lID0gZmluYWxUcmFuc2Zvcm1WYWx1ZTtcbiAgICAgICAgICAgIHRoaXMuX3B0LnIgPSBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmdBbmRFbmQ7XG4gICAgICAgICAgfSBlbHNlIGlmIChzdGFydFVuaXQgIT09IGVuZFVuaXQgJiYgZW5kVW5pdCAhPT0gXCIlXCIpIHtcbiAgICAgICAgICAgIC8vd2hlbiB0aGUgdHdlZW4gZ29lcyBhbGwgdGhlIHdheSBiYWNrIHRvIHRoZSBiZWdpbm5pbmcsIHdlIG5lZWQgdG8gcmV2ZXJ0IGl0IHRvIHRoZSBPTEQvT1JJR0lOQUwgdmFsdWUgKHdpdGggdGhvc2UgdW5pdHMpLiBXZSByZWNvcmQgdGhhdCBhcyBhIFwiYlwiIChiZWdpbm5pbmcpIHByb3BlcnR5IGFuZCBwb2ludCB0byBhIHJlbmRlciBtZXRob2QgdGhhdCBoYW5kbGVzIHRoYXQuIChwZXJmb3JtYW5jZSBvcHRpbWl6YXRpb24pXG4gICAgICAgICAgICB0aGlzLl9wdC5iID0gc3RhcnRWYWx1ZTtcbiAgICAgICAgICAgIHRoaXMuX3B0LnIgPSBfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmc7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKCEocCBpbiBzdHlsZSkpIHtcbiAgICAgICAgICBpZiAocCBpbiB0YXJnZXQpIHtcbiAgICAgICAgICAgIC8vbWF5YmUgaXQncyBub3QgYSBzdHlsZSAtIGl0IGNvdWxkIGJlIGEgcHJvcGVydHkgYWRkZWQgZGlyZWN0bHkgdG8gYW4gZWxlbWVudCBpbiB3aGljaCBjYXNlIHdlJ2xsIHRyeSB0byBhbmltYXRlIHRoYXQuXG4gICAgICAgICAgICB0aGlzLmFkZCh0YXJnZXQsIHAsIHN0YXJ0VmFsdWUgfHwgdGFyZ2V0W3BdLCByZWxhdGl2ZSA/IHJlbGF0aXZlICsgZW5kVmFsdWUgOiBlbmRWYWx1ZSwgaW5kZXgsIHRhcmdldHMpO1xuICAgICAgICAgIH0gZWxzZSBpZiAocCAhPT0gXCJwYXJzZVRyYW5zZm9ybVwiKSB7XG4gICAgICAgICAgICBfbWlzc2luZ1BsdWdpbihwLCBlbmRWYWx1ZSk7XG5cbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBfdHdlZW5Db21wbGV4Q1NTU3RyaW5nLmNhbGwodGhpcywgdGFyZ2V0LCBwLCBzdGFydFZhbHVlLCByZWxhdGl2ZSA/IHJlbGF0aXZlICsgZW5kVmFsdWUgOiBlbmRWYWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpc1RyYW5zZm9ybVJlbGF0ZWQgfHwgKHAgaW4gc3R5bGUgPyBpbmxpbmVQcm9wcy5wdXNoKHAsIDAsIHN0eWxlW3BdKSA6IHR5cGVvZiB0YXJnZXRbcF0gPT09IFwiZnVuY3Rpb25cIiA/IGlubGluZVByb3BzLnB1c2gocCwgMiwgdGFyZ2V0W3BdKCkpIDogaW5saW5lUHJvcHMucHVzaChwLCAxLCBzdGFydFZhbHVlIHx8IHRhcmdldFtwXSkpO1xuICAgICAgICBwcm9wcy5wdXNoKHApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGhhc1ByaW9yaXR5ICYmIF9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkodGhpcyk7XG4gIH0sXG4gIHJlbmRlcjogZnVuY3Rpb24gcmVuZGVyKHJhdGlvLCBkYXRhKSB7XG4gICAgaWYgKGRhdGEudHdlZW4uX3RpbWUgfHwgIV9yZXZlcnRpbmcoKSkge1xuICAgICAgdmFyIHB0ID0gZGF0YS5fcHQ7XG5cbiAgICAgIHdoaWxlIChwdCkge1xuICAgICAgICBwdC5yKHJhdGlvLCBwdC5kKTtcbiAgICAgICAgcHQgPSBwdC5fbmV4dDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgZGF0YS5zdHlsZXMucmV2ZXJ0KCk7XG4gICAgfVxuICB9LFxuICBnZXQ6IF9nZXQsXG4gIGFsaWFzZXM6IF9wcm9wZXJ0eUFsaWFzZXMsXG4gIGdldFNldHRlcjogZnVuY3Rpb24gZ2V0U2V0dGVyKHRhcmdldCwgcHJvcGVydHksIHBsdWdpbikge1xuICAgIC8vcmV0dXJucyBhIHNldHRlciBmdW5jdGlvbiB0aGF0IGFjY2VwdHMgdGFyZ2V0LCBwcm9wZXJ0eSwgdmFsdWUgYW5kIGFwcGxpZXMgaXQgYWNjb3JkaW5nbHkuIFJlbWVtYmVyLCBwcm9wZXJ0aWVzIGxpa2UgXCJ4XCIgYXJlbid0IGFzIHNpbXBsZSBhcyB0YXJnZXQuc3R5bGUucHJvcGVydHkgPSB2YWx1ZSBiZWNhdXNlIHRoZXkndmUgZ290IHRvIGJlIGFwcGxpZWQgdG8gYSBwcm94eSBvYmplY3QgYW5kIHRoZW4gbWVyZ2VkIGludG8gYSB0cmFuc2Zvcm0gc3RyaW5nIGluIGEgcmVuZGVyZXIuXG4gICAgdmFyIHAgPSBfcHJvcGVydHlBbGlhc2VzW3Byb3BlcnR5XTtcbiAgICBwICYmIHAuaW5kZXhPZihcIixcIikgPCAwICYmIChwcm9wZXJ0eSA9IHApO1xuICAgIHJldHVybiBwcm9wZXJ0eSBpbiBfdHJhbnNmb3JtUHJvcHMgJiYgcHJvcGVydHkgIT09IF90cmFuc2Zvcm1PcmlnaW5Qcm9wICYmICh0YXJnZXQuX2dzYXAueCB8fCBfZ2V0KHRhcmdldCwgXCJ4XCIpKSA/IHBsdWdpbiAmJiBfcmVjZW50U2V0dGVyUGx1Z2luID09PSBwbHVnaW4gPyBwcm9wZXJ0eSA9PT0gXCJzY2FsZVwiID8gX3NldHRlclNjYWxlIDogX3NldHRlclRyYW5zZm9ybSA6IChfcmVjZW50U2V0dGVyUGx1Z2luID0gcGx1Z2luIHx8IHt9KSAmJiAocHJvcGVydHkgPT09IFwic2NhbGVcIiA/IF9zZXR0ZXJTY2FsZVdpdGhSZW5kZXIgOiBfc2V0dGVyVHJhbnNmb3JtV2l0aFJlbmRlcikgOiB0YXJnZXQuc3R5bGUgJiYgIV9pc1VuZGVmaW5lZCh0YXJnZXQuc3R5bGVbcHJvcGVydHldKSA/IF9zZXR0ZXJDU1NTdHlsZSA6IH5wcm9wZXJ0eS5pbmRleE9mKFwiLVwiKSA/IF9zZXR0ZXJDU1NQcm9wIDogX2dldFNldHRlcih0YXJnZXQsIHByb3BlcnR5KTtcbiAgfSxcbiAgY29yZToge1xuICAgIF9yZW1vdmVQcm9wZXJ0eTogX3JlbW92ZVByb3BlcnR5LFxuICAgIF9nZXRNYXRyaXg6IF9nZXRNYXRyaXhcbiAgfVxufTtcbmdzYXAudXRpbHMuY2hlY2tQcmVmaXggPSBfY2hlY2tQcm9wUHJlZml4O1xuZ3NhcC5jb3JlLmdldFN0eWxlU2F2ZXIgPSBfZ2V0U3R5bGVTYXZlcjtcblxuKGZ1bmN0aW9uIChwb3NpdGlvbkFuZFNjYWxlLCByb3RhdGlvbiwgb3RoZXJzLCBhbGlhc2VzKSB7XG4gIHZhciBhbGwgPSBfZm9yRWFjaE5hbWUocG9zaXRpb25BbmRTY2FsZSArIFwiLFwiICsgcm90YXRpb24gKyBcIixcIiArIG90aGVycywgZnVuY3Rpb24gKG5hbWUpIHtcbiAgICBfdHJhbnNmb3JtUHJvcHNbbmFtZV0gPSAxO1xuICB9KTtcblxuICBfZm9yRWFjaE5hbWUocm90YXRpb24sIGZ1bmN0aW9uIChuYW1lKSB7XG4gICAgX2NvbmZpZy51bml0c1tuYW1lXSA9IFwiZGVnXCI7XG4gICAgX3JvdGF0aW9uYWxQcm9wZXJ0aWVzW25hbWVdID0gMTtcbiAgfSk7XG5cbiAgX3Byb3BlcnR5QWxpYXNlc1thbGxbMTNdXSA9IHBvc2l0aW9uQW5kU2NhbGUgKyBcIixcIiArIHJvdGF0aW9uO1xuXG4gIF9mb3JFYWNoTmFtZShhbGlhc2VzLCBmdW5jdGlvbiAobmFtZSkge1xuICAgIHZhciBzcGxpdCA9IG5hbWUuc3BsaXQoXCI6XCIpO1xuICAgIF9wcm9wZXJ0eUFsaWFzZXNbc3BsaXRbMV1dID0gYWxsW3NwbGl0WzBdXTtcbiAgfSk7XG59KShcIngseSx6LHNjYWxlLHNjYWxlWCxzY2FsZVkseFBlcmNlbnQseVBlcmNlbnRcIiwgXCJyb3RhdGlvbixyb3RhdGlvblgscm90YXRpb25ZLHNrZXdYLHNrZXdZXCIsIFwidHJhbnNmb3JtLHRyYW5zZm9ybU9yaWdpbixzdmdPcmlnaW4sZm9yY2UzRCxzbW9vdGhPcmlnaW4sdHJhbnNmb3JtUGVyc3BlY3RpdmVcIiwgXCIwOnRyYW5zbGF0ZVgsMTp0cmFuc2xhdGVZLDI6dHJhbnNsYXRlWiw4OnJvdGF0ZSw4OnJvdGF0aW9uWiw4OnJvdGF0ZVosOTpyb3RhdGVYLDEwOnJvdGF0ZVlcIik7XG5cbl9mb3JFYWNoTmFtZShcIngseSx6LHRvcCxyaWdodCxib3R0b20sbGVmdCx3aWR0aCxoZWlnaHQsZm9udFNpemUscGFkZGluZyxtYXJnaW4scGVyc3BlY3RpdmVcIiwgZnVuY3Rpb24gKG5hbWUpIHtcbiAgX2NvbmZpZy51bml0c1tuYW1lXSA9IFwicHhcIjtcbn0pO1xuXG5nc2FwLnJlZ2lzdGVyUGx1Z2luKENTU1BsdWdpbik7XG5leHBvcnQgeyBDU1NQbHVnaW4gYXMgZGVmYXVsdCwgX2dldEJCb3gsIF9jcmVhdGVFbGVtZW50LCBfY2hlY2tQcm9wUHJlZml4IGFzIGNoZWNrUHJlZml4IH07IiwgImltcG9ydCB7IGdzYXAsIFBvd2VyMCwgUG93ZXIxLCBQb3dlcjIsIFBvd2VyMywgUG93ZXI0LCBMaW5lYXIsIFF1YWQsIEN1YmljLCBRdWFydCwgUXVpbnQsIFN0cm9uZywgRWxhc3RpYywgQmFjaywgU3RlcHBlZEVhc2UsIEJvdW5jZSwgU2luZSwgRXhwbywgQ2lyYywgVHdlZW5MaXRlLCBUaW1lbGluZUxpdGUsIFRpbWVsaW5lTWF4IH0gZnJvbSBcIi4vZ3NhcC1jb3JlLmpzXCI7XG5pbXBvcnQgeyBDU1NQbHVnaW4gfSBmcm9tIFwiLi9DU1NQbHVnaW4uanNcIjtcbnZhciBnc2FwV2l0aENTUyA9IGdzYXAucmVnaXN0ZXJQbHVnaW4oQ1NTUGx1Z2luKSB8fCBnc2FwLFxuICAgIC8vIHRvIHByb3RlY3QgZnJvbSB0cmVlIHNoYWtpbmdcblR3ZWVuTWF4V2l0aENTUyA9IGdzYXBXaXRoQ1NTLmNvcmUuVHdlZW47XG5leHBvcnQgeyBnc2FwV2l0aENTUyBhcyBnc2FwLCBnc2FwV2l0aENTUyBhcyBkZWZhdWx0LCBDU1NQbHVnaW4sIFR3ZWVuTWF4V2l0aENTUyBhcyBUd2Vlbk1heCwgVHdlZW5MaXRlLCBUaW1lbGluZU1heCwgVGltZWxpbmVMaXRlLCBQb3dlcjAsIFBvd2VyMSwgUG93ZXIyLCBQb3dlcjMsIFBvd2VyNCwgTGluZWFyLCBRdWFkLCBDdWJpYywgUXVhcnQsIFF1aW50LCBTdHJvbmcsIEVsYXN0aWMsIEJhY2ssIFN0ZXBwZWRFYXNlLCBCb3VuY2UsIFNpbmUsIEV4cG8sIENpcmMgfTsiLCAiaW1wb3J0IHR5cGUgeyBDaGFyYWN0ZXJGaWxlRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0hBUkFDVEVSX0ZJTEVTOiBDaGFyYWN0ZXJGaWxlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3BpcHBhJyxcbiAgICBmaWxlTnVtYmVyOiAxLFxuICAgIG5hbWU6ICdQaXBwYSBRdWlsbCcsXG4gICAgcm9sZVRpdGxlOiAnUm9vZnRvcCBJbnZlbnRvcicsXG4gICAgc3RvcnlUaXRsZTogJ1RoZSBDbG9ja3dvcmsgR2xpZGVyIENvbnRlc3QnLFxuICAgIHN5bm9wc2lzOiAnQSBzdWRkZW4gZ3VzdCBzbmFwcyBQaXBwYVx1MjAxOXMgd29vZGVuIGdsaWRlciB3aW5nIHR3byBtaW51dGVzIGJlZm9yZSB0aGUgdG93biBzaG93Y2FzZS4nLFxuICAgIHBvcnRyYWl0UGF0aDogJ2Fzc2V0cy9wb3J0cmFpdHMvcGlwcGEucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdBY3QgSSBcdTAwQjcgQXBwcmVudGljZScsXG4gICAgdGltZUxpbWl0U2VjOiA3NSxcbiAgICB0cmFpdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZXNvdXJjZWZ1bCcsXG4gICAgICAgIGxhYmVsOiAnUmVzb3VyY2VmdWwnLFxuICAgICAgICB0YWdsaW5lOiAnU29sdmVzIHByb2JsZW1zIHdpdGggd2hhdGV2ZXIgaXMgb24gaGFuZCcsXG4gICAgICAgIGNvbG9yOiAnIzJjNmU1OCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dlbmVyb3VzJyxcbiAgICAgICAgbGFiZWw6ICdHZW5lcm91cycsXG4gICAgICAgIHRhZ2xpbmU6ICdTaGFyZXMgd2lsbGluZ2x5IHRvIGhlbHAgc29tZW9uZSBlbHNlJyxcbiAgICAgICAgY29sb3I6ICcjOGY0YTIyJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBldmlkZW5jZTogW1xuICAgICAge1xuICAgICAgICBpZDogJ3BpcHBhLTEnLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1BpcHBhIGJlbnQgYSBicm9rZW4gdW1icmVsbGEgc3Bva2UsIHRpZWQgaXQgd2l0aCBoZXIgc2hvZWxhY2UsIGFuZCByZWJ1aWx0IHRoZSBnbGlkZXIgd2luZyBpbiB0d28gbWludXRlcy4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogJ3Jlc291cmNlZnVsJyxcbiAgICAgICAgaGludDogJ1VzaW5nIGV2ZXJ5ZGF5IHNjcmFwcyB0byBmaXggYSBicm9rZW4gd2luZyBwcm92ZXMgc2hlIGlzIFJlc291cmNlZnVsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BpcHBhLTInLFxuICAgICAgICBraW5kOiAnZGlhbG9ndWUnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDSGVyZSwgdGFrZSBteSBsYXN0IHNwYXJlIGJyYXNzIHNwcmluZyFcdTIwMUQgUGlwcGEgY2FsbGVkLCB0b3NzaW5nIHRoZSBwYXJ0IHRvIGEgcml2YWwgd2hvc2Uga2l0ZSBoYWQgc3RhbGxlZC4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogJ2dlbmVyb3VzJyxcbiAgICAgICAgaGludDogJ0dpdmluZyBhd2F5IGhlciBsYXN0IHNwYXJlIHBhcnQgdG8gYSByaXZhbCBzaG93cyBzaGUgaXMgR2VuZXJvdXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGlwcGEtMycsXG4gICAgICAgIGtpbmQ6ICdhY3Rpb24nLFxuICAgICAgICB0ZXh0OiAnUGlwcGEgcHVzaGVkIGhlciBicmFzcyBnb2dnbGVzIHVwIG9udG8gaGVyIGN1cmxzIGFuZCB3YXRjaGVkIHdoaXRlIGNsb3VkcyBkcmlmdCBvdmVyIHRoZSBzcXVhcmUuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6IG51bGwsXG4gICAgICAgIGhpbnQ6ICdUaGF0IGlzIGp1c3QgYSBzZXR0aW5nIGRldGFpbFx1MjAxNGl0IGRvZXMgbm90IHByb3ZlIGVpdGhlciB0cmFpdC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdicmFtJyxcbiAgICBmaWxlTnVtYmVyOiAyLFxuICAgIG5hbWU6ICdCcmFtIEJyYW1ibGUnLFxuICAgIHJvbGVUaXRsZTogJ0xhbnRlcm4gQXBwcmVudGljZScsXG4gICAgc3RvcnlUaXRsZTogJ1RoZSBNaXN0eSBSaXZlciBCcmlkZ2UnLFxuICAgIHN5bm9wc2lzOiAnQXQgZHVzaywgQnJhbSBzcG90cyBhIHN0cmF5IHB1cHB5IHN0cmFuZGVkIG5lYXIgdGhlIHN3YXlpbmcgd29vZGVuIGZvb3RicmlkZ2UuJyxcbiAgICBwb3J0cmFpdFBhdGg6ICdhc3NldHMvcG9ydHJhaXRzL2JyYW0ucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdBY3QgSUkgXHUwMEI3IFJpc2luZyBTdGFyJyxcbiAgICB0aW1lTGltaXRTZWM6IDgwLFxuICAgIHRyYWl0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2ltcHVsc2l2ZScsXG4gICAgICAgIGxhYmVsOiAnSW1wdWxzaXZlJyxcbiAgICAgICAgdGFnbGluZTogJ0FjdHMgcXVpY2tseSB3aXRob3V0IHN0b3BwaW5nIHRvIHRoaW5rJyxcbiAgICAgICAgY29sb3I6ICcjYTEzODJkJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY291cmFnZW91cycsXG4gICAgICAgIGxhYmVsOiAnQ291cmFnZW91cycsXG4gICAgICAgIHRhZ2xpbmU6ICdGYWNlcyBkYW5nZXIgYnJhdmVseSB0byBwcm90ZWN0IG90aGVycycsXG4gICAgICAgIGNvbG9yOiAnIzJkNWM4OCcsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZXZpZGVuY2U6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdicmFtLTEnLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1dpdGhvdXQgcmVhZGluZyB0aGUgd2FybmluZyBzaWduIG9yIHRlc3RpbmcgdGhlIGxvb3NlIHBsYW5rcywgQnJhbSBzcHJpbnRlZCBzdHJhaWdodCBvbnRvIHRoZSBjcmVha2luZyBicmlkZ2UuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdpbXB1bHNpdmUnLFxuICAgICAgICBoaW50OiAnUnVzaGluZyBvbnRvIGEgbG9vc2UgYnJpZGdlIHdpdGhvdXQgY2hlY2tpbmcgZmlyc3Qgc2hvd3MgaGUgaXMgSW1wdWxzaXZlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JyYW0tMicsXG4gICAgICAgIGtpbmQ6ICdkaWFsb2d1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNTdGF5IGJlaGluZCBteSBsYW50ZXJuIVx1MjAxRCBCcmFtIHNob3V0ZWQsIHN0ZXBwaW5nIGludG8gdGhlIGhvd2xpbmcgd2luZCB0byBndWlkZSB0aGUgZnJpZ2h0ZW5lZCBwdXBweSBob21lLicsXG4gICAgICAgIG1hdGNoZXNUcmFpdElkOiAnY291cmFnZW91cycsXG4gICAgICAgIGhpbnQ6ICdCcmF2aW5nIHRoZSBob3dsaW5nIHN0b3JtIHRvIHByb3RlY3QgYSBmcmlnaHRlbmVkIHB1cHB5IHByb3ZlcyBoZSBpcyBDb3VyYWdlb3VzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2JyYW0tMycsXG4gICAgICAgIGtpbmQ6ICdhY3Rpb24nLFxuICAgICAgICB0ZXh0OiAnQnJhbSByb2xsZWQgaGlzIHBhcmNobWVudCBtYXAgbmVhdGx5IGFuZCB0dWNrZWQgaXQgYmVzaWRlIGhpcyBvY2hyZSB3b29sIHNjYXJmLicsXG4gICAgICAgIG1hdGNoZXNUcmFpdElkOiBudWxsLFxuICAgICAgICBoaW50OiAnUGFja2luZyBhIG1hcCBpcyBhbiBvcmRpbmFyeSBoYWJpdCwgbm90IHByb29mIG9mIGEgYm9sZCBjaGFyYWN0ZXIgdHJhaXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYnJhbS00JyxcbiAgICAgICAga2luZDogJ2RpYWxvZ3VlJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ1RoaXMgbGFudGVybiBvaWwgc21lbGxzIGxpa2Ugd2FybSBwaW5lIG5lZWRsZXMsXHUyMDFEIEJyYW0gcmVtYXJrZWQgYXMgdHdpbGlnaHQgc2V0dGxlZC4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogbnVsbCxcbiAgICAgICAgaGludDogJ0NvbW1lbnRpbmcgb24gYSBzbWVsbCBpcyBqdXN0IHNlbnNvcnkgZGVzY3JpcHRpb24sIG5vdCB0cmFpdCBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtaXJhJyxcbiAgICBmaWxlTnVtYmVyOiAzLFxuICAgIG5hbWU6ICdNaXJhIFRpZGVjYWxsZXInLFxuICAgIHJvbGVUaXRsZTogJ0hhcmJvciBDb3VyaWVyJyxcbiAgICBzdG9yeVRpdGxlOiAnU3Rvcm0gYXQgUGViYmxlIFBpZXInLFxuICAgIHN5bm9wc2lzOiAnU2lkZXdheXMgcmFpbiBwZWx0cyB0aGUgc3RvbmUgZG9ja3Mgd2hpbGUgTWlyYSBmaW5pc2hlcyBoZXIgZXZlbmluZyBwYXJjZWwgcm91dGUuJyxcbiAgICBwb3J0cmFpdFBhdGg6ICdhc3NldHMvcG9ydHJhaXRzL21pcmEucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdBY3QgSUlJIFx1MDBCNyBGZWF0dXJlZCBMZWFkJyxcbiAgICB0aW1lTGltaXRTZWM6IDk1LFxuICAgIHRyYWl0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2VtcGF0aGV0aWMnLFxuICAgICAgICBsYWJlbDogJ0VtcGF0aGV0aWMnLFxuICAgICAgICB0YWdsaW5lOiAnTm90aWNlcyBhbmQgY2FyZXMgZGVlcGx5IGFib3V0IG90aGVyc1x1MjAxOSBmZWVsaW5ncycsXG4gICAgICAgIGNvbG9yOiAnIzdkM2Y3NScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhdXRpb3VzJyxcbiAgICAgICAgbGFiZWw6ICdDYXV0aW91cycsXG4gICAgICAgIHRhZ2xpbmU6ICdDaGVja3MgY2FyZWZ1bGx5IHRvIGF2b2lkIHVubmVjZXNzYXJ5IGRhbmdlcicsXG4gICAgICAgIGNvbG9yOiAnIzJjNmU1OCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2RldGVybWluZWQnLFxuICAgICAgICBsYWJlbDogJ0RldGVybWluZWQnLFxuICAgICAgICB0YWdsaW5lOiAnS2VlcHMgZ29pbmcgZXZlbiB3aGVuIHRoaW5ncyBnZXQgdG91Z2gnLFxuICAgICAgICBjb2xvcjogJyM4ZjRhMjInLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGV2aWRlbmNlOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWlyYS0xJyxcbiAgICAgICAga2luZDogJ2FjdGlvbicsXG4gICAgICAgIHRleHQ6ICdTZWVpbmcgYSBzaGl2ZXJpbmcgaGVkZ2Vob2cgdW5kZXIgYSBjcmF0ZSwgTWlyYSB3cmFwcGVkIGl0IGluIGhlciBvd24gZHJ5IGJsYW5rZXQgYW5kIGh1bW1lZCBzb2Z0bHkgdG8gY2FsbSBpdC4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogJ2VtcGF0aGV0aWMnLFxuICAgICAgICBoaW50OiAnQ29tZm9ydGluZyBhbmQgd2FybWluZyBhIHNoaXZlcmluZyBjcmVhdHVyZSBwcm92ZXMgTWlyYSBpcyBFbXBhdGhldGljIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21pcmEtMicsXG4gICAgICAgIGtpbmQ6ICdkaWFsb2d1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNMZXRcdTIwMTlzIHRlc3QgdGhlIHNsaWNrIHN0b25lcyB3aXRoIG91ciBib290cyBmaXJzdCxcdTIwMUQgTWlyYSB3YXJuZWQuIFx1MjAxQ09uZSBoYXN0eSBzdGVwIGNvdWxkIHNlbmQgdXMgaW50byB0aGUgdGlkZS5cdTIwMUQnLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogJ2NhdXRpb3VzJyxcbiAgICAgICAgaGludDogJ1Rlc3Rpbmcgc2xpcHBlcnkgcm9ja3MgYmVmb3JlIHN0ZXBwaW5nIHNob3dzIHNoZSBpcyBDYXV0aW91cyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtaXJhLTMnLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ0V2ZW4gYXMgY29sZCBndXN0cyBzb2FrZWQgaGVyIGNvYXQsIE1pcmEgZ3JpcHBlZCBoZXIgd2lja2VyIGJhc2tldCB0aWdodGVyIGFuZCBtYXJjaGVkIG9uIHRvIHRoZSBsaWdodGhvdXNlIGRvb3IuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdkZXRlcm1pbmVkJyxcbiAgICAgICAgaGludDogJ1JlZnVzaW5nIHRvIHF1aXQgaW4gYSBzdG9ybSBzaG93cyBNaXJhIGlzIERldGVybWluZWQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWlyYS00JyxcbiAgICAgICAga2luZDogJ2FjdGlvbicsXG4gICAgICAgIHRleHQ6ICdNaXJhIGNvdW50ZWQgdGhyZWUgaGFyYm9yIHNlYWd1bGxzIHBlcmNoZWQgaW4gYSByb3cgYXRvcCB0aGUgcmVkIGJyYXNzIGJlbGwuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6IG51bGwsXG4gICAgICAgIGhpbnQ6ICdDb3VudGluZyBzZWFndWxscyBpcyBiYWNrZ3JvdW5kIGZsYXZvclx1MjAxNGxvb2sgZm9yIGFjdGlvbnMgdGhhdCByZXZlYWwgaGVyIHRyYWl0cy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvdHRvJyxcbiAgICBmaWxlTnVtYmVyOiA0LFxuICAgIG5hbWU6ICdPdHRvIEdlYXJoYXJ0JyxcbiAgICByb2xlVGl0bGU6ICdDbG9ja3Rvd2VyIEFwcHJlbnRpY2UnLFxuICAgIHN0b3J5VGl0bGU6ICdUaGUgU2lsZW50IE5vb24gQ2hpbWUnLFxuICAgIHN5bm9wc2lzOiAnVGhlIGdyYW5kIHRvd24gY2xvY2sgc3RvcHMgcmluZ2luZyBhdCBub29uLCBhbmQgZXZlcnlvbmUgYXNzdW1lcyB0aGUgbWFpbnNwcmluZyBicm9rZS4nLFxuICAgIHBvcnRyYWl0UGF0aDogJ2Fzc2V0cy9wb3J0cmFpdHMvb3R0by5wbmcnLFxuICAgIGRpZmZpY3VsdHlMYWJlbDogJ0FjdCBJViBcdTAwQjcgSGVhZGxpbmVyJyxcbiAgICB0aW1lTGltaXRTZWM6IDEwMCxcbiAgICB0cmFpdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvYnNlcnZhbnQnLFxuICAgICAgICBsYWJlbDogJ09ic2VydmFudCcsXG4gICAgICAgIHRhZ2xpbmU6ICdTcG90cyB0aW55IGRldGFpbHMgb3RoZXJzIG92ZXJsb29rJyxcbiAgICAgICAgY29sb3I6ICcjMmQ1Yzg4JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGF0aWVudCcsXG4gICAgICAgIGxhYmVsOiAnUGF0aWVudCcsXG4gICAgICAgIHRhZ2xpbmU6ICdTdGF5cyBjYWxtIGFuZCBzdGVhZHkgd2l0aG91dCBydXNoaW5nJyxcbiAgICAgICAgY29sb3I6ICcjMmM2ZTU4JyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaHVtYmxlJyxcbiAgICAgICAgbGFiZWw6ICdIdW1ibGUnLFxuICAgICAgICB0YWdsaW5lOiAnU2hhcmVzIGNyZWRpdCBpbnN0ZWFkIG9mIGJyYWdnaW5nJyxcbiAgICAgICAgY29sb3I6ICcjN2QzZjc1JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBldmlkZW5jZTogW1xuICAgICAge1xuICAgICAgICBpZDogJ290dG8tMScsXG4gICAgICAgIGtpbmQ6ICdhY3Rpb24nLFxuICAgICAgICB0ZXh0OiAnUGVlcmluZyB0aHJvdWdoIGhpcyBtYWduaWZ5aW5nIGdsYXNzLCBPdHRvIHNwb3R0ZWQgYSBzaW5nbGUgc2lsdmVyIHRocmVhZCBqYW1tZWQgaW5zaWRlIHRoZSB0aGlyZCBnZWFyIHRvb3RoLicsXG4gICAgICAgIG1hdGNoZXNUcmFpdElkOiAnb2JzZXJ2YW50JyxcbiAgICAgICAgaGludDogJ05vdGljaW5nIGEgdGlueSB0aHJlYWQgZXZlcnlvbmUgZWxzZSBtaXNzZWQgcHJvdmVzIE90dG8gaXMgT2JzZXJ2YW50IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ290dG8tMicsXG4gICAgICAgIGtpbmQ6ICdkaWFsb2d1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNObyBuZWVkIHRvIGh1cnJ5LFx1MjAxRCBPdHRvIG11cm11cmVkLCBjYWxtbHkgdGVzdGluZyBlYWNoIGJyYXNzIHBpbiBvbmUgYnkgb25lIGZvciBoYWxmIGFuIGhvdXIgdW50aWwgdGhlIGNoaW1lIGNsaWNrZWQuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdwYXRpZW50JyxcbiAgICAgICAgaGludDogJ1dvcmtpbmcgc3RlYWRpbHkgZm9yIGhhbGYgYW4gaG91ciB3aXRob3V0IHJ1c2hpbmcgc2hvd3MgaGUgaXMgUGF0aWVudCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvdHRvLTMnLFxuICAgICAgICBraW5kOiAnZGlhbG9ndWUnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDSSBvbmx5IHNhdyBpdCBiZWNhdXNlIHRoZSBiYWtlciBvcGVuZWQgdGhlIGhpZ2ggd2luZG93IGZvciBsaWdodCxcdTIwMUQgT3R0byBzbWlsZWQsIHNoYXJpbmcgdGhlIGFwcGxhdXNlIHdpdGggZXZlcnlvbmUuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdodW1ibGUnLFxuICAgICAgICBoaW50OiAnR2l2aW5nIGNyZWRpdCB0byBvdGhlcnMgaW5zdGVhZCBvZiBib2FzdGluZyBzaG93cyBPdHRvIGlzIEh1bWJsZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvdHRvLTQnLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ090dG8gcG9saXNoZWQgaGlzIHJvdW5kIGJyYXNzIHNwZWN0YWNsZXMgb24gaGlzIHR3ZWVkIHNsZWV2ZSBiZWZvcmUgc2l0dGluZyBkb3duIHRvIHRlYS4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogbnVsbCxcbiAgICAgICAgaGludDogJ0NsZWFuaW5nIGdsYXNzZXMgaXMgYW4gZXZlcnlkYXkgbW90aW9uLCBub3QgZXZpZGVuY2UgZm9yIGFueSBiYWRnZSBoZXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ290dG8tNScsXG4gICAgICAgIGtpbmQ6ICdhY3Rpb24nLFxuICAgICAgICB0ZXh0OiAnVGhlIHRhbGwgb2FrIGRvb3JzIG9mIHRoZSBiZWxmcnkgY3JlYWtlZCBzbGlnaHRseSB3aGVuZXZlciB0aGUgbm9vbiBicmVlemUgYmxldy4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogbnVsbCxcbiAgICAgICAgaGludDogJ1RoYXQgZGVzY3JpYmVzIHRoZSBidWlsZGluZywgbm90IE90dG9cdTIwMTlzIG93biBhY3Rpb25zIG9yIHdvcmRzIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3phcmEnLFxuICAgIGZpbGVOdW1iZXI6IDUsXG4gICAgbmFtZTogJ1phcmEgU3RhcmxpbmcnLFxuICAgIHJvbGVUaXRsZTogJ0JhY2tzdGFnZSBTdGFnZWhhbmQnLFxuICAgIHN0b3J5VGl0bGU6ICdPcGVuaW5nIE5pZ2h0IEN1cnRhaW4nLFxuICAgIHN5bm9wc2lzOiAnVGVuIHNlY29uZHMgYmVmb3JlIGN1cnRhaW4gcmlzZSwgdGhlIHBhaW50ZWQgbW9vbiBiYWNrZHJvcCBqYW1zIGhhbGZ3YXkgdXAgdGhlIHJhZnRlcnMuJyxcbiAgICBwb3J0cmFpdFBhdGg6ICdhc3NldHMvcG9ydHJhaXRzL3phcmEucG5nJyxcbiAgICBkaWZmaWN1bHR5TGFiZWw6ICdBY3QgViBcdTAwQjcgR3JhbmQgRmluYWxlJyxcbiAgICB0aW1lTGltaXRTZWM6IDEwNSxcbiAgICB0cmFpdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdHViYm9ybicsXG4gICAgICAgIGxhYmVsOiAnU3R1YmJvcm4nLFxuICAgICAgICB0YWdsaW5lOiAnUmVmdXNlcyB0byBiYWNrIGRvd24gb3IgY2hhbmdlIGNvdXJzZScsXG4gICAgICAgIGNvbG9yOiAnI2ExMzgyZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Jlc291cmNlZnVsJyxcbiAgICAgICAgbGFiZWw6ICdSZXNvdXJjZWZ1bCcsXG4gICAgICAgIHRhZ2xpbmU6ICdJbnZlbnRzIGNsZXZlciBmaXhlcyB1c2luZyBuZWFyYnkgdG9vbHMnLFxuICAgICAgICBjb2xvcjogJyMyYzZlNTgnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdlbmNvdXJhZ2luZycsXG4gICAgICAgIGxhYmVsOiAnRW5jb3VyYWdpbmcnLFxuICAgICAgICB0YWdsaW5lOiAnTGlmdHMgb3RoZXJzXHUyMDE5IGNvbmZpZGVuY2Ugd2l0aCB3YXJtIHN1cHBvcnQnLFxuICAgICAgICBjb2xvcjogJyM4ZjRhMjInLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGV2aWRlbmNlOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnemFyYS0xJyxcbiAgICAgICAga2luZDogJ2RpYWxvZ3VlJyxcbiAgICAgICAgdGV4dDogJ1x1MjAxQ0kgZG9uXHUyMDE5dCBjYXJlIGlmIHRoZSBwdWxsZXkgaXMgamFtbWVkXHUyMDE0d2UgYXJlIE5PVCBjYW5jZWxpbmcgdG9uaWdodFx1MjAxOXMgc2hvdyFcdTIwMUQgWmFyYSBpbnNpc3RlZCwgcGxhbnRpbmcgaGVyIGJvb3RzIGJ5IHRoZSByb3Blcy4nLFxuICAgICAgICBtYXRjaGVzVHJhaXRJZDogJ3N0dWJib3JuJyxcbiAgICAgICAgaGludDogJ1JlZnVzaW5nIHRvIGJ1ZGdlIG9yIGNhbmNlbCBkZXNwaXRlIHRoZSBqYW0gc2hvd3MgWmFyYSBpcyBTdHViYm9ybiEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd6YXJhLTInLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ0dyYWJiaW5nIGEgd29vZGVuIGJyb29tc3RpY2sgYW5kIGEgc3BhcmUgc2FuZGJhZywgWmFyYSByaWdnZWQgYSBtYWtlc2hpZnQgbGV2ZXIgdG8gbGlmdCB0aGUgc3R1Y2sgbW9vbiBzbW9vdGggYW5kIGhpZ2guJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdyZXNvdXJjZWZ1bCcsXG4gICAgICAgIGhpbnQ6ICdUdXJuaW5nIGEgYnJvb21zdGljayBhbmQgc2FuZGJhZyBpbnRvIGEgd29ya2luZyBsZXZlciBwcm92ZXMgc2hlIGlzIFJlc291cmNlZnVsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3phcmEtMycsXG4gICAgICAgIGtpbmQ6ICdkaWFsb2d1ZScsXG4gICAgICAgIHRleHQ6ICdcdTIwMUNZb3Uga25vdyBldmVyeSBzaW5nbGUgbGluZVx1MjAxNHRha2UgYSBkZWVwIGJyZWF0aCBhbmQgZ28gc2hpbmUhXHUyMDFEIFphcmEgY2hlZXJlZCwgZ2l2aW5nIHRoZSBuZXJ2b3VzIGxlYWQgYWN0b3IgYSB0aHVtYnMtdXAuJyxcbiAgICAgICAgbWF0Y2hlc1RyYWl0SWQ6ICdlbmNvdXJhZ2luZycsXG4gICAgICAgIGhpbnQ6ICdDaGVlcmluZyB1cCBhIG5lcnZvdXMgYWN0b3IgcmlnaHQgYmVmb3JlIHNob3d0aW1lIHNob3dzIHNoZSBpcyBFbmNvdXJhZ2luZyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd6YXJhLTQnLFxuICAgICAgICBraW5kOiAnYWN0aW9uJyxcbiAgICAgICAgdGV4dDogJ1phcmEgY29pbGVkIHR3ZW50eSBmZWV0IG9mIGhlbXAgc3RhZ2Ugcm9wZSBiZXNpZGUgdGhlIGJ1cmd1bmR5IHZlbHZldCBjdXJ0YWluIHdpbmdzLicsXG4gICAgICAgIG1hdGNoZXNUcmFpdElkOiBudWxsLFxuICAgICAgICBoaW50OiAnQ29pbGluZyByb3BlIGlzIHJvdXRpbmUgc3RhZ2Ugd29ya1x1MjAxNGl0IGRvZXNuXHUyMDE5dCBtYXRjaCBhbnkgb2YgdGhlIHRocmVlIGJhZGdlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd6YXJhLTUnLFxuICAgICAgICBraW5kOiAnZGlhbG9ndWUnLFxuICAgICAgICB0ZXh0OiAnXHUyMDFDVGhlIGJyYXNzIGZvb3RsaWdodHMgbG9vayBleHRyYSBicmlnaHQgZnJvbSB0aGUgY2F0d2FsayB0b25pZ2h0LFx1MjAxRCBaYXJhIG5vdGVkLicsXG4gICAgICAgIG1hdGNoZXNUcmFpdElkOiBudWxsLFxuICAgICAgICBoaW50OiAnVGhhdCBpcyBqdXN0IGEgY29tbWVudCBhYm91dCB0aGUgdGhlYXRlciBsaWdodHMsIG5vdCB0cmFpdCBldmlkZW5jZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3BhcGVyX3J1c3RsZSdcbiAgfCAncHVzaHBpbl9zbmFwJ1xuICB8ICd3cm9uZ19idXp6J1xuICB8ICdjbG9ja190aWNrJ1xuICB8ICdiZWxsX2NoaW1lJ1xuICB8ICdzdGFtcF90aHVkJ1xuICB8ICdhcHBsYXVzZSc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JhY2tzdGFnZV9iZ20ubXAzJyxcbiAgcGFwZXJfcnVzdGxlOiAnYXNzZXRzL2F1ZGlvL3BhcGVyX3J1c3RsZS53YXYnLFxuICBwdXNocGluX3NuYXA6ICdhc3NldHMvYXVkaW8vcHVzaHBpbl9zbmFwLndhdicsXG4gIHdyb25nX2J1eno6ICdhc3NldHMvYXVkaW8vd3JvbmdfYnV6ei53YXYnLFxuICBjbG9ja190aWNrOiAnYXNzZXRzL2F1ZGlvL2Nsb2NrX3RpY2sud2F2JyxcbiAgYmVsbF9jaGltZTogJ2Fzc2V0cy9hdWRpby9iZWxsX2NoaW1lLndhdicsXG4gIHN0YW1wX3RodWQ6ICdhc3NldHMvYXVkaW8vc3RhbXBfdGh1ZC53YXYnLFxuICBhcHBsYXVzZTogJ2Fzc2V0cy9hdWRpby9hcHBsYXVzZS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEJhY2tzdGFnZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjg1LFxuICAgICAgbXV0ZWQ6IGluaXRpYWxNdXRlZCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYmFja3N0YWdlX3RyYWl0X2Rlc2tfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGRlY29kZSBtYXkgZmFpbCBpbiBoZWFkbGVzcyBicm93c2VycyB3aXRob3V0IGF1ZGlvIG91dHB1dDsgZmFpbCBncmFjZWZ1bGx5LlxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdm9pZCB0aGlzLnByZWxvYWQoKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC44NSwgaml0dGVyID0gMC4wNCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlciB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChtdXRlZCk7XG4gIH1cbn1cbiIsICJpbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29uZmV0dGlQaWVjZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIHZyb3Q6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya2xlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuY29uc3QgQ09ORkVUVElfQ09MT1JTID0gWycjZjRjNDRlJywgJyMzOGExNjknLCAnI2UwNWE0NycsICcjZmZmOGU4JywgJyM0YWEzZGYnLCAnI2Q5NzczNiddO1xuXG5leHBvcnQgY2xhc3MgRGVza0NhbnZhc0Z4IHtcbiAgcHJpdmF0ZSBiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgYmdDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBmeENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgZnhDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBiZ0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBiZ0xvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBkdXN0OiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgY29uZmV0dGk6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGJnQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5iZ0NhbnZhcyA9IGJnQ2FudmFzO1xuICAgIHRoaXMuZnhDYW52YXMgPSBmeENhbnZhcztcbiAgICBjb25zdCBiZ0N0eCA9IGJnQ2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgY29uc3QgZnhDdHggPSBmeENhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghYmdDdHggfHwgIWZ4Q3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBpbml0aWFsaXplIDJEIGRlc2sgY2FudmFzIGNvbnRleHRzJyk7XG4gICAgfVxuICAgIHRoaXMuYmdDdHggPSBiZ0N0eDtcbiAgICB0aGlzLmZ4Q3R4ID0gZnhDdHg7XG5cbiAgICB0aGlzLmJnSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5iZ0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmJnTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuYmdJbWcuc3JjID0gJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXNrX2JnLnBuZyc7XG5cbiAgICB0aGlzLmluaXREdXN0KCk7XG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5yZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLmR1c3QgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdC5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgcjogMS4yICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgdng6IDAuMDA0ICsgTWF0aC5yYW5kb20oKSAqIDAuMDA4LFxuICAgICAgICB2eTogLTAuMDAzICsgTWF0aC5yYW5kb20oKSAqIDAuMDA2LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjIyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLmhlaWdodCA9IE1hdGgubWF4KDI0MCwgd2luZG93LmlubmVySGVpZ2h0KTtcblxuICAgIGZvciAoY29uc3QgW2NhbnZhcywgY3R4XSBvZiBbXG4gICAgICBbdGhpcy5iZ0NhbnZhcywgdGhpcy5iZ0N0eF0sXG4gICAgICBbdGhpcy5meENhbnZhcywgdGhpcy5meEN0eF0sXG4gICAgXSBhcyBjb25zdCkge1xuICAgICAgY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih0aGlzLndpZHRoICogdGhpcy5kcHIpO1xuICAgICAgY2FudmFzLmhlaWdodCA9IE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcik7XG4gICAgICBjYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLndpZHRofXB4YDtcbiAgICAgIGNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLmhlaWdodH1weGA7XG4gICAgICBjdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGJ1cnN0U3BhcmtsZXMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIsIGNvbG9yID0gJyNmN2QxNmMnLCBjb3VudCA9IDIwKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA4MCArIE1hdGgucmFuZG9tKCkgKiAxNTA7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICB4OiBjbGllbnRYLFxuICAgICAgICB5OiBjbGllbnRZLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgc2l6ZTogMy41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyNmZmY2ZDYnIDogY29sb3IsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDggKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGJ1cnN0Q29uZmV0dGkob3JpZ2luWD86IG51bWJlciwgb3JpZ2luWT86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gb3JpZ2luWCA/PyB0aGlzLndpZHRoICogMC40NTtcbiAgICBjb25zdCBjeSA9IG9yaWdpblkgPz8gdGhpcy5oZWlnaHQgKiAwLjQ1O1xuICAgIHRoaXMudHJpZ2dlclNoYWtlKDAuMywgNik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5NTsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IC1NYXRoLlBJICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogTWF0aC5QSSAqIDEuNDU7XG4gICAgICBjb25zdCBzcGVlZCA9IDIwMCArIE1hdGgucmFuZG9tKCkgKiA0MjA7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDEwMCxcbiAgICAgICAgdzogOCArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBoOiA1ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMSxcbiAgICAgICAgY29sb3I6IENPTkZFVFRJX0NPTE9SU1tpICUgQ09ORkVUVElfQ09MT1JTLmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuOSArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclNoYWtlKGR1cmF0aW9uID0gMC4yLCBpbnRlbnNpdHkgPSA1KTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgodGhpcy5zaGFrZVRpbWVyLCBkdXJhdGlvbik7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IE1hdGgubWF4KHRoaXMuc2hha2VJbnRlbnNpdHksIGludGVuc2l0eSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWUgKz0gY2xhbXBlZDtcblxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBjbGFtcGVkKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0KSB7XG4gICAgICBtLnggPSAobS54ICsgbS52eCAqIGNsYW1wZWQpICUgMTtcbiAgICAgIG0ueSA9IChtLnkgKyBtLnZ5ICogY2xhbXBlZCArIDEpICUgMTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmxpZmUgKz0gY2xhbXBlZDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogY2xhbXBlZDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZDtcbiAgICAgIHMudnggKj0gTWF0aC5wb3coMC4wOCwgY2xhbXBlZCk7XG4gICAgICBzLnZ5ICo9IE1hdGgucG93KDAuMDgsIGNsYW1wZWQpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvbmZldHRpLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jb25mZXR0aVtpXTtcbiAgICAgIGMubGlmZSArPSBjbGFtcGVkO1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYy54ICs9IGMudnggKiBjbGFtcGVkO1xuICAgICAgYy55ICs9IGMudnkgKiBjbGFtcGVkO1xuICAgICAgYy52eSArPSA0NjAgKiBjbGFtcGVkO1xuICAgICAgYy52eCAqPSBNYXRoLnBvdygwLjQ1LCBjbGFtcGVkKTtcbiAgICAgIGMucm90ICs9IGMudnJvdCAqIGNsYW1wZWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlckJhY2tkcm9wKCk7XG4gICAgdGhpcy5yZW5kZXJGb3JlZ3JvdW5kRngoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5iZ0N0eDtcbiAgICBjb25zdCB3ID0gdGhpcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5oZWlnaHQ7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBtYWcgPSB0aGlzLnNoYWtlSW50ZW5zaXR5ICogKHRoaXMuc2hha2VUaW1lciAvIDAuMyk7XG4gICAgICBjdHgudHJhbnNsYXRlKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyAqIDIsIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIG1hZyAqIDIpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJnTG9hZGVkICYmIHRoaXMuYmdJbWcubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgY29uc3QgaW1nUmF0aW8gPSB0aGlzLmJnSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuYmdJbWcubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdSYXRpbyA9IHcgLyBoO1xuICAgICAgbGV0IGRyYXdXID0gdztcbiAgICAgIGxldCBkcmF3SCA9IGg7XG4gICAgICBsZXQgb2Zmc2V0WCA9IDA7XG4gICAgICBsZXQgb2Zmc2V0WSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZHJhd0ggPSB3IC8gaW1nUmF0aW87XG4gICAgICAgIG9mZnNldFkgPSAoaCAtIGRyYXdIKSAqIDAuNTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRyYXdXID0gaCAqIGltZ1JhdGlvO1xuICAgICAgICBvZmZzZXRYID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWcsIG9mZnNldFgsIG9mZnNldFksIGRyYXdXLCBkcmF3SCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGZhbGxiYWNrID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjIsIGggKiAwLjE1LCA0MCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjg1KTtcbiAgICAgIGZhbGxiYWNrLmFkZENvbG9yU3RvcCgwLCAnIzhkNTczMCcpO1xuICAgICAgZmFsbGJhY2suYWRkQ29sb3JTdG9wKDAuNTUsICcjNTkzMTE4Jyk7XG4gICAgICBmYWxsYmFjay5hZGRDb2xvclN0b3AoMSwgJyMyYjE2MGEnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmYWxsYmFjaztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IGJyZWF0aGluZyBnb2xkZW4gZGVzayBsYW1wIGxpZ2h0IHBvb2wgZnJvbSB0b3AtbGVmdFxuICAgIGNvbnN0IHB1bHNlID0gMC45NCArIE1hdGguc2luKHRoaXMudGltZSAqIDEuNCkgKiAwLjA2O1xuICAgIGNvbnN0IGxhbXBHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdyAqIDAuMTQsXG4gICAgICBoICogMC4wOCxcbiAgICAgIDIwLFxuICAgICAgdyAqIDAuMjUsXG4gICAgICBoICogMC4yMixcbiAgICAgIE1hdGgubWF4KHcsIGgpICogMC43MiAqIHB1bHNlLFxuICAgICk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjI0LCAxNTAsIDAuMjIpJyk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICdyZ2JhKDI1NSwgMTk1LCAxMTAsIDAuMDgpJyk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1LCAxMCwgNCwgMC4yOCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbGFtcEdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRmxvYXRpbmcgd2FybSBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4odGhpcy50aW1lICogMS44ICsgbS5waGFzZSk7XG4gICAgICBjb25zdCBweCA9IG0ueCAqIHc7XG4gICAgICBjb25zdCBweSA9IG0ueSAqIGg7XG4gICAgICBjb25zdCBsYW1wQm9vc3QgPSBNYXRoLm1heCgwLjI1LCAxIC0gKHB4IC8gdykgKiAwLjY1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDIzOCwgMTkwLCAke20uYWxwaGEgKiB0d2lua2xlICogbGFtcEJvb3N0fSlgO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGb3JlZ3JvdW5kRngoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5meEN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFBpbi1sb2NrIHNwYXJrbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtsZXMpIHtcbiAgICAgIGNvbnN0IHQgPSAxIC0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHQpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShzLngsIHMueSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHIgPSBzLnNpemUgKiAoMC40ICsgMC42ICogdCk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykge1xuICAgICAgICBjb25zdCByYWQgPSBrICUgMiA9PT0gMCA/IHIgOiByICogMC4zNTtcbiAgICAgICAgY29uc3QgYW5nID0gKGsgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICAgIGlmIChrID09PSAwKSBjdHgubW92ZVRvKE1hdGguY29zKGFuZykgKiByYWQsIE1hdGguc2luKGFuZykgKiByYWQpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8oTWF0aC5jb3MoYW5nKSAqIHJhZCwgTWF0aC5zaW4oYW5nKSAqIHJhZCk7XG4gICAgICB9XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBjb25mZXR0aSBidXJzdCBvbiB0b3Agb2YgcG9ydGZvbGlvICYgc3RhbXBcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb25mZXR0aSkge1xuICAgICAgY29uc3QgZmFkZSA9IE1hdGgubWluKDEsIChjLm1heExpZmUgLSBjLmxpZmUpIC8gMC40NSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgZmFkZSk7XG4gICAgICBjdHgudHJhbnNsYXRlKGMueCwgYy55KTtcbiAgICAgIGN0eC5yb3RhdGUoYy5yb3QpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGMuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLWMudyAqIDAuNSwgLWMuaCAqIDAuNSwgYy53LCBjLmgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEZpbGVSZWNvcmQsIExldHRlckdyYWRlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ0hBUkFDVEVSX0ZJTEVTIH0gZnJvbSAnLi9kYXRhL2ZpbGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnYmFja3N0YWdlX3RyYWl0X2Rlc2tfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZENvdW50OiAxLFxuICByZWNvcmRzOiB7fSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVSZWNvcmQocmF3OiB1bmtub3duKTogRmlsZVJlY29yZCB7XG4gIGNvbnN0IG9iaiA9IHJhdyAmJiB0eXBlb2YgcmF3ID09PSAnb2JqZWN0JyA/IChyYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIDoge307XG4gIGNvbnN0IGdyYWRlID0gb2JqLmJlc3RHcmFkZSA9PT0gJ1MnIHx8IG9iai5iZXN0R3JhZGUgPT09ICdBJyB8fCBvYmouYmVzdEdyYWRlID09PSAnQidcbiAgICA/IChvYmouYmVzdEdyYWRlIGFzIExldHRlckdyYWRlKVxuICAgIDogbnVsbDtcbiAgcmV0dXJuIHtcbiAgICBjb21wbGV0ZWQ6IEJvb2xlYW4ob2JqLmNvbXBsZXRlZCksXG4gICAgYmVzdFN0YXJzOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTdGFycykgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBOdW1iZXIob2JqLmJlc3RTdGFycykpKSA6IDAsXG4gICAgYmVzdEdyYWRlOiBncmFkZSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdFNjb3JlKSkgOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PihTVE9SQUdFX0tFWSwgREVGQVVMVF9TQVZFKTtcbiAgY29uc3QgcmVjb3JkczogUmVjb3JkPHN0cmluZywgRmlsZVJlY29yZD4gPSB7fTtcbiAgaWYgKHJhdz8ucmVjb3JkcyAmJiB0eXBlb2YgcmF3LnJlY29yZHMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBmaWxlIG9mIENIQVJBQ1RFUl9GSUxFUykge1xuICAgICAgaWYgKHJhdy5yZWNvcmRzW2ZpbGUuaWRdKSB7XG4gICAgICAgIHJlY29yZHNbZmlsZS5pZF0gPSBzYW5pdGl6ZVJlY29yZChyYXcucmVjb3Jkc1tmaWxlLmlkXSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGNvbnN0IHVubG9ja2VkQ291bnQgPSBOdW1iZXIuaXNGaW5pdGUocmF3Py51bmxvY2tlZENvdW50KVxuICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oQ0hBUkFDVEVSX0ZJTEVTLmxlbmd0aCwgTnVtYmVyKHJhdy51bmxvY2tlZENvdW50KSkpXG4gICAgOiAxO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRDb3VudCxcbiAgICByZWNvcmRzLFxuICAgIG11dGVkOiBCb29sZWFuKHJhdz8ubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+IGdldFNuYXBzaG90KCksIHtcbiAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICBrZXk6IFNUT1JBR0VfS0VZLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgZ3NhcCBmcm9tICdnc2FwJztcbmltcG9ydCB7IENIQVJBQ1RFUl9GSUxFUyB9IGZyb20gJy4vZGF0YS9maWxlcyc7XG5pbXBvcnQgeyBCYWNrc3RhZ2VBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgRGVza0NhbnZhc0Z4IH0gZnJvbSAnLi9jYW52YXNGeCc7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIERFRkFVTFRfU0FWRSwgbG9hZFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVSb3VuZFJlc3VsdCxcbiAgQ2hhcmFjdGVyRmlsZURlZixcbiAgRXZpZGVuY2VDYXJkRGVmLFxuICBHYW1lSGFuZGxlLFxuICBMZXR0ZXJHcmFkZSxcbiAgUHVibGljR2FtZVN0YXRlLFxuICBTYXZlRGF0YSxcbiAgU2NyZWVuU3RhdGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBXUk9OR19USU1FX1BFTkFMVFkgPSA4O1xuY29uc3QgTE9XX1RJTUVfVEhSRVNIT0xEID0gMTU7XG5jb25zdCBNQVhfTElWRVNfRElTUExBWSA9IDM7XG5cbmZ1bmN0aW9uIHNodWZmbGVDYXJkcyhjYXJkczogRXZpZGVuY2VDYXJkRGVmW10sIHNlZWQ6IG51bWJlcik6IEV2aWRlbmNlQ2FyZERlZltdIHtcbiAgY29uc3QgYXJyID0gWy4uLmNhcmRzXTtcbiAgbGV0IHMgPSBzZWVkIHx8IDE7XG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICBjb25zdCBqID0gcyAlIChpICsgMSk7XG4gICAgY29uc3QgdG1wID0gYXJyW2ldO1xuICAgIGFycltpXSA9IGFycltqXTtcbiAgICBhcnJbal0gPSB0bXA7XG4gIH1cbiAgcmV0dXJuIGFycjtcbn1cblxuZnVuY3Rpb24gZm9ybWF0Q2xvY2soc2VjOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNlYykpO1xuICBjb25zdCBtID0gTWF0aC5mbG9vcihjbGFtcGVkIC8gNjApO1xuICBjb25zdCBzID0gY2xhbXBlZCAlIDYwO1xuICByZXR1cm4gYCR7bX06JHtzIDwgMTAgPyAnMCcgOiAnJ30ke3N9YDtcbn1cblxuZXhwb3J0IGNsYXNzIEJhY2tzdGFnZVRyYWl0R2FtZSB7XG4gIHByaXZhdGUgdWlSb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmeDogRGVza0NhbnZhc0Z4O1xuICBwcml2YXRlIGF1ZGlvOiBCYWNrc3RhZ2VBdWRpbztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgYWN0aXZlRmlsZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzaHVmZmxlZENhcmRzOiBFdmlkZW5jZUNhcmREZWZbXSA9IFtdO1xuICBwcml2YXRlIHBpbm5lZEJ5VHJhaXQ6IFJlY29yZDxzdHJpbmcsIEV2aWRlbmNlQ2FyZERlZj4gPSB7fTtcbiAgcHJpdmF0ZSB1c2VkQ2FyZElkcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNlbGVjdGVkQ2FyZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA3NTtcbiAgcHJpdmF0ZSBsYXN0VGlja1NlY29uZCA9IC0xO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdG90YWxTY29yZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcm91bmRMb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UmVzdWx0OiBBY3RpdmVSb3VuZFJlc3VsdCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCA9ICcnO1xuICBwcml2YXRlIGZlZWRiYWNrS2luZDogJ25ldXRyYWwnIHwgJ2dvb2QnIHwgJ2JhZCcgPSAnbmV1dHJhbCc7XG4gIHByaXZhdGUgc2hvd0FwcHJvdmVkTW9kYWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhcHByb3ZlZFRpbWVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFBvaW50ZXIgZHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdDYXJkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdHaG9zdEVsOiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdPcmlnaW5FbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnT2Zmc2V0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ09mZnNldFkgPSAwO1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhvdmVyZWRUcmFpdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHJhZklkID0gMDtcbiAgcHJpdmF0ZSBsYXN0RnJhbWVNcyA9IDA7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCB1aVJvb3Q6IEhUTUxFbGVtZW50KSB7XG4gICAgdGhpcy51aVJvb3QgPSB1aVJvb3Q7XG4gICAgdGhpcy5meCA9IG5ldyBEZXNrQ2FudmFzRngoY2FudmFzLCBmeENhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBCYWNrc3RhZ2VBdWRpbyhmYWxzZSk7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuXG4gICAgdGhpcy5iaW5kR2xvYmFsSW5wdXRzKCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIHRoaXMuc3RhcnRMb29wKCk7XG5cbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5zYXZlID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHRoaXMucmVjb21wdXRlVG90YWxTY29yZSgpO1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGJpbmRBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH0pKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVRvdGFsU2NvcmUoKTogdm9pZCB7XG4gICAgbGV0IHN1bSA9IDA7XG4gICAgZm9yIChjb25zdCByZWMgb2YgT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUucmVjb3JkcykpIHtcbiAgICAgIHN1bSArPSByZWMuYmVzdFNjb3JlIHx8IDA7XG4gICAgfVxuICAgIHRoaXMudG90YWxTY29yZSA9IHN1bTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLm11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVUb3RhbFNjb3JlKCk7XG4gICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlRmlsZSgpOiBDaGFyYWN0ZXJGaWxlRGVmIHtcbiAgICByZXR1cm4gQ0hBUkFDVEVSX0ZJTEVTW3RoaXMuYWN0aXZlRmlsZUluZGV4XSA/PyBDSEFSQUNURVJfRklMRVNbMF07XG4gIH1cblxuICBwcml2YXRlIGJpbmRHbG9iYWxJbnB1dHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH0sIHsgb25jZTogdHJ1ZSB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWQpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2FwcHJvdmVkJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ3RpbWVvdXQnKSB7XG4gICAgICAgICAgdGhpcy5vcGVuRmlsZVNlbGVjdCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc2VsZWN0Jykge1xuICAgICAgICAgIHRoaXMuZ29UaXRsZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXh0UGxheWFibGVGaWxlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnJvdW5kTG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IG51bSA9IE51bWJlcihlLmtleSk7XG4gICAgICAgIGlmIChudW0gPj0gMSAmJiBudW0gPD0gOSkge1xuICAgICAgICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuc2h1ZmZsZWRDYXJkcy5maWx0ZXIoKGMpID0+ICF0aGlzLnVzZWRDYXJkSWRzLmhhcyhjLmlkKSk7XG4gICAgICAgICAgY29uc3QgY2FyZCA9IHJlbWFpbmluZ1tudW0gLSAxXTtcbiAgICAgICAgICBpZiAoY2FyZCkge1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RDYXJkKGNhcmQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb25zdCB0cmFpdEhvdGtleXMgPSBbJ3EnLCAndycsICdlJ107XG4gICAgICAgIGNvbnN0IHRJZHggPSB0cmFpdEhvdGtleXMuaW5kZXhPZihlLmtleS50b0xvd2VyQ2FzZSgpKTtcbiAgICAgICAgaWYgKHRJZHggPj0gMCAmJiB0aGlzLnNlbGVjdGVkQ2FyZElkKSB7XG4gICAgICAgICAgY29uc3QgdHJhaXQgPSB0aGlzLmdldEFjdGl2ZUZpbGUoKS50cmFpdHNbdElkeF07XG4gICAgICAgICAgaWYgKHRyYWl0ICYmICF0aGlzLnBpbm5lZEJ5VHJhaXRbdHJhaXQuaWRdKSB7XG4gICAgICAgICAgICB0aGlzLmF0dGVtcHRQaW4odGhpcy5zZWxlY3RlZENhcmRJZCwgdHJhaXQuaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHRoaXMuY2FuY2VsRHJhZygpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIHRoaXMubGFzdEZyYW1lTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgKG5vdyAtIHRoaXMubGFzdEZyYW1lTXMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0RnJhbWVNcyA9IG5vdztcbiAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB0aGlzLmZ4LnJlbmRlcigpO1xuICAgICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4LnN0ZXAoZHQpO1xuXG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZExvY2tlZCkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICBjb25zdCB3aG9sZVNlYyA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgIGlmICh3aG9sZVNlYyAhPT0gdGhpcy5sYXN0VGlja1NlY29uZCkge1xuICAgICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IHdob2xlU2VjO1xuICAgICAgdGhpcy51cGRhdGVDbG9ja0RvbSgpO1xuICAgICAgaWYgKHdob2xlU2VjID4gMCAmJiB3aG9sZVNlYyA8PSBMT1dfVElNRV9USFJFU0hPTEQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbG9ja190aWNrJywgMC42LCAwLjAyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuaGFuZGxlVGltZW91dCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2xvY2tEb20oKTogdm9pZCB7XG4gICAgY29uc3QgY2xvY2tFbCA9IHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCdbZGF0YS1jbG9ja10nKTtcbiAgICBjb25zdCBjbG9ja1dyYXAgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignW2RhdGEtY2xvY2std3JhcF0nKTtcbiAgICBpZiAoY2xvY2tFbCkge1xuICAgICAgY2xvY2tFbC50ZXh0Q29udGVudCA9IGZvcm1hdENsb2NrKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgfVxuICAgIGlmIChjbG9ja1dyYXApIHtcbiAgICAgIGNvbnN0IGlzTG93ID0gdGhpcy50aW1lUmVtYWluaW5nIDw9IExPV19USU1FX1RIUkVTSE9MRDtcbiAgICAgIGNsb2NrV3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1sb3cnLCBpc0xvdyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclBlbmRpbmdUaW1lcnMoKTtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHVibGljIG9wZW5GaWxlU2VsZWN0KCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJQZW5kaW5nVGltZXJzKCk7XG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfcnVzdGxlJywgMC42NSk7XG4gICAgdGhpcy5zY3JlZW4gPSAnc2VsZWN0JztcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXh0UGxheWFibGVGaWxlKCk6IHZvaWQge1xuICAgIC8vIE9wZW4gdGhlIGhpZ2hlc3QgdW5sb2NrZWQgdW5jb21wbGV0ZWQgZmlsZSwgb3IgRmlsZSAwIGlmIGFsbCBjb21wbGV0ZWRcbiAgICBsZXQgdGFyZ2V0SWR4ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKHRoaXMuc2F2ZS51bmxvY2tlZENvdW50LCBDSEFSQUNURVJfRklMRVMubGVuZ3RoKTsgaSsrKSB7XG4gICAgICBjb25zdCByZWMgPSB0aGlzLnNhdmUucmVjb3Jkc1tDSEFSQUNURVJfRklMRVNbaV0uaWRdO1xuICAgICAgaWYgKCFyZWM/LmNvbXBsZXRlZCkge1xuICAgICAgICB0YXJnZXRJZHggPSBpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIHRhcmdldElkeCA9IGk7XG4gICAgfVxuICAgIHRoaXMuc3RhcnRGaWxlKHRhcmdldElkeCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGaWxlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyUGVuZGluZ1RpbWVycygpO1xuICAgIHRoaXMuY2FuY2VsRHJhZygpO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScsIDAuNzUpO1xuXG4gICAgY29uc3Qgc2FmZUlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKENIQVJBQ1RFUl9GSUxFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuYWN0aXZlRmlsZUluZGV4ID0gc2FmZUlkeDtcbiAgICBjb25zdCBmaWxlID0gdGhpcy5nZXRBY3RpdmVGaWxlKCk7XG5cbiAgICB0aGlzLnNodWZmbGVkQ2FyZHMgPSBzaHVmZmxlQ2FyZHMoZmlsZS5ldmlkZW5jZSwgKHNhZmVJZHggKyAxKSAqIDc5MTkgKyBEYXRlLm5vdygpICUgOTk3KTtcbiAgICB0aGlzLnBpbm5lZEJ5VHJhaXQgPSB7fTtcbiAgICB0aGlzLnVzZWRDYXJkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gZmlsZS50aW1lTGltaXRTZWM7XG4gICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucm91bmRMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RSZXN1bHQgPSBudWxsO1xuICAgIHRoaXMuc2hvd0FwcHJvdmVkTW9kYWwgPSBmYWxzZTtcbiAgICB0aGlzLmZlZWRiYWNrS2luZCA9ICduZXV0cmFsJztcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICA/ICdUYXAgb3IgZHJhZyBhIHNjcmlwdCBjYXJkIG9udG8gaXRzIG1hdGNoaW5nIFRyYWl0IEJhZGdlLidcbiAgICAgIDogJ0RyYWcgYSBzY3JpcHQgY2FyZCBvbnRvIGl0cyBtYXRjaGluZyBUcmFpdCBCYWRnZSwgb3IgY2xpY2sgdG8gc2VsZWN0ICYgcGluLic7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG5cbiAgICB0aGlzLnJlbmRlclVJKCk7XG5cbiAgICBjb25zdCBwb3J0Zm9saW8gPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCcucG9ydGZvbGlvLXNoZWV0Jyk7XG4gICAgaWYgKHBvcnRmb2xpbykge1xuICAgICAgZ3NhcC5mcm9tVG8oXG4gICAgICAgIHBvcnRmb2xpbyxcbiAgICAgICAgeyB5OiAxOCwgb3BhY2l0eTogMC43LCByb3RhdGU6IC0xLjUgfSxcbiAgICAgICAgeyB5OiAwLCBvcGFjaXR5OiAxLCByb3RhdGU6IC0wLjYsIGR1cmF0aW9uOiAwLjM2LCBlYXNlOiAncG93ZXIyLm91dCcgfSxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclBlbmRpbmdUaW1lcnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXBwcm92ZWRUaW1lcklkICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuYXBwcm92ZWRUaW1lcklkKTtcbiAgICAgIHRoaXMuYXBwcm92ZWRUaW1lcklkID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RDYXJkKGNhcmRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucm91bmRMb2NrZWQgfHwgdGhpcy51c2VkQ2FyZElkcy5oYXMoY2FyZElkKSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFwZXJfcnVzdGxlJywgMC41NSwgMC4wNik7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWQgPT09IGNhcmRJZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgICB0aGlzLmZlZWRiYWNrS2luZCA9ICduZXV0cmFsJztcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJ0NhcmQgZGVzZWxlY3RlZC4gUGljayBhbiBldmlkZW5jZSBjYXJkIHRvIHBpbi4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gY2FyZElkO1xuICAgICAgdGhpcy5mZWVkYmFja0tpbmQgPSAnbmV1dHJhbCc7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9ICdOb3cgdGFwIGEgbWF0Y2hpbmcgVHJhaXQgQmFkZ2Ugb24gdGhlIHBvcnRmb2xpbyB0byBwaW4gaXQhJztcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHVibGljIGF0dGVtcHRQaW4oY2FyZElkOiBzdHJpbmcsIHRyYWl0SWQ6IHN0cmluZywgZHJvcENsaWVudFg/OiBudW1iZXIsIGRyb3BDbGllbnRZPzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZExvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGZpbGUgPSB0aGlzLmdldEFjdGl2ZUZpbGUoKTtcbiAgICBjb25zdCBjYXJkID0gZmlsZS5ldmlkZW5jZS5maW5kKChjKSA9PiBjLmlkID09PSBjYXJkSWQpO1xuICAgIGNvbnN0IHRyYWl0ID0gZmlsZS50cmFpdHMuZmluZCgodCkgPT4gdC5pZCA9PT0gdHJhaXRJZCk7XG4gICAgaWYgKCFjYXJkIHx8ICF0cmFpdCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnVzZWRDYXJkSWRzLmhhcyhjYXJkLmlkKSB8fCB0aGlzLnBpbm5lZEJ5VHJhaXRbdHJhaXQuaWRdKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBzbG90RWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtdHJhaXQtc2xvdD1cIiR7dHJhaXQuaWR9XCJdYCk7XG4gICAgY29uc3Qgc2xvdFJlY3QgPSBzbG90RWw/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGZ4WCA9IGRyb3BDbGllbnRYID8/IChzbG90UmVjdCA/IHNsb3RSZWN0LmxlZnQgKyBzbG90UmVjdC53aWR0aCAqIDAuNSA6IHdpbmRvdy5pbm5lcldpZHRoICogMC4zNSk7XG4gICAgY29uc3QgZnhZID0gZHJvcENsaWVudFkgPz8gKHNsb3RSZWN0ID8gc2xvdFJlY3QudG9wICsgc2xvdFJlY3QuaGVpZ2h0ICogMC41IDogd2luZG93LmlubmVySGVpZ2h0ICogMC41KTtcblxuICAgIGlmIChjYXJkLm1hdGNoZXNUcmFpdElkID09PSB0cmFpdC5pZCkge1xuICAgICAgLy8gQ29ycmVjdCBtYXRjaCFcbiAgICAgIHRoaXMucGlubmVkQnlUcmFpdFt0cmFpdC5pZF0gPSBjYXJkO1xuICAgICAgdGhpcy51c2VkQ2FyZElkcy5hZGQoY2FyZC5pZCk7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gbnVsbDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5mZWVkYmFja0tpbmQgPSAnZ29vZCc7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGBQaW5uZWQhICR7Y2FyZC5oaW50fWA7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncHVzaHBpbl9zbmFwJywgMC45KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmVsbF9jaGltZScsIDAuNTUsIDAuMDIpO1xuICAgICAgdGhpcy5meC5idXJzdFNwYXJrbGVzKGZ4WCwgZnhZLCAnI2Y1Y2M1OCcsIDIyKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuXG4gICAgICBjb25zdCBhbGxQaW5uZWQgPSBmaWxlLnRyYWl0cy5ldmVyeSgodCkgPT4gQm9vbGVhbih0aGlzLnBpbm5lZEJ5VHJhaXRbdC5pZF0pKTtcbiAgICAgIHRoaXMucmVuZGVyVUkoKTtcblxuICAgICAgY29uc3QgdXBkYXRlZFNsb3QgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtdHJhaXQtc2xvdD1cIiR7dHJhaXQuaWR9XCJdYCk7XG4gICAgICBpZiAodXBkYXRlZFNsb3QpIHtcbiAgICAgICAgZ3NhcC5mcm9tVG8oXG4gICAgICAgICAgdXBkYXRlZFNsb3QsXG4gICAgICAgICAgeyBzY2FsZTogMS4wNSB9LFxuICAgICAgICAgIHsgc2NhbGU6IDEsIGR1cmF0aW9uOiAwLjI4LCBlYXNlOiAnYmFjay5vdXQoMi4yKScgfSxcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGFsbFBpbm5lZCkge1xuICAgICAgICB0aGlzLmNvbXBsZXRlRmlsZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gV3JvbmcgbWF0Y2ggXHUyMDE0IGJvdW5jZSBvZmYsIHRpbWUgcGVuYWx0eSwgZ2VudGxlIGNvYWNoaW5nXG4gICAgdGhpcy5taXN0YWtlcyArPSAxO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIFdST05HX1RJTUVfUEVOQUxUWSk7XG4gICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpO1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gNTApO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuZmVlZGJhY2tLaW5kID0gJ2JhZCc7XG5cbiAgICBpZiAoY2FyZC5tYXRjaGVzVHJhaXRJZCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQgPSBgXHUyMjEyJHtXUk9OR19USU1FX1BFTkFMVFl9cyBcdTAwQjcgTm90IHF1aXRlISAke2NhcmQuaGludH1gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGBcdTIyMTIke1dST05HX1RJTUVfUEVOQUxUWX1zIFx1MDBCNyBUaGF0IGxpbmUgZG9lc25cdTIwMTl0IHByb3ZlIFwiJHt0cmFpdC5sYWJlbH1cIi4gUmUtcmVhZCB3aGF0ICR7ZmlsZS5uYW1lLnNwbGl0KCcgJylbMF19IGRvZXMgb3Igc2F5cyFgO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd3JvbmdfYnV6eicsIDAuODUsIDAuMDMpO1xuICAgIHRoaXMuZngudHJpZ2dlclNoYWtlKDAuMTgsIDQpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzApO1xuXG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuXG4gICAgY29uc3QgYmFkU2xvdCA9IHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS10cmFpdC1zbG90PVwiJHt0cmFpdC5pZH1cIl1gKTtcbiAgICBpZiAoYmFkU2xvdCkge1xuICAgICAgYmFkU2xvdC5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuICAgICAgZ3NhcC5mcm9tVG8oXG4gICAgICAgIGJhZFNsb3QsXG4gICAgICAgIHsgeDogLTcgfSxcbiAgICAgICAge1xuICAgICAgICAgIHg6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDAuMzYsXG4gICAgICAgICAgZWFzZTogJ2VsYXN0aWMub3V0KDEuMiwgMC4zKScsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gYmFkU2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdpcy13cm9uZycpLFxuICAgICAgICB9LFxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuaGFuZGxlVGltZW91dCgpO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlRmlsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kTG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdhcHByb3ZlZCc7XG5cbiAgICBjb25zdCBmaWxlID0gdGhpcy5nZXRBY3RpdmVGaWxlKCk7XG4gICAgY29uc3QgdGltZVJhdGlvID0gdGhpcy50aW1lUmVtYWluaW5nIC8gZmlsZS50aW1lTGltaXRTZWM7XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiA4KTtcbiAgICBjb25zdCBhY2N1cmFjeUJvbnVzID0gdGhpcy5taXN0YWtlcyA9PT0gMCA/IDMwMCA6IHRoaXMubWlzdGFrZXMgPT09IDEgPyAxNTAgOiAwO1xuICAgIGNvbnN0IGZpbmFsU2NvcmUgPSBNYXRoLm1heCgxMDAsIHRoaXMuc2NvcmUgKyB0aW1lQm9udXMgKyBhY2N1cmFjeUJvbnVzKTtcbiAgICB0aGlzLnNjb3JlID0gZmluYWxTY29yZTtcblxuICAgIGxldCBzdGFycyA9IDE7XG4gICAgbGV0IGdyYWRlOiBMZXR0ZXJHcmFkZSA9ICdCJztcbiAgICBpZiAodGhpcy5taXN0YWtlcyA9PT0gMCAmJiB0aW1lUmF0aW8gPj0gMC4zNSkge1xuICAgICAgc3RhcnMgPSAzO1xuICAgICAgZ3JhZGUgPSAnUyc7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1pc3Rha2VzIDw9IDEgJiYgdGltZVJhdGlvID49IDAuMTgpIHtcbiAgICAgIHN0YXJzID0gMjtcbiAgICAgIGdyYWRlID0gJ0EnO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLnNhdmUucmVjb3Jkc1tmaWxlLmlkXTtcbiAgICBjb25zdCBncmFkZVJhbmsgPSAoZzogTGV0dGVyR3JhZGUgfCBudWxsKSA9PiAoZyA9PT0gJ1MnID8gMyA6IGcgPT09ICdBJyA/IDIgOiBnID09PSAnQicgPyAxIDogMCk7XG4gICAgdGhpcy5zYXZlLnJlY29yZHNbZmlsZS5pZF0gPSB7XG4gICAgICBjb21wbGV0ZWQ6IHRydWUsXG4gICAgICBiZXN0U3RhcnM6IE1hdGgubWF4KHByZXY/LmJlc3RTdGFycyA/PyAwLCBzdGFycyksXG4gICAgICBiZXN0R3JhZGU6IGdyYWRlUmFuayhncmFkZSkgPj0gZ3JhZGVSYW5rKHByZXY/LmJlc3RHcmFkZSA/PyBudWxsKSA/IGdyYWRlIDogKHByZXY/LmJlc3RHcmFkZSA/PyBncmFkZSksXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHByZXY/LmJlc3RTY29yZSA/PyAwLCBmaW5hbFNjb3JlKSxcbiAgICB9O1xuXG4gICAgY29uc3QgcHJldlVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkQ291bnQ7XG4gICAgY29uc3QgbmV4dFVubG9jayA9IE1hdGgubWluKENIQVJBQ1RFUl9GSUxFUy5sZW5ndGgsIE1hdGgubWF4KHRoaXMuc2F2ZS51bmxvY2tlZENvdW50LCB0aGlzLmFjdGl2ZUZpbGVJbmRleCArIDIpKTtcbiAgICB0aGlzLnNhdmUudW5sb2NrZWRDb3VudCA9IG5leHRVbmxvY2s7XG4gICAgY29uc3QgdW5sb2NrZWROZXh0ID0gbmV4dFVubG9jayA+IHByZXZVbmxvY2tlZDtcblxuICAgIHRoaXMubGFzdFJlc3VsdCA9IHtcbiAgICAgIGZpbGVJZDogZmlsZS5pZCxcbiAgICAgIHNjb3JlOiBmaW5hbFNjb3JlLFxuICAgICAgc3RhcnMsXG4gICAgICBncmFkZSxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgdW5sb2NrZWROZXh0LFxuICAgIH07XG5cbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuXG4gICAgLy8gQmlnIGdyZWVuIEFQUFJPVkVEIHN0YW1wIHNsYW0gKyBjb25mZXR0aSArIGFwcGxhdXNlIVxuICAgIGNvbnN0IHN0YW1wRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignLmFwcHJvdmVkLXN0YW1wJyk7XG4gICAgY29uc3QgcG9ydGZvbGlvRWwgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PignLnBvcnRmb2xpby1zaGVldCcpO1xuICAgIGNvbnN0IHJlY3QgPSBwb3J0Zm9saW9FbD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3ggPSByZWN0ID8gcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNTUgOiB3aW5kb3cuaW5uZXJXaWR0aCAqIDAuNDU7XG4gICAgY29uc3QgY3kgPSByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNDUgOiB3aW5kb3cuaW5uZXJIZWlnaHQgKiAwLjQ1O1xuXG4gICAgaWYgKHN0YW1wRWwpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RhbXBfdGh1ZCcsIDAuOTUsIDAuMDIpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdhcHBsYXVzZScsIDAuNzgsIDAuMDEpO1xuICAgICAgdGhpcy5meC5idXJzdENvbmZldHRpKGN4LCBjeSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDI1KTtcbiAgICAgIGdzYXAuZnJvbVRvKFxuICAgICAgICBzdGFtcEVsLFxuICAgICAgICB7IHNjYWxlOiAyLjMsIG9wYWNpdHk6IDAuNywgcm90YXRlOiAtMjIgfSxcbiAgICAgICAge1xuICAgICAgICAgIHNjYWxlOiAxLFxuICAgICAgICAgIG9wYWNpdHk6IDEsXG4gICAgICAgICAgcm90YXRlOiAtMTIsXG4gICAgICAgICAgZHVyYXRpb246IDAuMjQsXG4gICAgICAgICAgZWFzZTogJ2JhY2sub3V0KDEuNiknLFxuICAgICAgICB9LFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGFtcF90aHVkJywgMC45NSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FwcGxhdXNlJywgMC43OCk7XG4gICAgICB0aGlzLmZ4LmJ1cnN0Q29uZmV0dGkoY3gsIGN5KTtcbiAgICB9XG5cbiAgICB0aGlzLmFwcHJvdmVkVGltZXJJZCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuc2hvd0FwcHJvdmVkTW9kYWwgPSB0cnVlO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0sIDEwNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUaW1lb3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJvdW5kTG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5yb3VuZExvY2tlZCA9IHRydWU7XG4gICAgdGhpcy5jYW5jZWxEcmFnKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAndGltZW91dCc7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3cm9uZ19idXp6JywgMC45KTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICAvLyAtLS0tIFBvaW50ZXIgRHJhZy1hbmQtRHJvcCAtLS0tXG5cbiAgcHJpdmF0ZSBvbkNhcmRQb2ludGVyRG93bihlOiBQb2ludGVyRXZlbnQsIGNhcmRJZDogc3RyaW5nLCBjYXJkRWw6IEhUTUxFbGVtZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZExvY2tlZCB8fCB0aGlzLnVzZWRDYXJkSWRzLmhhcyhjYXJkSWQpKSByZXR1cm47XG4gICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcblxuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmRyYWdDYXJkSWQgPSBjYXJkSWQ7XG4gICAgdGhpcy5kcmFnT3JpZ2luRWwgPSBjYXJkRWw7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgcmVjdCA9IGNhcmRFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLmRyYWdPZmZzZXRYID0gZS5jbGllbnRYIC0gcmVjdC5sZWZ0O1xuICAgIHRoaXMuZHJhZ09mZnNldFkgPSBlLmNsaWVudFkgLSByZWN0LnRvcDtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ0NhcmRJZCB8fCAhdGhpcy5kcmFnT3JpZ2luRWwpIHJldHVybjtcblxuICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYO1xuICAgIGNvbnN0IGR5ID0gZS5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZO1xuXG4gICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCAmJiBNYXRoLmh5cG90KGR4LCBkeSkgPiA3KSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhcGVyX3J1c3RsZScsIDAuNiwgMC4wNSk7XG4gICAgICB0aGlzLnNwYXduRHJhZ0dob3N0KHRoaXMuZHJhZ09yaWdpbkVsLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB0aGlzLmRyYWdPcmlnaW5FbC5jbGFzc0xpc3QuYWRkKCdpcy1kcmFnZ2luZy1vcmlnaW4nKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSB0aGlzLmRyYWdDYXJkSWQ7XG4gICAgICB0aGlzLmhpZ2hsaWdodERyb3Bab25lcyh0cnVlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQgJiYgdGhpcy5kcmFnR2hvc3RFbCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYIC0gdGhpcy5kcmFnT2Zmc2V0WH1weGA7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WSAtIHRoaXMuZHJhZ09mZnNldFl9cHhgO1xuICAgICAgdGhpcy51cGRhdGVIb3ZlcmVkVHJhaXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdDYXJkSWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNhcmRJZCA9IHRoaXMuZHJhZ0NhcmRJZDtcbiAgICBjb25zdCBtb3ZlZCA9IHRoaXMuZHJhZ01vdmVkO1xuICAgIGNvbnN0IGRyb3BUcmFpdElkID0gbW92ZWQgPyB0aGlzLmZpbmRUcmFpdEF0UG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpIDogbnVsbDtcblxuICAgIHRoaXMuY2xlYW51cERyYWdWaXN1YWxzKCk7XG5cbiAgICBpZiAobW92ZWQpIHtcbiAgICAgIGlmIChkcm9wVHJhaXRJZCkge1xuICAgICAgICB0aGlzLmF0dGVtcHRQaW4oY2FyZElkLCBkcm9wVHJhaXRJZCwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVHJlYXQgYXMgY2xlYW4gdGFwL2NsaWNrIHRvIHNlbGVjdFxuICAgICAgdGhpcy5zZWxlY3RDYXJkKGNhcmRJZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjYW5jZWxEcmFnKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYW51cERyYWdWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRHJhZ0dob3N0KG9yaWdpbkVsOiBIVE1MRWxlbWVudCwgY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gb3JpZ2luRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgZ2hvc3QgPSBvcmlnaW5FbC5jbG9uZU5vZGUodHJ1ZSkgYXMgSFRNTEVsZW1lbnQ7XG4gICAgZ2hvc3QuY2xhc3NMaXN0LmFkZCgnZHJhZy1naG9zdCcpO1xuICAgIGdob3N0LnN0eWxlLndpZHRoID0gYCR7cmVjdC53aWR0aH1weGA7XG4gICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke2NsaWVudFggLSB0aGlzLmRyYWdPZmZzZXRYfXB4YDtcbiAgICBnaG9zdC5zdHlsZS50b3AgPSBgJHtjbGllbnRZIC0gdGhpcy5kcmFnT2Zmc2V0WX1weGA7XG4gICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChnaG9zdCk7XG4gICAgdGhpcy5kcmFnR2hvc3RFbCA9IGdob3N0O1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHREcm9wWm9uZXMoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdHJhaXQtc2xvdF0nKTtcbiAgICBzbG90cy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgaWYgKCFlbC5jbGFzc0xpc3QuY29udGFpbnMoJ2lzLXBpbm5lZCcpKSB7XG4gICAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWRyb3AtcmVhZHknLCBhY3RpdmUpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kVHJhaXRBdFBvaW50KGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdHJhaXQtc2xvdF0nKTtcbiAgICBmb3IgKGNvbnN0IGVsIG9mIEFycmF5LmZyb20oc2xvdHMpKSB7XG4gICAgICBpZiAoZWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdpcy1waW5uZWQnKSkgY29udGludWU7XG4gICAgICBjb25zdCByID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoY2xpZW50WCA+PSByLmxlZnQgLSA4ICYmIGNsaWVudFggPD0gci5yaWdodCArIDggJiYgY2xpZW50WSA+PSByLnRvcCAtIDggJiYgY2xpZW50WSA8PSByLmJvdHRvbSArIDgpIHtcbiAgICAgICAgcmV0dXJuIGVsLmRhdGFzZXQudHJhaXRTbG90ID8/IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcmVkVHJhaXQoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoaXQgPSB0aGlzLmZpbmRUcmFpdEF0UG9pbnQoY2xpZW50WCwgY2xpZW50WSk7XG4gICAgaWYgKGhpdCA9PT0gdGhpcy5ob3ZlcmVkVHJhaXRJZCkgcmV0dXJuO1xuICAgIHRoaXMuaG92ZXJlZFRyYWl0SWQgPSBoaXQ7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtdHJhaXQtc2xvdF0nKTtcbiAgICBzbG90cy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnaXMtZHJhZy1vdmVyJywgQm9vbGVhbihoaXQgJiYgZWwuZGF0YXNldC50cmFpdFNsb3QgPT09IGhpdCkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhbnVwRHJhZ1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ0dob3N0RWwpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwucmVtb3ZlKCk7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsID0gbnVsbDtcbiAgICB9XG4gICAgaWYgKHRoaXMuZHJhZ09yaWdpbkVsKSB7XG4gICAgICB0aGlzLmRyYWdPcmlnaW5FbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1kcmFnZ2luZy1vcmlnaW4nKTtcbiAgICAgIHRoaXMuZHJhZ09yaWdpbkVsID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5oaWdobGlnaHREcm9wWm9uZXMoZmFsc2UpO1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXRyYWl0LXNsb3RdJyk7XG4gICAgc2xvdHMuZm9yRWFjaCgoZWwpID0+IGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWRyYWctb3ZlcicpKTtcbiAgICB0aGlzLmRyYWdDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlcmVkVHJhaXRJZCA9IG51bGw7XG4gIH1cblxuICAvLyAtLS0tIFJlbmRlcmluZyAtLS0tXG5cbiAgcHJpdmF0ZSByZW5kZXJVSSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVGl0bGVTY3JlZW4oKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc2VsZWN0Jykge1xuICAgICAgdGhpcy5yZW5kZXJGaWxlU2VsZWN0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyRGVza1NjcmVlbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhcnMoY291bnQ6IG51bWJlciwgbWF4ID0gMyk6IHN0cmluZyB7XG4gICAgbGV0IG91dCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWF4OyBpKyspIHtcbiAgICAgIG91dCArPSBgPHNwYW4gY2xhc3M9XCJzdGFyICR7aSA8IGNvdW50ID8gJ2lzLWxpdCcgOiAnJ31cIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cdTI2MDU8L3NwYW4+YDtcbiAgICB9XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVTY3JlZW4oKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxTdGFycyA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLnJlY29yZHMpLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyAoci5iZXN0U3RhcnMgfHwgMCksIDApO1xuICAgIGNvbnN0IG1heFN0YXJzID0gQ0hBUkFDVEVSX0ZJTEVTLmxlbmd0aCAqIDM7XG4gICAgY29uc3QgY29tcGxldGVkQ291bnQgPSBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZS5yZWNvcmRzKS5maWx0ZXIoKHIpID0+IHIuY29tcGxldGVkKS5sZW5ndGg7XG5cbiAgICB0aGlzLnVpUm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic2NyZWVuLW92ZXJsYXkgdGl0bGUtc2NyZWVuXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b3AtdXRpbGl0eS1yb3dcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWdlbmN5LXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGlsbC1kb3RcIj48L3NwYW4+XG4gICAgICAgICAgICA8c3Bhbj4ke2NvbXBsZXRlZENvdW50fS8ke0NIQVJBQ1RFUl9GSUxFUy5sZW5ndGh9IEZpbGVzIEFwcHJvdmVkIFx1MDBCNyAke3RvdGFsU3RhcnN9LyR7bWF4U3RhcnN9IFx1MjYwNTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIHNvdW5kXCI+XG4gICAgICAgICAgICAke3RoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJ31cbiAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWNlbnRlclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xhcm9pZC1mYW5cIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaW5pLXBvbGFyb2lkIHRpbHQtbGVmdFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1waG90b1wiPjxpbWcgc3JjPVwiYXNzZXRzL3BvcnRyYWl0cy9waXBwYS5wbmdcIiBhbHQ9XCJcIiAvPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1jYXB0aW9uXCI+UGlwcGEgUXVpbGw8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktcG9sYXJvaWQgdGlsdC1jZW50ZXJcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktcGhvdG9cIj48aW1nIHNyYz1cImFzc2V0cy9wb3J0cmFpdHMvbWlyYS5wbmdcIiBhbHQ9XCJcIiAvPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1jYXB0aW9uXCI+TWlyYSBUaWRlY2FsbGVyPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaW5pLXBvbGFyb2lkIHRpbHQtcmlnaHRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1pbmktcGhvdG9cIj48aW1nIHNyYz1cImFzc2V0cy9wb3J0cmFpdHMvb3R0by5wbmdcIiBhbHQ9XCJcIiAvPjwvZGl2PlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibWluaS1jYXB0aW9uXCI+T3R0byBHZWFyaGFydDwvZGl2PlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwicGxheWJpbGwtY2FyZFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBsYXliaWxsLWV5ZWJyb3dcIj5MSVRFUkFSWSBDQVNUSU5HIEFHRU5DWTwvZGl2PlxuICAgICAgICAgICAgPGgxIGNsYXNzPVwicGxheWJpbGwtdGl0bGVcIj5CYWNrc3RhZ2UgVHJhaXQgRGVzazwvaDE+XG4gICAgICAgICAgICA8cCBjbGFzcz1cInBsYXliaWxsLWhpbnRcIj5cbiAgICAgICAgICAgICAgUGluIGRpcmVjdCBxdW90ZSAmYW1wOyBhY3Rpb24gc2NyaXB0IGNhcmRzIG9udG8gZWFjaCBoZXJvXHUyMDE5cyBUcmFpdCBCYWRnZXMgdG8gYXBwcm92ZSB0aGVpciBjYXN0aW5nIHBvcnRmb2xpbyFcbiAgICAgICAgICAgIDwvcD5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1hY3Rpb25zXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwicGxheS1zdGFydFwiPlBsYXk8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBkYXRhLWFjdGlvbj1cIm9wZW4tZmlsZXNcIj5DYXN0aW5nIEZpbGVzPC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwicGxheS1zdGFydFwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXh0UGxheWFibGVGaWxlKCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwib3Blbi1maWxlc1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMub3BlbkZpbGVTZWxlY3QoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yKCdbZGF0YS1hY3Rpb249XCJtdXRlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZpbGVTZWxlY3QoKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxTdGFycyA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlLnJlY29yZHMpLnJlZHVjZSgoYWNjLCByKSA9PiBhY2MgKyAoci5iZXN0U3RhcnMgfHwgMCksIDApO1xuICAgIGNvbnN0IG1heFN0YXJzID0gQ0hBUkFDVEVSX0ZJTEVTLmxlbmd0aCAqIDM7XG5cbiAgICBjb25zdCBjYXJkc0h0bWwgPSBDSEFSQUNURVJfRklMRVMubWFwKChmaWxlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gaWR4IDwgdGhpcy5zYXZlLnVubG9ja2VkQ291bnQ7XG4gICAgICBjb25zdCByZWMgPSB0aGlzLnNhdmUucmVjb3Jkc1tmaWxlLmlkXTtcbiAgICAgIGNvbnN0IHN0YXJzID0gcmVjPy5iZXN0U3RhcnMgPz8gMDtcbiAgICAgIGNvbnN0IGdyYWRlID0gcmVjPy5iZXN0R3JhZGU7XG5cbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxidXR0b25cbiAgICAgICAgICBjbGFzcz1cImZpbGUtY2FyZCAke3VubG9ja2VkID8gJ2lzLXVubG9ja2VkJyA6ICdpcy1sb2NrZWQnfSAke3JlYz8uY29tcGxldGVkID8gJ2lzLWNvbXBsZXRlJyA6ICcnfVwiXG4gICAgICAgICAgZGF0YS1vcGVuLWZpbGU9XCIke2lkeH1cIlxuICAgICAgICAgICR7dW5sb2NrZWQgPyAnJyA6ICdkaXNhYmxlZCd9XG4gICAgICAgID5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmlsZS10YWItcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImZpbGUtbnVtXCI+RklMRSAjJHtmaWxlLmZpbGVOdW1iZXJ9PC9zcGFuPlxuICAgICAgICAgICAgJHtncmFkZSA/IGA8c3BhbiBjbGFzcz1cImdyYWRlLWNoaXAgZ3JhZGUtJHtncmFkZX1cIj4ke2dyYWRlfTwvc3Bhbj5gIDogYDxzcGFuIGNsYXNzPVwiZGlmZi1jaGlwXCI+JHtmaWxlLnRyYWl0cy5sZW5ndGh9IFRyYWl0czwvc3Bhbj5gfVxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmaWxlLXBvbGFyb2lkXCI+XG4gICAgICAgICAgICA8aW1nIHNyYz1cIiR7ZmlsZS5wb3J0cmFpdFBhdGh9XCIgYWx0PVwiJHtmaWxlLm5hbWV9XCIgLz5cbiAgICAgICAgICAgICR7dW5sb2NrZWQgPyAnJyA6ICc8ZGl2IGNsYXNzPVwibG9jay12ZWlsXCI+XHVEODNEXHVERDEyIExvY2tlZDwvZGl2Pid9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImZpbGUtbmFtZVwiPiR7ZmlsZS5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmaWxlLXJvbGVcIj4ke2ZpbGUucm9sZVRpdGxlfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmaWxlLXN0YXJzXCI+JHt0aGlzLnJlbmRlclN0YXJzKHN0YXJzKX08L2Rpdj5cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuICAgIH0pLmpvaW4oJycpO1xuXG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInNjcmVlbi1vdmVybGF5IHNlbGVjdC1zY3JlZW5cIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1iYXJcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWxlZnRcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tZ2hvc3RcIiBkYXRhLWFjdGlvbj1cImdvLXRpdGxlXCI+XHUyMTkwIFRpdGxlPC9idXR0b24+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXRpdGxlXCI+Q2FzdGluZyBQb3J0Zm9saW8gQm9hcmQ8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXJpZ2h0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYWdlbmN5LXBpbGxcIj5cdTI2MDUgJHt0b3RhbFN0YXJzfSAvICR7bWF4U3RhcnN9IFx1MDBCNyBTY29yZSAke3RoaXMudG90YWxTY29yZX08L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJpY29uLWJ0blwiIGRhdGEtYWN0aW9uPVwibXV0ZVwiPiR7dGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnfTwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8ZGl2IGNsYXNzPVwiZmlsZS1ncmlkLXdyYXBcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZmlsZS1ncmlkXCI+JHtjYXJkc0h0bWx9PC9kaXY+XG4gICAgICAgICAgPHAgY2xhc3M9XCJzZWxlY3Qtc3Vibm90ZVwiPkFwcHJvdmUgZWFjaCBoZXJvXHUyMDE5cyBwb3J0Zm9saW8gd2l0aCBldmlkZW5jZSB0byB1bmxvY2sgdGhlIG5leHQgY2FzdGluZyBmaWxlITwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwiZ28tdGl0bGVcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmdvVGl0bGUoKSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwibXV0ZVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtb3Blbi1maWxlXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoYnRuLmRhdGFzZXQub3BlbkZpbGUpO1xuICAgICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKGlkeCkgJiYgaWR4IDwgdGhpcy5zYXZlLnVubG9ja2VkQ291bnQpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0RmlsZShpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRGVza1NjcmVlbigpOiB2b2lkIHtcbiAgICBjb25zdCBmaWxlID0gdGhpcy5nZXRBY3RpdmVGaWxlKCk7XG4gICAgY29uc3QgcGlubmVkQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLnBpbm5lZEJ5VHJhaXQpLmxlbmd0aDtcbiAgICBjb25zdCBpc0xvd0Nsb2NrID0gdGhpcy50aW1lUmVtYWluaW5nIDw9IExPV19USU1FX1RIUkVTSE9MRDtcbiAgICBjb25zdCByZW1haW5pbmdDYXJkcyA9IHRoaXMuc2h1ZmZsZWRDYXJkcy5maWx0ZXIoKGMpID0+ICF0aGlzLnVzZWRDYXJkSWRzLmhhcyhjLmlkKSk7XG5cbiAgICBjb25zdCB0cmFpdHNIdG1sID0gZmlsZS50cmFpdHNcbiAgICAgIC5tYXAoKHRyYWl0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgcGlubmVkQ2FyZCA9IHRoaXMucGlubmVkQnlUcmFpdFt0cmFpdC5pZF07XG4gICAgICAgIGNvbnN0IGlzUmVhZHkgPSBCb29sZWFuKHRoaXMuc2VsZWN0ZWRDYXJkSWQgJiYgIXBpbm5lZENhcmQgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgICAgIGNvbnN0IGhvdGtleSA9IFsnUScsICdXJywgJ0UnXVtpZHhdID8/ICcnO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgIGNsYXNzPVwidHJhaXQtc2xvdCAke3Bpbm5lZENhcmQgPyAnaXMtcGlubmVkJyA6ICcnfSAke2lzUmVhZHkgPyAnaXMtZHJvcC1yZWFkeScgOiAnJ31cIlxuICAgICAgICAgICAgZGF0YS10cmFpdC1zbG90PVwiJHt0cmFpdC5pZH1cIlxuICAgICAgICAgICAgc3R5bGU9XCItLXRyYWl0LWFjY2VudDogJHt0cmFpdC5jb2xvcn1cIlxuICAgICAgICAgICAgcm9sZT1cImJ1dHRvblwiXG4gICAgICAgICAgICB0YWJpbmRleD1cIjBcIlxuICAgICAgICAgICAgYXJpYS1sYWJlbD1cIlRyYWl0IGJhZGdlICR7dHJhaXQubGFiZWx9XCJcbiAgICAgICAgICA+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHJhaXQtaGVhZGVyXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHJhaXQtYmFkZ2UtcGlsbFwiPiR7dHJhaXQubGFiZWx9PC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInRyYWl0LXRhZ2xpbmVcIj4ke3RyYWl0LnRhZ2xpbmV9PC9zcGFuPlxuICAgICAgICAgICAgICAkeyFwaW5uZWRDYXJkICYmICF0aGlzLmlzQ29hcnNlUG9pbnRlciA/IGA8c3BhbiBjbGFzcz1cImtleS1oaW50XCI+JHtob3RrZXl9PC9zcGFuPmAgOiAnJ31cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgcGlubmVkQ2FyZFxuICAgICAgICAgICAgICAgID8gYFxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBpbm5lZC1ldmlkZW5jZVwiPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInB1c2hwaW5cIiBhcmlhLWhpZGRlbj1cInRydWVcIj48L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwaW5uZWQtbWV0YVwiPlxuICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwia2luZC10YWcga2luZC0ke3Bpbm5lZENhcmQua2luZH1cIj4ke3Bpbm5lZENhcmQua2luZCA9PT0gJ2RpYWxvZ3VlJyA/ICdRVU9URScgOiAnQUNUSU9OJ308L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ2ZXJpZmllZC10YWdcIj5cdTI3MTMgVmVyaWZpZWQ8L3NwYW4+XG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8cCBjbGFzcz1cInBpbm5lZC10ZXh0XCI+JHtwaW5uZWRDYXJkLnRleHR9PC9wPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgYFxuICAgICAgICAgICAgICAgIDogYFxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3QtcGxhY2Vob2xkZXJcIj5cbiAgICAgICAgICAgICAgICAgICAgJHtpc1JlYWR5ID8gJ1RhcCBoZXJlIHRvIHBpbiBzZWxlY3RlZCBjYXJkIScgOiAnRHJvcCBvciB0YXAgZXZpZGVuY2UgY2FyZCBoZXJlJ31cbiAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIGBcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBjYXJkc0h0bWwgPSByZW1haW5pbmdDYXJkc1xuICAgICAgLm1hcCgoY2FyZCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkQ2FyZElkID09PSBjYXJkLmlkO1xuICAgICAgICByZXR1cm4gYFxuICAgICAgICAgIDxkaXZcbiAgICAgICAgICAgIGNsYXNzPVwiZXZpZGVuY2UtY2FyZCAke2lzU2VsZWN0ZWQgPyAnaXMtc2VsZWN0ZWQnIDogJyd9XCJcbiAgICAgICAgICAgIGRhdGEtZXZpZGVuY2UtY2FyZD1cIiR7Y2FyZC5pZH1cIlxuICAgICAgICAgICAgcm9sZT1cImJ1dHRvblwiXG4gICAgICAgICAgICB0YWJpbmRleD1cIjBcIlxuICAgICAgICAgID5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjYXJkLXRvcC1yb3dcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJraW5kLXRhZyBraW5kLSR7Y2FyZC5raW5kfVwiPiR7Y2FyZC5raW5kID09PSAnZGlhbG9ndWUnID8gJ0RJQUxPR1VFIFFVT1RFJyA6ICdTVEFHRSBBQ1RJT04nfTwvc3Bhbj5cbiAgICAgICAgICAgICAgJHshdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyBgPHNwYW4gY2xhc3M9XCJrZXktaGludFwiPiR7aWR4ICsgMX08L3NwYW4+YCA6ICcnfVxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8cCBjbGFzcz1cImNhcmQtdGV4dFwiPiR7Y2FyZC50ZXh0fTwvcD5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBzaG93U3RhbXAgPSB0aGlzLnNjcmVlbiA9PT0gJ2FwcHJvdmVkJztcbiAgICBjb25zdCBhcHByb3ZlZE1vZGFsSHRtbCA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ2FwcHJvdmVkJyAmJiB0aGlzLnNob3dBcHByb3ZlZE1vZGFsICYmIHRoaXMubGFzdFJlc3VsdFxuICAgICAgICA/IHRoaXMuYnVpbGRBcHByb3ZlZE1vZGFsSHRtbChmaWxlLCB0aGlzLmxhc3RSZXN1bHQpXG4gICAgICAgIDogJyc7XG4gICAgY29uc3QgdGltZW91dE1vZGFsSHRtbCA9IHRoaXMuc2NyZWVuID09PSAndGltZW91dCcgPyB0aGlzLmJ1aWxkVGltZW91dE1vZGFsSHRtbChmaWxlKSA6ICcnO1xuXG4gICAgdGhpcy51aVJvb3QuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cInNjcmVlbi1vdmVybGF5IGRlc2stc2NyZWVuXCI+XG4gICAgICAgIDxoZWFkZXIgY2xhc3M9XCJodWQtYmFyXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1sZWZ0XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLWdob3N0XCIgZGF0YS1hY3Rpb249XCJvcGVuLWZpbGVzXCI+XHUyMTkwIEZpbGVzPC9idXR0b24+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWZpbGUtdGFnXCI+RmlsZSAjJHtmaWxlLmZpbGVOdW1iZXJ9LyR7Q0hBUkFDVEVSX0ZJTEVTLmxlbmd0aH0gXHUwMEI3ICR7ZmlsZS5kaWZmaWN1bHR5TGFiZWx9PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWNlbnRlclwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0IGNsb2NrLXN0YXQgJHtpc0xvd0Nsb2NrID8gJ2lzLWxvdycgOiAnJ31cIiBkYXRhLWNsb2NrLXdyYXA+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPlNUVURJTyBDTE9DSzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiIGRhdGEtY2xvY2s+JHtmb3JtYXRDbG9jayh0aGlzLnRpbWVSZW1haW5pbmcpfTwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1zdGF0XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1sYWJlbFwiPkJBREdFUzwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LXZhbFwiPiR7cGlubmVkQ291bnR9IC8gJHtmaWxlLnRyYWl0cy5sZW5ndGh9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXN0YXRcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+U0NPUkU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC12YWxcIj4ke3RoaXMuc2NvcmV9PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXJpZ2h0XCI+XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiaWNvbi1idG5cIiBkYXRhLWFjdGlvbj1cIm11dGVcIiBhcmlhLWxhYmVsPVwiVG9nZ2xlIGF1ZGlvXCI+XG4gICAgICAgICAgICAgICR7dGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnfVxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvaGVhZGVyPlxuXG4gICAgICAgIDxtYWluIGNsYXNzPVwiZGVzay13b3Jrc3BhY2VcIj5cbiAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInBvcnRmb2xpby1jb2x1bW5cIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0Zm9saW8tc2hlZXRcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvcnRmb2xpby1oZWFkZXJcIj5cbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9sYXJvaWQtZnJhbWVcIj5cbiAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb2xhcm9pZC13ZWxsXCI+XG4gICAgICAgICAgICAgICAgICAgIDxpbWcgc3JjPVwiJHtmaWxlLnBvcnRyYWl0UGF0aH1cIiBhbHQ9XCIke2ZpbGUubmFtZX1cIiAvPlxuICAgICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9sYXJvaWQtbmFtZVwiPiR7ZmlsZS5uYW1lfTwvZGl2PlxuICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJwb3J0Zm9saW8tYmlvXCI+XG4gICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9ydGZvbGlvLWtpY2tlclwiPkNBU1RJTkcgUE9SVEZPTElPIFx1MDBCNyAjMCR7ZmlsZS5maWxlTnVtYmVyfTwvZGl2PlxuICAgICAgICAgICAgICAgICAgPGgyIGNsYXNzPVwicG9ydGZvbGlvLW5hbWVcIj4ke2ZpbGUubmFtZX08L2gyPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInBvcnRmb2xpby1zdG9yeVwiPlx1MjAxQyR7ZmlsZS5zdG9yeVRpdGxlfVx1MjAxRCBcdTAwQjcgJHtmaWxlLnJvbGVUaXRsZX08L2Rpdj5cbiAgICAgICAgICAgICAgICAgIDxwIGNsYXNzPVwicG9ydGZvbGlvLXN5bm9wc2lzXCI+JHtmaWxlLnN5bm9wc2lzfTwvcD5cbiAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyYWl0cy1saXN0XCI+XG4gICAgICAgICAgICAgICAgJHt0cmFpdHNIdG1sfVxuICAgICAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwicG9ydGZvbGlvLWZvb3RlclwiPlxuICAgICAgICAgICAgICAgIDxzcGFuPkJBQ0tTVEFHRSBMSVRFUkFSWSBDQVNUSU5HIEFHRU5DWTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXR1cy1waWxsICR7c2hvd1N0YW1wID8gJ2lzLWFwcHJvdmVkJyA6ICcnfVwiPlxuICAgICAgICAgICAgICAgICAgJHtzaG93U3RhbXAgPyAnXHUyNzEzIFNFQUxFRCAmIEFQUFJPVkVEJyA6IGBQRU5ESU5HIFx1MDBCNyAke3Bpbm5lZENvdW50fS8ke2ZpbGUudHJhaXRzLmxlbmd0aH0gVkVSSUZJRURgfVxuICAgICAgICAgICAgICAgIDwvc3Bhbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgJHtzaG93U3RhbXAgPyAnPGRpdiBjbGFzcz1cImFwcHJvdmVkLXN0YW1wXCIgYXJpYS1sYWJlbD1cIkFwcHJvdmVkXCI+QVBQUk9WRUQ8L2Rpdj4nIDogJyd9XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L3NlY3Rpb24+XG5cbiAgICAgICAgICA8c2VjdGlvbiBjbGFzcz1cInRyYXktY29sdW1uXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NyaXB0LXRyYXlcIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktaGVhZGVyXCI+XG4gICAgICAgICAgICAgICAgPGRpdj5cbiAgICAgICAgICAgICAgICAgIDxoMyBjbGFzcz1cInRyYXktdGl0bGVcIj5TY3JpcHQgRXZpZGVuY2UgQ2FyZHM8L2gzPlxuICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRyYXktc3VidGl0bGVcIj5NYXRjaCBxdW90ZXMgJmFtcDsgYWN0aW9ucyB0byBwcm92ZSBlYWNoIHRyYWl0PC9kaXY+XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ0cmF5LWNvdW50XCI+JHtyZW1haW5pbmdDYXJkcy5sZW5ndGh9IGxlZnQ8L3NwYW4+XG4gICAgICAgICAgICAgIDwvZGl2PlxuXG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay1iYXIgZmVlZGJhY2stJHt0aGlzLmZlZWRiYWNrS2luZH1cIiByb2xlPVwic3RhdHVzXCI+XG4gICAgICAgICAgICAgICAgJHt0aGlzLmZlZWRiYWNrVGV4dH1cbiAgICAgICAgICAgICAgPC9kaXY+XG5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cImNhcmRzLXN0YWNrXCI+XG4gICAgICAgICAgICAgICAgJHtcbiAgICAgICAgICAgICAgICAgIHJlbWFpbmluZ0NhcmRzLmxlbmd0aCA+IDBcbiAgICAgICAgICAgICAgICAgICAgPyBjYXJkc0h0bWxcbiAgICAgICAgICAgICAgICAgICAgOiAnPGRpdiBjbGFzcz1cInRyYXktZW1wdHlcIj5BbGwgbmVlZGVkIGV2aWRlbmNlIGhhcyBiZWVuIHBpbm5lZCE8L2Rpdj4nXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvc2VjdGlvbj5cbiAgICAgICAgPC9tYWluPlxuXG4gICAgICAgICR7YXBwcm92ZWRNb2RhbEh0bWx9XG4gICAgICAgICR7dGltZW91dE1vZGFsSHRtbH1cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBCaW5kIGNvbnRyb2xzXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwib3Blbi1maWxlc1wiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlbkZpbGVTZWxlY3QoKSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwibXV0ZVwiXScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpKTtcblxuICAgIC8vIEJpbmQgVHJhaXQgU2xvdCB0YXAvY2xpY2sgKGZvciBjbGljay10by1waW4pXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJ1tkYXRhLXRyYWl0LXNsb3RdJykuZm9yRWFjaCgoc2xvdEVsKSA9PiB7XG4gICAgICBjb25zdCB0cmFpdElkID0gc2xvdEVsLmRhdGFzZXQudHJhaXRTbG90O1xuICAgICAgaWYgKCF0cmFpdElkKSByZXR1cm47XG4gICAgICBzbG90RWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkICYmICF0aGlzLnBpbm5lZEJ5VHJhaXRbdHJhaXRJZF0pIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRQaW4odGhpcy5zZWxlY3RlZENhcmRJZCwgdHJhaXRJZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQmluZCBFdmlkZW5jZSBDYXJkcyAocG9pbnRlciBkcmFnICsgdGFwIHNlbGVjdClcbiAgICB0aGlzLnVpUm9vdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtZXZpZGVuY2UtY2FyZF0nKS5mb3JFYWNoKChjYXJkRWwpID0+IHtcbiAgICAgIGNvbnN0IGNhcmRJZCA9IGNhcmRFbC5kYXRhc2V0LmV2aWRlbmNlQ2FyZDtcbiAgICAgIGlmICghY2FyZElkKSByZXR1cm47XG4gICAgICBjYXJkRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4gdGhpcy5vbkNhcmRQb2ludGVyRG93bihlLCBjYXJkSWQsIGNhcmRFbCkpO1xuICAgIH0pO1xuXG4gICAgLy8gQmluZCBNb2RhbCBidXR0b25zXG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwibmV4dC1maWxlXCJdJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmFjdGl2ZUZpbGVJbmRleCArIDEpICUgQ0hBUkFDVEVSX0ZJTEVTLmxlbmd0aDtcbiAgICAgIHRoaXMuc3RhcnRGaWxlKG5leHRJZHgpO1xuICAgIH0pO1xuICAgIHRoaXMudWlSb290LnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLWFjdGlvbj1cInJldHJ5LWZpbGVcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0RmlsZSh0aGlzLmFjdGl2ZUZpbGVJbmRleCk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QucXVlcnlTZWxlY3RvcignW2RhdGEtYWN0aW9uPVwibW9kYWwtZmlsZXNcIl0nKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm9wZW5GaWxlU2VsZWN0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQXBwcm92ZWRNb2RhbEh0bWwoZmlsZTogQ2hhcmFjdGVyRmlsZURlZiwgcmVzdWx0OiBBY3RpdmVSb3VuZFJlc3VsdCk6IHN0cmluZyB7XG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMuYWN0aXZlRmlsZUluZGV4IDwgQ0hBUkFDVEVSX0ZJTEVTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgbmV4dEZpbGUgPSBoYXNOZXh0ID8gQ0hBUkFDVEVSX0ZJTEVTW3RoaXMuYWN0aXZlRmlsZUluZGV4ICsgMV0gOiBudWxsO1xuICAgIGNvbnN0IHByYWlzZSA9XG4gICAgICByZXN1bHQuZ3JhZGUgPT09ICdTJ1xuICAgICAgICA/ICdDYXN0aW5nIEdlbSEgRmxhd2xlc3MgbGl0ZXJhcnkgZXllISdcbiAgICAgICAgOiByZXN1bHQuZ3JhZGUgPT09ICdBJ1xuICAgICAgICAgID8gJ1N0ZWxsYXIgQ2FzdGluZyBDYWxsISdcbiAgICAgICAgICA6ICdQb3J0Zm9saW8gQXBwcm92ZWQhJztcblxuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1tb2RhbFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJyZXN1bHQtc2VhbCBncmFkZS0ke3Jlc3VsdC5ncmFkZX1cIj4ke3Jlc3VsdC5ncmFkZX08L2Rpdj5cbiAgICAgICAgICA8aDIgY2xhc3M9XCJyZXN1bHQtdGl0bGVcIj4ke3ByYWlzZX08L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwicmVzdWx0LXN1YlwiPiR7ZmlsZS5uYW1lfVx1MjAxOXMgcG9ydGZvbGlvIGlzIG9mZmljaWFsbHkgYXBwcm92ZWQgZm9yIHRoZSBzdGFnZS48L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1zdGFyc1wiPiR7dGhpcy5yZW5kZXJTdGFycyhyZXN1bHQuc3RhcnMpfTwvZGl2PlxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdj48c3Bhbj5TY29yZTwvc3Bhbj48c3Ryb25nPiR7cmVzdWx0LnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgICAgPGRpdj48c3Bhbj5UaW1lIExlZnQ8L3NwYW4+PHN0cm9uZz4ke2Zvcm1hdENsb2NrKHJlc3VsdC50aW1lUmVtYWluaW5nKX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICAgIDxkaXY+PHNwYW4+TWlzdGFrZXM8L3NwYW4+PHN0cm9uZz4ke3Jlc3VsdC5taXN0YWtlc308L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cblxuICAgICAgICAgICR7XG4gICAgICAgICAgICByZXN1bHQudW5sb2NrZWROZXh0ICYmIG5leHRGaWxlXG4gICAgICAgICAgICAgID8gYDxkaXYgY2xhc3M9XCJ1bmxvY2stYmFubmVyXCI+XHUyNjA1IFVubG9ja2VkIEZpbGUgIyR7bmV4dEZpbGUuZmlsZU51bWJlcn06ICR7bmV4dEZpbGUubmFtZX0hPC9kaXY+YFxuICAgICAgICAgICAgICA6ICFoYXNOZXh0XG4gICAgICAgICAgICAgICAgPyBgPGRpdiBjbGFzcz1cInVubG9jay1iYW5uZXJcIj5cdUQ4M0NcdURGQUQgQWxsIDUgU3Rvcnlib29rIEhlcm9lcyBBcHByb3ZlZCEgQnJhdm8sIERpcmVjdG9yITwvZGl2PmBcbiAgICAgICAgICAgICAgICA6ICcnXG4gICAgICAgICAgfVxuXG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgICR7XG4gICAgICAgICAgICAgIGhhc05leHRcbiAgICAgICAgICAgICAgICA/IGA8YnV0dG9uIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBkYXRhLWFjdGlvbj1cIm5leHQtZmlsZVwiPk5leHQgRmlsZSBcdTIxOTI8L2J1dHRvbj5gXG4gICAgICAgICAgICAgICAgOiBgPGJ1dHRvbiBjbGFzcz1cImJ0bi1wcmltYXJ5XCIgZGF0YS1hY3Rpb249XCJtb2RhbC1maWxlc1wiPkNhc3RpbmcgQm9hcmQ8L2J1dHRvbj5gXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGRhdGEtYWN0aW9uPVwicmV0cnktZmlsZVwiPlJlcGxheTwvYnV0dG9uPlxuICAgICAgICAgICAgJHtoYXNOZXh0ID8gYDxidXR0b24gY2xhc3M9XCJidG4tZ2hvc3QtZGFya1wiIGRhdGEtYWN0aW9uPVwibW9kYWwtZmlsZXNcIj5BbGwgRmlsZXM8L2J1dHRvbj5gIDogJyd9XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaW1lb3V0TW9kYWxIdG1sKGZpbGU6IENoYXJhY3RlckZpbGVEZWYpOiBzdHJpbmcge1xuICAgIHJldHVybiBgXG4gICAgICA8ZGl2IGNsYXNzPVwibW9kYWwtYmFja2Ryb3BcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInJlc3VsdC1tb2RhbCBpcy10aW1lb3V0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpbWVvdXQtaWNvblwiPlx1MjNGMDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cInJlc3VsdC10aXRsZVwiPkN1cnRhaW4gQ2FsbCBcdTIwMTQgVGltZVx1MjAxOXMgVXAhPC9oMj5cbiAgICAgICAgICA8cCBjbGFzcz1cInJlc3VsdC1zdWJcIj5cbiAgICAgICAgICAgIFRoZSBzdHVkaW8gY2xvY2sgcmFuIG91dCBiZWZvcmUgJHtmaWxlLm5hbWV9XHUyMDE5cyB0cmFpdHMgd2VyZSBhbGwgYmFja2VkIGJ5IGV2aWRlbmNlLiBHaXZlIGl0IGFub3RoZXIgdGFrZSFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4tcHJpbWFyeVwiIGRhdGEtYWN0aW9uPVwicmV0cnktZmlsZVwiPlRyeSBBZ2FpbjwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJ0bi1zZWNvbmRhcnlcIiBkYXRhLWFjdGlvbj1cIm1vZGFsLWZpbGVzXCI+QWxsIEZpbGVzPC9idXR0b24+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgYDtcbiAgfVxuXG4gIC8vIC0tLS0gUHVibGljIEdhbWVIYW5kbGUgZm9yIHBmLXBsYXl0ZXN0ICYgZGVidWdnaW5nIC0tLS1cblxuICBwdWJsaWMgZ2V0SGFuZGxlKCk6IEdhbWVIYW5kbGUge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHJldHVybiB7XG4gICAgICBnZXQgc3RhdGUoKTogUHVibGljR2FtZVN0YXRlIHtcbiAgICAgICAgY29uc3QgZmlsZSA9IHNlbGYuZ2V0QWN0aXZlRmlsZSgpO1xuICAgICAgICBjb25zdCBtYXBwZWRTY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgICAgICBzZWxmLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCBzZWxmLnNjcmVlbiA9PT0gJ3NlbGVjdCdcbiAgICAgICAgICAgID8gJ3RpdGxlJ1xuICAgICAgICAgICAgOiBzZWxmLnNjcmVlbiA9PT0gJ3RpbWVvdXQnXG4gICAgICAgICAgICAgID8gJ2dhbWVvdmVyJ1xuICAgICAgICAgICAgICA6ICdwbGF5aW5nJztcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IG1hcHBlZFNjcmVlbixcbiAgICAgICAgICB1aVNjcmVlbjogc2VsZi5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNlbGYuc2NyZWVuID09PSAncGxheWluZycgfHwgc2VsZi5zY3JlZW4gPT09ICdhcHByb3ZlZCcgPyBzZWxmLnNjb3JlIDogc2VsZi50b3RhbFNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNQVhfTElWRVNfRElTUExBWSAtIHNlbGYubWlzdGFrZXMpLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgZmlsZUluZGV4OiBzZWxmLmFjdGl2ZUZpbGVJbmRleCxcbiAgICAgICAgICAgIGZpbGVOYW1lOiBmaWxlLm5hbWUsXG4gICAgICAgICAgICBwaW5uZWRDb3VudDogT2JqZWN0LmtleXMoc2VsZi5waW5uZWRCeVRyYWl0KS5sZW5ndGgsXG4gICAgICAgICAgICB0b3RhbFRyYWl0czogZmlsZS50cmFpdHMubGVuZ3RoLFxuICAgICAgICAgICAgdGltZVJlbWFpbmluZzogTWF0aC5yb3VuZChzZWxmLnRpbWVSZW1haW5pbmcgKiAxMDApIC8gMTAwLFxuICAgICAgICAgICAgbWlzdGFrZXM6IHNlbGYubWlzdGFrZXMsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB1bmxvY2tlZENvdW50OiBzZWxmLnNhdmUudW5sb2NrZWRDb3VudCxcbiAgICAgICAgICBtdXRlZDogc2VsZi5hdWRpby5pc011dGVkKCksXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCB0b3RhbCA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgICAgICBjb25zdCBkdCA9IDEgLyA2MDtcbiAgICAgICAgbGV0IGVsYXBzZWQgPSAwO1xuICAgICAgICB3aGlsZSAoZWxhcHNlZCA8IHRvdGFsKSB7XG4gICAgICAgICAgY29uc3Qgc3RlcER0ID0gTWF0aC5taW4oZHQsIHRvdGFsIC0gZWxhcHNlZCk7XG4gICAgICAgICAgc2VsZi5zdGVwKHN0ZXBEdCk7XG4gICAgICAgICAgZWxhcHNlZCArPSBzdGVwRHQ7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5meC5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoZmlsZUluZGV4PzogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGlmICh0eXBlb2YgZmlsZUluZGV4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNlbGYuc3RhcnRGaWxlKGZpbGVJbmRleCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5zdGFydE5leHRQbGF5YWJsZUZpbGUoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9wZW5GaWxlU2VsZWN0KCk6IHZvaWQge1xuICAgICAgICBzZWxmLm9wZW5GaWxlU2VsZWN0KCk7XG4gICAgICB9LFxuICAgICAgcGluRXZpZGVuY2UoY2FyZElkOiBzdHJpbmcsIHRyYWl0SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5hdHRlbXB0UGluKGNhcmRJZCwgdHJhaXRJZCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyUGVuZGluZ1RpbWVycygpO1xuICAgIGlmICh0aGlzLnJhZklkKSB3aW5kb3cuY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLmZ4LmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJhY2tzdGFnZVRyYWl0R2FtZSB9IGZyb20gJy4vZ2FtZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgaWYgZm9udHMgQVBJIGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGZ4Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z4LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcblxuICBpZiAoIWNhbnZhcyB8fCAhZnhDYW52YXMgfHwgIXVpUm9vdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjZGVzay1jYW52YXMsICNmeC1jYW52YXMsIG9yICN1aS1yb290IG1vdW50IGVsZW1lbnRzJyk7XG4gIH1cblxuICBjb25zdCBnYW1lID0gbmV3IEJhY2tzdGFnZVRyYWl0R2FtZShjYW52YXMsIGZ4Q2FudmFzLCB1aVJvb3QpO1xuICB3aW5kb3cuZ2FtZSA9IGdhbWUuZ2V0SGFuZGxlKCk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFBQSxXQUFTLHVCQUF1QixNQUFNO0FBQUUsUUFBSSxTQUFTLFFBQVE7QUFBRSxZQUFNLElBQUksZUFBZSwyREFBMkQ7QUFBQSxJQUFHO0FBQUUsV0FBTztBQUFBLEVBQU07QUFFckssV0FBUyxlQUFlLFVBQVUsWUFBWTtBQUFFLGFBQVMsWUFBWSxPQUFPLE9BQU8sV0FBVyxTQUFTO0FBQUcsYUFBUyxVQUFVLGNBQWM7QUFBVSxhQUFTLFlBQVk7QUFBQSxFQUFZO0FBWXRMLE1BQUksVUFBVTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsU0FBUztBQUFBLElBQ1QsZ0JBQWdCO0FBQUEsSUFDaEIsT0FBTztBQUFBLE1BQ0wsWUFBWTtBQUFBLElBQ2Q7QUFBQSxFQUNGO0FBUEEsTUFRSSxZQUFZO0FBQUEsSUFDZCxVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsSUFDWCxPQUFPO0FBQUEsRUFDVDtBQVpBLE1BYUk7QUFiSixNQWNJO0FBZEosTUFlSTtBQWZKLE1BZ0JJLFVBQVU7QUFoQmQsTUFpQkksV0FBVyxJQUFJO0FBakJuQixNQWtCSSxPQUFPLEtBQUssS0FBSztBQWxCckIsTUFtQkksV0FBVyxPQUFPO0FBbkJ0QixNQW9CSSxRQUFRO0FBcEJaLE1BcUJJLFFBQVEsS0FBSztBQXJCakIsTUFzQkksT0FBTyxLQUFLO0FBdEJoQixNQXVCSSxPQUFPLEtBQUs7QUF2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LGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxVQUFVLFdBQTBCO0FBQ2xDLGNBQUksT0FBTyxjQUFjLFVBQVU7QUFDakMsaUJBQUssVUFBVSxTQUFTO0FBQUEsVUFDMUIsT0FBTztBQUNMLGlCQUFLLHNCQUFzQjtBQUFBLFVBQzdCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsaUJBQXVCO0FBQ3JCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxZQUFZLFFBQWdCLFNBQTBCO0FBQ3BELGlCQUFPLEtBQUssV0FBVyxRQUFRLE9BQU87QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixXQUFLLG1CQUFtQjtBQUN4QixVQUFJLEtBQUssTUFBTyxRQUFPLHFCQUFxQixLQUFLLEtBQUs7QUFDdEQsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxHQUFHLFFBQVE7QUFBQSxJQUNsQjtBQUFBLEVBQ0Y7OztBQzFrQ0EsaUJBQWUsT0FBc0I7QUFDbkMsUUFBSTtBQUNGLFlBQU0sU0FBUyxNQUFNO0FBQUEsSUFDdkIsUUFBUTtBQUFBLElBRVI7QUFFQSxVQUFNLFNBQVMsU0FBUyxlQUFlLGFBQWE7QUFDcEQsVUFBTSxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQ3BELFVBQU0sU0FBUyxTQUFTLGVBQWUsU0FBUztBQUVoRCxRQUFJLENBQUMsVUFBVSxDQUFDLFlBQVksQ0FBQyxRQUFRO0FBQ25DLFlBQU0sSUFBSSxNQUFNLDhEQUE4RDtBQUFBLElBQ2hGO0FBRUEsVUFBTSxPQUFPLElBQUksbUJBQW1CLFFBQVEsVUFBVSxNQUFNO0FBQzVELFdBQU8sT0FBTyxLQUFLLFVBQVU7QUFBQSxFQUMvQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiX2lzU3RyaW5nIiwgIl9pc0Z1bmN0aW9uIiwgIl9pc051bWJlciIsICJfaXNVbmRlZmluZWQiLCAiX2lzT2JqZWN0IiwgIl9pc05vdEZhbHNlIiwgIl93aW5kb3dFeGlzdHMiLCAiX2lzRnVuY09yU3RyaW5nIiwgIl9pbnN0YWxsIiwgIl9taXNzaW5nUGx1Z2luIiwgIl93YXJuIiwgIl9hZGRHbG9iYWwiLCAiX2VtcHR5RnVuYyIsICJfaGFybmVzcyIsICJfZ2V0Q2FjaGUiLCAiX2dldFByb3BlcnR5IiwgIl9mb3JFYWNoTmFtZSIsICJfcm91bmQiLCAiX3JvdW5kUHJlY2lzZSIsICJfcGFyc2VSZWxhdGl2ZSIsICJfYXJyYXlDb250YWluc0FueSIsICJfbGF6eVJlbmRlciIsICJfaXNSZXZlcnRXb3J0aHkiLCAiX2xhenlTYWZlUmVuZGVyIiwgIl9udW1lcmljSWZQb3NzaWJsZSIsICJfcGFzc1Rocm91Z2giLCAiX3NldERlZmF1bHRzIiwgImRlZmF1bHRzIiwgIl9zZXRLZXlmcmFtZURlZmF1bHRzIiwgIl9tZXJnZSIsICJfbWVyZ2VEZWVwIiwgIl9jb3B5RXhjbHVkaW5nIiwgIl9pbmhlcml0RGVmYXVsdHMiLCAiX2FycmF5c01hdGNoIiwgIl9hZGRMaW5rZWRMaXN0SXRlbSIsICJfcmVtb3ZlTGlua2VkTGlzdEl0ZW0iLCAiX3JlbW92ZUZyb21QYXJlbnQiLCAiX3VuY2FjaGUiLCAiX3JlY2FjaGVBbmNlc3RvcnMiLCAiX3Jld2luZFN0YXJ0QXQiLCAiX2hhc05vUGF1c2VkQW5jZXN0b3JzIiwgIl9lbGFwc2VkQ3ljbGVEdXJhdGlvbiIsICJfYW5pbWF0aW9uQ3ljbGUiLCAiX3BhcmVudFRvQ2hpbGRUb3RhbFRpbWUiLCAiX3NldEVuZCIsICJfYWxpZ25QbGF5aGVhZCIsICJfcG9zdEFkZENoZWNrcyIsICJ0aW1lbGluZSIsICJfYWRkVG9UaW1lbGluZSIsICJfc2Nyb2xsVHJpZ2dlciIsICJfYXR0ZW1wdEluaXRUd2VlbiIsICJfcGFyZW50UGxheWhlYWRJc0JlZm9yZVN0YXJ0IiwgIl9pc0Zyb21PckZyb21TdGFydCIsICJfcmVuZGVyWmVyb0R1cmF0aW9uVHdlZW4iLCAiX2ZpbmROZXh0UGF1c2VUd2VlbiIsICJfc2V0RHVyYXRpb24iLCAiX29uVXBkYXRlVG90YWxEdXJhdGlvbiIsICJfcGFyc2VQb3NpdGlvbiIsICJfY3JlYXRlVHdlZW5UeXBlIiwgIl9jb25kaXRpb25hbFJldHVybiIsICJfY2xhbXAiLCAiZ2V0VW5pdCIsICJjbGFtcCIsICJfaXNBcnJheUxpa2UiLCAiX2ZsYXR0ZW4iLCAidG9BcnJheSIsICJzZWxlY3RvciIsICJzaHVmZmxlIiwgImRpc3RyaWJ1dGUiLCAiX3JvdW5kTW9kaWZpZXIiLCAic25hcCIsICJyYW5kb20iLCAicGlwZSIsICJ1bml0aXplIiwgIm5vcm1hbGl6ZSIsICJfd3JhcEFycmF5IiwgIndyYXAiLCAidmFsdWUiLCAid3JhcFlveW8iLCAiX3JlcGxhY2VSYW5kb20iLCAibWFwUmFuZ2UiLCAiaW50ZXJwb2xhdGUiLCAicCIsICJmdW5jIiwgImkiLCAiX2dldExhYmVsSW5EaXJlY3Rpb24iLCAiX2NhbGxiYWNrIiwgImNvbnRleHQiLCAiX2ludGVycnVwdCIsICJfY3JlYXRlUGx1Z2luIiwgImNvbmZpZyIsICJfaHVlIiwgInNwbGl0Q29sb3IiLCAiX2NvbG9yT3JkZXJEYXRhIiwgInYiLCAiX2Zvcm1hdENvbG9ycyIsICJfY29sb3JTdHJpbmdGaWx0ZXIiLCAiX2xpc3RlbmVycyIsICJfdGljayIsICJfd2FrZSIsICJfcGFyc2VPYmplY3RJblN0cmluZyIsICJfdmFsdWVJblBhcmVudGhlc2VzIiwgIl9jb25maWdFYXNlRnJvbVN0cmluZyIsICJfaW52ZXJ0RWFzZSIsICJfcGFyc2VFYXNlIiwgIl9pbnNlcnRFYXNlIiwgImVhc2VPdXQiLCAiZWFzZUluT3V0IiwgIl9lYXNlSW5PdXRGcm9tT3V0IiwgIl9jb25maWdFbGFzdGljIiwgImFtcGxpdHVkZSIsICJwZXJpb2QiLCAiX2NvbmZpZ0JhY2siLCAib3ZlcnNob290IiwgIkdTQ2FjaGUiLCAiQW5pbWF0aW9uIiwgIl9yZXNvbHZlIiwgIlRpbWVsaW5lIiwgInJlbmRlciIsICJnZXRCeUlkIiwgImdldFR3ZWVuc09mIiwgIl9hZGRDb21wbGV4U3RyaW5nUHJvcFR3ZWVuIiwgIl9hZGRQcm9wVHdlZW4iLCAiX3Byb2Nlc3NWYXJzIiwgIl9jaGVja1BsdWdpbiIsICJfaW5pdFR3ZWVuIiwgIl91cGRhdGVQcm9wVHdlZW5zIiwgIl9hZGRBbGlhc2VzVG9WYXJzIiwgIl9wYXJzZUtleWZyYW1lIiwgIl9wYXJzZUZ1bmNPclN0cmluZyIsICJUd2VlbiIsICJhIiwgIl9zZXR0ZXJQbGFpbiIsICJfc2V0dGVyRnVuYyIsICJfc2V0dGVyRnVuY1dpdGhQYXJhbSIsICJfc2V0dGVyQXR0cmlidXRlIiwgIl9nZXRTZXR0ZXIiLCAiX3JlbmRlclBsYWluIiwgIl9yZW5kZXJCb29sZWFuIiwgIl9yZW5kZXJDb21wbGV4U3RyaW5nIiwgIl9yZW5kZXJQcm9wVHdlZW5zIiwgIl9hZGRQbHVnaW5Nb2RpZmllciIsICJfa2lsbFByb3BUd2VlbnNPZiIsICJfc2V0dGVyV2l0aE1vZGlmaWVyIiwgIl9zb3J0UHJvcFR3ZWVuc0J5UHJpb3JpdHkiLCAiUHJvcFR3ZWVuIiwgIl9kaXNwYXRjaCIsICJfb25NZWRpYUNoYW5nZSIsICJDb250ZXh0IiwgImYiLCAibWF0Y2hNZWRpYSIsICJ0IiwgIk1hdGNoTWVkaWEiLCAicHJvcGVydHkiLCAidW5pdCIsICJ1bmNhY2hlIiwgIl9zZXREZWZhdWx0czIiLCAiX2dldFBsdWdpblByb3BUd2VlbiIsICJfYWRkTW9kaWZpZXJzIiwgIl9idWlsZE1vZGlmaWVyUGx1Z2luIiwgImluaXQiLCAidHdlZW4iLCAibmFtZSIsICJfd2luIiwgIl9kb2MiLCAiX3JldmVydGluZyIsICJfd2luZG93RXhpc3RzIiwgIl9iaWdOdW0iLCAiX3JlbmRlckNTU1Byb3AiLCAiX3JlbmRlclByb3BXaXRoRW5kIiwgIl9yZW5kZXJDU1NQcm9wV2l0aEJlZ2lubmluZyIsICJfcmVuZGVyQ1NTUHJvcFdpdGhCZWdpbm5pbmdBbmRFbmQiLCAiX3JlbmRlclJvdW5kZWRDU1NQcm9wIiwgIl9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlIiwgIl9yZW5kZXJOb25Ud2VlbmluZ1ZhbHVlT25seUF0RW5kIiwgIl9zZXR0ZXJDU1NTdHlsZSIsICJfc2V0dGVyQ1NTUHJvcCIsICJfc2V0dGVyVHJhbnNmb3JtIiwgIl9zZXR0ZXJTY2FsZSIsICJfc2V0dGVyU2NhbGVXaXRoUmVuZGVyIiwgIl9zZXR0ZXJUcmFuc2Zvcm1XaXRoUmVuZGVyIiwgIl9zYXZlU3R5bGUiLCAiX3JlbW92ZUluZGVwZW5kZW50VHJhbnNmb3JtcyIsICJfcmV2ZXJ0U3R5bGUiLCAiX2dldFN0eWxlU2F2ZXIiLCAiX2NyZWF0ZUVsZW1lbnQiLCAiX2dldENvbXB1dGVkUHJvcGVydHkiLCAiX2NoZWNrUHJvcFByZWZpeCIsICJfaW5pdENvcmUiLCAiX2dldFJlcGFyZW50ZWRDbG9uZUJCb3giLCAiX2dldEF0dHJpYnV0ZUZhbGxiYWNrcyIsICJfZ2V0QkJveCIsICJfaXNTVkciLCAiX3JlbW92ZVByb3BlcnR5IiwgIl9hZGROb25Ud2VlbmluZ1BUIiwgIl9jb252ZXJ0VG9Vbml0IiwgIl9nZXQiLCAiX3R3ZWVuQ29tcGxleENTU1N0cmluZyIsICJfY29udmVydEtleXdvcmRzVG9QZXJjZW50YWdlcyIsICJfcmVuZGVyQ2xlYXJQcm9wcyIsICJfaXNOdWxsVHJhbnNmb3JtIiwgIl9nZXRDb21wdXRlZFRyYW5zZm9ybU1hdHJpeEFzQXJyYXkiLCAiX2dldE1hdHJpeCIsICJfYXBwbHlTVkdPcmlnaW4iLCAiX3BhcnNlVHJhbnNmb3JtIiwgIl9maXJzdFR3b09ubHkiLCAiX2FkZFB4VHJhbnNsYXRlIiwgIl9yZW5kZXJOb24zRFRyYW5zZm9ybXMiLCAiX3JlbmRlckNTU1RyYW5zZm9ybXMiLCAiX3JlbmRlclNWR1RyYW5zZm9ybXMiLCAiX2FkZFJvdGF0aW9uYWxQcm9wVHdlZW4iLCAiX2Fzc2lnbiIsICJfYWRkUmF3VHJhbnNmb3JtUFRzIiwgImluaXQiLCAicmVuZGVyIl0KfQo=
