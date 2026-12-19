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
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, T = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), ee = 1e4, te = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > ee && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, ne = /-\w/g, E = /* @__PURE__ */ te((e) => e.replace(ne, (e) => e.slice(1).toUpperCase())), re = /\B([A-Z])/g, ie = /* @__PURE__ */ te((e) => e.replace(re, "-$1").toLowerCase()), ae = /* @__PURE__ */ te((e) => e.charAt(0).toUpperCase() + e.slice(1)), D = /* @__PURE__ */ te((e) => e ? `on${ae(e)}` : ""), O = (e, t) => !Object.is(e, t), k = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, oe = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, se = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, ce = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, le, ue = () => le ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function de(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? he(r) : de(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var fe = /;(?![^(]*\))/g, pe = /:([^]+)/, me = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function he(e) {
	let t = {};
	return e.replace(me, (e) => e.startsWith("/*") ? "" : e).split(fe).forEach((e) => {
		if (e) {
			let n = e.split(pe);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function A(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = A(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ge = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function _e(e) {
	return !!e || e === "";
}
function ve(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Se(e[i], t[i], n);
	return r;
}
function ye(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Se(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function be(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? ye(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !Se(e[r], t[r], n)) return !1;
	}
	return we(e) === we(t);
}
function xe(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Se(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? xe(e, t, n, ve) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : xe(e, t, n, be) : String(e) === String(t))));
}
function Ce(e, t) {
	return e.findIndex((e) => Se(e, t));
}
function we(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var Te = (e) => !!(e && e.__v_isRef === !0), j = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? Te(e) ? j(e.value) : JSON.stringify(e, Ee, 2) : String(e), Ee = (e, t) => Te(t) ? Ee(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[De(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => De(e)) } : _(t) ? De(t) : v(t) && !d(t) && !C(t) ? String(t) : t, De = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, Oe, ke = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Oe && (Oe.active ? (this.parent = Oe, this.index = (Oe.scopes || (Oe.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Oe;
			try {
				return Oe = this, e();
			} finally {
				Oe = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Oe, Oe = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Oe === this) Oe = this.prevScope;
			else {
				let e = Oe;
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
function Ae() {
	return Oe;
}
var M, je = /* @__PURE__ */ new WeakSet(), Me = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Oe && (Oe.active ? Oe.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, je.has(this) && (je.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Ie(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Ye(this), ze(this);
		let e = M, t = Ge;
		M = this, Ge = !0;
		try {
			return this.fn();
		} finally {
			Be(this), M = e, Ge = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Ue(e);
			this.deps = this.depsTail = void 0, Ye(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? je.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Ve(this) && this.run();
	}
	get dirty() {
		return Ve(this);
	}
}, Ne = 0, Pe, Fe;
function Ie(e, t = !1) {
	e.flags |= 8, t ? (e.next = Fe, Fe = e) : (e.next = Pe, Pe = e);
}
function Le() {
	Ne++;
}
function Re() {
	if (--Ne > 0) return;
	if (Fe) {
		let e = Fe;
		for (Fe = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Pe;) {
		let t = Pe;
		for (Pe = void 0; t;) {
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
function ze(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Be(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Ue(r), We(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Ve(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (He(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function He(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Xe) || (e.globalVersion = Xe, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ve(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = M, r = Ge;
	M = e, Ge = !0;
	try {
		ze(e);
		let n = e.fn(e._value);
		(t.version === 0 || O(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		M = n, Ge = r, Be(e), e.flags &= -3;
	}
}
function Ue(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Ue(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function We(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Ge = !0, Ke = [];
function qe() {
	Ke.push(Ge), Ge = !1;
}
function Je() {
	let e = Ke.pop();
	Ge = e === void 0 || e;
}
function Ye(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = M;
		M = void 0;
		try {
			t();
		} finally {
			M = e;
		}
	}
}
var Xe = 0, Ze = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Qe = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!M || !Ge || M === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== M) t = this.activeLink = new Ze(M, this), M.deps ? (t.prevDep = M.depsTail, M.depsTail.nextDep = t, M.depsTail = t) : M.deps = M.depsTail = t, $e(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = M.depsTail, t.nextDep = void 0, M.depsTail.nextDep = t, M.depsTail = t, M.deps === t && (M.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Xe++, this.notify(e);
	}
	notify(e) {
		Le();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Re();
		}
	}
};
function $e(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) $e(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var et = /* @__PURE__ */ new WeakMap(), tt = /* @__PURE__ */ Symbol(""), nt = /* @__PURE__ */ Symbol(""), rt = /* @__PURE__ */ Symbol("");
function it(e, t, n) {
	if (Ge && M) {
		let t = et.get(e);
		t || et.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Qe()), r.map = t, r.key = n), r.track();
	}
}
function at(e, t, n, r, i, a) {
	let o = et.get(e);
	if (!o) {
		Xe++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Le(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === rt || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(rt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(tt)), f(e) && s(o.get(nt)));
				break;
			case "delete":
				i || (s(o.get(tt)), f(e) && s(o.get(nt)));
				break;
			case "set": f(e) && s(o.get(tt));
		}
	}
	Re();
}
function ot(e) {
	let t = /* @__PURE__ */ N(e);
	return t === e || (it(t, "iterate", rt), /* @__PURE__ */ Kt(e)) ? t : /* @__PURE__ */ Gt(e) ? /* @__PURE__ */ Wt(e) ? t.map((e) => Xt(Yt(e))) : t.map(Xt) : t.map(Yt);
}
function st(e) {
	return it(e = /* @__PURE__ */ N(e), "iterate", rt), e;
}
function ct(e, t) {
	return /* @__PURE__ */ Gt(e) ? Xt(/* @__PURE__ */ Wt(e) ? Yt(t) : t) : Yt(t);
}
var lt = {
	__proto__: null,
	[Symbol.iterator]() {
		return ut(this, Symbol.iterator, (e) => ct(this, e));
	},
	concat(...e) {
		return ot(this).concat(...e.map((e) => d(e) ? ot(e) : e));
	},
	entries() {
		return ut(this, "entries", (e) => (e[1] = ct(this, e[1]), e));
	},
	every(e, t) {
		return pt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return pt(this, "filter", e, t, (e) => e.map((e) => ct(this, e)), arguments);
	},
	find(e, t) {
		return pt(this, "find", e, t, (e) => ct(this, e), arguments);
	},
	findIndex(e, t) {
		return pt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return pt(this, "findLast", e, t, (e) => ct(this, e), arguments);
	},
	findLastIndex(e, t) {
		return pt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return pt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return ht(this, "includes", e);
	},
	indexOf(...e) {
		return ht(this, "indexOf", e);
	},
	join(e) {
		return ot(this).join(e);
	},
	lastIndexOf(...e) {
		return ht(this, "lastIndexOf", e);
	},
	map(e, t) {
		return pt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return gt(this, "pop");
	},
	push(...e) {
		return gt(this, "push", e);
	},
	reduce(e, ...t) {
		return mt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return mt(this, "reduceRight", e, t);
	},
	shift() {
		return gt(this, "shift");
	},
	some(e, t) {
		return pt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return gt(this, "splice", e);
	},
	toReversed() {
		return ot(this).toReversed();
	},
	toSorted(e) {
		return ot(this).toSorted(e);
	},
	toSpliced(...e) {
		return ot(this).toSpliced(...e);
	},
	unshift(...e) {
		return gt(this, "unshift", e);
	},
	values() {
		return ut(this, "values", (e) => ct(this, e));
	}
};
function ut(e, t, n) {
	let r = st(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Kt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => dt(a.next(), n), i !== ft[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => dt(a._next(), n);
	}
	return a;
}
function dt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var ft = Array.prototype;
function pt(e, t, n, r, i, a) {
	let o = st(e), s = o !== e && !/* @__PURE__ */ Kt(e), c = o[t];
	if (c !== ft[t]) {
		let t = c.apply(e, a);
		return s ? Yt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, ct(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function mt(e, t, n, r) {
	let i = st(e), a = i !== e && !/* @__PURE__ */ Kt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = ct(e, t)), n.call(this, t, ct(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? ct(e, c) : c;
}
function ht(e, t, n) {
	let r = /* @__PURE__ */ N(e);
	it(r, "iterate", rt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ qt(n[0]) ? (n[0] = /* @__PURE__ */ N(n[0]), r[t](...n)) : i;
}
function gt(e, t, n = []) {
	qe(), Le();
	let r = (/* @__PURE__ */ N(e))[t].apply(e, n);
	return Re(), Je(), r;
}
var _t = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), vt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function yt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ N(this);
	return it(t, "has", e), t.hasOwnProperty(e);
}
var bt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Rt : Lt : i ? It : Ft).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = lt[t])) return e;
			if (t === "hasOwnProperty") return yt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Zt(e) ? e : n);
		if ((_(t) ? vt.has(t) : _t(t)) || (r || it(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Zt(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Ht(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Ht(o) : /* @__PURE__ */ Bt(o) : o;
	}
}, xt = class extends bt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Gt(i);
			if (!/* @__PURE__ */ Kt(n) && !/* @__PURE__ */ Gt(n) && (i = /* @__PURE__ */ N(i), n = /* @__PURE__ */ N(n)), !a && /* @__PURE__ */ Zt(i) && !/* @__PURE__ */ Zt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Zt(e) ? e : r);
		return e === /* @__PURE__ */ N(r) && s && (o ? O(n, i) && at(e, "set", t, n, i) : at(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && at(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && vt.has(t) || it(e, "has", t), n;
	}
	ownKeys(e) {
		return it(e, "iterate", d(e) ? "length" : tt), Reflect.ownKeys(e);
	}
}, St = class extends bt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Ct = /* @__PURE__ */ new xt(), wt = /* @__PURE__ */ new St(), Tt = /* @__PURE__ */ new xt(!0), Et = (e) => e, Dt = (e) => Reflect.getPrototypeOf(e);
function Ot(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ N(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Et : t ? Xt : Yt;
		return !t && it(a, "iterate", l ? nt : tt), s(Object.create(u), { next() {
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
function kt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function At(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ N(r), a = /* @__PURE__ */ N(n);
			e || (O(n, a) && it(i, "get", n), it(i, "get", a));
			let { has: o } = Dt(i), s = t ? Et : e ? Xt : Yt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && it(/* @__PURE__ */ N(t), "iterate", tt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ N(n), i = /* @__PURE__ */ N(t);
			return e || (O(t, i) && it(r, "has", t), it(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ N(a), s = t ? Et : e ? Xt : Yt;
			return !e && it(o, "iterate", tt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: kt("add"),
		set: kt("set"),
		delete: kt("delete"),
		clear: kt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ N(this), r = Dt(n), i = /* @__PURE__ */ N(e), a = !t && !/* @__PURE__ */ Kt(e) && !/* @__PURE__ */ Gt(e) ? i : e;
			return r.has.call(n, a) || O(e, a) && r.has.call(n, e) || O(i, a) && r.has.call(n, i) || (n.add(a), at(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Kt(n) || /* @__PURE__ */ Gt(n) || (n = /* @__PURE__ */ N(n));
			let r = /* @__PURE__ */ N(this), { has: i, get: a } = Dt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ N(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? O(n, s) && at(r, "set", e, n, s) : at(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ N(this), { has: n, get: r } = Dt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ N(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && at(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ N(this), t = e.size !== 0, n = e.clear();
			return t && at(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Ot(r, e, t);
	}), n;
}
function jt(e, t) {
	let n = At(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Mt = { get: /* @__PURE__ */ jt(!1, !1) }, Nt = { get: /* @__PURE__ */ jt(!1, !0) }, Pt = { get: /* @__PURE__ */ jt(!0, !1) }, Ft = /* @__PURE__ */ new WeakMap(), It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap();
function zt(e) {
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
function Bt(e) {
	return /* @__PURE__ */ Gt(e) ? e : Ut(e, !1, Ct, Mt, Ft);
}
// @__NO_SIDE_EFFECTS__
function Vt(e) {
	return Ut(e, !1, Tt, Nt, It);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return Ut(e, !0, wt, Pt, Lt);
}
function Ut(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = zt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return /* @__PURE__ */ Gt(e) ? /* @__PURE__ */ Wt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function qt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function N(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ N(t) : e;
}
function Jt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && oe(e, "__v_skip", !0), e;
}
var Yt = (e) => v(e) ? /* @__PURE__ */ Bt(e) : e, Xt = (e) => v(e) ? /* @__PURE__ */ Ht(e) : e;
// @__NO_SIDE_EFFECTS__
function Zt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	return Qt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return Qt(e, !0);
}
function Qt(e, t) {
	return /* @__PURE__ */ Zt(e) ? e : new $t(e, t);
}
var $t = class {
	constructor(e, t) {
		this.dep = new Qe(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ N(e), this._value = t ? e : Yt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Kt(e) || /* @__PURE__ */ Gt(e);
		e = n ? e : /* @__PURE__ */ N(e), O(e, t) && (this._rawValue = e, this._value = n ? e : Yt(e), this.dep.trigger());
	}
};
function I(e) {
	return /* @__PURE__ */ Zt(e) ? e.value : e;
}
var en = {
	get: (e, t, n) => t === "__v_raw" ? e : I(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Zt(i) && !/* @__PURE__ */ Zt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function tn(e) {
	return /* @__PURE__ */ Wt(e) ? e : new Proxy(e, en);
}
var nn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Qe(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Xe - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && M !== this) return Ie(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return He(this), e && (e.version = this.dep.version), this._value;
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
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ Kt(e) || o === !1 || o === 0 ? un(e, 1) : un(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ Zt(e) ? (g = () => e.value, y = /* @__PURE__ */ Kt(e)) : /* @__PURE__ */ Wt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Wt(e) || /* @__PURE__ */ Kt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ Zt(e)) return e.value;
		if (/* @__PURE__ */ Wt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			qe();
			try {
				_();
			} finally {
				Je();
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
	let x = Ae(), S = () => {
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
				if (e || o || y || (b ? t.some((e, t) => O(e, C[t])) : O(t, C))) {
					let e = sn;
					qe();
					try {
						_ && _(), sn = m;
						let e = [
							t,
							C === an ? void 0 : b && C[0] === an ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						sn = e, Je();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Me(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => cn(e, !1, m), _ = m.onStop = () => {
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
	if (n.set(e, t), t--, /* @__PURE__ */ Zt(e)) un(e.value, t, n);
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
			qe(), dn(s, null, 10, [
				e,
				i,
				o
			]), Je();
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
		u && (qe(), fn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Je());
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
			let o = /* @__PURE__ */ N(e), { mode: s } = o;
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
	let s = a.shapeFlag & 4 ? za(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ N(v), b = v === t ? i : (e) => !ur(_, e) && u(y, e), x = (e, t) => !(t && ur(_, t));
	if (m != null && m !== p) {
		if (pr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ Zt(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) dn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ Zt(p);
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
ue().requestIdleCallback, ue().cancelIdleCallback;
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
			qe();
			let i = Oa(n), a = fn(t, n, e, r);
			return i(), Je(), a;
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
			if (e && (e === t || e === E(t) || e === ae(E(t)))) return n;
		}
		let a = Ir(i[e] || n[e], t) || Ir(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Ir(e, t) {
	return e && (e[t] || e[E(t)] || e[ae(E(t))]);
}
function R(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Wt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Kt(e), s = /* @__PURE__ */ Gt(e), e = st(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Xt(Yt(e[n])) : Yt(e[n]) : e[n], n, void 0, a && a[n]);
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
		if (d) return n === "$attrs" && it(e.attrs, "get", ""), d(e);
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
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: T, renderTracked: ee, renderTriggered: te, errorCaptured: ne, serverPrefetch: E, expose: re, inheritAttrs: ie, components: ae, directives: D, filters: O } = t;
	if (u && Wr(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Bt(t));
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
	function k(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (k(Sr, p), k(Cr, m), k(wr, g), k(Tr, _), k(gr, y), k(_r, b), k(jr, ne), k(Ar, ee), k(kr, te), k(Er, S), k(Dr, w), k(Or, E), d(re)) {
		if (re.length) {
			let t = e.exposed ||= {};
			re.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === r && (e.render = T), ie != null && (e.inheritAttrs = ie), ae && (e.components = ae), D && (e.directives = D), E && lr(e);
}
function Wr(e, t, n = r) {
	d(e) && (e = Qr(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? zn(r.from || n, r.default, !0) : zn(r.from || n) : zn(r), /* @__PURE__ */ Zt(i) ? Object.defineProperty(t, n, {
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
var oi = null, si = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${E(t)}Modifiers`] || e[`${ie(t)}Modifiers`];
function ci(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && si(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(se)));
	let c, l = i[c = D(n)] || i[c = D(E(n))];
	!l && o && (l = i[c = D(ie(n))]), l && fn(l, e, 6, a);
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
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, ie(t)) || u(e, t));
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
	return n === "style" && v(r) && v(i) ? !Se(r, i) : r !== i;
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
	e.props = n ? r ? i : /* @__PURE__ */ Vt(i) : e.type.props ? i : a, e.attrs = a;
}
function wi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ N(i), [c] = e.propsOptions, l = !1;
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
						let t = E(o);
						i[t] = Ei(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		Ti(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = ie(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ei(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && at(e.attrs, "set", "");
}
function Ti(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (T(t)) continue;
		let l = n[t], d;
		a && u(a, d = E(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : di(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ N(r), i = c || t;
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
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ie(n)) && (r = !0));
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
		let n = E(c[e]);
		ki(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = E(e);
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
		e ? (Fi(r, t, n), n && oe(r, "_", e, !0)) : Ni(t, r);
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
	let a = ue();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !ca(e, t) && (i = ve(e), me(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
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
				ae(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? D(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, be);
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) ee(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), E(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, ee = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && ne(e.children, d, null, r, i, Vi(e, a), s, u), _ && Ln(e, null, r, "created"), te(d, e, e.scopeId, s, r), m) {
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
	}, te = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Yi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				te(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, ne = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ga(e[l]) : ha(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, E = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Hi(r, !1), (g = h.onVnodeBeforeUpdate) && ya(g, r, n, e), f && Ln(n, e, r, "beforeUpdate"), r && Hi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? re(e.dynamicChildren, d, l, r, i, Vi(n, a), o) : s || le(e, n, l, null, r, i, Vi(n, a), o, !1), u > 0) {
			if (u & 16) ie(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && ie(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && Ri(() => {
			g && ya(g, r, n, e), f && Ln(n, e, r, "updated");
		}, i);
	}, re = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ji(c), d = u && (c.type === z || !ca(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, ie = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !T(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (T(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ae = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), ne(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (re(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Wi(e, t, !0)) : le(e, t, n, f, i, a, s, c, l);
	}, D = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : O(t, n, r, i, a, o, c) : oe(e, t, c);
	}, O = (e, t, n, r, i, a, o) => {
		let s = e.component = Ca(e, r, i);
		if (hr(e) && (s.ctx.renderer = be), Ma(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, se, o, a), !e.el) {
				let r = s.subTree = W($i);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else se(s, e, t, n, i, a, o);
	}, oe = (e, t, n) => {
		let r = t.component = e.component;
		if (gi(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ce(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, se = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ki(e);
					if (n) {
						t && (t.el = c.el, ce(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? Ri(t, i) : l());
							};
							t.flags = 48, Ri(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Hi(e, !1), t ? (t.el = c.el, ce(e, t, o)) : t = c, n && k(n), (d = t.props && t.props.onVnodeBeforeUpdate) && ya(d, s, t, c), Hi(e, !0);
				let f = fi(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Ji(p)), ve(p), e, i, a), t.el = f.el, u === null && yi(e, f.el), r && Ri(r, i), (d = t.props && t.props.onVnodeUpdated) && Ri(() => ya(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = mr(t);
				if (Hi(e, !1), l && k(l), !m && (o = c && c.onVnodeBeforeMount) && ya(o, d, t), Hi(e, !0), s && Se) {
					let t = () => {
						e.subTree = fi(e), Se(s, e.subTree, e, i, null);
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
		let c = e.effect = new Me(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => wn(u), Hi(e, !0), l();
	}, ce = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, wi(e, t.props, r, n), Li(e, t.children, n), qe(), Dn(e), Je();
	}, le = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				de(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && _e(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? fe(l, d, n, r, i, a, o, s, c) : _e(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && ne(d, n, r, i, a, o, s, c));
	}, de = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ga(t[p]) : ha(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? _e(e, a, o, !0, !1, f) : ne(t, r, i, a, o, s, c, l, f);
	}, fe = (e, t, r, i, a, o, s, c, l) => {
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
		} else if (u > p) for (; u <= f;) me(e[u], a, o, !0), u++;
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
					me(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && ca(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? me(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Gi(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Ji(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? pe(n, r, p, 2) : _--);
			}
		}
	}, pe = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) pe(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, be);
		else if (c === z) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) pe(u[e], t, n, r);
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
	}, me = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (qe(), fr(s, null, n, e, !0), Je()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !mr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ya(_, t, e), u & 6) ge(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Ln(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, be, r) : l && !l.hasOnce && (a !== z || d > 0 && d & 64) ? _e(l, t, n, !1, !0) : (a === z && d & 384 || !i && u & 16) && _e(c, t, n), r && he(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Ri(() => {
			_ && ya(_, t, e), h && Ln(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, he = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === z;
		if (a && !i) {
			A(n, r);
			return;
		}
		if (t === ea) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? cr(e) : e, c = () => {
			a ? m(n) && A(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, A = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ge = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		qi(c), qi(l), r && k(r), i.stop(), a ? (a.flags |= 8, me(o, e, t, n)) : o && (o.transition = e.vnode.transition, me(o, e, t, n)), s && Ri(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, Ri(u, t);
	}, _e = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) me(e[o], t, n, r, i);
	}, ve = (e) => {
		if (e.shapeFlag & 6) return ve(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Kn];
		return n ? h(n) : t;
	}, ye = (e, t, n) => {
		An(() => {
			e == null ? t._vnode && me(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Sa());
	}, be = {
		p: v,
		um: me,
		m: pe,
		r: he,
		mt: O,
		mc: ne,
		pc: le,
		pbc: re,
		n: ve,
		o: e
	}, xe, Se;
	return i && ([xe, Se] = i(be)), {
		render: ye,
		hydrate: xe,
		createApp: ai(ye, xe)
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
var la = ({ key: e }) => e ?? null, ua = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ Zt(e) || h(e) ? {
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
		e && !g(e) && (t.class = A(e)), v(n) && (/* @__PURE__ */ qt(n) && !d(n) && (n = s({}, n)), t.style = de(n));
	}
	let o = g(e) ? 1 : Yi(e) ? 128 : qn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return U(e, t, n, r, i, o, a, !0);
}
function fa(e) {
	return e ? /* @__PURE__ */ qt(e) ? s({}, e) : Si(e) ? s({}, e[Ia] || e) : e : null;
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
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = A([t.class, r.class]));
		else if (e === "style") t.style = de([t.style, r.style]);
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
		scope: new ke(!0),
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
	let e = ue(), t = (t, n) => {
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
		qe();
		let n = e.setupContext = r.length > 1 ? Ra(e) : null, i = Oa(e), a = dn(r, e, 0, [e.props, n]), o = y(a);
		if (Je(), i(), (o || e.sp) && !mr(e) && lr(e), o) {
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
		qe();
		try {
			Ur(e);
		} finally {
			Je(), t();
		}
	}
}
var Ia = /* @__PURE__ */ Symbol(), La = { get(e, t) {
	return it(e, "get", ""), t === Ia ? e : e[t];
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
	return e.exposed ? e.exposeProxy ||= new Proxy(tn(Jt(e.exposed)), {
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
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = so(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, ee = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, uo(e, t ? d : c), uo(e, t ? u : o), n && n();
	}, te = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, uo(e, f), uo(e, m), uo(e, p), t && t();
	}, ne = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && ee(t, e, n);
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
		onEnter: ne(!1),
		onAppear: ne(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && te(e, t);
			};
			e._leaveResolve = n, lo(e, f), e._enterCancelled ? (lo(e, p), vo(e)) : (vo(e), lo(e, p)), fo(() => {
				e._leaveResolve === n && (uo(e, f), lo(e, m), ao(x) || mo(e, r, _, n));
			}), io(x, [e, n]);
		},
		onEnterCancelled(e) {
			ee(e, !1, void 0, !0), io(b, [e]);
		},
		onAppearCancelled(e) {
			ee(e, !0, void 0, !0), io(T, [e]);
		},
		onLeaveCancelled(e) {
			te(e), io(S, [e]);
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
	return ce(e);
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
		Do.test(n) ? e.setProperty(ie(r), n.replace(Do, ""), "important") : e[r] = n;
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
	let r = E(t);
	if (r !== "filter" && r in e) return Ao[t] = r;
	r = ae(r);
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
function Po(e, t, n, r, i, a = ge(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(No, t.slice(6, t.length)) : e.setAttributeNS(No, t, n) : n == null || a && !_e(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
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
		r === "boolean" ? n = _e(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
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
	return [e[2] === ":" ? e.slice(3) : ie(e.slice(2)), t];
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
	t === "class" ? yo(e, r, c) : t === "style" ? Eo(e, n, r) : a(t) ? o(t) || zo(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Yo(e, t, r, c)) ? (Fo(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Po(e, t, r, c, s, t !== "value")) : e._isVueCE && (Xo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Fo(e, E(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Po(e, t, r, c));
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
	let r = E(t);
	return Array.isArray(n) ? n.some((e) => E(e) === r) : Object.keys(n).some((e) => E(e) === r);
}
var Zo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => k(t, e) : t;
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
	return t && (e = e.trim()), n && (e = se(e)), e;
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
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? se(e.value) : e.value, c = t ?? "";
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
				let e = Ce(t, n), a = e !== -1;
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
	if (d(t)) i = Ce(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Se(t, us(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var as = {
	created(e, { value: t }, n) {
		e.checked = Se(t, n.props.value), e[es] = Zo(n), Io(e, "change", () => {
			e[es](ls(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[es] = Zo(r), t !== n && (e.checked = Se(t, r.props.value));
	}
}, os = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Io(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? se(ls(e)) : ls(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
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
	if (!n || d(e)) return Se(e, t);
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
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : Ce(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(se(s));
			} else if (Se(ls(o), t)) {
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
	let w = h.default?.(), [, T, ee = []] = Es(r, {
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
	return Ha("svg", T, [...ee.map(([e, t]) => Ha(e, t)), ...w ?? []]);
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
}), X = /* @__PURE__ */ F({}), Bc = /* @__PURE__ */ F([]), Vc = /* @__PURE__ */ P(""), Hc = q(() => new Map(Bc.value.map((e) => [e.id, e]))), Z = (e) => Hc.value.get(e)?.name || e, Uc = (e) => {
	clearTimeout(Gc), Vc.value = e, Gc = setTimeout(() => Vc.value = "", 4700);
}, Wc = (e) => Uc(e.message || String(e)), Gc, Kc = "guest", Q = /* @__PURE__ */ F(null), qc = /* @__PURE__ */ P(""), Jc = /* @__PURE__ */ F(null), Yc = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
Yc?.addEventListener("message", () => {
	Q.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function Xc(e, t = !0) {
	t && Yc?.postMessage("changed"), Kc = e?.marker || "guest", Q.value = e?.account || null, qc.value = "", Jc.value = null;
}
async function Zc() {
	try {
		Xc(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		Xc(null, !1);
	}
}
async function Qc() {
	await $("/api/auth/logout", {}), Xc(null), location.replace("/#login");
}
var $c = (e) => document.querySelector(e), el = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), tl = {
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
}, nl = (e, t = "") => `<span class="tag ${t}">${el(tl[e] || e)}</span>`;
async function $(e, t, n, r) {
	let i = {
		headers: {},
		cache: "no-store"
	}, a = Kc;
	i.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : a, t === void 0 ? n && (i.method = n) : (i.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? i.body = t : (i.headers["Content-Type"] = "application/json", i.body = JSON.stringify(t))), r && (i.signal = r.signal);
	let o = await fetch(e, i);
	if (o.status === 401 && a !== "guest" && a === Kc && (Xc(null), location.replace("/#login")), r && o.ok) {
		let e = o.body.pipeThrough(new TextDecoderStream()).getReader(), t = "";
		try {
			for (;;) {
				let { value: n, done: i } = await e.read();
				if (i) throw Error("流式回答中断，请重新提问。");
				t += n;
				let a;
				for (; (a = t.indexOf("\n\n")) >= 0;) {
					let e = t.slice(0, a);
					if (t = t.slice(a + 2), !e.startsWith("data: ")) continue;
					let n = JSON.parse(e.slice(6));
					if (n.type === "result") return n.data;
					if (n.type === "error") throw Error(n.detail);
					r.receive(n);
				}
			}
		} finally {
			await e.cancel().catch(() => {});
		}
	}
	let s = await o.json().catch(() => ({}));
	if (!o.ok) {
		let e = s.detail?.[0], t = {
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
		}, n = e?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : t[e] || e).join(" · "), r = e?.type === "value_error" ? e.msg.replace("Value error, ", "") : n ? "请检查" + n + "的格式或必填内容" : e?.msg, i = Error(typeof s.detail == "string" ? s.detail : r || "请求失败，请检查服务及输入格式");
		throw i.status = o.status, i;
	}
	return s;
}
async function rl(e, t) {
	let n = Kc, r = await fetch(e, {
		headers: { "X-HeartQA": n },
		cache: "no-store"
	});
	if (r.status === 401 && n !== "guest" && n === Kc && (Xc(null), location.replace("/#login")), !r.ok) {
		let e = await r.json().catch(() => ({}));
		throw Error(e.detail || "导出失败，请稍后重试");
	}
	let i = URL.createObjectURL(await r.blob()), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var il = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function al(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var ol = 0;
async function sl() {
	let e = ++ol, [t, n] = await Promise.all([$("/health"), $("/api/wiki")]);
	e === ol && (X.value = t, Bc.value = n);
}
// \0plugin-vue:export-helper
var cl = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, ll = {}, ul = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function dl(e, t) {
	return B(), V("svg", ul, [...t[0] ||= [ma("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#8b86ff\"></stop><stop offset=\"1\" stop-color=\"#4a44d8\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var fl = /*#__PURE__*/ cl(ll, [["render", dl]]), pl = {
	class: "scene",
	style: { backgroundImage: "url(/ui/rescue.webp)" },
	"aria-label": "心知救助短片"
}, ml = { class: "rescue-logo" }, hl = {
	key: 1,
	class: "skip"
}, gl = { class: "overline" }, _l = { class: "headline" }, vl = {
	key: 2,
	class: "timeline"
}, yl = ["disabled"], bl = {
	key: 0,
	class: "access"
}, xl = ["aria-label"], Sl = { class: "login-body" }, Cl = { class: "entry-badge" }, wl = { class: "login-field" }, Tl = [
	"maxlength",
	"minlength",
	"placeholder"
], El = { class: "login-field" }, Dl = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], Ol = ["aria-label"], kl = { class: "login-field" }, Al = {
	key: 1,
	class: "issue",
	role: "alert"
}, jl = ["disabled"], Ml = ["disabled"], Nl = {
	class: "guest",
	href: "#ask"
}, Pl = "heartqa.rescue.seen", Fl = /*#__PURE__*/ cl({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ P(!t.quiet && !n.matches && !sessionStorage.getItem(Pl)), i = /* @__PURE__ */ P(), a = /* @__PURE__ */ P(0), o = /* @__PURE__ */ P(!1), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P("");
		function l() {
			s.value = !s.value, p.value = "", d.value = "", c.value = "", f.value = !1;
		}
		let u = /* @__PURE__ */ P(""), d = /* @__PURE__ */ P(""), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P(""), m = /* @__PURE__ */ P(!1), h = q(() => a.value < .41 ? "夜色里，急救车出发了。" : a.value < .8 ? "灯光在前方亮起。" : "抵达医院，接力继续。"), g = !1, _;
		function v(e = !1) {
			r.value && (clearTimeout(_), sessionStorage.setItem(Pl, "1"), o.value = e, r.value = !1, i.value?.pause());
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
				d.value = "", Xc(t), location.replace(t.account.role === "admin" ? "#admin" : "#ask");
			} catch (e) {
				p.value = e.status === 401 ? "用户名或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				m.value = !1;
			}
		}
		return (t, n) => (B(), V("div", { class: A(["entrance", { playing: r.value }]) }, [U("section", pl, [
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
			U("div", ml, [
				W(fl),
				n[13] ||= G("心知 ", -1),
				n[14] ||= U("span", null, "HeartQA", -1)
			]),
			r.value ? (B(), V("div", hl, [U("a", {
				href: "#ask",
				onClick: n[3] ||= (e) => v()
			}, "访客进入"), U("button", { onClick: n[4] ||= (e) => v() }, [n[15] ||= G("跳过短片 ", -1), W(I(kc), { size: 16 })])])) : K("", !0),
			(B(), V("div", {
				class: "scene-copy",
				key: r.value ? h.value : "end"
			}, [U("div", gl, [W(I(Ps), { size: 21 }), G(j(r.value ? "急救途中" : "心电科普工作台"), 1)]), U("div", _l, j(r.value ? h.value : "守护，从读懂心跳开始。"), 1)])),
			r.value ? (B(), V("div", vl, [U("span", { style: de({ transform: "scaleX(" + a.value + ")" }) }, null, 4)])) : o.value ? K("", !0) : (B(), V("button", {
				key: 3,
				class: "replay",
				type: "button",
				onClick: b,
				disabled: m.value
			}, [
				W(I(Js), { size: 21 }),
				n[16] ||= G(" 重播短片 ", -1),
				n[17] ||= U("small", null, "00:07", -1)
			], 8, yl))
		]), r.value ? K("", !0) : (B(), V("main", bl, [
			U("button", {
				class: "plain theme",
				onClick: n[5] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(B(), H(Pr(e.dark ? I(Nc) : I(mc)), { size: 20 }))], 8, xl),
			U("div", Sl, [
				U("div", Cl, [W(I(Dc), { size: 17 }), n[18] ||= G("心知学习空间", -1)]),
				U("h1", null, j(s.value ? "创建学习账号" : "欢迎回来"), 1),
				U("p", null, j(s.value ? "注册后可在个人中心管理自己的问答记录。" : "登录后继续学习，或使用管理员账号维护资料。"), 1),
				U("form", {
					id: "login",
					onSubmit: gs(C, ["prevent"])
				}, [
					n[20] ||= U("label", { for: "user" }, "用户名", -1),
					U("div", wl, [W(I(Lc), { size: 19 }), L(U("input", {
						id: "user",
						"onUpdate:modelValue": n[6] ||= (e) => u.value = e,
						required: "",
						maxlength: s.value ? 32 : 160,
						minlength: s.value ? 2 : 1,
						autocomplete: "username",
						placeholder: s.value ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名",
						onInput: n[7] ||= (e) => p.value = ""
					}, null, 40, Tl), [[J, u.value]])]),
					n[21] ||= U("label", { for: "pwd" }, "密码", -1),
					U("div", El, [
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
						}, null, 40, Dl), [[ds, d.value]]),
						U("button", {
							type: "button",
							class: "plain",
							"aria-label": f.value ? "隐藏密码" : "显示密码",
							onClick: n[10] ||= (e) => f.value = !f.value
						}, [(B(), H(Pr(f.value ? I(ec) : I(tc)), { size: 19 }))], 8, Ol)
					]),
					s.value ? (B(), V(z, { key: 0 }, [n[19] ||= U("label", { for: "confirm-pwd" }, "确认密码", -1), U("div", kl, [W(I(uc), { size: 19 }), L(U("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[11] ||= (e) => c.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[12] ||= (e) => p.value = ""
					}, null, 544), [[J, c.value]])])], 64)) : K("", !0),
					p.value ? (B(), V("div", Al, j(p.value), 1)) : K("", !0),
					U("button", {
						class: "enter",
						type: "submit",
						disabled: m.value
					}, [G(j(m.value ? "请稍候…" : s.value ? "注册并登录" : "登录") + " ", 1), W(I(Fs), { size: 19 })], 8, jl)
				], 32),
				U("button", {
					type: "button",
					class: "plain register-switch",
					disabled: m.value,
					onClick: l
				}, j(s.value ? "已有账号？返回登录" : "还没有账号？注册普通用户"), 9, Ml),
				n[23] ||= U("div", { class: "divider" }, "仅浏览学习内容", -1),
				U("a", Nl, [n[22] ||= G("以访客身份进入问答 ", -1), W(I(Fs), { size: 17 })])
			]),
			n[24] ||= U("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-4ee16a83"]]);
// src/map.js
function Il(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function Ll(e, t) {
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
function Rl(e, t, n, r) {
	let { nodes: i, box: a } = Ll(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(Il(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${el(Z(e.from) + " · " + e.predicate + " → " + Z(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(Il(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${el(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${el(e.name)}">
    <title>${el(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${el(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
	$c("#zoomIn").onclick = () => _(.8), $c("#zoomOut").onclick = () => _(1.25), $c("#fitMap").onclick = () => Rl(e, t, n, r), e.onkeydown = (e) => {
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
function zl(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(el);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + el(Z(e.from)) + " → " + el(e.predicate) + " → " + el(Z(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + el(Z(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? nl(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${el(e)}">${el(e.slice(0, 8))}…${el(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function Bl(e) {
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
function Vl(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + el(r.join("。")) + "</p>" : "";
}
function Hl(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${el(t.trace.retrieval_ms ?? "—")}</td><td>${el(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${nl("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
var Ul = ["viewBox"], Wl = ["d", "stroke"], Gl = ["x", "y"], Kl = ["transform"], ql = ["d"], Jl = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, Yl = ["d"], Xl = ["points"], Zl = ["d"], Ql = ["x", "height"], $l = {
	key: 2,
	"pointer-events": "none"
}, eu = ["d"], tu = ["cx", "cy"], nu = ["transform"], ru = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, iu = /*#__PURE__*/ cl({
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
		}))), u = /* @__PURE__ */ P();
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
			class: A(["signal", { mini: e.mini }]),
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
			}, null, 8, Wl)), 64)), (B(), V(z, null, R(11, (t, r) => U("text", {
				key: "tick" + r,
				x: I(i) + r * a / 10,
				y: I(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, j(r) + "s ", 9, Gl)), 64))], 64)),
			(B(!0), V(z, null, R(l.value, (t, r) => (B(), V("g", {
				key: t.name,
				transform: "translate(0," + I(n) * (r + .5) + ")"
			}, [e.mini ? K("", !0) : (B(), V(z, { key: 0 }, [
				U("path", {
					d: "M" + I(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, ql),
				U("text", Jl, j(t.name), 1),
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
				}, null, 8, Yl)
			], 64)), U("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, Xl)], 8, Kl))), 128)),
			!u.value && (e.playing || e.mini) ? (B(), V("g", {
				key: 1,
				class: "sweep",
				style: de({ "--distance": a + "px" })
			}, [U("path", {
				d: "M" + I(i) + " 0v" + I(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, Zl), U("rect", {
				x: I(i) - 15,
				width: "15",
				height: I(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, Ql)], 4)) : K("", !0),
			u.value ? (B(), V("g", $l, [
				U("path", {
					d: "M" + u.value.x + " 0v" + I(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, eu),
				U("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * I(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, tu),
				U("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * I(n) + 3) + ")" }, [o[2] ||= U("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), U("text", ru, j(u.value.lead) + "　" + j(u.value.t) + " s　" + j(u.value.v.toFixed(3)) + " mV ", 1)], 8, nu)
			])) : K("", !0)
		], 42, Ul));
	}
}, [["__scopeId", "data-v-bb1e1932"]]), au = {
	class: "art",
	"aria-hidden": "true"
}, ou = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, su = { transform: "translate(43 0)" }, cu = { class: "heart" }, lu = { "clip-path": "url(#vent)" }, uu = ["d"], du = {
	fill: "none",
	"stroke-linecap": "round"
}, fu = ["d", "stroke-width"], pu = ["d", "stroke-width"], mu = /*#__PURE__*/ cl({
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
		return (e, n) => (B(), V("div", au, [(B(), V("svg", ou, [n[5] ||= ma("<defs data-v-7c732936><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-7c732936><stop stop-color=\"#f3f7ff\" data-v-7c732936></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-7c732936></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-7c732936></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-7c732936></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-7c732936><stop stop-color=\"#514bcc\" data-v-7c732936></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-7c732936></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-7c732936></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-7c732936></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-7c732936><stop stop-color=\"#f7fcff\" data-v-7c732936></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-7c732936></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-7c732936></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-7c732936><stop stop-color=\"#e5faff\" data-v-7c732936></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-7c732936></stop></radialGradient><linearGradient id=\"signal\" data-v-7c732936><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-7c732936></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-7c732936></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-7c732936></path><clipPath id=\"vent\" data-v-7c732936><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-7c732936></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-7c732936><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-7c732936></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-7c732936></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-7c732936></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-7c732936><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-7c732936></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-7c732936></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-7c732936></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-7c732936><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-7c732936></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-7c732936></use></g>", 4), U("g", su, [U("g", cu, [
			n[4] ||= ma("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-7c732936></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-7c732936></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-7c732936></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-7c732936></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-7c732936></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-7c732936></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-7c732936></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-7c732936></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-7c732936></path>", 9),
			U("g", lu, [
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
				}, null, 8, uu)), 64))
			]),
			U("g", du, [
				(B(), V(z, null, R(t, (e, t) => U("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, fu)), 64)),
				(B(), V(z, null, R(t, (e, t) => U("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, pu)), 64)),
				n[3] ||= U("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-7c732936"]]), hu = { class: "ask-page" }, gu = { class: "hero" }, _u = { class: "hero-content" }, vu = ["placeholder"], yu = {
	key: 0,
	class: "attachments",
	"aria-label": "已选附件"
}, bu = ["src", "alt"], xu = {
	key: 1,
	class: "attachment-icon"
}, Su = { class: "attachment-copy" }, Cu = ["title"], wu = ["title"], Tu = [
	"aria-label",
	"disabled",
	"onClick"
], Eu = {
	key: 1,
	class: "attachment-consent",
	"aria-label": "附件处理与外部授权"
}, Du = { class: "consent-head" }, Ou = { class: "consent-status" }, ku = { class: "consent-actions" }, Au = ["aria-expanded"], ju = ["disabled"], Mu = ["disabled"], Nu = {
	key: 0,
	class: "consent-scope",
	id: "attachment-consent-scope"
}, Pu = { class: "consent-options" }, Fu = { class: "consent-item-head" }, Iu = ["checked", "disabled"], Lu = { key: 0 }, Ru = { class: "consent-meta" }, zu = { class: "consent-item-head" }, Bu = ["checked", "disabled"], Vu = { key: 0 }, Hu = { class: "consent-meta" }, Uu = {
	key: 2,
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
}, Ud = {
	key: 4,
	class: "muted"
}, Wd = {
	key: 5,
	class: "muted"
}, Gd = { key: 0 }, Kd = {
	key: 1,
	class: "route-summary"
}, qd = {
	key: 2,
	class: "answer"
}, Jd = {
	key: 3,
	class: "muted"
}, Yd = {
	key: 4,
	class: "row sources"
}, Xd = ["href"], Zd = ["data-ref"], Qd = {
	key: 6,
	class: "read-links row"
}, $d = ["href"], ef = ["href"], tf = { class: "line trace" }, nf = ["innerHTML"], rf = {
	key: 0,
	class: "muted"
}, af = { class: "muted" }, of = ["innerHTML"], sf = ["href"], cf = ["href"], lf = ["data-ref"], uf = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, df = { class: "spread" }, ff = { class: "muted" }, pf = {
	key: 0,
	class: "attachment-gallery"
}, mf = ["href", "title"], hf = ["src", "alt"], gf = {
	key: 1,
	class: "attachment-texts"
}, _f = { class: "spread" }, vf = ["href", "title"], yf = { class: "muted" }, bf = {
	key: 2,
	class: "attachment-files"
}, xf = ["href", "title"], Sf = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, Cf = { class: "panel quick" }, wf = { class: "row" }, Tf = ["href"], Ef = { class: "stack aside-ask" }, Df = { class: "panel ideas" }, Of = { class: "spread" }, kf = [
	"disabled",
	"data-ask",
	"onClick"
], Af = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, jf = { class: "spread" }, Mf = 5, Nf = 52428800, Pf = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", Ff = /*#__PURE__*/ cl({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = [
			"Holter 和常规心电图有什么区别？",
			"P 波反映什么？QRS 波群又反映什么？",
			"请介绍 SR 的中文含义。Holter 的价格是多少？",
			"QTc 校正的原始间期终点所在的波形反映什么？",
			"心脏磁共振是什么？脉搏血氧测定又是什么意思？",
			"心输出量和每搏输出量分别是什么？",
			"测量射血分数时用的检查，采用的成像方式是什么？",
			"右束支传到的心室，在收缩时泵入的动脉是什么？",
			"前负荷反映牵伸程度的组织，所在的器官是什么？"
		], r = {
			auto: "JEV 智能选路",
			local: "本地规则",
			trained: "本地模型 · 实验",
			rag: "文档 RAG",
			sag: "图谱 SAG",
			hybrid: "RAG + 图谱 + SAG2",
			sag2: "SAG2 词项扩展",
			compare3: "三路对照",
			compare: "两路对照"
		}, i = /* @__PURE__ */ new Set([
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
		]), a = {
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
		}, o = /* @__PURE__ */ F(null), s = q(() => v.value?.conversation?.needs_choice);
		function c(e) {
			let t = e.target.value;
			o.value && t && !o.value.topics.some((e) => e.id === t) && (u(), m.value = t);
		}
		function l(e) {
			m.value = e, s.value && (v.value = null, _.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function u() {
			o.value = null, m.value = "", s.value && (v.value = null, _.value = "");
		}
		let d = /* @__PURE__ */ P(!0), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P("auto"), m = /* @__PURE__ */ P(Hc.value.has(t.route.id) ? t.route.id : ""), h = /* @__PURE__ */ P({
			generator: X.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: X.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), g = /* @__PURE__ */ P(!1), _ = /* @__PURE__ */ P(""), v = /* @__PURE__ */ F(null), y = /* @__PURE__ */ P(""), b = /* @__PURE__ */ F(), x = /* @__PURE__ */ P(!0), S = /* @__PURE__ */ P(!1), C = /* @__PURE__ */ P(0), w = q(() => p.value === "auto" || p.value === "hybrid"), T = /* @__PURE__ */ P({
			material: "",
			answer: ""
		}), ee = /* @__PURE__ */ P(""), te = null;
		Dr(() => te?.abort());
		function ne(e) {
			e.type === "stage" && (ee.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在读取已授权附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage] || ee.value), e.type === "progress" && (ee.value = e.section === "material" ? e.status === "validating" ? "正在校验附件教学内容" : "正在缓冲附件解读输出（通过校验前不展示正文）" : e.status === "validating" ? "正在校验回答出处与内容" : "正在缓冲回答输出（通过校验前不展示正文）"), e.type === "delta" && (T.value[e.section] += e.text), e.type === "reset" && (T.value[e.section] = "", e.notice && (ee.value = e.notice));
		}
		let E = /* @__PURE__ */ P([]), re = /* @__PURE__ */ P([]), ie = /* @__PURE__ */ P(), ae = /* @__PURE__ */ P(""), D = /* @__PURE__ */ P("local"), O = /* @__PURE__ */ P({
			embedding: !1,
			multimodal: !1
		}), k = /* @__PURE__ */ P(!1), oe = q(() => {
			let e = X.value?.attachment_processing?.purposes || {};
			return {
				embedding: {
					label: e.embedding?.label || "附件向量化（语义检索排序）",
					enabled: !!(e.embedding?.enabled ?? X.value?.models?.wemm),
					target_service: e.embedding?.target_service || "Moark (api.moark.com)",
					model: e.embedding?.model || "WeMM-Embedding-9B",
					purpose: e.embedding?.purpose || "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
					data_scope: e.embedding?.data_scope || "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。"
				},
				multimodal: {
					label: e.multimodal?.label || "附件多模态教学解读",
					enabled: !!(e.multimodal?.enabled ?? X.value?.models?.lingshu),
					target_service: e.multimodal?.target_service || "Moark (api.moark.com)",
					model: e.multimodal?.model || "Lingshu-32B",
					purpose: e.multimodal?.purpose || "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
					data_scope: e.multimodal?.data_scope || "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。"
				}
			};
		}), se = q(() => w.value && oe.value.embedding.enabled), ce = q(() => w.value && h.value.generator === "lingshu" && oe.value.multimodal.enabled), le = q(() => {
			if (D.value === "cancelled" || D.value === "revoked") return "已取消/撤销云端授权 · 保持本地处理";
			let e = [];
			return D.value === "granted" && O.value.embedding && se.value && e.push("向量化"), D.value === "granted" && O.value.multimodal && ce.value && e.push("多模态解读"), e.length ? `已授权本次云端处理：${e.join(" + ")}` : "当前为本地附件处理（不发送至云端）";
		});
		function ue(e = "local") {
			D.value = e, O.value = {
				embedding: !1,
				multimodal: !1
			};
		}
		function de(e, t) {
			let n = {
				...O.value,
				[e]: !!t
			};
			O.value = n, n.embedding || n.multimodal ? (D.value = "granted", k.value = !0) : D.value = "local";
		}
		function fe() {
			ue("local"), k.value = !1, Uc("已设为本地附件处理，不会发送附件至云端");
		}
		async function pe() {
			te?.abort();
			let e = E.value.filter((e) => e.id);
			ue("cancelled");
			for (let t of e) try {
				let e = await $("/api/attachments/" + t.id + "/revoke", {});
				E.value = E.value.map((n) => n.id === t.id ? {
					...n,
					...e
				} : n);
			} catch {}
			Uc("已取消并撤销附件外部处理授权，停止新请求");
		}
		Hn(w, (e) => {
			!e && D.value === "granted" && ue("local");
		}), Hn(() => h.value.generator, (e) => {
			e !== "lingshu" && O.value.multimodal && de("multimodal", !1);
		});
		let me = q(() => E.value.some((e) => e.uploading)), he = q(() => C.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), ge = q(() => {
			let e = v.value;
			return !e || e.conversation?.needs_choice ? [] : (S.value ? [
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
		}), _e = q(() => {
			let e = v.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = S.value ? [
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
		}), ve = q(() => _e.value.filter((e) => e.kind === "image")), ye = q(() => _e.value.filter((e) => e.kind === "text")), be = q(() => _e.value.filter((e) => e.kind === "file"));
		function xe(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function Se(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(Il).join(",");
		}
		function Ce(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function we(e) {
			let t = e.name || "附件";
			if (i.has(Ce(t))) return t;
			let n = a[e.type];
			return n ? `${t}.${n}` : null;
		}
		function Te(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function Ee() {
			ie.value?.click();
		}
		async function De(e) {
			if (g.value || me.value) return Uc("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				ae.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (E.value.length >= Mf) {
						ae.value = `最多添加 ${Mf} 个附件。`;
						break;
					}
					if (e.size > Nf) {
						ae.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						ae.value = `附件内容为空：${t}`;
						continue;
					}
					let n = we(e);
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
						].includes(Ce(n)) ? "image" : "document",
						uploading: !0
					};
					E.value = [...E.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments", t);
						E.value = E.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e), ue("local");
					} catch (e) {
						E.value = E.value.filter((e) => e.key !== r.key), ae.value = `${t}：${e.message}`;
					}
				}
			}
		}
		async function Oe(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await De(t);
		}
		function ke(e) {
			let t = [...e.dataTransfer?.files || []];
			t.length && (e.preventDefault(), De(t));
		}
		function Ae(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), De(t));
		}
		async function M(e) {
			if (!(g.value || e.uploading) && (ae.value = "", E.value = E.value.filter((t) => t.key !== e.key), ue("local"), E.value.length || (k.value = !1), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function je(e, t = !1, n = !1) {
			if (g.value) return;
			if (me.value) return Uc("附件仍在上传，请稍候");
			if (!e.trim()) return Uc("请先输入问题");
			let r = E.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			y.value = "", v.value = null, g.value = !0, _.value = e.trim(), re.value = r, x.value = t;
			let i = p.value;
			S.value = i.startsWith("compare");
			let a = !n && !S.value && w.value && h.value.generator === "lingshu", s = !n && r.length > 0 && D.value === "granted" && O.value.embedding && se.value, c = !n && r.length > 0 && D.value === "granted" && O.value.multimodal && ce.value, l = r.length ? {
				status: D.value === "cancelled" || D.value === "revoked" ? D.value : s || c ? "granted" : "local",
				embedding: s,
				multimodal: c,
				attachment_ids: r.map((e) => e.id)
			} : null;
			T.value = {
				material: "",
				answer: ""
			}, ee.value = "正在检索已发布资料", te = a ? new AbortController() : null;
			try {
				v.value = await $("/api/qa" + (i === "compare3" ? "/compare?expanded=true" : i === "compare" ? "/compare" : a ? "/stream" : ""), {
					question: _.value,
					reply_to: o.value?.id && (!m.value || o.value.topics.some((e) => e.id === m.value)) ? o.value.id : null,
					save_history: !n && d.value && Q.value?.role === "user",
					mode: S.value || ["trained", "local"].includes(i) ? "auto" : i,
					decision: n ? "local" : i === "trained" ? "trained" : i === "auto" ? "jev" : "local",
					context_entity: m.value || null,
					attachments: r.map((e) => e.id),
					...l ? { attachment_consent: l } : {},
					...h.value,
					semantic: !n && w.value,
					rerank: !n && w.value && h.value.rerank,
					generator: n || !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator
				}, void 0, a ? {
					signal: te.signal,
					receive: ne
				} : null);
				let e = v.value.conversation;
				if (e?.needs_choice) {
					o.value = {
						...o.value,
						topics: e.topics
					}, f.value.trim() || (f.value = _.value);
					return;
				}
				(e || o.value) && (m.value = ""), o.value = e?.topics?.length ? {
					...e,
					question: _.value
				} : null, !t && f.value.trim() === _.value && (f.value = ""), E.value = [], ae.value = "", ue("local"), k.value = !1;
			} catch (e) {
				y.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				te = null, g.value = !1;
			}
		}
		function Me(e) {
			u(), je(n[e]);
		}
		function Ne(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function Pe(e) {
			try {
				await navigator.clipboard.writeText(e), Uc("已复制回答");
			} catch {
				Uc("无法使用剪贴板，请选中文字复制");
			}
		}
		return Cr(() => {
			if ($("/api/samples/ptbxl-00009").then((e) => b.value = e.wave).catch(() => {}), Jc.value || qc.value) {
				let e = Jc.value;
				o.value = e?.parent || null, m.value = e?.topic || "", f.value = qc.value, qc.value = "", Jc.value = null, x.value = !1, document.getElementById("question")?.focus();
			} else je(m.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(m.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Z(m.value) + "是什么意思？" : n[0], !m.value, !0);
		}), (e, t) => (B(), V("div", hu, [
			U("section", gu, [W(mu), U("div", _u, [
				t[46] ||= U("h1", null, "心电知识问答", -1),
				t[47] ||= U("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
				U("form", {
					class: "composer",
					id: "qa",
					onSubmit: t[14] ||= gs((e) => je(f.value), ["prevent"]),
					onDragover: t[15] ||= gs(() => {}, ["prevent"]),
					onDrop: ke
				}, [
					L(U("textarea", {
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => f.value = e,
						onKeydown: Ne,
						onPaste: Ae,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: m.value ? "输入关于" + I(Z)(m.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, vu), [[J, f.value]]),
					E.value.length ? (B(), V("div", yu, [(B(!0), V(z, null, R(E.value, (e) => (B(), V("div", {
						class: "attachment",
						key: e.key
					}, [
						e.kind === "image" && e.url ? (B(), V("img", {
							key: 0,
							src: e.url,
							alt: e.name,
							loading: "lazy"
						}, null, 8, bu)) : (B(), V("span", xu, [e.uploading ? (B(), H(I(lc), {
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
						U("span", Su, [U("b", { title: e.name }, j(e.name), 9, Cu), U("small", { title: e.warning || "" }, j(e.uploading ? "上传中…" : e.warning || `${Te(e.size)} · ${e.embedded ? "已向量化" : "本地读取"}`), 9, wu)]),
						U("button", {
							type: "button",
							class: "plain attachment-remove",
							"aria-label": "移除 " + e.name,
							disabled: g.value || e.uploading,
							onClick: (t) => M(e)
						}, [W(I(zc), { size: 15 })], 8, Tu)
					]))), 128))])) : K("", !0),
					E.value.length ? (B(), V("section", Eu, [U("div", Du, [U("div", Ou, [t[20] ||= U("strong", null, "附件处理", -1), U("span", { class: A(["consent-pill", D.value === "granted" ? "granted" : D.value === "cancelled" || D.value === "revoked" ? "cancelled" : "local"]) }, j(le.value), 3)]), U("div", ku, [
						U("button", {
							type: "button",
							id: "attachment-scope-toggle",
							class: "consent-btn",
							"aria-expanded": String(k.value),
							onClick: t[1] ||= (e) => k.value = !k.value
						}, j(k.value ? "收起授权范围" : "查看授权范围"), 9, Au),
						U("button", {
							type: "button",
							id: "attachment-keep-local",
							class: "consent-btn",
							disabled: g.value,
							onClick: fe
						}, " 继续本地处理 ", 8, ju),
						U("button", {
							type: "button",
							id: "attachment-cancel-consent",
							class: "consent-btn danger",
							disabled: me.value,
							onClick: pe
						}, " 取消授权 ", 8, Mu)
					])]), k.value ? (B(), V("div", Nu, [t[27] ||= U("p", { class: "consent-lead" }, " 默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。 ", -1), U("div", Pu, [U("label", { class: A(["consent-item", { disabled: !se.value }]) }, [U("div", Fu, [
						U("input", {
							type: "checkbox",
							id: "consent-embedding",
							checked: O.value.embedding,
							disabled: !se.value || g.value,
							onChange: t[2] ||= (e) => de("embedding", e.target.checked)
						}, null, 40, Iu),
						U("span", null, j(oe.value.embedding.label), 1),
						se.value ? K("", !0) : (B(), V("small", Lu, "未启用（保持本地排序）"))
					]), U("dl", Ru, [
						U("div", null, [t[21] ||= U("dt", null, "目标服务", -1), U("dd", null, j(oe.value.embedding.target_service) + " · " + j(oe.value.embedding.model), 1)]),
						U("div", null, [t[22] ||= U("dt", null, "处理用途", -1), U("dd", null, j(oe.value.embedding.purpose), 1)]),
						U("div", null, [t[23] ||= U("dt", null, "数据范围", -1), U("dd", null, j(oe.value.embedding.data_scope), 1)])
					])], 2), U("label", { class: A(["consent-item", { disabled: !ce.value }]) }, [U("div", zu, [
						U("input", {
							type: "checkbox",
							id: "consent-multimodal",
							checked: O.value.multimodal,
							disabled: !ce.value || g.value,
							onChange: t[3] ||= (e) => de("multimodal", e.target.checked)
						}, null, 40, Bu),
						U("span", null, j(oe.value.multimodal.label), 1),
						ce.value ? K("", !0) : (B(), V("small", Vu, "未启用（保持本地参考）"))
					]), U("dl", Hu, [
						U("div", null, [t[24] ||= U("dt", null, "目标服务", -1), U("dd", null, j(oe.value.multimodal.target_service) + " · " + j(oe.value.multimodal.model), 1)]),
						U("div", null, [t[25] ||= U("dt", null, "处理用途", -1), U("dd", null, j(oe.value.multimodal.purpose), 1)]),
						U("div", null, [t[26] ||= U("dt", null, "数据范围", -1), U("dd", null, j(oe.value.multimodal.data_scope), 1)])
					])], 2)])])) : K("", !0)])) : K("", !0),
					ae.value ? (B(), V("p", Uu, j(ae.value), 1)) : K("", !0),
					U("div", Wu, [
						U("button", {
							type: "button",
							class: "tool-select attach-btn",
							disabled: g.value || me.value || E.value.length >= Mf,
							title: "上传图片或文件，单个不超过 50 MB",
							"aria-label": "上传图片或文件，单个不超过 50 MB",
							onClick: Ee
						}, [W(I(gc), { size: 17 }), U("span", null, "附件" + j(E.value.length ? ` ${E.value.length}/${Mf}` : ""), 1)], 8, Gu),
						U("input", {
							ref_key: "attachmentInput",
							ref: ie,
							id: "attachment-input",
							type: "file",
							multiple: "",
							hidden: "",
							accept: Pf,
							onChange: Oe
						}, null, 544),
						U("label", Ku, [
							W(I(Vs), { size: 17 }),
							U("span", null, j(r[p.value]), 1),
							W(I(Gs), { size: 14 }),
							L(U("select", {
								id: "mode",
								disabled: g.value,
								"onUpdate:modelValue": t[4] ||= (e) => p.value = e,
								"aria-label": "检索方式"
							}, [(B(), V(z, null, R(r, (e, t) => U("option", {
								value: t,
								key: t
							}, j(e), 9, Ju)), 64))], 8, qu), [[os, p.value]])
						]),
						U("label", Yu, [
							m.value ? (B(), H(I(zs), {
								key: 1,
								size: 16
							})) : (B(), H(I(yc), {
								key: 0,
								size: 16
							})),
							U("span", null, j(m.value ? I(Z)(m.value) : "关联术语"), 1),
							L(U("select", {
								id: "context",
								disabled: g.value,
								onChange: c,
								"aria-label": "上下文术语",
								"onUpdate:modelValue": t[5] ||= (e) => m.value = e
							}, [t[28] ||= U("option", { value: "" }, "无指定术语", -1), (B(!0), V(z, null, R(I(Bc), (e) => (B(), V("option", {
								value: e.id,
								key: e.id
							}, j(e.name), 9, Zu))), 128))], 40, Xu), [[os, m.value]])
						]),
						U("details", Qu, [U("summary", $u, [W(I(Ac), { size: 17 })]), U("div", ed, [
							U("label", null, [t[32] ||= G("回答生成", -1), U("select", {
								id: "generator",
								value: !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator,
								onChange: t[6] ||= (e) => h.value.generator = e.target.value
							}, [
								U("option", {
									value: "lingshu",
									disabled: !w.value
								}, "Lingshu-32B · 流式", 8, nd),
								t[29] ||= U("option", { value: "extract" }, "资料摘要", -1),
								t[30] ||= U("option", { value: "ollama" }, "Ollama", -1),
								t[31] ||= U("option", { value: "lora" }, "LoRA", -1)
							], 40, td)]),
							U("label", null, [t[34] ||= G("SAG2 本地评分", -1), L(U("select", {
								id: "scorer",
								"onUpdate:modelValue": t[7] ||= (e) => h.value.scorer = e
							}, [...t[33] ||= [
								U("option", { value: "rules" }, "原规则", -1),
								U("option", { value: "seeds" }, "模型评分", -1),
								U("option", { value: "rule_rerank" }, "规则评分与重排", -1),
								U("option", { value: "trained" }, "模型评分与重排", -1)
							]], 512), [[os, h.value.scorer]])]),
							U("label", null, [t[35] ||= G("候选上限", -1), L(U("input", {
								id: "budget",
								type: "number",
								required: "",
								min: "1",
								max: "48",
								"onUpdate:modelValue": t[8] ||= (e) => h.value.candidate_limit = e
							}, null, 512), [[
								J,
								h.value.candidate_limit,
								void 0,
								{ number: !0 }
							]])]),
							U("label", null, [t[36] ||= G("引用上限", -1), L(U("input", {
								id: "limit",
								type: "number",
								required: "",
								min: "1",
								max: "12",
								"onUpdate:modelValue": t[9] ||= (e) => h.value.limit = e
							}, null, 512), [[
								J,
								h.value.limit,
								void 0,
								{ number: !0 }
							]])]),
							U("label", null, [t[38] ||= G("复核方式", -1), L(U("select", {
								id: "reviewer",
								"onUpdate:modelValue": t[10] ||= (e) => h.value.reviewer = e
							}, [...t[37] ||= [U("option", { value: "none" }, "规则校验", -1), U("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[os, h.value.reviewer]])]),
							I(X).models?.reranker?.enabled && w.value ? (B(), V("label", rd, [t[41] ||= G(" Qwen 重排 ", -1), L(U("select", {
								id: "rerank",
								"onUpdate:modelValue": t[11] ||= (e) => h.value.rerank = e
							}, [
								U("option", {
									value: "jev",
									disabled: !I(X).models?.reranker?.adaptive
								}, "JEV 按需决定", 8, id),
								t[39] ||= U("option", { value: !0 }, "全量重排", -1),
								t[40] ||= U("option", { value: !1 }, "关闭重排", -1)
							], 512), [[os, h.value.rerank]])])) : K("", !0),
							U("div", null, [U("label", null, [L(U("input", {
								type: "checkbox",
								id: "relation",
								"onUpdate:modelValue": t[12] ||= (e) => h.value.relation_lookup = e
							}, null, 512), [[rs, h.value.relation_lookup]]), t[42] ||= G("补查中间关系", -1)]), U("label", null, [L(U("input", {
								type: "checkbox",
								id: "endpoint",
								"onUpdate:modelValue": t[13] ||= (e) => h.value.endpoint_lookup = e
							}, null, 512), [[rs, h.value.endpoint_lookup]]), t[43] ||= G("补查终点定义", -1)])]),
							t[44] ||= U("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
						])]),
						U("button", {
							id: "go",
							class: "primary",
							disabled: g.value || me.value
						}, [G(j(g.value ? "检索中" : "提问") + " ", 1), W(I(Ls), { size: 18 })], 8, ad)
					])
				], 32),
				w.value ? (B(), V("p", od, " 云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : K("", !0),
				I(Q)?.role === "user" ? (B(), V("label", sd, [L(U("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[16] ||= (e) => d.value = e,
					disabled: g.value
				}, null, 8, cd), [[rs, d.value]]), t[45] ||= G("保存到历史问答 · 不保存附件内容", -1)])) : K("", !0)
			])]),
			o.value ? (B(), V("section", ld, [U("div", ud, [
				U("strong", null, j(s.value ? "请选择指代对象" : m.value ? "正在追问" : "继续追问"), 1),
				U("a", {
					href: "#history/" + o.value.id,
					title: o.value.question
				}, j(o.value.question), 9, dd),
				U("button", {
					type: "button",
					class: "plain",
					disabled: g.value,
					onClick: u
				}, [W(I(zc), { size: 14 }), t[48] ||= G("新话题 ", -1)], 8, fd)
			]), U("div", pd, [(B(!0), V(z, null, R(o.value.topics, (e) => (B(), V("button", {
				key: e.id,
				disabled: g.value,
				"aria-pressed": m.value === e.id,
				onClick: (t) => l(e.id)
			}, [G(j(e.name) + " ", 1), W(I(Is), { size: 14 })], 8, md))), 128)), U("small", null, j(s.value ? "选中后确认上方问题，再点提问。" : m.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : K("", !0),
			U("div", hd, [U("section", gd, [
				_.value ? (B(), V("div", _d, [U("div", vd, [
					x.value ? (B(), V("span", yd, "示例")) : K("", !0),
					U("h2", null, j(_.value), 1),
					v.value?.conversation?.parent_id && !s.value ? (B(), V("a", {
						key: 1,
						class: "tag",
						href: "#history/" + v.value.conversation.parent_id
					}, "承接上一问 · " + j(v.value.conversation.context_entity ? I(Z)(v.value.conversation.context_entity) : "多项追问"), 9, bd)) : K("", !0)
				]), re.value.length ? (B(), V("div", xd, [(B(!0), V(z, null, R(re.value, (e) => (B(), V("a", {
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
				})), G(j(e.name), 1)], 8, Sd))), 128))])) : K("", !0)])) : K("", !0),
				g.value ? (B(), V("div", Cd, [
					U("div", wd, [U("div", Td, [
						W(I(Ps), { size: 20 }),
						G(j(ee.value), 1),
						t[49] ||= U("span", { class: "dots" }, "…", -1)
					]), I(te) ? (B(), V("button", {
						key: 0,
						type: "button",
						onClick: t[17] ||= (e) => I(te).abort()
					}, "停止生成")) : K("", !0)]),
					T.value.material ? (B(), V("p", Ed, j(T.value.material), 1)) : K("", !0),
					T.value.answer ? (B(), V("p", Dd, j(T.value.answer), 1)) : K("", !0)
				])) : y.value ? (B(), V("div", Od, [
					t[50] ||= U("h3", null, "查询未完成", -1),
					U("p", null, j(y.value), 1),
					o.value ? K("", !0) : (B(), V("p", kd, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					U("button", { onClick: t[18] ||= (e) => je(_.value) }, "重新查询")
				])) : K("", !0),
				s.value ? (B(), V("div", Ad, [...t[51] ||= [U("h3", null, "需要补充", -1), U("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : K("", !0),
				v.value && S.value && !s.value ? (B(), V("div", {
					key: 4,
					innerHTML: I(Hl)(v.value)
				}, null, 8, jd)) : K("", !0),
				(B(!0), V(z, null, R(ge.value, ({ a: e, title: n, parts: r, keywords: i }) => (B(), V("article", {
					class: "panel answer-card",
					key: n
				}, [
					U("div", Md, [U("div", Nd, [
						U("span", Pd, [W(I(jc), { size: 18 })]),
						U("h2", null, j(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (B(), V("span", {
							key: 0,
							class: A(["verdict", e.status])
						}, [e.status === "answered" ? (B(), H(I(Ws), {
							key: 0,
							size: 15
						})) : K("", !0), G(j(I(tl)[e.status] || e.status), 1)], 2)) : K("", !0)
					]), U("button", {
						class: "plain",
						"aria-label": "复制回答",
						title: "复制回答",
						onClick: (t) => Pe([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
					}, [W(I(Xs), { size: 17 })], 8, Fd)]),
					e.lead && e.lead.text !== e.answer ? (B(), V("section", Id, [
						t[52] ||= U("h3", null, "Lingshu · 要点摘录", -1),
						U("p", Ld, j(e.lead.text), 1),
						(B(!0), V(z, null, R(e.lead.citations, (t) => (B(), V("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + j(e.citations.findIndex((e) => e.id === t) + 1), 9, Rd))), 128))
					])) : K("", !0),
					e.material_answer ? (B(), V("section", zd, [
						t[53] ||= U("h3", null, "附件解读 · Lingshu-32B", -1),
						U("p", Bd, j(e.material_answer), 1),
						t[54] ||= U("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : K("", !0),
					e.trace.lingshu?.material_notice && [
						"fallback",
						"local_only",
						"cancelled",
						"revoked"
					].includes(e.trace.lingshu?.material) ? (B(), V("p", Vd, j(e.trace.lingshu.material_notice), 1)) : e.trace.lingshu?.material === "fallback" ? (B(), V("p", Hd, " 附件解读未完成，可查看下方原始附件。 ")) : K("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (B(), V("p", Ud, j(e.trace.lingshu?.answer_notice || "云端生成未完成或未通过出处核验，已使用本地资料摘要。"), 1)) : K("", !0),
					e.trace.attachments?.embedding?.notice ? (B(), V("p", Wd, j(e.trace.attachments.embedding.notice), 1)) : K("", !0),
					(B(!0), V(z, null, R(r, (t, n) => (B(), V("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (B(), V("h3", Gd, j(n + 1) + ". " + j(t.question), 1)) : K("", !0),
						t.trace.decision?.mode ? (B(), V("small", Kd, j(I(Bl)(t.trace)), 1)) : K("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (B(), V("p", qd, j(t.answer), 1)) : (B(), V("p", Jd, "知识库未检索到直接依据。")),
						t.claims.length ? (B(), V("div", Yd, [t.trace.paths?.length && t.trace.entities.length ? (B(), V("a", {
							key: 0,
							class: "proof-link",
							href: Se(t.trace)
						}, "查看证据路径 →", 8, Xd)) : K("", !0), (B(!0), V(z, null, R(xe(t, e), (e) => (B(), V("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							U("b", null, j(e.n), 1),
							G(j(I(al)(e)) + " · 第 " + j(e.id.split(".").pop()) + " 段 ", 1),
							W(I(Is), { size: 14 })
						], 8, Zd))), 128))])) : K("", !0)
					]))), 128)),
					e.status === "answered" && i.length && I(X).textbooks?.books ? (B(), V("div", Qd, [
						W(I(zs), { size: 16 }),
						t[55] ||= G(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (B(), V("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(I(Z)(i[0]))
						}, "语义查原文 ↗", 8, $d)) : K("", !0),
						(B(!0), V(z, null, R(i, (e) => (B(), V("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(I(Z)(e))
						}, j(I(Z)(e)) + " ↗", 9, ef))), 128))
					])) : K("", !0),
					U("details", tf, [U("summary", null, [
						t[56] ||= U("span", { class: "trace-title" }, "检索过程", -1),
						U("span", null, j(e.trace.selected?.toUpperCase() || "分流") + "　·　" + j(e.trace.elapsed_ms) + " ms", 1),
						W(I(Gs), { size: 16 })
					]), (B(!0), V(z, null, R(r, (e, t) => (B(), V("div", {
						key: t,
						class: "trace-inner"
					}, [
						U("b", null, j(t + 1) + "　" + j(e.trace.selected?.toUpperCase() || "未检索") + "　" + j(e.trace.generator) + "　" + j(e.trace.entities.map(I(Z)).join("、")), 1),
						U("div", { innerHTML: I(Vl)(e.trace) }, null, 8, nf),
						e.trace.candidates ? (B(), V("p", rf, " 召回 " + j(e.trace.candidates.retrieved) + " 段，候选 " + j(e.trace.candidates.eligible) + " 段。 ", 1)) : K("", !0),
						U("p", af, j(e.trace.fallback ? "图服务不可用，已回退。" : "") + j(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + j(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						U("div", { innerHTML: I(zl)(e.trace) }, null, 8, of),
						(B(!0), V(z, null, R(e.trace.paths, (e, t) => (B(), V("div", {
							class: "edge",
							key: t
						}, [
							U("a", { href: "#wiki/" + e.from }, j(I(Z)(e.from)), 9, sf),
							G(" → " + j(e.predicate) + " → ", 1),
							U("a", { href: "#wiki/" + e.to }, j(I(Z)(e.to)), 9, cf),
							U("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, lf)
						]))), 128))
					]))), 128))])
				]))), 128)),
				v.value && _e.value.length ? (B(), V("section", uf, [
					U("div", df, [U("h3", null, [W(I(gc), { size: 19 }), t[57] ||= G("附件参考", -1)]), U("small", ff, j(v.value?.trace?.attachments?.ranking === "wemm-embedding" ? "已授权云端向量排序" : "本地读取") + " · " + j(_e.value.length) + " 条", 1)]),
					t[58] ||= U("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					ve.value.length ? (B(), V("div", pf, [(B(!0), V(z, null, R(ve.value, (e) => (B(), V("a", {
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
					}, null, 8, hf), U("span", null, j(e.name), 1)], 8, mf))), 128))])) : K("", !0),
					ye.value.length ? (B(), V("div", gf, [(B(!0), V(z, null, R(ye.value, (e) => (B(), V("article", {
						class: "attachment-text",
						key: e.id
					}, [U("div", _f, [U("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [W(I(nc), { size: 15 }), G(j(e.name), 1)], 8, vf), U("small", yf, j(e.match === "preview" ? "正文预览" : e.section), 1)]), U("p", null, j(e.text), 1)]))), 128))])) : K("", !0),
					be.value.length ? (B(), V("div", bf, [(B(!0), V(z, null, R(be.value, (e) => (B(), V("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [W(I(nc), { size: 15 }), G(j(e.name), 1)], 8, xf))), 128))])) : K("", !0)
				])) : v.value && re.value.length ? (B(), V("section", Sf, [U("h3", null, [W(I(gc), { size: 19 }), t[59] ||= G("附件参考", -1)]), t[60] ||= U("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : K("", !0),
				U("section", Cf, [t[61] ||= U("h3", null, "术语速查", -1), U("div", wf, [(B(!0), V(z, null, R([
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
				].filter((e) => I(Hc).has(e)), (e) => (B(), V("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, j(I(Z)(e)), 9, Tf))), 128))])])
			]), U("aside", Ef, [U("section", Df, [U("div", Of, [U("h3", null, [W(I(cc), { size: 19 }), t[62] ||= G("推荐问题", -1)]), U("button", {
				class: "plain swap",
				onClick: t[19] ||= (e) => C.value = 1 - C.value
			}, [W(I(Cc), { size: 14 }), t[63] ||= G("换一换", -1)])]), W(ro, {
				name: "page",
				mode: "out-in"
			}, {
				default: In(() => [(B(), V("div", { key: C.value }, [(B(!0), V(z, null, R(he.value, (e) => (B(), V("button", {
					class: "example",
					disabled: g.value || me.value,
					key: e,
					"data-ask": e,
					onClick: (t) => Me(e)
				}, [G(j(n[e]), 1), W(I(Is), { size: 16 })], 8, kf))), 128))]))]),
				_: 1
			})]), U("a", Af, [
				U("div", jf, [t[64] ||= U("small", null, "PTB-XL　/　00009", -1), W(I(Is), { size: 20 })]),
				t[65] ||= U("h3", null, "从一段心电波形开始", -1),
				b.value ? (B(), H(iu, {
					key: 0,
					wave: b.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : K("", !0),
				t[66] ||= U("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-a48fca99"]]), If = { class: "heading" }, Lf = { key: 0 }, Rf = { class: "grid reverse" }, zf = { class: "panel directory" }, Bf = { class: "search-field" }, Vf = {
	class: "list",
	id: "terms"
}, Hf = ["data-wiki", "onClick"], Uf = { key: 0 }, Wf = {
	id: "entry",
	class: "stack"
}, Gf = {
	key: 0,
	class: "panel"
}, Kf = { class: "panel" }, qf = { class: "spread" }, Jf = { class: "tag" }, Yf = ["href"], Xf = {
	key: 0,
	class: "tag warn"
}, Zf = { class: "muted" }, Qf = ["data-ref"], $f = ["data-ref"], ep = { class: "panel" }, tp = { class: "spread" }, np = { class: "tag" }, rp = ["href"], ip = {
	key: 0,
	class: "network"
}, ap = ["href"], op = { class: "predicate" }, sp = ["data-ref"], cp = ["href"], lp = {
	key: 1,
	class: "muted"
}, up = { class: "row line" }, dp = ["href"], fp = {
	key: 2,
	class: "loading"
}, pp = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F([]), o = /* @__PURE__ */ P("本地发布记录"), s = /* @__PURE__ */ P(""), c = q(() => [...new Set(Bc.value.map((e) => e.kind))]), l = q(() => {
			let e = il(r.value);
			return Bc.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => il(t).includes(e))));
		}), u = q(() => new Set(i.value.definitions.map((e) => e.citation))), d = q(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
		async function f() {
			s.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await $(e), n = t.relations;
				if (X.value.neo4j === "ready") try {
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
		return Cr(f), (e, m) => (B(), V("div", null, [U("div", If, [m[2] ||= U("h1", null, "术语百科", -1), I(X).inventory ? (B(), V("p", Lf, j(I(Bc).length.toLocaleString()) + " 个术语 · " + j(I(X).published_sources.toLocaleString()) + " 条来源记录 · " + j(I(X).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : K("", !0)]), U("div", Rf, [U("aside", zf, [
			U("label", Bf, [W(I(Tc), { size: 17 }), L(U("input", {
				id: "filter",
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[J, r.value]])]),
			L(U("select", {
				id: "term-kind",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [m[3] ||= U("option", { value: "" }, "全部类别", -1), (B(!0), V(z, null, R(c.value, (e) => (B(), V("option", { key: e }, j(e), 1))), 128))], 512), [[os, n.value]]),
			U("div", Vf, [(B(!0), V(z, null, R(l.value, (e) => (B(), V("button", {
				class: A({ sel: e.id === I(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [G(j(e.name) + " ", 1), U("small", null, j(e.id), 1)], 10, Hf))), 128)), l.value.length ? K("", !0) : (B(), V("p", Uf, "暂无匹配条目"))])
		]), U("div", Wf, [s.value ? (B(), V("section", Gf, [G(j(s.value) + " ", 1), U("button", { onClick: f }, "重试")])) : i.value ? (B(), V(z, { key: 1 }, [U("section", Kf, [
			U("div", qf, [U("h2", null, [G(j(i.value.name) + " ", 1), U("span", Jf, j(i.value.kind), 1)]), U("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [m[4] ||= G("围绕此术语提问 ", -1), W(I(Fs), { size: 16 })], 8, Yf)]),
			i.value.kind === "HPO 关联索引" ? (B(), V("p", Xf, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : K("", !0),
			U("p", Zf, "名称与别名　" + j(i.value.aliases.join(" / ")), 1),
			(B(!0), V(z, null, R(d.value, (e) => (B(), V("div", {
				class: "line",
				key: e.citation
			}, [
				U("small", null, j(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				U("p", null, j(e.text), 1),
				U("button", {
					class: "ref",
					"data-ref": e.citation
				}, j(I(al)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, Qf)
			]))), 128)),
			(B(!0), V(z, null, R(i.value.misconceptions, (e) => (B(), V("blockquote", { key: e.citation }, [G(" 易混点　" + j(e.text) + " ", 1), U("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, $f)]))), 128))
		]), U("section", ep, [
			U("div", tp, [
				U("h2", null, [W(I(Rc), { size: 21 }), m[5] ||= G("关系图谱", -1)]),
				U("span", np, j(o.value), 1),
				U("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, rp)
			]),
			a.value.length ? (B(), V("div", ip, [(B(!0), V(z, null, R(a.value, (e, n) => (B(), V("div", {
				class: "connection",
				key: n
			}, [
				U("a", {
					class: A(["concept", { selected: e.from === I(t) }]),
					href: "#wiki/" + e.from
				}, [U("small", null, j(I(Hc).get(e.from)?.kind), 1), U("b", null, j(I(Z)(e.from)), 1)], 10, ap),
				U("div", op, [
					U("span", null, j(e.relation), 1),
					m[6] ||= U("div", { class: "arrow" }, null, -1),
					U("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, sp)
				]),
				U("a", {
					class: A(["concept", { selected: e.to === I(t) }]),
					href: "#wiki/" + e.to
				}, [U("small", null, j(I(Hc).get(e.to)?.kind), 1), U("b", null, j(I(Z)(e.to)), 1)], 10, cp)
			]))), 128))])) : (B(), V("p", lp, "暂无已发布的关系。")),
			U("div", up, [m[7] ||= G(" 同段出现 ", -1), (B(!0), V(z, null, R(i.value.related, (e) => (B(), V("a", {
				key: e,
				href: "#wiki/" + e
			}, j(I(Z)(e)), 9, dp))), 128))])
		])], 64)) : (B(), V("p", fp, "正在查找术语…"))])])]));
	}
}, mp = { class: "books-page stack" }, hp = { class: "heading" }, gp = { key: 0 }, _p = { class: "picker" }, vp = ["value"], yp = ["disabled"], bp = ["value"], xp = { class: "primary" }, Sp = { class: "row semantic-options" }, Cp = { key: 0 }, wp = { key: 1 }, Tp = {
	class: "row",
	id: "examples"
}, Ep = ["onClick"], Dp = {
	key: 0,
	role: "alert"
}, Op = { class: "spread" }, kp = { id: "total" }, Ap = {
	key: 0,
	class: "muted"
}, jp = {
	key: 1,
	class: "muted"
}, Mp = {
	class: "stack",
	id: "blocks"
}, Np = { class: "spread" }, Pp = { class: "tag" }, Fp = { key: 0 }, Ip = { lang: "en" }, Lp = { class: "spread line" }, Rp = { class: "row" }, zp = ["href"], Bp = ["href"], Vp = ["href"], Hp = { key: 0 }, Up = {
	key: 2,
	class: "row pager"
}, Wp = ["disabled"], Gp = ["disabled"], Kp = {
	key: 2,
	id: "catalog"
}, qp = ["href"], Jp = { class: "cover" }, Yp = { class: "muted" }, Xp = { class: "spread" }, Zp = { class: "panel" }, Qp = ["href"], $p = ["href"], em = /*#__PURE__*/ cl({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ P(t.get("book") || ""), r = /* @__PURE__ */ P(t.get("chapter") || ""), i = /* @__PURE__ */ P(t.get("q") || ""), a = /* @__PURE__ */ P(t.get("semantic") === "true"), o = Number(t.get("offset") || 0), s = /* @__PURE__ */ F({}), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ P(""), d = q(() => s.value[n.value]?.chapters || {}), f = [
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
		return (e, t) => (B(), V("div", mp, [
			U("div", hp, [t[7] ||= U("h1", null, "开放教材库", -1), c.value ? (B(), V("p", gp, j(Object.keys(s.value).length) + " 本教材 · " + j(c.value.chapters) + " 章 · " + j(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : K("", !0)]),
			U("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: gs(m, ["prevent"])
			}, [
				U("div", _p, [
					U("label", null, [t[9] ||= G("教材", -1), L(U("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= U("option", { value: "" }, "全部教材", -1), (B(!0), V(z, null, R(s.value, (e, t) => (B(), V("option", {
						value: t,
						key: t
					}, j(e.name), 9, vp))), 128))], 544), [[os, n.value]])]),
					U("label", null, [t[11] ||= G("章节", -1), L(U("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= U("option", { value: "" }, "全部章节", -1), (B(!0), V(z, null, R(d.value, (e, t) => (B(), V("option", {
						key: t,
						value: t
					}, " 第 " + j(e.number) + " 章 · " + j(e.name), 9, bp))), 128))], 8, yp), [[os, r.value]])]),
					U("label", null, [t[12] ||= G("正文检索", -1), L(U("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[J, i.value]])]),
					U("button", xp, [W(I(Tc), { size: 16 }), t[13] ||= G("检索", -1)])
				]),
				U("div", Sp, [
					U("label", null, [L(U("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[rs, a.value]]), t[14] ||= G(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (B(), V("small", Cp, "已索引 " + j(c.value.vectors.indexed.toLocaleString()) + " / " + j(c.value.count.toLocaleString()) + " 段", 1)) : K("", !0),
					a.value ? (B(), V("small", wp, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : K("", !0)
				]),
				U("div", Tp, [t[15] ||= U("small", null, "常用主题", -1), (B(), V(z, null, R([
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
				}, j(e), 9, Ep)), 64))])
			], 32),
			u.value ? (B(), V("p", Dp, [G(j(u.value) + " ", 1), t[16] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)])) : l.value ? (B(), V(z, { key: 1 }, [
				U("div", Op, [U("h2", kp, j(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (B(), V("p", Ap, " 未取得可用的语义候选，已按关键词搜索。 ")) : K("", !0),
				l.value.vectors?.status === "partial" ? (B(), V("p", jp, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : K("", !0),
				U("div", Mp, [(B(!0), V(z, null, R(l.value.items, (e) => (B(), V("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					U("div", Np, [U("h3", null, j(s.value[e.book].name) + " · 第 " + j(s.value[e.book].chapters[e.chapter].number) + " 章 " + j(s.value[e.book].chapters[e.chapter].name), 1), U("span", Pp, "本地段号 " + j(e.seq), 1)]),
					U("small", null, j(e.part) + "　" + j(e.heading), 1),
					e.summary ? (B(), V("blockquote", Fp, "中文摘要　" + j(e.summary), 1)) : K("", !0),
					U("p", Ip, j(e.body), 1),
					U("div", Lp, [U("small", null, j(s.value[e.book].title) + " · Open RN · " + j(s.value[e.book].year) + " · CC BY 4.0", 1), U("div", Rp, [
						U("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, zp),
						U("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Bp),
						U("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, Vp)
					])])
				]))), 128)), l.value.items.length ? K("", !0) : (B(), V("p", Hp, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || I(o) ? (B(), V("div", Up, [
					U("button", {
						id: "prev",
						disabled: I(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [W(I(Ks), { size: 17 }), t[18] ||= G("上一页", -1)], 8, Wp),
					G(j(1 + Math.floor(I(o) / 8)) + " / " + j(Math.ceil(l.value.total / 8)), 1),
					U("button", {
						id: "next",
						disabled: I(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= G(" 下一页", -1), W(I(qs), { size: 17 })], 8, Gp)
				])) : K("", !0)
			], 64)) : c.value ? (B(), V("div", Kp, [(B(!0), V(z, null, R(Object.entries(s.value), ([e, t], n) => (B(), V("a", {
				class: "panel bookcard",
				key: e,
				href: p({ book: e }),
				style: de({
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
			}, [U("div", Jp, [(B(), H(Pr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), U("span", null, "OPEN RN　/　0" + j(n + 1), 1)]), U("div", null, [
				U("small", null, j(t.year) + " · " + j(t.edition) + " edition", 1),
				U("h2", null, j(t.name), 1),
				U("div", Yp, j(t.title), 1),
				U("div", Xp, [G(j(Object.keys(t.chapters).length) + " 章 · " + j(t.count.toLocaleString()) + " 段 ", 1), W(I(Fs), { size: 17 })])
			])], 12, qp))), 128))])) : K("", !0),
			t[22] ||= U("div", { class: "spread" }, [U("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), U("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			U("details", Zp, [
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
					}, j(e.title), 9, Qp),
					G(" · " + j(e.year) + " · " + j(e.editors.join(" & ")) + " (eds.) · ", 1),
					U("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, $p)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]), tm = {
	key: 0,
	class: "panel"
}, nm = {
	key: 1,
	class: "grid ecg-view"
}, rm = { class: "panel" }, im = { class: "spread" }, am = { class: "row" }, om = ["disabled"], sm = ["value"], cm = {
	key: 0,
	value: "file",
	disabled: ""
}, lm = ["value"], um = {
	id: "waveSource",
	class: "muted"
}, dm = {
	class: "wave",
	id: "plot"
}, fm = { class: "spread line" }, pm = ["href"], mm = { class: "stack" }, hm = { class: "panel" }, gm = { id: "prediction" }, _m = { class: "muted" }, vm = { class: "spread" }, ym = { class: "meter" }, bm = { class: "spread" }, xm = ["href"], Sm = { key: 1 }, Cm = { key: 0 }, wm = {
	key: 1,
	class: "line"
}, Tm = { class: "panel" }, Em = { class: "row" }, Dm = ["disabled"], Om = {
	id: "importStatus",
	role: "status"
}, km = {
	key: 2,
	class: "loading"
}, Am = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ P("0,1,2"), r = /* @__PURE__ */ P(t), i = /* @__PURE__ */ P([]), a = /* @__PURE__ */ P({}), o = /* @__PURE__ */ F(), s = /* @__PURE__ */ F(), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(""), d = /* @__PURE__ */ P(""), f = /* @__PURE__ */ P(!1), p = q(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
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
		return Cr(m), (e, v) => (B(), V("div", null, [v[16] ||= U("div", { class: "heading" }, [U("h1", null, "十二导联心电样例"), U("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (B(), V("section", tm, [G(j(d.value) + " ", 1), U("button", { onClick: m }, "重试")])) : s.value ? (B(), V("div", nm, [U("section", rm, [
			U("div", im, [U("div", am, [L(U("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": v[0] ||= (e) => r.value = e,
				onChange: h
			}, [(B(!0), V(z, null, R(i.value, (e) => (B(), V("option", {
				value: e.id,
				key: e.id
			}, j(e.id.toUpperCase()), 9, sm))), 128)), r.value === "file" ? (B(), V("option", cm, "已导入教学波形")) : K("", !0)], 40, om), [[os, r.value]]), L(U("select", {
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
				}, j(e), 9, lm))), 128))
			], 512), [[os, n.value]])]), U("button", {
				class: "btn",
				onClick: v[2] ||= (e) => f.value = !f.value
			}, [(B(), H(Pr(f.value ? I(_c) : I(vc)), { size: 15 })), G(j(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			U("p", um, j(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + I(t).toUpperCase()), 1),
			U("div", dm, [(B(), H(iu, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: p.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			U("div", fm, [v[8] ||= U("small", null, "10 秒　/　100 Hz　/　mV", -1), L(U("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, pm), [[So, r.value !== "file"]])])
		]), U("aside", mm, [U("section", hm, [U("h2", null, [W(I(wc), { size: 20 }), v[9] ||= G("模型候选标签", -1)]), U("div", gm, [
			U("p", _m, j(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(B(!0), V(z, null, R(s.value.inference.candidates, (e) => (B(), V("div", {
				class: "line",
				key: e.entity
			}, [
				U("div", vm, [U("b", null, j(e.label) + "　" + j(I(Z)(e.entity)), 1), U("strong", null, j(e.score.toFixed(3)), 1)]),
				U("div", ym, [U("i", { style: de({ width: e.score * 100 + "%" }) }, null, 4)]),
				U("div", bm, [U("small", null, "阈值 " + j(e.threshold.toFixed(3)), 1), e.wiki_url ? (B(), V("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, xm)) : (B(), V("span", Sm, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? K("", !0) : (B(), V("p", Cm, j(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (B(), V("details", wm, [v[10] ||= U("summary", null, "数据集原始标注", -1), U("pre", null, j(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : K("", !0)
		])]), U("section", Tm, [
			v[13] ||= U("h3", null, "导入教学波形", -1),
			v[14] ||= U("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			U("div", Em, [U("button", {
				id: "save",
				onClick: g
			}, [W(I(Qs), { size: 15 }), v[11] ||= G("导出示例", -1)]), U("button", {
				class: "primary",
				id: "open",
				onClick: v[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [W(I(Ic), { size: 15 }), v[12] ||= G("导入分析 ", -1)], 8, Dm)]),
			U("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: _
			}, null, 544),
			U("p", Om, j(u.value), 1)
		])])])) : (B(), V("div", km, [W(I(Ps)), v[15] ||= G("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function jm() {
	let e = (e) => document.getElementById(e), t = {
		rules: "原规则",
		seeds: "仅模型评分",
		rule_rerank: "规则重排",
		trained: "模型重排"
	}, n, r, i;
	function a(e, t, n) {
		let r = document.createElement(e);
		return t !== void 0 && (r.textContent = t), n && (r.className = n), r;
	}
	function o() {
		return n.schema === "hpo-confirm-v1" ? n.groups.find((t) => t.endpoint_lookup === (e("lookup").value === "on")) : n.groups.find((t) => t.mode === e("mode").value && t.budget === Number(e("budget").value));
	}
	function s(e, t) {
		return e.filter((e) => e[t].complete).length + "/" + e.length;
	}
	function c() {
		let { metrics: r, rows: i } = o(), c = r.trained, l = n.schema !== "passage-eval-v1", d = l ? "rule_rerank" : "rules", f = c.complete - r[d].complete, p = i.filter((e) => e.trained.ranking.join("|") !== e[d].ranking.join("|")).length;
		e("summary").replaceChildren(a("strong", f === 0 ? "同为 " + s(i, "trained") : (f > 0 ? "+" : "") + f + " 题"), a("span", "模型重排相对" + t[d] + "，补齐 " + c.wins.length + " 题，退步 " + c.losses.length + " 题"), a("small", l ? p + " 题排序不同 · 配对检验 p = " + c.paired_p : "与规则重排相比，有 " + i.filter((e) => e.trained.complete !== e.rule_rerank.complete).length + " 题结果不同")), e("scores").replaceChildren();
		for (let n of Object.keys(t).filter((e) => r[e])) {
			let o = r[n], c = a("tr"), l = a("td"), u = a("div", void 0, "bar"), d = a("progress");
			d.max = o.count, d.value = o.complete, u.append(d, a("span", (100 * o.complete / o.count).toFixed(1) + "%　" + s(i, n))), l.append(u), c.append(a("td", t[n]), l, ...[2, 3].map((e) => a("td", s(i.filter((t) => t.hops === e), n))), a("td", o.map.toFixed(4)), a("td", o.p50.toFixed(2) + " ms"), a("td", o.p95.toFixed(2) + " ms")), e("scores").append(c);
		}
		u();
	}
	function l(e, t) {
		let n = e[t].complete;
		return e.trained.complete ? n ? "均答全" : "补齐" : n ? "退步" : "均未答全";
	}
	function u() {
		let t = e("baseline").value, n = e("filter").value, s = o().rows.filter((e) => ({
			all: !0,
			three: e.hops === 3,
			miss: !e.trained.complete,
			win: !e[t].complete && e.trained.complete,
			loss: e[t].complete && !e.trained.complete
		})[n]), c = e("questions");
		if (c.replaceChildren(), !s.length) {
			c.append(a("p", "没有符合条件的题目。")), e("detail").replaceChildren(a("p", "可切换筛选条件或检索路径。"));
			return;
		}
		let u = s.find((e) => e.case === r) || s.find((e) => e[t].complete !== e.trained.complete) || s[0];
		for (let n of s) {
			let r = a("button"), o = a("span", n.case + " · " + n.hops + " 跳", "code");
			o.append(a("span", l(n, t), n.trained.complete ? "tag" : "tag warn")), r.append(o, document.createTextNode(i.get(n.case).question)), r.dataset.id = n.case, r.onclick = () => {
				f(n, t), matchMedia("(max-width:800px)").matches && e("detail").scrollIntoView();
			}, c.append(r);
		}
		f(u, t);
		let d = c.querySelector("[aria-pressed=true]");
		c.scrollTop += d.getBoundingClientRect().top - c.getBoundingClientRect().top - 12;
	}
	function d(e, t, n) {
		let r = a("section");
		if (t.error === "unresolved_chain") return r.append(a("h3", e), a("span", "未形成完整关系问题", "tag warn"), a("p", "未能按预期解析起点和关系链，计为未答全。多子问没有统一候选排序，AP 按 0 计。"), a("p", (t.status === "answered" ? "仅答部分内容，未匹配标准链。" : "") + "已引用　" + (t.cited.join(" → ") || "无"))), r;
		r.append(a("h3", e), a("span", t.complete ? "完整回答" : t.status === "answered" ? "回答与标准链不符" : "证据不足", t.complete ? "tag" : "tag warn"), a("p", "已证实 " + t.proven + " 步 · AP " + t.ap.toFixed(3))), r.append(a("p", "首轮　" + t.initial.join("、")));
		for (let [e, n] of t.rounds.entries()) {
			let t = a("details"), i = n.added.map((e) => e[1] + " → " + e[2]).join("、");
			t.append(a("summary", "第 " + (e + 1) + " 轮　备选 " + n.offered.length + " 段，补入 " + n.added.length + " 段")), t.append(a("p", "种子　" + Object.entries(n.seeds).map(([e, t]) => e + " " + t.toFixed(3)).join("、")), a("p", "备选　" + n.offered.map((e) => e + (e in n.scores ? " " + n.scores[e].toFixed(3) : "")).join("、"))), r.append(t, a("p", i || "未补入新段落"));
		}
		for (let e of t.joins || []) r.append(a("p", "关系补查　" + e.from + " → " + e.predicate + " → " + e.to + " · 补入 " + e.added + (e.removed ? "，移出 " + e.removed : "")));
		if (t.endpoint) {
			let e = t.endpoint;
			r.append(a("p", "终点补查　" + e.entity + " · " + (e.added ? "补入 " + e.added + (e.removed ? "，移出 " + e.removed : "") : "没有可补入的定义")));
		}
		r.append(a("p", "引用　" + (t.cited.join(" → ") || "无"))), t.absent.length && r.append(a("p", "候选缺少　" + t.absent.join("、"), "gap"));
		let i = a("details"), o = a("ol");
		for (let e of t.ranking) {
			let r = a("li");
			r.append(a(n.includes(e) ? "b" : "span", e + "　" + t.scores[e].toFixed(4))), o.append(r);
		}
		return i.append(a("summary", "最终排序与得分"), o), r.append(i), r;
	}
	function f(o, s) {
		r = o.case;
		for (let t of e("questions").children) t.setAttribute("aria-pressed", String(t.dataset.id === r));
		let c = i.get(r), l = a("div", void 0, "duo"), u = a("details"), f = a("ol");
		for (let [e, t] of c.expected.entries()) {
			let r = a("li", t + "　" + n.summaries[t]), i = c.path?.[e], o = n.references?.[t];
			if (o && typeof o.url == "string" && /^https:\/\//i.test(o.url)) {
				let e = a("a", " 查阅《" + o.title + "》 ↗");
				e.href = new URL(o.url).href, e.target = "_blank", e.rel = "noopener noreferrer", r.append(e, a("small", "　" + o.publisher + " · " + o.section));
			} else if (/^HP:\d{7}$/.test(i)) {
				let e = a("a", " 查阅 " + i + " ↗");
				e.href = "https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F" + i.replace(":", "_"), e.target = "_blank", e.rel = "noopener noreferrer", r.append(e);
			}
			f.append(r);
		}
		u.append(a("summary", "查看标准证据与摘要"), f), l.append(d(t[s], o[s], c.expected), d(t.trained, o.trained, c.expected)), e("detail").replaceChildren(a("small", r + "  /  " + c.links.length + " 跳"), a("h2", c.question), a("p", c.labels ? c.labels.map((e, t) => e + (c.links[t] ? "（" + c.links[t][1] + "）" : "")).join(" → ") : c.path ? c.path.map((e, t) => n.summaries[c.expected[t]].split("（HP:")[0] + " (" + e + ")").join(" → ") : c.links.map((e) => e[1]).join(" → ") + " → 终点解释", "muted"), u, l);
	}
	function p(a, o) {
		let s = a.schema === "bridge-replay-v1", l = s || a.schema === "bridge-v1", u = a.schema === "bridge-reg-v1", d = u || s, f = l || u || a.schema === "mixed-zh-v1", p = a.schema === "hpo-confirm-v1", m = f || p || a.schema === "hpo-eval-v1";
		if (!m && a.schema !== "passage-eval-v1" || a.groups.length !== (d ? 1 : p ? 2 : 6) || a.cases.length !== (p ? 52 : f ? 48 : m ? 60 : 36)) throw Error();
		let h = m ? ["rule_rerank", "trained"] : Object.keys(t), g = d ? [["hybrid", 8]] : p ? [[!1, 8], [!0, 8]] : ["hybrid", "sag2"].flatMap((e) => [
			4,
			8,
			16
		].map((t) => [e, t]));
		for (let [e, t] of g) {
			let n = a.groups.find((n) => (p ? n.mode === "hybrid" && n.endpoint_lookup === e : n.mode === e) && n.budget === t);
			if (n.rows.length !== a.cases.length) throw Error();
			for (let e of h) {
				if (n.metrics[e].complete !== n.rows.filter((t) => t[e].complete).length) throw Error();
				for (let r of n.rows) {
					let n = r[e];
					if (n.ranking.length > t || !n.ranking.every((e) => Number.isFinite(n.scores[e]))) throw Error();
				}
			}
		}
		e("lookup-controls").hidden = !p, e("lookup").value = "off", e("mode").disabled = e("budget").disabled = p || d, (p || d) && (e("mode").value = "hybrid", e("budget").value = "8"), e("baseline").replaceChildren(...h.filter((e) => e !== "trained").map((e) => new Option(t[e], e))), e("baseline").disabled = m, e("filter").value = "all", e("scope").textContent = f ? (l ? "15 道两跳、33 道三跳，起始术语互不重复。" : "32 道两跳、16 道三跳。") + "每题核对 3 或 4 个不同页面，均含至少两种关系，其中 " + a.cross_publishers + " 题跨域名。未解析出标准链的题计为未答全，AP 计 0。不同页面可能来自同一机构。" : p ? "52 道独立追加题，44 道两跳、8 道三跳。164 个标准证据段落互不重复，且与前 60 题的标准证据无交集。未能解析为预期关系链的题计为未答全，AP 按 0 计。" : m ? "60 条独立分类路径，含 24 道两跳和 36 道三跳题。按起始术语、上位关系与终点定义核对 HPO 记录。多个条目可来自同一套本体，来源记录数不等同于独立文献数。" : "原规则和仅模型评分组按原顺序补入段落。此组使用扩库前的心电语料。", n = a, i = new Map(a.cases.map((e) => [e.case, e])), r = null, e("source").textContent = "模型 " + a.model + " · 题集 SHA-256 " + a.cases_digest + " · 参数 SHA-256 " + a.digest;
		let _ = p && a.stage === "repaired";
		e("study").textContent = s ? "同题复测 · 根据首测漏答调整了问法解析。使用相同 48 题，仅用于回归验证。" : u ? "旧题回归 · 复测原有 48 题，含 13 道修复前漏答。固定组合检索、8 段和两种补查。" : l ? a.relation_lookup ? "独立新题 · 同时补查中间关系和终点定义。可切换到仅补终点，对照相同的 48 道题。" : "独立新题 · 仅补终点。中间关系由原检索和两轮扩展提供。" : f ? a.endpoint_lookup ? "终点补查已开启 · 同一批 48 题的对照实验。" : "跨来源首测 · 终点补查已关闭。主实验使用组合检索，最多保留 8 段。" : p ? _ ? "拆问修复复测 · 沿用第二批 52 题。终点定义请求与主问合并，点击上方开关查看补查效果。" : "第二批首测 · 更换全部标准证据。固定组合检索和 8 段上限，切换终点补查比较四组结果。" : m ? a.endpoint_lookup ? "补查复测 · 看过首测漏答后增加终点定义查询。本次复用了首测题目，不能用来估计新题表现。" : "独立首测 · 两组均关闭终点补查，使用相同的候选上限。" : "扩库前的心电题 · 四种评分方式对照。", e("meta").textContent = o + "　" + a.cases.length + (d ? " 道回归题 · " : l ? " 道新题 · " : f && a.endpoint_lookup ? " 道对照题 · " : a.endpoint_lookup || _ ? " 道复测题 · " : " 道新题 · ") + a.inventory.sources + " 条来源记录 · 每组重复 " + a.repeats + " 轮", e("overview").hidden = e("inspect").hidden = !1, c();
	}
	function m() {
		e("meta").textContent = "无法读取这份评测报告，请检查导出的报告格式和题目数量。", e("overview").hidden = e("inspect").hidden = !0;
	}
	for (let t of [
		"mode",
		"budget",
		"baseline",
		"filter",
		"lookup"
	]) e(t).onchange = () => {
		r = null, c();
	};
	e("import").onclick = () => e("file").click(), e("file").onchange = async () => {
		let t = e("file").files[0];
		if (!t) return;
		let n = ++h;
		try {
			if (t.size > 8388608) throw Error();
			let e = JSON.parse(await t.text());
			n === h && p(e, "本机文件 · " + t.name);
		} catch {
			n === h && m();
		}
		e("file").value = "";
	};
	let h = 0;
	async function g() {
		let t = ++h, n = e("dataset").value, r = "/api/evaluation/" + n;
		e("download").href = r, e("download").download = n + ".json";
		try {
			let e = await (await fetch(r)).json();
			t === h && p(e, "内置评测");
		} catch {
			t === h && m();
		}
	}
	e("dataset").onchange = g;
	let _ = new URLSearchParams(location.search).get("set");
	[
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
	].includes(_) && (e("dataset").value = _), g();
}
// src/Evaluation.vue
var Mm = { class: "stack evaluate" }, Nm = {
	__name: "Evaluation",
	setup(e) {
		return Cr(jm), (e, t) => (B(), V("div", Mm, [...t[0] ||= [U("div", { class: "spread" }, [U("div", null, [U("h1", null, "多跳问题完整回答率"), U("p", {
			id: "meta",
			class: "muted",
			role: "status"
		}, "读取本地评测记录…")]), U("div", { class: "row" }, [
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
}, Pm = { class: "network-view" }, Fm = {
	key: 0,
	class: "panel atlas"
}, Im = { class: "spread atlas-tools" }, Lm = ["value"], Rm = ["value"], zm = {
	class: "levels",
	"aria-label": "展开层数"
}, Bm = [
	"data-depth",
	"aria-pressed",
	"onClick"
], Vm = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Hm = {
	key: 0,
	class: "panel"
}, Um = {
	key: 1,
	id: "exploreArea"
}, Wm = { class: "atlas-grid" }, Gm = { class: "map-wrap" }, Km = { class: "map-key" }, qm = { key: 0 }, Jm = { class: "spread" }, Ym = { class: "tag" }, Xm = { class: "row map-nav" }, Zm = ["href"], Qm = ["href"], $m = ["href"], eh = { key: 0 }, th = ["data-index"], nh = ["data-select", "onClick"], rh = ["data-select", "onClick"], ih = ["data-ref"], ah = {
	key: 1,
	class: "muted"
}, oh = { class: "map-note" }, sh = { key: 1 }, ch = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (Hc.value.has("QT") ? "QT" : Bc.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ P(2), i = /* @__PURE__ */ F(null), a = /* @__PURE__ */ F(null), o = /* @__PURE__ */ P(""), s = /* @__PURE__ */ P(), c = /* @__PURE__ */ P(), l = q(() => i.value?.source === "sqlite"), u = 0;
		function d(e) {
			location.hash = "network/" + e.target.value;
		}
		function f(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(Il(e)) - [...n].indexOf(Il(t)));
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
				i.value = r, await Sn(), c === u && s.value && Rl(s.value, r, n, f);
			} catch (e) {
				u === c && (o.value = e.message);
			}
		}
		return Cr(() => {
			t && p(n.size > 2 ? 3 : 2);
		}), Dr(() => u++), (e, u) => (B(), V("div", Pm, [u[6] ||= U("div", { class: "heading" }, [U("h1", null, "心电知识图谱"), U("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), I(t) ? (B(), V("section", Fm, [U("div", Im, [
			U("label", null, [u[1] ||= G("中心术语 ", -1), U("select", {
				id: "origin",
				value: I(t),
				onChange: d
			}, [(B(!0), V(z, null, R(I(Bc), (e) => (B(), V("option", {
				key: e.id,
				value: e.id
			}, j(e.name) + " · " + j(e.id), 9, Rm))), 128))], 40, Lm)]),
			U("div", zm, [(B(), V(z, null, R([
				1,
				2,
				3
			], (e) => U("button", {
				key: e,
				"data-depth": e,
				"aria-pressed": r.value === e,
				onClick: (t) => p(e)
			}, j(e) + " 层 ", 9, Bm)), 64))]),
			U("span", Vm, j(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
		]), o.value ? (B(), V("p", Hm, [G(j(o.value) + " ", 1), U("button", {
			id: "reloadMap",
			onClick: u[0] ||= (e) => p(r.value)
		}, "重试")])) : i.value ? (B(), V("div", Um, [U("div", Wm, [U("div", Gm, [
			(B(), V("svg", {
				ref_key: "svg",
				ref: s,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			U("div", Km, [
				u[2] ||= U("span", null, "中心", -1),
				u[3] ||= U("span", null, "直接关联", -1),
				u[4] ||= U("span", null, "间接关联", -1),
				I(n).size ? (B(), V("span", qm, "引用路径")) : K("", !0)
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
			U("div", Jm, [U("h2", null, j(a.value.n.name), 1), U("span", Ym, j(a.value.n.kind), 1)]),
			U("div", Xm, [
				U("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Zm),
				U("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, Qm),
				a.value.n.id === I(t) ? K("", !0) : (B(), V("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, $m))
			]),
			(B(!0), V(z, null, R(a.value.groups, (e) => (B(), V("section", {
				key: a.value.n.id + e.path,
				class: A({ "route-proof": e.path })
			}, [
				U("h3", null, j(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && I(n).size !== e.list.length ? (B(), V("small", eh, "当前层数或版本未覆盖全部引用，请重新核对。")) : K("", !0),
				(B(!0), V(z, null, R(e.list, (e) => (B(), V("div", {
					key: I(Il)(e),
					"data-index": [...I(n)].indexOf(I(Il)(e)) + 1,
					class: A(["fact", { picked: e === a.value.focus }])
				}, [U("div", null, [
					U("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, j(I(Z)(e.from)), 9, nh),
					U("span", null, j(e.predicate) + " → ", 1),
					U("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, j(I(Z)(e.to)), 9, rh)
				]), U("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + j(e.support.split(".").pop()) + " 段 ↗ ", 9, ih)], 10, th))), 128)),
				!e.path && !e.list.length ? (B(), V("p", ah, "还没有已发布的关系。")) : K("", !0)
			], 2))), 128))
		], 64)) : K("", !0)], 512)]), U("div", oh, " 拖动节点可调整布局，拖动空白处可平移。" + j(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + j(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : K("", !0)])) : (B(), V("p", sh, "暂无已发布的术语。"))]));
	}
}, lh = ["open"], uh = { class: "form-grid" }, dh = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], fh = { id: "entityKeys" }, ph = ["value"], mh = { class: "form-grid" }, hh = ["data-key", "onUpdate:modelValue"], gh = ["onUpdate:modelValue"], _h = ["onClick"], vh = { class: "form-grid" }, yh = ["onUpdate:modelValue"], bh = ["onUpdate:modelValue"], xh = ["value"], Sh = ["data-key", "onUpdate:modelValue"], Ch = { class: "form-grid" }, wh = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], Th = ["onClick"], Eh = ["onClick"], Dh = ["onClick"], Oh = {
	class: "edit-error",
	role: "status"
}, kh = {
	__name: "Draft",
	props: {
		article: Object,
		existing: Boolean
	},
	emits: ["dirty", "save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(""), s = {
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
		let p = /* @__PURE__ */ P(f(n.article)), m = (e) => e.split("\n").map((e) => e.trim()).filter(Boolean);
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
			}, "切换到" + j(i.value ? "表单" : " JSON"), 1),
			L(U("div", {
				class: "fields",
				onInput: v
			}, [
				U("div", uh, [(B(), V(z, null, R(c, (t, n) => U("label", { key: n }, [G(j(t), 1), L(U("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, dh), [[ds, p.value[n]]])])), 64))]),
				n[6] ||= U("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				U("datalist", fh, [(B(!0), V(z, null, R(p.value.entities, (e, t) => (B(), V("option", {
					value: e.id,
					key: t
				}, j(e.name), 9, ph))), 128))]),
				(B(!0), V(z, null, R(p.value.entities, (e, t) => (B(), V("fieldset", {
					class: "entity",
					key: t
				}, [
					U("legend", null, "实体 " + j(t + 1), 1),
					U("div", mh, [(B(), V(z, null, R(l, (t, n) => U("label", { key: n }, [G(j(t), 1), L(U("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, hh), [[J, e[n]]])])), 64)), U("label", null, [n[3] ||= G("别名（每行一个，可选）", -1), L(U("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, gh), [[J, e.aliases]])])]),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, _h)
				]))), 128)),
				U("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(B(!0), V(z, null, R(p.value.passages, (e, t) => (B(), V("fieldset", {
					class: "passage",
					key: t
				}, [
					U("legend", null, "证据段落 " + j(t + 1), 1),
					U("div", vh, [U("label", null, [n[4] ||= G("章节或页码", -1), L(U("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, yh), [[J, e.section]])]), U("label", null, [n[5] ||= G("段落类型", -1), L(U("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(B(), V(z, null, R(s, (e, t) => U("option", {
						key: t,
						value: t
					}, j(e), 9, xh)), 64))], 40, bh), [[os, e.kind]])])]),
					(B(), V(z, null, R(u, (t, n) => U("label", { key: n }, [G(j(t), 1), L(U("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, Sh), [[J, e[n]]])])), 64)),
					(B(!0), V(z, null, R(e.relations, (t, n) => (B(), V("fieldset", {
						class: "relation",
						key: n
					}, [
						U("legend", null, "关系 " + j(n + 1), 1),
						U("div", Ch, [(B(), V(z, null, R(d, (e, n) => U("label", { key: n }, [G(j(e), 1), L(U("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, wh), [[J, t[n]]])])), 64))]),
						U("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, Th)
					]))), 128)),
					U("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Eh),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Dh)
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
			U("p", Oh, j(o.value), 1),
			U("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, lh));
	}
}, Ah = { class: "admin-view" }, jh = { class: "row" }, Mh = ["disabled"], Nh = ["disabled"], Ph = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Fh = { class: "stack" }, Ih = { class: "panel" }, Lh = { class: "list" }, Rh = ["data-open", "onClick"], zh = { class: "tag" }, Bh = { key: 0 }, Vh = { class: "panel" }, Hh = {
	id: "published-list",
	class: "list"
}, Uh = ["data-open", "onClick"], Wh = { key: 0 }, Gh = {
	class: "panel",
	id: "archive"
}, Kh = { class: "list" }, qh = ["data-open", "onClick"], Jh = { key: 0 }, Yh = { class: "stack" }, Xh = {
	key: 0,
	class: "loading"
}, Zh = { class: "spread" }, Qh = { class: "tag" }, $h = { class: "row" }, eg = ["data-open", "onClick"], tg = { class: "twocol line" }, ng = { class: "muted" }, rg = { key: 1 }, ig = {
	key: 0,
	class: "muted"
}, ag = {
	key: 1,
	class: "muted"
}, og = {
	key: 2,
	class: "muted"
}, sg = { class: "row" }, cg = ["disabled"], lg = ["disabled"], ug = { key: 4 }, dg = { class: "tag" }, fg = ["disabled"], pg = ["disabled"], mg = { class: "panel" }, hg = { class: "list" }, gg = ["data-open", "onClick"], _g = { key: 1 }, vg = {
	key: 1,
	class: "loading"
}, yg = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ P(!1), n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ F(null), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P(), l = q(() => a.value?.sources.map((e) => ({
			...e,
			match: il(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), u = q(() => l.value.filter((e) => e.match.includes(il(r.value)))), d = q(() => o.value?.current), f = q(() => d.value?.state === "draft"), p = 0, m = !1;
		Dr(() => {
			m = !0, p++;
		});
		function h(e) {
			e.status === 401 && (a.value = null, o.value = null), Wc(e);
		}
		async function g() {
			let [e, t, n, r] = await Promise.all([
				$("/api/admin/sources"),
				$("/api/revisions?limit=200"),
				$("/api/admin/audit"),
				$("/api/admin/sources?withdrawn=true")
			]);
			m || (a.value = {
				sources: e,
				drafts: t,
				log: n,
				archive: r
			});
		}
		Cr(() => {
			g().catch(h);
		});
		async function _(e) {
			let t = ++p;
			s.value = !0, o.value = null, n.value = "", i.value = !1;
			try {
				let n = e ? await $("/api/revisions/" + e) : null, r = n?.article || {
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
				}, i = e ? await $("/api/sources/" + r.source + "/history") : [], a = i.find((e) => e.state === "published")?.id || null, l = a ? (await $("/api/revisions/" + a)).article : null;
				if (t !== p) return;
				o.value = {
					current: n,
					article: r,
					history: i,
					base: a,
					live: l,
					id: e,
					ticket: t
				}, s.value = !1, await Sn(), c.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				t === p && (s.value = !1, h(e));
			}
		}
		async function v(e, c) {
			if (t.value) return;
			let l = o.value;
			t.value = !0;
			try {
				if (e === "sync") return await $("/api/admin/graph/sync", {}), await sl(), Uc("已同步图谱");
				if (e === "logout") {
					await Qc(), p++, o.value = null, a.value = null, r.value = "", s.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && c.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await $("/api/revisions", {
						base_revision: l.base,
						article: c
					})).revision;
				} else if (["approved", "rejected"].includes(e)) await $("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				});
				else if (["publish", "withdraw"].includes(e)) {
					if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await $("/api/revisions/" + t + "/" + e, {});
				} else return;
				await g(), l === o.value && !m && await _(t), ["publish", "withdraw"].includes(e) && await sl(), Uc("操作已记录");
			} catch (e) {
				h(e);
			} finally {
				t.value = !1;
			}
		}
		return (e, l) => (B(), V("div", Ah, [a.value ? (B(), V(z, { key: 0 }, [
			l[20] ||= U("div", { class: "heading" }, [U("h1", null, "资料维护"), U("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			U("div", jh, [
				U("button", {
					"data-action": "new",
					class: "primary",
					onClick: l[0] ||= (e) => _()
				}, [W(I(yc), { size: 16 }), l[11] ||= G("新增资料", -1)]),
				U("button", {
					"data-action": "sync",
					onClick: l[1] ||= (e) => v("sync"),
					disabled: t.value
				}, [W(I(bc), { size: 15 }), l[12] ||= G("同步 Neo4j", -1)], 8, Mh),
				U("button", {
					"data-action": "logout",
					onClick: l[2] ||= (e) => v("logout"),
					disabled: t.value
				}, [W(I(fc), { size: 15 }), l[13] ||= G("退出登录 ", -1)], 8, Nh)
			]),
			U("div", Ph, [U("aside", Fh, [
				U("div", Ih, [l[14] ||= U("h3", null, "修订队列", -1), U("div", Lh, [(B(!0), V(z, null, R(a.value.drafts, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [G(j(e.source) + " v" + j(e.version) + " ", 1), U("span", zh, j(I(tl)[e.review] || e.review), 1)], 8, Rh))), 128)), a.value.drafts.length ? K("", !0) : (B(), V("small", Bh, "暂无草稿"))])]),
				U("div", Vh, [
					l[15] ||= U("h3", null, "发布中的来源", -1),
					L(U("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": l[3] ||= (e) => r.value = e
					}, null, 512), [[J, r.value]]),
					U("div", Hh, [(B(!0), V(z, null, R(u.value, (e) => (B(), V("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => _(e.id)
					}, [G(j(e.source) + " ", 1), U("small", null, "v" + j(e.version) + " →", 1)], 8, Uh))), 128)), u.value.length ? K("", !0) : (B(), V("small", Wh, "暂无匹配来源"))])
				]),
				U("div", Gh, [l[16] ||= U("h3", null, "已下架的来源", -1), U("div", Kh, [(B(!0), V(z, null, R(a.value.archive, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [G(j(e.source) + " ", 1), U("small", null, "v" + j(e.version) + " →", 1)], 8, qh))), 128)), a.value.archive.length ? K("", !0) : (B(), V("small", Jh, "暂无下架资料"))])])
			]), U("div", Yh, [U("section", {
				class: "panel",
				id: "editor",
				ref_key: "editor",
				ref: c
			}, [s.value ? (B(), V("p", Xh, "正在读取所选版本…")) : o.value ? (B(), V(z, { key: 1 }, [
				U("div", Zh, [U("h2", null, j(d.value ? o.value.article.source + "　v" + d.value.version : "新建来源"), 1), U("span", Qh, j(I(tl)[d.value?.state] || "待录入"), 1)]),
				U("div", $h, [(B(!0), V(z, null, R(o.value.history, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, " v" + j(e.version) + " " + j(I(tl)[e.state]), 9, eg))), 128))]),
				U("div", tg, [(B(!0), V(z, null, R([o.value.live, d.value?.article], (e, t) => (B(), V("div", { key: t }, [U("h3", null, j(t ? "选定版本" : "当前发布内容"), 1), e ? (B(), V(z, { key: 0 }, [
					G(j(e.title) + " ", 1),
					U("p", ng, j(e.entities.length) + " 个实体，" + j(e.passages.length) + " 个段落，" + j(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
					(B(!0), V(z, null, R(e.passages, (e) => (B(), V("p", { key: e.section }, j(e.summary), 1))), 128))
				], 64)) : (B(), V("p", rg, "无现行版本"))]))), 128))]),
				/^hpo_\d{7}$/.test(o.value.article.source) ? (B(), V("p", ig, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : K("", !0),
				(B(), H(kh, {
					key: o.value.ticket,
					article: o.value.article,
					existing: !!o.value.id,
					inert: t.value,
					onDirty: l[4] ||= (e) => i.value = !0,
					onSave: l[5] ||= (e) => v("save", e)
				}, null, 8, [
					"article",
					"existing",
					"inert"
				])),
				i.value ? (B(), V("p", ag, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : f.value ? (B(), V("p", og, "审核与发布仅针对已保存的 v" + j(d.value.version) + "。", 1)) : K("", !0),
				f.value && !d.value.review ? (B(), V(z, { key: 3 }, [L(U("textarea", {
					class: "line",
					id: "note",
					placeholder: "填写审核意见",
					"onUpdate:modelValue": l[6] ||= (e) => n.value = e
				}, null, 512), [[J, n.value]]), U("div", sg, [U("button", {
					"data-action": "approved",
					disabled: t.value || i.value,
					onClick: l[7] ||= (e) => v("approved")
				}, " 审核通过", 8, cg), U("button", {
					"data-action": "rejected",
					disabled: t.value || i.value,
					onClick: l[8] ||= (e) => v("rejected")
				}, " 退回 ", 8, lg)])], 64)) : K("", !0),
				d.value?.review ? (B(), V("p", ug, [U("span", dg, j(I(tl)[d.value.review.decision]), 1), G("　" + j(d.value.review.note), 1)])) : K("", !0),
				f.value && d.value.review?.decision === "approved" ? (B(), V("button", {
					key: 5,
					class: "primary",
					"data-action": "publish",
					disabled: t.value || i.value,
					onClick: l[9] ||= (e) => v("publish")
				}, " 发布此版本 ", 8, fg)) : K("", !0),
				d.value?.state === "published" ? (B(), V("button", {
					key: 6,
					class: "danger line",
					"data-action": "withdraw",
					disabled: t.value || i.value,
					onClick: l[10] ||= (e) => v("withdraw")
				}, " 下架此版本 ", 8, pg)) : K("", !0)
			], 64)) : (B(), V(z, { key: 2 }, [l[17] ||= U("h2", null, "选择要维护的版本", -1), l[18] ||= U("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512), U("section", mg, [l[19] ||= U("h3", null, "最近操作", -1), U("div", hg, [(B(!0), V(z, null, R(a.value.log, (e, t) => (B(), V("div", {
				class: "spread",
				key: t
			}, [U("small", null, j(e.at) + " UTC　" + j(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (B(), V("button", {
				key: 0,
				style: { width: "auto" },
				"data-open": e.target,
				onClick: (t) => _(e.target)
			}, j(e.action) + " · " + j(e.target.slice(0, 8)), 9, gg)) : (B(), V("span", _g, j(e.action), 1))]))), 128))])])])])
		], 64)) : (B(), V("div", vg, "正在加载维护资料…"))]));
	}
}, bg = { class: "board stack" }, xg = { class: "heading spread" }, Sg = { class: "row" }, Cg = ["disabled"], wg = ["disabled"], Tg = ["disabled"], Eg = {
	key: 0,
	class: "panel error"
}, Dg = {
	key: 1,
	class: "loading"
}, Og = {
	class: "cards",
	"aria-label": "核心指标"
}, kg = { class: "metric" }, Ag = { key: 0 }, jg = { key: 1 }, Mg = { class: "metric" }, Ng = { class: "metric" }, Pg = { class: "metric" }, Fg = { class: "metric accent" }, Ig = { class: "metric" }, Lg = { class: "panel" }, Rg = { class: "spread section-head" }, zg = { class: "muted" }, Bg = { class: "split sections" }, Vg = { class: "chips" }, Hg = { key: 0 }, Ug = { class: "chips" }, Wg = { key: 0 }, Gg = { class: "chips" }, Kg = { class: "chips" }, qg = { key: 0 }, Jg = { class: "chips" }, Yg = { class: "chip" }, Xg = { class: "table-wrap" }, Zg = { class: "table" }, Qg = { class: "num" }, $g = { class: "num" }, e_ = { class: "num" }, t_ = { class: "link-cell" }, n_ = ["href"], r_ = { key: 0 }, i_ = { class: "chips" }, a_ = {
	key: 1,
	class: "empty"
}, o_ = { class: "panel" }, s_ = { class: "spread section-head" }, c_ = { class: "tag" }, l_ = {
	key: 0,
	class: "table-wrap"
}, u_ = { class: "table" }, d_ = { class: "code" }, f_ = { class: "num" }, p_ = { class: "num" }, m_ = { class: "num" }, h_ = {
	key: 1,
	class: "empty"
}, g_ = {
	key: 2,
	class: "empty"
}, __ = { class: "panel" }, v_ = { class: "spread section-head" }, y_ = {
	key: 0,
	class: "tag"
}, b_ = {
	key: 1,
	class: "tag warn"
}, x_ = { class: "muted" }, S_ = { class: "chips spec" }, C_ = { class: "chip" }, w_ = { class: "chip" }, T_ = { class: "chip" }, E_ = { class: "chip" }, D_ = { class: "chip" }, O_ = { class: "chip" }, k_ = { class: "table-wrap" }, A_ = { class: "table" }, j_ = { class: "code" }, M_ = { class: "bar-cell" }, N_ = ["value", "aria-label"], P_ = { class: "num" }, F_ = { class: "num" }, I_ = { class: "num" }, L_ = { class: "num" }, R_ = { class: "failures" }, z_ = {
	key: 0,
	class: "muted"
}, B_ = { key: 0 }, V_ = { key: 1 }, H_ = {
	key: 1,
	class: "empty"
}, U_ = { class: "split sections" }, W_ = { class: "panel" }, G_ = { class: "spread section-head" }, K_ = {
	key: 0,
	class: "table-wrap"
}, q_ = { class: "table compact" }, J_ = { class: "num" }, Y_ = { class: "num" }, X_ = { class: "num" }, Z_ = {
	key: 1,
	class: "empty"
}, Q_ = { class: "panel" }, $_ = {
	key: 0,
	class: "history"
}, ev = {
	key: 1,
	class: "empty"
}, tv = { class: "privacy" }, nv = /*#__PURE__*/ cl({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ P(null), n = /* @__PURE__ */ P(!1), r = /* @__PURE__ */ P(""), i = q(() => t.value?.online || {}), a = q(() => t.value?.offline?.report || {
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
		}, _ = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", v = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), y = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", b = (e) => tl[e] || e || "未知", x = (e) => f[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未使用", w = (e) => g[e] || e || "未记录", T = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, ee = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", te = q(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		})), ne = (e) => {
			let t = Object.values(e.arms || {}).map((e) => e.summary.complete_rate);
			return t.length ? Math.max(...t) : null;
		};
		async function E() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await $("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, Wc(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function re(e) {
			try {
				e === "csv" ? await rl("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await rl("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				Wc(e);
			}
		}
		return Cr(E), (e, f) => (B(), V("div", bg, [
			U("div", xg, [U("div", null, [U("h1", null, [W(I(rc), { size: 28 }), f[2] ||= G("评测看板", -1)]), f[3] ||= U("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), U("div", Sg, [
				U("button", {
					type: "button",
					disabled: n.value,
					onClick: E
				}, [W(I(bc), {
					size: 15,
					class: A({ spin: n.value })
				}, null, 8, ["class"]), f[4] ||= G("刷新 ", -1)], 8, Cg),
				U("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[0] ||= (e) => re("json")
				}, [W(I(Qs), { size: 15 }), f[5] ||= G("导出 JSON ", -1)], 8, wg),
				U("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[1] ||= (e) => re("csv")
				}, [W(I(Qs), { size: 15 }), f[6] ||= G("导出 CSV ", -1)], 8, Tg)
			])]),
			r.value ? (B(), V("div", Eg, [
				W(I(Fc), { size: 18 }),
				U("span", null, j(r.value), 1),
				U("button", {
					type: "button",
					onClick: E
				}, "重试")
			])) : K("", !0),
			n.value && !t.value ? (B(), V("div", Dg, "正在汇总评测记录…")) : t.value ? (B(), V(z, { key: 2 }, [
				U("section", Og, [
					U("div", kg, [
						f[7] ||= U("span", null, "在线问答", -1),
						U("b", null, j(i.value.available ? v(i.value.total) : "—"), 1),
						i.value.available ? (B(), V("small", Ag, "已隔离 " + j(v(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (B(), V("small", jg, "Langfuse：" + j(i.value.status), 1))
					]),
					U("div", Mg, [
						f[8] ||= U("span", null, "回答完成率", -1),
						U("b", null, j(i.value.available ? _(i.value.answer_rate) : "—"), 1),
						U("small", null, j(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					U("div", Ng, [
						f[9] ||= U("span", null, "端到端 P95", -1),
						U("b", null, j(i.value.available ? y(i.value.latency?.p95) : "—"), 1),
						U("small", null, j(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					U("div", Pg, [
						f[10] ||= U("span", null, "节点调用", -1),
						U("b", null, j(i.value.available ? v(i.value.nodes_total) : "—"), 1),
						U("small", null, j(i.value.available ? v(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					U("div", Fg, [
						f[11] ||= U("span", null, "独立多跳最佳完整率", -1),
						U("b", null, j(o.value ? _(u.value?.summary?.complete_rate) : "—"), 1),
						U("small", null, j(o.value ? u.value?.label : "尚未生成正式报告"), 1)
					]),
					U("div", Ig, [
						f[12] ||= U("span", null, "独立题集", -1),
						U("b", null, j(o.value ? v(o.value.dataset.question_count) : "—"), 1),
						U("small", null, j(o.value ? o.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				U("section", Lg, [U("div", Rg, [f[13] ||= U("div", null, [U("h2", null, "在线运行"), U("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), U("span", { class: A(["tag", { warn: !i.value.available }]) }, j(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (B(), V(z, { key: 0 }, [
					U("p", zg, " 抽样 " + j(v(i.value.sampled)) + " 条根记录，排除合成评测 " + j(v(i.value.synthetic_excluded)) + " 条；当前统计 " + j(v(i.value.total)) + " 条，其中升级前或无来源标记 " + j(v(i.value.unmarked)) + " 条。" + j(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					U("div", Bg, [
						U("div", null, [f[14] ||= U("h3", null, "回答状态", -1), U("div", Vg, [(B(!0), V(z, null, R(i.value.status_counts, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(j(b(t)) + " ", 1), U("b", null, j(v(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? K("", !0) : (B(), V("small", Hg, "暂无问答"))])]),
						U("div", null, [f[15] ||= U("h3", null, "检索路径", -1), U("div", Ug, [(B(!0), V(z, null, R(i.value.routes, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(j(x(t)) + " ", 1), U("b", null, j(v(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? K("", !0) : (B(), V("small", Wg, "暂无路径"))])]),
						U("div", null, [f[16] ||= U("h3", null, "选路来源", -1), U("div", Gg, [(B(!0), V(z, null, R(i.value.decisions, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(j(S(t)) + " ", 1), U("b", null, j(v(e)), 1)]))), 128))])]),
						U("div", null, [f[17] ||= U("h3", null, "生成器", -1), U("div", Kg, [(B(!0), V(z, null, R(i.value.generators, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [G(j(w(t)) + " ", 1), U("b", null, j(v(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? K("", !0) : (B(), V("small", qg, "暂无记录"))])]),
						U("div", null, [f[19] ||= U("h3", null, "降级与回退", -1), U("div", Jg, [
							(B(!0), V(z, null, R(i.value.vectors, (e, t) => (B(), V("span", {
								key: t,
								class: "chip"
							}, [G(j(C(t)) + " ", 1), U("b", null, j(v(e)), 1)]))), 128)),
							U("span", Yg, [f[18] ||= G("换路/回退 ", -1), U("b", null, j(v(i.value.fallback)), 1)]),
							(B(!0), V(z, null, R(te.value, (e) => (B(), V("span", {
								key: e.key,
								class: "chip"
							}, [G(j(e.title) + " ", 1), U("b", null, j(v(e.count)), 1)]))), 128))
						])])
					]),
					f[23] ||= U("div", { class: "subhead" }, [U("h3", null, "最近问答"), U("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					U("div", Xg, [U("table", Zg, [f[21] ||= U("thead", null, [U("tr", null, [
						U("th", null, "时间"),
						U("th", null, "追踪"),
						U("th", null, "状态"),
						U("th", null, "路径"),
						U("th", { class: "num" }, "耗时"),
						U("th", { class: "num" }, "引用"),
						U("th", { class: "num" }, "节点"),
						U("th")
					])], -1), U("tbody", null, [(B(!0), V(z, null, R(i.value.recent, (e) => (B(), V("tr", { key: e.trace_id }, [
						U("td", null, j(T(e.started_at)), 1),
						U("td", null, [U("code", null, j(e.trace_id.slice(0, 8)), 1)]),
						U("td", null, j(b(e.status)), 1),
						U("td", null, j(e.selected.map(x).join(" · ") || "—"), 1),
						U("td", Qg, j(y(e.elapsed_ms)), 1),
						U("td", $g, j(v(e.citations)), 1),
						U("td", e_, j(v(e.nodes)), 1),
						U("td", t_, [ee(e.trace_id) ? (B(), V("a", {
							key: 0,
							href: ee(e.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [W(I($s), { size: 14 })], 8, n_)) : K("", !0)])
					]))), 128)), i.value.recent.length ? K("", !0) : (B(), V("tr", r_, [...f[20] ||= [U("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (B(), V(z, { key: 0 }, [f[22] ||= U("div", { class: "subhead" }, [U("h3", null, "最近未完成"), U("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), U("div", i_, [(B(!0), V(z, null, R(i.value.failed, (e) => (B(), V("span", {
						key: e.trace_id,
						class: "chip"
					}, [U("code", null, j(e.trace_id.slice(0, 8)), 1), G(" · " + j(b(e.status)), 1)]))), 128))])], 64)) : K("", !0)
				], 64)) : (B(), V("p", a_, " 未连接到本机 Langfuse（" + j(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				U("section", o_, [U("div", s_, [f[24] ||= U("div", null, [U("h2", null, "LangGraph 节点耗时"), U("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), U("span", c_, j(v(d.value.length)) + " 类节点", 1)]), d.value.length ? (B(), V("div", l_, [U("table", u_, [f[25] ||= U("thead", null, [U("tr", null, [
					U("th", null, "节点"),
					U("th", { class: "num" }, "调用"),
					U("th", { class: "num" }, "平均"),
					U("th", { class: "num" }, "P95"),
					U("th", null, "状态")
				])], -1), U("tbody", null, [(B(!0), V(z, null, R(d.value, (e) => (B(), V("tr", { key: e.name }, [
					U("td", null, [U("b", null, j(e.label), 1), U("small", d_, j(e.name), 1)]),
					U("td", f_, j(v(e.count)), 1),
					U("td", p_, j(y(e.avg)), 1),
					U("td", m_, j(y(e.p95)), 1),
					U("td", null, [(B(!0), V(z, null, R(e.status, (e, t) => (B(), V("span", {
						key: t,
						class: A(["chip", { warn: t === "error" }])
					}, [G(j(h[t] || b(t)) + " ", 1), U("b", null, j(v(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (B(), V("p", h_, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (B(), V("p", g_, "Langfuse 未连接，节点统计暂不可用。"))]),
				U("section", __, [U("div", v_, [f[26] ||= U("div", null, [U("h2", null, "独立多跳对照"), U("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), o.value ? (B(), V("span", y_, j(o.value.dataset.label), 1)) : (B(), V("span", b_, "暂无报告"))]), o.value ? (B(), V(z, { key: 0 }, [
					U("p", x_, [
						f[27] ||= G(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						U("code", null, j(o.value.dataset.digest.slice(0, 16)) + "…", 1),
						f[28] ||= G("。 ", -1)
					]),
					U("div", S_, [
						U("span", C_, [f[29] ||= G("题目 ", -1), U("b", null, j(o.value.dataset.question_count), 1)]),
						U("span", w_, [f[30] ||= G("轮次 ", -1), U("b", null, j(o.value.rounds), 1)]),
						U("span", T_, [f[31] ||= G("候选上限 ", -1), U("b", null, j(o.value.settings.candidate_limit), 1)]),
						U("span", E_, [f[32] ||= G("引用上限 ", -1), U("b", null, j(o.value.settings.limit), 1)]),
						U("span", D_, [f[33] ||= G("生成器 ", -1), U("b", null, j(o.value.settings.generator), 1)]),
						U("span", O_, [f[34] ||= G("重排 ", -1), U("b", null, j(o.value.settings.scorer === "rules" ? "未启用" : o.value.settings.scorer), 1)])
					]),
					U("div", k_, [U("table", A_, [f[35] ||= U("thead", null, [U("tr", null, [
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
						class: A({ best: e.best })
					}, [
						U("td", null, [U("b", null, j(e.label), 1), U("small", j_, j(e.mode) + j(e.semantic ? " + vector" : ""), 1)]),
						U("td", null, j(e.summary.by_hops[2].complete) + "/" + j(e.summary.by_hops[2].total), 1),
						U("td", null, j(e.summary.by_hops[3].complete) + "/" + j(e.summary.by_hops[3].total), 1),
						U("td", M_, [U("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, N_), U("b", null, j(_(e.summary.complete_rate)), 1)]),
						U("td", P_, j(_(e.summary.evidence_recall)), 1),
						U("td", F_, j(_(e.summary.citation_precision)), 1),
						U("td", I_, j(y(e.summary.request_ms?.p50)), 1),
						U("td", L_, j(y(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					f[36] ||= U("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					U("details", R_, [U("summary", null, "未答全明细（" + j(o.value.missing.length) + " 条）", 1), (B(!0), V(z, null, R(l.value, (e) => (B(), V("div", {
						key: e.key,
						class: "failure-group"
					}, [
						U("h4", null, [G(j(e.label) + " ", 1), U("small", null, j(e.failed.length) + " / " + j(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? K("", !0) : (B(), V("p", z_, "全部答全。")),
						(B(!0), V(z, null, R(e.failed, (e) => (B(), V("p", {
							key: e.id,
							class: "failure"
						}, [
							U("b", null, j(e.id), 1),
							G(" · " + j(b(e.status)) + " · " + j(e.question) + " ", 1),
							e.missing.length ? (B(), V("small", B_, "缺失：" + j(e.missing.join("、")), 1)) : K("", !0),
							e.extra.length ? (B(), V("small", V_, "额外：" + j(e.extra.join("、")), 1)) : K("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (B(), V("p", H_, [...f[37] ||= [
					G(" 尚未生成独立多跳评测报告。运行 ", -1),
					U("code", null, "python -m benchmarks.independent_eval", -1),
					G(" 后刷新。 ", -1)
				]]))]),
				U("div", U_, [U("section", W_, [U("div", G_, [f[38] ||= U("div", null, [U("h2", null, "Langfuse 离线评分"), U("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), U("span", { class: A(["tag", { warn: c.value !== "configured" }]) }, j(c.value), 3)]), s.value.length ? (B(), V("div", K_, [U("table", q_, [f[39] ||= U("thead", null, [U("tr", null, [
					U("th", null, "评分"),
					U("th", null, "组"),
					U("th", { class: "num" }, "数量"),
					U("th", { class: "num" }, "均值"),
					U("th", { class: "num" }, "P95")
				])], -1), U("tbody", null, [(B(!0), V(z, null, R(s.value, (e) => (B(), V("tr", { key: e.name }, [
					U("td", null, [U("code", null, j(e.name), 1)]),
					U("td", null, j(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					U("td", J_, j(v(e.n)), 1),
					U("td", Y_, j(v(e.avg)), 1),
					U("td", X_, j(v(e.p95)), 1)
				]))), 128))])])])) : (B(), V("p", Z_, "暂无离线评分，或 Langfuse 未连接。"))]), U("section", Q_, [f[40] ||= U("div", { class: "spread section-head" }, [U("div", null, [U("h2", null, "评测历史"), U("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (B(), V("div", $_, [(B(!0), V(z, null, R(a.value.history, (e) => (B(), V("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					U("time", null, j(T(e.generated_at)), 1),
					U("strong", null, j(e.dataset.label), 1),
					U("small", null, j(e.rounds) + " 轮 · 最佳 " + j(_(ne(e))), 1)
				]))), 128))])) : (B(), V("p", ev, "暂无历史记录。"))])]),
				U("p", tv, j(t.value.privacy), 1)
			], 64)) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-2bc7586c"]]), rv = {
	key: 0,
	class: "personal stack"
}, iv = { class: "profile-head" }, av = { class: "avatar" }, ov = { class: "who" }, sv = { class: "row" }, cv = ["disabled"], lv = { class: "personal-grid" }, uv = { class: "stack" }, dv = { class: "spread" }, fv = { class: "muted" }, pv = ["disabled"], mv = {
	key: 0,
	class: "panel"
}, hv = { class: "spread" }, gv = { href: "#history" }, _v = ["href"], vv = {
	key: 0,
	class: "muted"
}, yv = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, bv = {
	key: 0,
	role: "alert"
}, xv = ["disabled"], Sv = {
	__name: "Profile",
	setup(e) {
		let t = Q.value, n = /* @__PURE__ */ P(t.nickname), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(""), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P("");
		Cr(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				Wc(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await Qc();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						Q.value?.username === t.username && (Q.value = e, n.value = e.nickname, Uc("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), Xc(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, Wc(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => I(Q) ? (B(), V("div", rv, [U("div", iv, [
			U("div", av, j(Array.from(I(Q).nickname)[0]), 1),
			U("div", ov, [U("h1", null, j(I(Q).nickname), 1), U("div", sv, [U("span", null, [W(I(Dc), { size: 14 }), G(" " + j(I(Q).role === "user" ? "普通用户" : "管理员"), 1)]), U("small", null, "@" + j(I(Q).username), 1)])]),
			U("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [W(I(fc), { size: 16 }), t[7] ||= G("退出登录", -1)], 8, cv)
		]), U("div", lv, [U("div", uv, [U("form", {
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
			U("div", dv, [U("small", fv, j(I(Q).created_at ? "加入于 " + (/* @__PURE__ */ new Date(I(Q).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), U("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === I(Q).nickname
			}, "保存昵称", 8, pv)])
		], 32), I(Q).role === "user" ? (B(), V("section", mv, [U("div", hv, [U("h2", null, [W(I(xc)), t[10] ||= G("最近问答", -1)]), U("a", gv, "全部记录 " + j(o.value?.total) + " →", 1)]), o.value ? (B(), V(z, { key: 0 }, [(B(!0), V(z, null, R(o.value.items, (e) => (B(), V("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [U("span", null, j(e.question), 1), W(I(Fs), { size: 16 })], 8, _v))), 128)), o.value.total ? K("", !0) : (B(), V("p", vv, [...t[11] ||= [G("还没有保存过问答。", -1), U("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : K("", !0)])) : (B(), V("a", yv, [t[12] ||= G("进入资料维护", -1), W(I(Fs))]))]), U("form", {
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
			c.value ? (B(), V("p", bv, j(c.value), 1)) : K("", !0),
			U("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, xv)
		], 32)])])) : K("", !0);
	}
}, Cv = {
	key: 0,
	class: "personal stack"
}, wv = { class: "spread" }, Tv = ["disabled"], Ev = { class: "records-grid" }, Dv = { class: "panel" }, Ov = {
	"aria-label": "搜索",
	class: "primary"
}, kv = { class: "spread record-count" }, Av = { class: "record-list" }, jv = [
	"aria-pressed",
	"disabled",
	"onClick"
], Mv = {
	key: 0,
	class: "spread pager"
}, Nv = ["disabled"], Pv = ["disabled"], Fv = {
	class: "panel record-detail",
	"aria-live": "polite"
}, Iv = {
	key: 0,
	role: "alert"
}, Lv = { class: "spread" }, Rv = { class: "tag" }, zv = { key: 0 }, Bv = {
	key: 1,
	class: "turn-links"
}, Vv = ["href"], Hv = ["onClick", "href"], Uv = {
	key: 2,
	class: "follow-options"
}, Wv = ["onClick", "disabled"], Gv = { class: "tag" }, Kv = { key: 0 }, qv = ["disabled", "data-ref"], Jv = { key: 0 }, Yv = { class: "spread" }, Xv = ["disabled"], Zv = ["disabled"], Qv = {
	key: 2,
	class: "muted"
}, $v = {
	key: 3,
	class: "empty"
}, ey = 8, ty = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P([]), i = /* @__PURE__ */ P(0), a = /* @__PURE__ */ P(0), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(null), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(""), d = 0, f = 0, p = "", m = (e) => ({
			auto: "智能检索",
			compare: "两路对照",
			compare3: "三路对照",
			hybrid: "组合检索",
			mixed: "混合检索"
		})[e] || e.toUpperCase(), h = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString("zh-CN", {
			hour12: !1,
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			year: "numeric"
		});
		async function g(e) {
			let t = ++f;
			if (o.value = Number(e) || null, s.value = null, u.value = "", !e) history.replaceState(history.state, "", "#history");
			else try {
				let n = await $("/api/history/" + encodeURIComponent(e));
				t === f && (s.value = n, history.replaceState(history.state, "", "#history/" + n.id));
			} catch (e) {
				t === f && (u.value = e.message);
			}
		}
		async function _(e = 0, t = null) {
			let n = ++d;
			f++, c.value = !0, u.value = "", s.value = null, o.value = null;
			try {
				let o = await $("/api/history?" + new URLSearchParams({
					offset: e,
					limit: ey,
					q: p
				}));
				if (n !== d) return;
				if (e && !o.items.length && o.total) return _(0);
				r.value = o.items, i.value = o.total, a.value = e, await g(t || r.value[0]?.id);
			} catch (e) {
				n === d && (u.value = e.message);
			} finally {
				n === d && (c.value = !1);
			}
		}
		function v() {
			p = n.value.trim(), _();
		}
		async function y(e) {
			let t = s.value?.id;
			if (!l.value && (t || e) && confirm(e ? "清空此账号的所有问答记录？包括未显示的记录，操作无法撤销。" : "删除当前问答记录？操作无法撤销。")) {
				l.value = !0;
				try {
					await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE"), e && (n.value = "", p = ""), history.replaceState(history.state, "", "#history"), await _(e ? 0 : a.value), Uc(e ? "已清空我的问答记录" : "记录已删除");
				} catch (e) {
					Wc(e);
				} finally {
					l.value = !1;
				}
			}
		}
		function b(e) {
			let { id: t, question: n, topics: r } = s.value;
			Jc.value = {
				parent: {
					id: t,
					question: n,
					topics: r
				},
				topic: e
			}, location.hash = "ask";
		}
		async function x() {
			let e = s.value.context_entity;
			if (Jc.value = e && Hc.value.has(e) ? {
				parent: null,
				topic: e
			} : null, !e && s.value.parent) {
				let e = s.value;
				try {
					let { id: t, question: n, topics: r } = await $("/api/history/" + e.parent.id);
					if (e !== s.value || location.hash.split("/")[0] !== "#history") return;
					Jc.value = {
						parent: {
							id: t,
							question: n,
							topics: r
						},
						topic: ""
					};
				} catch (e) {
					return Wc(e);
				}
			}
			qc.value = s.value.question, location.hash = "ask";
		}
		return Cr(() => _(0, t.route.id)), (e, t) => I(Q)?.role === "user" ? (B(), V("div", Cv, [U("div", wv, [t[7] ||= U("div", null, [U("h1", null, "历史问答"), U("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), U("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => y(!0)
		}, [W(I(Pc), { size: 16 }), t[6] ||= G("清空全部 ", -1)], 8, Tv)]), U("div", Ev, [U("section", Dv, [
			U("form", {
				class: "record-search",
				onSubmit: gs(v, ["prevent"])
			}, [L(U("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: v
			}, null, 544), [[J, n.value]]), U("button", Ov, [W(I(Tc), { size: 18 })])], 32),
			U("div", kv, [U("h3", null, [W(I(xc), { size: 16 }), t[8] ||= G("我的提问", -1)]), U("small", null, "共 " + j(i.value) + " 条", 1)]),
			U("div", Av, [(B(!0), V(z, null, R(r.value, (e) => (B(), V("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => g(e.id)
			}, [U("span", null, j(e.parent_id ? "↳ " : "") + j(e.question), 1), U("small", null, j(h(e.created_at)) + " · " + j(m(e.mode)), 1)], 8, jv))), 128))]),
			i.value > ey ? (B(), V("div", Mv, [
				U("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => _(a.value - ey)
				}, "上一页", 8, Nv),
				U("small", null, j(1 + a.value / ey) + " / " + j(Math.ceil(i.value / ey)), 1),
				U("button", {
					disabled: a.value + ey >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => _(a.value + ey)
				}, " 下一页 ", 8, Pv)
			])) : K("", !0)
		]), U("section", Fv, [u.value ? (B(), V("p", Iv, j(u.value), 1)) : s.value ? (B(), V(z, { key: 1 }, [
			U("div", Lv, [U("span", Rv, j(m(s.value.mode)), 1), U("small", null, j(h(s.value.created_at)), 1)]),
			U("h2", null, j(s.value.question), 1),
			s.value.context_entity ? (B(), V("small", zv, "关联术语 · " + j(I(Z)(s.value.context_entity)), 1)) : K("", !0),
			s.value.parent || s.value.children.length ? (B(), V("div", Bv, [s.value.parent ? (B(), V("a", {
				key: 0,
				onClick: t[4] ||= gs((e) => g(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + j(s.value.parent.question), 9, Vv)) : K("", !0), (B(!0), V(z, null, R(s.value.children, (e) => (B(), V("a", {
				onClick: gs((t) => g(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + j(e.question), 9, Hv))), 128))])) : K("", !0),
			s.value.topics.length ? (B(), V("div", Uv, [t[9] ||= U("small", null, "接着问", -1), (B(!0), V(z, null, R(s.value.topics, (e) => (B(), V("button", {
				key: e.id,
				onClick: (t) => b(e.id),
				disabled: l.value
			}, [G(j(e.name) + " ", 1), W(I(Is), { size: 14 })], 8, Wv))), 128))])) : K("", !0),
			(B(!0), V(z, null, R(s.value.responses, (e, t) => (B(), V("article", { key: t }, [U("h3", null, [
				W(I(pc), { size: 17 }),
				G(j(m(e.method)), 1),
				U("span", Gv, j(I(tl)[e.status] || e.status), 1)
			]), (B(!0), V(z, null, R(e.parts, (t, n) => (B(), V("div", { key: n }, [
				e.parts.length > 1 ? (B(), V("strong", Kv, j(n + 1) + ". " + j(t.question), 1)) : K("", !0),
				U("p", null, j(t.answer), 1),
				(B(!0), V(z, null, R(t.sources, (e) => (B(), V("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [G(j(e.title) + " · 第 " + j(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (B(), H(I(Is), {
					key: 1,
					size: 13
				})) : (B(), V("span", Jv, " · 原版本已失效"))], 8, qv))), 128))
			]))), 128))]))), 128)),
			U("div", Yv, [U("button", {
				class: "primary",
				onClick: x,
				disabled: l.value
			}, [W(I(Sc), { size: 15 }), t[10] ||= G("重新提问", -1)], 8, Xv), U("button", {
				onClick: t[5] ||= (e) => y(!1),
				disabled: l.value
			}, [W(I(Pc), { size: 15 }), t[11] ||= G("删除记录", -1)], 8, Zv)])
		], 64)) : c.value || o.value ? (B(), V("p", Qv, "正在读取记录…")) : (B(), V("div", $v, [
			W(I(xc), { size: 42 }),
			U("h2", null, j(I(p) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= U("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : K("", !0);
	}
}, ny = {
	key: 0,
	class: "loading"
}, ry = ["inert"], iy = ["href"], ay = { "aria-label": "主导航" }, oy = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], sy = { class: "side-bottom" }, cy = {
	key: 0,
	class: "db-widget"
}, ly = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, uy = { class: "surface" }, dy = { class: "bar" }, fy = ["aria-expanded"], py = { class: "crumb" }, my = { class: "bar-actions" }, hy = ["href", "title"], gy = ["aria-label", "title"], _y = { id: "main" }, vy = {
	key: 0,
	class: "panel"
}, yy = {
	key: 1,
	class: "loading"
}, by = { class: "disclaimer" }, xy = { id: "inside" }, Sy = { class: "muted" }, Cy = { class: "tag" }, wy = { class: "muted" }, Ty = {
	key: 0,
	class: "muted"
}, Ey = { class: "muted" }, Dy = { class: "row" }, Oy = ["href"], ky = ["href"], Ay = { key: 2 }, jy = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
bs(/* @__PURE__ */ cl({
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
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ P(location.hash), i = q(() => {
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
			ask: Ff,
			wiki: pp,
			books: em,
			ecg: Am,
			network: ch,
			admin: yg,
			"admin-eval": nv,
			profile: Sv,
			history: ty,
			eval: Nm
		};
		function o(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let s = q(() => i.value.page === "login"), c = q(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), l = q(() => c.value[1].find(([e]) => e === i.value.page)[1]), u = /* @__PURE__ */ P(!1), d = window.matchMedia("(max-width: 860px)"), f = /* @__PURE__ */ P(d.matches), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(!1);
		function h() {
			f.value = d.matches, m.value = !1;
		}
		let g = /* @__PURE__ */ P(localStorage.getItem("heartqa.motion") === "off");
		Hn(g, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let _ = /* @__PURE__ */ P(localStorage.getItem("heartqa.theme") === "night");
		Hn(_, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let v = /* @__PURE__ */ P(!1), y = /* @__PURE__ */ P(""), b = /* @__PURE__ */ P(), x = /* @__PURE__ */ F(null), S = /* @__PURE__ */ P(""), C = /* @__PURE__ */ P(!1), w = 0;
		async function T(e) {
			let t = ++w;
			if (x.value = null, S.value = "", C.value = !e, b.value.open || b.value.showModal(), e) try {
				let n = await $("/api/evidence/" + encodeURIComponent(e));
				t === w && b.value?.open && (x.value = n);
			} catch (e) {
				t === w && (S.value = e.message);
			}
		}
		function ee(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && T(t);
		}
		async function te() {
			y.value = "";
			try {
				await sl(), v.value = !0;
			} catch (e) {
				y.value = e.message;
			}
		}
		function ne() {
			m.value = !1, b.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), v.value && sl().catch(Wc);
		}
		function E(e) {
			e.key === "Escape" && (m.value = !1);
		}
		return Hn(l, (e) => document.title = e + " · 心知", { immediate: !0 }), Cr(() => {
			window.addEventListener("hashchange", ne), window.addEventListener("keydown", E), d.addEventListener("change", h), Zc().catch(Wc).finally(() => {
				u.value = !0, te();
			});
		}), Dr(() => {
			window.removeEventListener("hashchange", ne), window.removeEventListener("keydown", E), d.removeEventListener("change", h);
		}), (e, d) => u.value ? s.value ? (B(), H(Fl, {
			key: 1,
			quiet: g.value,
			dark: _.value,
			onTheme: d[0] ||= (e) => _.value = !_.value
		}, null, 8, ["quiet", "dark"])) : (B(), V("div", {
			key: 2,
			class: A(["shell", {
				collapsed: p.value && !f.value,
				drawer: m.value
			}]),
			onClick: ee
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
				}, [W(fl), d[11] ||= U("span", null, [G("心知 "), U("em", null, "HeartQA")], -1)], 8, iy),
				U("nav", ay, [(B(!0), V(z, null, R(t.value, ([e, t]) => (B(), V("section", { key: e }, [U("h3", null, j(e), 1), (B(!0), V(z, null, R(t, ([e, t, n]) => (B(), V("a", {
					key: e,
					href: o(e),
					onClick: d[3] ||= (e) => m.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(B(), H(Pr(n), { size: 20 })), U("span", null, j(t), 1)], 8, oy))), 128))]))), 128))]),
				U("div", sy, [I(X).inventory ? (B(), V("section", cy, [U("h3", null, [W(I(Zs), { size: 16 }), d[12] ||= G("本地知识库", -1)]), (B(!0), V(z, null, R([
					["知识实体", I(X).inventory.entities],
					["图谱关系", I(X).inventory.relations],
					["证据段落", I(X).inventory.passages]
				], ([e, t]) => (B(), V("p", { key: e }, [U("span", null, j(e), 1), U("b", null, j(t.toLocaleString("en-US")), 1)]))), 128))])) : K("", !0), U("a", ly, [
					W(I(Rs), { size: 18 }),
					d[13] ||= U("span", null, "接口文档", -1),
					W(I(Is), { size: 15 })
				])])
			], 8, ry),
			U("div", uy, [
				U("header", dy, [
					U("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": f.value ? m.value : !p.value,
						onClick: d[4] ||= (e) => f.value ? m.value = !m.value : p.value = !p.value
					}, [W(I(hc), { size: 19 })], 8, fy),
					U("div", py, [
						U("span", null, j(c.value[0]), 1),
						W(I(qs), { size: 15 }),
						U("strong", null, j(l.value), 1)
					]),
					U("div", my, [
						U("a", {
							class: "account-link",
							href: o(I(Q) ? "profile" : "login"),
							title: I(Q)?.username || "登录 / 注册"
						}, [W(I(Lc), { size: 16 }), U("span", null, j(I(Q)?.nickname || "登录"), 1)], 8, hy),
						U("span", { class: A(["online", { offline: I(X).neo4j !== "ready" }]) }, [d[14] ||= U("i", null, null, -1), G(j(I(X).neo4j === "ready" ? "图谱在线" : v.value ? "文档模式" : "连接中"), 1)], 2),
						U("button", {
							class: "plain",
							onClick: d[5] ||= (e) => _.value = !_.value,
							"aria-label": _.value ? "浅色模式" : "深色模式",
							title: _.value ? "浅色模式" : "深色模式"
						}, [(B(), H(Pr(_.value ? I(Nc) : I(mc)), { size: 19 }))], 8, gy),
						U("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: d[6] ||= (e) => T()
						}, [W(I(Ys), { size: 20 })])
					])
				]),
				U("main", _y, [!v.value && y.value ? (B(), V("section", vy, [U("p", null, j(y.value), 1), U("button", { onClick: te }, "重新连接")])) : v.value ? K("", !0) : (B(), V("div", yy, [W(I(Ps), { class: "breath" }), d[15] ||= G(" 正在连接本地知识库…", -1)])), W(ro, {
					name: "page",
					mode: "out-in"
				}, {
					default: In(() => [v.value ? (B(), H(Pr(a[i.value.page]), {
						key: I(n) || r.value,
						route: i.value
					}, null, 8, ["route"])) : K("", !0)]),
					_: 1
				})]),
				U("footer", by, [
					W(I(Dc), { size: 15 }),
					d[16] ||= G("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					d[17] ||= U("a", {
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
				onClose: d[9] ||= (e) => /* @__PURE__ */ Zt(w) ? w.value++ : w++,
				onClick: d[10] ||= gs((e) => b.value.close(), ["self"])
			}, [U("div", xy, [U("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: d[7] ||= (e) => b.value.close()
			}, [W(I(zc), { size: 20 })]), C.value ? (B(), V(z, { key: 0 }, [
				d[19] ||= U("h2", null, "使用心知", -1),
				U("label", null, [L(U("input", {
					type: "checkbox",
					"onUpdate:modelValue": d[8] ||= (e) => g.value = e
				}, null, 512), [[rs, g.value]]), d[18] ||= G(" 减少动画效果", -1)]),
				d[20] ||= U("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				d[21] ||= U("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				d[22] ||= U("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				U("p", Sy, " 本机已发布 " + j(I(X).published_sources) + " 条来源记录，包含 " + j(I(X).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : x.value ? (B(), V(z, { key: 1 }, [
				U("span", Cy, j(x.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				U("h2", null, j(x.value.title), 1),
				U("p", wy, j(x.value.publisher) + " / " + j(x.value.section), 1),
				d[25] ||= U("h3", { class: "line" }, "知识摘要", -1),
				U("p", null, j(x.value.summary), 1),
				d[26] ||= U("h3", null, "原文短摘", -1),
				U("blockquote", null, j(x.value.excerpt), 1),
				x.value.source.startsWith("hpo_") ? (B(), V("p", Ty, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : K("", !0),
				U("p", Ey, [
					G(" 资料版本 v" + j(x.value.version) + " · 第 " + j(x.value.id.split(".").pop()) + " 段", 1),
					d[23] ||= U("br", null, null, -1),
					G("版本编号　" + j(x.value.revision), 1)
				]),
				U("div", Dy, [x.value.reading_url ? (B(), V("a", {
					key: 0,
					class: "btn",
					href: x.value.reading_url
				}, "对照教材原段", 8, Oy)) : K("", !0), U("a", {
					class: "primary btn",
					target: "_blank",
					rel: "noreferrer",
					href: x.value.url
				}, [d[24] ||= G("访问来源网站 ", -1), W(I($s), { size: 15 })], 8, ky)])
			], 64)) : (B(), V("p", Ay, j(S.value || "正在回读当前发布版本…"), 1))])], 544),
			W(ro, { name: "page" }, {
				default: In(() => [I(Vc) ? (B(), V("div", jy, j(I(Vc)), 1)) : K("", !0)]),
				_: 1
			})
		], 2)) : (B(), V("div", ny, "正在连接心知…"));
	}
}, [["__scopeId", "data-v-f3a9485b"]])).mount("#app");
