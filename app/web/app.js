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
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, ee = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = 1e4, T = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > te && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, ne = /-\w/g, E = /* @__PURE__ */ T((e) => e.replace(ne, (e) => e.slice(1).toUpperCase())), D = /\B([A-Z])/g, re = /* @__PURE__ */ T((e) => e.replace(D, "-$1").toLowerCase()), ie = /* @__PURE__ */ T((e) => e.charAt(0).toUpperCase() + e.slice(1)), ae = /* @__PURE__ */ T((e) => e ? `on${ie(e)}` : ""), oe = (e, t) => !Object.is(e, t), se = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, ce = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, le = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, ue = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, de, fe = () => de ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function pe(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? _e(r) : pe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var me = /;(?![^(]*\))/g, he = /:([^]+)/, ge = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function _e(e) {
	let t = {};
	return e.replace(ge, (e) => e.startsWith("/*") ? "" : e).split(me).forEach((e) => {
		if (e) {
			let n = e.split(he);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function O(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = O(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var ve = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function ye(e) {
	return !!e || e === "";
}
function be(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = we(e[i], t[i], n);
	return r;
}
function xe(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && we(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Se(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? xe(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !we(e[r], t[r], n)) return !1;
	}
	return Ee(e) === Ee(t);
}
function Ce(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function we(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? Ce(e, t, n, be) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : Ce(e, t, n, Se) : String(e) === String(t))));
}
function Te(e, t) {
	return e.findIndex((e) => we(e, t));
}
function Ee(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var De = (e) => !!(e && e.__v_isRef === !0), k = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? De(e) ? k(e.value) : JSON.stringify(e, Oe, 2) : String(e), Oe = (e, t) => De(t) ? Oe(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ke(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ke(e)) } : _(t) ? ke(t) : v(t) && !d(t) && !C(t) ? String(t) : t, ke = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, Ae, je = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Ae && (Ae.active ? (this.parent = Ae, this.index = (Ae.scopes || (Ae.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = Ae;
			try {
				return Ae = this, e();
			} finally {
				Ae = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = Ae, Ae = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (Ae === this) Ae = this.prevScope;
			else {
				let e = Ae;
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
function Me() {
	return Ae;
}
var A, Ne = /* @__PURE__ */ new WeakSet(), Pe = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Ae && (Ae.active ? Ae.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Ne.has(this) && (Ne.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Re(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Ze(this), Ve(this);
		let e = A, t = qe;
		A = this, qe = !0;
		try {
			return this.fn();
		} finally {
			He(this), A = e, qe = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) Ge(e);
			this.deps = this.depsTail = void 0, Ze(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Ne.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		Ue(this) && this.run();
	}
	get dirty() {
		return Ue(this);
	}
}, Fe = 0, Ie, Le;
function Re(e, t = !1) {
	e.flags |= 8, t ? (e.next = Le, Le = e) : (e.next = Ie, Ie = e);
}
function ze() {
	Fe++;
}
function Be() {
	if (--Fe > 0) return;
	if (Le) {
		let e = Le;
		for (Le = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Ie;) {
		let t = Ie;
		for (Ie = void 0; t;) {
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
function Ve(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function He(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), Ge(r), Ke(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Ue(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (We(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function We(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Qe) || (e.globalVersion = Qe, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Ue(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = A, r = qe;
	A = e, qe = !0;
	try {
		Ve(e);
		let n = e.fn(e._value);
		(t.version === 0 || oe(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		A = n, qe = r, He(e), e.flags &= -3;
	}
}
function Ge(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) Ge(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ke(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var qe = !0, Je = [];
function Ye() {
	Je.push(qe), qe = !1;
}
function Xe() {
	let e = Je.pop();
	qe = e === void 0 || e;
}
function Ze(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = A;
		A = void 0;
		try {
			t();
		} finally {
			A = e;
		}
	}
}
var Qe = 0, $e = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, et = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!A || !qe || A === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== A) t = this.activeLink = new $e(A, this), A.deps ? (t.prevDep = A.depsTail, A.depsTail.nextDep = t, A.depsTail = t) : A.deps = A.depsTail = t, tt(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = A.depsTail, t.nextDep = void 0, A.depsTail.nextDep = t, A.depsTail = t, A.deps === t && (A.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Qe++, this.notify(e);
	}
	notify(e) {
		ze();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			Be();
		}
	}
};
function tt(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) tt(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var nt = /* @__PURE__ */ new WeakMap(), rt = /* @__PURE__ */ Symbol(""), it = /* @__PURE__ */ Symbol(""), at = /* @__PURE__ */ Symbol("");
function ot(e, t, n) {
	if (qe && A) {
		let t = nt.get(e);
		t || nt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new et()), r.map = t, r.key = n), r.track();
	}
}
function st(e, t, n, r, i, a) {
	let o = nt.get(e);
	if (!o) {
		Qe++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (ze(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === at || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(at)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(rt)), f(e) && s(o.get(it)));
				break;
			case "delete":
				i || (s(o.get(rt)), f(e) && s(o.get(it)));
				break;
			case "set": f(e) && s(o.get(rt));
		}
	}
	Be();
}
function ct(e) {
	let t = /* @__PURE__ */ j(e);
	return t === e || (ot(t, "iterate", at), /* @__PURE__ */ Jt(e)) ? t : /* @__PURE__ */ qt(e) ? /* @__PURE__ */ Kt(e) ? t.map((e) => Qt(Zt(e))) : t.map(Qt) : t.map(Zt);
}
function lt(e) {
	return ot(e = /* @__PURE__ */ j(e), "iterate", at), e;
}
function ut(e, t) {
	return /* @__PURE__ */ qt(e) ? Qt(/* @__PURE__ */ Kt(e) ? Zt(t) : t) : Zt(t);
}
var dt = {
	__proto__: null,
	[Symbol.iterator]() {
		return ft(this, Symbol.iterator, (e) => ut(this, e));
	},
	concat(...e) {
		return ct(this).concat(...e.map((e) => d(e) ? ct(e) : e));
	},
	entries() {
		return ft(this, "entries", (e) => (e[1] = ut(this, e[1]), e));
	},
	every(e, t) {
		return ht(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return ht(this, "filter", e, t, (e) => e.map((e) => ut(this, e)), arguments);
	},
	find(e, t) {
		return ht(this, "find", e, t, (e) => ut(this, e), arguments);
	},
	findIndex(e, t) {
		return ht(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return ht(this, "findLast", e, t, (e) => ut(this, e), arguments);
	},
	findLastIndex(e, t) {
		return ht(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return ht(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return _t(this, "includes", e);
	},
	indexOf(...e) {
		return _t(this, "indexOf", e);
	},
	join(e) {
		return ct(this).join(e);
	},
	lastIndexOf(...e) {
		return _t(this, "lastIndexOf", e);
	},
	map(e, t) {
		return ht(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return vt(this, "pop");
	},
	push(...e) {
		return vt(this, "push", e);
	},
	reduce(e, ...t) {
		return gt(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return gt(this, "reduceRight", e, t);
	},
	shift() {
		return vt(this, "shift");
	},
	some(e, t) {
		return ht(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return vt(this, "splice", e);
	},
	toReversed() {
		return ct(this).toReversed();
	},
	toSorted(e) {
		return ct(this).toSorted(e);
	},
	toSpliced(...e) {
		return ct(this).toSpliced(...e);
	},
	unshift(...e) {
		return vt(this, "unshift", e);
	},
	values() {
		return ft(this, "values", (e) => ut(this, e));
	}
};
function ft(e, t, n) {
	let r = lt(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ Jt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => pt(a.next(), n), i !== mt[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => pt(a._next(), n);
	}
	return a;
}
function pt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var mt = Array.prototype;
function ht(e, t, n, r, i, a) {
	let o = lt(e), s = o !== e && !/* @__PURE__ */ Jt(e), c = o[t];
	if (c !== mt[t]) {
		let t = c.apply(e, a);
		return s ? Zt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, ut(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function gt(e, t, n, r) {
	let i = lt(e), a = i !== e && !/* @__PURE__ */ Jt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = ut(e, t)), n.call(this, t, ut(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? ut(e, c) : c;
}
function _t(e, t, n) {
	let r = /* @__PURE__ */ j(e);
	ot(r, "iterate", at);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Yt(n[0]) ? (n[0] = /* @__PURE__ */ j(n[0]), r[t](...n)) : i;
}
function vt(e, t, n = []) {
	Ye(), ze();
	let r = (/* @__PURE__ */ j(e))[t].apply(e, n);
	return Be(), Xe(), r;
}
var yt = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), bt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function xt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ j(this);
	return ot(t, "has", e), t.hasOwnProperty(e);
}
var St = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? Bt : zt : i ? Rt : Lt).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = dt[t])) return e;
			if (t === "hasOwnProperty") return xt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ M(e) ? e : n);
		if ((_(t) ? bt.has(t) : yt(t)) || (r || ot(e, "get", t), i)) return o;
		if (/* @__PURE__ */ M(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Wt(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Wt(o) : /* @__PURE__ */ Ht(o) : o;
	}
}, Ct = class extends St {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ qt(i);
			if (!/* @__PURE__ */ Jt(n) && !/* @__PURE__ */ qt(n) && (i = /* @__PURE__ */ j(i), n = /* @__PURE__ */ j(n)), !a && /* @__PURE__ */ M(i) && !/* @__PURE__ */ M(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ M(e) ? e : r);
		return e === /* @__PURE__ */ j(r) && s && (o ? oe(n, i) && st(e, "set", t, n, i) : st(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && st(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && bt.has(t) || ot(e, "has", t), n;
	}
	ownKeys(e) {
		return ot(e, "iterate", d(e) ? "length" : rt), Reflect.ownKeys(e);
	}
}, wt = class extends St {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Tt = /* @__PURE__ */ new Ct(), Et = /* @__PURE__ */ new wt(), Dt = /* @__PURE__ */ new Ct(!0), Ot = (e) => e, kt = (e) => Reflect.getPrototypeOf(e);
function At(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ j(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Ot : t ? Qt : Zt;
		return !t && ot(a, "iterate", l ? it : rt), s(Object.create(u), { next() {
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
function jt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Mt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ j(r), a = /* @__PURE__ */ j(n);
			e || (oe(n, a) && ot(i, "get", n), ot(i, "get", a));
			let { has: o } = kt(i), s = t ? Ot : e ? Qt : Zt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && ot(/* @__PURE__ */ j(t), "iterate", rt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ j(n), i = /* @__PURE__ */ j(t);
			return e || (oe(t, i) && ot(r, "has", t), ot(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ j(a), s = t ? Ot : e ? Qt : Zt;
			return !e && ot(o, "iterate", rt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: jt("add"),
		set: jt("set"),
		delete: jt("delete"),
		clear: jt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ j(this), r = kt(n), i = /* @__PURE__ */ j(e), a = !t && !/* @__PURE__ */ Jt(e) && !/* @__PURE__ */ qt(e) ? i : e;
			return r.has.call(n, a) || oe(e, a) && r.has.call(n, e) || oe(i, a) && r.has.call(n, i) || (n.add(a), st(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ Jt(n) || /* @__PURE__ */ qt(n) || (n = /* @__PURE__ */ j(n));
			let r = /* @__PURE__ */ j(this), { has: i, get: a } = kt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ j(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? oe(n, s) && st(r, "set", e, n, s) : st(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ j(this), { has: n, get: r } = kt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ j(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && st(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ j(this), t = e.size !== 0, n = e.clear();
			return t && st(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = At(r, e, t);
	}), n;
}
function Nt(e, t) {
	let n = Mt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Pt = { get: /* @__PURE__ */ Nt(!1, !1) }, Ft = { get: /* @__PURE__ */ Nt(!1, !0) }, It = { get: /* @__PURE__ */ Nt(!0, !1) }, Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap(), zt = /* @__PURE__ */ new WeakMap(), Bt = /* @__PURE__ */ new WeakMap();
function Vt(e) {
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
function Ht(e) {
	return /* @__PURE__ */ qt(e) ? e : Gt(e, !1, Tt, Pt, Lt);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return Gt(e, !1, Dt, Ft, Rt);
}
// @__NO_SIDE_EFFECTS__
function Wt(e) {
	return Gt(e, !0, Et, It, zt);
}
function Gt(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Vt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return /* @__PURE__ */ qt(e) ? /* @__PURE__ */ Kt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function qt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Yt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function j(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ j(t) : e;
}
function Xt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && ce(e, "__v_skip", !0), e;
}
var Zt = (e) => v(e) ? /* @__PURE__ */ Ht(e) : e, Qt = (e) => v(e) ? /* @__PURE__ */ Wt(e) : e;
// @__NO_SIDE_EFFECTS__
function M(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function N(e) {
	return $t(e, !1);
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	return $t(e, !0);
}
function $t(e, t) {
	return /* @__PURE__ */ M(e) ? e : new en(e, t);
}
var en = class {
	constructor(e, t) {
		this.dep = new et(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ j(e), this._value = t ? e : Zt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ Jt(e) || /* @__PURE__ */ qt(e);
		e = n ? e : /* @__PURE__ */ j(e), oe(e, t) && (this._rawValue = e, this._value = n ? e : Zt(e), this.dep.trigger());
	}
};
function F(e) {
	return /* @__PURE__ */ M(e) ? e.value : e;
}
var tn = {
	get: (e, t, n) => t === "__v_raw" ? e : F(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ M(i) && !/* @__PURE__ */ M(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function nn(e) {
	return /* @__PURE__ */ Kt(e) ? e : new Proxy(e, tn);
}
var rn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new et(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Qe - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && A !== this) return Re(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return We(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function an(e, t, n = !1) {
	let r, i;
	return h(e) ? r = e : (r = e.get, i = e.set), new rn(r, i, n);
}
var on = {}, sn = /* @__PURE__ */ new WeakMap(), cn = void 0;
function ln(e, t = !1, n = cn) {
	if (n) {
		let t = sn.get(n);
		t || sn.set(n, t = []), t.push(e);
	}
}
function un(e, n, i = t) {
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ Jt(e) || o === !1 || o === 0 ? dn(e, 1) : dn(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ M(e) ? (g = () => e.value, y = /* @__PURE__ */ Jt(e)) : /* @__PURE__ */ Kt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Kt(e) || /* @__PURE__ */ Jt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ M(e)) return e.value;
		if (/* @__PURE__ */ Kt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Ye();
			try {
				_();
			} finally {
				Xe();
			}
		}
		let t = cn;
		cn = m;
		try {
			return f ? f(e, 3, [v]) : e(v);
		} finally {
			cn = t;
		}
	} : r, n && o) {
		let e = g, t = o === !0 ? Infinity : o;
		g = () => dn(e(), t);
	}
	let x = Me(), S = () => {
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
	let C = b ? Array(e.length).fill(on) : on, w = (e) => {
		if (m.flags & 1 && (m.dirty || e)) {
			if (n) {
				let t = m.run();
				if (e || o || y || (b ? t.some((e, t) => oe(e, C[t])) : oe(t, C))) {
					let e = cn;
					Ye();
					try {
						_ && _(), cn = m;
						let e = [
							t,
							C === on ? void 0 : b && C[0] === on ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						cn = e, Xe();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Pe(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => ln(e, !1, m), _ = m.onStop = () => {
		let e = sn.get(m);
		if (e) {
			if (f) f(e, 4);
			else for (let t of e) t();
			sn.delete(m);
		}
	}, n ? a ? w(!0) : C = m.run() : l ? l(w.bind(null, !0), !0) : m.run(), S.pause = m.pause.bind(m), S.resume = m.resume.bind(m), S.stop = S, S;
}
function dn(e, t = Infinity, n) {
	if (t <= 0 || !v(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ M(e)) dn(e.value, t, n);
	else if (d(e)) for (let r = 0; r < e.length; r++) dn(e[r], t, n);
	else if (p(e) || f(e)) e.forEach((e) => {
		dn(e, t, n);
	});
	else if (C(e)) {
		for (let r in e) dn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && dn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function fn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		mn(e, t, n);
	}
}
function pn(e, t, n, r) {
	if (h(e)) {
		let i = fn(e, t, n, r);
		return i && y(i) && i.catch((e) => {
			mn(e, t, n, void 0, !0);
		}), i;
	}
	if (d(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(pn(e[a], t, n, r));
		return i;
	}
}
function mn(e, n, r, i = !0, a = !1) {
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
			Ye(), fn(s, null, 10, [
				e,
				i,
				o
			]), Xe();
			return;
		}
	}
	hn(e, r, o, i, c);
}
function hn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var gn = [], _n = -1, vn = [], yn = null, bn = 0, xn = /* @__PURE__ */ Promise.resolve(), Sn = null;
function Cn(e) {
	let t = Sn || xn;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function wn(e) {
	let t = _n + 1, n = gn.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = gn[r], a = Mn(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Tn(e) {
	if (!(e.flags & 1)) {
		let t = Mn(e), n = gn[gn.length - 1];
		!n || !(e.flags & 2) && t >= Mn(n) ? gn.push(e) : gn.splice(wn(t), 0, e), e.flags |= 1, En();
	}
}
function En() {
	Sn ||= xn.then(Nn);
}
function Dn(e) {
	if (!d(e)) yn && e.id === -1 ? yn.splice(bn + 1, 0, e) : e.flags & 1 || (vn.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) vn.push(e[t]);
	En();
}
function On(e, t, n, r = _n + 1) {
	for (; r < gn.length; r++) {
		let n = gn[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			gn.splice(r, 1), r = e ? r - 1 : _n, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function kn(e, t, n = 0) {
	if (vn.length) {
		let e = vn, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < vn.length; i++) {
				let a = vn[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? vn[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => Mn(e) - Mn(t));
		if (vn.length = r, yn) {
			for (let e = 0; e < i.length; e++) yn.push(i[e]);
			return;
		}
		for (yn = i, bn = 0; bn < yn.length; bn++) {
			let e = yn[bn];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		yn = null, bn = 0;
	}
}
var An = !1;
function jn(e, t) {
	if (An) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(vn);
	e(), An = !0;
	try {
		On(void 0, t), kn(void 0, n, t);
	} finally {
		An = !1;
	}
}
var Mn = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id;
function Nn(e) {
	try {
		for (_n = 0; _n < gn.length; _n++) {
			let e = gn[_n];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), fn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; _n < gn.length; _n++) {
			let e = gn[_n];
			e && (e.flags &= -2);
		}
		_n = -1, gn.length = 0, kn(e), Sn = null, (gn.length || vn.length) && Nn(e);
	}
}
var Pn = null, Fn = null;
function In(e) {
	let t = Pn;
	return Pn = e, Fn = e && e.type.__scopeId || null, t;
}
function Ln(e, t = Pn, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && oa(-1);
		let i = In(t), a = na.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = na.length; e > a; e--) ia();
			In(i), r._d && oa(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function I(e, n) {
	if (Pn === null) return e;
	let r = Ba(Pn), i = e.dirs ||= [];
	for (let e = 0; e < n.length; e++) {
		let [a, o, s, c = t] = n[e];
		a && (h(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && dn(o), i.push({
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
function Rn(e, t, n, r) {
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
		u && (Ye(), pn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Xe());
	}
}
function zn(e, t) {
	if (Ta) {
		let n = Ta.provides, r = Ta.parent && Ta.parent.provides;
		r === n && (n = Ta.provides = Object.create(r)), n[e] = t;
	}
}
function Bn(e, t, n = !1) {
	let r = Ea();
	if (r || si) {
		let i = si ? si._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && h(t) ? t.call(r && r.proxy) : t;
	}
}
var Vn = /* @__PURE__ */ Symbol.for("v-scx"), Hn = () => Bn(Vn);
function Un(e, t, n) {
	return Wn(e, t, n);
}
function Wn(e, n, i = t) {
	let { immediate: a, deep: o, flush: c, once: l } = i, u = s({}, i), d = n && a || !n && c !== "post", f;
	if (Ma) {
		if (c === "sync") {
			let e = Hn();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = r, e.resume = r, e.pause = r, e;
		}
	}
	let p = Ta;
	u.call = (e, t, n) => pn(e, p, t, n);
	let m = !1;
	c === "post" ? u.scheduler = (e) => {
		e.i = p, zi(e, p && p.suspense);
	} : c !== "sync" && (m = !0, u.scheduler = (e, t) => {
		t ? e() : Tn(e);
	}), u.augmentJob = (e) => {
		n && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = un(e, n, u);
	return Ma && (f ? f.push(h) : d && h()), h;
}
function Gn(e, t, n) {
	let r = this.proxy, i = g(e) ? e.includes(".") ? Kn(r, e) : () => r[e] : e.bind(r, r), a;
	h(t) ? a = t : (a = t.handler, n = t);
	let o = ka(this), s = Wn(i, a.bind(r), n);
	return o(), s;
}
function Kn(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var qn = /* @__PURE__ */ Symbol("_vte"), Jn = (e) => e.__isTeleport, Yn = /* @__PURE__ */ Symbol("_leaveCb"), Xn = /* @__PURE__ */ Symbol("_enterCb");
function Zn() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return wr(() => {
		e.isMounted = !0;
	}), Dr(() => {
		e.isUnmounting = !0;
	}), e;
}
var Qn = [Function, Array], $n = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: Qn,
	onEnter: Qn,
	onAfterEnter: Qn,
	onEnterCancelled: Qn,
	onBeforeLeave: Qn,
	onLeave: Qn,
	onAfterLeave: Qn,
	onLeaveCancelled: Qn,
	onBeforeAppear: Qn,
	onAppear: Qn,
	onAfterAppear: Qn,
	onAppearCancelled: Qn
}, er = {
	name: "BaseTransition",
	props: $n,
	setup(e, { slots: t }) {
		let n = Ea(), r = Zn();
		return () => {
			let i = t.default && cr(t.default(), !0), a = i && i.length ? tr(i) : n.subTree ? G() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ j(e), { mode: s } = o;
			if (r.isLeaving) return ar(a);
			let c = or(a);
			if (!c) return ar(a);
			let l = ir(c, o, r, n);
			c.type !== ea && sr(c, l);
			let u = n.subTree && or(n.subTree);
			if (u && u.type !== ea && !la(u, c) && lr(n.subTree)) {
				let e = ir(u, o, r, n);
				if (sr(u, e), s === "out-in" && c.type !== ea) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, Tn(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, ar(a);
				s === "in-out" && c.type !== ea ? e.delayLeave = (e, t, n) => {
					let i = rr(r, u);
					i[String(u.key)] = u, e[Yn] = () => {
						t(), e[Yn] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function tr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== ea) {
			t = n;
			break;
		}
	}
	return t;
}
var nr = er;
function rr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function ir(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: f, onLeave: p, onAfterLeave: m, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = rr(n, e), S = (e, t) => {
		e && pn(e, r, 9, t);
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
			t[Yn] && t[Yn](!0);
			let a = x[b];
			if (a && la(e, a)) {
				let e = a.el[Yn];
				if (!e) {
					let t = lr(a);
					e = t && t.el[Yn];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[Yn]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[Xn] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[Xn] = void 0);
			};
			let s = e[Xn].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Xn] && t[Xn](!0), n.isUnmounting) return r();
			S(f, [t]);
			let a = !1;
			t[Yn] = (n) => {
				a || (a = !0, r(), S(n ? h : m, [t]), t[Yn] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[Yn].bind(null, !1);
			x[i] = e, p ? C(p, [t, o]) : o();
		},
		clone(e) {
			let i = ir(e, t, n, r);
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
function ar(e) {
	if (gr(e)) return e = ma(e), e.children = null, e;
}
function or(e) {
	if (!gr(e)) return Jn(e.type) && e.children ? tr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && h(n.default)) return n.default();
	}
}
function sr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		sr(Jn(n.type) && or(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && sr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === R && d(e.children)) {
		let n = mi(e.children, !1);
		n && sr(n, t);
	}
}
function cr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === R ? (o.patchFlag & 128 && i++, r = r.concat(cr(o.children, t, s))) : (t || o.type !== ea) && r.push(s == null ? o : ma(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function lr(e) {
	if (e.component) return lr(e.component.subTree);
	if (e.type === R) {
		let t = d(e.children) && mi(e.children, !1);
		return t ? lr(t) : void 0;
	}
	if (e.type !== ea) return e;
}
function ur(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function dr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var fr = /* @__PURE__ */ new WeakMap();
function pr(e, n, r, a, o = !1) {
	if (d(e)) {
		e.forEach((e, t) => pr(e, n && (d(n) ? n[t] : n), r, a, o));
		return;
	}
	if (hr(a) && !o) {
		a.shapeFlag & 512 && a.type.__asyncResolved && a.component.subTree.component && pr(e, n, r, a.component.subTree);
		return;
	}
	let s = a.shapeFlag & 4 ? Ba(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ j(v), b = v === t ? i : (e) => !dr(_, e) && u(y, e), x = (e, t) => !(t && dr(_, t));
	if (m != null && m !== p) {
		if (mr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ M(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) fn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ M(p);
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
					i(), fr.delete(e);
				};
				t.id = -1, fr.set(e, t), zi(t, r);
			} else mr(e), i();
		}
	}
}
function mr(e) {
	let t = fr.get(e);
	t && (t.flags |= 8, fr.delete(e));
}
fe().requestIdleCallback, fe().cancelIdleCallback;
var hr = (e) => !!e.type.__asyncLoader, gr = (e) => e.type.__isKeepAlive;
function _r(e, t) {
	yr(e, "a", t);
}
function vr(e, t) {
	yr(e, "da", t);
}
function yr(e, t, n = Ta) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (xr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) gr(e.parent.vnode) && br(r, t, n, e), e = e.parent;
	}
}
function br(e, t, n, r) {
	let i = xr(t, e, r, !0), a = xr("um", () => c(r[t], i), n);
	a.flags = 16;
}
function xr(e, t, n = Ta, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ye();
			let i = ka(n), a = pn(t, n, e, r);
			return i(), Xe(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var Sr = (e) => (t, n = Ta) => {
	Ma && e !== "sp" || xr(e, (...e) => t(...e), n);
}, Cr = Sr("bm"), wr = Sr("m"), Tr = Sr("bu"), Er = Sr("u"), Dr = Sr("bum"), Or = Sr("um"), kr = Sr("sp"), Ar = Sr("rtg"), jr = Sr("rtc");
function Mr(e, t = Ta) {
	xr("ec", e, t);
}
var Nr = "components", Pr = /* @__PURE__ */ Symbol.for("v-ndc");
function Fr(e) {
	return g(e) ? Ir(Nr, e, !1) || e : e || Pr;
}
function Ir(e, t, n = !0, r = !1) {
	let i = Pn || Ta;
	if (i) {
		let n = i.type;
		if (e === Nr) {
			let e = Va(n, !1);
			if (e && (e === t || e === E(t) || e === ie(E(t)))) return n;
		}
		let a = Lr(i[e] || n[e], t) || Lr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Lr(e, t) {
	return e && (e[t] || e[E(t)] || e[ie(E(t))]);
}
function L(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Kt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ Jt(e), s = /* @__PURE__ */ qt(e), e = lt(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Qt(Zt(e[n])) : Zt(e[n]) : e[n], n, void 0, a && a[n]);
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
var Rr = (e) => e ? ja(e) ? Ba(e) : Rr(e.parent) : null, zr = /* @__PURE__ */ s(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Rr(e.parent),
	$root: (e) => Rr(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => Jr(e),
	$forceUpdate: (e) => e.f ||= () => {
		Tn(e.update);
	},
	$nextTick: (e) => e.n ||= Cn.bind(e.proxy),
	$watch: (e) => Gn.bind(e)
}), Br = (e, n) => e !== t && !e.__isScriptSetup && u(e, n), Vr = {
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
			else if (Br(i, n)) return s[n] = 1, i[n];
			else if (a !== t && u(a, n)) return s[n] = 2, a[n];
			else if (u(o, n)) return s[n] = 3, o[n];
			else if (r !== t && u(r, n)) return s[n] = 4, r[n];
			else Ur && (s[n] = 0);
		}
		let d = zr[n], f, p;
		if (d) return n === "$attrs" && ot(e.attrs, "get", ""), d(e);
		if ((f = c.__cssModules) && (f = f[n])) return f;
		if (r !== t && u(r, n)) return s[n] = 4, r[n];
		if (p = l.config.globalProperties, u(p, n)) return p[n];
	},
	set({ _: e }, n, r) {
		let { data: i, setupState: a, ctx: o } = e;
		return Br(a, n) ? (a[n] = r, !0) : i !== t && u(i, n) ? (i[n] = r, !0) : u(e.props, n) || n[0] === "$" && n.slice(1) in e ? !1 : (o[n] = r, !0);
	},
	has({ _: { data: e, setupState: n, accessCache: r, ctx: i, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(r[c] || e !== t && c[0] !== "$" && u(e, c) || Br(n, c) || u(o, c) || u(i, c) || u(zr, c) || u(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? u(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
};
function Hr(e) {
	return d(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
var Ur = !0;
function Wr(e) {
	let t = Jr(e), n = e.proxy, i = e.ctx;
	Ur = !1, t.beforeCreate && Kr(t.beforeCreate, e, "bc");
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: ee, renderTracked: te, renderTriggered: T, errorCaptured: ne, serverPrefetch: E, expose: D, inheritAttrs: re, components: ie, directives: ae, filters: oe } = t;
	if (u && Gr(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Ht(t));
	}
	if (Ur = !0, o) for (let e in o) {
		let t = o[e], a = K({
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
	if (c) for (let e in c) qr(c[e], i, n, e);
	if (l) {
		let e = h(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			zn(t, e[t]);
		});
	}
	f && Kr(f, e, "c");
	function se(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (se(Cr, p), se(wr, m), se(Tr, g), se(Er, _), se(_r, y), se(vr, b), se(Mr, ne), se(jr, te), se(Ar, T), se(Dr, S), se(Or, w), se(kr, E), d(D)) {
		if (D.length) {
			let t = e.exposed ||= {};
			D.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	ee && e.render === r && (e.render = ee), re != null && (e.inheritAttrs = re), ie && (e.components = ie), ae && (e.directives = ae), E && ur(e);
}
function Gr(e, t, n = r) {
	d(e) && (e = $r(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? Bn(r.from || n, r.default, !0) : Bn(r.from || n) : Bn(r), /* @__PURE__ */ M(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Kr(e, t, n) {
	pn(d(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function qr(e, t, n, r) {
	let i = r.includes(".") ? Kn(n, r) : () => n[r];
	if (g(e)) {
		let n = t[e];
		h(n) && Un(i, n);
	} else if (h(e)) Un(i, e.bind(n));
	else if (v(e)) {
		if (d(e)) e.forEach((e) => qr(e, t, n, r));
		else {
			let r = h(e.handler) ? e.handler.bind(n) : t[e.handler];
			h(r) && Un(i, r, e);
		}
	}
}
function Jr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Yr(c, e, o, !0)), Yr(c, t, o)), v(t) && a.set(t, c), c;
}
function Yr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Yr(e, a, n, !0), i && i.forEach((t) => Yr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Xr[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var Xr = {
	data: Zr,
	props: ni,
	emits: ni,
	methods: ti,
	computed: ti,
	beforeCreate: ei,
	created: ei,
	beforeMount: ei,
	mounted: ei,
	beforeUpdate: ei,
	updated: ei,
	beforeDestroy: ei,
	beforeUnmount: ei,
	destroyed: ei,
	unmounted: ei,
	activated: ei,
	deactivated: ei,
	errorCaptured: ei,
	serverPrefetch: ei,
	components: ti,
	directives: ti,
	watch: ri,
	provide: Zr,
	inject: Qr
};
function Zr(e, t) {
	return t ? e ? function() {
		return s(h(e) ? e.call(this, this) : e, h(t) ? t.call(this, this) : t);
	} : t : e;
}
function Qr(e, t) {
	return ti($r(e), $r(t));
}
function $r(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function ei(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function ti(e, t) {
	return e ? s(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ni(e, t) {
	return e ? d(e) && d(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : s(/* @__PURE__ */ Object.create(null), Hr(e), Hr(t ?? {})) : t;
}
function ri(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = s(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = ei(e[r], t[r]);
	return n;
}
function ii() {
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
var ai = 0;
function oi(e, t) {
	return function(n, r = null) {
		h(n) || (n = s({}, n)), r != null && !v(r) && (r = null);
		let i = ii(), a = /* @__PURE__ */ new WeakSet(), o = [], c = !1, l = i.app = {
			_uid: ai++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Wa,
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
					let u = l._ceVNode || U(n, r);
					return u.appContext = i, s === !0 ? s = "svg" : s === !1 && (s = void 0), o && t ? t(u, a) : e(u, a, s), c = !0, l._container = a, a.__vue_app__ = l, Ba(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				c && (pn(o, l._instance, 16), e(null, l._container), delete l._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, l;
			},
			runWithContext(e) {
				let t = si;
				si = l;
				try {
					return e();
				} finally {
					si = t;
				}
			}
		};
		return l;
	};
}
var si = null, ci = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${E(t)}Modifiers`] || e[`${re(t)}Modifiers`];
function li(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && ci(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(le)));
	let c, l = i[c = ae(n)] || i[c = ae(E(n))];
	!l && o && (l = i[c = ae(re(n))]), l && pn(l, e, 6, a);
	let u = i[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, pn(u, e, 6, a);
	}
}
var ui = /* @__PURE__ */ new WeakMap();
function di(e, t, n = !1) {
	let r = n ? ui : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, c = !1;
	if (!h(e)) {
		let r = (e) => {
			let n = di(e, t, !0);
			n && (c = !0, s(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !c ? (v(e) && r.set(e, null), null) : (d(a) ? a.forEach((e) => o[e] = null) : s(o, a), v(e) && r.set(e, o), o);
}
function fi(e, t) {
	return !e || !a(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), u(e, t[0].toLowerCase() + t.slice(1)) || u(e, re(t)) || u(e, t));
}
function pi(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: s, attrs: c, emit: l, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = In(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = ga(u.call(t, e, d, f, m, p, h)), y = c;
		} else {
			let e = t;
			v = ga(e.length > 1 ? e(f, {
				attrs: c,
				slots: s,
				emit: l
			}) : e(f, null)), y = t.props ? c : hi(c);
		}
	} catch (t) {
		na.length = 0, mn(t, e, 1), v = U(ea);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(o) && (y = gi(y, a)), b = ma(b, y, !1, !0));
	}
	return n.dirs && (b = ma(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && sr(Jn(b.type) && or(b) || b, n.transition), v = b, In(_), v;
}
function mi(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (ca(r)) {
			if (r.type !== ea || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var hi = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || a(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, gi = (e, t) => {
	let n = {};
	for (let r in e) o(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function _i(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? vi(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (yi(o, r, n) && !fi(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || vi(r, o, l) : !!o;
	return !1;
}
function vi(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!u(e, a) || yi(t, e, a) && !fi(n, a)) return !0;
	}
	return !1;
}
function yi(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && v(r) && v(i) ? !we(r, i) : r !== i;
}
function bi({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var xi = {}, Si = () => Object.create(xi), Ci = (e) => Object.getPrototypeOf(e) === xi;
function wi(e, t, n, r = !1) {
	let i = {}, a = Si();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Ei(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ Ut(i) : e.type.props ? i : a, e.attrs = a;
}
function Ti(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ j(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (fi(e.emitsOptions, o)) continue;
				let d = t[o];
				if (c) {
					if (u(a, o)) d !== a[o] && (a[o] = d, l = !0);
					else {
						let t = E(o);
						i[t] = Di(c, s, t, d, e, !1);
					}
				} else d !== a[o] && (a[o] = d, l = !0);
			}
		}
	} else {
		Ei(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (u(t, a) || (r = re(a)) !== a && u(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Di(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && u(t, e) || (delete a[e], l = !0);
	}
	l && st(e.attrs, "set", "");
}
function Ei(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (ee(t)) continue;
		let l = n[t], d;
		a && u(a, d = E(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : fi(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ j(r), i = c || t;
		for (let t = 0; t < o.length; t++) {
			let s = o[t];
			r[s] = Di(a, n, s, i[s], e, !u(i, s));
		}
	}
	return s;
}
function Di(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = u(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && h(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = ka(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === re(n)) && (r = !0));
	}
	return r;
}
var Oi = /* @__PURE__ */ new WeakMap();
function ki(e, r, i = !1) {
	let a = i ? Oi : r.propsCache, o = a.get(e);
	if (o) return o;
	let c = e.props, l = {}, f = [], p = !1;
	if (!h(e)) {
		let t = (e) => {
			p = !0;
			let [t, n] = ki(e, r, !0);
			s(l, t), n && f.push(...n);
		};
		!i && r.mixins.length && r.mixins.forEach(t), e.extends && t(e.extends), e.mixins && e.mixins.forEach(t);
	}
	if (!c && !p) return v(e) && a.set(e, n), n;
	if (d(c)) for (let e = 0; e < c.length; e++) {
		let n = E(c[e]);
		Ai(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = E(e);
		if (Ai(t)) {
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
function Ai(e) {
	return e[0] !== "$" && !ee(e);
}
var ji = (e) => e === "_" || e === "_ctx" || e === "$stable", Mi = (e) => d(e) ? e.map(ga) : [ga(e)], Ni = (e, t, n) => {
	if (t._n) return t;
	let r = Ln((...e) => Mi(t(...e)), n);
	return r._c = !1, r;
}, Pi = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (ji(n)) continue;
		let i = e[n];
		if (h(i)) t[n] = Ni(n, i, r);
		else if (i != null) {
			let e = Mi(i);
			t[n] = () => e;
		}
	}
}, Fi = (e, t) => {
	let n = Mi(t);
	e.slots.default = () => n;
}, Ii = (e, t, n) => {
	for (let r in t) (n || !ji(r)) && (e[r] = t[r]);
}, Li = (e, t, n) => {
	let r = e.slots = Si();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Ii(r, t, n), n && ce(r, "_", e, !0)) : Pi(t, r);
	} else t && Fi(e, t);
}, Ri = (e, n, r) => {
	let { vnode: i, slots: a } = e, o = !0, s = t;
	if (i.shapeFlag & 32) {
		let e = n._;
		e ? r && e === 1 ? o = !1 : Ii(a, n, r) : (o = !n.$stable, Pi(n, a)), s = n;
	} else n && (Fi(e, n), s = { default: 1 });
	if (o) for (let e in a) !ji(e) && s[e] == null && delete a[e];
}, zi = Qi;
function Bi(e) {
	return Vi(e);
}
function Vi(e, i) {
	let a = fe();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !la(e, t) && (i = be(e), ge(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case $i:
				y(e, t, r, i);
				break;
			case ea:
				b(e, t, r, i);
				break;
			case ta:
				e ?? x(t, r, i, s);
				break;
			case R:
				ie(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? ae(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, Se);
		}
		d != null && a ? pr(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && pr(e.ref, null, o, e, !0);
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) te(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), E(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, te = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && ne(e.children, d, null, r, i, Hi(e, a), s, u), _ && Rn(e, null, r, "created"), T(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !ee(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && ba(f, r, e);
		}
		_ && Rn(e, null, r, "beforeMount");
		let v = Wi(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Zi] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && zi(() => {
			try {
				f && ba(f, r, e), v && g.enter(d), _ && Rn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, T = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Xi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				T(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, ne = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? _a(e[l]) : ga(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, E = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Ui(r, !1), (g = h.onVnodeBeforeUpdate) && ba(g, r, n, e), f && Rn(n, e, r, "beforeUpdate"), r && Ui(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? D(e.dynamicChildren, d, l, r, i, Hi(n, a), o) : s || de(e, n, l, null, r, i, Hi(n, a), o, !1), u > 0) {
			if (u & 16) re(l, m, h, r, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = n.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let n = e[t], i = m[n], o = h[n];
					(o !== i || n === "value") && c(l, n, i, o, a, r);
				}
			}
			u & 1 && e.children !== n.children && p(l, n.children);
		} else !s && d == null && re(l, m, h, r, a);
		((g = h.onVnodeUpdated) || f) && zi(() => {
			g && ba(g, r, n, e), f && Rn(n, e, r, "updated");
		}, i);
	}, D = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Yi(c), d = u && (c.type === R || !la(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, re = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !ee(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (ee(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, ie = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), ne(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (D(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Gi(e, t, !0)) : de(e, t, n, f, i, a, s, c, l);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : oe(t, n, r, i, a, o, c) : ce(e, t, c);
	}, oe = (e, t, n, r, i, a, o) => {
		let s = e.component = wa(e, r, i);
		if (gr(e) && (s.ctx.renderer = Se), Na(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, le, o, a), !e.el) {
				let r = s.subTree = U(ea);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else le(s, e, t, n, i, a, o);
	}, ce = (e, t, n) => {
		let r = t.component = e.component;
		if (_i(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ue(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, le = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = qi(e);
					if (n) {
						t && (t.el = c.el, ue(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? zi(t, i) : l());
							};
							t.flags = 48, zi(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Ui(e, !1), t ? (t.el = c.el, ue(e, t, o)) : t = c, n && se(n), (d = t.props && t.props.onVnodeBeforeUpdate) && ba(d, s, t, c), Ui(e, !0);
				let f = pi(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Yi(p)), be(p), e, i, a), t.el = f.el, u === null && bi(e, f.el), r && zi(r, i), (d = t.props && t.props.onVnodeUpdated) && zi(() => ba(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = hr(t);
				if (Ui(e, !1), l && se(l), !m && (o = c && c.onVnodeBeforeMount) && ba(o, d, t), Ui(e, !0), s && we) {
					let t = () => {
						e.subTree = pi(e), we(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = pi(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && zi(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					zi(() => ba(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && hr(d.vnode) && d.vnode.shapeFlag & 256) && e.a && zi(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Pe(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Tn(u), Ui(e, !0), l();
	}, ue = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Ti(e, t.props, r, n), Ri(e, t.children, n), Ye(), On(e), Xe();
	}, de = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				me(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				pe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ye(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? me(l, d, n, r, i, a, o, s, c) : ye(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && ne(d, n, r, i, a, o, s, c));
	}, pe = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? _a(t[p]) : ga(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ye(e, a, o, !0, !1, f) : ne(t, r, i, a, o, s, c, l, f);
	}, me = (e, t, r, i, a, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let n = e[u], i = t[u] = l ? _a(t[u]) : ga(t[u]);
			if (la(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let n = e[f], i = t[p] = l ? _a(t[p]) : ga(t[p]);
			if (la(n, i)) v(n, i, r, null, a, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, n = e < d ? t[e].el : i;
				for (; u <= p;) v(null, t[u] = l ? _a(t[u]) : ga(t[u]), r, n, a, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) ge(e[u], a, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? _a(t[u]) : ga(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let n = e[u];
				if (y >= b) {
					ge(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && la(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? ge(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Ki(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Yi(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? he(n, r, p, 2) : _--);
			}
		}
	}, he = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) he(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, Se);
		else if (c === R) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) he(u[e], t, n, r);
			o(e.anchor, t, n);
		} else if (c === ta) S(e, t, n);
		else if (r !== 2 && d & 1 && l) {
			if (r === 0) l.persisted && !a[Yn] ? o(a, t, n) : (l.beforeEnter(a), o(a, t, n), zi(() => l.enter(a), i));
			else {
				let { leave: r, delayLeave: i, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(a) : o(a, t, n);
				}, d = () => {
					let e = a._isLeaving || !!a[Yn];
					a._isLeaving && a[Yn](!0), l.persisted && !e ? u() : r(a, () => {
						u(), c && c();
					});
				};
				i ? i(a, u, d) : d();
			}
		} else o(a, t, n);
	}, ge = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ye(), pr(s, null, n, e, !0), Xe()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !hr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ba(_, t, e), u & 6) ve(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Rn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, Se, r) : l && !l.hasOnce && (a !== R || d > 0 && d & 64) ? ye(l, t, n, !1, !0) : (a === R && d & 384 || !i && u & 16) && ye(c, t, n), r && _e(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && zi(() => {
			_ && ba(_, t, e), h && Rn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, _e = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === R;
		if (a && !i) {
			O(n, r);
			return;
		}
		if (t === ta) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? lr(e) : e, c = () => {
			a ? m(n) && O(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, O = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, ve = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ji(c), Ji(l), r && se(r), i.stop(), a ? (a.flags |= 8, ge(o, e, t, n)) : o && (o.transition = e.vnode.transition, ge(o, e, t, n)), s && zi(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, zi(u, t);
	}, ye = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ge(e[o], t, n, r, i);
	}, be = (e) => {
		if (e.shapeFlag & 6) return be(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[qn];
		return n ? h(n) : t;
	}, xe = (e, t, n) => {
		jn(() => {
			e == null ? t._vnode && ge(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Ca());
	}, Se = {
		p: v,
		um: ge,
		m: he,
		r: _e,
		mt: oe,
		mc: ne,
		pc: de,
		pbc: D,
		n: be,
		o: e
	}, Ce, we;
	return i && ([Ce, we] = i(Se)), {
		render: xe,
		hydrate: Ce,
		createApp: oi(xe, Ce)
	};
}
function Hi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Ui({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Wi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Gi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (d(r) && d(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = _a(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Gi(t, a)), a.type === $i && (a.patchFlag === -1 && (a = i[e] = _a(a)), a.el = t.el), a.type === ea && !a.el && (a.el = t.el);
	}
}
function Ki(e) {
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
function qi(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : qi(t);
}
function Ji(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Yi(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Yi(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Yi(n.activeBranch) : null;
}
var Xi = (e) => e.__isSuspense, Zi = /* @__PURE__ */ Symbol("_deferredEnter");
function Qi(e, t) {
	t && t.pendingBranch ? d(e) ? t.effects.push(...e) : t.effects.push(e) : Dn(e);
}
var R = /* @__PURE__ */ Symbol.for("v-fgt"), $i = /* @__PURE__ */ Symbol.for("v-txt"), ea = /* @__PURE__ */ Symbol.for("v-cmt"), ta = /* @__PURE__ */ Symbol.for("v-stc"), na = [], ra = null;
function z(e = !1) {
	na.push(ra = e ? null : []);
}
function ia() {
	na.pop(), ra = na[na.length - 1] || null;
}
var aa = 1;
function oa(e, t = !1) {
	aa += e, e < 0 && ra && t && (ra.hasOnce = !0);
}
function sa(e) {
	return e.dynamicChildren = aa > 0 ? ra || n : null, ia(), aa > 0 && ra && ra.push(e), e;
}
function B(e, t, n, r, i, a) {
	return sa(H(e, t, n, r, i, a, !0));
}
function V(e, t, n, r, i) {
	return sa(U(e, t, n, r, i, !0));
}
function ca(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function la(e, t) {
	return e.type === t.type && e.key === t.key;
}
var ua = ({ key: e }) => e ?? null, da = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ M(e) || h(e) ? {
	i: Pn,
	r: e,
	k: t,
	f: !!n
} : e);
function H(e, t = null, n = null, r = 0, i = null, a = e === R ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ua(t),
		ref: t && da(t),
		scopeId: Fn,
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
		ctx: Pn
	};
	return s ? (va(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= g(n) ? 8 : 16), aa > 0 && !o && ra && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && ra.push(c), c;
}
var U = fa;
function fa(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Pr || (e = ea), ca(e)) {
		let r = ma(e, t, !0);
		return n && va(r, n), aa > 0 && !a && ra && (r.shapeFlag & 6 ? ra[ra.indexOf(e)] = r : ra.push(r)), r.patchFlag = -2, r;
	}
	if (Ha(e) && (e = e.__vccOpts), t) {
		t = pa(t);
		let { class: e, style: n } = t;
		e && !g(e) && (t.class = O(e)), v(n) && (/* @__PURE__ */ Yt(n) && !d(n) && (n = s({}, n)), t.style = pe(n));
	}
	let o = g(e) ? 1 : Xi(e) ? 128 : Jn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return H(e, t, n, r, i, o, a, !0);
}
function pa(e) {
	return e ? /* @__PURE__ */ Yt(e) ? s({}, e) : Ci(e) ? s({}, e[La] || e) : e : null;
}
function ma(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? ya(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && ua(l),
		ref: t && t.ref ? n && a ? d(a) ? a.concat(da(t)) : [a, da(t)] : da(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== R ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && ma(e.ssContent),
		ssFallback: e.ssFallback && ma(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && sr(u, c.clone(u)), u;
}
function W(e = " ", t = 0) {
	return U($i, null, e, t);
}
function ha(e, t) {
	let n = U(ta, null, e);
	return n.staticCount = t, n;
}
function G(e = "", t = !1) {
	return t ? (z(), V(ea, null, e)) : U(ea, null, e);
}
function ga(e) {
	return e == null || typeof e == "boolean" ? U(ea) : d(e) ? U(R, null, e.slice()) : ca(e) ? _a(e) : U($i, null, String(e));
}
function _a(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : ma(e);
}
function va(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (d(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), va(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Ci(t) ? t._ctx = Pn : r === 3 && Pn && (Pn.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (h(t)) {
		if (r & 65) {
			va(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: Pn
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [W(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function ya(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = O([t.class, r.class]));
		else if (e === "style") t.style = pe([t.style, r.style]);
		else if (a(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(d(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !o(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function ba(e, t, n, r = null) {
	pn(e, t, 7, [n, r]);
}
var xa = /* @__PURE__ */ ii(), Sa = 0;
function Ca() {
	return Sa;
}
function wa(e, n, r) {
	let i = e.type, a = (n ? n.appContext : e.appContext) || xa, o = {
		uid: Sa++,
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
		scope: new je(!0),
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
		propsOptions: ki(i, a),
		emitsOptions: di(i, a),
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
	return o.ctx = { _: o }, o.root = n ? n.root : o, o.emit = li.bind(null, o), e.ce && e.ce(o), o;
}
var Ta = null, Ea = () => Ta || Pn, Da, Oa;
{
	let e = fe(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	Da = t("__VUE_INSTANCE_SETTERS__", (e) => Ta = e), Oa = t("__VUE_SSR_SETTERS__", (e) => Ma = e);
}
var ka = (e) => {
	let t = Ta;
	return Da(e), e.scope.on(), () => {
		e.scope.off(), Da(t);
	};
}, Aa = () => {
	Ta && Ta.scope.off(), Da(null);
};
function ja(e) {
	return e.vnode.shapeFlag & 4;
}
var Ma = !1;
function Na(e, t = !1, n = !1) {
	t && Oa(t);
	let { props: r, children: i } = e.vnode, a = ja(e);
	wi(e, r, a, t), Li(e, i, n || t);
	let o = a ? Pa(e, t) : void 0;
	return t && Oa(!1), o;
}
function Pa(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Vr);
	let { setup: r } = n;
	if (r) {
		Ye();
		let n = e.setupContext = r.length > 1 ? za(e) : null, i = ka(e), a = fn(r, e, 0, [e.props, n]), o = y(a);
		if (Xe(), i(), (o || e.sp) && !hr(e) && ur(e), o) {
			if (a.then(Aa, Aa), t) return a.then((n) => {
				Oa(!0);
				try {
					Fa(e, n, t);
				} finally {
					Oa(!1);
				}
			}).catch((t) => {
				mn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Fa(e, a, t);
	} else Ia(e, t);
}
function Fa(e, t, n) {
	h(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : v(t) && (e.setupState = nn(t)), Ia(e, n);
}
function Ia(e, t, n) {
	let i = e.type;
	e.render ||= i.render || r;
	{
		let t = ka(e);
		Ye();
		try {
			Wr(e);
		} finally {
			Xe(), t();
		}
	}
}
var La = /* @__PURE__ */ Symbol(), Ra = { get(e, t) {
	return ot(e, "get", ""), t === La ? e : e[t];
} };
function za(e) {
	return {
		attrs: new Proxy(e.attrs, Ra),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Ba(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(nn(Xt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in zr) return zr[n](e);
		},
		has(e, t) {
			return t in e || t in zr;
		}
	}) : e.proxy;
}
function Va(e, t = !0) {
	return h(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Ha(e) {
	return h(e) && "__vccOpts" in e;
}
var K = (e, t) => /* @__PURE__ */ an(e, t, Ma);
function Ua(e, t, n) {
	try {
		oa(-1);
		let r = arguments.length;
		return r === 2 ? v(t) && !d(t) ? ca(t) ? U(e, null, [t]) : U(e, t) : U(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && ca(n) && (n = [n]), U(e, t, n));
	} finally {
		oa(1);
	}
}
var Wa = "3.5.46", Ga = void 0, Ka = typeof window < "u" && window.trustedTypes;
if (Ka) try {
	Ga = /* @__PURE__ */ Ka.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var qa = Ga ? (e) => Ga.createHTML(e) : (e) => e, Ja = "http://www.w3.org/2000/svg", Ya = "http://www.w3.org/1998/Math/MathML", Xa = typeof document < "u" ? document : null, Za = Xa && /* @__PURE__ */ Xa.createElement("template"), Qa = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Xa.createElementNS(Ja, e) : t === "mathml" ? Xa.createElementNS(Ya, e) : n ? Xa.createElement(e, { is: n }) : Xa.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Xa.createTextNode(e),
	createComment: (e) => Xa.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Xa.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Za.innerHTML = qa(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Za.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, $a = "transition", eo = "animation", to = /* @__PURE__ */ Symbol("_vtc"), no = {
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
}, ro = /* @__PURE__ */ s({}, $n, no), io = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = ro, e))((e, { slots: t }) => Ua(nr, so(e), t)), ao = (e, t = []) => {
	d(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, oo = (e) => e ? d(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function so(e) {
	let t = {};
	for (let n in e) n in no || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = co(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: ee = b } = t, te = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, fo(e, t ? d : c), fo(e, t ? u : o), n && n();
	}, T = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, fo(e, f), fo(e, m), fo(e, p), t && t();
	}, ne = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && te(t, e, n);
		};
		t._enterResolve = o, ao(i, [t, o]), po(() => {
			fo(t, e ? l : a), t._enterResolve === o && (uo(t, e ? d : c), oo(i) || ho(t, r, g, o));
		});
	};
	return s(t, {
		onBeforeEnter(e) {
			ao(v, [e]), uo(e, a), uo(e, o);
		},
		onBeforeAppear(e) {
			ao(C, [e]), uo(e, l), uo(e, u);
		},
		onEnter: ne(!1),
		onAppear: ne(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && T(e, t);
			};
			e._leaveResolve = n, uo(e, f), e._enterCancelled ? (uo(e, p), yo(e)) : (yo(e), uo(e, p)), po(() => {
				e._leaveResolve === n && (fo(e, f), uo(e, m), oo(x) || ho(e, r, _, n));
			}), ao(x, [e, n]);
		},
		onEnterCancelled(e) {
			te(e, !1, void 0, !0), ao(b, [e]);
		},
		onAppearCancelled(e) {
			te(e, !0, void 0, !0), ao(ee, [e]);
		},
		onLeaveCancelled(e) {
			T(e), ao(S, [e]);
		}
	});
}
function co(e) {
	if (e == null) return null;
	if (v(e)) return [lo(e.enter), lo(e.leave)];
	{
		let t = lo(e);
		return [t, t];
	}
}
function lo(e) {
	return ue(e);
}
function uo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[to] || (e[to] = /* @__PURE__ */ new Set())).add(t);
}
function fo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[to];
	n && (n.delete(t), n.size || (e[to] = void 0));
}
function po(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var mo = 0;
function ho(e, t, n, r) {
	let i = e._endId = ++mo, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = go(e, t);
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
function go(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${$a}Delay`), a = r(`${$a}Duration`), o = _o(i, a), s = r(`${eo}Delay`), c = r(`${eo}Duration`), l = _o(s, c), u = null, d = 0, f = 0;
	t === $a ? o > 0 && (u = $a, d = o, f = a.length) : t === eo ? l > 0 && (u = eo, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? $a : eo : null, f = u ? u === $a ? a.length : c.length : 0);
	let p = u === $a && /\b(?:transform|all)(?:,|$)/.test(r(`${$a}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function _o(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => vo(t) + vo(e[n])));
}
function vo(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function yo(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function bo(e, t, n) {
	let r = e[to];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var xo = /* @__PURE__ */ Symbol("_vod"), So = /* @__PURE__ */ Symbol("_vsh"), Co = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[xo] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : wo(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), wo(e, !0), r.enter(e)) : r.leave(e, () => {
			wo(e, !1);
		}) : wo(e, t));
	},
	beforeUnmount(e, { value: t }) {
		wo(e, t);
	}
};
function wo(e, t) {
	e.style.display = t ? e[xo] : "none", e[So] = !t;
}
var To = /* @__PURE__ */ Symbol(""), Eo = /(?:^|;)\s*display\s*:/;
function Do(e, t, n) {
	let r = e.style, i = g(n), a = !1;
	if (n && !i) {
		if (t) {
			if (g(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? ko(r, t, "");
			}
			else for (let e in t) n[e] ?? ko(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? ko(r, i, "") : No(e, i, !g(t) && t ? t[i] : void 0, o) || ko(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[To];
			e && (n += ";" + e), r.cssText = n, a = Eo.test(n);
		}
	} else t && e.removeAttribute("style");
	xo in e && (i && t === n || (e[xo] = a ? r.display : ""), e[So] && (r.display = "none"));
}
var Oo = /\s*!important$/;
function ko(e, t, n) {
	if (d(n)) n.forEach((n) => ko(e, t, n));
	else if (n ??= "", t.startsWith("--")) Oo.test(n) ? e.setProperty(t, n.replace(Oo, ""), "important") : e.setProperty(t, n);
	else {
		let r = Mo(e, t);
		Oo.test(n) ? e.setProperty(re(r), n.replace(Oo, ""), "important") : e[r] = n;
	}
}
var Ao = [
	"Webkit",
	"Moz",
	"ms"
], jo = {};
function Mo(e, t) {
	let n = jo[t];
	if (n) return n;
	let r = E(t);
	if (r !== "filter" && r in e) return jo[t] = r;
	r = ie(r);
	for (let n = 0; n < Ao.length; n++) {
		let i = Ao[n] + r;
		if (i in e) return jo[t] = i;
	}
	return t;
}
function No(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && g(r) && n === r;
}
var Po = "http://www.w3.org/1999/xlink";
function Fo(e, t, n, r, i, a = ve(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Po, t.slice(6, t.length)) : e.setAttributeNS(Po, t, n) : n == null || a && !ye(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
}
function Io(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? qa(n) : n);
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
		r === "boolean" ? n = ye(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Lo(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Ro(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var zo = /* @__PURE__ */ Symbol("_vei");
function Bo(e, t, n, r, i = null) {
	let a = e[zo] || (e[zo] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Uo(t);
		r ? Lo(e, n, a[t] = qo(r, i), s) : o && (Ro(e, n, o, s), a[t] = void 0);
	}
}
var Vo = /(Once|Passive|Capture)$/, Ho = /^on:?(?:Once|Passive|Capture)$/;
function Uo(e) {
	let t, n;
	for (; (n = e.match(Vo)) && !Ho.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : re(e.slice(2)), t];
}
var Wo = 0, Go = /* @__PURE__ */ Promise.resolve(), Ko = () => Wo ||= (Go.then(() => Wo = 0), Date.now());
function qo(e, t) {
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
				e && pn(e, t, 5, a);
			}
		} else pn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Ko(), n;
}
var Jo = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Yo = (e, t, n, r, i, s) => {
	let c = i === "svg";
	t === "class" ? bo(e, r, c) : t === "style" ? Do(e, n, r) : a(t) ? o(t) || Bo(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Xo(e, t, r, c)) ? (Io(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Fo(e, t, r, c, s, t !== "value")) : e._isVueCE && (Zo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Io(e, E(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Fo(e, t, r, c));
};
function Xo(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && Jo(t) && h(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return Jo(t) && g(n) ? !1 : t in e;
}
function Zo(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = E(t);
	return Array.isArray(n) ? n.some((e) => E(e) === r) : Object.keys(n).some((e) => E(e) === r);
}
var Qo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => se(t, e) : t;
};
function $o(e) {
	e.target.composing = !0;
}
function es(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var ts = /* @__PURE__ */ Symbol("_assign"), ns = /* @__PURE__ */ Symbol("_initialValue");
function rs(e, t, n) {
	return t && (e = e.trim()), n && (e = le(e)), e;
}
var q = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[ns] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[ns] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[ts] = Qo(i);
		let a = r || i.props && i.props.type === "number";
		Lo(e, t ? "change" : "input", (t) => {
			t.target.composing || e[ts](rs(e.value, n, a));
		}), (n || a) && Lo(e, "change", () => {
			e.value = rs(e.value, n, a);
		}), t || (Lo(e, "compositionstart", $o), Lo(e, "compositionend", es), Lo(e, "change", es));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[ns];
		delete e[ns], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[ts](rs(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[ts] = Qo(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? le(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, is = {
	deep: !0,
	created(e, t, n) {
		e[ts] = Qo(n), Lo(e, "change", () => {
			let t = e._modelValue, n = us(e), r = e.checked, i = e[ts];
			if (d(t)) {
				let e = Te(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (p(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(ds(e, r));
		});
	},
	mounted: as,
	beforeUpdate(e, t, n) {
		e[ts] = Qo(n), as(e, t, n);
	}
};
function as(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (d(t)) i = Te(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = we(t, ds(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var os = {
	created(e, { value: t }, n) {
		e.checked = we(t, n.props.value), e[ts] = Qo(n), Lo(e, "change", () => {
			e[ts](us(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[ts] = Qo(r), t !== n && (e.checked = we(t, r.props.value));
	}
}, ss = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Lo(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? le(us(e)) : us(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
			try {
				e[ts](i);
			} finally {
				Cn(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[ts] = Qo(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		ls(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[ts] = Qo(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && cs(t, r[1], r[0]) || ls(e, t, n);
	}
};
function cs(e, t, n) {
	if (!n || d(e)) return we(e, t);
	if (p(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function ls(e, t, n = !1) {
	let r = e.multiple, i = d(t);
	if (!r || i || p(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = us(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : Te(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(le(s));
			} else if (we(us(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function us(e) {
	return "_value" in e ? e._value : e.value;
}
function ds(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var fs = {
	created(e, t, n) {
		ms(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		ms(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		ms(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		ms(e, t, n, r, "updated");
	}
};
function ps(e, t) {
	switch (e) {
		case "SELECT": return ss;
		case "TEXTAREA": return q;
		default: switch (t) {
			case "checkbox": return is;
			case "radio": return os;
			default: return q;
		}
	}
}
function ms(e, t, n, r, i) {
	let a = ps(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
var hs = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], gs = {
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
	exact: (e, t) => hs.some((n) => e[`${n}Key`] && !t.includes(n))
}, _s = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = gs[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, vs = /* @__PURE__ */ s({ patchProp: Yo }, Qa), ys;
function bs() {
	return ys ||= Bi(vs);
}
var xs = ((...e) => {
	let t = bs().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = Cs(e);
		if (!r) return;
		let i = t._component;
		h(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, Ss(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
});
function Ss(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Cs(e) {
	return g(e) ? document.querySelector(e) : e;
}
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var ws = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Ts = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function Es(e) {
	return e != null;
}
function Ds(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? ws.width, a = e.size ?? e.height ?? ws.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Ts(...c) : Ts("lucide", ...s, ...c), u = t.strokeWidth ?? ws["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? ws.width) / Number(t.size ?? t.width ?? ws.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(ws).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Es(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Es(t.width) && { [r("width")]: t.width },
			..."height" in t && Es(t.height) && { [r("height")]: t.height },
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
var Os = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, ks = (e) => e === "", As = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), js = /* @__PURE__ */ Symbol("lucide-icons");
function Ms() {
	return Bn(js, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
var Ns = (...e) => {
	let t = e.find((e) => e != null);
	return ks(t) || t === !0;
}, Ps = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && As(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = Ms(), S = Ns(i, a, y), C = Ns(o, s, b);
	delete m.class;
	let w = h.default?.(), [, ee, te = []] = Ds(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Os(m),
		attributes: m
	});
	return Ua("svg", ee, [...te.map(([e, t]) => Ua(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
function J(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => Ua(Ps, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Fs = J({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Is = J({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Ls = J({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Rs = J({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), zs = J({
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
}), Bs = J({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Vs = J({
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
}), Hs = J({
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
}), Us = J({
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
}), Ws = J({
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
}), Gs = J({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Ks = J({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), qs = J({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), Js = J({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), Ys = J({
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
}), Xs = J({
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
}), Zs = J({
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
}), Qs = J({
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
}), $s = J({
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
}), ec = J({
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
}), tc = J({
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
}), nc = J({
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
}), rc = J({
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
}), ic = J({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), ac = J({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), oc = J({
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
}), sc = J({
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
}), cc = J({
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
}), lc = J({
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
}), uc = J({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), dc = J({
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
}), fc = J({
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
}), pc = J({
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
}), mc = J({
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
}), hc = J({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), gc = J({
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
}), _c = J({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), vc = J({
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
}), yc = J({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), bc = J({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), xc = J({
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
}), Sc = J({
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
}), Cc = J({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), wc = J({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), Tc = J({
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
}), Ec = J({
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
}), Dc = J({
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
}), Oc = J({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), kc = J({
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
}), Ac = J({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), jc = J({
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
}), Mc = J({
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
}), Nc = J({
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
}), Pc = J({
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
}), Fc = J({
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
}), Ic = J({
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
}), Lc = J({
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
}), Rc = J({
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
}), zc = J({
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
}), Bc = J({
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
function Vc() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Hc(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Uc(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function Wc(e) {
	return e?.code === "body_read_error";
}
function Gc(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function Kc(e) {
	let t = "", n = !1, r = [], i = "", a = "", o = null, s = !1, c = !0;
	function l() {
		let t = r.length ? {
			event: i || "message",
			data: r.join("\n")
		} : null;
		t && (a && (t.id = a), o != null && (t.retry = o)), r = [], i = "", o = null, t && e(t);
	}
	function u() {
		let e = t;
		if (t = "", !e) {
			l();
			return;
		}
		if (e.startsWith(":")) return;
		let n = e.indexOf(":"), s = n < 0 ? e : e.slice(0, n), c = n < 0 ? "" : e.slice(n + 1);
		c.startsWith(" ") && (c = c.slice(1)), s === "data" ? r.push(c) : s === "event" ? i = c : s === "id" ? c.includes("\0") || (a = c) : s === "retry" && /^\d+$/.test(c) && (o = Number(c));
	}
	return {
		push(e) {
			if (s) return;
			let r = String(e ?? "");
			c && r && (c = !1, r.startsWith("﻿") && (r = r.slice(1)));
			for (let e of r) {
				if (n) {
					if (n = !1, e === "\n") {
						u();
						continue;
					}
					u();
				}
				e === "\r" ? n = !0 : e === "\n" ? u() : t += e;
			}
		},
		end() {
			s ||= (n && (n = !1, u()), t = "", r = [], i = "", o = null, !0);
		}
	};
}
async function qc(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = Kc(t), a = !1, o = () => {
		a = !0, r.cancel(Vc()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Vc();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || Hc(e) ? Vc() : Uc(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Vc();
		i.end();
	} catch (e) {
		throw a || Hc(e) ? Vc() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
// src/idempotency.js
var Jc = /^[A-Za-z0-9_.:-]{1,128}$/;
function Yc() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : e?.getRandomValues ? [...e.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((e) => e.toString(16).padStart(2, "0")).join("") : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
var Xc = null, Zc = (e) => typeof e == "string" && Jc.test(e);
function Qc() {
	return "q-" + Yc();
}
function $c() {
	return Xc = Qc(), Xc;
}
function el() {
	Xc = null;
}
function tl(e, t) {
	return Zc(t) && (e["Idempotency-Key"] = t), e;
}
function nl(e) {
	return !e || e.name === "AbortError" ? !1 : e.reconnect === !0 ? !0 : e.reconnect === !1 ? !1 : e.name === "TypeError" || e.name === "TimeoutError";
}
async function rl(e, { key: t, attempts: n = 1 } = {}) {
	for (let r = 0;; r++) try {
		return await e(r);
	} catch (e) {
		if (r >= n || !Zc(t) || !nl(e)) throw e;
	}
}
// src/response.js
var il = "服务返回的数据格式异常，请稍后重试。响应数据无法识别。";
function al(e, t) {
	if (e >= 200 && e < 300) try {
		return {
			kind: "json",
			data: JSON.parse(t)
		};
	} catch {
		return {
			kind: "invalid-json",
			message: il
		};
	}
	let n = {};
	try {
		let e = JSON.parse(t);
		e && typeof e == "object" && !Array.isArray(e) && (n = e);
	} catch {}
	return {
		kind: "http-error",
		data: n
	};
}
function ol(e, t) {
	let n = /* @__PURE__ */ Error(il);
	return n.status = e, n.code = "invalid_response", n.reconnect = !1, t !== void 0 && (n.cause = t), n;
}
// src/service.js
var sl = /* @__PURE__ */ P({}), cl = /* @__PURE__ */ P([]), ll = /* @__PURE__ */ N(!1), ul = /* @__PURE__ */ N(!1), dl = /* @__PURE__ */ N(""), fl = /* @__PURE__ */ N(""), pl = K(() => new Map(cl.value.map((e) => [e.id, e]))), Y = (e) => pl.value.get(e)?.name || e, ml = (e) => {
	clearTimeout(gl), fl.value = e, gl = setTimeout(() => fl.value = "", 4700);
}, hl = (e) => ml(e.message || String(e)), gl, _l = "guest", vl = 0, X = /* @__PURE__ */ P(null), yl = /* @__PURE__ */ N(""), bl = /* @__PURE__ */ P(null), xl = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
xl?.addEventListener("message", () => {
	location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function Sl(e) {
	_l = e?.marker || "guest", X.value = e?.account || null, yl.value = "", bl.value = null;
}
function Cl(e, t = !0) {
	vl++, t && xl?.postMessage("changed"), Sl(e);
}
async function wl() {
	let e = ++vl, t = _l;
	try {
		let n = await Z("/api/auth/me");
		e === vl && _l === t && Sl(n);
	} catch (n) {
		if (e !== vl || _l !== t) return;
		if (n.status !== 401) throw n;
		t === "guest" && Sl(null);
	}
}
async function Tl() {
	await Z("/api/auth/logout", {}), Cl(null), location.replace("/#login");
}
var El = (e) => document.querySelector(e), Dl = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), Ol = {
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
}, kl = (e, t = "") => `<span class="tag ${t}">${Dl(Ol[e] || e)}</span>`, Al = {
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
function jl(e, t = _l) {
	e === 401 && t !== "guest" && t === _l && (Cl(null), location.replace("/#login"));
}
function Ml(e, t, n = _l, r, i = !0) {
	i && jl(e, n);
	let a = Array.isArray(t) ? t[0] : null, o = a?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : Al[e] || e).join(" · "), s = a?.type === "value_error" ? a.msg.replace("Value error, ", "") : o ? "请检查" + o + "的格式或必填内容" : a?.msg, c = Error((typeof t == "string" ? t : t?.message || s) || "请求失败，请检查服务及输入格式");
	c.status = e, c.reconnect = !1, Array.isArray(t?.entities) && (c.entities = t.entities);
	let l = Gc(r);
	if (l != null && (c.retryAfterMs = l, e === 429)) {
		let e = Math.max(1, Math.ceil(l / 1e3));
		c.message = `${c.message}（约 ${e} 秒后重试）`;
	}
	return c;
}
function Nl(e, t = !0) {
	let n = Error("无法连接本地服务，请检查网络或稍后重试。");
	return n.status = 0, n.network = !0, n.cause = e, n.reconnect = t, n;
}
function Pl(e) {
	if (!e || typeof e != "object" || Hc(e) || e.reconnect === !1) return e;
	try {
		return e.reconnect = !1, e;
	} catch {
		let t = Error(e.message || String(e));
		return t.name = e.name || "Error", t.cause = e, t.reconnect = !1, t;
	}
}
async function Fl(e, t) {
	try {
		return await t(e);
	} catch (t) {
		throw Hc(t) ? t : Nl(t, e.ok === !0);
	}
}
async function Z(e, t, n, r = {}, i) {
	let a = r && typeof r == "object" ? r : {}, o = i ?? a.key, s = {
		headers: {},
		cache: "no-store"
	}, c = _l, l = e === "/api/auth/me" && t === void 0;
	return s.headers["X-HeartQA"] = l ? "restore" : c, t === void 0 ? n && (s.method = n) : (s.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? s.body = t : (s.headers["Content-Type"] = "application/json", s.body = JSON.stringify(t))), a.signal && (s.signal = a.signal), tl(s.headers, o), rl(() => Il(e, s, c, a, l), { key: o });
}
async function Il(e, t, n, r, i) {
	let a;
	try {
		a = await fetch(e, t);
	} catch (e) {
		throw Hc(e) ? e : Nl(e);
	}
	if (a.status === 401 && !i && jl(401, n), r.receive && a.ok) {
		let e = Symbol("stream-result"), t, i = !1, o = !1;
		try {
			await qc(a.body, (a) => {
				if (o = !0, a.data.trim() === "[DONE]") throw i = !0, e;
				let s;
				try {
					s = JSON.parse(a.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (s && typeof s == "object") {
					if (s.type === "result") throw t = s.data, i = !0, e;
					if (s.type === "error") throw Ml(s.status || 500, s.detail, n, s.retry_after);
					if (s.type === "done") throw i = !0, e;
					try {
						r.receive(s);
					} catch (e) {
						throw Pl(e);
					}
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) throw Wc(t) ? Nl(t.cause ?? t, !o) : o ? Pl(t) : t;
		}
		if (i && t !== void 0) return t;
		let s = Error("流式回答中断，请重新提问。回答流在结束事件前中断，本次回答未完成，请重试。");
		throw s.code = "stream_incomplete", s.reconnect = !o, s;
	}
	let o = await Fl(a, (e) => e.text());
	if (a.status === 204 || a.status === 205) return {};
	let s = al(a.status, o);
	if (!a.ok) throw Ml(a.status, s.kind === "http-error" ? s.data?.detail : void 0, n, a.headers?.get?.("Retry-After"), !i);
	if (s.kind === "invalid-json") throw ol(a.status);
	return s.data;
}
async function Ll(e, t) {
	let n = _l, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw Hc(e) ? e : Nl(e);
	}
	if (r.status === 401 && jl(401, n), !r.ok) {
		let e = await Fl(r, (e) => e.text()), t = al(r.status, e);
		throw Ml(r.status, (t.kind === "http-error" ? t.data?.detail : void 0) || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await Fl(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var Rl = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function zl(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var Bl = 0, Vl = null;
async function Hl() {
	let e = ++Bl;
	Vl?.abort();
	let t = new AbortController();
	Vl = t;
	try {
		let n = await Z("/health", void 0, void 0, { signal: t.signal });
		e === Bl && (sl.value = n);
	} catch (t) {
		if (Hc(t) && e !== Bl) return;
		throw t;
	} finally {
		Vl === t && (Vl = null);
	}
}
var Ul = 0;
async function Wl(e = !1) {
	if (ll.value || !e && (ul.value || dl.value)) return;
	let t = ++Ul;
	ll.value = !0, dl.value = "";
	try {
		let e = await Z("/api/wiki");
		if (t !== Ul) return;
		cl.value = Array.isArray(e) ? e : [], ul.value = !0;
	} catch (e) {
		if (t !== Ul) return;
		cl.value = [], ul.value = !1, dl.value = e.message || String(e);
	} finally {
		t === Ul && (ll.value = !1);
	}
}
var Gl = () => Wl(), Kl = () => Wl(!0), Q = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, ql = {}, Jl = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function Yl(e, t) {
	return z(), B("svg", Jl, [...t[0] ||= [ha("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#8b86ff\"></stop><stop offset=\"1\" stop-color=\"#4a44d8\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var Xl = /*#__PURE__*/ Q(ql, [["render", Yl]]), Zl = {
	class: "scene",
	style: { backgroundImage: "url(/ui/rescue.webp)" },
	"aria-label": "心知救助短片"
}, Ql = { class: "rescue-logo" }, $l = {
	key: 1,
	class: "skip"
}, eu = { class: "overline" }, tu = { class: "headline" }, nu = {
	key: 2,
	class: "timeline"
}, ru = ["disabled"], iu = {
	key: 0,
	class: "access"
}, au = ["aria-label"], ou = { class: "login-body" }, su = { class: "entry-badge" }, cu = { class: "login-field" }, lu = [
	"maxlength",
	"minlength",
	"placeholder"
], uu = { class: "login-field" }, du = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], fu = ["aria-label"], pu = { class: "login-field" }, mu = {
	key: 1,
	class: "issue",
	role: "alert"
}, hu = ["disabled"], gu = ["disabled"], _u = {
	class: "guest",
	href: "#ask"
}, vu = "heartqa.rescue.seen", yu = /*#__PURE__*/ Q({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ N(!t.quiet && !n.matches && !sessionStorage.getItem(vu)), i = /* @__PURE__ */ N(), a = /* @__PURE__ */ N(0), o = /* @__PURE__ */ N(!1), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N("");
		function l() {
			s.value = !s.value, p.value = "", d.value = "", c.value = "", f.value = !1;
		}
		let u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(""), f = /* @__PURE__ */ N(!1), p = /* @__PURE__ */ N(""), m = /* @__PURE__ */ N(!1), h = K(() => a.value < .41 ? "夜色里，急救车出发了。" : a.value < .8 ? "灯光在前方亮起。" : "抵达医院，接力继续。"), g = !1, _;
		function v(e = !1) {
			r.value && (clearTimeout(_), sessionStorage.setItem(vu, "1"), o.value = e, r.value = !1, i.value?.pause());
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
			}), r.value = !0, await Cn(), y();
		}
		function x(e) {
			e.key === "Escape" && r.value && v();
		}
		function S(e) {
			e.matches && v();
		}
		wr(() => {
			window.addEventListener("keydown", x), n.addEventListener("change", S), y();
		}), Or(() => {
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
				let t = await Z("/api/auth/" + (s.value ? "register" : "login") + "?web=true", {
					username: u.value.trim(),
					password: d.value
				});
				if (g || location.hash !== e) return;
				if (!t.account || !t.marker) throw Error("登录未完成，请重试。");
				d.value = "", Cl(t), location.replace(t.account.role === "admin" ? "#admin" : "#ask");
			} catch (e) {
				p.value = e.status === 401 ? "用户名或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				m.value = !1;
			}
		}
		return (t, n) => (z(), B("div", { class: O(["entrance", { playing: r.value }]) }, [H("section", Zl, [
			r.value ? (z(), B("video", {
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
			}, null, 544)) : G("", !0),
			H("div", Ql, [
				U(Xl),
				n[13] ||= W("心知 ", -1),
				n[14] ||= H("span", null, "HeartQA", -1)
			]),
			r.value ? (z(), B("div", $l, [H("a", {
				href: "#ask",
				onClick: n[3] ||= (e) => v()
			}, "访客进入"), H("button", { onClick: n[4] ||= (e) => v() }, [n[15] ||= W("跳过短片 ", -1), U(F(Ac), { size: 16 })])])) : G("", !0),
			(z(), B("div", {
				class: "scene-copy",
				key: r.value ? h.value : "end"
			}, [H("div", eu, [U(F(Fs), { size: 21 }), W(k(r.value ? "急救途中" : "心电科普工作台"), 1)]), H("div", tu, k(r.value ? h.value : "守护，从读懂心跳开始。"), 1)])),
			r.value ? (z(), B("div", nu, [H("span", { style: pe({ transform: "scaleX(" + a.value + ")" }) }, null, 4)])) : o.value ? G("", !0) : (z(), B("button", {
				key: 3,
				class: "replay",
				type: "button",
				onClick: b,
				disabled: m.value
			}, [
				U(F(Ys), { size: 21 }),
				n[16] ||= W(" 重播短片 ", -1),
				n[17] ||= H("small", null, "00:07", -1)
			], 8, ru))
		]), r.value ? G("", !0) : (z(), B("main", iu, [
			H("button", {
				class: "plain theme",
				onClick: n[5] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(z(), V(Fr(e.dark ? F(Pc) : F(hc)), { size: 20 }))], 8, au),
			H("div", ou, [
				H("div", su, [U(F(Oc), { size: 17 }), n[18] ||= W("心知学习空间", -1)]),
				H("h1", null, k(s.value ? "创建学习账号" : "欢迎回来"), 1),
				H("p", null, k(s.value ? "注册后可在个人中心管理自己的问答记录。" : "登录后继续学习，或使用管理员账号维护资料。"), 1),
				H("form", {
					id: "login",
					onSubmit: _s(C, ["prevent"])
				}, [
					n[20] ||= H("label", { for: "user" }, "用户名", -1),
					H("div", cu, [U(F(Rc), { size: 19 }), I(H("input", {
						id: "user",
						"onUpdate:modelValue": n[6] ||= (e) => u.value = e,
						required: "",
						maxlength: s.value ? 32 : 160,
						minlength: s.value ? 2 : 1,
						autocomplete: "username",
						placeholder: s.value ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名",
						onInput: n[7] ||= (e) => p.value = ""
					}, null, 40, lu), [[q, u.value]])]),
					n[21] ||= H("label", { for: "pwd" }, "密码", -1),
					H("div", uu, [
						U(F(dc), { size: 19 }),
						I(H("input", {
							id: "pwd",
							"onUpdate:modelValue": n[8] ||= (e) => d.value = e,
							required: "",
							maxlength: "256",
							type: f.value ? "text" : "password",
							autocomplete: s.value ? "new-password" : "current-password",
							minlength: s.value ? 12 : 1,
							placeholder: s.value ? "至少 12 个字符" : "请输入密码",
							onInput: n[9] ||= (e) => p.value = ""
						}, null, 40, du), [[fs, d.value]]),
						H("button", {
							type: "button",
							class: "plain",
							"aria-label": f.value ? "隐藏密码" : "显示密码",
							onClick: n[10] ||= (e) => f.value = !f.value
						}, [(z(), V(Fr(f.value ? F(tc) : F(nc)), { size: 19 }))], 8, fu)
					]),
					s.value ? (z(), B(R, { key: 0 }, [n[19] ||= H("label", { for: "confirm-pwd" }, "确认密码", -1), H("div", pu, [U(F(dc), { size: 19 }), I(H("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[11] ||= (e) => c.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[12] ||= (e) => p.value = ""
					}, null, 544), [[q, c.value]])])], 64)) : G("", !0),
					p.value ? (z(), B("div", mu, k(p.value), 1)) : G("", !0),
					H("button", {
						class: "enter",
						type: "submit",
						disabled: m.value
					}, [W(k(m.value ? "请稍候…" : s.value ? "注册并登录" : "登录") + " ", 1), U(F(Is), { size: 19 })], 8, hu)
				], 32),
				H("button", {
					type: "button",
					class: "plain register-switch",
					disabled: m.value,
					onClick: l
				}, k(s.value ? "已有账号？返回登录" : "还没有账号？注册普通用户"), 9, gu),
				n[23] ||= H("div", { class: "divider" }, "仅浏览学习内容", -1),
				H("a", _u, [n[22] ||= W("以访客身份进入问答 ", -1), U(F(Is), { size: 17 })])
			]),
			n[24] ||= H("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-c0689c5e"]]), bu = ["viewBox"], xu = ["d", "stroke"], Su = ["x", "y"], Cu = ["transform"], wu = ["d"], Tu = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, Eu = ["d"], Du = ["points"], Ou = ["d"], ku = ["x", "height"], Au = {
	key: 2,
	"pointer-events": "none"
}, ju = ["d"], Mu = ["cx", "cy"], Nu = ["transform"], Pu = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, Fu = /*#__PURE__*/ Q({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, i = t.mini ? 0 : 54, a = r - i - 10, o = t.mini ? 360 : 1e3, s = K(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, o).map(Math.abs))))), c = K(() => t.mini ? 23 / s.value : 42 / Math.ceil(s.value)), l = K(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, o).map((e, t) => (i + a * t / o).toFixed(2) + "," + (-e * c.value).toFixed(2)).join(" ")
		}))), u = /* @__PURE__ */ N();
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
		return (t, o) => (z(), B("svg", {
			class: O(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				F(r),
				F(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: d,
			onPointerleave: o[0] ||= (e) => u.value = null
		}, [
			e.mini ? G("", !0) : (z(), B(R, { key: 0 }, [(z(), B(R, null, L(51, (t, r) => H("path", {
				key: r,
				d: "M" + (F(i) + a * r / 50) + " 1v" + F(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, xu)), 64)), (z(), B(R, null, L(11, (t, r) => H("text", {
				key: "tick" + r,
				x: F(i) + r * a / 10,
				y: F(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, k(r) + "s ", 9, Su)), 64))], 64)),
			(z(!0), B(R, null, L(l.value, (t, r) => (z(), B("g", {
				key: t.name,
				transform: "translate(0," + F(n) * (r + .5) + ")"
			}, [e.mini ? G("", !0) : (z(), B(R, { key: 0 }, [
				H("path", {
					d: "M" + F(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, wu),
				H("text", Tu, k(t.name), 1),
				o[1] ||= H("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				H("path", {
					d: "M38 2h5v-" + c.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, Eu)
			], 64)), H("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, Du)], 8, Cu))), 128)),
			!u.value && (e.playing || e.mini) ? (z(), B("g", {
				key: 1,
				class: "sweep",
				style: pe({ "--distance": a + "px" })
			}, [H("path", {
				d: "M" + F(i) + " 0v" + F(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, Ou), H("rect", {
				x: F(i) - 15,
				width: "15",
				height: F(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, ku)], 4)) : G("", !0),
			u.value ? (z(), B("g", Au, [
				H("path", {
					d: "M" + u.value.x + " 0v" + F(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, ju),
				H("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * F(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, Mu),
				H("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * F(n) + 3) + ")" }, [o[2] ||= H("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), H("text", Pu, k(u.value.lead) + "　" + k(u.value.t) + " s　" + k(u.value.v.toFixed(3)) + " mV ", 1)], 8, Nu)
			])) : G("", !0)
		], 42, bu));
	}
}, [["__scopeId", "data-v-bf58eabf"]]), Iu = {
	class: "art",
	"aria-hidden": "true"
}, Lu = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, Ru = { transform: "translate(43 0)" }, zu = { class: "heart" }, Bu = { "clip-path": "url(#vent)" }, Vu = ["d"], Hu = {
	fill: "none",
	"stroke-linecap": "round"
}, Uu = ["d", "stroke-width"], Wu = ["d", "stroke-width"], Gu = /*#__PURE__*/ Q({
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
		return (e, n) => (z(), B("div", Iu, [(z(), B("svg", Lu, [n[5] ||= ha("<defs data-v-fbdaab29><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-fbdaab29><stop stop-color=\"#f3f7ff\" data-v-fbdaab29></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-fbdaab29></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-fbdaab29></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-fbdaab29></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-fbdaab29></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-fbdaab29><stop stop-color=\"#514bcc\" data-v-fbdaab29></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-fbdaab29></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-fbdaab29></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-fbdaab29></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-fbdaab29></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-fbdaab29><stop stop-color=\"#f7fcff\" data-v-fbdaab29></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-fbdaab29></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-fbdaab29></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-fbdaab29></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-fbdaab29><stop stop-color=\"#e5faff\" data-v-fbdaab29></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-fbdaab29></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-fbdaab29></stop></radialGradient><linearGradient id=\"signal\" data-v-fbdaab29><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-fbdaab29></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-fbdaab29></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-fbdaab29></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-fbdaab29></path><clipPath id=\"vent\" data-v-fbdaab29><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-fbdaab29></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-fbdaab29><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-fbdaab29></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-fbdaab29></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-fbdaab29></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-fbdaab29><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-fbdaab29></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-fbdaab29></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-fbdaab29></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-fbdaab29><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-fbdaab29></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-fbdaab29></use></g>", 4), H("g", Ru, [H("g", zu, [
			n[4] ||= ha("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-fbdaab29></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-fbdaab29></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-fbdaab29></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-fbdaab29></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-fbdaab29></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-fbdaab29></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-fbdaab29></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-fbdaab29></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-fbdaab29></path>", 9),
			H("g", Bu, [
				n[0] ||= H("rect", {
					x: "52",
					y: "117",
					width: "210",
					height: "196",
					fill: "url(#muscle)"
				}, null, -1),
				n[1] ||= H("path", {
					d: "M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z",
					fill: "url(#atrium)"
				}, null, -1),
				n[2] ||= H("path", {
					d: "M146 159C184 170 225 151 241 180",
					stroke: "#5757cc",
					"stroke-width": "8",
					opacity: ".28",
					fill: "none"
				}, null, -1),
				(z(), B(R, null, L(30, (e) => H("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, Vu)), 64))
			]),
			H("g", Hu, [
				(z(), B(R, null, L(t, (e, t) => H("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, Uu)), 64)),
				(z(), B(R, null, L(t, (e, t) => H("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, Wu)), 64)),
				n[3] ||= H("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-fbdaab29"]]), Ku = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", qu = /* @__PURE__ */ new Set([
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
]), Ju = {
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
};
function Yu(e) {
	let t = e.lastIndexOf(".");
	return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
}
function Xu(e) {
	let t = e?.name || "附件";
	if (qu.has(Yu(t))) return t;
	let n = Ju[e?.type];
	return n ? `${t}.${n}` : null;
}
function Zu(e) {
	return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
}
function Qu(e, t) {
	return e?.type?.startsWith("image/") || [
		"png",
		"jpg",
		"jpeg",
		"webp",
		"gif"
	].includes(Yu(t)) ? "image" : "document";
}
function $u(e, t, n = {}) {
	let r = n.maxFiles ?? 5, i = n.maxBytes ?? 52428800, a = e?.name || "附件";
	if (t >= r) return {
		ok: !1,
		full: !0,
		error: `最多添加 ${r} 个附件。`
	};
	if (e.size > i) return {
		ok: !1,
		error: `单个附件不能超过 50 MB：${a}`
	};
	if (e.size === 0) return {
		ok: !1,
		error: `附件内容为空：${a}`
	};
	let o = Xu(e);
	return o ? {
		ok: !0,
		temp: {
			key: n.key ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
			name: o,
			size: e.size,
			kind: Qu(e, o),
			uploading: !0
		}
	} : {
		ok: !1,
		error: `暂不支持该文件类型：${a}`
	};
}
function ed(e) {
	return (e || []).map((e) => ({
		id: e.id,
		name: e.name,
		kind: e.kind,
		url: e.url,
		size: e.size
	}));
}
function td(e) {
	return "/api/attachments" + (e ? "" : "?semantic=false");
}
function nd(e, t, n) {
	return e.map((e) => e.key === t ? n : e);
}
function rd(e, t) {
	return e.filter((e) => e.key !== t);
}
function id(e, t = 5) {
	return e ? ` ${e}/${t}` : "";
}
// src/qaView.js
var ad = (e) => !!e && typeof e == "object", od = (e) => typeof e == "string";
function sd(e) {
	let t = ad(e) ? e : {};
	return {
		...t,
		entities: Array.isArray(t.entities) ? t.entities : [],
		paths: Array.isArray(t.paths) ? t.paths.filter(ad) : [],
		attempts: Array.isArray(t.attempts) ? t.attempts.filter(ad) : []
	};
}
function cd(e) {
	return (Array.isArray(e) ? e : []).filter((e) => ad(e)).map((e) => ({
		...e,
		citations: Array.isArray(e.citations) ? e.citations.filter(od) : []
	}));
}
function ld(e) {
	return Array.isArray(e) ? e.filter(ad) : [];
}
function ud(e) {
	return ad(e) && Array.isArray(e.citations) && e.citations.every(od);
}
function dd(e) {
	return ad(e) && Array.isArray(e.entities) && Array.isArray(e.paths) && e.paths.every(ad) && (e.attempts === void 0 || Array.isArray(e.attempts) && e.attempts.every(ad));
}
function fd(e) {
	return ad(e) && Array.isArray(e.claims) && e.claims.every(ud) && (e.citations === void 0 || Array.isArray(e.citations) && e.citations.every(ad)) && dd(e.trace);
}
function pd(e) {
	let t = ad(e) ? e : {}, n = Array.isArray(t.subanswers) && t.subanswers.length ? t.subanswers : [t], r = n.every(fd) ? n : n.filter(ad).map((e) => fd(e) ? e : {
		...e,
		claims: cd(e.claims),
		citations: ld(e.citations),
		trace: sd(e.trace)
	});
	return {
		...t,
		claims: cd(t.claims),
		citations: ld(t.citations),
		trace: sd(t.trace),
		parts: r
	};
}
function md(e, t) {
	let n = e;
	return !n || n.conversation?.needs_choice ? [] : (t ? [
		[n.rag, "RAG 文档检索"],
		[n.sag, "SAG 图谱检索"],
		[n.hybrid, "RAG + 图谱 + SAG2"]
	] : [[n, "回答与依据"]]).filter(([e]) => e && typeof e == "object").map(([e, t]) => {
		let n = pd(e);
		return {
			a: n,
			title: t,
			parts: n.parts,
			keywords: [...new Set(n.parts.flatMap((e) => e.trace.entities || []))].slice(0, 3)
		};
	});
}
function hd(e, t) {
	let n = e;
	if (!n || n.conversation?.needs_choice) return [];
	let r = t ? [
		n.rag,
		n.sag,
		n.hybrid
	] : [n], i = /* @__PURE__ */ new Set(), a = [];
	for (let e of r.filter(Boolean)) for (let t of e.references || []) {
		let e = t.id || [
			t.attachment_id,
			t.kind,
			t.section,
			(t.text || "").slice(0, 32)
		].join("|");
		i.has(e) || (i.add(e), a.push(t));
	}
	return a;
}
function gd(e) {
	let t = e || [];
	return {
		images: t.filter((e) => e.kind === "image"),
		texts: t.filter((e) => e.kind === "text"),
		files: t.filter((e) => e.kind === "file")
	};
}
function _d(e, t) {
	let n = Array.isArray(e?.claims) ? e.claims : [], r = Array.isArray(t?.citations) ? t.citations : [];
	return [...new Set(n.flatMap((e) => Array.isArray(e?.citations) ? e.citations : []))].filter((e) => typeof e == "string").map((e) => {
		let t = r.findIndex((t) => t?.id === e);
		return {
			...t >= 0 ? r[t] : { id: e },
			n: t + 1
		};
	});
}
function vd(e, t) {
	return e.material_answer && !e.claims.length ? "附件问答" : t;
}
function yd(e) {
	return [e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n");
}
function bd(e, t) {
	return !e?.paths?.length || !e?.entities?.length ? "" : "#network/" + e.entities[0] + "/" + e.paths.map(t).join(",");
}
// src/components/AskAttachments.vue
var xd = {
	key: 0,
	class: "attachments",
	"aria-label": "已选附件"
}, Sd = ["src", "alt"], Cd = {
	key: 1,
	class: "attachment-icon"
}, wd = { class: "attachment-copy" }, Td = ["title"], Ed = ["title"], Dd = [
	"aria-label",
	"disabled",
	"onClick"
], Od = {
	key: 1,
	class: "attachment-error",
	role: "alert"
}, kd = /*#__PURE__*/ Q({
	__name: "AskAttachments",
	props: {
		attachments: {
			type: Array,
			required: !0
		},
		pending: Boolean,
		error: {
			type: String,
			default: ""
		}
	},
	emits: ["remove"],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (z(), B(R, null, [e.attachments.length ? (z(), B("div", xd, [(z(!0), B(R, null, L(e.attachments, (t) => (z(), B("div", {
			class: "attachment",
			key: t.key
		}, [
			t.kind === "image" && t.url ? (z(), B("img", {
				key: 0,
				src: t.url,
				alt: t.name,
				loading: "lazy"
			}, null, 8, Sd)) : (z(), B("span", Cd, [t.uploading ? (z(), V(F(uc), {
				key: 0,
				size: 18,
				class: "spin"
			})) : t.kind === "image" ? (z(), V(F(oc), {
				key: 1,
				size: 19
			})) : (z(), V(F(rc), {
				key: 2,
				size: 19
			}))])),
			H("span", wd, [H("b", { title: t.name }, k(t.name), 9, Td), H("small", { title: t.warning || "" }, k(t.uploading ? "上传中…" : t.warning || F(Zu)(t.size)), 9, Ed)]),
			H("button", {
				type: "button",
				class: "plain attachment-remove",
				"aria-label": "移除 " + t.name,
				disabled: e.pending || t.uploading,
				onClick: (e) => n("remove", t)
			}, [U(F(Bc), { size: 15 })], 8, Dd)
		]))), 128))])) : G("", !0), e.error ? (z(), B("p", Od, k(e.error), 1)) : G("", !0)], 64));
	}
}, [["__scopeId", "data-v-898fec0e"]]), Ad = ["disabled"], jd = ["accept"], Md = /*#__PURE__*/ Q({
	__name: "AskAttachmentPicker",
	props: {
		attachments: {
			type: Array,
			required: !0
		},
		pending: Boolean,
		uploading: Boolean,
		maxFiles: {
			type: Number,
			default: 5
		},
		accept: {
			type: String,
			default: Ku
		}
	},
	emits: ["files"],
	setup(e, { emit: t }) {
		let n = t, r = /* @__PURE__ */ N();
		function i() {
			r.value?.click();
		}
		function a(e) {
			let t = [...e.target.files || []];
			e.target.value = "", t.length && n("files", t);
		}
		return (t, n) => (z(), B(R, null, [H("button", {
			type: "button",
			class: "tool-select attach-btn",
			disabled: e.pending || e.uploading || e.attachments.length >= e.maxFiles,
			title: "上传图片或文件，单个不超过 50 MB",
			"aria-label": "上传图片或文件，单个不超过 50 MB",
			onClick: i
		}, [U(F(_c), { size: 17 }), H("span", null, "附件" + k(F(id)(e.attachments.length, e.maxFiles)), 1)], 8, Ad), H("input", {
			ref_key: "input",
			ref: r,
			id: "attachment-input",
			type: "file",
			multiple: "",
			hidden: "",
			accept: e.accept,
			onChange: a
		}, null, 40, jd)], 64));
	}
}, [["__scopeId", "data-v-37bb6097"]]), Nd = { class: "tool-select" }, Pd = ["disabled", "value"], Fd = ["value"], Id = { class: "tool-select context" }, Ld = ["disabled", "value"], Rd = ["value"], zd = { id: "options" }, Bd = {
	title: "问答设置",
	"aria-label": "问答设置"
}, Vd = { class: "settings" }, Hd = ["value"], Ud = ["disabled"], Wd = ["value"], Gd = ["value"], Kd = ["value"], qd = ["value"], Jd = { key: 0 }, Yd = ["value"], Xd = ["disabled"], Zd = ["checked"], Qd = ["checked"], $d = ["disabled"], ef = {
	__name: "AskSubmitControls",
	props: {
		modes: {
			type: Object,
			required: !0
		},
		mode: {
			type: String,
			required: !0
		},
		ctx: {
			type: String,
			default: ""
		},
		ctxLabel: {
			type: String,
			default: "关联术语"
		},
		catalog: {
			type: Array,
			default: () => []
		},
		pending: Boolean,
		uploading: Boolean,
		settings: {
			type: Object,
			required: !0
		},
		cloud: Boolean,
		health: {
			type: Object,
			default: () => ({})
		}
	},
	emits: [
		"update:mode",
		"context",
		"update:settings"
	],
	setup(e, { emit: t }) {
		let n = e, r = t;
		function i(e, t) {
			r("update:settings", {
				...n.settings,
				[e]: t
			});
		}
		function a(e) {
			let t = e.target.value;
			return t === "" ? "" : Number(t);
		}
		function o(e) {
			let t = e.target.value;
			i("rerank", t === "true" || t !== "false" && t);
		}
		return (t, n) => (z(), B(R, null, [
			H("label", Nd, [
				U(F(Hs), { size: 17 }),
				H("span", null, k(e.modes[e.mode]), 1),
				U(F(Ks), { size: 14 }),
				H("select", {
					id: "mode",
					disabled: e.pending,
					value: e.mode,
					"aria-label": "检索方式",
					onChange: n[0] ||= (e) => r("update:mode", e.target.value)
				}, [(z(!0), B(R, null, L(e.modes, (e, t) => (z(), B("option", {
					value: t,
					key: t
				}, k(e), 9, Fd))), 128))], 40, Pd)
			]),
			H("label", Id, [
				e.ctx ? (z(), V(F(Bs), {
					key: 1,
					size: 16
				})) : (z(), V(F(bc), {
					key: 0,
					size: 16
				})),
				H("span", null, k(e.ctxLabel), 1),
				H("select", {
					id: "context",
					disabled: e.pending,
					value: e.ctx,
					"aria-label": "上下文术语",
					onChange: n[1] ||= (e) => r("context", e.target.value)
				}, [n[9] ||= H("option", { value: "" }, "无指定术语", -1), (z(!0), B(R, null, L(e.catalog, (e) => (z(), B("option", {
					value: e.id,
					key: e.id
				}, k(e.name), 9, Rd))), 128))], 40, Ld)
			]),
			H("details", zd, [H("summary", Bd, [U(F(jc), { size: 17 })]), H("div", Vd, [
				H("label", null, [n[13] ||= W("回答生成", -1), H("select", {
					id: "generator",
					value: !e.cloud && e.settings.generator === "lingshu" ? "extract" : e.settings.generator,
					onChange: n[2] ||= (e) => i("generator", e.target.value)
				}, [
					H("option", {
						value: "lingshu",
						disabled: !e.cloud
					}, "Lingshu-32B · 流式", 8, Ud),
					n[10] ||= H("option", { value: "extract" }, "资料摘要", -1),
					n[11] ||= H("option", { value: "ollama" }, "Ollama", -1),
					n[12] ||= H("option", { value: "lora" }, "LoRA", -1)
				], 40, Hd)]),
				H("label", null, [n[15] ||= W("SAG2 本地评分", -1), H("select", {
					id: "scorer",
					value: e.settings.scorer,
					onChange: n[3] ||= (e) => i("scorer", e.target.value)
				}, [...n[14] ||= [
					H("option", { value: "rules" }, "原规则", -1),
					H("option", { value: "seeds" }, "模型评分", -1),
					H("option", { value: "rule_rerank" }, "规则评分与重排", -1),
					H("option", { value: "trained" }, "模型评分与重排", -1)
				]], 40, Wd)]),
				H("label", null, [n[16] ||= W("候选上限", -1), H("input", {
					id: "budget",
					type: "number",
					required: "",
					min: "1",
					max: "48",
					value: e.settings.candidate_limit,
					onInput: n[4] ||= (e) => i("candidate_limit", a(e))
				}, null, 40, Gd)]),
				H("label", null, [n[17] ||= W("引用上限", -1), H("input", {
					id: "limit",
					type: "number",
					required: "",
					min: "1",
					max: "12",
					value: e.settings.limit,
					onInput: n[5] ||= (e) => i("limit", a(e))
				}, null, 40, Kd)]),
				H("label", null, [n[19] ||= W("复核方式", -1), H("select", {
					id: "reviewer",
					value: e.settings.reviewer,
					onChange: n[6] ||= (e) => i("reviewer", e.target.value)
				}, [...n[18] ||= [H("option", { value: "none" }, "规则校验", -1), H("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 40, qd)]),
				e.health.models?.reranker?.enabled && e.cloud ? (z(), B("label", Jd, [n[22] ||= W(" Qwen 重排 ", -1), H("select", {
					id: "rerank",
					value: String(e.settings.rerank),
					onChange: o
				}, [
					H("option", {
						value: "jev",
						disabled: !e.health.models?.reranker?.adaptive
					}, "JEV 按需决定", 8, Xd),
					n[20] ||= H("option", { value: "true" }, "全量重排", -1),
					n[21] ||= H("option", { value: "false" }, "关闭重排", -1)
				], 40, Yd)])) : G("", !0),
				H("div", null, [H("label", null, [H("input", {
					type: "checkbox",
					id: "relation",
					checked: e.settings.relation_lookup,
					onChange: n[7] ||= (e) => i("relation_lookup", e.target.checked)
				}, null, 40, Zd), n[23] ||= W("补查中间关系", -1)]), H("label", null, [H("input", {
					type: "checkbox",
					id: "endpoint",
					checked: e.settings.endpoint_lookup,
					onChange: n[8] ||= (e) => i("endpoint_lookup", e.target.checked)
				}, null, 40, Qd), n[24] ||= W("补查终点定义", -1)])]),
				n[25] ||= H("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
			])]),
			H("button", {
				id: "go",
				class: "primary",
				disabled: e.pending || e.uploading
			}, [W(k(e.pending ? "检索中" : "提问") + " ", 1), U(F(Rs), { size: 18 })], 8, $d)
		], 64));
	}
};
// src/trace.js
function tf(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(Dl);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + Dl(Y(e.from)) + " → " + Dl(e.predicate) + " → " + Dl(Y(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + Dl(Y(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? kl(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${Dl(e)}">${Dl(e.slice(0, 8))}…${Dl(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function nf(e) {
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
function rf(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + Dl(r.join("。")) + "</p>" : "";
}
function af(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${Dl(t.trace.retrieval_ms ?? "—")}</td><td>${Dl(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${kl("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/map.js
function of(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function sf(e, t) {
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
function cf(e, t, n, r) {
	let { nodes: i, box: a } = sf(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(of(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${Dl(Y(e.from) + " · " + e.predicate + " → " + Y(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(of(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${Dl(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${Dl(e.name)}">
    <title>${Dl(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${Dl(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
	El("#zoomIn").onclick = () => _(.8), El("#zoomOut").onclick = () => _(1.25), El("#fitMap").onclick = () => cf(e, t, n, r), e.onkeydown = (e) => {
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
// src/components/TraceDetails.vue
var lf = { class: "line trace" }, uf = ["innerHTML"], df = {
	key: 0,
	class: "muted"
}, ff = { class: "muted" }, pf = ["innerHTML"], mf = ["href"], hf = ["href"], gf = ["data-ref"], _f = {
	__name: "TraceDetails",
	props: {
		answer: {
			type: Object,
			required: !0
		},
		parts: {
			type: Array,
			required: !0
		}
	},
	setup(e) {
		return (t, n) => (z(), B("details", lf, [H("summary", null, [
			n[0] ||= H("span", { class: "trace-title" }, "检索过程", -1),
			H("span", null, k(e.answer.trace.selected?.toUpperCase() || "分流") + "　·　" + k(e.answer.trace.elapsed_ms) + " ms", 1),
			U(F(Ks), { size: 16 })
		]), (z(!0), B(R, null, L(e.parts, (e, t) => (z(), B("div", {
			key: t,
			class: "trace-inner"
		}, [
			H("b", null, k(t + 1) + "　" + k(e.trace.selected?.toUpperCase() || "未检索") + "　" + k(e.trace.generator) + "　" + k(e.trace.entities.map(F(Y)).join("、")), 1),
			H("div", { innerHTML: F(rf)(e.trace) }, null, 8, uf),
			e.trace.candidates ? (z(), B("p", df, " 召回 " + k(e.trace.candidates.retrieved) + " 段，候选 " + k(e.trace.candidates.eligible) + " 段。 ", 1)) : G("", !0),
			H("p", ff, k(e.trace.fallback ? "图服务不可用，已回退。" : "") + k(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + k(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
			H("div", { innerHTML: F(tf)(e.trace) }, null, 8, pf),
			(z(!0), B(R, null, L(e.trace.paths, (e, t) => (z(), B("div", {
				class: "edge",
				key: t
			}, [
				H("a", { href: "#wiki/" + e.from }, k(F(Y)(e.from)), 9, mf),
				W(" → " + k(e.predicate) + " → ", 1),
				H("a", { href: "#wiki/" + e.to }, k(F(Y)(e.to)), 9, hf),
				H("button", {
					class: "ref",
					"data-ref": e.support
				}, "关系依据 ↗", 8, gf)
			]))), 128))
		]))), 128))]));
	}
}, vf = { class: "panel answer-card" }, yf = { class: "spread" }, bf = { class: "row" }, xf = { class: "tile" }, Sf = {
	key: 0,
	class: "observation"
}, Cf = { class: "answer" }, wf = ["data-ref"], Tf = {
	key: 1,
	class: "observation"
}, Ef = { class: "answer" }, Df = {
	key: 2,
	class: "muted"
}, Of = {
	key: 3,
	class: "muted"
}, kf = { key: 0 }, Af = {
	key: 1,
	class: "route-summary"
}, jf = {
	key: 2,
	class: "answer"
}, Mf = {
	key: 3,
	class: "muted"
}, Nf = {
	key: 4,
	class: "row sources"
}, Pf = ["href"], Ff = ["data-ref"], If = {
	key: 4,
	class: "read-links row"
}, Lf = ["href"], Rf = ["href"], zf = /*#__PURE__*/ Q({
	__name: "AnswerCard",
	props: { card: {
		type: Object,
		required: !0
	} },
	emits: ["copy"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = K(() => n.card.a), a = K(() => n.card.parts), o = K(() => n.card.keywords), s = K(() => vd(i.value, n.card.title)), c = K(() => yd(i.value));
		function l(e) {
			return bd(e, of);
		}
		function u(e, t) {
			return _d(e, t);
		}
		return (e, t) => (z(), B("article", vf, [
			H("div", yf, [H("div", bf, [
				H("span", xf, [U(F(Mc), { size: 18 })]),
				H("h2", null, k(s.value), 1),
				!i.value.material_answer || i.value.claims.length ? (z(), B("span", {
					key: 0,
					class: O(["verdict", i.value.status])
				}, [i.value.status === "answered" ? (z(), V(F(Gs), {
					key: 0,
					size: 15
				})) : G("", !0), W(k(F(Ol)[i.value.status] || i.value.status), 1)], 2)) : G("", !0)
			]), H("button", {
				class: "plain",
				"aria-label": "复制回答",
				title: "复制回答",
				onClick: t[0] ||= (e) => r("copy", c.value)
			}, [U(F(Zs), { size: 17 })])]),
			i.value.lead && i.value.lead.text !== i.value.answer ? (z(), B("section", Sf, [
				t[1] ||= H("h3", null, "Lingshu · 要点摘录", -1),
				H("p", Cf, k(i.value.lead.text), 1),
				(z(!0), B(R, null, L(i.value.lead.citations, (e) => (z(), B("button", {
					class: "ref",
					"data-ref": e,
					key: e
				}, " 依据 " + k(i.value.citations.findIndex((t) => t.id === e) + 1), 9, wf))), 128))
			])) : G("", !0),
			i.value.material_answer ? (z(), B("section", Tf, [
				t[2] ||= H("h3", null, "附件解读 · Lingshu-32B", -1),
				H("p", Ef, k(i.value.material_answer), 1),
				t[3] ||= H("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
			])) : G("", !0),
			i.value.trace.lingshu?.material === "fallback" ? (z(), B("p", Df, " 附件解读未完成，可查看下方原始附件。 ")) : G("", !0),
			i.value.trace.lingshu?.fallback || i.value.trace.lingshu?.answer === "fallback" ? (z(), B("p", Of, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : G("", !0),
			(z(!0), B(R, null, L(a.value, (e, t) => (z(), B("div", {
				class: "part",
				key: t
			}, [
				a.value.length > 1 ? (z(), B("h3", kf, k(t + 1) + ". " + k(e.question), 1)) : G("", !0),
				e.trace.decision?.mode ? (z(), B("small", Af, k(F(nf)(e.trace)), 1)) : G("", !0),
				!i.value.material_answer || e.claims.length || a.value.length > 1 ? (z(), B("p", jf, k(e.answer), 1)) : (z(), B("p", Mf, "知识库未检索到直接依据。")),
				e.claims.length ? (z(), B("div", Nf, [e.trace.paths?.length && e.trace.entities.length ? (z(), B("a", {
					key: 0,
					class: "proof-link",
					href: l(e.trace)
				}, "查看证据路径 →", 8, Pf)) : G("", !0), (z(!0), B(R, null, L(u(e, i.value), (e) => (z(), B("button", {
					class: "ref",
					key: e.id,
					"data-ref": e.id
				}, [
					H("b", null, k(e.n), 1),
					W(k(F(zl)(e)) + " · 第 " + k(e.id.split(".").pop()) + " 段 ", 1),
					U(F(Ls), { size: 14 })
				], 8, Ff))), 128))])) : G("", !0)
			]))), 128)),
			i.value.status === "answered" && o.value.length && F(sl).textbooks?.books ? (z(), B("div", If, [
				U(F(Bs), { size: 16 }),
				t[4] ||= W(" 教材延伸阅读 ", -1),
				i.value.trace.vectors?.status === "ready" && o.value.length ? (z(), B("a", {
					key: 0,
					href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(F(Y)(o.value[0]))
				}, "语义查原文 ↗", 8, Lf)) : G("", !0),
				(z(!0), B(R, null, L(o.value, (e) => (z(), B("a", {
					key: e,
					href: "/ui/books.html?q=" + encodeURIComponent(F(Y)(e))
				}, k(F(Y)(e)) + " ↗", 9, Rf))), 128))
			])) : G("", !0),
			U(_f, {
				answer: i.value,
				parts: a.value
			}, null, 8, ["answer", "parts"])
		]));
	}
}, [["__scopeId", "data-v-2775a192"]]), Bf = {
	key: 0,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, Vf = { class: "spread" }, Hf = { class: "muted" }, Uf = {
	key: 0,
	class: "attachment-gallery"
}, Wf = ["href", "title"], Gf = ["src", "alt"], Kf = {
	key: 1,
	class: "attachment-texts"
}, qf = { class: "spread" }, Jf = ["href", "title"], Yf = { class: "muted" }, Xf = {
	key: 2,
	class: "attachment-files"
}, Zf = ["href", "title"], Qf = {
	key: 1,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, $f = /*#__PURE__*/ Q({
	__name: "AttachmentReferences",
	props: {
		references: {
			type: Array,
			default: () => []
		},
		submittedAttachments: {
			type: Array,
			default: () => []
		}
	},
	setup(e) {
		let t = e, n = K(() => gd(t.references));
		return (t, r) => e.references.length ? (z(), B("section", Bf, [
			H("div", Vf, [H("h3", null, [U(F(_c), { size: 19 }), r[0] ||= W("附件参考", -1)]), H("small", Hf, k(e.references.length) + " 条", 1)]),
			r[1] ||= H("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
			n.value.images.length ? (z(), B("div", Uf, [(z(!0), B(R, null, L(n.value.images, (e) => (z(), B("a", {
				key: e.id,
				class: "attachment-image",
				href: e.url,
				title: e.name,
				target: "_blank",
				rel: "noreferrer"
			}, [H("img", {
				src: e.url,
				alt: e.name,
				loading: "lazy"
			}, null, 8, Gf), H("span", null, k(e.name), 1)], 8, Wf))), 128))])) : G("", !0),
			n.value.texts.length ? (z(), B("div", Kf, [(z(!0), B(R, null, L(n.value.texts, (e) => (z(), B("article", {
				class: "attachment-text",
				key: e.id
			}, [H("div", qf, [H("a", {
				href: e.url,
				title: e.name,
				target: "_blank",
				rel: "noreferrer"
			}, [U(F(rc), { size: 15 }), W(k(e.name), 1)], 8, Jf), H("small", Yf, k(e.match === "preview" ? "正文预览" : e.section), 1)]), H("p", null, k(e.text), 1)]))), 128))])) : G("", !0),
			n.value.files.length ? (z(), B("div", Xf, [(z(!0), B(R, null, L(n.value.files, (e) => (z(), B("a", {
				key: e.id,
				class: "attachment-file",
				href: e.url,
				title: e.name,
				target: "_blank",
				rel: "noreferrer"
			}, [U(F(rc), { size: 15 }), W(k(e.name), 1)], 8, Zf))), 128))])) : G("", !0)
		])) : e.submittedAttachments.length ? (z(), B("section", Qf, [H("h3", null, [U(F(_c), { size: 19 }), r[2] ||= W("附件参考", -1)]), r[3] ||= H("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : G("", !0);
	}
}, [["__scopeId", "data-v-4357249f"]]), ep = {
	key: 0,
	class: "asked"
}, tp = { class: "question-title" }, np = {
	key: 0,
	class: "topic"
}, rp = ["href"], ip = {
	key: 0,
	class: "asked-attachments"
}, ap = ["href", "title"], op = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, sp = { class: "spread" }, cp = { class: "row" }, lp = {
	key: 0,
	class: "answer"
}, up = {
	key: 1,
	class: "answer"
}, dp = {
	key: 2,
	class: "panel"
}, fp = {
	key: 0,
	class: "muted"
}, pp = {
	key: 3,
	class: "panel"
}, mp = ["innerHTML"], hp = /*#__PURE__*/ Q({
	__name: "AnswerPanel",
	props: {
		result: {
			type: Object,
			default: null
		},
		compared: Boolean,
		pending: Boolean,
		canStop: Boolean,
		stage: {
			type: String,
			default: ""
		},
		streamed: {
			type: Object,
			default: () => ({
				material: "",
				answer: ""
			})
		},
		error: {
			type: String,
			default: ""
		},
		submitted: {
			type: String,
			default: ""
		},
		sample: Boolean,
		submittedAttachments: {
			type: Array,
			default: () => []
		},
		hasChoice: Boolean,
		previous: {
			type: Object,
			default: null
		},
		cards: {
			type: Array,
			default: () => []
		},
		references: {
			type: Array,
			default: () => []
		}
	},
	emits: [
		"retry",
		"stop",
		"copy"
	],
	setup(e, { emit: t }) {
		let n = t;
		return (t, r) => (z(), B(R, null, [
			e.submitted ? (z(), B("div", ep, [H("div", tp, [
				e.sample ? (z(), B("span", np, "示例")) : G("", !0),
				H("h2", null, k(e.submitted), 1),
				e.result?.conversation?.parent_id && !e.hasChoice ? (z(), B("a", {
					key: 1,
					class: "tag",
					href: "#history/" + e.result.conversation.parent_id
				}, "承接上一问 · " + k(e.result.conversation.context_entity ? F(Y)(e.result.conversation.context_entity) : "多项追问"), 9, rp)) : G("", !0)
			]), e.submittedAttachments.length ? (z(), B("div", ip, [(z(!0), B(R, null, L(e.submittedAttachments, (e) => (z(), B("a", {
				key: e.id,
				href: e.url,
				target: "_blank",
				rel: "noreferrer",
				title: e.name
			}, [e.kind === "image" ? (z(), V(F(oc), {
				key: 0,
				size: 13
			})) : (z(), V(F(rc), {
				key: 1,
				size: 13
			})), W(k(e.name), 1)], 8, ap))), 128))])) : G("", !0)])) : G("", !0),
			e.pending ? (z(), B("div", op, [
				H("div", sp, [H("div", cp, [
					U(F(Fs), { size: 20 }),
					W(k(e.stage), 1),
					r[3] ||= H("span", { class: "dots" }, "…", -1)
				]), e.canStop ? (z(), B("button", {
					key: 0,
					type: "button",
					onClick: r[0] ||= (e) => n("stop")
				}, "停止生成")) : G("", !0)]),
				e.streamed.material ? (z(), B("p", lp, k(e.streamed.material), 1)) : G("", !0),
				e.streamed.answer ? (z(), B("p", up, k(e.streamed.answer), 1)) : G("", !0)
			])) : e.error ? (z(), B("div", dp, [
				r[4] ||= H("h3", null, "查询未完成", -1),
				H("p", null, k(e.error), 1),
				e.previous ? G("", !0) : (z(), B("p", fp, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
				H("button", { onClick: r[1] ||= (e) => n("retry") }, "重新查询")
			])) : G("", !0),
			e.hasChoice ? (z(), B("div", pp, [...r[5] ||= [H("h3", null, "需要补充", -1), H("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : G("", !0),
			e.result && e.compared && !e.hasChoice ? (z(), B("div", {
				key: 4,
				innerHTML: F(af)(e.result)
			}, null, 8, mp)) : G("", !0),
			(z(!0), B(R, null, L(e.cards, (e) => (z(), V(zf, {
				key: e.title,
				card: e,
				onCopy: r[2] ||= (e) => n("copy", e)
			}, null, 8, ["card"]))), 128)),
			e.result ? (z(), V($f, {
				key: 5,
				references: e.references,
				"submitted-attachments": e.submittedAttachments
			}, null, 8, ["references", "submitted-attachments"])) : G("", !0)
		], 64));
	}
}, [["__scopeId", "data-v-dd134935"]]), gp = { class: "ask-page" }, _p = { class: "hero" }, vp = { class: "hero-content" }, yp = ["placeholder"], bp = { class: "toolbar" }, xp = {
	key: 0,
	class: "provider-hint"
}, Sp = {
	key: 1,
	class: "save-choice"
}, Cp = ["disabled"], wp = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, Tp = { class: "follow-top" }, Ep = ["href", "title"], Dp = ["disabled"], Op = { class: "follow-options" }, kp = [
	"disabled",
	"aria-pressed",
	"onClick"
], Ap = { class: "ask-grid" }, jp = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, Mp = { class: "panel quick" }, Np = { class: "row" }, Pp = ["href"], Fp = { class: "stack aside-ask" }, Ip = { class: "panel ideas" }, Lp = { class: "spread" }, Rp = [
	"disabled",
	"data-ask",
	"onClick"
], zp = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, Bp = { class: "spread" }, Vp = /*#__PURE__*/ Q({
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
		}, i = /* @__PURE__ */ P(null), a = K(() => g.value?.conversation?.needs_choice);
		function o(e) {
			i.value && e && !i.value.topics.some((t) => t.id === e) && c(), f.value = e;
		}
		function s(e) {
			f.value = e, a.value && (g.value = null, h.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function c() {
			i.value = null, f.value = "", a.value && (g.value = null, h.value = "");
		}
		let l = /* @__PURE__ */ N(!0), u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N("auto"), f = /* @__PURE__ */ N(pl.value.has(t.route.id) ? t.route.id : ""), p = /* @__PURE__ */ N({
			generator: sl.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: sl.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), m = /* @__PURE__ */ N(!1), h = /* @__PURE__ */ N(""), g = /* @__PURE__ */ P(null), _ = /* @__PURE__ */ N(""), v = /* @__PURE__ */ P(), y = /* @__PURE__ */ N(!0), b = /* @__PURE__ */ N(!1), x = /* @__PURE__ */ N(0), S = K(() => d.value === "auto" || d.value === "hybrid"), C = /* @__PURE__ */ N({
			material: "",
			answer: ""
		}), w = /* @__PURE__ */ N(""), ee = /* @__PURE__ */ N(!1), te = null, T = 0, ne = !0;
		Or(() => {
			ne = !1, te?.abort();
		});
		function E(e, t) {
			ne && t === T && (e.type === "stage" && (w.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (C.value[e.section] += e.text), e.type === "reset" && (C.value[e.section] = ""));
		}
		let D = /* @__PURE__ */ N([]), re = /* @__PURE__ */ N([]), ie = /* @__PURE__ */ N(""), ae = K(() => D.value.some((e) => e.uploading)), oe = K(() => x.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), se = K(() => md(g.value, b.value)), ce = K(() => hd(g.value, b.value));
		async function le(e) {
			if (m.value || ae.value) return ml("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				ie.value = "";
				for (let e of t) {
					let t = $u(e, D.value.length);
					if (!t.ok) {
						if (ie.value = t.error, t.full) break;
						continue;
					}
					let n = t.temp;
					D.value = [...D.value, n];
					try {
						let t = new FormData();
						t.append("file", e, n.name);
						let r = await Z(td(S.value), t);
						D.value = nd(D.value, n.key, {
							...r,
							key: n.key,
							uploading: !1
						});
					} catch (t) {
						D.value = rd(D.value, n.key), ie.value = `${e.name || "附件"}：${t.message}`;
					}
				}
			}
		}
		function ue(e) {
			let t = [...e.dataTransfer?.files || []];
			t.length && (e.preventDefault(), le(t));
		}
		function de(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), le(t));
		}
		async function fe(e) {
			if (!(m.value || e.uploading) && (ie.value = "", D.value = rd(D.value, e.key), e.id)) try {
				await Z("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		function pe() {
			te?.abort();
		}
		async function me(e, t = !1, n = !1) {
			if (m.value) return;
			if (ae.value) return ml("附件仍在上传，请稍候");
			if (!e.trim()) return ml("请先输入问题");
			let r = ed(D.value), a = ++T;
			_.value = "", g.value = null, m.value = !0, h.value = e.trim(), re.value = r, y.value = t;
			let o = d.value;
			b.value = o.startsWith("compare");
			let s = !n && !b.value && S.value && p.value.generator === "lingshu";
			C.value = {
				material: "",
				answer: ""
			}, w.value = "正在检索已发布资料", te = s ? new AbortController() : null, ee.value = s;
			let c = $c();
			try {
				let e = await Z("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: h.value,
					reply_to: i.value?.id && (!f.value || i.value.topics.some((e) => e.id === f.value)) ? i.value.id : null,
					save_history: !n && l.value && X.value?.role === "user",
					mode: b.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: f.value || null,
					attachments: r.map((e) => e.id),
					...p.value,
					semantic: !n && S.value,
					rerank: !n && S.value && p.value.rerank,
					generator: n || !S.value && p.value.generator === "lingshu" ? "extract" : p.value.generator
				}, void 0, s ? {
					signal: te.signal,
					receive: (e) => E(e, a)
				} : null, c);
				if (!ne || a !== T) return;
				g.value = e;
				let d = g.value.conversation;
				if (d?.needs_choice) {
					i.value = {
						...i.value,
						topics: d.topics
					}, u.value.trim() || (u.value = h.value);
					return;
				}
				(d || i.value) && (f.value = ""), i.value = d?.topics?.length ? {
					...d,
					question: h.value
				} : null, !t && u.value.trim() === h.value && (u.value = ""), D.value = [], ie.value = "";
			} catch (e) {
				if (!ne || a !== T) return;
				_.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				el(), ne && a === T && (te = null, ee.value = !1, m.value = !1);
			}
		}
		function he(e) {
			c(), me(n[e]);
		}
		function ge(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function _e(e) {
			try {
				await navigator.clipboard.writeText(e), ml("已复制回答");
			} catch {
				ml("无法使用剪贴板，请选中文字复制");
			}
		}
		return wr(() => {
			if (Z("/api/samples/ptbxl-00009").then((e) => v.value = e.wave).catch(() => {}), bl.value || yl.value) {
				let e = bl.value;
				i.value = e?.parent || null, f.value = e?.topic || "", u.value = yl.value, yl.value = "", bl.value = null, y.value = !1, document.getElementById("question")?.focus();
			} else me(f.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(f.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Y(f.value) + "是什么意思？" : n[0], !f.value, !0);
		}), (e, t) => (z(), B("div", gp, [
			H("section", _p, [U(Gu), H("div", vp, [
				t[9] ||= H("h1", null, "心电知识问答", -1),
				t[10] ||= H("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
				H("form", {
					class: "composer",
					id: "qa",
					onSubmit: t[3] ||= _s((e) => me(u.value), ["prevent"]),
					onDragover: t[4] ||= _s(() => {}, ["prevent"]),
					onDrop: ue
				}, [
					I(H("textarea", {
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => u.value = e,
						onKeydown: ge,
						onPaste: de,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: f.value ? "输入关于" + F(Y)(f.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, yp), [[q, u.value]]),
					U(kd, {
						attachments: D.value,
						pending: m.value,
						error: ie.value,
						onRemove: fe
					}, null, 8, [
						"attachments",
						"pending",
						"error"
					]),
					H("div", bp, [U(Md, {
						attachments: D.value,
						pending: m.value,
						uploading: ae.value,
						"max-files": F(5),
						accept: F(Ku),
						onFiles: le
					}, null, 8, [
						"attachments",
						"pending",
						"uploading",
						"max-files",
						"accept"
					]), U(ef, {
						modes: r,
						mode: d.value,
						ctx: f.value,
						"ctx-label": f.value ? F(Y)(f.value) : "关联术语",
						catalog: F(cl),
						pending: m.value,
						uploading: ae.value,
						settings: p.value,
						cloud: S.value,
						health: F(sl),
						"onUpdate:mode": t[1] ||= (e) => d.value = e,
						onContext: o,
						"onUpdate:settings": t[2] ||= (e) => p.value = e
					}, null, 8, [
						"mode",
						"ctx",
						"ctx-label",
						"catalog",
						"pending",
						"uploading",
						"settings",
						"cloud",
						"health"
					])])
				], 32),
				S.value ? (z(), B("p", xp, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : G("", !0),
				F(X)?.role === "user" ? (z(), B("label", Sp, [I(H("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[5] ||= (e) => l.value = e,
					disabled: m.value
				}, null, 8, Cp), [[is, l.value]]), t[8] ||= W("保存到历史问答 · 不保存附件内容", -1)])) : G("", !0)
			])]),
			i.value ? (z(), B("section", wp, [H("div", Tp, [
				H("strong", null, k(a.value ? "请选择指代对象" : f.value ? "正在追问" : "继续追问"), 1),
				H("a", {
					href: "#history/" + i.value.id,
					title: i.value.question
				}, k(i.value.question), 9, Ep),
				H("button", {
					type: "button",
					class: "plain",
					disabled: m.value,
					onClick: c
				}, [U(F(Bc), { size: 14 }), t[11] ||= W("新话题 ", -1)], 8, Dp)
			]), H("div", Op, [(z(!0), B(R, null, L(i.value.topics, (e) => (z(), B("button", {
				key: e.id,
				disabled: m.value,
				"aria-pressed": f.value === e.id,
				onClick: (t) => s(e.id)
			}, [W(k(e.name) + " ", 1), U(F(Ls), { size: 14 })], 8, kp))), 128)), H("small", null, k(a.value ? "选中后确认上方问题，再点提问。" : f.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : G("", !0),
			H("div", Ap, [H("section", jp, [U(hp, {
				result: g.value,
				compared: b.value,
				pending: m.value,
				"can-stop": ee.value,
				stage: w.value,
				streamed: C.value,
				error: _.value,
				submitted: h.value,
				sample: y.value,
				"submitted-attachments": re.value,
				"has-choice": a.value,
				previous: i.value,
				cards: se.value,
				references: ce.value,
				onRetry: t[6] ||= (e) => me(h.value),
				onStop: pe,
				onCopy: _e
			}, null, 8, [
				"result",
				"compared",
				"pending",
				"can-stop",
				"stage",
				"streamed",
				"error",
				"submitted",
				"sample",
				"submitted-attachments",
				"has-choice",
				"previous",
				"cards",
				"references"
			]), H("section", Mp, [t[12] ||= H("h3", null, "术语速查", -1), H("div", Np, [(z(!0), B(R, null, L([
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
			].filter((e) => F(pl).has(e)), (e) => (z(), B("a", {
				class: "tag",
				key: e,
				href: "#wiki/" + e
			}, k(F(Y)(e)), 9, Pp))), 128))])])]), H("aside", Fp, [H("section", Ip, [H("div", Lp, [H("h3", null, [U(F(lc), { size: 19 }), t[13] ||= W("推荐问题", -1)]), H("button", {
				class: "plain swap",
				onClick: t[7] ||= (e) => x.value = 1 - x.value
			}, [U(F(wc), { size: 14 }), t[14] ||= W("换一换", -1)])]), U(io, {
				name: "page",
				mode: "out-in"
			}, {
				default: Ln(() => [(z(), B("div", { key: x.value }, [(z(!0), B(R, null, L(oe.value, (e) => (z(), B("button", {
					class: "example",
					disabled: m.value || ae.value,
					key: e,
					"data-ask": e,
					onClick: (t) => he(e)
				}, [W(k(n[e]), 1), U(F(Ls), { size: 16 })], 8, Rp))), 128))]))]),
				_: 1
			})]), H("a", zp, [
				H("div", Bp, [t[15] ||= H("small", null, "PTB-XL　/　00009", -1), U(F(Ls), { size: 20 })]),
				t[16] ||= H("h3", null, "从一段心电波形开始", -1),
				v.value ? (z(), V(Fu, {
					key: 0,
					wave: v.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : G("", !0),
				t[17] ||= H("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-f7c2f999"]]), Hp = { class: "heading" }, Up = { key: 0 }, Wp = { class: "grid reverse" }, Gp = { class: "panel directory" }, Kp = { class: "search-field" }, qp = {
	class: "list",
	id: "terms"
}, Jp = ["data-wiki", "onClick"], Yp = { key: 0 }, Xp = {
	id: "entry",
	class: "stack"
}, Zp = {
	key: 0,
	class: "panel"
}, Qp = { class: "panel" }, $p = { class: "spread" }, em = { class: "tag" }, tm = ["href"], nm = {
	key: 0,
	class: "tag warn"
}, rm = { class: "muted" }, im = ["data-ref"], am = ["data-ref"], om = { class: "panel" }, sm = { class: "spread" }, cm = { class: "tag" }, lm = ["href"], um = {
	key: 0,
	class: "network"
}, dm = ["href"], fm = { class: "predicate" }, pm = ["data-ref"], mm = ["href"], hm = {
	key: 1,
	class: "muted"
}, gm = { class: "row line" }, _m = ["href"], vm = {
	key: 2,
	class: "loading"
}, ym = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ N(""), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ P(null), a = /* @__PURE__ */ P([]), o = /* @__PURE__ */ N("本地发布记录"), s = /* @__PURE__ */ N(""), c = K(() => [...new Set(cl.value.map((e) => e.kind))]), l = K(() => {
			let e = Rl(r.value);
			return cl.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => Rl(t).includes(e))));
		}), u = K(() => new Set(i.value.definitions.map((e) => e.citation))), d = K(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
		async function f() {
			s.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await Z(e), n = t.relations;
				if (sl.value.neo4j === "ready") try {
					let r = await Z("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, o.value = "Neo4j") : (t = await Z(e), n = t.relations);
				} catch (r) {
					[409, 404].includes(r.status) && (t = await Z(e), n = t.relations);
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
		return wr(f), (e, m) => (z(), B("div", null, [H("div", Hp, [m[2] ||= H("h1", null, "术语百科", -1), F(sl).inventory ? (z(), B("p", Up, k(F(cl).length.toLocaleString()) + " 个术语 · " + k(F(sl).published_sources.toLocaleString()) + " 条来源记录 · " + k(F(sl).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : G("", !0)]), H("div", Wp, [H("aside", Gp, [
			H("label", Kp, [U(F(Ec), { size: 17 }), I(H("input", {
				id: "filter",
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[q, r.value]])]),
			I(H("select", {
				id: "term-kind",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [m[3] ||= H("option", { value: "" }, "全部类别", -1), (z(!0), B(R, null, L(c.value, (e) => (z(), B("option", { key: e }, k(e), 1))), 128))], 512), [[ss, n.value]]),
			H("div", qp, [(z(!0), B(R, null, L(l.value, (e) => (z(), B("button", {
				class: O({ sel: e.id === F(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [W(k(e.name) + " ", 1), H("small", null, k(e.id), 1)], 10, Jp))), 128)), l.value.length ? G("", !0) : (z(), B("p", Yp, "暂无匹配条目"))])
		]), H("div", Xp, [s.value ? (z(), B("section", Zp, [W(k(s.value) + " ", 1), H("button", { onClick: f }, "重试")])) : i.value ? (z(), B(R, { key: 1 }, [H("section", Qp, [
			H("div", $p, [H("h2", null, [W(k(i.value.name) + " ", 1), H("span", em, k(i.value.kind), 1)]), H("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [m[4] ||= W("围绕此术语提问 ", -1), U(F(Is), { size: 16 })], 8, tm)]),
			i.value.kind === "HPO 关联索引" ? (z(), B("p", nm, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : G("", !0),
			H("p", rm, "名称与别名　" + k(i.value.aliases.join(" / ")), 1),
			(z(!0), B(R, null, L(d.value, (e) => (z(), B("div", {
				class: "line",
				key: e.citation
			}, [
				H("small", null, k(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				H("p", null, k(e.text), 1),
				H("button", {
					class: "ref",
					"data-ref": e.citation
				}, k(F(zl)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, im)
			]))), 128)),
			(z(!0), B(R, null, L(i.value.misconceptions, (e) => (z(), B("blockquote", { key: e.citation }, [W(" 易混点　" + k(e.text) + " ", 1), H("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, am)]))), 128))
		]), H("section", om, [
			H("div", sm, [
				H("h2", null, [U(F(zc), { size: 21 }), m[5] ||= W("关系图谱", -1)]),
				H("span", cm, k(o.value), 1),
				H("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, lm)
			]),
			a.value.length ? (z(), B("div", um, [(z(!0), B(R, null, L(a.value, (e, n) => (z(), B("div", {
				class: "connection",
				key: n
			}, [
				H("a", {
					class: O(["concept", { selected: e.from === F(t) }]),
					href: "#wiki/" + e.from
				}, [H("small", null, k(F(pl).get(e.from)?.kind), 1), H("b", null, k(F(Y)(e.from)), 1)], 10, dm),
				H("div", fm, [
					H("span", null, k(e.relation), 1),
					m[6] ||= H("div", { class: "arrow" }, null, -1),
					H("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, pm)
				]),
				H("a", {
					class: O(["concept", { selected: e.to === F(t) }]),
					href: "#wiki/" + e.to
				}, [H("small", null, k(F(pl).get(e.to)?.kind), 1), H("b", null, k(F(Y)(e.to)), 1)], 10, mm)
			]))), 128))])) : (z(), B("p", hm, "暂无已发布的关系。")),
			H("div", gm, [m[7] ||= W(" 同段出现 ", -1), (z(!0), B(R, null, L(i.value.related, (e) => (z(), B("a", {
				key: e,
				href: "#wiki/" + e
			}, k(F(Y)(e)), 9, _m))), 128))])
		])], 64)) : (z(), B("p", vm, "正在查找术语…"))])])]));
	}
}, bm = { class: "books-page stack" }, xm = { class: "heading" }, Sm = { key: 0 }, Cm = { class: "picker" }, wm = ["value"], Tm = ["disabled"], Em = ["value"], Dm = { class: "primary" }, Om = { class: "row semantic-options" }, km = { key: 0 }, Am = { key: 1 }, jm = {
	class: "row",
	id: "examples"
}, Mm = ["onClick"], Nm = {
	key: 0,
	role: "alert",
	id: "books-error"
}, Pm = { class: "spread" }, Fm = { id: "total" }, Im = {
	key: 0,
	class: "muted"
}, Lm = {
	key: 1,
	class: "muted"
}, Rm = {
	class: "stack",
	id: "blocks"
}, zm = { class: "spread" }, Bm = { class: "tag" }, Vm = { key: 0 }, Hm = { lang: "en" }, Um = { class: "spread line" }, Wm = { class: "row" }, Gm = ["href"], Km = ["href"], qm = ["href"], Jm = { key: 0 }, Ym = {
	key: 2,
	class: "row pager"
}, Xm = ["disabled"], Zm = ["disabled"], Qm = {
	key: 2,
	id: "catalog"
}, $m = ["href"], eh = { class: "cover" }, th = { class: "muted" }, nh = { class: "spread" }, rh = { class: "panel" }, ih = ["href"], ah = ["href"], oh = /*#__PURE__*/ Q({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ N(t.get("book") || ""), r = /* @__PURE__ */ N(t.get("chapter") || ""), i = /* @__PURE__ */ N(t.get("q") || ""), a = /* @__PURE__ */ N(t.get("semantic") === "true"), o = Number(t.get("offset") || 0), s = /* @__PURE__ */ P({}), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ N(""), d = K(() => s.value[n.value]?.chapters || {}), f = [
			ac,
			Nc,
			Vs,
			Fs,
			Us,
			kc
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
		function g() {
			location.reload();
		}
		wr(async () => {
			u.value = "";
			try {
				let e = await Z("/api/textbooks");
				if (c.value = e, s.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !s.value[n.value] || r.value && !d.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || i.value) && (t.set("limit", 8), l.value = await Z("/api/textbooks/search?" + t));
			} catch (e) {
				l.value = void 0, c.value || (c.value = void 0, s.value = {}), u.value = e.message || "教材加载失败，请稍后重试。";
			}
		});
		function _(e) {
			i.value = e, m();
		}
		return (e, t) => (z(), B("div", bm, [
			H("div", xm, [t[7] ||= H("h1", null, "开放教材库", -1), c.value ? (z(), B("p", Sm, k(Object.keys(s.value).length) + " 本教材 · " + k(c.value.chapters) + " 章 · " + k(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : G("", !0)]),
			H("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: _s(m, ["prevent"])
			}, [
				H("div", Cm, [
					H("label", null, [t[9] ||= W("教材", -1), I(H("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= H("option", { value: "" }, "全部教材", -1), (z(!0), B(R, null, L(s.value, (e, t) => (z(), B("option", {
						value: t,
						key: t
					}, k(e.name), 9, wm))), 128))], 544), [[ss, n.value]])]),
					H("label", null, [t[11] ||= W("章节", -1), I(H("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= H("option", { value: "" }, "全部章节", -1), (z(!0), B(R, null, L(d.value, (e, t) => (z(), B("option", {
						key: t,
						value: t
					}, " 第 " + k(e.number) + " 章 · " + k(e.name), 9, Em))), 128))], 8, Tm), [[ss, r.value]])]),
					H("label", null, [t[12] ||= W("正文检索", -1), I(H("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[q, i.value]])]),
					H("button", Dm, [U(F(Ec), { size: 16 }), t[13] ||= W("检索", -1)])
				]),
				H("div", Om, [
					H("label", null, [I(H("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[is, a.value]]), t[14] ||= W(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (z(), B("small", km, "已索引 " + k(c.value.vectors.indexed.toLocaleString()) + " / " + k(c.value.count.toLocaleString()) + " 段", 1)) : G("", !0),
					a.value ? (z(), B("small", Am, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : G("", !0)
				]),
				H("div", jm, [t[15] ||= H("small", null, "常用主题", -1), (z(), B(R, null, L([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => H("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => _(e)
				}, k(e), 9, Mm)), 64))])
			], 32),
			u.value ? (z(), B("p", Nm, [
				W(k(u.value) + " ", 1),
				H("button", {
					type: "button",
					id: "retry-books",
					onClick: g
				}, "重试"),
				t[16] ||= H("a", { href: "/ui/books.html" }, "回到目录", -1)
			])) : l.value ? (z(), B(R, { key: 1 }, [
				H("div", Pm, [H("h2", Fm, k(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= H("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (z(), B("p", Im, " 未取得可用的语义候选，已按关键词搜索。 ")) : G("", !0),
				l.value.vectors?.status === "partial" ? (z(), B("p", Lm, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : G("", !0),
				H("div", Rm, [(z(!0), B(R, null, L(l.value.items, (e) => (z(), B("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					H("div", zm, [H("h3", null, k(s.value[e.book].name) + " · 第 " + k(s.value[e.book].chapters[e.chapter].number) + " 章 " + k(s.value[e.book].chapters[e.chapter].name), 1), H("span", Bm, "本地段号 " + k(e.seq), 1)]),
					H("small", null, k(e.part) + "　" + k(e.heading), 1),
					e.summary ? (z(), B("blockquote", Vm, "中文摘要　" + k(e.summary), 1)) : G("", !0),
					H("p", Hm, k(e.body), 1),
					H("div", Um, [H("small", null, k(s.value[e.book].title) + " · Open RN · " + k(s.value[e.book].year) + " · CC BY 4.0", 1), H("div", Wm, [
						H("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, Gm),
						H("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Km),
						H("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, qm)
					])])
				]))), 128)), l.value.items.length ? G("", !0) : (z(), B("p", Jm, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || F(o) ? (z(), B("div", Ym, [
					H("button", {
						id: "prev",
						disabled: F(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [U(F(qs), { size: 17 }), t[18] ||= W("上一页", -1)], 8, Xm),
					W(k(1 + Math.floor(F(o) / 8)) + " / " + k(Math.ceil(l.value.total / 8)), 1),
					H("button", {
						id: "next",
						disabled: F(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= W(" 下一页", -1), U(F(Js), { size: 17 })], 8, Zm)
				])) : G("", !0)
			], 64)) : c.value ? (z(), B("div", Qm, [(z(!0), B(R, null, L(Object.entries(s.value), ([e, t], n) => (z(), B("a", {
				class: "panel bookcard",
				key: e,
				href: p({ book: e }),
				style: pe({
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
			}, [H("div", eh, [(z(), V(Fr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), H("span", null, "OPEN RN　/　0" + k(n + 1), 1)]), H("div", null, [
				H("small", null, k(t.year) + " · " + k(t.edition) + " edition", 1),
				H("h2", null, k(t.name), 1),
				H("div", th, k(t.title), 1),
				H("div", nh, [W(k(Object.keys(t.chapters).length) + " 章 · " + k(t.count.toLocaleString()) + " 段 ", 1), U(F(Is), { size: 17 })])
			])], 12, $m))), 128))])) : G("", !0),
			t[22] ||= H("div", { class: "spread" }, [H("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), H("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			H("details", rh, [
				t[20] ||= H("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= H("p", null, [
					W(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					H("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					W("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(z(!0), B(R, null, L(s.value, (e) => (z(), B("p", { key: e.url }, [
					H("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, k(e.title), 9, ih),
					W(" · " + k(e.year) + " · " + k(e.editors.join(" & ")) + " (eds.) · ", 1),
					H("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, ah)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-487ee579"]]), sh = {
	key: 0,
	class: "panel"
}, ch = {
	key: 1,
	class: "grid ecg-view"
}, lh = { class: "panel" }, uh = { class: "spread" }, dh = { class: "row" }, fh = ["disabled"], ph = ["value"], mh = {
	key: 0,
	value: "file",
	disabled: ""
}, hh = ["value"], gh = {
	id: "waveSource",
	class: "muted"
}, _h = {
	class: "wave",
	id: "plot"
}, vh = { class: "spread line" }, yh = ["href"], bh = { class: "stack" }, xh = { class: "panel" }, Sh = { id: "prediction" }, Ch = { class: "muted" }, wh = { class: "spread" }, Th = { class: "meter" }, Eh = { class: "spread" }, Dh = ["href"], Oh = { key: 1 }, kh = { key: 0 }, Ah = {
	key: 1,
	class: "line"
}, jh = { class: "panel" }, Mh = { class: "row" }, Nh = ["disabled"], Ph = {
	id: "importStatus",
	role: "status"
}, Fh = {
	key: 2,
	class: "loading"
}, Ih = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ N("0,1,2"), r = /* @__PURE__ */ N(t), i = /* @__PURE__ */ N([]), a = /* @__PURE__ */ N({}), o = /* @__PURE__ */ P(), s = /* @__PURE__ */ P(), c = /* @__PURE__ */ N(), l = /* @__PURE__ */ N(!1), u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(""), f = /* @__PURE__ */ N(!1), p = K(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function m() {
			d.value = "";
			try {
				[i.value, a.value, o.value] = await Promise.all([
					Z("/api/samples"),
					Z("/api/ecg/model"),
					Z("/api/samples/" + encodeURIComponent(t))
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
					let e = JSON.parse(await t.text()), i = await Z("/api/ecg/analyze", e);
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
		return wr(m), (e, v) => (z(), B("div", null, [v[16] ||= H("div", { class: "heading" }, [H("h1", null, "十二导联心电样例"), H("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (z(), B("section", sh, [W(k(d.value) + " ", 1), H("button", { onClick: m }, "重试")])) : s.value ? (z(), B("div", ch, [H("section", lh, [
			H("div", uh, [H("div", dh, [I(H("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": v[0] ||= (e) => r.value = e,
				onChange: h
			}, [(z(!0), B(R, null, L(i.value, (e) => (z(), B("option", {
				value: e.id,
				key: e.id
			}, k(e.id.toUpperCase()), 9, ph))), 128)), r.value === "file" ? (z(), B("option", mh, "已导入教学波形")) : G("", !0)], 40, fh), [[ss, r.value]]), I(H("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": v[1] ||= (e) => n.value = e
			}, [
				v[4] ||= H("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				v[5] ||= H("option", { value: "3,4,5" }, "加压导联", -1),
				v[6] ||= H("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				v[7] ||= H("option", { value: "all" }, "全部 12 导联", -1),
				(z(!0), B(R, null, L(s.value.wave.leads, (e, t) => (z(), B("option", {
					key: t,
					value: String(t)
				}, k(e), 9, hh))), 128))
			], 512), [[ss, n.value]])]), H("button", {
				class: "btn",
				onClick: v[2] ||= (e) => f.value = !f.value
			}, [(z(), V(Fr(f.value ? F(vc) : F(yc)), { size: 15 })), W(k(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			H("p", gh, k(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + F(t).toUpperCase()), 1),
			H("div", _h, [(z(), V(Fu, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: p.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			H("div", vh, [v[8] ||= H("small", null, "10 秒　/　100 Hz　/　mV", -1), I(H("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, yh), [[Co, r.value !== "file"]])])
		]), H("aside", bh, [H("section", xh, [H("h2", null, [U(F(Tc), { size: 20 }), v[9] ||= W("模型候选标签", -1)]), H("div", Sh, [
			H("p", Ch, k(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(z(!0), B(R, null, L(s.value.inference.candidates, (e) => (z(), B("div", {
				class: "line",
				key: e.entity
			}, [
				H("div", wh, [H("b", null, k(e.label) + "　" + k(F(Y)(e.entity)), 1), H("strong", null, k(e.score.toFixed(3)), 1)]),
				H("div", Th, [H("i", { style: pe({ width: e.score * 100 + "%" }) }, null, 4)]),
				H("div", Eh, [H("small", null, "阈值 " + k(e.threshold.toFixed(3)), 1), e.wiki_url ? (z(), B("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, Dh)) : (z(), B("span", Oh, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? G("", !0) : (z(), B("p", kh, k(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (z(), B("details", Ah, [v[10] ||= H("summary", null, "数据集原始标注", -1), H("pre", null, k(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : G("", !0)
		])]), H("section", jh, [
			v[13] ||= H("h3", null, "导入教学波形", -1),
			v[14] ||= H("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			H("div", Mh, [H("button", {
				id: "save",
				onClick: g
			}, [U(F($s), { size: 15 }), v[11] ||= W("导出示例", -1)]), H("button", {
				class: "primary",
				id: "open",
				onClick: v[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [U(F(Lc), { size: 15 }), v[12] ||= W("导入分析 ", -1)], 8, Nh)]),
			H("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: _
			}, null, 544),
			H("p", Ph, k(u.value), 1)
		])])])) : (z(), B("div", Fh, [U(F(Fs)), v[15] ||= W("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function Lh() {
	let e = (e) => document.getElementById(e), t = {
		rules: "原规则",
		seeds: "仅模型评分",
		rule_rerank: "规则重排",
		trained: "模型重排"
	}, n, r, i, a = !1, o = 0, s = null;
	function c(e, t, n) {
		let r = document.createElement(e);
		return t !== void 0 && (r.textContent = t), n && (r.className = n), r;
	}
	function l() {
		return n.schema === "hpo-confirm-v1" ? n.groups.find((t) => t.endpoint_lookup === (e("lookup").value === "on")) : n.groups.find((t) => t.mode === e("mode").value && t.budget === Number(e("budget").value));
	}
	function u(e, t) {
		return e.filter((e) => e[t].complete).length + "/" + e.length;
	}
	function d() {
		let { metrics: r, rows: i } = l(), a = r.trained, o = n.schema !== "passage-eval-v1", s = o ? "rule_rerank" : "rules", d = a.complete - r[s].complete, f = i.filter((e) => e.trained.ranking.join("|") !== e[s].ranking.join("|")).length;
		e("summary").replaceChildren(c("strong", d === 0 ? "同为 " + u(i, "trained") : (d > 0 ? "+" : "") + d + " 题"), c("span", "模型重排相对" + t[s] + "，补齐 " + a.wins.length + " 题，退步 " + a.losses.length + " 题"), c("small", o ? f + " 题排序不同 · 配对检验 p = " + a.paired_p : "与规则重排相比，有 " + i.filter((e) => e.trained.complete !== e.rule_rerank.complete).length + " 题结果不同")), e("scores").replaceChildren();
		for (let n of Object.keys(t).filter((e) => r[e])) {
			let a = r[n], o = c("tr"), s = c("td"), l = c("div", void 0, "bar"), d = c("progress");
			d.max = a.count, d.value = a.complete, l.append(d, c("span", (100 * a.complete / a.count).toFixed(1) + "%　" + u(i, n))), s.append(l), o.append(c("td", t[n]), s, ...[2, 3].map((e) => c("td", u(i.filter((t) => t.hops === e), n))), c("td", a.map.toFixed(4)), c("td", a.p50.toFixed(2) + " ms"), c("td", a.p95.toFixed(2) + " ms")), e("scores").append(o);
		}
		p();
	}
	function f(e, t) {
		let n = e[t].complete;
		return e.trained.complete ? n ? "均答全" : "补齐" : n ? "退步" : "均未答全";
	}
	function p() {
		let t = e("baseline").value, n = e("filter").value, a = l().rows.filter((e) => ({
			all: !0,
			three: e.hops === 3,
			miss: !e.trained.complete,
			win: !e[t].complete && e.trained.complete,
			loss: e[t].complete && !e.trained.complete
		})[n]), o = e("questions");
		if (o.replaceChildren(), !a.length) {
			o.append(c("p", "没有符合条件的题目。")), e("detail").replaceChildren(c("p", "可切换筛选条件或检索路径。"));
			return;
		}
		let s = a.find((e) => e.case === r) || a.find((e) => e[t].complete !== e.trained.complete) || a[0];
		for (let n of a) {
			let r = c("button"), a = c("span", n.case + " · " + n.hops + " 跳", "code");
			a.append(c("span", f(n, t), n.trained.complete ? "tag" : "tag warn")), r.append(a, document.createTextNode(i.get(n.case).question)), r.dataset.id = n.case, r.onclick = () => {
				h(n, t), matchMedia("(max-width:800px)").matches && e("detail").scrollIntoView();
			}, o.append(r);
		}
		h(s, t);
		let u = o.querySelector("[aria-pressed=true]");
		o.scrollTop += u.getBoundingClientRect().top - o.getBoundingClientRect().top - 12;
	}
	function m(e, t, n) {
		let r = c("section");
		if (t.error === "unresolved_chain") return r.append(c("h3", e), c("span", "未形成完整关系问题", "tag warn"), c("p", "未能按预期解析起点和关系链，计为未答全。多子问没有统一候选排序，AP 按 0 计。"), c("p", (t.status === "answered" ? "仅答部分内容，未匹配标准链。" : "") + "已引用　" + (t.cited.join(" → ") || "无"))), r;
		r.append(c("h3", e), c("span", t.complete ? "完整回答" : t.status === "answered" ? "回答与标准链不符" : "证据不足", t.complete ? "tag" : "tag warn"), c("p", "已证实 " + t.proven + " 步 · AP " + t.ap.toFixed(3))), r.append(c("p", "首轮　" + t.initial.join("、")));
		for (let [e, n] of t.rounds.entries()) {
			let t = c("details"), i = n.added.map((e) => e[1] + " → " + e[2]).join("、");
			t.append(c("summary", "第 " + (e + 1) + " 轮　备选 " + n.offered.length + " 段，补入 " + n.added.length + " 段")), t.append(c("p", "种子　" + Object.entries(n.seeds).map(([e, t]) => e + " " + t.toFixed(3)).join("、")), c("p", "备选　" + n.offered.map((e) => e + (e in n.scores ? " " + n.scores[e].toFixed(3) : "")).join("、"))), r.append(t, c("p", i || "未补入新段落"));
		}
		for (let e of t.joins || []) r.append(c("p", "关系补查　" + e.from + " → " + e.predicate + " → " + e.to + " · 补入 " + e.added + (e.removed ? "，移出 " + e.removed : "")));
		if (t.endpoint) {
			let e = t.endpoint;
			r.append(c("p", "终点补查　" + e.entity + " · " + (e.added ? "补入 " + e.added + (e.removed ? "，移出 " + e.removed : "") : "没有可补入的定义")));
		}
		r.append(c("p", "引用　" + (t.cited.join(" → ") || "无"))), t.absent.length && r.append(c("p", "候选缺少　" + t.absent.join("、"), "gap"));
		let i = c("details"), a = c("ol");
		for (let e of t.ranking) {
			let r = c("li");
			r.append(c(n.includes(e) ? "b" : "span", e + "　" + t.scores[e].toFixed(4))), a.append(r);
		}
		return i.append(c("summary", "最终排序与得分"), a), r.append(i), r;
	}
	function h(a, o) {
		r = a.case;
		for (let t of e("questions").children) t.setAttribute("aria-pressed", String(t.dataset.id === r));
		let s = i.get(r), l = c("div", void 0, "duo"), u = c("details"), d = c("ol");
		for (let [e, t] of s.expected.entries()) {
			let r = c("li", t + "　" + n.summaries[t]), i = s.path?.[e], a = n.references?.[t];
			if (a && typeof a.url == "string" && /^https:\/\//i.test(a.url)) {
				let e = c("a", " 查阅《" + a.title + "》 ↗");
				e.href = new URL(a.url).href, e.target = "_blank", e.rel = "noopener noreferrer", r.append(e, c("small", "　" + a.publisher + " · " + a.section));
			} else if (/^HP:\d{7}$/.test(i)) {
				let e = c("a", " 查阅 " + i + " ↗");
				e.href = "https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F" + i.replace(":", "_"), e.target = "_blank", e.rel = "noopener noreferrer", r.append(e);
			}
			d.append(r);
		}
		u.append(c("summary", "查看标准证据与摘要"), d), l.append(m(t[o], a[o], s.expected), m(t.trained, a.trained, s.expected)), e("detail").replaceChildren(c("small", r + "  /  " + s.links.length + " 跳"), c("h2", s.question), c("p", s.labels ? s.labels.map((e, t) => e + (s.links[t] ? "（" + s.links[t][1] + "）" : "")).join(" → ") : s.path ? s.path.map((e, t) => n.summaries[s.expected[t]].split("（HP:")[0] + " (" + e + ")").join(" → ") : s.links.map((e) => e[1]).join(" → ") + " → 终点解释", "muted"), u, l);
	}
	function g(o, s) {
		if (a || !e("overview") || !e("meta")) return;
		let c = o.schema === "bridge-replay-v1", l = c || o.schema === "bridge-v1", u = o.schema === "bridge-reg-v1", f = u || c, p = l || u || o.schema === "mixed-zh-v1", m = o.schema === "hpo-confirm-v1", h = p || m || o.schema === "hpo-eval-v1";
		if (!h && o.schema !== "passage-eval-v1" || o.groups.length !== (f ? 1 : m ? 2 : 6) || o.cases.length !== (m ? 52 : p ? 48 : h ? 60 : 36)) throw Error();
		let g = h ? ["rule_rerank", "trained"] : Object.keys(t), _ = f ? [["hybrid", 8]] : m ? [[!1, 8], [!0, 8]] : ["hybrid", "sag2"].flatMap((e) => [
			4,
			8,
			16
		].map((t) => [e, t]));
		for (let [e, t] of _) {
			let n = o.groups.find((n) => (m ? n.mode === "hybrid" && n.endpoint_lookup === e : n.mode === e) && n.budget === t);
			if (n.rows.length !== o.cases.length) throw Error();
			for (let e of g) {
				if (n.metrics[e].complete !== n.rows.filter((t) => t[e].complete).length) throw Error();
				for (let r of n.rows) {
					let n = r[e];
					if (n.ranking.length > t || !n.ranking.every((e) => Number.isFinite(n.scores[e]))) throw Error();
				}
			}
		}
		e("lookup-controls").hidden = !m, e("lookup").value = "off", e("mode").disabled = e("budget").disabled = m || f, (m || f) && (e("mode").value = "hybrid", e("budget").value = "8"), e("baseline").replaceChildren(...g.filter((e) => e !== "trained").map((e) => new Option(t[e], e))), e("baseline").disabled = h, e("filter").value = "all", e("scope").textContent = p ? (l ? "15 道两跳、33 道三跳，起始术语互不重复。" : "32 道两跳、16 道三跳。") + "每题核对 3 或 4 个不同页面，均含至少两种关系，其中 " + o.cross_publishers + " 题跨域名。未解析出标准链的题计为未答全，AP 计 0。不同页面可能来自同一机构。" : m ? "52 道独立追加题，44 道两跳、8 道三跳。164 个标准证据段落互不重复，且与前 60 题的标准证据无交集。未能解析为预期关系链的题计为未答全，AP 按 0 计。" : h ? "60 条独立分类路径，含 24 道两跳和 36 道三跳题。按起始术语、上位关系与终点定义核对 HPO 记录。多个条目可来自同一套本体，来源记录数不等同于独立文献数。" : "原规则和仅模型评分组按原顺序补入段落。此组使用扩库前的心电语料。", n = o, i = new Map(o.cases.map((e) => [e.case, e])), r = null, e("source").textContent = "模型 " + o.model + " · 题集 SHA-256 " + o.cases_digest + " · 参数 SHA-256 " + o.digest;
		let v = m && o.stage === "repaired";
		e("study").textContent = c ? "同题复测 · 根据首测漏答调整了问法解析。使用相同 48 题，仅用于回归验证。" : u ? "旧题回归 · 复测原有 48 题，含 13 道修复前漏答。固定组合检索、8 段和两种补查。" : l ? o.relation_lookup ? "独立新题 · 同时补查中间关系和终点定义。可切换到仅补终点，对照相同的 48 道题。" : "独立新题 · 仅补终点。中间关系由原检索和两轮扩展提供。" : p ? o.endpoint_lookup ? "终点补查已开启 · 同一批 48 题的对照实验。" : "跨来源首测 · 终点补查已关闭。主实验使用组合检索，最多保留 8 段。" : m ? v ? "拆问修复复测 · 沿用第二批 52 题。终点定义请求与主问合并，点击上方开关查看补查效果。" : "第二批首测 · 更换全部标准证据。固定组合检索和 8 段上限，切换终点补查比较四组结果。" : h ? o.endpoint_lookup ? "补查复测 · 看过首测漏答后增加终点定义查询。本次复用了首测题目，不能用来估计新题表现。" : "独立首测 · 两组均关闭终点补查，使用相同的候选上限。" : "扩库前的心电题 · 四种评分方式对照。", e("meta").textContent = s + "　" + o.cases.length + (f ? " 道回归题 · " : l ? " 道新题 · " : p && o.endpoint_lookup ? " 道对照题 · " : o.endpoint_lookup || v ? " 道复测题 · " : " 道新题 · ") + o.inventory.sources + " 条来源记录 · 每组重复 " + o.repeats + " 轮", e("overview").hidden = e("inspect").hidden = !1, d();
	}
	function _() {
		!a && e("overview") && e("inspect") && (n = void 0, r = null, i = void 0, e("overview").hidden = e("inspect").hidden = !0, e("summary").replaceChildren(), e("scores").replaceChildren(), e("questions").replaceChildren(), e("detail").replaceChildren(), e("study").textContent = "", e("scope").textContent = "", e("source").textContent = "");
	}
	function v(t) {
		!a && e("meta") && (_(), e("meta").textContent = t || "无法读取这份评测报告，请检查导出的报告格式和题目数量。");
	}
	for (let t of [
		"mode",
		"budget",
		"baseline",
		"filter",
		"lookup"
	]) e(t).onchange = () => {
		r = null, d();
	};
	e("import").onclick = () => {
		a || e("file")?.click();
	}, e("file").onchange = async () => {
		if (a) return;
		let t = e("file")?.files[0];
		if (!t) return;
		let n = ++o;
		_(), e("meta") && (e("meta").textContent = "读取本机报告…");
		try {
			if (t.size > 8388608) throw Error();
			let e = JSON.parse(await t.text());
			!a && n === o && g(e, "本机文件 · " + t.name);
		} catch {
			!a && n === o && v();
		}
		if (!a) {
			let t = e("file");
			t && (t.value = "");
		}
	};
	async function y() {
		if (a) return;
		let t = e("dataset");
		if (!t) return;
		let n = ++o, r = t.value, i = "/api/evaluation/" + r, c = e("download");
		c && (c.href = i, c.download = r + ".json"), s?.abort();
		let l = new AbortController();
		s = l, _();
		let u = e("meta");
		u && (u.textContent = "读取本地评测记录…");
		let d;
		try {
			d = await fetch(i, { signal: l.signal });
		} catch (e) {
			s === l && (s = null), !a && n === o && v("无法读取内置评测报告：" + (e?.message || "网络请求失败"));
			return;
		}
		s === l && (s = null);
		let f = await d.json().catch(() => ({}));
		if (!(a || n !== o)) {
			if (!d.ok) v("无法读取内置评测报告：" + (typeof f?.detail == "string" && f.detail ? f.detail : "HTTP " + d.status));
			else try {
				!a && n === o && g(f, "内置评测");
			} catch {
				!a && n === o && v();
			}
		}
	}
	let b = [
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
	];
	function x() {
		let t = new URL(location.href), n = e("dataset").value;
		t.searchParams.get("set") !== n && (t.searchParams.set("set", n), history.pushState({ set: n }, "", t));
	}
	e("dataset").onchange = () => {
		x(), y();
	};
	function S() {
		if (a) return;
		let t = e("dataset");
		if (!t || !(location.pathname.endsWith("/eval.html") || location.hash.split("/")[0] === "#eval")) return;
		let n = new URLSearchParams(location.search).get("set"), r = b.includes(n) ? n : "bridge";
		r !== t.value && (t.value = r, y());
	}
	window.addEventListener("popstate", S);
	let C = new URLSearchParams(location.search).get("set");
	return b.includes(C) && (e("dataset").value = C), y(), function() {
		a || (a = !0, o++, s?.abort(), s = null, window.removeEventListener("popstate", S));
	};
}
// src/Evaluation.vue
var Rh = { class: "stack evaluate" }, zh = {
	__name: "Evaluation",
	setup(e) {
		let t;
		return wr(() => {
			t = Lh();
		}), Or(() => {
			t?.(), t = void 0;
		}), (e, t) => (z(), B("div", Rh, [...t[0] ||= [H("div", { class: "spread" }, [H("div", null, [H("h1", null, "多跳问题完整回答率"), H("p", {
			id: "meta",
			class: "muted",
			role: "status"
		}, "读取本地评测记录…")]), H("div", { class: "row" }, [
			H("a", {
				class: "btn",
				href: "/ui/book-study.html"
			}, "教材题验收 ↗"),
			H("select", {
				id: "dataset",
				"aria-label": "内置题集"
			}, [
				H("option", { value: "bridge" }, "新题 · 关系与终点补查"),
				H("option", { value: "bridge-terminal" }, "新题 · 仅补终点"),
				H("option", { value: "bridge-replay" }, "同题复测 · 问法修复后"),
				H("option", { value: "bridge-regression" }, "旧题 · 修复后回归"),
				H("option", { value: "mixed" }, "跨来源 · 48 题"),
				H("option", { value: "mixed-lookup" }, "跨来源 · 终点补查"),
				H("option", { value: "hpo" }, "独立首测 · HPO 60 题"),
				H("option", { value: "hpo-lookup" }, "补查复测 · 同一批 60 题"),
				H("option", { value: "hpo-confirm" }, "第二批首测 · 52 题"),
				H("option", { value: "hpo-repaired" }, "拆问修复复测 · 52 题"),
				H("option", { value: "passages" }, "原心电库 · 36 题")
			]),
			H("button", {
				type: "button",
				id: "import"
			}, "打开本地报告"),
			H("input", {
				type: "file",
				hidden: "",
				id: "file",
				accept: ".json"
			}),
			H("a", {
				id: "download",
				href: "/api/evaluation/bridge",
				download: "bridge.json"
			}, "下载内置报告 ↓")
		])], -1), ha("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
}, Bh = { class: "network-view" }, Vh = {
	key: 0,
	class: "panel atlas"
}, Hh = { class: "spread atlas-tools" }, Uh = ["value"], Wh = ["value"], Gh = {
	class: "levels",
	"aria-label": "展开层数"
}, Kh = [
	"data-depth",
	"aria-pressed",
	"onClick"
], qh = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Jh = {
	key: 0,
	class: "panel"
}, Yh = {
	key: 1,
	id: "exploreArea"
}, Xh = { class: "atlas-grid" }, Zh = { class: "map-wrap" }, Qh = { class: "map-key" }, $h = { key: 0 }, eg = { class: "spread" }, tg = { class: "tag" }, ng = { class: "row map-nav" }, rg = ["href"], ig = ["href"], ag = ["href"], og = { key: 0 }, sg = ["data-index"], cg = ["data-select", "onClick"], lg = ["data-select", "onClick"], ug = ["data-ref"], dg = {
	key: 1,
	class: "muted"
}, fg = { class: "map-note" }, pg = { key: 1 }, mg = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (pl.value.has("QT") ? "QT" : cl.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ N(2), i = /* @__PURE__ */ P(null), a = /* @__PURE__ */ P(null), o = /* @__PURE__ */ N(""), s = /* @__PURE__ */ N(), c = /* @__PURE__ */ N(), l = K(() => i.value?.source === "sqlite"), u = 0;
		function d(e) {
			location.hash = "network/" + e.target.value;
		}
		function f(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(of(e)) - [...n].indexOf(of(t)));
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
				let r = await Z("/api/explore/" + encodeURIComponent(t) + "?depth=" + e);
				if (c !== u) return;
				i.value = r, await Cn(), c === u && s.value && cf(s.value, r, n, f);
			} catch (e) {
				u === c && (o.value = e.message);
			}
		}
		return wr(() => {
			t && p(n.size > 2 ? 3 : 2);
		}), Or(() => u++), (e, u) => (z(), B("div", Bh, [u[6] ||= H("div", { class: "heading" }, [H("h1", null, "心电知识图谱"), H("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), F(t) ? (z(), B("section", Vh, [H("div", Hh, [
			H("label", null, [u[1] ||= W("中心术语 ", -1), H("select", {
				id: "origin",
				value: F(t),
				onChange: d
			}, [(z(!0), B(R, null, L(F(cl), (e) => (z(), B("option", {
				key: e.id,
				value: e.id
			}, k(e.name) + " · " + k(e.id), 9, Wh))), 128))], 40, Uh)]),
			H("div", Gh, [(z(), B(R, null, L([
				1,
				2,
				3
			], (e) => H("button", {
				key: e,
				"data-depth": e,
				"aria-pressed": r.value === e,
				onClick: (t) => p(e)
			}, k(e) + " 层 ", 9, Kh)), 64))]),
			H("span", qh, k(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
		]), o.value ? (z(), B("p", Jh, [W(k(o.value) + " ", 1), H("button", {
			id: "reloadMap",
			onClick: u[0] ||= (e) => p(r.value)
		}, "重试")])) : i.value ? (z(), B("div", Yh, [H("div", Xh, [H("div", Zh, [
			(z(), B("svg", {
				ref_key: "svg",
				ref: s,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			H("div", Qh, [
				u[2] ||= H("span", null, "中心", -1),
				u[3] ||= H("span", null, "直接关联", -1),
				u[4] ||= H("span", null, "间接关联", -1),
				F(n).size ? (z(), B("span", $h, "引用路径")) : G("", !0)
			]),
			u[5] ||= H("div", { class: "zoom" }, [
				H("button", {
					id: "zoomOut",
					"aria-label": "缩小"
				}, "−"),
				H("button", { id: "fitMap" }, "复位"),
				H("button", {
					id: "zoomIn",
					"aria-label": "放大"
				}, "＋")
			], -1)
		]), H("aside", {
			id: "inspector",
			ref_key: "pane",
			ref: c,
			"aria-live": "polite"
		}, [a.value ? (z(), B(R, { key: 0 }, [
			H("div", eg, [H("h2", null, k(a.value.n.name), 1), H("span", tg, k(a.value.n.kind), 1)]),
			H("div", ng, [
				H("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, rg),
				H("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, ig),
				a.value.n.id === F(t) ? G("", !0) : (z(), B("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, ag))
			]),
			(z(!0), B(R, null, L(a.value.groups, (e) => (z(), B("section", {
				key: a.value.n.id + e.path,
				class: O({ "route-proof": e.path })
			}, [
				H("h3", null, k(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && F(n).size !== e.list.length ? (z(), B("small", og, "当前层数或版本未覆盖全部引用，请重新核对。")) : G("", !0),
				(z(!0), B(R, null, L(e.list, (e) => (z(), B("div", {
					key: F(of)(e),
					"data-index": [...F(n)].indexOf(F(of)(e)) + 1,
					class: O(["fact", { picked: e === a.value.focus }])
				}, [H("div", null, [
					H("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, k(F(Y)(e.from)), 9, cg),
					H("span", null, k(e.predicate) + " → ", 1),
					H("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, k(F(Y)(e.to)), 9, lg)
				]), H("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + k(e.support.split(".").pop()) + " 段 ↗ ", 9, ug)], 10, sg))), 128)),
				!e.path && !e.list.length ? (z(), B("p", dg, "还没有已发布的关系。")) : G("", !0)
			], 2))), 128))
		], 64)) : G("", !0)], 512)]), H("div", fg, " 拖动节点可调整布局，拖动空白处可平移。" + k(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + k(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : G("", !0)])) : (z(), B("p", pg, "暂无已发布的术语。"))]));
	}
}, hg = ["open"], gg = { class: "form-grid" }, _g = [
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
		let n = e, r = t, i = /* @__PURE__ */ N(!1), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(""), s = {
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
		let p = /* @__PURE__ */ N(f(n.article)), m = (e) => e.split("\n").map((e) => e.trim()).filter(Boolean);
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
		return (t, n) => (z(), B("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= H("summary", null, "编辑资料并另存草稿", -1),
			H("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + k(i.value ? "表单" : " JSON"), 1),
			I(H("div", {
				class: "fields",
				onInput: v
			}, [
				H("div", gg, [(z(), B(R, null, L(c, (t, n) => H("label", { key: n }, [W(k(t), 1), I(H("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, _g), [[fs, p.value[n]]])])), 64))]),
				n[6] ||= H("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				H("datalist", vg, [(z(!0), B(R, null, L(p.value.entities, (e, t) => (z(), B("option", {
					value: e.id,
					key: t
				}, k(e.name), 9, yg))), 128))]),
				(z(!0), B(R, null, L(p.value.entities, (e, t) => (z(), B("fieldset", {
					class: "entity",
					key: t
				}, [
					H("legend", null, "实体 " + k(t + 1), 1),
					H("div", bg, [(z(), B(R, null, L(l, (t, n) => H("label", { key: n }, [W(k(t), 1), I(H("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, xg), [[q, e[n]]])])), 64)), H("label", null, [n[3] ||= W("别名（每行一个，可选）", -1), I(H("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, Sg), [[q, e.aliases]])])]),
					H("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, Cg)
				]))), 128)),
				H("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(z(!0), B(R, null, L(p.value.passages, (e, t) => (z(), B("fieldset", {
					class: "passage",
					key: t
				}, [
					H("legend", null, "证据段落 " + k(t + 1), 1),
					H("div", wg, [H("label", null, [n[4] ||= W("章节或页码", -1), I(H("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, Tg), [[q, e.section]])]), H("label", null, [n[5] ||= W("段落类型", -1), I(H("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(z(), B(R, null, L(s, (e, t) => H("option", {
						key: t,
						value: t
					}, k(e), 9, Dg)), 64))], 40, Eg), [[ss, e.kind]])])]),
					(z(), B(R, null, L(u, (t, n) => H("label", { key: n }, [W(k(t), 1), I(H("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, Og), [[q, e[n]]])])), 64)),
					(z(!0), B(R, null, L(e.relations, (t, n) => (z(), B("fieldset", {
						class: "relation",
						key: n
					}, [
						H("legend", null, "关系 " + k(n + 1), 1),
						H("div", kg, [(z(), B(R, null, L(d, (e, n) => H("label", { key: n }, [W(k(e), 1), I(H("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, Ag), [[q, t[n]]])])), 64))]),
						H("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, jg)
					]))), 128)),
					H("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Mg),
					H("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Ng)
				]))), 128)),
				H("button", {
					"data-add": "passage",
					onClick: n[1] ||= (e) => _(p.value.passages, null, {
						kind: "definition",
						entities: "",
						terms: "",
						relations: []
					})
				}, " ＋ 添加段落 ")
			], 544), [[Co, !i.value]]),
			I(H("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Co, i.value], [q, a.value]]),
			H("p", Pg, k(o.value), 1),
			H("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, hg));
	}
}, Ig = { class: "admin-view" }, Lg = { class: "row" }, Rg = ["disabled"], zg = ["disabled"], Bg = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Vg = { class: "stack" }, Hg = { class: "panel" }, Ug = { class: "list" }, Wg = ["data-open", "onClick"], Gg = { class: "tag" }, Kg = { key: 0 }, qg = { class: "panel" }, Jg = {
	id: "published-list",
	class: "list"
}, Yg = ["data-open", "onClick"], Xg = { key: 0 }, Zg = {
	class: "panel",
	id: "archive"
}, Qg = { class: "list" }, $g = ["data-open", "onClick"], e_ = { key: 0 }, t_ = { class: "stack" }, n_ = {
	key: 0,
	class: "loading"
}, r_ = { class: "spread" }, i_ = { class: "tag" }, a_ = { class: "row" }, o_ = ["data-open", "onClick"], s_ = { class: "twocol line" }, c_ = { class: "muted" }, l_ = { key: 1 }, u_ = {
	key: 0,
	class: "muted"
}, d_ = {
	key: 1,
	class: "muted"
}, f_ = {
	key: 2,
	class: "muted"
}, p_ = { class: "row" }, m_ = ["disabled"], h_ = ["disabled"], g_ = { key: 4 }, __ = { class: "tag" }, v_ = ["disabled"], y_ = ["disabled"], b_ = { class: "panel" }, x_ = { class: "list" }, S_ = ["data-open", "onClick"], C_ = { key: 1 }, w_ = {
	key: 1,
	class: "loading"
}, T_ = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ N(!1), n = /* @__PURE__ */ N(""), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(!1), a = /* @__PURE__ */ P(null), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N(), l = K(() => a.value?.sources.map((e) => ({
			...e,
			match: Rl(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), u = K(() => l.value.filter((e) => e.match.includes(Rl(r.value)))), d = K(() => o.value?.current), f = K(() => d.value?.state === "draft"), p = 0, m = !1;
		Or(() => {
			m = !0, p++;
		});
		function h(e) {
			e.status === 401 && (a.value = null, o.value = null), hl(e);
		}
		async function g() {
			let [e, t, n, r] = await Promise.all([
				Z("/api/admin/sources"),
				Z("/api/revisions?limit=200"),
				Z("/api/admin/audit"),
				Z("/api/admin/sources?withdrawn=true")
			]);
			m || (a.value = {
				sources: e,
				drafts: t,
				log: n,
				archive: r
			});
		}
		wr(() => {
			g().catch(h);
		});
		async function _(e) {
			let t = ++p;
			s.value = !0, o.value = null, n.value = "", i.value = !1;
			try {
				let n = e ? await Z("/api/revisions/" + e) : null, r = n?.article || {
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
				}, i = e ? await Z("/api/sources/" + r.source + "/history") : [], a = i.find((e) => e.state === "published")?.id || null, l = a ? (await Z("/api/revisions/" + a)).article : null;
				if (t !== p) return;
				o.value = {
					current: n,
					article: r,
					history: i,
					base: a,
					live: l,
					id: e,
					ticket: t
				}, s.value = !1, await Cn(), c.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				t === p && (s.value = !1, h(e));
			}
		}
		async function v(e, c) {
			if (t.value) return;
			let l = o.value;
			t.value = !0;
			try {
				if (e === "sync") return await Z("/api/admin/graph/sync", {}), await Hl(), await Kl(), ml("已同步图谱");
				if (e === "logout") {
					await Tl(), p++, o.value = null, a.value = null, r.value = "", s.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && c.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await Z("/api/revisions", {
						base_revision: l.base,
						article: c
					})).revision;
				} else if (["approved", "rejected"].includes(e)) await Z("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				});
				else if (["publish", "withdraw"].includes(e)) {
					if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await Z("/api/revisions/" + t + "/" + e, {});
				} else return;
				await g(), l === o.value && !m && await _(t), ["publish", "withdraw"].includes(e) && (await Hl(), await Kl()), ml("操作已记录");
			} catch (e) {
				h(e);
			} finally {
				t.value = !1;
			}
		}
		return (e, l) => (z(), B("div", Ig, [a.value ? (z(), B(R, { key: 0 }, [
			l[20] ||= H("div", { class: "heading" }, [H("h1", null, "资料维护"), H("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			H("div", Lg, [
				H("button", {
					"data-action": "new",
					class: "primary",
					onClick: l[0] ||= (e) => _()
				}, [U(F(bc), { size: 16 }), l[11] ||= W("新增资料", -1)]),
				H("button", {
					"data-action": "sync",
					onClick: l[1] ||= (e) => v("sync"),
					disabled: t.value
				}, [U(F(xc), { size: 15 }), l[12] ||= W("同步 Neo4j", -1)], 8, Rg),
				H("button", {
					"data-action": "logout",
					onClick: l[2] ||= (e) => v("logout"),
					disabled: t.value
				}, [U(F(pc), { size: 15 }), l[13] ||= W("退出登录 ", -1)], 8, zg)
			]),
			H("div", Bg, [H("aside", Vg, [
				H("div", Hg, [l[14] ||= H("h3", null, "修订队列", -1), H("div", Ug, [(z(!0), B(R, null, L(a.value.drafts, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [W(k(e.source) + " v" + k(e.version) + " ", 1), H("span", Gg, k(F(Ol)[e.review] || e.review), 1)], 8, Wg))), 128)), a.value.drafts.length ? G("", !0) : (z(), B("small", Kg, "暂无草稿"))])]),
				H("div", qg, [
					l[15] ||= H("h3", null, "发布中的来源", -1),
					I(H("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": l[3] ||= (e) => r.value = e
					}, null, 512), [[q, r.value]]),
					H("div", Jg, [(z(!0), B(R, null, L(u.value, (e) => (z(), B("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => _(e.id)
					}, [W(k(e.source) + " ", 1), H("small", null, "v" + k(e.version) + " →", 1)], 8, Yg))), 128)), u.value.length ? G("", !0) : (z(), B("small", Xg, "暂无匹配来源"))])
				]),
				H("div", Zg, [l[16] ||= H("h3", null, "已下架的来源", -1), H("div", Qg, [(z(!0), B(R, null, L(a.value.archive, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [W(k(e.source) + " ", 1), H("small", null, "v" + k(e.version) + " →", 1)], 8, $g))), 128)), a.value.archive.length ? G("", !0) : (z(), B("small", e_, "暂无下架资料"))])])
			]), H("div", t_, [H("section", {
				class: "panel",
				id: "editor",
				ref_key: "editor",
				ref: c
			}, [s.value ? (z(), B("p", n_, "正在读取所选版本…")) : o.value ? (z(), B(R, { key: 1 }, [
				H("div", r_, [H("h2", null, k(d.value ? o.value.article.source + "　v" + d.value.version : "新建来源"), 1), H("span", i_, k(F(Ol)[d.value?.state] || "待录入"), 1)]),
				H("div", a_, [(z(!0), B(R, null, L(o.value.history, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, " v" + k(e.version) + " " + k(F(Ol)[e.state]), 9, o_))), 128))]),
				H("div", s_, [(z(!0), B(R, null, L([o.value.live, d.value?.article], (e, t) => (z(), B("div", { key: t }, [H("h3", null, k(t ? "选定版本" : "当前发布内容"), 1), e ? (z(), B(R, { key: 0 }, [
					W(k(e.title) + " ", 1),
					H("p", c_, k(e.entities.length) + " 个实体，" + k(e.passages.length) + " 个段落，" + k(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
					(z(!0), B(R, null, L(e.passages, (e) => (z(), B("p", { key: e.section }, k(e.summary), 1))), 128))
				], 64)) : (z(), B("p", l_, "无现行版本"))]))), 128))]),
				/^hpo_\d{7}$/.test(o.value.article.source) ? (z(), B("p", u_, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : G("", !0),
				(z(), V(Fg, {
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
				i.value ? (z(), B("p", d_, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : f.value ? (z(), B("p", f_, "审核与发布仅针对已保存的 v" + k(d.value.version) + "。", 1)) : G("", !0),
				f.value && !d.value.review ? (z(), B(R, { key: 3 }, [I(H("textarea", {
					class: "line",
					id: "note",
					placeholder: "填写审核意见",
					"onUpdate:modelValue": l[6] ||= (e) => n.value = e
				}, null, 512), [[q, n.value]]), H("div", p_, [H("button", {
					"data-action": "approved",
					disabled: t.value || i.value,
					onClick: l[7] ||= (e) => v("approved")
				}, " 审核通过", 8, m_), H("button", {
					"data-action": "rejected",
					disabled: t.value || i.value,
					onClick: l[8] ||= (e) => v("rejected")
				}, " 退回 ", 8, h_)])], 64)) : G("", !0),
				d.value?.review ? (z(), B("p", g_, [H("span", __, k(F(Ol)[d.value.review.decision]), 1), W("　" + k(d.value.review.note), 1)])) : G("", !0),
				f.value && d.value.review?.decision === "approved" ? (z(), B("button", {
					key: 5,
					class: "primary",
					"data-action": "publish",
					disabled: t.value || i.value,
					onClick: l[9] ||= (e) => v("publish")
				}, " 发布此版本 ", 8, v_)) : G("", !0),
				d.value?.state === "published" ? (z(), B("button", {
					key: 6,
					class: "danger line",
					"data-action": "withdraw",
					disabled: t.value || i.value,
					onClick: l[10] ||= (e) => v("withdraw")
				}, " 下架此版本 ", 8, y_)) : G("", !0)
			], 64)) : (z(), B(R, { key: 2 }, [l[17] ||= H("h2", null, "选择要维护的版本", -1), l[18] ||= H("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512), H("section", b_, [l[19] ||= H("h3", null, "最近操作", -1), H("div", x_, [(z(!0), B(R, null, L(a.value.log, (e, t) => (z(), B("div", {
				class: "spread",
				key: t
			}, [H("small", null, k(e.at) + " UTC　" + k(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (z(), B("button", {
				key: 0,
				style: { width: "auto" },
				"data-open": e.target,
				onClick: (t) => _(e.target)
			}, k(e.action) + " · " + k(e.target.slice(0, 8)), 9, S_)) : (z(), B("span", C_, k(e.action), 1))]))), 128))])])])])
		], 64)) : (z(), B("div", w_, "正在加载维护资料…"))]));
	}
}, E_ = {
	rag: "BM25 RAG",
	sag: "Neo4j SAG",
	hybrid: "RAG + 图谱",
	auto: "自动选路",
	unknown: "未记录"
}, D_ = {
	trained: "本地训练模型",
	local: "本地规则",
	jev: "JEV",
	manual: "手动指定",
	none: "未记录"
}, O_ = {
	not_used: "未启用向量",
	ready: "索引就绪",
	partial: "索引不完整",
	not_indexed: "索引未建立",
	unavailable: "向量不可用",
	disabled: "向量未配置",
	empty: "向量无结果",
	unknown: "未记录"
}, k_ = {
	ok: "正常",
	error: "错误",
	unknown: "未记录"
}, A_ = {
	extract: "抽取式",
	extract_verified_summary: "抽取摘要（已核验）",
	ollama: "Ollama",
	lora: "LoRA",
	lora_verified: "LoRA（已核验）",
	lingshu: "Lingshu",
	lingshu_verified: "Lingshu（已核验）",
	none: "未生成",
	unknown: "未记录"
}, j_ = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", $ = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), M_ = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", N_ = (e, t = {}) => t[e] || e || "未知", P_ = (e) => E_[e] || e || "未知", F_ = (e) => D_[e] || e || "未知", I_ = (e) => O_[e] || e || "未使用", L_ = (e) => A_[e] || e || "未记录", R_ = (e) => {
	if (!e) return "—";
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit"
	}).format(t);
}, z_ = (e, t) => e?.langfuse_url ? e.langfuse_url + "/project/" + (e.project || "heartqa") + "/traces/" + t : "", B_ = (e) => e === "independent" ? "独立多跳" : "历史实验";
function V_(e) {
	return Object.entries(e?.generations || {}).map(([e, t]) => {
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
	});
}
function H_(e) {
	if (!e?.arms) return [];
	let t = Object.entries(e.arms), n = Math.max(...t.map(([, e]) => e.summary.complete));
	return t.map(([e, t]) => ({
		key: e,
		label: t.label,
		mode: t.mode,
		semantic: t.semantic,
		detail: t.detail,
		summary: t.summary,
		best: n > 0 && t.summary.complete === n,
		failed: (t.questions || []).filter((e) => !e.complete)
	}));
}
function U_(e) {
	return e.find((e) => e.best) || e[0];
}
function W_(e) {
	let t = {
		screen: 0,
		plan: 1,
		prepare: 2,
		retrieve: 3,
		retry: 4,
		collect: 5,
		assemble: 6
	};
	return [...e?.nodes || []].sort((e, n) => (t[e.name] ?? 99) - (t[n.name] ?? 99));
}
function G_(e) {
	let t = Object.values(e?.arms || {}).map((e) => e.summary.complete_rate);
	return t.length ? Math.max(...t) : null;
}
// src/components/EvaluationMetrics.vue
var K_ = {
	class: "cards",
	"aria-label": "核心指标"
}, q_ = { class: "metric" }, J_ = { key: 0 }, Y_ = { key: 1 }, X_ = { class: "metric" }, Z_ = { class: "metric" }, Q_ = { class: "metric" }, $_ = { class: "metric accent" }, ev = { class: "metric" }, tv = /*#__PURE__*/ Q({
	__name: "EvaluationMetrics",
	props: {
		online: {
			type: Object,
			required: !0
		},
		latest: {
			type: Object,
			default: null
		},
		bestArm: {
			type: Object,
			default: null
		}
	},
	setup(e) {
		return (t, n) => (z(), B("section", K_, [
			H("div", q_, [
				n[0] ||= H("span", null, "在线问答", -1),
				H("b", null, k(e.online.available ? F($)(e.online.total) : "—"), 1),
				e.online.available ? (z(), B("small", J_, "已隔离 " + k(F($)(e.online.synthetic_excluded)) + " 条合成评测", 1)) : (z(), B("small", Y_, "Langfuse：" + k(e.online.status), 1))
			]),
			H("div", X_, [
				n[1] ||= H("span", null, "回答完成率", -1),
				H("b", null, k(e.online.available ? F(j_)(e.online.answer_rate) : "—"), 1),
				H("small", null, k(e.online.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
			]),
			H("div", Z_, [
				n[2] ||= H("span", null, "端到端 P95", -1),
				H("b", null, k(e.online.available ? F(M_)(e.online.latency?.p95) : "—"), 1),
				H("small", null, k(e.online.available ? "全部在线路由" : "按根节点耗时"), 1)
			]),
			H("div", Q_, [
				n[3] ||= H("span", null, "节点调用", -1),
				H("b", null, k(e.online.available ? F($)(e.online.nodes_total) : "—"), 1),
				H("small", null, k(e.online.available ? F($)(e.online.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
			]),
			H("div", $_, [
				n[4] ||= H("span", null, "独立多跳最佳完整率", -1),
				H("b", null, k(e.latest ? F(j_)(e.bestArm?.summary?.complete_rate) : "—"), 1),
				H("small", null, k(e.latest ? e.bestArm?.label : "尚未生成正式报告"), 1)
			]),
			H("div", ev, [
				n[5] ||= H("span", null, "独立题集", -1),
				H("b", null, k(e.latest ? F($)(e.latest.dataset.question_count) : "—"), 1),
				H("small", null, k(e.latest ? e.latest.dataset.label : "等待运行评测"), 1)
			])
		]));
	}
}, [["__scopeId", "data-v-37781b76"]]), nv = { class: "panel" }, rv = { class: "spread section-head" }, iv = { class: "muted" }, av = { class: "split sections" }, ov = { class: "chips" }, sv = { key: 0 }, cv = { class: "chips" }, lv = { key: 0 }, uv = { class: "chips" }, dv = { class: "chips" }, fv = { key: 0 }, pv = { class: "chips" }, mv = { class: "chip" }, hv = { class: "table-wrap" }, gv = { class: "table" }, _v = { class: "num" }, vv = { class: "num" }, yv = { class: "num" }, bv = { class: "link-cell" }, xv = ["href"], Sv = { key: 0 }, Cv = { class: "chips" }, wv = {
	key: 1,
	class: "empty"
}, Tv = /*#__PURE__*/ Q({
	__name: "EvaluationOnline",
	props: {
		online: {
			type: Object,
			required: !0
		},
		generations: {
			type: Array,
			default: () => []
		}
	},
	setup(e) {
		let t = e, n = (e) => N_(e, Ol), r = (e) => z_(t.online, e);
		return (t, i) => (z(), B("section", nv, [H("div", rv, [i[0] ||= H("div", null, [H("h2", null, "在线运行"), H("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), H("span", { class: O(["tag", { warn: !e.online.available }]) }, k(e.online.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), e.online.available ? (z(), B(R, { key: 0 }, [
			H("p", iv, " 抽样 " + k(F($)(e.online.sampled)) + " 条根记录，排除合成评测 " + k(F($)(e.online.synthetic_excluded)) + " 条；当前统计 " + k(F($)(e.online.total)) + " 条，其中升级前或无来源标记 " + k(F($)(e.online.unmarked)) + " 条。" + k(e.online.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
			H("div", av, [
				H("div", null, [i[1] ||= H("h3", null, "回答状态", -1), H("div", ov, [(z(!0), B(R, null, L(e.online.status_counts, (e, t) => (z(), B("span", {
					key: t,
					class: "chip"
				}, [W(k(n(t)) + " ", 1), H("b", null, k(F($)(e)), 1)]))), 128)), Object.keys(e.online.status_counts || {}).length ? G("", !0) : (z(), B("small", sv, "暂无问答"))])]),
				H("div", null, [i[2] ||= H("h3", null, "检索路径", -1), H("div", cv, [(z(!0), B(R, null, L(e.online.routes, (e, t) => (z(), B("span", {
					key: t,
					class: "chip"
				}, [W(k(F(P_)(t)) + " ", 1), H("b", null, k(F($)(e)), 1)]))), 128)), Object.keys(e.online.routes || {}).length ? G("", !0) : (z(), B("small", lv, "暂无路径"))])]),
				H("div", null, [i[3] ||= H("h3", null, "选路来源", -1), H("div", uv, [(z(!0), B(R, null, L(e.online.decisions, (e, t) => (z(), B("span", {
					key: t,
					class: "chip"
				}, [W(k(F(F_)(t)) + " ", 1), H("b", null, k(F($)(e)), 1)]))), 128))])]),
				H("div", null, [i[4] ||= H("h3", null, "生成器", -1), H("div", dv, [(z(!0), B(R, null, L(e.online.generators, (e, t) => (z(), B("span", {
					key: t,
					class: "chip"
				}, [W(k(F(L_)(t)) + " ", 1), H("b", null, k(F($)(e)), 1)]))), 128)), Object.keys(e.online.generators || {}).length ? G("", !0) : (z(), B("small", fv, "暂无记录"))])]),
				H("div", null, [i[6] ||= H("h3", null, "降级与回退", -1), H("div", pv, [
					(z(!0), B(R, null, L(e.online.vectors, (e, t) => (z(), B("span", {
						key: t,
						class: "chip"
					}, [W(k(F(I_)(t)) + " ", 1), H("b", null, k(F($)(e)), 1)]))), 128)),
					H("span", mv, [i[5] ||= W("换路/回退 ", -1), H("b", null, k(F($)(e.online.fallback)), 1)]),
					(z(!0), B(R, null, L(e.generations, (e) => (z(), B("span", {
						key: e.key,
						class: "chip"
					}, [W(k(e.title) + " ", 1), H("b", null, k(F($)(e.count)), 1)]))), 128))
				])])
			]),
			i[10] ||= H("div", { class: "subhead" }, [H("h3", null, "最近问答"), H("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
			H("div", hv, [H("table", gv, [i[8] ||= H("thead", null, [H("tr", null, [
				H("th", null, "时间"),
				H("th", null, "追踪"),
				H("th", null, "状态"),
				H("th", null, "路径"),
				H("th", { class: "num" }, "耗时"),
				H("th", { class: "num" }, "引用"),
				H("th", { class: "num" }, "节点"),
				H("th")
			])], -1), H("tbody", null, [(z(!0), B(R, null, L(e.online.recent, (e) => (z(), B("tr", { key: e.trace_id }, [
				H("td", null, k(F(R_)(e.started_at)), 1),
				H("td", null, [H("code", null, k(e.trace_id.slice(0, 8)), 1)]),
				H("td", null, k(n(e.status)), 1),
				H("td", null, k(e.selected.map(F(P_)).join(" · ") || "—"), 1),
				H("td", _v, k(F(M_)(e.elapsed_ms)), 1),
				H("td", vv, k(F($)(e.citations)), 1),
				H("td", yv, k(F($)(e.nodes)), 1),
				H("td", bv, [r(e.trace_id) ? (z(), B("a", {
					key: 0,
					href: r(e.trace_id),
					target: "_blank",
					rel: "noopener",
					title: "在本机 Langfuse 打开追踪"
				}, [U(F(ec), { size: 14 })], 8, xv)) : G("", !0)])
			]))), 128)), e.online.recent.length ? G("", !0) : (z(), B("tr", Sv, [...i[7] ||= [H("td", {
				colspan: "8",
				class: "empty"
			}, "暂无在线问答记录", -1)]]))])])]),
			e.online.failed.length ? (z(), B(R, { key: 0 }, [i[9] ||= H("div", { class: "subhead" }, [H("h3", null, "最近未完成"), H("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), H("div", Cv, [(z(!0), B(R, null, L(e.online.failed, (e) => (z(), B("span", {
				key: e.trace_id,
				class: "chip"
			}, [H("code", null, k(e.trace_id.slice(0, 8)), 1), W(" · " + k(n(e.status)), 1)]))), 128))])], 64)) : G("", !0)
		], 64)) : (z(), B("p", wv, " 未连接到本机 Langfuse（" + k(e.online.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]));
	}
}, [["__scopeId", "data-v-0cdf3c26"]]), Ev = { class: "panel" }, Dv = { class: "spread section-head" }, Ov = { class: "tag" }, kv = {
	key: 0,
	class: "table-wrap"
}, Av = { class: "table" }, jv = { class: "code" }, Mv = { class: "num" }, Nv = { class: "num" }, Pv = { class: "num" }, Fv = {
	key: 1,
	class: "empty"
}, Iv = {
	key: 2,
	class: "empty"
}, Lv = /*#__PURE__*/ Q({
	__name: "EvaluationNodes",
	props: {
		online: {
			type: Object,
			required: !0
		},
		nodeRows: {
			type: Array,
			default: () => []
		}
	},
	setup(e) {
		let t = (e) => N_(e, Ol);
		return (n, r) => (z(), B("section", Ev, [H("div", Dv, [r[0] ||= H("div", null, [H("h2", null, "LangGraph 节点耗时"), H("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), H("span", Ov, k(F($)(e.nodeRows.length)) + " 类节点", 1)]), e.nodeRows.length ? (z(), B("div", kv, [H("table", Av, [r[1] ||= H("thead", null, [H("tr", null, [
			H("th", null, "节点"),
			H("th", { class: "num" }, "调用"),
			H("th", { class: "num" }, "平均"),
			H("th", { class: "num" }, "P95"),
			H("th", null, "状态")
		])], -1), H("tbody", null, [(z(!0), B(R, null, L(e.nodeRows, (e) => (z(), B("tr", { key: e.name }, [
			H("td", null, [H("b", null, k(e.label), 1), H("small", jv, k(e.name), 1)]),
			H("td", Mv, k(F($)(e.count)), 1),
			H("td", Nv, k(F(M_)(e.avg)), 1),
			H("td", Pv, k(F(M_)(e.p95)), 1),
			H("td", null, [(z(!0), B(R, null, L(e.status, (e, n) => (z(), B("span", {
				key: n,
				class: O(["chip", { warn: n === "error" }])
			}, [W(k(F(k_)[n] || t(n)) + " ", 1), H("b", null, k(F($)(e)), 1)], 2))), 128))])
		]))), 128))])])])) : e.online.available ? (z(), B("p", Fv, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (z(), B("p", Iv, "Langfuse 未连接，节点统计暂不可用。"))]));
	}
}, [["__scopeId", "data-v-b9bf6718"]]), Rv = { class: "panel" }, zv = { class: "spread section-head" }, Bv = {
	key: 0,
	class: "tag"
}, Vv = {
	key: 1,
	class: "tag warn"
}, Hv = { class: "muted" }, Uv = { class: "chips spec" }, Wv = { class: "chip" }, Gv = { class: "chip" }, Kv = { class: "chip" }, qv = { class: "chip" }, Jv = { class: "chip" }, Yv = { class: "chip" }, Xv = { class: "table-wrap" }, Zv = { class: "table" }, Qv = { class: "code" }, $v = { class: "bar-cell" }, ey = ["value", "aria-label"], ty = { class: "num" }, ny = { class: "num" }, ry = { class: "num" }, iy = { class: "num" }, ay = { class: "failures" }, oy = {
	key: 0,
	class: "muted"
}, sy = { key: 0 }, cy = { key: 1 }, ly = {
	key: 1,
	class: "empty"
}, uy = /*#__PURE__*/ Q({
	__name: "EvaluationReport",
	props: {
		latest: {
			type: Object,
			default: null
		},
		arms: {
			type: Array,
			default: () => []
		}
	},
	setup(e) {
		let t = (e) => N_(e, Ol);
		return (n, r) => (z(), B("section", Rv, [H("div", zv, [r[0] ||= H("div", null, [H("h2", null, "独立多跳对照"), H("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), e.latest ? (z(), B("span", Bv, k(e.latest.dataset.label), 1)) : (z(), B("span", Vv, "暂无报告"))]), e.latest ? (z(), B(R, { key: 0 }, [
			H("p", Hv, [
				r[1] ||= W(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
				H("code", null, k(e.latest.dataset.digest.slice(0, 16)) + "…", 1),
				r[2] ||= W("。 ", -1)
			]),
			H("div", Uv, [
				H("span", Wv, [r[3] ||= W("题目 ", -1), H("b", null, k(e.latest.dataset.question_count), 1)]),
				H("span", Gv, [r[4] ||= W("轮次 ", -1), H("b", null, k(e.latest.rounds), 1)]),
				H("span", Kv, [r[5] ||= W("候选上限 ", -1), H("b", null, k(e.latest.settings.candidate_limit), 1)]),
				H("span", qv, [r[6] ||= W("引用上限 ", -1), H("b", null, k(e.latest.settings.limit), 1)]),
				H("span", Jv, [r[7] ||= W("生成器 ", -1), H("b", null, k(e.latest.settings.generator), 1)]),
				H("span", Yv, [r[8] ||= W("重排 ", -1), H("b", null, k(e.latest.settings.scorer === "rules" ? "未启用" : e.latest.settings.scorer), 1)])
			]),
			H("div", Xv, [H("table", Zv, [r[9] ||= H("thead", null, [H("tr", null, [
				H("th", null, "检索方案"),
				H("th", null, "两跳完整"),
				H("th", null, "三跳完整"),
				H("th", null, "整体完整率"),
				H("th", { class: "num" }, "证据覆盖"),
				H("th", { class: "num" }, "引用精确"),
				H("th", { class: "num" }, "P50"),
				H("th", { class: "num" }, "P95")
			])], -1), H("tbody", null, [(z(!0), B(R, null, L(e.arms, (e) => (z(), B("tr", {
				key: e.key,
				class: O({ best: e.best })
			}, [
				H("td", null, [H("b", null, k(e.label), 1), H("small", Qv, k(e.mode) + k(e.semantic ? " + vector" : ""), 1)]),
				H("td", null, k(e.summary.by_hops[2].complete) + "/" + k(e.summary.by_hops[2].total), 1),
				H("td", null, k(e.summary.by_hops[3].complete) + "/" + k(e.summary.by_hops[3].total), 1),
				H("td", $v, [H("progress", {
					value: e.summary.complete_rate,
					max: "1",
					"aria-label": e.label + "完整率"
				}, null, 8, ey), H("b", null, k(F(j_)(e.summary.complete_rate)), 1)]),
				H("td", ty, k(F(j_)(e.summary.evidence_recall)), 1),
				H("td", ny, k(F(j_)(e.summary.citation_precision)), 1),
				H("td", ry, k(F(M_)(e.summary.request_ms?.p50)), 1),
				H("td", iy, k(F(M_)(e.summary.request_ms?.p95)), 1)
			], 2))), 128))])])]),
			r[10] ||= H("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
			H("details", ay, [H("summary", null, "未答全明细（" + k(e.latest.missing.length) + " 条）", 1), (z(!0), B(R, null, L(e.arms, (e) => (z(), B("div", {
				key: e.key,
				class: "failure-group"
			}, [
				H("h4", null, [W(k(e.label) + " ", 1), H("small", null, k(e.failed.length) + " / " + k(e.summary.total) + " 未答全", 1)]),
				e.failed.length ? G("", !0) : (z(), B("p", oy, "全部答全。")),
				(z(!0), B(R, null, L(e.failed, (e) => (z(), B("p", {
					key: e.id,
					class: "failure"
				}, [
					H("b", null, k(e.id), 1),
					W(" · " + k(t(e.status)) + " · " + k(e.question) + " ", 1),
					e.missing.length ? (z(), B("small", sy, "缺失：" + k(e.missing.join("、")), 1)) : G("", !0),
					e.extra.length ? (z(), B("small", cy, "额外：" + k(e.extra.join("、")), 1)) : G("", !0)
				]))), 128))
			]))), 128))])
		], 64)) : (z(), B("p", ly, [...r[11] ||= [
			W(" 尚未生成独立多跳评测报告。运行 ", -1),
			H("code", null, "python -m benchmarks.independent_eval", -1),
			W(" 后刷新。 ", -1)
		]]))]));
	}
}, [["__scopeId", "data-v-ff317916"]]), dy = { class: "panel" }, fy = { class: "spread section-head" }, py = {
	key: 0,
	class: "table-wrap"
}, my = { class: "table compact" }, hy = { class: "num" }, gy = { class: "num" }, _y = { class: "num" }, vy = {
	key: 1,
	class: "empty"
}, yy = /*#__PURE__*/ Q({
	__name: "EvaluationScores",
	props: {
		scores: {
			type: Array,
			default: () => []
		},
		scoreStatus: {
			type: String,
			default: "disabled"
		}
	},
	setup(e) {
		return (t, n) => (z(), B("section", dy, [H("div", fy, [n[0] ||= H("div", null, [H("h2", null, "Langfuse 离线评分"), H("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), H("span", { class: O(["tag", { warn: e.scoreStatus !== "configured" }]) }, k(e.scoreStatus), 3)]), e.scores.length ? (z(), B("div", py, [H("table", my, [n[1] ||= H("thead", null, [H("tr", null, [
			H("th", null, "评分"),
			H("th", null, "组"),
			H("th", { class: "num" }, "数量"),
			H("th", { class: "num" }, "均值"),
			H("th", { class: "num" }, "P95")
		])], -1), H("tbody", null, [(z(!0), B(R, null, L(e.scores, (e) => (z(), B("tr", { key: e.name }, [
			H("td", null, [H("code", null, k(e.name), 1)]),
			H("td", null, k(F(B_)(e.group)), 1),
			H("td", hy, k(F($)(e.n)), 1),
			H("td", gy, k(F($)(e.avg)), 1),
			H("td", _y, k(F($)(e.p95)), 1)
		]))), 128))])])])) : (z(), B("p", vy, "暂无离线评分，或 Langfuse 未连接。"))]));
	}
}, [["__scopeId", "data-v-dc4074a9"]]), by = { class: "panel" }, xy = {
	key: 0,
	class: "history"
}, Sy = {
	key: 1,
	class: "empty"
}, Cy = /*#__PURE__*/ Q({
	__name: "EvaluationHistory",
	props: { history: {
		type: Array,
		default: () => []
	} },
	setup(e) {
		return (t, n) => (z(), B("section", by, [n[0] ||= H("div", { class: "spread section-head" }, [H("div", null, [H("h2", null, "评测历史"), H("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), e.history.length ? (z(), B("div", xy, [(z(!0), B(R, null, L(e.history, (e) => (z(), B("div", {
			key: e.generated_at,
			class: "history-row"
		}, [
			H("time", null, k(F(R_)(e.generated_at)), 1),
			H("strong", null, k(e.dataset.label), 1),
			H("small", null, k(e.rounds) + " 轮 · 最佳 " + k(F(j_)(F(G_)(e))), 1)
		]))), 128))])) : (z(), B("p", Sy, "暂无历史记录。"))]));
	}
}, [["__scopeId", "data-v-492fe29c"]]), wy = { class: "board stack" }, Ty = { class: "heading spread" }, Ey = { class: "row" }, Dy = ["disabled"], Oy = ["disabled"], ky = ["disabled"], Ay = {
	key: 0,
	class: "panel error"
}, jy = {
	key: 1,
	class: "loading"
}, My = { class: "split sections" }, Ny = { class: "privacy" }, Py = /*#__PURE__*/ Q({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ N(null), n = /* @__PURE__ */ N(!1), r = /* @__PURE__ */ N(""), i = K(() => t.value?.online || {}), a = K(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), o = K(() => a.value.latest), s = K(() => t.value?.offline?.scores?.scores || []), c = K(() => t.value?.offline?.scores?.status || "disabled"), l = K(() => H_(o.value)), u = K(() => U_(l.value)), d = K(() => W_(i.value)), f = K(() => V_(i.value));
		async function p() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await Z("/api/admin/evaluation/dashboard"), ml("");
				} catch (e) {
					r.value = e.message, hl(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function m(e) {
			try {
				e === "csv" ? await Ll("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await Ll("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				hl(e);
			}
		}
		return wr(p), (e, h) => (z(), B("div", wy, [
			H("div", Ty, [H("div", null, [H("h1", null, [U(F(ic), { size: 28 }), h[2] ||= W("评测看板", -1)]), h[3] ||= H("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), H("div", Ey, [
				H("button", {
					type: "button",
					disabled: n.value,
					onClick: p
				}, [U(F(xc), {
					size: 15,
					class: O({ spin: n.value })
				}, null, 8, ["class"]), h[4] ||= W("刷新 ", -1)], 8, Dy),
				H("button", {
					type: "button",
					disabled: !o.value,
					onClick: h[0] ||= (e) => m("json")
				}, [U(F($s), { size: 15 }), h[5] ||= W("导出 JSON ", -1)], 8, Oy),
				H("button", {
					type: "button",
					disabled: !o.value,
					onClick: h[1] ||= (e) => m("csv")
				}, [U(F($s), { size: 15 }), h[6] ||= W("导出 CSV ", -1)], 8, ky)
			])]),
			r.value ? (z(), B("div", Ay, [
				U(F(Ic), { size: 18 }),
				H("span", null, k(r.value), 1),
				H("button", {
					type: "button",
					onClick: p
				}, "重试")
			])) : G("", !0),
			n.value && !t.value ? (z(), B("div", jy, "正在汇总评测记录…")) : t.value ? (z(), B(R, { key: 2 }, [
				U(tv, {
					online: i.value,
					latest: o.value,
					"best-arm": u.value
				}, null, 8, [
					"online",
					"latest",
					"best-arm"
				]),
				U(Tv, {
					online: i.value,
					generations: f.value
				}, null, 8, ["online", "generations"]),
				U(Lv, {
					online: i.value,
					"node-rows": d.value
				}, null, 8, ["online", "node-rows"]),
				U(uy, {
					latest: o.value,
					arms: l.value
				}, null, 8, ["latest", "arms"]),
				H("div", My, [U(yy, {
					scores: s.value,
					"score-status": c.value
				}, null, 8, ["scores", "score-status"]), U(Cy, { history: a.value.history }, null, 8, ["history"])]),
				H("p", Ny, k(t.value.privacy), 1)
			], 64)) : G("", !0)
		]));
	}
}, [["__scopeId", "data-v-9257eeca"]]), Fy = {
	key: 0,
	class: "personal stack"
}, Iy = { class: "profile-head" }, Ly = { class: "avatar" }, Ry = { class: "who" }, zy = { class: "row" }, By = ["disabled"], Vy = { class: "personal-grid" }, Hy = { class: "stack" }, Uy = { class: "spread" }, Wy = { class: "muted" }, Gy = ["disabled"], Ky = {
	key: 0,
	class: "panel"
}, qy = { class: "spread" }, Jy = { href: "#history" }, Yy = ["href"], Xy = {
	key: 0,
	class: "muted"
}, Zy = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, Qy = {
	key: 0,
	role: "alert"
}, $y = ["disabled"], eb = {
	__name: "Profile",
	setup(e) {
		let t = X.value, n = /* @__PURE__ */ N(t.nickname), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(""), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(null), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N("");
		wr(async () => {
			if (t.role === "user") try {
				o.value = await Z("/api/history?limit=3");
			} catch (e) {
				hl(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await Tl();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await Z("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						X.value?.username === t.username && (X.value = e, n.value = e.nickname, ml("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await Z("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), Cl(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, hl(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => F(X) ? (z(), B("div", Fy, [H("div", Iy, [
			H("div", Ly, k(Array.from(F(X).nickname)[0]), 1),
			H("div", Ry, [H("h1", null, k(F(X).nickname), 1), H("div", zy, [H("span", null, [U(F(Oc), { size: 14 }), W(" " + k(F(X).role === "user" ? "普通用户" : "管理员"), 1)]), H("small", null, "@" + k(F(X).username), 1)])]),
			H("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [U(F(pc), { size: 16 }), t[7] ||= W("退出登录", -1)], 8, By)
		]), H("div", Vy, [H("div", Hy, [H("form", {
			class: "panel",
			onSubmit: t[2] ||= _s((e) => l("nickname"), ["prevent"])
		}, [
			H("h2", null, [U(F(Rc)), t[8] ||= W("个人资料", -1)]),
			H("label", null, [t[9] ||= W("昵称", -1), I(H("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[q, n.value]])]),
			H("div", Uy, [H("small", Wy, k(F(X).created_at ? "加入于 " + (/* @__PURE__ */ new Date(F(X).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), H("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === F(X).nickname
			}, "保存昵称", 8, Gy)])
		], 32), F(X).role === "user" ? (z(), B("section", Ky, [H("div", qy, [H("h2", null, [U(F(Sc)), t[10] ||= W("最近问答", -1)]), H("a", Jy, "全部记录 " + k(o.value?.total) + " →", 1)]), o.value ? (z(), B(R, { key: 0 }, [(z(!0), B(R, null, L(o.value.items, (e) => (z(), B("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [H("span", null, k(e.question), 1), U(F(Is), { size: 16 })], 8, Yy))), 128)), o.value.total ? G("", !0) : (z(), B("p", Xy, [...t[11] ||= [W("还没有保存过问答。", -1), H("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : G("", !0)])) : (z(), B("a", Zy, [t[12] ||= W("进入资料维护", -1), U(F(Is))]))]), H("form", {
			class: "panel",
			onSubmit: t[6] ||= _s((e) => l("password"), ["prevent"])
		}, [
			H("h2", null, [U(F(sc)), t[13] ||= W("修改密码", -1)]),
			H("label", null, [t[14] ||= W("当前密码", -1), I(H("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[q, r.value]])]),
			H("label", null, [t[15] ||= W("新密码", -1), I(H("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[q, i.value]])]),
			H("label", null, [t[16] ||= W("确认新密码", -1), I(H("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[q, a.value]])]),
			t[17] ||= H("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (z(), B("p", Qy, k(c.value), 1)) : G("", !0),
			H("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, $y)
		], 32)])])) : G("", !0);
	}
}, tb = {
	key: 0,
	class: "personal stack"
}, nb = { class: "spread" }, rb = ["disabled"], ib = { class: "records-grid" }, ab = { class: "panel" }, ob = {
	"aria-label": "搜索",
	class: "primary"
}, sb = { class: "spread record-count" }, cb = { class: "record-list" }, lb = [
	"aria-pressed",
	"disabled",
	"onClick"
], ub = {
	key: 0,
	class: "spread pager"
}, db = ["disabled"], fb = ["disabled"], pb = {
	class: "panel record-detail",
	"aria-live": "polite"
}, mb = {
	key: 0,
	role: "alert"
}, hb = { class: "spread" }, gb = { class: "tag" }, _b = { key: 0 }, vb = {
	key: 1,
	class: "turn-links"
}, yb = ["href"], bb = ["onClick", "href"], xb = {
	key: 2,
	class: "follow-options"
}, Sb = ["onClick", "disabled"], Cb = { class: "tag" }, wb = { key: 0 }, Tb = ["disabled", "data-ref"], Eb = { key: 0 }, Db = { class: "spread" }, Ob = ["disabled"], kb = ["disabled"], Ab = {
	key: 2,
	class: "muted"
}, jb = {
	key: 3,
	class: "empty"
}, Mb = 8, Nb = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ N(""), r = /* @__PURE__ */ N([]), i = /* @__PURE__ */ N(0), a = /* @__PURE__ */ N(0), o = /* @__PURE__ */ N(null), s = /* @__PURE__ */ N(null), c = /* @__PURE__ */ N(!1), l = /* @__PURE__ */ N(!1), u = /* @__PURE__ */ N(""), d = 0, f = 0, p = "", m = (e) => ({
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
				let n = await Z("/api/history/" + encodeURIComponent(e));
				t === f && (s.value = n, history.replaceState(history.state, "", "#history/" + n.id));
			} catch (e) {
				t === f && (u.value = e.message);
			}
		}
		async function _(e = 0, t = null) {
			let n = ++d;
			f++, c.value = !0, u.value = "", s.value = null, o.value = null;
			try {
				let o = await Z("/api/history?" + new URLSearchParams({
					offset: e,
					limit: Mb,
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
					await Z("/api/history" + (e ? "" : "/" + t), void 0, "DELETE"), e && (n.value = "", p = ""), history.replaceState(history.state, "", "#history"), await _(e ? 0 : a.value), ml(e ? "已清空我的问答记录" : "记录已删除");
				} catch (e) {
					hl(e);
				} finally {
					l.value = !1;
				}
			}
		}
		function b(e) {
			let { id: t, question: n, topics: r } = s.value;
			bl.value = {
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
			if (bl.value = e && pl.value.has(e) ? {
				parent: null,
				topic: e
			} : null, !e && s.value.parent) {
				let e = s.value;
				try {
					let { id: t, question: n, topics: r } = await Z("/api/history/" + e.parent.id);
					if (e !== s.value || location.hash.split("/")[0] !== "#history") return;
					bl.value = {
						parent: {
							id: t,
							question: n,
							topics: r
						},
						topic: ""
					};
				} catch (e) {
					return hl(e);
				}
			}
			yl.value = s.value.question, location.hash = "ask";
		}
		return wr(() => _(0, t.route.id)), (e, t) => F(X)?.role === "user" ? (z(), B("div", tb, [H("div", nb, [t[7] ||= H("div", null, [H("h1", null, "历史问答"), H("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), H("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => y(!0)
		}, [U(F(Fc), { size: 16 }), t[6] ||= W("清空全部 ", -1)], 8, rb)]), H("div", ib, [H("section", ab, [
			H("form", {
				class: "record-search",
				onSubmit: _s(v, ["prevent"])
			}, [I(H("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: v
			}, null, 544), [[q, n.value]]), H("button", ob, [U(F(Ec), { size: 18 })])], 32),
			H("div", sb, [H("h3", null, [U(F(Sc), { size: 16 }), t[8] ||= W("我的提问", -1)]), H("small", null, "共 " + k(i.value) + " 条", 1)]),
			H("div", cb, [(z(!0), B(R, null, L(r.value, (e) => (z(), B("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => g(e.id)
			}, [H("span", null, k(e.parent_id ? "↳ " : "") + k(e.question), 1), H("small", null, k(h(e.created_at)) + " · " + k(m(e.mode)), 1)], 8, lb))), 128))]),
			i.value > Mb ? (z(), B("div", ub, [
				H("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => _(a.value - Mb)
				}, "上一页", 8, db),
				H("small", null, k(1 + a.value / Mb) + " / " + k(Math.ceil(i.value / Mb)), 1),
				H("button", {
					disabled: a.value + Mb >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => _(a.value + Mb)
				}, " 下一页 ", 8, fb)
			])) : G("", !0)
		]), H("section", pb, [u.value ? (z(), B("p", mb, k(u.value), 1)) : s.value ? (z(), B(R, { key: 1 }, [
			H("div", hb, [H("span", gb, k(m(s.value.mode)), 1), H("small", null, k(h(s.value.created_at)), 1)]),
			H("h2", null, k(s.value.question), 1),
			s.value.context_entity ? (z(), B("small", _b, "关联术语 · " + k(F(Y)(s.value.context_entity)), 1)) : G("", !0),
			s.value.parent || s.value.children.length ? (z(), B("div", vb, [s.value.parent ? (z(), B("a", {
				key: 0,
				onClick: t[4] ||= _s((e) => g(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + k(s.value.parent.question), 9, yb)) : G("", !0), (z(!0), B(R, null, L(s.value.children, (e) => (z(), B("a", {
				onClick: _s((t) => g(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + k(e.question), 9, bb))), 128))])) : G("", !0),
			s.value.topics.length ? (z(), B("div", xb, [t[9] ||= H("small", null, "接着问", -1), (z(!0), B(R, null, L(s.value.topics, (e) => (z(), B("button", {
				key: e.id,
				onClick: (t) => b(e.id),
				disabled: l.value
			}, [W(k(e.name) + " ", 1), U(F(Ls), { size: 14 })], 8, Sb))), 128))])) : G("", !0),
			(z(!0), B(R, null, L(s.value.responses, (e, t) => (z(), B("article", { key: t }, [H("h3", null, [
				U(F(mc), { size: 17 }),
				W(k(m(e.method)), 1),
				H("span", Cb, k(F(Ol)[e.status] || e.status), 1)
			]), (z(!0), B(R, null, L(e.parts, (t, n) => (z(), B("div", { key: n }, [
				e.parts.length > 1 ? (z(), B("strong", wb, k(n + 1) + ". " + k(t.question), 1)) : G("", !0),
				H("p", null, k(t.answer), 1),
				(z(!0), B(R, null, L(t.sources, (e) => (z(), B("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [W(k(e.title) + " · 第 " + k(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (z(), V(F(Ls), {
					key: 1,
					size: 13
				})) : (z(), B("span", Eb, " · 原版本已失效"))], 8, Tb))), 128))
			]))), 128))]))), 128)),
			H("div", Db, [H("button", {
				class: "primary",
				onClick: x,
				disabled: l.value
			}, [U(F(Cc), { size: 15 }), t[10] ||= W("重新提问", -1)], 8, Ob), H("button", {
				onClick: t[5] ||= (e) => y(!1),
				disabled: l.value
			}, [U(F(Fc), { size: 15 }), t[11] ||= W("删除记录", -1)], 8, kb)])
		], 64)) : c.value || o.value ? (z(), B("p", Ab, "正在读取记录…")) : (z(), B("div", jb, [
			U(F(Sc), { size: 42 }),
			H("h2", null, k(F(p) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= H("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : G("", !0);
	}
}, Pb = {
	key: 0,
	class: "loading"
}, Fb = ["inert"], Ib = ["href"], Lb = { "aria-label": "主导航" }, Rb = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], zb = { class: "side-bottom" }, Bb = {
	key: 0,
	class: "db-widget"
}, Vb = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, Hb = { class: "surface" }, Ub = { class: "bar" }, Wb = ["aria-expanded"], Gb = { class: "crumb" }, Kb = { class: "bar-actions" }, qb = ["href", "title"], Jb = ["aria-label", "title"], Yb = { id: "main" }, Xb = {
	key: 0,
	class: "panel"
}, Zb = {
	key: 1,
	class: "loading"
}, Qb = {
	key: 2,
	class: "loading",
	id: "catalog-loading"
}, $b = {
	key: 3,
	id: "catalog-error",
	class: "panel catalog-warning",
	role: "alert"
}, ex = ["disabled"], tx = { class: "disclaimer" }, nx = { id: "inside" }, rx = { class: "muted" }, ix = { class: "tag" }, ax = { class: "muted" }, ox = {
	key: 0,
	class: "muted"
}, sx = { class: "muted" }, cx = { class: "row" }, lx = ["href"], ux = ["href"], dx = { key: 2 }, fx = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
xs(/* @__PURE__ */ Q({
	__name: "App",
	setup(e) {
		let t = K(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					mc
				],
				[
					"wiki",
					"术语百科",
					Bs
				],
				[
					"books",
					"教材库",
					cc
				],
				[
					"network",
					"知识图谱",
					zc
				],
				[
					"ecg",
					"心电样例",
					Fs
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Ws
			], ...X.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				ic
			], [
				"admin",
				"资料维护",
				Dc
			]] : []]],
			["我的空间", X.value ? [...X.value.role === "user" ? [[
				"history",
				"历史问答",
				Sc
			]] : [], [
				"profile",
				"个人中心",
				Rc
			]] : [[
				"login",
				"登录 / 注册",
				fc
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ N(location.hash), i = K(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = X.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: X.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !X.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = /* @__PURE__ */ new Set([
			"ask",
			"wiki",
			"network",
			"ecg",
			"history"
		]), o = K(() => !n && a.has(i.value.page)), s = K(() => ul.value || !!dl.value), c = {
			ask: Vp,
			wiki: ym,
			books: oh,
			ecg: Ih,
			network: mg,
			admin: T_,
			"admin-eval": Py,
			profile: eb,
			history: Nb,
			eval: zh
		};
		function l(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let u = K(() => i.value.page === "login"), d = K(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), f = K(() => d.value[1].find(([e]) => e === i.value.page)[1]), p = /* @__PURE__ */ N(!1), m = window.matchMedia("(max-width: 860px)"), h = /* @__PURE__ */ N(m.matches), g = /* @__PURE__ */ N(!1), _ = /* @__PURE__ */ N(!1);
		function v() {
			h.value = m.matches, _.value = !1;
		}
		let y = /* @__PURE__ */ N(localStorage.getItem("heartqa.motion") === "off");
		Un(y, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let b = /* @__PURE__ */ N(localStorage.getItem("heartqa.theme") === "night");
		Un(b, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let x = /* @__PURE__ */ N(!1), S = /* @__PURE__ */ N(""), C = /* @__PURE__ */ N(), w = /* @__PURE__ */ P(null), ee = /* @__PURE__ */ N(""), te = /* @__PURE__ */ N(!1), T = 0;
		async function ne(e) {
			let t = ++T;
			if (w.value = null, ee.value = "", te.value = !e, C.value.open || C.value.showModal(), e) try {
				let n = await Z("/api/evidence/" + encodeURIComponent(e));
				t === T && C.value?.open && (w.value = n);
			} catch (e) {
				t === T && (ee.value = e.message);
			}
		}
		function E(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && ne(t);
		}
		function D() {
			Kl().catch(hl);
		}
		async function re() {
			S.value = "";
			try {
				await Hl(), x.value = !0, o.value && Gl();
			} catch (e) {
				S.value = e.message;
			}
		}
		function ie() {
			_.value = !1, C.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), x.value && (Hl().catch(hl), o.value && Gl());
		}
		function ae(e) {
			e.key === "Escape" && (_.value = !1);
		}
		return Un(f, (e) => document.title = e + " · 心知", { immediate: !0 }), wr(() => {
			window.addEventListener("hashchange", ie), window.addEventListener("keydown", ae), m.addEventListener("change", v), wl().catch(hl).finally(() => {
				p.value = !0, re();
			});
		}), Or(() => {
			window.removeEventListener("hashchange", ie), window.removeEventListener("keydown", ae), m.removeEventListener("change", v);
		}), (e, a) => p.value ? u.value ? (z(), V(yu, {
			key: 1,
			quiet: y.value,
			dark: b.value,
			onTheme: a[0] ||= (e) => b.value = !b.value
		}, null, 8, ["quiet", "dark"])) : (z(), B("div", {
			key: 2,
			class: O(["shell", {
				collapsed: g.value && !h.value,
				drawer: _.value
			}]),
			onClick: E
		}, [
			_.value ? (z(), B("div", {
				key: 0,
				class: "veil",
				onClick: a[1] ||= (e) => _.value = !1
			})) : G("", !0),
			H("aside", {
				class: "side",
				id: "sidebar",
				inert: h.value && !_.value
			}, [
				H("a", {
					class: "wordmark",
					href: l("ask"),
					onClick: a[2] ||= (e) => _.value = !1
				}, [U(Xl), a[11] ||= H("span", null, [W("心知 "), H("em", null, "HeartQA")], -1)], 8, Ib),
				H("nav", Lb, [(z(!0), B(R, null, L(t.value, ([e, t]) => (z(), B("section", { key: e }, [H("h3", null, k(e), 1), (z(!0), B(R, null, L(t, ([e, t, n]) => (z(), B("a", {
					key: e,
					href: l(e),
					onClick: a[3] ||= (e) => _.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(z(), V(Fr(n), { size: 20 })), H("span", null, k(t), 1)], 8, Rb))), 128))]))), 128))]),
				H("div", zb, [F(sl).inventory ? (z(), B("section", Bb, [H("h3", null, [U(F(Qs), { size: 16 }), a[12] ||= W("本地知识库", -1)]), (z(!0), B(R, null, L([
					["知识实体", F(sl).inventory.entities],
					["图谱关系", F(sl).inventory.relations],
					["证据段落", F(sl).inventory.passages]
				], ([e, t]) => (z(), B("p", { key: e }, [H("span", null, k(e), 1), H("b", null, k(t.toLocaleString("en-US")), 1)]))), 128))])) : G("", !0), H("a", Vb, [
					U(F(zs), { size: 18 }),
					a[13] ||= H("span", null, "接口文档", -1),
					U(F(Ls), { size: 15 })
				])])
			], 8, Fb),
			H("div", Hb, [
				H("header", Ub, [
					H("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": h.value ? _.value : !g.value,
						onClick: a[4] ||= (e) => h.value ? _.value = !_.value : g.value = !g.value
					}, [U(F(gc), { size: 19 })], 8, Wb),
					H("div", Gb, [
						H("span", null, k(d.value[0]), 1),
						U(F(Js), { size: 15 }),
						H("strong", null, k(f.value), 1)
					]),
					H("div", Kb, [
						H("a", {
							class: "account-link",
							href: l(F(X) ? "profile" : "login"),
							title: F(X)?.username || "登录 / 注册"
						}, [U(F(Rc), { size: 16 }), H("span", null, k(F(X)?.nickname || "登录"), 1)], 8, qb),
						H("span", { class: O(["online", { offline: F(sl).neo4j !== "ready" }]) }, [a[14] ||= H("i", null, null, -1), W(k(F(sl).neo4j === "ready" ? "图谱在线" : x.value ? "文档模式" : "连接中"), 1)], 2),
						H("button", {
							class: "plain",
							onClick: a[5] ||= (e) => b.value = !b.value,
							"aria-label": b.value ? "浅色模式" : "深色模式",
							title: b.value ? "浅色模式" : "深色模式"
						}, [(z(), V(Fr(b.value ? F(Pc) : F(hc)), { size: 19 }))], 8, Jb),
						H("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: a[6] ||= (e) => ne()
						}, [U(F(Xs), { size: 20 })])
					])
				]),
				H("main", Yb, [
					!x.value && S.value ? (z(), B("section", Xb, [H("p", null, k(S.value), 1), H("button", { onClick: re }, "重新连接")])) : x.value ? o.value && !s.value ? (z(), B("div", Qb, [U(F(Fs), { class: "breath" }), a[16] ||= W(" 正在加载术语百科… ", -1)])) : G("", !0) : (z(), B("div", Zb, [U(F(Fs), { class: "breath" }), a[15] ||= W(" 正在连接本地知识库…", -1)])),
					x.value && o.value && F(dl) ? (z(), B("section", $b, [H("p", null, " 术语百科目录加载失败：" + k(F(dl)) + "。当前页面依赖百科目录，部分术语名称或选择项可能暂不可用。 ", 1), H("button", {
						id: "retry-catalog",
						type: "button",
						disabled: F(ll),
						onClick: D
					}, k(F(ll) ? "正在重试…" : "重试加载百科目录"), 9, ex)])) : G("", !0),
					U(io, {
						name: "page",
						mode: "out-in"
					}, {
						default: Ln(() => [x.value && (!o.value || s.value) ? (z(), V(Fr(c[i.value.page]), {
							key: F(n) || r.value,
							route: i.value
						}, null, 8, ["route"])) : G("", !0)]),
						_: 1
					})
				]),
				H("footer", tx, [
					U(F(Oc), { size: 15 }),
					a[17] ||= W("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					a[18] ||= H("a", {
						href: "https://obophenotype.github.io/human-phenotype-ontology/",
						target: "_blank",
						rel: "noopener"
					}, "HPO 2026-12-09 ↗", -1)
				])
			]),
			H("dialog", {
				id: "details",
				ref_key: "dialog",
				ref: C,
				onClose: a[9] ||= (e) => /* @__PURE__ */ M(T) ? T.value++ : T++,
				onClick: a[10] ||= _s((e) => C.value.close(), ["self"])
			}, [H("div", nx, [H("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: a[7] ||= (e) => C.value.close()
			}, [U(F(Bc), { size: 20 })]), te.value ? (z(), B(R, { key: 0 }, [
				a[20] ||= H("h2", null, "使用心知", -1),
				H("label", null, [I(H("input", {
					type: "checkbox",
					"onUpdate:modelValue": a[8] ||= (e) => y.value = e
				}, null, 512), [[is, y.value]]), a[19] ||= W(" 减少动画效果", -1)]),
				a[21] ||= H("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				a[22] ||= H("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				a[23] ||= H("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				H("p", rx, " 本机已发布 " + k(F(sl).published_sources) + " 条来源记录，包含 " + k(F(sl).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : w.value ? (z(), B(R, { key: 1 }, [
				H("span", ix, k(w.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				H("h2", null, k(w.value.title), 1),
				H("p", ax, k(w.value.publisher) + " / " + k(w.value.section), 1),
				a[26] ||= H("h3", { class: "line" }, "知识摘要", -1),
				H("p", null, k(w.value.summary), 1),
				a[27] ||= H("h3", null, "原文短摘", -1),
				H("blockquote", null, k(w.value.excerpt), 1),
				w.value.source.startsWith("hpo_") ? (z(), B("p", ox, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : G("", !0),
				H("p", sx, [
					W(" 资料版本 v" + k(w.value.version) + " · 第 " + k(w.value.id.split(".").pop()) + " 段", 1),
					a[24] ||= H("br", null, null, -1),
					W("版本编号　" + k(w.value.revision), 1)
				]),
				H("div", cx, [w.value.reading_url ? (z(), B("a", {
					key: 0,
					class: "btn",
					href: w.value.reading_url
				}, "对照教材原段", 8, lx)) : G("", !0), H("a", {
					class: "primary btn",
					target: "_blank",
					rel: "noreferrer",
					href: w.value.url
				}, [a[25] ||= W("访问来源网站 ", -1), U(F(ec), { size: 15 })], 8, ux)])
			], 64)) : (z(), B("p", dx, k(ee.value || "正在回读当前发布版本…"), 1))])], 544),
			U(io, { name: "page" }, {
				default: Ln(() => [F(fl) ? (z(), B("div", fx, k(F(fl)), 1)) : G("", !0)]),
				_: 1
			})
		], 2)) : (z(), B("div", Pb, "正在连接心知…"));
	}
}, [["__scopeId", "data-v-51b93648"]])).mount("#app");
