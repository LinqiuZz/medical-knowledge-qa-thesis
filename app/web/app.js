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
}, O = /-\w/g, k = /* @__PURE__ */ D((e) => e.replace(O, (e) => e.slice(1).toUpperCase())), ee = /\B([A-Z])/g, te = /* @__PURE__ */ D((e) => e.replace(ee, "-$1").toLowerCase()), ne = /* @__PURE__ */ D((e) => e.charAt(0).toUpperCase() + e.slice(1)), re = /* @__PURE__ */ D((e) => e ? `on${ne(e)}` : ""), A = (e, t) => !Object.is(e, t), j = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, ie = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ae = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, oe = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, se, ce = () => se ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function le(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? pe(r) : le(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var ue = /;(?![^(]*\))/g, de = /:([^]+)/, fe = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function pe(e) {
	let t = {};
	return e.replace(fe, (e) => e.startsWith("/*") ? "" : e).split(ue).forEach((e) => {
		if (e) {
			let n = e.split(de);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function me(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = me(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var he = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function ge(e) {
	return !!e || e === "";
}
function _e(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = xe(e[i], t[i], n);
	return r;
}
function ve(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && xe(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function ye(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? ve(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !xe(e[r], t[r], n)) return !1;
	}
	return Ce(e) === Ce(t);
}
function be(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function xe(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? be(e, t, n, _e) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : be(e, t, n, ye) : String(e) === String(t))));
}
function Se(e, t) {
	return e.findIndex((e) => xe(e, t));
}
function Ce(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var we = (e) => !!(e && e.__v_isRef === !0), M = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? we(e) ? M(e.value) : JSON.stringify(e, Te, 2) : String(e), Te = (e, t) => we(t) ? Te(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Ee(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Ee(e)) } : _(t) ? Ee(t) : v(t) && !d(t) && !C(t) ? String(t) : t, Ee = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, De, Oe = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && De && (De.active ? (this.parent = De, this.index = (De.scopes || (De.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = De;
			try {
				return De = this, e();
			} finally {
				De = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = De, De = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (De === this) De = this.prevScope;
			else {
				let e = De;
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
function ke() {
	return De;
}
var N, Ae = /* @__PURE__ */ new WeakSet(), je = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, De && (De.active ? De.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Ae.has(this) && (Ae.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Fe(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Je(this), Re(this);
		let e = N, t = We;
		N = this, We = !0;
		try {
			return this.fn();
		} finally {
			ze(this), N = e, We = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) He(e);
			this.deps = this.depsTail = void 0, Je(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Ae.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Be(this) && this.run();
	}
	get dirty() {
		return Be(this);
	}
}, Me = 0, Ne, Pe;
function Fe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Pe, Pe = e) : (e.next = Ne, Ne = e);
}
function Ie() {
	Me++;
}
function Le() {
	if (--Me > 0) return;
	if (Pe) {
		let e = Pe;
		for (Pe = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Ne;) {
		let t = Ne;
		for (Ne = void 0; t;) {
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
function Re(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function ze(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), He(r), Ue(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Be(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Ve(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Ve(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ye) || (e.globalVersion = Ye, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Be(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = N, r = We;
	N = e, We = !0;
	try {
		Re(e);
		let n = e.fn(e._value);
		(t.version === 0 || A(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		N = n, We = r, ze(e), e.flags &= -3;
	}
}
function He(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) He(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ue(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var We = !0, Ge = [];
function Ke() {
	Ge.push(We), We = !1;
}
function qe() {
	let e = Ge.pop();
	We = e === void 0 || e;
}
function Je(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = N;
		N = void 0;
		try {
			t();
		} finally {
			N = e;
		}
	}
}
var Ye = 0, Xe = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Ze = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!N || !We || N === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== N) t = this.activeLink = new Xe(N, this), N.deps ? (t.prevDep = N.depsTail, N.depsTail.nextDep = t, N.depsTail = t) : N.deps = N.depsTail = t, Qe(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = N.depsTail, t.nextDep = void 0, N.depsTail.nextDep = t, N.depsTail = t, N.deps === t && (N.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ye++, this.notify(e);
	}
	notify(e) {
		Ie();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Le();
		}
	}
};
function Qe(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Qe(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var $e = /* @__PURE__ */ new WeakMap(), et = /* @__PURE__ */ Symbol(""), tt = /* @__PURE__ */ Symbol(""), nt = /* @__PURE__ */ Symbol("");
function rt(e, t, n) {
	if (We && N) {
		let t = $e.get(e);
		t || $e.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Ze()), r.map = t, r.key = n), r.track();
	}
}
function it(e, t, n, r, i, a) {
	let o = $e.get(e);
	if (!o) {
		Ye++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ie(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === nt || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(nt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(et)), f(e) && s(o.get(tt)));
				break;
			case "delete":
				i || (s(o.get(et)), f(e) && s(o.get(tt)));
				break;
			case "set": f(e) && s(o.get(et));
		}
	}
	Le();
}
function at(e) {
	let t = /* @__PURE__ */ P(e);
	return t === e || (rt(t, "iterate", nt), /* @__PURE__ */ Gt(e)) ? t : /* @__PURE__ */ Wt(e) ? /* @__PURE__ */ Ut(e) ? t.map((e) => Yt(Jt(e))) : t.map(Yt) : t.map(Jt);
}
function ot(e) {
	return rt(e = /* @__PURE__ */ P(e), "iterate", nt), e;
}
function st(e, t) {
	return /* @__PURE__ */ Wt(e) ? Yt(/* @__PURE__ */ Ut(e) ? Jt(t) : t) : Jt(t);
}
var ct = {
	__proto__: null,
	[Symbol.iterator]() {
		return lt(this, Symbol.iterator, (e) => st(this, e));
	},
	concat(...e) {
		return at(this).concat(...e.map((e) => d(e) ? at(e) : e));
	},
	entries() {
		return lt(this, "entries", (e) => (e[1] = st(this, e[1]), e));
	},
	every(e, t) {
		return ft(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return ft(this, "filter", e, t, (e) => e.map((e) => st(this, e)), arguments);
	},
	find(e, t) {
		return ft(this, "find", e, t, (e) => st(this, e), arguments);
	},
	findIndex(e, t) {
		return ft(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return ft(this, "findLast", e, t, (e) => st(this, e), arguments);
	},
	findLastIndex(e, t) {
		return ft(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return ft(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return mt(this, "includes", e);
	},
	indexOf(...e) {
		return mt(this, "indexOf", e);
	},
	join(e) {
		return at(this).join(e);
	},
	lastIndexOf(...e) {
		return mt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return ft(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return ht(this, "pop");
	},
	push(...e) {
		return ht(this, "push", e);
	},
	reduce(e, ...t) {
		return pt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return pt(this, "reduceRight", e, t);
	},
	shift() {
		return ht(this, "shift");
	},
	some(e, t) {
		return ft(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return ht(this, "splice", e);
	},
	toReversed() {
		return at(this).toReversed();
	},
	toSorted(e) {
		return at(this).toSorted(e);
	},
	toSpliced(...e) {
		return at(this).toSpliced(...e);
	},
	unshift(...e) {
		return ht(this, "unshift", e);
	},
	values() {
		return lt(this, "values", (e) => st(this, e));
	}
};
function lt(e, t, n) {
	let r = ot(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Gt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => ut(a.next(), n), i !== dt[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => ut(a._next(), n);
	}
	return a;
}
function ut(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var dt = Array.prototype;
function ft(e, t, n, r, i, a) {
	let o = ot(e), s = o !== e && !/* @__PURE__ */ Gt(e), c = o[t];
	if (c !== dt[t]) {
		let t = c.apply(e, a);
		return s ? Jt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, st(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function pt(e, t, n, r) {
	let i = ot(e), a = i !== e && !/* @__PURE__ */ Gt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = st(e, t)), n.call(this, t, st(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? st(e, c) : c;
}
function mt(e, t, n) {
	let r = /* @__PURE__ */ P(e);
	rt(r, "iterate", nt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Kt(n[0]) ? (n[0] = /* @__PURE__ */ P(n[0]), r[t](...n)) : i;
}
function ht(e, t, n = []) {
	Ke(), Ie();
	let r = (/* @__PURE__ */ P(e))[t].apply(e, n);
	return Le(), qe(), r;
}
var gt = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), _t = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function vt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ P(this);
	return rt(t, "has", e), t.hasOwnProperty(e);
}
var yt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Lt : It : i ? Ft : Pt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = ct[t])) return e;
			if (t === "hasOwnProperty") return vt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Xt(e) ? e : n);
		if ((_(t) ? _t.has(t) : gt(t)) || (r || rt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Xt(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Vt(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Vt(o) : /* @__PURE__ */ zt(o) : o;
	}
}, bt = class extends yt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Wt(i);
			if (!/* @__PURE__ */ Gt(n) && !/* @__PURE__ */ Wt(n) && (i = /* @__PURE__ */ P(i), n = /* @__PURE__ */ P(n)), !a && /* @__PURE__ */ Xt(i) && !/* @__PURE__ */ Xt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Xt(e) ? e : r);
		return e === /* @__PURE__ */ P(r) && s && (o ? A(n, i) && it(e, "set", t, n, i) : it(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && it(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && _t.has(t) || rt(e, "has", t), n;
	}
	ownKeys(e) {
		return rt(e, "iterate", d(e) ? "length" : et), Reflect.ownKeys(e);
	}
}, xt = class extends yt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, St = /* @__PURE__ */ new bt(), Ct = /* @__PURE__ */ new xt(), wt = /* @__PURE__ */ new bt(!0), Tt = (e) => e, Et = (e) => Reflect.getPrototypeOf(e);
function Dt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ P(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Tt : t ? Yt : Jt;
		return !t && rt(a, "iterate", l ? tt : et), s(Object.create(u), { next() {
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
function Ot(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function kt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ P(r), a = /* @__PURE__ */ P(n);
			e || (A(n, a) && rt(i, "get", n), rt(i, "get", a));
			let { has: o } = Et(i), s = t ? Tt : e ? Yt : Jt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && rt(/* @__PURE__ */ P(t), "iterate", et), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ P(n), i = /* @__PURE__ */ P(t);
			return e || (A(t, i) && rt(r, "has", t), rt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ P(a), s = t ? Tt : e ? Yt : Jt;
			return !e && rt(o, "iterate", et), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: Ot("add"),
		set: Ot("set"),
		delete: Ot("delete"),
		clear: Ot("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ P(this), r = Et(n), i = /* @__PURE__ */ P(e), a = !t && !/* @__PURE__ */ Gt(e) && !/* @__PURE__ */ Wt(e) ? i : e;
			return r.has.call(n, a) || A(e, a) && r.has.call(n, e) || A(i, a) && r.has.call(n, i) || (n.add(a), it(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Gt(n) || /* @__PURE__ */ Wt(n) || (n = /* @__PURE__ */ P(n));
			let r = /* @__PURE__ */ P(this), { has: i, get: a } = Et(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ P(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? A(n, s) && it(r, "set", e, n, s) : it(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ P(this), { has: n, get: r } = Et(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ P(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && it(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ P(this), t = e.size !== 0, n = e.clear();
			return t && it(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Dt(r, e, t);
	}), n;
}
function At(e, t) {
	let n = kt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var jt = { get: /* @__PURE__ */ At(!1, !1) }, Mt = { get: /* @__PURE__ */ At(!1, !0) }, Nt = { get: /* @__PURE__ */ At(!0, !1) }, Pt = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap(), It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap();
function Rt(e) {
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
function zt(e) {
	return /* @__PURE__ */ Wt(e) ? e : Ht(e, !1, St, jt, Pt);
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
	return Ht(e, !1, wt, Mt, Ft);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Ht(e, !0, Ct, Nt, It);
}
function Ht(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Rt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return /* @__PURE__ */ Wt(e) ? /* @__PURE__ */ Ut(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ P(t) : e;
}
function qt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && ie(e, "__v_skip", !0), e;
}
var Jt = (e) => v(e) ? /* @__PURE__ */ zt(e) : e, Yt = (e) => v(e) ? /* @__PURE__ */ Vt(e) : e;
// @__NO_SIDE_EFFECTS__
function Xt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return Qt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Zt(e) {
	return Qt(e, !0);
}
function Qt(e, t) {
	return /* @__PURE__ */ Xt(e) ? e : new $t(e, t);
}
var $t = class {
	constructor(e, t) {
		this.dep = new Ze(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ P(e), this._value = t ? e : Jt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Gt(e) || /* @__PURE__ */ Wt(e);
		e = n ? e : /* @__PURE__ */ P(e), A(e, t) && (this._rawValue = e, this._value = n ? e : Jt(e), this.dep.trigger());
	}
};
function I(e) {
	return /* @__PURE__ */ Xt(e) ? e.value : e;
}
var en = {
	get: (e, t, n) => t === "__v_raw" ? e : I(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Xt(i) && !/* @__PURE__ */ Xt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function tn(e) {
	return /* @__PURE__ */ Ut(e) ? e : new Proxy(e, en);
}
var nn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Ze(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ye - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && N !== this) return Fe(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Ve(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function rn(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new nn(r, i, n);
}
var an = {}, on = /* @__PURE__ */ new WeakMap(), sn = void 0;
function cn(e, t = !1, n = sn) {
	if (n) {
		let t = on.get(n);
		t || on.set(n, t = []), t.push(e);
	}
}
function ln(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ Gt(e) || o === !1 || o === 0 ? un(e, 1) : un(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ Xt(e) ? (g = () => e.value, y = /* @__PURE__ */ Gt(e)) : /* @__PURE__ */ Ut(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Ut(e) || /* @__PURE__ */ Gt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ Xt(e)) return e.value;
		if (/* @__PURE__ */ Ut(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Ke();
			try {
				_();
			} finally {
				qe();
			}
		}
		let t = sn;
		sn = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			sn = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? Infinity : o;
		g = () => un(e(), t);
	}
	let x = ke(), S = () => {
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
	let C = b ? Array(e.length).fill(an) : an, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => A(e, C[t])) : A(t, C))) {
					let e = sn;
					Ke();
					try {
						_ && _(), sn = m;
						let e = [
							t,
							C === an ? void 0 : b && C[0] === an ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						sn = e, qe();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new je(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => cn(e, !1, m), _ = m.onStop = () => {
		let e = on.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			on.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function un(e, t = Infinity, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Xt(e)) un(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) un(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		un(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) un(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && un(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function dn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		pn(e, t, n);
	}
}
function fn(e, t, n, r) {
	if (h(e)) {
		let i = dn(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			pn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(fn(e[a], t, n, r));
		return i;
	}
}
function pn(e, n, r, i = !0, a = !1) {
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
			Ke(), dn(s, null, 10, [
				e,
				i,
				o
			]), qe();
			return;
		}
	}
	mn(e, r, o, i, c);
}
function mn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var hn = [], gn = -1, _n = [], vn = null, yn = 0, bn = /* @__PURE__ */ Promise.resolve(), xn = null;
function Sn(e) {
	let t = xn || bn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Cn(e) {
	let t = gn + 1, n = hn.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = hn[r], a = jn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function wn(e) {
	if (!(e.flags & 1)) {
		let t = jn(e), n = hn[hn.length - 1];
		!n || !(e.flags & 2) && t >= jn(n) ? hn.push(e) : hn.splice(Cn(t), 0, e), e.flags |= 1, Tn();
	}
}
function Tn() {
	xn ||= bn.then(Mn);
}
function En(e) {
	if (!d(e)) vn && e.id === -1 ? vn.splice(yn + 1, 0, e) : e.flags & 1 || (_n.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) _n.push(e[t]);
	Tn();
}
function Dn(e, t, n, r = gn + 1) {
	for (; r < hn.length; r++) {
		let n = hn[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			hn.splice(r, 1), r = e ? r - 1 : gn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function On(e, t, n = 0) {
	if (_n.length) {
		let e = _n, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < _n.length; i++) {
				let a = _n[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? _n[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => jn(e) - jn(t));
		if (_n.length = r, vn) {
			for (let e = 0; e < i.length; e++) vn.push(i[e]);
			return;
		}
		for (vn = i, yn = 0; yn < vn.length; yn++) {
			let e = vn[yn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		vn = null, yn = 0;
	}
}
var kn = !1;
function An(e, t) {
	if (kn) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(_n);
	e(), kn = !0;
	try {
		Dn(void 0, t), On(void 0, n, t);
	} finally {
		kn = !1;
	}
}
var jn = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function Mn(e) {
	try {
		for (gn = 0; gn < hn.length; gn++) {
			let e = hn[gn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), dn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; gn < hn.length; gn++) {
			let e = hn[gn];
			e && (e.flags &= -2);
		}
		gn = -1, hn.length = 0, On(e), xn = null, (hn.length || _n.length) && Mn(e);
	}
}
var Nn = null, Pn = null;
function Fn(e) {
	let t = Nn;
	return Nn = e, Pn = e && e.type.__scopeId || null, t;
}
function In(e, t = Nn, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && aa(-1);
		let i = Fn(t), a = ta.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = ta.length; e > a; e--) ra();
			Fn(i), r._d && aa(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function L(e, n) {
	if (Nn === null) return e;
	let r = za(Nn), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && un(o), i.push({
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
function Ln(e, t, n, r) {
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
		u && (Ke(), fn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), qe());
	}
}
function Rn(e, t) {
	if (wa) {
		let n = wa.provides, r = wa.parent && wa.parent.provides;
		r === n && (n = wa.provides = Object.create(r)), n[e] = t;
	}
}
function zn(e, t, n = !1) {
	let r = Ta();
	if (r || oi) {
		let i = oi ? oi._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var Bn = /* @__PURE__ */ Symbol.for("v-scx"), Vn = () => zn(Bn);
function Hn(e, t, n) {
	return Un(e, t, n);
}
function Un(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (ja) {
		if (c === "sync") {
			let e = Vn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = wa;
	u.call = (e, t, n) => fn(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, Ri(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : wn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = ln(e, n, u);
	return ja && (f ? f.push(h) : d && h()), h;
}
function Wn(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Gn(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = Oa(this), s = Un(i, a.bind(r), n);
	return o(), s;
}
function Gn(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Kn = /* @__PURE__ */ Symbol("_vte"), qn = (e) => e.__isTeleport, Jn = /* @__PURE__ */ Symbol("_leaveCb"), Yn = /* @__PURE__ */ Symbol("_enterCb");
function Xn() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Cr(() => {
		e.isMounted = !0;
	}), Er(() => {
		e.isUnmounting = !0;
	}), e;
}
var Zn = [Function, Array], Qn = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: Zn,
	onEnter: Zn,
	onAfterEnter: Zn,
	onEnterCancelled: Zn,
	onBeforeLeave: Zn,
	onLeave: Zn,
	onAfterLeave: Zn,
	onLeaveCancelled: Zn,
	onBeforeAppear: Zn,
	onAppear: Zn,
	onAfterAppear: Zn,
	onAppearCancelled: Zn
}, $n = {
	name: "BaseTransition",
	props: Qn,
	setup(e, { slots: t }) {
		let n = Ta(), r = Xn();
		return () => {
			let i = t.default && sr(t.default(), !0), a = i && i.length ? er(i) : n.subTree ? K() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ P(e), { mode: s } = o;
			if (r.isLeaving) return ir(a);
			let c = ar(a);
			if (!c) return ir(a);
			let l = rr(c, o, r, n);
			c.type !== $i && or(c, l);
			let u = n.subTree && ar(n.subTree);
			if (u && u.type !== $i && !ca(u, c) && cr(n.subTree)) {
				let e = rr(u, o, r, n);
				if (or(u, e), s === "out-in" && c.type !== $i) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, wn(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, ir(a);
				s === "in-out" && c.type !== $i ? e.delayLeave = (e, t, n) => {
					let i = nr(r, u);
					i[String(u.key)] = u, e[Jn] = () => {
						t(), e[Jn] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function er(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== $i) {
			t = n;
			break;
		}
	}
	return t;
}
var tr = $n;
function nr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function rr(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = nr(n, e), S = (e, t) => {
		e && fn(e, r, 9, t);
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
			t[Jn] && t[Jn](!0);
			let a = x[b];
			if (a && ca(e, a)) {
				let e = a.el[Jn];
				if (!e) {
					let t = cr(a);
					e = t && t.el[Jn];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[Jn]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[Yn] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[Yn] = void 0);
			};
			let s = e[Yn].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Yn] && t[Yn](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[Jn] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[Jn] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[Jn].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let i = rr(e, t, n, r);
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
function ir(e) {
	if (hr(e)) return e = pa(e), e.children = null, e;
}
function ar(e) {
	if (!hr(e)) return qn(e.type) && e.children ? er(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function or(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		or(qn(n.type) && ar(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && or(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === z && d(e.children)) {
		let n = pi(e.children, !1);
		n && or(n, t);
	}
}
function sr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === z ? (o.patchFlag & 128 && i++, r = r.concat(sr(o.children, t, s))) : (t || o.type !== $i) && r.push(s == null ? o : pa(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function cr(e) {
	if (e.component) return cr(e.component.subTree);
	if (e.type === z) {
		let t = d(e.children) && pi(e.children, !1);
		return t ? cr(t) : void 0;
	}
	if (e.type !== $i) return e;
}
function lr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function ur(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var dr = /* @__PURE__ */ new WeakMap();
function fr(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => fr(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (mr(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && fr(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? za(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ P(v), b = v === t ? i : (e) => !ur(_, e) && u(y, e), x = (e, t) => !(t && ur(_, t));
	if (m != null && m !== p) {
		if (pr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ Xt(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) dn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ Xt(p);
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
					i(), dr.delete(e);
				};
				t.id = -1, dr.set(e, t), Ri(t, r);
			} else pr(e), i();
		}
	}
}
function pr(e) {
	let t = dr.get(e);
	t && (t.flags |= 8, dr.delete(e));
}
ce().requestIdleCallback, ce().cancelIdleCallback;
var mr = (e) => !!e.type.__asyncLoader, hr = (e) => e.type.__isKeepAlive;
function gr(e, t) {
	vr(e, "a", t);
}
function _r(e, t) {
	vr(e, "da", t);
}
function vr(e, t, n = wa) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (br(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) hr(e.parent.vnode) && yr(r, t, n, e), e = e.parent;
	}
}
function yr(e, t, n, r) {
	let i = br(t, e, r, !0), a = br("um", () => c(r[t], i), n);
	a.flags = 16;
}
function br(e, t, n = wa, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ke();
			let i = Oa(n), a = fn(t, n, e, r);
			return i(), qe(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var xr = (e) => (t, n = wa) => {
	ja && e !== "sp" || br(e, (...e) => t(...e), n);
}, Sr = xr("bm"), Cr = xr("m"), wr = xr("bu"), Tr = xr("u"), Er = xr("bum"), Dr = xr("um"), Or = xr("sp"), kr = xr("rtg"), Ar = xr("rtc");
function jr(e, t = wa) {
	br("ec", e, t);
}
var Mr = "components", Nr = /* @__PURE__ */ Symbol.for("v-ndc");
function Pr(e) {
	return g(e) ? Fr(Mr, e, !1) || e : e || Nr;
}
function Fr(e, t, n = !0, r = !1) {
	let i = Nn || wa;
	if (i) {
		let n = i.type;
		if (e === Mr) {
			let e = Ba(n, !1);
			if (e && (e === t || e === k(t) || e === ne(k(t)))) return n;
		}
		let a = Ir(i[e] || n[e], t) || Ir(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Ir(e, t) {
	return e && (e[t] || e[k(t)] || e[ne(k(t))]);
}
function R(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Ut(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Gt(e), s = /* @__PURE__ */ Wt(e), e = ot(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Yt(Jt(e[n])) : Jt(e[n]) : e[n], n, void 0, a && a[n]);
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
var Lr = (e) => e ? Aa(e) ? za(e) : Lr(e.parent) : null, Rr = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Lr(e.parent),
	$root: (e) => Lr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => qr(e),
	$forceUpdate: (e) => e.f ||= () => {
		wn(e.update);
	},
	$nextTick: (e) => e.n ||= Sn.bind(e.proxy),
	$watch: (e) => Wn.bind(e)
}), zr = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Br = {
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
			else if (zr(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Hr && (s[n] = 0);
		}
		let d = Rr[n], f, p;
		if (d) return n === "$attrs" && rt(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return zr(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || zr(n, c) || u(o, c) || u(i, c) || u(Rr, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Vr(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Hr = !0;
function Ur(e) {
	let t = qr(e), n = e.proxy, i = e.ctx;
	Hr = !1, t.beforeCreate && Gr(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: T, renderTracked: E, renderTriggered: D, errorCaptured: O, serverPrefetch: k, expose: ee, inheritAttrs: te, components: ne, directives: re, filters: A } = t;
	if (u && Wr(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ zt(t));
	}
	if (Hr = !0, o) for (let e in o) {
		let t = o[e], a = q({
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
	if (c) for (let e in c) Kr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			Rn(t, e[t]);
		});
	}
	f && Gr(f, e, "c");
	function j(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (j(Sr, p), j(Cr, m), j(wr, g), j(Tr, _), j(gr, y), j(_r, b), j(jr, O), j(Ar, E), j(kr, D), j(Er, S), j(Dr, w), j(Or, k), d(ee)) {
		if (ee.length) {
			let t = e.exposed ||= {};
			ee.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === r && (e.render = T), te != null && (e.inheritAttrs = te), ne && (e.components = ne), re && (e.directives = re), k && lr(e);
}
function Wr(e, t, n = r) {
	d(e) && (e = Qr(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? zn(r.from || n, r.default, !0) : zn(r.from || n) : zn(r), /* @__PURE__ */ Xt(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Gr(e, t, n) {
	fn(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Kr(e, t, n, r) {
	let i = r.includes(".") ? Gn(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && Hn(i, n);
	} else if (h(e)) Hn(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => Kr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && Hn(i, r, e);
		}
	}
}
function qr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Jr(c, e, o, !0)), Jr(c, t, o)), v(t) && a.set(t, c), c;
}
function Jr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Jr(e, a, n, !0), i && i.forEach((t) => Jr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Yr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Yr = {
	data: Xr,
	props: ti,
	emits: ti,
	methods: ei,
	computed: ei,
	beforeCreate: $r,
	created: $r,
	beforeMount: $r,
	mounted: $r,
	beforeUpdate: $r,
	updated: $r,
	beforeDestroy: $r,
	beforeUnmount: $r,
	destroyed: $r,
	unmounted: $r,
	activated: $r,
	deactivated: $r,
	errorCaptured: $r,
	serverPrefetch: $r,
	components: ei,
	directives: ei,
	watch: ni,
	provide: Xr,
	inject: Zr
};
function Xr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Zr(e, t) {
	return ei(Qr(e), Qr(t));
}
function Qr(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function $r(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function ei(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ti(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), Vr(e), Vr(t ?? {})) : t;
}
function ni(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = $r(e[r], t[r]);
	return n;
}
function ri() {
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
var ii = 0;
function ai(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = ri(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: ii++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Ua,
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
					let u = l._ceVNode || W(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, za(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (fn(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = oi;
				oi = l;
				try {
					return e();
				} finally {
					oi = t;
				}
			}
		};
		return l;
	};
}
var oi = null, si = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${k(t)}Modifiers`] || e[`${te(t)}Modifiers`];
function ci(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && si(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ae)));
	let c, l = i[c = re(n)] || i[c = re(k(n))];
	!l && o && (l = i[c = re(te(n))]), l && fn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, fn(u, e, 6, a);
	}
}
var li = /* @__PURE__ */ new WeakMap();
function ui(e, t, n = !1) {
	let r = n ? li : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = ui(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function di(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, te(t)) || u(e, t));
}
function fi(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Fn(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = ha(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = ha(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : mi(c);
		}
	} catch (t) {
		ta.length = 0, pn(t, e, 1), v = W($i);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = hi(y, a)), b = pa(b, y, !1, !0));
	}
	return n.dirs && (b = pa(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && or(qn(b.type) && ar(b) || b, n.transition), v = b, Fn(_), v;
}
function pi(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (sa(r)) {
			if (r.type !== $i || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var mi = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, hi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function gi(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? _i(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (vi(o, r, n) && !di(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || _i(r, o, l) : !!o;
	return !1;
}
function _i(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || vi(t, e, a) && !di(n, a)) return !0;
	}
	return !1;
}
function vi(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !xe(r, i) : r !== i;
}
function yi({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var bi = {}, xi = () => Object.create(bi), Si = (e) => Object.getPrototypeOf(e) === bi;
function Ci(e, t, n, r = !1) {
	let i = {}, a = xi();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Ti(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Bt(i) : e.type.props ? i : a, e.attrs = a;
}
function wi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ P(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (di(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = k(o);
						i[t] = Ei(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		Ti(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = te(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ei(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && it(e.attrs, "set", "");
}
function Ti(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (T(t)) continue;
		let l = n[t], d;
		a && u(a, d = k(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : di(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ P(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = Ei(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function Ei(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Oa(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === te(n)) && (r = !0));
	}
	return r;
}
var Di = /* @__PURE__ */ new WeakMap();
function Oi(e, r, i = !1) {
	let a = i ? Di : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = Oi(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = k(c[e]);
		ki(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = k(e);
		if (ki(t)) {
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
function ki(e) {
	return e[0] !== "$" && !T(e);
}
var Ai = (e) => e === "_" || e === "_ctx" || e === "$stable", ji = (e) => d(e) ? e.map(ha) : [ha(e)], Mi = (e, t, n) => {
	if (t._n) return t;
	let r = In((...e) => ji(t(...e)), n);
	return r._c = !1, r;
}, Ni = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Ai(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = Mi(n, i, r);
		else if (i != null) {
			let e = ji(i);
			t[n] = () => e;
		}
	}
}, Pi = (e, t) => {
	let n = ji(t);
	e.slots.default = () => n;
}, Fi = (e, t, n) => {
	for (let r in t) (n || !Ai(r)) && (e[r] = t[r]);
}, Ii = (e, t, n) => {
	let r = e.slots = xi();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Fi(r, t, n), n && ie(r, "_", e, !0)) : Ni(t, r);
	} else t && Pi(e, t);
}, Li = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Fi(a, n, r) : (o = !n.$stable, Ni(n, a)), s = n;
	} else n && (Pi(e, n), s = { default: 1 });
	if (o) for (let e in a) !Ai(e) && s[e] == null && delete a[e];
}, Ri = Zi;
function zi(e) {
	return Bi(e);
}
function Bi(e, i) {
	let a = ce();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !ca(e, t) && (i = _e(e), fe(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Qi:
				y(e, t, r, i);
				break;
			case $i:
				b(e, t, r, i);
				break;
			case ea:
				e ?? x(t, r, i, s);
				break;
			case z:
				ne(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? re(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, ye);
		}
		d != null && a ? fr(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && fr(e.ref, null, o, e, !0);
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
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && O(e.children, d, null, r, i, Vi(e, a), s, u), _ && Ln(e, null, r, "created"), D(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !T(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && ya(f, r, e);
		}
		_ && Ln(e, null, r, "beforeMount");
		let v = Ui(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Xi] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && Ri(() => {
			try {
				f && ya(f, r, e), v && g.enter(d), _ && Ln(e, null, r, "mounted");
			} finally {}
		}, i);
	}, D = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Yi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				D(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, O = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ga(e[l]) : ha(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, k = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Hi(r, !1), (g = h.onVnodeBeforeUpdate) && ya(g, r, n, e), f && Ln(n, e, r, "beforeUpdate"), r && Hi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? ee(e.dynamicChildren, d, l, r, i, Vi(n, a), o) : s || se(e, n, l, null, r, i, Vi(n, a), o, !1), u > 0) {
			if (u & 16) te(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && te(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && Ri(() => {
			g && ya(g, r, n, e), f && Ln(n, e, r, "updated");
		}, i);
	}, ee = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ji(c), d = u && (c.type === z || !ca(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, te = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !T(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (T(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ne = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), O(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ee(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Wi(e, t, !0)) : se(e, t, n, f, i, a, s, c, l);
	}, re = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : A(t, n, r, i, a, o, c) : ie(e, t, c);
	}, A = (e, t, n, r, i, a, o) => {
		let s = e.component = Ca(e, r, i);
		if (hr(e) && (s.ctx.renderer = ye), Ma(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ae, o, a), !e.el) {
				let r = s.subTree = W($i);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ae(s, e, t, n, i, a, o);
	}, ie = (e, t, n) => {
		let r = t.component = e.component;
		if (gi(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, oe(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ae = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ki(e);
					if (n) {
						t && (t.el = c.el, oe(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? Ri(t, i) : l());
							};
							t.flags = 48, Ri(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Hi(e, !1), t ? (t.el = c.el, oe(e, t, o)) : t = c, n && j(n), (d = t.props && t.props.onVnodeBeforeUpdate) && ya(d, s, t, c), Hi(e, !0);
				let f = fi(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ji(p)), _e(p), e, i, a), t.el = f.el, u === null && yi(e, f.el), r && Ri(r, i), (d = t.props && t.props.onVnodeUpdated) && Ri(() => ya(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = mr(t);
				if (Hi(e, !1), l && j(l), !m && (o = c && c.onVnodeBeforeMount) && ya(o, d, t), Hi(e, !0), s && xe) {
					let t = () => {
						e.subTree = fi(e), xe(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = fi(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Ri(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Ri(() => ya(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && mr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Ri(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new je(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => wn(u), Hi(e, !0), l();
	}, oe = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, wi(e, t.props, r, n), Li(e, t.children, n), Ke(), Dn(e), qe();
	}, se = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				ue(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				le(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ge(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? ue(l, d, n, r, i, a, o, s, c) : ge(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && O(d, n, r, i, a, o, s, c));
	}, le = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ga(t[p]) : ha(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ge(e, a, o, !0, !1, f) : O(t, r, i, a, o, s, c, l, f);
	}, ue = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? ga(t[u]) : ha(t[u]);
			if (ca(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? ga(t[p]) : ha(t[p]);
			if (ca(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? ga(t[u]) : ha(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) fe(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? ga(t[u]) : ha(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (y >= b) {
					fe(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && ca(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? fe(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Gi(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ji(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? de(n, r, p, 2) : _--);
			}
		}
	}, de = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) de(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, ye);
		else if (c === z) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) de(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === ea) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[Jn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), Ri(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[Jn];
					a._isLeaving && a[Jn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, fe = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ke(), fr(s, null, n, e, !0), qe()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !mr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ya(_, t, e), u & 6) he(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Ln(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ye, r) : l && !l.hasOnce && (a !== z || d > 0 && d & 64) ? ge(l, t, n, !1, !0) : (a === z && d & 384 || !i && u & 16) && ge(c, t, n), r && pe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Ri(() => {
			_ && ya(_, t, e), h && Ln(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, pe = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === z;
		if (a && !i) {
			me(n, r);
			return;
		}
		if (t === ea) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? cr(e) : e, c = () => {
			a ? m(n) && me(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, me = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, he = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		qi(c), qi(l), r && j(r), i.stop(), a ? (a.flags |= 8, fe(o, e, t, n)) : o && (o.transition = e.vnode.transition, fe(o, e, t, n)), s && Ri(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, Ri(u, t);
	}, ge = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) fe(e[o], t, n, r, i);
	}, _e = (e) => {
		if (e.shapeFlag & 6) return _e(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Kn];
		return n ? h(n) : t;
	}, ve = (e, t, n) => {
		An(() => {
			e == null ? t._vnode && fe(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Sa());
	}, ye = {
		p: v,
		um: fe,
		m: de,
		r: pe,
		mt: A,
		mc: O,
		pc: se,
		pbc: ee,
		n: _e,
		o: e
	}, be, xe;
	return i && ([be, xe] = i(ye)), {
		render: ve,
		hydrate: be,
		createApp: ai(ve, be)
	};
}
function Vi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Hi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ui(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Wi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ga(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Wi(t, a)), a.type === Qi && (a.patchFlag === -1 && (a = i[e] = ga(a)), a.el = t.el), a.type === $i && !a.el && (a.el = t.el);
	}
}
function Gi(e) {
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
function Ki(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ki(t);
}
function qi(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ji(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ji(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ji(n.activeBranch) : null;
}
var Yi = (e) => e.__isSuspense, Xi = /* @__PURE__ */ Symbol("_deferredEnter");
function Zi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : En(e);
}
var z = /* @__PURE__ */ Symbol.for("v-fgt"), Qi = /* @__PURE__ */ Symbol.for("v-txt"), $i = /* @__PURE__ */ Symbol.for("v-cmt"), ea = /* @__PURE__ */ Symbol.for("v-stc"), ta = [], na = null;
function B(e = !1) {
	ta.push(na = e ? null : []);
}
function ra() {
	ta.pop(), na = ta[ta.length - 1] || null;
}
var ia = 1;
function aa(e, t = !1) {
	ia += e, e < 0 && na && t && (na.hasOnce = !0);
}
function oa(e) {
	return e.dynamicChildren = ia > 0 ? na || n : null, ra(), ia > 0 && na && na.push(e), e;
}
function V(e, t, n, r, i, a) {
	return oa(U(e, t, n, r, i, a, !0));
}
function H(e, t, n, r, i) {
	return oa(W(e, t, n, r, i, !0));
}
function sa(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function ca(e, t) {
	return e.type === t.type && e.key === t.key;
}
var la = ({ key: e }) => e ?? null, ua = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ Xt(e) || h(e) ? {
	i: Nn,
	r: e,
	k: t,
	f: !!n
} : e);
function U(e, t = null, n = null, r = 0, i = null, a = e === z ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && la(t),
		ref: t && ua(t),
		scopeId: Pn,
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
		ctx: Nn
	};
	return s ? (_a(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), ia > 0 && !o && na && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && na.push(c), c;
}
var W = da;
function da(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Nr || (e = $i), sa(e)) {
		let r = pa(e, t, !0);
		return n && _a(r, n), ia > 0 && !a && na && (r.shapeFlag & 6 ? na[na.indexOf(e)] = r : na.push(r)), r.patchFlag = -2, r;
	}
	if (Va(e) && (e = e.__vccOpts), t) {
		t = fa(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = me(e)), v(n) && (/* @__PURE__ */ Kt(n) && !d(n) && (n = s({}, n)), t.style = le(n));
	}
	let o = g(e) ? 1 : Yi(e) ? 128 : qn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return U(e, t, n, r, i, o, a, !0);
}
function fa(e) {
	return e ? /* @__PURE__ */ Kt(e) ? s({}, e) : Si(e) ? s({}, e[Ia] || e) : e : null;
}
function pa(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? va(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && la(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(ua(t)) : [a, ua(t)] : ua(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== z ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && pa(e.ssContent),
		ssFallback: e.ssFallback && pa(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && or(u, c.clone(u)), u;
}
function G(e = " ", t = 0) {
	return W(Qi, null, e, t);
}
function ma(e, t) {
	let n = W(ea, null, e);
	return n.staticCount = t, n;
}
function K(e = "", t = !1) {
	return t ? (B(), H($i, null, e)) : W($i, null, e);
}
function ha(e) {
	return e == null || typeof e == "boolean" ? W($i) : d(e) ? W(z, null, e.slice()) : sa(e) ? ga(e) : W(Qi, null, String(e));
}
function ga(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : pa(e);
}
function _a(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), _a(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Si(t) ? t._ctx = Nn : r === 3 && Nn && (Nn.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			_a(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: Nn
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [G(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function va(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = me([t.class, r.class]));
		else if (e === "style") t.style = le([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function ya(e, t, n, r = null) {
	fn(e, t, 7, [n, r]);
}
var ba = /* @__PURE__ */ ri(), xa = 0;
function Sa() {
	return xa;
}
function Ca(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || ba, o = {
		uid: xa++,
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
		scope: new Oe(!0),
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
		propsOptions: Oi(i, a),
		emitsOptions: ui(i, a),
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
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = ci.bind(null, o), e.ce && e.ce(o), o;
}
var wa = null, Ta = () => wa || Nn, Ea, Da;
{
	let e = ce(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	Ea = t("__VUE_INSTANCE_SETTERS__", (e) => wa = e), Da = t("__VUE_SSR_SETTERS__", (e) => ja = e);
}
var Oa = (e) => {
	let t = wa;
	return Ea(e), e.scope.on(), () => {
		e.scope.off(), Ea(t);
	};
}, ka = () => {
	wa && wa.scope.off(), Ea(null);
};
function Aa(e) {
	return e.vnode.shapeFlag & 4;
}
var ja = !1;
function Ma(e, t = !1, n = !1) {
	t && Da(t);
	let { props: r, children: i } = e.vnode, a = Aa(e);
	Ci(e, r, a, t), Ii(e, i, n || t);
	let o = a ? Na(e, t) : void 0;
	return t && Da(!1), o;
}
function Na(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Br);
	let { setup: r } = n;
	if (r) {
		Ke();
		let n = e.setupContext = r.length > 1 ? Ra(e) : null, i = Oa(e), a = dn(r, e, 0, [e.props, n]), o = y(a);
		if (qe(), i(), (o || e.sp) && !mr(e) && lr(e), o) {
			if (a.then(ka, ka), t) return a.then((n) => {
				Da(!0);
				try {
					Pa(e, n, t);
				} finally {
					Da(!1);
				}
			}).catch((t) => {
				pn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Pa(e, a, t);
	} else Fa(e, t);
}
function Pa(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = tn(t)), Fa(e, n);
}
function Fa(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = Oa(e);
		Ke();
		try {
			Ur(e);
		} finally {
			qe(), t();
		}
	}
}
var Ia = /* @__PURE__ */ Symbol(), La = { get(e, t) {
	return rt(e, "get", ""), t === Ia ? e : e[t];
} };
function Ra(e) {
	return {
		attrs: new Proxy(e.attrs, La),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function za(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(tn(qt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Rr) return Rr[n](e);
		},
		has(e, t) {
			return t in e || t in Rr;
		}
	}) : e.proxy;
}
function Ba(e, t = !0) {
	return h(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Va(e) {
	return h(e) && "__vccOpts" in e;
}
var q = (e, t) => /* @__PURE__ */ rn(e, t, ja);
function Ha(e, t, n) {
	try {
		aa(-1);
		let r = arguments.length;
		return r === 2 ? v(t) && !d(t) ? sa(t) ? W(e, null, [t]) : W(e, t) : W(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && sa(n) && (n = [n]), W(e, t, n));
	} finally {
		aa(1);
	}
}
var Ua = "3.5.46", Wa = void 0, Ga = typeof window < "u" && window.trustedTypes;
if (Ga) try {
	Wa = /* @__PURE__ */ Ga.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var Ka = Wa ? (e) => Wa.createHTML(e) : (e) => e, qa = "http://www.w3.org/2000/svg", Ja = "http://www.w3.org/1998/Math/MathML", Ya = typeof document < "u" ? document : null, Xa = Ya && /* @__PURE__ */ Ya.createElement("template"), Za = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Ya.createElementNS(qa, e) : t === "mathml" ? Ya.createElementNS(Ja, e) : n ? Ya.createElement(e, { is: n }) : Ya.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Ya.createTextNode(e),
	createComment: (e) => Ya.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Ya.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Xa.innerHTML = Ka(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Xa.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Qa = "transition", $a = "animation", eo = /* @__PURE__ */ Symbol("_vtc"), to = {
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
}, no = /* @__PURE__ */ s({}, Qn, to), ro = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = no, e))((e, { slots: t }) => Ha(tr, oo(e), t)), io = (e, t = []) => {
	d(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, ao = (e) => e ? d(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function oo(e) {
	let t = {};
	for (let n in e) n in to || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = so(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, uo(e, t ? d : c), uo(e, t ? u : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, uo(e, f), uo(e, m), uo(e, p), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, io(i, [t, o]), fo(() => {
			uo(t, e ? l : a), t._enterResolve === o && (lo(t, e ? d : c), ao(i) || mo(t, r, g, o));
		});
	};
	return s(t, {
		onBeforeEnter(e) {
			io(v, [e]), lo(e, a), lo(e, o);
		},
		onBeforeAppear(e) {
			io(C, [e]), lo(e, l), lo(e, u);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, lo(e, f), e._enterCancelled ? (lo(e, p), vo(e)) : (vo(e), lo(e, p)), fo(() => {
				e._leaveResolve === n && (uo(e, f), lo(e, m), ao(x) || mo(e, r, _, n));
			}), io(x, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), io(b, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), io(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), io(S, [e]);
		}
	});
}
function so(e) {
	if (e == null) return null;
	if (v(e)) return [co(e.enter), co(e.leave)];
	{
		let t = co(e);
		return [t, t];
	}
}
function co(e) {
	return oe(e);
}
function lo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[eo] || (e[eo] = /* @__PURE__ */ new Set())).add(t);
}
function uo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[eo];
	n && (n.delete(t), n.size || (e[eo] = void 0));
}
function fo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var po = 0;
function mo(e, t, n, r) {
	let i = e._endId = ++po, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = ho(e, t);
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
function ho(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Qa}Delay`), a = r(`${Qa}Duration`), o = go(i, a), s = r(`${$a}Delay`), c = r(`${$a}Duration`), l = go(s, c), u = null, d = 0, f = 0;
	t === Qa ? o > 0 && (u = Qa, d = o, f = a.length) : t === $a ? l > 0 && (u = $a, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Qa : $a : null, f = u ? u === Qa ? a.length : c.length : 0);
	let p = u === Qa && /\b(?:transform|all)(?:,|$)/.test(r(`${Qa}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function go(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => _o(t) + _o(e[n])));
}
function _o(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function vo(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function yo(e, t, n) {
	let r = e[eo];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var bo = /* @__PURE__ */ Symbol("_vod"), xo = /* @__PURE__ */ Symbol("_vsh"), So = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[bo] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : Co(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), Co(e, !0), r.enter(e)) : r.leave(e, () => {
			Co(e, !1);
		}) : Co(e, t));
	},
	beforeUnmount(e, { value: t }) {
		Co(e, t);
	}
};
function Co(e, t) {
	e.style.display = t ? e[bo] : "none", e[xo] = !t;
}
var wo = /* @__PURE__ */ Symbol(""), To = /(?:^|;)\s*display\s*:/;
function Eo(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Oo(r, t, "");
			}
			else for (let e in t) n[e] ?? Oo(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Oo(r, i, "") : Mo(e, i, !g(t) && t ? t[i] : void 0, o) || Oo(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[wo];
			e && (n += ";" + e), r.cssText = n, a = To.test(n);
		}
	} else t && e.removeAttribute("style");
	bo in e && (i && t === n || (e[bo] = a ? r.display : ""), e[xo] && (r.display = "none"));
}
var Do = /\s*!important$/;
function Oo(e, t, n) {
	if (d(n)) n.forEach((n) => Oo(e, t, n));
	else if (n ??= "", t.startsWith("--")) Do.test(n) ? e.setProperty(t, n.replace(Do, ""), "important") : e.setProperty(t, n);
	else {
		let r = jo(e, t);
		Do.test(n) ? e.setProperty(te(r), n.replace(Do, ""), "important") : e[r] = n;
	}
}
var ko = [
	"Webkit",
	"Moz",
	"ms"
], Ao = {};
function jo(e, t) {
	let n = Ao[t];
	if (n) return n;
	let r = k(t);
	if (r !== "filter" && r in e) return Ao[t] = r;
	r = ne(r);
	for (let n = 0; n < ko.length; n++) {
		let i = ko[n] + r;
		if (i in e) return Ao[t] = i;
	}
	return t;
}
function Mo(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var No = "http://www.w3.org/1999/xlink";
function Po(e, t, n, r, i, a = he(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(No, t.slice(6, t.length)) : e.setAttributeNS(No, t, n) : n == null || a && !ge(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function Fo(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ka(n) : n);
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
		r === "boolean" ? n = ge(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Io(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Lo(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Ro = /* @__PURE__ */ Symbol("_vei");
function zo(e, t, n, r, i = null) {
	let a = e[Ro] || (e[Ro] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Ho(t);
		r ? Io(e, n, a[t] = Ko(r, i), s) : o && (Lo(e, n, o, s), a[t] = void 0);
	}
}
var Bo = /(Once|Passive|Capture)$/, Vo = /^on:?(?:Once|Passive|Capture)$/;
function Ho(e) {
	let t, n;
	for (; (n = e.match(Bo)) && !Vo.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : te(e.slice(2)), t];
}
var Uo = 0, Wo = /* @__PURE__ */ Promise.resolve(), Go = () => Uo ||= (Wo.then(() => Uo = 0), Date.now());
function Ko(e, t) {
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
				e && fn(e, t, 5, a);
			}
		} else fn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Go(), n;
}
var qo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Jo = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? yo(e, r, c) : t === "style" ? Eo(e, n, r) : a(t) ? o(t) || zo(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Yo(e, t, r, c)) ? (Fo(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Po(e, t, r, c, s, t !== "value")) : e._isVueCE && (Xo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Fo(e, k(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Po(e, t, r, c));
};
function Yo(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && qo(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return qo(t) && g(n) ? !1 : t in e;
}
function Xo(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = k(t);
	return Array.isArray(n) ? n.some((e) => k(e) === r) : Object.keys(n).some((e) => k(e) === r);
}
var Zo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => j(t, e) : t;
};
function Qo(e) {
	e.target.composing = !0;
}
function $o(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var es = /* @__PURE__ */ Symbol("_assign"), ts = /* @__PURE__ */ Symbol("_initialValue");
function ns(e, t, n) {
	return t && (e = e.trim()), n && (e = ae(e)), e;
}
var J = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[ts] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ts] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[es] = Zo(i);
		let a = r || i.props && i.props.type === "number";
		Io(e, t ? "change" : "input", (t) => {
			t.target.composing || e[es](ns(e.value, n, a));
		}), (n || a) && Io(e, "change", () => {
			e.value = ns(e.value, n, a);
		}), t || (Io(e, "compositionstart", Qo), Io(e, "compositionend", $o), Io(e, "change", $o));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[ts];
		delete e[ts], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[es](ns(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[es] = Zo(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ae(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, rs = {
	deep: !0,
	created(e, t, n) {
		e[es] = Zo(n), Io(e, "change", () => {
			let t = e._modelValue, n = ls(e), r = e.checked, i = e[es];
			if (d(t)) {
				let e = Se(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (p(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(us(e, r));
		});
	},
	mounted: is,
	beforeUpdate(e, t, n) {
		e[es] = Zo(n), is(e, t, n);
	}
};
function is(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (d(t)) i = Se(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = xe(t, us(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var as = {
	created(e, { value: t }, n) {
		e.checked = xe(t, n.props.value), e[es] = Zo(n), Io(e, "change", () => {
			e[es](ls(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[es] = Zo(r), t !== n && (e.checked = xe(t, r.props.value));
	}
}, os = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Io(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ae(ls(e)) : ls(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
			try {
				e[es](i);
			} finally {
				Sn(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[es] = Zo(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		cs(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[es] = Zo(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && ss(t, r[1], r[0]) || cs(e, t, n);
	}
};
function ss(e, t, n) {
	if (!n || d(e)) return xe(e, t);
	if (p(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function cs(e, t, n = !1) {
	let r = e.multiple, i = d(t);
	if (!r || i || p(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = ls(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : Se(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ae(s));
			} else if (xe(ls(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function ls(e) {
	return "_value" in e ? e._value : e.value;
}
function us(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var ds = {
	created(e, t, n) {
		ps(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		ps(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		ps(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		ps(e, t, n, r, "updated");
	}
};
function fs(e, t) {
	switch (e) {
		case "SELECT": return os;
		case "TEXTAREA": return J;
		default: switch (t) {
			case "checkbox": return rs;
			case "radio": return as;
			default: return J;
		}
	}
}
function ps(e, t, n, r, i) {
	let a = fs(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
var ms = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], hs = {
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
	exact: (e, t) => ms.some((n) => e[`${n}Key`] && !t.includes(n))
}, gs = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = hs[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, _s = /* @__PURE__ */ s({ patchProp: Jo }, Za), vs;
function ys() {
	return vs ||= zi(_s);
}
var bs = ((...e) => {
	let t = ys().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = Ss(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, xs(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function xs(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Ss(e) {
	return g(e) ? document.querySelector(e) : e;
}
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var Cs = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, ws = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function Ts(e) {
	return e != null;
}
function Es(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Cs.width, a = e.size ?? e.height ?? Cs.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? ws(...c) : ws("lucide", ...s, ...c), u = t.strokeWidth ?? Cs["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Cs.width) / Number(t.size ?? t.width ?? Cs.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Cs).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Ts(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Ts(t.width) && { [r("width")]: t.width },
			..."height" in t && Ts(t.height) && { [r("height")]: t.height },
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
var Ds = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Os = (e) => e === "", ks = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), As = /* @__PURE__ */ Symbol("lucide-icons");
function js() {
	return zn(As, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
var Ms = (...e) => {
	let t = e.find((e) => e != null);
	return Os(t) || t === !0;
}, Ns = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && ks(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = js(), S = Ms(i, a, y), C = Ms(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = Es(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Ds(m),
		attributes: m
	});
	return Ha("svg", T, [...E.map(([e, t]) => Ha(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
function Y(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => Ha(Ns, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Ps = Y({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Fs = Y({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Is = Y({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Ls = Y({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Rs = Y({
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
}), zs = Y({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Bs = Y({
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
}), Vs = Y({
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
}), Hs = Y({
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
}), Us = Y({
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
}), Ws = Y({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Gs = Y({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), Ks = Y({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), qs = Y({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), Js = Y({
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
}), Ys = Y({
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
}), Xs = Y({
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
}), Zs = Y({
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
}), Qs = Y({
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
}), $s = Y({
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
}), ec = Y({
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
}), tc = Y({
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
}), nc = Y({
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
}), rc = Y({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), ic = Y({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), ac = Y({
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
}), oc = Y({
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
}), sc = Y({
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
}), cc = Y({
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
}), lc = Y({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), uc = Y({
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
}), dc = Y({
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
}), fc = Y({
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
}), pc = Y({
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
}), mc = Y({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), hc = Y({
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
}), gc = Y({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), _c = Y({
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
}), vc = Y({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), yc = Y({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), bc = Y({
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
}), xc = Y({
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
}), Sc = Y({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Cc = Y({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), wc = Y({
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
}), Tc = Y({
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
}), Ec = Y({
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
}), Dc = Y({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Oc = Y({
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
}), kc = Y({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Ac = Y({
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
}), jc = Y({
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
}), Mc = Y({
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
}), Nc = Y({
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
}), Pc = Y({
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
}), Fc = Y({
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
}), Ic = Y({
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
}), Lc = Y({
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
}), Rc = Y({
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
}), zc = Y({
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
function X(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Vc(e, t) {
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
function Hc(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function Uc(e) {
	if (X(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function Wc(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function Gc(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = Uc, onRetry: s = () => {}, wait: c = Vc } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Bc();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || X(e)) throw Bc();
			if (t >= n || !o(e, t)) throw e;
			let u = Wc(t, e, {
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
function Kc(e) {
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
async function qc(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = Kc(t), a = !1, o = () => {
		a = !0, r.cancel(Bc()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Bc();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let { value: e, done: t } = await r.read();
			if (t) break;
			i.push(e);
		}
		if (a) throw Bc();
		i.end();
	} catch (e) {
		throw a || X(e) ? Bc() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function Jc() {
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
var Yc = /* @__PURE__ */ Zt({}), Xc = /* @__PURE__ */ Zt([]), Zc = /* @__PURE__ */ F(""), Qc = q(() => new Map(Xc.value.map((e) => [e.id, e]))), Z = (e) => Qc.value.get(e)?.name || e, $c = (e) => {
	clearTimeout(tl), Zc.value = e, tl = setTimeout(() => Zc.value = "", 4700);
}, el = (e) => $c(e.message || String(e)), tl, nl = "guest", Q = /* @__PURE__ */ Zt(null), rl = /* @__PURE__ */ F(""), il = /* @__PURE__ */ Zt(null), al = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
al?.addEventListener("message", () => {
	Q.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function ol(e, t = !0) {
	t && al?.postMessage("changed"), nl = e?.marker || "guest", Q.value = e?.account || null, rl.value = "", il.value = null;
}
async function sl() {
	try {
		ol(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		ol(null, !1);
	}
}
async function cl() {
	await $("/api/auth/logout", {}), ol(null), location.replace("/#login");
}
var ll = (e) => document.querySelector(e), ul = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), dl = {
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
}, fl = (e, t = "") => `<span class="tag ${t}">${ul(dl[e] || e)}</span>`, pl = {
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
function ml(e, t, n = nl, r) {
	e === 401 && n !== "guest" && n === nl && (ol(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : pl[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = Hc(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function hl(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.cause = e, t;
}
async function $(e, t, n, r = {}) {
	let i = {
		headers: {},
		cache: "no-store"
	}, a = nl;
	i.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : a, t === void 0 ? n && (i.method = n) : (i.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? i.body = t : (i.headers["Content-Type"] = "application/json", i.body = JSON.stringify(t))), r?.signal && (i.signal = r.signal);
	let o;
	try {
		o = await fetch(e, i);
	} catch (e) {
		throw X(e) ? e : hl(e);
	}
	if (r?.receive && o.ok) {
		let e = Symbol("stream-result"), t, n = !1;
		try {
			await qc(o.body, (i) => {
				if (i.data.trim() === "[DONE]") throw n = !0, e;
				let s;
				try {
					s = JSON.parse(i.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (s && typeof s == "object") {
					if (s.type === "result") throw t = s.data, n = !0, e;
					if (s.type === "error") throw ml(s.status || o.status || 500, s.detail, a, s.retry_after);
					if (s.type === "done") throw n = !0, e;
					r.receive(s);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) throw t;
		}
		if (n && t !== void 0) return t;
		let i = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw i.code = "stream_incomplete", i;
	}
	let s = await o.json().catch(() => ({}));
	if (!o.ok) throw ml(o.status, s?.detail, a, o.headers?.get?.("Retry-After"));
	return s;
}
async function gl(e, t) {
	let n = nl, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw X(e) ? e : hl(e);
	}
	if (!r.ok) {
		let e = await r.json().catch(() => ({}));
		throw ml(r.status, e?.detail || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await r.blob()), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var _l = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function vl(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var yl = 0, bl = null;
async function xl() {
	let e = ++yl;
	bl?.abort();
	let t = new AbortController();
	bl = t;
	try {
		let [n, r] = await Promise.all([$("/health", void 0, void 0, { signal: t.signal }), $("/api/wiki", void 0, void 0, { signal: t.signal })]);
		e === yl && (Yc.value = n, Xc.value = r);
	} catch (t) {
		if (X(t) && e !== yl) return;
		throw t;
	} finally {
		bl === t && (bl = null);
	}
}
// \0plugin-vue:export-helper
var Sl = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, Cl = {}, wl = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function Tl(e, t) {
	return B(), V("svg", wl, [...t[0] ||= [ma("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#8b86ff\"></stop><stop offset=\"1\" stop-color=\"#4a44d8\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var El = /*#__PURE__*/ Sl(Cl, [["render", Tl]]), Dl = {
	class: "scene",
	style: { backgroundImage: "url(/ui/rescue.webp)" },
	"aria-label": "心知救助短片"
}, Ol = { class: "rescue-logo" }, kl = {
	key: 1,
	class: "skip"
}, Al = { class: "overline" }, jl = { class: "headline" }, Ml = {
	key: 2,
	class: "timeline"
}, Nl = ["disabled"], Pl = {
	key: 0,
	class: "access"
}, Fl = ["aria-label"], Il = { class: "login-body" }, Ll = { class: "entry-badge" }, Rl = { class: "login-field" }, zl = [
	"maxlength",
	"minlength",
	"placeholder"
], Bl = { class: "login-field" }, Vl = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], Hl = ["aria-label"], Ul = { class: "login-field" }, Wl = {
	key: 1,
	class: "issue",
	role: "alert"
}, Gl = ["disabled"], Kl = ["disabled"], ql = {
	class: "guest",
	href: "#ask"
}, Jl = "heartqa.rescue.seen", Yl = /*#__PURE__*/ Sl({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ F(!t.quiet && !n.matches && !sessionStorage.getItem(Jl)), i = /* @__PURE__ */ F(), a = /* @__PURE__ */ F(0), o = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F("");
		function l() {
			s.value = !s.value, p.value = "", d.value = "", c.value = "", f.value = !1;
		}
		let u = /* @__PURE__ */ F(""), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(!1), h = q(() => a.value < .41 ? "夜色里，急救车出发了。" : a.value < .8 ? "灯光在前方亮起。" : "抵达医院，接力继续。"), g = !1, _;
		function v(e = !1) {
			r.value && (clearTimeout(_), sessionStorage.setItem(Jl, "1"), o.value = e, r.value = !1, i.value?.pause());
		}
		function y() {
			if (!r.value || !i.value) return;
			let e = i.value;
			_ = setTimeout(() => v(!0), 11e3), e.play().catch(() => {
				i.value === e && v(!0);
			});
		}
		async function b() {
			f.value = !1, a.value = 0, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Sn(), y();
		}
		function x(e) {
			e.key === "Escape" && r.value && v();
		}
		function S(e) {
			e.matches && v();
		}
		Cr(() => {
			window.addEventListener("keydown", x), n.addEventListener("change", S), y();
		}), Dr(() => {
			g = !0, clearTimeout(_), window.removeEventListener("keydown", x), n.removeEventListener("change", S);
		});
		async function C() {
			if (m.value || r.value) return;
			if (p.value = "", !u.value.trim()) {
				p.value = "请输入用户名";
				return;
			}
			if (f.value = !1, s.value && d.value !== c.value) {
				p.value = "两次输入的密码不一致";
				return;
			}
			let e = location.hash;
			m.value = !0;
			try {
				let t = await $("/api/auth/" + (s.value ? "register" : "login") + "?web=true", {
					username: u.value.trim(),
					password: d.value
				});
				if (g || location.hash !== e) return;
				if (!t.account || !t.marker) throw Error("登录未完成，请重试。");
				d.value = "", ol(t), location.replace(t.account.role === "admin" ? "#admin" : "#ask");
			} catch (e) {
				p.value = e.status === 401 ? "用户名或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				m.value = !1;
			}
		}
		return (t, n) => (B(), V("div", { class: me(["entrance", { playing: r.value }]) }, [U("section", Dl, [
			r.value ? (B(), V("video", {
				key: 0,
				ref_key: "film",
				ref: i,
				muted: "",
				playsinline: "",
				preload: "auto",
				disablepictureinpicture: "",
				"aria-label": "救护车穿过夜晚的街道，抵达亮着灯的医院",
				src: "/ui/rescue.webm",
				onTimeupdate: n[0] ||= (e) => a.value = e.target.currentTime / (e.target.duration || 7),
				onEnded: n[1] ||= (e) => v(),
				onError: n[2] ||= (e) => v(!0)
			}, null, 544)) : K("", !0),
			U("div", Ol, [
				W(El),
				n[13] ||= G("心知 ", -1),
				n[14] ||= U("span", null, "HeartQA", -1)
			]),
			r.value ? (B(), V("div", kl, [U("a", {
				href: "#ask",
				onClick: n[3] ||= (e) => v()
			}, "访客进入"), U("button", { onClick: n[4] ||= (e) => v() }, [n[15] ||= G("跳过短片 ", -1), W(I(kc), { size: 16 })])])) : K("", !0),
			(B(), V("div", {
				class: "scene-copy",
				key: r.value ? h.value : "end"
			}, [U("div", Al, [W(I(Ps), { size: 21 }), G(M(r.value ? "急救途中" : "心电科普工作台"), 1)]), U("div", jl, M(r.value ? h.value : "守护，从读懂心跳开始。"), 1)])),
			r.value ? (B(), V("div", Ml, [U("span", { style: le({ transform: "scaleX(" + a.value + ")" }) }, null, 4)])) : o.value ? K("", !0) : (B(), V("button", {
				key: 3,
				class: "replay",
				type: "button",
				onClick: b,
				disabled: m.value
			}, [
				W(I(Js), { size: 21 }),
				n[16] ||= G(" 重播短片 ", -1),
				n[17] ||= U("small", null, "00:07", -1)
			], 8, Nl))
		]), r.value ? K("", !0) : (B(), V("main", Pl, [
			U("button", {
				class: "plain theme",
				onClick: n[5] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(B(), H(Pr(e.dark ? I(Nc) : I(mc)), { size: 20 }))], 8, Fl),
			U("div", Il, [
				U("div", Ll, [W(I(Dc), { size: 17 }), n[18] ||= G("心知学习空间", -1)]),
				U("h1", null, M(s.value ? "创建学习账号" : "欢迎回来"), 1),
				U("p", null, M(s.value ? "注册后可在个人中心管理自己的问答记录。" : "登录后继续学习，或使用管理员账号维护资料。"), 1),
				U("form", {
					id: "login",
					onSubmit: gs(C, ["prevent"])
				}, [
					n[20] ||= U("label", { for: "user" }, "用户名", -1),
					U("div", Rl, [W(I(Lc), { size: 19 }), L(U("input", {
						id: "user",
						"onUpdate:modelValue": n[6] ||= (e) => u.value = e,
						required: "",
						maxlength: s.value ? 32 : 160,
						minlength: s.value ? 2 : 1,
						autocomplete: "username",
						placeholder: s.value ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名",
						onInput: n[7] ||= (e) => p.value = ""
					}, null, 40, zl), [[J, u.value]])]),
					n[21] ||= U("label", { for: "pwd" }, "密码", -1),
					U("div", Bl, [
						W(I(uc), { size: 19 }),
						L(U("input", {
							id: "pwd",
							"onUpdate:modelValue": n[8] ||= (e) => d.value = e,
							required: "",
							maxlength: "256",
							type: f.value ? "text" : "password",
							autocomplete: s.value ? "new-password" : "current-password",
							minlength: s.value ? 12 : 1,
							placeholder: s.value ? "至少 12 个字符" : "请输入密码",
							onInput: n[9] ||= (e) => p.value = ""
						}, null, 40, Vl), [[ds, d.value]]),
						U("button", {
							type: "button",
							class: "plain",
							"aria-label": f.value ? "隐藏密码" : "显示密码",
							onClick: n[10] ||= (e) => f.value = !f.value
						}, [(B(), H(Pr(f.value ? I(ec) : I(tc)), { size: 19 }))], 8, Hl)
					]),
					s.value ? (B(), V(z, { key: 0 }, [n[19] ||= U("label", { for: "confirm-pwd" }, "确认密码", -1), U("div", Ul, [W(I(uc), { size: 19 }), L(U("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[11] ||= (e) => c.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[12] ||= (e) => p.value = ""
					}, null, 544), [[J, c.value]])])], 64)) : K("", !0),
					p.value ? (B(), V("div", Wl, M(p.value), 1)) : K("", !0),
					U("button", {
						class: "enter",
						type: "submit",
						disabled: m.value
					}, [G(M(m.value ? "请稍候…" : s.value ? "注册并登录" : "登录") + " ", 1), W(I(Fs), { size: 19 })], 8, Gl)
				], 32),
				U("button", {
					type: "button",
					class: "plain register-switch",
					disabled: m.value,
					onClick: l
				}, M(s.value ? "已有账号？返回登录" : "还没有账号？注册普通用户"), 9, Kl),
				n[23] ||= U("div", { class: "divider" }, "仅浏览学习内容", -1),
				U("a", ql, [n[22] ||= G("以访客身份进入问答 ", -1), W(I(Fs), { size: 17 })])
			]),
			n[24] ||= U("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-4ee16a83"]]), Xl = /[\u0000-\u001f\u007f]/;
function Zl(e) {
	if (typeof e != "string" || Xl.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function Ql(e) {
	if (typeof e != "string" || Xl.test(e)) return "";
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
function $l(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function eu(e, t) {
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
function tu(e, t, n, r) {
	let { nodes: i, box: a } = eu(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
	u();
	let d = [
		"#a0a8cb",
		"#7267ee",
		"#cf7316"
	], f = t.edges.map((e, r) => {
		let i = t.edges.filter((t) => t.from === e.from && t.to === e.to);
		return {
			...e,
			i: r,
			offset: (i.indexOf(e) - (i.length - 1) / 2) * 22,
			proof: n.has($l(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${ul(Z(e.from) + " · " + e.predicate + " → " + Z(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf($l(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${ul(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${ul(e.name)}">
    <title>${ul(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${ul(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
	let p = [...e.querySelectorAll(".map-edge")], m = [...e.querySelectorAll(".map-node")];
	function h() {
		o.forEach((e, t) => m[t].setAttribute("transform", `translate(${e.x} ${e.y})`));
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
	function g(e, t) {
		c = e, m.forEach((t, n) => t.setAttribute("aria-pressed", String(o[n].id === e)));
		for (let t of f) {
			let n = t.proof ? 2 : +(t.from === e || t.to === e), r = p[t.i].querySelector("path");
			r.setAttribute("marker-end", `url(#tip${n})`), r.setAttribute("stroke", d[n]), r.setAttribute("stroke-width", n ? 2.5 : 1.4);
		}
		r(i.get(e), f, t, g);
	}
	h(), g(c);
	function _(e) {
		s[2] * e > a[2] * 2 || s[2] * e < a[2] / 5 || (s = [
			s[0] + s[2] * (1 - e) / 2,
			s[1] + s[3] * (1 - e) / 2,
			s[2] * e,
			s[3] * e
		], u());
	}
	ll("#zoomIn").onclick = () => _(.8), ll("#zoomOut").onclick = () => _(1.25), ll("#fitMap").onclick = () => tu(e, t, n, r), e.onkeydown = (e) => {
		e.target.dataset.node && ["Enter", " "].includes(e.key) && (e.preventDefault(), g(e.target.dataset.node));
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
				e.x += t / l.scale, e.y += n / l.scale, h();
			} else s[0] -= t / l.scale, s[1] -= n / l.scale, u();
			l.x = e.clientX, l.y = e.clientY;
		}
	}, e.onpointerup = (e) => {
		if (!l || e.pointerId !== l.pointer) return;
		let { moved: t, id: n, line: r } = l;
		l = null, t ? n && h() : n ? g(n) : r !== void 0 && g(f[r].from, f[r]);
	}, e.onlostpointercapture = e.onpointercancel = () => {
		l = null;
	};
}
// src/trace.js
function nu(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(ul);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + ul(Z(e.from)) + " → " + ul(e.predicate) + " → " + ul(Z(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + ul(Z(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? fl(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${ul(e)}">${ul(e.slice(0, 8))}…${ul(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function ru(e) {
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
function iu(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + ul(r.join("。")) + "</p>" : "";
}
function au(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${ul(t.trace.retrieval_ms ?? "—")}</td><td>${ul(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${fl("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
var ou = ["viewBox"], su = ["d", "stroke"], cu = ["x", "y"], lu = ["transform"], uu = ["d"], du = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, fu = ["d"], pu = ["points"], mu = ["d"], hu = ["x", "height"], gu = {
	key: 2,
	"pointer-events": "none"
}, _u = ["d"], vu = ["cx", "cy"], yu = ["transform"], bu = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, xu = /*#__PURE__*/ Sl({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, i = t.mini ? 0 : 54, a = r - i - 10, o = t.mini ? 360 : 1e3, s = q(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, o).map(Math.abs))))), c = q(() => t.mini ? 23 / s.value : 42 / Math.ceil(s.value)), l = q(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, o).map((e, t) => (i + a * t / o).toFixed(2) + "," + (-e * c.value).toFixed(2)).join(" ")
		}))), u = /* @__PURE__ */ F();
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
		return (t, o) => (B(), V("svg", {
			class: me(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				I(r),
				I(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: d,
			onPointerleave: o[0] ||= (e) => u.value = null
		}, [
			e.mini ? K("", !0) : (B(), V(z, { key: 0 }, [(B(), V(z, null, R(51, (t, r) => U("path", {
				key: r,
				d: "M" + (I(i) + a * r / 50) + " 1v" + I(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, su)), 64)), (B(), V(z, null, R(11, (t, r) => U("text", {
				key: "tick" + r,
				x: I(i) + r * a / 10,
				y: I(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, M(r) + "s ", 9, cu)), 64))], 64)),
			(B(!0), V(z, null, R(l.value, (t, r) => (B(), V("g", {
				key: t.name,
				transform: "translate(0," + I(n) * (r + .5) + ")"
			}, [e.mini ? K("", !0) : (B(), V(z, { key: 0 }, [
				U("path", {
					d: "M" + I(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, uu),
				U("text", du, M(t.name), 1),
				o[1] ||= U("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				U("path", {
					d: "M38 2h5v-" + c.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, fu)
			], 64)), U("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, pu)], 8, lu))), 128)),
			!u.value && (e.playing || e.mini) ? (B(), V("g", {
				key: 1,
				class: "sweep",
				style: le({ "--distance": a + "px" })
			}, [U("path", {
				d: "M" + I(i) + " 0v" + I(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, mu), U("rect", {
				x: I(i) - 15,
				width: "15",
				height: I(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, hu)], 4)) : K("", !0),
			u.value ? (B(), V("g", gu, [
				U("path", {
					d: "M" + u.value.x + " 0v" + I(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, _u),
				U("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * I(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, vu),
				U("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * I(n) + 3) + ")" }, [o[2] ||= U("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), U("text", bu, M(u.value.lead) + "　" + M(u.value.t) + " s　" + M(u.value.v.toFixed(3)) + " mV ", 1)], 8, yu)
			])) : K("", !0)
		], 42, ou));
	}
}, [["__scopeId", "data-v-bb1e1932"]]), Su = {
	class: "art",
	"aria-hidden": "true"
}, Cu = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, wu = { transform: "translate(43 0)" }, Tu = { class: "heart" }, Eu = { "clip-path": "url(#vent)" }, Du = ["d"], Ou = {
	fill: "none",
	"stroke-linecap": "round"
}, ku = ["d", "stroke-width"], Au = ["d", "stroke-width"], ju = /*#__PURE__*/ Sl({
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
		return (e, n) => (B(), V("div", Su, [(B(), V("svg", Cu, [n[5] ||= ma("<defs data-v-7c732936><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-7c732936><stop stop-color=\"#f3f7ff\" data-v-7c732936></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-7c732936></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-7c732936></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-7c732936></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-7c732936><stop stop-color=\"#514bcc\" data-v-7c732936></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-7c732936></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-7c732936></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-7c732936></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-7c732936><stop stop-color=\"#f7fcff\" data-v-7c732936></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-7c732936></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-7c732936></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-7c732936><stop stop-color=\"#e5faff\" data-v-7c732936></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-7c732936></stop></radialGradient><linearGradient id=\"signal\" data-v-7c732936><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-7c732936></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-7c732936></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-7c732936></path><clipPath id=\"vent\" data-v-7c732936><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-7c732936></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-7c732936><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-7c732936></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-7c732936></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-7c732936></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-7c732936><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-7c732936></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-7c732936></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-7c732936></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-7c732936><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-7c732936></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-7c732936></use></g>", 4), U("g", wu, [U("g", Tu, [
			n[4] ||= ma("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-7c732936></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-7c732936></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-7c732936></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-7c732936></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-7c732936></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-7c732936></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-7c732936></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-7c732936></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-7c732936></path>", 9),
			U("g", Eu, [
				n[0] ||= U("rect", {
					x: "52",
					y: "117",
					width: "210",
					height: "196",
					fill: "url(#muscle)"
				}, null, -1),
				n[1] ||= U("path", {
					d: "M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z",
					fill: "url(#atrium)"
				}, null, -1),
				n[2] ||= U("path", {
					d: "M146 159C184 170 225 151 241 180",
					stroke: "#5757cc",
					"stroke-width": "8",
					opacity: ".28",
					fill: "none"
				}, null, -1),
				(B(), V(z, null, R(30, (e) => U("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, Du)), 64))
			]),
			U("g", Ou, [
				(B(), V(z, null, R(t, (e, t) => U("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, ku)), 64)),
				(B(), V(z, null, R(t, (e, t) => U("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, Au)), 64)),
				n[3] ||= U("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-7c732936"]]), Mu = { class: "ask-page" }, Nu = { class: "hero" }, Pu = { class: "hero-content" }, Fu = ["placeholder"], Iu = {
	key: 0,
	class: "attachments",
	"aria-label": "已选附件"
}, Lu = ["src", "alt"], Ru = {
	key: 1,
	class: "attachment-icon"
}, zu = { class: "attachment-copy" }, Bu = ["title"], Vu = ["title"], Hu = [
	"aria-label",
	"disabled",
	"onClick"
], Uu = {
	key: 1,
	class: "attachment-error",
	role: "alert"
}, Wu = { class: "toolbar" }, Gu = ["disabled"], Ku = { class: "tool-select" }, qu = ["disabled"], Ju = ["value"], Yu = { class: "tool-select context" }, Xu = ["disabled"], Zu = ["value"], Qu = { id: "options" }, $u = {
	title: "问答设置",
	"aria-label": "问答设置"
}, ed = { class: "settings" }, td = ["value"], nd = ["disabled"], rd = { key: 0 }, id = ["disabled"], ad = ["disabled"], od = {
	key: 0,
	class: "provider-hint"
}, sd = {
	key: 1,
	class: "save-choice"
}, cd = ["disabled"], ld = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, ud = { class: "follow-top" }, dd = ["href", "title"], fd = ["disabled"], pd = { class: "follow-options" }, md = [
	"disabled",
	"aria-pressed",
	"onClick"
], hd = { class: "ask-grid" }, gd = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, _d = {
	key: 0,
	class: "asked"
}, vd = { class: "question-title" }, yd = {
	key: 0,
	class: "topic"
}, bd = ["href"], xd = {
	key: 0,
	class: "asked-attachments"
}, Sd = ["href", "title"], Cd = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, wd = { class: "spread" }, Td = { class: "row" }, Ed = {
	key: 0,
	class: "answer"
}, Dd = {
	key: 1,
	class: "answer"
}, Od = {
	key: 2,
	class: "panel"
}, kd = {
	key: 0,
	class: "muted"
}, Ad = {
	key: 3,
	class: "panel"
}, jd = ["innerHTML"], Md = { class: "spread" }, Nd = { class: "row" }, Pd = { class: "tile" }, Fd = ["onClick"], Id = {
	key: 0,
	class: "observation"
}, Ld = { class: "answer" }, Rd = ["data-ref"], zd = {
	key: 1,
	class: "observation"
}, Bd = { class: "answer" }, Vd = {
	key: 2,
	class: "muted"
}, Hd = {
	key: 3,
	class: "muted"
}, Ud = { key: 0 }, Wd = {
	key: 1,
	class: "route-summary"
}, Gd = {
	key: 2,
	class: "answer"
}, Kd = {
	key: 3,
	class: "muted"
}, qd = {
	key: 4,
	class: "row sources"
}, Jd = ["href"], Yd = ["data-ref"], Xd = {
	key: 4,
	class: "read-links row"
}, Zd = ["href"], Qd = ["href"], $d = { class: "line trace" }, ef = ["innerHTML"], tf = {
	key: 0,
	class: "muted"
}, nf = { class: "muted" }, rf = ["innerHTML"], af = ["href"], of = ["href"], sf = ["data-ref"], cf = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, lf = { class: "spread" }, uf = { class: "muted" }, df = {
	key: 0,
	class: "attachment-gallery"
}, ff = ["href", "title"], pf = ["src", "alt"], mf = {
	key: 1,
	class: "attachment-texts"
}, hf = { class: "spread" }, gf = ["href", "title"], _f = { class: "muted" }, vf = {
	key: 2,
	class: "attachment-files"
}, yf = ["href", "title"], bf = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, xf = { class: "panel quick" }, Sf = { class: "row" }, Cf = ["href"], wf = { class: "stack aside-ask" }, Tf = { class: "panel ideas" }, Ef = { class: "spread" }, Df = [
	"disabled",
	"data-ask",
	"onClick"
], Of = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, kf = { class: "spread" }, Af = 5, jf = 52428800, Mf = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", Nf = /*#__PURE__*/ Sl({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = Jc(), r = n.channel(), i = n.channel(), a = !1, o = [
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
		}, u = /* @__PURE__ */ Zt(null), d = q(() => S.value?.conversation?.needs_choice);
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
		let h = /* @__PURE__ */ F(!0), g = /* @__PURE__ */ F(""), _ = /* @__PURE__ */ F("auto"), v = /* @__PURE__ */ F(Qc.value.has(t.route.id) ? t.route.id : ""), y = /* @__PURE__ */ F({
			generator: Yc.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Yc.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), b = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F(""), S = /* @__PURE__ */ Zt(null), C = /* @__PURE__ */ F(""), w = /* @__PURE__ */ Zt(), T = /* @__PURE__ */ F(!0), E = /* @__PURE__ */ F(!1), D = /* @__PURE__ */ F(0), O = q(() => _.value === "auto" || _.value === "hybrid"), k = /* @__PURE__ */ F({
			material: "",
			answer: ""
		}), ee = /* @__PURE__ */ F("");
		function te(e) {
			e.type === "stage" && (ee.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (k.value[e.section] += e.text), e.type === "reset" && (k.value[e.section] = "");
		}
		function ne() {
			b.value && (r.cancel(), b.value = !1, ee.value = "", C.value = "已停止生成，输入内容已保留。");
		}
		function re() {
			return Te(x.value, T.value, a);
		}
		let A = /* @__PURE__ */ F([]), j = /* @__PURE__ */ F([]), ie = /* @__PURE__ */ F(), ae = /* @__PURE__ */ F(""), oe = q(() => A.value.some((e) => e.uploading)), se = q(() => D.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), ce = q(() => {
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
		}), le = q(() => {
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
		}), ue = q(() => le.value.filter((e) => e.kind === "image")), de = q(() => le.value.filter((e) => e.kind === "text")), fe = q(() => le.value.filter((e) => e.kind === "file"));
		function pe(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function he(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map($l).join(",");
		}
		function ge(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function _e(e) {
			let t = e.name || "附件";
			if (c.has(ge(t))) return t;
			let n = l[e.type];
			return n ? `${t}.${n}` : null;
		}
		function ve(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function ye() {
			ie.value?.click();
		}
		async function be(e) {
			if (b.value || oe.value) return $c("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				ae.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (A.value.length >= Af) {
						ae.value = `最多添加 ${Af} 个附件。`;
						break;
					}
					if (e.size > jf) {
						ae.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						ae.value = `附件内容为空：${t}`;
						continue;
					}
					let n = _e(e);
					if (!n) {
						ae.value = `暂不支持该文件类型：${t}`;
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
						].includes(ge(n)) ? "image" : "document",
						uploading: !0
					};
					A.value = [...A.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments" + (O.value ? "" : "?semantic=false"), t);
						A.value = A.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e);
					} catch (e) {
						A.value = A.value.filter((e) => e.key !== r.key), ae.value = `${t}：${e.message}`;
					}
				}
			}
		}
		async function xe(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await be(t);
		}
		function Se(e) {
			let t = [...e.dataTransfer?.files || []];
			t.length && (e.preventDefault(), be(t));
		}
		function Ce(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), be(t));
		}
		async function we(e) {
			if (!(b.value || e.uploading) && (ae.value = "", A.value = A.value.filter((t) => t.key !== e.key), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function Te(e, t = !1, n = !1) {
			if (b.value) return;
			if (oe.value) return $c("附件仍在上传，请稍候");
			if (!e.trim()) return $c("请先输入问题");
			let i = A.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			C.value = "", S.value = null, b.value = !0, x.value = e.trim(), j.value = i, T.value = t, a = n;
			let o = _.value;
			E.value = o.startsWith("compare");
			let s = !n && !E.value && O.value && y.value.generator === "lingshu";
			k.value = {
				material: "",
				answer: ""
			}, ee.value = "正在检索已发布资料";
			let c = r.start(), l = (e) => {
				c.current() && te(e);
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
				} : null, !t && g.value.trim() === x.value && (g.value = ""), A.value = [], ae.value = "";
			} catch (e) {
				if (!c.current()) return;
				C.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				c.current() && (b.value = !1), c.end();
			}
		}
		function Ee(e) {
			m(), Te(o[e]);
		}
		function De(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function Oe(e) {
			try {
				await navigator.clipboard.writeText(e), $c("已复制回答");
			} catch {
				$c("无法使用剪贴板，请选中文字复制");
			}
		}
		async function ke() {
			let e = i.start();
			try {
				let t = await Gc(() => $("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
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
		return Dr(() => n.dispose()), Cr(() => {
			if (ke(), il.value || rl.value) {
				let e = il.value;
				u.value = e?.parent || null, v.value = e?.topic || "", g.value = rl.value, rl.value = "", il.value = null, T.value = !1, document.getElementById("question")?.focus();
			} else Te(v.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(v.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Z(v.value) + "是什么意思？" : o[0], !v.value, !0);
		}), (e, t) => (B(), V("div", Mu, [
			U("section", Nu, [W(ju), U("div", Pu, [
				t[33] ||= U("h1", null, "心电知识问答", -1),
				t[34] ||= U("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
				U("form", {
					class: "composer",
					id: "qa",
					onSubmit: t[11] ||= gs((e) => Te(g.value), ["prevent"]),
					onDragover: t[12] ||= gs(() => {}, ["prevent"]),
					onDrop: Se
				}, [
					L(U("textarea", {
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => g.value = e,
						onKeydown: De,
						onPaste: Ce,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: v.value ? "输入关于" + I(Z)(v.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, Fu), [[J, g.value]]),
					A.value.length ? (B(), V("div", Iu, [(B(!0), V(z, null, R(A.value, (e) => (B(), V("div", {
						class: "attachment",
						key: e.key
					}, [
						e.kind === "image" && e.url ? (B(), V("img", {
							key: 0,
							src: e.url,
							alt: e.name,
							loading: "lazy"
						}, null, 8, Lu)) : (B(), V("span", Ru, [e.uploading ? (B(), H(I(lc), {
							key: 0,
							size: 18,
							class: "spin"
						})) : e.kind === "image" ? (B(), H(I(ac), {
							key: 1,
							size: 19
						})) : (B(), H(I(nc), {
							key: 2,
							size: 19
						}))])),
						U("span", zu, [U("b", { title: e.name }, M(e.name), 9, Bu), U("small", { title: e.warning || "" }, M(e.uploading ? "上传中…" : e.warning || ve(e.size)), 9, Vu)]),
						U("button", {
							type: "button",
							class: "plain attachment-remove",
							"aria-label": "移除 " + e.name,
							disabled: b.value || e.uploading,
							onClick: (t) => we(e)
						}, [W(I(zc), { size: 15 })], 8, Hu)
					]))), 128))])) : K("", !0),
					ae.value ? (B(), V("p", Uu, M(ae.value), 1)) : K("", !0),
					U("div", Wu, [
						U("button", {
							type: "button",
							class: "tool-select attach-btn",
							disabled: b.value || oe.value || A.value.length >= Af,
							title: "上传图片或文件，单个不超过 50 MB",
							"aria-label": "上传图片或文件，单个不超过 50 MB",
							onClick: ye
						}, [W(I(gc), { size: 17 }), U("span", null, "附件" + M(A.value.length ? ` ${A.value.length}/${Af}` : ""), 1)], 8, Gu),
						U("input", {
							ref_key: "attachmentInput",
							ref: ie,
							id: "attachment-input",
							type: "file",
							multiple: "",
							hidden: "",
							accept: Mf,
							onChange: xe
						}, null, 544),
						U("label", Ku, [
							W(I(Vs), { size: 17 }),
							U("span", null, M(s[_.value]), 1),
							W(I(Gs), { size: 14 }),
							L(U("select", {
								id: "mode",
								disabled: b.value,
								"onUpdate:modelValue": t[1] ||= (e) => _.value = e,
								"aria-label": "检索方式"
							}, [(B(), V(z, null, R(s, (e, t) => U("option", {
								value: t,
								key: t
							}, M(e), 9, Ju)), 64))], 8, qu), [[os, _.value]])
						]),
						U("label", Yu, [
							v.value ? (B(), H(I(zs), {
								key: 1,
								size: 16
							})) : (B(), H(I(yc), {
								key: 0,
								size: 16
							})),
							U("span", null, M(v.value ? I(Z)(v.value) : "关联术语"), 1),
							L(U("select", {
								id: "context",
								disabled: b.value,
								onChange: f,
								"aria-label": "上下文术语",
								"onUpdate:modelValue": t[2] ||= (e) => v.value = e
							}, [t[15] ||= U("option", { value: "" }, "无指定术语", -1), (B(!0), V(z, null, R(I(Xc), (e) => (B(), V("option", {
								value: e.id,
								key: e.id
							}, M(e.name), 9, Zu))), 128))], 40, Xu), [[os, v.value]])
						]),
						U("details", Qu, [U("summary", $u, [W(I(Ac), { size: 17 })]), U("div", ed, [
							U("label", null, [t[19] ||= G("回答生成", -1), U("select", {
								id: "generator",
								value: !O.value && y.value.generator === "lingshu" ? "extract" : y.value.generator,
								onChange: t[3] ||= (e) => y.value.generator = e.target.value
							}, [
								U("option", {
									value: "lingshu",
									disabled: !O.value
								}, "Lingshu-32B · 流式", 8, nd),
								t[16] ||= U("option", { value: "extract" }, "资料摘要", -1),
								t[17] ||= U("option", { value: "ollama" }, "Ollama", -1),
								t[18] ||= U("option", { value: "lora" }, "LoRA", -1)
							], 40, td)]),
							U("label", null, [t[21] ||= G("SAG2 本地评分", -1), L(U("select", {
								id: "scorer",
								"onUpdate:modelValue": t[4] ||= (e) => y.value.scorer = e
							}, [...t[20] ||= [
								U("option", { value: "rules" }, "原规则", -1),
								U("option", { value: "seeds" }, "模型评分", -1),
								U("option", { value: "rule_rerank" }, "规则评分与重排", -1),
								U("option", { value: "trained" }, "模型评分与重排", -1)
							]], 512), [[os, y.value.scorer]])]),
							U("label", null, [t[22] ||= G("候选上限", -1), L(U("input", {
								id: "budget",
								type: "number",
								required: "",
								min: "1",
								max: "48",
								"onUpdate:modelValue": t[5] ||= (e) => y.value.candidate_limit = e
							}, null, 512), [[
								J,
								y.value.candidate_limit,
								void 0,
								{ number: !0 }
							]])]),
							U("label", null, [t[23] ||= G("引用上限", -1), L(U("input", {
								id: "limit",
								type: "number",
								required: "",
								min: "1",
								max: "12",
								"onUpdate:modelValue": t[6] ||= (e) => y.value.limit = e
							}, null, 512), [[
								J,
								y.value.limit,
								void 0,
								{ number: !0 }
							]])]),
							U("label", null, [t[25] ||= G("复核方式", -1), L(U("select", {
								id: "reviewer",
								"onUpdate:modelValue": t[7] ||= (e) => y.value.reviewer = e
							}, [...t[24] ||= [U("option", { value: "none" }, "规则校验", -1), U("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[os, y.value.reviewer]])]),
							I(Yc).models?.reranker?.enabled && O.value ? (B(), V("label", rd, [t[28] ||= G(" Qwen 重排 ", -1), L(U("select", {
								id: "rerank",
								"onUpdate:modelValue": t[8] ||= (e) => y.value.rerank = e
							}, [
								U("option", {
									value: "jev",
									disabled: !I(Yc).models?.reranker?.adaptive
								}, "JEV 按需决定", 8, id),
								t[26] ||= U("option", { value: !0 }, "全量重排", -1),
								t[27] ||= U("option", { value: !1 }, "关闭重排", -1)
							], 512), [[os, y.value.rerank]])])) : K("", !0),
							U("div", null, [U("label", null, [L(U("input", {
								type: "checkbox",
								id: "relation",
								"onUpdate:modelValue": t[9] ||= (e) => y.value.relation_lookup = e
							}, null, 512), [[rs, y.value.relation_lookup]]), t[29] ||= G("补查中间关系", -1)]), U("label", null, [L(U("input", {
								type: "checkbox",
								id: "endpoint",
								"onUpdate:modelValue": t[10] ||= (e) => y.value.endpoint_lookup = e
							}, null, 512), [[rs, y.value.endpoint_lookup]]), t[30] ||= G("补查终点定义", -1)])]),
							t[31] ||= U("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
						])]),
						U("button", {
							id: "go",
							class: "primary",
							disabled: b.value || oe.value
						}, [G(M(b.value ? "检索中" : "提问") + " ", 1), W(I(Ls), { size: 18 })], 8, ad)
					])
				], 32),
				O.value ? (B(), V("p", od, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : K("", !0),
				I(Q)?.role === "user" ? (B(), V("label", sd, [L(U("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[13] ||= (e) => h.value = e,
					disabled: b.value
				}, null, 8, cd), [[rs, h.value]]), t[32] ||= G("保存到历史问答 · 不保存附件内容", -1)])) : K("", !0)
			])]),
			u.value ? (B(), V("section", ld, [U("div", ud, [
				U("strong", null, M(d.value ? "请选择指代对象" : v.value ? "正在追问" : "继续追问"), 1),
				U("a", {
					href: "#history/" + u.value.id,
					title: u.value.question
				}, M(u.value.question), 9, dd),
				U("button", {
					type: "button",
					class: "plain",
					disabled: b.value,
					onClick: m
				}, [W(I(zc), { size: 14 }), t[35] ||= G("新话题 ", -1)], 8, fd)
			]), U("div", pd, [(B(!0), V(z, null, R(u.value.topics, (e) => (B(), V("button", {
				key: e.id,
				disabled: b.value,
				"aria-pressed": v.value === e.id,
				onClick: (t) => p(e.id)
			}, [G(M(e.name) + " ", 1), W(I(Is), { size: 14 })], 8, md))), 128)), U("small", null, M(d.value ? "选中后确认上方问题，再点提问。" : v.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : K("", !0),
			U("div", hd, [U("section", gd, [
				x.value ? (B(), V("div", _d, [U("div", vd, [
					T.value ? (B(), V("span", yd, "示例")) : K("", !0),
					U("h2", null, M(x.value), 1),
					S.value?.conversation?.parent_id && !d.value ? (B(), V("a", {
						key: 1,
						class: "tag",
						href: "#history/" + S.value.conversation.parent_id
					}, "承接上一问 · " + M(S.value.conversation.context_entity ? I(Z)(S.value.conversation.context_entity) : "多项追问"), 9, bd)) : K("", !0)
				]), j.value.length ? (B(), V("div", xd, [(B(!0), V(z, null, R(j.value, (e) => (B(), V("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: e.name
				}, [e.kind === "image" ? (B(), H(I(ac), {
					key: 0,
					size: 13
				})) : (B(), H(I(nc), {
					key: 1,
					size: 13
				})), G(M(e.name), 1)], 8, Sd))), 128))])) : K("", !0)])) : K("", !0),
				b.value ? (B(), V("div", Cd, [
					U("div", wd, [U("div", Td, [
						W(I(Ps), { size: 20 }),
						G(M(ee.value), 1),
						t[36] ||= U("span", { class: "dots" }, "…", -1)
					]), U("button", {
						type: "button",
						onClick: ne
					}, "停止生成")]),
					k.value.material ? (B(), V("p", Ed, M(k.value.material), 1)) : K("", !0),
					k.value.answer ? (B(), V("p", Dd, M(k.value.answer), 1)) : K("", !0)
				])) : C.value ? (B(), V("div", Od, [
					t[37] ||= U("h3", null, "查询未完成", -1),
					U("p", null, M(C.value), 1),
					u.value ? K("", !0) : (B(), V("p", kd, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					U("button", { onClick: re }, "重新查询")
				])) : K("", !0),
				d.value ? (B(), V("div", Ad, [...t[38] ||= [U("h3", null, "需要补充", -1), U("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : K("", !0),
				S.value && E.value && !d.value ? (B(), V("div", {
					key: 4,
					innerHTML: I(au)(S.value)
				}, null, 8, jd)) : K("", !0),
				(B(!0), V(z, null, R(ce.value, ({ a: e, title: n, parts: r, keywords: i }) => (B(), V("article", {
					class: "panel answer-card",
					key: n
				}, [
					U("div", Md, [U("div", Nd, [
						U("span", Pd, [W(I(jc), { size: 18 })]),
						U("h2", null, M(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (B(), V("span", {
							key: 0,
							class: me(["verdict", e.status])
						}, [e.status === "answered" ? (B(), H(I(Ws), {
							key: 0,
							size: 15
						})) : K("", !0), G(M(I(dl)[e.status] || e.status), 1)], 2)) : K("", !0)
					]), U("button", {
						class: "plain",
						"aria-label": "复制回答",
						title: "复制回答",
						onClick: (t) => Oe([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
					}, [W(I(Xs), { size: 17 })], 8, Fd)]),
					e.lead && e.lead.text !== e.answer ? (B(), V("section", Id, [
						t[39] ||= U("h3", null, "Lingshu · 要点摘录", -1),
						U("p", Ld, M(e.lead.text), 1),
						(B(!0), V(z, null, R(e.lead.citations, (t) => (B(), V("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + M(e.citations.findIndex((e) => e.id === t) + 1), 9, Rd))), 128))
					])) : K("", !0),
					e.material_answer ? (B(), V("section", zd, [
						t[40] ||= U("h3", null, "附件解读 · Lingshu-32B", -1),
						U("p", Bd, M(e.material_answer), 1),
						t[41] ||= U("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : K("", !0),
					e.trace.lingshu?.material === "fallback" ? (B(), V("p", Vd, " 附件解读未完成，可查看下方原始附件。 ")) : K("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (B(), V("p", Hd, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : K("", !0),
					(B(!0), V(z, null, R(r, (t, n) => (B(), V("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (B(), V("h3", Ud, M(n + 1) + ". " + M(t.question), 1)) : K("", !0),
						t.trace.decision?.mode ? (B(), V("small", Wd, M(I(ru)(t.trace)), 1)) : K("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (B(), V("p", Gd, M(t.answer), 1)) : (B(), V("p", Kd, "知识库未检索到直接依据。")),
						t.claims.length ? (B(), V("div", qd, [t.trace.paths?.length && t.trace.entities.length ? (B(), V("a", {
							key: 0,
							class: "proof-link",
							href: he(t.trace)
						}, "查看证据路径 →", 8, Jd)) : K("", !0), (B(!0), V(z, null, R(pe(t, e), (e) => (B(), V("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							U("b", null, M(e.n), 1),
							G(M(I(vl)(e)) + " · 第 " + M(e.id.split(".").pop()) + " 段 ", 1),
							W(I(Is), { size: 14 })
						], 8, Yd))), 128))])) : K("", !0)
					]))), 128)),
					e.status === "answered" && i.length && I(Yc).textbooks?.books ? (B(), V("div", Xd, [
						W(I(zs), { size: 16 }),
						t[42] ||= G(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (B(), V("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(I(Z)(i[0]))
						}, "语义查原文 ↗", 8, Zd)) : K("", !0),
						(B(!0), V(z, null, R(i, (e) => (B(), V("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(I(Z)(e))
						}, M(I(Z)(e)) + " ↗", 9, Qd))), 128))
					])) : K("", !0),
					U("details", $d, [U("summary", null, [
						t[43] ||= U("span", { class: "trace-title" }, "检索过程", -1),
						U("span", null, M(e.trace.selected?.toUpperCase() || "分流") + "　·　" + M(e.trace.elapsed_ms) + " ms", 1),
						W(I(Gs), { size: 16 })
					]), (B(!0), V(z, null, R(r, (e, t) => (B(), V("div", {
						key: t,
						class: "trace-inner"
					}, [
						U("b", null, M(t + 1) + "　" + M(e.trace.selected?.toUpperCase() || "未检索") + "　" + M(e.trace.generator) + "　" + M(e.trace.entities.map(I(Z)).join("、")), 1),
						U("div", { innerHTML: I(iu)(e.trace) }, null, 8, ef),
						e.trace.candidates ? (B(), V("p", tf, " 召回 " + M(e.trace.candidates.retrieved) + " 段，候选 " + M(e.trace.candidates.eligible) + " 段。 ", 1)) : K("", !0),
						U("p", nf, M(e.trace.fallback ? "图服务不可用，已回退。" : "") + M(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + M(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						U("div", { innerHTML: I(nu)(e.trace) }, null, 8, rf),
						(B(!0), V(z, null, R(e.trace.paths, (e, t) => (B(), V("div", {
							class: "edge",
							key: t
						}, [
							U("a", { href: "#wiki/" + e.from }, M(I(Z)(e.from)), 9, af),
							G(" → " + M(e.predicate) + " → ", 1),
							U("a", { href: "#wiki/" + e.to }, M(I(Z)(e.to)), 9, of),
							U("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, sf)
						]))), 128))
					]))), 128))])
				]))), 128)),
				S.value && le.value.length ? (B(), V("section", cf, [
					U("div", lf, [U("h3", null, [W(I(gc), { size: 19 }), t[44] ||= G("附件参考", -1)]), U("small", uf, M(le.value.length) + " 条", 1)]),
					t[45] ||= U("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					ue.value.length ? (B(), V("div", df, [(B(!0), V(z, null, R(ue.value, (e) => (B(), V("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [U("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, pf), U("span", null, M(e.name), 1)], 8, ff))), 128))])) : K("", !0),
					de.value.length ? (B(), V("div", mf, [(B(!0), V(z, null, R(de.value, (e) => (B(), V("article", {
						class: "attachment-text",
						key: e.id
					}, [U("div", hf, [U("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [W(I(nc), { size: 15 }), G(M(e.name), 1)], 8, gf), U("small", _f, M(e.match === "preview" ? "正文预览" : e.section), 1)]), U("p", null, M(e.text), 1)]))), 128))])) : K("", !0),
					fe.value.length ? (B(), V("div", vf, [(B(!0), V(z, null, R(fe.value, (e) => (B(), V("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [W(I(nc), { size: 15 }), G(M(e.name), 1)], 8, yf))), 128))])) : K("", !0)
				])) : S.value && j.value.length ? (B(), V("section", bf, [U("h3", null, [W(I(gc), { size: 19 }), t[46] ||= G("附件参考", -1)]), t[47] ||= U("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : K("", !0),
				U("section", xf, [t[48] ||= U("h3", null, "术语速查", -1), U("div", Sf, [(B(!0), V(z, null, R([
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
				].filter((e) => I(Qc).has(e)), (e) => (B(), V("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, M(I(Z)(e)), 9, Cf))), 128))])])
			]), U("aside", wf, [U("section", Tf, [U("div", Ef, [U("h3", null, [W(I(cc), { size: 19 }), t[49] ||= G("推荐问题", -1)]), U("button", {
				class: "plain swap",
				onClick: t[14] ||= (e) => D.value = 1 - D.value
			}, [W(I(Cc), { size: 14 }), t[50] ||= G("换一换", -1)])]), W(ro, {
				name: "page",
				mode: "out-in"
			}, {
				default: In(() => [(B(), V("div", { key: D.value }, [(B(!0), V(z, null, R(se.value, (e) => (B(), V("button", {
					class: "example",
					disabled: b.value || oe.value,
					key: e,
					"data-ask": e,
					onClick: (t) => Ee(e)
				}, [G(M(o[e]), 1), W(I(Is), { size: 16 })], 8, Df))), 128))]))]),
				_: 1
			})]), U("a", Of, [
				U("div", kf, [t[51] ||= U("small", null, "PTB-XL　/　00009", -1), W(I(Is), { size: 20 })]),
				t[52] ||= U("h3", null, "从一段心电波形开始", -1),
				w.value ? (B(), H(xu, {
					key: 0,
					wave: w.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : K("", !0),
				t[53] ||= U("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-ee4409f8"]]), Pf = { class: "heading" }, Ff = { key: 0 }, If = { class: "grid reverse" }, Lf = { class: "panel directory" }, Rf = { class: "search-field" }, zf = {
	class: "list",
	id: "terms"
}, Bf = ["data-wiki", "onClick"], Vf = { key: 0 }, Hf = {
	id: "entry",
	class: "stack"
}, Uf = {
	key: 0,
	class: "panel"
}, Wf = { class: "panel" }, Gf = { class: "spread" }, Kf = { class: "tag" }, qf = ["href"], Jf = {
	key: 0,
	class: "tag warn"
}, Yf = { class: "muted" }, Xf = ["data-ref"], Zf = ["data-ref"], Qf = { class: "panel" }, $f = { class: "spread" }, ep = { class: "tag" }, tp = ["href"], np = {
	key: 0,
	class: "network"
}, rp = ["href"], ip = { class: "predicate" }, ap = ["data-ref"], op = ["href"], sp = {
	key: 1,
	class: "muted"
}, cp = { class: "row line" }, lp = ["href"], up = {
	key: 2,
	class: "loading"
}, dp = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ Zt(null), a = /* @__PURE__ */ Zt([]), o = /* @__PURE__ */ F("本地发布记录"), s = /* @__PURE__ */ F(""), c = q(() => [...new Set(Xc.value.map((e) => e.kind))]), l = q(() => {
			let e = _l(r.value);
			return Xc.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => _l(t).includes(e))));
		}), u = q(() => new Set(i.value.definitions.map((e) => e.citation))), d = q(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
		async function f() {
			s.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await $(e), n = t.relations;
				if (Yc.value.neo4j === "ready") try {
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
		return Cr(f), (e, m) => (B(), V("div", null, [U("div", Pf, [m[2] ||= U("h1", null, "术语百科", -1), I(Yc).inventory ? (B(), V("p", Ff, M(I(Xc).length.toLocaleString()) + " 个术语 · " + M(I(Yc).published_sources.toLocaleString()) + " 条来源记录 · " + M(I(Yc).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : K("", !0)]), U("div", If, [U("aside", Lf, [
			U("label", Rf, [W(I(Tc), { size: 17 }), L(U("input", {
				id: "filter",
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[J, r.value]])]),
			L(U("select", {
				id: "term-kind",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [m[3] ||= U("option", { value: "" }, "全部类别", -1), (B(!0), V(z, null, R(c.value, (e) => (B(), V("option", { key: e }, M(e), 1))), 128))], 512), [[os, n.value]]),
			U("div", zf, [(B(!0), V(z, null, R(l.value, (e) => (B(), V("button", {
				class: me({ sel: e.id === I(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [G(M(e.name) + " ", 1), U("small", null, M(e.id), 1)], 10, Bf))), 128)), l.value.length ? K("", !0) : (B(), V("p", Vf, "暂无匹配条目"))])
		]), U("div", Hf, [s.value ? (B(), V("section", Uf, [G(M(s.value) + " ", 1), U("button", { onClick: f }, "重试")])) : i.value ? (B(), V(z, { key: 1 }, [U("section", Wf, [
			U("div", Gf, [U("h2", null, [G(M(i.value.name) + " ", 1), U("span", Kf, M(i.value.kind), 1)]), U("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [m[4] ||= G("围绕此术语提问 ", -1), W(I(Fs), { size: 16 })], 8, qf)]),
			i.value.kind === "HPO 关联索引" ? (B(), V("p", Jf, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : K("", !0),
			U("p", Yf, "名称与别名　" + M(i.value.aliases.join(" / ")), 1),
			(B(!0), V(z, null, R(d.value, (e) => (B(), V("div", {
				class: "line",
				key: e.citation
			}, [
				U("small", null, M(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				U("p", null, M(e.text), 1),
				U("button", {
					class: "ref",
					"data-ref": e.citation
				}, M(I(vl)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, Xf)
			]))), 128)),
			(B(!0), V(z, null, R(i.value.misconceptions, (e) => (B(), V("blockquote", { key: e.citation }, [G(" 易混点　" + M(e.text) + " ", 1), U("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, Zf)]))), 128))
		]), U("section", Qf, [
			U("div", $f, [
				U("h2", null, [W(I(Rc), { size: 21 }), m[5] ||= G("关系图谱", -1)]),
				U("span", ep, M(o.value), 1),
				U("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, tp)
			]),
			a.value.length ? (B(), V("div", np, [(B(!0), V(z, null, R(a.value, (e, n) => (B(), V("div", {
				class: "connection",
				key: n
			}, [
				U("a", {
					class: me(["concept", { selected: e.from === I(t) }]),
					href: "#wiki/" + e.from
				}, [U("small", null, M(I(Qc).get(e.from)?.kind), 1), U("b", null, M(I(Z)(e.from)), 1)], 10, rp),
				U("div", ip, [
					U("span", null, M(e.relation), 1),
					m[6] ||= U("div", { class: "arrow" }, null, -1),
					U("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, ap)
				]),
				U("a", {
					class: me(["concept", { selected: e.to === I(t) }]),
					href: "#wiki/" + e.to
				}, [U("small", null, M(I(Qc).get(e.to)?.kind), 1), U("b", null, M(I(Z)(e.to)), 1)], 10, op)
			]))), 128))])) : (B(), V("p", sp, "暂无已发布的关系。")),
			U("div", cp, [m[7] ||= G(" 同段出现 ", -1), (B(!0), V(z, null, R(i.value.related, (e) => (B(), V("a", {
				key: e,
				href: "#wiki/" + e
			}, M(I(Z)(e)), 9, lp))), 128))])
		])], 64)) : (B(), V("p", up, "正在查找术语…"))])])]));
	}
}, fp = { class: "books-page stack" }, pp = { class: "heading" }, mp = { key: 0 }, hp = { class: "picker" }, gp = ["value"], _p = ["disabled"], vp = ["value"], yp = { class: "primary" }, bp = { class: "row semantic-options" }, xp = { key: 0 }, Sp = { key: 1 }, Cp = {
	class: "row",
	id: "examples"
}, wp = ["onClick"], Tp = {
	key: 0,
	role: "alert"
}, Ep = { class: "spread" }, Dp = { id: "total" }, Op = {
	key: 0,
	class: "muted"
}, kp = {
	key: 1,
	class: "muted"
}, Ap = {
	class: "stack",
	id: "blocks"
}, jp = { class: "spread" }, Mp = { class: "tag" }, Np = { key: 0 }, Pp = { lang: "en" }, Fp = { class: "spread line" }, Ip = { class: "row" }, Lp = ["href"], Rp = ["href"], zp = ["href"], Bp = { key: 0 }, Vp = {
	key: 2,
	class: "row pager"
}, Hp = ["disabled"], Up = ["disabled"], Wp = {
	key: 2,
	id: "catalog"
}, Gp = ["href"], Kp = { class: "cover" }, qp = { class: "muted" }, Jp = { class: "spread" }, Yp = { class: "panel" }, Xp = ["href"], Zp = ["href"], Qp = /*#__PURE__*/ Sl({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ F(t.get("book") || ""), r = /* @__PURE__ */ F(t.get("chapter") || ""), i = /* @__PURE__ */ F(t.get("q") || ""), a = /* @__PURE__ */ F(t.get("semantic") === "true"), o = Number(t.get("offset") || 0), s = /* @__PURE__ */ Zt({}), c = /* @__PURE__ */ Zt(), l = /* @__PURE__ */ Zt(), u = /* @__PURE__ */ F(""), d = q(() => s.value[n.value]?.chapters || {}), f = [
			ic,
			Mc,
			Bs,
			Ps,
			Hs,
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
		Cr(async () => {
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
		return (e, t) => (B(), V("div", fp, [
			U("div", pp, [t[7] ||= U("h1", null, "开放教材库", -1), c.value ? (B(), V("p", mp, M(Object.keys(s.value).length) + " 本教材 · " + M(c.value.chapters) + " 章 · " + M(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : K("", !0)]),
			U("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: gs(m, ["prevent"])
			}, [
				U("div", hp, [
					U("label", null, [t[9] ||= G("教材", -1), L(U("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= U("option", { value: "" }, "全部教材", -1), (B(!0), V(z, null, R(s.value, (e, t) => (B(), V("option", {
						value: t,
						key: t
					}, M(e.name), 9, gp))), 128))], 544), [[os, n.value]])]),
					U("label", null, [t[11] ||= G("章节", -1), L(U("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= U("option", { value: "" }, "全部章节", -1), (B(!0), V(z, null, R(d.value, (e, t) => (B(), V("option", {
						key: t,
						value: t
					}, " 第 " + M(e.number) + " 章 · " + M(e.name), 9, vp))), 128))], 8, _p), [[os, r.value]])]),
					U("label", null, [t[12] ||= G("正文检索", -1), L(U("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[J, i.value]])]),
					U("button", yp, [W(I(Tc), { size: 16 }), t[13] ||= G("检索", -1)])
				]),
				U("div", bp, [
					U("label", null, [L(U("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[rs, a.value]]), t[14] ||= G(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (B(), V("small", xp, "已索引 " + M(c.value.vectors.indexed.toLocaleString()) + " / " + M(c.value.count.toLocaleString()) + " 段", 1)) : K("", !0),
					a.value ? (B(), V("small", Sp, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : K("", !0)
				]),
				U("div", Cp, [t[15] ||= U("small", null, "常用主题", -1), (B(), V(z, null, R([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => U("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => g(e)
				}, M(e), 9, wp)), 64))])
			], 32),
			u.value ? (B(), V("p", Tp, [G(M(u.value) + " ", 1), t[16] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)])) : l.value ? (B(), V(z, { key: 1 }, [
				U("div", Ep, [U("h2", Dp, M(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (B(), V("p", Op, " 未取得可用的语义候选，已按关键词搜索。 ")) : K("", !0),
				l.value.vectors?.status === "partial" ? (B(), V("p", kp, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : K("", !0),
				U("div", Ap, [(B(!0), V(z, null, R(l.value.items, (e) => (B(), V("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					U("div", jp, [U("h3", null, M(s.value[e.book].name) + " · 第 " + M(s.value[e.book].chapters[e.chapter].number) + " 章 " + M(s.value[e.book].chapters[e.chapter].name), 1), U("span", Mp, "本地段号 " + M(e.seq), 1)]),
					U("small", null, M(e.part) + "　" + M(e.heading), 1),
					e.summary ? (B(), V("blockquote", Np, "中文摘要　" + M(e.summary), 1)) : K("", !0),
					U("p", Pp, M(e.body), 1),
					U("div", Fp, [U("small", null, M(s.value[e.book].title) + " · Open RN · " + M(s.value[e.book].year) + " · CC BY 4.0", 1), U("div", Ip, [
						U("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, Lp),
						U("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Rp),
						U("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, zp)
					])])
				]))), 128)), l.value.items.length ? K("", !0) : (B(), V("p", Bp, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || I(o) ? (B(), V("div", Vp, [
					U("button", {
						id: "prev",
						disabled: I(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [W(I(Ks), { size: 17 }), t[18] ||= G("上一页", -1)], 8, Hp),
					G(M(1 + Math.floor(I(o) / 8)) + " / " + M(Math.ceil(l.value.total / 8)), 1),
					U("button", {
						id: "next",
						disabled: I(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= G(" 下一页", -1), W(I(qs), { size: 17 })], 8, Up)
				])) : K("", !0)
			], 64)) : c.value ? (B(), V("div", Wp, [(B(!0), V(z, null, R(Object.entries(s.value), ([e, t], n) => (B(), V("a", {
				class: "panel bookcard",
				key: e,
				href: p({ book: e }),
				style: le({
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
			}, [U("div", Kp, [(B(), H(Pr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), U("span", null, "OPEN RN　/　0" + M(n + 1), 1)]), U("div", null, [
				U("small", null, M(t.year) + " · " + M(t.edition) + " edition", 1),
				U("h2", null, M(t.name), 1),
				U("div", qp, M(t.title), 1),
				U("div", Jp, [G(M(Object.keys(t.chapters).length) + " 章 · " + M(t.count.toLocaleString()) + " 段 ", 1), W(I(Fs), { size: 17 })])
			])], 12, Gp))), 128))])) : K("", !0),
			t[22] ||= U("div", { class: "spread" }, [U("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), U("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			U("details", Yp, [
				t[20] ||= U("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= U("p", null, [
					G(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					U("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					G("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(B(!0), V(z, null, R(s.value, (e) => (B(), V("p", { key: e.url }, [
					U("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, M(e.title), 9, Xp),
					G(" · " + M(e.year) + " · " + M(e.editors.join(" & ")) + " (eds.) · ", 1),
					U("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, Zp)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]), $p = {
	key: 0,
	class: "panel"
}, em = {
	key: 1,
	class: "grid ecg-view"
}, tm = { class: "panel" }, nm = { class: "spread" }, rm = { class: "row" }, im = ["disabled"], am = ["value"], om = {
	key: 0,
	value: "file",
	disabled: ""
}, sm = ["value"], cm = {
	id: "waveSource",
	class: "muted"
}, lm = {
	class: "wave",
	id: "plot"
}, um = { class: "spread line" }, dm = ["href"], fm = { class: "stack" }, pm = { class: "panel" }, mm = { id: "prediction" }, hm = { class: "muted" }, gm = { class: "spread" }, _m = { class: "meter" }, vm = { class: "spread" }, ym = ["href"], bm = { key: 1 }, xm = { key: 0 }, Sm = {
	key: 1,
	class: "line"
}, Cm = { class: "panel" }, wm = { class: "row" }, Tm = ["disabled"], Em = {
	id: "importStatus",
	role: "status"
}, Dm = {
	key: 2,
	class: "loading"
}, Om = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ F("0,1,2"), r = /* @__PURE__ */ F(t), i = /* @__PURE__ */ F([]), a = /* @__PURE__ */ F({}), o = /* @__PURE__ */ Zt(), s = /* @__PURE__ */ Zt(), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(""), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(!1), p = q(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function m() {
			d.value = "";
			try {
				[i.value, a.value, o.value] = await Promise.all([
					$("/api/samples"),
					$("/api/ecg/model"),
					$("/api/samples/" + encodeURIComponent(t))
				]), s.value = o.value;
			} catch (e) {
				d.value = e.message;
			}
		}
		function h() {
			r.value === t ? (s.value = o.value, u.value = "", n.value = "0,1,2") : location.hash = "ecg/" + r.value;
		}
		function g() {
			let e = document.createElement("a");
			e.href = URL.createObjectURL(new Blob([JSON.stringify(o.value.wave)], { type: "application/json" })), e.download = t + ".json", e.click(), setTimeout(() => URL.revokeObjectURL(e.href), 3e3);
		}
		async function _(e) {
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
		return Cr(m), (e, v) => (B(), V("div", null, [v[16] ||= U("div", { class: "heading" }, [U("h1", null, "十二导联心电样例"), U("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (B(), V("section", $p, [G(M(d.value) + " ", 1), U("button", { onClick: m }, "重试")])) : s.value ? (B(), V("div", em, [U("section", tm, [
			U("div", nm, [U("div", rm, [L(U("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": v[0] ||= (e) => r.value = e,
				onChange: h
			}, [(B(!0), V(z, null, R(i.value, (e) => (B(), V("option", {
				value: e.id,
				key: e.id
			}, M(e.id.toUpperCase()), 9, am))), 128)), r.value === "file" ? (B(), V("option", om, "已导入教学波形")) : K("", !0)], 40, im), [[os, r.value]]), L(U("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": v[1] ||= (e) => n.value = e
			}, [
				v[4] ||= U("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				v[5] ||= U("option", { value: "3,4,5" }, "加压导联", -1),
				v[6] ||= U("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				v[7] ||= U("option", { value: "all" }, "全部 12 导联", -1),
				(B(!0), V(z, null, R(s.value.wave.leads, (e, t) => (B(), V("option", {
					key: t,
					value: String(t)
				}, M(e), 9, sm))), 128))
			], 512), [[os, n.value]])]), U("button", {
				class: "btn",
				onClick: v[2] ||= (e) => f.value = !f.value
			}, [(B(), H(Pr(f.value ? I(_c) : I(vc)), { size: 15 })), G(M(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			U("p", cm, M(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + I(t).toUpperCase()), 1),
			U("div", lm, [(B(), H(xu, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: p.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			U("div", um, [v[8] ||= U("small", null, "10 秒　/　100 Hz　/　mV", -1), L(U("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, dm), [[So, r.value !== "file"]])])
		]), U("aside", fm, [U("section", pm, [U("h2", null, [W(I(wc), { size: 20 }), v[9] ||= G("模型候选标签", -1)]), U("div", mm, [
			U("p", hm, M(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(B(!0), V(z, null, R(s.value.inference.candidates, (e) => (B(), V("div", {
				class: "line",
				key: e.entity
			}, [
				U("div", gm, [U("b", null, M(e.label) + "　" + M(I(Z)(e.entity)), 1), U("strong", null, M(e.score.toFixed(3)), 1)]),
				U("div", _m, [U("i", { style: le({ width: e.score * 100 + "%" }) }, null, 4)]),
				U("div", vm, [U("small", null, "阈值 " + M(e.threshold.toFixed(3)), 1), e.wiki_url ? (B(), V("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, ym)) : (B(), V("span", bm, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? K("", !0) : (B(), V("p", xm, M(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (B(), V("details", Sm, [v[10] ||= U("summary", null, "数据集原始标注", -1), U("pre", null, M(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : K("", !0)
		])]), U("section", Cm, [
			v[13] ||= U("h3", null, "导入教学波形", -1),
			v[14] ||= U("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			U("div", wm, [U("button", {
				id: "save",
				onClick: g
			}, [W(I(Qs), { size: 15 }), v[11] ||= G("导出示例", -1)]), U("button", {
				class: "primary",
				id: "open",
				onClick: v[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [W(I(Ic), { size: 15 }), v[12] ||= G("导入分析 ", -1)], 8, Tm)]),
			U("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: _
			}, null, 544),
			U("p", Em, M(u.value), 1)
		])])])) : (B(), V("div", Dm, [W(I(Ps)), v[15] ||= G("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function km() {
	let e = (e) => document.getElementById(e), t = Jc(), n = t.channel(), r = {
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
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = Zl(a?.url);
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
			let e = await Gc(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw X(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = Hc(e.headers.get("Retry-After"));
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
			t.current() && !X(e) && g(e);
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
var Am = { class: "stack evaluate" }, jm = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return Cr(() => {
			t = km();
		}), Dr(() => t?.()), (e, t) => (B(), V("div", Am, [...t[0] ||= [U("div", { class: "spread" }, [U("div", null, [
			U("h1", null, "多跳问题完整回答率"),
			U("p", {
				id: "meta",
				class: "muted",
				role: "status"
			}, "读取本地评测记录…"),
			U("button", {
				type: "button",
				id: "retry",
				hidden: ""
			}, "重试读取")
		]), U("div", { class: "row" }, [
			U("a", {
				class: "btn",
				href: "/ui/book-study.html"
			}, "教材题验收 ↗"),
			U("select", {
				id: "dataset",
				"aria-label": "内置题集"
			}, [
				U("option", { value: "bridge" }, "新题 · 关系与终点补查"),
				U("option", { value: "bridge-terminal" }, "新题 · 仅补终点"),
				U("option", { value: "bridge-replay" }, "同题复测 · 问法修复后"),
				U("option", { value: "bridge-regression" }, "旧题 · 修复后回归"),
				U("option", { value: "mixed" }, "跨来源 · 48 题"),
				U("option", { value: "mixed-lookup" }, "跨来源 · 终点补查"),
				U("option", { value: "hpo" }, "独立首测 · HPO 60 题"),
				U("option", { value: "hpo-lookup" }, "补查复测 · 同一批 60 题"),
				U("option", { value: "hpo-confirm" }, "第二批首测 · 52 题"),
				U("option", { value: "hpo-repaired" }, "拆问修复复测 · 52 题"),
				U("option", { value: "passages" }, "原心电库 · 36 题")
			]),
			U("button", {
				type: "button",
				id: "import"
			}, "打开本地报告"),
			U("input", {
				type: "file",
				hidden: "",
				id: "file",
				accept: ".json"
			}),
			U("a", {
				id: "download",
				href: "/api/evaluation/bridge",
				download: "bridge.json"
			}, "下载内置报告 ↓")
		])], -1), ma("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
}, Mm = { class: "network-view" }, Nm = {
	key: 0,
	class: "panel atlas"
}, Pm = { class: "spread atlas-tools" }, Fm = ["value"], Im = ["value"], Lm = {
	class: "levels",
	"aria-label": "展开层数"
}, Rm = [
	"data-depth",
	"aria-pressed",
	"onClick"
], zm = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Bm = {
	key: 0,
	class: "panel"
}, Vm = {
	key: 1,
	id: "exploreArea"
}, Hm = { class: "atlas-grid" }, Um = { class: "map-wrap" }, Wm = { class: "map-key" }, Gm = { key: 0 }, Km = { class: "spread" }, qm = { class: "tag" }, Jm = { class: "row map-nav" }, Ym = ["href"], Xm = ["href"], Zm = ["href"], Qm = { key: 0 }, $m = ["data-index"], eh = ["data-select", "onClick"], th = ["data-select", "onClick"], nh = ["data-ref"], rh = {
	key: 1,
	class: "muted"
}, ih = { class: "map-note" }, ah = { key: 1 }, oh = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (Qc.value.has("QT") ? "QT" : Xc.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ F(2), i = /* @__PURE__ */ Zt(null), a = /* @__PURE__ */ Zt(null), o = /* @__PURE__ */ F(""), s = /* @__PURE__ */ F(), c = /* @__PURE__ */ F(), l = q(() => i.value?.source === "sqlite"), u = 0;
		function d(e) {
			location.hash = "network/" + e.target.value;
		}
		function f(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf($l(e)) - [...n].indexOf($l(t)));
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
		async function p(e) {
			let c = ++u;
			r.value = e, i.value = null, o.value = "", a.value = null;
			try {
				let r = await $("/api/explore/" + encodeURIComponent(t) + "?depth=" + e);
				if (c !== u) return;
				i.value = r, await Sn(), c === u && s.value && tu(s.value, r, n, f);
			} catch (e) {
				u === c && (o.value = e.message);
			}
		}
		return Cr(() => {
			t && p(n.size > 2 ? 3 : 2);
		}), Dr(() => u++), (e, u) => (B(), V("div", Mm, [u[6] ||= U("div", { class: "heading" }, [U("h1", null, "心电知识图谱"), U("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), I(t) ? (B(), V("section", Nm, [U("div", Pm, [
			U("label", null, [u[1] ||= G("中心术语 ", -1), U("select", {
				id: "origin",
				value: I(t),
				onChange: d
			}, [(B(!0), V(z, null, R(I(Xc), (e) => (B(), V("option", {
				key: e.id,
				value: e.id
			}, M(e.name) + " · " + M(e.id), 9, Im))), 128))], 40, Fm)]),
			U("div", Lm, [(B(), V(z, null, R([
				1,
				2,
				3
			], (e) => U("button", {
				key: e,
				"data-depth": e,
				"aria-pressed": r.value === e,
				onClick: (t) => p(e)
			}, M(e) + " 层 ", 9, Rm)), 64))]),
			U("span", zm, M(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
		]), o.value ? (B(), V("p", Bm, [G(M(o.value) + " ", 1), U("button", {
			id: "reloadMap",
			onClick: u[0] ||= (e) => p(r.value)
		}, "重试")])) : i.value ? (B(), V("div", Vm, [U("div", Hm, [U("div", Um, [
			(B(), V("svg", {
				ref_key: "svg",
				ref: s,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			U("div", Wm, [
				u[2] ||= U("span", null, "中心", -1),
				u[3] ||= U("span", null, "直接关联", -1),
				u[4] ||= U("span", null, "间接关联", -1),
				I(n).size ? (B(), V("span", Gm, "引用路径")) : K("", !0)
			]),
			u[5] ||= U("div", { class: "zoom" }, [
				U("button", {
					id: "zoomOut",
					"aria-label": "缩小"
				}, "−"),
				U("button", { id: "fitMap" }, "复位"),
				U("button", {
					id: "zoomIn",
					"aria-label": "放大"
				}, "＋")
			], -1)
		]), U("aside", {
			id: "inspector",
			ref_key: "pane",
			ref: c,
			"aria-live": "polite"
		}, [a.value ? (B(), V(z, { key: 0 }, [
			U("div", Km, [U("h2", null, M(a.value.n.name), 1), U("span", qm, M(a.value.n.kind), 1)]),
			U("div", Jm, [
				U("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Ym),
				U("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, Xm),
				a.value.n.id === I(t) ? K("", !0) : (B(), V("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, Zm))
			]),
			(B(!0), V(z, null, R(a.value.groups, (e) => (B(), V("section", {
				key: a.value.n.id + e.path,
				class: me({ "route-proof": e.path })
			}, [
				U("h3", null, M(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && I(n).size !== e.list.length ? (B(), V("small", Qm, "当前层数或版本未覆盖全部引用，请重新核对。")) : K("", !0),
				(B(!0), V(z, null, R(e.list, (e) => (B(), V("div", {
					key: I($l)(e),
					"data-index": [...I(n)].indexOf(I($l)(e)) + 1,
					class: me(["fact", { picked: e === a.value.focus }])
				}, [U("div", null, [
					U("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, M(I(Z)(e.from)), 9, eh),
					U("span", null, M(e.predicate) + " → ", 1),
					U("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, M(I(Z)(e.to)), 9, th)
				]), U("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + M(e.support.split(".").pop()) + " 段 ↗ ", 9, nh)], 10, $m))), 128)),
				!e.path && !e.list.length ? (B(), V("p", rh, "还没有已发布的关系。")) : K("", !0)
			], 2))), 128))
		], 64)) : K("", !0)], 512)]), U("div", ih, " 拖动节点可调整布局，拖动空白处可平移。" + M(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + M(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : K("", !0)])) : (B(), V("p", ah, "暂无已发布的术语。"))]));
	}
}, sh = {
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
}, ch = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, lh = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, uh = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function dh(e) {
	return sh[e] || `未识别原因（${e || "unknown"}）`;
}
function fh(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function ph(e) {
	return e === "withdrawn" || e === "superseded";
}
function mh(e) {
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
function hh(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: fh(t).map((e) => ({
			code: e,
			label: dh(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: dh(t)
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
function gh(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = hh(t);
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
var _h = ["open"], vh = { class: "form-grid" }, yh = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], bh = { id: "entityKeys" }, xh = ["value"], Sh = { class: "form-grid" }, Ch = ["data-key", "onUpdate:modelValue"], wh = ["onUpdate:modelValue"], Th = ["onClick"], Eh = { class: "form-grid" }, Dh = ["onUpdate:modelValue"], Oh = ["onUpdate:modelValue"], kh = ["value"], Ah = ["data-key", "onUpdate:modelValue"], jh = { class: "form-grid" }, Mh = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], Nh = ["onClick"], Ph = ["onClick"], Fh = ["onClick"], Ih = {
	class: "edit-error",
	role: "status"
}, Lh = {
	__name: "Draft",
	props: {
		article: Object,
		existing: Boolean
	},
	emits: ["dirty", "save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(""), s = {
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
		let p = /* @__PURE__ */ F(f(n.article)), m = (e) => e.split("\n").map((e) => e.trim()).filter(Boolean);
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
		return (t, n) => (B(), V("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= U("summary", null, "编辑资料并另存草稿", -1),
			U("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + M(i.value ? "表单" : " JSON"), 1),
			L(U("div", {
				class: "fields",
				onInput: v
			}, [
				U("div", vh, [(B(), V(z, null, R(c, (t, n) => U("label", { key: n }, [G(M(t), 1), L(U("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, yh), [[ds, p.value[n]]])])), 64))]),
				n[6] ||= U("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				U("datalist", bh, [(B(!0), V(z, null, R(p.value.entities, (e, t) => (B(), V("option", {
					value: e.id,
					key: t
				}, M(e.name), 9, xh))), 128))]),
				(B(!0), V(z, null, R(p.value.entities, (e, t) => (B(), V("fieldset", {
					class: "entity",
					key: t
				}, [
					U("legend", null, "实体 " + M(t + 1), 1),
					U("div", Sh, [(B(), V(z, null, R(l, (t, n) => U("label", { key: n }, [G(M(t), 1), L(U("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, Ch), [[J, e[n]]])])), 64)), U("label", null, [n[3] ||= G("别名（每行一个，可选）", -1), L(U("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, wh), [[J, e.aliases]])])]),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, Th)
				]))), 128)),
				U("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(B(!0), V(z, null, R(p.value.passages, (e, t) => (B(), V("fieldset", {
					class: "passage",
					key: t
				}, [
					U("legend", null, "证据段落 " + M(t + 1), 1),
					U("div", Eh, [U("label", null, [n[4] ||= G("章节或页码", -1), L(U("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, Dh), [[J, e.section]])]), U("label", null, [n[5] ||= G("段落类型", -1), L(U("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(B(), V(z, null, R(s, (e, t) => U("option", {
						key: t,
						value: t
					}, M(e), 9, kh)), 64))], 40, Oh), [[os, e.kind]])])]),
					(B(), V(z, null, R(u, (t, n) => U("label", { key: n }, [G(M(t), 1), L(U("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, Ah), [[J, e[n]]])])), 64)),
					(B(!0), V(z, null, R(e.relations, (t, n) => (B(), V("fieldset", {
						class: "relation",
						key: n
					}, [
						U("legend", null, "关系 " + M(n + 1), 1),
						U("div", jh, [(B(), V(z, null, R(d, (e, n) => U("label", { key: n }, [G(M(e), 1), L(U("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, Mh), [[J, t[n]]])])), 64))]),
						U("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, Nh)
					]))), 128)),
					U("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Ph),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Fh)
				]))), 128)),
				U("button", {
					"data-add": "passage",
					onClick: n[1] ||= (e) => _(p.value.passages, null, {
						kind: "definition",
						entities: "",
						terms: "",
						relations: []
					})
				}, " ＋ 添加段落 ")
			], 544), [[So, !i.value]]),
			L(U("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[So, i.value], [J, a.value]]),
			U("p", Ih, M(o.value), 1),
			U("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, _h));
	}
}, Rh = { class: "batch-outcome" }, zh = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, Bh = { "data-batch-count": "created" }, Vh = { "data-batch-count": "rejected" }, Hh = { "data-batch-count": "skipped" }, Uh = {
	key: 0,
	class: "muted"
}, Wh = {
	key: 1,
	class: "batch-section"
}, Gh = { class: "batch-items" }, Kh = { key: 0 }, qh = { key: 1 }, Jh = ["title"], Yh = {
	key: 2,
	class: "batch-section"
}, Xh = { class: "batch-items" }, Zh = {
	key: 0,
	class: "reason"
}, Qh = {
	key: 3,
	class: "batch-section"
}, $h = { class: "batch-items" }, eg = { class: "reason" }, tg = /*#__PURE__*/ Sl({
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
		let t = e, n = q(() => hh(t.result || {}));
		return (t, r) => (B(), V("div", Rh, [
			U("div", zh, [
				U("span", null, [U("b", Bh, M(n.value.createdCount), 1), G(" " + M(e.createdLabel), 1)]),
				U("span", null, [U("b", Vh, M(n.value.rejectedCount), 1), r[0] ||= G(" 已拒绝", -1)]),
				U("span", null, [U("b", Hh, M(n.value.skippedCount), 1), r[1] ||= G(" 已跳过", -1)])
			]),
			n.value.total ? K("", !0) : (B(), V("p", Uh, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (B(), V("div", Wh, [r[2] ||= U("h4", null, "已创建", -1), U("ul", Gh, [(B(!0), V(z, null, R(n.value.ids, (t) => (B(), V("li", { key: t }, [e.createdMeta[t] ? (B(), V("span", Kh, [G(M(e.createdMeta[t].source) + " ", 1), U("small", null, "v" + M(e.createdMeta[t].version), 1)])) : (B(), V("span", qh, "修订")), U("code", {
				class: "digest",
				title: t
			}, M(t), 9, Jh)]))), 128))])])) : K("", !0),
			n.value.rejectedCount ? (B(), V("div", Yh, [r[3] ||= U("h4", null, "已拒绝", -1), U("ul", Xh, [(B(!0), V(z, null, R(n.value.rejected, (e) => (B(), V("li", { key: e.source }, [
				U("b", null, M(e.source), 1),
				(B(!0), V(z, null, R(e.reasons, (e) => (B(), V("span", {
					key: e.code,
					class: "reason"
				}, [G(M(e.label) + " ", 1), U("code", null, M(e.code), 1)]))), 128)),
				e.reasons.length ? K("", !0) : (B(), V("span", Zh, "未提供原因"))
			]))), 128))])])) : K("", !0),
			n.value.skippedCount ? (B(), V("div", Qh, [r[4] ||= U("h4", null, "已跳过", -1), U("ul", $h, [(B(!0), V(z, null, R(n.value.skipped, (e) => (B(), V("li", { key: e.source }, [U("b", null, M(e.source), 1), U("span", eg, [G(M(e.label) + " ", 1), U("code", null, M(e.reason), 1)])]))), 128))])])) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]), ng = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, rg = { class: "row job-controls" }, ig = ["disabled"], ag = ["disabled"], og = ["disabled"], sg = ["disabled"], cg = ["disabled"], lg = ["disabled"], ug = ["disabled"], dg = {
	key: 0,
	class: "warn"
}, fg = {
	key: 1,
	role: "alert",
	class: "warn"
}, pg = {
	key: 2,
	role: "alert",
	class: "line"
}, mg = {
	key: 3,
	class: "muted"
}, hg = {
	key: 4,
	id: "jobs-loaded"
}, gg = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, _g = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, vg = ["data-job-id"], yg = { class: "spread" }, bg = { class: "row" }, xg = { class: "tag" }, Sg = {
	key: 0,
	class: "warn"
}, Cg = { key: 0 }, wg = {
	key: 0,
	class: "warn"
}, Tg = {
	key: 2,
	class: "muted"
}, Eg = {
	key: 5,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, Dg = {
	key: 6,
	class: "muted"
}, Og = /*#__PURE__*/ Sl({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = Jc(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ F([]), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F(""), _ = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(""), b = /* @__PURE__ */ F(0), x = /* @__PURE__ */ F(""), S = /* @__PURE__ */ F(), C = /* @__PURE__ */ F({}), w = (e) => e.state === "queued" || e.state === "running", T = q(() => d.value.filter(w).length), E = q(() => d.value.map((e) => ({
			...e,
			summary: gh(e)
		})));
		function D() {
			s && clearTimeout(s), s = null;
		}
		function O(e = 2e3) {
			r.disposed || _.value || (D(), s = r.timeout(() => {
				s = null, ne();
			}, e));
		}
		function k() {
			_.value = !0, D(), i.cancel(), p.value = !1, m.value = !1;
		}
		function ee() {
			_.value = !1, ne();
		}
		async function te(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !C.value[e]);
			if (!t.length) return;
			let n = o.start();
			try {
				let e = await Promise.all(t.map(async (e) => {
					try {
						let t = await $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: n.signal });
						return [e, {
							source: t.source,
							version: t.version,
							title: t.article?.title
						}];
					} catch {
						return [e, null];
					}
				}));
				if (!n.current()) return;
				C.value = {
					...C.value,
					...Object.fromEntries(e.filter(([, e]) => e))
				};
			} catch (e) {
				if (!X(e)) return;
			} finally {
				n.end();
			}
		}
		async function ne(e = !1) {
			e || D();
			let t = i.start();
			f.value ? m.value = !0 : p.value = !0;
			try {
				let r = await Gc(() => $("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(w) && !_.value ? O(2e3) : D(), te(r);
			} catch (e) {
				if (X(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(w) && O(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : Wc(u, e, {
					base: 2e3,
					max: 8e3
				}))) : h.value = e.status === 404 ? "当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。" : e.message;
			} finally {
				t.current() && (p.value = !1, m.value = !1), t.end();
			}
		}
		function re(e) {
			l = Date.now() + e, b.value = Math.max(1, Math.ceil(e / 1e3)), c && clearInterval(c), c = setInterval(() => {
				b.value = Math.max(0, Math.ceil((l - Date.now()) / 1e3)), b.value || (clearInterval(c), c = null);
			}, 250);
		}
		async function A(e) {
			if (v.value) return;
			if (b.value > 0) {
				y.value = `维护队列已满，约 ${b.value} 秒后再试。`;
				return;
			}
			y.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = mh(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await $("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), $c(e === "import" ? "已提交导入任务" : "已提交维护任务"), O(600);
			} catch (e) {
				if (X(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && re(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function j(e) {
			let t = e.target.files?.[0];
			if (t) try {
				x.value = await t.text(), y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			} finally {
				e.target.value = "";
			}
		}
		return Cr(() => ne(!0)), Dr(() => {
			c && clearInterval(c), D(), r.dispose();
		}), (e, t) => (B(), V("details", ng, [
			U("summary", null, "后台任务与维护反馈 · " + M(T.value) + " 项进行中", 1),
			t[8] ||= U("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			U("div", rg, [
				U("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: j
				}, null, 40, ig),
				U("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => A("import")
				}, " 提交导入任务 ", 8, ag),
				U("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => A("vectors")
				}, " 构建向量 ", 8, og),
				U("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => A("graph")
				}, " 同步图谱任务 ", 8, sg),
				U("button", {
					type: "button",
					onClick: ee,
					disabled: m.value
				}, "刷新任务", 8, cg),
				_.value ? (B(), V("button", {
					key: 1,
					type: "button",
					onClick: ee
				}, "继续刷新")) : (B(), V("button", {
					key: 0,
					type: "button",
					onClick: k,
					disabled: !T.value && !m.value
				}, "暂停自动刷新", 8, lg))
			]),
			L(U("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, ug), [[J, x.value]]),
			b.value ? (B(), V("p", dg, "维护队列已满，约 " + M(b.value) + " 秒后可重试。", 1)) : K("", !0),
			y.value ? (B(), V("p", fg, M(y.value), 1)) : K("", !0),
			h.value ? (B(), V("div", pg, [U("p", null, M(h.value), 1), U("button", {
				type: "button",
				onClick: t[4] ||= (e) => ne(!0)
			}, "重试")])) : K("", !0),
			!f.value && !h.value && p.value ? (B(), V("p", mg, "正在读取后台任务…")) : K("", !0),
			f.value ? (B(), V("div", hg, [d.value.length ? (B(), V("div", _g, [(B(!0), V(z, null, R(E.value, (e) => (B(), V("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [U("div", yg, [U("div", bg, [U("span", xg, M(I(ch)[e.state] || e.state), 1), U("b", null, M(I(lh)[e.kind] || e.kind), 1)]), U("small", null, M(new Date(e.created).toLocaleString()) + " · " + M(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (B(), V("p", Sg, [G(" 失败：" + M(I(uh)[e.error] || e.error || "未知错误"), 1), e.error ? (B(), V("code", Cg, M(e.error), 1)) : K("", !0)])) : e.summary?.import ? (B(), V(z, { key: 1 }, [e.summary.empty ? (B(), V("p", wg, M(e.summary.text), 1)) : K("", !0), W(tg, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (B(), V("p", Tg, M(e.summary.text), 1)) : K("", !0)], 8, vg))), 128))])) : (B(), V("p", gg, "暂无后台任务。"))])) : K("", !0),
			g.value && f.value ? (B(), V("div", Eg, [
				t[5] ||= U("b", null, "任务刷新中断：", -1),
				G(M(g.value), 1),
				t[6] ||= U("br", null, null, -1),
				t[7] ||= U("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				U("button", {
					type: "button",
					onClick: ee
				}, "立即刷新")
			])) : K("", !0),
			_.value ? (B(), V("p", Dg, "已暂停自动刷新，后台任务仍在运行。")) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-827825da"]]), kg = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, Ag = { class: "spread" }, jg = ["disabled"], Mg = {
	key: 0,
	class: "muted"
}, Ng = {
	key: 1,
	role: "alert",
	class: "line"
}, Pg = { class: "contract-top" }, Fg = {
	id: "contract-list",
	class: "list contract-list"
}, Ig = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], Lg = { class: "tag" }, Rg = { key: 0 }, zg = {
	key: 0,
	id: "contract-active"
}, Bg = { class: "spread" }, Vg = { class: "muted" }, Hg = { class: "tag" }, Ug = { key: 0 }, Wg = {
	key: 0,
	role: "alert",
	class: "warn"
}, Gg = {
	key: 1,
	class: "muted"
}, Kg = { key: 2 }, qg = {
	id: "contract-review-log",
	class: "review-log"
}, Jg = { class: "tag" }, Yg = {
	key: 3,
	class: "muted"
}, Xg = { id: "contract-review" }, Zg = { class: "row" }, Qg = ["disabled"], $g = ["disabled"], e_ = {
	key: 1,
	class: "muted"
}, t_ = { class: "spread" }, n_ = { key: 0 }, r_ = {
	key: 1,
	class: "tag"
}, i_ = {
	key: 2,
	class: "tag"
}, a_ = { class: "muted" }, o_ = { id: "contract-digest" }, s_ = {
	key: 0,
	class: "muted"
}, c_ = { class: "contract-fields" }, l_ = { for: "contract-source-type" }, u_ = ["disabled"], d_ = { for: "contract-edition" }, f_ = ["disabled"], p_ = { for: "contract-responsible" }, m_ = ["disabled"], h_ = { class: "check-label" }, g_ = ["disabled"], __ = { for: "contract-license" }, v_ = ["disabled"], y_ = ["for"], b_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], x_ = ["for"], S_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], C_ = ["for"], w_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], T_ = {
	key: 0,
	class: "muted"
}, E_ = { class: "row" }, D_ = ["disabled"], O_ = ["disabled"], k_ = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, A_ = { key: 0 }, j_ = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, M_ = {
	key: 1,
	class: "muted"
}, N_ = { id: "contract-batch-import" }, P_ = ["disabled"], F_ = ["disabled"], I_ = { class: "row" }, L_ = ["disabled"], R_ = {
	key: 0,
	role: "alert",
	class: "warn"
}, z_ = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, B_ = /*#__PURE__*/ Sl({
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
		let n = e, r = t, i = Jc();
		Dr(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ F([]), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F(null), _ = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(""), y = /* @__PURE__ */ F(null), b = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(""), T = /* @__PURE__ */ F(null), E = /* @__PURE__ */ F({}), D = "", O = q(() => l.value.find((e) => e.digest === n.digest)), k = q(() => l.value.find((e) => e.digest === v.value) || O.value);
		function ee(e) {
			return (e?.passages || []).map((e, t) => ({
				passage: t + 1,
				chapter: e.section || "",
				page: "",
				locator: ""
			}));
		}
		function te() {
			let e = O.value?.declaration;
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
					})) : ee(n.article)
				};
			} else x.value = {
				source_type: "textbook",
				license_scope: "",
				publication_allowed: !0,
				edition: "",
				responsible: "",
				locations: ee(n.article)
			};
			y.value = null, h.value = "", b.value = "", D = "";
		}
		Hn([() => n.digest, () => O.value?.digest], () => {
			v.value = "", te();
		}, { immediate: !0 }), Hn(x, () => {
			D && JSON.stringify(A()) !== D && (y.value = null);
		}, { deep: !0 });
		async function ne(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await Gc(() => $("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (X(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function re(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await $("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!X(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		Hn(k, (e) => {
			e ? re(e) : g.value = null;
		}, { immediate: !0 });
		function A() {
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
		async function j(e, t, n) {
			let r = s.start();
			try {
				return await $(t, n, void 0, { signal: r.signal });
			} finally {
				r.end();
			}
		}
		async function ie() {
			if (m.value || !n.article?.source) return;
			m.value = !0, h.value = "";
			let e = A(), t = JSON.stringify(e);
			try {
				let n = await j("preflight", "/api/admin/source-contracts/preflight", e);
				if (JSON.stringify(A()) !== t) {
					h.value = "表单已更改，请重新预检。";
					return;
				}
				y.value = n, D = t, $c(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				X(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
			} finally {
				m.value = !1;
			}
		}
		async function ae() {
			if (!m.value && n.article?.source) {
				m.value = !0, h.value = "";
				try {
					let e = await j("register", "/api/admin/source-contracts", A());
					v.value = e.digest, $c("来源契约已登记，等待审核"), await ne();
				} catch (e) {
					X(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
				} finally {
					m.value = !1;
				}
			}
		}
		async function oe(e) {
			let t = k.value;
			if (!m.value && t) {
				m.value = !0, h.value = "";
				try {
					await j("review", "/api/admin/source-contracts/" + encodeURIComponent(t.source) + "/" + encodeURIComponent(t.digest) + "/review", {
						decision: e,
						note: b.value
					}), $c(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await ne();
				} catch (e) {
					X(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
				} finally {
					m.value = !1;
				}
			}
		}
		async function se(e) {
			let t = e.target.files?.[0];
			if (t) try {
				S.value = await t.text(), w.value = "";
			} catch {
				w.value = "无法读取这个 JSON 文件。";
			} finally {
				e.target.value = "";
			}
		}
		async function ce() {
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
			C.value = !0, w.value = "", T.value = null, E.value = {};
			let t = c.start();
			try {
				let n = await $("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current()) return;
				if (T.value = n, Array.isArray(n.created) && n.created.length) {
					let e = await Promise.all(n.created.map(async (e) => {
						try {
							let n = await $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
							return [e, {
								source: n.source,
								version: n.version,
								title: n.article?.title
							}];
						} catch {
							return [e, null];
						}
					}));
					if (!t.current()) return;
					E.value = Object.fromEntries(e.filter(([, e]) => e));
				}
				$c("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!X(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return Cr(() => ne(!0)), (e, t) => (B(), V("section", kg, [U("div", Ag, [t[13] ||= U("div", null, [U("h3", { id: "source-approval-title" }, "来源审批与批次导入"), U("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), U("button", {
			type: "button",
			onClick: t[0] ||= (e) => ne(!0),
			disabled: d.value
		}, "刷新契约", 8, jg)]), d.value && !u.value ? (B(), V("p", Mg, "正在读取来源契约…")) : f.value ? (B(), V("div", Ng, [U("p", null, M(f.value), 1), U("button", {
			type: "button",
			onClick: t[1] ||= (e) => ne(!0)
		}, "重试")])) : (B(), V(z, { key: 2 }, [
			U("div", Pg, [U("div", null, [t[15] ||= U("h4", null, "契约列表", -1), U("div", Fg, [(B(!0), V(z, null, R(l.value, (e) => (B(), V("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": k.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [U("span", null, [
				U("b", null, M(e.source), 1),
				t[14] ||= G(),
				U("small", null, M(e.digest.slice(0, 12)) + "…", 1)
			]), U("span", Lg, M(I(dl)[e.review_status] || e.review_status), 1)], 8, Ig))), 128)), l.value.length ? K("", !0) : (B(), V("small", Rg, "暂无来源契约"))])]), U("div", null, [k.value ? (B(), V("div", zg, [
				U("div", Bg, [U("h4", null, M(k.value.source) + " · " + M(k.value.digest.slice(0, 12)) + "…", 1), v.value ? (B(), V("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : K("", !0)]),
				U("p", Vg, [
					t[16] ||= G(" 审核状态：", -1),
					U("span", Hg, M(I(dl)[k.value.review_status] || k.value.review_status), 1),
					k.value.reviewer ? (B(), V("span", Ug, " · 审核人 " + M(k.value.reviewer), 1)) : K("", !0)
				]),
				_.value ? (B(), V("p", Wg, M(_.value), 1)) : K("", !0),
				g.value?.declaration ? (B(), V("p", Gg, [
					G(" 授权范围：" + M(g.value.declaration.license_scope), 1),
					t[17] ||= U("br", null, null, -1),
					G("版次：" + M(g.value.declaration.edition) + " · 责任人：" + M(g.value.declaration.responsible), 1)
				])) : K("", !0),
				g.value?.review_log?.length ? (B(), V("div", Kg, [t[18] ||= U("h5", null, "审批记录", -1), U("ul", qg, [(B(!0), V(z, null, R(g.value.review_log, (e) => (B(), V("li", { key: e.id }, [
					U("span", Jg, M(I(dl)[e.decision] || e.decision), 1),
					U("small", null, M(e.reviewer) + " · " + M(e.at), 1),
					U("p", null, M(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (B(), V("p", Yg, "暂无审批记录")) : K("", !0),
				U("div", Xg, [L(U("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[J, b.value]]), U("div", Zg, [U("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => oe("approved")
				}, " 审核通过 ", 8, Qg), U("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => oe("rejected")
				}, " 退回契约 ", 8, $g)])])
			])) : (B(), V("p", e_, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= U("hr", null, null, -1),
			n.article?.source ? (B(), V(z, { key: 0 }, [
				U("div", t_, [U("h4", null, [
					G(" 当前修订 · " + M(n.article.source) + " ", 1),
					n.version ? (B(), V("small", n_, "v" + M(n.version), 1)) : K("", !0),
					O.value ? (B(), V("span", r_, M(I(dl)[O.value.review_status] || O.value.review_status), 1)) : (B(), V("span", i_, "未登记契约"))
				]), U("span", a_, [t[19] ||= G("摘要 ", -1), U("code", o_, M(n.digest || "（保存后生成）"), 1)])]),
				O.value ? (B(), V("p", s_, [t[20] ||= G(" 这一内容摘要已有契约。 ", -1), U("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = O.value.digest
				}, "查看或审核")])) : K("", !0),
				U("form", {
					id: "contract-form",
					onSubmit: gs(ie, ["prevent"])
				}, [
					U("div", c_, [
						U("label", l_, [t[22] ||= G(" 来源类型 ", -1), L(U("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [ma("<option value=\"textbook\" data-v-eb23ac1e>教材</option><option value=\"professional_society\" data-v-eb23ac1e>专业学会</option><option value=\"hospital_teaching\" data-v-eb23ac1e>医院教学</option><option value=\"guideline\" data-v-eb23ac1e>指南</option><option value=\"other\" data-v-eb23ac1e>其他</option>", 5)]], 8, u_), [[os, x.value.source_type]])]),
						U("label", d_, [t[23] ||= G(" 版次 ", -1), L(U("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, f_), [[J, x.value.edition]])]),
						U("label", p_, [t[24] ||= G(" 来源责任人 ", -1), L(U("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, m_), [[J, x.value.responsible]])]),
						U("label", h_, [L(U("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, g_), [[rs, x.value.publication_allowed]]), t[25] ||= G(" 允许公开发布 ", -1)])
					]),
					U("label", __, [t[26] ||= G(" 授权范围 ", -1), L(U("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, v_), [[J, x.value.license_scope]])]),
					U("fieldset", null, [
						t[27] ||= U("legend", null, "逐段出处", -1),
						t[28] ||= U("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(B(!0), V(z, null, R(x.value.locations, (e, t) => (B(), V("div", {
							key: t,
							class: "contract-location"
						}, [
							U("b", null, "第 " + M(t + 1) + " 段", 1),
							U("label", { for: "contract-chapter-" + t }, [G(" 第 " + M(t + 1) + " 段章节 ", 1), L(U("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, b_), [[J, e.chapter]])], 8, y_),
							U("label", { for: "contract-page-" + t }, [G(" 第 " + M(t + 1) + " 段页码 ", 1), L(U("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, S_), [[J, e.page]])], 8, x_),
							U("label", { for: "contract-locator-" + t }, [G(" 第 " + M(t + 1) + " 段原文定位 ", 1), L(U("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, w_), [[J, e.locator]])], 8, C_)
						]))), 128)),
						x.value.locations.length ? K("", !0) : (B(), V("p", T_, "该修订没有段落，无法登记逐段出处。"))
					]),
					U("div", E_, [U("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, D_), U("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: ae
					}, " 登记来源契约 ", 8, O_)])
				], 32),
				y.value ? (B(), V("div", k_, [y.value.ready ? (B(), V("p", A_, [...t[29] ||= [U("b", null, "预检通过。", -1), G("可以登记来源契约；登记后仍需审核。", -1)]])) : (B(), V(z, { key: 1 }, [U("p", null, [U("b", null, "预检未通过（" + M(y.value.reasons.length) + " 项）", 1)]), U("ul", null, [(B(!0), V(z, null, R(y.value.reasons, (e) => (B(), V("li", { key: e }, [G(M(I(dh)(e)) + " ", 1), U("code", null, M(e), 1)]))), 128))])], 64))])) : K("", !0),
				h.value ? (B(), V("p", j_, M(h.value), 1)) : K("", !0)
			], 64)) : (B(), V("p", M_, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= U("hr", null, null, -1),
			U("section", N_, [
				t[30] ||= U("h4", null, "来源契约批次导入", -1),
				t[31] ||= U("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				U("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: se
				}, null, 40, P_),
				L(U("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, F_), [[J, S.value]]),
				U("div", I_, [U("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: ce
				}, M(C.value ? "正在导入…" : "导入来源契约批次"), 9, L_)]),
				w.value ? (B(), V("p", R_, M(w.value), 1)) : K("", !0),
				T.value ? (B(), V("div", z_, [W(tg, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"])])) : K("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-eb23ac1e"]]), V_ = { class: "admin-view" }, H_ = { class: "row" }, U_ = ["disabled"], W_ = ["disabled"], G_ = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, K_ = ["disabled"], q_ = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, J_ = { class: "stack" }, Y_ = { class: "panel" }, X_ = { class: "list" }, Z_ = ["data-open", "onClick"], Q_ = { class: "tag" }, $_ = { key: 0 }, ev = { class: "panel" }, tv = {
	id: "published-list",
	class: "list"
}, nv = ["data-open", "onClick"], rv = { key: 0 }, iv = {
	class: "panel",
	id: "archive"
}, av = { class: "list" }, ov = ["data-open", "onClick"], sv = { key: 0 }, cv = { class: "stack" }, lv = {
	key: 0,
	class: "loading"
}, uv = { class: "spread" }, dv = { class: "tag" }, fv = { class: "row" }, pv = ["data-open", "onClick"], mv = { class: "twocol line" }, hv = { class: "muted" }, gv = { key: 1 }, _v = {
	key: 0,
	class: "muted"
}, vv = {
	key: 1,
	class: "muted"
}, yv = {
	key: 2,
	class: "muted"
}, bv = { class: "row" }, xv = ["disabled"], Sv = ["disabled"], Cv = { key: 4 }, wv = { class: "tag" }, Tv = ["disabled"], Ev = ["disabled"], Dv = ["disabled"], Ov = {
	key: 8,
	class: "muted"
}, kv = { class: "panel" }, Av = { class: "list" }, jv = ["data-open", "onClick"], Mv = { key: 1 }, Nv = {
	key: 1,
	class: "panel line",
	role: "alert"
}, Pv = ["disabled"], Fv = {
	key: 2,
	class: "loading"
}, Iv = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ Zt(null), o = /* @__PURE__ */ Zt(null), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(!0), u = /* @__PURE__ */ F(""), d = Jc(), f = d.channel(), p = d.channel(), m = d.channel(), h = /* @__PURE__ */ new Set(), g = 0, _ = q(() => a.value?.sources.map((e) => ({
			...e,
			match: _l(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), v = q(() => _.value.filter((e) => e.match.includes(_l(r.value)))), y = q(() => o.value?.current), b = q(() => y.value?.state === "draft");
		Dr(() => {
			for (let e of h) e.dispose();
			h.clear(), d.dispose();
		});
		function x(e) {
			X(e) || (e.status === 401 && (a.value = null, o.value = null), el(e));
		}
		async function S(e = !1) {
			let t = f.start();
			try {
				let [e, n, r, i] = await Gc(() => Promise.all([
					$("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					$("/api/revisions?limit=200", void 0, void 0, { signal: t.signal }),
					$("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					$("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
				]), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				return t.current() ? (a.value = {
					sources: e,
					drafts: n,
					log: r,
					archive: i
				}, u.value = "", !0) : !1;
			} catch (e) {
				if (X(e) || !t.current()) return !1;
				throw u.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (a.value = null, o.value = null), e;
			} finally {
				e && (l.value = !1), t.end();
			}
		}
		Cr(async () => {
			try {
				await S(!0);
			} catch (e) {
				e.status === 401 && x(e);
			}
		});
		async function C() {
			l.value = !0, u.value = "";
			try {
				await S(!0);
			} catch (e) {
				e.status === 401 && x(e);
			} finally {
				l.value = !1;
			}
		}
		async function w() {
			if (!a.value) return;
			let e = p.start();
			try {
				if (!await S() || !e.current()) return;
				let t = o.value;
				if (!t?.id) return;
				let n = (t) => $(t, void 0, void 0, { signal: e.signal }), [r, a] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), s = a.find((e) => e.state === "published")?.id || null, c = s ? (await n("/api/revisions/" + s)).article : null;
				if (!e.current() || o.value !== t) return;
				o.value = {
					...t,
					current: r,
					history: a,
					live: c,
					base: i.value ? t.base : s
				};
			} catch (t) {
				e.current() && x(t);
			} finally {
				e.end();
			}
		}
		async function T(e) {
			let t = Jc();
			h.add(t);
			let r = t.channel().start(), a = ++g;
			s.value = !0, o.value = null, n.value = "", i.value = !1;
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
				}, i = e ? await $("/api/sources/" + n.source + "/history", void 0, void 0, { signal: r.signal }) : [], l = i.find((e) => e.state === "published")?.id || null, u = l ? (await $("/api/revisions/" + l, void 0, void 0, { signal: r.signal })).article : null;
				if (!r.current() || a !== g) return;
				o.value = {
					current: t,
					article: n,
					history: i,
					base: l,
					live: u,
					id: e,
					ticket: a
				}, s.value = !1, await Sn(), r.current() && a === g && c.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || a !== g || X(e)) return;
				s.value = !1, x(e);
			} finally {
				r.end(), t.dispose(), h.delete(t);
			}
		}
		async function E(e, c) {
			if (t.value) return;
			let l = o.value;
			t.value = !0;
			let d = m.start();
			try {
				if (e === "sync") {
					if (await $("/api/admin/graph/sync", {}, void 0, { signal: d.signal }), !d.current()) return;
					await xl(), d.current() && $c("已同步图谱");
					return;
				}
				if (e === "logout") {
					await cl(), g++;
					for (let e of h) e.dispose();
					h.clear(), f.cancel(), o.value = null, a.value = null, u.value = "", r.value = "", s.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && c.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await $("/api/revisions", {
						base_revision: l.base,
						article: c
					}, void 0, { signal: d.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await $("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				}, void 0, { signal: d.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (Q.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!ph(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (dl[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await $("/api/revisions/" + t + "/" + e, {}, void 0, { signal: d.signal });
				} else return;
				if (!d.current() || (await S(), !d.current())) return;
				l === o.value && await T(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && await xl(), d.current() && $c("操作已记录");
			} catch (e) {
				d.current() && !X(e) && x(e);
			} finally {
				t.value = !1, d.end();
			}
		}
		return (e, d) => (B(), V("div", V_, [a.value ? (B(), V(z, { key: 0 }, [
			d[22] ||= U("div", { class: "heading" }, [U("h1", null, "资料维护"), U("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			U("div", H_, [
				U("button", {
					"data-action": "new",
					class: "primary",
					onClick: d[0] ||= (e) => T()
				}, [W(I(yc), { size: 16 }), d[12] ||= G("新增资料", -1)]),
				U("button", {
					"data-action": "sync",
					onClick: d[1] ||= (e) => E("sync"),
					disabled: t.value
				}, [W(I(bc), { size: 15 }), d[13] ||= G("同步 Neo4j", -1)], 8, U_),
				U("button", {
					"data-action": "logout",
					onClick: d[2] ||= (e) => E("logout"),
					disabled: t.value
				}, [W(I(fc), { size: 15 }), d[14] ||= G("退出登录 ", -1)], 8, W_)
			]),
			u.value ? (B(), V("div", G_, [
				d[15] ||= U("b", null, "维护资料加载失败：", -1),
				G(M(u.value) + " ", 1),
				U("button", {
					type: "button",
					onClick: C,
					disabled: l.value
				}, "重试", 8, K_)
			])) : K("", !0),
			W(Og, { onChanged: w }),
			U("div", q_, [U("aside", J_, [
				U("div", Y_, [d[16] ||= U("h3", null, "修订队列", -1), U("div", X_, [(B(!0), V(z, null, R(a.value.drafts, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => T(e.id)
				}, [G(M(e.source) + " v" + M(e.version) + " ", 1), U("span", Q_, M(I(dl)[e.review] || e.review), 1)], 8, Z_))), 128)), a.value.drafts.length ? K("", !0) : (B(), V("small", $_, "暂无草稿"))])]),
				U("div", ev, [
					d[17] ||= U("h3", null, "发布中的来源", -1),
					L(U("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": d[3] ||= (e) => r.value = e
					}, null, 512), [[J, r.value]]),
					U("div", tv, [(B(!0), V(z, null, R(v.value, (e) => (B(), V("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => T(e.id)
					}, [G(M(e.source) + " ", 1), U("small", null, "v" + M(e.version) + " →", 1)], 8, nv))), 128)), v.value.length ? K("", !0) : (B(), V("small", rv, "暂无匹配来源"))])
				]),
				U("div", iv, [d[18] ||= U("h3", null, "已下架的来源", -1), U("div", av, [(B(!0), V(z, null, R(a.value.archive, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => T(e.id)
				}, [G(M(e.source) + " ", 1), U("small", null, "v" + M(e.version) + " →", 1)], 8, ov))), 128)), a.value.archive.length ? K("", !0) : (B(), V("small", sv, "暂无下架资料"))])])
			]), U("div", cv, [
				U("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: c
				}, [s.value ? (B(), V("p", lv, "正在读取所选版本…")) : o.value ? (B(), V(z, { key: 1 }, [
					U("div", uv, [U("h2", null, M(y.value ? o.value.article.source + "　v" + y.value.version : "新建来源"), 1), U("span", dv, M(I(dl)[y.value?.state] || "待录入"), 1)]),
					U("div", fv, [(B(!0), V(z, null, R(o.value.history, (e) => (B(), V("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => T(e.id)
					}, " v" + M(e.version) + " " + M(I(dl)[e.state]), 9, pv))), 128))]),
					U("div", mv, [(B(!0), V(z, null, R([o.value.live, y.value?.article], (e, t) => (B(), V("div", { key: t }, [U("h3", null, M(t ? "选定版本" : "当前发布内容"), 1), e ? (B(), V(z, { key: 0 }, [
						G(M(e.title) + " ", 1),
						U("p", hv, M(e.entities.length) + " 个实体，" + M(e.passages.length) + " 个段落，" + M(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(B(!0), V(z, null, R(e.passages, (e) => (B(), V("p", { key: e.section }, M(e.summary), 1))), 128))
					], 64)) : (B(), V("p", gv, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(o.value.article.source) ? (B(), V("p", _v, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : K("", !0),
					(B(), H(Lh, {
						key: o.value.ticket,
						article: o.value.article,
						existing: !!o.value.id,
						inert: t.value,
						onDirty: d[4] ||= (e) => i.value = !0,
						onSave: d[5] ||= (e) => E("save", e)
					}, null, 8, [
						"article",
						"existing",
						"inert"
					])),
					i.value ? (B(), V("p", vv, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : b.value ? (B(), V("p", yv, "审核与发布仅针对已保存的 v" + M(y.value.version) + "。", 1)) : K("", !0),
					b.value && !y.value.review ? (B(), V(z, { key: 3 }, [L(U("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": d[6] ||= (e) => n.value = e
					}, null, 512), [[J, n.value]]), U("div", bv, [U("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: d[7] ||= (e) => E("approved")
					}, " 审核通过", 8, xv), U("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: d[8] ||= (e) => E("rejected")
					}, " 退回 ", 8, Sv)])], 64)) : K("", !0),
					y.value?.review ? (B(), V("p", Cv, [U("span", wv, M(I(dl)[y.value.review.decision]), 1), G("　" + M(y.value.review.note), 1)])) : K("", !0),
					b.value && y.value.review?.decision === "approved" ? (B(), V("button", {
						key: 5,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: d[9] ||= (e) => E("publish")
					}, " 发布此版本 ", 8, Tv)) : K("", !0),
					y.value?.state === "published" ? (B(), V("button", {
						key: 6,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: d[10] ||= (e) => E("withdraw")
					}, " 下架此版本 ", 8, Ev)) : K("", !0),
					I(Q)?.role === "admin" && I(ph)(y.value?.state) ? (B(), V("button", {
						key: 7,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: d[11] ||= (e) => E("rollback")
					}, " 回滚到此历史版本 ", 8, Dv)) : K("", !0),
					I(ph)(y.value?.state) ? (B(), V("p", Ov, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : K("", !0)
				], 64)) : (B(), V(z, { key: 2 }, [d[19] ||= U("h2", null, "选择要维护的版本", -1), d[20] ||= U("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				W(B_, {
					article: o.value?.article || null,
					digest: y.value?.digest || "",
					version: y.value?.version || 0,
					onChanged: w
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				U("section", kv, [d[21] ||= U("h3", null, "最近操作", -1), U("div", Av, [(B(!0), V(z, null, R(a.value.log, (e, t) => (B(), V("div", {
					class: "spread",
					key: t
				}, [U("small", null, M(e.at) + " UTC　" + M(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (B(), V("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => T(e.target)
				}, M(e.action) + " · " + M(e.target.slice(0, 8)), 9, jv)) : (B(), V("span", Mv, M(e.action), 1))]))), 128))])])
			])])
		], 64)) : u.value ? (B(), V("div", Nv, [
			d[23] ||= U("h2", null, "维护资料加载失败", -1),
			U("p", null, M(u.value), 1),
			U("button", {
				type: "button",
				onClick: C,
				disabled: l.value
			}, M(l.value ? "正在重试…" : "重试"), 9, Pv)
		])) : (B(), V("div", Fv, "正在加载维护资料…"))]));
	}
}, Lv = { class: "board stack" }, Rv = { class: "heading spread" }, zv = { class: "row" }, Bv = ["disabled"], Vv = ["disabled"], Hv = ["disabled"], Uv = {
	key: 0,
	class: "panel error"
}, Wv = {
	key: 1,
	class: "loading"
}, Gv = {
	class: "cards",
	"aria-label": "核心指标"
}, Kv = { class: "metric" }, qv = { key: 0 }, Jv = { key: 1 }, Yv = { class: "metric" }, Xv = { class: "metric" }, Zv = { class: "metric" }, Qv = { class: "metric accent" }, $v = { class: "metric" }, ey = { class: "panel" }, ty = { class: "spread section-head" }, ny = { class: "muted" }, ry = { class: "split sections" }, iy = { class: "chips" }, ay = { key: 0 }, oy = { class: "chips" }, sy = { key: 0 }, cy = { class: "chips" }, ly = { class: "chips" }, uy = { key: 0 }, dy = { class: "chips" }, fy = { class: "chip" }, py = { class: "table-wrap" }, my = { class: "table" }, hy = { class: "num" }, gy = { class: "num" }, _y = { class: "num" }, vy = { class: "link-cell" }, yy = ["href"], by = { key: 0 }, xy = { class: "chips" }, Sy = {
	key: 1,
	class: "empty"
}, Cy = { class: "panel" }, wy = { class: "spread section-head" }, Ty = { class: "tag" }, Ey = {
	key: 0,
	class: "table-wrap"
}, Dy = { class: "table" }, Oy = { class: "code" }, ky = { class: "num" }, Ay = { class: "num" }, jy = { class: "num" }, My = {
	key: 1,
	class: "empty"
}, Ny = {
	key: 2,
	class: "empty"
}, Py = { class: "panel" }, Fy = { class: "spread section-head" }, Iy = {
	key: 0,
	class: "tag"
}, Ly = {
	key: 1,
	class: "tag warn"
}, Ry = { class: "muted" }, zy = { class: "chips spec" }, By = { class: "chip" }, Vy = { class: "chip" }, Hy = { class: "chip" }, Uy = { class: "chip" }, Wy = { class: "chip" }, Gy = { class: "chip" }, Ky = { class: "table-wrap" }, qy = { class: "table" }, Jy = { class: "code" }, Yy = { class: "bar-cell" }, Xy = ["value", "aria-label"], Zy = { class: "num" }, Qy = { class: "num" }, $y = { class: "num" }, eb = { class: "num" }, tb = { class: "failures" }, nb = {
	key: 0,
	class: "muted"
}, rb = { key: 0 }, ib = { key: 1 }, ab = {
	key: 1,
	class: "empty"
}, ob = { class: "split sections" }, sb = { class: "panel" }, cb = { class: "spread section-head" }, lb = {
	key: 0,
	class: "table-wrap"
}, ub = { class: "table compact" }, db = { class: "num" }, fb = { class: "num" }, pb = { class: "num" }, mb = {
	key: 1,
	class: "empty"
}, hb = { class: "panel" }, gb = {
	key: 0,
	class: "history"
}, _b = {
	key: 1,
	class: "empty"
}, vb = { class: "privacy" }, yb = /*#__PURE__*/ Sl({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ F(null), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F(""), i = q(() => t.value?.online || {}), a = q(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), o = q(() => a.value.latest), s = q(() => t.value?.offline?.scores?.scores || []), c = q(() => t.value?.offline?.scores?.status || "disabled"), l = q(() => {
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
		}), u = q(() => l.value.find((e) => e.best) || l.value[0]), d = q(() => {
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
		}, _ = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", v = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), y = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", b = (e) => dl[e] || e || "未知", x = (e) => f[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未使用", w = (e) => g[e] || e || "未记录", T = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, E = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", D = q(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
					r.value = e.message, el(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function ee(e) {
			try {
				e === "csv" ? await gl("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await gl("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				el(e);
			}
		}
		return Cr(k), (e, f) => (B(), V("div", Lv, [
			U("div", Rv, [U("div", null, [U("h1", null, [W(I(rc), { size: 28 }), f[2] ||= G("评测看板", -1)]), f[3] ||= U("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), U("div", zv, [
				U("button", {
					type: "button",
					disabled: n.value,
					onClick: k
				}, [W(I(bc), {
					size: 15,
					class: me({ spin: n.value })
				}, null, 8, ["class"]), f[4] ||= G("刷新 ", -1)], 8, Bv),
				U("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[0] ||= (e) => ee("json")
				}, [W(I(Qs), { size: 15 }), f[5] ||= G("导出 JSON ", -1)], 8, Vv),
				U("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[1] ||= (e) => ee("csv")
				}, [W(I(Qs), { size: 15 }), f[6] ||= G("导出 CSV ", -1)], 8, Hv)
			])]),
			r.value ? (B(), V("div", Uv, [
				W(I(Fc), { size: 18 }),
				U("span", null, M(r.value), 1),
				U("button", {
					type: "button",
					onClick: k
				}, "重试")
			])) : K("", !0),
			n.value && !t.value ? (B(), V("div", Wv, "正在汇总评测记录…")) : t.value ? (B(), V(z, { key: 2 }, [
				U("section", Gv, [
					U("div", Kv, [
						f[7] ||= U("span", null, "在线问答", -1),
						U("b", null, M(i.value.available ? v(i.value.total) : "—"), 1),
						i.value.available ? (B(), V("small", qv, "已隔离 " + M(v(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (B(), V("small", Jv, "Langfuse：" + M(i.value.status), 1))
					]),
					U("div", Yv, [
						f[8] ||= U("span", null, "回答完成率", -1),
						U("b", null, M(i.value.available ? _(i.value.answer_rate) : "—"), 1),
						U("small", null, M(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					U("div", Xv, [
						f[9] ||= U("span", null, "端到端 P95", -1),
						U("b", null, M(i.value.available ? y(i.value.latency?.p95) : "—"), 1),
						U("small", null, M(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					U("div", Zv, [
						f[10] ||= U("span", null, "节点调用", -1),
						U("b", null, M(i.value.available ? v(i.value.nodes_total) : "—"), 1),
						U("small", null, M(i.value.available ? v(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					U("div", Qv, [
						f[11] ||= U("span", null, "独立多跳最佳完整率", -1),
						U("b", null, M(o.value ? _(u.value?.summary?.complete_rate) : "—"), 1),
						U("small", null, M(o.value ? u.value?.label : "尚未生成正式报告"), 1)
					]),
					U("div", $v, [
						f[12] ||= U("span", null, "独立题集", -1),
						U("b", null, M(o.value ? v(o.value.dataset.question_count) : "—"), 1),
						U("small", null, M(o.value ? o.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				U("section", ey, [U("div", ty, [f[13] ||= U("div", null, [U("h2", null, "在线运行"), U("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), U("span", { class: me(["tag", { warn: !i.value.available }]) }, M(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (B(), V(z, { key: 0 }, [
					U("p", ny, " 抽样 " + M(v(i.value.sampled)) + " 条根记录，排除合成评测 " + M(v(i.value.synthetic_excluded)) + " 条；当前统计 " + M(v(i.value.total)) + " 条，其中升级前或无来源标记 " + M(v(i.value.unmarked)) + " 条。" + M(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					U("div", ry, [
						U("div", null, [f[14] ||= U("h3", null, "回答状态", -1), U("div", iy, [(B(!0), V(z, null, R(i.value.status_counts, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(M(b(t)) + " ", 1), U("b", null, M(v(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? K("", !0) : (B(), V("small", ay, "暂无问答"))])]),
						U("div", null, [f[15] ||= U("h3", null, "检索路径", -1), U("div", oy, [(B(!0), V(z, null, R(i.value.routes, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(M(x(t)) + " ", 1), U("b", null, M(v(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? K("", !0) : (B(), V("small", sy, "暂无路径"))])]),
						U("div", null, [f[16] ||= U("h3", null, "选路来源", -1), U("div", cy, [(B(!0), V(z, null, R(i.value.decisions, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(M(S(t)) + " ", 1), U("b", null, M(v(e)), 1)]))), 128))])]),
						U("div", null, [f[17] ||= U("h3", null, "生成器", -1), U("div", ly, [(B(!0), V(z, null, R(i.value.generators, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(M(w(t)) + " ", 1), U("b", null, M(v(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? K("", !0) : (B(), V("small", uy, "暂无记录"))])]),
						U("div", null, [f[19] ||= U("h3", null, "降级与回退", -1), U("div", dy, [
							(B(!0), V(z, null, R(i.value.vectors, (e, t) => (B(), V("span", {
								key: t,
								class: "chip"
							}, [G(M(C(t)) + " ", 1), U("b", null, M(v(e)), 1)]))), 128)),
							U("span", fy, [f[18] ||= G("换路/回退 ", -1), U("b", null, M(v(i.value.fallback)), 1)]),
							(B(!0), V(z, null, R(D.value, (e) => (B(), V("span", {
								key: e.key,
								class: "chip"
							}, [G(M(e.title) + " ", 1), U("b", null, M(v(e.count)), 1)]))), 128))
						])])
					]),
					f[23] ||= U("div", { class: "subhead" }, [U("h3", null, "最近问答"), U("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					U("div", py, [U("table", my, [f[21] ||= U("thead", null, [U("tr", null, [
						U("th", null, "时间"),
						U("th", null, "追踪"),
						U("th", null, "状态"),
						U("th", null, "路径"),
						U("th", { class: "num" }, "耗时"),
						U("th", { class: "num" }, "引用"),
						U("th", { class: "num" }, "节点"),
						U("th")
					])], -1), U("tbody", null, [(B(!0), V(z, null, R(i.value.recent, (e) => (B(), V("tr", { key: e.trace_id }, [
						U("td", null, M(T(e.started_at)), 1),
						U("td", null, [U("code", null, M(e.trace_id.slice(0, 8)), 1)]),
						U("td", null, M(b(e.status)), 1),
						U("td", null, M(e.selected.map(x).join(" · ") || "—"), 1),
						U("td", hy, M(y(e.elapsed_ms)), 1),
						U("td", gy, M(v(e.citations)), 1),
						U("td", _y, M(v(e.nodes)), 1),
						U("td", vy, [E(e.trace_id) ? (B(), V("a", {
							key: 0,
							href: E(e.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [W(I($s), { size: 14 })], 8, yy)) : K("", !0)])
					]))), 128)), i.value.recent.length ? K("", !0) : (B(), V("tr", by, [...f[20] ||= [U("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (B(), V(z, { key: 0 }, [f[22] ||= U("div", { class: "subhead" }, [U("h3", null, "最近未完成"), U("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), U("div", xy, [(B(!0), V(z, null, R(i.value.failed, (e) => (B(), V("span", {
						key: e.trace_id,
						class: "chip"
					}, [U("code", null, M(e.trace_id.slice(0, 8)), 1), G(" · " + M(b(e.status)), 1)]))), 128))])], 64)) : K("", !0)
				], 64)) : (B(), V("p", Sy, " 未连接到本机 Langfuse（" + M(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				U("section", Cy, [U("div", wy, [f[24] ||= U("div", null, [U("h2", null, "LangGraph 节点耗时"), U("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), U("span", Ty, M(v(d.value.length)) + " 类节点", 1)]), d.value.length ? (B(), V("div", Ey, [U("table", Dy, [f[25] ||= U("thead", null, [U("tr", null, [
					U("th", null, "节点"),
					U("th", { class: "num" }, "调用"),
					U("th", { class: "num" }, "平均"),
					U("th", { class: "num" }, "P95"),
					U("th", null, "状态")
				])], -1), U("tbody", null, [(B(!0), V(z, null, R(d.value, (e) => (B(), V("tr", { key: e.name }, [
					U("td", null, [U("b", null, M(e.label), 1), U("small", Oy, M(e.name), 1)]),
					U("td", ky, M(v(e.count)), 1),
					U("td", Ay, M(y(e.avg)), 1),
					U("td", jy, M(y(e.p95)), 1),
					U("td", null, [(B(!0), V(z, null, R(e.status, (e, t) => (B(), V("span", {
						key: t,
						class: me(["chip", { warn: t === "error" }])
					}, [G(M(h[t] || b(t)) + " ", 1), U("b", null, M(v(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (B(), V("p", My, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (B(), V("p", Ny, "Langfuse 未连接，节点统计暂不可用。"))]),
				U("section", Py, [U("div", Fy, [f[26] ||= U("div", null, [U("h2", null, "独立多跳对照"), U("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), o.value ? (B(), V("span", Iy, M(o.value.dataset.label), 1)) : (B(), V("span", Ly, "暂无报告"))]), o.value ? (B(), V(z, { key: 0 }, [
					U("p", Ry, [
						f[27] ||= G(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						U("code", null, M(o.value.dataset.digest.slice(0, 16)) + "…", 1),
						f[28] ||= G("。 ", -1)
					]),
					U("div", zy, [
						U("span", By, [f[29] ||= G("题目 ", -1), U("b", null, M(o.value.dataset.question_count), 1)]),
						U("span", Vy, [f[30] ||= G("轮次 ", -1), U("b", null, M(o.value.rounds), 1)]),
						U("span", Hy, [f[31] ||= G("候选上限 ", -1), U("b", null, M(o.value.settings.candidate_limit), 1)]),
						U("span", Uy, [f[32] ||= G("引用上限 ", -1), U("b", null, M(o.value.settings.limit), 1)]),
						U("span", Wy, [f[33] ||= G("生成器 ", -1), U("b", null, M(o.value.settings.generator), 1)]),
						U("span", Gy, [f[34] ||= G("重排 ", -1), U("b", null, M(o.value.settings.scorer === "rules" ? "未启用" : o.value.settings.scorer), 1)])
					]),
					U("div", Ky, [U("table", qy, [f[35] ||= U("thead", null, [U("tr", null, [
						U("th", null, "检索方案"),
						U("th", null, "两跳完整"),
						U("th", null, "三跳完整"),
						U("th", null, "整体完整率"),
						U("th", { class: "num" }, "证据覆盖"),
						U("th", { class: "num" }, "引用精确"),
						U("th", { class: "num" }, "P50"),
						U("th", { class: "num" }, "P95")
					])], -1), U("tbody", null, [(B(!0), V(z, null, R(l.value, (e) => (B(), V("tr", {
						key: e.key,
						class: me({ best: e.best })
					}, [
						U("td", null, [U("b", null, M(e.label), 1), U("small", Jy, M(e.mode) + M(e.semantic ? " + vector" : ""), 1)]),
						U("td", null, M(e.summary.by_hops[2].complete) + "/" + M(e.summary.by_hops[2].total), 1),
						U("td", null, M(e.summary.by_hops[3].complete) + "/" + M(e.summary.by_hops[3].total), 1),
						U("td", Yy, [U("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, Xy), U("b", null, M(_(e.summary.complete_rate)), 1)]),
						U("td", Zy, M(_(e.summary.evidence_recall)), 1),
						U("td", Qy, M(_(e.summary.citation_precision)), 1),
						U("td", $y, M(y(e.summary.request_ms?.p50)), 1),
						U("td", eb, M(y(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					f[36] ||= U("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					U("details", tb, [U("summary", null, "未答全明细（" + M(o.value.missing.length) + " 条）", 1), (B(!0), V(z, null, R(l.value, (e) => (B(), V("div", {
						key: e.key,
						class: "failure-group"
					}, [
						U("h4", null, [G(M(e.label) + " ", 1), U("small", null, M(e.failed.length) + " / " + M(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? K("", !0) : (B(), V("p", nb, "全部答全。")),
						(B(!0), V(z, null, R(e.failed, (e) => (B(), V("p", {
							key: e.id,
							class: "failure"
						}, [
							U("b", null, M(e.id), 1),
							G(" · " + M(b(e.status)) + " · " + M(e.question) + " ", 1),
							e.missing.length ? (B(), V("small", rb, "缺失：" + M(e.missing.join("、")), 1)) : K("", !0),
							e.extra.length ? (B(), V("small", ib, "额外：" + M(e.extra.join("、")), 1)) : K("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (B(), V("p", ab, [...f[37] ||= [
					G(" 尚未生成独立多跳评测报告。运行 ", -1),
					U("code", null, "python -m benchmarks.independent_eval", -1),
					G(" 后刷新。 ", -1)
				]]))]),
				U("div", ob, [U("section", sb, [U("div", cb, [f[38] ||= U("div", null, [U("h2", null, "Langfuse 离线评分"), U("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), U("span", { class: me(["tag", { warn: c.value !== "configured" }]) }, M(c.value), 3)]), s.value.length ? (B(), V("div", lb, [U("table", ub, [f[39] ||= U("thead", null, [U("tr", null, [
					U("th", null, "评分"),
					U("th", null, "组"),
					U("th", { class: "num" }, "数量"),
					U("th", { class: "num" }, "均值"),
					U("th", { class: "num" }, "P95")
				])], -1), U("tbody", null, [(B(!0), V(z, null, R(s.value, (e) => (B(), V("tr", { key: e.name }, [
					U("td", null, [U("code", null, M(e.name), 1)]),
					U("td", null, M(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					U("td", db, M(v(e.n)), 1),
					U("td", fb, M(v(e.avg)), 1),
					U("td", pb, M(v(e.p95)), 1)
				]))), 128))])])])) : (B(), V("p", mb, "暂无离线评分，或 Langfuse 未连接。"))]), U("section", hb, [f[40] ||= U("div", { class: "spread section-head" }, [U("div", null, [U("h2", null, "评测历史"), U("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (B(), V("div", gb, [(B(!0), V(z, null, R(a.value.history, (e) => (B(), V("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					U("time", null, M(T(e.generated_at)), 1),
					U("strong", null, M(e.dataset.label), 1),
					U("small", null, M(e.rounds) + " 轮 · 最佳 " + M(_(O(e))), 1)
				]))), 128))])) : (B(), V("p", _b, "暂无历史记录。"))])]),
				U("p", vb, M(t.value.privacy), 1)
			], 64)) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-2bc7586c"]]), bb = {
	key: 0,
	class: "personal stack"
}, xb = { class: "profile-head" }, Sb = { class: "avatar" }, Cb = { class: "who" }, wb = { class: "row" }, Tb = ["disabled"], Eb = { class: "personal-grid" }, Db = { class: "stack" }, Ob = { class: "spread" }, kb = { class: "muted" }, Ab = ["disabled"], jb = {
	key: 0,
	class: "panel"
}, Mb = { class: "spread" }, Nb = { href: "#history" }, Pb = ["href"], Fb = {
	key: 0,
	class: "muted"
}, Ib = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, Lb = {
	key: 0,
	role: "alert"
}, Rb = ["disabled"], zb = {
	__name: "Profile",
	setup(e) {
		let t = Q.value, n = /* @__PURE__ */ F(t.nickname), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F("");
		Cr(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				el(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await cl();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						Q.value?.username === t.username && (Q.value = e, n.value = e.nickname, $c("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), ol(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, el(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => I(Q) ? (B(), V("div", bb, [U("div", xb, [
			U("div", Sb, M(Array.from(I(Q).nickname)[0]), 1),
			U("div", Cb, [U("h1", null, M(I(Q).nickname), 1), U("div", wb, [U("span", null, [W(I(Dc), { size: 14 }), G(" " + M(I(Q).role === "user" ? "普通用户" : "管理员"), 1)]), U("small", null, "@" + M(I(Q).username), 1)])]),
			U("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [W(I(fc), { size: 16 }), t[7] ||= G("退出登录", -1)], 8, Tb)
		]), U("div", Eb, [U("div", Db, [U("form", {
			class: "panel",
			onSubmit: t[2] ||= gs((e) => l("nickname"), ["prevent"])
		}, [
			U("h2", null, [W(I(Lc)), t[8] ||= G("个人资料", -1)]),
			U("label", null, [t[9] ||= G("昵称", -1), L(U("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[J, n.value]])]),
			U("div", Ob, [U("small", kb, M(I(Q).created_at ? "加入于 " + (/* @__PURE__ */ new Date(I(Q).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), U("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === I(Q).nickname
			}, "保存昵称", 8, Ab)])
		], 32), I(Q).role === "user" ? (B(), V("section", jb, [U("div", Mb, [U("h2", null, [W(I(xc)), t[10] ||= G("最近问答", -1)]), U("a", Nb, "全部记录 " + M(o.value?.total) + " →", 1)]), o.value ? (B(), V(z, { key: 0 }, [(B(!0), V(z, null, R(o.value.items, (e) => (B(), V("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [U("span", null, M(e.question), 1), W(I(Fs), { size: 16 })], 8, Pb))), 128)), o.value.total ? K("", !0) : (B(), V("p", Fb, [...t[11] ||= [G("还没有保存过问答。", -1), U("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : K("", !0)])) : (B(), V("a", Ib, [t[12] ||= G("进入资料维护", -1), W(I(Fs))]))]), U("form", {
			class: "panel",
			onSubmit: t[6] ||= gs((e) => l("password"), ["prevent"])
		}, [
			U("h2", null, [W(I(oc)), t[13] ||= G("修改密码", -1)]),
			U("label", null, [t[14] ||= G("当前密码", -1), L(U("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[J, r.value]])]),
			U("label", null, [t[15] ||= G("新密码", -1), L(U("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[J, i.value]])]),
			U("label", null, [t[16] ||= G("确认新密码", -1), L(U("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[J, a.value]])]),
			t[17] ||= U("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (B(), V("p", Lb, M(c.value), 1)) : K("", !0),
			U("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, Rb)
		], 32)])])) : K("", !0);
	}
}, Bb = {
	key: 0,
	class: "personal stack"
}, Vb = { class: "spread" }, Hb = ["disabled"], Ub = { class: "records-grid" }, Wb = { class: "panel" }, Gb = {
	"aria-label": "搜索",
	class: "primary"
}, Kb = { class: "spread record-count" }, qb = { class: "record-list" }, Jb = [
	"aria-pressed",
	"disabled",
	"onClick"
], Yb = {
	key: 0,
	class: "spread pager"
}, Xb = ["disabled"], Zb = ["disabled"], Qb = {
	class: "panel record-detail",
	"aria-live": "polite"
}, $b = {
	key: 0,
	role: "alert"
}, ex = { class: "spread" }, tx = { class: "tag" }, nx = { key: 0 }, rx = {
	key: 1,
	class: "turn-links"
}, ix = ["href"], ax = ["onClick", "href"], ox = {
	key: 2,
	class: "follow-options"
}, sx = ["onClick", "disabled"], cx = { class: "tag" }, lx = { key: 0 }, ux = ["disabled", "data-ref"], dx = { key: 0 }, fx = { class: "spread" }, px = ["disabled"], mx = ["disabled"], hx = {
	key: 2,
	class: "muted"
}, gx = {
	key: 3,
	class: "empty"
}, _x = 8, vx = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F([]), i = /* @__PURE__ */ F(0), a = /* @__PURE__ */ F(0), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), f = Jc(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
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
				let n = await Gc(() => $("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !X(e) && (d.value = e.message);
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
				let o = await Gc(() => $("/api/history?" + new URLSearchParams({
					offset: e,
					limit: _x,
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
				n.current() && !X(e) && (d.value = e.message);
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
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && $c(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !X(e) && el(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function ee(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			il.value = {
				parent: {
					id: t,
					question: n,
					topics: r
				},
				topic: e
			}, location.hash = "ask";
		}
		async function te() {
			if (l.value || u.value) return;
			let e = s.value;
			if (!e) return;
			let t = e.context_entity, n = t && Qc.value.has(t) ? {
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
				il.value = n, rl.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !X(e) && el(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return Cr(() => E(0, t.route.id)), Dr(() => f.dispose()), (e, t) => I(Q)?.role === "user" ? (B(), V("div", Bb, [U("div", Vb, [t[7] ||= U("div", null, [U("h1", null, "历史问答"), U("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), U("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => k(!0)
		}, [W(I(Pc), { size: 16 }), t[6] ||= G("清空全部 ", -1)], 8, Hb)]), U("div", Ub, [U("section", Wb, [
			U("form", {
				class: "record-search",
				onSubmit: gs(O, ["prevent"])
			}, [L(U("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: O
			}, null, 544), [[J, n.value]]), U("button", Gb, [W(I(Tc), { size: 18 })])], 32),
			U("div", Kb, [U("h3", null, [W(I(xc), { size: 16 }), t[8] ||= G("我的提问", -1)]), U("small", null, "共 " + M(i.value) + " 条", 1)]),
			U("div", qb, [(B(!0), V(z, null, R(r.value, (e) => (B(), V("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [U("span", null, M(e.parent_id ? "↳ " : "") + M(e.question), 1), U("small", null, M(S(e.created_at)) + " · " + M(x(e.mode)), 1)], 8, Jb))), 128))]),
			i.value > _x ? (B(), V("div", Yb, [
				U("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - _x)
				}, "上一页", 8, Xb),
				U("small", null, M(1 + a.value / _x) + " / " + M(Math.ceil(i.value / _x)), 1),
				U("button", {
					disabled: a.value + _x >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + _x)
				}, " 下一页 ", 8, Zb)
			])) : K("", !0)
		]), U("section", Qb, [d.value ? (B(), V("div", $b, [U("p", null, M(d.value), 1), U("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (B(), V(z, { key: 1 }, [
			U("div", ex, [U("span", tx, M(x(s.value.mode)), 1), U("small", null, M(S(s.value.created_at)), 1)]),
			U("h2", null, M(s.value.question), 1),
			s.value.context_entity ? (B(), V("small", nx, "关联术语 · " + M(I(Z)(s.value.context_entity)), 1)) : K("", !0),
			s.value.parent || s.value.children.length ? (B(), V("div", rx, [s.value.parent ? (B(), V("a", {
				key: 0,
				onClick: t[4] ||= gs((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + M(s.value.parent.question), 9, ix)) : K("", !0), (B(!0), V(z, null, R(s.value.children, (e) => (B(), V("a", {
				onClick: gs((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + M(e.question), 9, ax))), 128))])) : K("", !0),
			s.value.topics.length ? (B(), V("div", ox, [t[9] ||= U("small", null, "接着问", -1), (B(!0), V(z, null, R(s.value.topics, (e) => (B(), V("button", {
				key: e.id,
				onClick: (t) => ee(e.id),
				disabled: l.value
			}, [G(M(e.name) + " ", 1), W(I(Is), { size: 14 })], 8, sx))), 128))])) : K("", !0),
			(B(!0), V(z, null, R(s.value.responses, (e, t) => (B(), V("article", { key: t }, [U("h3", null, [
				W(I(pc), { size: 17 }),
				G(M(x(e.method)), 1),
				U("span", cx, M(I(dl)[e.status] || e.status), 1)
			]), (B(!0), V(z, null, R(e.parts, (t, n) => (B(), V("div", { key: n }, [
				e.parts.length > 1 ? (B(), V("strong", lx, M(n + 1) + ". " + M(t.question), 1)) : K("", !0),
				U("p", null, M(t.answer), 1),
				(B(!0), V(z, null, R(t.sources, (e) => (B(), V("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [G(M(e.title) + " · 第 " + M(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (B(), H(I(Is), {
					key: 1,
					size: 13
				})) : (B(), V("span", dx, " · 原版本已失效"))], 8, ux))), 128))
			]))), 128))]))), 128)),
			U("div", fx, [U("button", {
				class: "primary",
				onClick: te,
				disabled: l.value || u.value
			}, [W(I(Sc), { size: 15 }), t[10] ||= G("重新提问", -1)], 8, px), U("button", {
				onClick: t[5] ||= (e) => k(!1),
				disabled: l.value
			}, [W(I(Pc), { size: 15 }), t[11] ||= G("删除记录", -1)], 8, mx)])
		], 64)) : c.value || o.value ? (B(), V("p", hx, "正在读取记录…")) : (B(), V("div", gx, [
			W(I(xc), { size: 42 }),
			U("h2", null, M(I(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= U("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : K("", !0);
	}
}, yx = {
	key: 0,
	class: "loading"
}, bx = ["inert"], xx = ["href"], Sx = { "aria-label": "主导航" }, Cx = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], wx = { class: "side-bottom" }, Tx = {
	key: 0,
	class: "db-widget"
}, Ex = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, Dx = { class: "surface" }, Ox = { class: "bar" }, kx = ["aria-expanded"], Ax = { class: "crumb" }, jx = { class: "bar-actions" }, Mx = ["href", "title"], Nx = ["aria-label", "title"], Px = { id: "main" }, Fx = {
	key: 0,
	class: "panel"
}, Ix = {
	key: 1,
	class: "loading"
}, Lx = { class: "disclaimer" }, Rx = { id: "inside" }, zx = { class: "muted" }, Bx = { class: "tag" }, Vx = { class: "muted" }, Hx = {
	key: 0,
	class: "muted"
}, Ux = { class: "muted" }, Wx = { class: "row" }, Gx = ["href"], Kx = ["href"], qx = {
	key: 2,
	class: "muted"
}, Jx = { key: 2 }, Yx = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
bs(/* @__PURE__ */ Sl({
	__name: "App",
	setup(e) {
		let t = q(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					pc
				],
				[
					"wiki",
					"术语百科",
					zs
				],
				[
					"books",
					"教材库",
					sc
				],
				[
					"network",
					"知识图谱",
					Rc
				],
				[
					"ecg",
					"心电样例",
					Ps
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Us
			], ...Q.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				rc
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
				dc
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ F(location.hash), i = q(() => {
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
			ask: Nf,
			wiki: dp,
			books: Qp,
			ecg: Om,
			network: oh,
			admin: Iv,
			"admin-eval": yb,
			profile: zb,
			history: vx,
			eval: jm
		};
		function o(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let s = q(() => i.value.page === "login"), c = q(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), l = q(() => c.value[1].find(([e]) => e === i.value.page)[1]), u = /* @__PURE__ */ F(!1), d = window.matchMedia("(max-width: 860px)"), f = /* @__PURE__ */ F(d.matches), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1);
		function h() {
			f.value = d.matches, m.value = !1;
		}
		let g = /* @__PURE__ */ F(localStorage.getItem("heartqa.motion") === "off");
		Hn(g, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let _ = /* @__PURE__ */ F(localStorage.getItem("heartqa.theme") === "night");
		Hn(_, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let v = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(""), b = /* @__PURE__ */ F(), x = /* @__PURE__ */ Zt(null), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(!1), w = q(() => Zl(x.value?.url)), T = q(() => Ql(x.value?.reading_url)), E = q(() => !!x.value?.url && !w.value || !!x.value?.reading_url && !T.value), D = Jc(), O = D.channel(), k = 0;
		async function ee(e) {
			let t = O.start(), n = ++k;
			if (x.value = null, S.value = "", C.value = !e, b.value.open || b.value.showModal(), !e) t.end();
			else try {
				let r = await $("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === k && b.value?.open && (x.value = r);
			} catch (e) {
				t.current() && n === k && b.value?.open && !X(e) && (S.value = e.message);
			}
		}
		function te() {
			k++, O.cancel();
		}
		function ne(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && ee(t);
		}
		async function re() {
			y.value = "";
			try {
				await xl(), v.value = !0;
			} catch (e) {
				y.value = e.message;
			}
		}
		function A() {
			m.value = !1, k++, b.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), v.value && xl().catch(el);
		}
		function j(e) {
			e.key === "Escape" && (m.value = !1);
		}
		return Hn(l, (e) => document.title = e + " · 心知", { immediate: !0 }), Cr(() => {
			window.addEventListener("hashchange", A), window.addEventListener("keydown", j), d.addEventListener("change", h), sl().catch(el).finally(() => {
				u.value = !0, re();
			});
		}), Dr(() => {
			D.dispose(), window.removeEventListener("hashchange", A), window.removeEventListener("keydown", j), d.removeEventListener("change", h);
		}), (e, d) => u.value ? s.value ? (B(), H(Yl, {
			key: 1,
			quiet: g.value,
			dark: _.value,
			onTheme: d[0] ||= (e) => _.value = !_.value
		}, null, 8, ["quiet", "dark"])) : (B(), V("div", {
			key: 2,
			class: me(["shell", {
				collapsed: p.value && !f.value,
				drawer: m.value
			}]),
			onClick: ne
		}, [
			m.value ? (B(), V("div", {
				key: 0,
				class: "veil",
				onClick: d[1] ||= (e) => m.value = !1
			})) : K("", !0),
			U("aside", {
				class: "side",
				id: "sidebar",
				inert: f.value && !m.value
			}, [
				U("a", {
					class: "wordmark",
					href: o("ask"),
					onClick: d[2] ||= (e) => m.value = !1
				}, [W(El), d[10] ||= U("span", null, [G("心知 "), U("em", null, "HeartQA")], -1)], 8, xx),
				U("nav", Sx, [(B(!0), V(z, null, R(t.value, ([e, t]) => (B(), V("section", { key: e }, [U("h3", null, M(e), 1), (B(!0), V(z, null, R(t, ([e, t, n]) => (B(), V("a", {
					key: e,
					href: o(e),
					onClick: d[3] ||= (e) => m.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(B(), H(Pr(n), { size: 20 })), U("span", null, M(t), 1)], 8, Cx))), 128))]))), 128))]),
				U("div", wx, [I(Yc).inventory ? (B(), V("section", Tx, [U("h3", null, [W(I(Zs), { size: 16 }), d[11] ||= G("本地知识库", -1)]), (B(!0), V(z, null, R([
					["知识实体", I(Yc).inventory.entities],
					["图谱关系", I(Yc).inventory.relations],
					["证据段落", I(Yc).inventory.passages]
				], ([e, t]) => (B(), V("p", { key: e }, [U("span", null, M(e), 1), U("b", null, M(t.toLocaleString("en-US")), 1)]))), 128))])) : K("", !0), U("a", Ex, [
					W(I(Rs), { size: 18 }),
					d[12] ||= U("span", null, "接口文档", -1),
					W(I(Is), { size: 15 })
				])])
			], 8, bx),
			U("div", Dx, [
				U("header", Ox, [
					U("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": f.value ? m.value : !p.value,
						onClick: d[4] ||= (e) => f.value ? m.value = !m.value : p.value = !p.value
					}, [W(I(hc), { size: 19 })], 8, kx),
					U("div", Ax, [
						U("span", null, M(c.value[0]), 1),
						W(I(qs), { size: 15 }),
						U("strong", null, M(l.value), 1)
					]),
					U("div", jx, [
						U("a", {
							class: "account-link",
							href: o(I(Q) ? "profile" : "login"),
							title: I(Q)?.username || "登录 / 注册"
						}, [W(I(Lc), { size: 16 }), U("span", null, M(I(Q)?.nickname || "登录"), 1)], 8, Mx),
						U("span", { class: me(["online", { offline: I(Yc).neo4j !== "ready" }]) }, [d[13] ||= U("i", null, null, -1), G(M(I(Yc).neo4j === "ready" ? "图谱在线" : v.value ? "文档模式" : "连接中"), 1)], 2),
						U("button", {
							class: "plain",
							onClick: d[5] ||= (e) => _.value = !_.value,
							"aria-label": _.value ? "浅色模式" : "深色模式",
							title: _.value ? "浅色模式" : "深色模式"
						}, [(B(), H(Pr(_.value ? I(Nc) : I(mc)), { size: 19 }))], 8, Nx),
						U("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: d[6] ||= (e) => ee()
						}, [W(I(Ys), { size: 20 })])
					])
				]),
				U("main", Px, [!v.value && y.value ? (B(), V("section", Fx, [U("p", null, M(y.value), 1), U("button", { onClick: re }, "重新连接")])) : v.value ? K("", !0) : (B(), V("div", Ix, [W(I(Ps), { class: "breath" }), d[14] ||= G(" 正在连接本地知识库…", -1)])), W(ro, {
					name: "page",
					mode: "out-in"
				}, {
					default: In(() => [v.value ? (B(), H(Pr(a[i.value.page]), {
						key: I(n) || r.value,
						route: i.value
					}, null, 8, ["route"])) : K("", !0)]),
					_: 1
				})]),
				U("footer", Lx, [
					W(I(Dc), { size: 15 }),
					d[15] ||= G("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					d[16] ||= U("a", {
						href: "https://obophenotype.github.io/human-phenotype-ontology/",
						target: "_blank",
						rel: "noopener"
					}, "HPO 2026-12-09 ↗", -1)
				])
			]),
			U("dialog", {
				id: "details",
				ref_key: "dialog",
				ref: b,
				onClose: te,
				onClick: d[9] ||= gs((e) => b.value.close(), ["self"])
			}, [U("div", Rx, [U("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: d[7] ||= (e) => b.value.close()
			}, [W(I(zc), { size: 20 })]), C.value ? (B(), V(z, { key: 0 }, [
				d[18] ||= U("h2", null, "使用心知", -1),
				U("label", null, [L(U("input", {
					type: "checkbox",
					"onUpdate:modelValue": d[8] ||= (e) => g.value = e
				}, null, 512), [[rs, g.value]]), d[17] ||= G(" 减少动画效果", -1)]),
				d[19] ||= U("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				d[20] ||= U("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				d[21] ||= U("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				U("p", zx, " 本机已发布 " + M(I(Yc).published_sources) + " 条来源记录，包含 " + M(I(Yc).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : x.value ? (B(), V(z, { key: 1 }, [
				U("span", Bx, M(x.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				U("h2", null, M(x.value.title), 1),
				U("p", Vx, M(x.value.publisher) + " / " + M(x.value.section), 1),
				d[24] ||= U("h3", { class: "line" }, "知识摘要", -1),
				U("p", null, M(x.value.summary), 1),
				d[25] ||= U("h3", null, "原文短摘", -1),
				U("blockquote", null, M(x.value.excerpt), 1),
				x.value.source.startsWith("hpo_") ? (B(), V("p", Hx, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : K("", !0),
				U("p", Ux, [
					G(" 资料版本 v" + M(x.value.version) + " · 第 " + M(x.value.id.split(".").pop()) + " 段", 1),
					d[22] ||= U("br", null, null, -1),
					G("版本编号　" + M(x.value.revision), 1)
				]),
				U("div", Wx, [
					T.value ? (B(), V("a", {
						key: 0,
						class: "btn",
						href: T.value
					}, "对照教材原段", 8, Gx)) : K("", !0),
					w.value ? (B(), V("a", {
						key: 1,
						class: "primary btn",
						target: "_blank",
						rel: "noreferrer",
						href: w.value
					}, [d[23] ||= G("访问来源网站 ", -1), W(I($s), { size: 15 })], 8, Kx)) : K("", !0),
					E.value ? (B(), V("span", qx, "来源链接不符合 HTTPS 安全规则，未显示。")) : K("", !0)
				])
			], 64)) : (B(), V("p", Jx, M(S.value || "正在回读当前发布版本…"), 1))])], 544),
			W(ro, { name: "page" }, {
				default: In(() => [I(Zc) ? (B(), V("div", Yx, M(I(Zc)), 1)) : K("", !0)]),
				_: 1
			})
		], 2)) : (B(), V("div", yx, "正在连接心知…"));
	}
}, [["__scopeId", "data-v-cba6d7db"]])).mount("#app");
