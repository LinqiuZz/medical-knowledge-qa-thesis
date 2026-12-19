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
}, ee = /-\w/g, O = /* @__PURE__ */ D((e) => e.replace(ee, (e) => e.slice(1).toUpperCase())), k = /\B([A-Z])/g, A = /* @__PURE__ */ D((e) => e.replace(k, "-$1").toLowerCase()), j = /* @__PURE__ */ D((e) => e.charAt(0).toUpperCase() + e.slice(1)), te = /* @__PURE__ */ D((e) => e ? `on${j(e)}` : ""), ne = (e, t) => !Object.is(e, t), re = (e, ...t) => {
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
function M(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = M(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var me = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function he(e) {
	return !!e || e === "";
}
function ge(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = be(e[i], t[i], n);
	return r;
}
function _e(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && be(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function ve(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? _e(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !be(e[r], t[r], n)) return !1;
	}
	return Se(e) === Se(t);
}
function ye(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function be(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? ye(e, t, n, ge) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : ye(e, t, n, ve) : String(e) === String(t))));
}
function xe(e, t) {
	return e.findIndex((e) => be(e, t));
}
function Se(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var Ce = (e) => !!(e && e.__v_isRef === !0), N = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? Ce(e) ? N(e.value) : JSON.stringify(e, we, 2) : String(e), we = (e, t) => Ce(t) ? we(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Te(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Te(e)) } : _(t) ? Te(t) : v(t) && !d(t) && !C(t) ? String(t) : t, Te = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, Ee, De = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Ee && (Ee.active ? (this.parent = Ee, this.index = (Ee.scopes || (Ee.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Ee;
			try {
				return Ee = this, e();
			} finally {
				Ee = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Ee, Ee = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Ee === this) Ee = this.prevScope;
			else {
				let e = Ee;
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
function Oe() {
	return Ee;
}
var P, ke = /* @__PURE__ */ new WeakSet(), Ae = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ee && (Ee.active ? Ee.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, ke.has(this) && (ke.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pe(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, qe(this), Le(this);
		let e = P, t = Ue;
		P = this, Ue = !0;
		try {
			return this.fn();
		} finally {
			Re(this), P = e, Ue = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Ve(e);
			this.deps = this.depsTail = void 0, qe(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? ke.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		ze(this) && this.run();
	}
	get dirty() {
		return ze(this);
	}
}, je = 0, Me, Ne;
function Pe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ne, Ne = e) : (e.next = Me, Me = e);
}
function Fe() {
	je++;
}
function Ie() {
	if (--je > 0) return;
	if (Ne) {
		let e = Ne;
		for (Ne = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Me;) {
		let t = Me;
		for (Me = void 0; t;) {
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
function Le(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Re(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Ve(r), He(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function ze(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Be(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Be(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Je) || (e.globalVersion = Je, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ze(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = P, r = Ue;
	P = e, Ue = !0;
	try {
		Le(e);
		let n = e.fn(e._value);
		(t.version === 0 || ne(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		P = n, Ue = r, Re(e), e.flags &= -3;
	}
}
function Ve(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Ve(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function He(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Ue = !0, We = [];
function Ge() {
	We.push(Ue), Ue = !1;
}
function Ke() {
	let e = We.pop();
	Ue = e === void 0 || e;
}
function qe(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = P;
		P = void 0;
		try {
			t();
		} finally {
			P = e;
		}
	}
}
var Je = 0, Ye = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, Xe = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!P || !Ue || P === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== P) t = this.activeLink = new Ye(P, this), P.deps ? (t.prevDep = P.depsTail, P.depsTail.nextDep = t, P.depsTail = t) : P.deps = P.depsTail = t, Ze(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = P.depsTail, t.nextDep = void 0, P.depsTail.nextDep = t, P.depsTail = t, P.deps === t && (P.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Je++, this.notify(e);
	}
	notify(e) {
		Fe();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Ie();
		}
	}
};
function Ze(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Ze(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var Qe = /* @__PURE__ */ new WeakMap(), $e = /* @__PURE__ */ Symbol(""), et = /* @__PURE__ */ Symbol(""), tt = /* @__PURE__ */ Symbol("");
function nt(e, t, n) {
	if (Ue && P) {
		let t = Qe.get(e);
		t || Qe.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Xe()), r.map = t, r.key = n), r.track();
	}
}
function rt(e, t, n, r, i, a) {
	let o = Qe.get(e);
	if (!o) {
		Je++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Fe(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === tt || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(tt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get($e)), f(e) && s(o.get(et)));
				break;
			case "delete":
				i || (s(o.get($e)), f(e) && s(o.get(et)));
				break;
			case "set": f(e) && s(o.get($e));
		}
	}
	Ie();
}
function it(e) {
	let t = /* @__PURE__ */ F(e);
	return t === e || (nt(t, "iterate", tt), /* @__PURE__ */ Wt(e)) ? t : /* @__PURE__ */ Ut(e) ? /* @__PURE__ */ Ht(e) ? t.map((e) => Jt(qt(e))) : t.map(Jt) : t.map(qt);
}
function at(e) {
	return nt(e = /* @__PURE__ */ F(e), "iterate", tt), e;
}
function ot(e, t) {
	return /* @__PURE__ */ Ut(e) ? Jt(/* @__PURE__ */ Ht(e) ? qt(t) : t) : qt(t);
}
var st = {
	__proto__: null,
	[Symbol.iterator]() {
		return ct(this, Symbol.iterator, (e) => ot(this, e));
	},
	concat(...e) {
		return it(this).concat(...e.map((e) => d(e) ? it(e) : e));
	},
	entries() {
		return ct(this, "entries", (e) => (e[1] = ot(this, e[1]), e));
	},
	every(e, t) {
		return dt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return dt(this, "filter", e, t, (e) => e.map((e) => ot(this, e)), arguments);
	},
	find(e, t) {
		return dt(this, "find", e, t, (e) => ot(this, e), arguments);
	},
	findIndex(e, t) {
		return dt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return dt(this, "findLast", e, t, (e) => ot(this, e), arguments);
	},
	findLastIndex(e, t) {
		return dt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return dt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return pt(this, "includes", e);
	},
	indexOf(...e) {
		return pt(this, "indexOf", e);
	},
	join(e) {
		return it(this).join(e);
	},
	lastIndexOf(...e) {
		return pt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return dt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return mt(this, "pop");
	},
	push(...e) {
		return mt(this, "push", e);
	},
	reduce(e, ...t) {
		return ft(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return ft(this, "reduceRight", e, t);
	},
	shift() {
		return mt(this, "shift");
	},
	some(e, t) {
		return dt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return mt(this, "splice", e);
	},
	toReversed() {
		return it(this).toReversed();
	},
	toSorted(e) {
		return it(this).toSorted(e);
	},
	toSpliced(...e) {
		return it(this).toSpliced(...e);
	},
	unshift(...e) {
		return mt(this, "unshift", e);
	},
	values() {
		return ct(this, "values", (e) => ot(this, e));
	}
};
function ct(e, t, n) {
	let r = at(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Wt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => lt(a.next(), n), i !== ut[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => lt(a._next(), n);
	}
	return a;
}
function lt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var ut = Array.prototype;
function dt(e, t, n, r, i, a) {
	let o = at(e), s = o !== e && !/* @__PURE__ */ Wt(e), c = o[t];
	if (c !== ut[t]) {
		let t = c.apply(e, a);
		return s ? qt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, ot(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function ft(e, t, n, r) {
	let i = at(e), a = i !== e && !/* @__PURE__ */ Wt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = ot(e, t)), n.call(this, t, ot(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? ot(e, c) : c;
}
function pt(e, t, n) {
	let r = /* @__PURE__ */ F(e);
	nt(r, "iterate", tt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Gt(n[0]) ? (n[0] = /* @__PURE__ */ F(n[0]), r[t](...n)) : i;
}
function mt(e, t, n = []) {
	Ge(), Fe();
	let r = (/* @__PURE__ */ F(e))[t].apply(e, n);
	return Ie(), Ke(), r;
}
var ht = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), gt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function _t(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ F(this);
	return nt(t, "has", e), t.hasOwnProperty(e);
}
var vt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? It : Ft : i ? Pt : Nt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = st[t])) return e;
			if (t === "hasOwnProperty") return _t;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Yt(e) ? e : n);
		if ((_(t) ? gt.has(t) : ht(t)) || (r || nt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Yt(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Bt(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Bt(o) : /* @__PURE__ */ Rt(o) : o;
	}
}, yt = class extends vt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Ut(i);
			if (!/* @__PURE__ */ Wt(n) && !/* @__PURE__ */ Ut(n) && (i = /* @__PURE__ */ F(i), n = /* @__PURE__ */ F(n)), !a && /* @__PURE__ */ Yt(i) && !/* @__PURE__ */ Yt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Yt(e) ? e : r);
		return e === /* @__PURE__ */ F(r) && s && (o ? ne(n, i) && rt(e, "set", t, n, i) : rt(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && rt(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && gt.has(t) || nt(e, "has", t), n;
	}
	ownKeys(e) {
		return nt(e, "iterate", d(e) ? "length" : $e), Reflect.ownKeys(e);
	}
}, bt = class extends vt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, xt = /* @__PURE__ */ new yt(), St = /* @__PURE__ */ new bt(), Ct = /* @__PURE__ */ new yt(!0), wt = (e) => e, Tt = (e) => Reflect.getPrototypeOf(e);
function Et(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ F(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? wt : t ? Jt : qt;
		return !t && nt(a, "iterate", l ? et : $e), s(Object.create(u), { next() {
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
function Dt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Ot(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ F(r), a = /* @__PURE__ */ F(n);
			e || (ne(n, a) && nt(i, "get", n), nt(i, "get", a));
			let { has: o } = Tt(i), s = t ? wt : e ? Jt : qt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && nt(/* @__PURE__ */ F(t), "iterate", $e), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ F(n), i = /* @__PURE__ */ F(t);
			return e || (ne(t, i) && nt(r, "has", t), nt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ F(a), s = t ? wt : e ? Jt : qt;
			return !e && nt(o, "iterate", $e), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: Dt("add"),
		set: Dt("set"),
		delete: Dt("delete"),
		clear: Dt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ F(this), r = Tt(n), i = /* @__PURE__ */ F(e), a = !t && !/* @__PURE__ */ Wt(e) && !/* @__PURE__ */ Ut(e) ? i : e;
			return r.has.call(n, a) || ne(e, a) && r.has.call(n, e) || ne(i, a) && r.has.call(n, i) || (n.add(a), rt(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Wt(n) || /* @__PURE__ */ Ut(n) || (n = /* @__PURE__ */ F(n));
			let r = /* @__PURE__ */ F(this), { has: i, get: a } = Tt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ F(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? ne(n, s) && rt(r, "set", e, n, s) : rt(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ F(this), { has: n, get: r } = Tt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ F(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && rt(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ F(this), t = e.size !== 0, n = e.clear();
			return t && rt(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Et(r, e, t);
	}), n;
}
function kt(e, t) {
	let n = Ot(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var At = { get: /* @__PURE__ */ kt(!1, !1) }, jt = { get: /* @__PURE__ */ kt(!1, !0) }, Mt = { get: /* @__PURE__ */ kt(!0, !1) }, Nt = /* @__PURE__ */ new WeakMap(), Pt = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap(), It = /* @__PURE__ */ new WeakMap();
function Lt(e) {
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
function Rt(e) {
	return /* @__PURE__ */ Ut(e) ? e : Vt(e, !1, xt, At, Nt);
}
// @__NO_SIDE_EFFECTS__
function zt(e) {
	return Vt(e, !1, Ct, jt, Pt);
}
// @__NO_SIDE_EFFECTS__
function Bt(e) {
	return Vt(e, !0, St, Mt, Ft);
}
function Vt(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Lt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return /* @__PURE__ */ Ut(e) ? /* @__PURE__ */ Ht(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ F(t) : e;
}
function Kt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && ie(e, "__v_skip", !0), e;
}
var qt = (e) => v(e) ? /* @__PURE__ */ Rt(e) : e, Jt = (e) => v(e) ? /* @__PURE__ */ Bt(e) : e;
// @__NO_SIDE_EFFECTS__
function Yt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function I(e) {
	return Zt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Xt(e) {
	return Zt(e, !0);
}
function Zt(e, t) {
	return /* @__PURE__ */ Yt(e) ? e : new Qt(e, t);
}
var Qt = class {
	constructor(e, t) {
		this.dep = new Xe(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ F(e), this._value = t ? e : qt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Wt(e) || /* @__PURE__ */ Ut(e);
		e = n ? e : /* @__PURE__ */ F(e), ne(e, t) && (this._rawValue = e, this._value = n ? e : qt(e), this.dep.trigger());
	}
};
function L(e) {
	return /* @__PURE__ */ Yt(e) ? e.value : e;
}
var $t = {
	get: (e, t, n) => t === "__v_raw" ? e : L(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Yt(i) && !/* @__PURE__ */ Yt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function en(e) {
	return /* @__PURE__ */ Ht(e) ? e : new Proxy(e, $t);
}
var tn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new Xe(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Je - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && P !== this) return Pe(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Be(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function nn(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new tn(r, i, n);
}
var rn = {}, an = /* @__PURE__ */ new WeakMap(), on = void 0;
function sn(e, t = !1, n = on) {
	if (n) {
		let t = an.get(n);
		t || an.set(n, t = []), t.push(e);
	}
}
function cn(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ Wt(e) || o === !1 || o === 0 ? ln(e, 1) : ln(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ Yt(e) ? (g = () => e.value, y = /* @__PURE__ */ Wt(e)) : /* @__PURE__ */ Ht(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Ht(e) || /* @__PURE__ */ Wt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ Yt(e)) return e.value;
		if (/* @__PURE__ */ Ht(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Ge();
			try {
				_();
			} finally {
				Ke();
			}
		}
		let t = on;
		on = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			on = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? Infinity : o;
		g = () => ln(e(), t);
	}
	let x = Oe(), S = () => {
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
	let C = b ? Array(e.length).fill(rn) : rn, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => ne(e, C[t])) : ne(t, C))) {
					let e = on;
					Ge();
					try {
						_ && _(), on = m;
						let e = [
							t,
							C === rn ? void 0 : b && C[0] === rn ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						on = e, Ke();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Ae(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => sn(e, !1, m), _ = m.onStop = () => {
		let e = an.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			an.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function ln(e, t = Infinity, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Yt(e)) ln(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) ln(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		ln(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) ln(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && ln(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function un(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		fn(e, t, n);
	}
}
function dn(e, t, n, r) {
	if (h(e)) {
		let i = un(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			fn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(dn(e[a], t, n, r));
		return i;
	}
}
function fn(e, n, r, i = !0, a = !1) {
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
			Ge(), un(s, null, 10, [
				e,
				i,
				o
			]), Ke();
			return;
		}
	}
	pn(e, r, o, i, c);
}
function pn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var mn = [], hn = -1, gn = [], _n = null, vn = 0, yn = /* @__PURE__ */ Promise.resolve(), bn = null;
function xn(e) {
	let t = bn || yn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Sn(e) {
	let t = hn + 1, n = mn.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = mn[r], a = An(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Cn(e) {
	if (!(e.flags & 1)) {
		let t = An(e), n = mn[mn.length - 1];
		!n || !(e.flags & 2) && t >= An(n) ? mn.push(e) : mn.splice(Sn(t), 0, e), e.flags |= 1, wn();
	}
}
function wn() {
	bn ||= yn.then(jn);
}
function Tn(e) {
	if (!d(e)) _n && e.id === -1 ? _n.splice(vn + 1, 0, e) : e.flags & 1 || (gn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) gn.push(e[t]);
	wn();
}
function En(e, t, n, r = hn + 1) {
	for (; r < mn.length; r++) {
		let n = mn[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			mn.splice(r, 1), r = e ? r - 1 : hn, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Dn(e, t, n = 0) {
	if (gn.length) {
		let e = gn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < gn.length; i++) {
				let a = gn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? gn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => An(e) - An(t));
		if (gn.length = r, _n) {
			for (let e = 0; e < i.length; e++) _n.push(i[e]);
			return;
		}
		for (_n = i, vn = 0; vn < _n.length; vn++) {
			let e = _n[vn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		_n = null, vn = 0;
	}
}
var On = !1;
function kn(e, t) {
	if (On) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(gn);
	e(), On = !0;
	try {
		En(void 0, t), Dn(void 0, n, t);
	} finally {
		On = !1;
	}
}
var An = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function jn(e) {
	try {
		for (hn = 0; hn < mn.length; hn++) {
			let e = mn[hn];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), un(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; hn < mn.length; hn++) {
			let e = mn[hn];
			e && (e.flags &= -2);
		}
		hn = -1, mn.length = 0, Dn(e), bn = null, (mn.length || gn.length) && jn(e);
	}
}
var Mn = null, Nn = null;
function Pn(e) {
	let t = Mn;
	return Mn = e, Nn = e && e.type.__scopeId || null, t;
}
function Fn(e, t = Mn, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && ia(-1);
		let i = Pn(t), a = ea.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = ea.length; e > a; e--) na();
			Pn(i), r._d && ia(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function R(e, n) {
	if (Mn === null) return e;
	let r = Ra(Mn), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && ln(o), i.push({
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
function In(e, t, n, r) {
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
		u && (Ge(), dn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ke());
	}
}
function Ln(e, t) {
	if (Ca) {
		let n = Ca.provides, r = Ca.parent && Ca.parent.provides;
		r === n && (n = Ca.provides = Object.create(r)), n[e] = t;
	}
}
function Rn(e, t, n = !1) {
	let r = wa();
	if (r || ai) {
		let i = ai ? ai._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var zn = /* @__PURE__ */ Symbol.for("v-scx"), Bn = () => Rn(zn);
function Vn(e, t, n) {
	return Hn(e, t, n);
}
function Hn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (Aa) {
		if (c === "sync") {
			let e = Bn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = Ca;
	u.call = (e, t, n) => dn(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, Li(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : Cn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = cn(e, n, u);
	return Aa && (f ? f.push(h) : d && h()), h;
}
function Un(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Wn(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = Da(this), s = Hn(i, a.bind(r), n);
	return o(), s;
}
function Wn(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Gn = /* @__PURE__ */ Symbol("_vte"), Kn = (e) => e.__isTeleport, qn = /* @__PURE__ */ Symbol("_leaveCb"), Jn = /* @__PURE__ */ Symbol("_enterCb");
function Yn() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Sr(() => {
		e.isMounted = !0;
	}), Tr(() => {
		e.isUnmounting = !0;
	}), e;
}
var Xn = [Function, Array], Zn = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: Xn,
	onEnter: Xn,
	onAfterEnter: Xn,
	onEnterCancelled: Xn,
	onBeforeLeave: Xn,
	onLeave: Xn,
	onAfterLeave: Xn,
	onLeaveCancelled: Xn,
	onBeforeAppear: Xn,
	onAppear: Xn,
	onAfterAppear: Xn,
	onAppearCancelled: Xn
}, Qn = {
	name: "BaseTransition",
	props: Zn,
	setup(e, { slots: t }) {
		let n = wa(), r = Yn();
		return () => {
			let i = t.default && or(t.default(), !0), a = i && i.length ? $n(i) : n.subTree ? q() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ F(e), { mode: s } = o;
			if (r.isLeaving) return rr(a);
			let c = ir(a);
			if (!c) return rr(a);
			let l = nr(c, o, r, n);
			c.type !== Qi && ar(c, l);
			let u = n.subTree && ir(n.subTree);
			if (u && u.type !== Qi && !sa(u, c) && sr(n.subTree)) {
				let e = nr(u, o, r, n);
				if (ar(u, e), s === "out-in" && c.type !== Qi) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, Cn(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, rr(a);
				s === "in-out" && c.type !== Qi ? e.delayLeave = (e, t, n) => {
					let i = tr(r, u);
					i[String(u.key)] = u, e[qn] = () => {
						t(), e[qn] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function $n(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Qi) {
			t = n;
			break;
		}
	}
	return t;
}
var er = Qn;
function tr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function nr(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = tr(n, e), S = (e, t) => {
		e && dn(e, r, 9, t);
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
			t[qn] && t[qn](!0);
			let a = x[b];
			if (a && sa(e, a)) {
				let e = a.el[qn];
				if (!e) {
					let t = sr(a);
					e = t && t.el[qn];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[qn]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[Jn] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[Jn] = void 0);
			};
			let s = e[Jn].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Jn] && t[Jn](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[qn] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[qn] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[qn].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let i = nr(e, t, n, r);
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
function rr(e) {
	if (mr(e)) return e = fa(e), e.children = null, e;
}
function ir(e) {
	if (!mr(e)) return Kn(e.type) && e.children ? $n(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function ar(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		ar(Kn(n.type) && ir(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && ar(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === B && d(e.children)) {
		let n = fi(e.children, !1);
		n && ar(n, t);
	}
}
function or(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === B ? (o.patchFlag & 128 && i++, r = r.concat(or(o.children, t, s))) : (t || o.type !== Qi) && r.push(s == null ? o : fa(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function sr(e) {
	if (e.component) return sr(e.component.subTree);
	if (e.type === B) {
		let t = d(e.children) && fi(e.children, !1);
		return t ? sr(t) : void 0;
	}
	if (e.type !== Qi) return e;
}
function cr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function lr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var ur = /* @__PURE__ */ new WeakMap();
function dr(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => dr(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (pr(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && dr(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? Ra(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ F(v), b = v === t ? i : (e) => !lr(_, e) && u(y, e), x = (e, t) => !(t && lr(_, t));
	if (m != null && m !== p) {
		if (fr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ Yt(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) un(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ Yt(p);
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
					i(), ur.delete(e);
				};
				t.id = -1, ur.set(e, t), Li(t, r);
			} else fr(e), i();
		}
	}
}
function fr(e) {
	let t = ur.get(e);
	t && (t.flags |= 8, ur.delete(e));
}
ce().requestIdleCallback, ce().cancelIdleCallback;
var pr = (e) => !!e.type.__asyncLoader, mr = (e) => e.type.__isKeepAlive;
function hr(e, t) {
	_r(e, "a", t);
}
function gr(e, t) {
	_r(e, "da", t);
}
function _r(e, t, n = Ca) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (yr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) mr(e.parent.vnode) && vr(r, t, n, e), e = e.parent;
	}
}
function vr(e, t, n, r) {
	let i = yr(t, e, r, !0), a = yr("um", () => c(r[t], i), n);
	a.flags = 16;
}
function yr(e, t, n = Ca, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ge();
			let i = Da(n), a = dn(t, n, e, r);
			return i(), Ke(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var br = (e) => (t, n = Ca) => {
	Aa && e !== "sp" || yr(e, (...e) => t(...e), n);
}, xr = br("bm"), Sr = br("m"), Cr = br("bu"), wr = br("u"), Tr = br("bum"), Er = br("um"), Dr = br("sp"), Or = br("rtg"), kr = br("rtc");
function Ar(e, t = Ca) {
	yr("ec", e, t);
}
var jr = "components", Mr = /* @__PURE__ */ Symbol.for("v-ndc");
function Nr(e) {
	return g(e) ? Pr(jr, e, !1) || e : e || Mr;
}
function Pr(e, t, n = !0, r = !1) {
	let i = Mn || Ca;
	if (i) {
		let n = i.type;
		if (e === jr) {
			let e = za(n, !1);
			if (e && (e === t || e === O(t) || e === j(O(t)))) return n;
		}
		let a = Fr(i[e] || n[e], t) || Fr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Fr(e, t) {
	return e && (e[t] || e[O(t)] || e[j(O(t))]);
}
function z(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Ht(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Wt(e), s = /* @__PURE__ */ Ut(e), e = at(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Jt(qt(e[n])) : qt(e[n]) : e[n], n, void 0, a && a[n]);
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
var Ir = (e) => e ? ka(e) ? Ra(e) : Ir(e.parent) : null, Lr = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Ir(e.parent),
	$root: (e) => Ir(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => Kr(e),
	$forceUpdate: (e) => e.f ||= () => {
		Cn(e.update);
	},
	$nextTick: (e) => e.n ||= xn.bind(e.proxy),
	$watch: (e) => Un.bind(e)
}), Rr = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), zr = {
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
			else if (Rr(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Vr && (s[n] = 0);
		}
		let d = Lr[n], f, p;
		if (d) return n === "$attrs" && nt(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return Rr(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || Rr(n, c) || u(o, c) || u(i, c) || u(Lr, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Br(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Vr = !0;
function Hr(e) {
	let t = Kr(e), n = e.proxy, i = e.ctx;
	Vr = !1, t.beforeCreate && Wr(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: T, renderTracked: E, renderTriggered: D, errorCaptured: ee, serverPrefetch: O, expose: k, inheritAttrs: A, components: j, directives: te, filters: ne } = t;
	if (u && Ur(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Rt(t));
	}
	if (Vr = !0, o) for (let e in o) {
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
	if (c) for (let e in c) Gr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			Ln(t, e[t]);
		});
	}
	f && Wr(f, e, "c");
	function re(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (re(xr, p), re(Sr, m), re(Cr, g), re(wr, _), re(hr, y), re(gr, b), re(Ar, ee), re(kr, E), re(Or, D), re(Tr, S), re(Er, w), re(Dr, O), d(k)) {
		if (k.length) {
			let t = e.exposed ||= {};
			k.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === r && (e.render = T), A != null && (e.inheritAttrs = A), j && (e.components = j), te && (e.directives = te), O && cr(e);
}
function Ur(e, t, n = r) {
	d(e) && (e = Zr(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? Rn(r.from || n, r.default, !0) : Rn(r.from || n) : Rn(r), /* @__PURE__ */ Yt(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Wr(e, t, n) {
	dn(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Gr(e, t, n, r) {
	let i = r.includes(".") ? Wn(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && Vn(i, n);
	} else if (h(e)) Vn(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => Gr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && Vn(i, r, e);
		}
	}
}
function Kr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => qr(c, e, o, !0)), qr(c, t, o)), v(t) && a.set(t, c), c;
}
function qr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && qr(e, a, n, !0), i && i.forEach((t) => qr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Jr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Jr = {
	data: Yr,
	props: ei,
	emits: ei,
	methods: $r,
	computed: $r,
	beforeCreate: Qr,
	created: Qr,
	beforeMount: Qr,
	mounted: Qr,
	beforeUpdate: Qr,
	updated: Qr,
	beforeDestroy: Qr,
	beforeUnmount: Qr,
	destroyed: Qr,
	unmounted: Qr,
	activated: Qr,
	deactivated: Qr,
	errorCaptured: Qr,
	serverPrefetch: Qr,
	components: $r,
	directives: $r,
	watch: ti,
	provide: Yr,
	inject: Xr
};
function Yr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Xr(e, t) {
	return $r(Zr(e), Zr(t));
}
function Zr(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Qr(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function $r(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ei(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), Br(e), Br(t ?? {})) : t;
}
function ti(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Qr(e[r], t[r]);
	return n;
}
function ni() {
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
var ri = 0;
function ii(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = ni(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: ri++,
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
				c && (dn(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = ai;
				ai = l;
				try {
					return e();
				} finally {
					ai = t;
				}
			}
		};
		return l;
	};
}
var ai = null, oi = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${O(t)}Modifiers`] || e[`${A(t)}Modifiers`];
function si(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && oi(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ae)));
	let c, l = i[c = te(n)] || i[c = te(O(n))];
	!l && o && (l = i[c = te(A(n))]), l && dn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, dn(u, e, 6, a);
	}
}
var ci = /* @__PURE__ */ new WeakMap();
function li(e, t, n = !1) {
	let r = n ? ci : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = li(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function ui(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, A(t)) || u(e, t));
}
function di(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Pn(e), v, y;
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
			}) : e(f, null)), y = t.props ? c : pi(c);
		}
	} catch (t) {
		ea.length = 0, fn(t, e, 1), v = G(Qi);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = mi(y, a)), b = fa(b, y, !1, !0));
	}
	return n.dirs && (b = fa(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && ar(Kn(b.type) && ir(b) || b, n.transition), v = b, Pn(_), v;
}
function fi(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (oa(r)) {
			if (r.type !== Qi || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var pi = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, mi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function hi(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? gi(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (_i(o, r, n) && !ui(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || gi(r, o, l) : !!o;
	return !1;
}
function gi(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || _i(t, e, a) && !ui(n, a)) return !0;
	}
	return !1;
}
function _i(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !be(r, i) : r !== i;
}
function vi({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var yi = {}, bi = () => Object.create(yi), xi = (e) => Object.getPrototypeOf(e) === yi;
function Si(e, t, n, r = !1) {
	let i = {}, a = bi();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), wi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ zt(i) : e.type.props ? i : a, e.attrs = a;
}
function Ci(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ F(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ui(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = O(o);
						i[t] = Ti(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		wi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = A(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Ti(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && rt(e.attrs, "set", "");
}
function wi(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (T(t)) continue;
		let l = n[t], d;
		a && u(a, d = O(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : ui(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ F(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = Ti(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function Ti(e, t, n, r, i, a) {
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
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === A(n)) && (r = !0));
	}
	return r;
}
var Ei = /* @__PURE__ */ new WeakMap();
function Di(e, r, i = !1) {
	let a = i ? Ei : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = Di(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = O(c[e]);
		Oi(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = O(e);
		if (Oi(t)) {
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
function Oi(e) {
	return e[0] !== "$" && !T(e);
}
var ki = (e) => e === "_" || e === "_ctx" || e === "$stable", Ai = (e) => d(e) ? e.map(ma) : [ma(e)], ji = (e, t, n) => {
	if (t._n) return t;
	let r = Fn((...e) => Ai(t(...e)), n);
	return r._c = !1, r;
}, Mi = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (ki(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = ji(n, i, r);
		else if (i != null) {
			let e = Ai(i);
			t[n] = () => e;
		}
	}
}, Ni = (e, t) => {
	let n = Ai(t);
	e.slots.default = () => n;
}, Pi = (e, t, n) => {
	for (let r in t) (n || !ki(r)) && (e[r] = t[r]);
}, Fi = (e, t, n) => {
	let r = e.slots = bi();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Pi(r, t, n), n && ie(r, "_", e, !0)) : Mi(t, r);
	} else t && Ni(e, t);
}, Ii = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Pi(a, n, r) : (o = !n.$stable, Mi(n, a)), s = n;
	} else n && (Ni(e, n), s = { default: 1 });
	if (o) for (let e in a) !ki(e) && s[e] == null && delete a[e];
}, Li = Xi;
function Ri(e) {
	return zi(e);
}
function zi(e, i) {
	let a = ce();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !sa(e, t) && (i = ge(e), fe(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case Zi:
				y(e, t, r, i);
				break;
			case Qi:
				b(e, t, r, i);
				break;
			case $i:
				e ?? x(t, r, i, s);
				break;
			case B:
				j(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? te(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, ve);
		}
		d != null && a ? dr(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && dr(e.ref, null, o, e, !0);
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
				n && n._beginPatch(), O(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, E = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && ee(e.children, d, null, r, i, Bi(e, a), s, u), _ && In(e, null, r, "created"), D(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !T(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && va(f, r, e);
		}
		_ && In(e, null, r, "beforeMount");
		let v = Hi(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Yi] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && Li(() => {
			try {
				f && va(f, r, e), v && g.enter(d), _ && In(e, null, r, "mounted");
			} finally {}
		}, i);
	}, D = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Ji(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				D(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, ee = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? ha(e[l]) : ma(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Vi(r, !1), (g = h.onVnodeBeforeUpdate) && va(g, r, n, e), f && In(n, e, r, "beforeUpdate"), r && Vi(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? k(e.dynamicChildren, d, l, r, i, Bi(n, a), o) : s || se(e, n, l, null, r, i, Bi(n, a), o, !1), u > 0) {
			if (u & 16) A(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && A(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && Li(() => {
			g && va(g, r, n, e), f && In(n, e, r, "updated");
		}, i);
	}, k = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || qi(c), d = u && (c.type === B || !sa(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, A = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !T(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (T(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, j = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), ee(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (k(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Ui(e, t, !0)) : se(e, t, n, f, i, a, s, c, l);
	}, te = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ne(t, n, r, i, a, o, c) : ie(e, t, c);
	}, ne = (e, t, n, r, i, a, o) => {
		let s = e.component = Sa(e, r, i);
		if (mr(e) && (s.ctx.renderer = ve), ja(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ae, o, a), !e.el) {
				let r = s.subTree = G(Qi);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ae(s, e, t, n, i, a, o);
	}, ie = (e, t, n) => {
		let r = t.component = e.component;
		if (hi(e, t, n)) {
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
					let n = Gi(e);
					if (n) {
						t && (t.el = c.el, oe(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? Li(t, i) : l());
							};
							t.flags = 48, Li(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Vi(e, !1), t ? (t.el = c.el, oe(e, t, o)) : t = c, n && re(n), (d = t.props && t.props.onVnodeBeforeUpdate) && va(d, s, t, c), Vi(e, !0);
				let f = di(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || qi(p)), ge(p), e, i, a), t.el = f.el, u === null && vi(e, f.el), r && Li(r, i), (d = t.props && t.props.onVnodeUpdated) && Li(() => va(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = pr(t);
				if (Vi(e, !1), l && re(l), !m && (o = c && c.onVnodeBeforeMount) && va(o, d, t), Vi(e, !0), s && be) {
					let t = () => {
						e.subTree = di(e), be(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = di(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && Li(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					Li(() => va(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && pr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && Li(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Ae(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Cn(u), Vi(e, !0), l();
	}, oe = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Ci(e, t.props, r, n), Ii(e, t.children, n), Ge(), En(e), Ke();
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
		m & 8 ? (u & 16 && he(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? ue(l, d, n, r, i, a, o, s, c) : he(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && ee(d, n, r, i, a, o, s, c));
	}, le = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? ha(t[p]) : ma(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? he(e, a, o, !0, !1, f) : ee(t, r, i, a, o, s, c, l, f);
	}, ue = (e, t, r, i, a, o, s, c, l) => {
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
		} else if (u > p) for (; u <= f;) fe(e[u], a, o, !0), u++;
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
					fe(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && sa(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? fe(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Wi(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || qi(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? de(n, r, p, 2) : _--);
			}
		}
	}, de = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) de(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, ve);
		else if (c === B) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) de(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === $i) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[qn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), Li(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[qn];
					a._isLeaving && a[qn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, fe = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ge(), dr(s, null, n, e, !0), Ke()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !pr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && va(_, t, e), u & 6) me(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && In(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ve, r) : l && !l.hasOnce && (a !== B || d > 0 && d & 64) ? he(l, t, n, !1, !0) : (a === B && d & 384 || !i && u & 16) && he(c, t, n), r && pe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && Li(() => {
			_ && va(_, t, e), h && In(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, pe = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === B;
		if (a && !i) {
			M(n, r);
			return;
		}
		if (t === $i) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? sr(e) : e, c = () => {
			a ? m(n) && M(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, M = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, me = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ki(c), Ki(l), r && re(r), i.stop(), a ? (a.flags |= 8, fe(o, e, t, n)) : o && (o.transition = e.vnode.transition, fe(o, e, t, n)), s && Li(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, Li(u, t);
	}, he = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) fe(e[o], t, n, r, i);
	}, ge = (e) => {
		if (e.shapeFlag & 6) return ge(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Gn];
		return n ? h(n) : t;
	}, _e = (e, t, n) => {
		kn(() => {
			e == null ? t._vnode && fe(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : xa());
	}, ve = {
		p: v,
		um: fe,
		m: de,
		r: pe,
		mt: ne,
		mc: ee,
		pc: se,
		pbc: k,
		n: ge,
		o: e
	}, ye, be;
	return i && ([ye, be] = i(ve)), {
		render: _e,
		hydrate: ye,
		createApp: ii(_e, ye)
	};
}
function Bi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Vi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Hi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ui(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = ha(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Ui(t, a)), a.type === Zi && (a.patchFlag === -1 && (a = i[e] = ha(a)), a.el = t.el), a.type === Qi && !a.el && (a.el = t.el);
	}
}
function Wi(e) {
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
function Gi(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Gi(t);
}
function Ki(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function qi(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return qi(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? qi(n.activeBranch) : null;
}
var Ji = (e) => e.__isSuspense, Yi = /* @__PURE__ */ Symbol("_deferredEnter");
function Xi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : Tn(e);
}
var B = /* @__PURE__ */ Symbol.for("v-fgt"), Zi = /* @__PURE__ */ Symbol.for("v-txt"), Qi = /* @__PURE__ */ Symbol.for("v-cmt"), $i = /* @__PURE__ */ Symbol.for("v-stc"), ea = [], ta = null;
function V(e = !1) {
	ea.push(ta = e ? null : []);
}
function na() {
	ea.pop(), ta = ea[ea.length - 1] || null;
}
var ra = 1;
function ia(e, t = !1) {
	ra += e, e < 0 && ta && t && (ta.hasOnce = !0);
}
function aa(e) {
	return e.dynamicChildren = ra > 0 ? ta || n : null, na(), ra > 0 && ta && ta.push(e), e;
}
function H(e, t, n, r, i, a) {
	return aa(W(e, t, n, r, i, a, !0));
}
function U(e, t, n, r, i) {
	return aa(G(e, t, n, r, i, !0));
}
function oa(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function sa(e, t) {
	return e.type === t.type && e.key === t.key;
}
var ca = ({ key: e }) => e ?? null, la = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ Yt(e) || h(e) ? {
	i: Mn,
	r: e,
	k: t,
	f: !!n
} : e);
function W(e, t = null, n = null, r = 0, i = null, a = e === B ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ca(t),
		ref: t && la(t),
		scopeId: Nn,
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
		ctx: Mn
	};
	return s ? (ga(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), ra > 0 && !o && ta && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && ta.push(c), c;
}
var G = ua;
function ua(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Mr || (e = Qi), oa(e)) {
		let r = fa(e, t, !0);
		return n && ga(r, n), ra > 0 && !a && ta && (r.shapeFlag & 6 ? ta[ta.indexOf(e)] = r : ta.push(r)), r.patchFlag = -2, r;
	}
	if (Ba(e) && (e = e.__vccOpts), t) {
		t = da(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = M(e)), v(n) && (/* @__PURE__ */ Gt(n) && !d(n) && (n = s({}, n)), t.style = le(n));
	}
	let o = g(e) ? 1 : Ji(e) ? 128 : Kn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return W(e, t, n, r, i, o, a, !0);
}
function da(e) {
	return e ? /* @__PURE__ */ Gt(e) ? s({}, e) : xi(e) ? s({}, e[Fa] || e) : e : null;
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
		patchFlag: t && e.type !== B ? o === -1 ? 16 : o | 16 : o,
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
	return c && r && ar(u, c.clone(u)), u;
}
function K(e = " ", t = 0) {
	return G(Zi, null, e, t);
}
function pa(e, t) {
	let n = G($i, null, e);
	return n.staticCount = t, n;
}
function q(e = "", t = !1) {
	return t ? (V(), U(Qi, null, e)) : G(Qi, null, e);
}
function ma(e) {
	return e == null || typeof e == "boolean" ? G(Qi) : d(e) ? G(B, null, e.slice()) : oa(e) ? ha(e) : G(Zi, null, String(e));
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
			!r && !xi(t) ? t._ctx = Mn : r === 3 && Mn && (Mn.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			ga(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: Mn
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [K(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function _a(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = M([t.class, r.class]));
		else if (e === "style") t.style = le([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function va(e, t, n, r = null) {
	dn(e, t, 7, [n, r]);
}
var ya = /* @__PURE__ */ ni(), ba = 0;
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
		scope: new De(!0),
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
		propsOptions: Di(i, a),
		emitsOptions: li(i, a),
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
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = si.bind(null, o), e.ce && e.ce(o), o;
}
var Ca = null, wa = () => Ca || Mn, Ta, Ea;
{
	let e = ce(), t = (t, n) => {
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
	Si(e, r, a, t), Fi(e, i, n || t);
	let o = a ? Ma(e, t) : void 0;
	return t && Ea(!1), o;
}
function Ma(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, zr);
	let { setup: r } = n;
	if (r) {
		Ge();
		let n = e.setupContext = r.length > 1 ? La(e) : null, i = Da(e), a = un(r, e, 0, [e.props, n]), o = y(a);
		if (Ke(), i(), (o || e.sp) && !pr(e) && cr(e), o) {
			if (a.then(Oa, Oa), t) return a.then((n) => {
				Ea(!0);
				try {
					Na(e, n, t);
				} finally {
					Ea(!1);
				}
			}).catch((t) => {
				fn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Na(e, a, t);
	} else Pa(e, t);
}
function Na(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = en(t)), Pa(e, n);
}
function Pa(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = Da(e);
		Ge();
		try {
			Hr(e);
		} finally {
			Ke(), t();
		}
	}
}
var Fa = /* @__PURE__ */ Symbol(), Ia = { get(e, t) {
	return nt(e, "get", ""), t === Fa ? e : e[t];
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
	return e.exposed ? e.exposeProxy ||= new Proxy(en(Kt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Lr) return Lr[n](e);
		},
		has(e, t) {
			return t in e || t in Lr;
		}
	}) : e.proxy;
}
function za(e, t = !0) {
	return h(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Ba(e) {
	return h(e) && "__vccOpts" in e;
}
var J = (e, t) => /* @__PURE__ */ nn(e, t, Aa);
function Va(e, t, n) {
	try {
		ia(-1);
		let r = arguments.length;
		return r === 2 ? v(t) && !d(t) ? oa(t) ? G(e, null, [t]) : G(e, t) : G(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && oa(n) && (n = [n]), G(e, t, n));
	} finally {
		ia(1);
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
}, to = /* @__PURE__ */ s({}, Zn, eo), no = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = to, e))((e, { slots: t }) => Va(er, ao(e), t)), ro = (e, t = []) => {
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
	}, ee = (e) => (t, n) => {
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
		onEnter: ee(!1),
		onAppear: ee(!0),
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
	return oe(e);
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
		Eo.test(n) ? e.setProperty(A(r), n.replace(Eo, ""), "important") : e[r] = n;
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
	let r = O(t);
	if (r !== "filter" && r in e) return ko[t] = r;
	r = j(r);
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
function No(e, t, n, r, i, a = me(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Mo, t.slice(6, t.length)) : e.setAttributeNS(Mo, t, n) : n == null || a && !he(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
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
		r === "boolean" ? n = he(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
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
	return [e[2] === ":" ? e.slice(3) : A(e.slice(2)), t];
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
				e && dn(e, t, 5, a);
			}
		} else dn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Wo(), n;
}
var Ko = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, qo = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? vo(e, r, c) : t === "style" ? To(e, n, r) : a(t) ? o(t) || Ro(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Jo(e, t, r, c)) ? (Po(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || No(e, t, r, c, s, t !== "value")) : e._isVueCE && (Yo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Po(e, O(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), No(e, t, r, c));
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
	let r = O(t);
	return Array.isArray(n) ? n.some((e) => O(e) === r) : Object.keys(n).some((e) => O(e) === r);
}
var Xo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => re(t, e) : t;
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
	return t && (e = e.trim()), n && (e = ae(e)), e;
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
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ae(e.value) : e.value, c = t ?? "";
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
				let e = xe(t, n), a = e !== -1;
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
	if (d(t)) i = xe(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = be(t, ls(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var is = {
	created(e, { value: t }, n) {
		e.checked = be(t, n.props.value), e[$o] = Xo(n), Fo(e, "change", () => {
			e[$o](cs(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[$o] = Xo(r), t !== n && (e.checked = be(t, r.props.value));
	}
}, as = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Fo(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ae(cs(e)) : cs(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
			try {
				e[$o](i);
			} finally {
				xn(() => {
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
	if (!n || d(e)) return be(e, t);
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
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : xe(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ae(s));
			} else if (be(cs(o), t)) {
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
	return _s ||= Ri(gs);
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
	return Rn(ks, {});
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
}), pc = X({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), mc = X({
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
}), hc = X({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), gc = X({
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
}), _c = X({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), vc = X({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), yc = X({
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
}), bc = X({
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
}), xc = X({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Sc = X({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), Cc = X({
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
}), wc = X({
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
}), Tc = X({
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
}), Ec = X({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Dc = X({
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
}), Oc = X({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), kc = X({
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
}), Ac = X({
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
}), jc = X({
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
}), Mc = X({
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
}), Nc = X({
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
}), Pc = X({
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
}), Fc = X({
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
}), Ic = X({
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
}), Lc = X({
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
}), Rc = X({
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
function zc() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Bc(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Vc(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(zc());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(zc());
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
	if (Bc(e)) return !1;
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
		if (r?.aborted) throw zc();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || Bc(e)) throw zc();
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
		a = !0, r.cancel(zc()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), zc();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let { value: e, done: t } = await r.read();
			if (t) break;
			i.push(e);
		}
		if (a) throw zc();
		i.end();
	} catch (e) {
		throw a || Bc(e) ? zc() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function Jc() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(zc()), r = new AbortController(), e ? r.abort(zc()) : t.add(r);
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
				n++, r && r.abort(zc()), r = null;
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
				for (let e of t) e.abort(zc());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
var Yc = /* @__PURE__ */ Xt({}), Xc = /* @__PURE__ */ Xt([]), Zc = /* @__PURE__ */ I(""), Qc = J(() => new Map(Xc.value.map((e) => [e.id, e]))), Z = (e) => Qc.value.get(e)?.name || e, $c = (e) => {
	clearTimeout(tl), Zc.value = e, tl = setTimeout(() => Zc.value = "", 4700);
}, el = (e) => $c(e.message || String(e)), tl, nl = "guest", Q = /* @__PURE__ */ Xt(null), rl = /* @__PURE__ */ I(""), il = /* @__PURE__ */ Xt(null), al = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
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
		throw Bc(e) ? e : hl(e);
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
		throw Bc(e) ? e : hl(e);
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
		if (Bc(t) && e !== yl) return;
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
	return V(), H("svg", wl, [...t[0] ||= [pa("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#8b86ff\"></stop><stop offset=\"1\" stop-color=\"#4a44d8\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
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
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ I(!t.quiet && !n.matches && !sessionStorage.getItem(Jl)), i = /* @__PURE__ */ I(), a = /* @__PURE__ */ I(0), o = /* @__PURE__ */ I(!1), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ I("");
		function l() {
			s.value = !s.value, p.value = "", d.value = "", c.value = "", f.value = !1;
		}
		let u = /* @__PURE__ */ I(""), d = /* @__PURE__ */ I(""), f = /* @__PURE__ */ I(!1), p = /* @__PURE__ */ I(""), m = /* @__PURE__ */ I(!1), h = J(() => a.value < .41 ? "夜色里，急救车出发了。" : a.value < .8 ? "灯光在前方亮起。" : "抵达医院，接力继续。"), g = !1, _;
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
			}), r.value = !0, await xn(), y();
		}
		function x(e) {
			e.key === "Escape" && r.value && v();
		}
		function S(e) {
			e.matches && v();
		}
		Sr(() => {
			window.addEventListener("keydown", x), n.addEventListener("change", S), y();
		}), Er(() => {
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
		return (t, n) => (V(), H("div", { class: M(["entrance", { playing: r.value }]) }, [W("section", Dl, [
			r.value ? (V(), H("video", {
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
			}, null, 544)) : q("", !0),
			W("div", Ol, [
				G(El),
				n[13] ||= K("心知 ", -1),
				n[14] ||= W("span", null, "HeartQA", -1)
			]),
			r.value ? (V(), H("div", kl, [W("a", {
				href: "#ask",
				onClick: n[3] ||= (e) => v()
			}, "访客进入"), W("button", { onClick: n[4] ||= (e) => v() }, [n[15] ||= K("跳过短片 ", -1), G(L(Oc), { size: 16 })])])) : q("", !0),
			(V(), H("div", {
				class: "scene-copy",
				key: r.value ? h.value : "end"
			}, [W("div", Al, [G(L(Ns), { size: 21 }), K(N(r.value ? "急救途中" : "心电科普工作台"), 1)]), W("div", jl, N(r.value ? h.value : "守护，从读懂心跳开始。"), 1)])),
			r.value ? (V(), H("div", Ml, [W("span", { style: le({ transform: "scaleX(" + a.value + ")" }) }, null, 4)])) : o.value ? q("", !0) : (V(), H("button", {
				key: 3,
				class: "replay",
				type: "button",
				onClick: b,
				disabled: m.value
			}, [
				G(L(qs), { size: 21 }),
				n[16] ||= K(" 重播短片 ", -1),
				n[17] ||= W("small", null, "00:07", -1)
			], 8, Nl))
		]), r.value ? q("", !0) : (V(), H("main", Pl, [
			W("button", {
				class: "plain theme",
				onClick: n[5] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(V(), U(Nr(e.dark ? L(Mc) : L(pc)), { size: 20 }))], 8, Fl),
			W("div", Il, [
				W("div", Ll, [G(L(Ec), { size: 17 }), n[18] ||= K("心知学习空间", -1)]),
				W("h1", null, N(s.value ? "创建学习账号" : "欢迎回来"), 1),
				W("p", null, N(s.value ? "注册后可在个人中心管理自己的问答记录。" : "登录后继续学习，或使用管理员账号维护资料。"), 1),
				W("form", {
					id: "login",
					onSubmit: hs(C, ["prevent"])
				}, [
					n[20] ||= W("label", { for: "user" }, "用户名", -1),
					W("div", Rl, [G(L(Ic), { size: 19 }), R(W("input", {
						id: "user",
						"onUpdate:modelValue": n[6] ||= (e) => u.value = e,
						required: "",
						maxlength: s.value ? 32 : 160,
						minlength: s.value ? 2 : 1,
						autocomplete: "username",
						placeholder: s.value ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名",
						onInput: n[7] ||= (e) => p.value = ""
					}, null, 40, zl), [[Y, u.value]])]),
					n[21] ||= W("label", { for: "pwd" }, "密码", -1),
					W("div", Bl, [
						G(L(lc), { size: 19 }),
						R(W("input", {
							id: "pwd",
							"onUpdate:modelValue": n[8] ||= (e) => d.value = e,
							required: "",
							maxlength: "256",
							type: f.value ? "text" : "password",
							autocomplete: s.value ? "new-password" : "current-password",
							minlength: s.value ? 12 : 1,
							placeholder: s.value ? "至少 12 个字符" : "请输入密码",
							onInput: n[9] ||= (e) => p.value = ""
						}, null, 40, Vl), [[us, d.value]]),
						W("button", {
							type: "button",
							class: "plain",
							"aria-label": f.value ? "隐藏密码" : "显示密码",
							onClick: n[10] ||= (e) => f.value = !f.value
						}, [(V(), U(Nr(f.value ? L($s) : L(ec)), { size: 19 }))], 8, Hl)
					]),
					s.value ? (V(), H(B, { key: 0 }, [n[19] ||= W("label", { for: "confirm-pwd" }, "确认密码", -1), W("div", Ul, [G(L(lc), { size: 19 }), R(W("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[11] ||= (e) => c.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[12] ||= (e) => p.value = ""
					}, null, 544), [[Y, c.value]])])], 64)) : q("", !0),
					p.value ? (V(), H("div", Wl, N(p.value), 1)) : q("", !0),
					W("button", {
						class: "enter",
						type: "submit",
						disabled: m.value
					}, [K(N(m.value ? "请稍候…" : s.value ? "注册并登录" : "登录") + " ", 1), G(L(Ps), { size: 19 })], 8, Gl)
				], 32),
				W("button", {
					type: "button",
					class: "plain register-switch",
					disabled: m.value,
					onClick: l
				}, N(s.value ? "已有账号？返回登录" : "还没有账号？注册普通用户"), 9, Kl),
				n[23] ||= W("div", { class: "divider" }, "仅浏览学习内容", -1),
				W("a", ql, [n[22] ||= K("以访客身份进入问答 ", -1), G(L(Ps), { size: 17 })])
			]),
			n[24] ||= W("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-4ee16a83"]]);
// src/map.js
function Xl(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function Zl(e, t) {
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
function Ql(e, t, n, r) {
	let { nodes: i, box: a } = Zl(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(Xl(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${ul(Z(e.from) + " · " + e.predicate + " → " + Z(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(Xl(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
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
	ll("#zoomIn").onclick = () => _(.8), ll("#zoomOut").onclick = () => _(1.25), ll("#fitMap").onclick = () => Ql(e, t, n, r), e.onkeydown = (e) => {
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
function $l(e) {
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
function eu(e) {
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
function tu(e) {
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
function nu(e) {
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
var ru = ["viewBox"], iu = ["d", "stroke"], au = ["x", "y"], ou = ["transform"], su = ["d"], cu = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, lu = ["d"], uu = ["points"], du = ["d"], fu = ["x", "height"], pu = {
	key: 2,
	"pointer-events": "none"
}, mu = ["d"], hu = ["cx", "cy"], gu = ["transform"], _u = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, vu = /*#__PURE__*/ Sl({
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
		}))), u = /* @__PURE__ */ I();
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
		return (t, o) => (V(), H("svg", {
			class: M(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				L(r),
				L(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: d,
			onPointerleave: o[0] ||= (e) => u.value = null
		}, [
			e.mini ? q("", !0) : (V(), H(B, { key: 0 }, [(V(), H(B, null, z(51, (t, r) => W("path", {
				key: r,
				d: "M" + (L(i) + a * r / 50) + " 1v" + L(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, iu)), 64)), (V(), H(B, null, z(11, (t, r) => W("text", {
				key: "tick" + r,
				x: L(i) + r * a / 10,
				y: L(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, N(r) + "s ", 9, au)), 64))], 64)),
			(V(!0), H(B, null, z(l.value, (t, r) => (V(), H("g", {
				key: t.name,
				transform: "translate(0," + L(n) * (r + .5) + ")"
			}, [e.mini ? q("", !0) : (V(), H(B, { key: 0 }, [
				W("path", {
					d: "M" + L(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, su),
				W("text", cu, N(t.name), 1),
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
				}, null, 8, lu)
			], 64)), W("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, uu)], 8, ou))), 128)),
			!u.value && (e.playing || e.mini) ? (V(), H("g", {
				key: 1,
				class: "sweep",
				style: le({ "--distance": a + "px" })
			}, [W("path", {
				d: "M" + L(i) + " 0v" + L(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, du), W("rect", {
				x: L(i) - 15,
				width: "15",
				height: L(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, fu)], 4)) : q("", !0),
			u.value ? (V(), H("g", pu, [
				W("path", {
					d: "M" + u.value.x + " 0v" + L(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, mu),
				W("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * L(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, hu),
				W("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * L(n) + 3) + ")" }, [o[2] ||= W("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), W("text", _u, N(u.value.lead) + "　" + N(u.value.t) + " s　" + N(u.value.v.toFixed(3)) + " mV ", 1)], 8, gu)
			])) : q("", !0)
		], 42, ru));
	}
}, [["__scopeId", "data-v-bb1e1932"]]), yu = {
	class: "art",
	"aria-hidden": "true"
}, bu = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, xu = { transform: "translate(43 0)" }, Su = { class: "heart" }, Cu = { "clip-path": "url(#vent)" }, wu = ["d"], Tu = {
	fill: "none",
	"stroke-linecap": "round"
}, Eu = ["d", "stroke-width"], Du = ["d", "stroke-width"], Ou = /*#__PURE__*/ Sl({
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
		return (e, n) => (V(), H("div", yu, [(V(), H("svg", bu, [n[5] ||= pa("<defs data-v-7c732936><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-7c732936><stop stop-color=\"#f3f7ff\" data-v-7c732936></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-7c732936></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-7c732936></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-7c732936></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-7c732936><stop stop-color=\"#514bcc\" data-v-7c732936></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-7c732936></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-7c732936></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-7c732936></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-7c732936><stop stop-color=\"#f7fcff\" data-v-7c732936></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-7c732936></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-7c732936></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-7c732936><stop stop-color=\"#e5faff\" data-v-7c732936></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-7c732936></stop></radialGradient><linearGradient id=\"signal\" data-v-7c732936><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-7c732936></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-7c732936></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-7c732936></path><clipPath id=\"vent\" data-v-7c732936><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-7c732936></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-7c732936><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-7c732936></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-7c732936></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-7c732936></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-7c732936><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-7c732936></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-7c732936></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-7c732936></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-7c732936><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-7c732936></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-7c732936></use></g>", 4), W("g", xu, [W("g", Su, [
			n[4] ||= pa("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-7c732936></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-7c732936></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-7c732936></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-7c732936></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-7c732936></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-7c732936></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-7c732936></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-7c732936></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-7c732936></path>", 9),
			W("g", Cu, [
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
				(V(), H(B, null, z(30, (e) => W("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, wu)), 64))
			]),
			W("g", Tu, [
				(V(), H(B, null, z(t, (e, t) => W("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, Eu)), 64)),
				(V(), H(B, null, z(t, (e, t) => W("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, Du)), 64)),
				n[3] ||= W("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-7c732936"]]), ku = { class: "ask-page" }, Au = { class: "hero" }, ju = { class: "hero-content" }, Mu = ["placeholder"], Nu = {
	key: 0,
	class: "attachments",
	"aria-label": "已选附件"
}, Pu = ["src", "alt"], Fu = {
	key: 1,
	class: "attachment-icon"
}, Iu = { class: "attachment-copy" }, Lu = ["title"], Ru = ["title"], zu = [
	"aria-label",
	"disabled",
	"onClick"
], Bu = {
	key: 1,
	class: "attachment-error",
	role: "alert"
}, Vu = { class: "toolbar" }, Hu = ["disabled"], Uu = { class: "tool-select" }, Wu = ["disabled"], Gu = ["value"], Ku = { class: "tool-select context" }, qu = ["disabled"], Ju = ["value"], Yu = { id: "options" }, Xu = {
	title: "问答设置",
	"aria-label": "问答设置"
}, Zu = { class: "settings" }, Qu = ["value"], $u = ["disabled"], ed = { key: 0 }, td = ["disabled"], nd = ["disabled"], rd = {
	key: 0,
	class: "provider-hint"
}, id = {
	key: 1,
	class: "save-choice"
}, ad = ["disabled"], od = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, sd = { class: "follow-top" }, cd = ["href", "title"], ld = ["disabled"], ud = { class: "follow-options" }, dd = [
	"disabled",
	"aria-pressed",
	"onClick"
], fd = { class: "ask-grid" }, pd = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, md = {
	key: 0,
	class: "asked"
}, hd = { class: "question-title" }, gd = {
	key: 0,
	class: "topic"
}, _d = ["href"], vd = {
	key: 0,
	class: "asked-attachments"
}, yd = ["href", "title"], bd = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, xd = { class: "spread" }, Sd = { class: "row" }, Cd = {
	key: 0,
	class: "answer"
}, wd = {
	key: 1,
	class: "answer"
}, Td = {
	key: 2,
	class: "panel"
}, Ed = {
	key: 0,
	class: "muted"
}, Dd = {
	key: 3,
	class: "panel"
}, Od = ["innerHTML"], kd = { class: "spread" }, Ad = { class: "row" }, jd = { class: "tile" }, Md = ["onClick"], Nd = {
	key: 0,
	class: "observation"
}, Pd = { class: "answer" }, Fd = ["data-ref"], Id = {
	key: 1,
	class: "observation"
}, Ld = { class: "answer" }, Rd = {
	key: 2,
	class: "muted"
}, zd = {
	key: 3,
	class: "muted"
}, Bd = { key: 0 }, Vd = {
	key: 1,
	class: "route-summary"
}, Hd = {
	key: 2,
	class: "answer"
}, Ud = {
	key: 3,
	class: "muted"
}, Wd = {
	key: 4,
	class: "row sources"
}, Gd = ["href"], Kd = ["data-ref"], qd = {
	key: 4,
	class: "read-links row"
}, Jd = ["href"], Yd = ["href"], Xd = { class: "line trace" }, Zd = ["innerHTML"], Qd = {
	key: 0,
	class: "muted"
}, $d = { class: "muted" }, ef = ["innerHTML"], tf = ["href"], nf = ["href"], rf = ["data-ref"], af = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, of = { class: "spread" }, sf = { class: "muted" }, cf = {
	key: 0,
	class: "attachment-gallery"
}, lf = ["href", "title"], uf = ["src", "alt"], df = {
	key: 1,
	class: "attachment-texts"
}, ff = { class: "spread" }, pf = ["href", "title"], mf = { class: "muted" }, hf = {
	key: 2,
	class: "attachment-files"
}, gf = ["href", "title"], _f = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, vf = { class: "panel quick" }, yf = { class: "row" }, bf = ["href"], xf = { class: "stack aside-ask" }, Sf = { class: "panel ideas" }, Cf = { class: "spread" }, wf = [
	"disabled",
	"data-ask",
	"onClick"
], Tf = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, Ef = { class: "spread" }, Df = 5, Of = 52428800, kf = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", Af = /*#__PURE__*/ Sl({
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
		}, o = /* @__PURE__ */ Xt(null), s = J(() => v.value?.conversation?.needs_choice);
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
		let d = /* @__PURE__ */ I(!0), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I("auto"), m = /* @__PURE__ */ I(Qc.value.has(t.route.id) ? t.route.id : ""), h = /* @__PURE__ */ I({
			generator: Yc.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Yc.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), g = /* @__PURE__ */ I(!1), _ = /* @__PURE__ */ I(""), v = /* @__PURE__ */ Xt(null), y = /* @__PURE__ */ I(""), b = /* @__PURE__ */ Xt(), x = /* @__PURE__ */ I(!0), S = /* @__PURE__ */ I(!1), C = /* @__PURE__ */ I(0), w = J(() => p.value === "auto" || p.value === "hybrid"), T = /* @__PURE__ */ I({
			material: "",
			answer: ""
		}), E = /* @__PURE__ */ I(""), D = null;
		Er(() => D?.abort());
		function ee(e) {
			e.type === "stage" && (E.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (T.value[e.section] += e.text), e.type === "reset" && (T.value[e.section] = "");
		}
		let O = /* @__PURE__ */ I([]), k = /* @__PURE__ */ I([]), A = /* @__PURE__ */ I(), j = /* @__PURE__ */ I(""), te = J(() => O.value.some((e) => e.uploading)), ne = J(() => C.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), re = J(() => {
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
		}), ie = J(() => {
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
		}), ae = J(() => ie.value.filter((e) => e.kind === "image")), oe = J(() => ie.value.filter((e) => e.kind === "text")), se = J(() => ie.value.filter((e) => e.kind === "file"));
		function ce(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function le(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(Xl).join(",");
		}
		function ue(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function de(e) {
			let t = e.name || "附件";
			if (i.has(ue(t))) return t;
			let n = a[e.type];
			return n ? `${t}.${n}` : null;
		}
		function fe(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function pe() {
			A.value?.click();
		}
		async function me(e) {
			if (g.value || te.value) return $c("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				j.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (O.value.length >= Df) {
						j.value = `最多添加 ${Df} 个附件。`;
						break;
					}
					if (e.size > Of) {
						j.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						j.value = `附件内容为空：${t}`;
						continue;
					}
					let n = de(e);
					if (!n) {
						j.value = `暂不支持该文件类型：${t}`;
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
						].includes(ue(n)) ? "image" : "document",
						uploading: !0
					};
					O.value = [...O.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments" + (w.value ? "" : "?semantic=false"), t);
						O.value = O.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e);
					} catch (e) {
						O.value = O.value.filter((e) => e.key !== r.key), j.value = `${t}：${e.message}`;
					}
				}
			}
		}
		async function he(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await me(t);
		}
		function ge(e) {
			let t = [...e.dataTransfer?.files || []];
			t.length && (e.preventDefault(), me(t));
		}
		function _e(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), me(t));
		}
		async function ve(e) {
			if (!(g.value || e.uploading) && (j.value = "", O.value = O.value.filter((t) => t.key !== e.key), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function ye(e, t = !1, n = !1) {
			if (g.value) return;
			if (te.value) return $c("附件仍在上传，请稍候");
			if (!e.trim()) return $c("请先输入问题");
			let r = O.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			y.value = "", v.value = null, g.value = !0, _.value = e.trim(), k.value = r, x.value = t;
			let i = p.value;
			S.value = i.startsWith("compare");
			let a = !n && !S.value && w.value && h.value.generator === "lingshu";
			T.value = {
				material: "",
				answer: ""
			}, E.value = "正在检索已发布资料", D = a ? new AbortController() : null;
			try {
				v.value = await $("/api/qa" + (i === "compare3" ? "/compare?expanded=true" : i === "compare" ? "/compare" : a ? "/stream" : ""), {
					question: _.value,
					reply_to: o.value?.id && (!m.value || o.value.topics.some((e) => e.id === m.value)) ? o.value.id : null,
					save_history: !n && d.value && Q.value?.role === "user",
					mode: S.value || ["trained", "local"].includes(i) ? "auto" : i,
					decision: n ? "local" : i === "trained" ? "trained" : i === "auto" ? "jev" : "local",
					context_entity: m.value || null,
					attachments: r.map((e) => e.id),
					...h.value,
					semantic: !n && w.value,
					rerank: !n && w.value && h.value.rerank,
					generator: n || !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator
				}, void 0, a ? {
					signal: D.signal,
					receive: ee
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
				} : null, !t && f.value.trim() === _.value && (f.value = ""), O.value = [], j.value = "";
			} catch (e) {
				y.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				D = null, g.value = !1;
			}
		}
		function be(e) {
			u(), ye(n[e]);
		}
		function xe(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function Se(e) {
			try {
				await navigator.clipboard.writeText(e), $c("已复制回答");
			} catch {
				$c("无法使用剪贴板，请选中文字复制");
			}
		}
		return Sr(() => {
			if ($("/api/samples/ptbxl-00009").then((e) => b.value = e.wave).catch(() => {}), il.value || rl.value) {
				let e = il.value;
				o.value = e?.parent || null, m.value = e?.topic || "", f.value = rl.value, rl.value = "", il.value = null, x.value = !1, document.getElementById("question")?.focus();
			} else ye(m.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(m.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Z(m.value) + "是什么意思？" : n[0], !m.value, !0);
		}), (e, t) => (V(), H("div", ku, [
			W("section", Au, [G(Ou), W("div", ju, [
				t[35] ||= W("h1", null, "心电知识问答", -1),
				t[36] ||= W("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
				W("form", {
					class: "composer",
					id: "qa",
					onSubmit: t[11] ||= hs((e) => ye(f.value), ["prevent"]),
					onDragover: t[12] ||= hs(() => {}, ["prevent"]),
					onDrop: ge
				}, [
					R(W("textarea", {
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => f.value = e,
						onKeydown: xe,
						onPaste: _e,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: m.value ? "输入关于" + L(Z)(m.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, Mu), [[Y, f.value]]),
					O.value.length ? (V(), H("div", Nu, [(V(!0), H(B, null, z(O.value, (e) => (V(), H("div", {
						class: "attachment",
						key: e.key
					}, [
						e.kind === "image" && e.url ? (V(), H("img", {
							key: 0,
							src: e.url,
							alt: e.name,
							loading: "lazy"
						}, null, 8, Pu)) : (V(), H("span", Fu, [e.uploading ? (V(), U(L(cc), {
							key: 0,
							size: 18,
							class: "spin"
						})) : e.kind === "image" ? (V(), U(L(ic), {
							key: 1,
							size: 19
						})) : (V(), U(L(tc), {
							key: 2,
							size: 19
						}))])),
						W("span", Iu, [W("b", { title: e.name }, N(e.name), 9, Lu), W("small", { title: e.warning || "" }, N(e.uploading ? "上传中…" : e.warning || fe(e.size)), 9, Ru)]),
						W("button", {
							type: "button",
							class: "plain attachment-remove",
							"aria-label": "移除 " + e.name,
							disabled: g.value || e.uploading,
							onClick: (t) => ve(e)
						}, [G(L(Rc), { size: 15 })], 8, zu)
					]))), 128))])) : q("", !0),
					j.value ? (V(), H("p", Bu, N(j.value), 1)) : q("", !0),
					W("div", Vu, [
						W("button", {
							type: "button",
							class: "tool-select attach-btn",
							disabled: g.value || te.value || O.value.length >= Df,
							title: "上传图片或文件，单个不超过 50 MB",
							"aria-label": "上传图片或文件，单个不超过 50 MB",
							onClick: pe
						}, [G(L(hc), { size: 17 }), W("span", null, "附件" + N(O.value.length ? ` ${O.value.length}/${Df}` : ""), 1)], 8, Hu),
						W("input", {
							ref_key: "attachmentInput",
							ref: A,
							id: "attachment-input",
							type: "file",
							multiple: "",
							hidden: "",
							accept: kf,
							onChange: he
						}, null, 544),
						W("label", Uu, [
							G(L(Bs), { size: 17 }),
							W("span", null, N(r[p.value]), 1),
							G(L(Ws), { size: 14 }),
							R(W("select", {
								id: "mode",
								disabled: g.value,
								"onUpdate:modelValue": t[1] ||= (e) => p.value = e,
								"aria-label": "检索方式"
							}, [(V(), H(B, null, z(r, (e, t) => W("option", {
								value: t,
								key: t
							}, N(e), 9, Gu)), 64))], 8, Wu), [[as, p.value]])
						]),
						W("label", Ku, [
							m.value ? (V(), U(L(Rs), {
								key: 1,
								size: 16
							})) : (V(), U(L(vc), {
								key: 0,
								size: 16
							})),
							W("span", null, N(m.value ? L(Z)(m.value) : "关联术语"), 1),
							R(W("select", {
								id: "context",
								disabled: g.value,
								onChange: c,
								"aria-label": "上下文术语",
								"onUpdate:modelValue": t[2] ||= (e) => m.value = e
							}, [t[17] ||= W("option", { value: "" }, "无指定术语", -1), (V(!0), H(B, null, z(L(Xc), (e) => (V(), H("option", {
								value: e.id,
								key: e.id
							}, N(e.name), 9, Ju))), 128))], 40, qu), [[as, m.value]])
						]),
						W("details", Yu, [W("summary", Xu, [G(L(kc), { size: 17 })]), W("div", Zu, [
							W("label", null, [t[21] ||= K("回答生成", -1), W("select", {
								id: "generator",
								value: !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator,
								onChange: t[3] ||= (e) => h.value.generator = e.target.value
							}, [
								W("option", {
									value: "lingshu",
									disabled: !w.value
								}, "Lingshu-32B · 流式", 8, $u),
								t[18] ||= W("option", { value: "extract" }, "资料摘要", -1),
								t[19] ||= W("option", { value: "ollama" }, "Ollama", -1),
								t[20] ||= W("option", { value: "lora" }, "LoRA", -1)
							], 40, Qu)]),
							W("label", null, [t[23] ||= K("SAG2 本地评分", -1), R(W("select", {
								id: "scorer",
								"onUpdate:modelValue": t[4] ||= (e) => h.value.scorer = e
							}, [...t[22] ||= [
								W("option", { value: "rules" }, "原规则", -1),
								W("option", { value: "seeds" }, "模型评分", -1),
								W("option", { value: "rule_rerank" }, "规则评分与重排", -1),
								W("option", { value: "trained" }, "模型评分与重排", -1)
							]], 512), [[as, h.value.scorer]])]),
							W("label", null, [t[24] ||= K("候选上限", -1), R(W("input", {
								id: "budget",
								type: "number",
								required: "",
								min: "1",
								max: "48",
								"onUpdate:modelValue": t[5] ||= (e) => h.value.candidate_limit = e
							}, null, 512), [[
								Y,
								h.value.candidate_limit,
								void 0,
								{ number: !0 }
							]])]),
							W("label", null, [t[25] ||= K("引用上限", -1), R(W("input", {
								id: "limit",
								type: "number",
								required: "",
								min: "1",
								max: "12",
								"onUpdate:modelValue": t[6] ||= (e) => h.value.limit = e
							}, null, 512), [[
								Y,
								h.value.limit,
								void 0,
								{ number: !0 }
							]])]),
							W("label", null, [t[27] ||= K("复核方式", -1), R(W("select", {
								id: "reviewer",
								"onUpdate:modelValue": t[7] ||= (e) => h.value.reviewer = e
							}, [...t[26] ||= [W("option", { value: "none" }, "规则校验", -1), W("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[as, h.value.reviewer]])]),
							L(Yc).models?.reranker?.enabled && w.value ? (V(), H("label", ed, [t[30] ||= K(" Qwen 重排 ", -1), R(W("select", {
								id: "rerank",
								"onUpdate:modelValue": t[8] ||= (e) => h.value.rerank = e
							}, [
								W("option", {
									value: "jev",
									disabled: !L(Yc).models?.reranker?.adaptive
								}, "JEV 按需决定", 8, td),
								t[28] ||= W("option", { value: !0 }, "全量重排", -1),
								t[29] ||= W("option", { value: !1 }, "关闭重排", -1)
							], 512), [[as, h.value.rerank]])])) : q("", !0),
							W("div", null, [W("label", null, [R(W("input", {
								type: "checkbox",
								id: "relation",
								"onUpdate:modelValue": t[9] ||= (e) => h.value.relation_lookup = e
							}, null, 512), [[ns, h.value.relation_lookup]]), t[31] ||= K("补查中间关系", -1)]), W("label", null, [R(W("input", {
								type: "checkbox",
								id: "endpoint",
								"onUpdate:modelValue": t[10] ||= (e) => h.value.endpoint_lookup = e
							}, null, 512), [[ns, h.value.endpoint_lookup]]), t[32] ||= K("补查终点定义", -1)])]),
							t[33] ||= W("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
						])]),
						W("button", {
							id: "go",
							class: "primary",
							disabled: g.value || te.value
						}, [K(N(g.value ? "检索中" : "提问") + " ", 1), G(L(Is), { size: 18 })], 8, nd)
					])
				], 32),
				w.value ? (V(), H("p", rd, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : q("", !0),
				L(Q)?.role === "user" ? (V(), H("label", id, [R(W("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[13] ||= (e) => d.value = e,
					disabled: g.value
				}, null, 8, ad), [[ns, d.value]]), t[34] ||= K("保存到历史问答 · 不保存附件内容", -1)])) : q("", !0)
			])]),
			o.value ? (V(), H("section", od, [W("div", sd, [
				W("strong", null, N(s.value ? "请选择指代对象" : m.value ? "正在追问" : "继续追问"), 1),
				W("a", {
					href: "#history/" + o.value.id,
					title: o.value.question
				}, N(o.value.question), 9, cd),
				W("button", {
					type: "button",
					class: "plain",
					disabled: g.value,
					onClick: u
				}, [G(L(Rc), { size: 14 }), t[37] ||= K("新话题 ", -1)], 8, ld)
			]), W("div", ud, [(V(!0), H(B, null, z(o.value.topics, (e) => (V(), H("button", {
				key: e.id,
				disabled: g.value,
				"aria-pressed": m.value === e.id,
				onClick: (t) => l(e.id)
			}, [K(N(e.name) + " ", 1), G(L(Fs), { size: 14 })], 8, dd))), 128)), W("small", null, N(s.value ? "选中后确认上方问题，再点提问。" : m.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : q("", !0),
			W("div", fd, [W("section", pd, [
				_.value ? (V(), H("div", md, [W("div", hd, [
					x.value ? (V(), H("span", gd, "示例")) : q("", !0),
					W("h2", null, N(_.value), 1),
					v.value?.conversation?.parent_id && !s.value ? (V(), H("a", {
						key: 1,
						class: "tag",
						href: "#history/" + v.value.conversation.parent_id
					}, "承接上一问 · " + N(v.value.conversation.context_entity ? L(Z)(v.value.conversation.context_entity) : "多项追问"), 9, _d)) : q("", !0)
				]), k.value.length ? (V(), H("div", vd, [(V(!0), H(B, null, z(k.value, (e) => (V(), H("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: e.name
				}, [e.kind === "image" ? (V(), U(L(ic), {
					key: 0,
					size: 13
				})) : (V(), U(L(tc), {
					key: 1,
					size: 13
				})), K(N(e.name), 1)], 8, yd))), 128))])) : q("", !0)])) : q("", !0),
				g.value ? (V(), H("div", bd, [
					W("div", xd, [W("div", Sd, [
						G(L(Ns), { size: 20 }),
						K(N(E.value), 1),
						t[38] ||= W("span", { class: "dots" }, "…", -1)
					]), L(D) ? (V(), H("button", {
						key: 0,
						type: "button",
						onClick: t[14] ||= (e) => L(D).abort()
					}, "停止生成")) : q("", !0)]),
					T.value.material ? (V(), H("p", Cd, N(T.value.material), 1)) : q("", !0),
					T.value.answer ? (V(), H("p", wd, N(T.value.answer), 1)) : q("", !0)
				])) : y.value ? (V(), H("div", Td, [
					t[39] ||= W("h3", null, "查询未完成", -1),
					W("p", null, N(y.value), 1),
					o.value ? q("", !0) : (V(), H("p", Ed, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					W("button", { onClick: t[15] ||= (e) => ye(_.value) }, "重新查询")
				])) : q("", !0),
				s.value ? (V(), H("div", Dd, [...t[40] ||= [W("h3", null, "需要补充", -1), W("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : q("", !0),
				v.value && S.value && !s.value ? (V(), H("div", {
					key: 4,
					innerHTML: L(nu)(v.value)
				}, null, 8, Od)) : q("", !0),
				(V(!0), H(B, null, z(re.value, ({ a: e, title: n, parts: r, keywords: i }) => (V(), H("article", {
					class: "panel answer-card",
					key: n
				}, [
					W("div", kd, [W("div", Ad, [
						W("span", jd, [G(L(Ac), { size: 18 })]),
						W("h2", null, N(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (V(), H("span", {
							key: 0,
							class: M(["verdict", e.status])
						}, [e.status === "answered" ? (V(), U(L(Us), {
							key: 0,
							size: 15
						})) : q("", !0), K(N(L(dl)[e.status] || e.status), 1)], 2)) : q("", !0)
					]), W("button", {
						class: "plain",
						"aria-label": "复制回答",
						title: "复制回答",
						onClick: (t) => Se([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
					}, [G(L(Ys), { size: 17 })], 8, Md)]),
					e.lead && e.lead.text !== e.answer ? (V(), H("section", Nd, [
						t[41] ||= W("h3", null, "Lingshu · 要点摘录", -1),
						W("p", Pd, N(e.lead.text), 1),
						(V(!0), H(B, null, z(e.lead.citations, (t) => (V(), H("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + N(e.citations.findIndex((e) => e.id === t) + 1), 9, Fd))), 128))
					])) : q("", !0),
					e.material_answer ? (V(), H("section", Id, [
						t[42] ||= W("h3", null, "附件解读 · Lingshu-32B", -1),
						W("p", Ld, N(e.material_answer), 1),
						t[43] ||= W("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : q("", !0),
					e.trace.lingshu?.material === "fallback" ? (V(), H("p", Rd, " 附件解读未完成，可查看下方原始附件。 ")) : q("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (V(), H("p", zd, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : q("", !0),
					(V(!0), H(B, null, z(r, (t, n) => (V(), H("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (V(), H("h3", Bd, N(n + 1) + ". " + N(t.question), 1)) : q("", !0),
						t.trace.decision?.mode ? (V(), H("small", Vd, N(L(eu)(t.trace)), 1)) : q("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (V(), H("p", Hd, N(t.answer), 1)) : (V(), H("p", Ud, "知识库未检索到直接依据。")),
						t.claims.length ? (V(), H("div", Wd, [t.trace.paths?.length && t.trace.entities.length ? (V(), H("a", {
							key: 0,
							class: "proof-link",
							href: le(t.trace)
						}, "查看证据路径 →", 8, Gd)) : q("", !0), (V(!0), H(B, null, z(ce(t, e), (e) => (V(), H("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							W("b", null, N(e.n), 1),
							K(N(L(vl)(e)) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1),
							G(L(Fs), { size: 14 })
						], 8, Kd))), 128))])) : q("", !0)
					]))), 128)),
					e.status === "answered" && i.length && L(Yc).textbooks?.books ? (V(), H("div", qd, [
						G(L(Rs), { size: 16 }),
						t[44] ||= K(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (V(), H("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(L(Z)(i[0]))
						}, "语义查原文 ↗", 8, Jd)) : q("", !0),
						(V(!0), H(B, null, z(i, (e) => (V(), H("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(L(Z)(e))
						}, N(L(Z)(e)) + " ↗", 9, Yd))), 128))
					])) : q("", !0),
					W("details", Xd, [W("summary", null, [
						t[45] ||= W("span", { class: "trace-title" }, "检索过程", -1),
						W("span", null, N(e.trace.selected?.toUpperCase() || "分流") + "　·　" + N(e.trace.elapsed_ms) + " ms", 1),
						G(L(Ws), { size: 16 })
					]), (V(!0), H(B, null, z(r, (e, t) => (V(), H("div", {
						key: t,
						class: "trace-inner"
					}, [
						W("b", null, N(t + 1) + "　" + N(e.trace.selected?.toUpperCase() || "未检索") + "　" + N(e.trace.generator) + "　" + N(e.trace.entities.map(L(Z)).join("、")), 1),
						W("div", { innerHTML: L(tu)(e.trace) }, null, 8, Zd),
						e.trace.candidates ? (V(), H("p", Qd, " 召回 " + N(e.trace.candidates.retrieved) + " 段，候选 " + N(e.trace.candidates.eligible) + " 段。 ", 1)) : q("", !0),
						W("p", $d, N(e.trace.fallback ? "图服务不可用，已回退。" : "") + N(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + N(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						W("div", { innerHTML: L($l)(e.trace) }, null, 8, ef),
						(V(!0), H(B, null, z(e.trace.paths, (e, t) => (V(), H("div", {
							class: "edge",
							key: t
						}, [
							W("a", { href: "#wiki/" + e.from }, N(L(Z)(e.from)), 9, tf),
							K(" → " + N(e.predicate) + " → ", 1),
							W("a", { href: "#wiki/" + e.to }, N(L(Z)(e.to)), 9, nf),
							W("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, rf)
						]))), 128))
					]))), 128))])
				]))), 128)),
				v.value && ie.value.length ? (V(), H("section", af, [
					W("div", of, [W("h3", null, [G(L(hc), { size: 19 }), t[46] ||= K("附件参考", -1)]), W("small", sf, N(ie.value.length) + " 条", 1)]),
					t[47] ||= W("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					ae.value.length ? (V(), H("div", cf, [(V(!0), H(B, null, z(ae.value, (e) => (V(), H("a", {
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
					}, null, 8, uf), W("span", null, N(e.name), 1)], 8, lf))), 128))])) : q("", !0),
					oe.value.length ? (V(), H("div", df, [(V(!0), H(B, null, z(oe.value, (e) => (V(), H("article", {
						class: "attachment-text",
						key: e.id
					}, [W("div", ff, [W("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [G(L(tc), { size: 15 }), K(N(e.name), 1)], 8, pf), W("small", mf, N(e.match === "preview" ? "正文预览" : e.section), 1)]), W("p", null, N(e.text), 1)]))), 128))])) : q("", !0),
					se.value.length ? (V(), H("div", hf, [(V(!0), H(B, null, z(se.value, (e) => (V(), H("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [G(L(tc), { size: 15 }), K(N(e.name), 1)], 8, gf))), 128))])) : q("", !0)
				])) : v.value && k.value.length ? (V(), H("section", _f, [W("h3", null, [G(L(hc), { size: 19 }), t[48] ||= K("附件参考", -1)]), t[49] ||= W("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : q("", !0),
				W("section", vf, [t[50] ||= W("h3", null, "术语速查", -1), W("div", yf, [(V(!0), H(B, null, z([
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
				].filter((e) => L(Qc).has(e)), (e) => (V(), H("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, N(L(Z)(e)), 9, bf))), 128))])])
			]), W("aside", xf, [W("section", Sf, [W("div", Cf, [W("h3", null, [G(L(sc), { size: 19 }), t[51] ||= K("推荐问题", -1)]), W("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => C.value = 1 - C.value
			}, [G(L(Sc), { size: 14 }), t[52] ||= K("换一换", -1)])]), G(no, {
				name: "page",
				mode: "out-in"
			}, {
				default: Fn(() => [(V(), H("div", { key: C.value }, [(V(!0), H(B, null, z(ne.value, (e) => (V(), H("button", {
					class: "example",
					disabled: g.value || te.value,
					key: e,
					"data-ask": e,
					onClick: (t) => be(e)
				}, [K(N(n[e]), 1), G(L(Fs), { size: 16 })], 8, wf))), 128))]))]),
				_: 1
			})]), W("a", Tf, [
				W("div", Ef, [t[53] ||= W("small", null, "PTB-XL　/　00009", -1), G(L(Fs), { size: 20 })]),
				t[54] ||= W("h3", null, "从一段心电波形开始", -1),
				b.value ? (V(), U(vu, {
					key: 0,
					wave: b.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : q("", !0),
				t[55] ||= W("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-07e40b3f"]]), jf = { class: "heading" }, Mf = { key: 0 }, Nf = { class: "grid reverse" }, Pf = { class: "panel directory" }, Ff = { class: "search-field" }, If = {
	class: "list",
	id: "terms"
}, Lf = ["data-wiki", "onClick"], Rf = { key: 0 }, zf = {
	id: "entry",
	class: "stack"
}, Bf = {
	key: 0,
	class: "panel"
}, Vf = { class: "panel" }, Hf = { class: "spread" }, Uf = { class: "tag" }, Wf = ["href"], Gf = {
	key: 0,
	class: "tag warn"
}, Kf = { class: "muted" }, qf = ["data-ref"], Jf = ["data-ref"], Yf = { class: "panel" }, Xf = { class: "spread" }, Zf = { class: "tag" }, Qf = ["href"], $f = {
	key: 0,
	class: "network"
}, ep = ["href"], tp = { class: "predicate" }, np = ["data-ref"], rp = ["href"], ip = {
	key: 1,
	class: "muted"
}, ap = { class: "row line" }, op = ["href"], sp = {
	key: 2,
	class: "loading"
}, cp = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ Xt(null), a = /* @__PURE__ */ Xt([]), o = /* @__PURE__ */ I("本地发布记录"), s = /* @__PURE__ */ I(""), c = J(() => [...new Set(Xc.value.map((e) => e.kind))]), l = J(() => {
			let e = _l(r.value);
			return Xc.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => _l(t).includes(e))));
		}), u = J(() => new Set(i.value.definitions.map((e) => e.citation))), d = J(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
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
		return Sr(f), (e, m) => (V(), H("div", null, [W("div", jf, [m[2] ||= W("h1", null, "术语百科", -1), L(Yc).inventory ? (V(), H("p", Mf, N(L(Xc).length.toLocaleString()) + " 个术语 · " + N(L(Yc).published_sources.toLocaleString()) + " 条来源记录 · " + N(L(Yc).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : q("", !0)]), W("div", Nf, [W("aside", Pf, [
			W("label", Ff, [G(L(wc), { size: 17 }), R(W("input", {
				id: "filter",
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[Y, r.value]])]),
			R(W("select", {
				id: "term-kind",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [m[3] ||= W("option", { value: "" }, "全部类别", -1), (V(!0), H(B, null, z(c.value, (e) => (V(), H("option", { key: e }, N(e), 1))), 128))], 512), [[as, n.value]]),
			W("div", If, [(V(!0), H(B, null, z(l.value, (e) => (V(), H("button", {
				class: M({ sel: e.id === L(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [K(N(e.name) + " ", 1), W("small", null, N(e.id), 1)], 10, Lf))), 128)), l.value.length ? q("", !0) : (V(), H("p", Rf, "暂无匹配条目"))])
		]), W("div", zf, [s.value ? (V(), H("section", Bf, [K(N(s.value) + " ", 1), W("button", { onClick: f }, "重试")])) : i.value ? (V(), H(B, { key: 1 }, [W("section", Vf, [
			W("div", Hf, [W("h2", null, [K(N(i.value.name) + " ", 1), W("span", Uf, N(i.value.kind), 1)]), W("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [m[4] ||= K("围绕此术语提问 ", -1), G(L(Ps), { size: 16 })], 8, Wf)]),
			i.value.kind === "HPO 关联索引" ? (V(), H("p", Gf, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : q("", !0),
			W("p", Kf, "名称与别名　" + N(i.value.aliases.join(" / ")), 1),
			(V(!0), H(B, null, z(d.value, (e) => (V(), H("div", {
				class: "line",
				key: e.citation
			}, [
				W("small", null, N(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				W("p", null, N(e.text), 1),
				W("button", {
					class: "ref",
					"data-ref": e.citation
				}, N(L(vl)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, qf)
			]))), 128)),
			(V(!0), H(B, null, z(i.value.misconceptions, (e) => (V(), H("blockquote", { key: e.citation }, [K(" 易混点　" + N(e.text) + " ", 1), W("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, Jf)]))), 128))
		]), W("section", Yf, [
			W("div", Xf, [
				W("h2", null, [G(L(Lc), { size: 21 }), m[5] ||= K("关系图谱", -1)]),
				W("span", Zf, N(o.value), 1),
				W("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, Qf)
			]),
			a.value.length ? (V(), H("div", $f, [(V(!0), H(B, null, z(a.value, (e, n) => (V(), H("div", {
				class: "connection",
				key: n
			}, [
				W("a", {
					class: M(["concept", { selected: e.from === L(t) }]),
					href: "#wiki/" + e.from
				}, [W("small", null, N(L(Qc).get(e.from)?.kind), 1), W("b", null, N(L(Z)(e.from)), 1)], 10, ep),
				W("div", tp, [
					W("span", null, N(e.relation), 1),
					m[6] ||= W("div", { class: "arrow" }, null, -1),
					W("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, np)
				]),
				W("a", {
					class: M(["concept", { selected: e.to === L(t) }]),
					href: "#wiki/" + e.to
				}, [W("small", null, N(L(Qc).get(e.to)?.kind), 1), W("b", null, N(L(Z)(e.to)), 1)], 10, rp)
			]))), 128))])) : (V(), H("p", ip, "暂无已发布的关系。")),
			W("div", ap, [m[7] ||= K(" 同段出现 ", -1), (V(!0), H(B, null, z(i.value.related, (e) => (V(), H("a", {
				key: e,
				href: "#wiki/" + e
			}, N(L(Z)(e)), 9, op))), 128))])
		])], 64)) : (V(), H("p", sp, "正在查找术语…"))])])]));
	}
}, lp = { class: "books-page stack" }, up = { class: "heading" }, dp = { key: 0 }, fp = { class: "picker" }, pp = ["value"], mp = ["disabled"], hp = ["value"], gp = { class: "primary" }, _p = { class: "row semantic-options" }, vp = { key: 0 }, yp = { key: 1 }, bp = {
	class: "row",
	id: "examples"
}, xp = ["onClick"], Sp = {
	key: 0,
	role: "alert"
}, Cp = { class: "spread" }, wp = { id: "total" }, Tp = {
	key: 0,
	class: "muted"
}, Ep = {
	key: 1,
	class: "muted"
}, Dp = {
	class: "stack",
	id: "blocks"
}, Op = { class: "spread" }, kp = { class: "tag" }, Ap = { key: 0 }, jp = { lang: "en" }, Mp = { class: "spread line" }, Np = { class: "row" }, Pp = ["href"], Fp = ["href"], Ip = ["href"], Lp = { key: 0 }, Rp = {
	key: 2,
	class: "row pager"
}, zp = ["disabled"], Bp = ["disabled"], Vp = {
	key: 2,
	id: "catalog"
}, Hp = ["href"], Up = { class: "cover" }, Wp = { class: "muted" }, Gp = { class: "spread" }, Kp = { class: "panel" }, qp = ["href"], Jp = ["href"], Yp = /*#__PURE__*/ Sl({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ I(t.get("book") || ""), r = /* @__PURE__ */ I(t.get("chapter") || ""), i = /* @__PURE__ */ I(t.get("q") || ""), a = /* @__PURE__ */ I(t.get("semantic") === "true"), o = Number(t.get("offset") || 0), s = /* @__PURE__ */ Xt({}), c = /* @__PURE__ */ Xt(), l = /* @__PURE__ */ Xt(), u = /* @__PURE__ */ I(""), d = J(() => s.value[n.value]?.chapters || {}), f = [
			rc,
			jc,
			zs,
			Ns,
			Vs,
			Dc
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
		Sr(async () => {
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
		return (e, t) => (V(), H("div", lp, [
			W("div", up, [t[7] ||= W("h1", null, "开放教材库", -1), c.value ? (V(), H("p", dp, N(Object.keys(s.value).length) + " 本教材 · " + N(c.value.chapters) + " 章 · " + N(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : q("", !0)]),
			W("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: hs(m, ["prevent"])
			}, [
				W("div", fp, [
					W("label", null, [t[9] ||= K("教材", -1), R(W("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= W("option", { value: "" }, "全部教材", -1), (V(!0), H(B, null, z(s.value, (e, t) => (V(), H("option", {
						value: t,
						key: t
					}, N(e.name), 9, pp))), 128))], 544), [[as, n.value]])]),
					W("label", null, [t[11] ||= K("章节", -1), R(W("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= W("option", { value: "" }, "全部章节", -1), (V(!0), H(B, null, z(d.value, (e, t) => (V(), H("option", {
						key: t,
						value: t
					}, " 第 " + N(e.number) + " 章 · " + N(e.name), 9, hp))), 128))], 8, mp), [[as, r.value]])]),
					W("label", null, [t[12] ||= K("正文检索", -1), R(W("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[Y, i.value]])]),
					W("button", gp, [G(L(wc), { size: 16 }), t[13] ||= K("检索", -1)])
				]),
				W("div", _p, [
					W("label", null, [R(W("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[ns, a.value]]), t[14] ||= K(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (V(), H("small", vp, "已索引 " + N(c.value.vectors.indexed.toLocaleString()) + " / " + N(c.value.count.toLocaleString()) + " 段", 1)) : q("", !0),
					a.value ? (V(), H("small", yp, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : q("", !0)
				]),
				W("div", bp, [t[15] ||= W("small", null, "常用主题", -1), (V(), H(B, null, z([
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
				}, N(e), 9, xp)), 64))])
			], 32),
			u.value ? (V(), H("p", Sp, [K(N(u.value) + " ", 1), t[16] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)])) : l.value ? (V(), H(B, { key: 1 }, [
				W("div", Cp, [W("h2", wp, N(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (V(), H("p", Tp, " 未取得可用的语义候选，已按关键词搜索。 ")) : q("", !0),
				l.value.vectors?.status === "partial" ? (V(), H("p", Ep, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : q("", !0),
				W("div", Dp, [(V(!0), H(B, null, z(l.value.items, (e) => (V(), H("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					W("div", Op, [W("h3", null, N(s.value[e.book].name) + " · 第 " + N(s.value[e.book].chapters[e.chapter].number) + " 章 " + N(s.value[e.book].chapters[e.chapter].name), 1), W("span", kp, "本地段号 " + N(e.seq), 1)]),
					W("small", null, N(e.part) + "　" + N(e.heading), 1),
					e.summary ? (V(), H("blockquote", Ap, "中文摘要　" + N(e.summary), 1)) : q("", !0),
					W("p", jp, N(e.body), 1),
					W("div", Mp, [W("small", null, N(s.value[e.book].title) + " · Open RN · " + N(s.value[e.book].year) + " · CC BY 4.0", 1), W("div", Np, [
						W("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, Pp),
						W("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Fp),
						W("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, Ip)
					])])
				]))), 128)), l.value.items.length ? q("", !0) : (V(), H("p", Lp, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || L(o) ? (V(), H("div", Rp, [
					W("button", {
						id: "prev",
						disabled: L(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [G(L(Gs), { size: 17 }), t[18] ||= K("上一页", -1)], 8, zp),
					K(N(1 + Math.floor(L(o) / 8)) + " / " + N(Math.ceil(l.value.total / 8)), 1),
					W("button", {
						id: "next",
						disabled: L(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= K(" 下一页", -1), G(L(Ks), { size: 17 })], 8, Bp)
				])) : q("", !0)
			], 64)) : c.value ? (V(), H("div", Vp, [(V(!0), H(B, null, z(Object.entries(s.value), ([e, t], n) => (V(), H("a", {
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
			}, [W("div", Up, [(V(), U(Nr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), W("span", null, "OPEN RN　/　0" + N(n + 1), 1)]), W("div", null, [
				W("small", null, N(t.year) + " · " + N(t.edition) + " edition", 1),
				W("h2", null, N(t.name), 1),
				W("div", Wp, N(t.title), 1),
				W("div", Gp, [K(N(Object.keys(t.chapters).length) + " 章 · " + N(t.count.toLocaleString()) + " 段 ", 1), G(L(Ps), { size: 17 })])
			])], 12, Hp))), 128))])) : q("", !0),
			t[22] ||= W("div", { class: "spread" }, [W("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), W("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			W("details", Kp, [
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
				(V(!0), H(B, null, z(s.value, (e) => (V(), H("p", { key: e.url }, [
					W("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, N(e.title), 9, qp),
					K(" · " + N(e.year) + " · " + N(e.editors.join(" & ")) + " (eds.) · ", 1),
					W("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, Jp)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]), Xp = {
	key: 0,
	class: "panel"
}, Zp = {
	key: 1,
	class: "grid ecg-view"
}, Qp = { class: "panel" }, $p = { class: "spread" }, em = { class: "row" }, tm = ["disabled"], nm = ["value"], rm = {
	key: 0,
	value: "file",
	disabled: ""
}, im = ["value"], am = {
	id: "waveSource",
	class: "muted"
}, om = {
	class: "wave",
	id: "plot"
}, sm = { class: "spread line" }, cm = ["href"], lm = { class: "stack" }, um = { class: "panel" }, dm = { id: "prediction" }, fm = { class: "muted" }, pm = { class: "spread" }, mm = { class: "meter" }, hm = { class: "spread" }, gm = ["href"], _m = { key: 1 }, vm = { key: 0 }, ym = {
	key: 1,
	class: "line"
}, bm = { class: "panel" }, xm = { class: "row" }, Sm = ["disabled"], Cm = {
	id: "importStatus",
	role: "status"
}, wm = {
	key: 2,
	class: "loading"
}, Tm = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ I("0,1,2"), r = /* @__PURE__ */ I(t), i = /* @__PURE__ */ I([]), a = /* @__PURE__ */ I({}), o = /* @__PURE__ */ Xt(), s = /* @__PURE__ */ Xt(), c = /* @__PURE__ */ I(), l = /* @__PURE__ */ I(!1), u = /* @__PURE__ */ I(""), d = /* @__PURE__ */ I(""), f = /* @__PURE__ */ I(!1), p = J(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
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
		return Sr(m), (e, v) => (V(), H("div", null, [v[16] ||= W("div", { class: "heading" }, [W("h1", null, "十二导联心电样例"), W("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (V(), H("section", Xp, [K(N(d.value) + " ", 1), W("button", { onClick: m }, "重试")])) : s.value ? (V(), H("div", Zp, [W("section", Qp, [
			W("div", $p, [W("div", em, [R(W("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": v[0] ||= (e) => r.value = e,
				onChange: h
			}, [(V(!0), H(B, null, z(i.value, (e) => (V(), H("option", {
				value: e.id,
				key: e.id
			}, N(e.id.toUpperCase()), 9, nm))), 128)), r.value === "file" ? (V(), H("option", rm, "已导入教学波形")) : q("", !0)], 40, tm), [[as, r.value]]), R(W("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": v[1] ||= (e) => n.value = e
			}, [
				v[4] ||= W("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				v[5] ||= W("option", { value: "3,4,5" }, "加压导联", -1),
				v[6] ||= W("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				v[7] ||= W("option", { value: "all" }, "全部 12 导联", -1),
				(V(!0), H(B, null, z(s.value.wave.leads, (e, t) => (V(), H("option", {
					key: t,
					value: String(t)
				}, N(e), 9, im))), 128))
			], 512), [[as, n.value]])]), W("button", {
				class: "btn",
				onClick: v[2] ||= (e) => f.value = !f.value
			}, [(V(), U(Nr(f.value ? L(gc) : L(_c)), { size: 15 })), K(N(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			W("p", am, N(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + L(t).toUpperCase()), 1),
			W("div", om, [(V(), U(vu, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: p.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			W("div", sm, [v[8] ||= W("small", null, "10 秒　/　100 Hz　/　mV", -1), R(W("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, cm), [[xo, r.value !== "file"]])])
		]), W("aside", lm, [W("section", um, [W("h2", null, [G(L(Cc), { size: 20 }), v[9] ||= K("模型候选标签", -1)]), W("div", dm, [
			W("p", fm, N(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(V(!0), H(B, null, z(s.value.inference.candidates, (e) => (V(), H("div", {
				class: "line",
				key: e.entity
			}, [
				W("div", pm, [W("b", null, N(e.label) + "　" + N(L(Z)(e.entity)), 1), W("strong", null, N(e.score.toFixed(3)), 1)]),
				W("div", mm, [W("i", { style: le({ width: e.score * 100 + "%" }) }, null, 4)]),
				W("div", hm, [W("small", null, "阈值 " + N(e.threshold.toFixed(3)), 1), e.wiki_url ? (V(), H("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, gm)) : (V(), H("span", _m, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? q("", !0) : (V(), H("p", vm, N(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (V(), H("details", ym, [v[10] ||= W("summary", null, "数据集原始标注", -1), W("pre", null, N(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : q("", !0)
		])]), W("section", bm, [
			v[13] ||= W("h3", null, "导入教学波形", -1),
			v[14] ||= W("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			W("div", xm, [W("button", {
				id: "save",
				onClick: g
			}, [G(L(Zs), { size: 15 }), v[11] ||= K("导出示例", -1)]), W("button", {
				class: "primary",
				id: "open",
				onClick: v[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [G(L(Fc), { size: 15 }), v[12] ||= K("导入分析 ", -1)], 8, Sm)]),
			W("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: _
			}, null, 544),
			W("p", Cm, N(u.value), 1)
		])])])) : (V(), H("div", wm, [G(L(Ns)), v[15] ||= K("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function Em() {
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
var Dm = { class: "stack evaluate" }, Om = {
	__name: "Evaluation",
	setup(e) {
		return Sr(Em), (e, t) => (V(), H("div", Dm, [...t[0] ||= [W("div", { class: "spread" }, [W("div", null, [W("h1", null, "多跳问题完整回答率"), W("p", {
			id: "meta",
			class: "muted",
			role: "status"
		}, "读取本地评测记录…")]), W("div", { class: "row" }, [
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
}, km = { class: "network-view" }, Am = {
	key: 0,
	class: "panel atlas"
}, jm = { class: "spread atlas-tools" }, Mm = ["value"], Nm = ["value"], Pm = {
	class: "levels",
	"aria-label": "展开层数"
}, Fm = [
	"data-depth",
	"aria-pressed",
	"onClick"
], Im = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Lm = {
	key: 0,
	class: "panel"
}, Rm = {
	key: 1,
	id: "exploreArea"
}, zm = { class: "atlas-grid" }, Bm = { class: "map-wrap" }, Vm = { class: "map-key" }, Hm = { key: 0 }, Um = { class: "spread" }, Wm = { class: "tag" }, Gm = { class: "row map-nav" }, Km = ["href"], qm = ["href"], Jm = ["href"], Ym = { key: 0 }, Xm = ["data-index"], Zm = ["data-select", "onClick"], Qm = ["data-select", "onClick"], $m = ["data-ref"], eh = {
	key: 1,
	class: "muted"
}, th = { class: "map-note" }, nh = { key: 1 }, rh = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (Qc.value.has("QT") ? "QT" : Xc.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ I(2), i = /* @__PURE__ */ Xt(null), a = /* @__PURE__ */ Xt(null), o = /* @__PURE__ */ I(""), s = /* @__PURE__ */ I(), c = /* @__PURE__ */ I(), l = J(() => i.value?.source === "sqlite"), u = 0;
		function d(e) {
			location.hash = "network/" + e.target.value;
		}
		function f(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(Xl(e)) - [...n].indexOf(Xl(t)));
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
				i.value = r, await xn(), c === u && s.value && Ql(s.value, r, n, f);
			} catch (e) {
				u === c && (o.value = e.message);
			}
		}
		return Sr(() => {
			t && p(n.size > 2 ? 3 : 2);
		}), Er(() => u++), (e, u) => (V(), H("div", km, [u[6] ||= W("div", { class: "heading" }, [W("h1", null, "心电知识图谱"), W("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), L(t) ? (V(), H("section", Am, [W("div", jm, [
			W("label", null, [u[1] ||= K("中心术语 ", -1), W("select", {
				id: "origin",
				value: L(t),
				onChange: d
			}, [(V(!0), H(B, null, z(L(Xc), (e) => (V(), H("option", {
				key: e.id,
				value: e.id
			}, N(e.name) + " · " + N(e.id), 9, Nm))), 128))], 40, Mm)]),
			W("div", Pm, [(V(), H(B, null, z([
				1,
				2,
				3
			], (e) => W("button", {
				key: e,
				"data-depth": e,
				"aria-pressed": r.value === e,
				onClick: (t) => p(e)
			}, N(e) + " 层 ", 9, Fm)), 64))]),
			W("span", Im, N(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
		]), o.value ? (V(), H("p", Lm, [K(N(o.value) + " ", 1), W("button", {
			id: "reloadMap",
			onClick: u[0] ||= (e) => p(r.value)
		}, "重试")])) : i.value ? (V(), H("div", Rm, [W("div", zm, [W("div", Bm, [
			(V(), H("svg", {
				ref_key: "svg",
				ref: s,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			W("div", Vm, [
				u[2] ||= W("span", null, "中心", -1),
				u[3] ||= W("span", null, "直接关联", -1),
				u[4] ||= W("span", null, "间接关联", -1),
				L(n).size ? (V(), H("span", Hm, "引用路径")) : q("", !0)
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
		}, [a.value ? (V(), H(B, { key: 0 }, [
			W("div", Um, [W("h2", null, N(a.value.n.name), 1), W("span", Wm, N(a.value.n.kind), 1)]),
			W("div", Gm, [
				W("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Km),
				W("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, qm),
				a.value.n.id === L(t) ? q("", !0) : (V(), H("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, Jm))
			]),
			(V(!0), H(B, null, z(a.value.groups, (e) => (V(), H("section", {
				key: a.value.n.id + e.path,
				class: M({ "route-proof": e.path })
			}, [
				W("h3", null, N(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && L(n).size !== e.list.length ? (V(), H("small", Ym, "当前层数或版本未覆盖全部引用，请重新核对。")) : q("", !0),
				(V(!0), H(B, null, z(e.list, (e) => (V(), H("div", {
					key: L(Xl)(e),
					"data-index": [...L(n)].indexOf(L(Xl)(e)) + 1,
					class: M(["fact", { picked: e === a.value.focus }])
				}, [W("div", null, [
					W("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, N(L(Z)(e.from)), 9, Zm),
					W("span", null, N(e.predicate) + " → ", 1),
					W("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, N(L(Z)(e.to)), 9, Qm)
				]), W("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + N(e.support.split(".").pop()) + " 段 ↗ ", 9, $m)], 10, Xm))), 128)),
				!e.path && !e.list.length ? (V(), H("p", eh, "还没有已发布的关系。")) : q("", !0)
			], 2))), 128))
		], 64)) : q("", !0)], 512)]), W("div", th, " 拖动节点可调整布局，拖动空白处可平移。" + N(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + N(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : q("", !0)])) : (V(), H("p", nh, "暂无已发布的术语。"))]));
	}
}, ih = {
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
}, ah = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, oh = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, sh = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function ch(e) {
	return ih[e] || `未识别原因（${e || "unknown"}）`;
}
function lh(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function uh(e) {
	return e === "withdrawn" || e === "superseded";
}
function dh(e) {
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
function fh(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: lh(t).map((e) => ({
			code: e,
			label: ch(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: ch(t)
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
async function ph(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await Gc(() => t(e, n), {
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
async function mh(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function hh(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = fh(t);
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
var gh = ["open"], _h = { class: "form-grid" }, vh = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], yh = { id: "entityKeys" }, bh = ["value"], xh = { class: "form-grid" }, Sh = ["data-key", "onUpdate:modelValue"], Ch = ["onUpdate:modelValue"], wh = ["onClick"], Th = { class: "form-grid" }, Eh = ["onUpdate:modelValue"], Dh = ["onUpdate:modelValue"], Oh = ["value"], kh = ["data-key", "onUpdate:modelValue"], Ah = { class: "form-grid" }, jh = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], Mh = ["onClick"], Nh = ["onClick"], Ph = ["onClick"], Fh = {
	class: "edit-error",
	role: "status"
}, Ih = {
	__name: "Draft",
	props: {
		article: Object,
		existing: Boolean
	},
	emits: ["dirty", "save"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ I(!1), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(""), s = {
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
		let p = /* @__PURE__ */ I(f(n.article)), m = (e) => e.split("\n").map((e) => e.trim()).filter(Boolean);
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
		return (t, n) => (V(), H("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= W("summary", null, "编辑资料并另存草稿", -1),
			W("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + N(i.value ? "表单" : " JSON"), 1),
			R(W("div", {
				class: "fields",
				onInput: v
			}, [
				W("div", _h, [(V(), H(B, null, z(c, (t, n) => W("label", { key: n }, [K(N(t), 1), R(W("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, vh), [[us, p.value[n]]])])), 64))]),
				n[6] ||= W("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				W("datalist", yh, [(V(!0), H(B, null, z(p.value.entities, (e, t) => (V(), H("option", {
					value: e.id,
					key: t
				}, N(e.name), 9, bh))), 128))]),
				(V(!0), H(B, null, z(p.value.entities, (e, t) => (V(), H("fieldset", {
					class: "entity",
					key: t
				}, [
					W("legend", null, "实体 " + N(t + 1), 1),
					W("div", xh, [(V(), H(B, null, z(l, (t, n) => W("label", { key: n }, [K(N(t), 1), R(W("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, Sh), [[Y, e[n]]])])), 64)), W("label", null, [n[3] ||= K("别名（每行一个，可选）", -1), R(W("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, Ch), [[Y, e.aliases]])])]),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, wh)
				]))), 128)),
				W("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(V(!0), H(B, null, z(p.value.passages, (e, t) => (V(), H("fieldset", {
					class: "passage",
					key: t
				}, [
					W("legend", null, "证据段落 " + N(t + 1), 1),
					W("div", Th, [W("label", null, [n[4] ||= K("章节或页码", -1), R(W("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, Eh), [[Y, e.section]])]), W("label", null, [n[5] ||= K("段落类型", -1), R(W("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(V(), H(B, null, z(s, (e, t) => W("option", {
						key: t,
						value: t
					}, N(e), 9, Oh)), 64))], 40, Dh), [[as, e.kind]])])]),
					(V(), H(B, null, z(u, (t, n) => W("label", { key: n }, [K(N(t), 1), R(W("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, kh), [[Y, e[n]]])])), 64)),
					(V(!0), H(B, null, z(e.relations, (t, n) => (V(), H("fieldset", {
						class: "relation",
						key: n
					}, [
						W("legend", null, "关系 " + N(n + 1), 1),
						W("div", Ah, [(V(), H(B, null, z(d, (e, n) => W("label", { key: n }, [K(N(e), 1), R(W("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, jh), [[Y, t[n]]])])), 64))]),
						W("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, Mh)
					]))), 128)),
					W("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Nh),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Ph)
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
			R(W("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[xo, i.value], [Y, a.value]]),
			W("p", Fh, N(o.value), 1),
			W("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, gh));
	}
}, Lh = { class: "batch-outcome" }, Rh = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, zh = { "data-batch-count": "created" }, Bh = { "data-batch-count": "rejected" }, Vh = { "data-batch-count": "skipped" }, Hh = {
	key: 0,
	class: "muted"
}, Uh = {
	key: 1,
	class: "batch-section"
}, Wh = { class: "batch-items" }, Gh = { key: 0 }, Kh = { key: 1 }, qh = ["title"], Jh = {
	key: 2,
	class: "batch-section"
}, Yh = { class: "batch-items" }, Xh = {
	key: 0,
	class: "reason"
}, Zh = {
	key: 3,
	class: "batch-section"
}, Qh = { class: "batch-items" }, $h = { class: "reason" }, eg = /*#__PURE__*/ Sl({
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
		let t = e, n = J(() => fh(t.result || {}));
		return (t, r) => (V(), H("div", Lh, [
			W("div", Rh, [
				W("span", null, [W("b", zh, N(n.value.createdCount), 1), K(" " + N(e.createdLabel), 1)]),
				W("span", null, [W("b", Bh, N(n.value.rejectedCount), 1), r[0] ||= K(" 已拒绝", -1)]),
				W("span", null, [W("b", Vh, N(n.value.skippedCount), 1), r[1] ||= K(" 已跳过", -1)])
			]),
			n.value.total ? q("", !0) : (V(), H("p", Hh, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (V(), H("div", Uh, [r[2] ||= W("h4", null, "已创建", -1), W("ul", Wh, [(V(!0), H(B, null, z(n.value.ids, (t) => (V(), H("li", { key: t }, [e.createdMeta[t] ? (V(), H("span", Gh, [K(N(e.createdMeta[t].source) + " ", 1), W("small", null, "v" + N(e.createdMeta[t].version), 1)])) : (V(), H("span", Kh, "修订")), W("code", {
				class: "digest",
				title: t
			}, N(t), 9, qh)]))), 128))])])) : q("", !0),
			n.value.rejectedCount ? (V(), H("div", Jh, [r[3] ||= W("h4", null, "已拒绝", -1), W("ul", Yh, [(V(!0), H(B, null, z(n.value.rejected, (e) => (V(), H("li", { key: e.source }, [
				W("b", null, N(e.source), 1),
				(V(!0), H(B, null, z(e.reasons, (e) => (V(), H("span", {
					key: e.code,
					class: "reason"
				}, [K(N(e.label) + " ", 1), W("code", null, N(e.code), 1)]))), 128)),
				e.reasons.length ? q("", !0) : (V(), H("span", Xh, "未提供原因"))
			]))), 128))])])) : q("", !0),
			n.value.skippedCount ? (V(), H("div", Zh, [r[4] ||= W("h4", null, "已跳过", -1), W("ul", Qh, [(V(!0), H(B, null, z(n.value.skipped, (e) => (V(), H("li", { key: e.source }, [W("b", null, N(e.source), 1), W("span", $h, [K(N(e.label) + " ", 1), W("code", null, N(e.reason), 1)])]))), 128))])])) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]), tg = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, ng = { class: "row job-controls" }, rg = ["disabled"], ig = ["disabled"], ag = ["disabled"], og = ["disabled"], sg = ["disabled"], cg = ["disabled"], lg = ["disabled"], ug = {
	key: 0,
	class: "warn"
}, dg = {
	key: 1,
	role: "alert",
	class: "warn"
}, fg = {
	key: 2,
	role: "alert",
	class: "line"
}, pg = {
	key: 3,
	class: "muted"
}, mg = {
	key: 4,
	id: "jobs-loaded"
}, hg = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, gg = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, _g = ["data-job-id"], vg = { class: "spread" }, yg = { class: "row" }, bg = { class: "tag" }, xg = {
	key: 0,
	class: "warn"
}, Sg = { key: 0 }, Cg = {
	key: 0,
	class: "warn"
}, wg = {
	key: 2,
	class: "muted"
}, Tg = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, Eg = ["disabled"], Dg = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, Og = {
	key: 7,
	class: "muted"
}, kg = /*#__PURE__*/ Sl({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = Jc(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ I([]), f = /* @__PURE__ */ I(!1), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(!1), h = /* @__PURE__ */ I(""), g = /* @__PURE__ */ I(""), _ = /* @__PURE__ */ I(!1), v = /* @__PURE__ */ I(!1), y = /* @__PURE__ */ I(""), b = /* @__PURE__ */ I(0), x = /* @__PURE__ */ I(""), S = /* @__PURE__ */ I(), C = /* @__PURE__ */ I({}), w = /* @__PURE__ */ I([]), T = /* @__PURE__ */ I(!1), E = (e) => e.state === "queued" || e.state === "running", D = J(() => d.value.filter(E).length), ee = J(() => d.value.map((e) => ({
			...e,
			summary: hh(e)
		})));
		function O() {
			s && clearTimeout(s), s = null;
		}
		function k(e = 2e3) {
			r.disposed || _.value || (O(), s = r.timeout(() => {
				s = null, ie();
			}, e));
		}
		function A() {
			_.value = !0, O(), i.cancel(), p.value = !1, m.value = !1;
		}
		function j() {
			_.value = !1, ie();
		}
		async function te(e) {
			let t = e.filter((e) => !C.value[e]);
			if (!t.length) {
				w.value = [];
				return;
			}
			let n = o.start();
			T.value = !0;
			try {
				let { meta: e, failed: r } = await ph(t, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
				if (!n.current()) return;
				C.value = {
					...C.value,
					...e
				}, w.value = r;
			} finally {
				n.current() && (T.value = !1), n.end();
			}
		}
		async function ne(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !C.value[e]);
			t.length ? await te(t) : w.value = [];
		}
		function re() {
			!T.value && w.value.length && te([...w.value]);
		}
		async function ie(e = !1) {
			e || O();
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
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? k(2e3) : O(), ne(r);
			} catch (e) {
				if (Bc(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && k(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : Wc(u, e, {
					base: 2e3,
					max: 8e3
				}))) : h.value = e.status === 404 ? "当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。" : e.message;
			} finally {
				t.current() && (p.value = !1, m.value = !1), t.end();
			}
		}
		function ae(e) {
			l = Date.now() + e, b.value = Math.max(1, Math.ceil(e / 1e3)), c && clearInterval(c), c = setInterval(() => {
				b.value = Math.max(0, Math.ceil((l - Date.now()) / 1e3)), b.value || (clearInterval(c), c = null);
			}, 250);
		}
		async function oe(e) {
			if (v.value) return;
			if (b.value > 0) {
				y.value = `维护队列已满，约 ${b.value} 秒后再试。`;
				return;
			}
			y.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = dh(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await $("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), $c(e === "import" ? "已提交导入任务" : "已提交维护任务"), k(600);
			} catch (e) {
				if (Bc(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && ae(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function se(e) {
			try {
				let t = await mh(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return Sr(() => ie(!0)), Er(() => {
			c && clearInterval(c), O(), r.dispose();
		}), (e, t) => (V(), H("details", tg, [
			W("summary", null, "后台任务与维护反馈 · " + N(D.value) + " 项进行中", 1),
			t[8] ||= W("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			W("div", ng, [
				W("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: se
				}, null, 40, rg),
				W("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => oe("import")
				}, " 提交导入任务 ", 8, ig),
				W("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => oe("vectors")
				}, " 构建向量 ", 8, ag),
				W("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => oe("graph")
				}, " 同步图谱任务 ", 8, og),
				W("button", {
					type: "button",
					onClick: j,
					disabled: m.value
				}, "刷新任务", 8, sg),
				_.value ? (V(), H("button", {
					key: 1,
					type: "button",
					onClick: j
				}, "继续刷新")) : (V(), H("button", {
					key: 0,
					type: "button",
					onClick: A,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, cg))
			]),
			R(W("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, lg), [[Y, x.value]]),
			b.value ? (V(), H("p", ug, "维护队列已满，约 " + N(b.value) + " 秒后可重试。", 1)) : q("", !0),
			y.value ? (V(), H("p", dg, N(y.value), 1)) : q("", !0),
			h.value ? (V(), H("div", fg, [W("p", null, N(h.value), 1), W("button", {
				type: "button",
				onClick: t[4] ||= (e) => ie(!0)
			}, "重试")])) : q("", !0),
			!f.value && !h.value && p.value ? (V(), H("p", pg, "正在读取后台任务…")) : q("", !0),
			f.value ? (V(), H("div", mg, [d.value.length ? (V(), H("div", gg, [(V(!0), H(B, null, z(ee.value, (e) => (V(), H("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [W("div", vg, [W("div", yg, [W("span", bg, N(L(ah)[e.state] || e.state), 1), W("b", null, N(L(oh)[e.kind] || e.kind), 1)]), W("small", null, N(new Date(e.created).toLocaleString()) + " · " + N(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (V(), H("p", xg, [K(" 失败：" + N(L(sh)[e.error] || e.error || "未知错误"), 1), e.error ? (V(), H("code", Sg, N(e.error), 1)) : q("", !0)])) : e.summary?.import ? (V(), H(B, { key: 1 }, [e.summary.empty ? (V(), H("p", Cg, N(e.summary.text), 1)) : q("", !0), G(eg, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (V(), H("p", wg, N(e.summary.text), 1)) : q("", !0)], 8, _g))), 128))])) : (V(), H("p", hg, "暂无后台任务。"))])) : q("", !0),
			w.value.length ? (V(), H("p", Tg, [K(" 有 " + N(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), W("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: re
			}, N(T.value ? "正在重试…" : "重试读取来源信息"), 9, Eg)])) : q("", !0),
			g.value && f.value ? (V(), H("div", Dg, [
				t[5] ||= W("b", null, "任务刷新中断：", -1),
				K(N(g.value), 1),
				t[6] ||= W("br", null, null, -1),
				t[7] ||= W("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				W("button", {
					type: "button",
					onClick: j
				}, "立即刷新")
			])) : q("", !0),
			_.value ? (V(), H("p", Og, "已暂停自动刷新，后台任务仍在运行。")) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]), Ag = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, jg = { class: "spread" }, Mg = ["disabled"], Ng = {
	key: 0,
	class: "muted"
}, Pg = {
	key: 1,
	role: "alert",
	class: "line"
}, Fg = { class: "contract-top" }, Ig = {
	id: "contract-list",
	class: "list contract-list"
}, Lg = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], Rg = { class: "tag" }, zg = { key: 0 }, Bg = {
	key: 0,
	id: "contract-active"
}, Vg = { class: "spread" }, Hg = { class: "muted" }, Ug = { class: "tag" }, Wg = { key: 0 }, Gg = {
	key: 0,
	role: "alert",
	class: "warn"
}, Kg = {
	key: 1,
	class: "muted"
}, qg = { key: 2 }, Jg = {
	id: "contract-review-log",
	class: "review-log"
}, Yg = { class: "tag" }, Xg = {
	key: 3,
	class: "muted"
}, Zg = { id: "contract-review" }, Qg = { class: "row" }, $g = ["disabled"], e_ = ["disabled"], t_ = {
	key: 1,
	class: "muted"
}, n_ = { class: "spread" }, r_ = { key: 0 }, i_ = {
	key: 1,
	class: "tag"
}, a_ = {
	key: 2,
	class: "tag"
}, o_ = { class: "muted" }, s_ = { id: "contract-digest" }, c_ = {
	key: 0,
	class: "muted"
}, l_ = { class: "contract-fields" }, u_ = { for: "contract-source-type" }, d_ = ["disabled"], f_ = { for: "contract-edition" }, p_ = ["disabled"], m_ = { for: "contract-responsible" }, h_ = ["disabled"], g_ = { class: "check-label" }, __ = ["disabled"], v_ = { for: "contract-license" }, y_ = ["disabled"], b_ = ["for"], x_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], S_ = ["for"], C_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], w_ = ["for"], T_ = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], E_ = {
	key: 0,
	class: "muted"
}, D_ = { class: "row" }, O_ = ["disabled"], k_ = ["disabled"], A_ = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, j_ = { key: 0 }, M_ = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, N_ = {
	key: 1,
	class: "muted"
}, P_ = { id: "contract-batch-import" }, F_ = ["disabled"], I_ = ["disabled"], L_ = { class: "row" }, R_ = ["disabled"], z_ = {
	key: 0,
	role: "alert",
	class: "warn"
}, B_ = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, V_ = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, H_ = ["disabled"], U_ = /*#__PURE__*/ Sl({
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
		Er(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ I([]), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(!1), h = /* @__PURE__ */ I(""), g = /* @__PURE__ */ I(null), _ = /* @__PURE__ */ I(""), v = /* @__PURE__ */ I(""), y = /* @__PURE__ */ I(null), b = /* @__PURE__ */ I(""), x = /* @__PURE__ */ I({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ I(""), C = /* @__PURE__ */ I(!1), w = /* @__PURE__ */ I(""), T = /* @__PURE__ */ I(null), E = /* @__PURE__ */ I({}), D = /* @__PURE__ */ I([]), ee = /* @__PURE__ */ I(!1), O = "", k = J(() => l.value.find((e) => e.digest === n.digest)), A = J(() => l.value.find((e) => e.digest === v.value) || k.value);
		function j(e) {
			return (e?.passages || []).map((e, t) => ({
				passage: t + 1,
				chapter: e.section || "",
				page: "",
				locator: ""
			}));
		}
		function te() {
			let e = k.value?.declaration;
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
					})) : j(n.article)
				};
			} else x.value = {
				source_type: "textbook",
				license_scope: "",
				publication_allowed: !0,
				edition: "",
				responsible: "",
				locations: j(n.article)
			};
			y.value = null, h.value = "", b.value = "", O = "";
		}
		Vn([() => n.digest, () => k.value?.digest], () => {
			s.cancel(), v.value = "", te();
		}, { immediate: !0 }), Vn(x, () => {
			O && JSON.stringify(ie()) !== O && (y.value = null);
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
				if (Bc(e) || !t.current()) return;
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
				!Bc(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		Vn(A, (e) => {
			e ? re(e) : g.value = null;
		}, { immediate: !0 });
		function ie() {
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
		async function ae(e, t, n) {
			let r = s.start();
			try {
				return await $(t, n, void 0, { signal: r.signal });
			} finally {
				r.end();
			}
		}
		async function oe() {
			if (m.value || !n.article?.source) return;
			m.value = !0, h.value = "";
			let e = ie(), t = JSON.stringify(e);
			try {
				let n = await ae("preflight", "/api/admin/source-contracts/preflight", e);
				if (JSON.stringify(ie()) !== t) {
					h.value = "表单已更改，请重新预检。";
					return;
				}
				y.value = n, O = t, $c(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				Bc(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
			} finally {
				m.value = !1;
			}
		}
		async function se() {
			if (m.value || !n.article?.source) return;
			let e = n.article, t = n.digest;
			m.value = !0, h.value = "";
			try {
				let r = await ae("register", "/api/admin/source-contracts", ie());
				if (n.article !== e || n.digest !== t) return;
				v.value = r.digest, $c("来源契约已登记，等待审核"), await ne();
			} catch (e) {
				Bc(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function ce(e) {
			let t = A.value;
			if (m.value || !t) return;
			let n = t.source, r = t.digest;
			m.value = !0, h.value = "";
			try {
				if (await ae("review", "/api/admin/source-contracts/" + encodeURIComponent(n) + "/" + encodeURIComponent(r) + "/review", {
					decision: e,
					note: b.value
				}), A.value?.source !== n || A.value?.digest !== r) return;
				$c(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await ne();
			} catch (e) {
				Bc(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function le(e) {
			try {
				let t = await mh(e);
				if (t == null) return;
				S.value = t, w.value = "";
			} catch {
				w.value = "无法读取这个 JSON 文件。";
			}
		}
		async function ue(e, t) {
			if (!e.length) {
				D.value = [];
				return;
			}
			let { meta: n, failed: r } = await ph(e, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
			t?.aborted || (E.value = {
				...E.value,
				...n
			}, D.value = r);
		}
		async function de() {
			if (ee.value || !D.value.length) return;
			ee.value = !0;
			let e = c.start();
			try {
				await ue([...D.value], e.signal);
			} finally {
				ee.value = !1, e.end();
			}
		}
		async function fe() {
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
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await ue(n.created, t.signal), !t.current()))) return;
				$c("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!Bc(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return Sr(() => ne(!0)), (e, t) => (V(), H("section", Ag, [W("div", jg, [t[13] ||= W("div", null, [W("h3", { id: "source-approval-title" }, "来源审批与批次导入"), W("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), W("button", {
			type: "button",
			onClick: t[0] ||= (e) => ne(!0),
			disabled: d.value
		}, "刷新契约", 8, Mg)]), d.value && !u.value ? (V(), H("p", Ng, "正在读取来源契约…")) : f.value ? (V(), H("div", Pg, [W("p", null, N(f.value), 1), W("button", {
			type: "button",
			onClick: t[1] ||= (e) => ne(!0)
		}, "重试")])) : (V(), H(B, { key: 2 }, [
			W("div", Fg, [W("div", null, [t[15] ||= W("h4", null, "契约列表", -1), W("div", Ig, [(V(!0), H(B, null, z(l.value, (e) => (V(), H("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": A.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [W("span", null, [
				W("b", null, N(e.source), 1),
				t[14] ||= K(),
				W("small", null, N(e.digest.slice(0, 12)) + "…", 1)
			]), W("span", Rg, N(L(dl)[e.review_status] || e.review_status), 1)], 8, Lg))), 128)), l.value.length ? q("", !0) : (V(), H("small", zg, "暂无来源契约"))])]), W("div", null, [A.value ? (V(), H("div", Bg, [
				W("div", Vg, [W("h4", null, N(A.value.source) + " · " + N(A.value.digest.slice(0, 12)) + "…", 1), v.value ? (V(), H("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : q("", !0)]),
				W("p", Hg, [
					t[16] ||= K(" 审核状态：", -1),
					W("span", Ug, N(L(dl)[A.value.review_status] || A.value.review_status), 1),
					A.value.reviewer ? (V(), H("span", Wg, " · 审核人 " + N(A.value.reviewer), 1)) : q("", !0)
				]),
				_.value ? (V(), H("p", Gg, N(_.value), 1)) : q("", !0),
				g.value?.declaration ? (V(), H("p", Kg, [
					K(" 授权范围：" + N(g.value.declaration.license_scope), 1),
					t[17] ||= W("br", null, null, -1),
					K("版次：" + N(g.value.declaration.edition) + " · 责任人：" + N(g.value.declaration.responsible), 1)
				])) : q("", !0),
				g.value?.review_log?.length ? (V(), H("div", qg, [t[18] ||= W("h5", null, "审批记录", -1), W("ul", Jg, [(V(!0), H(B, null, z(g.value.review_log, (e) => (V(), H("li", { key: e.id }, [
					W("span", Yg, N(L(dl)[e.decision] || e.decision), 1),
					W("small", null, N(e.reviewer) + " · " + N(e.at), 1),
					W("p", null, N(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (V(), H("p", Xg, "暂无审批记录")) : q("", !0),
				W("div", Zg, [R(W("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[Y, b.value]]), W("div", Qg, [W("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => ce("approved")
				}, " 审核通过 ", 8, $g), W("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => ce("rejected")
				}, " 退回契约 ", 8, e_)])])
			])) : (V(), H("p", t_, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= W("hr", null, null, -1),
			n.article?.source ? (V(), H(B, { key: 0 }, [
				W("div", n_, [W("h4", null, [
					K(" 当前修订 · " + N(n.article.source) + " ", 1),
					n.version ? (V(), H("small", r_, "v" + N(n.version), 1)) : q("", !0),
					k.value ? (V(), H("span", i_, N(L(dl)[k.value.review_status] || k.value.review_status), 1)) : (V(), H("span", a_, "未登记契约"))
				]), W("span", o_, [t[19] ||= K("摘要 ", -1), W("code", s_, N(n.digest || "（保存后生成）"), 1)])]),
				k.value ? (V(), H("p", c_, [t[20] ||= K(" 这一内容摘要已有契约。 ", -1), W("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = k.value.digest
				}, "查看或审核")])) : q("", !0),
				W("form", {
					id: "contract-form",
					onSubmit: hs(oe, ["prevent"])
				}, [
					W("div", l_, [
						W("label", u_, [t[22] ||= K(" 来源类型 ", -1), R(W("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [pa("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, d_), [[as, x.value.source_type]])]),
						W("label", f_, [t[23] ||= K(" 版次 ", -1), R(W("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, p_), [[Y, x.value.edition]])]),
						W("label", m_, [t[24] ||= K(" 来源责任人 ", -1), R(W("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, h_), [[Y, x.value.responsible]])]),
						W("label", g_, [R(W("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, __), [[ns, x.value.publication_allowed]]), t[25] ||= K(" 允许公开发布 ", -1)])
					]),
					W("label", v_, [t[26] ||= K(" 授权范围 ", -1), R(W("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, y_), [[Y, x.value.license_scope]])]),
					W("fieldset", null, [
						t[27] ||= W("legend", null, "逐段出处", -1),
						t[28] ||= W("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(V(!0), H(B, null, z(x.value.locations, (e, t) => (V(), H("div", {
							key: t,
							class: "contract-location"
						}, [
							W("b", null, "第 " + N(t + 1) + " 段", 1),
							W("label", { for: "contract-chapter-" + t }, [K(" 第 " + N(t + 1) + " 段章节 ", 1), R(W("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, x_), [[Y, e.chapter]])], 8, b_),
							W("label", { for: "contract-page-" + t }, [K(" 第 " + N(t + 1) + " 段页码 ", 1), R(W("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, C_), [[Y, e.page]])], 8, S_),
							W("label", { for: "contract-locator-" + t }, [K(" 第 " + N(t + 1) + " 段原文定位 ", 1), R(W("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, T_), [[Y, e.locator]])], 8, w_)
						]))), 128)),
						x.value.locations.length ? q("", !0) : (V(), H("p", E_, "该修订没有段落，无法登记逐段出处。"))
					]),
					W("div", D_, [W("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, O_), W("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: se
					}, " 登记来源契约 ", 8, k_)])
				], 32),
				y.value ? (V(), H("div", A_, [y.value.ready ? (V(), H("p", j_, [...t[29] ||= [W("b", null, "预检通过。", -1), K("可以登记来源契约；登记后仍需审核。", -1)]])) : (V(), H(B, { key: 1 }, [W("p", null, [W("b", null, "预检未通过（" + N(y.value.reasons.length) + " 项）", 1)]), W("ul", null, [(V(!0), H(B, null, z(y.value.reasons, (e) => (V(), H("li", { key: e }, [K(N(L(ch)(e)) + " ", 1), W("code", null, N(e), 1)]))), 128))])], 64))])) : q("", !0),
				h.value ? (V(), H("p", M_, N(h.value), 1)) : q("", !0)
			], 64)) : (V(), H("p", N_, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= W("hr", null, null, -1),
			W("section", P_, [
				t[30] ||= W("h4", null, "来源契约批次导入", -1),
				t[31] ||= W("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				W("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: le
				}, null, 40, F_),
				R(W("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, I_), [[Y, S.value]]),
				W("div", L_, [W("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: fe
				}, N(C.value ? "正在导入…" : "导入来源契约批次"), 9, R_)]),
				w.value ? (V(), H("p", z_, N(w.value), 1)) : q("", !0),
				T.value ? (V(), H("div", B_, [G(eg, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (V(), H("p", V_, [K(" 有 " + N(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), W("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: ee.value,
					onClick: de
				}, N(ee.value ? "正在重试…" : "重试读取来源信息"), 9, H_)])) : q("", !0)])) : q("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]), W_ = { class: "admin-view" }, G_ = { class: "row" }, K_ = ["disabled"], q_ = ["disabled"], J_ = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, Y_ = ["disabled"], X_ = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Z_ = { class: "stack" }, Q_ = { class: "panel" }, $_ = { class: "list" }, ev = ["data-open", "onClick"], tv = { class: "tag" }, nv = { key: 0 }, rv = { class: "panel" }, iv = {
	id: "published-list",
	class: "list"
}, av = ["data-open", "onClick"], ov = { key: 0 }, sv = {
	class: "panel",
	id: "archive"
}, cv = { class: "list" }, lv = ["data-open", "onClick"], uv = { key: 0 }, dv = { class: "stack" }, fv = {
	key: 0,
	class: "loading"
}, pv = { class: "spread" }, mv = { class: "tag" }, hv = { class: "row" }, gv = ["data-open", "onClick"], _v = { class: "twocol line" }, vv = { class: "muted" }, yv = { key: 1 }, bv = {
	key: 0,
	class: "muted"
}, xv = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, Sv = {
	key: 2,
	class: "muted"
}, Cv = {
	key: 3,
	class: "muted"
}, wv = { class: "row" }, Tv = ["disabled"], Ev = ["disabled"], Dv = { key: 5 }, Ov = { class: "tag" }, kv = ["disabled"], Av = ["disabled"], jv = ["disabled"], Mv = {
	key: 9,
	class: "muted"
}, Nv = { class: "panel" }, Pv = { class: "list" }, Fv = ["data-open", "onClick"], Iv = { key: 1 }, Lv = {
	key: 1,
	class: "panel line",
	role: "alert"
}, Rv = ["disabled"], zv = {
	key: 2,
	class: "loading"
}, Bv = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ I(!1), n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(!1), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ Xt(null), s = /* @__PURE__ */ Xt(null), c = /* @__PURE__ */ I(!1), l = /* @__PURE__ */ I(), u = /* @__PURE__ */ I(!0), d = /* @__PURE__ */ I(""), f = Jc(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = J(() => o.value?.sources.map((e) => ({
			...e,
			match: _l(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = J(() => v.value.filter((e) => e.match.includes(_l(r.value)))), b = J(() => s.value?.current), x = J(() => b.value?.state === "draft");
		Er(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			Bc(e) || (e.status === 401 && (o.value = null, s.value = null), el(e));
		}
		async function C(e = !1) {
			let t = p.start();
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
				return t.current() ? (o.value = {
					sources: e,
					drafts: n,
					log: r,
					archive: i
				}, d.value = "", !0) : !1;
			} catch (e) {
				if (Bc(e) || !t.current()) return !1;
				throw d.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (o.value = null, s.value = null), e;
			} finally {
				e && (u.value = !1), t.end();
			}
		}
		Sr(async () => {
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
			let t = Jc();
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
				}, c.value = !1, await xn(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || Bc(e)) return;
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
					await xl(), u.current() && $c("已同步图谱");
					return;
				}
				if (e === "logout") {
					await cl(), _++;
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
						if (!uh(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (dl[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await $("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && await xl(), u.current() && $c("操作已记录");
			} catch (e) {
				u.current() && !Bc(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (V(), H("div", W_, [o.value ? (V(), H(B, { key: 0 }, [
			f[22] ||= W("div", { class: "heading" }, [W("h1", null, "资料维护"), W("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			W("div", G_, [
				W("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [G(L(vc), { size: 16 }), f[12] ||= K("新增资料", -1)]),
				W("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [G(L(yc), { size: 15 }), f[13] ||= K("同步 Neo4j", -1)], 8, K_),
				W("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [G(L(dc), { size: 15 }), f[14] ||= K("退出登录 ", -1)], 8, q_)
			]),
			d.value ? (V(), H("div", J_, [
				f[15] ||= W("b", null, "维护资料加载失败：", -1),
				K(N(d.value) + " ", 1),
				W("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, Y_)
			])) : q("", !0),
			G(kg, { onChanged: T }),
			W("div", X_, [W("aside", Z_, [
				W("div", Q_, [f[16] ||= W("h3", null, "修订队列", -1), W("div", $_, [(V(!0), H(B, null, z(o.value.drafts, (e) => (V(), H("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(N(e.source) + " v" + N(e.version) + " ", 1), W("span", tv, N(L(dl)[e.review] || e.review), 1)], 8, ev))), 128)), o.value.drafts.length ? q("", !0) : (V(), H("small", nv, "暂无草稿"))])]),
				W("div", rv, [
					f[17] ||= W("h3", null, "发布中的来源", -1),
					R(W("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[Y, r.value]]),
					W("div", iv, [(V(!0), H(B, null, z(y.value, (e) => (V(), H("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [K(N(e.source) + " ", 1), W("small", null, "v" + N(e.version) + " →", 1)], 8, av))), 128)), y.value.length ? q("", !0) : (V(), H("small", ov, "暂无匹配来源"))])
				]),
				W("div", sv, [f[18] ||= W("h3", null, "已下架的来源", -1), W("div", cv, [(V(!0), H(B, null, z(o.value.archive, (e) => (V(), H("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(N(e.source) + " ", 1), W("small", null, "v" + N(e.version) + " →", 1)], 8, lv))), 128)), o.value.archive.length ? q("", !0) : (V(), H("small", uv, "暂无下架资料"))])])
			]), W("div", dv, [
				W("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (V(), H("p", fv, "正在读取所选版本…")) : s.value ? (V(), H(B, { key: 1 }, [
					W("div", pv, [W("h2", null, N(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), W("span", mv, N(L(dl)[b.value?.state] || "待录入"), 1)]),
					W("div", hv, [(V(!0), H(B, null, z(s.value.history, (e) => (V(), H("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + N(e.version) + " " + N(L(dl)[e.state]), 9, gv))), 128))]),
					W("div", _v, [(V(!0), H(B, null, z([s.value.live, b.value?.article], (e, t) => (V(), H("div", { key: t }, [W("h3", null, N(t ? "选定版本" : "当前发布内容"), 1), e ? (V(), H(B, { key: 0 }, [
						K(N(e.title) + " ", 1),
						W("p", vv, N(e.entities.length) + " 个实体，" + N(e.passages.length) + " 个段落，" + N(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(V(!0), H(B, null, z(e.passages, (e) => (V(), H("p", { key: e.section }, N(e.summary), 1))), 128))
					], 64)) : (V(), H("p", yv, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (V(), H("p", bv, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : q("", !0),
					(V(), U(Ih, {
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
					a.value ? (V(), H("p", xv, N(a.value), 1)) : q("", !0),
					i.value ? (V(), H("p", Sv, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (V(), H("p", Cv, "审核与发布仅针对已保存的 v" + N(b.value.version) + "。", 1)) : q("", !0),
					x.value && !b.value.review ? (V(), H(B, { key: 4 }, [R(W("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[Y, n.value]]), W("div", wv, [W("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, Tv), W("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, Ev)])], 64)) : q("", !0),
					b.value?.review ? (V(), H("p", Dv, [W("span", Ov, N(L(dl)[b.value.review.decision]), 1), K("　" + N(b.value.review.note), 1)])) : q("", !0),
					x.value && b.value.review?.decision === "approved" ? (V(), H("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, kv)) : q("", !0),
					b.value?.state === "published" ? (V(), H("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, Av)) : q("", !0),
					L(Q)?.role === "admin" && L(uh)(b.value?.state) ? (V(), H("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, jv)) : q("", !0),
					L(uh)(b.value?.state) ? (V(), H("p", Mv, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : q("", !0)
				], 64)) : (V(), H(B, { key: 2 }, [f[19] ||= W("h2", null, "选择要维护的版本", -1), f[20] ||= W("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				G(U_, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				W("section", Nv, [f[21] ||= W("h3", null, "最近操作", -1), W("div", Pv, [(V(!0), H(B, null, z(o.value.log, (e, t) => (V(), H("div", {
					class: "spread",
					key: t
				}, [W("small", null, N(e.at) + " UTC　" + N(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (V(), H("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, N(e.action) + " · " + N(e.target.slice(0, 8)), 9, Fv)) : (V(), H("span", Iv, N(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (V(), H("div", Lv, [
			f[23] ||= W("h2", null, "维护资料加载失败", -1),
			W("p", null, N(d.value), 1),
			W("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, N(u.value ? "正在重试…" : "重试"), 9, Rv)
		])) : (V(), H("div", zv, "正在加载维护资料…"))]));
	}
}, Vv = { class: "board stack" }, Hv = { class: "heading spread" }, Uv = { class: "row" }, Wv = ["disabled"], Gv = ["disabled"], Kv = ["disabled"], qv = {
	key: 0,
	class: "panel error"
}, Jv = {
	key: 1,
	class: "loading"
}, Yv = {
	class: "cards",
	"aria-label": "核心指标"
}, Xv = { class: "metric" }, Zv = { key: 0 }, Qv = { key: 1 }, $v = { class: "metric" }, ey = { class: "metric" }, ty = { class: "metric" }, ny = { class: "metric accent" }, ry = { class: "metric" }, iy = { class: "panel" }, ay = { class: "spread section-head" }, oy = { class: "muted" }, sy = { class: "split sections" }, cy = { class: "chips" }, ly = { key: 0 }, uy = { class: "chips" }, dy = { key: 0 }, fy = { class: "chips" }, py = { class: "chips" }, my = { key: 0 }, hy = { class: "chips" }, gy = { class: "chip" }, _y = { class: "table-wrap" }, vy = { class: "table" }, yy = { class: "num" }, by = { class: "num" }, xy = { class: "num" }, Sy = { class: "link-cell" }, Cy = ["href"], wy = { key: 0 }, Ty = { class: "chips" }, Ey = {
	key: 1,
	class: "empty"
}, Dy = { class: "panel" }, Oy = { class: "spread section-head" }, ky = { class: "tag" }, Ay = {
	key: 0,
	class: "table-wrap"
}, jy = { class: "table" }, My = { class: "code" }, Ny = { class: "num" }, Py = { class: "num" }, Fy = { class: "num" }, Iy = {
	key: 1,
	class: "empty"
}, Ly = {
	key: 2,
	class: "empty"
}, Ry = { class: "panel" }, zy = { class: "spread section-head" }, By = {
	key: 0,
	class: "tag"
}, Vy = {
	key: 1,
	class: "tag warn"
}, Hy = { class: "muted" }, Uy = { class: "chips spec" }, Wy = { class: "chip" }, Gy = { class: "chip" }, Ky = { class: "chip" }, qy = { class: "chip" }, Jy = { class: "chip" }, Yy = { class: "chip" }, Xy = { class: "table-wrap" }, Zy = { class: "table" }, Qy = { class: "code" }, $y = { class: "bar-cell" }, eb = ["value", "aria-label"], tb = { class: "num" }, nb = { class: "num" }, rb = { class: "num" }, ib = { class: "num" }, ab = { class: "failures" }, ob = {
	key: 0,
	class: "muted"
}, sb = { key: 0 }, cb = { key: 1 }, lb = {
	key: 1,
	class: "empty"
}, ub = { class: "split sections" }, db = { class: "panel" }, fb = { class: "spread section-head" }, pb = {
	key: 0,
	class: "table-wrap"
}, mb = { class: "table compact" }, hb = { class: "num" }, gb = { class: "num" }, _b = { class: "num" }, vb = {
	key: 1,
	class: "empty"
}, yb = { class: "panel" }, bb = {
	key: 0,
	class: "history"
}, xb = {
	key: 1,
	class: "empty"
}, Sb = { class: "privacy" }, Cb = /*#__PURE__*/ Sl({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ I(null), n = /* @__PURE__ */ I(!1), r = /* @__PURE__ */ I(""), i = J(() => t.value?.online || {}), a = J(() => t.value?.offline?.report || {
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
		}, _ = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", v = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), y = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", b = (e) => dl[e] || e || "未知", x = (e) => f[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未使用", w = (e) => g[e] || e || "未记录", T = (e) => {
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
		})), ee = (e) => {
			let t = Object.values(e.arms || {}).map((e) => e.summary.complete_rate);
			return t.length ? Math.max(...t) : null;
		};
		async function O() {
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
		async function k(e) {
			try {
				e === "csv" ? await gl("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await gl("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				el(e);
			}
		}
		return Sr(O), (e, f) => (V(), H("div", Vv, [
			W("div", Hv, [W("div", null, [W("h1", null, [G(L(nc), { size: 28 }), f[2] ||= K("评测看板", -1)]), f[3] ||= W("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), W("div", Uv, [
				W("button", {
					type: "button",
					disabled: n.value,
					onClick: O
				}, [G(L(yc), {
					size: 15,
					class: M({ spin: n.value })
				}, null, 8, ["class"]), f[4] ||= K("刷新 ", -1)], 8, Wv),
				W("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[0] ||= (e) => k("json")
				}, [G(L(Zs), { size: 15 }), f[5] ||= K("导出 JSON ", -1)], 8, Gv),
				W("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[1] ||= (e) => k("csv")
				}, [G(L(Zs), { size: 15 }), f[6] ||= K("导出 CSV ", -1)], 8, Kv)
			])]),
			r.value ? (V(), H("div", qv, [
				G(L(Pc), { size: 18 }),
				W("span", null, N(r.value), 1),
				W("button", {
					type: "button",
					onClick: O
				}, "重试")
			])) : q("", !0),
			n.value && !t.value ? (V(), H("div", Jv, "正在汇总评测记录…")) : t.value ? (V(), H(B, { key: 2 }, [
				W("section", Yv, [
					W("div", Xv, [
						f[7] ||= W("span", null, "在线问答", -1),
						W("b", null, N(i.value.available ? v(i.value.total) : "—"), 1),
						i.value.available ? (V(), H("small", Zv, "已隔离 " + N(v(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (V(), H("small", Qv, "Langfuse：" + N(i.value.status), 1))
					]),
					W("div", $v, [
						f[8] ||= W("span", null, "回答完成率", -1),
						W("b", null, N(i.value.available ? _(i.value.answer_rate) : "—"), 1),
						W("small", null, N(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					W("div", ey, [
						f[9] ||= W("span", null, "端到端 P95", -1),
						W("b", null, N(i.value.available ? y(i.value.latency?.p95) : "—"), 1),
						W("small", null, N(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					W("div", ty, [
						f[10] ||= W("span", null, "节点调用", -1),
						W("b", null, N(i.value.available ? v(i.value.nodes_total) : "—"), 1),
						W("small", null, N(i.value.available ? v(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					W("div", ny, [
						f[11] ||= W("span", null, "独立多跳最佳完整率", -1),
						W("b", null, N(o.value ? _(u.value?.summary?.complete_rate) : "—"), 1),
						W("small", null, N(o.value ? u.value?.label : "尚未生成正式报告"), 1)
					]),
					W("div", ry, [
						f[12] ||= W("span", null, "独立题集", -1),
						W("b", null, N(o.value ? v(o.value.dataset.question_count) : "—"), 1),
						W("small", null, N(o.value ? o.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				W("section", iy, [W("div", ay, [f[13] ||= W("div", null, [W("h2", null, "在线运行"), W("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), W("span", { class: M(["tag", { warn: !i.value.available }]) }, N(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (V(), H(B, { key: 0 }, [
					W("p", oy, " 抽样 " + N(v(i.value.sampled)) + " 条根记录，排除合成评测 " + N(v(i.value.synthetic_excluded)) + " 条；当前统计 " + N(v(i.value.total)) + " 条，其中升级前或无来源标记 " + N(v(i.value.unmarked)) + " 条。" + N(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					W("div", sy, [
						W("div", null, [f[14] ||= W("h3", null, "回答状态", -1), W("div", cy, [(V(!0), H(B, null, z(i.value.status_counts, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [K(N(b(t)) + " ", 1), W("b", null, N(v(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? q("", !0) : (V(), H("small", ly, "暂无问答"))])]),
						W("div", null, [f[15] ||= W("h3", null, "检索路径", -1), W("div", uy, [(V(!0), H(B, null, z(i.value.routes, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [K(N(x(t)) + " ", 1), W("b", null, N(v(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? q("", !0) : (V(), H("small", dy, "暂无路径"))])]),
						W("div", null, [f[16] ||= W("h3", null, "选路来源", -1), W("div", fy, [(V(!0), H(B, null, z(i.value.decisions, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [K(N(S(t)) + " ", 1), W("b", null, N(v(e)), 1)]))), 128))])]),
						W("div", null, [f[17] ||= W("h3", null, "生成器", -1), W("div", py, [(V(!0), H(B, null, z(i.value.generators, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [K(N(w(t)) + " ", 1), W("b", null, N(v(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? q("", !0) : (V(), H("small", my, "暂无记录"))])]),
						W("div", null, [f[19] ||= W("h3", null, "降级与回退", -1), W("div", hy, [
							(V(!0), H(B, null, z(i.value.vectors, (e, t) => (V(), H("span", {
								key: t,
								class: "chip"
							}, [K(N(C(t)) + " ", 1), W("b", null, N(v(e)), 1)]))), 128)),
							W("span", gy, [f[18] ||= K("换路/回退 ", -1), W("b", null, N(v(i.value.fallback)), 1)]),
							(V(!0), H(B, null, z(D.value, (e) => (V(), H("span", {
								key: e.key,
								class: "chip"
							}, [K(N(e.title) + " ", 1), W("b", null, N(v(e.count)), 1)]))), 128))
						])])
					]),
					f[23] ||= W("div", { class: "subhead" }, [W("h3", null, "最近问答"), W("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					W("div", _y, [W("table", vy, [f[21] ||= W("thead", null, [W("tr", null, [
						W("th", null, "时间"),
						W("th", null, "追踪"),
						W("th", null, "状态"),
						W("th", null, "路径"),
						W("th", { class: "num" }, "耗时"),
						W("th", { class: "num" }, "引用"),
						W("th", { class: "num" }, "节点"),
						W("th")
					])], -1), W("tbody", null, [(V(!0), H(B, null, z(i.value.recent, (e) => (V(), H("tr", { key: e.trace_id }, [
						W("td", null, N(T(e.started_at)), 1),
						W("td", null, [W("code", null, N(e.trace_id.slice(0, 8)), 1)]),
						W("td", null, N(b(e.status)), 1),
						W("td", null, N(e.selected.map(x).join(" · ") || "—"), 1),
						W("td", yy, N(y(e.elapsed_ms)), 1),
						W("td", by, N(v(e.citations)), 1),
						W("td", xy, N(v(e.nodes)), 1),
						W("td", Sy, [E(e.trace_id) ? (V(), H("a", {
							key: 0,
							href: E(e.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [G(L(Qs), { size: 14 })], 8, Cy)) : q("", !0)])
					]))), 128)), i.value.recent.length ? q("", !0) : (V(), H("tr", wy, [...f[20] ||= [W("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (V(), H(B, { key: 0 }, [f[22] ||= W("div", { class: "subhead" }, [W("h3", null, "最近未完成"), W("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), W("div", Ty, [(V(!0), H(B, null, z(i.value.failed, (e) => (V(), H("span", {
						key: e.trace_id,
						class: "chip"
					}, [W("code", null, N(e.trace_id.slice(0, 8)), 1), K(" · " + N(b(e.status)), 1)]))), 128))])], 64)) : q("", !0)
				], 64)) : (V(), H("p", Ey, " 未连接到本机 Langfuse（" + N(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				W("section", Dy, [W("div", Oy, [f[24] ||= W("div", null, [W("h2", null, "LangGraph 节点耗时"), W("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), W("span", ky, N(v(d.value.length)) + " 类节点", 1)]), d.value.length ? (V(), H("div", Ay, [W("table", jy, [f[25] ||= W("thead", null, [W("tr", null, [
					W("th", null, "节点"),
					W("th", { class: "num" }, "调用"),
					W("th", { class: "num" }, "平均"),
					W("th", { class: "num" }, "P95"),
					W("th", null, "状态")
				])], -1), W("tbody", null, [(V(!0), H(B, null, z(d.value, (e) => (V(), H("tr", { key: e.name }, [
					W("td", null, [W("b", null, N(e.label), 1), W("small", My, N(e.name), 1)]),
					W("td", Ny, N(v(e.count)), 1),
					W("td", Py, N(y(e.avg)), 1),
					W("td", Fy, N(y(e.p95)), 1),
					W("td", null, [(V(!0), H(B, null, z(e.status, (e, t) => (V(), H("span", {
						key: t,
						class: M(["chip", { warn: t === "error" }])
					}, [K(N(h[t] || b(t)) + " ", 1), W("b", null, N(v(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (V(), H("p", Iy, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (V(), H("p", Ly, "Langfuse 未连接，节点统计暂不可用。"))]),
				W("section", Ry, [W("div", zy, [f[26] ||= W("div", null, [W("h2", null, "独立多跳对照"), W("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), o.value ? (V(), H("span", By, N(o.value.dataset.label), 1)) : (V(), H("span", Vy, "暂无报告"))]), o.value ? (V(), H(B, { key: 0 }, [
					W("p", Hy, [
						f[27] ||= K(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						W("code", null, N(o.value.dataset.digest.slice(0, 16)) + "…", 1),
						f[28] ||= K("。 ", -1)
					]),
					W("div", Uy, [
						W("span", Wy, [f[29] ||= K("题目 ", -1), W("b", null, N(o.value.dataset.question_count), 1)]),
						W("span", Gy, [f[30] ||= K("轮次 ", -1), W("b", null, N(o.value.rounds), 1)]),
						W("span", Ky, [f[31] ||= K("候选上限 ", -1), W("b", null, N(o.value.settings.candidate_limit), 1)]),
						W("span", qy, [f[32] ||= K("引用上限 ", -1), W("b", null, N(o.value.settings.limit), 1)]),
						W("span", Jy, [f[33] ||= K("生成器 ", -1), W("b", null, N(o.value.settings.generator), 1)]),
						W("span", Yy, [f[34] ||= K("重排 ", -1), W("b", null, N(o.value.settings.scorer === "rules" ? "未启用" : o.value.settings.scorer), 1)])
					]),
					W("div", Xy, [W("table", Zy, [f[35] ||= W("thead", null, [W("tr", null, [
						W("th", null, "检索方案"),
						W("th", null, "两跳完整"),
						W("th", null, "三跳完整"),
						W("th", null, "整体完整率"),
						W("th", { class: "num" }, "证据覆盖"),
						W("th", { class: "num" }, "引用精确"),
						W("th", { class: "num" }, "P50"),
						W("th", { class: "num" }, "P95")
					])], -1), W("tbody", null, [(V(!0), H(B, null, z(l.value, (e) => (V(), H("tr", {
						key: e.key,
						class: M({ best: e.best })
					}, [
						W("td", null, [W("b", null, N(e.label), 1), W("small", Qy, N(e.mode) + N(e.semantic ? " + vector" : ""), 1)]),
						W("td", null, N(e.summary.by_hops[2].complete) + "/" + N(e.summary.by_hops[2].total), 1),
						W("td", null, N(e.summary.by_hops[3].complete) + "/" + N(e.summary.by_hops[3].total), 1),
						W("td", $y, [W("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, eb), W("b", null, N(_(e.summary.complete_rate)), 1)]),
						W("td", tb, N(_(e.summary.evidence_recall)), 1),
						W("td", nb, N(_(e.summary.citation_precision)), 1),
						W("td", rb, N(y(e.summary.request_ms?.p50)), 1),
						W("td", ib, N(y(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					f[36] ||= W("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					W("details", ab, [W("summary", null, "未答全明细（" + N(o.value.missing.length) + " 条）", 1), (V(!0), H(B, null, z(l.value, (e) => (V(), H("div", {
						key: e.key,
						class: "failure-group"
					}, [
						W("h4", null, [K(N(e.label) + " ", 1), W("small", null, N(e.failed.length) + " / " + N(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? q("", !0) : (V(), H("p", ob, "全部答全。")),
						(V(!0), H(B, null, z(e.failed, (e) => (V(), H("p", {
							key: e.id,
							class: "failure"
						}, [
							W("b", null, N(e.id), 1),
							K(" · " + N(b(e.status)) + " · " + N(e.question) + " ", 1),
							e.missing.length ? (V(), H("small", sb, "缺失：" + N(e.missing.join("、")), 1)) : q("", !0),
							e.extra.length ? (V(), H("small", cb, "额外：" + N(e.extra.join("、")), 1)) : q("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (V(), H("p", lb, [...f[37] ||= [
					K(" 尚未生成独立多跳评测报告。运行 ", -1),
					W("code", null, "python -m benchmarks.independent_eval", -1),
					K(" 后刷新。 ", -1)
				]]))]),
				W("div", ub, [W("section", db, [W("div", fb, [f[38] ||= W("div", null, [W("h2", null, "Langfuse 离线评分"), W("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), W("span", { class: M(["tag", { warn: c.value !== "configured" }]) }, N(c.value), 3)]), s.value.length ? (V(), H("div", pb, [W("table", mb, [f[39] ||= W("thead", null, [W("tr", null, [
					W("th", null, "评分"),
					W("th", null, "组"),
					W("th", { class: "num" }, "数量"),
					W("th", { class: "num" }, "均值"),
					W("th", { class: "num" }, "P95")
				])], -1), W("tbody", null, [(V(!0), H(B, null, z(s.value, (e) => (V(), H("tr", { key: e.name }, [
					W("td", null, [W("code", null, N(e.name), 1)]),
					W("td", null, N(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					W("td", hb, N(v(e.n)), 1),
					W("td", gb, N(v(e.avg)), 1),
					W("td", _b, N(v(e.p95)), 1)
				]))), 128))])])])) : (V(), H("p", vb, "暂无离线评分，或 Langfuse 未连接。"))]), W("section", yb, [f[40] ||= W("div", { class: "spread section-head" }, [W("div", null, [W("h2", null, "评测历史"), W("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (V(), H("div", bb, [(V(!0), H(B, null, z(a.value.history, (e) => (V(), H("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					W("time", null, N(T(e.generated_at)), 1),
					W("strong", null, N(e.dataset.label), 1),
					W("small", null, N(e.rounds) + " 轮 · 最佳 " + N(_(ee(e))), 1)
				]))), 128))])) : (V(), H("p", xb, "暂无历史记录。"))])]),
				W("p", Sb, N(t.value.privacy), 1)
			], 64)) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-2bc7586c"]]), wb = {
	key: 0,
	class: "personal stack"
}, Tb = { class: "profile-head" }, Eb = { class: "avatar" }, Db = { class: "who" }, Ob = { class: "row" }, kb = ["disabled"], Ab = { class: "personal-grid" }, jb = { class: "stack" }, Mb = { class: "spread" }, Nb = { class: "muted" }, Pb = ["disabled"], Fb = {
	key: 0,
	class: "panel"
}, Ib = { class: "spread" }, Lb = { href: "#history" }, Rb = ["href"], zb = {
	key: 0,
	class: "muted"
}, Bb = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, Vb = {
	key: 0,
	role: "alert"
}, Hb = ["disabled"], Ub = {
	__name: "Profile",
	setup(e) {
		let t = Q.value, n = /* @__PURE__ */ I(t.nickname), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(null), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ I("");
		Sr(async () => {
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
		return (e, t) => L(Q) ? (V(), H("div", wb, [W("div", Tb, [
			W("div", Eb, N(Array.from(L(Q).nickname)[0]), 1),
			W("div", Db, [W("h1", null, N(L(Q).nickname), 1), W("div", Ob, [W("span", null, [G(L(Ec), { size: 14 }), K(" " + N(L(Q).role === "user" ? "普通用户" : "管理员"), 1)]), W("small", null, "@" + N(L(Q).username), 1)])]),
			W("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [G(L(dc), { size: 16 }), t[7] ||= K("退出登录", -1)], 8, kb)
		]), W("div", Ab, [W("div", jb, [W("form", {
			class: "panel",
			onSubmit: t[2] ||= hs((e) => l("nickname"), ["prevent"])
		}, [
			W("h2", null, [G(L(Ic)), t[8] ||= K("个人资料", -1)]),
			W("label", null, [t[9] ||= K("昵称", -1), R(W("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[Y, n.value]])]),
			W("div", Mb, [W("small", Nb, N(L(Q).created_at ? "加入于 " + (/* @__PURE__ */ new Date(L(Q).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), W("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === L(Q).nickname
			}, "保存昵称", 8, Pb)])
		], 32), L(Q).role === "user" ? (V(), H("section", Fb, [W("div", Ib, [W("h2", null, [G(L(bc)), t[10] ||= K("最近问答", -1)]), W("a", Lb, "全部记录 " + N(o.value?.total) + " →", 1)]), o.value ? (V(), H(B, { key: 0 }, [(V(!0), H(B, null, z(o.value.items, (e) => (V(), H("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [W("span", null, N(e.question), 1), G(L(Ps), { size: 16 })], 8, Rb))), 128)), o.value.total ? q("", !0) : (V(), H("p", zb, [...t[11] ||= [K("还没有保存过问答。", -1), W("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : q("", !0)])) : (V(), H("a", Bb, [t[12] ||= K("进入资料维护", -1), G(L(Ps))]))]), W("form", {
			class: "panel",
			onSubmit: t[6] ||= hs((e) => l("password"), ["prevent"])
		}, [
			W("h2", null, [G(L(ac)), t[13] ||= K("修改密码", -1)]),
			W("label", null, [t[14] ||= K("当前密码", -1), R(W("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, r.value]])]),
			W("label", null, [t[15] ||= K("新密码", -1), R(W("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, i.value]])]),
			W("label", null, [t[16] ||= K("确认新密码", -1), R(W("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[Y, a.value]])]),
			t[17] ||= W("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (V(), H("p", Vb, N(c.value), 1)) : q("", !0),
			W("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, Hb)
		], 32)])])) : q("", !0);
	}
}, Wb = {
	key: 0,
	class: "personal stack"
}, Gb = { class: "spread" }, Kb = ["disabled"], qb = { class: "records-grid" }, Jb = { class: "panel" }, Yb = {
	"aria-label": "搜索",
	class: "primary"
}, Xb = { class: "spread record-count" }, Zb = { class: "record-list" }, Qb = [
	"aria-pressed",
	"disabled",
	"onClick"
], $b = {
	key: 0,
	class: "spread pager"
}, ex = ["disabled"], tx = ["disabled"], nx = {
	class: "panel record-detail",
	"aria-live": "polite"
}, rx = {
	key: 0,
	role: "alert"
}, ix = { class: "spread" }, ax = { class: "tag" }, ox = { key: 0 }, sx = {
	key: 1,
	class: "turn-links"
}, cx = ["href"], lx = ["onClick", "href"], ux = {
	key: 2,
	class: "follow-options"
}, dx = ["onClick", "disabled"], fx = { class: "tag" }, px = { key: 0 }, mx = ["disabled", "data-ref"], hx = { key: 0 }, gx = { class: "spread" }, _x = ["disabled"], vx = ["disabled"], yx = {
	key: 2,
	class: "muted"
}, bx = {
	key: 3,
	class: "empty"
}, xx = 8, Sx = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I([]), i = /* @__PURE__ */ I(0), a = /* @__PURE__ */ I(0), o = /* @__PURE__ */ I(null), s = /* @__PURE__ */ I(null), c = /* @__PURE__ */ I(!1), l = /* @__PURE__ */ I(!1), u = /* @__PURE__ */ I(""), d = 0, f = 0, p = "", m = (e) => ({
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
					limit: xx,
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
					await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE"), e && (n.value = "", p = ""), history.replaceState(history.state, "", "#history"), await _(e ? 0 : a.value), $c(e ? "已清空我的问答记录" : "记录已删除");
				} catch (e) {
					el(e);
				} finally {
					l.value = !1;
				}
			}
		}
		function b(e) {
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
		async function x() {
			let e = s.value.context_entity;
			if (il.value = e && Qc.value.has(e) ? {
				parent: null,
				topic: e
			} : null, !e && s.value.parent) {
				let e = s.value;
				try {
					let { id: t, question: n, topics: r } = await $("/api/history/" + e.parent.id);
					if (e !== s.value || location.hash.split("/")[0] !== "#history") return;
					il.value = {
						parent: {
							id: t,
							question: n,
							topics: r
						},
						topic: ""
					};
				} catch (e) {
					return el(e);
				}
			}
			rl.value = s.value.question, location.hash = "ask";
		}
		return Sr(() => _(0, t.route.id)), (e, t) => L(Q)?.role === "user" ? (V(), H("div", Wb, [W("div", Gb, [t[7] ||= W("div", null, [W("h1", null, "历史问答"), W("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), W("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => y(!0)
		}, [G(L(Nc), { size: 16 }), t[6] ||= K("清空全部 ", -1)], 8, Kb)]), W("div", qb, [W("section", Jb, [
			W("form", {
				class: "record-search",
				onSubmit: hs(v, ["prevent"])
			}, [R(W("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: v
			}, null, 544), [[Y, n.value]]), W("button", Yb, [G(L(wc), { size: 18 })])], 32),
			W("div", Xb, [W("h3", null, [G(L(bc), { size: 16 }), t[8] ||= K("我的提问", -1)]), W("small", null, "共 " + N(i.value) + " 条", 1)]),
			W("div", Zb, [(V(!0), H(B, null, z(r.value, (e) => (V(), H("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => g(e.id)
			}, [W("span", null, N(e.parent_id ? "↳ " : "") + N(e.question), 1), W("small", null, N(h(e.created_at)) + " · " + N(m(e.mode)), 1)], 8, Qb))), 128))]),
			i.value > xx ? (V(), H("div", $b, [
				W("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => _(a.value - xx)
				}, "上一页", 8, ex),
				W("small", null, N(1 + a.value / xx) + " / " + N(Math.ceil(i.value / xx)), 1),
				W("button", {
					disabled: a.value + xx >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => _(a.value + xx)
				}, " 下一页 ", 8, tx)
			])) : q("", !0)
		]), W("section", nx, [u.value ? (V(), H("p", rx, N(u.value), 1)) : s.value ? (V(), H(B, { key: 1 }, [
			W("div", ix, [W("span", ax, N(m(s.value.mode)), 1), W("small", null, N(h(s.value.created_at)), 1)]),
			W("h2", null, N(s.value.question), 1),
			s.value.context_entity ? (V(), H("small", ox, "关联术语 · " + N(L(Z)(s.value.context_entity)), 1)) : q("", !0),
			s.value.parent || s.value.children.length ? (V(), H("div", sx, [s.value.parent ? (V(), H("a", {
				key: 0,
				onClick: t[4] ||= hs((e) => g(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + N(s.value.parent.question), 9, cx)) : q("", !0), (V(!0), H(B, null, z(s.value.children, (e) => (V(), H("a", {
				onClick: hs((t) => g(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + N(e.question), 9, lx))), 128))])) : q("", !0),
			s.value.topics.length ? (V(), H("div", ux, [t[9] ||= W("small", null, "接着问", -1), (V(!0), H(B, null, z(s.value.topics, (e) => (V(), H("button", {
				key: e.id,
				onClick: (t) => b(e.id),
				disabled: l.value
			}, [K(N(e.name) + " ", 1), G(L(Fs), { size: 14 })], 8, dx))), 128))])) : q("", !0),
			(V(!0), H(B, null, z(s.value.responses, (e, t) => (V(), H("article", { key: t }, [W("h3", null, [
				G(L(fc), { size: 17 }),
				K(N(m(e.method)), 1),
				W("span", fx, N(L(dl)[e.status] || e.status), 1)
			]), (V(!0), H(B, null, z(e.parts, (t, n) => (V(), H("div", { key: n }, [
				e.parts.length > 1 ? (V(), H("strong", px, N(n + 1) + ". " + N(t.question), 1)) : q("", !0),
				W("p", null, N(t.answer), 1),
				(V(!0), H(B, null, z(t.sources, (e) => (V(), H("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [K(N(e.title) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (V(), U(L(Fs), {
					key: 1,
					size: 13
				})) : (V(), H("span", hx, " · 原版本已失效"))], 8, mx))), 128))
			]))), 128))]))), 128)),
			W("div", gx, [W("button", {
				class: "primary",
				onClick: x,
				disabled: l.value
			}, [G(L(xc), { size: 15 }), t[10] ||= K("重新提问", -1)], 8, _x), W("button", {
				onClick: t[5] ||= (e) => y(!1),
				disabled: l.value
			}, [G(L(Nc), { size: 15 }), t[11] ||= K("删除记录", -1)], 8, vx)])
		], 64)) : c.value || o.value ? (V(), H("p", yx, "正在读取记录…")) : (V(), H("div", bx, [
			G(L(bc), { size: 42 }),
			W("h2", null, N(L(p) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= W("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : q("", !0);
	}
}, Cx = {
	key: 0,
	class: "loading"
}, wx = ["inert"], Tx = ["href"], Ex = { "aria-label": "主导航" }, Dx = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], Ox = { class: "side-bottom" }, kx = {
	key: 0,
	class: "db-widget"
}, Ax = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, jx = { class: "surface" }, Mx = { class: "bar" }, Nx = ["aria-expanded"], Px = { class: "crumb" }, Fx = { class: "bar-actions" }, Ix = ["href", "title"], Lx = ["aria-label", "title"], Rx = { id: "main" }, zx = {
	key: 0,
	class: "panel"
}, Bx = {
	key: 1,
	class: "loading"
}, Vx = { class: "disclaimer" }, Hx = { id: "inside" }, Ux = { class: "muted" }, Wx = { class: "tag" }, Gx = { class: "muted" }, Kx = {
	key: 0,
	class: "muted"
}, qx = { class: "muted" }, Jx = { class: "row" }, Yx = ["href"], Xx = ["href"], Zx = { key: 2 }, Qx = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
ys(/* @__PURE__ */ Sl({
	__name: "App",
	setup(e) {
		let t = J(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					fc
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
					Lc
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
				Tc
			]] : []]],
			["我的空间", Q.value ? [...Q.value.role === "user" ? [[
				"history",
				"历史问答",
				bc
			]] : [], [
				"profile",
				"个人中心",
				Ic
			]] : [[
				"login",
				"登录 / 注册",
				uc
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ I(location.hash), i = J(() => {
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
			ask: Af,
			wiki: cp,
			books: Yp,
			ecg: Tm,
			network: rh,
			admin: Bv,
			"admin-eval": Cb,
			profile: Ub,
			history: Sx,
			eval: Om
		};
		function o(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let s = J(() => i.value.page === "login"), c = J(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), l = J(() => c.value[1].find(([e]) => e === i.value.page)[1]), u = /* @__PURE__ */ I(!1), d = window.matchMedia("(max-width: 860px)"), f = /* @__PURE__ */ I(d.matches), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(!1);
		function h() {
			f.value = d.matches, m.value = !1;
		}
		let g = /* @__PURE__ */ I(localStorage.getItem("heartqa.motion") === "off");
		Vn(g, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let _ = /* @__PURE__ */ I(localStorage.getItem("heartqa.theme") === "night");
		Vn(_, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let v = /* @__PURE__ */ I(!1), y = /* @__PURE__ */ I(""), b = /* @__PURE__ */ I(), x = /* @__PURE__ */ Xt(null), S = /* @__PURE__ */ I(""), C = /* @__PURE__ */ I(!1), w = 0;
		async function T(e) {
			let t = ++w;
			if (x.value = null, S.value = "", C.value = !e, b.value.open || b.value.showModal(), e) try {
				let n = await $("/api/evidence/" + encodeURIComponent(e));
				t === w && b.value?.open && (x.value = n);
			} catch (e) {
				t === w && (S.value = e.message);
			}
		}
		function E(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && T(t);
		}
		async function D() {
			y.value = "";
			try {
				await xl(), v.value = !0;
			} catch (e) {
				y.value = e.message;
			}
		}
		function ee() {
			m.value = !1, b.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), v.value && xl().catch(el);
		}
		function O(e) {
			e.key === "Escape" && (m.value = !1);
		}
		return Vn(l, (e) => document.title = e + " · 心知", { immediate: !0 }), Sr(() => {
			window.addEventListener("hashchange", ee), window.addEventListener("keydown", O), d.addEventListener("change", h), sl().catch(el).finally(() => {
				u.value = !0, D();
			});
		}), Er(() => {
			window.removeEventListener("hashchange", ee), window.removeEventListener("keydown", O), d.removeEventListener("change", h);
		}), (e, d) => u.value ? s.value ? (V(), U(Yl, {
			key: 1,
			quiet: g.value,
			dark: _.value,
			onTheme: d[0] ||= (e) => _.value = !_.value
		}, null, 8, ["quiet", "dark"])) : (V(), H("div", {
			key: 2,
			class: M(["shell", {
				collapsed: p.value && !f.value,
				drawer: m.value
			}]),
			onClick: E
		}, [
			m.value ? (V(), H("div", {
				key: 0,
				class: "veil",
				onClick: d[1] ||= (e) => m.value = !1
			})) : q("", !0),
			W("aside", {
				class: "side",
				id: "sidebar",
				inert: f.value && !m.value
			}, [
				W("a", {
					class: "wordmark",
					href: o("ask"),
					onClick: d[2] ||= (e) => m.value = !1
				}, [G(El), d[11] ||= W("span", null, [K("心知 "), W("em", null, "HeartQA")], -1)], 8, Tx),
				W("nav", Ex, [(V(!0), H(B, null, z(t.value, ([e, t]) => (V(), H("section", { key: e }, [W("h3", null, N(e), 1), (V(!0), H(B, null, z(t, ([e, t, n]) => (V(), H("a", {
					key: e,
					href: o(e),
					onClick: d[3] ||= (e) => m.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(V(), U(Nr(n), { size: 20 })), W("span", null, N(t), 1)], 8, Dx))), 128))]))), 128))]),
				W("div", Ox, [L(Yc).inventory ? (V(), H("section", kx, [W("h3", null, [G(L(Xs), { size: 16 }), d[12] ||= K("本地知识库", -1)]), (V(!0), H(B, null, z([
					["知识实体", L(Yc).inventory.entities],
					["图谱关系", L(Yc).inventory.relations],
					["证据段落", L(Yc).inventory.passages]
				], ([e, t]) => (V(), H("p", { key: e }, [W("span", null, N(e), 1), W("b", null, N(t.toLocaleString("en-US")), 1)]))), 128))])) : q("", !0), W("a", Ax, [
					G(L(Ls), { size: 18 }),
					d[13] ||= W("span", null, "接口文档", -1),
					G(L(Fs), { size: 15 })
				])])
			], 8, wx),
			W("div", jx, [
				W("header", Mx, [
					W("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": f.value ? m.value : !p.value,
						onClick: d[4] ||= (e) => f.value ? m.value = !m.value : p.value = !p.value
					}, [G(L(mc), { size: 19 })], 8, Nx),
					W("div", Px, [
						W("span", null, N(c.value[0]), 1),
						G(L(Ks), { size: 15 }),
						W("strong", null, N(l.value), 1)
					]),
					W("div", Fx, [
						W("a", {
							class: "account-link",
							href: o(L(Q) ? "profile" : "login"),
							title: L(Q)?.username || "登录 / 注册"
						}, [G(L(Ic), { size: 16 }), W("span", null, N(L(Q)?.nickname || "登录"), 1)], 8, Ix),
						W("span", { class: M(["online", { offline: L(Yc).neo4j !== "ready" }]) }, [d[14] ||= W("i", null, null, -1), K(N(L(Yc).neo4j === "ready" ? "图谱在线" : v.value ? "文档模式" : "连接中"), 1)], 2),
						W("button", {
							class: "plain",
							onClick: d[5] ||= (e) => _.value = !_.value,
							"aria-label": _.value ? "浅色模式" : "深色模式",
							title: _.value ? "浅色模式" : "深色模式"
						}, [(V(), U(Nr(_.value ? L(Mc) : L(pc)), { size: 19 }))], 8, Lx),
						W("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: d[6] ||= (e) => T()
						}, [G(L(Js), { size: 20 })])
					])
				]),
				W("main", Rx, [!v.value && y.value ? (V(), H("section", zx, [W("p", null, N(y.value), 1), W("button", { onClick: D }, "重新连接")])) : v.value ? q("", !0) : (V(), H("div", Bx, [G(L(Ns), { class: "breath" }), d[15] ||= K(" 正在连接本地知识库…", -1)])), G(no, {
					name: "page",
					mode: "out-in"
				}, {
					default: Fn(() => [v.value ? (V(), U(Nr(a[i.value.page]), {
						key: L(n) || r.value,
						route: i.value
					}, null, 8, ["route"])) : q("", !0)]),
					_: 1
				})]),
				W("footer", Vx, [
					G(L(Ec), { size: 15 }),
					d[16] ||= K("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					d[17] ||= W("a", {
						href: "https://obophenotype.github.io/human-phenotype-ontology/",
						target: "_blank",
						rel: "noopener"
					}, "HPO 2026-12-09 ↗", -1)
				])
			]),
			W("dialog", {
				id: "details",
				ref_key: "dialog",
				ref: b,
				onClose: d[9] ||= (e) => /* @__PURE__ */ Yt(w) ? w.value++ : w++,
				onClick: d[10] ||= hs((e) => b.value.close(), ["self"])
			}, [W("div", Hx, [W("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: d[7] ||= (e) => b.value.close()
			}, [G(L(Rc), { size: 20 })]), C.value ? (V(), H(B, { key: 0 }, [
				d[19] ||= W("h2", null, "使用心知", -1),
				W("label", null, [R(W("input", {
					type: "checkbox",
					"onUpdate:modelValue": d[8] ||= (e) => g.value = e
				}, null, 512), [[ns, g.value]]), d[18] ||= K(" 减少动画效果", -1)]),
				d[20] ||= W("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				d[21] ||= W("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				d[22] ||= W("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				W("p", Ux, " 本机已发布 " + N(L(Yc).published_sources) + " 条来源记录，包含 " + N(L(Yc).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : x.value ? (V(), H(B, { key: 1 }, [
				W("span", Wx, N(x.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				W("h2", null, N(x.value.title), 1),
				W("p", Gx, N(x.value.publisher) + " / " + N(x.value.section), 1),
				d[25] ||= W("h3", { class: "line" }, "知识摘要", -1),
				W("p", null, N(x.value.summary), 1),
				d[26] ||= W("h3", null, "原文短摘", -1),
				W("blockquote", null, N(x.value.excerpt), 1),
				x.value.source.startsWith("hpo_") ? (V(), H("p", Kx, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : q("", !0),
				W("p", qx, [
					K(" 资料版本 v" + N(x.value.version) + " · 第 " + N(x.value.id.split(".").pop()) + " 段", 1),
					d[23] ||= W("br", null, null, -1),
					K("版本编号　" + N(x.value.revision), 1)
				]),
				W("div", Jx, [x.value.reading_url ? (V(), H("a", {
					key: 0,
					class: "btn",
					href: x.value.reading_url
				}, "对照教材原段", 8, Yx)) : q("", !0), W("a", {
					class: "primary btn",
					target: "_blank",
					rel: "noreferrer",
					href: x.value.url
				}, [d[24] ||= K("访问来源网站 ", -1), G(L(Qs), { size: 15 })], 8, Xx)])
			], 64)) : (V(), H("p", Zx, N(S.value || "正在回读当前发布版本…"), 1))])], 544),
			G(no, { name: "page" }, {
				default: Fn(() => [L(Zc) ? (V(), H("div", Qx, N(L(Zc)), 1)) : q("", !0)]),
				_: 1
			})
		], 2)) : (V(), H("div", Cx, "正在连接心知…"));
	}
}, [["__scopeId", "data-v-f3a9485b"]])).mount("#app");
