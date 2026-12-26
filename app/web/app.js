// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var t = {}, n = [], r = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, T = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), E = 1e4, D = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > E && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, O = /-\w/g, k = /* @__PURE__ */ D((e) => e.replace(O, (e) => e.slice(1).toUpperCase())), A = /\B([A-Z])/g, j = /* @__PURE__ */ D((e) => e.replace(A, "-$1").toLowerCase()), M = /* @__PURE__ */ D((e) => e.charAt(0).toUpperCase() + e.slice(1)), ee = /* @__PURE__ */ D((e) => e ? `on${M(e)}` : ""), N = (e, t) => !Object.is(e, t), P = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, te = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ne = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, re = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, ie, ae = () => ie ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function oe(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? ue(r) : oe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var se = /;(?![^(]*\))/g, ce = /:([^]+)/, le = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ue(e) {
	let t = {};
	return e.replace(le, (e) => e.startsWith("/*") ? "" : e).split(se).forEach((e) => {
		if (e) {
			let n = e.split(ce);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function de(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = de(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var fe = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function pe(e) {
	return !!e || e === "";
}
function me(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = ve(e[i], t[i], n);
	return r;
}
function he(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && ve(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function ge(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? he(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !ve(e[r], t[r], n)) return !1;
	}
	return be(e) === be(t);
}
function _e(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function ve(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? _e(e, t, n, me) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : _e(e, t, n, ge) : String(e) === String(t))));
}
function ye(e, t) {
	return e.findIndex((e) => ve(e, t));
}
function be(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var xe = (e) => !!(e && e.__v_isRef === !0), F = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? xe(e) ? F(e.value) : JSON.stringify(e, Se, 2) : String(e), Se = (e, t) => xe(t) ? Se(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Ce(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Ce(e)) } : _(t) ? Ce(t) : v(t) && !d(t) && !C(t) ? String(t) : t, Ce = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, we, Te = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && we && (we.active ? (this.parent = we, this.index = (we.scopes || (we.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = we;
			try {
				return we = this, e();
			} finally {
				we = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = we, we = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (we === this) we = this.prevScope;
			else {
				let e = we;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function Ee() {
	return we;
}
var De, Oe = /* @__PURE__ */ new WeakSet(), ke = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, we && (we.active ? we.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Oe.has(this) && (Oe.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ne(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Ke(this), Ie(this);
		let e = De, t = He;
		De = this, He = !0;
		try {
			return this.fn();
		} finally {
			Le(this), De = e, He = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Be(e);
			this.deps = this.depsTail = void 0, Ke(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Oe.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Re(this) && this.run();
	}
	get dirty() {
		return Re(this);
	}
}, Ae = 0, je, Me;
function Ne(e, t = !1) {
	e.flags |= 8, t ? (e.next = Me, Me = e) : (e.next = je, je = e);
}
function Pe() {
	Ae++;
}
function Fe() {
	if (--Ae > 0) return;
	if (Me) {
		let e = Me;
		for (Me = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; je;) {
		let t = je;
		for (je = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function Ie(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Le(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Be(r), Ve(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Re(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (ze(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function ze(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qe) || (e.globalVersion = qe, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Re(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = De, r = He;
	De = e, He = !0;
	try {
		Ie(e);
		let n = e.fn(e._value);
		(t.version === 0 || N(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		De = n, He = r, Le(e), e.flags &= -3;
	}
}
function Be(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Be(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ve(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var He = !0, Ue = [];
function We() {
	Ue.push(He), He = !1;
}
function Ge() {
	let e = Ue.pop();
	He = e === void 0 || e;
}
function Ke(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = De;
		De = void 0;
		try {
			t();
		} finally {
			De = e;
		}
	}
}
var qe = 0, Je = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Ye = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!De || !He || De === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== De) t = this.activeLink = new Je(De, this), De.deps ? (t.prevDep = De.depsTail, De.depsTail.nextDep = t, De.depsTail = t) : De.deps = De.depsTail = t, Xe(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = De.depsTail, t.nextDep = void 0, De.depsTail.nextDep = t, De.depsTail = t, De.deps === t && (De.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, qe++, this.notify(e);
	}
	notify(e) {
		Pe();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Fe();
		}
	}
};
function Xe(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Xe(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Ze = /* @__PURE__ */ new WeakMap(), Qe = /* @__PURE__ */ Symbol(""), $e = /* @__PURE__ */ Symbol(""), et = /* @__PURE__ */ Symbol("");
function tt(e, t, n) {
	if (He && De) {
		let t = Ze.get(e);
		t || Ze.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ye()), r.map = t, r.key = n), r.track();
	}
}
function nt(e, t, n, r, i, a) {
	let o = Ze.get(e);
	if (!o) {
		qe++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Pe(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === et || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(et)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Qe)), f(e) && s(o.get($e)));
				break;
			case "delete":
				i || (s(o.get(Qe)), f(e) && s(o.get($e)));
				break;
			case "set": f(e) && s(o.get(Qe));
		}
	}
	Fe();
}
function rt(e) {
	let t = /* @__PURE__ */ I(e);
	return t === e || (tt(t, "iterate", et), /* @__PURE__ */ Ut(e)) ? t : /* @__PURE__ */ Ht(e) ? /* @__PURE__ */ Vt(e) ? t.map((e) => qt(Kt(e))) : t.map(qt) : t.map(Kt);
}
function it(e) {
	return tt(e = /* @__PURE__ */ I(e), "iterate", et), e;
}
function at(e, t) {
	return /* @__PURE__ */ Ht(e) ? qt(/* @__PURE__ */ Vt(e) ? Kt(t) : t) : Kt(t);
}
var ot = {
	__proto__: null,
	[Symbol.iterator]() {
		return st(this, Symbol.iterator, (e) => at(this, e));
	},
	concat(...e) {
		return rt(this).concat(...e.map((e) => d(e) ? rt(e) : e));
	},
	entries() {
		return st(this, "entries", (e) => (e[1] = at(this, e[1]), e));
	},
	every(e, t) {
		return ut(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return ut(this, "filter", e, t, (e) => e.map((e) => at(this, e)), arguments);
	},
	find(e, t) {
		return ut(this, "find", e, t, (e) => at(this, e), arguments);
	},
	findIndex(e, t) {
		return ut(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return ut(this, "findLast", e, t, (e) => at(this, e), arguments);
	},
	findLastIndex(e, t) {
		return ut(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return ut(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return ft(this, "includes", e);
	},
	indexOf(...e) {
		return ft(this, "indexOf", e);
	},
	join(e) {
		return rt(this).join(e);
	},
	lastIndexOf(...e) {
		return ft(this, "lastIndexOf", e);
	},
	map(e, t) {
		return ut(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return pt(this, "pop");
	},
	push(...e) {
		return pt(this, "push", e);
	},
	reduce(e, ...t) {
		return dt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return dt(this, "reduceRight", e, t);
	},
	shift() {
		return pt(this, "shift");
	},
	some(e, t) {
		return ut(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return pt(this, "splice", e);
	},
	toReversed() {
		return rt(this).toReversed();
	},
	toSorted(e) {
		return rt(this).toSorted(e);
	},
	toSpliced(...e) {
		return rt(this).toSpliced(...e);
	},
	unshift(...e) {
		return pt(this, "unshift", e);
	},
	values() {
		return st(this, "values", (e) => at(this, e));
	}
};
function st(e, t, n) {
	let r = it(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Ut(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => ct(a.next(), n), i !== lt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => ct(a._next(), n);
	}
	return a;
}
function ct(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var lt = Array.prototype;
function ut(e, t, n, r, i, a) {
	let o = it(e), s = o !== e && !/* @__PURE__ */ Ut(e), c = o[t];
	if (c !== lt[t]) {
		let t = c.apply(e, a);
		return s ? Kt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, at(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function dt(e, t, n, r) {
	let i = it(e), a = i !== e && !/* @__PURE__ */ Ut(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = at(e, t)), n.call(this, t, at(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? at(e, c) : c;
}
function ft(e, t, n) {
	let r = /* @__PURE__ */ I(e);
	tt(r, "iterate", et);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Wt(n[0]) ? (n[0] = /* @__PURE__ */ I(n[0]), r[t](...n)) : i;
}
function pt(e, t, n = []) {
	We(), Pe();
	let r = (/* @__PURE__ */ I(e))[t].apply(e, n);
	return Fe(), Ge(), r;
}
var mt = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), ht = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function gt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ I(this);
	return tt(t, "has", e), t.hasOwnProperty(e);
}
var _t = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Ft : Pt : i ? Nt : Mt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = ot[t])) return e;
			if (t === "hasOwnProperty") return gt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Jt(e) ? e : n);
		if ((_(t) ? ht.has(t) : mt(t)) || (r || tt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Jt(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ zt(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ zt(o) : /* @__PURE__ */ Lt(o) : o;
	}
}, vt = class extends _t {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Ht(i);
			if (!/* @__PURE__ */ Ut(n) && !/* @__PURE__ */ Ht(n) && (i = /* @__PURE__ */ I(i), n = /* @__PURE__ */ I(n)), !a && /* @__PURE__ */ Jt(i) && !/* @__PURE__ */ Jt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Jt(e) ? e : r);
		return e === /* @__PURE__ */ I(r) && s && (o ? N(n, i) && nt(e, "set", t, n, i) : nt(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && nt(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && ht.has(t) || tt(e, "has", t), n;
	}
	ownKeys(e) {
		return tt(e, "iterate", d(e) ? "length" : Qe), Reflect.ownKeys(e);
	}
}, yt = class extends _t {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, bt = /* @__PURE__ */ new vt(), xt = /* @__PURE__ */ new yt(), St = /* @__PURE__ */ new vt(!0), Ct = (e) => e, wt = (e) => Reflect.getPrototypeOf(e);
function Tt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ I(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Ct : t ? qt : Kt;
		return !t && tt(a, "iterate", l ? $e : Qe), s(Object.create(u), { next() {
			let { value: e, done: t } = u.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: c ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function Et(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Dt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ I(r), a = /* @__PURE__ */ I(n);
			e || (N(n, a) && tt(i, "get", n), tt(i, "get", a));
			let { has: o } = wt(i), s = t ? Ct : e ? qt : Kt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && tt(/* @__PURE__ */ I(t), "iterate", Qe), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ I(n), i = /* @__PURE__ */ I(t);
			return e || (N(t, i) && tt(r, "has", t), tt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ I(a), s = t ? Ct : e ? qt : Kt;
			return !e && tt(o, "iterate", Qe), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: Et("add"),
		set: Et("set"),
		delete: Et("delete"),
		clear: Et("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ I(this), r = wt(n), i = /* @__PURE__ */ I(e), a = !t && !/* @__PURE__ */ Ut(e) && !/* @__PURE__ */ Ht(e) ? i : e;
			return r.has.call(n, a) || N(e, a) && r.has.call(n, e) || N(i, a) && r.has.call(n, i) || (n.add(a), nt(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Ut(n) || /* @__PURE__ */ Ht(n) || (n = /* @__PURE__ */ I(n));
			let r = /* @__PURE__ */ I(this), { has: i, get: a } = wt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ I(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? N(n, s) && nt(r, "set", e, n, s) : nt(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ I(this), { has: n, get: r } = wt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ I(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && nt(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ I(this), t = e.size !== 0, n = e.clear();
			return t && nt(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Tt(r, e, t);
	}), n;
}
function Ot(e, t) {
	let n = Dt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var kt = { get: /* @__PURE__ */ Ot(!1, !1) }, At = { get: /* @__PURE__ */ Ot(!1, !0) }, jt = { get: /* @__PURE__ */ Ot(!0, !1) }, Mt = /* @__PURE__ */ new WeakMap(), Nt = /* @__PURE__ */ new WeakMap(), Pt = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap();
function It(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function Lt(e) {
	return /* @__PURE__ */ Ht(e) ? e : Bt(e, !1, bt, kt, Mt);
}
// @__NO_SIDE_EFFECTS__
function Rt(e) {
	return Bt(e, !1, St, At, Nt);
}
// @__NO_SIDE_EFFECTS__
function zt(e) {
	return Bt(e, !0, xt, jt, Pt);
}
function Bt(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = It(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return /* @__PURE__ */ Ht(e) ? /* @__PURE__ */ Vt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function I(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ I(t) : e;
}
function Gt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && te(e, "__v_skip", !0), e;
}
var Kt = (e) => v(e) ? /* @__PURE__ */ Lt(e) : e, qt = (e) => v(e) ? /* @__PURE__ */ zt(e) : e;
// @__NO_SIDE_EFFECTS__
function Jt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	return Xt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
	return Xt(e, !0);
}
function Xt(e, t) {
	return /* @__PURE__ */ Jt(e) ? e : new Zt(e, t);
}
var Zt = class {
	constructor(e, t) {
		this.dep = new Ye(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ I(e), this._value = t ? e : Kt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Ut(e) || /* @__PURE__ */ Ht(e);
		e = n ? e : /* @__PURE__ */ I(e), N(e, t) && (this._rawValue = e, this._value = n ? e : Kt(e), this.dep.trigger());
	}
};
function R(e) {
	return /* @__PURE__ */ Jt(e) ? e.value : e;
}
var Qt = {
	get: (e, t, n) => t === "__v_raw" ? e : R(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Jt(i) && !/* @__PURE__ */ Jt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function $t(e) {
	return /* @__PURE__ */ Vt(e) ? e : new Proxy(e, Qt);
}
var en = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ye(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qe - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && De !== this) return Ne(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return ze(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function tn(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new en(r, i, n);
}
var nn = {}, rn = /* @__PURE__ */ new WeakMap(), an = void 0;
function on(e, t = !1, n = an) {
	if (n) {
		let t = rn.get(n);
		t || rn.set(n, t = []), t.push(e);
	}
}
function sn(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ Ut(e) || o === !1 || o === 0 ? cn(e, 1) : cn(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ Jt(e) ? (g = () => e.value, y = /* @__PURE__ */ Ut(e)) : /* @__PURE__ */ Vt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Vt(e) || /* @__PURE__ */ Ut(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ Jt(e)) return e.value;
		if (/* @__PURE__ */ Vt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			We();
			try {
				_();
			} finally {
				Ge();
			}
		}
		let t = an;
		an = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			an = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? Infinity : o;
		g = () => cn(e(), t);
	}
	let x = Ee(), S = () => {
		m.stop(), x && x.active && c(x.effects, m);
	};
	if (s && n) {
		let e = n;
		n = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(nn) : nn, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => N(e, C[t])) : N(t, C))) {
					let e = an;
					We();
					try {
						_ && _(), an = m;
						let e = [
							t,
							C === nn ? void 0 : b && C[0] === nn ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						an = e, Ge();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new ke(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => on(e, !1, m), _ = m.onStop = () => {
		let e = rn.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			rn.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function cn(e, t = Infinity, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Jt(e)) cn(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) cn(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		cn(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) cn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && cn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function ln(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		dn(e, t, n);
	}
}
function un(e, t, n, r) {
	if (h(e)) {
		let i = ln(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			dn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(un(e[a], t, n, r));
		return i;
	}
}
function dn(e, n, r, i = !0, a = !1) {
	let o = n ? n.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = n && n.appContext.config || t;
	if (n) {
		let t = n.parent, i = n.proxy, o = `https://vuejs.org/error-reference/#runtime-${r}`;
		for (; t;) {
			let n = t.ec;
			if (n && !t.isUnmounted && (!a || t.scope.active)) {
				for (let t = 0; t < n.length; t++) if (n[t](e, i, o) === !1) return;
			}
			t = t.parent;
		}
		if (s) {
			We(), ln(s, null, 10, [
				e,
				i,
				o
			]), Ge();
			return;
		}
	}
	fn(e, r, o, i, c);
}
function fn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var pn = [], mn = -1, hn = [], gn = null, _n = 0, vn = /* @__PURE__ */ Promise.resolve(), yn = null;
function bn(e) {
	let t = yn || vn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function xn(e) {
	let t = mn + 1, n = pn.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = pn[r], a = kn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Sn(e) {
	if (!(e.flags & 1)) {
		let t = kn(e), n = pn[pn.length - 1];
		!n || !(e.flags & 2) && t >= kn(n) ? pn.push(e) : pn.splice(xn(t), 0, e), e.flags |= 1, Cn();
	}
}
function Cn() {
	yn ||= vn.then(An);
}
function wn(e) {
	if (!d(e)) gn && e.id === -1 ? gn.splice(_n + 1, 0, e) : e.flags & 1 || (hn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) hn.push(e[t]);
	Cn();
}
function Tn(e, t, n, r = mn + 1) {
	for (; r < pn.length; r++) {
		let n = pn[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			pn.splice(r, 1), r = e ? r - 1 : mn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function En(e, t, n = 0) {
	if (hn.length) {
		let e = hn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < hn.length; i++) {
				let a = hn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? hn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => kn(e) - kn(t));
		if (hn.length = r, gn) {
			for (let e = 0; e < i.length; e++) gn.push(i[e]);
			return;
		}
		for (gn = i, _n = 0; _n < gn.length; _n++) {
			let e = gn[_n];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		gn = null, _n = 0;
	}
}
var Dn = !1;
function On(e, t) {
	if (Dn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(hn);
	e(), Dn = !0;
	try {
		Tn(void 0, t), En(void 0, n, t);
	} finally {
		Dn = !1;
	}
}
var kn = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function An(e) {
	try {
		for (mn = 0; mn < pn.length; mn++) {
			let e = pn[mn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), ln(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; mn < pn.length; mn++) {
			let e = pn[mn];
			e && (e.flags &= -2);
		}
		mn = -1, pn.length = 0, En(e), yn = null, (pn.length || hn.length) && An(e);
	}
}
var jn = null, Mn = null;
function Nn(e) {
	let t = jn;
	return jn = e, Mn = e && e.type.__scopeId || null, t;
}
function Pn(e, t = jn, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && ra(-1);
		let i = Nn(t), a = $i.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = $i.length; e > a; e--) ta();
			Nn(i), r._d && ra(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function z(e, n) {
	if (jn === null) return e;
	let r = Ra(jn), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && cn(o), i.push({
			dir: a,
			instance: r,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function Fn(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let c = 0; c < a.length; c++) {
		let l = a[c];
		o ? l.oldValue = o[c].value : r === "mounted" && l.oldValue !== void 0 && (l = s({}, l, { oldValue: void 0 }));
		let u = l.dir[r];
		u && (We(), un(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ge());
	}
}
function In(e, t) {
	if (Ca) {
		let n = Ca.provides, r = Ca.parent && Ca.parent.provides;
		r === n && (n = Ca.provides = Object.create(r)), n[e] = t;
	}
}
function Ln(e, t, n = !1) {
	let r = wa();
	if (r || ii) {
		let i = ii ? ii._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var Rn = /* @__PURE__ */ Symbol.for("v-scx"), zn = () => Ln(Rn);
function Bn(e, t, n) {
	return Vn(e, t, n);
}
function Vn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (Aa) {
		if (c === "sync") {
			let e = zn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = Ca;
	u.call = (e, t, n) => un(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, Ii(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : Sn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = sn(e, n, u);
	return Aa && (f ? f.push(h) : d && h()), h;
}
function Hn(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Un(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = Da(this), s = Vn(i, a.bind(r), n);
	return o(), s;
}
function Un(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Wn = /* @__PURE__ */ Symbol("_vte"), Gn = (e) => e.__isTeleport, Kn = /* @__PURE__ */ Symbol("_leaveCb"), qn = /* @__PURE__ */ Symbol("_enterCb");
function Jn() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return xr(() => {
		e.isMounted = !0;
	}), wr(() => {
		e.isUnmounting = !0;
	}), e;
}
var Yn = [Function, Array], Xn = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: Yn,
	onEnter: Yn,
	onAfterEnter: Yn,
	onEnterCancelled: Yn,
	onBeforeLeave: Yn,
	onLeave: Yn,
	onAfterLeave: Yn,
	onLeaveCancelled: Yn,
	onBeforeAppear: Yn,
	onAppear: Yn,
	onAfterAppear: Yn,
	onAppearCancelled: Yn
}, Zn = {
	name: "BaseTransition",
	props: Xn,
	setup(e, { slots: t }) {
		let n = wa(), r = Jn();
		return () => {
			let i = t.default && ar(t.default(), !0), a = i && i.length ? Qn(i) : n.subTree ? q() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ I(e), { mode: s } = o;
			if (r.isLeaving) return nr(a);
			let c = rr(a);
			if (!c) return nr(a);
			let l = tr(c, o, r, n);
			c.type !== Zi && ir(c, l);
			let u = n.subTree && rr(n.subTree);
			if (u && u.type !== Zi && !sa(u, c) && or(n.subTree)) {
				let e = tr(u, o, r, n);
				if (ir(u, e), s === "out-in" && c.type !== Zi) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, Sn(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, nr(a);
				s === "in-out" && c.type !== Zi ? e.delayLeave = (e, t, n) => {
					let i = er(r, u);
					i[String(u.key)] = u, e[Kn] = () => {
						t(), e[Kn] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function Qn(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Zi) {
			t = n;
			break;
		}
	}
	return t;
}
var $n = Zn;
function er(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function tr(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = er(n, e), S = (e, t) => {
		e && un(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), d(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: a,
		persisted: o,
		beforeEnter(t) {
			let r = s;
			if (!n.isMounted) {
				if (i) r = g || s;
				else return;
			}
			t[Kn] && t[Kn](!0);
			let a = x[b];
			if (a && sa(e, a)) {
				let e = a.el[Kn];
				if (!e) {
					let t = or(a);
					e = t && t.el[Kn];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[Kn]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[qn] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[qn] = void 0);
			};
			let s = e[qn].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[qn] && t[qn](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[Kn] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[Kn] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[Kn].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let i = tr(e, t, n, r);
			return i.afterLeave = () => {
				w.afterLeave && w.afterLeave();
			}, i.delayLeave = (e, t, n) => {
				w.delayLeave ? w.delayLeave(e, t, n) : n();
			}, i.delayedLeave = () => {
				w.delayedLeave && w.delayedLeave();
			}, i;
		}
	};
	return w;
}
function nr(e) {
	if (pr(e)) return e = fa(e), e.children = null, e;
}
function rr(e) {
	if (!pr(e)) return Gn(e.type) && e.children ? Qn(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function ir(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		ir(Gn(n.type) && rr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && ir(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === V && d(e.children)) {
		let n = di(e.children, !1);
		n && ir(n, t);
	}
}
function ar(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === V ? (o.patchFlag & 128 && i++, r = r.concat(ar(o.children, t, s))) : (t || o.type !== Zi) && r.push(s == null ? o : fa(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function or(e) {
	if (e.component) return or(e.component.subTree);
	if (e.type === V) {
		let t = d(e.children) && di(e.children, !1);
		return t ? or(t) : void 0;
	}
	if (e.type !== Zi) return e;
}
function sr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function cr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var lr = /* @__PURE__ */ new WeakMap();
function ur(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => ur(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (fr(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && ur(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? Ra(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ I(v), b = v === t ? i : (e) => !cr(_, e) && u(y, e), x = (e, t) => !(t && cr(_, t));
	if (m != null && m !== p) {
		if (dr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ Jt(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) ln(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ Jt(p);
		if (t || n) {
			let i = () => {
				if (e.f) {
					let n = t ? b(p) ? v[p] : _[p] : x(p) || !e.k ? p.value : _[e.k];
					if (o) d(n) && c(n, s);
					else if (d(n)) n.includes(s) || n.push(s);
					else if (t) _[p] = [s], b(p) && (v[p] = _[p]);
					else {
						let t = [s];
						x(p, e.k) && (p.value = t), e.k && (_[e.k] = t);
					}
				} else t ? (_[p] = l, b(p) && (v[p] = l)) : n && (x(p, e.k) && (p.value = l), e.k && (_[e.k] = l));
			};
			if (l) {
				let t = () => {
					i(), lr.delete(e);
				};
				t.id = -1, lr.set(e, t), Ii(t, r);
			} else dr(e), i();
		}
	}
}
function dr(e) {
	let t = lr.get(e);
	t && (t.flags |= 8, lr.delete(e));
}
ae().requestIdleCallback, ae().cancelIdleCallback;
var fr = (e) => !!e.type.__asyncLoader, pr = (e) => e.type.__isKeepAlive;
function mr(e, t) {
	gr(e, "a", t);
}
function hr(e, t) {
	gr(e, "da", t);
}
function gr(e, t, n = Ca) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (vr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) pr(e.parent.vnode) && _r(r, t, n, e), e = e.parent;
	}
}
function _r(e, t, n, r) {
	let i = vr(t, e, r, !0), a = vr("um", () => c(r[t], i), n);
	a.flags = 16;
}
function vr(e, t, n = Ca, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			We();
			let i = Da(n), a = un(t, n, e, r);
			return i(), Ge(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var yr = (e) => (t, n = Ca) => {
	Aa && e !== "sp" || vr(e, (...e) => t(...e), n);
}, br = yr("bm"), xr = yr("m"), Sr = yr("bu"), Cr = yr("u"), wr = yr("bum"), Tr = yr("um"), Er = yr("sp"), Dr = yr("rtg"), Or = yr("rtc");
function kr(e, t = Ca) {
	vr("ec", e, t);
}
var Ar = "components", jr = /* @__PURE__ */ Symbol.for("v-ndc");
function Mr(e) {
	return g(e) ? Nr(Ar, e, !1) || e : e || jr;
}
function Nr(e, t, n = !0, r = !1) {
	let i = jn || Ca;
	if (i) {
		let n = i.type;
		if (e === Ar) {
			let e = za(n, !1);
			if (e && (e === t || e === k(t) || e === M(k(t)))) return n;
		}
		let a = Pr(i[e] || n[e], t) || Pr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Pr(e, t) {
	return e && (e[t] || e[k(t)] || e[M(k(t))]);
}
function B(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Vt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Ut(e), s = /* @__PURE__ */ Ht(e), e = it(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? qt(Kt(e[n])) : Kt(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (v(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
var Fr = (e) => e ? ka(e) ? Ra(e) : Fr(e.parent) : null, Ir = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Fr(e.parent),
	$root: (e) => Fr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => Gr(e),
	$forceUpdate: (e) => e.f ||= () => {
		Sn(e.update);
	},
	$nextTick: (e) => e.n ||= bn.bind(e.proxy),
	$watch: (e) => Hn.bind(e)
}), Lr = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Rr = {
	get({ _: e }, n) {
		if (n === "__v_skip") return !0;
		let { ctx: r, setupState: i, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (n[0] !== "$") {
			let e = s[n];
			if (e !== void 0) switch (e) {
				case 1: return i[n];
				case 2: return a[n];
				case 4: return r[n];
				case 3: return o[n];
			}
			else if (Lr(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Br && (s[n] = 0);
		}
		let d = Ir[n], f, p;
		if (d) return n === "$attrs" && tt(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return Lr(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || Lr(n, c) || u(o, c) || u(i, c) || u(Ir, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function zr(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Br = !0;
function Vr(e) {
	let t = Gr(e), n = e.proxy, i = e.ctx;
	Br = !1, t.beforeCreate && Ur(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: T, renderTracked: E, renderTriggered: D, errorCaptured: O, serverPrefetch: k, expose: A, inheritAttrs: j, components: M, directives: ee, filters: N } = t;
	if (u && Hr(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Lt(t));
	}
	if (Br = !0, o) for (let e in o) {
		let t = o[e], a = J({
			get: h(t) ? t.bind(n, n) : h(t.get) ? t.get.bind(n, n) : r,
			set: !h(t) && h(t.set) ? t.set.bind(n) : r
		});
		Object.defineProperty(i, e, {
			enumerable: !0,
			configurable: !0,
			get: () => a.value,
			set: (e) => a.value = e
		});
	}
	if (c) for (let e in c) Wr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			In(t, e[t]);
		});
	}
	f && Ur(f, e, "c");
	function P(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (P(br, p), P(xr, m), P(Sr, g), P(Cr, _), P(mr, y), P(hr, b), P(kr, O), P(Or, E), P(Dr, D), P(wr, S), P(Tr, w), P(Er, k), d(A)) {
		if (A.length) {
			let t = e.exposed ||= {};
			A.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === r && (e.render = T), j != null && (e.inheritAttrs = j), M && (e.components = M), ee && (e.directives = ee), k && sr(e);
}
function Hr(e, t, n = r) {
	d(e) && (e = Xr(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? Ln(r.from || n, r.default, !0) : Ln(r.from || n) : Ln(r), /* @__PURE__ */ Jt(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Ur(e, t, n) {
	un(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Wr(e, t, n, r) {
	let i = r.includes(".") ? Un(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && Bn(i, n);
	} else if (h(e)) Bn(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => Wr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && Bn(i, r, e);
		}
	}
}
function Gr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Kr(c, e, o, !0)), Kr(c, t, o)), v(t) && a.set(t, c), c;
}
function Kr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Kr(e, a, n, !0), i && i.forEach((t) => Kr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = qr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var qr = {
	data: Jr,
	props: $r,
	emits: $r,
	methods: Qr,
	computed: Qr,
	beforeCreate: Zr,
	created: Zr,
	beforeMount: Zr,
	mounted: Zr,
	beforeUpdate: Zr,
	updated: Zr,
	beforeDestroy: Zr,
	beforeUnmount: Zr,
	destroyed: Zr,
	unmounted: Zr,
	activated: Zr,
	deactivated: Zr,
	errorCaptured: Zr,
	serverPrefetch: Zr,
	components: Qr,
	directives: Qr,
	watch: ei,
	provide: Jr,
	inject: Yr
};
function Jr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Yr(e, t) {
	return Qr(Xr(e), Xr(t));
}
function Xr(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Zr(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Qr(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function $r(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), zr(e), zr(t ?? {})) : t;
}
function ei(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Zr(e[r], t[r]);
	return n;
}
function ti() {
	return {
		app: null,
		config: {
			isNativeTag: i,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var ni = 0;
function ri(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = ti(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: ni++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Ha,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && h(e.install) ? (a.add(e), e.install(l, ...t)) : h(e) && (a.add(e), e(l, ...t))), l;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), l;
			},
			component(e, t) {
				return t ? (i.components[e] = t, l) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, l) : i.directives[e];
			},
			mount(a, o, s) {
				if (!c) {
					let u = l._ceVNode || G(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, Ra(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (un(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = ii;
				ii = l;
				try {
					return e();
				} finally {
					ii = t;
				}
			}
		};
		return l;
	};
}
var ii = null, ai = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${k(t)}Modifiers`] || e[`${j(t)}Modifiers`];
function oi(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && ai(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ne)));
	let c, l = i[c = ee(n)] || i[c = ee(k(n))];
	!l && o && (l = i[c = ee(j(n))]), l && un(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, un(u, e, 6, a);
	}
}
var si = /* @__PURE__ */ new WeakMap();
function ci(e, t, n = !1) {
	let r = n ? si : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = ci(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function li(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, j(t)) || u(e, t));
}
function ui(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Nn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = ma(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = ma(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : fi(c);
		}
	} catch (t) {
		$i.length = 0, dn(t, e, 1), v = G(Zi);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = pi(y, a)), b = fa(b, y, !1, !0));
	}
	return n.dirs && (b = fa(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && ir(Gn(b.type) && rr(b) || b, n.transition), v = b, Nn(_), v;
}
function di(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (oa(r)) {
			if (r.type !== Zi || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var fi = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, pi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function mi(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? hi(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (gi(o, r, n) && !li(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || hi(r, o, l) : !!o;
	return !1;
}
function hi(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || gi(t, e, a) && !li(n, a)) return !0;
	}
	return !1;
}
function gi(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !ve(r, i) : r !== i;
}
function _i({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var vi = {}, yi = () => Object.create(vi), bi = (e) => Object.getPrototypeOf(e) === vi;
function xi(e, t, n, r = !1) {
	let i = {}, a = yi();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Ci(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Rt(i) : e.type.props ? i : a, e.attrs = a;
}
function Si(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ I(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (li(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = k(o);
						i[t] = wi(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		Ci(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = j(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = wi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && nt(e.attrs, "set", "");
}
function Ci(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (T(t)) continue;
		let l = n[t], d;
		a && u(a, d = k(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : li(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ I(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = wi(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function wi(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Da(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === j(n)) && (r = !0));
	}
	return r;
}
var Ti = /* @__PURE__ */ new WeakMap();
function Ei(e, r, i = !1) {
	let a = i ? Ti : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = Ei(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = k(c[e]);
		Di(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = k(e);
		if (Di(t)) {
			let n = c[e], r = l[t] = d(n) || h(n) ? { type: n } : s({}, n), i = r.type, a = !1, o = !0;
			if (d(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = h(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = h(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || u(r, "default")) && f.push(t);
		}
	}
	let m = [l, f];
	return v(e) && a.set(e, m), m;
}
function Di(e) {
	return e[0] !== "$" && !T(e);
}
var Oi = (e) => e === "_" || e === "_ctx" || e === "$stable", ki = (e) => d(e) ? e.map(ma) : [ma(e)], Ai = (e, t, n) => {
	if (t._n) return t;
	let r = Pn((...e) => ki(t(...e)), n);
	return r._c = !1, r;
}, ji = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Oi(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = Ai(n, i, r);
		else if (i != null) {
			let e = ki(i);
			t[n] = () => e;
		}
	}
}, Mi = (e, t) => {
	let n = ki(t);
	e.slots.default = () => n;
}, Ni = (e, t, n) => {
	for (let r in t) (n || !Oi(r)) && (e[r] = t[r]);
}, Pi = (e, t, n) => {
	let r = e.slots = yi();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Ni(r, t, n), n && te(r, "_", e, !0)) : ji(t, r);
	} else t && Mi(e, t);
}, Fi = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Ni(a, n, r) : (o = !n.$stable, ji(n, a)), s = n;
	} else n && (Mi(e, n), s = { default: 1 });
	if (o) for (let e in a) !Oi(e) && s[e] == null && delete a[e];
}, Ii = Yi;
function Li(e) {
	return Ri(e);
}
function Ri(e, i) {
	let a = ae();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !sa(e, t) && (i = me(e), le(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Xi:
				y(e, t, r, i);
				break;
			case Zi:
				b(e, t, r, i);
				break;
			case Qi:
				e ?? x(t, r, i, s);
				break;
			case V:
				M(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? ee(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, ge);
		}
		d != null && a ? ur(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && ur(e.ref, null, o, e, !0);
	}, y = (e, t, n, r) => {
		if (e == null) o(t.el = u(t.children), n, r);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, r) => {
		e == null ? o(t.el = d(t.children || ""), n, r) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, r) => {
		let i;
		for (; e && e !== t;) i = h(e), o(e, n, r), e = i;
		o(t, n, r);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) E(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), k(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, E = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && O(e.children, d, null, r, i, zi(e, a), s, u), _ && Fn(e, null, r, "created"), D(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !T(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && va(f, r, e);
		}
		_ && Fn(e, null, r, "beforeMount");
		let v = Vi(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Ji] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && Ii(() => {
			try {
				f && va(f, r, e), v && g.enter(d), _ && Fn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, D = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || qi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				D(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, O = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ha(e[l]) : ma(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, k = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Bi(r, !1), (g = h.onVnodeBeforeUpdate) && va(g, r, n, e), f && Fn(n, e, r, "beforeUpdate"), r && Bi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? A(e.dynamicChildren, d, l, r, i, zi(n, a), o) : s || ie(e, n, l, null, r, i, zi(n, a), o, !1), u > 0) {
			if (u & 16) j(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && j(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && Ii(() => {
			g && va(g, r, n, e), f && Fn(n, e, r, "updated");
		}, i);
	}, A = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ki(c), d = u && (c.type === V || !sa(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, j = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !T(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (T(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, M = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), O(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (A(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Hi(e, t, !0)) : ie(e, t, n, f, i, a, s, c, l);
	}, ee = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : N(t, n, r, i, a, o, c) : te(e, t, c);
	}, N = (e, t, n, r, i, a, o) => {
		let s = e.component = Sa(e, r, i);
		if (pr(e) && (s.ctx.renderer = ge), ja(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ne, o, a), !e.el) {
				let r = s.subTree = G(Zi);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ne(s, e, t, n, i, a, o);
	}, te = (e, t, n) => {
		let r = t.component = e.component;
		if (mi(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, re(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ne = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Wi(e);
					if (n) {
						t && (t.el = c.el, re(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? Ii(t, i) : l());
							};
							t.flags = 48, Ii(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Bi(e, !1), t ? (t.el = c.el, re(e, t, o)) : t = c, n && P(n), (d = t.props && t.props.onVnodeBeforeUpdate) && va(d, s, t, c), Bi(e, !0);
				let f = ui(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ki(p)), me(p), e, i, a), t.el = f.el, u === null && _i(e, f.el), r && Ii(r, i), (d = t.props && t.props.onVnodeUpdated) && Ii(() => va(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = fr(t);
				if (Bi(e, !1), l && P(l), !m && (o = c && c.onVnodeBeforeMount) && va(o, d, t), Bi(e, !0), s && ve) {
					let t = () => {
						e.subTree = ui(e), ve(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ui(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Ii(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Ii(() => va(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && fr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Ii(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new ke(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Sn(u), Bi(e, !0), l();
	}, re = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Si(e, t.props, r, n), Fi(e, t.children, n), We(), Tn(e), Ge();
	}, ie = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				se(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				oe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && pe(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? se(l, d, n, r, i, a, o, s, c) : pe(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && O(d, n, r, i, a, o, s, c));
	}, oe = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ha(t[p]) : ma(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? pe(e, a, o, !0, !1, f) : O(t, r, i, a, o, s, c, l, f);
	}, se = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? ha(t[u]) : ma(t[u]);
			if (sa(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? ha(t[p]) : ma(t[p]);
			if (sa(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? ha(t[u]) : ma(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) le(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? ha(t[u]) : ma(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (y >= b) {
					le(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && sa(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? le(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Ui(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ki(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? ce(n, r, p, 2) : _--);
			}
		}
	}, ce = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ce(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, ge);
		else if (c === V) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) ce(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === Qi) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[Kn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), Ii(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[Kn];
					a._isLeaving && a[Kn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, le = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (We(), ur(s, null, n, e, !0), Ge()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !fr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && va(_, t, e), u & 6) fe(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Fn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ge, r) : l && !l.hasOnce && (a !== V || d > 0 && d & 64) ? pe(l, t, n, !1, !0) : (a === V && d & 384 || !i && u & 16) && pe(c, t, n), r && ue(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Ii(() => {
			_ && va(_, t, e), h && Fn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ue = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === V;
		if (a && !i) {
			de(n, r);
			return;
		}
		if (t === Qi) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? or(e) : e, c = () => {
			a ? m(n) && de(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, de = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, fe = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Gi(c), Gi(l), r && P(r), i.stop(), a ? (a.flags |= 8, le(o, e, t, n)) : o && (o.transition = e.vnode.transition, le(o, e, t, n)), s && Ii(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, Ii(u, t);
	}, pe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) le(e[o], t, n, r, i);
	}, me = (e) => {
		if (e.shapeFlag & 6) return me(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Wn];
		return n ? h(n) : t;
	}, he = (e, t, n) => {
		On(() => {
			e == null ? t._vnode && le(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : xa());
	}, ge = {
		p: v,
		um: le,
		m: ce,
		r: ue,
		mt: N,
		mc: O,
		pc: ie,
		pbc: A,
		n: me,
		o: e
	}, _e, ve;
	return i && ([_e, ve] = i(ge)), {
		render: he,
		hydrate: _e,
		createApp: ri(he, _e)
	};
}
function zi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Bi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Vi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Hi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ha(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Hi(t, a)), a.type === Xi && (a.patchFlag === -1 && (a = i[e] = ha(a)), a.el = t.el), a.type === Zi && !a.el && (a.el = t.el);
	}
}
function Ui(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function Wi(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Wi(t);
}
function Gi(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ki(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ki(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ki(n.activeBranch) : null;
}
var qi = (e) => e.__isSuspense, Ji = /* @__PURE__ */ Symbol("_deferredEnter");
function Yi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : wn(e);
}
var V = /* @__PURE__ */ Symbol.for("v-fgt"), Xi = /* @__PURE__ */ Symbol.for("v-txt"), Zi = /* @__PURE__ */ Symbol.for("v-cmt"), Qi = /* @__PURE__ */ Symbol.for("v-stc"), $i = [], ea = null;
function H(e = !1) {
	$i.push(ea = e ? null : []);
}
function ta() {
	$i.pop(), ea = $i[$i.length - 1] || null;
}
var na = 1;
function ra(e, t = !1) {
	na += e, e < 0 && ea && t && (ea.hasOnce = !0);
}
function ia(e) {
	return e.dynamicChildren = na > 0 ? ea || n : null, ta(), na > 0 && ea && ea.push(e), e;
}
function U(e, t, n, r, i, a) {
	return ia(W(e, t, n, r, i, a, !0));
}
function aa(e, t, n, r, i) {
	return ia(G(e, t, n, r, i, !0));
}
function oa(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function sa(e, t) {
	return e.type === t.type && e.key === t.key;
}
var ca = ({ key: e }) => e ?? null, la = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ Jt(e) || h(e) ? {
	i: jn,
	r: e,
	k: t,
	f: !!n
} : e);
function W(e, t = null, n = null, r = 0, i = null, a = e === V ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ca(t),
		ref: t && la(t),
		scopeId: Mn,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: jn
	};
	return s ? (ga(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), na > 0 && !o && ea && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && ea.push(c), c;
}
var G = ua;
function ua(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== jr || (e = Zi), oa(e)) {
		let r = fa(e, t, !0);
		return n && ga(r, n), na > 0 && !a && ea && (r.shapeFlag & 6 ? ea[ea.indexOf(e)] = r : ea.push(r)), r.patchFlag = -2, r;
	}
	if (Ba(e) && (e = e.__vccOpts), t) {
		t = da(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = de(e)), v(n) && (/* @__PURE__ */ Wt(n) && !d(n) && (n = s({}, n)), t.style = oe(n));
	}
	let o = g(e) ? 1 : qi(e) ? 128 : Gn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return W(e, t, n, r, i, o, a, !0);
}
function da(e) {
	return e ? /* @__PURE__ */ Wt(e) ? s({}, e) : bi(e) ? s({}, e[Fa] || e) : e : null;
}
function fa(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? _a(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && ca(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(la(t)) : [a, la(t)] : la(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== V ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && fa(e.ssContent),
		ssFallback: e.ssFallback && fa(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && ir(u, c.clone(u)), u;
}
function K(e = " ", t = 0) {
	return G(Xi, null, e, t);
}
function pa(e, t) {
	let n = G(Qi, null, e);
	return n.staticCount = t, n;
}
function q(e = "", t = !1) {
	return t ? (H(), aa(Zi, null, e)) : G(Zi, null, e);
}
function ma(e) {
	return e == null || typeof e == "boolean" ? G(Zi) : d(e) ? G(V, null, e.slice()) : oa(e) ? ha(e) : G(Xi, null, String(e));
}
function ha(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : fa(e);
}
function ga(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), ga(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !bi(t) ? t._ctx = jn : r === 3 && jn && (jn.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			ga(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: jn
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [K(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function _a(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = de([t.class, r.class]));
		else if (e === "style") t.style = oe([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function va(e, t, n, r = null) {
	un(e, t, 7, [n, r]);
}
var ya = /* @__PURE__ */ ti(), ba = 0;
function xa() {
	return ba;
}
function Sa(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || ya, o = {
		uid: ba++,
		vnode: e,
		type: i,
		parent: n,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Te(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: n ? n.provides : Object.create(a.provides),
		ids: n ? n.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: Ei(i, a),
		emitsOptions: ci(i, a),
		emit: null,
		emitted: null,
		propsDefaults: t,
		inheritAttrs: i.inheritAttrs,
		ctx: t,
		data: t,
		props: t,
		attrs: t,
		slots: t,
		refs: t,
		setupState: t,
		setupContext: null,
		suspense: r,
		suspenseId: r ? r.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = oi.bind(null, o), e.ce && e.ce(o), o;
}
var Ca = null, wa = () => Ca || jn, Ta, Ea;
{
	let e = ae(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	Ta = t("__VUE_INSTANCE_SETTERS__", (e) => Ca = e), Ea = t("__VUE_SSR_SETTERS__", (e) => Aa = e);
}
var Da = (e) => {
	let t = Ca;
	return Ta(e), e.scope.on(), () => {
		e.scope.off(), Ta(t);
	};
}, Oa = () => {
	Ca && Ca.scope.off(), Ta(null);
};
function ka(e) {
	return e.vnode.shapeFlag & 4;
}
var Aa = !1;
function ja(e, t = !1, n = !1) {
	t && Ea(t);
	let { props: r, children: i } = e.vnode, a = ka(e);
	xi(e, r, a, t), Pi(e, i, n || t);
	let o = a ? Ma(e, t) : void 0;
	return t && Ea(!1), o;
}
function Ma(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Rr);
	let { setup: r } = n;
	if (r) {
		We();
		let n = e.setupContext = r.length > 1 ? La(e) : null, i = Da(e), a = ln(r, e, 0, [e.props, n]), o = y(a);
		if (Ge(), i(), (o || e.sp) && !fr(e) && sr(e), o) {
			if (a.then(Oa, Oa), t) return a.then((n) => {
				Ea(!0);
				try {
					Na(e, n, t);
				} finally {
					Ea(!1);
				}
			}).catch((t) => {
				dn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Na(e, a, t);
	} else Pa(e, t);
}
function Na(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = $t(t)), Pa(e, n);
}
function Pa(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = Da(e);
		We();
		try {
			Vr(e);
		} finally {
			Ge(), t();
		}
	}
}
var Fa = /* @__PURE__ */ Symbol(), Ia = { get(e, t) {
	return tt(e, "get", ""), t === Fa ? e : e[t];
} };
function La(e) {
	return {
		attrs: new Proxy(e.attrs, Ia),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Ra(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy($t(Gt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ir) return Ir[n](e);
		},
		has(e, t) {
			return t in e || t in Ir;
		}
	}) : e.proxy;
}
function za(e, t = !0) {
	return h(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Ba(e) {
	return h(e) && "__vccOpts" in e;
}
var J = (e, t) => /* @__PURE__ */ tn(e, t, Aa);
function Va(e, t, n) {
	try {
		ra(-1);
		let r = arguments.length;
		return r === 2 ? v(t) && !d(t) ? oa(t) ? G(e, null, [t]) : G(e, t) : G(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && oa(n) && (n = [n]), G(e, t, n));
	} finally {
		ra(1);
	}
}
var Ha = "3.5.46", Ua = void 0, Wa = typeof window < "u" && window.trustedTypes;
if (Wa) try {
	Ua = /* @__PURE__ */ Wa.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ga = Ua ? (e) => Ua.createHTML(e) : (e) => e, Ka = "http://www.w3.org/2000/svg", qa = "http://www.w3.org/1998/Math/MathML", Ja = typeof document < "u" ? document : null, Ya = Ja && /* @__PURE__ */ Ja.createElement("template"), Xa = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Ja.createElementNS(Ka, e) : t === "mathml" ? Ja.createElementNS(qa, e) : n ? Ja.createElement(e, { is: n }) : Ja.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Ja.createTextNode(e),
	createComment: (e) => Ja.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Ja.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Ya.innerHTML = Ga(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Ya.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Za = "transition", Qa = "animation", $a = /* @__PURE__ */ Symbol("_vtc"), eo = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, to = /* @__PURE__ */ s({}, Xn, eo), no = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = to, e))((e, { slots: t }) => Va($n, ao(e), t)), ro = (e, t = []) => {
	d(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, io = (e) => e ? d(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function ao(e) {
	let t = {};
	for (let n in e) n in eo || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = oo(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, lo(e, t ? d : c), lo(e, t ? u : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, lo(e, f), lo(e, m), lo(e, p), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, ro(i, [t, o]), uo(() => {
			lo(t, e ? l : a), t._enterResolve === o && (co(t, e ? d : c), io(i) || po(t, r, g, o));
		});
	};
	return s(t, {
		onBeforeEnter(e) {
			ro(v, [e]), co(e, a), co(e, o);
		},
		onBeforeAppear(e) {
			ro(C, [e]), co(e, l), co(e, u);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, co(e, f), e._enterCancelled ? (co(e, p), _o(e)) : (_o(e), co(e, p)), uo(() => {
				e._leaveResolve === n && (lo(e, f), co(e, m), io(x) || po(e, r, _, n));
			}), ro(x, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), ro(b, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), ro(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), ro(S, [e]);
		}
	});
}
function oo(e) {
	if (e == null) return null;
	if (v(e)) return [so(e.enter), so(e.leave)];
	{
		let t = so(e);
		return [t, t];
	}
}
function so(e) {
	return re(e);
}
function co(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[$a] || (e[$a] = /* @__PURE__ */ new Set())).add(t);
}
function lo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[$a];
	n && (n.delete(t), n.size || (e[$a] = void 0));
}
function uo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var fo = 0;
function po(e, t, n, r) {
	let i = e._endId = ++fo, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = mo(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function mo(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Za}Delay`), a = r(`${Za}Duration`), o = ho(i, a), s = r(`${Qa}Delay`), c = r(`${Qa}Duration`), l = ho(s, c), u = null, d = 0, f = 0;
	t === Za ? o > 0 && (u = Za, d = o, f = a.length) : t === Qa ? l > 0 && (u = Qa, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Za : Qa : null, f = u ? u === Za ? a.length : c.length : 0);
	let p = u === Za && /\b(?:transform|all)(?:,|$)/.test(r(`${Za}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function ho(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => go(t) + go(e[n])));
}
function go(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function _o(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function vo(e, t, n) {
	let r = e[$a];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var yo = /* @__PURE__ */ Symbol("_vod"), bo = /* @__PURE__ */ Symbol("_vsh"), xo = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[yo] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : So(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), So(e, !0), r.enter(e)) : r.leave(e, () => {
			So(e, !1);
		}) : So(e, t));
	},
	beforeUnmount(e, { value: t }) {
		So(e, t);
	}
};
function So(e, t) {
	e.style.display = t ? e[yo] : "none", e[bo] = !t;
}
var Co = /* @__PURE__ */ Symbol(""), wo = /(?:^|;)\s*display\s*:/;
function To(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Do(r, t, "");
			}
			else for (let e in t) n[e] ?? Do(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Do(r, i, "") : jo(e, i, !g(t) && t ? t[i] : void 0, o) || Do(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Co];
			e && (n += ";" + e), r.cssText = n, a = wo.test(n);
		}
	} else t && e.removeAttribute("style");
	yo in e && (i && t === n || (e[yo] = a ? r.display : ""), e[bo] && (r.display = "none"));
}
var Eo = /\s*!important$/;
function Do(e, t, n) {
	if (d(n)) n.forEach((n) => Do(e, t, n));
	else if (n ??= "", t.startsWith("--")) Eo.test(n) ? e.setProperty(t, n.replace(Eo, ""), "important") : e.setProperty(t, n);
	else {
		let r = Ao(e, t);
		Eo.test(n) ? e.setProperty(j(r), n.replace(Eo, ""), "important") : e[r] = n;
	}
}
var Oo = [
	"Webkit",
	"Moz",
	"ms"
], ko = {};
function Ao(e, t) {
	let n = ko[t];
	if (n) return n;
	let r = k(t);
	if (r !== "filter" && r in e) return ko[t] = r;
	r = M(r);
	for (let n = 0; n < Oo.length; n++) {
		let i = Oo[n] + r;
		if (i in e) return ko[t] = i;
	}
	return t;
}
function jo(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var Mo = "http://www.w3.org/1999/xlink";
function No(e, t, n, r, i, a = fe(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Mo, t.slice(6, t.length)) : e.setAttributeNS(Mo, t, n) : n == null || a && !pe(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function Po(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ga(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = pe(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Fo(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Io(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Lo = /* @__PURE__ */ Symbol("_vei");
function Ro(e, t, n, r, i = null) {
	let a = e[Lo] || (e[Lo] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Vo(t);
		r ? Fo(e, n, a[t] = Go(r, i), s) : o && (Io(e, n, o, s), a[t] = void 0);
	}
}
var zo = /(Once|Passive|Capture)$/, Bo = /^on:?(?:Once|Passive|Capture)$/;
function Vo(e) {
	let t, n;
	for (; (n = e.match(zo)) && !Bo.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : j(e.slice(2)), t];
}
var Ho = 0, Uo = /* @__PURE__ */ Promise.resolve(), Wo = () => Ho ||= (Uo.then(() => Ho = 0), Date.now());
function Go(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (d(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && un(e, t, 5, a);
			}
		} else un(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Wo(), n;
}
var Ko = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, qo = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? vo(e, r, c) : t === "style" ? To(e, n, r) : a(t) ? o(t) || Ro(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Jo(e, t, r, c)) ? (Po(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || No(e, t, r, c, s, t !== "value")) : e._isVueCE && (Yo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Po(e, k(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), No(e, t, r, c));
};
function Jo(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Ko(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Ko(t) && g(n) ? !1 : t in e;
}
function Yo(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = k(t);
	return Array.isArray(n) ? n.some((e) => k(e) === r) : Object.keys(n).some((e) => k(e) === r);
}
var Xo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => P(t, e) : t;
};
function Zo(e) {
	e.target.composing = !0;
}
function Qo(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var $o = /* @__PURE__ */ Symbol("_assign"), es = /* @__PURE__ */ Symbol("_initialValue");
function ts(e, t, n) {
	return t && (e = e.trim()), n && (e = ne(e)), e;
}
var Y = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[es] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[es] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[$o] = Xo(i);
		let a = r || i.props && i.props.type === "number";
		Fo(e, t ? "change" : "input", (t) => {
			t.target.composing || e[$o](ts(e.value, n, a));
		}), (n || a) && Fo(e, "change", () => {
			e.value = ts(e.value, n, a);
		}), t || (Fo(e, "compositionstart", Zo), Fo(e, "compositionend", Qo), Fo(e, "change", Qo));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[es];
		delete e[es], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[$o](ts(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[$o] = Xo(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ne(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, ns = {
	deep: !0,
	created(e, t, n) {
		e[$o] = Xo(n), Fo(e, "change", () => {
			let t = e._modelValue, n = cs(e), r = e.checked, i = e[$o];
			if (d(t)) {
				let e = ye(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (p(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(ls(e, r));
		});
	},
	mounted: rs,
	beforeUpdate(e, t, n) {
		e[$o] = Xo(n), rs(e, t, n);
	}
};
function rs(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (d(t)) i = ye(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = ve(t, ls(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var is = {
	created(e, { value: t }, n) {
		e.checked = ve(t, n.props.value), e[$o] = Xo(n), Fo(e, "change", () => {
			e[$o](cs(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[$o] = Xo(r), t !== n && (e.checked = ve(t, r.props.value));
	}
}, as = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Fo(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ne(cs(e)) : cs(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
			try {
				e[$o](i);
			} finally {
				bn(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[$o] = Xo(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		ss(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[$o] = Xo(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && os(t, r[1], r[0]) || ss(e, t, n);
	}
};
function os(e, t, n) {
	if (!n || d(e)) return ve(e, t);
	if (p(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function ss(e, t, n = !1) {
	let r = e.multiple, i = d(t);
	if (!r || i || p(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = cs(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : ye(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ne(s));
			} else if (ve(cs(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function cs(e) {
	return "_value" in e ? e._value : e.value;
}
function ls(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var us = {
	created(e, t, n) {
		fs(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		fs(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		fs(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		fs(e, t, n, r, "updated");
	}
};
function ds(e, t) {
	switch (e) {
		case "SELECT": return as;
		case "TEXTAREA": return Y;
		default: switch (t) {
			case "checkbox": return ns;
			case "radio": return is;
			default: return Y;
		}
	}
}
function fs(e, t, n, r, i) {
	let a = ds(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
var ps = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], ms = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => ps.some((n) => e[`${n}Key`] && !t.includes(n))
}, hs = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = ms[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, gs = /* @__PURE__ */ s({ patchProp: qo }, Xa), _s;
function vs() {
	return _s ||= Li(gs);
}
var ys = ((...e) => {
	let t = vs().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = xs(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, bs(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function bs(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function xs(e) {
	return g(e) ? document.querySelector(e) : e;
}
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var Ss = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Cs = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function ws(e) {
	return e != null;
}
function Ts(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Ss.width, a = e.size ?? e.height ?? Ss.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Cs(...c) : Cs("lucide", ...s, ...c), u = t.strokeWidth ?? Ss["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Ss.width) / Number(t.size ?? t.width ?? Ss.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Ss).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && ws(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && ws(t.width) && { [r("width")]: t.width },
			..."height" in t && ws(t.height) && { [r("height")]: t.height },
			[r("stroke-width")]: u,
			...l && { [r("class")]: l },
			[r("viewBox")]: `0 0 ${i} ${a}`,
			...t.hasA11yProp === !1 ? { [r("aria-hidden")]: "true" } : {},
			..."attributes" in t && t.attributes
		},
		e.node.map((e) => {
			let [n, i, a] = e, o = t.nonScalingStroke ? {
				[r("vector-effect")]: "non-scaling-stroke",
				...i
			} : i;
			return a ? [
				n,
				o,
				a
			] : [n, o];
		})
	];
}
// node_modules/@lucide/vue/dist/esm/shared/src/utils/hasA11yProp.mjs
var Es = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Ds = (e) => e === "", Os = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), ks = /* @__PURE__ */ Symbol("lucide-icons");
function As() {
	return Ln(ks, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
var js = (...e) => {
	let t = e.find((e) => e != null);
	return Ds(t) || t === !0;
}, Ms = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && Os(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = As(), S = js(i, a, y), C = js(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = Ts(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Es(m),
		attributes: m
	});
	return Va("svg", T, [...E.map(([e, t]) => Va(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
function X(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => Va(Ms, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Ns = X({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Ps = X({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Fs = X({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Is = X({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Ls = X({
	name: "book-bookmark",
	size: 24,
	node: [["path", {
		d: "M10 2v7.751a.25.25 0 0 0 .407.195l2.28-1.834a.5.5 0 0 1 .627 0l2.28 1.834A.25.25 0 0 0 16 9.751V2",
		key: "n4y89t"
	}], ["path", {
		d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
		key: "k3hazp"
	}]],
	aliases: ["book-marked"]
}), Rs = X({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), zs = X({
	name: "book-text",
	size: 24,
	node: [
		["path", {
			d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",
			key: "k3hazp"
		}],
		["path", {
			d: "M8 11h8",
			key: "vwpz6n"
		}],
		["path", {
			d: "M8 7h6",
			key: "1f0q6e"
		}]
	]
}), Bs = X({
	name: "brain-circuit",
	size: 24,
	node: [
		["path", {
			d: "M12 13h4",
			key: "1ku699"
		}],
		["path", {
			d: "M12 18h6a2 2 0 0 1 2 2v1",
			key: "105ag5"
		}],
		["path", {
			d: "M12 8h8",
			key: "1lhi5i"
		}],
		["path", {
			d: "M12 9a4.17 4.17 0 0 1-3 4",
			key: "yn8q3b"
		}],
		["path", {
			d: "M16 8V5a2 2 0 0 1 2-2",
			key: "u6izg6"
		}],
		["path", {
			d: "M6 18a4 4 0 0 1-2-7.465",
			key: "1rafy3"
		}],
		["path", {
			d: "M6.004 5.125a4 4 0 0 0-2.526 5.77",
			key: "1ts0zl"
		}],
		["path", {
			d: "M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518",
			key: "153aqy"
		}],
		["circle", {
			cx: "16",
			cy: "13",
			r: ".5",
			fill: "currentColor",
			key: "171pis"
		}],
		["circle", {
			cx: "18",
			cy: "3",
			r: ".5",
			fill: "currentColor",
			key: "18rz9o"
		}],
		["circle", {
			cx: "20",
			cy: "21",
			r: ".5",
			fill: "currentColor",
			key: "bowvmt"
		}],
		["circle", {
			cx: "20",
			cy: "8",
			r: ".5",
			fill: "currentColor",
			key: "1hyp5r"
		}]
	]
}), Vs = X({
	name: "brain",
	size: 24,
	node: [
		["path", {
			d: "M12 18V5",
			key: "adv99a"
		}],
		["path", {
			d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
			key: "1e3is1"
		}],
		["path", {
			d: "M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294",
			key: "8yzyd4"
		}],
		["path", {
			d: "M17.996 5.125a4 4 0 0 1 2.526 5.77",
			key: "s06k2q"
		}],
		["path", {
			d: "M18 18a4 4 0 0 0 2-7.465",
			key: "152b8r"
		}],
		["path", {
			d: "M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517",
			key: "1nnhda"
		}],
		["path", {
			d: "M6 18a4 4 0 0 1-2-7.465",
			key: "1rafy3"
		}],
		["path", {
			d: "M6.004 5.125a4 4 0 0 0-2.526 5.77",
			key: "1ts0zl"
		}]
	]
}), Hs = X({
	name: "chart-no-axes-combined",
	size: 24,
	node: [
		["path", {
			d: "M12 16v5",
			key: "zza2cw"
		}],
		["path", {
			d: "M16 14.639V21",
			key: "1s85h0"
		}],
		["path", {
			d: "M20 10.656V21",
			key: "q45596"
		}],
		["path", {
			d: "m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15",
			key: "1fw8x9"
		}],
		["path", {
			d: "M4 18.463V21",
			key: "1otddq"
		}],
		["path", {
			d: "M8 14.656V21",
			key: "1t2idw"
		}]
	]
}), Us = X({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Ws = X({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), Gs = X({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), Ks = X({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), qs = X({
	name: "circle-play",
	size: 24,
	node: [["path", {
		d: "M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z",
		key: "kmsa83"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}]],
	aliases: ["play-circle"]
}), Js = X({
	name: "circle-question-mark",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "10",
			key: "1mglay"
		}],
		["path", {
			d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5",
			key: "1k8m61"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["help-circle", "circle-help"]
}), Ys = X({
	name: "copy",
	size: 24,
	node: [["rect", {
		width: "14",
		height: "14",
		x: "8",
		y: "8",
		rx: "2",
		ry: "2",
		key: "17jyea"
	}], ["path", {
		d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
		key: "zix9uf"
	}]]
}), Xs = X({
	name: "database",
	size: 24,
	node: [
		["ellipse", {
			cx: "12",
			cy: "5",
			rx: "9",
			ry: "3",
			key: "msslwz"
		}],
		["path", {
			d: "M3 5v14a9 3 0 0 0 18 0V5",
			key: "aqi0yr"
		}],
		["path", {
			d: "M3 12a9 3 0 0 0 18 0",
			key: "115u2b"
		}]
	]
}), Zs = X({
	name: "download",
	size: 24,
	node: [
		["path", {
			d: "M12 15V3",
			key: "m9g1x1"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}],
		["path", {
			d: "m7 10 5 5 5-5",
			key: "brsn70"
		}]
	]
}), Qs = X({
	name: "external-link",
	size: 24,
	node: [
		["path", {
			d: "M15 3h6v6",
			key: "1q9fwt"
		}],
		["path", {
			d: "M10 14 21 3",
			key: "gplh6r"
		}],
		["path", {
			d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",
			key: "a6xqqp"
		}]
	]
}), $s = X({
	name: "eye-off",
	size: 24,
	node: [
		["path", {
			d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49",
			key: "sschsj"
		}],
		["path", {
			d: "M14.084 14.158a3 3 0 0 1-4.242-4.242",
			key: "151rxh"
		}],
		["path", {
			d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
			key: "13bj9a"
		}],
		["path", {
			d: "m2 2 20 20",
			key: "1ooewy"
		}]
	]
}), ec = X({
	name: "eye",
	size: 24,
	node: [["path", {
		d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
		key: "1nclc0"
	}], ["circle", {
		cx: "12",
		cy: "12",
		r: "3",
		key: "1v7zrd"
	}]]
}), tc = X({
	name: "file-text",
	size: 24,
	node: [
		["path", {
			d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
			key: "1oefj6"
		}],
		["path", {
			d: "M14 2v5a1 1 0 0 0 1 1h5",
			key: "wfsgrz"
		}],
		["path", {
			d: "M10 9H8",
			key: "b1mrlr"
		}],
		["path", {
			d: "M16 13H8",
			key: "t4e002"
		}],
		["path", {
			d: "M16 17H8",
			key: "z1uh3a"
		}]
	]
}), nc = X({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), rc = X({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), ic = X({
	name: "image",
	size: 24,
	node: [
		["rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2",
			ry: "2",
			key: "1m3agn"
		}],
		["circle", {
			cx: "9",
			cy: "9",
			r: "2",
			key: "af1f0g"
		}],
		["path", {
			d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",
			key: "1xmnt7"
		}]
	]
}), ac = X({
	name: "key-round",
	size: 24,
	node: [["path", {
		d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
		key: "1s6t7t"
	}], ["circle", {
		cx: "16.5",
		cy: "7.5",
		r: ".5",
		fill: "currentColor",
		key: "w0ekpg"
	}]]
}), oc = X({
	name: "library-big",
	size: 24,
	node: [
		["rect", {
			width: "8",
			height: "18",
			x: "3",
			y: "3",
			rx: "1",
			key: "oynpb5"
		}],
		["path", {
			d: "M7 3v18",
			key: "bbkbws"
		}],
		["path", {
			d: "M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z",
			key: "1qboyk"
		}]
	]
}), sc = X({
	name: "lightbulb",
	size: 24,
	node: [
		["path", {
			d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
			key: "1gvzjb"
		}],
		["path", {
			d: "M9 18h6",
			key: "x1upvd"
		}],
		["path", {
			d: "M10 22h4",
			key: "ceow96"
		}]
	]
}), cc = X({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), lc = X({
	name: "lock-keyhole",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "16",
			r: "1",
			key: "1au0dj"
		}],
		["rect", {
			x: "3",
			y: "10",
			width: "18",
			height: "12",
			rx: "2",
			key: "6s8ecr"
		}],
		["path", {
			d: "M7 10V7a5 5 0 0 1 10 0v3",
			key: "1pqi11"
		}]
	]
}), uc = X({
	name: "log-in",
	size: 24,
	node: [
		["path", {
			d: "m10 17 5-5-5-5",
			key: "1bsop3"
		}],
		["path", {
			d: "M15 12H3",
			key: "6jk70r"
		}],
		["path", {
			d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",
			key: "u53s6r"
		}]
	]
}), dc = X({
	name: "log-out",
	size: 24,
	node: [
		["path", {
			d: "m16 17 5-5-5-5",
			key: "1bji2h"
		}],
		["path", {
			d: "M21 12H9",
			key: "dn1m92"
		}],
		["path", {
			d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
			key: "1uf3rs"
		}]
	]
}), fc = X({
	name: "mail",
	size: 24,
	node: [["path", {
		d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7",
		key: "132q7q"
	}], ["rect", {
		x: "2",
		y: "4",
		width: "20",
		height: "16",
		rx: "2",
		key: "izxlao"
	}]]
}), pc = X({
	name: "message-square-text",
	size: 24,
	node: [
		["path", {
			d: "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z",
			key: "18887p"
		}],
		["path", {
			d: "M7 11h10",
			key: "1twpyw"
		}],
		["path", {
			d: "M7 15h6",
			key: "d9of3u"
		}],
		["path", {
			d: "M7 7h8",
			key: "af5zfr"
		}]
	]
}), mc = X({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), hc = X({
	name: "panel-left",
	size: 24,
	node: [["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "3",
		rx: "2",
		key: "afitv7"
	}], ["path", {
		d: "M9 3v18",
		key: "fh3hqa"
	}]],
	aliases: ["sidebar"]
}), gc = X({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), _c = X({
	name: "pause",
	size: 24,
	node: [["rect", {
		x: "14",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "kaeet6"
	}], ["rect", {
		x: "5",
		y: "3",
		width: "5",
		height: "18",
		rx: "1",
		key: "1wsw3u"
	}]]
}), vc = X({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), yc = X({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), bc = X({
	name: "refresh-cw",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",
			key: "v9h5vc"
		}],
		["path", {
			d: "M21 3v5h-5",
			key: "1q7to0"
		}],
		["path", {
			d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",
			key: "3uifl3"
		}],
		["path", {
			d: "M8 16H3v5",
			key: "1cv678"
		}]
	]
}), xc = X({
	name: "rotate-ccw-clock",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
			key: "1357e3"
		}],
		["path", {
			d: "M3 3v5h5",
			key: "1xhq8a"
		}],
		["path", {
			d: "M12 7v5l4 2",
			key: "1fdv2h"
		}]
	],
	aliases: ["history"]
}), Sc = X({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Cc = X({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), wc = X({
	name: "scan-heart",
	size: 24,
	node: [
		["path", {
			d: "M17 3h2a2 2 0 0 1 2 2v2",
			key: "4qcy5o"
		}],
		["path", {
			d: "M21 17v2a2 2 0 0 1-2 2h-2",
			key: "6vwrx8"
		}],
		["path", {
			d: "M3 7V5a2 2 0 0 1 2-2h2",
			key: "aa7l1z"
		}],
		["path", {
			d: "M7 21H5a2 2 0 0 1-2-2v-2",
			key: "ioqczr"
		}],
		["path", {
			d: "M7.828 13.07A3 3 0 0 1 12 8.764a3 3 0 0 1 4.172 4.306l-3.447 3.62a1 1 0 0 1-1.449 0z",
			key: "1ak1ef"
		}]
	]
}), Tc = X({
	name: "search",
	size: 24,
	node: [["path", {
		d: "m21 21-4.34-4.34",
		key: "14j7rj"
	}], ["circle", {
		cx: "11",
		cy: "11",
		r: "8",
		key: "4ej97u"
	}]]
}), Ec = X({
	name: "settings-2",
	size: 24,
	node: [
		["path", {
			d: "M14 17H5",
			key: "gfn3mx"
		}],
		["path", {
			d: "M19 7h-9",
			key: "6i9tg"
		}],
		["circle", {
			cx: "17",
			cy: "17",
			r: "3",
			key: "18b49y"
		}],
		["circle", {
			cx: "7",
			cy: "7",
			r: "3",
			key: "dfmy0x"
		}]
	]
}), Dc = X({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Oc = X({
	name: "shield-plus",
	size: 24,
	node: [
		["path", {
			d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
			key: "oel41y"
		}],
		["path", {
			d: "M9 12h6",
			key: "1c52cq"
		}],
		["path", {
			d: "M12 9v6",
			key: "199k2o"
		}]
	]
}), kc = X({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Ac = X({
	name: "sliders-horizontal",
	size: 24,
	node: [
		["path", {
			d: "M10 5H3",
			key: "1qgfaw"
		}],
		["path", {
			d: "M12 19H3",
			key: "yhmn1j"
		}],
		["path", {
			d: "M14 3v4",
			key: "1sua03"
		}],
		["path", {
			d: "M16 17v4",
			key: "1q0r14"
		}],
		["path", {
			d: "M21 12h-9",
			key: "1o4lsq"
		}],
		["path", {
			d: "M21 19h-5",
			key: "1rlt1p"
		}],
		["path", {
			d: "M21 5h-7",
			key: "1oszz2"
		}],
		["path", {
			d: "M8 10v4",
			key: "tgpxqk"
		}],
		["path", {
			d: "M8 12H3",
			key: "a7s4jb"
		}]
	]
}), jc = X({
	name: "sparkles",
	size: 24,
	node: [
		["path", {
			d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
			key: "1s2grr"
		}],
		["path", {
			d: "M20 2v4",
			key: "1rf3ol"
		}],
		["path", {
			d: "M22 4h-4",
			key: "gwowj6"
		}],
		["circle", {
			cx: "4",
			cy: "20",
			r: "2",
			key: "6kqj1y"
		}]
	],
	aliases: ["stars"]
}), Mc = X({
	name: "stethoscope",
	size: 24,
	node: [
		["path", {
			d: "M11 2v2",
			key: "1539x4"
		}],
		["path", {
			d: "M5 2v2",
			key: "1yf1q8"
		}],
		["path", {
			d: "M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1",
			key: "rb5t3r"
		}],
		["path", {
			d: "M8 15a6 6 0 0 0 12 0v-3",
			key: "x18d4x"
		}],
		["circle", {
			cx: "20",
			cy: "10",
			r: "2",
			key: "ts1r5v"
		}]
	]
}), Nc = X({
	name: "sun",
	size: 24,
	node: [
		["circle", {
			cx: "12",
			cy: "12",
			r: "4",
			key: "4exip2"
		}],
		["path", {
			d: "M12 2v2",
			key: "tus03m"
		}],
		["path", {
			d: "M12 20v2",
			key: "1lh1kg"
		}],
		["path", {
			d: "m4.93 4.93 1.41 1.41",
			key: "149t6j"
		}],
		["path", {
			d: "m17.66 17.66 1.41 1.41",
			key: "ptbguv"
		}],
		["path", {
			d: "M2 12h2",
			key: "1t8f8n"
		}],
		["path", {
			d: "M20 12h2",
			key: "1q8mjw"
		}],
		["path", {
			d: "m6.34 17.66-1.41 1.41",
			key: "1m8zz5"
		}],
		["path", {
			d: "m19.07 4.93-1.41 1.41",
			key: "1shlcs"
		}]
	]
}), Pc = X({
	name: "trash",
	size: 24,
	node: [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	],
	aliases: ["trash-2"]
}), Fc = X({
	name: "triangle-exclamation-point",
	size: 24,
	node: [
		["path", {
			d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
			key: "wmoenq"
		}],
		["path", {
			d: "M12 9v4",
			key: "juzpu7"
		}],
		["path", {
			d: "M12 17h.01",
			key: "p32p05"
		}]
	],
	aliases: ["alert-triangle", "triangle-alert"]
}), Ic = X({
	name: "upload",
	size: 24,
	node: [
		["path", {
			d: "M12 3v12",
			key: "1x0j5s"
		}],
		["path", {
			d: "m17 8-5-5-5 5",
			key: "7q97r8"
		}],
		["path", {
			d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
			key: "ih7n3h"
		}]
	]
}), Lc = X({
	name: "user-round",
	size: 24,
	node: [["circle", {
		cx: "12",
		cy: "8",
		r: "5",
		key: "1hypcn"
	}], ["path", {
		d: "M20 21a8 8 0 0 0-16 0",
		key: "rfgkzh"
	}]],
	aliases: ["user-2"]
}), Rc = X({
	name: "workflow",
	size: 24,
	node: [
		["rect", {
			width: "8",
			height: "8",
			x: "3",
			y: "3",
			rx: "2",
			key: "by2w9f"
		}],
		["path", {
			d: "M7 11v4a2 2 0 0 0 2 2h4",
			key: "xkn7yn"
		}],
		["rect", {
			width: "8",
			height: "8",
			x: "13",
			y: "13",
			rx: "2",
			key: "1cgmvn"
		}]
	]
}), zc = X({
	name: "x",
	size: 24,
	node: [["path", {
		d: "M18 6 6 18",
		key: "1bl5f8"
	}], ["path", {
		d: "m6 6 12 12",
		key: "d8bk6v"
	}]]
});
// src/request.js
function Bc() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Z(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Vc(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function Hc(e) {
	return e?.code === "body_read_error";
}
function Uc(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(Bc());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(Bc());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function Wc(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function Gc(e) {
	if (Z(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function Kc(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function qc(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = Gc, onRetry: s = () => {}, wait: c = Uc } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Bc();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || Z(e)) throw Bc();
			if (t >= n || !o(e, t)) throw e;
			let u = Kc(t, e, {
				base: i,
				max: a
			});
			s({
				attempt: t,
				error: e,
				delay: u
			}), await c(u, r);
		}
	}
	throw l;
}
function Jc(e) {
	let t = "", n = !1, r = [], i = "", a = "", o = null, s = !1;
	function c() {
		if (!r.length) {
			i = "";
			return;
		}
		let t = {
			event: i || "message",
			data: r.join("\n")
		};
		a && (t.id = a), o != null && (t.retry = o), r = [], i = "", o = null, e(t);
	}
	function l() {
		let e = t;
		if (t = "", !e) {
			c();
			return;
		}
		if (e.startsWith(":")) return;
		let n = e.indexOf(":"), s = n < 0 ? e : e.slice(0, n), l = n < 0 ? "" : e.slice(n + 1);
		l.startsWith(" ") && (l = l.slice(1)), s === "data" ? r.push(l) : s === "event" ? i = l : s === "id" ? l.includes("\0") || (a = l) : s === "retry" && /^\d+$/.test(l) && (o = Number(l));
	}
	return {
		push(e) {
			if (!s) for (let r of String(e ?? "")) {
				if (n) {
					if (n = !1, r === "\n") {
						l();
						continue;
					}
					l();
				}
				r === "\r" ? n = !0 : r === "\n" ? l() : t += r;
			}
		},
		end() {
			s ||= (n && (n = !1, l()), t = "", r = [], i = "", o = null, !0);
		}
	};
}
async function Yc(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = Jc(t), a = !1, o = () => {
		a = !0, r.cancel(Bc()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Bc();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || Z(e) ? Bc() : Vc(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Bc();
		i.end();
	} catch (e) {
		throw a || Z(e) ? Bc() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function Xc() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(Bc()), r = new AbortController(), e ? r.abort(Bc()) : t.add(r);
				let i = ++n, a = r.signal, o = !1;
				return {
					ticket: i,
					signal: a,
					current: () => !e && !o && i === n && !a.aborted,
					end() {
						o || (o = !0, i === n && (t.delete(r), r = null));
					}
				};
			},
			cancel() {
				n++, r && r.abort(Bc()), r = null;
			},
			get pending() {
				return !!r && !r.signal.aborted;
			}
		};
		return i.add(a), a;
	}
	return {
		get disposed() {
			return e;
		},
		channel: a,
		listen(t, n, i, a) {
			if (e | !t) return () => {};
			t.addEventListener(n, i, a);
			let o = () => t.removeEventListener(n, i, a);
			return r.add(o), () => {
				o(), r.delete(o);
			};
		},
		timeout(t, r) {
			if (e) return null;
			let i = setTimeout(() => {
				n.delete(i), e || t();
			}, r);
			return n.add(i), i;
		},
		dispose() {
			if (!e) {
				e = !0;
				for (let e of n) clearTimeout(e);
				n.clear();
				for (let e of r) e();
				r.clear();
				for (let e of t) e.abort(Bc());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
var Zc = /* @__PURE__ */ Yt({}), Qc = /* @__PURE__ */ Yt([]), $c = /* @__PURE__ */ L(""), el = /* @__PURE__ */ L(!1), tl = /* @__PURE__ */ L(!1), nl = /* @__PURE__ */ L(""), rl = J(() => new Map(Qc.value.map((e) => [e.id, e]))), il = (e) => rl.value.get(e)?.name || e, al = (e) => {
	clearTimeout(sl), nl.value = e, sl = setTimeout(() => nl.value = "", 4700);
}, ol = (e) => al(e.message || String(e)), sl, cl = "guest", Q = /* @__PURE__ */ Yt(null), ll = /* @__PURE__ */ L(""), ul = /* @__PURE__ */ Yt(null), dl = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
dl?.addEventListener("message", () => {
	Q.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function fl(e, t = !0) {
	t && dl?.postMessage("changed"), cl = e?.marker || "guest", Q.value = e?.account || null, ll.value = "", ul.value = null;
}
async function pl() {
	try {
		fl(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		fl(null, !1);
	}
}
async function ml() {
	await $("/api/auth/logout", {}), fl(null), location.replace("/#login");
}
var hl = (e) => document.querySelector(e), gl = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), _l = {
	answered: "有据可查",
	partial: "部分可答",
	insufficient: "证据不足",
	clinical: "诊疗咨询",
	urgent: "紧急求助",
	clarify: "需要补充",
	approved: "已通过",
	pending: "待审核",
	rejected: "已退回",
	published: "已发布",
	withdrawn: "已下架",
	draft: "草稿",
	superseded: "历史版本"
}, vl = (e, t = "") => `<span class="tag ${t}">${gl(_l[e] || e)}</span>`, yl = {
	entities: "实体",
	passages: "段落",
	source: "来源编号",
	title: "标题",
	publisher: "发布机构",
	url: "原文链接",
	id: "编号",
	name: "名称",
	kind: "类别",
	terms: "检索词",
	aliases: "别名",
	section: "章节或页码",
	excerpt: "原文摘录",
	summary: "中文摘要",
	relations: "关系",
	subject: "起点编号",
	predicate: "关系名称",
	object: "终点编号",
	note: "审核意见",
	file: "附件",
	attachments: "附件"
};
function bl(e, t, n = cl, r) {
	e === 401 && n !== "guest" && n === cl && (fl(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : yl[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = Wc(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function xl(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.cause = e, t;
}
async function Sl(e, t) {
	try {
		return await t(e);
	} catch (e) {
		throw Z(e) ? e : xl(e);
	}
}
function Cl(e) {
	if (e === "") return { parsed: !1 };
	try {
		return {
			parsed: !0,
			data: JSON.parse(e)
		};
	} catch (e) {
		return {
			parsed: !1,
			cause: e
		};
	}
}
function wl(e, t) {
	let n = Error("服务返回了无法识别的数据，请稍后重试。");
	return n.status = e, n.code = "invalid_response", n.cause = t, n;
}
async function $(e, t, n, r = {}) {
	let i = {
		headers: {},
		cache: "no-store"
	}, a = cl;
	i.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : a, t === void 0 ? n && (i.method = n) : (i.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? i.body = t : (i.headers["Content-Type"] = "application/json", i.body = JSON.stringify(t))), r?.signal && (i.signal = r.signal);
	let o;
	try {
		o = await fetch(e, i);
	} catch (e) {
		throw Z(e) ? e : xl(e);
	}
	if (r?.receive && o.ok) {
		let e = Symbol("stream-result"), t, n = !1;
		try {
			await Yc(o.body, (i) => {
				if (i.data.trim() === "[DONE]") throw n = !0, e;
				let s;
				try {
					s = JSON.parse(i.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (s && typeof s == "object") {
					if (s.type === "result") throw t = s.data, n = !0, e;
					if (s.type === "error") throw bl(s.status || o.status || 500, s.detail, a, s.retry_after);
					if (s.type === "done") throw n = !0, e;
					r.receive(s);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) throw Hc(t) ? xl(t.cause ?? t) : t;
		}
		if (n && t !== void 0) return t;
		let i = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw i.code = "stream_incomplete", i;
	}
	let { parsed: s, data: c, cause: l } = Cl(await Sl(o, (e) => e.text()));
	if (!o.ok) throw bl(o.status, s ? c?.detail : void 0, a, o.headers?.get?.("Retry-After"));
	if (o.status === 204 || o.status === 205) return {};
	if (!s) throw wl(o.status, l);
	return c;
}
async function Tl(e, t) {
	let n = cl, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw Z(e) ? e : xl(e);
	}
	if (!r.ok) {
		let { parsed: e, data: t } = Cl(await Sl(r, (e) => e.text()));
		throw bl(r.status, (e ? t?.detail : void 0) || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await Sl(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var El = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function Dl(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var Ol = 0, kl = null;
async function Al() {
	let e = ++Ol;
	kl?.abort();
	let t = new AbortController();
	kl = t;
	try {
		let n = await $("/health", void 0, void 0, { signal: t.signal });
		e === Ol && (Zc.value = n);
	} catch (t) {
		if (Z(t) && e !== Ol) return;
		throw t;
	} finally {
		kl === t && (kl = null);
	}
}
var jl = 0, Ml = null, Nl = null;
function Pl({ force: e = !1 } = {}) {
	if (!e) {
		if (tl.value) return Promise.resolve(Qc.value);
		if (Nl) return Nl;
	}
	let t = ++jl;
	Ml?.abort();
	let n = new AbortController();
	Ml = n, el.value = !0, $c.value = "";
	let r = (async () => {
		try {
			let e = await $("/api/wiki", void 0, void 0, { signal: n.signal });
			return t === jl && (Qc.value = e, tl.value = !0), Qc.value;
		} catch (e) {
			if (t === jl) {
				if (Z(e)) return Qc.value;
				Qc.value = [], tl.value = !1, $c.value = e.message || String(e);
			}
			throw e;
		} finally {
			t === jl && (el.value = !1, Ml === n && (Ml = null), Nl === r && (Nl = null));
		}
	})();
	return Nl = r, r;
}
// \0plugin-vue:export-helper
var Fl = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, Il = {}, Ll = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function Rl(e, t) {
	return H(), U("svg", Ll, [...t[0] ||= [pa("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var zl = /*#__PURE__*/ Fl(Il, [["render", Rl]]), Bl = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function Vl(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function Hl(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function Ul(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function Wl(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function Gl(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !Vl()) return n;
	let r = !1, i = null, a = null, o = 0, s = null, c = null, l = !0, u = !!t.paused, d = !!t.dark, f = t.variant === "login" ? "login" : "hero", p = f === "login" ? .56 : .78, m = f === "login" ? .54 : .52, h = {
		x: p,
		y: m,
		vx: 0,
		vy: 0
	}, g = p, _ = m, v = !1, y = 0, b = 0, x = 0, S = !1, C = 1, w = 1, T = /* @__PURE__ */ new Float32Array(12);
	function E() {
		o &&= (cancelAnimationFrame(o), 0), x = 0;
	}
	function D(e = !1) {
		if (!r) {
			r = !0, E(), document.removeEventListener("visibilitychange", P), s?.disconnect(), c?.disconnect();
			try {
				a?.destroy();
			} catch {}
			try {
				i?.destroy();
			} catch {}
			a = null, i = null, e && t.onFallback?.();
		}
	}
	let O = null, k = null, A = null, j = null;
	function M() {
		if (r || !i || !O) return !1;
		let t = e.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, 2), a = Math.max(1, Math.round(t.width * n)), o = Math.max(1, Math.round(t.height * n));
		return a === C && o === w && e.width === a && e.height === o || (C = a, w = o, e.width = a, e.height = o, O.configure({
			device: i,
			format: j,
			alphaMode: "premultiplied"
		})), !0;
	}
	function ee(e) {
		if (o = 0, r || u || !l || document.hidden || !i || !O || !k) return;
		let n = x ? Math.min(.05, Math.max(.001, (e - x) / 1e3)) : 1 / 60;
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), Ul(h, v ? g : p, v ? _ : m, n);
		try {
			if (!M()) return;
			Wl(T, {
				width: C,
				height: w,
				pointerX: h.x,
				pointerY: h.y,
				vx: h.vx * .25,
				vy: h.vy * .25,
				time: b,
				hover: y,
				dark: d,
				variant: f,
				beat: Hl(b)
			}), i.queue.writeBuffer(a, 0, T);
			let e = O.getCurrentTexture(), n = i.createCommandEncoder(), r = n.beginRenderPass({ colorAttachments: [{
				view: e.createView(),
				clearValue: {
					r: 0,
					g: 0,
					b: 0,
					a: 0
				},
				loadOp: "clear",
				storeOp: "store"
			}] });
			r.setPipeline(k), r.setBindGroup(0, A), r.draw(3, 1, 0, 0), r.end(), i.queue.submit([n.finish()]), S || (S = !0, t.onReady?.());
		} catch {
			D(!0);
			return;
		}
		o = requestAnimationFrame(ee);
	}
	function N() {
		r || u || !l || document.hidden || o || (o = requestAnimationFrame(ee));
	}
	function P() {
		document.hidden ? E() : N();
	}
	try {
		let t = await navigator.gpu.requestAdapter({ powerPreference: "low-power" });
		if (!t || r) return n;
		if (i = await t.requestDevice(), r) return i.destroy(), n;
		if (i.lost.then(() => D(!0)), O = e.getContext("webgpu"), !O) return D(!1), n;
		j = navigator.gpu.getPreferredCanvasFormat();
		let o = i.createShaderModule({ code: Bl });
		if (typeof o.getCompilationInfo == "function") {
			let e = await o.getCompilationInfo();
			if (r || e.messages.some((e) => e.type === "error")) return D(!1), n;
		}
		let f = !1, p = !1;
		try {
			typeof i.pushErrorScope == "function" && typeof i.popErrorScope == "function" && (i.pushErrorScope("validation"), p = !0), a = i.createBuffer({
				size: 64,
				usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
			}), k = i.createRenderPipeline({
				layout: "auto",
				vertex: {
					module: o,
					entryPoint: "vs_main"
				},
				fragment: {
					module: o,
					entryPoint: "fs_main",
					targets: [{ format: j }]
				},
				primitive: { topology: "triangle-list" }
			}), A = i.createBindGroup({
				layout: k.getBindGroupLayout(0),
				entries: [{
					binding: 0,
					resource: { buffer: a }
				}]
			});
		} catch {
			f = !0;
		}
		if (p) try {
			await i.popErrorScope() && (f = !0);
		} catch {
			f = !0;
		}
		return r || f || !a || !k || !A ? (D(!1), n) : (M(), typeof ResizeObserver < "u" && (s = new ResizeObserver(() => {
			if (!r) try {
				M();
			} catch {
				D(!0);
			}
		}), s.observe(e)), typeof IntersectionObserver < "u" && (c = new IntersectionObserver((e) => {
			l = e.some((e) => e.isIntersecting), l ? N() : E();
		}, { threshold: .01 }), c.observe(e)), document.addEventListener("visibilitychange", P), N(), {
			active: !0,
			setPointer(e, t, n) {
				v = !!n, v && (g = Math.max(0, Math.min(1, e)), _ = Math.max(0, Math.min(1, t)));
			},
			setTheme(e) {
				d = !!e;
			},
			setPaused(e) {
				u = !!e, u ? E() : N();
			},
			destroy() {
				D(!1);
			}
		});
	} catch {
		return D(!1), n;
	}
}
var Kl = /*#__PURE__*/ Fl({
	__name: "LiquidGlass",
	props: {
		variant: {
			type: String,
			default: "hero"
		},
		active: {
			type: Boolean,
			default: !0
		}
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ L(null), r = /* @__PURE__ */ L(!1), i = /* @__PURE__ */ L(!1), a = null, o = null, s = null, c = null, l = !1;
		function u() {
			return document.documentElement.dataset.theme === "night";
		}
		function d() {
			return document.documentElement.classList.contains("still") || !!s?.matches;
		}
		function f() {
			let e = !t.active || d();
			i.value = d(), a?.setTheme(u()), a?.setPaused(e);
		}
		function p(e) {
			if (!a?.active || !o) return;
			let t = o.getBoundingClientRect();
			if (t.width <= 0 || t.height <= 0) return;
			let n = (e.clientX - t.left) / t.width, r = (e.clientY - t.top) / t.height;
			a.setPointer(n, r, !0);
		}
		function m() {
			a?.setPointer(.5, .5, !1);
		}
		function h() {
			f();
		}
		function g() {
			o?.removeEventListener("pointermove", p), o?.removeEventListener("pointerleave", m), s?.removeEventListener?.("change", h), c?.disconnect(), o = null, s = null, c = null;
		}
		return Bn(() => t.active, () => {
			f();
		}), xr(async () => {
			let e = n.value;
			if (!e || !Vl()) return;
			s = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = d();
			let _ = !1, v = await Gl(e, {
				variant: t.variant,
				dark: u(),
				paused: !t.active || d(),
				onReady() {
					l || (r.value = !0);
				},
				onFallback() {
					_ = !0, g(), a = null, l || (r.value = !1);
				}
			});
			l || _ || !v.active ? (v.destroy(), g()) : (a = v, o = e.parentElement, o?.addEventListener("pointermove", p, { passive: !0 }), o?.addEventListener("pointerleave", m, { passive: !0 }), s.addEventListener?.("change", h), c = new MutationObserver(() => f()), c.observe(document.documentElement, {
				attributes: !0,
				attributeFilter: ["data-theme", "class"]
			}), f());
		}), Tr(() => {
			l = !0, g(), a?.destroy(), a = null;
		}), (t, a) => (H(), U("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: de(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]), ql = {
	class: "scene",
	"aria-label": "心知救助短片"
}, Jl = { class: "rescue-logo" }, Yl = {
	key: 2,
	class: "skip"
}, Xl = { class: "scene-copy" }, Zl = { class: "overline" }, Ql = {
	key: 3,
	class: "timeline"
}, $l = ["disabled"], eu = {
	key: 0,
	class: "access"
}, tu = ["aria-label"], nu = { class: "login-body" }, ru = { class: "entry-badge" }, iu = {
	class: "auth-seg",
	role: "tablist",
	"aria-label": "认证方式"
}, au = ["aria-selected"], ou = ["aria-selected"], su = ["aria-selected"], cu = { for: "user" }, lu = { class: "login-field" }, uu = [
	"maxlength",
	"minlength",
	"placeholder"
], du = { class: "login-field" }, fu = { class: "code-card-info" }, pu = ["disabled"], mu = { class: "code-bar" }, hu = { class: "otp-grid" }, gu = ["value"], _u = { for: "pwd" }, vu = { class: "login-field" }, yu = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], bu = ["aria-label"], xu = { class: "login-field" }, Su = {
	key: 3,
	class: "issue",
	role: "alert"
}, Cu = ["disabled"], wu = {
	class: "guest",
	href: "#ask"
}, Tu = {
	key: 0,
	class: "auth-success",
	role: "status"
}, Eu = "heartqa.rescue.seen", Du = /*#__PURE__*/ Fl({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ L(!t.quiet && !n.matches && !sessionStorage.getItem(Eu)), i = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ L(), o = /* @__PURE__ */ L(), s = /* @__PURE__ */ L(0), c = /* @__PURE__ */ L(!1), l = /* @__PURE__ */ L("login"), u = J(() => l.value === "login" ? 0 : l.value === "register" ? 1 : 2), d = /* @__PURE__ */ L(""), f = /* @__PURE__ */ L(""), p = /* @__PURE__ */ L(null), m = /* @__PURE__ */ L(!1), h = /* @__PURE__ */ L(!1), g = /* @__PURE__ */ L("idle"), _ = /* @__PURE__ */ L("通过邮箱获取 6 位验证码"), v = /* @__PURE__ */ L("10 分钟内有效，支持整段粘贴自动填充"), y = /* @__PURE__ */ L(0), b = /* @__PURE__ */ L(!1), x = /* @__PURE__ */ L("登录成功"), S = /* @__PURE__ */ new Map(), C = 0;
		function w() {
			let e = d.value.trim().toLowerCase() + ":" + (l.value === "reset" ? "reset" : "register"), t = S.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return y.value = n, n > 0;
		}
		function T(e) {
			P.value || (l.value = e, N.value = "", M.value = "", A.value = "", f.value = "", ee.value = !1, w() || (g.value = "idle", _.value = "通过邮箱获取 6 位验证码", v.value = "10 分钟内有效，支持整段粘贴自动填充"));
		}
		function E() {
			N.value = "", w() || (g.value = "idle", _.value = "邮箱已更改，请重新获取验证码", v.value = "冷却时间按邮箱独立计算，新邮箱可立即发送");
		}
		function D(e) {
			let t = (e.target.value || "").replace(/\D/g, "").slice(0, 6);
			f.value = t, e.target.value !== t && (e.target.value = t), N.value = "";
		}
		function O(e) {
			e.preventDefault();
			let t = (e.clipboardData || window.clipboardData)?.getData("text") || "";
			f.value = t.replace(/\D/g, "").slice(0, 6), N.value = "";
		}
		async function k() {
			if (h.value || y.value > 0) return;
			let e = d.value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
				g.value = "failed", _.value = "邮箱格式有误", v.value = "请输入有效的电子邮箱地址（如 name@example.com）";
				return;
			}
			h.value = !0, g.value = "idle", _.value = "正在发送验证码…", v.value = "请稍候片刻", N.value = "";
			let t = l.value === "reset" ? "reset" : "register";
			try {
				let n = await $("/api/auth/email-code", {
					email: e,
					purpose: t
				}), r = Number(n.cooldown_seconds) || 60;
				S.set(e.toLowerCase() + ":" + t, Date.now() + r * 1e3), g.value = "sent", _.value = n.message || `验证码已发送至 ${e}`, v.value = n.preview_code ? `本地教学模式 · 测试验证码：${n.preview_code}（10 分钟内有效，可直接输入或粘贴）` : "10 分钟内有效，没收到请查看垃圾邮件", w(), clearInterval(C), C = setInterval(() => {
					w() || clearInterval(C);
				}, 500), await bn(), p.value?.focus();
			} catch (e) {
				g.value = "failed", _.value = "验证码发送失败", v.value = e.message || "请稍后重试";
			} finally {
				h.value = !1;
			}
		}
		let A = /* @__PURE__ */ L(""), j = /* @__PURE__ */ L(""), M = /* @__PURE__ */ L(""), ee = /* @__PURE__ */ L(!1), N = /* @__PURE__ */ L(""), P = /* @__PURE__ */ L(!1), te = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], ne = J(() => te[s.value] || te[0]), re = !1, ie, ae, se = !1;
		function ce() {
			if (se) return;
			se = !0;
			let e = new Image();
			e.decoding = "async", e.src = "/ui/rescue.webp";
		}
		function le() {
			ae &&= (ae.cancel(), null);
		}
		function ue(e) {
			let t = o.value, n = a.value;
			if (!t || !n || !r.value) return;
			let i = ((Number.isFinite(n.duration) && n.duration > 0 ? n.duration : 7) || 7) * 1e3, s = Math.max(0, Math.min(i, (n.currentTime || 0) * 1e3));
			typeof t.animate == "function" ? (ae ? ae.effect?.getTiming().duration !== i && ae.effect.updateTiming({ duration: i }) : ae = t.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
				duration: i,
				easing: "linear",
				fill: "forwards"
			}), ae.playbackRate = n.playbackRate || 1, ae.currentTime = s, e && !n.paused && !n.ended ? ae.play() : ae.pause()) : t.style.transform = `scaleX(${s / i})`;
		}
		function fe() {
			ue(!0), ce();
		}
		function pe() {
			ae?.pause();
		}
		function me(e) {
			let t = e.target, n = t.currentTime / (t.duration || 7), r = n < .41 ? 0 : n < .8 ? 1 : 2;
			r !== s.value && (s.value = r), !ae && o.value && ue(!t.paused && !t.ended);
		}
		function he(e = !1) {
			r.value && (clearTimeout(ie), le(), sessionStorage.setItem(Eu, "1"), c.value = e, i.value = !e && !t.quiet && !n.matches, r.value = !1, a.value?.pause());
		}
		function ge() {
			if (!r.value || !a.value) return;
			let e = a.value;
			le(), ie = setTimeout(() => he(!0), 11e3), e.play().catch(() => {
				a.value === e && he(!0);
			});
		}
		async function _e() {
			ee.value = !1, s.value = 0, i.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await bn(), ge();
		}
		function ve(e) {
			e.key === "Escape" && r.value && he();
		}
		function ye(e) {
			e.matches && he();
		}
		xr(() => {
			window.addEventListener("keydown", ve), n.addEventListener("change", ye), ge();
		}), Tr(() => {
			re = !0, clearTimeout(ie), le(), clearInterval(C), window.removeEventListener("keydown", ve), n.removeEventListener("change", ye);
		});
		async function be() {
			if (P.value || r.value) return;
			if (N.value = "", ee.value = !1, l.value !== "reset" && !j.value.trim()) {
				N.value = "请输入用户名";
				return;
			}
			if (l.value !== "login") {
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.value.trim())) {
					N.value = "请输入有效的绑定邮箱";
					return;
				}
				if (f.value.length !== 6) {
					N.value = "请输入完整的 6 位邮箱验证码";
					return;
				}
				if (M.value !== A.value) {
					N.value = "两次输入的密码不一致";
					return;
				}
			}
			let e = location.hash;
			P.value = !0;
			try {
				if (l.value === "reset") {
					if (await $("/api/auth/reset-password", {
						email: d.value.trim(),
						email_code: f.value,
						new_password: M.value
					}), re) return;
					x.value = "密码已重置，请使用新密码登录", b.value = !0, setTimeout(() => {
						re || (b.value = !1, T("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = l.value === "register" ? {
					username: j.value.trim(),
					password: M.value,
					email: d.value.trim(),
					email_code: f.value
				} : {
					username: j.value.trim(),
					password: M.value
				}, i = await $("/api/auth/" + (l.value === "register" ? "register" : "login") + "?web=true", r);
				if (re || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				M.value = "", fl(i), x.value = l.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", b.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					re || location.replace(a);
				}, t.quiet || n.matches ? 350 : 950);
			} catch (e) {
				N.value = e.status === 401 ? "用户名/邮箱或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				P.value = !1;
			}
		}
		return (t, n) => (H(), U("div", { class: de(["entrance", {
			playing: r.value,
			transitioned: i.value
		}]) }, [W("section", ql, [
			r.value ? (H(), U("video", {
				key: 0,
				ref_key: "film",
				ref: a,
				muted: "",
				playsinline: "",
				preload: "auto",
				disablepictureinpicture: "",
				"aria-label": "救护车穿过夜晚的街道，抵达亮着灯的医院",
				src: "/ui/rescue.webm",
				onLoadedmetadata: n[0] ||= (e) => ue(!1),
				onPlaying: fe,
				onWaiting: pe,
				onPause: pe,
				onRatechange: n[1] ||= (e) => ue(!0),
				onTimeupdate: me,
				onEnded: n[2] ||= (e) => he(),
				onError: n[3] ||= (e) => he(!0)
			}, null, 544)) : (H(), U(V, { key: 1 }, [n[20] ||= W("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), G(Kl, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			W("div", Jl, [
				G(zl),
				n[21] ||= K("心知 ", -1),
				n[22] ||= W("span", null, "HeartQA", -1)
			]),
			r.value ? (H(), U("div", Yl, [W("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => he()
			}, "访客进入"), W("button", { onClick: n[5] ||= (e) => he() }, [n[23] ||= K("跳过短片 ", -1), G(R(kc), { size: 16 })])])) : q("", !0),
			W("div", Xl, [W("div", Zl, [G(R(Ns), { size: 21 }), K(F(r.value ? "急救途中" : "心电科普工作台"), 1)]), (H(), U("div", {
				class: "headline",
				key: r.value ? s.value : "end"
			}, F(r.value ? ne.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (H(), U("div", Ql, [W("span", {
				ref_key: "timelineBar",
				ref: o
			}, null, 512)])) : c.value ? q("", !0) : (H(), U("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: _e,
				disabled: P.value
			}, [
				G(R(qs), { size: 21 }),
				n[24] ||= K(" 重播短片 ", -1),
				n[25] ||= W("small", null, "00:07", -1)
			], 8, $l))
		]), r.value ? q("", !0) : (H(), U("main", eu, [
			W("button", {
				class: "plain theme",
				onClick: n[6] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(H(), aa(Mr(e.dark ? R(Nc) : R(mc)), { size: 20 }))], 8, tu),
			W("div", nu, [
				W("div", ru, [G(R(Dc), { size: 17 }), n[26] ||= K("心知学习空间", -1)]),
				W("div", iu, [
					W("div", {
						class: "auth-seg-thumb",
						style: oe({ transform: "translateX(" + u.value * 100 + "%)" })
					}, null, 4),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": l.value === "login",
						class: de({ on: l.value === "login" }),
						onClick: n[7] ||= (e) => T("login")
					}, "登录", 10, au),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": l.value === "register",
						class: de({ on: l.value === "register" }),
						onClick: n[8] ||= (e) => T("register")
					}, "邮箱注册", 10, ou),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": l.value === "reset",
						class: de({ on: l.value === "reset" }),
						onClick: n[9] ||= (e) => T("reset")
					}, "找回密码", 10, su)
				]),
				W("h1", null, F(l.value === "register" ? "创建学习账号" : l.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
				W("p", null, F(l.value === "register" ? "绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。" : l.value === "reset" ? "输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。" : "使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。"), 1),
				W("form", {
					id: "login",
					onSubmit: hs(be, ["prevent"])
				}, [
					l.value === "reset" ? q("", !0) : (H(), U(V, { key: 0 }, [W("label", cu, F(l.value === "login" ? "用户名或邮箱" : "用户名"), 1), W("div", lu, [G(R(Lc), { size: 19 }), z(W("input", {
						id: "user",
						"onUpdate:modelValue": n[10] ||= (e) => j.value = e,
						required: "",
						maxlength: l.value === "register" ? 32 : 160,
						minlength: l.value === "register" ? 2 : 1,
						autocomplete: "username",
						placeholder: l.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
						onInput: n[11] ||= (e) => N.value = ""
					}, null, 40, uu), [[Y, j.value]])])], 64)),
					l.value === "login" ? q("", !0) : (H(), U(V, { key: 1 }, [
						n[27] ||= W("label", { for: "email" }, "绑定邮箱", -1),
						W("div", du, [G(R(fc), { size: 19 }), z(W("input", {
							id: "email",
							"onUpdate:modelValue": n[12] ||= (e) => d.value = e,
							type: "email",
							required: "",
							maxlength: "160",
							autocomplete: "email",
							placeholder: "name@example.com",
							onInput: E
						}, null, 544), [[Y, d.value]])]),
						n[28] ||= W("label", { for: "email-otp" }, "邮箱验证码", -1),
						W("div", {
							class: de(["code-card", g.value]),
							role: "status",
							"aria-live": "polite"
						}, [
							W("div", fu, [W("strong", null, F(_.value), 1), W("span", null, F(v.value), 1)]),
							W("button", {
								type: "button",
								class: "code-send-btn",
								disabled: h.value || y.value > 0,
								onClick: k
							}, F(h.value ? "发送中…" : y.value > 0 ? y.value + "s 后重发" : "发送验证码"), 9, pu),
							W("div", mu, [W("i", { style: oe({ width: y.value / 60 * 100 + "%" }) }, null, 4)])
						], 2),
						W("div", hu, [W("input", {
							ref_key: "otpInput",
							ref: p,
							id: "email-otp",
							class: "otp-hidden",
							value: f.value,
							inputmode: "numeric",
							autocomplete: "one-time-code",
							maxlength: "12",
							"aria-label": "6 位邮箱验证码",
							onInput: D,
							onPaste: O,
							onFocus: n[13] ||= (e) => m.value = !0,
							onBlur: n[14] ||= (e) => m.value = !1
						}, null, 40, gu), (H(), U(V, null, B(6, (e) => W("div", {
							key: e,
							class: de(["otp-box", {
								filled: !!f.value[e - 1],
								active: m.value && (e - 1 === f.value.length || f.value.length === 6 && e === 6)
							}])
						}, F(f.value[e - 1] || ""), 3)), 64))])
					], 64)),
					W("label", _u, F(l.value === "reset" ? "新密码" : "密码"), 1),
					W("div", vu, [
						G(R(lc), { size: 19 }),
						z(W("input", {
							id: "pwd",
							"onUpdate:modelValue": n[15] ||= (e) => M.value = e,
							required: "",
							maxlength: "256",
							type: ee.value ? "text" : "password",
							autocomplete: l.value === "login" ? "current-password" : "new-password",
							minlength: l.value === "login" ? 1 : 12,
							placeholder: l.value === "login" ? "请输入密码" : "至少 12 个字符",
							onInput: n[16] ||= (e) => N.value = ""
						}, null, 40, yu), [[us, M.value]]),
						W("button", {
							type: "button",
							class: "plain",
							"aria-label": ee.value ? "隐藏密码" : "显示密码",
							onClick: n[17] ||= (e) => ee.value = !ee.value
						}, [(H(), aa(Mr(ee.value ? R($s) : R(ec)), { size: 19 }))], 8, bu)
					]),
					l.value === "login" ? q("", !0) : (H(), U(V, { key: 2 }, [n[29] ||= W("label", { for: "confirm-pwd" }, "确认密码", -1), W("div", xu, [G(R(lc), { size: 19 }), z(W("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[18] ||= (e) => A.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[19] ||= (e) => N.value = ""
					}, null, 544), [[Y, A.value]])])], 64)),
					N.value ? (H(), U("div", Su, F(N.value), 1)) : q("", !0),
					W("button", {
						class: "enter",
						type: "submit",
						disabled: P.value
					}, [K(F(P.value ? "请稍候…" : l.value === "register" ? "验证邮箱并注册" : l.value === "reset" ? "重置密码" : "登录") + " ", 1), G(R(Ps), { size: 19 })], 8, Cu)
				], 32),
				n[32] ||= W("div", { class: "divider" }, "仅浏览学习内容", -1),
				W("a", wu, [n[30] ||= K("以访客身份进入问答 ", -1), G(R(Ps), { size: 17 })]),
				b.value ? (H(), U("div", Tu, [n[31] ||= W("svg", {
					class: "ok-mark",
					width: "58",
					height: "58",
					viewBox: "0 0 64 64",
					fill: "none"
				}, [W("circle", {
					cx: "32",
					cy: "32",
					r: "26",
					stroke: "#16a34a",
					"stroke-width": "3.5"
				}), W("path", {
					d: "M21 33 L29 41 L44 25",
					stroke: "#16a34a",
					"stroke-width": "3.8",
					"stroke-linecap": "round",
					"stroke-linejoin": "round"
				})], -1), W("strong", null, F(x.value), 1)])) : q("", !0)
			]),
			n[33] ||= W("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-844f2581"]]), Ou = 4, ku = [];
function Au(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	ku.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), ku.length > 8 && ku.shift();
}
function ju(e) {
	for (let t = ku.length - 1; t >= 0; t--) ku[t].age += e, ku[t].age > 3.5 && ku.splice(t, 1);
	return ku;
}
function Mu(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var Nu = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", Pu = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", Fu = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function Iu(e, t = {}) {
	let n = {
		dark: !!t.dark,
		mode: t.mode || "clinical",
		quiet: !!t.quiet,
		bpm: t.bpm || 72
	}, r = {
		mx: .5,
		my: .45,
		tx: .5,
		ty: .45
	}, i = !1, a = 0, o = 0, s = performance.now(), c = 0, l = () => {}, u = (e) => {
		r.tx = e.clientX / Math.max(1, window.innerWidth), r.ty = 1 - e.clientY / Math.max(1, window.innerHeight);
	}, d = window.matchMedia?.("(prefers-reduced-motion: reduce)"), f = () => n.quiet || d?.matches, p = () => typeof document < "u" && document.hidden;
	function m() {
		i || a || p() || f() || (s = performance.now(), c = 0, a = requestAnimationFrame(g));
	}
	function h(t, r, o) {
		let s = !1, c = 0;
		function h() {
			if (c = 0, i || p()) return;
			let t = Math.max(1, window.innerWidth), n = Math.max(1, window.innerHeight), a = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2073600 / (t * n))), o = Math.max(1, Math.floor(t * a)), u = Math.max(1, Math.floor(n * a));
			if (!(s && e.width === o && e.height === u)) return e.width = o, e.height = u, r(), s = !0, l(), !0;
		}
		function g() {
			c || p() || i || (c = requestAnimationFrame(h));
		}
		function _() {
			if (a && cancelAnimationFrame(a), c && cancelAnimationFrame(c), a = c = 0, i || p()) return;
			let e = h();
			f() && !e && l(), m();
		}
		return h(), window.addEventListener("pointermove", u, { passive: !0 }), window.addEventListener("resize", g), d?.addEventListener?.("change", _), typeof document < "u" && document.addEventListener("visibilitychange", _), m(), {
			renderer: t,
			setOptions(e) {
				Object.assign(n, e), _();
			},
			destroy() {
				i || (i = !0, a && cancelAnimationFrame(a), c && cancelAnimationFrame(c), window.removeEventListener("pointermove", u), window.removeEventListener("resize", g), d?.removeEventListener?.("change", _), typeof document < "u" && document.removeEventListener("visibilitychange", _), o());
			}
		};
	}
	function g(e) {
		if (a = 0, i || p()) return;
		if (e + .5 < c) {
			a = requestAnimationFrame(g);
			return;
		}
		let t = 1e3 / 60;
		c = (e - c >= t ? e : c) + t;
		let n = Math.min(.05, Math.max(.001, (e - s) / 1e3));
		s = e;
		let u = f();
		u || (o += n, ju(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: Nu }), u = await t.createRenderPipelineAsync({
					layout: "auto",
					vertex: {
						module: c,
						entryPoint: "vs_main"
					},
					fragment: {
						module: c,
						entryPoint: "fs_main",
						targets: [{ format: s }]
					},
					primitive: { topology: "triangle-list" }
				}), d = e.getContext("webgpu");
				if (d && !i) {
					let a = t.createBuffer({
						size: 96,
						usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
					}), c = t.createBindGroup({
						layout: u.getBindGroupLayout(0),
						entries: [{
							binding: 0,
							resource: { buffer: a }
						}]
					}), f = /* @__PURE__ */ new Float32Array(24);
					l = () => {
						if (i) return;
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = Mu(n.mode), f[7] = n.bpm;
						let s = Math.max(0, ku.length - Ou);
						for (let e = 0; e < Ou; e++) {
							let t = 8 + e * 4, n = ku[s + e];
							n ? (f[t] = n.ux, f[t + 1] = n.uy, f[t + 2] = n.age, f[t + 3] = n.strength) : (f[t] = 0, f[t + 1] = 0, f[t + 2] = 9, f[t + 3] = 0);
						}
						t.queue.writeBuffer(a, 0, f);
						let l = t.createCommandEncoder(), p = l.beginRenderPass({ colorAttachments: [{
							view: d.getCurrentTexture().createView(),
							loadOp: "clear",
							storeOp: "store",
							clearValue: n.dark ? {
								r: .025,
								g: .035,
								b: .07,
								a: 1
							} : {
								r: .968,
								g: .98,
								b: .994,
								a: 1
							}
						}] });
						p.setPipeline(u), p.setBindGroup(0, c), p.draw(3), p.end(), t.queue.submit([l.finish()]);
					};
					let p = h("webgpu", () => d.configure({
						device: t,
						format: s,
						alphaMode: "opaque"
					}), () => {
						a.destroy(), d.unconfigure(), t.destroy();
					});
					return t.lost.then(() => p.destroy()), p;
				}
				t.destroy();
			}
		} catch {
			t?.destroy();
		}
	}
	let _ = e.getContext("webgl2");
	if (_ && !i) {
		let t = (e, t) => {
			let n = _.createShader(e);
			_.shaderSource(n, t), _.compileShader(n), _.attachShader(a, n), _.deleteShader(n);
		}, a = _.createProgram();
		t(_.VERTEX_SHADER, Pu), t(_.FRAGMENT_SHADER, Fu), _.linkProgram(a), _.useProgram(a);
		let s = {
			res: _.getUniformLocation(a, "uRes"),
			mouse: _.getUniformLocation(a, "uMouse"),
			time: _.getUniformLocation(a, "uTime"),
			day: _.getUniformLocation(a, "uDay"),
			mode: _.getUniformLocation(a, "uMode"),
			bpm: _.getUniformLocation(a, "uBpm"),
			ripples: _.getUniformLocation(a, "uRipples[0]")
		}, c = /* @__PURE__ */ new Float32Array(16);
		return l = () => {
			if (i) return;
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, Mu(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, ku.length - Ou);
			for (let e = 0; e < Ou; e++) {
				let n = ku[t + e];
				c[e * 4] = n ? n.ux : 0, c[e * 4 + 1] = n ? n.uy : 0, c[e * 4 + 2] = n ? n.age : 9, c[e * 4 + 3] = n ? n.strength : 0;
			}
			_.uniform4fv(s.ripples, c), _.drawArrays(_.TRIANGLES, 0, 3);
		}, h("webgl2", () => _.viewport(0, 0, e.width, e.height), () => {
			_.useProgram(null), _.deleteProgram(a);
		});
	}
	return {
		renderer: "css",
		setOptions() {},
		destroy() {}
	};
}
var Lu = /*#__PURE__*/ Fl({
	__name: "LiquidCanvas",
	props: {
		dark: Boolean,
		quiet: Boolean,
		mode: {
			type: String,
			default: "clinical"
		}
	},
	emits: ["renderer"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ L(null), a = null, o = !1;
		return Bn(() => [
			n.dark,
			n.quiet,
			n.mode
		], ([e, t, n]) => {
			a?.setOptions({
				dark: e,
				quiet: t,
				mode: n
			});
		}), xr(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await Iu(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Tr(() => {
			o = !0, a?.destroy(), a = null;
		}), (e, t) => (H(), U("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-d5d14c9f"]]);
// src/motion.js
function Ru() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function zu(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function Bu(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || Ru()) return;
		let { clientX: i, clientY: a } = n, o = [], s = document.querySelectorAll(e);
		for (let e of s) {
			let t = e.getBoundingClientRect();
			t.width !== 0 && t.height !== 0 && (t.bottom < -120 || t.top > window.innerHeight + 120 || o.push({
				el: e,
				r: t
			}));
		}
		for (let { el: e, r: t } of o) if (i < t.left - 300 || i > t.right + 300 || a < t.top - 300 || a > t.bottom + 300) {
			if (r.has(e)) continue;
			r.add(e), e.style.setProperty("--mx", "-400px"), e.style.setProperty("--my", "-400px");
		} else r.delete(e), e.style.setProperty("--mx", (i - t.left).toFixed(1) + "px"), e.style.setProperty("--my", (a - t.top).toFixed(1) + "px");
	}, a = (e) => {
		n = e, t ||= requestAnimationFrame(i);
	};
	return window.addEventListener("pointermove", a, { passive: !0 }), () => {
		window.removeEventListener("pointermove", a), t && cancelAnimationFrame(t);
	};
}
function Vu(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, Ru()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (Ru()) return;
		let r = e.getBoundingClientRect(), i = (n.clientX - r.left) / Math.max(1, r.width) - .5;
		o = -((n.clientY - r.top) / Math.max(1, r.height) - .5) * t * 2, s = i * t * 2, u = !0, c ||= (l = performance.now(), requestAnimationFrame(d));
	}, p = () => {
		u = !1, o = 0, s = 0, c ||= (l = performance.now(), requestAnimationFrame(d));
	};
	return e.addEventListener("pointermove", f, { passive: !0 }), e.addEventListener("pointerleave", p), () => {
		e.removeEventListener("pointermove", f), e.removeEventListener("pointerleave", p), c && cancelAnimationFrame(c), e.style.transform = "";
	};
}
// src/links.js
var Hu = /[\u0000-\u001f\u007f]/;
function Uu(e) {
	if (typeof e != "string" || Hu.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function Wu(e) {
	if (typeof e != "string" || Hu.test(e)) return "";
	let t = e.trim();
	if (!t || t.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(t)) return "";
	try {
		let e = "https://heartqa.invalid", n = new URL(t, e);
		return n.origin !== e || !n.pathname.startsWith("/ui/") ? "" : n.pathname + n.search + n.hash;
	} catch {
		return "";
	}
}
// src/map.js
function Gu(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function Ku(e, t) {
	let n = new Map(e.nodes.map((e) => [e.id, {
		...e,
		children: [],
		x: 0,
		y: 0,
		w: Math.max(78, Math.min(150, 36 + Array.from(e.name).reduce((e, t) => e + (t.charCodeAt(0) > 255 ? 15 : 9), 0)))
	}])), r = n.get(e.root);
	for (let t of n.values()) t.depth && e.edges.filter((e) => e.from === t.id || e.to === t.id).map((e) => n.get(e.from === t.id ? e.to : e.from)).filter((e) => e.depth === t.depth - 1).sort((e, t) => e.children.length - t.children.length)[0].children.push(t);
	function i(e) {
		return e.size = Math.max(1, e.children.reduce((e, t) => e + i(t), 0)), e.size;
	}
	i(r);
	let a = Math.max(1, ...e.nodes.map((e) => e.depth)), o = t ? 105 : 184, s = t ? 118 : 122;
	function c(e, t, n) {
		let r = t;
		for (let t of e.children) {
			let i = n * t.size / e.size, a = r + i / 2;
			t.x = o * t.depth * Math.cos(a), t.y = s * t.depth * Math.sin(a), c(t, r, i), r += i;
		}
	}
	c(r, -Math.PI / 2, Math.PI * 2);
	let l = [...n.values()];
	for (let e = 0; e < 64; e++) for (let [e, t] of l.entries()) for (let n of l.slice(e + 1)) {
		let e = n.x - t.x, r = n.y - t.y, i = (t.w + n.w) / 2 + 18 - Math.abs(e), a = 65 - Math.abs(r);
		if (i <= 0 || a <= 0) continue;
		let o = i < a ? "x" : "y", s = Math.sign(n[o] - t[o] || 1) * (Math.min(i, a) + .1);
		t.depth && (t[o] -= s / 2), n[o] += t.depth ? s / 2 : s;
	}
	let u = (e, t) => Math.max(...l.map((n) => t * n[e] + (e === "x" ? n.w / 2 : 25))) + 20, d = u("x", -1), f = u("y", -1), p = Math.max(d + u("x", 1), o * (a + 1)), m = Math.max(f + u("y", 1), s * (a + 1));
	return {
		nodes: n,
		box: [
			(u("x", 1) - d - p) / 2,
			(u("y", 1) - f - m) / 2,
			p,
			m
		]
	};
}
function qu(e, t, n, r) {
	let { nodes: i, box: a } = Ku(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
	u();
	let d = [
		"#94a3b8",
		"#0066cc",
		"#d97706"
	], f = t.edges.map((e, r) => {
		let i = t.edges.filter((t) => t.from === e.from && t.to === e.to);
		return {
			...e,
			i: r,
			offset: (i.indexOf(e) - (i.length - 1) / 2) * 22,
			proof: n.has(Gu(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${gl(il(e.from) + " · " + e.predicate + " → " + il(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(Gu(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${gl(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${gl(e.name)}">
    <title>${gl(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${gl(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
	let p = [...e.querySelectorAll(".map-edge")], m = [...e.querySelectorAll(".map-node")], h = e.querySelector(".water-ripples"), g = o.map(() => ({
		ox: 0,
		oy: 0,
		vx: 0,
		vy: 0
	})), _ = 0, v = 0, y = [];
	function b(e, t) {
		let n = g[t];
		m[t].setAttribute("transform", `translate(${(e.x + n.ox).toFixed(2)} ${(e.y + n.oy).toFixed(2)})`);
	}
	function x(t) {
		if (_ = 0, !e.isConnected || Ru()) {
			y.length = 0, h && (h.innerHTML = ""), o.forEach((e, t) => {
				g[t].ox = g[t].oy = g[t].vx = g[t].vy = 0, b(e, t);
			});
			return;
		}
		let n = Math.min(.032, Math.max(.001, (t - v) / 1e3));
		v = t, h && (h.innerHTML = "");
		for (let e = y.length - 1; e >= 0; e--) {
			let t = y[e];
			t.age += n;
			let r = t.age * 360;
			if (t.age > 2.2) y.splice(e, 1);
			else if (o.forEach((e, i) => {
				let a = e.x - t.x, o = e.y - t.y, s = Math.hypot(a, o);
				if (s < 14) return;
				let c = s - r;
				if (Math.abs(c) < 56 * 2.1) {
					let e = zu(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = zu(r, 180, 520) * Math.exp(-t.age * .7);
				if (e > .015) for (let n = 0; n < 2; n++) {
					let i = r - n * 28;
					if (i <= 6) continue;
					let a = document.createElementNS("http://www.w3.org/2000/svg", "circle");
					a.setAttribute("class", "water-ripple-ring"), a.setAttribute("cx", t.x.toFixed(1)), a.setAttribute("cy", t.y.toFixed(1)), a.setAttribute("r", i.toFixed(1)), a.setAttribute("stroke-opacity", (e * (n === 0 ? .55 : .25)).toFixed(3)), a.setAttribute("stroke-width", Math.max(.8, 2.2 - n * .7).toFixed(2)), h.appendChild(a);
				}
			}
		}
		let r = y.length > 0;
		o.forEach((e, t) => {
			let i = g[t];
			i.vx += (-32 * i.ox - 4.8 * i.vx) * n, i.vy += (-32 * i.oy - 4.8 * i.vy) * n, i.ox += i.vx * n, i.oy += i.vy * n, Math.abs(i.ox) > .08 || Math.abs(i.oy) > .08 || Math.abs(i.vx) > .2 || Math.abs(i.vy) > .2 ? r = !0 : i.ox = i.oy = i.vx = i.vy = 0, b(e, t);
		}), r && (_ = requestAnimationFrame(x));
	}
	function S(e, t, n, r) {
		Ru() || (Au(n, r, .92), y.push({
			x: e,
			y: t,
			age: 0
		}), y.length > 4 && y.shift(), _ ||= (v = performance.now(), requestAnimationFrame(x)));
	}
	function C() {
		o.forEach((e, t) => b(e, t));
		for (let e of f) {
			if (l?.id && e.from !== l.id && e.to !== l.id) continue;
			let t = i.get(e.from), n = i.get(e.to), r = n.x - t.x, a = n.y - t.y, s = Math.hypot(r, a) || 1, c, u, d = Infinity, f;
			for (let i of [
				0,
				72,
				-72,
				134,
				-134,
				210,
				-210,
				288,
				-288
			]) {
				c = (t.x + n.x) / 2 - (e.offset + i) * a / s, u = (t.y + n.y) / 2 + (e.offset + i) * r / s;
				let l = o.filter((e) => {
					if (e === t || e === n) return !1;
					for (let r = 1; r < 30; r++) {
						let i = r / 30, a = 1 - i;
						if (Math.abs(a * a * t.x + 2 * a * i * c + i * i * n.x - e.x) < e.w / 2 + 5 && Math.abs(a * a * t.y + 2 * a * i * u + i * i * n.y - e.y) < 25) return !0;
					}
					return !1;
				}).length;
				if (l < d && (d = l, f = [c, u], d === 0)) break;
			}
			[c, u] = f;
			function m(e) {
				let t = Math.min(1, (e.w / 2 + 2) / Math.abs(c - e.x), 23 / Math.abs(u - e.y));
				return [e.x + (c - e.x) * t, e.y + (u - e.y) * t];
			}
			let h = `M${m(t)} Q${c} ${u} ${m(n)}`;
			if (p[e.i].querySelectorAll("path").forEach((e) => e.setAttribute("d", h)), e.proof) {
				let t = p[e.i].querySelector("path"), n = t.getPointAtLength(t.getTotalLength() / 2);
				p[e.i].querySelector(".step").setAttribute("transform", "translate(" + n.x + " " + n.y + ")");
			}
		}
	}
	function w(e, t) {
		c = e, m.forEach((t, n) => t.setAttribute("aria-pressed", String(o[n].id === e)));
		for (let t of f) {
			let n = t.proof ? 2 : +(t.from === e || t.to === e), r = p[t.i].querySelector("path");
			r.setAttribute("marker-end", `url(#tip${n})`), r.setAttribute("stroke", d[n]), r.setAttribute("stroke-width", n ? 2.5 : 1.4);
		}
		r(i.get(e), f, t, w);
	}
	C(), w(c);
	function T(e) {
		s[2] * e > a[2] * 2 || s[2] * e < a[2] / 5 || (s = [
			s[0] + s[2] * (1 - e) / 2,
			s[1] + s[3] * (1 - e) / 2,
			s[2] * e,
			s[3] * e
		], u());
	}
	hl("#zoomIn").onclick = () => T(.8), hl("#zoomOut").onclick = () => T(1.25), hl("#fitMap").onclick = () => qu(e, t, n, r), e.onkeydown = (e) => {
		e.target.dataset.node && ["Enter", " "].includes(e.key) && (e.preventDefault(), w(e.target.dataset.node));
	}, e.onpointerdown = (t) => {
		if (t.button !== 0 || l) return;
		let n = t.target.closest("[data-node]")?.dataset.node, r = t.target.closest("[data-line]")?.dataset.line;
		l = {
			pointer: t.pointerId,
			x: t.clientX,
			y: t.clientY,
			id: n,
			line: r,
			scale: e.getScreenCTM().a,
			moved: !1
		}, e.setPointerCapture(t.pointerId);
	}, e.onpointermove = (e) => {
		if (!l || e.pointerId !== l.pointer) return;
		let t = e.clientX - l.x, n = e.clientY - l.y;
		if (!(!l.moved && Math.hypot(t, n) < 4)) {
			if (l.moved = !0, l.id) {
				let e = i.get(l.id);
				e.x += t / l.scale, e.y += n / l.scale, C();
			} else s[0] -= t / l.scale, s[1] -= n / l.scale, u();
			l.x = e.clientX, l.y = e.clientY;
		}
	}, e.onpointerup = (t) => {
		if (!l || t.pointerId !== l.pointer) return;
		let { moved: n, id: r, line: a } = l;
		if (l = null, n) r && C();
		else if (r) {
			w(r);
			let e = i.get(r);
			e && S(e.x, e.y, t.clientX, t.clientY);
		} else if (a !== void 0) {
			w(f[a].from, f[a]);
			let e = i.get(f[a].from);
			e && S(e.x, e.y, t.clientX, t.clientY);
		} else {
			let n = e.getBoundingClientRect();
			S(s[0] + (t.clientX - n.left) / Math.max(1, n.width) * s[2], s[1] + (t.clientY - n.top) / Math.max(1, n.height) * s[3], t.clientX, t.clientY);
		}
	}, e.onlostpointercapture = e.onpointercancel = () => {
		l = null;
	};
}
// src/trace.js
function Ju(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(gl);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + gl(il(e.from)) + " → " + gl(e.predicate) + " → " + gl(il(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + gl(il(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? vl(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${gl(e)}">${gl(e.slice(0, 8))}…${gl(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function Yu(e) {
	let t = e.decision, n = {
		jev: "JEV",
		trained: "本地模型",
		local: "本地规则",
		manual: "手动指定"
	}[t?.provider] || "检索", r = Number.isFinite(t?.confidence) ? " " + (100 * t.confidence).toFixed(1) + "%" : "", i = {
		jev_key_missing: "JEV 未配置",
		jev_unavailable: "JEV 不可用",
		jev_low_confidence_or_no_anchor: "JEV 置信度不足或缺少实体",
		jev_chain_guard: "多跳证据保护"
	}[t?.reason];
	return [
		(i ? i + " · " : "") + n + (t?.provider === "jev" ? r : "") + " → " + (e.selected || t?.mode || "").toUpperCase(),
		e.vectors?.status === "ready" ? "WeMM 向量" : e.vectors?.status === "partial" ? "WeMM 部分索引" : e.vectors ? "向量不可用，使用词项检索" : "",
		e.rerank?.status === "ready" ? "Qwen3 文本重排" : e.rerank || e.rerank_decision ? "保留原排序" : "",
		e.generator === "lingshu_verified" ? "Lingshu-32B" : ""
	].filter(Boolean).join(" · ");
}
function Xu(e) {
	let t = {
		rag: "文档检索",
		sag: "图谱检索",
		hybrid: "组合检索",
		sag2: "本地扩展"
	}, n = {
		choice: "JEV 决策",
		jev_key_missing: "JEV 未配置，使用本地选路",
		jev_unavailable: "JEV 服务不可用，回退本地",
		jev_low_confidence_or_no_anchor: "JEV 置信度偏低或缺少实体，回退本地",
		jev_chain_guard: "保留完整多跳路径",
		predicted_coverage: "本地逻辑回归选路",
		outside_training_scope: "超出训练范围，使用规则",
		model_unavailable: "模型不可用，使用规则",
		directed_evidence_chain: "需要逐步核对关系和目标属性",
		intent_and_entities: "根据问题类型与术语选择",
		explicit_mode: "手动指定"
	}, r = [];
	if (e.rerank_decision) {
		let t = e.rerank_decision, n = t.status === "ready" ? t.choice === "rerank" ? "调用 Qwen" : "保留原排序" : t.status === "too_few" ? "候选不足" : "决策不可用，保留原排序";
		r.push("JEV 重排决策 · " + n + (Number.isFinite(t.elapsed_ms) ? " · " + t.elapsed_ms + " ms" : ""));
	}
	if (e.retrieval_api_calls) {
		let t = e.retrieval_api_calls;
		(t.jev_route || t.jev_rerank || t.qwen) && r.push(`检索调用 · JEV 选路 ${t.jev_route} 次 · JEV 重排决策 ${t.jev_rerank} 次 · Qwen ${t.qwen} 次`);
	}
	if (e.rerank) {
		let t = e.rerank, n = t.status === "ready" ? t.changed ? "已调整次序" : "顺序未变" : t.status === "too_few" ? "候选不足，跳过" : "重排不可用，保留原排序";
		r.push(`Qwen3-Reranker-8B · ${t.candidates} 段 · ${n}` + (Number.isFinite(t.elapsed_ms) ? ` · ${t.elapsed_ms} ms` : ""));
	}
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + gl(r.join("。")) + "</p>" : "";
}
function Zu(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${gl(t.trace.retrieval_ms ?? "—")}</td><td>${gl(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${vl("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
var Qu = ["viewBox"], $u = ["d", "stroke"], ed = ["x", "y"], td = ["transform"], nd = ["d"], rd = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, id = ["d"], ad = ["points"], od = ["d"], sd = ["x", "height"], cd = {
	key: 2,
	"pointer-events": "none"
}, ld = ["d"], ud = ["cx", "cy"], dd = ["transform"], fd = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, pd = /*#__PURE__*/ Fl({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, i = t.mini ? 0 : 54, a = r - i - 10, o = t.mini ? 360 : 1e3, s = J(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, o).map(Math.abs))))), c = J(() => t.mini ? 23 / s.value : 42 / Math.ceil(s.value)), l = J(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, o).map((e, t) => (i + a * t / o).toFixed(2) + "," + (-e * c.value).toFixed(2)).join(" ")
		}))), u = /* @__PURE__ */ L();
		function d(e) {
			if (t.mini) return;
			let s = e.currentTarget.getBoundingClientRect(), c = (e.clientX - s.left) / s.width * r, d = (e.clientY - s.top) / s.height * (n * l.value.length + 26), f = Math.floor(d / n), p = Math.round((c - i) / a * o);
			f >= l.value.length || p < 0 || p >= o ? u.value = null : u.value = {
				x: c,
				index: f,
				lead: l.value[f].name,
				t: (p / 100).toFixed(2),
				v: t.wave.values[t.indices[f]][p]
			};
		}
		return (t, o) => (H(), U("svg", {
			class: de(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				R(r),
				R(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: d,
			onPointerleave: o[0] ||= (e) => u.value = null
		}, [
			e.mini ? q("", !0) : (H(), U(V, { key: 0 }, [(H(), U(V, null, B(51, (t, r) => W("path", {
				key: r,
				d: "M" + (R(i) + a * r / 50) + " 1v" + R(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, $u)), 64)), (H(), U(V, null, B(11, (t, r) => W("text", {
				key: "tick" + r,
				x: R(i) + r * a / 10,
				y: R(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, F(r) + "s ", 9, ed)), 64))], 64)),
			(H(!0), U(V, null, B(l.value, (t, r) => (H(), U("g", {
				key: t.name,
				transform: "translate(0," + R(n) * (r + .5) + ")"
			}, [e.mini ? q("", !0) : (H(), U(V, { key: 0 }, [
				W("path", {
					d: "M" + R(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, nd),
				W("text", rd, F(t.name), 1),
				o[1] ||= W("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				W("path", {
					d: "M38 2h5v-" + c.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, id)
			], 64)), W("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, ad)], 8, td))), 128)),
			!u.value && (e.playing || e.mini) ? (H(), U("g", {
				key: 1,
				class: "sweep",
				style: oe({ "--distance": a + "px" })
			}, [W("path", {
				d: "M" + R(i) + " 0v" + R(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, od), W("rect", {
				x: R(i) - 15,
				width: "15",
				height: R(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, sd)], 4)) : q("", !0),
			u.value ? (H(), U("g", cd, [
				W("path", {
					d: "M" + u.value.x + " 0v" + R(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, ld),
				W("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * R(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, ud),
				W("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * R(n) + 3) + ")" }, [o[2] ||= W("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), W("text", fd, F(u.value.lead) + "　" + F(u.value.t) + " s　" + F(u.value.v.toFixed(3)) + " mV ", 1)], 8, dd)
			])) : q("", !0)
		], 42, Qu));
	}
}, [["__scopeId", "data-v-bb1e1932"]]), md = {
	class: "art",
	"aria-hidden": "true"
}, hd = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, gd = { transform: "translate(43 0)" }, _d = { class: "heart" }, vd = { "clip-path": "url(#vent)" }, yd = ["d"], bd = {
	fill: "none",
	"stroke-linecap": "round"
}, xd = ["d", "stroke-width"], Sd = ["d", "stroke-width"], Cd = /*#__PURE__*/ Fl({
	__name: "Heart",
	setup(e) {
		let t = [
			"M167 125Q144 144 140 164Q139 180 156 204Q168 222 170 248T188 293",
			"M143 153Q161 169 188 172T229 167",
			"M146 184Q172 194 196 187Q225 186 241 203",
			"M154 201Q186 206 199 230T233 252",
			"M164 221Q181 224 190 247T212 275",
			"M171 246Q173 269 192 277",
			"M139 164Q102 164 74 196",
			"M140 172Q122 186 119 207Q116 218 95 229",
			"M147 194Q133 205 134 231Q133 247 121 254",
			"M157 209Q145 221 152 243T147 275",
			"M113 171Q90 171 77 184",
			"M199 229Q211 236 232 232",
			"M183 192Q197 193 206 208",
			"M120 197Q113 203 88 206",
			"M135 220Q123 231 104 233",
			"M165 241Q158 258 165 274"
		];
		return (e, n) => (H(), U("div", md, [(H(), U("svg", hd, [n[5] ||= pa("<defs data-v-1df0be43><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-1df0be43><stop stop-color=\"#f3f7ff\" data-v-1df0be43></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-1df0be43></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-1df0be43></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-1df0be43><stop stop-color=\"#514bcc\" data-v-1df0be43></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-1df0be43></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-1df0be43></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-1df0be43><stop stop-color=\"#f7fcff\" data-v-1df0be43></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-1df0be43></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-1df0be43></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-1df0be43><stop stop-color=\"#e5faff\" data-v-1df0be43></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-1df0be43></stop></radialGradient><linearGradient id=\"signal\" data-v-1df0be43><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-1df0be43></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-1df0be43></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-1df0be43></path><clipPath id=\"vent\" data-v-1df0be43><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-1df0be43></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-1df0be43><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-1df0be43></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-1df0be43></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-1df0be43></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-1df0be43><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-1df0be43></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-1df0be43></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-1df0be43></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-1df0be43><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-1df0be43></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-1df0be43></use></g>", 4), W("g", gd, [W("g", _d, [
			n[4] ||= pa("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-1df0be43></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-1df0be43></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-1df0be43></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-1df0be43></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-1df0be43></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-1df0be43></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-1df0be43></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-1df0be43></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-1df0be43></path>", 9),
			W("g", vd, [
				n[0] ||= W("rect", {
					x: "52",
					y: "117",
					width: "210",
					height: "196",
					fill: "url(#muscle)"
				}, null, -1),
				n[1] ||= W("path", {
					d: "M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z",
					fill: "url(#atrium)"
				}, null, -1),
				n[2] ||= W("path", {
					d: "M146 159C184 170 225 151 241 180",
					stroke: "#5757cc",
					"stroke-width": "8",
					opacity: ".28",
					fill: "none"
				}, null, -1),
				(H(), U(V, null, B(30, (e) => W("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, yd)), 64))
			]),
			W("g", bd, [
				(H(), U(V, null, B(t, (e, t) => W("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, xd)), 64)),
				(H(), U(V, null, B(t, (e, t) => W("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, Sd)), 64)),
				n[3] ||= W("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-1df0be43"]]), wd = { class: "ask-page" }, Td = { class: "hero" }, Ed = { class: "hero-content" }, Dd = ["placeholder"], Od = {
	key: 0,
	class: "attachments",
	"aria-label": "已选附件"
}, kd = ["src", "alt"], Ad = {
	key: 1,
	class: "attachment-icon"
}, jd = { class: "attachment-copy" }, Md = ["title"], Nd = ["title"], Pd = [
	"aria-label",
	"disabled",
	"onClick"
], Fd = {
	key: 1,
	class: "attachment-error",
	role: "alert"
}, Id = { class: "toolbar" }, Ld = ["disabled"], Rd = { class: "tool-select" }, zd = ["disabled"], Bd = ["value"], Vd = { class: "tool-select context" }, Hd = ["disabled"], Ud = ["value"], Wd = { id: "options" }, Gd = {
	title: "问答设置",
	"aria-label": "问答设置"
}, Kd = { class: "settings" }, qd = ["value"], Jd = ["disabled"], Yd = { key: 0 }, Xd = ["disabled"], Zd = ["disabled"], Qd = {
	key: 0,
	id: "catalog-warning",
	class: "muted",
	role: "status"
}, $d = {
	key: 1,
	class: "provider-hint"
}, ef = {
	key: 2,
	class: "save-choice"
}, tf = ["disabled"], nf = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, rf = { class: "follow-top" }, af = ["href", "title"], of = ["disabled"], sf = { class: "follow-options" }, cf = [
	"disabled",
	"aria-pressed",
	"onClick"
], lf = { class: "ask-grid" }, uf = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, df = {
	key: 0,
	class: "asked"
}, ff = { class: "question-title" }, pf = {
	key: 0,
	class: "topic"
}, mf = ["href"], hf = {
	key: 0,
	class: "asked-attachments"
}, gf = ["href", "title"], _f = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, vf = { class: "spread" }, yf = { class: "row" }, bf = {
	key: 0,
	class: "answer"
}, xf = {
	key: 1,
	class: "answer"
}, Sf = {
	key: 2,
	class: "panel"
}, Cf = {
	key: 0,
	class: "muted"
}, wf = {
	key: 3,
	class: "panel"
}, Tf = ["innerHTML"], Ef = { class: "spread" }, Df = { class: "row" }, Of = { class: "tile" }, kf = ["onClick"], Af = {
	key: 0,
	class: "observation"
}, jf = { class: "answer" }, Mf = ["data-ref"], Nf = {
	key: 1,
	class: "observation"
}, Pf = { class: "answer" }, Ff = {
	key: 2,
	class: "muted"
}, If = {
	key: 3,
	class: "muted"
}, Lf = { key: 0 }, Rf = {
	key: 1,
	class: "route-summary"
}, zf = {
	key: 2,
	class: "answer"
}, Bf = {
	key: 3,
	class: "muted"
}, Vf = {
	key: 4,
	class: "row sources"
}, Hf = ["href"], Uf = ["data-ref"], Wf = {
	key: 4,
	class: "read-links row"
}, Gf = ["href"], Kf = ["href"], qf = { class: "line trace" }, Jf = ["innerHTML"], Yf = {
	key: 0,
	class: "muted"
}, Xf = { class: "muted" }, Zf = ["innerHTML"], Qf = ["href"], $f = ["href"], ep = ["data-ref"], tp = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, np = { class: "spread" }, rp = { class: "muted" }, ip = {
	key: 0,
	class: "attachment-gallery"
}, ap = ["href", "title"], op = ["src", "alt"], sp = {
	key: 1,
	class: "attachment-texts"
}, cp = { class: "spread" }, lp = ["href", "title"], up = { class: "muted" }, dp = {
	key: 2,
	class: "attachment-files"
}, fp = ["href", "title"], pp = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, mp = { class: "panel quick" }, hp = { class: "row" }, gp = ["href"], _p = { class: "stack aside-ask" }, vp = { class: "panel ideas" }, yp = { class: "spread" }, bp = [
	"disabled",
	"data-ask",
	"onClick"
], xp = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, Sp = { class: "spread" }, Cp = 5, wp = 52428800, Tp = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", Ep = /*#__PURE__*/ Fl({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = Xc(), r = n.channel(), i = n.channel(), a = !1, o = [
			"Holter 和常规心电图有什么区别？",
			"P 波反映什么？QRS 波群又反映什么？",
			"请介绍 SR 的中文含义。Holter 的价格是多少？",
			"QTc 校正的原始间期终点所在的波形反映什么？",
			"心脏磁共振是什么？脉搏血氧测定又是什么意思？",
			"心输出量和每搏输出量分别是什么？",
			"测量射血分数时用的检查，采用的成像方式是什么？",
			"右束支传到的心室，在收缩时泵入的动脉是什么？",
			"前负荷反映牵伸程度的组织，所在的器官是什么？"
		], s = {
			auto: "JEV 智能选路",
			local: "本地规则",
			trained: "本地模型 · 实验",
			rag: "文档 RAG",
			sag: "图谱 SAG",
			hybrid: "RAG + 图谱 + SAG2",
			sag2: "SAG2 词项扩展",
			compare3: "三路对照",
			compare: "两路对照"
		}, c = /* @__PURE__ */ new Set([
			"png",
			"jpg",
			"jpeg",
			"webp",
			"gif",
			"pdf",
			"docx",
			"txt",
			"md",
			"markdown",
			"csv",
			"json"
		]), l = {
			"image/png": "png",
			"image/jpeg": "jpg",
			"image/webp": "webp",
			"image/gif": "gif",
			"application/pdf": "pdf",
			"application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
			"text/plain": "txt",
			"text/markdown": "md",
			"text/csv": "csv",
			"application/json": "json"
		}, u = /* @__PURE__ */ Yt(null), d = J(() => S.value?.conversation?.needs_choice);
		function f(e) {
			let t = e.target.value;
			u.value && t && !u.value.topics.some((e) => e.id === t) && (m(), v.value = t);
		}
		function p(e) {
			v.value = e, d.value && (S.value = null, x.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function m() {
			u.value = null, v.value = "", d.value && (S.value = null, x.value = "");
		}
		let h = /* @__PURE__ */ L(!0), g = /* @__PURE__ */ L(""), _ = /* @__PURE__ */ L("auto"), v = /* @__PURE__ */ L(rl.value.has(t.route.id) ? t.route.id : ""), y = /* @__PURE__ */ L({
			generator: Zc.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Zc.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), b = /* @__PURE__ */ L(!1), x = /* @__PURE__ */ L(""), S = /* @__PURE__ */ Yt(null), C = /* @__PURE__ */ L(""), w = /* @__PURE__ */ Yt(), T = /* @__PURE__ */ L(!0), E = /* @__PURE__ */ L(!1), D = /* @__PURE__ */ L(0), O = J(() => _.value === "auto" || _.value === "hybrid"), k = /* @__PURE__ */ L({
			material: "",
			answer: ""
		}), A = /* @__PURE__ */ L("");
		function j(e) {
			e.type === "stage" && (A.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (k.value[e.section] += e.text), e.type === "reset" && (k.value[e.section] = "");
		}
		function M() {
			b.value && (r.cancel(), b.value = !1, A.value = "", C.value = "已停止生成，输入内容已保留。");
		}
		function ee() {
			return Se(x.value, T.value, a);
		}
		let N = /* @__PURE__ */ L([]), P = /* @__PURE__ */ L([]), te = /* @__PURE__ */ L(), ne = /* @__PURE__ */ L(""), re = J(() => N.value.some((e) => e.uploading)), ie = J(() => D.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), ae = J(() => {
			let e = S.value;
			return !e || e.conversation?.needs_choice ? [] : (E.value ? [
				[e.rag, "RAG 文档检索"],
				[e.sag, "SAG 图谱检索"],
				[e.hybrid, "RAG + 图谱 + SAG2"]
			] : [[e, "回答与依据"]]).filter(([e]) => e).map(([e, t]) => {
				let n = e.subanswers || [e];
				return {
					a: e,
					title: t,
					parts: n,
					keywords: [...new Set(n.flatMap((e) => e.trace.entities || []))].slice(0, 3)
				};
			});
		}), oe = J(() => {
			let e = S.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = E.value ? [
				e.rag,
				e.sag,
				e.hybrid
			] : [e], n = /* @__PURE__ */ new Set(), r = [];
			for (let e of t.filter(Boolean)) for (let t of e.references || []) {
				let e = t.id || [
					t.attachment_id,
					t.kind,
					t.section,
					(t.text || "").slice(0, 32)
				].join("|");
				n.has(e) || (n.add(e), r.push(t));
			}
			return r;
		}), se = J(() => oe.value.filter((e) => e.kind === "image")), ce = J(() => oe.value.filter((e) => e.kind === "text")), le = J(() => oe.value.filter((e) => e.kind === "file"));
		function ue(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function fe(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(Gu).join(",");
		}
		function pe(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function me(e) {
			let t = e.name || "附件";
			if (c.has(pe(t))) return t;
			let n = l[e.type];
			return n ? `${t}.${n}` : null;
		}
		function he(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function ge() {
			te.value?.click();
		}
		async function _e(e) {
			if (b.value || re.value) return al("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				ne.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (N.value.length >= Cp) {
						ne.value = `最多添加 ${Cp} 个附件。`;
						break;
					}
					if (e.size > wp) {
						ne.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						ne.value = `附件内容为空：${t}`;
						continue;
					}
					let n = me(e);
					if (!n) {
						ne.value = `暂不支持该文件类型：${t}`;
						continue;
					}
					let r = {
						key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
						name: n,
						size: e.size,
						kind: e.type?.startsWith("image/") || [
							"png",
							"jpg",
							"jpeg",
							"webp",
							"gif"
						].includes(pe(n)) ? "image" : "document",
						uploading: !0
					};
					N.value = [...N.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments" + (O.value ? "" : "?semantic=false"), t);
						N.value = N.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e);
					} catch (e) {
						N.value = N.value.filter((e) => e.key !== r.key), ne.value = `${t}：${e.message}`;
					}
				}
			}
		}
		async function ve(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await _e(t);
		}
		function ye(e) {
			let t = [...e.dataTransfer?.files || []];
			t.length && (e.preventDefault(), _e(t));
		}
		function be(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), _e(t));
		}
		async function xe(e) {
			if (!(b.value || e.uploading) && (ne.value = "", N.value = N.value.filter((t) => t.key !== e.key), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function Se(e, t = !1, n = !1) {
			if (b.value) return;
			if (re.value) return al("附件仍在上传，请稍候");
			if (!e.trim()) return al("请先输入问题");
			n || Au(window.innerWidth * .5, window.innerHeight * .36, .72);
			let i = N.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			C.value = "", S.value = null, b.value = !0, x.value = e.trim(), P.value = i, T.value = t, a = n;
			let o = _.value;
			E.value = o.startsWith("compare");
			let s = !n && !E.value && O.value && y.value.generator === "lingshu";
			k.value = {
				material: "",
				answer: ""
			}, A.value = "正在检索已发布资料";
			let c = r.start(), l = (e) => {
				c.current() && j(e);
			};
			try {
				let e = await $("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: x.value,
					reply_to: u.value?.id && (!v.value || u.value.topics.some((e) => e.id === v.value)) ? u.value.id : null,
					save_history: !n && h.value && Q.value?.role === "user",
					mode: E.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: v.value || null,
					attachments: i.map((e) => e.id),
					...y.value,
					semantic: !n && O.value,
					rerank: !n && O.value && y.value.rerank,
					generator: n || !O.value && y.value.generator === "lingshu" ? "extract" : y.value.generator
				}, void 0, s ? {
					signal: c.signal,
					receive: l
				} : { signal: c.signal });
				if (!c.current()) return;
				S.value = e;
				let r = e.conversation;
				if (r?.needs_choice) {
					u.value = {
						...u.value,
						topics: r.topics
					}, g.value.trim() || (g.value = x.value);
					return;
				}
				(r || u.value) && (v.value = ""), u.value = r?.topics?.length ? {
					...r,
					question: x.value
				} : null, !t && g.value.trim() === x.value && (g.value = ""), N.value = [], ne.value = "";
			} catch (e) {
				if (!c.current()) return;
				C.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				c.current() && (b.value = !1), c.end();
			}
		}
		function Ce(e) {
			m(), Se(o[e]);
		}
		function we(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function Te(e) {
			try {
				await navigator.clipboard.writeText(e), al("已复制回答");
			} catch {
				al("无法使用剪贴板，请选中文字复制");
			}
		}
		async function Ee() {
			let e = i.start();
			try {
				let t = await qc(() => $("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
					attempts: 2,
					signal: e.signal,
					base: 250,
					max: 800
				});
				e.current() && (w.value = t.wave);
			} catch {} finally {
				e.end();
			}
		}
		function De() {
			Pl({ force: !0 }).catch(() => {});
		}
		return Tr(() => n.dispose()), xr(async () => {
			let e = Pl().catch(() => {});
			if (Ee(), ul.value || ll.value) {
				let e = ul.value;
				u.value = e?.parent || null, v.value = e?.topic || "", g.value = ll.value, ll.value = "", ul.value = null, T.value = !1, document.getElementById("question")?.focus();
			} else await e, n.disposed || (!v.value && rl.value.has(t.route.id) && (v.value = t.route.id), Se(v.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(v.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : il(v.value) + "是什么意思？" : o[0], !v.value, !0));
		}), (e, t) => (H(), U("div", wd, [
			W("section", Td, [
				G(Kl, { variant: "hero" }),
				G(Cd),
				W("div", Ed, [
					t[33] ||= W("h1", null, "心电知识问答", -1),
					t[34] ||= W("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
					W("form", {
						class: "composer",
						id: "qa",
						onSubmit: t[11] ||= hs((e) => Se(g.value), ["prevent"]),
						onDragover: t[12] ||= hs(() => {}, ["prevent"]),
						onDrop: ye
					}, [
						z(W("textarea", {
							id: "question",
							"onUpdate:modelValue": t[0] ||= (e) => g.value = e,
							onKeydown: we,
							onPaste: be,
							maxlength: "500",
							"aria-label": "科普问题",
							placeholder: v.value ? "输入关于" + R(il)(v.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
						}, null, 40, Dd), [[Y, g.value]]),
						N.value.length ? (H(), U("div", Od, [(H(!0), U(V, null, B(N.value, (e) => (H(), U("div", {
							class: "attachment",
							key: e.key
						}, [
							e.kind === "image" && e.url ? (H(), U("img", {
								key: 0,
								src: e.url,
								alt: e.name,
								loading: "lazy"
							}, null, 8, kd)) : (H(), U("span", Ad, [e.uploading ? (H(), aa(R(cc), {
								key: 0,
								size: 18,
								class: "spin"
							})) : e.kind === "image" ? (H(), aa(R(ic), {
								key: 1,
								size: 19
							})) : (H(), aa(R(tc), {
								key: 2,
								size: 19
							}))])),
							W("span", jd, [W("b", { title: e.name }, F(e.name), 9, Md), W("small", { title: e.warning || "" }, F(e.uploading ? "上传中…" : e.warning || he(e.size)), 9, Nd)]),
							W("button", {
								type: "button",
								class: "plain attachment-remove",
								"aria-label": "移除 " + e.name,
								disabled: b.value || e.uploading,
								onClick: (t) => xe(e)
							}, [G(R(zc), { size: 15 })], 8, Pd)
						]))), 128))])) : q("", !0),
						ne.value ? (H(), U("p", Fd, F(ne.value), 1)) : q("", !0),
						W("div", Id, [
							W("button", {
								type: "button",
								class: "tool-select attach-btn",
								disabled: b.value || re.value || N.value.length >= Cp,
								title: "上传图片或文件，单个不超过 50 MB",
								"aria-label": "上传图片或文件，单个不超过 50 MB",
								onClick: ge
							}, [G(R(gc), { size: 17 }), W("span", null, "附件" + F(N.value.length ? ` ${N.value.length}/${Cp}` : ""), 1)], 8, Ld),
							W("input", {
								ref_key: "attachmentInput",
								ref: te,
								id: "attachment-input",
								type: "file",
								multiple: "",
								hidden: "",
								accept: Tp,
								onChange: ve
							}, null, 544),
							W("label", Rd, [
								G(R(Bs), { size: 17 }),
								W("span", null, F(s[_.value]), 1),
								G(R(Ws), { size: 14 }),
								z(W("select", {
									id: "mode",
									disabled: b.value,
									"onUpdate:modelValue": t[1] ||= (e) => _.value = e,
									"aria-label": "检索方式"
								}, [(H(), U(V, null, B(s, (e, t) => W("option", {
									value: t,
									key: t
								}, F(e), 9, Bd)), 64))], 8, zd), [[as, _.value]])
							]),
							W("label", Vd, [
								v.value ? (H(), aa(R(Rs), {
									key: 1,
									size: 16
								})) : (H(), aa(R(yc), {
									key: 0,
									size: 16
								})),
								W("span", null, F(v.value ? R(il)(v.value) : "关联术语"), 1),
								z(W("select", {
									id: "context",
									disabled: b.value,
									onChange: f,
									"aria-label": "上下文术语",
									"onUpdate:modelValue": t[2] ||= (e) => v.value = e
								}, [t[15] ||= W("option", { value: "" }, "无指定术语", -1), (H(!0), U(V, null, B(R(Qc), (e) => (H(), U("option", {
									value: e.id,
									key: e.id
								}, F(e.name), 9, Ud))), 128))], 40, Hd), [[as, v.value]])
							]),
							W("details", Wd, [W("summary", Gd, [G(R(Ac), { size: 17 })]), W("div", Kd, [
								W("label", null, [t[19] ||= K("回答生成", -1), W("select", {
									id: "generator",
									value: !O.value && y.value.generator === "lingshu" ? "extract" : y.value.generator,
									onChange: t[3] ||= (e) => y.value.generator = e.target.value
								}, [
									W("option", {
										value: "lingshu",
										disabled: !O.value
									}, "Lingshu-32B · 流式", 8, Jd),
									t[16] ||= W("option", { value: "extract" }, "资料摘要", -1),
									t[17] ||= W("option", { value: "ollama" }, "Ollama", -1),
									t[18] ||= W("option", { value: "lora" }, "LoRA", -1)
								], 40, qd)]),
								W("label", null, [t[21] ||= K("SAG2 本地评分", -1), z(W("select", {
									id: "scorer",
									"onUpdate:modelValue": t[4] ||= (e) => y.value.scorer = e
								}, [...t[20] ||= [
									W("option", { value: "rules" }, "原规则", -1),
									W("option", { value: "seeds" }, "模型评分", -1),
									W("option", { value: "rule_rerank" }, "规则评分与重排", -1),
									W("option", { value: "trained" }, "模型评分与重排", -1)
								]], 512), [[as, y.value.scorer]])]),
								W("label", null, [t[22] ||= K("候选上限", -1), z(W("input", {
									id: "budget",
									type: "number",
									required: "",
									min: "1",
									max: "48",
									"onUpdate:modelValue": t[5] ||= (e) => y.value.candidate_limit = e
								}, null, 512), [[
									Y,
									y.value.candidate_limit,
									void 0,
									{ number: !0 }
								]])]),
								W("label", null, [t[23] ||= K("引用上限", -1), z(W("input", {
									id: "limit",
									type: "number",
									required: "",
									min: "1",
									max: "12",
									"onUpdate:modelValue": t[6] ||= (e) => y.value.limit = e
								}, null, 512), [[
									Y,
									y.value.limit,
									void 0,
									{ number: !0 }
								]])]),
								W("label", null, [t[25] ||= K("复核方式", -1), z(W("select", {
									id: "reviewer",
									"onUpdate:modelValue": t[7] ||= (e) => y.value.reviewer = e
								}, [...t[24] ||= [W("option", { value: "none" }, "规则校验", -1), W("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[as, y.value.reviewer]])]),
								R(Zc).models?.reranker?.enabled && O.value ? (H(), U("label", Yd, [t[28] ||= K(" Qwen 重排 ", -1), z(W("select", {
									id: "rerank",
									"onUpdate:modelValue": t[8] ||= (e) => y.value.rerank = e
								}, [
									W("option", {
										value: "jev",
										disabled: !R(Zc).models?.reranker?.adaptive
									}, "JEV 按需决定", 8, Xd),
									t[26] ||= W("option", { value: !0 }, "全量重排", -1),
									t[27] ||= W("option", { value: !1 }, "关闭重排", -1)
								], 512), [[as, y.value.rerank]])])) : q("", !0),
								W("div", null, [W("label", null, [z(W("input", {
									type: "checkbox",
									id: "relation",
									"onUpdate:modelValue": t[9] ||= (e) => y.value.relation_lookup = e
								}, null, 512), [[ns, y.value.relation_lookup]]), t[29] ||= K("补查中间关系", -1)]), W("label", null, [z(W("input", {
									type: "checkbox",
									id: "endpoint",
									"onUpdate:modelValue": t[10] ||= (e) => y.value.endpoint_lookup = e
								}, null, 512), [[ns, y.value.endpoint_lookup]]), t[30] ||= K("补查终点定义", -1)])]),
								t[31] ||= W("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
							])]),
							W("button", {
								id: "go",
								class: "primary",
								disabled: b.value || re.value
							}, [K(F(b.value ? "检索中" : "提问") + " ", 1), G(R(Is), { size: 18 })], 8, Zd)
						])
					], 32),
					R($c) ? (H(), U("p", Qd, [K(" 术语目录加载失败：" + F(R($c)) + "。仍可直接提问， ", 1), W("button", {
						type: "button",
						class: "plain",
						onClick: De
					}, "重试加载目录")])) : q("", !0),
					O.value ? (H(), U("p", $d, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : q("", !0),
					R(Q)?.role === "user" ? (H(), U("label", ef, [z(W("input", {
						type: "checkbox",
						"onUpdate:modelValue": t[13] ||= (e) => h.value = e,
						disabled: b.value
					}, null, 8, tf), [[ns, h.value]]), t[32] ||= K("保存到历史问答 · 不保存附件内容", -1)])) : q("", !0)
				])
			]),
			u.value ? (H(), U("section", nf, [W("div", rf, [
				W("strong", null, F(d.value ? "请选择指代对象" : v.value ? "正在追问" : "继续追问"), 1),
				W("a", {
					href: "#history/" + u.value.id,
					title: u.value.question
				}, F(u.value.question), 9, af),
				W("button", {
					type: "button",
					class: "plain",
					disabled: b.value,
					onClick: m
				}, [G(R(zc), { size: 14 }), t[35] ||= K("新话题 ", -1)], 8, of)
			]), W("div", sf, [(H(!0), U(V, null, B(u.value.topics, (e) => (H(), U("button", {
				key: e.id,
				disabled: b.value,
				"aria-pressed": v.value === e.id,
				onClick: (t) => p(e.id)
			}, [K(F(e.name) + " ", 1), G(R(Fs), { size: 14 })], 8, cf))), 128)), W("small", null, F(d.value ? "选中后确认上方问题，再点提问。" : v.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : q("", !0),
			W("div", lf, [W("section", uf, [
				x.value ? (H(), U("div", df, [W("div", ff, [
					T.value ? (H(), U("span", pf, "示例")) : q("", !0),
					W("h2", null, F(x.value), 1),
					S.value?.conversation?.parent_id && !d.value ? (H(), U("a", {
						key: 1,
						class: "tag",
						href: "#history/" + S.value.conversation.parent_id
					}, "承接上一问 · " + F(S.value.conversation.context_entity ? R(il)(S.value.conversation.context_entity) : "多项追问"), 9, mf)) : q("", !0)
				]), P.value.length ? (H(), U("div", hf, [(H(!0), U(V, null, B(P.value, (e) => (H(), U("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: e.name
				}, [e.kind === "image" ? (H(), aa(R(ic), {
					key: 0,
					size: 13
				})) : (H(), aa(R(tc), {
					key: 1,
					size: 13
				})), K(F(e.name), 1)], 8, gf))), 128))])) : q("", !0)])) : q("", !0),
				b.value ? (H(), U("div", _f, [
					W("div", vf, [W("div", yf, [
						G(R(Ns), { size: 20 }),
						K(F(A.value), 1),
						t[36] ||= W("span", { class: "dots" }, "…", -1)
					]), W("button", {
						type: "button",
						onClick: M
					}, "停止生成")]),
					k.value.material ? (H(), U("p", bf, F(k.value.material), 1)) : q("", !0),
					k.value.answer ? (H(), U("p", xf, F(k.value.answer), 1)) : q("", !0)
				])) : C.value ? (H(), U("div", Sf, [
					t[37] ||= W("h3", null, "查询未完成", -1),
					W("p", null, F(C.value), 1),
					u.value ? q("", !0) : (H(), U("p", Cf, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					W("button", { onClick: ee }, "重新查询")
				])) : q("", !0),
				d.value ? (H(), U("div", wf, [...t[38] ||= [W("h3", null, "需要补充", -1), W("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : q("", !0),
				S.value && E.value && !d.value ? (H(), U("div", {
					key: 4,
					innerHTML: R(Zu)(S.value)
				}, null, 8, Tf)) : q("", !0),
				(H(!0), U(V, null, B(ae.value, ({ a: e, title: n, parts: r, keywords: i }) => (H(), U("article", {
					class: "panel answer-card",
					key: n
				}, [
					W("div", Ef, [W("div", Df, [
						W("span", Of, [G(R(jc), { size: 18 })]),
						W("h2", null, F(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (H(), U("span", {
							key: 0,
							class: de(["verdict", e.status])
						}, [e.status === "answered" ? (H(), aa(R(Us), {
							key: 0,
							size: 15
						})) : q("", !0), K(F(R(_l)[e.status] || e.status), 1)], 2)) : q("", !0)
					]), W("button", {
						class: "plain",
						"aria-label": "复制回答",
						title: "复制回答",
						onClick: (t) => Te([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
					}, [G(R(Ys), { size: 17 })], 8, kf)]),
					e.lead && e.lead.text !== e.answer ? (H(), U("section", Af, [
						t[39] ||= W("h3", null, "Lingshu · 要点摘录", -1),
						W("p", jf, F(e.lead.text), 1),
						(H(!0), U(V, null, B(e.lead.citations, (t) => (H(), U("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + F(e.citations.findIndex((e) => e.id === t) + 1), 9, Mf))), 128))
					])) : q("", !0),
					e.material_answer ? (H(), U("section", Nf, [
						t[40] ||= W("h3", null, "附件解读 · Lingshu-32B", -1),
						W("p", Pf, F(e.material_answer), 1),
						t[41] ||= W("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : q("", !0),
					e.trace.lingshu?.material === "fallback" ? (H(), U("p", Ff, " 附件解读未完成，可查看下方原始附件。 ")) : q("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (H(), U("p", If, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : q("", !0),
					(H(!0), U(V, null, B(r, (t, n) => (H(), U("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (H(), U("h3", Lf, F(n + 1) + ". " + F(t.question), 1)) : q("", !0),
						t.trace.decision?.mode ? (H(), U("small", Rf, F(R(Yu)(t.trace)), 1)) : q("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (H(), U("p", zf, F(t.answer), 1)) : (H(), U("p", Bf, "知识库未检索到直接依据。")),
						t.claims.length ? (H(), U("div", Vf, [t.trace.paths?.length && t.trace.entities.length ? (H(), U("a", {
							key: 0,
							class: "proof-link",
							href: fe(t.trace)
						}, "查看证据路径 →", 8, Hf)) : q("", !0), (H(!0), U(V, null, B(ue(t, e), (e) => (H(), U("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							W("b", null, F(e.n), 1),
							K(F(R(Dl)(e)) + " · 第 " + F(e.id.split(".").pop()) + " 段 ", 1),
							G(R(Fs), { size: 14 })
						], 8, Uf))), 128))])) : q("", !0)
					]))), 128)),
					e.status === "answered" && i.length && R(Zc).textbooks?.books ? (H(), U("div", Wf, [
						G(R(Rs), { size: 16 }),
						t[42] ||= K(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (H(), U("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(R(il)(i[0]))
						}, "语义查原文 ↗", 8, Gf)) : q("", !0),
						(H(!0), U(V, null, B(i, (e) => (H(), U("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(R(il)(e))
						}, F(R(il)(e)) + " ↗", 9, Kf))), 128))
					])) : q("", !0),
					W("details", qf, [W("summary", null, [
						t[43] ||= W("span", { class: "trace-title" }, "检索过程", -1),
						W("span", null, F(e.trace.selected?.toUpperCase() || "分流") + "　·　" + F(e.trace.elapsed_ms) + " ms", 1),
						G(R(Ws), { size: 16 })
					]), (H(!0), U(V, null, B(r, (e, t) => (H(), U("div", {
						key: t,
						class: "trace-inner"
					}, [
						W("b", null, F(t + 1) + "　" + F(e.trace.selected?.toUpperCase() || "未检索") + "　" + F(e.trace.generator) + "　" + F(e.trace.entities.map(R(il)).join("、")), 1),
						W("div", { innerHTML: R(Xu)(e.trace) }, null, 8, Jf),
						e.trace.candidates ? (H(), U("p", Yf, " 召回 " + F(e.trace.candidates.retrieved) + " 段，候选 " + F(e.trace.candidates.eligible) + " 段。 ", 1)) : q("", !0),
						W("p", Xf, F(e.trace.fallback ? "图服务不可用，已回退。" : "") + F(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + F(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						W("div", { innerHTML: R(Ju)(e.trace) }, null, 8, Zf),
						(H(!0), U(V, null, B(e.trace.paths, (e, t) => (H(), U("div", {
							class: "edge",
							key: t
						}, [
							W("a", { href: "#wiki/" + e.from }, F(R(il)(e.from)), 9, Qf),
							K(" → " + F(e.predicate) + " → ", 1),
							W("a", { href: "#wiki/" + e.to }, F(R(il)(e.to)), 9, $f),
							W("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, ep)
						]))), 128))
					]))), 128))])
				]))), 128)),
				S.value && oe.value.length ? (H(), U("section", tp, [
					W("div", np, [W("h3", null, [G(R(gc), { size: 19 }), t[44] ||= K("附件参考", -1)]), W("small", rp, F(oe.value.length) + " 条", 1)]),
					t[45] ||= W("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					se.value.length ? (H(), U("div", ip, [(H(!0), U(V, null, B(se.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [W("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, op), W("span", null, F(e.name), 1)], 8, ap))), 128))])) : q("", !0),
					ce.value.length ? (H(), U("div", sp, [(H(!0), U(V, null, B(ce.value, (e) => (H(), U("article", {
						class: "attachment-text",
						key: e.id
					}, [W("div", cp, [W("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [G(R(tc), { size: 15 }), K(F(e.name), 1)], 8, lp), W("small", up, F(e.match === "preview" ? "正文预览" : e.section), 1)]), W("p", null, F(e.text), 1)]))), 128))])) : q("", !0),
					le.value.length ? (H(), U("div", dp, [(H(!0), U(V, null, B(le.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [G(R(tc), { size: 15 }), K(F(e.name), 1)], 8, fp))), 128))])) : q("", !0)
				])) : S.value && P.value.length ? (H(), U("section", pp, [W("h3", null, [G(R(gc), { size: 19 }), t[46] ||= K("附件参考", -1)]), t[47] ||= W("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : q("", !0),
				W("section", mp, [t[48] ||= W("h3", null, "术语速查", -1), W("div", hp, [(H(!0), U(V, null, B([
					"AMB",
					"PW",
					"QRS",
					"SR",
					"QT",
					"TW",
					"PR",
					"QTC",
					"PAC",
					"PVC",
					"ECHO",
					"BP",
					"CMR",
					"MV"
				].filter((e) => R(rl).has(e)), (e) => (H(), U("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, F(R(il)(e)), 9, gp))), 128))])])
			]), W("aside", _p, [W("section", vp, [W("div", yp, [W("h3", null, [G(R(sc), { size: 19 }), t[49] ||= K("推荐问题", -1)]), W("button", {
				class: "plain swap",
				onClick: t[14] ||= (e) => D.value = 1 - D.value
			}, [G(R(Cc), { size: 14 }), t[50] ||= K("换一换", -1)])]), G(no, {
				name: "page",
				mode: "out-in"
			}, {
				default: Pn(() => [(H(), U("div", { key: D.value }, [(H(!0), U(V, null, B(ie.value, (e) => (H(), U("button", {
					class: "example",
					disabled: b.value || re.value,
					key: e,
					"data-ask": e,
					onClick: (t) => Ce(e)
				}, [K(F(o[e]), 1), G(R(Fs), { size: 16 })], 8, bp))), 128))]))]),
				_: 1
			})]), W("a", xp, [
				W("div", Sp, [t[51] ||= W("small", null, "PTB-XL　/　00009", -1), G(R(Fs), { size: 20 })]),
				t[52] ||= W("h3", null, "从一段心电波形开始", -1),
				w.value ? (H(), aa(pd, {
					key: 0,
					wave: w.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : q("", !0),
				t[53] ||= W("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-fd639f1f"]]), Dp = { class: "heading" }, Op = { key: 0 }, kp = {
	key: 1,
	class: "muted"
}, Ap = { class: "grid reverse" }, jp = { class: "panel directory" }, Mp = { class: "search-field" }, Np = {
	key: 0,
	id: "catalog-error",
	class: "muted",
	role: "alert"
}, Pp = {
	key: 1,
	class: "list",
	id: "terms"
}, Fp = ["data-wiki", "onClick"], Ip = { key: 0 }, Lp = { key: 1 }, Rp = {
	id: "entry",
	class: "stack"
}, zp = {
	key: 0,
	class: "panel"
}, Bp = { class: "panel" }, Vp = { class: "spread" }, Hp = { class: "tag" }, Up = ["href"], Wp = {
	key: 0,
	class: "tag warn"
}, Gp = { class: "muted" }, Kp = ["data-ref"], qp = ["data-ref"], Jp = { class: "panel" }, Yp = { class: "spread" }, Xp = { class: "tag" }, Zp = ["href"], Qp = {
	key: 0,
	class: "network"
}, $p = ["href"], em = { class: "predicate" }, tm = ["data-ref"], nm = ["href"], rm = {
	key: 1,
	class: "muted"
}, im = { class: "row line" }, am = ["href"], om = {
	key: 2,
	class: "loading"
}, sm = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ L(""), r = /* @__PURE__ */ L(""), i = /* @__PURE__ */ Yt(null), a = /* @__PURE__ */ Yt([]), o = /* @__PURE__ */ L("本地发布记录"), s = /* @__PURE__ */ L(""), c = J(() => [...new Set(Qc.value.map((e) => e.kind))]), l = J(() => {
			let e = El(r.value);
			return Qc.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => El(t).includes(e))));
		}), u = J(() => new Set(i.value.definitions.map((e) => e.citation))), d = J(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
		async function f() {
			s.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await $(e), n = t.relations;
				if (Zc.value.neo4j === "ready") try {
					let r = await $("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, o.value = "Neo4j") : (t = await $(e), n = t.relations);
				} catch (r) {
					[409, 404].includes(r.status) && (t = await $(e), n = t.relations);
				}
				i.value = t, a.value = n.map((e) => ({
					from: e.from || e.subject,
					to: e.to || e.object,
					relation: e.predicate,
					pid: e.support || e.citation
				}));
			} catch (e) {
				s.value = e.message;
			}
		}
		function p(e) {
			location.hash = "wiki/" + e;
		}
		function m() {
			Pl({ force: !0 }).catch(() => {});
		}
		return xr(() => {
			Pl().catch(() => {}), f();
		}), (e, h) => (H(), U("div", null, [W("div", Dp, [h[2] ||= W("h1", null, "术语百科", -1), R(Zc).inventory && R(tl) ? (H(), U("p", Op, F(R(Qc).length.toLocaleString()) + " 个术语 · " + F(R(Zc).published_sources.toLocaleString()) + " 条来源记录 · " + F(R(Zc).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : R(Zc).inventory && R($c) ? (H(), U("p", kp, " 术语目录暂不可用；下方词条详情仍可读取。 ")) : q("", !0)]), W("div", Ap, [W("aside", jp, [
			W("label", Mp, [G(R(Tc), { size: 17 }), z(W("input", {
				id: "filter",
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[Y, r.value]])]),
			z(W("select", {
				id: "term-kind",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [h[3] ||= W("option", { value: "" }, "全部类别", -1), (H(!0), U(V, null, B(c.value, (e) => (H(), U("option", { key: e }, F(e), 1))), 128))], 512), [[as, n.value]]),
			R($c) ? (H(), U("p", Np, [K(" 术语目录加载失败：" + F(R($c)) + " ", 1), W("button", {
				id: "retry-catalog",
				type: "button",
				onClick: m
			}, "重试目录")])) : (H(), U("div", Pp, [(H(!0), U(V, null, B(l.value, (e) => (H(), U("button", {
				class: de({ sel: e.id === R(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [K(F(e.name) + " ", 1), W("small", null, F(e.id), 1)], 10, Fp))), 128)), R(el) && !R(tl) ? (H(), U("p", Ip, "正在加载术语目录…")) : l.value.length ? q("", !0) : (H(), U("p", Lp, "暂无匹配条目"))]))
		]), W("div", Rp, [s.value ? (H(), U("section", zp, [K(F(s.value) + " ", 1), W("button", { onClick: f }, "重试")])) : i.value ? (H(), U(V, { key: 1 }, [W("section", Bp, [
			W("div", Vp, [W("h2", null, [K(F(i.value.name) + " ", 1), W("span", Hp, F(i.value.kind), 1)]), W("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [h[4] ||= K("围绕此术语提问 ", -1), G(R(Ps), { size: 16 })], 8, Up)]),
			i.value.kind === "HPO 关联索引" ? (H(), U("p", Wp, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : q("", !0),
			W("p", Gp, "名称与别名　" + F(i.value.aliases.join(" / ")), 1),
			(H(!0), U(V, null, B(d.value, (e) => (H(), U("div", {
				class: "line",
				key: e.citation
			}, [
				W("small", null, F(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				W("p", null, F(e.text), 1),
				W("button", {
					class: "ref",
					"data-ref": e.citation
				}, F(R(Dl)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, Kp)
			]))), 128)),
			(H(!0), U(V, null, B(i.value.misconceptions, (e) => (H(), U("blockquote", { key: e.citation }, [K(" 易混点　" + F(e.text) + " ", 1), W("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, qp)]))), 128))
		]), W("section", Jp, [
			W("div", Yp, [
				W("h2", null, [G(R(Rc), { size: 21 }), h[5] ||= K("关系图谱", -1)]),
				W("span", Xp, F(o.value), 1),
				W("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, Zp)
			]),
			a.value.length ? (H(), U("div", Qp, [(H(!0), U(V, null, B(a.value, (e, n) => (H(), U("div", {
				class: "connection",
				key: n
			}, [
				W("a", {
					class: de(["concept", { selected: e.from === R(t) }]),
					href: "#wiki/" + e.from
				}, [W("small", null, F(R(rl).get(e.from)?.kind), 1), W("b", null, F(R(il)(e.from)), 1)], 10, $p),
				W("div", em, [
					W("span", null, F(e.relation), 1),
					h[6] ||= W("div", { class: "arrow" }, null, -1),
					W("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, tm)
				]),
				W("a", {
					class: de(["concept", { selected: e.to === R(t) }]),
					href: "#wiki/" + e.to
				}, [W("small", null, F(R(rl).get(e.to)?.kind), 1), W("b", null, F(R(il)(e.to)), 1)], 10, nm)
			]))), 128))])) : (H(), U("p", rm, "暂无已发布的关系。")),
			W("div", im, [h[7] ||= K(" 同段出现 ", -1), (H(!0), U(V, null, B(i.value.related, (e) => (H(), U("a", {
				key: e,
				href: "#wiki/" + e
			}, F(R(il)(e)), 9, am))), 128))])
		])], 64)) : (H(), U("p", om, "正在查找术语…"))])])]));
	}
}, cm = { class: "books-page stack" }, lm = { class: "heading" }, um = { key: 0 }, dm = { class: "picker" }, fm = ["value"], pm = ["disabled"], mm = ["value"], hm = { class: "primary" }, gm = { class: "row semantic-options" }, _m = { key: 0 }, vm = { key: 1 }, ym = {
	class: "row",
	id: "examples"
}, bm = ["onClick"], xm = {
	key: 0,
	role: "alert"
}, Sm = { class: "spread" }, Cm = { id: "total" }, wm = {
	key: 0,
	class: "muted"
}, Tm = {
	key: 1,
	class: "muted"
}, Em = {
	class: "stack",
	id: "blocks"
}, Dm = { class: "spread" }, Om = { class: "tag" }, km = { key: 0 }, Am = { lang: "en" }, jm = { class: "spread line" }, Mm = { class: "row" }, Nm = ["href"], Pm = ["href"], Fm = ["href"], Im = { key: 0 }, Lm = {
	key: 2,
	class: "row pager"
}, Rm = ["disabled"], zm = ["disabled"], Bm = {
	key: 2,
	id: "catalog"
}, Vm = ["href"], Hm = { class: "cover" }, Um = { class: "muted" }, Wm = { class: "spread" }, Gm = { class: "panel" }, Km = ["href"], qm = ["href"], Jm = /*#__PURE__*/ Fl({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ L(t.get("book") || ""), r = /* @__PURE__ */ L(t.get("chapter") || ""), i = /* @__PURE__ */ L(t.get("q") || ""), a = /* @__PURE__ */ L(t.get("semantic") === "true"), o = Number(t.get("offset") || 0), s = /* @__PURE__ */ Yt({}), c = /* @__PURE__ */ Yt(), l = /* @__PURE__ */ Yt(), u = /* @__PURE__ */ L(""), d = J(() => s.value[n.value]?.chapters || {}), f = [
			rc,
			Mc,
			zs,
			Ns,
			Vs,
			Oc
		];
		function p(e = {}) {
			return "/ui/books.html?" + new URLSearchParams(e);
		}
		function m() {
			location.href = p({
				book: n.value,
				chapter: r.value,
				q: i.value.trim(),
				...a.value && i.value.trim() ? { semantic: "true" } : {}
			});
		}
		function h(e) {
			location.href = p({
				...Object.fromEntries(t),
				offset: o + e
			});
		}
		xr(async () => {
			try {
				let e = await $("/api/textbooks");
				if (c.value = e, s.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !s.value[n.value] || r.value && !d.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || i.value) && (t.set("limit", 8), l.value = await $("/api/textbooks/search?" + t));
			} catch (e) {
				u.value = e.message;
			}
		});
		function g(e) {
			i.value = e, m();
		}
		return (e, t) => (H(), U("div", cm, [
			W("div", lm, [t[7] ||= W("h1", null, "开放教材库", -1), c.value ? (H(), U("p", um, F(Object.keys(s.value).length) + " 本教材 · " + F(c.value.chapters) + " 章 · " + F(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : q("", !0)]),
			W("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: hs(m, ["prevent"])
			}, [
				W("div", dm, [
					W("label", null, [t[9] ||= K("教材", -1), z(W("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= W("option", { value: "" }, "全部教材", -1), (H(!0), U(V, null, B(s.value, (e, t) => (H(), U("option", {
						value: t,
						key: t
					}, F(e.name), 9, fm))), 128))], 544), [[as, n.value]])]),
					W("label", null, [t[11] ||= K("章节", -1), z(W("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= W("option", { value: "" }, "全部章节", -1), (H(!0), U(V, null, B(d.value, (e, t) => (H(), U("option", {
						key: t,
						value: t
					}, " 第 " + F(e.number) + " 章 · " + F(e.name), 9, mm))), 128))], 8, pm), [[as, r.value]])]),
					W("label", null, [t[12] ||= K("正文检索", -1), z(W("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[Y, i.value]])]),
					W("button", hm, [G(R(Tc), { size: 16 }), t[13] ||= K("检索", -1)])
				]),
				W("div", gm, [
					W("label", null, [z(W("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[ns, a.value]]), t[14] ||= K(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (H(), U("small", _m, "已索引 " + F(c.value.vectors.indexed.toLocaleString()) + " / " + F(c.value.count.toLocaleString()) + " 段", 1)) : q("", !0),
					a.value ? (H(), U("small", vm, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : q("", !0)
				]),
				W("div", ym, [t[15] ||= W("small", null, "常用主题", -1), (H(), U(V, null, B([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => W("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => g(e)
				}, F(e), 9, bm)), 64))])
			], 32),
			u.value ? (H(), U("p", xm, [K(F(u.value) + " ", 1), t[16] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)])) : l.value ? (H(), U(V, { key: 1 }, [
				W("div", Sm, [W("h2", Cm, F(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (H(), U("p", wm, " 未取得可用的语义候选，已按关键词搜索。 ")) : q("", !0),
				l.value.vectors?.status === "partial" ? (H(), U("p", Tm, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : q("", !0),
				W("div", Em, [(H(!0), U(V, null, B(l.value.items, (e) => (H(), U("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					W("div", Dm, [W("h3", null, F(s.value[e.book].name) + " · 第 " + F(s.value[e.book].chapters[e.chapter].number) + " 章 " + F(s.value[e.book].chapters[e.chapter].name), 1), W("span", Om, "本地段号 " + F(e.seq), 1)]),
					W("small", null, F(e.part) + "　" + F(e.heading), 1),
					e.summary ? (H(), U("blockquote", km, "中文摘要　" + F(e.summary), 1)) : q("", !0),
					W("p", Am, F(e.body), 1),
					W("div", jm, [W("small", null, F(s.value[e.book].title) + " · Open RN · " + F(s.value[e.book].year) + " · CC BY 4.0", 1), W("div", Mm, [
						W("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, Nm),
						W("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Pm),
						W("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, Fm)
					])])
				]))), 128)), l.value.items.length ? q("", !0) : (H(), U("p", Im, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || R(o) ? (H(), U("div", Lm, [
					W("button", {
						id: "prev",
						disabled: R(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [G(R(Gs), { size: 17 }), t[18] ||= K("上一页", -1)], 8, Rm),
					K(F(1 + Math.floor(R(o) / 8)) + " / " + F(Math.ceil(l.value.total / 8)), 1),
					W("button", {
						id: "next",
						disabled: R(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= K(" 下一页", -1), G(R(Ks), { size: 17 })], 8, zm)
				])) : q("", !0)
			], 64)) : c.value ? (H(), U("div", Bm, [(H(!0), U(V, null, B(Object.entries(s.value), ([e, t], n) => (H(), U("a", {
				class: "panel bookcard",
				key: e,
				href: p({ book: e }),
				style: oe({
					"--cover": [
						"#6455db",
						"#187d92",
						"#b06636",
						"#436bb9",
						"#8859b2",
						"#278575"
					][n],
					"--i": n
				})
			}, [W("div", Hm, [(H(), aa(Mr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), W("span", null, "OPEN RN　/　0" + F(n + 1), 1)]), W("div", null, [
				W("small", null, F(t.year) + " · " + F(t.edition) + " edition", 1),
				W("h2", null, F(t.name), 1),
				W("div", Um, F(t.title), 1),
				W("div", Wm, [K(F(Object.keys(t.chapters).length) + " 章 · " + F(t.count.toLocaleString()) + " 段 ", 1), G(R(Ps), { size: 17 })])
			])], 12, Vm))), 128))])) : q("", !0),
			t[22] ||= W("div", { class: "spread" }, [W("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), W("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			W("details", Gm, [
				t[20] ||= W("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= W("p", null, [
					K(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					W("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					K("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(H(!0), U(V, null, B(s.value, (e) => (H(), U("p", { key: e.url }, [
					W("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, F(e.title), 9, Km),
					K(" · " + F(e.year) + " · " + F(e.editors.join(" & ")) + " (eds.) · ", 1),
					W("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, qm)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]), Ym = {
	key: 0,
	class: "panel"
}, Xm = {
	key: 1,
	class: "grid ecg-view"
}, Zm = { class: "panel" }, Qm = { class: "spread" }, $m = { class: "row" }, eh = ["disabled"], th = ["value"], nh = {
	key: 0,
	value: "file",
	disabled: ""
}, rh = ["value"], ih = {
	id: "waveSource",
	class: "muted"
}, ah = {
	class: "wave",
	id: "plot"
}, oh = { class: "spread line" }, sh = ["href"], ch = { class: "panel" }, lh = { id: "prediction" }, uh = { class: "muted" }, dh = { class: "spread" }, fh = { class: "meter" }, ph = { class: "spread" }, mh = ["href"], hh = { key: 1 }, gh = { key: 0 }, _h = {
	key: 1,
	class: "line"
}, vh = { class: "panel" }, yh = { class: "row" }, bh = ["disabled"], xh = {
	id: "importStatus",
	role: "status"
}, Sh = {
	key: 2,
	class: "loading"
}, Ch = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ L("0,1,2"), r = /* @__PURE__ */ L(t), i = /* @__PURE__ */ L([]), a = /* @__PURE__ */ L({}), o = /* @__PURE__ */ Yt(), s = /* @__PURE__ */ Yt(), c = /* @__PURE__ */ L(), l = /* @__PURE__ */ L(!1), u = /* @__PURE__ */ L(""), d = /* @__PURE__ */ L(""), f = /* @__PURE__ */ L(!1), p = /* @__PURE__ */ L(null), m = [];
		function h() {
			m.forEach((e) => e()), m = p.value ? [...p.value.querySelectorAll(".panel")].map((e) => Vu(e, 2.4)) : [];
		}
		let g = J(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function _() {
			d.value = "";
			try {
				[i.value, a.value, o.value] = await Promise.all([
					$("/api/samples"),
					$("/api/ecg/model"),
					$("/api/samples/" + encodeURIComponent(t))
				]), s.value = o.value, await bn(), h();
			} catch (e) {
				d.value = e.message;
			}
		}
		function v() {
			r.value === t ? (s.value = o.value, u.value = "", n.value = "0,1,2", Au(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
		}
		function y() {
			let e = document.createElement("a");
			e.href = URL.createObjectURL(new Blob([JSON.stringify(o.value.wave)], { type: "application/json" })), e.download = t + ".json", e.click(), setTimeout(() => URL.revokeObjectURL(e.href), 3e3);
		}
		async function b(e) {
			let t = e.target.files[0];
			if (t) {
				l.value = !0, u.value = "正在校验波形并计算候选标签…";
				try {
					if (t.size > 15e5) throw Error("请选择小于 1.5 MB 的教学波形。");
					let e = JSON.parse(await t.text()), i = await $("/api/ecg/analyze", e);
					s.value = {
						wave: e,
						inference: i,
						filename: t.name
					}, r.value = "file", n.value = "0,1,2", u.value = "已完成导入分析。导出示例仅提供公开样例的格式。";
				} catch (e) {
					u.value = "导入失败，仍显示上一份波形和标签。" + (e instanceof SyntaxError ? "文件不是有效的 JSON。" : e.message);
				} finally {
					l.value = !1, e.target.value = "";
				}
			}
		}
		return xr(() => {
			Pl().catch(() => {}), _();
		}), Tr(() => m.forEach((e) => e())), (e, m) => (H(), U("div", null, [m[16] ||= W("div", { class: "heading" }, [W("h1", null, "十二导联心电样例"), W("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (H(), U("section", Ym, [K(F(d.value) + " ", 1), W("button", { onClick: _ }, "重试")])) : s.value ? (H(), U("div", Xm, [W("section", Zm, [
			W("div", Qm, [W("div", $m, [z(W("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				onChange: v
			}, [(H(!0), U(V, null, B(i.value, (e) => (H(), U("option", {
				value: e.id,
				key: e.id
			}, F(e.id.toUpperCase()), 9, th))), 128)), r.value === "file" ? (H(), U("option", nh, "已导入教学波形")) : q("", !0)], 40, eh), [[as, r.value]]), z(W("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e
			}, [
				m[4] ||= W("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				m[5] ||= W("option", { value: "3,4,5" }, "加压导联", -1),
				m[6] ||= W("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				m[7] ||= W("option", { value: "all" }, "全部 12 导联", -1),
				(H(!0), U(V, null, B(s.value.wave.leads, (e, t) => (H(), U("option", {
					key: t,
					value: String(t)
				}, F(e), 9, rh))), 128))
			], 512), [[as, n.value]])]), W("button", {
				class: "btn",
				onClick: m[2] ||= (e) => f.value = !f.value
			}, [(H(), aa(Mr(f.value ? R(_c) : R(vc)), { size: 15 })), K(F(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			W("p", ih, F(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + R(t).toUpperCase()), 1),
			W("div", ah, [(H(), aa(pd, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: g.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			W("div", oh, [m[8] ||= W("small", null, "10 秒　/　100 Hz　/　mV", -1), z(W("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, sh), [[xo, r.value !== "file"]])])
		]), W("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: p
		}, [W("section", ch, [W("h2", null, [G(R(wc), { size: 20 }), m[9] ||= K("模型候选标签", -1)]), W("div", lh, [
			W("p", uh, F(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(H(!0), U(V, null, B(s.value.inference.candidates, (e) => (H(), U("div", {
				class: "line",
				key: e.entity
			}, [
				W("div", dh, [W("b", null, F(e.label) + "　" + F(R(il)(e.entity)), 1), W("strong", null, F(e.score.toFixed(3)), 1)]),
				W("div", fh, [W("i", { style: oe({ width: e.score * 100 + "%" }) }, null, 4)]),
				W("div", ph, [W("small", null, "阈值 " + F(e.threshold.toFixed(3)), 1), e.wiki_url ? (H(), U("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, mh)) : (H(), U("span", hh, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? q("", !0) : (H(), U("p", gh, F(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (H(), U("details", _h, [m[10] ||= W("summary", null, "数据集原始标注", -1), W("pre", null, F(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : q("", !0)
		])]), W("section", vh, [
			m[13] ||= W("h3", null, "导入教学波形", -1),
			m[14] ||= W("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			W("div", yh, [W("button", {
				id: "save",
				onClick: y
			}, [G(R(Zs), { size: 15 }), m[11] ||= K("导出示例", -1)]), W("button", {
				class: "primary",
				id: "open",
				onClick: m[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [G(R(Ic), { size: 15 }), m[12] ||= K("导入分析 ", -1)], 8, bh)]),
			W("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: b
			}, null, 544),
			W("p", xh, F(u.value), 1)
		])], 512)])) : (H(), U("div", Sh, [G(R(Ns)), m[15] ||= K("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function wh() {
	let e = (e) => document.getElementById(e), t = Xc(), n = t.channel(), r = {
		rules: "原规则",
		seeds: "仅模型评分",
		rule_rerank: "规则重排",
		trained: "模型重排"
	}, i, a, o;
	function s(e, t, n) {
		let r = document.createElement(e);
		return t !== void 0 && (r.textContent = t), n && (r.className = n), r;
	}
	function c() {
		return i.schema === "hpo-confirm-v1" ? i.groups.find((t) => t.endpoint_lookup === (e("lookup").value === "on")) : i.groups.find((t) => t.mode === e("mode").value && t.budget === Number(e("budget").value));
	}
	function l(e, t) {
		return e.filter((e) => e[t].complete).length + "/" + e.length;
	}
	function u() {
		let { metrics: t, rows: n } = c(), a = t.trained, o = i.schema !== "passage-eval-v1", u = o ? "rule_rerank" : "rules", d = a.complete - t[u].complete, p = n.filter((e) => e.trained.ranking.join("|") !== e[u].ranking.join("|")).length;
		e("summary").replaceChildren(s("strong", d === 0 ? "同为 " + l(n, "trained") : (d > 0 ? "+" : "") + d + " 题"), s("span", "模型重排相对" + r[u] + "，补齐 " + a.wins.length + " 题，退步 " + a.losses.length + " 题"), s("small", o ? p + " 题排序不同 · 配对检验 p = " + a.paired_p : "与规则重排相比，有 " + n.filter((e) => e.trained.complete !== e.rule_rerank.complete).length + " 题结果不同")), e("scores").replaceChildren();
		for (let i of Object.keys(r).filter((e) => t[e])) {
			let a = t[i], o = s("tr"), c = s("td"), u = s("div", void 0, "bar"), d = s("progress");
			d.max = a.count, d.value = a.complete, u.append(d, s("span", (100 * a.complete / a.count).toFixed(1) + "%　" + l(n, i))), c.append(u), o.append(s("td", r[i]), c, ...[2, 3].map((e) => s("td", l(n.filter((t) => t.hops === e), i))), s("td", a.map.toFixed(4)), s("td", a.p50.toFixed(2) + " ms"), s("td", a.p95.toFixed(2) + " ms")), e("scores").append(o);
		}
		f();
	}
	function d(e, t) {
		let n = e[t].complete;
		return e.trained.complete ? n ? "均答全" : "补齐" : n ? "退步" : "均未答全";
	}
	function f() {
		let t = e("baseline").value, n = e("filter").value, r = c().rows.filter((e) => ({
			all: !0,
			three: e.hops === 3,
			miss: !e.trained.complete,
			win: !e[t].complete && e.trained.complete,
			loss: e[t].complete && !e.trained.complete
		})[n]), i = e("questions");
		if (i.replaceChildren(), !r.length) {
			i.append(s("p", "没有符合条件的题目。")), e("detail").replaceChildren(s("p", "可切换筛选条件或检索路径。"));
			return;
		}
		let l = r.find((e) => e.case === a) || r.find((e) => e[t].complete !== e.trained.complete) || r[0];
		for (let n of r) {
			let r = s("button"), a = s("span", n.case + " · " + n.hops + " 跳", "code");
			a.append(s("span", d(n, t), n.trained.complete ? "tag" : "tag warn")), r.append(a, document.createTextNode(o.get(n.case).question)), r.dataset.id = n.case, r.onclick = () => {
				m(n, t), matchMedia("(max-width:800px)").matches && e("detail").scrollIntoView();
			}, i.append(r);
		}
		m(l, t);
		let u = i.querySelector("[aria-pressed=true]");
		i.scrollTop += u.getBoundingClientRect().top - i.getBoundingClientRect().top - 12;
	}
	function p(e, t, n) {
		let r = s("section");
		if (t.error === "unresolved_chain") return r.append(s("h3", e), s("span", "未形成完整关系问题", "tag warn"), s("p", "未能按预期解析起点和关系链，计为未答全。多子问没有统一候选排序，AP 按 0 计。"), s("p", (t.status === "answered" ? "仅答部分内容，未匹配标准链。" : "") + "已引用　" + (t.cited.join(" → ") || "无"))), r;
		r.append(s("h3", e), s("span", t.complete ? "完整回答" : t.status === "answered" ? "回答与标准链不符" : "证据不足", t.complete ? "tag" : "tag warn"), s("p", "已证实 " + t.proven + " 步 · AP " + t.ap.toFixed(3))), r.append(s("p", "首轮　" + t.initial.join("、")));
		for (let [e, n] of t.rounds.entries()) {
			let t = s("details"), i = n.added.map((e) => e[1] + " → " + e[2]).join("、");
			t.append(s("summary", "第 " + (e + 1) + " 轮　备选 " + n.offered.length + " 段，补入 " + n.added.length + " 段")), t.append(s("p", "种子　" + Object.entries(n.seeds).map(([e, t]) => e + " " + t.toFixed(3)).join("、")), s("p", "备选　" + n.offered.map((e) => e + (e in n.scores ? " " + n.scores[e].toFixed(3) : "")).join("、"))), r.append(t, s("p", i || "未补入新段落"));
		}
		for (let e of t.joins || []) r.append(s("p", "关系补查　" + e.from + " → " + e.predicate + " → " + e.to + " · 补入 " + e.added + (e.removed ? "，移出 " + e.removed : "")));
		if (t.endpoint) {
			let e = t.endpoint;
			r.append(s("p", "终点补查　" + e.entity + " · " + (e.added ? "补入 " + e.added + (e.removed ? "，移出 " + e.removed : "") : "没有可补入的定义")));
		}
		r.append(s("p", "引用　" + (t.cited.join(" → ") || "无"))), t.absent.length && r.append(s("p", "候选缺少　" + t.absent.join("、"), "gap"));
		let i = s("details"), a = s("ol");
		for (let e of t.ranking) {
			let r = s("li");
			r.append(s(n.includes(e) ? "b" : "span", e + "　" + t.scores[e].toFixed(4))), a.append(r);
		}
		return i.append(s("summary", "最终排序与得分"), a), r.append(i), r;
	}
	function m(t, n) {
		a = t.case;
		for (let t of e("questions").children) t.setAttribute("aria-pressed", String(t.dataset.id === a));
		let c = o.get(a), l = s("div", void 0, "duo"), u = s("details"), d = s("ol");
		for (let [e, t] of c.expected.entries()) {
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = Uu(a?.url);
			if (a && o) {
				let e = s("a", " 查阅《" + a.title + "》 ↗");
				e.href = o, e.target = "_blank", e.rel = "noopener noreferrer", n.append(e, s("small", "　" + a.publisher + " · " + a.section));
			} else if (/^HP:\d{7}$/.test(r)) {
				let e = s("a", " 查阅 " + r + " ↗");
				e.href = "https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F" + r.replace(":", "_"), e.target = "_blank", e.rel = "noopener noreferrer", n.append(e);
			}
			d.append(n);
		}
		u.append(s("summary", "查看标准证据与摘要"), d), l.append(p(r[n], t[n], c.expected), p(r.trained, t.trained, c.expected)), e("detail").replaceChildren(s("small", a + "  /  " + c.links.length + " 跳"), s("h2", c.question), s("p", c.labels ? c.labels.map((e, t) => e + (c.links[t] ? "（" + c.links[t][1] + "）" : "")).join(" → ") : c.path ? c.path.map((e, t) => i.summaries[c.expected[t]].split("（HP:")[0] + " (" + e + ")").join(" → ") : c.links.map((e) => e[1]).join(" → ") + " → 终点解释", "muted"), u, l);
	}
	function h(t, n) {
		let s = t.schema === "bridge-replay-v1", c = s || t.schema === "bridge-v1", l = t.schema === "bridge-reg-v1", d = l || s, f = c || l || t.schema === "mixed-zh-v1", p = t.schema === "hpo-confirm-v1", m = f || p || t.schema === "hpo-eval-v1";
		if (!m && t.schema !== "passage-eval-v1" || t.groups.length !== (d ? 1 : p ? 2 : 6) || t.cases.length !== (p ? 52 : f ? 48 : m ? 60 : 36)) throw Error();
		let h = m ? ["rule_rerank", "trained"] : Object.keys(r), g = d ? [["hybrid", 8]] : p ? [[!1, 8], [!0, 8]] : ["hybrid", "sag2"].flatMap((e) => [
			4,
			8,
			16
		].map((t) => [e, t]));
		for (let [e, n] of g) {
			let r = t.groups.find((t) => (p ? t.mode === "hybrid" && t.endpoint_lookup === e : t.mode === e) && t.budget === n);
			if (r.rows.length !== t.cases.length) throw Error();
			for (let e of h) {
				if (r.metrics[e].complete !== r.rows.filter((t) => t[e].complete).length) throw Error();
				for (let t of r.rows) {
					let r = t[e];
					if (r.ranking.length > n || !r.ranking.every((e) => Number.isFinite(r.scores[e]))) throw Error();
				}
			}
		}
		e("lookup-controls").hidden = !p, e("lookup").value = "off", e("mode").disabled = e("budget").disabled = p || d, (p || d) && (e("mode").value = "hybrid", e("budget").value = "8"), e("baseline").replaceChildren(...h.filter((e) => e !== "trained").map((e) => new Option(r[e], e))), e("baseline").disabled = m, e("filter").value = "all", e("scope").textContent = f ? (c ? "15 道两跳、33 道三跳，起始术语互不重复。" : "32 道两跳、16 道三跳。") + "每题核对 3 或 4 个不同页面，均含至少两种关系，其中 " + t.cross_publishers + " 题跨域名。未解析出标准链的题计为未答全，AP 计 0。不同页面可能来自同一机构。" : p ? "52 道独立追加题，44 道两跳、8 道三跳。164 个标准证据段落互不重复，且与前 60 题的标准证据无交集。未能解析为预期关系链的题计为未答全，AP 按 0 计。" : m ? "60 条独立分类路径，含 24 道两跳和 36 道三跳题。按起始术语、上位关系与终点定义核对 HPO 记录。多个条目可来自同一套本体，来源记录数不等同于独立文献数。" : "原规则和仅模型评分组按原顺序补入段落。此组使用扩库前的心电语料。", i = t, o = new Map(t.cases.map((e) => [e.case, e])), a = null, e("source").textContent = "模型 " + t.model + " · 题集 SHA-256 " + t.cases_digest + " · 参数 SHA-256 " + t.digest;
		let _ = p && t.stage === "repaired";
		e("study").textContent = s ? "同题复测 · 根据首测漏答调整了问法解析。使用相同 48 题，仅用于回归验证。" : l ? "旧题回归 · 复测原有 48 题，含 13 道修复前漏答。固定组合检索、8 段和两种补查。" : c ? t.relation_lookup ? "独立新题 · 同时补查中间关系和终点定义。可切换到仅补终点，对照相同的 48 道题。" : "独立新题 · 仅补终点。中间关系由原检索和两轮扩展提供。" : f ? t.endpoint_lookup ? "终点补查已开启 · 同一批 48 题的对照实验。" : "跨来源首测 · 终点补查已关闭。主实验使用组合检索，最多保留 8 段。" : p ? _ ? "拆问修复复测 · 沿用第二批 52 题。终点定义请求与主问合并，点击上方开关查看补查效果。" : "第二批首测 · 更换全部标准证据。固定组合检索和 8 段上限，切换终点补查比较四组结果。" : m ? t.endpoint_lookup ? "补查复测 · 看过首测漏答后增加终点定义查询。本次复用了首测题目，不能用来估计新题表现。" : "独立首测 · 两组均关闭终点补查，使用相同的候选上限。" : "扩库前的心电题 · 四种评分方式对照。", e("meta").textContent = n + "　" + t.cases.length + (d ? " 道回归题 · " : c ? " 道新题 · " : f && t.endpoint_lookup ? " 道对照题 · " : t.endpoint_lookup || _ ? " 道复测题 · " : " 道新题 · ") + t.inventory.sources + " 条来源记录 · 每组重复 " + t.repeats + " 轮", e("overview").hidden = e("inspect").hidden = !1, e("retry").hidden = !0, u();
	}
	function g(t, n = !1) {
		e("meta").textContent = "无法读取这份评测报告，请检查导出的报告格式和题目数量。" + (t?.message ? "（" + t.message + "）" : ""), e("overview").hidden = e("inspect").hidden = !0, e("retry").hidden = n;
	}
	for (let n of [
		"mode",
		"budget",
		"baseline",
		"filter",
		"lookup"
	]) t.listen(e(n), "change", () => {
		a = null, u();
	});
	t.listen(e("import"), "click", () => e("file").click()), t.listen(e("file"), "change", async () => {
		let t = e("file").files[0];
		if (!t) return;
		let r = n.start();
		e("meta").textContent = "正在读取本机文件…", e("retry").hidden = !0;
		try {
			if (t.size > 8388608) throw Error("文件超过 8 MB");
			let e = JSON.parse(await t.text());
			r.current() && h(e, "本机文件 · " + t.name);
		} catch (e) {
			r.current() && g(e, !0);
		} finally {
			e("file").value = "", r.end();
		}
	});
	async function _() {
		let t = n.start(), r = e("dataset").value, i = "/api/evaluation/" + encodeURIComponent(r);
		e("download").href = i, e("download").download = r + ".json", e("meta").textContent = "读取本地评测记录…", e("retry").hidden = !0;
		try {
			let e = await qc(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw Z(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = Wc(e.headers.get("Retry-After"));
					throw r != null && (n.retryAfterMs = r), n;
				}
				return e.json();
			}, {
				attempts: 2,
				signal: t.signal,
				base: 300
			});
			t.current() && h(e, "内置评测");
		} catch (e) {
			t.current() && !Z(e) && g(e);
		} finally {
			t.end();
		}
	}
	t.listen(e("dataset"), "change", _), t.listen(e("retry"), "click", _);
	let v = new URLSearchParams(location.search).get("set");
	return [
		"bridge",
		"bridge-replay",
		"bridge-terminal",
		"bridge-regression",
		"mixed",
		"mixed-lookup",
		"hpo",
		"passages",
		"hpo-lookup",
		"hpo-confirm",
		"hpo-repaired"
	].includes(v) && (e("dataset").value = v), _(), () => t.dispose();
}
// src/Evaluation.vue
var Th = { class: "stack evaluate" }, Eh = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return xr(() => {
			t = wh();
		}), Tr(() => t?.()), (e, t) => (H(), U("div", Th, [...t[0] ||= [W("div", { class: "spread" }, [W("div", null, [
			W("h1", null, "多跳问题完整回答率"),
			W("p", {
				id: "meta",
				class: "muted",
				role: "status"
			}, "读取本地评测记录…"),
			W("button", {
				type: "button",
				id: "retry",
				hidden: ""
			}, "重试读取")
		]), W("div", { class: "row" }, [
			W("a", {
				class: "btn",
				href: "/ui/book-study.html"
			}, "教材题验收 ↗"),
			W("select", {
				id: "dataset",
				"aria-label": "内置题集"
			}, [
				W("option", { value: "bridge" }, "新题 · 关系与终点补查"),
				W("option", { value: "bridge-terminal" }, "新题 · 仅补终点"),
				W("option", { value: "bridge-replay" }, "同题复测 · 问法修复后"),
				W("option", { value: "bridge-regression" }, "旧题 · 修复后回归"),
				W("option", { value: "mixed" }, "跨来源 · 48 题"),
				W("option", { value: "mixed-lookup" }, "跨来源 · 终点补查"),
				W("option", { value: "hpo" }, "独立首测 · HPO 60 题"),
				W("option", { value: "hpo-lookup" }, "补查复测 · 同一批 60 题"),
				W("option", { value: "hpo-confirm" }, "第二批首测 · 52 题"),
				W("option", { value: "hpo-repaired" }, "拆问修复复测 · 52 题"),
				W("option", { value: "passages" }, "原心电库 · 36 题")
			]),
			W("button", {
				type: "button",
				id: "import"
			}, "打开本地报告"),
			W("input", {
				type: "file",
				hidden: "",
				id: "file",
				accept: ".json"
			}),
			W("a", {
				id: "download",
				href: "/api/evaluation/bridge",
				download: "bridge.json"
			}, "下载内置报告 ↓")
		])], -1), pa("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
}, Dh = { class: "network-view" }, Oh = {
	key: 0,
	id: "catalog-warning",
	class: "panel",
	role: "alert"
}, kh = {
	key: 1,
	class: "panel atlas"
}, Ah = { class: "spread atlas-tools" }, jh = ["value"], Mh = ["value"], Nh = {
	class: "levels",
	"aria-label": "展开层数"
}, Ph = [
	"data-depth",
	"aria-pressed",
	"onClick"
], Fh = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Ih = {
	key: 0,
	class: "panel"
}, Lh = {
	key: 1,
	id: "exploreArea"
}, Rh = { class: "atlas-grid" }, zh = { class: "map-wrap" }, Bh = { class: "map-key" }, Vh = { key: 0 }, Hh = { class: "spread" }, Uh = { class: "tag" }, Wh = { class: "row map-nav" }, Gh = ["href"], Kh = ["href"], qh = ["href"], Jh = { key: 0 }, Yh = ["data-index"], Xh = ["data-select", "onClick"], Zh = ["data-select", "onClick"], Qh = ["data-ref"], $h = {
	key: 1,
	class: "muted"
}, eg = { class: "map-note" }, tg = { key: 2 }, ng = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = J(() => e.route.id || (rl.value.has("QT") ? "QT" : Qc.value[0]?.id)), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ L(2), i = /* @__PURE__ */ Yt(null), a = /* @__PURE__ */ Yt(null), o = /* @__PURE__ */ L(""), s = /* @__PURE__ */ L(), c = /* @__PURE__ */ L(), l = J(() => i.value?.source === "sqlite"), u = 0, d = null;
		function f(e) {
			location.hash = "network/" + e.target.value;
		}
		function p(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(Gu(e)) - [...n].indexOf(Gu(t)));
			a.value = {
				n: e,
				groups: [...n.size ? [{
					path: !0,
					list: s
				}] : [], {
					path: !1,
					list: o
				}],
				focus: r,
				select: i
			}, c.value && (c.value.scrollTop = 0);
		}
		async function m(e) {
			let l = ++u;
			r.value = e, i.value = null, o.value = "", a.value = null;
			try {
				let r = await $("/api/explore/" + encodeURIComponent(t.value) + "?depth=" + e);
				if (l !== u) return;
				i.value = r, await bn(), l === u && s.value && (qu(s.value, r, n, p), d?.(), d = c.value ? Vu(c.value, 2.2) : null);
			} catch (e) {
				u === l && (o.value = e.message);
			}
		}
		function h() {
			Pl({ force: !0 }).catch(() => {});
		}
		return xr(() => {
			Pl().catch(() => {}), t.value && m(n.size > 2 ? 3 : 2);
		}), Bn(t, (e) => {
			e && m(n.size > 2 ? 3 : 2);
		}), Tr(() => {
			u++, d?.();
		}), (e, u) => (H(), U("div", Dh, [
			u[6] ||= W("div", { class: "heading" }, [W("h1", null, "心电知识图谱"), W("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1),
			R($c) ? (H(), U("p", Oh, [K(" 术语目录加载失败：" + F(R($c)) + " ", 1), W("button", {
				type: "button",
				onClick: h
			}, "重试加载目录")])) : q("", !0),
			t.value ? (H(), U("section", kh, [W("div", Ah, [
				W("label", null, [u[1] ||= K("中心术语 ", -1), W("select", {
					id: "origin",
					value: t.value,
					onChange: f
				}, [(H(!0), U(V, null, B(R(Qc), (e) => (H(), U("option", {
					key: e.id,
					value: e.id
				}, F(e.name) + " · " + F(e.id), 9, Mh))), 128))], 40, jh)]),
				W("div", Nh, [(H(), U(V, null, B([
					1,
					2,
					3
				], (e) => W("button", {
					key: e,
					"data-depth": e,
					"aria-pressed": r.value === e,
					onClick: (t) => m(e)
				}, F(e) + " 层 ", 9, Ph)), 64))]),
				W("span", Fh, F(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
			]), o.value ? (H(), U("p", Ih, [K(F(o.value) + " ", 1), W("button", {
				id: "reloadMap",
				onClick: u[0] ||= (e) => m(r.value)
			}, "重试")])) : i.value ? (H(), U("div", Lh, [W("div", Rh, [W("div", zh, [
				(H(), U("svg", {
					ref_key: "svg",
					ref: s,
					id: "atlasSVG",
					"aria-label": "术语关系图"
				}, null, 512)),
				W("div", Bh, [
					u[2] ||= W("span", null, "中心", -1),
					u[3] ||= W("span", null, "直接关联", -1),
					u[4] ||= W("span", null, "间接关联", -1),
					R(n).size ? (H(), U("span", Vh, "引用路径")) : q("", !0)
				]),
				u[5] ||= W("div", { class: "zoom" }, [
					W("button", {
						id: "zoomOut",
						"aria-label": "缩小"
					}, "−"),
					W("button", { id: "fitMap" }, "复位"),
					W("button", {
						id: "zoomIn",
						"aria-label": "放大"
					}, "＋")
				], -1)
			]), W("aside", {
				id: "inspector",
				ref_key: "pane",
				ref: c,
				"aria-live": "polite"
			}, [a.value ? (H(), U(V, { key: 0 }, [
				W("div", Hh, [W("h2", null, F(a.value.n.name), 1), W("span", Uh, F(a.value.n.kind), 1)]),
				W("div", Wh, [
					W("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Gh),
					W("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, Kh),
					a.value.n.id === t.value ? q("", !0) : (H(), U("a", {
						key: 0,
						href: "#network/" + a.value.n.id
					}, "设为中心 →", 8, qh))
				]),
				(H(!0), U(V, null, B(a.value.groups, (e) => (H(), U("section", {
					key: a.value.n.id + e.path,
					class: de({ "route-proof": e.path })
				}, [
					W("h3", null, F(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
					e.path && R(n).size !== e.list.length ? (H(), U("small", Jh, "当前层数或版本未覆盖全部引用，请重新核对。")) : q("", !0),
					(H(!0), U(V, null, B(e.list, (e) => (H(), U("div", {
						key: R(Gu)(e),
						"data-index": [...R(n)].indexOf(R(Gu)(e)) + 1,
						class: de(["fact", { picked: e === a.value.focus }])
					}, [W("div", null, [
						W("button", {
							class: "textbtn",
							"data-select": e.from,
							onClick: (t) => a.value.select(e.from)
						}, F(R(il)(e.from)), 9, Xh),
						W("span", null, F(e.predicate) + " → ", 1),
						W("button", {
							class: "textbtn",
							"data-select": e.to,
							onClick: (t) => a.value.select(e.to)
						}, F(R(il)(e.to)), 9, Zh)
					]), W("button", {
						class: "ref",
						"data-ref": e.support
					}, " 关系依据 · 第 " + F(e.support.split(".").pop()) + " 段 ↗ ", 9, Qh)], 10, Yh))), 128)),
					!e.path && !e.list.length ? (H(), U("p", $h, "还没有已发布的关系。")) : q("", !0)
				], 2))), 128))
			], 64)) : q("", !0)], 512)]), W("div", eg, " 拖动节点可调整布局，拖动空白处可平移。" + F(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + F(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : q("", !0)])) : (H(), U("p", tg, "暂无已发布的术语。"))
		]));
	}
}, rg = {
	source_mismatch: "来源编号与声明不一致",
	source_type: "来源类型不在允许范围",
	license_scope: "授权范围说明缺失或无效",
	no_publication_right: "未允许公开发布",
	edition: "缺少版次或版本说明",
	responsible: "缺少来源责任人",
	review_status: "契约审核状态无效",
	unreviewed: "来源契约尚未审核通过",
	reviewer: "缺少审核人",
	version_conflict: "内容版本冲突（摘要与已审核版本不一致）",
	invalid_provenance: "段落出处编号无效",
	missing_provenance: "段落缺少出处位置",
	duplicate_source_in_batch: "同一批次中来源重复",
	unregistered_contract: "来源契约尚未登记",
	already_published: "与已发布版本相同，已跳过"
}, ig = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, ag = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, og = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function sg(e) {
	return rg[e] || `未识别原因（${e || "unknown"}）`;
}
function cg(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function lg(e) {
	return e === "withdrawn" || e === "superseded";
}
function ug(e) {
	let t;
	try {
		t = JSON.parse(e);
	} catch {
		throw Error("请检查草稿 JSON 格式。");
	}
	let n = Array.isArray(t) ? t : t?.drafts;
	if (!Array.isArray(n) || !n.length || n.length > 20) throw Error("请提供 1 至 20 份草稿的 JSON 数组。");
	return n.map((e) => e && typeof e == "object" && e.article ? e : {
		article: e,
		base_revision: null
	});
}
function dg(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: cg(t).map((e) => ({
			code: e,
			label: sg(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: sg(t)
	}));
	return {
		ids: t,
		createdCount: t.length,
		rejected: n,
		rejectedCount: n.length,
		skipped: r,
		skippedCount: r.length,
		total: t.length + n.length + r.length
	};
}
async function fg(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await qc(() => t(e, n), {
				attempts: r,
				signal: n,
				base: i
			});
			return [e, {
				source: a.source,
				version: a.version,
				title: a.article?.title
			}];
		} catch {
			return [e, null];
		}
	}));
	return {
		meta: Object.fromEntries(a.filter(([, e]) => e)),
		failed: a.filter(([, e]) => !e).map(([e]) => e)
	};
}
async function pg(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function mg(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = dg(t);
		return {
			...e,
			import: !0,
			empty: e.total === 0,
			text: e.total === 0 ? "任务已完成，但导入结果为空（0 创建 / 0 拒绝 / 0 跳过）。" : ""
		};
	}
	return Number.isFinite(t.synchronized_revisions) ? {
		empty: !1,
		text: `已同步 ${t.synchronized_revisions} 个版本`
	} : Array.isArray(t.indexes) ? {
		empty: !1,
		text: `已构建 ${t.indexes.length} 个索引`
	} : {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
}
// src/Draft.vue
var hg = ["open"], gg = { class: "form-grid" }, _g = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], vg = { id: "entityKeys" }, yg = ["value"], bg = { class: "form-grid" }, xg = ["data-key", "onUpdate:modelValue"], Sg = ["onUpdate:modelValue"], Cg = ["onClick"], wg = { class: "form-grid" }, Tg = ["onUpdate:modelValue"], Eg = ["onUpdate:modelValue"], Dg = ["value"], Og = ["data-key", "onUpdate:modelValue"], kg = { class: "form-grid" }, Ag = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], jg = ["onClick"], Mg = ["onClick"], Ng = ["onClick"], Pg = {
	class: "edit-error",
	role: "status"
}, Fg = {
	__name: "Draft",
	props: {
		article: Object,
		existing: Boolean
	},
	emits: ["dirty", "save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ L(""), o = /* @__PURE__ */ L(""), s = {
			definition: "定义",
			comparison: "比较",
			procedure: "操作说明",
			context: "背景",
			limitation: "局限"
		}, c = {
			source: "来源编号",
			title: "资料标题",
			publisher: "发布机构",
			url: "原文链接"
		}, l = {
			id: "实体编号",
			name: "名称",
			kind: "类别"
		}, u = {
			excerpt: "原文摘录",
			summary: "中文摘要",
			terms: "检索词（每行一个）",
			entities: "实体编号（主体填首行，每行一个）",
			misconception: "易混点（可选）"
		}, d = {
			subject: "起点编号",
			predicate: "关系名称",
			object: "终点编号"
		};
		function f(e) {
			return {
				...e,
				entities: e.entities.map((e) => ({
					...e,
					aliases: (e.aliases || []).join("\n")
				})),
				passages: e.passages.map((e) => ({
					...e,
					terms: e.terms.join("\n"),
					entities: e.entities.join("\n"),
					relations: (e.relations || []).map((e) => ({ ...e }))
				}))
			};
		}
		let p = /* @__PURE__ */ L(f(n.article)), m = (e) => e.split("\n").map((e) => e.trim()).filter(Boolean);
		function h() {
			if (i.value) return JSON.parse(a.value);
			let e = p.value;
			return {
				...e,
				entities: e.entities.map((e) => ({
					...e,
					aliases: m(e.aliases)
				})),
				passages: e.passages.map((e) => ({
					...e,
					misconception: e.misconception?.trim() || null,
					entities: m(e.entities),
					terms: m(e.terms)
				}))
			};
		}
		function g() {
			o.value = "";
			try {
				i.value ? p.value = f(h()) : a.value = JSON.stringify(h(), null, 2), i.value = !i.value;
			} catch {
				o.value = "请核对 JSON 结构、实体与证据段落。";
			}
		}
		function _(e, t, n = {}) {
			if (t == null) e.push(n);
			else if (e.length <= 1 && (e === p.value.entities || e === p.value.passages)) {
				o.value = "至少需要一个实体和一个证据段落。";
				return;
			} else e.splice(t, 1);
			v();
		}
		function v() {
			o.value = "", r("dirty");
		}
		function y() {
			try {
				let e = h();
				if (!e || typeof e != "object") throw Error();
				r("save", e);
			} catch {
				o.value = "JSON 格式不正确，请核对引号、逗号和括号。";
			}
		}
		return (t, n) => (H(), U("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= W("summary", null, "编辑资料并另存草稿", -1),
			W("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + F(i.value ? "表单" : " JSON"), 1),
			z(W("div", {
				class: "fields",
				onInput: v
			}, [
				W("div", gg, [(H(), U(V, null, B(c, (t, n) => W("label", { key: n }, [K(F(t), 1), z(W("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, _g), [[us, p.value[n]]])])), 64))]),
				n[6] ||= W("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				W("datalist", vg, [(H(!0), U(V, null, B(p.value.entities, (e, t) => (H(), U("option", {
					value: e.id,
					key: t
				}, F(e.name), 9, yg))), 128))]),
				(H(!0), U(V, null, B(p.value.entities, (e, t) => (H(), U("fieldset", {
					class: "entity",
					key: t
				}, [
					W("legend", null, "实体 " + F(t + 1), 1),
					W("div", bg, [(H(), U(V, null, B(l, (t, n) => W("label", { key: n }, [K(F(t), 1), z(W("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, xg), [[Y, e[n]]])])), 64)), W("label", null, [n[3] ||= K("别名（每行一个，可选）", -1), z(W("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, Sg), [[Y, e.aliases]])])]),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, Cg)
				]))), 128)),
				W("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(H(!0), U(V, null, B(p.value.passages, (e, t) => (H(), U("fieldset", {
					class: "passage",
					key: t
				}, [
					W("legend", null, "证据段落 " + F(t + 1), 1),
					W("div", wg, [W("label", null, [n[4] ||= K("章节或页码", -1), z(W("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, Tg), [[Y, e.section]])]), W("label", null, [n[5] ||= K("段落类型", -1), z(W("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(H(), U(V, null, B(s, (e, t) => W("option", {
						key: t,
						value: t
					}, F(e), 9, Dg)), 64))], 40, Eg), [[as, e.kind]])])]),
					(H(), U(V, null, B(u, (t, n) => W("label", { key: n }, [K(F(t), 1), z(W("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, Og), [[Y, e[n]]])])), 64)),
					(H(!0), U(V, null, B(e.relations, (t, n) => (H(), U("fieldset", {
						class: "relation",
						key: n
					}, [
						W("legend", null, "关系 " + F(n + 1), 1),
						W("div", kg, [(H(), U(V, null, B(d, (e, n) => W("label", { key: n }, [K(F(e), 1), z(W("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, Ag), [[Y, t[n]]])])), 64))]),
						W("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, jg)
					]))), 128)),
					W("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Mg),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Ng)
				]))), 128)),
				W("button", {
					"data-add": "passage",
					onClick: n[1] ||= (e) => _(p.value.passages, null, {
						kind: "definition",
						entities: "",
						terms: "",
						relations: []
					})
				}, " ＋ 添加段落 ")
			], 544), [[xo, !i.value]]),
			z(W("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[xo, i.value], [Y, a.value]]),
			W("p", Pg, F(o.value), 1),
			W("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, hg));
	}
}, Ig = { class: "batch-outcome" }, Lg = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, Rg = { "data-batch-count": "created" }, zg = { "data-batch-count": "rejected" }, Bg = { "data-batch-count": "skipped" }, Vg = {
	key: 0,
	class: "muted"
}, Hg = {
	key: 1,
	class: "batch-section"
}, Ug = { class: "batch-items" }, Wg = { key: 0 }, Gg = { key: 1 }, Kg = ["title"], qg = {
	key: 2,
	class: "batch-section"
}, Jg = { class: "batch-items" }, Yg = {
	key: 0,
	class: "reason"
}, Xg = {
	key: 3,
	class: "batch-section"
}, Zg = { class: "batch-items" }, Qg = { class: "reason" }, $g = /*#__PURE__*/ Fl({
	__name: "BatchOutcome",
	props: {
		result: {
			type: Object,
			required: !0
		},
		createdMeta: {
			type: Object,
			default: () => ({})
		},
		createdLabel: {
			type: String,
			default: "已创建"
		}
	},
	setup(e) {
		let t = e, n = J(() => dg(t.result || {}));
		return (t, r) => (H(), U("div", Ig, [
			W("div", Lg, [
				W("span", null, [W("b", Rg, F(n.value.createdCount), 1), K(" " + F(e.createdLabel), 1)]),
				W("span", null, [W("b", zg, F(n.value.rejectedCount), 1), r[0] ||= K(" 已拒绝", -1)]),
				W("span", null, [W("b", Bg, F(n.value.skippedCount), 1), r[1] ||= K(" 已跳过", -1)])
			]),
			n.value.total ? q("", !0) : (H(), U("p", Vg, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (H(), U("div", Hg, [r[2] ||= W("h4", null, "已创建", -1), W("ul", Ug, [(H(!0), U(V, null, B(n.value.ids, (t) => (H(), U("li", { key: t }, [e.createdMeta[t] ? (H(), U("span", Wg, [K(F(e.createdMeta[t].source) + " ", 1), W("small", null, "v" + F(e.createdMeta[t].version), 1)])) : (H(), U("span", Gg, "修订")), W("code", {
				class: "digest",
				title: t
			}, F(t), 9, Kg)]))), 128))])])) : q("", !0),
			n.value.rejectedCount ? (H(), U("div", qg, [r[3] ||= W("h4", null, "已拒绝", -1), W("ul", Jg, [(H(!0), U(V, null, B(n.value.rejected, (e) => (H(), U("li", { key: e.source }, [
				W("b", null, F(e.source), 1),
				(H(!0), U(V, null, B(e.reasons, (e) => (H(), U("span", {
					key: e.code,
					class: "reason"
				}, [K(F(e.label) + " ", 1), W("code", null, F(e.code), 1)]))), 128)),
				e.reasons.length ? q("", !0) : (H(), U("span", Yg, "未提供原因"))
			]))), 128))])])) : q("", !0),
			n.value.skippedCount ? (H(), U("div", Xg, [r[4] ||= W("h4", null, "已跳过", -1), W("ul", Zg, [(H(!0), U(V, null, B(n.value.skipped, (e) => (H(), U("li", { key: e.source }, [W("b", null, F(e.source), 1), W("span", Qg, [K(F(e.label) + " ", 1), W("code", null, F(e.reason), 1)])]))), 128))])])) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]), e_ = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, t_ = { class: "row job-controls" }, n_ = ["disabled"], r_ = ["disabled"], i_ = ["disabled"], a_ = ["disabled"], o_ = ["disabled"], s_ = ["disabled"], c_ = ["disabled"], l_ = {
	key: 0,
	class: "warn"
}, u_ = {
	key: 1,
	role: "alert",
	class: "warn"
}, d_ = {
	key: 2,
	role: "alert",
	class: "line"
}, f_ = {
	key: 3,
	class: "muted"
}, p_ = {
	key: 4,
	id: "jobs-loaded"
}, m_ = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, h_ = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, g_ = ["data-job-id"], __ = { class: "spread" }, v_ = { class: "row" }, y_ = { class: "tag" }, b_ = {
	key: 0,
	class: "warn"
}, x_ = { key: 0 }, S_ = {
	key: 0,
	class: "warn"
}, C_ = {
	key: 2,
	class: "muted"
}, w_ = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, T_ = ["disabled"], E_ = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, D_ = {
	key: 7,
	class: "muted"
}, O_ = /*#__PURE__*/ Fl({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = Xc(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ L([]), f = /* @__PURE__ */ L(!1), p = /* @__PURE__ */ L(!1), m = /* @__PURE__ */ L(!1), h = /* @__PURE__ */ L(""), g = /* @__PURE__ */ L(""), _ = /* @__PURE__ */ L(!1), v = /* @__PURE__ */ L(!1), y = /* @__PURE__ */ L(""), b = /* @__PURE__ */ L(0), x = /* @__PURE__ */ L(""), S = /* @__PURE__ */ L(), C = /* @__PURE__ */ L({}), w = /* @__PURE__ */ L([]), T = /* @__PURE__ */ L(!1), E = (e) => e.state === "queued" || e.state === "running", D = J(() => d.value.filter(E).length), O = J(() => d.value.map((e) => ({
			...e,
			summary: mg(e)
		})));
		function k() {
			s && clearTimeout(s), s = null;
		}
		function A(e = 2e3) {
			r.disposed || _.value || (k(), s = r.timeout(() => {
				s = null, te();
			}, e));
		}
		function j() {
			_.value = !0, k(), i.cancel(), p.value = !1, m.value = !1;
		}
		function M() {
			_.value = !1, te();
		}
		async function ee(e) {
			let t = e.filter((e) => !C.value[e]);
			if (!t.length) {
				w.value = [];
				return;
			}
			let n = o.start();
			T.value = !0;
			try {
				let { meta: e, failed: r } = await fg(t, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
				if (!n.current()) return;
				C.value = {
					...C.value,
					...e
				}, w.value = r;
			} finally {
				n.current() && (T.value = !1), n.end();
			}
		}
		async function N(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !C.value[e]);
			t.length ? await ee(t) : w.value = [];
		}
		function P() {
			!T.value && w.value.length && ee([...w.value]);
		}
		async function te(e = !1) {
			e || k();
			let t = i.start();
			f.value ? m.value = !0 : p.value = !0;
			try {
				let r = await qc(() => $("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? A(2e3) : k(), N(r);
			} catch (e) {
				if (Z(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && A(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : Kc(u, e, {
					base: 2e3,
					max: 8e3
				}))) : h.value = e.status === 404 ? "当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。" : e.message;
			} finally {
				t.current() && (p.value = !1, m.value = !1), t.end();
			}
		}
		function ne(e) {
			l = Date.now() + e, b.value = Math.max(1, Math.ceil(e / 1e3)), c && clearInterval(c), c = setInterval(() => {
				b.value = Math.max(0, Math.ceil((l - Date.now()) / 1e3)), b.value || (clearInterval(c), c = null);
			}, 250);
		}
		async function re(e) {
			if (v.value) return;
			if (b.value > 0) {
				y.value = `维护队列已满，约 ${b.value} 秒后再试。`;
				return;
			}
			y.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = ug(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await $("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), al(e === "import" ? "已提交导入任务" : "已提交维护任务"), A(600);
			} catch (e) {
				if (Z(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && ne(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function ie(e) {
			try {
				let t = await pg(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return xr(() => te(!0)), Tr(() => {
			c && clearInterval(c), k(), r.dispose();
		}), (e, t) => (H(), U("details", e_, [
			W("summary", null, "后台任务与维护反馈 · " + F(D.value) + " 项进行中", 1),
			t[8] ||= W("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			W("div", t_, [
				W("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: ie
				}, null, 40, n_),
				W("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => re("import")
				}, " 提交导入任务 ", 8, r_),
				W("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => re("vectors")
				}, " 构建向量 ", 8, i_),
				W("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => re("graph")
				}, " 同步图谱任务 ", 8, a_),
				W("button", {
					type: "button",
					onClick: M,
					disabled: m.value
				}, "刷新任务", 8, o_),
				_.value ? (H(), U("button", {
					key: 1,
					type: "button",
					onClick: M
				}, "继续刷新")) : (H(), U("button", {
					key: 0,
					type: "button",
					onClick: j,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, s_))
			]),
			z(W("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, c_), [[Y, x.value]]),
			b.value ? (H(), U("p", l_, "维护队列已满，约 " + F(b.value) + " 秒后可重试。", 1)) : q("", !0),
			y.value ? (H(), U("p", u_, F(y.value), 1)) : q("", !0),
			h.value ? (H(), U("div", d_, [W("p", null, F(h.value), 1), W("button", {
				type: "button",
				onClick: t[4] ||= (e) => te(!0)
			}, "重试")])) : q("", !0),
			!f.value && !h.value && p.value ? (H(), U("p", f_, "正在读取后台任务…")) : q("", !0),
			f.value ? (H(), U("div", p_, [d.value.length ? (H(), U("div", h_, [(H(!0), U(V, null, B(O.value, (e) => (H(), U("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [W("div", __, [W("div", v_, [W("span", y_, F(R(ig)[e.state] || e.state), 1), W("b", null, F(R(ag)[e.kind] || e.kind), 1)]), W("small", null, F(new Date(e.created).toLocaleString()) + " · " + F(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (H(), U("p", b_, [K(" 失败：" + F(R(og)[e.error] || e.error || "未知错误"), 1), e.error ? (H(), U("code", x_, F(e.error), 1)) : q("", !0)])) : e.summary?.import ? (H(), U(V, { key: 1 }, [e.summary.empty ? (H(), U("p", S_, F(e.summary.text), 1)) : q("", !0), G($g, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (H(), U("p", C_, F(e.summary.text), 1)) : q("", !0)], 8, g_))), 128))])) : (H(), U("p", m_, "暂无后台任务。"))])) : q("", !0),
			w.value.length ? (H(), U("p", w_, [K(" 有 " + F(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), W("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: P
			}, F(T.value ? "正在重试…" : "重试读取来源信息"), 9, T_)])) : q("", !0),
			g.value && f.value ? (H(), U("div", E_, [
				t[5] ||= W("b", null, "任务刷新中断：", -1),
				K(F(g.value), 1),
				t[6] ||= W("br", null, null, -1),
				t[7] ||= W("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				W("button", {
					type: "button",
					onClick: M
				}, "立即刷新")
			])) : q("", !0),
			_.value ? (H(), U("p", D_, "已暂停自动刷新，后台任务仍在运行。")) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]), k_ = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, A_ = { class: "spread" }, j_ = ["disabled"], M_ = {
	key: 0,
	class: "muted"
}, N_ = {
	key: 1,
	role: "alert",
	class: "line"
}, P_ = { class: "contract-top" }, F_ = {
	id: "contract-list",
	class: "list contract-list"
}, I_ = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], L_ = { class: "tag" }, R_ = { key: 0 }, z_ = {
	key: 0,
	id: "contract-active"
}, B_ = { class: "spread" }, V_ = { class: "muted" }, H_ = { class: "tag" }, U_ = { key: 0 }, W_ = {
	key: 0,
	role: "alert",
	class: "warn"
}, G_ = {
	key: 1,
	class: "muted"
}, K_ = { key: 2 }, q_ = {
	id: "contract-review-log",
	class: "review-log"
}, J_ = { class: "tag" }, Y_ = {
	key: 3,
	class: "muted"
}, X_ = { id: "contract-review" }, Z_ = { class: "row" }, Q_ = ["disabled"], $_ = ["disabled"], ev = {
	key: 1,
	class: "muted"
}, tv = { class: "spread" }, nv = { key: 0 }, rv = {
	key: 1,
	class: "tag"
}, iv = {
	key: 2,
	class: "tag"
}, av = { class: "muted" }, ov = { id: "contract-digest" }, sv = {
	key: 0,
	class: "muted"
}, cv = { class: "contract-fields" }, lv = { for: "contract-source-type" }, uv = ["disabled"], dv = { for: "contract-edition" }, fv = ["disabled"], pv = { for: "contract-responsible" }, mv = ["disabled"], hv = { class: "check-label" }, gv = ["disabled"], _v = { for: "contract-license" }, vv = ["disabled"], yv = ["for"], bv = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], xv = ["for"], Sv = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], Cv = ["for"], wv = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], Tv = {
	key: 0,
	class: "muted"
}, Ev = { class: "row" }, Dv = ["disabled"], Ov = ["disabled"], kv = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, Av = { key: 0 }, jv = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, Mv = {
	key: 1,
	class: "muted"
}, Nv = { id: "contract-batch-import" }, Pv = ["disabled"], Fv = ["disabled"], Iv = { class: "row" }, Lv = ["disabled"], Rv = {
	key: 0,
	role: "alert",
	class: "warn"
}, zv = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, Bv = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, Vv = ["disabled"], Hv = /*#__PURE__*/ Fl({
	__name: "AdminSourceApproval",
	props: {
		article: Object,
		digest: {
			type: String,
			default: ""
		},
		version: {
			type: Number,
			default: 0
		}
	},
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Xc();
		Tr(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ L([]), u = /* @__PURE__ */ L(!1), d = /* @__PURE__ */ L(!1), f = /* @__PURE__ */ L(""), p = /* @__PURE__ */ L(!1), m = /* @__PURE__ */ L(!1), h = /* @__PURE__ */ L(""), g = /* @__PURE__ */ L(null), _ = /* @__PURE__ */ L(""), v = /* @__PURE__ */ L(""), y = /* @__PURE__ */ L(null), b = /* @__PURE__ */ L(""), x = /* @__PURE__ */ L({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ L(""), C = /* @__PURE__ */ L(!1), w = /* @__PURE__ */ L(""), T = /* @__PURE__ */ L(null), E = /* @__PURE__ */ L({}), D = /* @__PURE__ */ L([]), O = /* @__PURE__ */ L(!1), k = "", A = J(() => l.value.find((e) => e.digest === n.digest)), j = J(() => l.value.find((e) => e.digest === v.value) || A.value);
		function M(e) {
			return (e?.passages || []).map((e, t) => ({
				passage: t + 1,
				chapter: e.section || "",
				page: "",
				locator: ""
			}));
		}
		function ee() {
			let e = A.value?.declaration;
			if (e) {
				let t = Array.isArray(e.locations) ? e.locations : [];
				x.value = {
					source_type: e.source_type || "textbook",
					license_scope: e.license_scope || "",
					publication_allowed: e.publication_allowed !== !1,
					edition: e.edition || "",
					responsible: e.responsible || "",
					locations: t.length ? t.map((e, t) => ({
						...e,
						passage: Number(e.passage) || t + 1
					})) : M(n.article)
				};
			} else x.value = {
				source_type: "textbook",
				license_scope: "",
				publication_allowed: !0,
				edition: "",
				responsible: "",
				locations: M(n.article)
			};
			y.value = null, h.value = "", b.value = "", k = "";
		}
		Bn([() => n.digest, () => A.value?.digest], () => {
			s.cancel(), v.value = "", ee();
		}, { immediate: !0 }), Bn(x, () => {
			k && JSON.stringify(te()) !== k && (y.value = null);
		}, { deep: !0 });
		async function N(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await qc(() => $("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (Z(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function P(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await $("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!Z(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		Bn(j, (e) => {
			e ? P(e) : g.value = null;
		}, { immediate: !0 });
		function te() {
			try {
				JSON.stringify(x.value);
			} catch {}
			return {
				article: n.article,
				declaration: {
					source_type: x.value.source_type,
					license_scope: x.value.license_scope.trim(),
					publication_allowed: !!x.value.publication_allowed,
					edition: x.value.edition.trim(),
					responsible: x.value.responsible.trim(),
					locations: (x.value.locations || []).map((e, t) => ({
						passage: Number(e.passage) || t + 1,
						chapter: String(e.chapter || "").trim(),
						page: String(e.page || "").trim(),
						locator: String(e.locator || "").trim()
					}))
				}
			};
		}
		async function ne(e, t, n) {
			let r = s.start();
			try {
				return await $(t, n, void 0, { signal: r.signal });
			} finally {
				r.end();
			}
		}
		async function re() {
			if (m.value || !n.article?.source) return;
			m.value = !0, h.value = "";
			let e = te(), t = JSON.stringify(e);
			try {
				let n = await ne("preflight", "/api/admin/source-contracts/preflight", e);
				if (JSON.stringify(te()) !== t) {
					h.value = "表单已更改，请重新预检。";
					return;
				}
				y.value = n, k = t, al(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				Z(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
			} finally {
				m.value = !1;
			}
		}
		async function ie() {
			if (m.value || !n.article?.source) return;
			let e = n.article, t = n.digest;
			m.value = !0, h.value = "";
			try {
				let r = await ne("register", "/api/admin/source-contracts", te());
				if (n.article !== e || n.digest !== t) return;
				v.value = r.digest, al("来源契约已登记，等待审核"), await N();
			} catch (e) {
				Z(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function ae(e) {
			let t = j.value;
			if (m.value || !t) return;
			let n = t.source, r = t.digest;
			m.value = !0, h.value = "";
			try {
				if (await ne("review", "/api/admin/source-contracts/" + encodeURIComponent(n) + "/" + encodeURIComponent(r) + "/review", {
					decision: e,
					note: b.value
				}), j.value?.source !== n || j.value?.digest !== r) return;
				al(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await N();
			} catch (e) {
				Z(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function oe(e) {
			try {
				let t = await pg(e);
				if (t == null) return;
				S.value = t, w.value = "";
			} catch {
				w.value = "无法读取这个 JSON 文件。";
			}
		}
		async function se(e, t) {
			if (!e.length) {
				D.value = [];
				return;
			}
			let { meta: n, failed: r } = await fg(e, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
			t?.aborted || (E.value = {
				...E.value,
				...n
			}, D.value = r);
		}
		async function ce() {
			if (O.value || !D.value.length) return;
			O.value = !0;
			let e = c.start();
			try {
				await se([...D.value], e.signal);
			} finally {
				O.value = !1, e.end();
			}
		}
		async function le() {
			if (C.value) return;
			if (!S.value.trim()) {
				w.value = "请先粘贴或选择来源契约批次 JSON。";
				return;
			}
			let e;
			try {
				let t = JSON.parse(S.value);
				e = Array.isArray(t) ? t : t?.articles;
			} catch {
				w.value = "请检查批次 JSON 格式。";
				return;
			}
			if (!Array.isArray(e) || !e.length || e.length > 20) {
				w.value = "请提供 1 至 20 份文章的 JSON 数组。";
				return;
			}
			C.value = !0, w.value = "", T.value = null, E.value = {}, D.value = [];
			let t = c.start();
			try {
				let n = await $("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await se(n.created, t.signal), !t.current()))) return;
				al("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!Z(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return xr(() => N(!0)), (e, t) => (H(), U("section", k_, [W("div", A_, [t[13] ||= W("div", null, [W("h3", { id: "source-approval-title" }, "来源审批与批次导入"), W("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), W("button", {
			type: "button",
			onClick: t[0] ||= (e) => N(!0),
			disabled: d.value
		}, "刷新契约", 8, j_)]), d.value && !u.value ? (H(), U("p", M_, "正在读取来源契约…")) : f.value ? (H(), U("div", N_, [W("p", null, F(f.value), 1), W("button", {
			type: "button",
			onClick: t[1] ||= (e) => N(!0)
		}, "重试")])) : (H(), U(V, { key: 2 }, [
			W("div", P_, [W("div", null, [t[15] ||= W("h4", null, "契约列表", -1), W("div", F_, [(H(!0), U(V, null, B(l.value, (e) => (H(), U("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": j.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [W("span", null, [
				W("b", null, F(e.source), 1),
				t[14] ||= K(),
				W("small", null, F(e.digest.slice(0, 12)) + "…", 1)
			]), W("span", L_, F(R(_l)[e.review_status] || e.review_status), 1)], 8, I_))), 128)), l.value.length ? q("", !0) : (H(), U("small", R_, "暂无来源契约"))])]), W("div", null, [j.value ? (H(), U("div", z_, [
				W("div", B_, [W("h4", null, F(j.value.source) + " · " + F(j.value.digest.slice(0, 12)) + "…", 1), v.value ? (H(), U("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : q("", !0)]),
				W("p", V_, [
					t[16] ||= K(" 审核状态：", -1),
					W("span", H_, F(R(_l)[j.value.review_status] || j.value.review_status), 1),
					j.value.reviewer ? (H(), U("span", U_, " · 审核人 " + F(j.value.reviewer), 1)) : q("", !0)
				]),
				_.value ? (H(), U("p", W_, F(_.value), 1)) : q("", !0),
				g.value?.declaration ? (H(), U("p", G_, [
					K(" 授权范围：" + F(g.value.declaration.license_scope), 1),
					t[17] ||= W("br", null, null, -1),
					K("版次：" + F(g.value.declaration.edition) + " · 责任人：" + F(g.value.declaration.responsible), 1)
				])) : q("", !0),
				g.value?.review_log?.length ? (H(), U("div", K_, [t[18] ||= W("h5", null, "审批记录", -1), W("ul", q_, [(H(!0), U(V, null, B(g.value.review_log, (e) => (H(), U("li", { key: e.id }, [
					W("span", J_, F(R(_l)[e.decision] || e.decision), 1),
					W("small", null, F(e.reviewer) + " · " + F(e.at), 1),
					W("p", null, F(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (H(), U("p", Y_, "暂无审批记录")) : q("", !0),
				W("div", X_, [z(W("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[Y, b.value]]), W("div", Z_, [W("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => ae("approved")
				}, " 审核通过 ", 8, Q_), W("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => ae("rejected")
				}, " 退回契约 ", 8, $_)])])
			])) : (H(), U("p", ev, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= W("hr", null, null, -1),
			n.article?.source ? (H(), U(V, { key: 0 }, [
				W("div", tv, [W("h4", null, [
					K(" 当前修订 · " + F(n.article.source) + " ", 1),
					n.version ? (H(), U("small", nv, "v" + F(n.version), 1)) : q("", !0),
					A.value ? (H(), U("span", rv, F(R(_l)[A.value.review_status] || A.value.review_status), 1)) : (H(), U("span", iv, "未登记契约"))
				]), W("span", av, [t[19] ||= K("摘要 ", -1), W("code", ov, F(n.digest || "（保存后生成）"), 1)])]),
				A.value ? (H(), U("p", sv, [t[20] ||= K(" 这一内容摘要已有契约。 ", -1), W("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = A.value.digest
				}, "查看或审核")])) : q("", !0),
				W("form", {
					id: "contract-form",
					onSubmit: hs(re, ["prevent"])
				}, [
					W("div", cv, [
						W("label", lv, [t[22] ||= K(" 来源类型 ", -1), z(W("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [pa("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, uv), [[as, x.value.source_type]])]),
						W("label", dv, [t[23] ||= K(" 版次 ", -1), z(W("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, fv), [[Y, x.value.edition]])]),
						W("label", pv, [t[24] ||= K(" 来源责任人 ", -1), z(W("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, mv), [[Y, x.value.responsible]])]),
						W("label", hv, [z(W("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, gv), [[ns, x.value.publication_allowed]]), t[25] ||= K(" 允许公开发布 ", -1)])
					]),
					W("label", _v, [t[26] ||= K(" 授权范围 ", -1), z(W("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, vv), [[Y, x.value.license_scope]])]),
					W("fieldset", null, [
						t[27] ||= W("legend", null, "逐段出处", -1),
						t[28] ||= W("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(H(!0), U(V, null, B(x.value.locations, (e, t) => (H(), U("div", {
							key: t,
							class: "contract-location"
						}, [
							W("b", null, "第 " + F(t + 1) + " 段", 1),
							W("label", { for: "contract-chapter-" + t }, [K(" 第 " + F(t + 1) + " 段章节 ", 1), z(W("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, bv), [[Y, e.chapter]])], 8, yv),
							W("label", { for: "contract-page-" + t }, [K(" 第 " + F(t + 1) + " 段页码 ", 1), z(W("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, Sv), [[Y, e.page]])], 8, xv),
							W("label", { for: "contract-locator-" + t }, [K(" 第 " + F(t + 1) + " 段原文定位 ", 1), z(W("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, wv), [[Y, e.locator]])], 8, Cv)
						]))), 128)),
						x.value.locations.length ? q("", !0) : (H(), U("p", Tv, "该修订没有段落，无法登记逐段出处。"))
					]),
					W("div", Ev, [W("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, Dv), W("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: ie
					}, " 登记来源契约 ", 8, Ov)])
				], 32),
				y.value ? (H(), U("div", kv, [y.value.ready ? (H(), U("p", Av, [...t[29] ||= [W("b", null, "预检通过。", -1), K("可以登记来源契约；登记后仍需审核。", -1)]])) : (H(), U(V, { key: 1 }, [W("p", null, [W("b", null, "预检未通过（" + F(y.value.reasons.length) + " 项）", 1)]), W("ul", null, [(H(!0), U(V, null, B(y.value.reasons, (e) => (H(), U("li", { key: e }, [K(F(R(sg)(e)) + " ", 1), W("code", null, F(e), 1)]))), 128))])], 64))])) : q("", !0),
				h.value ? (H(), U("p", jv, F(h.value), 1)) : q("", !0)
			], 64)) : (H(), U("p", Mv, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= W("hr", null, null, -1),
			W("section", Nv, [
				t[30] ||= W("h4", null, "来源契约批次导入", -1),
				t[31] ||= W("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				W("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: oe
				}, null, 40, Pv),
				z(W("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, Fv), [[Y, S.value]]),
				W("div", Iv, [W("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: le
				}, F(C.value ? "正在导入…" : "导入来源契约批次"), 9, Lv)]),
				w.value ? (H(), U("p", Rv, F(w.value), 1)) : q("", !0),
				T.value ? (H(), U("div", zv, [G($g, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (H(), U("p", Bv, [K(" 有 " + F(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), W("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: O.value,
					onClick: ce
				}, F(O.value ? "正在重试…" : "重试读取来源信息"), 9, Vv)])) : q("", !0)])) : q("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]), Uv = { class: "admin-view" }, Wv = { class: "row" }, Gv = ["disabled"], Kv = ["disabled"], qv = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, Jv = ["disabled"], Yv = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Xv = { class: "stack" }, Zv = { class: "panel" }, Qv = { class: "list" }, $v = ["data-open", "onClick"], ey = { class: "tag" }, ty = { key: 0 }, ny = { class: "panel" }, ry = {
	id: "published-list",
	class: "list"
}, iy = ["data-open", "onClick"], ay = { key: 0 }, oy = {
	class: "panel",
	id: "archive"
}, sy = { class: "list" }, cy = ["data-open", "onClick"], ly = { key: 0 }, uy = { class: "stack" }, dy = {
	key: 0,
	class: "loading"
}, fy = { class: "spread" }, py = { class: "tag" }, my = { class: "row" }, hy = ["data-open", "onClick"], gy = { class: "twocol line" }, _y = { class: "muted" }, vy = { key: 1 }, yy = {
	key: 0,
	class: "muted"
}, by = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, xy = {
	key: 2,
	class: "muted"
}, Sy = {
	key: 3,
	class: "muted"
}, Cy = { class: "row" }, wy = ["disabled"], Ty = ["disabled"], Ey = { key: 5 }, Dy = { class: "tag" }, Oy = ["disabled"], ky = ["disabled"], Ay = ["disabled"], jy = {
	key: 9,
	class: "muted"
}, My = { class: "panel" }, Ny = { class: "list" }, Py = ["data-open", "onClick"], Fy = { key: 1 }, Iy = {
	key: 1,
	class: "panel line",
	role: "alert"
}, Ly = ["disabled"], Ry = {
	key: 2,
	class: "loading"
}, zy = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ L(!1), n = /* @__PURE__ */ L(""), r = /* @__PURE__ */ L(""), i = /* @__PURE__ */ L(!1), a = /* @__PURE__ */ L(""), o = /* @__PURE__ */ Yt(null), s = /* @__PURE__ */ Yt(null), c = /* @__PURE__ */ L(!1), l = /* @__PURE__ */ L(), u = /* @__PURE__ */ L(!0), d = /* @__PURE__ */ L(""), f = Xc(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = J(() => o.value?.sources.map((e) => ({
			...e,
			match: El(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = J(() => v.value.filter((e) => e.match.includes(El(r.value)))), b = J(() => s.value?.current), x = J(() => b.value?.state === "draft");
		Tr(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			Z(e) || (e.status === 401 && (o.value = null, s.value = null), ol(e));
		}
		async function C(e = !1) {
			let t = p.start();
			try {
				let [e, n, r, i] = await qc(() => Promise.all([
					$("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					$("/api/revisions?limit=200", void 0, void 0, { signal: t.signal }),
					$("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					$("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
				]), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				return t.current() ? (o.value = {
					sources: e,
					drafts: n,
					log: r,
					archive: i
				}, d.value = "", !0) : !1;
			} catch (e) {
				if (Z(e) || !t.current()) return !1;
				throw d.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (o.value = null, s.value = null), e;
			} finally {
				e && (u.value = !1), t.end();
			}
		}
		xr(async () => {
			try {
				await C(!0);
			} catch (e) {
				e.status === 401 && S(e);
			}
		});
		async function w() {
			u.value = !0, d.value = "";
			try {
				await C(!0);
			} catch (e) {
				e.status === 401 && S(e);
			} finally {
				u.value = !1;
			}
		}
		async function T() {
			if (!o.value) return;
			let e = m.start();
			try {
				if (!await C() || !e.current()) return;
				let t = s.value;
				if (!t?.id) return;
				let n = (t) => $(t, void 0, void 0, { signal: e.signal }), [r, o] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), c = o.find((e) => e.state === "published"), l = c?.id || null, u = l ? (await n("/api/revisions/" + l)).article : null;
				if (!e.current() || s.value !== t) return;
				i.value && l !== t.base && (a.value = c ? `当前发布版本已更新为 v${c.version}。未保存的编辑已保留；提交新草稿将基于 v${c.version} 保存，不会自动覆盖现行内容。` : "当前来源已没有发布版本。未保存的编辑已保留；仍可提交新草稿。"), s.value = {
					...t,
					current: r,
					history: o,
					live: u,
					base: l
				};
			} catch (t) {
				e.current() && S(t);
			} finally {
				e.end();
			}
		}
		async function E(e) {
			let t = Xc();
			g.add(t);
			let r = t.channel().start(), o = ++_;
			c.value = !0, s.value = null, n.value = "", i.value = !1, a.value = "";
			try {
				let t = e ? await $("/api/revisions/" + e, void 0, void 0, { signal: r.signal }) : null, n = t?.article || {
					source: "",
					title: "",
					publisher: "",
					url: "https://",
					entities: [{
						id: "",
						kind: "术语",
						name: "",
						aliases: []
					}],
					passages: [{
						section: "",
						excerpt: "",
						summary: "",
						terms: [],
						entities: [],
						relations: [],
						kind: "definition"
					}]
				}, i = e ? await $("/api/sources/" + n.source + "/history", void 0, void 0, { signal: r.signal }) : [], a = i.find((e) => e.state === "published")?.id || null, u = a ? (await $("/api/revisions/" + a, void 0, void 0, { signal: r.signal })).article : null;
				if (!r.current() || o !== _) return;
				s.value = {
					current: t,
					article: n,
					history: i,
					base: a,
					live: u,
					id: e,
					ticket: o
				}, c.value = !1, await bn(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || Z(e)) return;
				c.value = !1, S(e);
			} finally {
				r.end(), t.dispose(), g.delete(t);
			}
		}
		async function D(e, a) {
			if (t.value) return;
			let l = s.value;
			t.value = !0;
			let u = h.start();
			try {
				if (e === "sync") {
					if (await $("/api/admin/graph/sync", {}, void 0, { signal: u.signal }), !u.current()) return;
					await Al(), u.current() && al("已同步图谱");
					return;
				}
				if (e === "logout") {
					await ml(), _++;
					for (let e of g) e.dispose();
					g.clear(), p.cancel(), s.value = null, o.value = null, d.value = "", r.value = "", c.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && a.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await $("/api/revisions", {
						base_revision: l.base,
						article: a
					}, void 0, { signal: u.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await $("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				}, void 0, { signal: u.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (Q.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!lg(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (_l[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await $("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && (await Al(), await Pl({ force: !0 }).catch(() => {})), u.current() && al("操作已记录");
			} catch (e) {
				u.current() && !Z(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (H(), U("div", Uv, [o.value ? (H(), U(V, { key: 0 }, [
			f[22] ||= W("div", { class: "heading" }, [W("h1", null, "资料维护"), W("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			W("div", Wv, [
				W("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [G(R(yc), { size: 16 }), f[12] ||= K("新增资料", -1)]),
				W("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [G(R(bc), { size: 15 }), f[13] ||= K("同步 Neo4j", -1)], 8, Gv),
				W("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [G(R(dc), { size: 15 }), f[14] ||= K("退出登录 ", -1)], 8, Kv)
			]),
			d.value ? (H(), U("div", qv, [
				f[15] ||= W("b", null, "维护资料加载失败：", -1),
				K(F(d.value) + " ", 1),
				W("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, Jv)
			])) : q("", !0),
			G(O_, { onChanged: T }),
			W("div", Yv, [W("aside", Xv, [
				W("div", Zv, [f[16] ||= W("h3", null, "修订队列", -1), W("div", Qv, [(H(!0), U(V, null, B(o.value.drafts, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(F(e.source) + " v" + F(e.version) + " ", 1), W("span", ey, F(R(_l)[e.review] || e.review), 1)], 8, $v))), 128)), o.value.drafts.length ? q("", !0) : (H(), U("small", ty, "暂无草稿"))])]),
				W("div", ny, [
					f[17] ||= W("h3", null, "发布中的来源", -1),
					z(W("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[Y, r.value]]),
					W("div", ry, [(H(!0), U(V, null, B(y.value, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [K(F(e.source) + " ", 1), W("small", null, "v" + F(e.version) + " →", 1)], 8, iy))), 128)), y.value.length ? q("", !0) : (H(), U("small", ay, "暂无匹配来源"))])
				]),
				W("div", oy, [f[18] ||= W("h3", null, "已下架的来源", -1), W("div", sy, [(H(!0), U(V, null, B(o.value.archive, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(F(e.source) + " ", 1), W("small", null, "v" + F(e.version) + " →", 1)], 8, cy))), 128)), o.value.archive.length ? q("", !0) : (H(), U("small", ly, "暂无下架资料"))])])
			]), W("div", uy, [
				W("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (H(), U("p", dy, "正在读取所选版本…")) : s.value ? (H(), U(V, { key: 1 }, [
					W("div", fy, [W("h2", null, F(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), W("span", py, F(R(_l)[b.value?.state] || "待录入"), 1)]),
					W("div", my, [(H(!0), U(V, null, B(s.value.history, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + F(e.version) + " " + F(R(_l)[e.state]), 9, hy))), 128))]),
					W("div", gy, [(H(!0), U(V, null, B([s.value.live, b.value?.article], (e, t) => (H(), U("div", { key: t }, [W("h3", null, F(t ? "选定版本" : "当前发布内容"), 1), e ? (H(), U(V, { key: 0 }, [
						K(F(e.title) + " ", 1),
						W("p", _y, F(e.entities.length) + " 个实体，" + F(e.passages.length) + " 个段落，" + F(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(H(!0), U(V, null, B(e.passages, (e) => (H(), U("p", { key: e.section }, F(e.summary), 1))), 128))
					], 64)) : (H(), U("p", vy, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (H(), U("p", yy, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : q("", !0),
					(H(), aa(Fg, {
						key: s.value.ticket,
						article: s.value.article,
						existing: !!s.value.id,
						inert: t.value,
						onDirty: f[4] ||= (e) => i.value = !0,
						onSave: f[5] ||= (e) => D("save", e)
					}, null, 8, [
						"article",
						"existing",
						"inert"
					])),
					a.value ? (H(), U("p", by, F(a.value), 1)) : q("", !0),
					i.value ? (H(), U("p", xy, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (H(), U("p", Sy, "审核与发布仅针对已保存的 v" + F(b.value.version) + "。", 1)) : q("", !0),
					x.value && !b.value.review ? (H(), U(V, { key: 4 }, [z(W("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[Y, n.value]]), W("div", Cy, [W("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, wy), W("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, Ty)])], 64)) : q("", !0),
					b.value?.review ? (H(), U("p", Ey, [W("span", Dy, F(R(_l)[b.value.review.decision]), 1), K("　" + F(b.value.review.note), 1)])) : q("", !0),
					x.value && b.value.review?.decision === "approved" ? (H(), U("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, Oy)) : q("", !0),
					b.value?.state === "published" ? (H(), U("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, ky)) : q("", !0),
					R(Q)?.role === "admin" && R(lg)(b.value?.state) ? (H(), U("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, Ay)) : q("", !0),
					R(lg)(b.value?.state) ? (H(), U("p", jy, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : q("", !0)
				], 64)) : (H(), U(V, { key: 2 }, [f[19] ||= W("h2", null, "选择要维护的版本", -1), f[20] ||= W("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				G(Hv, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				W("section", My, [f[21] ||= W("h3", null, "最近操作", -1), W("div", Ny, [(H(!0), U(V, null, B(o.value.log, (e, t) => (H(), U("div", {
					class: "spread",
					key: t
				}, [W("small", null, F(e.at) + " UTC　" + F(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (H(), U("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, F(e.action) + " · " + F(e.target.slice(0, 8)), 9, Py)) : (H(), U("span", Fy, F(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (H(), U("div", Iy, [
			f[23] ||= W("h2", null, "维护资料加载失败", -1),
			W("p", null, F(d.value), 1),
			W("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, F(u.value ? "正在重试…" : "重试"), 9, Ly)
		])) : (H(), U("div", Ry, "正在加载维护资料…"))]));
	}
}, By = { class: "board stack" }, Vy = { class: "heading spread" }, Hy = { class: "row" }, Uy = ["disabled"], Wy = ["disabled"], Gy = ["disabled"], Ky = {
	key: 0,
	class: "panel error"
}, qy = {
	key: 1,
	class: "loading"
}, Jy = {
	class: "cards",
	"aria-label": "核心指标"
}, Yy = { class: "metric" }, Xy = { key: 0 }, Zy = { key: 1 }, Qy = { class: "metric" }, $y = { class: "metric" }, eb = { class: "metric" }, tb = { class: "metric accent" }, nb = { class: "metric" }, rb = { class: "panel" }, ib = { class: "spread section-head" }, ab = { class: "muted" }, ob = { class: "split sections" }, sb = { class: "chips" }, cb = { key: 0 }, lb = { class: "chips" }, ub = { key: 0 }, db = { class: "chips" }, fb = { class: "chips" }, pb = { key: 0 }, mb = { class: "chips" }, hb = { class: "chip" }, gb = { class: "table-wrap" }, _b = { class: "table" }, vb = { class: "num" }, yb = { class: "num" }, bb = { class: "num" }, xb = { class: "link-cell" }, Sb = ["href"], Cb = { key: 0 }, wb = { class: "chips" }, Tb = {
	key: 1,
	class: "empty"
}, Eb = { class: "panel" }, Db = { class: "spread section-head" }, Ob = { class: "tag" }, kb = {
	key: 0,
	class: "table-wrap"
}, Ab = { class: "table" }, jb = { class: "code" }, Mb = { class: "num" }, Nb = { class: "num" }, Pb = { class: "num" }, Fb = {
	key: 1,
	class: "empty"
}, Ib = {
	key: 2,
	class: "empty"
}, Lb = { class: "panel" }, Rb = { class: "spread section-head" }, zb = {
	key: 0,
	class: "tag"
}, Bb = {
	key: 1,
	class: "tag warn"
}, Vb = { class: "muted" }, Hb = { class: "chips spec" }, Ub = { class: "chip" }, Wb = { class: "chip" }, Gb = { class: "chip" }, Kb = { class: "chip" }, qb = { class: "chip" }, Jb = { class: "chip" }, Yb = { class: "table-wrap" }, Xb = { class: "table" }, Zb = { class: "code" }, Qb = { class: "bar-cell" }, $b = ["value", "aria-label"], ex = { class: "num" }, tx = { class: "num" }, nx = { class: "num" }, rx = { class: "num" }, ix = { class: "failures" }, ax = {
	key: 0,
	class: "muted"
}, ox = { key: 0 }, sx = { key: 1 }, cx = {
	key: 1,
	class: "empty"
}, lx = { class: "split sections" }, ux = { class: "panel" }, dx = { class: "spread section-head" }, fx = {
	key: 0,
	class: "table-wrap"
}, px = { class: "table compact" }, mx = { class: "num" }, hx = { class: "num" }, gx = { class: "num" }, _x = {
	key: 1,
	class: "empty"
}, vx = { class: "panel" }, yx = {
	key: 0,
	class: "history"
}, bx = {
	key: 1,
	class: "empty"
}, xx = { class: "privacy" }, Sx = /*#__PURE__*/ Fl({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ L(null), n = /* @__PURE__ */ L(!1), r = /* @__PURE__ */ L(""), i = J(() => t.value?.online || {}), a = J(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), o = J(() => a.value.latest), s = J(() => t.value?.offline?.scores?.scores || []), c = J(() => t.value?.offline?.scores?.status || "disabled"), l = J(() => {
			if (!o.value?.arms) return [];
			let e = Object.entries(o.value.arms), t = Math.max(...e.map(([, e]) => e.summary.complete));
			return e.map(([e, n]) => ({
				key: e,
				label: n.label,
				mode: n.mode,
				semantic: n.semantic,
				detail: n.detail,
				summary: n.summary,
				best: t > 0 && n.summary.complete === t,
				failed: (n.questions || []).filter((e) => !e.complete)
			}));
		}), u = J(() => l.value.find((e) => e.best) || l.value[0]), d = J(() => {
			let e = {
				screen: 0,
				plan: 1,
				prepare: 2,
				retrieve: 3,
				retry: 4,
				collect: 5,
				assemble: 6
			};
			return [...i.value.nodes || []].sort((t, n) => (e[t.name] ?? 99) - (e[n.name] ?? 99));
		}), f = {
			rag: "BM25 RAG",
			sag: "Neo4j SAG",
			hybrid: "RAG + 图谱",
			auto: "自动选路",
			unknown: "未记录"
		}, p = {
			trained: "本地训练模型",
			local: "本地规则",
			jev: "JEV",
			manual: "手动指定",
			none: "未记录"
		}, m = {
			not_used: "未启用向量",
			ready: "索引就绪",
			partial: "索引不完整",
			not_indexed: "索引未建立",
			unavailable: "向量不可用",
			disabled: "向量未配置",
			empty: "向量无结果",
			unknown: "未记录"
		}, h = {
			ok: "正常",
			error: "错误",
			unknown: "未记录"
		}, g = {
			extract: "抽取式",
			extract_verified_summary: "抽取摘要（已核验）",
			ollama: "Ollama",
			lora: "LoRA",
			lora_verified: "LoRA（已核验）",
			lingshu: "Lingshu",
			lingshu_verified: "Lingshu（已核验）",
			none: "未生成",
			unknown: "未记录"
		}, _ = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", v = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), y = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", b = (e) => _l[e] || e || "未知", x = (e) => f[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未使用", w = (e) => g[e] || e || "未记录", T = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, E = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", D = J(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
			let [n, r] = e.split(":");
			return {
				key: e,
				title: ({
					material_status: "图像材料",
					answer_status: "图像回答"
				}[n] || n) + " · " + ({
					observed: "正常",
					fallback: "回退",
					verified: "已核验"
				}[r] || r),
				count: t
			};
		})), O = (e) => {
			let t = Object.values(e.arms || {}).map((e) => e.summary.complete_rate);
			return t.length ? Math.max(...t) : null;
		};
		async function k() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await $("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, ol(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function A(e) {
			try {
				e === "csv" ? await Tl("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await Tl("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				ol(e);
			}
		}
		return xr(k), (e, f) => (H(), U("div", By, [
			W("div", Vy, [W("div", null, [W("h1", null, [G(R(nc), { size: 28 }), f[2] ||= K("评测看板", -1)]), f[3] ||= W("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), W("div", Hy, [
				W("button", {
					type: "button",
					disabled: n.value,
					onClick: k
				}, [G(R(bc), {
					size: 15,
					class: de({ spin: n.value })
				}, null, 8, ["class"]), f[4] ||= K("刷新 ", -1)], 8, Uy),
				W("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[0] ||= (e) => A("json")
				}, [G(R(Zs), { size: 15 }), f[5] ||= K("导出 JSON ", -1)], 8, Wy),
				W("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[1] ||= (e) => A("csv")
				}, [G(R(Zs), { size: 15 }), f[6] ||= K("导出 CSV ", -1)], 8, Gy)
			])]),
			r.value ? (H(), U("div", Ky, [
				G(R(Fc), { size: 18 }),
				W("span", null, F(r.value), 1),
				W("button", {
					type: "button",
					onClick: k
				}, "重试")
			])) : q("", !0),
			n.value && !t.value ? (H(), U("div", qy, "正在汇总评测记录…")) : t.value ? (H(), U(V, { key: 2 }, [
				W("section", Jy, [
					W("div", Yy, [
						f[7] ||= W("span", null, "在线问答", -1),
						W("b", null, F(i.value.available ? v(i.value.total) : "—"), 1),
						i.value.available ? (H(), U("small", Xy, "已隔离 " + F(v(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (H(), U("small", Zy, "Langfuse：" + F(i.value.status), 1))
					]),
					W("div", Qy, [
						f[8] ||= W("span", null, "回答完成率", -1),
						W("b", null, F(i.value.available ? _(i.value.answer_rate) : "—"), 1),
						W("small", null, F(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					W("div", $y, [
						f[9] ||= W("span", null, "端到端 P95", -1),
						W("b", null, F(i.value.available ? y(i.value.latency?.p95) : "—"), 1),
						W("small", null, F(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					W("div", eb, [
						f[10] ||= W("span", null, "节点调用", -1),
						W("b", null, F(i.value.available ? v(i.value.nodes_total) : "—"), 1),
						W("small", null, F(i.value.available ? v(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					W("div", tb, [
						f[11] ||= W("span", null, "独立多跳最佳完整率", -1),
						W("b", null, F(o.value ? _(u.value?.summary?.complete_rate) : "—"), 1),
						W("small", null, F(o.value ? u.value?.label : "尚未生成正式报告"), 1)
					]),
					W("div", nb, [
						f[12] ||= W("span", null, "独立题集", -1),
						W("b", null, F(o.value ? v(o.value.dataset.question_count) : "—"), 1),
						W("small", null, F(o.value ? o.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				W("section", rb, [W("div", ib, [f[13] ||= W("div", null, [W("h2", null, "在线运行"), W("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), W("span", { class: de(["tag", { warn: !i.value.available }]) }, F(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (H(), U(V, { key: 0 }, [
					W("p", ab, " 抽样 " + F(v(i.value.sampled)) + " 条根记录，排除合成评测 " + F(v(i.value.synthetic_excluded)) + " 条；当前统计 " + F(v(i.value.total)) + " 条，其中升级前或无来源标记 " + F(v(i.value.unmarked)) + " 条。" + F(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					W("div", ob, [
						W("div", null, [f[14] ||= W("h3", null, "回答状态", -1), W("div", sb, [(H(!0), U(V, null, B(i.value.status_counts, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(F(b(t)) + " ", 1), W("b", null, F(v(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? q("", !0) : (H(), U("small", cb, "暂无问答"))])]),
						W("div", null, [f[15] ||= W("h3", null, "检索路径", -1), W("div", lb, [(H(!0), U(V, null, B(i.value.routes, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(F(x(t)) + " ", 1), W("b", null, F(v(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? q("", !0) : (H(), U("small", ub, "暂无路径"))])]),
						W("div", null, [f[16] ||= W("h3", null, "选路来源", -1), W("div", db, [(H(!0), U(V, null, B(i.value.decisions, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(F(S(t)) + " ", 1), W("b", null, F(v(e)), 1)]))), 128))])]),
						W("div", null, [f[17] ||= W("h3", null, "生成器", -1), W("div", fb, [(H(!0), U(V, null, B(i.value.generators, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(F(w(t)) + " ", 1), W("b", null, F(v(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? q("", !0) : (H(), U("small", pb, "暂无记录"))])]),
						W("div", null, [f[19] ||= W("h3", null, "降级与回退", -1), W("div", mb, [
							(H(!0), U(V, null, B(i.value.vectors, (e, t) => (H(), U("span", {
								key: t,
								class: "chip"
							}, [K(F(C(t)) + " ", 1), W("b", null, F(v(e)), 1)]))), 128)),
							W("span", hb, [f[18] ||= K("换路/回退 ", -1), W("b", null, F(v(i.value.fallback)), 1)]),
							(H(!0), U(V, null, B(D.value, (e) => (H(), U("span", {
								key: e.key,
								class: "chip"
							}, [K(F(e.title) + " ", 1), W("b", null, F(v(e.count)), 1)]))), 128))
						])])
					]),
					f[23] ||= W("div", { class: "subhead" }, [W("h3", null, "最近问答"), W("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					W("div", gb, [W("table", _b, [f[21] ||= W("thead", null, [W("tr", null, [
						W("th", null, "时间"),
						W("th", null, "追踪"),
						W("th", null, "状态"),
						W("th", null, "路径"),
						W("th", { class: "num" }, "耗时"),
						W("th", { class: "num" }, "引用"),
						W("th", { class: "num" }, "节点"),
						W("th")
					])], -1), W("tbody", null, [(H(!0), U(V, null, B(i.value.recent, (e) => (H(), U("tr", { key: e.trace_id }, [
						W("td", null, F(T(e.started_at)), 1),
						W("td", null, [W("code", null, F(e.trace_id.slice(0, 8)), 1)]),
						W("td", null, F(b(e.status)), 1),
						W("td", null, F(e.selected.map(x).join(" · ") || "—"), 1),
						W("td", vb, F(y(e.elapsed_ms)), 1),
						W("td", yb, F(v(e.citations)), 1),
						W("td", bb, F(v(e.nodes)), 1),
						W("td", xb, [E(e.trace_id) ? (H(), U("a", {
							key: 0,
							href: E(e.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [G(R(Qs), { size: 14 })], 8, Sb)) : q("", !0)])
					]))), 128)), i.value.recent.length ? q("", !0) : (H(), U("tr", Cb, [...f[20] ||= [W("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (H(), U(V, { key: 0 }, [f[22] ||= W("div", { class: "subhead" }, [W("h3", null, "最近未完成"), W("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), W("div", wb, [(H(!0), U(V, null, B(i.value.failed, (e) => (H(), U("span", {
						key: e.trace_id,
						class: "chip"
					}, [W("code", null, F(e.trace_id.slice(0, 8)), 1), K(" · " + F(b(e.status)), 1)]))), 128))])], 64)) : q("", !0)
				], 64)) : (H(), U("p", Tb, " 未连接到本机 Langfuse（" + F(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				W("section", Eb, [W("div", Db, [f[24] ||= W("div", null, [W("h2", null, "LangGraph 节点耗时"), W("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), W("span", Ob, F(v(d.value.length)) + " 类节点", 1)]), d.value.length ? (H(), U("div", kb, [W("table", Ab, [f[25] ||= W("thead", null, [W("tr", null, [
					W("th", null, "节点"),
					W("th", { class: "num" }, "调用"),
					W("th", { class: "num" }, "平均"),
					W("th", { class: "num" }, "P95"),
					W("th", null, "状态")
				])], -1), W("tbody", null, [(H(!0), U(V, null, B(d.value, (e) => (H(), U("tr", { key: e.name }, [
					W("td", null, [W("b", null, F(e.label), 1), W("small", jb, F(e.name), 1)]),
					W("td", Mb, F(v(e.count)), 1),
					W("td", Nb, F(y(e.avg)), 1),
					W("td", Pb, F(y(e.p95)), 1),
					W("td", null, [(H(!0), U(V, null, B(e.status, (e, t) => (H(), U("span", {
						key: t,
						class: de(["chip", { warn: t === "error" }])
					}, [K(F(h[t] || b(t)) + " ", 1), W("b", null, F(v(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (H(), U("p", Fb, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (H(), U("p", Ib, "Langfuse 未连接，节点统计暂不可用。"))]),
				W("section", Lb, [W("div", Rb, [f[26] ||= W("div", null, [W("h2", null, "独立多跳对照"), W("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), o.value ? (H(), U("span", zb, F(o.value.dataset.label), 1)) : (H(), U("span", Bb, "暂无报告"))]), o.value ? (H(), U(V, { key: 0 }, [
					W("p", Vb, [
						f[27] ||= K(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						W("code", null, F(o.value.dataset.digest.slice(0, 16)) + "…", 1),
						f[28] ||= K("。 ", -1)
					]),
					W("div", Hb, [
						W("span", Ub, [f[29] ||= K("题目 ", -1), W("b", null, F(o.value.dataset.question_count), 1)]),
						W("span", Wb, [f[30] ||= K("轮次 ", -1), W("b", null, F(o.value.rounds), 1)]),
						W("span", Gb, [f[31] ||= K("候选上限 ", -1), W("b", null, F(o.value.settings.candidate_limit), 1)]),
						W("span", Kb, [f[32] ||= K("引用上限 ", -1), W("b", null, F(o.value.settings.limit), 1)]),
						W("span", qb, [f[33] ||= K("生成器 ", -1), W("b", null, F(o.value.settings.generator), 1)]),
						W("span", Jb, [f[34] ||= K("重排 ", -1), W("b", null, F(o.value.settings.scorer === "rules" ? "未启用" : o.value.settings.scorer), 1)])
					]),
					W("div", Yb, [W("table", Xb, [f[35] ||= W("thead", null, [W("tr", null, [
						W("th", null, "检索方案"),
						W("th", null, "两跳完整"),
						W("th", null, "三跳完整"),
						W("th", null, "整体完整率"),
						W("th", { class: "num" }, "证据覆盖"),
						W("th", { class: "num" }, "引用精确"),
						W("th", { class: "num" }, "P50"),
						W("th", { class: "num" }, "P95")
					])], -1), W("tbody", null, [(H(!0), U(V, null, B(l.value, (e) => (H(), U("tr", {
						key: e.key,
						class: de({ best: e.best })
					}, [
						W("td", null, [W("b", null, F(e.label), 1), W("small", Zb, F(e.mode) + F(e.semantic ? " + vector" : ""), 1)]),
						W("td", null, F(e.summary.by_hops[2].complete) + "/" + F(e.summary.by_hops[2].total), 1),
						W("td", null, F(e.summary.by_hops[3].complete) + "/" + F(e.summary.by_hops[3].total), 1),
						W("td", Qb, [W("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, $b), W("b", null, F(_(e.summary.complete_rate)), 1)]),
						W("td", ex, F(_(e.summary.evidence_recall)), 1),
						W("td", tx, F(_(e.summary.citation_precision)), 1),
						W("td", nx, F(y(e.summary.request_ms?.p50)), 1),
						W("td", rx, F(y(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					f[36] ||= W("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					W("details", ix, [W("summary", null, "未答全明细（" + F(o.value.missing.length) + " 条）", 1), (H(!0), U(V, null, B(l.value, (e) => (H(), U("div", {
						key: e.key,
						class: "failure-group"
					}, [
						W("h4", null, [K(F(e.label) + " ", 1), W("small", null, F(e.failed.length) + " / " + F(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? q("", !0) : (H(), U("p", ax, "全部答全。")),
						(H(!0), U(V, null, B(e.failed, (e) => (H(), U("p", {
							key: e.id,
							class: "failure"
						}, [
							W("b", null, F(e.id), 1),
							K(" · " + F(b(e.status)) + " · " + F(e.question) + " ", 1),
							e.missing.length ? (H(), U("small", ox, "缺失：" + F(e.missing.join("、")), 1)) : q("", !0),
							e.extra.length ? (H(), U("small", sx, "额外：" + F(e.extra.join("、")), 1)) : q("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (H(), U("p", cx, [...f[37] ||= [
					K(" 尚未生成独立多跳评测报告。运行 ", -1),
					W("code", null, "python -m benchmarks.independent_eval", -1),
					K(" 后刷新。 ", -1)
				]]))]),
				W("div", lx, [W("section", ux, [W("div", dx, [f[38] ||= W("div", null, [W("h2", null, "Langfuse 离线评分"), W("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), W("span", { class: de(["tag", { warn: c.value !== "configured" }]) }, F(c.value), 3)]), s.value.length ? (H(), U("div", fx, [W("table", px, [f[39] ||= W("thead", null, [W("tr", null, [
					W("th", null, "评分"),
					W("th", null, "组"),
					W("th", { class: "num" }, "数量"),
					W("th", { class: "num" }, "均值"),
					W("th", { class: "num" }, "P95")
				])], -1), W("tbody", null, [(H(!0), U(V, null, B(s.value, (e) => (H(), U("tr", { key: e.name }, [
					W("td", null, [W("code", null, F(e.name), 1)]),
					W("td", null, F(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					W("td", mx, F(v(e.n)), 1),
					W("td", hx, F(v(e.avg)), 1),
					W("td", gx, F(v(e.p95)), 1)
				]))), 128))])])])) : (H(), U("p", _x, "暂无离线评分，或 Langfuse 未连接。"))]), W("section", vx, [f[40] ||= W("div", { class: "spread section-head" }, [W("div", null, [W("h2", null, "评测历史"), W("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (H(), U("div", yx, [(H(!0), U(V, null, B(a.value.history, (e) => (H(), U("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					W("time", null, F(T(e.generated_at)), 1),
					W("strong", null, F(e.dataset.label), 1),
					W("small", null, F(e.rounds) + " 轮 · 最佳 " + F(_(O(e))), 1)
				]))), 128))])) : (H(), U("p", bx, "暂无历史记录。"))])]),
				W("p", xx, F(t.value.privacy), 1)
			], 64)) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-2bc7586c"]]), Cx = {
	key: 0,
	class: "personal stack"
}, wx = { class: "profile-head" }, Tx = { class: "avatar" }, Ex = { class: "who" }, Dx = { class: "row" }, Ox = ["disabled"], kx = { class: "personal-grid" }, Ax = { class: "stack" }, jx = { class: "spread" }, Mx = { class: "muted" }, Nx = ["disabled"], Px = {
	key: 0,
	class: "panel"
}, Fx = { class: "spread" }, Ix = { href: "#history" }, Lx = ["href"], Rx = {
	key: 0,
	class: "muted"
}, zx = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, Bx = {
	key: 0,
	role: "alert"
}, Vx = ["disabled"], Hx = {
	__name: "Profile",
	setup(e) {
		let t = Q.value, n = /* @__PURE__ */ L(t.nickname), r = /* @__PURE__ */ L(""), i = /* @__PURE__ */ L(""), a = /* @__PURE__ */ L(""), o = /* @__PURE__ */ L(null), s = /* @__PURE__ */ L(!1), c = /* @__PURE__ */ L("");
		xr(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				ol(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await ml();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						Q.value?.username === t.username && (Q.value = e, n.value = e.nickname, al("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), fl(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, ol(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => R(Q) ? (H(), U("div", Cx, [W("div", wx, [
			W("div", Tx, F(Array.from(R(Q).nickname)[0]), 1),
			W("div", Ex, [W("h1", null, F(R(Q).nickname), 1), W("div", Dx, [W("span", null, [G(R(Dc), { size: 14 }), K(" " + F(R(Q).role === "user" ? "普通用户" : "管理员"), 1)]), W("small", null, "@" + F(R(Q).username), 1)])]),
			W("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [G(R(dc), { size: 16 }), t[7] ||= K("退出登录", -1)], 8, Ox)
		]), W("div", kx, [W("div", Ax, [W("form", {
			class: "panel",
			onSubmit: t[2] ||= hs((e) => l("nickname"), ["prevent"])
		}, [
			W("h2", null, [G(R(Lc)), t[8] ||= K("个人资料", -1)]),
			W("label", null, [t[9] ||= K("昵称", -1), z(W("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[Y, n.value]])]),
			W("div", jx, [W("small", Mx, F(R(Q).created_at ? "加入于 " + (/* @__PURE__ */ new Date(R(Q).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), W("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === R(Q).nickname
			}, "保存昵称", 8, Nx)])
		], 32), R(Q).role === "user" ? (H(), U("section", Px, [W("div", Fx, [W("h2", null, [G(R(xc)), t[10] ||= K("最近问答", -1)]), W("a", Ix, "全部记录 " + F(o.value?.total) + " →", 1)]), o.value ? (H(), U(V, { key: 0 }, [(H(!0), U(V, null, B(o.value.items, (e) => (H(), U("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [W("span", null, F(e.question), 1), G(R(Ps), { size: 16 })], 8, Lx))), 128)), o.value.total ? q("", !0) : (H(), U("p", Rx, [...t[11] ||= [K("还没有保存过问答。", -1), W("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : q("", !0)])) : (H(), U("a", zx, [t[12] ||= K("进入资料维护", -1), G(R(Ps))]))]), W("form", {
			class: "panel",
			onSubmit: t[6] ||= hs((e) => l("password"), ["prevent"])
		}, [
			W("h2", null, [G(R(ac)), t[13] ||= K("修改密码", -1)]),
			W("label", null, [t[14] ||= K("当前密码", -1), z(W("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, r.value]])]),
			W("label", null, [t[15] ||= K("新密码", -1), z(W("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, i.value]])]),
			W("label", null, [t[16] ||= K("确认新密码", -1), z(W("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, a.value]])]),
			t[17] ||= W("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (H(), U("p", Bx, F(c.value), 1)) : q("", !0),
			W("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, Vx)
		], 32)])])) : q("", !0);
	}
}, Ux = {
	key: 0,
	class: "personal stack"
}, Wx = { class: "spread" }, Gx = ["disabled"], Kx = { class: "records-grid" }, qx = { class: "panel" }, Jx = {
	"aria-label": "搜索",
	class: "primary"
}, Yx = { class: "spread record-count" }, Xx = { class: "record-list" }, Zx = [
	"aria-pressed",
	"disabled",
	"onClick"
], Qx = {
	key: 0,
	class: "spread pager"
}, $x = ["disabled"], eS = ["disabled"], tS = {
	class: "panel record-detail",
	"aria-live": "polite"
}, nS = {
	key: 0,
	role: "alert"
}, rS = { class: "spread" }, iS = { class: "tag" }, aS = { key: 0 }, oS = {
	key: 1,
	class: "turn-links"
}, sS = ["href"], cS = ["onClick", "href"], lS = {
	key: 2,
	class: "follow-options"
}, uS = ["onClick", "disabled"], dS = { class: "tag" }, fS = { key: 0 }, pS = ["disabled", "data-ref"], mS = { key: 0 }, hS = { class: "spread" }, gS = ["disabled"], _S = ["disabled"], vS = {
	key: 2,
	class: "muted"
}, yS = {
	key: 3,
	class: "empty"
}, bS = 8, xS = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ L(""), r = /* @__PURE__ */ L([]), i = /* @__PURE__ */ L(0), a = /* @__PURE__ */ L(0), o = /* @__PURE__ */ L(null), s = /* @__PURE__ */ L(null), c = /* @__PURE__ */ L(!1), l = /* @__PURE__ */ L(!1), u = /* @__PURE__ */ L(!1), d = /* @__PURE__ */ L(""), f = Xc(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
		function v() {
			return !f.disposed && t.route?.page === "history" && location.hash.split("/")[0] === "#history";
		}
		function y(e) {
			return v() ? (location.hash !== e && history.replaceState(history.state, "", e), !0) : !1;
		}
		function b() {
			g.cancel(), u.value = !1;
		}
		let x = (e) => ({
			auto: "智能检索",
			compare: "两路对照",
			compare3: "三路对照",
			hybrid: "组合检索",
			mixed: "混合检索"
		})[e] || e.toUpperCase(), S = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString("zh-CN", {
			hour12: !1,
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			year: "numeric"
		});
		async function C(e) {
			b();
			let t = m.start();
			if (o.value = Number(e) || null, s.value = null, d.value = "", !e) t.current() && y("#history"), t.end();
			else try {
				let n = await qc(() => $("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !Z(e) && (d.value = e.message);
			} finally {
				t.end();
			}
		}
		let w = 0, T = null;
		async function E(e = 0, t = null) {
			w = e, T = t ?? null, b();
			let n = p.start();
			m.cancel(), c.value = !0, d.value = "", s.value = null, o.value = null;
			try {
				let o = await qc(() => $("/api/history?" + new URLSearchParams({
					offset: e,
					limit: bS,
					q: _
				}), void 0, void 0, { signal: n.signal }), {
					attempts: 2,
					signal: n.signal,
					base: 300
				});
				if (!n.current()) return;
				if (e && !o.items.length && o.total) return E(0);
				r.value = o.items, i.value = o.total, a.value = e, await C(t || r.value[0]?.id);
			} catch (e) {
				n.current() && !Z(e) && (d.value = e.message);
			} finally {
				n.current() && (c.value = !1), n.end();
			}
		}
		function D() {
			return E(w, T);
		}
		function O() {
			_ = n.value.trim(), E();
		}
		async function k(e) {
			let t = s.value?.id;
			if (l.value || !t && !e || !confirm(e ? "清空此账号的所有问答记录？包括未显示的记录，操作无法撤销。" : "删除当前问答记录？操作无法撤销。")) return;
			l.value = !0, b();
			let r = h.start();
			try {
				if (await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: r.signal }), !r.current() || !v()) return;
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && al(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !Z(e) && ol(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function A(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			ul.value = {
				parent: {
					id: t,
					question: n,
					topics: r
				},
				topic: e
			}, location.hash = "ask";
		}
		async function j() {
			if (l.value || u.value) return;
			let e = s.value;
			if (!e) return;
			let t = e.context_entity;
			if (t && !rl.value.has(t)) {
				u.value = !0;
				try {
					await Pl().catch(() => {});
				} finally {
					u.value = !1;
				}
				if (s.value !== e) return;
			}
			let n = t && rl.value.has(t) ? {
				parent: null,
				topic: t
			} : null, r = g.start();
			u.value = !0;
			try {
				if (!t && e.parent) {
					let { id: t, question: i, topics: a } = await $("/api/history/" + e.parent.id, void 0, void 0, { signal: r.signal });
					if (!r.current() || s.value !== e || !v()) return;
					n = {
						parent: {
							id: t,
							question: i,
							topics: a
						},
						topic: ""
					};
				}
				if (!r.current() || s.value !== e || !v()) return;
				ul.value = n, ll.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !Z(e) && ol(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return xr(() => {
			Pl().catch(() => {}), E(0, t.route.id);
		}), Tr(() => f.dispose()), (e, t) => R(Q)?.role === "user" ? (H(), U("div", Ux, [W("div", Wx, [t[7] ||= W("div", null, [W("h1", null, "历史问答"), W("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), W("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => k(!0)
		}, [G(R(Pc), { size: 16 }), t[6] ||= K("清空全部 ", -1)], 8, Gx)]), W("div", Kx, [W("section", qx, [
			W("form", {
				class: "record-search",
				onSubmit: hs(O, ["prevent"])
			}, [z(W("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: O
			}, null, 544), [[Y, n.value]]), W("button", Jx, [G(R(Tc), { size: 18 })])], 32),
			W("div", Yx, [W("h3", null, [G(R(xc), { size: 16 }), t[8] ||= K("我的提问", -1)]), W("small", null, "共 " + F(i.value) + " 条", 1)]),
			W("div", Xx, [(H(!0), U(V, null, B(r.value, (e) => (H(), U("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [W("span", null, F(e.parent_id ? "↳ " : "") + F(e.question), 1), W("small", null, F(S(e.created_at)) + " · " + F(x(e.mode)), 1)], 8, Zx))), 128))]),
			i.value > bS ? (H(), U("div", Qx, [
				W("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - bS)
				}, "上一页", 8, $x),
				W("small", null, F(1 + a.value / bS) + " / " + F(Math.ceil(i.value / bS)), 1),
				W("button", {
					disabled: a.value + bS >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + bS)
				}, " 下一页 ", 8, eS)
			])) : q("", !0)
		]), W("section", tS, [d.value ? (H(), U("div", nS, [W("p", null, F(d.value), 1), W("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (H(), U(V, { key: 1 }, [
			W("div", rS, [W("span", iS, F(x(s.value.mode)), 1), W("small", null, F(S(s.value.created_at)), 1)]),
			W("h2", null, F(s.value.question), 1),
			s.value.context_entity ? (H(), U("small", aS, "关联术语 · " + F(R(il)(s.value.context_entity)), 1)) : q("", !0),
			s.value.parent || s.value.children.length ? (H(), U("div", oS, [s.value.parent ? (H(), U("a", {
				key: 0,
				onClick: t[4] ||= hs((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + F(s.value.parent.question), 9, sS)) : q("", !0), (H(!0), U(V, null, B(s.value.children, (e) => (H(), U("a", {
				onClick: hs((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + F(e.question), 9, cS))), 128))])) : q("", !0),
			s.value.topics.length ? (H(), U("div", lS, [t[9] ||= W("small", null, "接着问", -1), (H(!0), U(V, null, B(s.value.topics, (e) => (H(), U("button", {
				key: e.id,
				onClick: (t) => A(e.id),
				disabled: l.value
			}, [K(F(e.name) + " ", 1), G(R(Fs), { size: 14 })], 8, uS))), 128))])) : q("", !0),
			(H(!0), U(V, null, B(s.value.responses, (e, t) => (H(), U("article", { key: t }, [W("h3", null, [
				G(R(pc), { size: 17 }),
				K(F(x(e.method)), 1),
				W("span", dS, F(R(_l)[e.status] || e.status), 1)
			]), (H(!0), U(V, null, B(e.parts, (t, n) => (H(), U("div", { key: n }, [
				e.parts.length > 1 ? (H(), U("strong", fS, F(n + 1) + ". " + F(t.question), 1)) : q("", !0),
				W("p", null, F(t.answer), 1),
				(H(!0), U(V, null, B(t.sources, (e) => (H(), U("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [K(F(e.title) + " · 第 " + F(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (H(), aa(R(Fs), {
					key: 1,
					size: 13
				})) : (H(), U("span", mS, " · 原版本已失效"))], 8, pS))), 128))
			]))), 128))]))), 128)),
			W("div", hS, [W("button", {
				class: "primary",
				onClick: j,
				disabled: l.value || u.value
			}, [G(R(Sc), { size: 15 }), t[10] ||= K("重新提问", -1)], 8, gS), W("button", {
				onClick: t[5] ||= (e) => k(!1),
				disabled: l.value
			}, [G(R(Pc), { size: 15 }), t[11] ||= K("删除记录", -1)], 8, _S)])
		], 64)) : c.value || o.value ? (H(), U("p", vS, "正在读取记录…")) : (H(), U("div", yS, [
			G(R(xc), { size: 42 }),
			W("h2", null, F(R(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= W("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : q("", !0);
	}
}, SS = {
	key: 0,
	class: "loading"
}, CS = ["inert"], wS = ["href"], TS = { "aria-label": "主导航" }, ES = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], DS = { class: "side-bottom" }, OS = {
	key: 0,
	class: "db-widget"
}, kS = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, AS = { class: "surface" }, jS = { class: "bar" }, MS = ["aria-expanded"], NS = { class: "crumb" }, PS = { class: "bar-actions" }, FS = ["href", "title"], IS = ["title"], LS = ["aria-label", "title"], RS = { id: "main" }, zS = {
	key: 0,
	class: "panel"
}, BS = {
	key: 1,
	class: "loading"
}, VS = { class: "disclaimer" }, HS = { id: "inside" }, US = { class: "muted" }, WS = { class: "tag" }, GS = { class: "muted" }, KS = {
	key: 0,
	class: "muted"
}, qS = { class: "muted" }, JS = { class: "row" }, YS = ["href"], XS = ["href"], ZS = {
	key: 2,
	class: "muted"
}, QS = { key: 2 }, $S = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
ys(/* @__PURE__ */ Fl({
	__name: "App",
	setup(e) {
		let t = J(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					pc
				],
				[
					"wiki",
					"术语百科",
					Rs
				],
				[
					"books",
					"教材库",
					oc
				],
				[
					"network",
					"知识图谱",
					Rc
				],
				[
					"ecg",
					"心电样例",
					Ns
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Hs
			], ...Q.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				nc
			], [
				"admin",
				"资料维护",
				Ec
			]] : []]],
			["我的空间", Q.value ? [...Q.value.role === "user" ? [[
				"history",
				"历史问答",
				xc
			]] : [], [
				"profile",
				"个人中心",
				Lc
			]] : [[
				"login",
				"登录 / 注册",
				uc
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ L(location.hash), i = J(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = Q.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: Q.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !Q.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: Ep,
			wiki: sm,
			books: Jm,
			ecg: Ch,
			network: ng,
			admin: zy,
			"admin-eval": Sx,
			profile: Hx,
			history: xS,
			eval: Eh
		};
		function o(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let s = J(() => i.value.page === "login"), c = J(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), l = /* @__PURE__ */ L(""), u = null, d = J(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), f = J(() => d.value[1].find(([e]) => e === i.value.page)[1]), p = /* @__PURE__ */ L(!1), m = window.matchMedia("(max-width: 860px)"), h = /* @__PURE__ */ L(m.matches), g = /* @__PURE__ */ L(!1), _ = /* @__PURE__ */ L(!1);
		function v() {
			h.value = m.matches, _.value = !1;
		}
		let y = /* @__PURE__ */ L(localStorage.getItem("heartqa.motion") === "off");
		Bn(y, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let b = /* @__PURE__ */ L(localStorage.getItem("heartqa.theme") === "night");
		Bn(b, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let x = /* @__PURE__ */ L(!1), S = /* @__PURE__ */ L(""), C = /* @__PURE__ */ L(), w = /* @__PURE__ */ Yt(null), T = /* @__PURE__ */ L(""), E = /* @__PURE__ */ L(!1), D = J(() => Uu(w.value?.url)), O = J(() => Wu(w.value?.reading_url)), k = J(() => !!w.value?.url && !D.value || !!w.value?.reading_url && !O.value), A = Xc(), j = A.channel(), M = 0;
		async function ee(e) {
			let t = j.start(), n = ++M;
			if (w.value = null, T.value = "", E.value = !e, C.value.open || C.value.showModal(), !e) t.end();
			else try {
				let r = await $("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === M && C.value?.open && (w.value = r);
			} catch (e) {
				t.current() && n === M && C.value?.open && !Z(e) && (T.value = e.message);
			}
		}
		function N() {
			M++, j.cancel();
		}
		function P(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && ee(t);
		}
		async function te() {
			S.value = "";
			try {
				await Al(), x.value = !0;
			} catch (e) {
				S.value = e.message;
			}
		}
		function ne() {
			_.value = !1, M++, C.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), x.value && Al().catch(ol);
		}
		function re(e) {
			e.key === "Escape" && (_.value = !1);
		}
		return Bn(f, (e) => document.title = e + " · 心知", { immediate: !0 }), xr(() => {
			window.addEventListener("hashchange", ne), window.addEventListener("keydown", re), m.addEventListener("change", v), u = Bu(), pl().catch(ol).finally(() => {
				p.value = !0, te();
			});
		}), Tr(() => {
			A.dispose(), window.removeEventListener("hashchange", ne), window.removeEventListener("keydown", re), m.removeEventListener("change", v), u?.();
		}), (e, u) => (H(), U(V, null, [G(Lu, {
			dark: b.value,
			quiet: y.value,
			mode: c.value,
			onRenderer: u[0] ||= (e) => l.value = e
		}, null, 8, [
			"dark",
			"quiet",
			"mode"
		]), p.value ? s.value ? (H(), aa(Du, {
			key: 1,
			quiet: y.value,
			dark: b.value,
			onTheme: u[1] ||= (e) => b.value = !b.value
		}, null, 8, ["quiet", "dark"])) : (H(), U("div", {
			key: 2,
			class: de(["shell", {
				collapsed: g.value && !h.value,
				drawer: _.value
			}]),
			onClick: P
		}, [
			_.value ? (H(), U("div", {
				key: 0,
				class: "veil",
				onClick: u[2] ||= (e) => _.value = !1
			})) : q("", !0),
			W("aside", {
				class: "side",
				id: "sidebar",
				inert: h.value && !_.value
			}, [
				W("a", {
					class: "wordmark",
					href: o("ask"),
					onClick: u[3] ||= (e) => _.value = !1
				}, [G(zl), u[11] ||= W("span", null, [K("心知 "), W("em", null, "HeartQA")], -1)], 8, wS),
				W("nav", TS, [(H(!0), U(V, null, B(t.value, ([e, t]) => (H(), U("section", { key: e }, [W("h3", null, F(e), 1), (H(!0), U(V, null, B(t, ([e, t, n]) => (H(), U("a", {
					key: e,
					href: o(e),
					onClick: u[4] ||= (e) => _.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(H(), aa(Mr(n), { size: 20 })), W("span", null, F(t), 1)], 8, ES))), 128))]))), 128))]),
				W("div", DS, [R(Zc).inventory ? (H(), U("section", OS, [W("h3", null, [G(R(Xs), { size: 16 }), u[12] ||= K("本地知识库", -1)]), (H(!0), U(V, null, B([
					["知识实体", R(Zc).inventory.entities],
					["图谱关系", R(Zc).inventory.relations],
					["证据段落", R(Zc).inventory.passages]
				], ([e, t]) => (H(), U("p", { key: e }, [W("span", null, F(e), 1), W("b", null, F(t.toLocaleString("en-US")), 1)]))), 128))])) : q("", !0), W("a", kS, [
					G(R(Ls), { size: 18 }),
					u[13] ||= W("span", null, "接口文档", -1),
					G(R(Fs), { size: 15 })
				])])
			], 8, CS),
			W("div", AS, [
				W("header", jS, [
					W("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": h.value ? _.value : !g.value,
						onClick: u[5] ||= (e) => h.value ? _.value = !_.value : g.value = !g.value
					}, [G(R(hc), { size: 19 })], 8, MS),
					W("div", NS, [
						W("span", null, F(d.value[0]), 1),
						G(R(Ks), { size: 15 }),
						W("strong", null, F(f.value), 1)
					]),
					W("div", PS, [
						W("a", {
							class: "account-link",
							href: o(R(Q) ? "profile" : "login"),
							title: R(Q)?.username || "登录 / 注册"
						}, [G(R(Lc), { size: 16 }), W("span", null, F(R(Q)?.nickname || "登录"), 1)], 8, FS),
						l.value && l.value !== "css" ? (H(), U("span", {
							key: 0,
							class: "gpu-pill",
							title: "液态玻璃着色器后端：" + l.value.toUpperCase()
						}, [u[14] ||= W("i", null, null, -1), K(F(y.value ? "静谧" : l.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, IS)) : q("", !0),
						W("span", { class: de(["online", { offline: R(Zc).neo4j !== "ready" }]) }, [u[15] ||= W("i", null, null, -1), K(F(R(Zc).neo4j === "ready" ? "图谱在线" : x.value ? "文档模式" : "连接中"), 1)], 2),
						W("button", {
							class: "plain",
							onClick: u[6] ||= (e) => b.value = !b.value,
							"aria-label": b.value ? "浅色模式" : "深色模式",
							title: b.value ? "浅色模式" : "深色模式"
						}, [(H(), aa(Mr(b.value ? R(Nc) : R(mc)), { size: 19 }))], 8, LS),
						W("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: u[7] ||= (e) => ee()
						}, [G(R(Js), { size: 20 })])
					])
				]),
				W("main", RS, [!x.value && S.value ? (H(), U("section", zS, [W("p", null, F(S.value), 1), W("button", { onClick: te }, "重新连接")])) : x.value ? q("", !0) : (H(), U("div", BS, [G(R(Ns), { class: "breath" }), u[16] ||= K(" 正在连接本地知识库…", -1)])), G(no, {
					name: "page",
					mode: "out-in"
				}, {
					default: Pn(() => [x.value ? (H(), aa(Mr(a[i.value.page]), {
						key: R(n) || r.value,
						route: i.value
					}, null, 8, ["route"])) : q("", !0)]),
					_: 1
				})]),
				W("footer", VS, [
					G(R(Dc), { size: 15 }),
					u[17] ||= K("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					u[18] ||= W("a", {
						href: "https://obophenotype.github.io/human-phenotype-ontology/",
						target: "_blank",
						rel: "noopener"
					}, "HPO 2026-12-09 ↗", -1)
				])
			]),
			W("dialog", {
				id: "details",
				ref_key: "dialog",
				ref: C,
				onClose: N,
				onClick: u[10] ||= hs((e) => C.value.close(), ["self"])
			}, [W("div", HS, [W("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: u[8] ||= (e) => C.value.close()
			}, [G(R(zc), { size: 20 })]), E.value ? (H(), U(V, { key: 0 }, [
				u[20] ||= W("h2", null, "使用心知", -1),
				W("label", null, [z(W("input", {
					type: "checkbox",
					"onUpdate:modelValue": u[9] ||= (e) => y.value = e
				}, null, 512), [[ns, y.value]]), u[19] ||= K(" 减少动画效果", -1)]),
				u[21] ||= W("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				u[22] ||= W("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				u[23] ||= W("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				W("p", US, " 本机已发布 " + F(R(Zc).published_sources) + " 条来源记录，包含 " + F(R(Zc).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : w.value ? (H(), U(V, { key: 1 }, [
				W("span", WS, F(w.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				W("h2", null, F(w.value.title), 1),
				W("p", GS, F(w.value.publisher) + " / " + F(w.value.section), 1),
				u[26] ||= W("h3", { class: "line" }, "知识摘要", -1),
				W("p", null, F(w.value.summary), 1),
				u[27] ||= W("h3", null, "原文短摘", -1),
				W("blockquote", null, F(w.value.excerpt), 1),
				w.value.source.startsWith("hpo_") ? (H(), U("p", KS, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : q("", !0),
				W("p", qS, [
					K(" 资料版本 v" + F(w.value.version) + " · 第 " + F(w.value.id.split(".").pop()) + " 段", 1),
					u[24] ||= W("br", null, null, -1),
					K("版本编号　" + F(w.value.revision), 1)
				]),
				W("div", JS, [
					O.value ? (H(), U("a", {
						key: 0,
						class: "btn",
						href: O.value
					}, "对照教材原段", 8, YS)) : q("", !0),
					D.value ? (H(), U("a", {
						key: 1,
						class: "primary btn",
						target: "_blank",
						rel: "noreferrer",
						href: D.value
					}, [u[25] ||= K("访问来源网站 ", -1), G(R(Qs), { size: 15 })], 8, XS)) : q("", !0),
					k.value ? (H(), U("span", ZS, "来源链接不符合 HTTPS 安全规则，未显示。")) : q("", !0)
				])
			], 64)) : (H(), U("p", QS, F(T.value || "正在回读当前发布版本…"), 1))])], 544),
			G(no, { name: "page" }, {
				default: Pn(() => [R(nl) ? (H(), U("div", $S, F(R(nl)), 1)) : q("", !0)]),
				_: 1
			})
		], 2)) : (H(), U("div", SS, "正在连接心知…"))], 64));
	}
}, [["__scopeId", "data-v-9c704bb8"]])).mount("#app");
