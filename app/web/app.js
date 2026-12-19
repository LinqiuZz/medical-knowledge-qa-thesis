// ../../../../frontend/node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function e(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var t = {}, n = [], r = () => {}, i = () => !1, a = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), o = (e) => e.startsWith("onUpdate:"), s = Object.assign, c = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, l = Object.prototype.hasOwnProperty, u = (e, t) => l.call(e, t), d = Array.isArray, f = (e) => x(e) === "[object Map]", p = (e) => x(e) === "[object Set]", m = (e) => x(e) === "[object Date]", h = (e) => typeof e == "function", g = (e) => typeof e == "string", _ = (e) => typeof e == "symbol", v = (e) => typeof e == "object" && !!e, y = (e) => (v(e) || h(e)) && h(e.then) && h(e.catch), b = Object.prototype.toString, x = (e) => b.call(e), S = (e) => x(e).slice(8, -1), C = (e) => x(e) === "[object Object]", w = (e) => g(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, T = /* @__PURE__ */ e(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), ee = 1e4, E = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > ee && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, te = /-\w/g, D = /* @__PURE__ */ E((e) => e.replace(te, (e) => e.slice(1).toUpperCase())), ne = /\B([A-Z])/g, re = /* @__PURE__ */ E((e) => e.replace(ne, "-$1").toLowerCase()), O = /* @__PURE__ */ E((e) => e.charAt(0).toUpperCase() + e.slice(1)), ie = /* @__PURE__ */ E((e) => e ? `on${O(e)}` : ""), ae = (e, t) => !Object.is(e, t), oe = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, se = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ce = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, le = (e) => {
	let t = g(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, ue, de = () => ue ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function fe(e) {
	if (d(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = g(r) ? ge(r) : fe(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (g(e) || v(e)) return e;
}
var pe = /;(?![^(]*\))/g, me = /:([^]+)/, he = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ge(e) {
	let t = {};
	return e.replace(he, (e) => e.startsWith("/*") ? "" : e).split(pe).forEach((e) => {
		if (e) {
			let n = e.split(me);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function k(e) {
	let t = "";
	if (g(e)) t = e;
	else if (d(e)) for (let n = 0; n < e.length; n++) {
		let r = k(e[n]);
		r && (t += r + " ");
	}
	else if (v(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
var _e = /* @__PURE__ */ e("itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly");
function ve(e) {
	return !!e || e === "";
}
function ye(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Ce(e[i], t[i], n);
	return r;
}
function be(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Ce(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function xe(e, t, n) {
	let r = f(e), i = f(t);
	if (r || i || (r = p(e), i = p(t), r || i)) return r && i ? be(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = u(e, r), a = u(t, r);
		if (i && !a || !i && a || !Ce(e[r], t[r], n)) return !1;
	}
	return Te(e) === Te(t);
}
function Se(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Ce(e, t, n) {
	if (e === t) return !0;
	let r = m(e), i = m(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = _(e), i = _(t), r || i ? e === t : (r = d(e), i = d(t), r || i ? r && i ? Se(e, t, n, ye) : !1 : (r = v(e), i = v(t), r || i ? !r || !i ? !1 : Se(e, t, n, xe) : String(e) === String(t))));
}
function we(e, t) {
	return e.findIndex((e) => Ce(e, t));
}
function Te(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? x(e) : String(e);
}
var Ee = (e) => !!(e && e.__v_isRef === !0), A = (e) => g(e) ? e : e == null ? "" : d(e) || v(e) && (e.toString === b || !h(e.toString)) ? Ee(e) ? A(e.value) : JSON.stringify(e, De, 2) : String(e), De = (e, t) => Ee(t) ? De(e, t.value) : f(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Oe(t, r) + " =>"] = n, e), {}) } : p(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Oe(e)) } : _(t) ? Oe(t) : v(t) && !d(t) && !C(t) ? String(t) : t, Oe = (e, t = "") => _(e) ? `Symbol(${e.description ?? t})` : e, ke, Ae = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && ke && (ke.active ? (this.parent = ke, this.index = (ke.scopes || (ke.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
			let t = ke;
			try {
				return ke = this, e();
			} finally {
				ke = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = ke, ke = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (ke === this) ke = this.prevScope;
			else {
				let e = ke;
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
function je() {
	return ke;
}
var j, Me = /* @__PURE__ */ new WeakSet(), Ne = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, ke && (ke.active ? ke.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Me.has(this) && (Me.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Le(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, Xe(this), Be(this);
		let e = j, t = Ke;
		j = this, Ke = !0;
		try {
			return this.fn();
		} finally {
			Ve(this), j = e, Ke = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) We(e);
			this.deps = this.depsTail = void 0, Xe(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Me.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		He(this) && this.run();
	}
	get dirty() {
		return He(this);
	}
}, Pe = 0, Fe, Ie;
function Le(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ie, Ie = e) : (e.next = Fe, Fe = e);
}
function Re() {
	Pe++;
}
function ze() {
	if (--Pe > 0) return;
	if (Ie) {
		let e = Ie;
		for (Ie = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Fe;) {
		let t = Fe;
		for (Fe = void 0; t;) {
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
function Be(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ve(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), We(r), Ge(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function He(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Ue(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Ue(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Ze) || (e.globalVersion = Ze, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !He(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = j, r = Ke;
	j = e, Ke = !0;
	try {
		Be(e);
		let n = e.fn(e._value);
		(t.version === 0 || ae(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		j = n, Ke = r, Ve(e), e.flags &= -3;
	}
}
function We(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) We(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Ge(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
var Ke = !0, qe = [];
function Je() {
	qe.push(Ke), Ke = !1;
}
function Ye() {
	let e = qe.pop();
	Ke = e === void 0 || e;
}
function Xe(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = j;
		j = void 0;
		try {
			t();
		} finally {
			j = e;
		}
	}
}
var Ze = 0, Qe = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, $e = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!j || !Ke || j === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== j) t = this.activeLink = new Qe(j, this), j.deps ? (t.prevDep = j.depsTail, j.depsTail.nextDep = t, j.depsTail = t) : j.deps = j.depsTail = t, et(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = j.depsTail, t.nextDep = void 0, j.depsTail.nextDep = t, j.depsTail = t, j.deps === t && (j.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, Ze++, this.notify(e);
	}
	notify(e) {
		Re();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			ze();
		}
	}
};
function et(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) et(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var tt = /* @__PURE__ */ new WeakMap(), nt = /* @__PURE__ */ Symbol(""), rt = /* @__PURE__ */ Symbol(""), it = /* @__PURE__ */ Symbol("");
function at(e, t, n) {
	if (Ke && j) {
		let t = tt.get(e);
		t || tt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new $e()), r.map = t, r.key = n), r.track();
	}
}
function ot(e, t, n, r, i, a) {
	let o = tt.get(e);
	if (!o) {
		Ze++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Re(), t === "clear") o.forEach(s);
	else {
		let i = d(e), a = i && w(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === it || !_(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(it)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "delete":
				i || (s(o.get(nt)), f(e) && s(o.get(rt)));
				break;
			case "set": f(e) && s(o.get(nt));
		}
	}
	ze();
}
function st(e) {
	let t = /* @__PURE__ */ M(e);
	return t === e || (at(t, "iterate", it), /* @__PURE__ */ qt(e)) ? t : /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e) ? t.map((e) => Zt(Xt(e))) : t.map(Zt) : t.map(Xt);
}
function ct(e) {
	return at(e = /* @__PURE__ */ M(e), "iterate", it), e;
}
function lt(e, t) {
	return /* @__PURE__ */ Kt(e) ? Zt(/* @__PURE__ */ Gt(e) ? Xt(t) : t) : Xt(t);
}
var ut = {
	__proto__: null,
	[Symbol.iterator]() {
		return dt(this, Symbol.iterator, (e) => lt(this, e));
	},
	concat(...e) {
		return st(this).concat(...e.map((e) => d(e) ? st(e) : e));
	},
	entries() {
		return dt(this, "entries", (e) => (e[1] = lt(this, e[1]), e));
	},
	every(e, t) {
		return mt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return mt(this, "filter", e, t, (e) => e.map((e) => lt(this, e)), arguments);
	},
	find(e, t) {
		return mt(this, "find", e, t, (e) => lt(this, e), arguments);
	},
	findIndex(e, t) {
		return mt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return mt(this, "findLast", e, t, (e) => lt(this, e), arguments);
	},
	findLastIndex(e, t) {
		return mt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return mt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return gt(this, "includes", e);
	},
	indexOf(...e) {
		return gt(this, "indexOf", e);
	},
	join(e) {
		return st(this).join(e);
	},
	lastIndexOf(...e) {
		return gt(this, "lastIndexOf", e);
	},
	map(e, t) {
		return mt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return _t(this, "pop");
	},
	push(...e) {
		return _t(this, "push", e);
	},
	reduce(e, ...t) {
		return ht(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return ht(this, "reduceRight", e, t);
	},
	shift() {
		return _t(this, "shift");
	},
	some(e, t) {
		return mt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return _t(this, "splice", e);
	},
	toReversed() {
		return st(this).toReversed();
	},
	toSorted(e) {
		return st(this).toSorted(e);
	},
	toSpliced(...e) {
		return st(this).toSpliced(...e);
	},
	unshift(...e) {
		return _t(this, "unshift", e);
	},
	values() {
		return dt(this, "values", (e) => lt(this, e));
	}
};
function dt(e, t, n) {
	let r = ct(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ qt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => ft(a.next(), n), i !== pt[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => ft(a._next(), n);
	}
	return a;
}
function ft(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var pt = Array.prototype;
function mt(e, t, n, r, i, a) {
	let o = ct(e), s = o !== e && !/* @__PURE__ */ qt(e), c = o[t];
	if (c !== pt[t]) {
		let t = c.apply(e, a);
		return s ? Xt(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, lt(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function ht(e, t, n, r) {
	let i = ct(e), a = i !== e && !/* @__PURE__ */ qt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = lt(e, t)), n.call(this, t, lt(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? lt(e, c) : c;
}
function gt(e, t, n) {
	let r = /* @__PURE__ */ M(e);
	at(r, "iterate", it);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ Jt(n[0]) ? (n[0] = /* @__PURE__ */ M(n[0]), r[t](...n)) : i;
}
function _t(e, t, n = []) {
	Je(), Re();
	let r = (/* @__PURE__ */ M(e))[t].apply(e, n);
	return ze(), Ye(), r;
}
var vt = /* @__PURE__ */ e("__proto__,__v_isRef,__isVue"), yt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(_));
function bt(e) {
	_(e) || (e = String(e));
	let t = /* @__PURE__ */ M(this);
	return at(t, "has", e), t.hasOwnProperty(e);
}
var xt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? zt : Rt : i ? Lt : It).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = d(e);
		if (!r) {
			let e;
			if (a && (e = ut[t])) return e;
			if (t === "hasOwnProperty") return bt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ Qt(e) ? e : n);
		if ((_(t) ? yt.has(t) : vt(t)) || (r || at(e, "get", t), i)) return o;
		if (/* @__PURE__ */ Qt(o)) {
			let e = a && w(t) ? o : o.value;
			return r && v(e) ? /* @__PURE__ */ Ut(e) : e;
		}
		return v(o) ? r ? /* @__PURE__ */ Ut(o) : /* @__PURE__ */ Vt(o) : o;
	}
}, St = class extends xt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = d(e) && w(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ Kt(i);
			if (!/* @__PURE__ */ qt(n) && !/* @__PURE__ */ Kt(n) && (i = /* @__PURE__ */ M(i), n = /* @__PURE__ */ M(n)), !a && /* @__PURE__ */ Qt(i) && !/* @__PURE__ */ Qt(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : u(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Qt(e) ? e : r);
		return e === /* @__PURE__ */ M(r) && s && (o ? ae(n, i) && ot(e, "set", t, n, i) : ot(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = u(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && ot(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return _(t) && yt.has(t) || at(e, "has", t), n;
	}
	ownKeys(e) {
		return at(e, "iterate", d(e) ? "length" : nt), Reflect.ownKeys(e);
	}
}, Ct = class extends xt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, wt = /* @__PURE__ */ new St(), Tt = /* @__PURE__ */ new Ct(), Et = /* @__PURE__ */ new St(!0), Dt = (e) => e, Ot = (e) => Reflect.getPrototypeOf(e);
function kt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ M(i), o = f(a), c = e === "entries" || e === Symbol.iterator && o, l = e === "keys" && o, u = i[e](...r), d = n ? Dt : t ? Zt : Xt;
		return !t && at(a, "iterate", l ? rt : nt), s(Object.create(u), { next() {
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
function At(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function jt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ M(r), a = /* @__PURE__ */ M(n);
			e || (ae(n, a) && at(i, "get", n), at(i, "get", a));
			let { has: o } = Ot(i), s = t ? Dt : e ? Zt : Xt;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && at(/* @__PURE__ */ M(t), "iterate", nt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ M(n), i = /* @__PURE__ */ M(t);
			return e || (ae(t, i) && at(r, "has", t), at(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ M(a), s = t ? Dt : e ? Zt : Xt;
			return !e && at(o, "iterate", nt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return s(n, e ? {
		add: At("add"),
		set: At("set"),
		delete: At("delete"),
		clear: At("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ M(this), r = Ot(n), i = /* @__PURE__ */ M(e), a = !t && !/* @__PURE__ */ qt(e) && !/* @__PURE__ */ Kt(e) ? i : e;
			return r.has.call(n, a) || ae(e, a) && r.has.call(n, e) || ae(i, a) && r.has.call(n, i) || (n.add(a), ot(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ qt(n) || /* @__PURE__ */ Kt(n) || (n = /* @__PURE__ */ M(n));
			let r = /* @__PURE__ */ M(this), { has: i, get: a } = Ot(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ M(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? ae(n, s) && ot(r, "set", e, n, s) : ot(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ M(this), { has: n, get: r } = Ot(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ M(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && ot(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ M(this), t = e.size !== 0, n = e.clear();
			return t && ot(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = kt(r, e, t);
	}), n;
}
function Mt(e, t) {
	let n = jt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(u(n, i) && i in r ? n : r, i, a);
}
var Nt = { get: /* @__PURE__ */ Mt(!1, !1) }, Pt = { get: /* @__PURE__ */ Mt(!1, !0) }, Ft = { get: /* @__PURE__ */ Mt(!0, !1) }, It = /* @__PURE__ */ new WeakMap(), Lt = /* @__PURE__ */ new WeakMap(), Rt = /* @__PURE__ */ new WeakMap(), zt = /* @__PURE__ */ new WeakMap();
function Bt(e) {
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
function Vt(e) {
	return /* @__PURE__ */ Kt(e) ? e : Wt(e, !1, wt, Nt, It);
}
// @__NO_SIDE_EFFECTS__
function Ht(e) {
	return Wt(e, !1, Et, Pt, Lt);
}
// @__NO_SIDE_EFFECTS__
function Ut(e) {
	return Wt(e, !0, Tt, Ft, Rt);
}
function Wt(e, t, n, r, i) {
	if (!v(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = Bt(S(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function Gt(e) {
	return /* @__PURE__ */ Kt(e) ? /* @__PURE__ */ Gt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function Kt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function qt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function Jt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function M(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ M(t) : e;
}
function Yt(e) {
	return !u(e, "__v_skip") && Object.isExtensible(e) && se(e, "__v_skip", !0), e;
}
var Xt = (e) => v(e) ? /* @__PURE__ */ Vt(e) : e, Zt = (e) => v(e) ? /* @__PURE__ */ Ut(e) : e;
// @__NO_SIDE_EFFECTS__
function Qt(e) {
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
	return /* @__PURE__ */ Qt(e) ? e : new en(e, t);
}
var en = class {
	constructor(e, t) {
		this.dep = new $e(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ M(e), this._value = t ? e : Xt(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ qt(e) || /* @__PURE__ */ Kt(e);
		e = n ? e : /* @__PURE__ */ M(e), ae(e, t) && (this._rawValue = e, this._value = n ? e : Xt(e), this.dep.trigger());
	}
};
function F(e) {
	return /* @__PURE__ */ Qt(e) ? e.value : e;
}
var tn = {
	get: (e, t, n) => t === "__v_raw" ? e : F(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ Qt(i) && !/* @__PURE__ */ Qt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function nn(e) {
	return /* @__PURE__ */ Gt(e) ? e : new Proxy(e, tn);
}
var rn = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new $e(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Ze - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && j !== this) return Le(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return Ue(this), e && (e.version = this.dep.version), this._value;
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
	let { immediate: a, deep: o, once: s, scheduler: l, augmentJob: u, call: f } = i, p = (e) => o ? e : /* @__PURE__ */ qt(e) || o === !1 || o === 0 ? dn(e, 1) : dn(e), m, g, _, v, y = !1, b = !1;
	if (/* @__PURE__ */ Qt(e) ? (g = () => e.value, y = /* @__PURE__ */ qt(e)) : /* @__PURE__ */ Gt(e) ? (g = () => p(e), y = !0) : d(e) ? (b = !0, y = e.some((e) => /* @__PURE__ */ Gt(e) || /* @__PURE__ */ qt(e)), g = () => e.map((e) => {
		if (/* @__PURE__ */ Qt(e)) return e.value;
		if (/* @__PURE__ */ Gt(e)) return p(e);
		if (h(e)) return f ? f(e, 2) : e();
	})) : g = h(e) ? n ? f ? () => f(e, 2) : e : () => {
		if (_) {
			Je();
			try {
				_();
			} finally {
				Ye();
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
	let x = je(), S = () => {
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
				if (e || o || y || (b ? t.some((e, t) => ae(e, C[t])) : ae(t, C))) {
					let e = cn;
					Je();
					try {
						_ && _(), cn = m;
						let e = [
							t,
							C === on ? void 0 : b && C[0] === on ? [] : C,
							v
						];
						C = t, f ? f(n, 3, e) : n(...e);
					} finally {
						cn = e, Ye();
					}
				}
			} else m.run();
		}
	};
	return u && u(w), m = new Ne(g), m.scheduler = l ? () => l(w, !1) : w, v = (e) => ln(e, !1, m), _ = m.onStop = () => {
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
	if (n.set(e, t), t--, /* @__PURE__ */ Qt(e)) dn(e.value, t, n);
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
// ../../../../frontend/node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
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
			Je(), fn(s, null, 10, [
				e,
				i,
				o
			]), Ye();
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
		u && (Je(), pn(u, n, 8, [
			e.el,
			l,
			i,
			t
		]), Ye());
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
			let o = /* @__PURE__ */ M(e), { mode: s } = o;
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
	let s = a.shapeFlag & 4 ? Ba(a.component) : a.el, l = o ? null : s, { i: f, r: p } = e, m = n && n.r, _ = f.refs === t ? f.refs = {} : f.refs, v = f.setupState, y = /* @__PURE__ */ M(v), b = v === t ? i : (e) => !dr(_, e) && u(y, e), x = (e, t) => !(t && dr(_, t));
	if (m != null && m !== p) {
		if (mr(n), g(m)) _[m] = null, b(m) && (v[m] = null);
		else if (/* @__PURE__ */ Qt(m)) {
			let e = n;
			x(m, e.k) && (m.value = null), e.k && (_[e.k] = null);
		}
	}
	if (h(p)) fn(p, f, 12, [l, _]);
	else {
		let t = g(p), n = /* @__PURE__ */ Qt(p);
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
de().requestIdleCallback, de().cancelIdleCallback;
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
			Je();
			let i = ka(n), a = pn(t, n, e, r);
			return i(), Ye(), a;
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
			if (e && (e === t || e === D(t) || e === O(D(t)))) return n;
		}
		let a = Lr(i[e] || n[e], t) || Lr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Lr(e, t) {
	return e && (e[t] || e[D(t)] || e[O(D(t))]);
}
function L(e, t, n, r) {
	let i, a = n && n[r], o = d(e);
	if (o || g(e)) {
		let n = o && /* @__PURE__ */ Gt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ qt(e), s = /* @__PURE__ */ Kt(e), e = ct(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Zt(Xt(e[n])) : Xt(e[n]) : e[n], n, void 0, a && a[n]);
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
		if (d) return n === "$attrs" && at(e.attrs, "get", ""), d(e);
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
	let { data: a, computed: o, methods: s, watch: c, provide: l, inject: u, created: f, beforeMount: p, mounted: m, beforeUpdate: g, updated: _, activated: y, deactivated: b, beforeDestroy: x, beforeUnmount: S, destroyed: C, unmounted: w, render: T, renderTracked: ee, renderTriggered: E, errorCaptured: te, serverPrefetch: D, expose: ne, inheritAttrs: re, components: O, directives: ie, filters: ae } = t;
	if (u && Gr(u, i, null), s) for (let e in s) {
		let t = s[e];
		h(t) && (i[e] = t.bind(n));
	}
	if (a) {
		let t = a.call(n, n);
		v(t) && (e.data = /* @__PURE__ */ Vt(t));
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
	function oe(e, t) {
		d(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (oe(Cr, p), oe(wr, m), oe(Tr, g), oe(Er, _), oe(_r, y), oe(vr, b), oe(Mr, te), oe(jr, ee), oe(Ar, E), oe(Dr, S), oe(Or, w), oe(kr, D), d(ne)) {
		if (ne.length) {
			let t = e.exposed ||= {};
			ne.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === r && (e.render = T), re != null && (e.inheritAttrs = re), O && (e.components = O), ie && (e.directives = ie), D && ur(e);
}
function Gr(e, t, n = r) {
	d(e) && (e = $r(e));
	for (let n in e) {
		let r = e[n], i;
		i = v(r) ? "default" in r ? Bn(r.from || n, r.default, !0) : Bn(r.from || n) : Bn(r), /* @__PURE__ */ Qt(i) ? Object.defineProperty(t, n, {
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
var si = null, ci = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${D(t)}Modifiers`] || e[`${re(t)}Modifiers`];
function li(e, n, ...r) {
	if (e.isUnmounted) return;
	let i = e.vnode.props || t, a = r, o = n.startsWith("update:"), s = o && ci(i, n.slice(7));
	s && (s.trim && (a = r.map((e) => g(e) ? e.trim() : e)), s.number && (a = a.map(ce)));
	let c, l = i[c = ie(n)] || i[c = ie(D(n))];
	!l && o && (l = i[c = ie(re(n))]), l && pn(l, e, 6, a);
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
	return n === "style" && v(r) && v(i) ? !Ce(r, i) : r !== i;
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
	e.props = n ? r ? i : /* @__PURE__ */ Ht(i) : e.type.props ? i : a, e.attrs = a;
}
function Ti(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ M(i), [c] = e.propsOptions, l = !1;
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
						let t = D(o);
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
	l && ot(e.attrs, "set", "");
}
function Ei(e, n, r, i) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (n) for (let t in n) {
		if (T(t)) continue;
		let l = n[t], d;
		a && u(a, d = D(t)) ? !o || !o.includes(d) ? r[d] = l : (c ||= {})[d] = l : fi(e.emitsOptions, t) || t in i && l === i[t] || (i[t] = l, s = !0);
	}
	if (o) {
		let n = /* @__PURE__ */ M(r), i = c || t;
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
		let n = D(c[e]);
		Ai(n) && (l[n] = t);
	}
	else if (c) for (let e in c) {
		let t = D(e);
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
	return e[0] !== "$" && !T(e);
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
		e ? (Ii(r, t, n), n && se(r, "_", e, !0)) : Pi(t, r);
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
	let a = de();
	a.__VUE__ = !0;
	let { insert: o, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = r, insertStaticContent: _ } = e, v = (e, t, r, i = null, a = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !la(e, t) && (i = ye(e), he(e, a, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === n && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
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
				O(e, t, r, i, a, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, r, i, a, o, s, c, l) : f & 6 ? ie(e, t, r, i, a, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, r, i, a, o, s, c, l, xe);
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
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) ee(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), D(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, ee = (e, t, n, r, i, a, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, a, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && te(e.children, d, null, r, i, Hi(e, a), s, u), _ && Rn(e, null, r, "created"), E(d, e, e.scopeId, s, r), m) {
			for (let e in m) e !== "value" && !T(e) && c(d, e, null, m[e], a, r);
			"value" in m && c(d, "value", null, m.value, a), (f = m.onVnodeBeforeMount) && ba(f, r, e);
		}
		_ && Rn(e, null, r, "beforeMount");
		let v = Wi(i, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[Zi] = !0), o(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && zi(() => {
			try {
				f && ba(f, r, e), v && g.enter(d), _ && Rn(e, null, r, "mounted");
			} finally {}
		}, i);
	}, E = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || Xi(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, te = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? _a(e[l]) : ga(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, D = (e, n, r, i, a, o, s) => {
		let l = n.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = n;
		u |= e.patchFlag & 16;
		let m = e.props || t, h = n.props || t, g;
		if (r && Ui(r, !1), (g = h.onVnodeBeforeUpdate) && ba(g, r, n, e), f && Rn(n, e, r, "beforeUpdate"), r && Ui(r, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? ne(e.dynamicChildren, d, l, r, i, Hi(n, a), o) : s || ue(e, n, l, null, r, i, Hi(n, a), o, !1), u > 0) {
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
	}, ne = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Yi(c), d = u && (c.type === R || !la(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, re = (e, n, r, i, a) => {
		if (n !== r) {
			if (n !== t) for (let t in n) !T(t) && !(t in r) && c(e, t, n[t], null, a, i);
			for (let t in r) {
				if (T(t)) continue;
				let o = r[t], s = n[t];
				o !== s && t !== "value" && c(e, t, s, o, a, i);
			}
			"value" in r && c(e, "value", n.value, r.value, a);
		}
	}, O = (e, t, n, r, i, a, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (o(d, n, r), o(f, n, r), te(t.children || [], n, f, i, a, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ne(e.dynamicChildren, m, n, i, a, s, c), (t.key != null || i && t === i.subTree) && Gi(e, t, !0)) : ue(e, t, n, f, i, a, s, c, l);
	}, ie = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : ae(t, n, r, i, a, o, c) : se(e, t, c);
	}, ae = (e, t, n, r, i, a, o) => {
		let s = e.component = wa(e, r, i);
		if (gr(e) && (s.ctx.renderer = xe), Na(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ce, o, a), !e.el) {
				let r = s.subTree = U(ea);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ce(s, e, t, n, i, a, o);
	}, se = (e, t, n) => {
		let r = t.component = e.component;
		if (_i(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, le(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ce = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = qi(e);
					if (n) {
						t && (t.el = c.el, le(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? zi(t, i) : l());
							};
							t.flags = 48, zi(t, i);
						});
						return;
					}
				}
				let u = t, d;
				Ui(e, !1), t ? (t.el = c.el, le(e, t, o)) : t = c, n && oe(n), (d = t.props && t.props.onVnodeBeforeUpdate) && ba(d, s, t, c), Ui(e, !0);
				let f = pi(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || Yi(p)), ye(p), e, i, a), t.el = f.el, u === null && bi(e, f.el), r && zi(r, i), (d = t.props && t.props.onVnodeUpdated) && zi(() => ba(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = hr(t);
				if (Ui(e, !1), l && oe(l), !m && (o = c && c.onVnodeBeforeMount) && ba(o, d, t), Ui(e, !0), s && Ce) {
					let t = () => {
						e.subTree = pi(e), Ce(s, e.subTree, e, i, null);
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
		let c = e.effect = new Ne(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Tn(u), Ui(e, !0), l();
	}, le = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, Ti(e, t.props, r, n), Ri(e, t.children, n), Je(), On(e), Ye();
	}, ue = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				pe(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				fe(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && ve(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? pe(l, d, n, r, i, a, o, s, c) : ve(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && te(d, n, r, i, a, o, s, c));
	}, fe = (e, t, r, i, a, o, s, c, l) => {
		e ||= n, t ||= n;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let n = t[p] = l ? _a(t[p]) : ga(t[p]);
			v(e[p], n, r, null, a, o, s, c, l);
		}
		u > d ? ve(e, a, o, !0, !1, f) : te(t, r, i, a, o, s, c, l, f);
	}, pe = (e, t, r, i, a, o, s, c, l) => {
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
		} else if (u > p) for (; u <= f;) he(e[u], a, o, !0), u++;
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
					he(n, a, o, !0);
					continue;
				}
				let i;
				if (n.key != null) i = g.get(n.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && la(n, t[_])) {
					i = _;
					break;
				}
				i === void 0 ? he(n, a, o, !0) : (C[i - h] = u + 1, i >= S ? S = i : x = !0, v(n, t[i], r, null, a, o, s, c, l), y++);
			}
			let w = x ? Ki(C) : n;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, n = t[e], f = t[e + 1], p = e + 1 < d ? f.el || Yi(f) : i;
				C[u] === 0 ? v(null, n, r, p, a, o, s, c, l) : x && (_ < 0 || u !== w[_] ? me(n, r, p, 2) : _--);
			}
		}
	}, me = (e, t, n, r, i = null) => {
		let { el: a, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) me(e.component.subTree, t, n, r);
		else if (d & 128) e.suspense.move(t, n, r);
		else if (d & 64) c.move(e, t, n, xe);
		else if (c === R) {
			o(a, t, n);
			for (let e = 0; e < u.length; e++) me(u[e], t, n, r);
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
	}, he = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Je(), pr(s, null, n, e, !0), Ye()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !hr(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ba(_, t, e), u & 6) _e(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Rn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, xe, r) : l && !l.hasOnce && (a !== R || d > 0 && d & 64) ? ve(l, t, n, !1, !0) : (a === R && d & 384 || !i && u & 16) && ve(c, t, n), r && ge(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && zi(() => {
			_ && ba(_, t, e), h && Rn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ge = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === R;
		if (a && !i) {
			k(n, r);
			return;
		}
		if (t === ta) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? lr(e) : e, c = () => {
			a ? m(n) && k(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, k = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, _e = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ji(c), Ji(l), r && oe(r), i.stop(), a ? (a.flags |= 8, he(o, e, t, n)) : o && (o.transition = e.vnode.transition, he(o, e, t, n)), s && zi(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, zi(u, t);
	}, ve = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) he(e[o], t, n, r, i);
	}, ye = (e) => {
		if (e.shapeFlag & 6) return ye(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[qn];
		return n ? h(n) : t;
	}, be = (e, t, n) => {
		jn(() => {
			e == null ? t._vnode && he(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Ca());
	}, xe = {
		p: v,
		um: he,
		m: me,
		r: ge,
		mt: ae,
		mc: te,
		pc: ue,
		pbc: ne,
		n: ye,
		o: e
	}, Se, Ce;
	return i && ([Se, Ce] = i(xe)), {
		render: be,
		hydrate: Se,
		createApp: oi(be, Se)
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
var ua = ({ key: e }) => e ?? null, da = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : g(e) || /* @__PURE__ */ Qt(e) || h(e) ? {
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
		e && !g(e) && (t.class = k(e)), v(n) && (/* @__PURE__ */ Jt(n) && !d(n) && (n = s({}, n)), t.style = fe(n));
	}
	let o = g(e) ? 1 : Xi(e) ? 128 : Jn(e) ? 64 : v(e) ? 4 : h(e) ? 2 : 0;
	return H(e, t, n, r, i, o, a, !0);
}
function pa(e) {
	return e ? /* @__PURE__ */ Jt(e) ? s({}, e) : Ci(e) ? s({}, e[La] || e) : e : null;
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
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = k([t.class, r.class]));
		else if (e === "style") t.style = fe([t.style, r.style]);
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
		scope: new Ae(!0),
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
	let e = de(), t = (t, n) => {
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
		Je();
		let n = e.setupContext = r.length > 1 ? za(e) : null, i = ka(e), a = fn(r, e, 0, [e.props, n]), o = y(a);
		if (Ye(), i(), (o || e.sp) && !hr(e) && ur(e), o) {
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
		Je();
		try {
			Wr(e);
		} finally {
			Ye(), t();
		}
	}
}
var La = /* @__PURE__ */ Symbol(), Ra = { get(e, t) {
	return at(e, "get", ""), t === La ? e : e[t];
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
	return e.exposed ? e.exposeProxy ||= new Proxy(nn(Yt(e.exposed)), {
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
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: c = `${n}-enter-to`, appearFromClass: l = a, appearActiveClass: u = o, appearToClass: d = c, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = co(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, ee = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, fo(e, t ? d : c), fo(e, t ? u : o), n && n();
	}, E = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, fo(e, f), fo(e, m), fo(e, p), t && t();
	}, te = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && ee(t, e, n);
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
		onEnter: te(!1),
		onAppear: te(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && E(e, t);
			};
			e._leaveResolve = n, uo(e, f), e._enterCancelled ? (uo(e, p), yo(e)) : (yo(e), uo(e, p)), po(() => {
				e._leaveResolve === n && (fo(e, f), uo(e, m), oo(x) || ho(e, r, _, n));
			}), ao(x, [e, n]);
		},
		onEnterCancelled(e) {
			ee(e, !1, void 0, !0), ao(b, [e]);
		},
		onAppearCancelled(e) {
			ee(e, !0, void 0, !0), ao(T, [e]);
		},
		onLeaveCancelled(e) {
			E(e), ao(S, [e]);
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
	return le(e);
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
	let r = D(t);
	if (r !== "filter" && r in e) return jo[t] = r;
	r = O(r);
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
function Fo(e, t, n, r, i, a = _e(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Po, t.slice(6, t.length)) : e.setAttributeNS(Po, t, n) : n == null || a && !ve(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : _(n) ? String(n) : n);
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
		r === "boolean" ? n = ve(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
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
	t === "class" ? bo(e, r, c) : t === "style" ? Do(e, n, r) : a(t) ? o(t) || Bo(e, t, n, r, s) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Xo(e, t, r, c)) ? (Io(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Fo(e, t, r, c, s, t !== "value")) : e._isVueCE && (Zo(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !g(r))) ? Io(e, D(t), r, s, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Fo(e, t, r, c));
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
	let r = D(t);
	return Array.isArray(n) ? n.some((e) => D(e) === r) : Object.keys(n).some((e) => D(e) === r);
}
var Qo = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return d(t) ? (e) => oe(t, e) : t;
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
	return t && (e = e.trim()), n && (e = ce(e)), e;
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
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ce(e.value) : e.value, c = t ?? "";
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
				let e = we(t, n), a = e !== -1;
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
	if (d(t)) i = we(t, r.props.value) > -1;
	else if (p(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Ce(t, ds(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var os = {
	created(e, { value: t }, n) {
		e.checked = Ce(t, n.props.value), e[ts] = Qo(n), Lo(e, "change", () => {
			e[ts](us(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[ts] = Qo(r), t !== n && (e.checked = Ce(t, r.props.value));
	}
}, ss = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Lo(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ce(us(e)) : us(e)), r = e.multiple, i = r ? p(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? d(i) ? t.slice() : t : i];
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
	if (!n || d(e)) return Ce(e, t);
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
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : we(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ce(s));
			} else if (Ce(us(o), t)) {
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
// ../../../../frontend/node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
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
// ../../../../frontend/node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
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
// ../../../../frontend/node_modules/@lucide/vue/dist/esm/shared/src/utils/hasA11yProp.mjs
var Os = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, ks = (e) => e === "", As = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), js = /* @__PURE__ */ Symbol("lucide-icons");
function Ms() {
	return Bn(js, {});
}
// ../../../../frontend/node_modules/@lucide/vue/dist/esm/Icon.mjs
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
	let w = h.default?.(), [, T, ee = []] = Ds(r, {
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
	return Ua("svg", T, [...ee.map(([e, t]) => Ua(e, t)), ...w ?? []]);
};
// ../../../../frontend/node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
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
}), Y = /* @__PURE__ */ P({}), Vc = /* @__PURE__ */ P([]), Hc = /* @__PURE__ */ N(""), Uc = K(() => new Map(Vc.value.map((e) => [e.id, e]))), X = (e) => Uc.value.get(e)?.name || e, Wc = (e) => {
	clearTimeout(Kc), Hc.value = e, Kc = setTimeout(() => Hc.value = "", 4700);
}, Gc = (e) => Wc(e.message || String(e)), Kc, qc = "guest", Z = /* @__PURE__ */ P(null), Jc = /* @__PURE__ */ N(""), Yc = /* @__PURE__ */ P(null), Xc = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
Xc?.addEventListener("message", () => {
	Z.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function Zc(e, t = !0) {
	t && Xc?.postMessage("changed"), qc = e?.marker || "guest", Z.value = e?.account || null, Jc.value = "", Yc.value = null;
}
async function Qc() {
	try {
		Zc(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		Zc(null, !1);
	}
}
async function $c() {
	await $("/api/auth/logout", {}), Zc(null), location.replace("/#login");
}
var el = (e) => document.querySelector(e), Q = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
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
}, nl = (e, t = "") => `<span class="tag ${t}">${Q(tl[e] || e)}</span>`;
async function $(e, t, n, r) {
	let i = {
		headers: {},
		cache: "no-store"
	}, a = qc;
	i.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : a, t === void 0 ? n && (i.method = n) : (i.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? i.body = t : (i.headers["Content-Type"] = "application/json", i.body = JSON.stringify(t))), r && (i.signal = r.signal);
	let o = await fetch(e, i);
	if (o.status === 401 && a !== "guest" && a === qc && (Zc(null), location.replace("/#login")), r && o.ok) {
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
	let n = qc, r = await fetch(e, {
		headers: { "X-HeartQA": n },
		cache: "no-store"
	});
	if (r.status === 401 && n !== "guest" && n === qc && (Zc(null), location.replace("/#login")), !r.ok) {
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
	e === ol && (Y.value = t, Vc.value = n);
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
	return z(), B("svg", ul, [...t[0] ||= [ha("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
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
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ N(!t.quiet && !n.matches && !sessionStorage.getItem(Pl)), i = /* @__PURE__ */ N(), a = /* @__PURE__ */ N(0), o = /* @__PURE__ */ N(!1), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N("");
		function l() {
			s.value = !s.value, p.value = "", d.value = "", c.value = "", f.value = !1;
		}
		let u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(""), f = /* @__PURE__ */ N(!1), p = /* @__PURE__ */ N(""), m = /* @__PURE__ */ N(!1), h = K(() => a.value < .41 ? "夜色里，急救车出发了。" : a.value < .8 ? "灯光在前方亮起。" : "抵达医院，接力继续。"), g = !1, _;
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
				let t = await $("/api/auth/" + (s.value ? "register" : "login") + "?web=true", {
					username: u.value.trim(),
					password: d.value
				});
				if (g || location.hash !== e) return;
				if (!t.account || !t.marker) throw Error("登录未完成，请重试。");
				d.value = "", Zc(t), location.replace(t.account.role === "admin" ? "#admin" : "#ask");
			} catch (e) {
				p.value = e.status === 401 ? "用户名或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				m.value = !1;
			}
		}
		return (t, n) => (z(), B("div", { class: k(["entrance", { playing: r.value }]) }, [H("section", pl, [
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
			H("div", ml, [
				U(fl),
				n[13] ||= W("心知 ", -1),
				n[14] ||= H("span", null, "HeartQA", -1)
			]),
			r.value ? (z(), B("div", hl, [H("a", {
				href: "#ask",
				onClick: n[3] ||= (e) => v()
			}, "访客进入"), H("button", { onClick: n[4] ||= (e) => v() }, [n[15] ||= W("跳过短片 ", -1), U(F(Ac), { size: 16 })])])) : G("", !0),
			(z(), B("div", {
				class: "scene-copy",
				key: r.value ? h.value : "end"
			}, [H("div", gl, [U(F(Fs), { size: 21 }), W(A(r.value ? "急救途中" : "心电科普工作台"), 1)]), H("div", _l, A(r.value ? h.value : "守护，从读懂心跳开始。"), 1)])),
			r.value ? (z(), B("div", vl, [H("span", { style: fe({ transform: "scaleX(" + a.value + ")" }) }, null, 4)])) : o.value ? G("", !0) : (z(), B("button", {
				key: 3,
				class: "replay",
				type: "button",
				onClick: b,
				disabled: m.value
			}, [
				U(F(Ys), { size: 21 }),
				n[16] ||= W(" 重播短片 ", -1),
				n[17] ||= H("small", null, "00:07", -1)
			], 8, yl))
		]), r.value ? G("", !0) : (z(), B("main", bl, [
			H("button", {
				class: "plain theme",
				onClick: n[5] ||= (e) => t.$emit("theme"),
				"aria-label": e.dark ? "浅色模式" : "深色模式"
			}, [(z(), V(Fr(e.dark ? F(Pc) : F(hc)), { size: 20 }))], 8, xl),
			H("div", Sl, [
				H("div", Cl, [U(F(Oc), { size: 17 }), n[18] ||= W("心知学习空间", -1)]),
				H("h1", null, A(s.value ? "创建学习账号" : "欢迎回来"), 1),
				H("p", null, A(s.value ? "注册后可在个人中心管理自己的问答记录。" : "登录后继续学习，或使用管理员账号维护资料。"), 1),
				H("form", {
					id: "login",
					onSubmit: _s(C, ["prevent"])
				}, [
					n[20] ||= H("label", { for: "user" }, "用户名", -1),
					H("div", wl, [U(F(Rc), { size: 19 }), I(H("input", {
						id: "user",
						"onUpdate:modelValue": n[6] ||= (e) => u.value = e,
						required: "",
						maxlength: s.value ? 32 : 160,
						minlength: s.value ? 2 : 1,
						autocomplete: "username",
						placeholder: s.value ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名",
						onInput: n[7] ||= (e) => p.value = ""
					}, null, 40, Tl), [[q, u.value]])]),
					n[21] ||= H("label", { for: "pwd" }, "密码", -1),
					H("div", El, [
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
						}, null, 40, Dl), [[fs, d.value]]),
						H("button", {
							type: "button",
							class: "plain",
							"aria-label": f.value ? "隐藏密码" : "显示密码",
							onClick: n[10] ||= (e) => f.value = !f.value
						}, [(z(), V(Fr(f.value ? F(tc) : F(nc)), { size: 19 }))], 8, Ol)
					]),
					s.value ? (z(), B(R, { key: 0 }, [n[19] ||= H("label", { for: "confirm-pwd" }, "确认密码", -1), H("div", kl, [U(F(dc), { size: 19 }), I(H("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[11] ||= (e) => c.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[12] ||= (e) => p.value = ""
					}, null, 544), [[q, c.value]])])], 64)) : G("", !0),
					p.value ? (z(), B("div", Al, A(p.value), 1)) : G("", !0),
					H("button", {
						class: "enter",
						type: "submit",
						disabled: m.value
					}, [W(A(m.value ? "请稍候…" : s.value ? "注册并登录" : "登录") + " ", 1), U(F(Is), { size: 19 })], 8, jl)
				], 32),
				H("button", {
					type: "button",
					class: "plain register-switch",
					disabled: m.value,
					onClick: l
				}, A(s.value ? "已有账号？返回登录" : "还没有账号？注册普通用户"), 9, Ml),
				n[23] ||= H("div", { class: "divider" }, "仅浏览学习内容", -1),
				H("a", Nl, [n[22] ||= W("以访客身份进入问答 ", -1), U(F(Is), { size: 17 })])
			]),
			n[24] ||= H("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-4ee16a83"]]), Il = 4, Ll = [];
function Rl(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	Ll.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), Ll.length > 8 && Ll.shift();
}
function zl(e) {
	for (let t = Ll.length - 1; t >= 0; t--) Ll[t].age += e, Ll[t].age > 3.5 && Ll.splice(t, 1);
	return Ll;
}
function Bl(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var Vl = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-pow((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1, 2.0));\n  let fold2 = exp(-pow((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85, 2.0));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-pow((bp - 0.15) * 10.0, 2.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = smoothstep(0.015, -0.025, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = smoothstep(0.028, 0.0, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-pow((x - 0.48) * 30.0, 2.0)) * 0.18\n         - exp(-pow((x - 0.52) * 34.0, 2.0)) * 0.07\n         + exp(-pow((x - 0.35) * 14.0, 2.0)) * 0.035\n         + exp(-pow((x - 0.67) * 11.0, 2.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", Hl = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", Ul = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-pow((p.y + 0.16*s1 - 0.10*p.x)*2.1, 2.0));\n  float f2 = exp(-pow((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85, 2.0));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-pow((bp-0.15)*10.0, 2.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = smoothstep(0.015, -0.025, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * smoothstep(0.028,0.0,min(grid.x,grid.y)) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-pow((x-0.48)*30.0,2.0))*0.18 - exp(-pow((x-0.52)*34.0,2.0))*0.07 + exp(-pow((x-0.35)*14.0,2.0))*0.035 + exp(-pow((x-0.67)*11.0,2.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function Wl(e, t = {}) {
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
	}, i = !1, a = 0, o = 0, s = performance.now(), c = () => {}, l = (e) => {
		r.tx = e.clientX / Math.max(1, window.innerWidth), r.ty = 1 - e.clientY / Math.max(1, window.innerHeight);
	};
	window.addEventListener("pointermove", l, { passive: !0 });
	let u = () => n.quiet || window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	function d() {
		i || a || (s = performance.now(), a = requestAnimationFrame(f));
	}
	function f(e) {
		if (a = 0, i) return;
		let t = Math.min(.05, Math.max(.001, (e - s) / 1e3));
		s = e;
		let n = u();
		n || (o += t, zl(t)), r.mx += (r.tx - r.mx) * .08, r.my += (r.ty - r.my) * .08, c(), n || (a = requestAnimationFrame(f));
	}
	if (typeof navigator < "u" && navigator.gpu) try {
		let t = await navigator.gpu.requestAdapter();
		if (t && !i) {
			let s = await t.requestDevice(), f = e.getContext("webgpu");
			if (f && !i) {
				let t = navigator.gpu.getPreferredCanvasFormat(), p = () => {
					let n = Math.min(window.devicePixelRatio || 1, 2);
					e.width = Math.max(1, Math.floor(window.innerWidth * n)), e.height = Math.max(1, Math.floor(window.innerHeight * n)), f.configure({
						device: s,
						format: t,
						alphaMode: "opaque"
					}), c();
				}, m = s.createShaderModule({ code: Vl }), h = s.createRenderPipeline({
					layout: "auto",
					vertex: {
						module: m,
						entryPoint: "vs_main"
					},
					fragment: {
						module: m,
						entryPoint: "fs_main",
						targets: [{ format: t }]
					},
					primitive: { topology: "triangle-list" }
				}), g = s.createBuffer({
					size: 96,
					usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
				}), _ = s.createBindGroup({
					layout: h.getBindGroupLayout(0),
					entries: [{
						binding: 0,
						resource: { buffer: g }
					}]
				}), v = /* @__PURE__ */ new Float32Array(24);
				return c = () => {
					if (i) return;
					v[0] = e.width, v[1] = e.height, v[2] = r.mx, v[3] = r.my, v[4] = o, v[5] = +!n.dark, v[6] = Bl(n.mode), v[7] = n.bpm;
					let t = Ll.slice(-4);
					for (let e = 0; e < Il; e++) {
						let n = 8 + e * 4, r = t[e];
						r ? (v[n] = r.ux, v[n + 1] = r.uy, v[n + 2] = r.age, v[n + 3] = r.strength) : (v[n] = 0, v[n + 1] = 0, v[n + 2] = 9, v[n + 3] = 0);
					}
					s.queue.writeBuffer(g, 0, v);
					let a = s.createCommandEncoder(), c = a.beginRenderPass({ colorAttachments: [{
						view: f.getCurrentTexture().createView(),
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
					c.setPipeline(h), c.setBindGroup(0, _), c.draw(3), c.end(), s.queue.submit([a.finish()]);
				}, p(), window.addEventListener("resize", p), d(), {
					renderer: "webgpu",
					setOptions(e) {
						Object.assign(n, e), c(), u() || d();
					},
					destroy() {
						i = !0, cancelAnimationFrame(a), window.removeEventListener("pointermove", l), window.removeEventListener("resize", p);
						try {
							g.destroy();
						} catch {}
					}
				};
			}
		}
	} catch {}
	let p = e.getContext("webgl2");
	if (p && !i) {
		let t = (e, t) => {
			let n = p.createShader(e);
			return p.shaderSource(n, t), p.compileShader(n), n;
		}, s = p.createProgram();
		p.attachShader(s, t(p.VERTEX_SHADER, Hl)), p.attachShader(s, t(p.FRAGMENT_SHADER, Ul)), p.linkProgram(s), p.useProgram(s);
		let f = {
			res: p.getUniformLocation(s, "uRes"),
			mouse: p.getUniformLocation(s, "uMouse"),
			time: p.getUniformLocation(s, "uTime"),
			day: p.getUniformLocation(s, "uDay"),
			mode: p.getUniformLocation(s, "uMode"),
			bpm: p.getUniformLocation(s, "uBpm"),
			ripples: p.getUniformLocation(s, "uRipples[0]")
		}, m = /* @__PURE__ */ new Float32Array(16);
		c = () => {
			if (i) return;
			p.uniform2f(f.res, e.width, e.height), p.uniform2f(f.mouse, r.mx, r.my), p.uniform1f(f.time, o), p.uniform1f(f.day, +!n.dark), p.uniform1f(f.mode, Bl(n.mode)), p.uniform1f(f.bpm, n.bpm);
			let t = Ll.slice(-4);
			for (let e = 0; e < Il; e++) {
				let n = t[e];
				m[e * 4] = n ? n.ux : 0, m[e * 4 + 1] = n ? n.uy : 0, m[e * 4 + 2] = n ? n.age : 9, m[e * 4 + 3] = n ? n.strength : 0;
			}
			p.uniform4fv(f.ripples, m), p.drawArrays(p.TRIANGLES, 0, 3);
		};
		let h = () => {
			let t = Math.min(window.devicePixelRatio || 1, 2);
			e.width = Math.max(1, Math.floor(window.innerWidth * t)), e.height = Math.max(1, Math.floor(window.innerHeight * t)), p.viewport(0, 0, e.width, e.height), c();
		};
		return h(), window.addEventListener("resize", h), d(), {
			renderer: "webgl2",
			setOptions(e) {
				Object.assign(n, e), c(), u() || d();
			},
			destroy() {
				i = !0, cancelAnimationFrame(a), window.removeEventListener("pointermove", l), window.removeEventListener("resize", h);
			}
		};
	}
	return {
		renderer: "css",
		setOptions() {},
		destroy() {
			i = !0, window.removeEventListener("pointermove", l);
		}
	};
}
var Gl = /*#__PURE__*/ cl({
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
		let n = e, r = t, i = /* @__PURE__ */ N(null), a = null;
		return Un(() => [
			n.dark,
			n.quiet,
			n.mode
		], ([e, t, n]) => {
			a?.setOptions({
				dark: e,
				quiet: t,
				mode: n
			});
		}), wr(async () => {
			i.value && (a = await Wl(i.value, {
				dark: n.dark,
				quiet: n.quiet,
				mode: n.mode
			}), r("renderer", a.renderer));
		}), Or(() => {
			a?.destroy(), a = null;
		}), (e, t) => (z(), B("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-4136b57a"]]);
// src/motion.js
function Kl() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function ql(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function Jl(e = ".panel, .side, header.bar, dialog, .db-widget, .login-card, .glass-surface") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = () => {
		if (t = 0, !n || Kl()) return;
		let { clientX: r, clientY: i } = n, a = document.querySelectorAll(e);
		for (let e of a) {
			let t = e.getBoundingClientRect();
			t.width !== 0 && t.height !== 0 && (t.bottom < -120 || t.top > window.innerHeight + 120 || (e.style.setProperty("--mx", (r - t.left).toFixed(1) + "px"), e.style.setProperty("--my", (i - t.top).toFixed(1) + "px")));
		}
	}, i = (e) => {
		n = e, t ||= requestAnimationFrame(r);
	};
	return window.addEventListener("pointermove", i, { passive: !0 }), () => {
		window.removeEventListener("pointermove", i), t && cancelAnimationFrame(t);
	};
}
function Yl(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		l = t, Kl() ? (e.style.transform = "", c = 0) : (i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f, !u && Math.abs(n) < .015 && Math.abs(r) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05 ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = requestAnimationFrame(d)));
	}
	let f = (n) => {
		if (Kl()) return;
		let r = e.getBoundingClientRect(), i = (n.clientX - r.left) / Math.max(1, r.width) - .5;
		o = -((n.clientY - r.top) / Math.max(1, r.height) - .5) * t * 2, s = i * t * 2, u = !0, c ||= (l = performance.now(), requestAnimationFrame(d));
	}, p = () => {
		u = !1, o = 0, s = 0, c ||= (l = performance.now(), requestAnimationFrame(d));
	};
	return e.addEventListener("pointermove", f, { passive: !0 }), e.addEventListener("pointerleave", p), () => {
		e.removeEventListener("pointermove", f), e.removeEventListener("pointerleave", p), c && cancelAnimationFrame(c), e.style.transform = "";
	};
}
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
		"#94a3b8",
		"#0066cc",
		"#d97706"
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
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${Q(X(e.from) + " · " + e.predicate + " → " + X(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(Xl(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${Q(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${Q(e.name)}">
    <title>${Q(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${Q(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || Kl()) {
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
					let e = ql(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = ql(r, 180, 520) * Math.exp(-t.age * .7);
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
		Kl() || (Rl(n, r, .92), y.push({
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
	el("#zoomIn").onclick = () => T(.8), el("#zoomOut").onclick = () => T(1.25), el("#fitMap").onclick = () => Ql(e, t, n, r), e.onkeydown = (e) => {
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
function $l(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(Q);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + Q(X(e.from)) + " → " + Q(e.predicate) + " → " + Q(X(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + Q(X(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? nl(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${Q(e)}">${Q(e.slice(0, 8))}…${Q(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + Q(r.join("。")) + "</p>" : "";
}
function nu(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${Q(t.trace.retrieval_ms ?? "—")}</td><td>${Q(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${nl("共同引用 " + a + " 段")}</div>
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
}, vu = /*#__PURE__*/ cl({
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
			class: k(["signal", { mini: e.mini }]),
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
			}, null, 8, iu)), 64)), (z(), B(R, null, L(11, (t, r) => H("text", {
				key: "tick" + r,
				x: F(i) + r * a / 10,
				y: F(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, A(r) + "s ", 9, au)), 64))], 64)),
			(z(!0), B(R, null, L(l.value, (t, r) => (z(), B("g", {
				key: t.name,
				transform: "translate(0," + F(n) * (r + .5) + ")"
			}, [e.mini ? G("", !0) : (z(), B(R, { key: 0 }, [
				H("path", {
					d: "M" + F(i) + " 0h" + a,
					stroke: "var(--line)"
				}, null, 8, su),
				H("text", cu, A(t.name), 1),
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
				}, null, 8, lu)
			], 64)), H("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, uu)], 8, ou))), 128)),
			!u.value && (e.playing || e.mini) ? (z(), B("g", {
				key: 1,
				class: "sweep",
				style: fe({ "--distance": a + "px" })
			}, [H("path", {
				d: "M" + F(i) + " 0v" + F(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, du), H("rect", {
				x: F(i) - 15,
				width: "15",
				height: F(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, fu)], 4)) : G("", !0),
			u.value ? (z(), B("g", pu, [
				H("path", {
					d: "M" + u.value.x + " 0v" + F(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, mu),
				H("circle", {
					cx: u.value.x,
					cy: (u.value.index + .5) * F(n) - u.value.v * c.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, hu),
				H("g", { transform: "translate(" + Math.min(u.value.x + 5, 622) + "," + (u.value.index * F(n) + 3) + ")" }, [o[2] ||= H("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), H("text", _u, A(u.value.lead) + "　" + A(u.value.t) + " s　" + A(u.value.v.toFixed(3)) + " mV ", 1)], 8, gu)
			])) : G("", !0)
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
}, Eu = ["d", "stroke-width"], Du = ["d", "stroke-width"], Ou = /*#__PURE__*/ cl({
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
		return (e, n) => (z(), B("div", yu, [(z(), B("svg", bu, [n[5] ||= ha("<defs data-v-7c732936><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-7c732936><stop stop-color=\"#f3f7ff\" data-v-7c732936></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-7c732936></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-7c732936></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-7c732936></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-7c732936><stop stop-color=\"#514bcc\" data-v-7c732936></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-7c732936></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-7c732936></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-7c732936></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-7c732936><stop stop-color=\"#f7fcff\" data-v-7c732936></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-7c732936></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-7c732936></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-7c732936><stop stop-color=\"#e5faff\" data-v-7c732936></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-7c732936></stop></radialGradient><linearGradient id=\"signal\" data-v-7c732936><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-7c732936></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-7c732936></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-7c732936></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-7c732936></path><clipPath id=\"vent\" data-v-7c732936><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-7c732936></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-7c732936><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-7c732936></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-7c732936></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-7c732936></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-7c732936><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-7c732936></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-7c732936></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-7c732936></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-7c732936><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-7c732936></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-7c732936></use></g>", 4), H("g", xu, [H("g", Su, [
			n[4] ||= ha("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-7c732936></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-7c732936></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-7c732936></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-7c732936></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-7c732936></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-7c732936></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-7c732936></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-7c732936></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-7c732936></path>", 9),
			H("g", Cu, [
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
				}, null, 8, wu)), 64))
			]),
			H("g", Tu, [
				(z(), B(R, null, L(t, (e, t) => H("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, Eu)), 64)),
				(z(), B(R, null, L(t, (e, t) => H("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, Du)), 64)),
				n[3] ||= H("path", {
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
}, Ef = { class: "spread" }, Df = 5, Of = 52428800, kf = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", Af = /*#__PURE__*/ cl({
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
		}, o = /* @__PURE__ */ P(null), s = K(() => v.value?.conversation?.needs_choice);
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
		let d = /* @__PURE__ */ N(!0), f = /* @__PURE__ */ N(""), p = /* @__PURE__ */ N("auto"), m = /* @__PURE__ */ N(Uc.value.has(t.route.id) ? t.route.id : ""), h = /* @__PURE__ */ N({
			generator: Y.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Y.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), g = /* @__PURE__ */ N(!1), _ = /* @__PURE__ */ N(""), v = /* @__PURE__ */ P(null), y = /* @__PURE__ */ N(""), b = /* @__PURE__ */ P(), x = /* @__PURE__ */ N(!0), S = /* @__PURE__ */ N(!1), C = /* @__PURE__ */ N(0), w = K(() => p.value === "auto" || p.value === "hybrid"), T = /* @__PURE__ */ N({
			material: "",
			answer: ""
		}), ee = /* @__PURE__ */ N(""), E = null;
		Or(() => E?.abort());
		function te(e) {
			e.type === "stage" && (ee.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (T.value[e.section] += e.text), e.type === "reset" && (T.value[e.section] = "");
		}
		let D = /* @__PURE__ */ N([]), ne = /* @__PURE__ */ N([]), re = /* @__PURE__ */ N(), O = /* @__PURE__ */ N(""), ie = K(() => D.value.some((e) => e.uploading)), ae = K(() => C.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), oe = K(() => {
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
		}), se = K(() => {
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
		}), ce = K(() => se.value.filter((e) => e.kind === "image")), le = K(() => se.value.filter((e) => e.kind === "text")), ue = K(() => se.value.filter((e) => e.kind === "file"));
		function de(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function fe(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(Xl).join(",");
		}
		function pe(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function me(e) {
			let t = e.name || "附件";
			if (i.has(pe(t))) return t;
			let n = a[e.type];
			return n ? `${t}.${n}` : null;
		}
		function he(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function ge() {
			re.value?.click();
		}
		async function _e(e) {
			if (g.value || ie.value) return Wc("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				O.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (D.value.length >= Df) {
						O.value = `最多添加 ${Df} 个附件。`;
						break;
					}
					if (e.size > Of) {
						O.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						O.value = `附件内容为空：${t}`;
						continue;
					}
					let n = me(e);
					if (!n) {
						O.value = `暂不支持该文件类型：${t}`;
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
					D.value = [...D.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments" + (w.value ? "" : "?semantic=false"), t);
						D.value = D.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e);
					} catch (e) {
						D.value = D.value.filter((e) => e.key !== r.key), O.value = `${t}：${e.message}`;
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
			if (!(g.value || e.uploading) && (O.value = "", D.value = D.value.filter((t) => t.key !== e.key), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function Se(e, t = !1, n = !1) {
			if (g.value) return;
			if (ie.value) return Wc("附件仍在上传，请稍候");
			if (!e.trim()) return Wc("请先输入问题");
			n || Rl(window.innerWidth * .5, window.innerHeight * .36, .72);
			let r = D.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			y.value = "", v.value = null, g.value = !0, _.value = e.trim(), ne.value = r, x.value = t;
			let i = p.value;
			S.value = i.startsWith("compare");
			let a = !n && !S.value && w.value && h.value.generator === "lingshu";
			T.value = {
				material: "",
				answer: ""
			}, ee.value = "正在检索已发布资料", E = a ? new AbortController() : null;
			try {
				v.value = await $("/api/qa" + (i === "compare3" ? "/compare?expanded=true" : i === "compare" ? "/compare" : a ? "/stream" : ""), {
					question: _.value,
					reply_to: o.value?.id && (!m.value || o.value.topics.some((e) => e.id === m.value)) ? o.value.id : null,
					save_history: !n && d.value && Z.value?.role === "user",
					mode: S.value || ["trained", "local"].includes(i) ? "auto" : i,
					decision: n ? "local" : i === "trained" ? "trained" : i === "auto" ? "jev" : "local",
					context_entity: m.value || null,
					attachments: r.map((e) => e.id),
					...h.value,
					semantic: !n && w.value,
					rerank: !n && w.value && h.value.rerank,
					generator: n || !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator
				}, void 0, a ? {
					signal: E.signal,
					receive: te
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
				} : null, !t && f.value.trim() === _.value && (f.value = ""), D.value = [], O.value = "";
			} catch (e) {
				y.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				E = null, g.value = !1;
			}
		}
		function Ce(e) {
			u(), Se(n[e]);
		}
		function we(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function Te(e) {
			try {
				await navigator.clipboard.writeText(e), Wc("已复制回答");
			} catch {
				Wc("无法使用剪贴板，请选中文字复制");
			}
		}
		return wr(() => {
			if ($("/api/samples/ptbxl-00009").then((e) => b.value = e.wave).catch(() => {}), Yc.value || Jc.value) {
				let e = Yc.value;
				o.value = e?.parent || null, m.value = e?.topic || "", f.value = Jc.value, Jc.value = "", Yc.value = null, x.value = !1, document.getElementById("question")?.focus();
			} else Se(m.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(m.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : X(m.value) + "是什么意思？" : n[0], !m.value, !0);
		}), (e, t) => (z(), B("div", ku, [
			H("section", Au, [U(Ou), H("div", ju, [
				t[35] ||= H("h1", null, "心电知识问答", -1),
				t[36] ||= H("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
				H("form", {
					class: "composer",
					id: "qa",
					onSubmit: t[11] ||= _s((e) => Se(f.value), ["prevent"]),
					onDragover: t[12] ||= _s(() => {}, ["prevent"]),
					onDrop: ye
				}, [
					I(H("textarea", {
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => f.value = e,
						onKeydown: we,
						onPaste: be,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: m.value ? "输入关于" + F(X)(m.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, Mu), [[q, f.value]]),
					D.value.length ? (z(), B("div", Nu, [(z(!0), B(R, null, L(D.value, (e) => (z(), B("div", {
						class: "attachment",
						key: e.key
					}, [
						e.kind === "image" && e.url ? (z(), B("img", {
							key: 0,
							src: e.url,
							alt: e.name,
							loading: "lazy"
						}, null, 8, Pu)) : (z(), B("span", Fu, [e.uploading ? (z(), V(F(uc), {
							key: 0,
							size: 18,
							class: "spin"
						})) : e.kind === "image" ? (z(), V(F(oc), {
							key: 1,
							size: 19
						})) : (z(), V(F(rc), {
							key: 2,
							size: 19
						}))])),
						H("span", Iu, [H("b", { title: e.name }, A(e.name), 9, Lu), H("small", { title: e.warning || "" }, A(e.uploading ? "上传中…" : e.warning || he(e.size)), 9, Ru)]),
						H("button", {
							type: "button",
							class: "plain attachment-remove",
							"aria-label": "移除 " + e.name,
							disabled: g.value || e.uploading,
							onClick: (t) => xe(e)
						}, [U(F(Bc), { size: 15 })], 8, zu)
					]))), 128))])) : G("", !0),
					O.value ? (z(), B("p", Bu, A(O.value), 1)) : G("", !0),
					H("div", Vu, [
						H("button", {
							type: "button",
							class: "tool-select attach-btn",
							disabled: g.value || ie.value || D.value.length >= Df,
							title: "上传图片或文件，单个不超过 50 MB",
							"aria-label": "上传图片或文件，单个不超过 50 MB",
							onClick: ge
						}, [U(F(_c), { size: 17 }), H("span", null, "附件" + A(D.value.length ? ` ${D.value.length}/${Df}` : ""), 1)], 8, Hu),
						H("input", {
							ref_key: "attachmentInput",
							ref: re,
							id: "attachment-input",
							type: "file",
							multiple: "",
							hidden: "",
							accept: kf,
							onChange: ve
						}, null, 544),
						H("label", Uu, [
							U(F(Hs), { size: 17 }),
							H("span", null, A(r[p.value]), 1),
							U(F(Ks), { size: 14 }),
							I(H("select", {
								id: "mode",
								disabled: g.value,
								"onUpdate:modelValue": t[1] ||= (e) => p.value = e,
								"aria-label": "检索方式"
							}, [(z(), B(R, null, L(r, (e, t) => H("option", {
								value: t,
								key: t
							}, A(e), 9, Gu)), 64))], 8, Wu), [[ss, p.value]])
						]),
						H("label", Ku, [
							m.value ? (z(), V(F(Bs), {
								key: 1,
								size: 16
							})) : (z(), V(F(bc), {
								key: 0,
								size: 16
							})),
							H("span", null, A(m.value ? F(X)(m.value) : "关联术语"), 1),
							I(H("select", {
								id: "context",
								disabled: g.value,
								onChange: c,
								"aria-label": "上下文术语",
								"onUpdate:modelValue": t[2] ||= (e) => m.value = e
							}, [t[17] ||= H("option", { value: "" }, "无指定术语", -1), (z(!0), B(R, null, L(F(Vc), (e) => (z(), B("option", {
								value: e.id,
								key: e.id
							}, A(e.name), 9, Ju))), 128))], 40, qu), [[ss, m.value]])
						]),
						H("details", Yu, [H("summary", Xu, [U(F(jc), { size: 17 })]), H("div", Zu, [
							H("label", null, [t[21] ||= W("回答生成", -1), H("select", {
								id: "generator",
								value: !w.value && h.value.generator === "lingshu" ? "extract" : h.value.generator,
								onChange: t[3] ||= (e) => h.value.generator = e.target.value
							}, [
								H("option", {
									value: "lingshu",
									disabled: !w.value
								}, "Lingshu-32B · 流式", 8, $u),
								t[18] ||= H("option", { value: "extract" }, "资料摘要", -1),
								t[19] ||= H("option", { value: "ollama" }, "Ollama", -1),
								t[20] ||= H("option", { value: "lora" }, "LoRA", -1)
							], 40, Qu)]),
							H("label", null, [t[23] ||= W("SAG2 本地评分", -1), I(H("select", {
								id: "scorer",
								"onUpdate:modelValue": t[4] ||= (e) => h.value.scorer = e
							}, [...t[22] ||= [
								H("option", { value: "rules" }, "原规则", -1),
								H("option", { value: "seeds" }, "模型评分", -1),
								H("option", { value: "rule_rerank" }, "规则评分与重排", -1),
								H("option", { value: "trained" }, "模型评分与重排", -1)
							]], 512), [[ss, h.value.scorer]])]),
							H("label", null, [t[24] ||= W("候选上限", -1), I(H("input", {
								id: "budget",
								type: "number",
								required: "",
								min: "1",
								max: "48",
								"onUpdate:modelValue": t[5] ||= (e) => h.value.candidate_limit = e
							}, null, 512), [[
								q,
								h.value.candidate_limit,
								void 0,
								{ number: !0 }
							]])]),
							H("label", null, [t[25] ||= W("引用上限", -1), I(H("input", {
								id: "limit",
								type: "number",
								required: "",
								min: "1",
								max: "12",
								"onUpdate:modelValue": t[6] ||= (e) => h.value.limit = e
							}, null, 512), [[
								q,
								h.value.limit,
								void 0,
								{ number: !0 }
							]])]),
							H("label", null, [t[27] ||= W("复核方式", -1), I(H("select", {
								id: "reviewer",
								"onUpdate:modelValue": t[7] ||= (e) => h.value.reviewer = e
							}, [...t[26] ||= [H("option", { value: "none" }, "规则校验", -1), H("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[ss, h.value.reviewer]])]),
							F(Y).models?.reranker?.enabled && w.value ? (z(), B("label", ed, [t[30] ||= W(" Qwen 重排 ", -1), I(H("select", {
								id: "rerank",
								"onUpdate:modelValue": t[8] ||= (e) => h.value.rerank = e
							}, [
								H("option", {
									value: "jev",
									disabled: !F(Y).models?.reranker?.adaptive
								}, "JEV 按需决定", 8, td),
								t[28] ||= H("option", { value: !0 }, "全量重排", -1),
								t[29] ||= H("option", { value: !1 }, "关闭重排", -1)
							], 512), [[ss, h.value.rerank]])])) : G("", !0),
							H("div", null, [H("label", null, [I(H("input", {
								type: "checkbox",
								id: "relation",
								"onUpdate:modelValue": t[9] ||= (e) => h.value.relation_lookup = e
							}, null, 512), [[is, h.value.relation_lookup]]), t[31] ||= W("补查中间关系", -1)]), H("label", null, [I(H("input", {
								type: "checkbox",
								id: "endpoint",
								"onUpdate:modelValue": t[10] ||= (e) => h.value.endpoint_lookup = e
							}, null, 512), [[is, h.value.endpoint_lookup]]), t[32] ||= W("补查终点定义", -1)])]),
							t[33] ||= H("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
						])]),
						H("button", {
							id: "go",
							class: "primary",
							disabled: g.value || ie.value
						}, [W(A(g.value ? "检索中" : "提问") + " ", 1), U(F(Rs), { size: 18 })], 8, nd)
					])
				], 32),
				w.value ? (z(), B("p", rd, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : G("", !0),
				F(Z)?.role === "user" ? (z(), B("label", id, [I(H("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[13] ||= (e) => d.value = e,
					disabled: g.value
				}, null, 8, ad), [[is, d.value]]), t[34] ||= W("保存到历史问答 · 不保存附件内容", -1)])) : G("", !0)
			])]),
			o.value ? (z(), B("section", od, [H("div", sd, [
				H("strong", null, A(s.value ? "请选择指代对象" : m.value ? "正在追问" : "继续追问"), 1),
				H("a", {
					href: "#history/" + o.value.id,
					title: o.value.question
				}, A(o.value.question), 9, cd),
				H("button", {
					type: "button",
					class: "plain",
					disabled: g.value,
					onClick: u
				}, [U(F(Bc), { size: 14 }), t[37] ||= W("新话题 ", -1)], 8, ld)
			]), H("div", ud, [(z(!0), B(R, null, L(o.value.topics, (e) => (z(), B("button", {
				key: e.id,
				disabled: g.value,
				"aria-pressed": m.value === e.id,
				onClick: (t) => l(e.id)
			}, [W(A(e.name) + " ", 1), U(F(Ls), { size: 14 })], 8, dd))), 128)), H("small", null, A(s.value ? "选中后确认上方问题，再点提问。" : m.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : G("", !0),
			H("div", fd, [H("section", pd, [
				_.value ? (z(), B("div", md, [H("div", hd, [
					x.value ? (z(), B("span", gd, "示例")) : G("", !0),
					H("h2", null, A(_.value), 1),
					v.value?.conversation?.parent_id && !s.value ? (z(), B("a", {
						key: 1,
						class: "tag",
						href: "#history/" + v.value.conversation.parent_id
					}, "承接上一问 · " + A(v.value.conversation.context_entity ? F(X)(v.value.conversation.context_entity) : "多项追问"), 9, _d)) : G("", !0)
				]), ne.value.length ? (z(), B("div", vd, [(z(!0), B(R, null, L(ne.value, (e) => (z(), B("a", {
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
				})), W(A(e.name), 1)], 8, yd))), 128))])) : G("", !0)])) : G("", !0),
				g.value ? (z(), B("div", bd, [
					H("div", xd, [H("div", Sd, [
						U(F(Fs), { size: 20 }),
						W(A(ee.value), 1),
						t[38] ||= H("span", { class: "dots" }, "…", -1)
					]), F(E) ? (z(), B("button", {
						key: 0,
						type: "button",
						onClick: t[14] ||= (e) => F(E).abort()
					}, "停止生成")) : G("", !0)]),
					T.value.material ? (z(), B("p", Cd, A(T.value.material), 1)) : G("", !0),
					T.value.answer ? (z(), B("p", wd, A(T.value.answer), 1)) : G("", !0)
				])) : y.value ? (z(), B("div", Td, [
					t[39] ||= H("h3", null, "查询未完成", -1),
					H("p", null, A(y.value), 1),
					o.value ? G("", !0) : (z(), B("p", Ed, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					H("button", { onClick: t[15] ||= (e) => Se(_.value) }, "重新查询")
				])) : G("", !0),
				s.value ? (z(), B("div", Dd, [...t[40] ||= [H("h3", null, "需要补充", -1), H("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : G("", !0),
				v.value && S.value && !s.value ? (z(), B("div", {
					key: 4,
					innerHTML: F(nu)(v.value)
				}, null, 8, Od)) : G("", !0),
				(z(!0), B(R, null, L(oe.value, ({ a: e, title: n, parts: r, keywords: i }) => (z(), B("article", {
					class: "panel answer-card",
					key: n
				}, [
					H("div", kd, [H("div", Ad, [
						H("span", jd, [U(F(Mc), { size: 18 })]),
						H("h2", null, A(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (z(), B("span", {
							key: 0,
							class: k(["verdict", e.status])
						}, [e.status === "answered" ? (z(), V(F(Gs), {
							key: 0,
							size: 15
						})) : G("", !0), W(A(F(tl)[e.status] || e.status), 1)], 2)) : G("", !0)
					]), H("button", {
						class: "plain",
						"aria-label": "复制回答",
						title: "复制回答",
						onClick: (t) => Te([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
					}, [U(F(Zs), { size: 17 })], 8, Md)]),
					e.lead && e.lead.text !== e.answer ? (z(), B("section", Nd, [
						t[41] ||= H("h3", null, "Lingshu · 要点摘录", -1),
						H("p", Pd, A(e.lead.text), 1),
						(z(!0), B(R, null, L(e.lead.citations, (t) => (z(), B("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + A(e.citations.findIndex((e) => e.id === t) + 1), 9, Fd))), 128))
					])) : G("", !0),
					e.material_answer ? (z(), B("section", Id, [
						t[42] ||= H("h3", null, "附件解读 · Lingshu-32B", -1),
						H("p", Ld, A(e.material_answer), 1),
						t[43] ||= H("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : G("", !0),
					e.trace.lingshu?.material === "fallback" ? (z(), B("p", Rd, " 附件解读未完成，可查看下方原始附件。 ")) : G("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (z(), B("p", zd, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : G("", !0),
					(z(!0), B(R, null, L(r, (t, n) => (z(), B("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (z(), B("h3", Bd, A(n + 1) + ". " + A(t.question), 1)) : G("", !0),
						t.trace.decision?.mode ? (z(), B("small", Vd, A(F(eu)(t.trace)), 1)) : G("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (z(), B("p", Hd, A(t.answer), 1)) : (z(), B("p", Ud, "知识库未检索到直接依据。")),
						t.claims.length ? (z(), B("div", Wd, [t.trace.paths?.length && t.trace.entities.length ? (z(), B("a", {
							key: 0,
							class: "proof-link",
							href: fe(t.trace)
						}, "查看证据路径 →", 8, Gd)) : G("", !0), (z(!0), B(R, null, L(de(t, e), (e) => (z(), B("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							H("b", null, A(e.n), 1),
							W(A(F(al)(e)) + " · 第 " + A(e.id.split(".").pop()) + " 段 ", 1),
							U(F(Ls), { size: 14 })
						], 8, Kd))), 128))])) : G("", !0)
					]))), 128)),
					e.status === "answered" && i.length && F(Y).textbooks?.books ? (z(), B("div", qd, [
						U(F(Bs), { size: 16 }),
						t[44] ||= W(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (z(), B("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(F(X)(i[0]))
						}, "语义查原文 ↗", 8, Jd)) : G("", !0),
						(z(!0), B(R, null, L(i, (e) => (z(), B("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(F(X)(e))
						}, A(F(X)(e)) + " ↗", 9, Yd))), 128))
					])) : G("", !0),
					H("details", Xd, [H("summary", null, [
						t[45] ||= H("span", { class: "trace-title" }, "检索过程", -1),
						H("span", null, A(e.trace.selected?.toUpperCase() || "分流") + "　·　" + A(e.trace.elapsed_ms) + " ms", 1),
						U(F(Ks), { size: 16 })
					]), (z(!0), B(R, null, L(r, (e, t) => (z(), B("div", {
						key: t,
						class: "trace-inner"
					}, [
						H("b", null, A(t + 1) + "　" + A(e.trace.selected?.toUpperCase() || "未检索") + "　" + A(e.trace.generator) + "　" + A(e.trace.entities.map(F(X)).join("、")), 1),
						H("div", { innerHTML: F(tu)(e.trace) }, null, 8, Zd),
						e.trace.candidates ? (z(), B("p", Qd, " 召回 " + A(e.trace.candidates.retrieved) + " 段，候选 " + A(e.trace.candidates.eligible) + " 段。 ", 1)) : G("", !0),
						H("p", $d, A(e.trace.fallback ? "图服务不可用，已回退。" : "") + A(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + A(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						H("div", { innerHTML: F($l)(e.trace) }, null, 8, ef),
						(z(!0), B(R, null, L(e.trace.paths, (e, t) => (z(), B("div", {
							class: "edge",
							key: t
						}, [
							H("a", { href: "#wiki/" + e.from }, A(F(X)(e.from)), 9, tf),
							W(" → " + A(e.predicate) + " → ", 1),
							H("a", { href: "#wiki/" + e.to }, A(F(X)(e.to)), 9, nf),
							H("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, rf)
						]))), 128))
					]))), 128))])
				]))), 128)),
				v.value && se.value.length ? (z(), B("section", af, [
					H("div", of, [H("h3", null, [U(F(_c), { size: 19 }), t[46] ||= W("附件参考", -1)]), H("small", sf, A(se.value.length) + " 条", 1)]),
					t[47] ||= H("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					ce.value.length ? (z(), B("div", cf, [(z(!0), B(R, null, L(ce.value, (e) => (z(), B("a", {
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
					}, null, 8, uf), H("span", null, A(e.name), 1)], 8, lf))), 128))])) : G("", !0),
					le.value.length ? (z(), B("div", df, [(z(!0), B(R, null, L(le.value, (e) => (z(), B("article", {
						class: "attachment-text",
						key: e.id
					}, [H("div", ff, [H("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [U(F(rc), { size: 15 }), W(A(e.name), 1)], 8, pf), H("small", mf, A(e.match === "preview" ? "正文预览" : e.section), 1)]), H("p", null, A(e.text), 1)]))), 128))])) : G("", !0),
					ue.value.length ? (z(), B("div", hf, [(z(!0), B(R, null, L(ue.value, (e) => (z(), B("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [U(F(rc), { size: 15 }), W(A(e.name), 1)], 8, gf))), 128))])) : G("", !0)
				])) : v.value && ne.value.length ? (z(), B("section", _f, [H("h3", null, [U(F(_c), { size: 19 }), t[48] ||= W("附件参考", -1)]), t[49] ||= H("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : G("", !0),
				H("section", vf, [t[50] ||= H("h3", null, "术语速查", -1), H("div", yf, [(z(!0), B(R, null, L([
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
				].filter((e) => F(Uc).has(e)), (e) => (z(), B("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, A(F(X)(e)), 9, bf))), 128))])])
			]), H("aside", xf, [H("section", Sf, [H("div", Cf, [H("h3", null, [U(F(lc), { size: 19 }), t[51] ||= W("推荐问题", -1)]), H("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => C.value = 1 - C.value
			}, [U(F(wc), { size: 14 }), t[52] ||= W("换一换", -1)])]), U(io, {
				name: "page",
				mode: "out-in"
			}, {
				default: Ln(() => [(z(), B("div", { key: C.value }, [(z(!0), B(R, null, L(ae.value, (e) => (z(), B("button", {
					class: "example",
					disabled: g.value || ie.value,
					key: e,
					"data-ask": e,
					onClick: (t) => Ce(e)
				}, [W(A(n[e]), 1), U(F(Ls), { size: 16 })], 8, wf))), 128))]))]),
				_: 1
			})]), H("a", Tf, [
				H("div", Ef, [t[53] ||= H("small", null, "PTB-XL　/　00009", -1), U(F(Ls), { size: 20 })]),
				t[54] ||= H("h3", null, "从一段心电波形开始", -1),
				b.value ? (z(), V(vu, {
					key: 0,
					wave: b.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : G("", !0),
				t[55] ||= H("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-90d75a94"]]), jf = { class: "heading" }, Mf = { key: 0 }, Nf = { class: "grid reverse" }, Pf = { class: "panel directory" }, Ff = { class: "search-field" }, If = {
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
		let t = e.route.id || "ECG", n = /* @__PURE__ */ N(""), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ P(null), a = /* @__PURE__ */ P([]), o = /* @__PURE__ */ N("本地发布记录"), s = /* @__PURE__ */ N(""), c = K(() => [...new Set(Vc.value.map((e) => e.kind))]), l = K(() => {
			let e = il(r.value);
			return Vc.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => il(t).includes(e))));
		}), u = K(() => new Set(i.value.definitions.map((e) => e.citation))), d = K(() => [...i.value.sections].sort((e, t) => Number(u.value.has(t.citation)) - Number(u.value.has(e.citation))));
		async function f() {
			s.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await $(e), n = t.relations;
				if (Y.value.neo4j === "ready") try {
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
		return wr(f), (e, m) => (z(), B("div", null, [H("div", jf, [m[2] ||= H("h1", null, "术语百科", -1), F(Y).inventory ? (z(), B("p", Mf, A(F(Vc).length.toLocaleString()) + " 个术语 · " + A(F(Y).published_sources.toLocaleString()) + " 条来源记录 · " + A(F(Y).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : G("", !0)]), H("div", Nf, [H("aside", Pf, [
			H("label", Ff, [U(F(Ec), { size: 17 }), I(H("input", {
				id: "filter",
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[q, r.value]])]),
			I(H("select", {
				id: "term-kind",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [m[3] ||= H("option", { value: "" }, "全部类别", -1), (z(!0), B(R, null, L(c.value, (e) => (z(), B("option", { key: e }, A(e), 1))), 128))], 512), [[ss, n.value]]),
			H("div", If, [(z(!0), B(R, null, L(l.value, (e) => (z(), B("button", {
				class: k({ sel: e.id === F(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => p(e.id)
			}, [W(A(e.name) + " ", 1), H("small", null, A(e.id), 1)], 10, Lf))), 128)), l.value.length ? G("", !0) : (z(), B("p", Rf, "暂无匹配条目"))])
		]), H("div", zf, [s.value ? (z(), B("section", Bf, [W(A(s.value) + " ", 1), H("button", { onClick: f }, "重试")])) : i.value ? (z(), B(R, { key: 1 }, [H("section", Vf, [
			H("div", Hf, [H("h2", null, [W(A(i.value.name) + " ", 1), H("span", Uf, A(i.value.kind), 1)]), H("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [m[4] ||= W("围绕此术语提问 ", -1), U(F(Is), { size: 16 })], 8, Wf)]),
			i.value.kind === "HPO 关联索引" ? (z(), B("p", Gf, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : G("", !0),
			H("p", Kf, "名称与别名　" + A(i.value.aliases.join(" / ")), 1),
			(z(!0), B(R, null, L(d.value, (e) => (z(), B("div", {
				class: "line",
				key: e.citation
			}, [
				H("small", null, A(u.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				H("p", null, A(e.text), 1),
				H("button", {
					class: "ref",
					"data-ref": e.citation
				}, A(F(al)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, qf)
			]))), 128)),
			(z(!0), B(R, null, L(i.value.misconceptions, (e) => (z(), B("blockquote", { key: e.citation }, [W(" 易混点　" + A(e.text) + " ", 1), H("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, Jf)]))), 128))
		]), H("section", Yf, [
			H("div", Xf, [
				H("h2", null, [U(F(zc), { size: 21 }), m[5] ||= W("关系图谱", -1)]),
				H("span", Zf, A(o.value), 1),
				H("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, Qf)
			]),
			a.value.length ? (z(), B("div", $f, [(z(!0), B(R, null, L(a.value, (e, n) => (z(), B("div", {
				class: "connection",
				key: n
			}, [
				H("a", {
					class: k(["concept", { selected: e.from === F(t) }]),
					href: "#wiki/" + e.from
				}, [H("small", null, A(F(Uc).get(e.from)?.kind), 1), H("b", null, A(F(X)(e.from)), 1)], 10, ep),
				H("div", tp, [
					H("span", null, A(e.relation), 1),
					m[6] ||= H("div", { class: "arrow" }, null, -1),
					H("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, np)
				]),
				H("a", {
					class: k(["concept", { selected: e.to === F(t) }]),
					href: "#wiki/" + e.to
				}, [H("small", null, A(F(Uc).get(e.to)?.kind), 1), H("b", null, A(F(X)(e.to)), 1)], 10, rp)
			]))), 128))])) : (z(), B("p", ip, "暂无已发布的关系。")),
			H("div", ap, [m[7] ||= W(" 同段出现 ", -1), (z(!0), B(R, null, L(i.value.related, (e) => (z(), B("a", {
				key: e,
				href: "#wiki/" + e
			}, A(F(X)(e)), 9, op))), 128))])
		])], 64)) : (z(), B("p", sp, "正在查找术语…"))])])]));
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
}, Hp = ["href"], Up = { class: "cover" }, Wp = { class: "muted" }, Gp = { class: "spread" }, Kp = { class: "panel" }, qp = ["href"], Jp = ["href"], Yp = /*#__PURE__*/ cl({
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
		wr(async () => {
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
		return (e, t) => (z(), B("div", lp, [
			H("div", up, [t[7] ||= H("h1", null, "开放教材库", -1), c.value ? (z(), B("p", dp, A(Object.keys(s.value).length) + " 本教材 · " + A(c.value.chapters) + " 章 · " + A(c.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : G("", !0)]),
			H("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: _s(m, ["prevent"])
			}, [
				H("div", fp, [
					H("label", null, [t[9] ||= W("教材", -1), I(H("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= H("option", { value: "" }, "全部教材", -1), (z(!0), B(R, null, L(s.value, (e, t) => (z(), B("option", {
						value: t,
						key: t
					}, A(e.name), 9, pp))), 128))], 544), [[ss, n.value]])]),
					H("label", null, [t[11] ||= W("章节", -1), I(H("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= H("option", { value: "" }, "全部章节", -1), (z(!0), B(R, null, L(d.value, (e, t) => (z(), B("option", {
						key: t,
						value: t
					}, " 第 " + A(e.number) + " 章 · " + A(e.name), 9, hp))), 128))], 8, mp), [[ss, r.value]])]),
					H("label", null, [t[12] ||= W("正文检索", -1), I(H("input", {
						"onUpdate:modelValue": t[3] ||= (e) => i.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[q, i.value]])]),
					H("button", gp, [U(F(Ec), { size: 16 }), t[13] ||= W("检索", -1)])
				]),
				H("div", _p, [
					H("label", null, [I(H("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => a.value = e
					}, null, 512), [[is, a.value]]), t[14] ||= W(" WeMM 语义检索", -1)]),
					c.value?.vectors ? (z(), B("small", vp, "已索引 " + A(c.value.vectors.indexed.toLocaleString()) + " / " + A(c.value.count.toLocaleString()) + " 段", 1)) : G("", !0),
					a.value ? (z(), B("small", yp, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : G("", !0)
				]),
				H("div", bp, [t[15] ||= H("small", null, "常用主题", -1), (z(), B(R, null, L([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => H("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => g(e)
				}, A(e), 9, xp)), 64))])
			], 32),
			u.value ? (z(), B("p", Sp, [W(A(u.value) + " ", 1), t[16] ||= H("a", { href: "/ui/books.html" }, "回到目录", -1)])) : l.value ? (z(), B(R, { key: 1 }, [
				H("div", Cp, [H("h2", wp, A(l.value.total ? (l.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + l.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= H("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				l.value.vectors && !l.value.vectors.candidates ? (z(), B("p", Tp, " 未取得可用的语义候选，已按关键词搜索。 ")) : G("", !0),
				l.value.vectors?.status === "partial" ? (z(), B("p", Ep, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : G("", !0),
				H("div", Dp, [(z(!0), B(R, null, L(l.value.items, (e) => (z(), B("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					H("div", Op, [H("h3", null, A(s.value[e.book].name) + " · 第 " + A(s.value[e.book].chapters[e.chapter].number) + " 章 " + A(s.value[e.book].chapters[e.chapter].name), 1), H("span", kp, "本地段号 " + A(e.seq), 1)]),
					H("small", null, A(e.part) + "　" + A(e.heading), 1),
					e.summary ? (z(), B("blockquote", Ap, "中文摘要　" + A(e.summary), 1)) : G("", !0),
					H("p", jp, A(e.body), 1),
					H("div", Mp, [H("small", null, A(s.value[e.book].title) + " · Open RN · " + A(s.value[e.book].year) + " · CC BY 4.0", 1), H("div", Np, [
						H("a", { href: p({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, Pp),
						H("a", { href: p({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Fp),
						H("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, Ip)
					])])
				]))), 128)), l.value.items.length ? G("", !0) : (z(), B("p", Lp, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				l.value.total > 8 || F(o) ? (z(), B("div", Rp, [
					H("button", {
						id: "prev",
						disabled: F(o) < 8,
						onClick: t[5] ||= (e) => h(-8)
					}, [U(F(qs), { size: 17 }), t[18] ||= W("上一页", -1)], 8, zp),
					W(A(1 + Math.floor(F(o) / 8)) + " / " + A(Math.ceil(l.value.total / 8)), 1),
					H("button", {
						id: "next",
						disabled: F(o) + 8 >= l.value.total,
						onClick: t[6] ||= (e) => h(8)
					}, [t[19] ||= W(" 下一页", -1), U(F(Js), { size: 17 })], 8, Bp)
				])) : G("", !0)
			], 64)) : c.value ? (z(), B("div", Vp, [(z(!0), B(R, null, L(Object.entries(s.value), ([e, t], n) => (z(), B("a", {
				class: "panel bookcard",
				key: e,
				href: p({ book: e }),
				style: fe({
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
			}, [H("div", Up, [(z(), V(Fr(f[n]), {
				size: 42,
				"stroke-width": 1.35
			})), H("span", null, "OPEN RN　/　0" + A(n + 1), 1)]), H("div", null, [
				H("small", null, A(t.year) + " · " + A(t.edition) + " edition", 1),
				H("h2", null, A(t.name), 1),
				H("div", Wp, A(t.title), 1),
				H("div", Gp, [W(A(Object.keys(t.chapters).length) + " 章 · " + A(t.count.toLocaleString()) + " 段 ", 1), U(F(Is), { size: 17 })])
			])], 12, Hp))), 128))])) : G("", !0),
			t[22] ||= H("div", { class: "spread" }, [H("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), H("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			H("details", Kp, [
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
					}, A(e.title), 9, qp),
					W(" · " + A(e.year) + " · " + A(e.editors.join(" & ")) + " (eds.) · ", 1),
					H("a", {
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
}, sm = { class: "spread line" }, cm = ["href"], lm = { class: "panel" }, um = { id: "prediction" }, dm = { class: "muted" }, fm = { class: "spread" }, pm = { class: "meter" }, mm = { class: "spread" }, hm = ["href"], gm = { key: 1 }, _m = { key: 0 }, vm = {
	key: 1,
	class: "line"
}, ym = { class: "panel" }, bm = { class: "row" }, xm = ["disabled"], Sm = {
	id: "importStatus",
	role: "status"
}, Cm = {
	key: 2,
	class: "loading"
}, wm = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ N("0,1,2"), r = /* @__PURE__ */ N(t), i = /* @__PURE__ */ N([]), a = /* @__PURE__ */ N({}), o = /* @__PURE__ */ P(), s = /* @__PURE__ */ P(), c = /* @__PURE__ */ N(), l = /* @__PURE__ */ N(!1), u = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(""), f = /* @__PURE__ */ N(!1), p = /* @__PURE__ */ N(null), m = [];
		function h() {
			m.forEach((e) => e()), m = p.value ? [...p.value.querySelectorAll(".panel")].map((e) => Yl(e, 2.4)) : [];
		}
		let g = K(() => n.value === "all" ? s.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function _() {
			d.value = "";
			try {
				[i.value, a.value, o.value] = await Promise.all([
					$("/api/samples"),
					$("/api/ecg/model"),
					$("/api/samples/" + encodeURIComponent(t))
				]), s.value = o.value, await Cn(), h();
			} catch (e) {
				d.value = e.message;
			}
		}
		function v() {
			r.value === t ? (s.value = o.value, u.value = "", n.value = "0,1,2", Rl(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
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
		return wr(_), Or(() => m.forEach((e) => e())), (e, m) => (z(), B("div", null, [m[16] ||= H("div", { class: "heading" }, [H("h1", null, "十二导联心电样例"), H("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), d.value ? (z(), B("section", Xp, [W(A(d.value) + " ", 1), H("button", { onClick: _ }, "重试")])) : s.value ? (z(), B("div", Zp, [H("section", Qp, [
			H("div", $p, [H("div", em, [I(H("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: l.value,
				"onUpdate:modelValue": m[0] ||= (e) => r.value = e,
				onChange: v
			}, [(z(!0), B(R, null, L(i.value, (e) => (z(), B("option", {
				value: e.id,
				key: e.id
			}, A(e.id.toUpperCase()), 9, nm))), 128)), r.value === "file" ? (z(), B("option", rm, "已导入教学波形")) : G("", !0)], 40, tm), [[ss, r.value]]), I(H("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": m[1] ||= (e) => n.value = e
			}, [
				m[4] ||= H("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				m[5] ||= H("option", { value: "3,4,5" }, "加压导联", -1),
				m[6] ||= H("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				m[7] ||= H("option", { value: "all" }, "全部 12 导联", -1),
				(z(!0), B(R, null, L(s.value.wave.leads, (e, t) => (z(), B("option", {
					key: t,
					value: String(t)
				}, A(e), 9, im))), 128))
			], 512), [[ss, n.value]])]), H("button", {
				class: "btn",
				onClick: m[2] ||= (e) => f.value = !f.value
			}, [(z(), V(Fr(f.value ? F(vc) : F(yc)), { size: 15 })), W(A(f.value ? "停止扫描" : "扫描波形"), 1)])]),
			H("p", am, A(r.value === "file" ? "当前显示导入文件 " + s.value.filename : "当前显示公开样例 " + F(t).toUpperCase()), 1),
			H("div", om, [(z(), V(vu, {
				key: n.value + r.value,
				wave: s.value.wave,
				indices: g.value,
				playing: f.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			H("div", sm, [m[8] ||= H("small", null, "10 秒　/　100 Hz　/　mV", -1), I(H("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: o.value.source
			}, "PTB-XL 1.0.3 ↗", 8, cm), [[Co, r.value !== "file"]])])
		]), H("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: p
		}, [H("section", lm, [H("h2", null, [U(F(Tc), { size: 20 }), m[9] ||= W("模型候选标签", -1)]), H("div", um, [
			H("p", dm, A(s.value.inference.model_version || a.value.status) + " · 分数非诊断概率", 1),
			(z(!0), B(R, null, L(s.value.inference.candidates, (e) => (z(), B("div", {
				class: "line",
				key: e.entity
			}, [
				H("div", fm, [H("b", null, A(e.label) + "　" + A(F(X)(e.entity)), 1), H("strong", null, A(e.score.toFixed(3)), 1)]),
				H("div", pm, [H("i", { style: fe({ width: e.score * 100 + "%" }) }, null, 4)]),
				H("div", mm, [H("small", null, "阈值 " + A(e.threshold.toFixed(3)), 1), e.wiki_url ? (z(), B("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, hm)) : (z(), B("span", gm, "暂无词条"))])
			]))), 128)),
			s.value.inference.candidates.length ? G("", !0) : (z(), B("p", _m, A(s.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			s.value.dataset_annotations ? (z(), B("details", vm, [m[10] ||= H("summary", null, "数据集原始标注", -1), H("pre", null, A(JSON.stringify(s.value.dataset_annotations, null, 2)), 1)])) : G("", !0)
		])]), H("section", ym, [
			m[13] ||= H("h3", null, "导入教学波形", -1),
			m[14] ||= H("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			H("div", bm, [H("button", {
				id: "save",
				onClick: y
			}, [U(F($s), { size: 15 }), m[11] ||= W("导出示例", -1)]), H("button", {
				class: "primary",
				id: "open",
				onClick: m[3] ||= (e) => c.value.click(),
				disabled: l.value
			}, [U(F(Lc), { size: 15 }), m[12] ||= W("导入分析 ", -1)], 8, xm)]),
			H("input", {
				ref_key: "file",
				ref: c,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: b
			}, null, 544),
			H("p", Sm, A(u.value), 1)
		])], 512)])) : (z(), B("div", Cm, [U(F(Fs)), m[15] ||= W("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function Tm() {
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
var Em = { class: "stack evaluate" }, Dm = {
	__name: "Evaluation",
	setup(e) {
		return wr(Tm), (e, t) => (z(), B("div", Em, [...t[0] ||= [H("div", { class: "spread" }, [H("div", null, [H("h1", null, "多跳问题完整回答率"), H("p", {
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
}, Om = { class: "network-view" }, km = {
	key: 0,
	class: "panel atlas"
}, Am = { class: "spread atlas-tools" }, jm = ["value"], Mm = ["value"], Nm = {
	class: "levels",
	"aria-label": "展开层数"
}, Pm = [
	"data-depth",
	"aria-pressed",
	"onClick"
], Fm = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Im = {
	key: 0,
	class: "panel"
}, Lm = {
	key: 1,
	id: "exploreArea"
}, Rm = { class: "atlas-grid" }, zm = { class: "map-wrap" }, Bm = { class: "map-key" }, Vm = { key: 0 }, Hm = { class: "spread" }, Um = { class: "tag" }, Wm = { class: "row map-nav" }, Gm = ["href"], Km = ["href"], qm = ["href"], Jm = { key: 0 }, Ym = ["data-index"], Xm = ["data-select", "onClick"], Zm = ["data-select", "onClick"], Qm = ["data-ref"], $m = {
	key: 1,
	class: "muted"
}, eh = { class: "map-note" }, th = { key: 1 }, nh = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (Uc.value.has("QT") ? "QT" : Vc.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ N(2), i = /* @__PURE__ */ P(null), a = /* @__PURE__ */ P(null), o = /* @__PURE__ */ N(""), s = /* @__PURE__ */ N(), c = /* @__PURE__ */ N(), l = K(() => i.value?.source === "sqlite"), u = 0, d = null;
		function f(e) {
			location.hash = "network/" + e.target.value;
		}
		function p(e, t, r, i) {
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
		async function m(e) {
			let l = ++u;
			r.value = e, i.value = null, o.value = "", a.value = null;
			try {
				let r = await $("/api/explore/" + encodeURIComponent(t) + "?depth=" + e);
				if (l !== u) return;
				i.value = r, await Cn(), l === u && s.value && (Ql(s.value, r, n, p), d?.(), d = c.value ? Yl(c.value, 2.2) : null);
			} catch (e) {
				u === l && (o.value = e.message);
			}
		}
		return wr(() => {
			t && m(n.size > 2 ? 3 : 2);
		}), Or(() => {
			u++, d?.();
		}), (e, u) => (z(), B("div", Om, [u[6] ||= H("div", { class: "heading" }, [H("h1", null, "心电知识图谱"), H("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), F(t) ? (z(), B("section", km, [H("div", Am, [
			H("label", null, [u[1] ||= W("中心术语 ", -1), H("select", {
				id: "origin",
				value: F(t),
				onChange: f
			}, [(z(!0), B(R, null, L(F(Vc), (e) => (z(), B("option", {
				key: e.id,
				value: e.id
			}, A(e.name) + " · " + A(e.id), 9, Mm))), 128))], 40, jm)]),
			H("div", Nm, [(z(), B(R, null, L([
				1,
				2,
				3
			], (e) => H("button", {
				key: e,
				"data-depth": e,
				"aria-pressed": r.value === e,
				onClick: (t) => m(e)
			}, A(e) + " 层 ", 9, Pm)), 64))]),
			H("span", Fm, A(i.value ? (l.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : o.value ? "读取失败" : "正在查询…"), 1)
		]), o.value ? (z(), B("p", Im, [W(A(o.value) + " ", 1), H("button", {
			id: "reloadMap",
			onClick: u[0] ||= (e) => m(r.value)
		}, "重试")])) : i.value ? (z(), B("div", Lm, [H("div", Rm, [H("div", zm, [
			(z(), B("svg", {
				ref_key: "svg",
				ref: s,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			H("div", Bm, [
				u[2] ||= H("span", null, "中心", -1),
				u[3] ||= H("span", null, "直接关联", -1),
				u[4] ||= H("span", null, "间接关联", -1),
				F(n).size ? (z(), B("span", Vm, "引用路径")) : G("", !0)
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
			H("div", Hm, [H("h2", null, A(a.value.n.name), 1), H("span", Um, A(a.value.n.kind), 1)]),
			H("div", Wm, [
				H("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Gm),
				H("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, Km),
				a.value.n.id === F(t) ? G("", !0) : (z(), B("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, qm))
			]),
			(z(!0), B(R, null, L(a.value.groups, (e) => (z(), B("section", {
				key: a.value.n.id + e.path,
				class: k({ "route-proof": e.path })
			}, [
				H("h3", null, A(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && F(n).size !== e.list.length ? (z(), B("small", Jm, "当前层数或版本未覆盖全部引用，请重新核对。")) : G("", !0),
				(z(!0), B(R, null, L(e.list, (e) => (z(), B("div", {
					key: F(Xl)(e),
					"data-index": [...F(n)].indexOf(F(Xl)(e)) + 1,
					class: k(["fact", { picked: e === a.value.focus }])
				}, [H("div", null, [
					H("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, A(F(X)(e.from)), 9, Xm),
					H("span", null, A(e.predicate) + " → ", 1),
					H("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, A(F(X)(e.to)), 9, Zm)
				]), H("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + A(e.support.split(".").pop()) + " 段 ↗ ", 9, Qm)], 10, Ym))), 128)),
				!e.path && !e.list.length ? (z(), B("p", $m, "还没有已发布的关系。")) : G("", !0)
			], 2))), 128))
		], 64)) : G("", !0)], 512)]), H("div", eh, " 拖动节点可调整布局，拖动空白处可平移。" + A(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + A(l.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : G("", !0)])) : (z(), B("p", th, "暂无已发布的术语。"))]));
	}
}, rh = ["open"], ih = { class: "form-grid" }, ah = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], oh = { id: "entityKeys" }, sh = ["value"], ch = { class: "form-grid" }, lh = ["data-key", "onUpdate:modelValue"], uh = ["onUpdate:modelValue"], dh = ["onClick"], fh = { class: "form-grid" }, ph = ["onUpdate:modelValue"], mh = ["onUpdate:modelValue"], hh = ["value"], gh = ["data-key", "onUpdate:modelValue"], _h = { class: "form-grid" }, vh = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], yh = ["onClick"], bh = ["onClick"], xh = ["onClick"], Sh = {
	class: "edit-error",
	role: "status"
}, Ch = {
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
			}, "切换到" + A(i.value ? "表单" : " JSON"), 1),
			I(H("div", {
				class: "fields",
				onInput: v
			}, [
				H("div", ih, [(z(), B(R, null, L(c, (t, n) => H("label", { key: n }, [W(A(t), 1), I(H("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, ah), [[fs, p.value[n]]])])), 64))]),
				n[6] ||= H("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				H("datalist", oh, [(z(!0), B(R, null, L(p.value.entities, (e, t) => (z(), B("option", {
					value: e.id,
					key: t
				}, A(e.name), 9, sh))), 128))]),
				(z(!0), B(R, null, L(p.value.entities, (e, t) => (z(), B("fieldset", {
					class: "entity",
					key: t
				}, [
					H("legend", null, "实体 " + A(t + 1), 1),
					H("div", ch, [(z(), B(R, null, L(l, (t, n) => H("label", { key: n }, [W(A(t), 1), I(H("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, lh), [[q, e[n]]])])), 64)), H("label", null, [n[3] ||= W("别名（每行一个，可选）", -1), I(H("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, uh), [[q, e.aliases]])])]),
					H("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, dh)
				]))), 128)),
				H("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(z(!0), B(R, null, L(p.value.passages, (e, t) => (z(), B("fieldset", {
					class: "passage",
					key: t
				}, [
					H("legend", null, "证据段落 " + A(t + 1), 1),
					H("div", fh, [H("label", null, [n[4] ||= W("章节或页码", -1), I(H("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, ph), [[q, e.section]])]), H("label", null, [n[5] ||= W("段落类型", -1), I(H("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(z(), B(R, null, L(s, (e, t) => H("option", {
						key: t,
						value: t
					}, A(e), 9, hh)), 64))], 40, mh), [[ss, e.kind]])])]),
					(z(), B(R, null, L(u, (t, n) => H("label", { key: n }, [W(A(t), 1), I(H("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, gh), [[q, e[n]]])])), 64)),
					(z(!0), B(R, null, L(e.relations, (t, n) => (z(), B("fieldset", {
						class: "relation",
						key: n
					}, [
						H("legend", null, "关系 " + A(n + 1), 1),
						H("div", _h, [(z(), B(R, null, L(d, (e, n) => H("label", { key: n }, [W(A(e), 1), I(H("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, vh), [[q, t[n]]])])), 64))]),
						H("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, yh)
					]))), 128)),
					H("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, bh),
					H("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, xh)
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
			H("p", Sh, A(o.value), 1),
			H("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, rh));
	}
}, wh = { class: "admin-view" }, Th = { class: "row" }, Eh = ["disabled"], Dh = ["disabled"], Oh = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, kh = { class: "stack" }, Ah = { class: "panel" }, jh = { class: "list" }, Mh = ["data-open", "onClick"], Nh = { class: "tag" }, Ph = { key: 0 }, Fh = { class: "panel" }, Ih = {
	id: "published-list",
	class: "list"
}, Lh = ["data-open", "onClick"], Rh = { key: 0 }, zh = {
	class: "panel",
	id: "archive"
}, Bh = { class: "list" }, Vh = ["data-open", "onClick"], Hh = { key: 0 }, Uh = { class: "stack" }, Wh = {
	key: 0,
	class: "loading"
}, Gh = { class: "spread" }, Kh = { class: "tag" }, qh = { class: "row" }, Jh = ["data-open", "onClick"], Yh = { class: "twocol line" }, Xh = { class: "muted" }, Zh = { key: 1 }, Qh = {
	key: 0,
	class: "muted"
}, $h = {
	key: 1,
	class: "muted"
}, eg = {
	key: 2,
	class: "muted"
}, tg = { class: "row" }, ng = ["disabled"], rg = ["disabled"], ig = { key: 4 }, ag = { class: "tag" }, og = ["disabled"], sg = ["disabled"], cg = { class: "panel" }, lg = { class: "list" }, ug = ["data-open", "onClick"], dg = { key: 1 }, fg = {
	key: 1,
	class: "loading"
}, pg = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ N(!1), n = /* @__PURE__ */ N(""), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(!1), a = /* @__PURE__ */ P(null), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N(), l = K(() => a.value?.sources.map((e) => ({
			...e,
			match: il(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), u = K(() => l.value.filter((e) => e.match.includes(il(r.value)))), d = K(() => o.value?.current), f = K(() => d.value?.state === "draft"), p = 0, m = !1;
		Or(() => {
			m = !0, p++;
		});
		function h(e) {
			e.status === 401 && (a.value = null, o.value = null), Gc(e);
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
		wr(() => {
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
				if (e === "sync") return await $("/api/admin/graph/sync", {}), await sl(), Wc("已同步图谱");
				if (e === "logout") {
					await $c(), p++, o.value = null, a.value = null, r.value = "", s.value = !1;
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
				await g(), l === o.value && !m && await _(t), ["publish", "withdraw"].includes(e) && await sl(), Wc("操作已记录");
			} catch (e) {
				h(e);
			} finally {
				t.value = !1;
			}
		}
		return (e, l) => (z(), B("div", wh, [a.value ? (z(), B(R, { key: 0 }, [
			l[20] ||= H("div", { class: "heading" }, [H("h1", null, "资料维护"), H("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			H("div", Th, [
				H("button", {
					"data-action": "new",
					class: "primary",
					onClick: l[0] ||= (e) => _()
				}, [U(F(bc), { size: 16 }), l[11] ||= W("新增资料", -1)]),
				H("button", {
					"data-action": "sync",
					onClick: l[1] ||= (e) => v("sync"),
					disabled: t.value
				}, [U(F(xc), { size: 15 }), l[12] ||= W("同步 Neo4j", -1)], 8, Eh),
				H("button", {
					"data-action": "logout",
					onClick: l[2] ||= (e) => v("logout"),
					disabled: t.value
				}, [U(F(pc), { size: 15 }), l[13] ||= W("退出登录 ", -1)], 8, Dh)
			]),
			H("div", Oh, [H("aside", kh, [
				H("div", Ah, [l[14] ||= H("h3", null, "修订队列", -1), H("div", jh, [(z(!0), B(R, null, L(a.value.drafts, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [W(A(e.source) + " v" + A(e.version) + " ", 1), H("span", Nh, A(F(tl)[e.review] || e.review), 1)], 8, Mh))), 128)), a.value.drafts.length ? G("", !0) : (z(), B("small", Ph, "暂无草稿"))])]),
				H("div", Fh, [
					l[15] ||= H("h3", null, "发布中的来源", -1),
					I(H("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": l[3] ||= (e) => r.value = e
					}, null, 512), [[q, r.value]]),
					H("div", Ih, [(z(!0), B(R, null, L(u.value, (e) => (z(), B("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => _(e.id)
					}, [W(A(e.source) + " ", 1), H("small", null, "v" + A(e.version) + " →", 1)], 8, Lh))), 128)), u.value.length ? G("", !0) : (z(), B("small", Rh, "暂无匹配来源"))])
				]),
				H("div", zh, [l[16] ||= H("h3", null, "已下架的来源", -1), H("div", Bh, [(z(!0), B(R, null, L(a.value.archive, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, [W(A(e.source) + " ", 1), H("small", null, "v" + A(e.version) + " →", 1)], 8, Vh))), 128)), a.value.archive.length ? G("", !0) : (z(), B("small", Hh, "暂无下架资料"))])])
			]), H("div", Uh, [H("section", {
				class: "panel",
				id: "editor",
				ref_key: "editor",
				ref: c
			}, [s.value ? (z(), B("p", Wh, "正在读取所选版本…")) : o.value ? (z(), B(R, { key: 1 }, [
				H("div", Gh, [H("h2", null, A(d.value ? o.value.article.source + "　v" + d.value.version : "新建来源"), 1), H("span", Kh, A(F(tl)[d.value?.state] || "待录入"), 1)]),
				H("div", qh, [(z(!0), B(R, null, L(o.value.history, (e) => (z(), B("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => _(e.id)
				}, " v" + A(e.version) + " " + A(F(tl)[e.state]), 9, Jh))), 128))]),
				H("div", Yh, [(z(!0), B(R, null, L([o.value.live, d.value?.article], (e, t) => (z(), B("div", { key: t }, [H("h3", null, A(t ? "选定版本" : "当前发布内容"), 1), e ? (z(), B(R, { key: 0 }, [
					W(A(e.title) + " ", 1),
					H("p", Xh, A(e.entities.length) + " 个实体，" + A(e.passages.length) + " 个段落，" + A(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
					(z(!0), B(R, null, L(e.passages, (e) => (z(), B("p", { key: e.section }, A(e.summary), 1))), 128))
				], 64)) : (z(), B("p", Zh, "无现行版本"))]))), 128))]),
				/^hpo_\d{7}$/.test(o.value.article.source) ? (z(), B("p", Qh, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : G("", !0),
				(z(), V(Ch, {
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
				i.value ? (z(), B("p", $h, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : f.value ? (z(), B("p", eg, "审核与发布仅针对已保存的 v" + A(d.value.version) + "。", 1)) : G("", !0),
				f.value && !d.value.review ? (z(), B(R, { key: 3 }, [I(H("textarea", {
					class: "line",
					id: "note",
					placeholder: "填写审核意见",
					"onUpdate:modelValue": l[6] ||= (e) => n.value = e
				}, null, 512), [[q, n.value]]), H("div", tg, [H("button", {
					"data-action": "approved",
					disabled: t.value || i.value,
					onClick: l[7] ||= (e) => v("approved")
				}, " 审核通过", 8, ng), H("button", {
					"data-action": "rejected",
					disabled: t.value || i.value,
					onClick: l[8] ||= (e) => v("rejected")
				}, " 退回 ", 8, rg)])], 64)) : G("", !0),
				d.value?.review ? (z(), B("p", ig, [H("span", ag, A(F(tl)[d.value.review.decision]), 1), W("　" + A(d.value.review.note), 1)])) : G("", !0),
				f.value && d.value.review?.decision === "approved" ? (z(), B("button", {
					key: 5,
					class: "primary",
					"data-action": "publish",
					disabled: t.value || i.value,
					onClick: l[9] ||= (e) => v("publish")
				}, " 发布此版本 ", 8, og)) : G("", !0),
				d.value?.state === "published" ? (z(), B("button", {
					key: 6,
					class: "danger line",
					"data-action": "withdraw",
					disabled: t.value || i.value,
					onClick: l[10] ||= (e) => v("withdraw")
				}, " 下架此版本 ", 8, sg)) : G("", !0)
			], 64)) : (z(), B(R, { key: 2 }, [l[17] ||= H("h2", null, "选择要维护的版本", -1), l[18] ||= H("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512), H("section", cg, [l[19] ||= H("h3", null, "最近操作", -1), H("div", lg, [(z(!0), B(R, null, L(a.value.log, (e, t) => (z(), B("div", {
				class: "spread",
				key: t
			}, [H("small", null, A(e.at) + " UTC　" + A(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (z(), B("button", {
				key: 0,
				style: { width: "auto" },
				"data-open": e.target,
				onClick: (t) => _(e.target)
			}, A(e.action) + " · " + A(e.target.slice(0, 8)), 9, ug)) : (z(), B("span", dg, A(e.action), 1))]))), 128))])])])])
		], 64)) : (z(), B("div", fg, "正在加载维护资料…"))]));
	}
}, mg = { class: "board stack" }, hg = { class: "heading spread" }, gg = { class: "row" }, _g = ["disabled"], vg = ["disabled"], yg = ["disabled"], bg = {
	key: 0,
	class: "panel error"
}, xg = {
	key: 1,
	class: "loading"
}, Sg = {
	class: "cards",
	"aria-label": "核心指标"
}, Cg = { class: "metric" }, wg = { key: 0 }, Tg = { key: 1 }, Eg = { class: "metric" }, Dg = { class: "metric" }, Og = { class: "metric" }, kg = { class: "metric accent" }, Ag = { class: "metric" }, jg = { class: "panel" }, Mg = { class: "spread section-head" }, Ng = { class: "muted" }, Pg = { class: "split sections" }, Fg = { class: "chips" }, Ig = { key: 0 }, Lg = { class: "chips" }, Rg = { key: 0 }, zg = { class: "chips" }, Bg = { class: "chips" }, Vg = { key: 0 }, Hg = { class: "chips" }, Ug = { class: "chip" }, Wg = { class: "table-wrap" }, Gg = { class: "table" }, Kg = { class: "num" }, qg = { class: "num" }, Jg = { class: "num" }, Yg = { class: "link-cell" }, Xg = ["href"], Zg = { key: 0 }, Qg = { class: "chips" }, $g = {
	key: 1,
	class: "empty"
}, e_ = { class: "panel" }, t_ = { class: "spread section-head" }, n_ = { class: "tag" }, r_ = {
	key: 0,
	class: "table-wrap"
}, i_ = { class: "table" }, a_ = { class: "code" }, o_ = { class: "num" }, s_ = { class: "num" }, c_ = { class: "num" }, l_ = {
	key: 1,
	class: "empty"
}, u_ = {
	key: 2,
	class: "empty"
}, d_ = { class: "panel" }, f_ = { class: "spread section-head" }, p_ = {
	key: 0,
	class: "tag"
}, m_ = {
	key: 1,
	class: "tag warn"
}, h_ = { class: "muted" }, g_ = { class: "chips spec" }, __ = { class: "chip" }, v_ = { class: "chip" }, y_ = { class: "chip" }, b_ = { class: "chip" }, x_ = { class: "chip" }, S_ = { class: "chip" }, C_ = { class: "table-wrap" }, w_ = { class: "table" }, T_ = { class: "code" }, E_ = { class: "bar-cell" }, D_ = ["value", "aria-label"], O_ = { class: "num" }, k_ = { class: "num" }, A_ = { class: "num" }, j_ = { class: "num" }, M_ = { class: "failures" }, N_ = {
	key: 0,
	class: "muted"
}, P_ = { key: 0 }, F_ = { key: 1 }, I_ = {
	key: 1,
	class: "empty"
}, L_ = { class: "split sections" }, R_ = { class: "panel" }, z_ = { class: "spread section-head" }, B_ = {
	key: 0,
	class: "table-wrap"
}, V_ = { class: "table compact" }, H_ = { class: "num" }, U_ = { class: "num" }, W_ = { class: "num" }, G_ = {
	key: 1,
	class: "empty"
}, K_ = { class: "panel" }, q_ = {
	key: 0,
	class: "history"
}, J_ = {
	key: 1,
	class: "empty"
}, Y_ = { class: "privacy" }, X_ = /*#__PURE__*/ cl({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ N(null), n = /* @__PURE__ */ N(!1), r = /* @__PURE__ */ N(""), i = K(() => t.value?.online || {}), a = K(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), o = K(() => a.value.latest), s = K(() => t.value?.offline?.scores?.scores || []), c = K(() => t.value?.offline?.scores?.status || "disabled"), l = K(() => {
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
		}), u = K(() => l.value.find((e) => e.best) || l.value[0]), d = K(() => {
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
		}, ee = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", E = K(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		})), te = (e) => {
			let t = Object.values(e.arms || {}).map((e) => e.summary.complete_rate);
			return t.length ? Math.max(...t) : null;
		};
		async function D() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await $("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, Gc(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function ne(e) {
			try {
				e === "csv" ? await rl("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await rl("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				Gc(e);
			}
		}
		return wr(D), (e, f) => (z(), B("div", mg, [
			H("div", hg, [H("div", null, [H("h1", null, [U(F(ic), { size: 28 }), f[2] ||= W("评测看板", -1)]), f[3] ||= H("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), H("div", gg, [
				H("button", {
					type: "button",
					disabled: n.value,
					onClick: D
				}, [U(F(xc), {
					size: 15,
					class: k({ spin: n.value })
				}, null, 8, ["class"]), f[4] ||= W("刷新 ", -1)], 8, _g),
				H("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[0] ||= (e) => ne("json")
				}, [U(F($s), { size: 15 }), f[5] ||= W("导出 JSON ", -1)], 8, vg),
				H("button", {
					type: "button",
					disabled: !o.value,
					onClick: f[1] ||= (e) => ne("csv")
				}, [U(F($s), { size: 15 }), f[6] ||= W("导出 CSV ", -1)], 8, yg)
			])]),
			r.value ? (z(), B("div", bg, [
				U(F(Ic), { size: 18 }),
				H("span", null, A(r.value), 1),
				H("button", {
					type: "button",
					onClick: D
				}, "重试")
			])) : G("", !0),
			n.value && !t.value ? (z(), B("div", xg, "正在汇总评测记录…")) : t.value ? (z(), B(R, { key: 2 }, [
				H("section", Sg, [
					H("div", Cg, [
						f[7] ||= H("span", null, "在线问答", -1),
						H("b", null, A(i.value.available ? v(i.value.total) : "—"), 1),
						i.value.available ? (z(), B("small", wg, "已隔离 " + A(v(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (z(), B("small", Tg, "Langfuse：" + A(i.value.status), 1))
					]),
					H("div", Eg, [
						f[8] ||= H("span", null, "回答完成率", -1),
						H("b", null, A(i.value.available ? _(i.value.answer_rate) : "—"), 1),
						H("small", null, A(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					H("div", Dg, [
						f[9] ||= H("span", null, "端到端 P95", -1),
						H("b", null, A(i.value.available ? y(i.value.latency?.p95) : "—"), 1),
						H("small", null, A(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					H("div", Og, [
						f[10] ||= H("span", null, "节点调用", -1),
						H("b", null, A(i.value.available ? v(i.value.nodes_total) : "—"), 1),
						H("small", null, A(i.value.available ? v(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					H("div", kg, [
						f[11] ||= H("span", null, "独立多跳最佳完整率", -1),
						H("b", null, A(o.value ? _(u.value?.summary?.complete_rate) : "—"), 1),
						H("small", null, A(o.value ? u.value?.label : "尚未生成正式报告"), 1)
					]),
					H("div", Ag, [
						f[12] ||= H("span", null, "独立题集", -1),
						H("b", null, A(o.value ? v(o.value.dataset.question_count) : "—"), 1),
						H("small", null, A(o.value ? o.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				H("section", jg, [H("div", Mg, [f[13] ||= H("div", null, [H("h2", null, "在线运行"), H("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), H("span", { class: k(["tag", { warn: !i.value.available }]) }, A(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (z(), B(R, { key: 0 }, [
					H("p", Ng, " 抽样 " + A(v(i.value.sampled)) + " 条根记录，排除合成评测 " + A(v(i.value.synthetic_excluded)) + " 条；当前统计 " + A(v(i.value.total)) + " 条，其中升级前或无来源标记 " + A(v(i.value.unmarked)) + " 条。" + A(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					H("div", Pg, [
						H("div", null, [f[14] ||= H("h3", null, "回答状态", -1), H("div", Fg, [(z(!0), B(R, null, L(i.value.status_counts, (e, t) => (z(), B("span", {
							key: t,
							class: "chip"
						}, [W(A(b(t)) + " ", 1), H("b", null, A(v(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? G("", !0) : (z(), B("small", Ig, "暂无问答"))])]),
						H("div", null, [f[15] ||= H("h3", null, "检索路径", -1), H("div", Lg, [(z(!0), B(R, null, L(i.value.routes, (e, t) => (z(), B("span", {
							key: t,
							class: "chip"
						}, [W(A(x(t)) + " ", 1), H("b", null, A(v(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? G("", !0) : (z(), B("small", Rg, "暂无路径"))])]),
						H("div", null, [f[16] ||= H("h3", null, "选路来源", -1), H("div", zg, [(z(!0), B(R, null, L(i.value.decisions, (e, t) => (z(), B("span", {
							key: t,
							class: "chip"
						}, [W(A(S(t)) + " ", 1), H("b", null, A(v(e)), 1)]))), 128))])]),
						H("div", null, [f[17] ||= H("h3", null, "生成器", -1), H("div", Bg, [(z(!0), B(R, null, L(i.value.generators, (e, t) => (z(), B("span", {
							key: t,
							class: "chip"
						}, [W(A(w(t)) + " ", 1), H("b", null, A(v(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? G("", !0) : (z(), B("small", Vg, "暂无记录"))])]),
						H("div", null, [f[19] ||= H("h3", null, "降级与回退", -1), H("div", Hg, [
							(z(!0), B(R, null, L(i.value.vectors, (e, t) => (z(), B("span", {
								key: t,
								class: "chip"
							}, [W(A(C(t)) + " ", 1), H("b", null, A(v(e)), 1)]))), 128)),
							H("span", Ug, [f[18] ||= W("换路/回退 ", -1), H("b", null, A(v(i.value.fallback)), 1)]),
							(z(!0), B(R, null, L(E.value, (e) => (z(), B("span", {
								key: e.key,
								class: "chip"
							}, [W(A(e.title) + " ", 1), H("b", null, A(v(e.count)), 1)]))), 128))
						])])
					]),
					f[23] ||= H("div", { class: "subhead" }, [H("h3", null, "最近问答"), H("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					H("div", Wg, [H("table", Gg, [f[21] ||= H("thead", null, [H("tr", null, [
						H("th", null, "时间"),
						H("th", null, "追踪"),
						H("th", null, "状态"),
						H("th", null, "路径"),
						H("th", { class: "num" }, "耗时"),
						H("th", { class: "num" }, "引用"),
						H("th", { class: "num" }, "节点"),
						H("th")
					])], -1), H("tbody", null, [(z(!0), B(R, null, L(i.value.recent, (e) => (z(), B("tr", { key: e.trace_id }, [
						H("td", null, A(T(e.started_at)), 1),
						H("td", null, [H("code", null, A(e.trace_id.slice(0, 8)), 1)]),
						H("td", null, A(b(e.status)), 1),
						H("td", null, A(e.selected.map(x).join(" · ") || "—"), 1),
						H("td", Kg, A(y(e.elapsed_ms)), 1),
						H("td", qg, A(v(e.citations)), 1),
						H("td", Jg, A(v(e.nodes)), 1),
						H("td", Yg, [ee(e.trace_id) ? (z(), B("a", {
							key: 0,
							href: ee(e.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [U(F(ec), { size: 14 })], 8, Xg)) : G("", !0)])
					]))), 128)), i.value.recent.length ? G("", !0) : (z(), B("tr", Zg, [...f[20] ||= [H("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (z(), B(R, { key: 0 }, [f[22] ||= H("div", { class: "subhead" }, [H("h3", null, "最近未完成"), H("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), H("div", Qg, [(z(!0), B(R, null, L(i.value.failed, (e) => (z(), B("span", {
						key: e.trace_id,
						class: "chip"
					}, [H("code", null, A(e.trace_id.slice(0, 8)), 1), W(" · " + A(b(e.status)), 1)]))), 128))])], 64)) : G("", !0)
				], 64)) : (z(), B("p", $g, " 未连接到本机 Langfuse（" + A(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				H("section", e_, [H("div", t_, [f[24] ||= H("div", null, [H("h2", null, "LangGraph 节点耗时"), H("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), H("span", n_, A(v(d.value.length)) + " 类节点", 1)]), d.value.length ? (z(), B("div", r_, [H("table", i_, [f[25] ||= H("thead", null, [H("tr", null, [
					H("th", null, "节点"),
					H("th", { class: "num" }, "调用"),
					H("th", { class: "num" }, "平均"),
					H("th", { class: "num" }, "P95"),
					H("th", null, "状态")
				])], -1), H("tbody", null, [(z(!0), B(R, null, L(d.value, (e) => (z(), B("tr", { key: e.name }, [
					H("td", null, [H("b", null, A(e.label), 1), H("small", a_, A(e.name), 1)]),
					H("td", o_, A(v(e.count)), 1),
					H("td", s_, A(y(e.avg)), 1),
					H("td", c_, A(y(e.p95)), 1),
					H("td", null, [(z(!0), B(R, null, L(e.status, (e, t) => (z(), B("span", {
						key: t,
						class: k(["chip", { warn: t === "error" }])
					}, [W(A(h[t] || b(t)) + " ", 1), H("b", null, A(v(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (z(), B("p", l_, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (z(), B("p", u_, "Langfuse 未连接，节点统计暂不可用。"))]),
				H("section", d_, [H("div", f_, [f[26] ||= H("div", null, [H("h2", null, "独立多跳对照"), H("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), o.value ? (z(), B("span", p_, A(o.value.dataset.label), 1)) : (z(), B("span", m_, "暂无报告"))]), o.value ? (z(), B(R, { key: 0 }, [
					H("p", h_, [
						f[27] ||= W(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						H("code", null, A(o.value.dataset.digest.slice(0, 16)) + "…", 1),
						f[28] ||= W("。 ", -1)
					]),
					H("div", g_, [
						H("span", __, [f[29] ||= W("题目 ", -1), H("b", null, A(o.value.dataset.question_count), 1)]),
						H("span", v_, [f[30] ||= W("轮次 ", -1), H("b", null, A(o.value.rounds), 1)]),
						H("span", y_, [f[31] ||= W("候选上限 ", -1), H("b", null, A(o.value.settings.candidate_limit), 1)]),
						H("span", b_, [f[32] ||= W("引用上限 ", -1), H("b", null, A(o.value.settings.limit), 1)]),
						H("span", x_, [f[33] ||= W("生成器 ", -1), H("b", null, A(o.value.settings.generator), 1)]),
						H("span", S_, [f[34] ||= W("重排 ", -1), H("b", null, A(o.value.settings.scorer === "rules" ? "未启用" : o.value.settings.scorer), 1)])
					]),
					H("div", C_, [H("table", w_, [f[35] ||= H("thead", null, [H("tr", null, [
						H("th", null, "检索方案"),
						H("th", null, "两跳完整"),
						H("th", null, "三跳完整"),
						H("th", null, "整体完整率"),
						H("th", { class: "num" }, "证据覆盖"),
						H("th", { class: "num" }, "引用精确"),
						H("th", { class: "num" }, "P50"),
						H("th", { class: "num" }, "P95")
					])], -1), H("tbody", null, [(z(!0), B(R, null, L(l.value, (e) => (z(), B("tr", {
						key: e.key,
						class: k({ best: e.best })
					}, [
						H("td", null, [H("b", null, A(e.label), 1), H("small", T_, A(e.mode) + A(e.semantic ? " + vector" : ""), 1)]),
						H("td", null, A(e.summary.by_hops[2].complete) + "/" + A(e.summary.by_hops[2].total), 1),
						H("td", null, A(e.summary.by_hops[3].complete) + "/" + A(e.summary.by_hops[3].total), 1),
						H("td", E_, [H("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, D_), H("b", null, A(_(e.summary.complete_rate)), 1)]),
						H("td", O_, A(_(e.summary.evidence_recall)), 1),
						H("td", k_, A(_(e.summary.citation_precision)), 1),
						H("td", A_, A(y(e.summary.request_ms?.p50)), 1),
						H("td", j_, A(y(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					f[36] ||= H("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					H("details", M_, [H("summary", null, "未答全明细（" + A(o.value.missing.length) + " 条）", 1), (z(!0), B(R, null, L(l.value, (e) => (z(), B("div", {
						key: e.key,
						class: "failure-group"
					}, [
						H("h4", null, [W(A(e.label) + " ", 1), H("small", null, A(e.failed.length) + " / " + A(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? G("", !0) : (z(), B("p", N_, "全部答全。")),
						(z(!0), B(R, null, L(e.failed, (e) => (z(), B("p", {
							key: e.id,
							class: "failure"
						}, [
							H("b", null, A(e.id), 1),
							W(" · " + A(b(e.status)) + " · " + A(e.question) + " ", 1),
							e.missing.length ? (z(), B("small", P_, "缺失：" + A(e.missing.join("、")), 1)) : G("", !0),
							e.extra.length ? (z(), B("small", F_, "额外：" + A(e.extra.join("、")), 1)) : G("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (z(), B("p", I_, [...f[37] ||= [
					W(" 尚未生成独立多跳评测报告。运行 ", -1),
					H("code", null, "python -m benchmarks.independent_eval", -1),
					W(" 后刷新。 ", -1)
				]]))]),
				H("div", L_, [H("section", R_, [H("div", z_, [f[38] ||= H("div", null, [H("h2", null, "Langfuse 离线评分"), H("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), H("span", { class: k(["tag", { warn: c.value !== "configured" }]) }, A(c.value), 3)]), s.value.length ? (z(), B("div", B_, [H("table", V_, [f[39] ||= H("thead", null, [H("tr", null, [
					H("th", null, "评分"),
					H("th", null, "组"),
					H("th", { class: "num" }, "数量"),
					H("th", { class: "num" }, "均值"),
					H("th", { class: "num" }, "P95")
				])], -1), H("tbody", null, [(z(!0), B(R, null, L(s.value, (e) => (z(), B("tr", { key: e.name }, [
					H("td", null, [H("code", null, A(e.name), 1)]),
					H("td", null, A(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					H("td", H_, A(v(e.n)), 1),
					H("td", U_, A(v(e.avg)), 1),
					H("td", W_, A(v(e.p95)), 1)
				]))), 128))])])])) : (z(), B("p", G_, "暂无离线评分，或 Langfuse 未连接。"))]), H("section", K_, [f[40] ||= H("div", { class: "spread section-head" }, [H("div", null, [H("h2", null, "评测历史"), H("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (z(), B("div", q_, [(z(!0), B(R, null, L(a.value.history, (e) => (z(), B("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					H("time", null, A(T(e.generated_at)), 1),
					H("strong", null, A(e.dataset.label), 1),
					H("small", null, A(e.rounds) + " 轮 · 最佳 " + A(_(te(e))), 1)
				]))), 128))])) : (z(), B("p", J_, "暂无历史记录。"))])]),
				H("p", Y_, A(t.value.privacy), 1)
			], 64)) : G("", !0)
		]));
	}
}, [["__scopeId", "data-v-2bc7586c"]]), Z_ = {
	key: 0,
	class: "personal stack"
}, Q_ = { class: "profile-head" }, $_ = { class: "avatar" }, ev = { class: "who" }, tv = { class: "row" }, nv = ["disabled"], rv = { class: "personal-grid" }, iv = { class: "stack" }, av = { class: "spread" }, ov = { class: "muted" }, sv = ["disabled"], cv = {
	key: 0,
	class: "panel"
}, lv = { class: "spread" }, uv = { href: "#history" }, dv = ["href"], fv = {
	key: 0,
	class: "muted"
}, pv = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, mv = {
	key: 0,
	role: "alert"
}, hv = ["disabled"], gv = {
	__name: "Profile",
	setup(e) {
		let t = Z.value, n = /* @__PURE__ */ N(t.nickname), r = /* @__PURE__ */ N(""), i = /* @__PURE__ */ N(""), a = /* @__PURE__ */ N(""), o = /* @__PURE__ */ N(null), s = /* @__PURE__ */ N(!1), c = /* @__PURE__ */ N("");
		wr(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				Gc(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await $c();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						Z.value?.username === t.username && (Z.value = e, n.value = e.nickname, Wc("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), Zc(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, Gc(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => F(Z) ? (z(), B("div", Z_, [H("div", Q_, [
			H("div", $_, A(Array.from(F(Z).nickname)[0]), 1),
			H("div", ev, [H("h1", null, A(F(Z).nickname), 1), H("div", tv, [H("span", null, [U(F(Oc), { size: 14 }), W(" " + A(F(Z).role === "user" ? "普通用户" : "管理员"), 1)]), H("small", null, "@" + A(F(Z).username), 1)])]),
			H("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [U(F(pc), { size: 16 }), t[7] ||= W("退出登录", -1)], 8, nv)
		]), H("div", rv, [H("div", iv, [H("form", {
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
			H("div", av, [H("small", ov, A(F(Z).created_at ? "加入于 " + (/* @__PURE__ */ new Date(F(Z).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), H("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === F(Z).nickname
			}, "保存昵称", 8, sv)])
		], 32), F(Z).role === "user" ? (z(), B("section", cv, [H("div", lv, [H("h2", null, [U(F(Sc)), t[10] ||= W("最近问答", -1)]), H("a", uv, "全部记录 " + A(o.value?.total) + " →", 1)]), o.value ? (z(), B(R, { key: 0 }, [(z(!0), B(R, null, L(o.value.items, (e) => (z(), B("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [H("span", null, A(e.question), 1), U(F(Is), { size: 16 })], 8, dv))), 128)), o.value.total ? G("", !0) : (z(), B("p", fv, [...t[11] ||= [W("还没有保存过问答。", -1), H("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : G("", !0)])) : (z(), B("a", pv, [t[12] ||= W("进入资料维护", -1), U(F(Is))]))]), H("form", {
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
			c.value ? (z(), B("p", mv, A(c.value), 1)) : G("", !0),
			H("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, hv)
		], 32)])])) : G("", !0);
	}
}, _v = {
	key: 0,
	class: "personal stack"
}, vv = { class: "spread" }, yv = ["disabled"], bv = { class: "records-grid" }, xv = { class: "panel" }, Sv = {
	"aria-label": "搜索",
	class: "primary"
}, Cv = { class: "spread record-count" }, wv = { class: "record-list" }, Tv = [
	"aria-pressed",
	"disabled",
	"onClick"
], Ev = {
	key: 0,
	class: "spread pager"
}, Dv = ["disabled"], Ov = ["disabled"], kv = {
	class: "panel record-detail",
	"aria-live": "polite"
}, Av = {
	key: 0,
	role: "alert"
}, jv = { class: "spread" }, Mv = { class: "tag" }, Nv = { key: 0 }, Pv = {
	key: 1,
	class: "turn-links"
}, Fv = ["href"], Iv = ["onClick", "href"], Lv = {
	key: 2,
	class: "follow-options"
}, Rv = ["onClick", "disabled"], zv = { class: "tag" }, Bv = { key: 0 }, Vv = ["disabled", "data-ref"], Hv = { key: 0 }, Uv = { class: "spread" }, Wv = ["disabled"], Gv = ["disabled"], Kv = {
	key: 2,
	class: "muted"
}, qv = {
	key: 3,
	class: "empty"
}, Jv = 8, Yv = {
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
					limit: Jv,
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
					await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE"), e && (n.value = "", p = ""), history.replaceState(history.state, "", "#history"), await _(e ? 0 : a.value), Wc(e ? "已清空我的问答记录" : "记录已删除");
				} catch (e) {
					Gc(e);
				} finally {
					l.value = !1;
				}
			}
		}
		function b(e) {
			let { id: t, question: n, topics: r } = s.value;
			Yc.value = {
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
			if (Yc.value = e && Uc.value.has(e) ? {
				parent: null,
				topic: e
			} : null, !e && s.value.parent) {
				let e = s.value;
				try {
					let { id: t, question: n, topics: r } = await $("/api/history/" + e.parent.id);
					if (e !== s.value || location.hash.split("/")[0] !== "#history") return;
					Yc.value = {
						parent: {
							id: t,
							question: n,
							topics: r
						},
						topic: ""
					};
				} catch (e) {
					return Gc(e);
				}
			}
			Jc.value = s.value.question, location.hash = "ask";
		}
		return wr(() => _(0, t.route.id)), (e, t) => F(Z)?.role === "user" ? (z(), B("div", _v, [H("div", vv, [t[7] ||= H("div", null, [H("h1", null, "历史问答"), H("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), H("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => y(!0)
		}, [U(F(Fc), { size: 16 }), t[6] ||= W("清空全部 ", -1)], 8, yv)]), H("div", bv, [H("section", xv, [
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
			}, null, 544), [[q, n.value]]), H("button", Sv, [U(F(Ec), { size: 18 })])], 32),
			H("div", Cv, [H("h3", null, [U(F(Sc), { size: 16 }), t[8] ||= W("我的提问", -1)]), H("small", null, "共 " + A(i.value) + " 条", 1)]),
			H("div", wv, [(z(!0), B(R, null, L(r.value, (e) => (z(), B("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => g(e.id)
			}, [H("span", null, A(e.parent_id ? "↳ " : "") + A(e.question), 1), H("small", null, A(h(e.created_at)) + " · " + A(m(e.mode)), 1)], 8, Tv))), 128))]),
			i.value > Jv ? (z(), B("div", Ev, [
				H("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => _(a.value - Jv)
				}, "上一页", 8, Dv),
				H("small", null, A(1 + a.value / Jv) + " / " + A(Math.ceil(i.value / Jv)), 1),
				H("button", {
					disabled: a.value + Jv >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => _(a.value + Jv)
				}, " 下一页 ", 8, Ov)
			])) : G("", !0)
		]), H("section", kv, [u.value ? (z(), B("p", Av, A(u.value), 1)) : s.value ? (z(), B(R, { key: 1 }, [
			H("div", jv, [H("span", Mv, A(m(s.value.mode)), 1), H("small", null, A(h(s.value.created_at)), 1)]),
			H("h2", null, A(s.value.question), 1),
			s.value.context_entity ? (z(), B("small", Nv, "关联术语 · " + A(F(X)(s.value.context_entity)), 1)) : G("", !0),
			s.value.parent || s.value.children.length ? (z(), B("div", Pv, [s.value.parent ? (z(), B("a", {
				key: 0,
				onClick: t[4] ||= _s((e) => g(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + A(s.value.parent.question), 9, Fv)) : G("", !0), (z(!0), B(R, null, L(s.value.children, (e) => (z(), B("a", {
				onClick: _s((t) => g(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + A(e.question), 9, Iv))), 128))])) : G("", !0),
			s.value.topics.length ? (z(), B("div", Lv, [t[9] ||= H("small", null, "接着问", -1), (z(!0), B(R, null, L(s.value.topics, (e) => (z(), B("button", {
				key: e.id,
				onClick: (t) => b(e.id),
				disabled: l.value
			}, [W(A(e.name) + " ", 1), U(F(Ls), { size: 14 })], 8, Rv))), 128))])) : G("", !0),
			(z(!0), B(R, null, L(s.value.responses, (e, t) => (z(), B("article", { key: t }, [H("h3", null, [
				U(F(mc), { size: 17 }),
				W(A(m(e.method)), 1),
				H("span", zv, A(F(tl)[e.status] || e.status), 1)
			]), (z(!0), B(R, null, L(e.parts, (t, n) => (z(), B("div", { key: n }, [
				e.parts.length > 1 ? (z(), B("strong", Bv, A(n + 1) + ". " + A(t.question), 1)) : G("", !0),
				H("p", null, A(t.answer), 1),
				(z(!0), B(R, null, L(t.sources, (e) => (z(), B("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [W(A(e.title) + " · 第 " + A(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (z(), V(F(Ls), {
					key: 1,
					size: 13
				})) : (z(), B("span", Hv, " · 原版本已失效"))], 8, Vv))), 128))
			]))), 128))]))), 128)),
			H("div", Uv, [H("button", {
				class: "primary",
				onClick: x,
				disabled: l.value
			}, [U(F(Cc), { size: 15 }), t[10] ||= W("重新提问", -1)], 8, Wv), H("button", {
				onClick: t[5] ||= (e) => y(!1),
				disabled: l.value
			}, [U(F(Fc), { size: 15 }), t[11] ||= W("删除记录", -1)], 8, Gv)])
		], 64)) : c.value || o.value ? (z(), B("p", Kv, "正在读取记录…")) : (z(), B("div", qv, [
			U(F(Sc), { size: 42 }),
			H("h2", null, A(F(p) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= H("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : G("", !0);
	}
}, Xv = {
	key: 0,
	class: "loading"
}, Zv = ["inert"], Qv = ["href"], $v = { "aria-label": "主导航" }, ey = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], ty = { class: "side-bottom" }, ny = {
	key: 0,
	class: "db-widget"
}, ry = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, iy = { class: "surface" }, ay = { class: "bar" }, oy = ["aria-expanded"], sy = { class: "crumb" }, cy = { class: "bar-actions" }, ly = ["href", "title"], uy = ["title"], dy = ["aria-label", "title"], fy = { id: "main" }, py = {
	key: 0,
	class: "panel"
}, my = {
	key: 1,
	class: "loading"
}, hy = { class: "disclaimer" }, gy = { id: "inside" }, _y = { class: "muted" }, vy = { class: "tag" }, yy = { class: "muted" }, by = {
	key: 0,
	class: "muted"
}, xy = { class: "muted" }, Sy = { class: "row" }, Cy = ["href"], wy = ["href"], Ty = { key: 2 }, Ey = {
	key: 0,
	id: "notice",
	role: "status"
};
// src/main.js
xs(/* @__PURE__ */ cl({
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
			], ...Z.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				ic
			], [
				"admin",
				"资料维护",
				Dc
			]] : []]],
			["我的空间", Z.value ? [...Z.value.role === "user" ? [[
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
			let o = Z.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: Z.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !Z.value) return { page: "login" };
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
			ecg: wm,
			network: nh,
			admin: pg,
			"admin-eval": X_,
			profile: gv,
			history: Yv,
			eval: Dm
		};
		function o(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let s = K(() => i.value.page === "login"), c = K(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), l = /* @__PURE__ */ N(""), u = null, d = K(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), f = K(() => d.value[1].find(([e]) => e === i.value.page)[1]), p = /* @__PURE__ */ N(!1), m = window.matchMedia("(max-width: 860px)"), h = /* @__PURE__ */ N(m.matches), g = /* @__PURE__ */ N(!1), _ = /* @__PURE__ */ N(!1);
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
		let x = /* @__PURE__ */ N(!1), S = /* @__PURE__ */ N(""), C = /* @__PURE__ */ N(), w = /* @__PURE__ */ P(null), T = /* @__PURE__ */ N(""), ee = /* @__PURE__ */ N(!1), E = 0;
		async function te(e) {
			let t = ++E;
			if (w.value = null, T.value = "", ee.value = !e, C.value.open || C.value.showModal(), e) try {
				let n = await $("/api/evidence/" + encodeURIComponent(e));
				t === E && C.value?.open && (w.value = n);
			} catch (e) {
				t === E && (T.value = e.message);
			}
		}
		function D(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && te(t);
		}
		async function ne() {
			S.value = "";
			try {
				await sl(), x.value = !0;
			} catch (e) {
				S.value = e.message;
			}
		}
		function re() {
			_.value = !1, C.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), x.value && sl().catch(Gc);
		}
		function O(e) {
			e.key === "Escape" && (_.value = !1);
		}
		return Un(f, (e) => document.title = e + " · 心知", { immediate: !0 }), wr(() => {
			window.addEventListener("hashchange", re), window.addEventListener("keydown", O), m.addEventListener("change", v), u = Jl(), Qc().catch(Gc).finally(() => {
				p.value = !0, ne();
			});
		}), Or(() => {
			window.removeEventListener("hashchange", re), window.removeEventListener("keydown", O), m.removeEventListener("change", v), u?.();
		}), (e, u) => (z(), B(R, null, [U(Gl, {
			dark: b.value,
			quiet: y.value,
			mode: c.value,
			onRenderer: u[0] ||= (e) => l.value = e
		}, null, 8, [
			"dark",
			"quiet",
			"mode"
		]), p.value ? s.value ? (z(), V(Fl, {
			key: 1,
			quiet: y.value,
			dark: b.value,
			onTheme: u[1] ||= (e) => b.value = !b.value
		}, null, 8, ["quiet", "dark"])) : (z(), B("div", {
			key: 2,
			class: k(["shell", {
				collapsed: g.value && !h.value,
				drawer: _.value
			}]),
			onClick: D
		}, [
			_.value ? (z(), B("div", {
				key: 0,
				class: "veil",
				onClick: u[2] ||= (e) => _.value = !1
			})) : G("", !0),
			H("aside", {
				class: "side",
				id: "sidebar",
				inert: h.value && !_.value
			}, [
				H("a", {
					class: "wordmark",
					href: o("ask"),
					onClick: u[3] ||= (e) => _.value = !1
				}, [U(fl), u[12] ||= H("span", null, [W("心知 "), H("em", null, "HeartQA")], -1)], 8, Qv),
				H("nav", $v, [(z(!0), B(R, null, L(t.value, ([e, t]) => (z(), B("section", { key: e }, [H("h3", null, A(e), 1), (z(!0), B(R, null, L(t, ([e, t, n]) => (z(), B("a", {
					key: e,
					href: o(e),
					onClick: u[4] ||= (e) => _.value = !1,
					title: t,
					"aria-label": t,
					"aria-current": i.value.page === e ? "page" : void 0
				}, [(z(), V(Fr(n), { size: 20 })), H("span", null, A(t), 1)], 8, ey))), 128))]))), 128))]),
				H("div", ty, [F(Y).inventory ? (z(), B("section", ny, [H("h3", null, [U(F(Qs), { size: 16 }), u[13] ||= W("本地知识库", -1)]), (z(!0), B(R, null, L([
					["知识实体", F(Y).inventory.entities],
					["图谱关系", F(Y).inventory.relations],
					["证据段落", F(Y).inventory.passages]
				], ([e, t]) => (z(), B("p", { key: e }, [H("span", null, A(e), 1), H("b", null, A(t.toLocaleString("en-US")), 1)]))), 128))])) : G("", !0), H("a", ry, [
					U(F(zs), { size: 18 }),
					u[14] ||= H("span", null, "接口文档", -1),
					U(F(Ls), { size: 15 })
				])])
			], 8, Zv),
			H("div", iy, [
				H("header", ay, [
					H("button", {
						class: "plain",
						"aria-label": "切换侧栏",
						"aria-controls": "sidebar",
						"aria-expanded": h.value ? _.value : !g.value,
						onClick: u[5] ||= (e) => h.value ? _.value = !_.value : g.value = !g.value
					}, [U(F(gc), { size: 19 })], 8, oy),
					H("div", sy, [
						H("span", null, A(d.value[0]), 1),
						U(F(Js), { size: 15 }),
						H("strong", null, A(f.value), 1)
					]),
					H("div", cy, [
						H("a", {
							class: "account-link",
							href: o(F(Z) ? "profile" : "login"),
							title: F(Z)?.username || "登录 / 注册"
						}, [U(F(Rc), { size: 16 }), H("span", null, A(F(Z)?.nickname || "登录"), 1)], 8, ly),
						l.value && l.value !== "css" ? (z(), B("span", {
							key: 0,
							class: "gpu-pill",
							title: "液态玻璃着色器后端：" + l.value.toUpperCase()
						}, [u[15] ||= H("i", null, null, -1), W(A(y.value ? "静谧" : l.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, uy)) : G("", !0),
						H("span", { class: k(["online", { offline: F(Y).neo4j !== "ready" }]) }, [u[16] ||= H("i", null, null, -1), W(A(F(Y).neo4j === "ready" ? "图谱在线" : x.value ? "文档模式" : "连接中"), 1)], 2),
						H("button", {
							class: "plain",
							onClick: u[6] ||= (e) => b.value = !b.value,
							"aria-label": b.value ? "浅色模式" : "深色模式",
							title: b.value ? "浅色模式" : "深色模式"
						}, [(z(), V(Fr(b.value ? F(Pc) : F(hc)), { size: 19 }))], 8, dy),
						H("button", {
							class: "plain",
							"aria-label": "使用说明",
							title: "使用说明",
							onClick: u[7] ||= (e) => te()
						}, [U(F(Xs), { size: 20 })])
					])
				]),
				H("main", fy, [!x.value && S.value ? (z(), B("section", py, [H("p", null, A(S.value), 1), H("button", { onClick: ne }, "重新连接")])) : x.value ? G("", !0) : (z(), B("div", my, [U(F(Fs), { class: "breath" }), u[17] ||= W(" 正在连接本地知识库…", -1)])), U(io, {
					name: "page",
					mode: "out-in"
				}, {
					default: Ln(() => [x.value ? (z(), V(Fr(a[i.value.page]), {
						key: F(n) || r.value,
						route: i.value
					}, null, 8, ["route"])) : G("", !0)]),
					_: 1
				})]),
				H("footer", hy, [
					U(F(Oc), { size: 15 }),
					u[18] ||= W("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
					u[19] ||= H("a", {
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
				onClose: u[10] ||= (e) => /* @__PURE__ */ Qt(E) ? E.value++ : E++,
				onClick: u[11] ||= _s((e) => C.value.close(), ["self"])
			}, [H("div", gy, [H("button", {
				class: "plain close",
				"aria-label": "关闭",
				onClick: u[8] ||= (e) => C.value.close()
			}, [U(F(Bc), { size: 20 })]), ee.value ? (z(), B(R, { key: 0 }, [
				u[21] ||= H("h2", null, "使用心知", -1),
				H("label", null, [I(H("input", {
					type: "checkbox",
					"onUpdate:modelValue": u[9] ||= (e) => y.value = e
				}, null, 512), [[is, y.value]]), u[20] ||= W(" 减少动画效果", -1)]),
				u[22] ||= H("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
				u[23] ||= H("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
				u[24] ||= H("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
				H("p", _y, " 本机已发布 " + A(F(Y).published_sources) + " 条来源记录，包含 " + A(F(Y).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
			], 64)) : w.value ? (z(), B(R, { key: 1 }, [
				H("span", vy, A(w.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
				H("h2", null, A(w.value.title), 1),
				H("p", yy, A(w.value.publisher) + " / " + A(w.value.section), 1),
				u[27] ||= H("h3", { class: "line" }, "知识摘要", -1),
				H("p", null, A(w.value.summary), 1),
				u[28] ||= H("h3", null, "原文短摘", -1),
				H("blockquote", null, A(w.value.excerpt), 1),
				w.value.source.startsWith("hpo_") ? (z(), B("p", by, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : G("", !0),
				H("p", xy, [
					W(" 资料版本 v" + A(w.value.version) + " · 第 " + A(w.value.id.split(".").pop()) + " 段", 1),
					u[25] ||= H("br", null, null, -1),
					W("版本编号　" + A(w.value.revision), 1)
				]),
				H("div", Sy, [w.value.reading_url ? (z(), B("a", {
					key: 0,
					class: "btn",
					href: w.value.reading_url
				}, "对照教材原段", 8, Cy)) : G("", !0), H("a", {
					class: "primary btn",
					target: "_blank",
					rel: "noreferrer",
					href: w.value.url
				}, [u[26] ||= W("访问来源网站 ", -1), U(F(ec), { size: 15 })], 8, wy)])
			], 64)) : (z(), B("p", Ty, A(T.value || "正在回读当前发布版本…"), 1))])], 544),
			U(io, { name: "page" }, {
				default: Ln(() => [F(Hc) ? (z(), B("div", Ey, A(F(Hc)), 1)) : G("", !0)]),
				_: 1
			})
		], 2)) : (z(), B("div", Xv, "正在连接心知…"))], 64));
	}
}, [["__scopeId", "data-v-9adfe125"]])).mount("#app");
