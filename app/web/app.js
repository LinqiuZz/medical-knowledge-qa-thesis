// \0rolldown/runtime.js
var e = Object.defineProperty, t = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, n = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
};
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function r(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
function i(e) {
	if (E(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], o = j(r) ? a(r) : i(r);
			if (o) for (let e in o) t[e] = o[e];
		}
		return t;
	}
	if (j(e) || N(e)) return e;
}
function a(e) {
	let t = {};
	return e.replace(Ce, (e) => e.startsWith("/*") ? "" : e).split(xe).forEach((e) => {
		if (e) {
			let n = e.split(Se);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function o(e) {
	let t = "";
	if (j(e)) t = e;
	else if (E(e)) for (let n = 0; n < e.length; n++) {
		let r = o(e[n]);
		r && (t += r + " ");
	}
	else if (N(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function s(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !j(t) && (e.class = o(t)), n && (e.style = i(n)), e;
}
function c(e) {
	return !!e || e === "";
}
function l(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = p(e[i], t[i], n);
	return r;
}
function u(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && p(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function d(e, t, n) {
	let r = D(e), i = D(t);
	if (r || i || (r = O(e), i = O(t), r || i)) return r && i ? u(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = T(e, r), a = T(t, r);
		if (i && !a || !i && a || !p(e[r], t[r], n)) return !1;
	}
	return h(e) === h(t);
}
function f(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function p(e, t, n) {
	if (e === t) return !0;
	let r = k(e), i = k(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = M(e), i = M(t), r || i ? e === t : (r = E(e), i = E(t), r || i ? r && i ? f(e, t, n, l) : !1 : (r = N(e), i = N(t), r || i ? !r || !i ? !1 : f(e, t, n, d) : String(e) === String(t))));
}
function m(e, t) {
	return e.findIndex((e) => p(e, t));
}
function h(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ne(e) : String(e);
}
var g, _, v, y, b, x, S, C, w, T, E, D, O, k, A, j, M, N, ee, te, ne, re, ie, ae, oe, se, ce, le, ue, de, fe, pe, me, P, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, F, De, Oe, ke = t((() => {
	g = {}, _ = [], v = () => {}, y = () => !1, b = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), x = (e) => e.startsWith("onUpdate:"), S = Object.assign, C = (e, t) => {
		let n = e.indexOf(t);
		n > -1 && e.splice(n, 1);
	}, w = Object.prototype.hasOwnProperty, T = (e, t) => w.call(e, t), E = Array.isArray, D = (e) => ne(e) === "[object Map]", O = (e) => ne(e) === "[object Set]", k = (e) => ne(e) === "[object Date]", A = (e) => typeof e == "function", j = (e) => typeof e == "string", M = (e) => typeof e == "symbol", N = (e) => typeof e == "object" && !!e, ee = (e) => (N(e) || A(e)) && A(e.then) && A(e.catch), te = Object.prototype.toString, ne = (e) => te.call(e), re = (e) => ne(e).slice(8, -1), ie = (e) => ne(e) === "[object Object]", ae = (e) => j(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, oe = /* @__PURE__ */ r(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), se = 1e4, ce = (e) => {
		let t = /* @__PURE__ */ Object.create(null), n = 0;
		return ((r) => {
			let i = t[r];
			return i === void 0 ? (++n > se && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
		});
	}, le = /-\w/g, ue = /* @__PURE__ */ ce((e) => e.replace(le, (e) => e.slice(1).toUpperCase())), de = /\B([A-Z])/g, fe = /* @__PURE__ */ ce((e) => e.replace(de, "-$1").toLowerCase()), pe = /* @__PURE__ */ ce((e) => e.charAt(0).toUpperCase() + e.slice(1)), me = /* @__PURE__ */ ce((e) => e ? `on${pe(e)}` : ""), P = (e, t) => !Object.is(e, t), he = (e, ...t) => {
		for (let n = 0; n < e.length; n++) e[n](...t);
	}, ge = (e, t, n, r = !1) => {
		Object.defineProperty(e, t, {
			configurable: !0,
			enumerable: !1,
			writable: r,
			value: n
		});
	}, _e = (e) => {
		let t = parseFloat(e);
		return isNaN(t) ? e : t;
	}, ve = (e) => {
		let t = j(e) ? Number(e) : NaN;
		return isNaN(t) ? e : t;
	}, be = () => ye ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, xe = /;(?![^(]*\))/g, Se = /:([^]+)/, Ce = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g, we = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Te = /* @__PURE__ */ r(we), Ee = (e) => !!(e && e.__v_isRef === !0), F = (e) => j(e) ? e : e == null ? "" : E(e) || N(e) && (e.toString === te || !A(e.toString)) ? Ee(e) ? F(e.value) : JSON.stringify(e, De, 2) : String(e), De = (e, t) => Ee(t) ? De(e, t.value) : D(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Oe(t, r) + " =>"] = n, e), {}) } : O(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Oe(e)) } : M(t) ? Oe(t) : N(t) && !E(t) && !ie(t) ? String(t) : t, Oe = (e, t = "") => M(e) ? `Symbol(${e.description ?? t})` : e;
}));
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
function Ae() {
	return Pt;
}
function je(e, t = !1) {
	Pt && (Pt.active ? Pt.cleanups.push(e) : e());
}
function Me(e, t = !1) {
	e.flags |= 8, t ? (e.next = Vt, Vt = e) : (e.next = Bt, Bt = e);
}
function Ne() {
	zt++;
}
function Pe() {
	if (--zt > 0) return;
	if (Vt) {
		let e = Vt;
		for (Vt = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Bt;) {
		let t = Bt;
		for (Bt = void 0; t;) {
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
function Fe(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function Ie(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), ze(r), Be(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function Le(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (Re(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function Re(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Wt) || (e.globalVersion = Wt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Le(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = It, r = Ht;
	It = e, Ht = !0;
	try {
		Fe(e);
		let n = e.fn(e._value);
		(t.version === 0 || P(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		It = n, Ht = r, Ie(e), e.flags &= -3;
	}
}
function ze(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) ze(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function Be(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function Ve() {
	Ut.push(Ht), Ht = !1;
}
function He() {
	let e = Ut.pop();
	Ht = e === void 0 || e;
}
function Ue(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = It;
		It = void 0;
		try {
			t();
		} finally {
			It = e;
		}
	}
}
function We(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) We(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
function Ge(e, t, n) {
	if (Ht && It) {
		let t = qt.get(e);
		t || qt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Kt()), r.map = t, r.key = n), r.track();
	}
}
function Ke(e, t, n, r, i, a) {
	let o = qt.get(e);
	if (!o) {
		Wt++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ne(), t === "clear") o.forEach(s);
	else {
		let i = E(e), a = i && ae(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Xt || !M(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Xt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Jt)), D(e) && s(o.get(Yt)));
				break;
			case "delete":
				i || (s(o.get(Jt)), D(e) && s(o.get(Yt)));
				break;
			case "set": D(e) && s(o.get(Jt));
		}
	}
	Pe();
}
function qe(e, t) {
	let n = qt.get(e);
	return n && n.get(t);
}
function Je(e) {
	let t = /* @__PURE__ */ vt(e);
	return t === e || (Ge(t, "iterate", Xt), /* @__PURE__ */ gt(e)) ? t : /* @__PURE__ */ ht(e) ? /* @__PURE__ */ mt(e) ? t.map((e) => bn(yn(e))) : t.map(bn) : t.map(yn);
}
function Ye(e) {
	return Ge(e = /* @__PURE__ */ vt(e), "iterate", Xt), e;
}
function Xe(e, t) {
	return /* @__PURE__ */ ht(e) ? bn(/* @__PURE__ */ mt(e) ? yn(t) : t) : yn(t);
}
function Ze(e, t, n) {
	let r = Ye(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ gt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Qe(a.next(), n), i !== Qt[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => Qe(a._next(), n);
	}
	return a;
}
function Qe(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
function $e(e, t, n, r, i, a) {
	let o = Ye(e), s = o !== e && !/* @__PURE__ */ gt(e), c = o[t];
	if (c !== Qt[t]) {
		let t = c.apply(e, a);
		return s ? yn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, Xe(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function et(e, t, n, r) {
	let i = Ye(e), a = i !== e && !/* @__PURE__ */ gt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = Xe(e, t)), n.call(this, t, Xe(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? Xe(e, c) : c;
}
function tt(e, t, n) {
	let r = /* @__PURE__ */ vt(e);
	Ge(r, "iterate", Xt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ _t(n[0]) ? (n[0] = /* @__PURE__ */ vt(n[0]), r[t](...n)) : i;
}
function nt(e, t, n = []) {
	Ve(), Ne();
	let r = (/* @__PURE__ */ vt(e))[t].apply(e, n);
	return Pe(), He(), r;
}
function rt(e) {
	M(e) || (e = String(e));
	let t = /* @__PURE__ */ vt(this);
	return Ge(t, "has", e), t.hasOwnProperty(e);
}
function it(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ vt(i), o = D(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? ln : t ? bn : yn;
		return !t && Ge(a, "iterate", c ? Yt : Jt), S(Object.create(l), { next() {
			let { value: e, done: t } = l.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [u(e[0]), u(e[1])] : u(e),
				done: t
			};
		} });
	};
}
function at(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function ot(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ vt(r), a = /* @__PURE__ */ vt(n);
			e || (P(n, a) && Ge(i, "get", n), Ge(i, "get", a));
			let { has: o } = un(i), s = t ? ln : e ? bn : yn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && Ge(/* @__PURE__ */ vt(t), "iterate", Jt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ vt(n), i = /* @__PURE__ */ vt(t);
			return e || (P(t, i) && Ge(r, "has", t), Ge(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ vt(a), s = t ? ln : e ? bn : yn;
			return !e && Ge(o, "iterate", Jt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return S(n, e ? {
		add: at("add"),
		set: at("set"),
		delete: at("delete"),
		clear: at("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ vt(this), r = un(n), i = /* @__PURE__ */ vt(e), a = !t && !/* @__PURE__ */ gt(e) && !/* @__PURE__ */ ht(e) ? i : e;
			return r.has.call(n, a) || P(e, a) && r.has.call(n, e) || P(i, a) && r.has.call(n, i) || (n.add(a), Ke(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ gt(n) || /* @__PURE__ */ ht(n) || (n = /* @__PURE__ */ vt(n));
			let r = /* @__PURE__ */ vt(this), { has: i, get: a } = un(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ vt(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? P(n, s) && Ke(r, "set", e, n, s) : Ke(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ vt(this), { has: n, get: r } = un(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ vt(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Ke(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ vt(this), t = e.size !== 0, n = e.clear();
			return t && Ke(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = it(r, e, t);
	}), n;
}
function st(e, t) {
	let n = ot(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(T(n, i) && i in r ? n : r, i, a);
}
function ct(e) {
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
function lt(e) {
	return /* @__PURE__ */ ht(e) ? e : pt(e, !1, an, dn, hn);
}
// @__NO_SIDE_EFFECTS__
function ut(e) {
	return pt(e, !1, sn, fn, gn);
}
// @__NO_SIDE_EFFECTS__
function dt(e) {
	return pt(e, !0, on, pn, _n);
}
// @__NO_SIDE_EFFECTS__
function ft(e) {
	return pt(e, !0, cn, mn, vn);
}
function pt(e, t, n, r, i) {
	if (!N(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = ct(re(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function mt(e) {
	return /* @__PURE__ */ ht(e) ? /* @__PURE__ */ mt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function ht(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function gt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function _t(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function vt(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ vt(t) : e;
}
function yt(e) {
	return !T(e, "__v_skip") && Object.isExtensible(e) && ge(e, "__v_skip", !0), e;
}
// @__NO_SIDE_EFFECTS__
function bt(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function I(e) {
	return St(e, !1);
}
// @__NO_SIDE_EFFECTS__
function xt(e) {
	return St(e, !0);
}
function St(e, t) {
	return /* @__PURE__ */ bt(e) ? e : new xn(e, t);
}
function Ct(e) {
	e.dep && e.dep.trigger();
}
function L(e) {
	return /* @__PURE__ */ bt(e) ? e.value : e;
}
function wt(e) {
	return A(e) ? e() : L(e);
}
function Tt(e) {
	return /* @__PURE__ */ mt(e) ? e : new Proxy(e, Sn);
}
function Et(e) {
	return new Cn(e);
}
// @__NO_SIDE_EFFECTS__
function Dt(e) {
	let t = E(e) ? Array(e.length) : {};
	for (let n in e) t[n] = kt(e, n);
	return t;
}
// @__NO_SIDE_EFFECTS__
function Ot(e, t, n) {
	return /* @__PURE__ */ bt(e) ? e : A(e) ? new Tn(e) : N(e) && arguments.length > 1 ? kt(e, t, n) : /* @__PURE__ */ I(e);
}
function kt(e, t, n) {
	return new wn(e, t, n);
}
// @__NO_SIDE_EFFECTS__
function At(e, t, n = !1) {
	let r, i;
	return A(e) ? r = e : (r = e.get, i = e.set), new En(r, i, n);
}
function jt(e, t = !1, n = kn) {
	if (n) {
		let t = On.get(n);
		t || On.set(n, t = []), t.push(e);
	}
}
function Mt(e, t, n = g) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ gt(e) || i === !1 || i === 0 ? Nt(e, 1) : Nt(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ bt(e) ? (d = () => e.value, m = /* @__PURE__ */ gt(e)) : /* @__PURE__ */ mt(e) ? (d = () => l(e), m = !0) : E(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ mt(e) || /* @__PURE__ */ gt(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ bt(e)) return e.value;
		if (/* @__PURE__ */ mt(e)) return l(e);
		if (A(e)) return c ? c(e, 2) : e();
	})) : d = A(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			Ve();
			try {
				f();
			} finally {
				He();
			}
		}
		let t = kn;
		kn = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			kn = t;
		}
	} : v, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => Nt(e(), t);
	}
	let _ = Ae(), y = () => {
		u.stop(), _ && _.active && C(_.effects, u);
	};
	if (a && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				y();
			}
		};
	}
	let b = h ? Array(e.length).fill(Dn) : Dn, x = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => P(e, b[t])) : P(n, b))) {
					let e = kn;
					Ve();
					try {
						f && f(), kn = u;
						let e = [
							n,
							b === Dn ? void 0 : h && b[0] === Dn ? [] : b,
							p
						];
						b = n, c ? c(t, 3, e) : t(...e);
					} finally {
						kn = e, He();
					}
				}
			} else u.run();
		}
	};
	return s && s(x), u = new Rt(d), u.scheduler = o ? () => o(x, !1) : x, p = (e) => jt(e, !1, u), f = u.onStop = () => {
		let e = On.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			On.delete(u);
		}
	}, t ? r ? x(!0) : b = u.run() : o ? o(x.bind(null, !0), !0) : u.run(), y.pause = u.pause.bind(u), y.resume = u.resume.bind(u), y.stop = y, y;
}
function Nt(e, t = Infinity, n) {
	if (t <= 0 || !N(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ bt(e)) Nt(e.value, t, n);
	else if (E(e)) for (let r = 0; r < e.length; r++) Nt(e[r], t, n);
	else if (O(e) || D(e)) e.forEach((e) => {
		Nt(e, t, n);
	});
	else if (ie(e)) {
		for (let r in e) Nt(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Nt(e[r], t, n);
	}
	return e;
}
var Pt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht, Ut, Wt, Gt, Kt, qt, Jt, Yt, Xt, Zt, Qt, $t, en, tn, nn, rn, an, on, sn, cn, ln, un, dn, fn, pn, mn, hn, gn, _n, vn, yn, bn, xn, Sn, Cn, wn, Tn, En, Dn, On, kn, An = t((() => {
	ke(), Ft = class {
		constructor(e = !1) {
			this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Pt && (Pt.active ? (this.parent = Pt, this.index = (Pt.scopes || (Pt.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
				let t = Pt;
				try {
					return Pt = this, e();
				} finally {
					Pt = t;
				}
			}
		}
		on() {
			++this._on === 1 && (this.prevScope = Pt, Pt = this);
		}
		off() {
			if (this._on > 0 && --this._on === 0) {
				if (Pt === this) Pt = this.prevScope;
				else {
					let e = Pt;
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
	}, Lt = /* @__PURE__ */ new WeakSet(), Rt = class {
		constructor(e) {
			this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Pt && (Pt.active ? Pt.effects.push(this) : this.flags &= -2);
		}
		pause() {
			this.flags |= 64;
		}
		resume() {
			this.flags & 64 && (this.flags &= -65, Lt.has(this) && (Lt.delete(this), this.trigger()));
		}
		notify() {
			this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Me(this);
		}
		run() {
			if (!(this.flags & 1)) return this.fn();
			this.flags |= 2, Ue(this), Fe(this);
			let e = It, t = Ht;
			It = this, Ht = !0;
			try {
				return this.fn();
			} finally {
				Ie(this), It = e, Ht = t, this.flags &= -3;
			}
		}
		stop() {
			if (this.flags & 1) {
				for (let e = this.deps; e; e = e.nextDep) ze(e);
				this.deps = this.depsTail = void 0, Ue(this), this.onStop && this.onStop(), this.flags &= -2;
			}
		}
		trigger() {
			this.flags & 64 ? Lt.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
		}
		runIfDirty() {
			Le(this) && this.run();
		}
		get dirty() {
			return Le(this);
		}
	}, zt = 0, Ht = !0, Ut = [], Wt = 0, Gt = class {
		constructor(e, t) {
			this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
		}
	}, Kt = class {
		constructor(e) {
			this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
		}
		track(e) {
			if (!It || !Ht || It === this.computed) return;
			let t = this.activeLink;
			if (t === void 0 || t.sub !== It) t = this.activeLink = new Gt(It, this), It.deps ? (t.prevDep = It.depsTail, It.depsTail.nextDep = t, It.depsTail = t) : It.deps = It.depsTail = t, We(t);
			else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
				let e = t.nextDep;
				e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = It.depsTail, t.nextDep = void 0, It.depsTail.nextDep = t, It.depsTail = t, It.deps === t && (It.deps = e);
			}
			return t;
		}
		trigger(e) {
			this.version++, Wt++, this.notify(e);
		}
		notify(e) {
			Ne();
			try {
				for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
			} finally {
				Pe();
			}
		}
	}, qt = /* @__PURE__ */ new WeakMap(), Jt = /* @__PURE__ */ Symbol(""), Yt = /* @__PURE__ */ Symbol(""), Xt = /* @__PURE__ */ Symbol(""), Zt = {
		__proto__: null,
		[Symbol.iterator]() {
			return Ze(this, Symbol.iterator, (e) => Xe(this, e));
		},
		concat(...e) {
			return Je(this).concat(...e.map((e) => E(e) ? Je(e) : e));
		},
		entries() {
			return Ze(this, "entries", (e) => (e[1] = Xe(this, e[1]), e));
		},
		every(e, t) {
			return $e(this, "every", e, t, void 0, arguments);
		},
		filter(e, t) {
			return $e(this, "filter", e, t, (e) => e.map((e) => Xe(this, e)), arguments);
		},
		find(e, t) {
			return $e(this, "find", e, t, (e) => Xe(this, e), arguments);
		},
		findIndex(e, t) {
			return $e(this, "findIndex", e, t, void 0, arguments);
		},
		findLast(e, t) {
			return $e(this, "findLast", e, t, (e) => Xe(this, e), arguments);
		},
		findLastIndex(e, t) {
			return $e(this, "findLastIndex", e, t, void 0, arguments);
		},
		forEach(e, t) {
			return $e(this, "forEach", e, t, void 0, arguments);
		},
		includes(...e) {
			return tt(this, "includes", e);
		},
		indexOf(...e) {
			return tt(this, "indexOf", e);
		},
		join(e) {
			return Je(this).join(e);
		},
		lastIndexOf(...e) {
			return tt(this, "lastIndexOf", e);
		},
		map(e, t) {
			return $e(this, "map", e, t, void 0, arguments);
		},
		pop() {
			return nt(this, "pop");
		},
		push(...e) {
			return nt(this, "push", e);
		},
		reduce(e, ...t) {
			return et(this, "reduce", e, t);
		},
		reduceRight(e, ...t) {
			return et(this, "reduceRight", e, t);
		},
		shift() {
			return nt(this, "shift");
		},
		some(e, t) {
			return $e(this, "some", e, t, void 0, arguments);
		},
		splice(...e) {
			return nt(this, "splice", e);
		},
		toReversed() {
			return Je(this).toReversed();
		},
		toSorted(e) {
			return Je(this).toSorted(e);
		},
		toSpliced(...e) {
			return Je(this).toSpliced(...e);
		},
		unshift(...e) {
			return nt(this, "unshift", e);
		},
		values() {
			return Ze(this, "values", (e) => Xe(this, e));
		}
	}, Qt = Array.prototype, $t = /* @__PURE__ */ r("__proto__,__v_isRef,__isVue"), en = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(M)), tn = class {
		constructor(e = !1, t = !1) {
			this._isReadonly = e, this._isShallow = t;
		}
		get(e, t, n) {
			if (t === "__v_skip") return e.__v_skip;
			let r = this._isReadonly, i = this._isShallow;
			if (t === "__v_isReactive") return !r;
			if (t === "__v_isReadonly") return r;
			if (t === "__v_isShallow") return i;
			if (t === "__v_raw") return n === (r ? i ? vn : _n : i ? gn : hn).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
			let a = E(e);
			if (!r) {
				let e;
				if (a && (e = Zt[t])) return e;
				if (t === "hasOwnProperty") return rt;
			}
			let o = Reflect.get(e, t, /* @__PURE__ */ bt(e) ? e : n);
			if ((M(t) ? en.has(t) : $t(t)) || (r || Ge(e, "get", t), i)) return o;
			if (/* @__PURE__ */ bt(o)) {
				let e = a && ae(t) ? o : o.value;
				return r && N(e) ? /* @__PURE__ */ dt(e) : e;
			}
			return N(o) ? r ? /* @__PURE__ */ dt(o) : /* @__PURE__ */ lt(o) : o;
		}
	}, nn = class extends tn {
		constructor(e = !1) {
			super(!1, e);
		}
		set(e, t, n, r) {
			let i = e[t], a = E(e) && ae(t);
			if (!this._isShallow) {
				let e = /* @__PURE__ */ ht(i);
				if (!/* @__PURE__ */ gt(n) && !/* @__PURE__ */ ht(n) && (i = /* @__PURE__ */ vt(i), n = /* @__PURE__ */ vt(n)), !a && /* @__PURE__ */ bt(i) && !/* @__PURE__ */ bt(n)) return e || (i.value = n), !0;
			}
			let o = a ? Number(t) < e.length : T(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ bt(e) ? e : r);
			return e === /* @__PURE__ */ vt(r) && s && (o ? P(n, i) && Ke(e, "set", t, n, i) : Ke(e, "add", t, n)), s;
		}
		deleteProperty(e, t) {
			let n = T(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
			return i && n && Ke(e, "delete", t, void 0, r), i;
		}
		has(e, t) {
			let n = Reflect.has(e, t);
			return M(t) && en.has(t) || Ge(e, "has", t), n;
		}
		ownKeys(e) {
			return Ge(e, "iterate", E(e) ? "length" : Jt), Reflect.ownKeys(e);
		}
	}, rn = class extends tn {
		constructor(e = !1) {
			super(!0, e);
		}
		set(e, t) {
			return !0;
		}
		deleteProperty(e, t) {
			return !0;
		}
	}, an = /* @__PURE__ */ new nn(), on = /* @__PURE__ */ new rn(), sn = /* @__PURE__ */ new nn(!0), cn = /* @__PURE__ */ new rn(!0), ln = (e) => e, un = (e) => Reflect.getPrototypeOf(e), dn = { get: /* @__PURE__ */ st(!1, !1) }, fn = { get: /* @__PURE__ */ st(!1, !0) }, pn = { get: /* @__PURE__ */ st(!0, !1) }, mn = { get: /* @__PURE__ */ st(!0, !0) }, hn = /* @__PURE__ */ new WeakMap(), gn = /* @__PURE__ */ new WeakMap(), _n = /* @__PURE__ */ new WeakMap(), vn = /* @__PURE__ */ new WeakMap(), yn = (e) => N(e) ? /* @__PURE__ */ lt(e) : e, bn = (e) => N(e) ? /* @__PURE__ */ dt(e) : e, xn = class {
		constructor(e, t) {
			this.dep = new Kt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ vt(e), this._value = t ? e : yn(e), this.__v_isShallow = t;
		}
		get value() {
			return this.dep.track(), this._value;
		}
		set value(e) {
			let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ gt(e) || /* @__PURE__ */ ht(e);
			e = n ? e : /* @__PURE__ */ vt(e), P(e, t) && (this._rawValue = e, this._value = n ? e : yn(e), this.dep.trigger());
		}
	}, Sn = {
		get: (e, t, n) => t === "__v_raw" ? e : L(Reflect.get(e, t, n)),
		set: (e, t, n, r) => {
			let i = e[t];
			return /* @__PURE__ */ bt(i) && !/* @__PURE__ */ bt(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
		}
	}, Cn = class {
		constructor(e) {
			this.__v_isRef = !0, this._value = void 0;
			let t = this.dep = new Kt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
			this._get = n, this._set = r;
		}
		get value() {
			return this._value = this._get();
		}
		set value(e) {
			this._set(e);
		}
	}, wn = class {
		constructor(e, t, n) {
			this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = M(t) ? t : String(t), this._raw = /* @__PURE__ */ vt(e);
			let r = !0, i = e;
			if (!E(e) || M(this._key) || !ae(this._key)) do
				r = !/* @__PURE__ */ _t(i) || /* @__PURE__ */ gt(i);
			while (r && (i = i.__v_raw));
			this._shallow = r;
		}
		get value() {
			let e = this._object[this._key];
			return this._shallow && (e = L(e)), this._value = e === void 0 ? this._defaultValue : e;
		}
		set value(e) {
			if (this._shallow && /* @__PURE__ */ bt(this._raw[this._key])) {
				let t = this._object[this._key];
				if (/* @__PURE__ */ bt(t)) {
					t.value = e;
					return;
				}
			}
			this._object[this._key] = e;
		}
		get dep() {
			return qe(this._raw, this._key);
		}
	}, Tn = class {
		constructor(e) {
			this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
		}
		get value() {
			return this._value = this._getter();
		}
	}, En = class {
		constructor(e, t, n) {
			this.fn = e, this.setter = t, this._value = void 0, this.dep = new Kt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Wt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
		}
		notify() {
			if (this.flags |= 16, !(this.flags & 8) && It !== this) return Me(this, !0), !0;
		}
		get value() {
			let e = this.dep.track();
			return Re(this), e && (e.version = this.dep.version), this._value;
		}
		set value(e) {
			this.setter && this.setter(e);
		}
	}, Dn = {}, On = /* @__PURE__ */ new WeakMap(), kn = void 0;
}));
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function jn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		Nn(e, t, n);
	}
}
function Mn(e, t, n, r) {
	if (A(e)) {
		let i = jn(e, t, n, r);
		return i && ee(i) && i.catch((e) => {
			Nn(e, t, n, void 0, !0);
		}), i;
	}
	if (E(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Mn(e[a], t, n, r));
		return i;
	}
}
function Nn(e, t, n, r = !0, i = !1) {
	let a = t ? t.vnode : null, { errorHandler: o, throwUnhandledErrorInProduction: s } = t && t.appContext.config || g;
	if (t) {
		let r = t.parent, a = t.proxy, s = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t && !r.isUnmounted && (!i || r.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, a, s) === !1) return;
			}
			r = r.parent;
		}
		if (o) {
			Ve(), jn(o, null, 10, [
				e,
				a,
				s
			]), He();
			return;
		}
	}
	Pn(e, n, a, r, s);
}
function Pn(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
function Fn(e) {
	let t = la || ca;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function In(e) {
	let t = ia + 1, n = ra.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = ra[r], a = da(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Ln(e) {
	if (!(e.flags & 1)) {
		let t = da(e), n = ra[ra.length - 1];
		!n || !(e.flags & 2) && t >= da(n) ? ra.push(e) : ra.splice(In(t), 0, e), e.flags |= 1, Rn();
	}
}
function Rn() {
	la ||= ca.then(Un);
}
function zn(e) {
	if (!E(e)) oa && e.id === -1 ? oa.splice(sa + 1, 0, e) : e.flags & 1 || (aa.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) aa.push(e[t]);
	Rn();
}
function Bn(e, t, n, r = ia + 1) {
	for (; r < ra.length; r++) {
		let n = ra[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			ra.splice(r, 1), r = e ? r - 1 : ia, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Vn(e, t, n = 0) {
	if (aa.length) {
		let e = aa, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < aa.length; i++) {
				let a = aa[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? aa[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => da(e) - da(t));
		if (aa.length = r, oa) {
			for (let e = 0; e < i.length; e++) oa.push(i[e]);
			return;
		}
		for (oa = i, sa = 0; sa < oa.length; sa++) {
			let e = oa[sa];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		oa = null, sa = 0;
	}
}
function Hn(e, t) {
	if (ua) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(aa);
	e(), ua = !0;
	try {
		Bn(void 0, t), Vn(void 0, n, t);
	} finally {
		ua = !1;
	}
}
function Un(e) {
	try {
		for (ia = 0; ia < ra.length; ia++) {
			let e = ra[ia];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), jn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; ia < ra.length; ia++) {
			let e = ra[ia];
			e && (e.flags &= -2);
		}
		ia = -1, ra.length = 0, Vn(e), la = null, (ra.length || aa.length) && Un(e);
	}
}
function Wn(e) {
	let t = fa;
	return fa = e, pa = e && e.type.__scopeId || null, t;
}
function Gn(e, t = fa, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Ai(-1);
		let i = Wn(t), a = To.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = To.length; e > a; e--) ki();
			Wn(i), r._d && Ai(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function R(e, t) {
	if (fa === null) return e;
	let n = Zi(fa), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = g] = t[e];
		i && (A(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Nt(a), r.push({
			dir: i,
			instance: n,
			value: a,
			oldValue: void 0,
			arg: o,
			modifiers: s
		}));
	}
	return e;
}
function Kn(e, t, n, r) {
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
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		o ? c.oldValue = o[s].value : r === "mounted" && c.oldValue !== void 0 && (c = S({}, c, { oldValue: void 0 }));
		let l = c.dir[r];
		l && (Ve(), Mn(l, n, 8, [
			e.el,
			c,
			i,
			t
		]), He());
	}
}
function qn(e, t) {
	if (Mo) {
		let n = Mo.provides, r = Mo.parent && Mo.parent.provides;
		r === n && (n = Mo.provides = Object.create(r)), n[e] = t;
	}
}
function Jn(e, t, n = !1) {
	let r = No();
	if (r || to) {
		let i = to ? to._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && A(t) ? t.call(r && r.proxy) : t;
	}
}
function Yn(e, t) {
	return $n(e, null, t);
}
function Xn(e, t) {
	return $n(e, null, { flush: "post" });
}
function Zn(e, t) {
	return $n(e, null, { flush: "sync" });
}
function Qn(e, t, n) {
	return $n(e, t, n);
}
function $n(e, t, n = g) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = S({}, n), c = t && r || !t && a !== "post", l;
	if (Ro) {
		if (a === "sync") {
			let e = ha();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = v, e.resume = v, e.pause = v, e;
		}
	}
	let u = Mo;
	s.call = (e, t, n) => Mn(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, yo(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : Ln(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Mt(e, t, s);
	return Ro && (l ? l.push(f) : c && f()), f;
}
function er(e, t, n) {
	let r = this.proxy, i = j(e) ? e.includes(".") ? tr(r, e) : () => r[e] : e.bind(r, r), a;
	A(t) ? a = t : (a = t.handler, n = t);
	let o = Io(this), s = $n(i, a.bind(r), n);
	return o(), s;
}
function tr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
function nr(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !ga.has(e) && (!d || ya(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function rr(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
	function f(e, n) {
		let r = n;
		for (; r;) {
			if (r && r.nodeType === 8) {
				if (r.data === "teleport start anchor") t.targetStart = r;
				else if (r.data === "teleport anchor") {
					t.targetAnchor = r, e._lpa = t.targetAnchor && o(t.targetAnchor);
					break;
				}
			}
			r = o(r);
		}
	}
	function p(e, t) {
		t.anchor = d(o(e), t, s(e), n, r, i, a);
	}
	let m = t.target = Ca(t.props, c), h = ya(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (f(m, c), p(e, t), t.targetAnchor || ar(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || ar(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ir(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
function ir(e, t) {
	let n = e.ctx;
	n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function ar(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[_a] = o, e && (r(a, e, i), r(o, e, i)), o;
}
function or() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Ra(() => {
		e.isMounted = !0;
	}), Va(() => {
		e.isUnmounting = !0;
	}), e;
}
function sr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Co) {
			t = n;
			break;
		}
	}
	return t;
}
function cr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function lr(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: d, onLeave: f, onAfterLeave: p, onLeaveCancelled: m, onBeforeAppear: h, onAppear: g, onAfterAppear: _, onAppearCancelled: v } = t, y = String(e.key), b = cr(n, e), x = (e, t) => {
		e && Mn(e, r, 9, t);
	}, S = (e, t) => {
		let n = t[1];
		x(e, t), E(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, C = {
		mode: a,
		persisted: o,
		beforeEnter(t) {
			let r = s;
			if (!n.isMounted) {
				if (i) r = h || s;
				else return;
			}
			t[Ea] && t[Ea](!0);
			let a = b[y];
			if (a && Ni(e, a)) {
				let e = a.el[Ea];
				if (!e) {
					let t = mr(a);
					e = t && t.el[Ea];
				}
				e && e();
			}
			x(r, [t]);
		},
		enter(e) {
			if (e[Ea]) {
				C.delayedLeave && C.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = g || c, r = _ || l, a = v || u;
				else return;
			}
			let o = !1;
			e[Da] = (t) => {
				o || (o = !0, x(t ? a : r, [e]), C.delayedLeave && C.delayedLeave(), e[Da] = void 0);
			};
			let s = e[Da].bind(null, !1);
			t ? S(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Da] && t[Da](!0), n.isUnmounting) return r();
			x(d, [t]);
			let a = !1;
			t[Ea] = (n) => {
				a || (a = !0, r(), x(n ? m : p, [t]), t[Ea] = void 0, b[i] === e && delete b[i]);
			};
			let o = t[Ea].bind(null, !1);
			b[i] = e, f ? S(f, [t, o]) : o();
		},
		clone(e) {
			let i = lr(e, t, n, r);
			return i.afterLeave = () => {
				C.afterLeave && C.afterLeave();
			}, i.delayLeave = (e, t, n) => {
				C.delayLeave ? C.delayLeave(e, t, n) : n();
			}, i.delayedLeave = () => {
				C.delayedLeave && C.delayedLeave();
			}, i;
		}
	};
	return C;
}
function ur(e) {
	if (Fa(e)) return e = Ii(e), e.children = null, e;
}
function dr(e) {
	if (!Fa(e)) return va(e.type) && e.children ? sr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && A(n.default)) return n.default();
	}
}
function fr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		fr(va(n.type) && dr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && fr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === K && E(e.children)) {
		let n = si(e.children, !1);
		n && fr(n, t);
	}
}
function pr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === K ? (o.patchFlag & 128 && i++, r = r.concat(pr(o.children, t, s))) : (t || o.type !== Co) && r.push(s == null ? o : Ii(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function mr(e) {
	if (e.component) return mr(e.component.subTree);
	if (e.type === K) {
		let t = E(e.children) && si(e.children, !1);
		return t ? mr(t) : void 0;
	}
	if (e.type !== Co) return e;
}
// @__NO_SIDE_EFFECTS__
function hr(e, t) {
	return A(e) ? /* @__PURE__ */ S({ name: e.name }, t, { setup: e }) : e;
}
function gr() {
	let e = No();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function _r(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function vr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
function yr(e, t, n, r, i = !1) {
	if (E(e)) {
		e.forEach((e, a) => yr(e, t && (E(t) ? t[a] : t), n, r, i));
		return;
	}
	if (Pa(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && yr(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Zi(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === g ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ vt(d), p = d === g ? y : (e) => !vr(u, e) && T(f, e), m = (e, t) => !(t && vr(u, t));
	if (l != null && l !== c) {
		if (br(t), j(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ bt(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (A(c)) jn(c, s, 12, [o, u]);
	else {
		let t = j(c), r = /* @__PURE__ */ bt(c);
		if (t || r) {
			let s = () => {
				if (e.f) {
					let n = t ? p(c) ? d[c] : u[c] : m(c) || !e.k ? c.value : u[e.k];
					if (i) E(n) && C(n, a);
					else if (E(n)) n.includes(a) || n.push(a);
					else if (t) u[c] = [a], p(c) && (d[c] = u[c]);
					else {
						let t = [a];
						m(c, e.k) && (c.value = t), e.k && (u[e.k] = t);
					}
				} else t ? (u[c] = o, p(c) && (d[c] = o)) : r && (m(c, e.k) && (c.value = o), e.k && (u[e.k] = o));
			};
			if (o) {
				let t = () => {
					s(), Ma.delete(e);
				};
				t.id = -1, Ma.set(e, t), yo(t, n);
			} else br(e), s();
		}
	}
}
function br(e) {
	let t = Ma.get(e);
	t && (t.flags |= 8, Ma.delete(e));
}
function xr(e, t) {
	if (Na(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Na(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
// @__NO_SIDE_EFFECTS__
function Sr(e) {
	A(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ hr({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => xr(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = Mo;
			if (_r(e), u) return () => Cr(u, e);
			let t = (t) => {
				l = null, Nn(t, e, 13, !r, !0);
			};
			if (s && e.suspense || Ro) return p().then((t) => () => Cr(t, e)).catch((e) => (t(e), () => r ? q(r, { error: e }) : null));
			let a = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ I(), d = /* @__PURE__ */ I(!!i), f, m;
			return je(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && Fa(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Cr(u, e);
				if (c.value && r) return q(r, { error: c.value });
				if (n && !d.value) return Cr(n, e);
			};
		}
	});
}
function Cr(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = q(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
function wr(e, t) {
	Er(e, "a", t);
}
function Tr(e, t) {
	Er(e, "da", t);
}
function Er(e, t, n = Mo) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (Or(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Fa(e.parent.vnode) && Dr(r, t, n, e), e = e.parent;
	}
}
function Dr(e, t, n, r) {
	let i = Or(t, e, r, !0), a = Or("um", () => C(r[t], i), n);
	a.flags = 16;
}
function Or(e, t, n = Mo, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ve();
			let i = Io(n), a = Mn(t, n, e, r);
			return i(), He(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
function kr(e, t = Mo) {
	Or("ec", e, t);
}
function Ar(e) {
	return j(e) ? jr(Ka, e, !1) || e : e || qa;
}
function jr(e, t, n = !0, r = !1) {
	let i = fa || Mo;
	if (i) {
		let n = i.type;
		if (e === Ka) {
			let e = Qi(n, !1);
			if (e && (e === t || e === ue(t) || e === pe(ue(t)))) return n;
		}
		let a = Mr(i[e] || n[e], t) || Mr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Mr(e, t) {
	return e && (e[t] || e[ue(t)] || e[pe(ue(t))]);
}
function z(e, t, n, r) {
	let i, a = n && n[r], o = E(e);
	if (o || j(e)) {
		let n = o && /* @__PURE__ */ mt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ gt(e), s = /* @__PURE__ */ ht(e), e = Ye(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? bn(yn(e[n])) : yn(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (N(e)) {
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
function Nr(e, t, n, r, i, a) {
	if (n ??= {}, fa.ce || fa.parent && Pa(fa.parent) && fa.parent.ce) {
		let e = a != null && n.key == null ? S({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), B(), H(K, null, [q("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = To.length;
	B();
	let c;
	try {
		let i = o && Pr(o(n)), s = n.key || a || i && i.key;
		c = H(K, { key: (s && !M(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = To.length; e > s; e--) ki();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Pr(e) {
	return e.some((e) => !Mi(e) || !(e.type === Co || e.type === K && !Pr(e.children))) ? e : null;
}
function Fr(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : me(r)] = e[r];
	return n;
}
function Ir() {
	return Lr("useAttrs").attrs;
}
function Lr(e) {
	let t = No();
	return t.setupContext ||= Xi(t);
}
function Rr(e) {
	return E(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function zr(e, t) {
	let n = Rr(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? E(r) || A(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function Br(e, t) {
	return !e || !t ? e || t : E(e) && E(t) ? e.concat(t) : S({}, Rr(e), Rr(t));
}
function Vr(e) {
	let t = Gr(e), n = e.proxy, r = e.ctx;
	Qa = !1, t.beforeCreate && Ur(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: y, destroyed: b, unmounted: x, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: D, expose: O, inheritAttrs: k, components: j, directives: M, filters: ee } = t;
	if (l && Hr(l, r, null), o) for (let e in o) {
		let t = o[e];
		A(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		N(t) && (e.data = /* @__PURE__ */ lt(t));
	}
	if (Qa = !0, a) for (let e in a) {
		let t = a[e], i = A(t) ? t.bind(n, n) : A(t.get) ? t.get.bind(n, n) : v, o = !A(t) && A(t.set) ? t.set.bind(n) : v, s = J({
			get: i,
			set: o
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => s.value,
			set: (e) => s.value = e
		});
	}
	if (s) for (let e in s) Wr(s[e], r, n, e);
	if (c) {
		let e = A(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			qn(t, e[t]);
		});
	}
	u && Ur(u, e, "c");
	function te(e, t) {
		E(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (te(La, d), te(Ra, f), te(za, p), te(Ba, m), te(wr, h), te(Tr, g), te(kr, T), te(Ga, C), te(Wa, w), te(Va, y), te(Ha, x), te(Ua, D), E(O)) {
		if (O.length) {
			let t = e.exposed ||= {};
			O.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	S && e.render === v && (e.render = S), k != null && (e.inheritAttrs = k), j && (e.components = j), M && (e.directives = M), D && _r(e);
}
function Hr(e, t, n = v) {
	E(e) && (e = Yr(e));
	for (let n in e) {
		let r = e[n], i;
		i = N(r) ? "default" in r ? Jn(r.from || n, r.default, !0) : Jn(r.from || n) : Jn(r), /* @__PURE__ */ bt(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Ur(e, t, n) {
	Mn(E(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Wr(e, t, n, r) {
	let i = r.includes(".") ? tr(n, r) : () => n[r];
	if (j(e)) {
		let n = t[e];
		A(n) && Qn(i, n);
	} else if (A(e)) Qn(i, e.bind(n));
	else if (N(e)) {
		if (E(e)) e.forEach((e) => Wr(e, t, n, r));
		else {
			let r = A(e.handler) ? e.handler.bind(n) : t[e.handler];
			A(r) && Qn(i, r, e);
		}
	}
}
function Gr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Kr(c, e, o, !0)), Kr(c, t, o)), N(t) && a.set(t, c), c;
}
function Kr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Kr(e, a, n, !0), i && i.forEach((t) => Kr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = $a[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
function qr(e, t) {
	return t ? e ? function() {
		return S(A(e) ? e.call(this, this) : e, A(t) ? t.call(this, this) : t);
	} : t : e;
}
function Jr(e, t) {
	return Zr(Yr(e), Yr(t));
}
function Yr(e) {
	if (E(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Xr(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Zr(e, t) {
	return e ? S(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Qr(e, t) {
	return e ? E(e) && E(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : S(/* @__PURE__ */ Object.create(null), Rr(e), Rr(t ?? {})) : t;
}
function $r(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = S(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Xr(e[r], t[r]);
	return n;
}
function ei() {
	return {
		app: null,
		config: {
			isNativeTag: y,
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
function ti(e, t) {
	return function(n, r = null) {
		A(n) || (n = S({}, n)), r != null && !N(r) && (r = null);
		let i = ei(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: eo++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Uo,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && A(e.install) ? (a.add(e), e.install(c, ...t)) : A(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || q(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Zi(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Mn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = to;
				to = c;
				try {
					return e();
				} finally {
					to = t;
				}
			}
		};
		return c;
	};
}
function ni(e, t, n = g) {
	let r = No(), i = ue(t), a = fe(t), o = no(e, i), s = Et((o, s) => {
		let c, l = g, u;
		return Zn(() => {
			let t = e[i];
			P(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!P(o, c) && !(l !== g && P(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), P(e, l) && (P(e, o) && !P(o, u) || f && l !== g && !P(o, c)) && s(), l = e, u = o;
			}
		};
	});
	return s[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? o || g : s,
				done: !1
			} : { done: !0 };
		} };
	}, s;
}
function ri(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || g, i = n, a = t.startsWith("update:"), o = a && no(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => j(e) ? e.trim() : e)), o.number && (i = i.map(_e)));
	let s, c = r[s = me(t)] || r[s = me(ue(t))];
	!c && a && (c = r[s = me(fe(t))]), c && Mn(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Mn(l, e, 6, i);
	}
}
function ii(e, t, n = !1) {
	let r = n ? ro : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!A(e)) {
		let r = (e) => {
			let n = ii(e, t, !0);
			n && (s = !0, S(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (N(e) && r.set(e, null), null) : (E(a) ? a.forEach((e) => o[e] = null) : S(o, a), N(e) && r.set(e, o), o);
}
function ai(e, t) {
	return !e || !b(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), T(e, t[0].toLowerCase() + t.slice(1)) || T(e, fe(t)) || T(e, t));
}
function oi(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = Wn(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = Ri(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = Ri(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : io(s);
		}
	} catch (t) {
		To.length = 0, Nn(t, e, 1), _ = q(Co);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(x) && (v = ao(v, a)), y = Ii(y, v, !1, !0));
	}
	return n.dirs && (y = Ii(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && fr(va(y.type) && dr(y) || y, n.transition), _ = y, Wn(g), _;
}
function si(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Mi(r)) {
			if (r.type !== Co || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
function ci(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? li(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (ui(o, r, n) && !ai(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || li(r, o, l) : !!o;
	return !1;
}
function li(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!T(e, a) || ui(t, e, a) && !ai(n, a)) return !0;
	}
	return !1;
}
function ui(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && N(r) && N(i) ? !p(r, i) : r !== i;
}
function di({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
function fi(e, t, n, r = !1) {
	let i = {}, a = so();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), mi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ ut(i) : e.type.props ? i : a, e.attrs = a;
}
function pi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ vt(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ai(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (T(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = ue(o);
						i[t] = hi(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		mi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (T(t, a) || (r = fe(a)) !== a && T(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = hi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && T(t, e) || (delete a[e], l = !0);
	}
	l && Ke(e.attrs, "set", "");
}
function mi(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (oe(c)) continue;
		let l = t[c], u;
		i && T(i, u = ue(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : ai(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ vt(n), r = s || g;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = hi(i, t, s, r[s], e, !T(r, s));
		}
	}
	return o;
}
function hi(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = T(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && A(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Io(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === fe(n)) && (r = !0));
	}
	return r;
}
function gi(e, t, n = !1) {
	let r = n ? lo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!A(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = gi(e, t, !0);
			S(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return N(e) && r.set(e, _), _;
	if (E(a)) for (let e = 0; e < a.length; e++) {
		let t = ue(a[e]);
		_i(t) && (o[t] = g);
	}
	else if (a) for (let e in a) {
		let t = ue(e);
		if (_i(t)) {
			let n = a[e], r = o[t] = E(n) || A(n) ? { type: n } : S({}, n), i = r.type, c = !1, l = !0;
			if (E(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = A(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = A(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || T(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return N(e) && r.set(e, l), l;
}
function _i(e) {
	return e[0] !== "$" && !oe(e);
}
function vi(e) {
	return yi(e);
}
function yi(e, t) {
	let n = be();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = v, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Ni(e, t) && (r = pe(e), ce(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === _ && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case So:
				y(e, t, n, r);
				break;
			case Co:
				b(e, t, n, r);
				break;
			case wo:
				e ?? x(t, n, r, o);
				break;
			case K:
				j(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? M(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, P);
		}
		u != null && i ? yr(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && yr(e.ref, null, a, e, !0);
	}, y = (e, t, n, i) => {
		if (e == null) r(t.el = s(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && l(n, t.children);
		}
	}, b = (e, t, n, i) => {
		e == null ? r(t.el = c(t.children || ""), n, i) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = m(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = f(e), r(e, n, i), e = a;
		r(t, n, i);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) T(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), O(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, bi(e, c), l, d), _ && Kn(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !oe(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Hi(p, i, e);
		}
		_ && Kn(e, null, i, "beforeMount");
		let v = Si(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[xo] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && yo(() => {
			try {
				p && Hi(p, i, e), v && g.enter(f), _ && Kn(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || bo(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? zi(e[l]) : Ri(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || g, m = t.props || g, h;
		if (n && xi(n, !1), (h = m.onVnodeBeforeUpdate) && Hi(h, n, t, e), f && Kn(t, e, n, "beforeUpdate"), n && xi(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? k(e.dynamicChildren, d, c, n, r, bi(t, i), o) : s || re(e, t, c, null, n, r, bi(t, i), o, !1), l > 0) {
			if (l & 16) A(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && A(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && yo(() => {
			h && Hi(h, n, t, e), f && Kn(t, e, n, "updated");
		}, r);
	}, k = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Di(c), f = u && (c.type === K || !Ni(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, A = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== g) for (let o in t) !oe(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (oe(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, j = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (k(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && Ci(e, t, !0)) : re(e, t, n, f, a, o, c, l, u);
	}, M = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : N(t, n, r, i, a, o, c) : ee(e, t, c);
	}, N = (e, t, n, r, i, a, o) => {
		let s = e.component = Wi(e, r, i);
		if (Fa(e) && (s.ctx.renderer = P), Ki(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, te, o, a), !e.el) {
				let r = s.subTree = q(Co);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else te(s, e, t, n, i, a, o);
	}, ee = (e, t, n) => {
		let r = t.component = e.component;
		if (ci(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ne(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, te = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ti(e);
					if (n) {
						t && (t.el = c.el, ne(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? yo(t, i) : l());
							};
							t.flags = 48, yo(t, i);
						});
						return;
					}
				}
				let u = t, f;
				xi(e, !1), t ? (t.el = c.el, ne(e, t, o)) : t = c, n && he(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Hi(f, s, t, c), xi(e, !0);
				let p = oi(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || Di(m)), pe(m), e, i, a), t.el = p.el, u === null && di(e, p.el), r && yo(r, i), (f = t.props && t.props.onVnodeUpdated) && yo(() => Hi(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Pa(t);
				if (xi(e, !1), l && he(l), !m && (o = c && c.onVnodeBeforeMount) && Hi(o, d, t), xi(e, !0), s && _e) {
					let t = () => {
						e.subTree = oi(e), _e(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = oi(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && yo(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					yo(() => Hi(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Pa(d.vnode) && d.vnode.shapeFlag & 256) && e.a && yo(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Rt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Ln(u), xi(e, !0), l();
	}, ne = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, pi(e, t.props, r, n), vo(e, t.children, n), Ve(), Bn(e), He();
	}, re = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				ae(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				ie(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && fe(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? ae(l, f, n, r, i, a, o, s, c) : fe(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && D(f, n, r, i, a, o, s, c));
	}, ie = (e, t, n, r, i, a, o, s, c) => {
		e ||= _, t ||= _;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? zi(t[f]) : Ri(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? fe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? zi(t[l]) : Ri(t[l]);
			if (Ni(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? zi(t[f]) : Ri(t[f]);
			if (Ni(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? zi(t[l]) : Ri(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) ce(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? zi(t[l]) : Ri(t[l]);
				e.key != null && g.set(e.key, l);
			}
			let v, y = 0, b = f - m + 1, x = !1, S = 0, C = Array(b);
			for (l = 0; l < b; l++) C[l] = 0;
			for (l = p; l <= d; l++) {
				let r = e[l];
				if (y >= b) {
					ce(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (v = m; v <= f; v++) if (C[v - m] === 0 && Ni(r, t[v])) {
					u = v;
					break;
				}
				u === void 0 ? ce(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? wi(C) : _;
			for (v = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Di(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (v < 0 || l !== w[v] ? se(d, n, p, 2) : v--);
			}
		}
	}, se = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) se(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, P);
		else if (c === K) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) se(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === wo) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[Ea] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), yo(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[Ea];
					s._isLeaving && s[Ea](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, ce = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ve(), yr(s, null, n, e, !0), He()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Pa(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Hi(_, t, e), u & 6) de(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Kn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, P, r) : l && !l.hasOnce && (a !== K || d > 0 && d & 64) ? fe(l, t, n, !1, !0) : (a === K && d & 384 || !i && u & 16) && fe(c, t, n), r && le(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && yo(() => {
			_ && Hi(_, t, e), h && Kn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, le = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === K;
		if (o && !a) {
			ue(n, r);
			return;
		}
		if (t === wo) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? mr(e) : e, c = () => {
			o ? d(n) && ue(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, ue = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, de = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ei(c), Ei(l), r && he(r), i.stop(), a ? (a.flags |= 8, ce(o, e, t, n)) : o && (o.transition = e.vnode.transition, ce(o, e, t, n)), s && yo(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, yo(u, t);
	}, fe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ce(e[o], t, n, r, i);
	}, pe = (e) => {
		if (e.shapeFlag & 6) return pe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[_a];
		return n ? f(n) : t;
	}, me = (e, t, n) => {
		Hn(() => {
			e == null ? t._vnode && ce(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Ui());
	}, P = {
		p: h,
		um: ce,
		m: se,
		r: le,
		mt: N,
		mc: D,
		pc: re,
		pbc: k,
		n: pe,
		o: e
	}, ge, _e;
	return t && ([ge, _e] = t(P)), {
		render: me,
		hydrate: ge,
		createApp: ti(me, ge)
	};
}
function bi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function xi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Si(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Ci(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (E(r) && E(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = zi(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Ci(t, a)), a.type === So && (a.patchFlag === -1 && (a = i[e] = zi(a)), a.el = t.el), a.type === Co && !a.el && (a.el = t.el);
	}
}
function wi(e) {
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
function Ti(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ti(t);
}
function Ei(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Di(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Di(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Di(n.activeBranch) : null;
}
function Oi(e, t) {
	t && t.pendingBranch ? E(e) ? t.effects.push(...e) : t.effects.push(e) : zn(e);
}
function B(e = !1) {
	To.push(Eo = e ? null : []);
}
function ki() {
	To.pop(), Eo = To[To.length - 1] || null;
}
function Ai(e, t = !1) {
	Do += e, e < 0 && Eo && t && (Eo.hasOnce = !0);
}
function ji(e) {
	return e.dynamicChildren = Do > 0 ? Eo || _ : null, ki(), Do > 0 && Eo && Eo.push(e), e;
}
function V(e, t, n, r, i, a) {
	return ji(U(e, t, n, r, i, a, !0));
}
function H(e, t, n, r, i) {
	return ji(q(e, t, n, r, i, !0));
}
function Mi(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Ni(e, t) {
	return e.type === t.type && e.key === t.key;
}
function U(e, t = null, n = null, r = 0, i = null, a = e === K ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Oo(t),
		ref: t && ko(t),
		scopeId: pa,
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
		ctx: fa
	};
	return s ? (Bi(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= j(n) ? 8 : 16), Do > 0 && !o && Eo && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Eo.push(c), c;
}
function Pi(e, t = null, n = null, r = 0, a = null, s = !1) {
	if (e && e !== qa || (e = Co), Mi(e)) {
		let r = Ii(e, t, !0);
		return n && Bi(r, n), Do > 0 && !s && Eo && (r.shapeFlag & 6 ? Eo[Eo.indexOf(e)] = r : Eo.push(r)), r.patchFlag = -2, r;
	}
	if ($i(e) && (e = e.__vccOpts), t) {
		t = Fi(t);
		let { class: e, style: n } = t;
		e && !j(e) && (t.class = o(e)), N(n) && (/* @__PURE__ */ _t(n) && !E(n) && (n = S({}, n)), t.style = i(n));
	}
	let c = j(e) ? 1 : bo(e) ? 128 : va(e) ? 64 : N(e) ? 4 : A(e) ? 2 : 0;
	return U(e, t, n, r, a, c, s, !0);
}
function Fi(e) {
	return e ? /* @__PURE__ */ _t(e) ? S({}, e) : co(e) ? S({}, e[Vo] || e) : e : null;
}
function Ii(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Vi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Oo(l),
		ref: t && t.ref ? n && a ? E(a) ? a.concat(ko(t)) : [a, ko(t)] : ko(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== K ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Ii(e.ssContent),
		ssFallback: e.ssFallback && Ii(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && fr(u, c.clone(u)), u;
}
function W(e = " ", t = 0) {
	return q(So, null, e, t);
}
function Li(e, t) {
	let n = q(wo, null, e);
	return n.staticCount = t, n;
}
function G(e = "", t = !1) {
	return t ? (B(), H(Co, null, e)) : q(Co, null, e);
}
function Ri(e) {
	return e == null || typeof e == "boolean" ? q(Co) : E(e) ? q(K, null, e.slice()) : Mi(e) ? zi(e) : q(So, null, String(e));
}
function zi(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ii(e);
}
function Bi(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (E(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Bi(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !co(t) ? t._ctx = fa : r === 3 && fa && (fa.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (A(t)) {
		if (r & 65) {
			Bi(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: fa
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [W(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Vi(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = o([t.class, r.class]));
		else if (e === "style") t.style = i([t.style, r.style]);
		else if (b(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(E(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !x(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function Hi(e, t, n, r = null) {
	Mn(e, t, 7, [n, r]);
}
function Ui() {
	return jo;
}
function Wi(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || Ao, a = {
		uid: jo++,
		vnode: e,
		type: r,
		parent: t,
		appContext: i,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Ft(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: t ? t.provides : Object.create(i.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: gi(r, i),
		emitsOptions: ii(r, i),
		emit: null,
		emitted: null,
		propsDefaults: g,
		inheritAttrs: r.inheritAttrs,
		ctx: g,
		data: g,
		props: g,
		attrs: g,
		slots: g,
		refs: g,
		setupState: g,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = ri.bind(null, a), e.ce && e.ce(a), a;
}
function Gi(e) {
	return e.vnode.shapeFlag & 4;
}
function Ki(e, t = !1, n = !1) {
	t && Fo(t);
	let { props: r, children: i } = e.vnode, a = Gi(e);
	fi(e, r, a, t), _o(e, i, n || t);
	let o = a ? qi(e, t) : void 0;
	return t && Fo(!1), o;
}
function qi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Za);
	let { setup: r } = n;
	if (r) {
		Ve();
		let n = e.setupContext = r.length > 1 ? Xi(e) : null, i = Io(e), a = jn(r, e, 0, [e.props, n]), o = ee(a);
		if (He(), i(), (o || e.sp) && !Pa(e) && _r(e), o) {
			if (a.then(Lo, Lo), t) return a.then((n) => {
				Fo(!0);
				try {
					Ji(e, n, t);
				} finally {
					Fo(!1);
				}
			}).catch((t) => {
				Nn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Ji(e, a, t);
	} else Yi(e, t);
}
function Ji(e, t, n) {
	A(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : N(t) && (e.setupState = Tt(t)), Yi(e, n);
}
function Yi(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && zo && !r.render) {
			let t = r.template || Gr(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r;
				r.render = zo(t, S(S({
					isCustomElement: n,
					delimiters: a
				}, i), o));
			}
		}
		e.render = r.render || v, Bo && Bo(e);
	}
	{
		let t = Io(e);
		Ve();
		try {
			Vr(e);
		} finally {
			He(), t();
		}
	}
}
function Xi(e) {
	return {
		attrs: new Proxy(e.attrs, Ho),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Zi(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Tt(yt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ya) return Ya[n](e);
		},
		has(e, t) {
			return t in e || t in Ya;
		}
	}) : e.proxy;
}
function Qi(e, t = !0) {
	return A(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function $i(e) {
	return A(e) && "__vccOpts" in e;
}
function ea(e, t, n) {
	try {
		Ai(-1);
		let r = arguments.length;
		return r === 2 ? N(t) && !E(t) ? Mi(t) ? q(e, null, [t]) : q(e, t) : q(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Mi(n) && (n = [n]), q(e, t, n));
	} finally {
		Ai(1);
	}
}
function ta(e, t, n, r) {
	let i = n[r];
	if (i && na(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function na(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (P(n[e], t[e])) return !1;
	return Do > 0 && Eo && Eo.push(e), !0;
}
var ra, ia, aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, bo, xo, K, So, Co, wo, To, Eo, Do, Oo, ko, q, Ao, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo, Bo, Vo, Ho, J, Uo, Wo = t((() => {
	An(), ke(), ra = [], ia = -1, aa = [], oa = null, sa = 0, ca = /* @__PURE__ */ Promise.resolve(), la = null, ua = !1, da = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id, fa = null, pa = null, ma = /* @__PURE__ */ Symbol.for("v-scx"), ha = () => Jn(ma), ga = /* @__PURE__ */ new WeakMap(), _a = /* @__PURE__ */ Symbol("_vte"), va = (e) => e.__isTeleport, ya = (e) => e && (e.disabled || e.disabled === ""), ba = (e) => e && (e.defer || e.defer === ""), xa = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Sa = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Ca = (e, t) => {
		let n = e && e.to;
		return j(n) ? t ? t(n) : null : n;
	}, wa = {
		name: "Teleport",
		__isTeleport: !0,
		process(e, t, n, r, i, a, o, s, c, l) {
			let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = ya(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
				e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
			}, x = (e = t) => {
				let n = ya(e.props), r = e.target = Ca(e.props, m), a = ar(r, e, h, p);
				r && (o !== "svg" && xa(r) ? o = "svg" : o !== "mathml" && Sa(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ir(e, !1)));
			}, S = (e) => {
				let t = () => {
					if (ga.get(e) === t) {
						if (ga.delete(e), ya(e.props)) {
							let t = _(e.el) || n;
							b(e, t, e.anchor), ir(e, !0);
						}
						x(e);
					}
				};
				ga.set(e, t), yo(t, a);
			};
			if (e == null) {
				let e = t.el = h(""), i = t.anchor = h("");
				if (p(e, n, r), p(i, n, r), ba(t.props) || a && a.pendingBranch) {
					S(t);
					return;
				}
				v && (b(t, n, i), ir(t, !0)), x();
			} else {
				t.el = e.el;
				let r = t.anchor = e.anchor, u = ga.get(e);
				if (u) {
					u.flags |= 8, ga.delete(e), S(t);
					return;
				}
				t.targetStart = e.targetStart;
				let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = ya(e.props), _ = g ? n : p, b = g ? r : h;
				if (o === "svg" || xa(p) ? o = "svg" : (o === "mathml" || Sa(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), Ci(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : nr(t, n, r, l, 1);
				else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
					let e = Ca(t.props, m);
					e && (t.target = e, nr(t, e, null, l, 0));
				} else g && nr(t, p, h, l, 1);
				ir(t, v);
			}
		},
		remove(e, t, n, { um: r, o: { remove: i } }, a) {
			let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = ya(f), m = a || !p, h = ga.get(e);
			if (h && (h.flags |= 8, ga.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
				let i = s[e];
				r(i, t, n, m, !!i.dynamicChildren);
			}
		},
		move: nr,
		hydrate: rr
	}, Ta = wa, Ea = /* @__PURE__ */ Symbol("_leaveCb"), Da = /* @__PURE__ */ Symbol("_enterCb"), Oa = [Function, Array], ka = {
		mode: String,
		appear: Boolean,
		persisted: Boolean,
		onBeforeEnter: Oa,
		onEnter: Oa,
		onAfterEnter: Oa,
		onEnterCancelled: Oa,
		onBeforeLeave: Oa,
		onLeave: Oa,
		onAfterLeave: Oa,
		onLeaveCancelled: Oa,
		onBeforeAppear: Oa,
		onAppear: Oa,
		onAfterAppear: Oa,
		onAppearCancelled: Oa
	}, Aa = {
		name: "BaseTransition",
		props: ka,
		setup(e, { slots: t }) {
			let n = No(), r = or();
			return () => {
				let i = t.default && pr(t.default(), !0), a = i && i.length ? sr(i) : n.subTree ? G() : void 0;
				if (!a) return;
				let o = /* @__PURE__ */ vt(e), { mode: s } = o;
				if (r.isLeaving) return ur(a);
				let c = dr(a);
				if (!c) return ur(a);
				let l = lr(c, o, r, n);
				c.type !== Co && fr(c, l);
				let u = n.subTree && dr(n.subTree);
				if (u && u.type !== Co && !Ni(u, c) && mr(n.subTree)) {
					let e = lr(u, o, r, n);
					if (fr(u, e), s === "out-in" && c.type !== Co) return r.isLeaving = !0, e.afterLeave = () => {
						if (r.isLeaving = !1, !(n.job.flags & 8)) {
							if (n.effect.flags & 2) {
								let e = () => {
									n.job.flags & 8 || n.update();
								};
								e.i = n, Ln(e);
							} else n.update();
						}
						delete e.afterLeave, u = void 0;
					}, ur(a);
					s === "in-out" && c.type !== Co ? e.delayLeave = (e, t, n) => {
						let i = cr(r, u);
						i[String(u.key)] = u, e[Ea] = () => {
							t(), e[Ea] = void 0, delete l.delayedLeave, u = void 0;
						}, l.delayedLeave = () => {
							n(), delete l.delayedLeave, u = void 0;
						};
					} : u = void 0;
				} else u &&= void 0;
				return a;
			};
		}
	}, ja = Aa, Ma = /* @__PURE__ */ new WeakMap(), Na = (e) => e.nodeType === 8, be().requestIdleCallback, be().cancelIdleCallback, Pa = (e) => !!e.type.__asyncLoader, Fa = (e) => e.type.__isKeepAlive, Ia = (e) => (t, n = Mo) => {
		Ro && e !== "sp" || Or(e, (...e) => t(...e), n);
	}, La = Ia("bm"), Ra = Ia("m"), za = Ia("bu"), Ba = Ia("u"), Va = Ia("bum"), Ha = Ia("um"), Ua = Ia("sp"), Wa = Ia("rtg"), Ga = Ia("rtc"), Ka = "components", qa = /* @__PURE__ */ Symbol.for("v-ndc"), Ja = (e) => e ? Gi(e) ? Zi(e) : Ja(e.parent) : null, Ya = /* @__PURE__ */ S(/* @__PURE__ */ Object.create(null), {
		$: (e) => e,
		$el: (e) => e.vnode.el,
		$data: (e) => e.data,
		$props: (e) => e.props,
		$attrs: (e) => e.attrs,
		$slots: (e) => e.slots,
		$refs: (e) => e.refs,
		$parent: (e) => Ja(e.parent),
		$root: (e) => Ja(e.root),
		$host: (e) => e.ce,
		$emit: (e) => e.emit,
		$options: (e) => Gr(e),
		$forceUpdate: (e) => e.f ||= () => {
			Ln(e.update);
		},
		$nextTick: (e) => e.n ||= Fn.bind(e.proxy),
		$watch: (e) => er.bind(e)
	}), Xa = (e, t) => e !== g && !e.__isScriptSetup && T(e, t), Za = {
		get({ _: e }, t) {
			if (t === "__v_skip") return !0;
			let { ctx: n, setupState: r, data: i, props: a, accessCache: o, type: s, appContext: c } = e;
			if (t[0] !== "$") {
				let e = o[t];
				if (e !== void 0) switch (e) {
					case 1: return r[t];
					case 2: return i[t];
					case 4: return n[t];
					case 3: return a[t];
				}
				else if (Xa(r, t)) return o[t] = 1, r[t];
				else if (i !== g && T(i, t)) return o[t] = 2, i[t];
				else if (T(a, t)) return o[t] = 3, a[t];
				else if (n !== g && T(n, t)) return o[t] = 4, n[t];
				else Qa && (o[t] = 0);
			}
			let l = Ya[t], u, d;
			if (l) return t === "$attrs" && Ge(e.attrs, "get", ""), l(e);
			if ((u = s.__cssModules) && (u = u[t])) return u;
			if (n !== g && T(n, t)) return o[t] = 4, n[t];
			if (d = c.config.globalProperties, T(d, t)) return d[t];
		},
		set({ _: e }, t, n) {
			let { data: r, setupState: i, ctx: a } = e;
			return Xa(i, t) ? (i[t] = n, !0) : r !== g && T(r, t) ? (r[t] = n, !0) : T(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
		},
		has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
			let c;
			return !!(n[s] || e !== g && s[0] !== "$" && T(e, s) || Xa(t, s) || T(a, s) || T(r, s) || T(Ya, s) || T(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
		},
		defineProperty(e, t, n) {
			return n.get == null ? T(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
		}
	}, Qa = !0, $a = {
		data: qr,
		props: Qr,
		emits: Qr,
		methods: Zr,
		computed: Zr,
		beforeCreate: Xr,
		created: Xr,
		beforeMount: Xr,
		mounted: Xr,
		beforeUpdate: Xr,
		updated: Xr,
		beforeDestroy: Xr,
		beforeUnmount: Xr,
		destroyed: Xr,
		unmounted: Xr,
		activated: Xr,
		deactivated: Xr,
		errorCaptured: Xr,
		serverPrefetch: Xr,
		components: Zr,
		directives: Zr,
		watch: $r,
		provide: qr,
		inject: Jr
	}, eo = 0, to = null, no = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${ue(t)}Modifiers`] || e[`${fe(t)}Modifiers`], ro = /* @__PURE__ */ new WeakMap(), io = (e) => {
		let t;
		for (let n in e) (n === "class" || n === "style" || b(n)) && ((t ||= {})[n] = e[n]);
		return t;
	}, ao = (e, t) => {
		let n = {};
		for (let r in e) x(r) && r.slice(9) in t || (n[r] = e[r]);
		return n;
	}, oo = {}, so = () => Object.create(oo), co = (e) => Object.getPrototypeOf(e) === oo, lo = /* @__PURE__ */ new WeakMap(), uo = (e) => e === "_" || e === "_ctx" || e === "$stable", fo = (e) => E(e) ? e.map(Ri) : [Ri(e)], po = (e, t, n) => {
		if (t._n) return t;
		let r = Gn((...e) => fo(t(...e)), n);
		return r._c = !1, r;
	}, mo = (e, t, n) => {
		let r = e._ctx;
		for (let n in e) {
			if (uo(n)) continue;
			let i = e[n];
			if (A(i)) t[n] = po(n, i, r);
			else if (i != null) {
				let e = fo(i);
				t[n] = () => e;
			}
		}
	}, ho = (e, t) => {
		let n = fo(t);
		e.slots.default = () => n;
	}, go = (e, t, n) => {
		for (let r in t) (n || !uo(r)) && (e[r] = t[r]);
	}, _o = (e, t, n) => {
		let r = e.slots = so();
		if (e.vnode.shapeFlag & 32) {
			let e = t._;
			e ? (go(r, t, n), n && ge(r, "_", e, !0)) : mo(t, r);
		} else t && ho(e, t);
	}, vo = (e, t, n) => {
		let { vnode: r, slots: i } = e, a = !0, o = g;
		if (r.shapeFlag & 32) {
			let e = t._;
			e ? n && e === 1 ? a = !1 : go(i, t, n) : (a = !t.$stable, mo(t, i)), o = t;
		} else t && (ho(e, t), o = { default: 1 });
		if (a) for (let e in i) !uo(e) && o[e] == null && delete i[e];
	}, yo = Oi, bo = (e) => e.__isSuspense, xo = /* @__PURE__ */ Symbol("_deferredEnter"), K = /* @__PURE__ */ Symbol.for("v-fgt"), So = /* @__PURE__ */ Symbol.for("v-txt"), Co = /* @__PURE__ */ Symbol.for("v-cmt"), wo = /* @__PURE__ */ Symbol.for("v-stc"), To = [], Eo = null, Do = 1, Oo = ({ key: e }) => e ?? null, ko = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : j(e) || /* @__PURE__ */ bt(e) || A(e) ? {
		i: fa,
		r: e,
		k: t,
		f: !!n
	} : e), q = Pi, Ao = /* @__PURE__ */ ei(), jo = 0, Mo = null, No = () => Mo || fa;
	{
		let e = be(), t = (t, n) => {
			let r;
			return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
				r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
			};
		};
		Po = t("__VUE_INSTANCE_SETTERS__", (e) => Mo = e), Fo = t("__VUE_SSR_SETTERS__", (e) => Ro = e);
	}
	Io = (e) => {
		let t = Mo;
		return Po(e), e.scope.on(), () => {
			e.scope.off(), Po(t);
		};
	}, Lo = () => {
		Mo && Mo.scope.off(), Po(null);
	}, Ro = !1, Vo = /* @__PURE__ */ Symbol(), Ho = { get(e, t) {
		return Ge(e, "get", ""), t === Vo ? e : e[t];
	} }, J = (e, t) => /* @__PURE__ */ At(e, t, Ro), Uo = "3.5.46";
}));
// node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
function Go(e) {
	let t = {};
	for (let n in e) n in Vs || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = Ko(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: C = _, onAppear: w = v, onAppearCancelled: T = y } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, Yo(e, t ? u : s), Yo(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, Yo(e, d), Yo(e, p), Yo(e, f), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : v, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, Gs(i, [t, o]), Xo(() => {
			Yo(t, e ? c : a), t._enterResolve === o && (Jo(t, e ? u : s), Ks(i) || Zo(t, r, h, o));
		});
	};
	return S(t, {
		onBeforeEnter(e) {
			Gs(_, [e]), Jo(e, a), Jo(e, o);
		},
		onBeforeAppear(e) {
			Gs(C, [e]), Jo(e, c), Jo(e, l);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, Jo(e, d), e._enterCancelled ? (Jo(e, f), ts(e)) : (ts(e), Jo(e, f)), Xo(() => {
				e._leaveResolve === n && (Yo(e, d), Jo(e, p), Ks(b) || Zo(e, r, g, n));
			}), Gs(b, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Gs(y, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Gs(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Gs(x, [e]);
		}
	});
}
function Ko(e) {
	if (e == null) return null;
	if (N(e)) return [qo(e.enter), qo(e.leave)];
	{
		let t = qo(e);
		return [t, t];
	}
}
function qo(e) {
	return ve(e);
}
function Jo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Bs] || (e[Bs] = /* @__PURE__ */ new Set())).add(t);
}
function Yo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Bs];
	n && (n.delete(t), n.size || (e[Bs] = void 0));
}
function Xo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
function Zo(e, t, n, r) {
	let i = e._endId = ++qs, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Qo(e, t);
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
function Qo(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Rs}Delay`), a = r(`${Rs}Duration`), o = $o(i, a), s = r(`${zs}Delay`), c = r(`${zs}Duration`), l = $o(s, c), u = null, d = 0, f = 0;
	t === Rs ? o > 0 && (u = Rs, d = o, f = a.length) : t === zs ? l > 0 && (u = zs, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Rs : zs : null, f = u ? u === Rs ? a.length : c.length : 0);
	let p = u === Rs && /\b(?:transform|all)(?:,|$)/.test(r(`${Rs}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function $o(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => es(t) + es(e[n])));
}
function es(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ts(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function ns(e, t, n) {
	let r = e[Bs];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
function rs(e, t) {
	e.style.display = t ? e[Js] : "none", e[Ys] = !t;
}
function is(e, t, n) {
	let r = e.style, i = j(n), a = !1;
	if (n && !i) {
		if (t) {
			if (j(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? as(r, t, "");
			}
			else for (let e in t) n[e] ?? as(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? as(r, i, "") : ss(e, i, !j(t) && t ? t[i] : void 0, o) || as(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Zs];
			e && (n += ";" + e), r.cssText = n, a = Qs.test(n);
		}
	} else t && e.removeAttribute("style");
	Js in e && (i && t === n || (e[Js] = a ? r.display : ""), e[Ys] && (r.display = "none"));
}
function as(e, t, n) {
	if (E(n)) n.forEach((n) => as(e, t, n));
	else if (n ??= "", t.startsWith("--")) $s.test(n) ? e.setProperty(t, n.replace($s, ""), "important") : e.setProperty(t, n);
	else {
		let r = os(e, t);
		$s.test(n) ? e.setProperty(fe(r), n.replace($s, ""), "important") : e[r] = n;
	}
}
function os(e, t) {
	let n = tc[t];
	if (n) return n;
	let r = ue(t);
	if (r !== "filter" && r in e) return tc[t] = r;
	r = pe(r);
	for (let n = 0; n < ec.length; n++) {
		let i = ec[n] + r;
		if (i in e) return tc[t] = i;
	}
	return t;
}
function ss(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && j(r) && n === r;
}
function cs(e, t, n, r, i, a = Te(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(nc, t.slice(6, t.length)) : e.setAttributeNS(nc, t, n) : n == null || a && !c(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : M(n) ? String(n) : n);
}
function ls(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ms(n) : n);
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
		r === "boolean" ? n = c(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function us(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ds(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function fs(e, t, n, r, i = null) {
	let a = e[rc] || (e[rc] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = ps(t);
		r ? us(e, n, a[t] = ms(r, i), s) : o && (ds(e, n, o, s), a[t] = void 0);
	}
}
function ps(e) {
	let t, n;
	for (; (n = e.match(ic)) && !ac.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : fe(e.slice(2)), t];
}
function ms(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (E(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && Mn(e, t, 5, a);
			}
		} else Mn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = cc(), n;
}
function hs(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && lc(t) && A(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return lc(t) && j(n) ? !1 : t in e;
}
function gs(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = ue(t);
	return Array.isArray(n) ? n.some((e) => ue(e) === r) : Object.keys(n).some((e) => ue(e) === r);
}
function _s(e) {
	e.target.composing = !0;
}
function vs(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
function ys(e, t, n) {
	return t && (e = e.trim()), n && (e = _e(e)), e;
}
function bs(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (E(t)) i = m(t, r.props.value) > -1;
	else if (O(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = p(t, ws(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function xs(e, t, n) {
	if (!n || E(e)) return p(e, t);
	if (O(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Ss(e, t, n = !1) {
	let r = e.multiple, i = E(t);
	if (!r || i || O(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = Cs(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : m(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(_e(s));
			} else if (p(Cs(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Cs(e) {
	return "_value" in e ? e._value : e.value;
}
function ws(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
function Ts(e, t) {
	switch (e) {
		case "SELECT": return _c;
		case "TEXTAREA": return mc;
		default: switch (t) {
			case "checkbox": return hc;
			case "radio": return gc;
			default: return mc;
		}
	}
}
function Es(e, t, n, r, i) {
	let a = Ts(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Ds() {
	return Cc ||= vi(Sc);
}
function Os(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ks(e) {
	return j(e) ? document.querySelector(e) : e;
}
var As, js, Ms, Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, wc, Tc = t((() => {
	if (Wo(), Wo(), ke(), As = void 0, js = typeof window < "u" && window.trustedTypes, js) try {
		As = /* @__PURE__ */ js.createPolicy("vue", { createHTML: (e) => e });
	} catch {}
	Ms = As ? (e) => As.createHTML(e) : (e) => e, Ns = "http://www.w3.org/2000/svg", Ps = "http://www.w3.org/1998/Math/MathML", Fs = typeof document < "u" ? document : null, Is = Fs && /* @__PURE__ */ Fs.createElement("template"), Ls = {
		insert: (e, t, n) => {
			t.insertBefore(e, n || null);
		},
		remove: (e) => {
			let t = e.parentNode;
			t && t.removeChild(e);
		},
		createElement: (e, t, n, r) => {
			let i = t === "svg" ? Fs.createElementNS(Ns, e) : t === "mathml" ? Fs.createElementNS(Ps, e) : n ? Fs.createElement(e, { is: n }) : Fs.createElement(e);
			return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
		},
		createText: (e) => Fs.createTextNode(e),
		createComment: (e) => Fs.createComment(e),
		setText: (e, t) => {
			e.nodeValue = t;
		},
		setElementText: (e, t) => {
			e.textContent = t;
		},
		parentNode: (e) => e.parentNode,
		nextSibling: (e) => e.nextSibling,
		querySelector: (e) => Fs.querySelector(e),
		setScopeId(e, t) {
			e.setAttribute(t, "");
		},
		insertStaticContent(e, t, n, r, i, a) {
			let o = n ? n.previousSibling : t.lastChild;
			if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
			else {
				Is.innerHTML = Ms(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
				let i = Is.content;
				if (r === "svg" || r === "mathml") {
					let e = i.firstChild;
					for (; e.firstChild;) i.appendChild(e.firstChild);
					i.removeChild(e);
				}
				t.insertBefore(i, n);
			}
			return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
		}
	}, Rs = "transition", zs = "animation", Bs = /* @__PURE__ */ Symbol("_vtc"), Vs = {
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
	}, Hs = /* @__PURE__ */ S({}, ka, Vs), Us = (e) => (e.displayName = "Transition", e.props = Hs, e), Ws = /* @__PURE__ */ Us((e, { slots: t }) => ea(ja, Go(e), t)), Gs = (e, t = []) => {
		E(e) ? e.forEach((e) => e(...t)) : e && e(...t);
	}, Ks = (e) => e ? E(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1, qs = 0, Js = /* @__PURE__ */ Symbol("_vod"), Ys = /* @__PURE__ */ Symbol("_vsh"), Xs = {
		name: "show",
		beforeMount(e, { value: t }, { transition: n }) {
			e[Js] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : rs(e, t);
		},
		mounted(e, { value: t }, { transition: n }) {
			n && t && n.enter(e);
		},
		updated(e, { value: t, oldValue: n }, { transition: r }) {
			!t != !n && (r ? t ? (r.beforeEnter(e), rs(e, !0), r.enter(e)) : r.leave(e, () => {
				rs(e, !1);
			}) : rs(e, t));
		},
		beforeUnmount(e, { value: t }) {
			rs(e, t);
		}
	}, Zs = /* @__PURE__ */ Symbol(""), Qs = /(?:^|;)\s*display\s*:/, $s = /\s*!important$/, ec = [
		"Webkit",
		"Moz",
		"ms"
	], tc = {}, nc = "http://www.w3.org/1999/xlink", rc = /* @__PURE__ */ Symbol("_vei"), ic = /(Once|Passive|Capture)$/, ac = /^on:?(?:Once|Passive|Capture)$/, oc = 0, sc = /* @__PURE__ */ Promise.resolve(), cc = () => oc ||= (sc.then(() => oc = 0), Date.now()), lc = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, uc = (e, t, n, r, i, a) => {
		let o = i === "svg";
		t === "class" ? ns(e, r, o) : t === "style" ? is(e, n, r) : b(t) ? x(t) || fs(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : hs(e, t, r, o)) ? (ls(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || cs(e, t, r, o, a, t !== "value")) : e._isVueCE && (gs(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !j(r))) ? ls(e, ue(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), cs(e, t, r, o));
	}, dc = (e) => {
		let t = e.props["onUpdate:modelValue"] || !1;
		return E(t) ? (e) => he(t, e) : t;
	}, fc = /* @__PURE__ */ Symbol("_assign"), pc = /* @__PURE__ */ Symbol("_initialValue"), mc = {
		created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
			e.parentNode && (e.type === "text" ? e[pc] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[pc] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[fc] = dc(i);
			let a = r || i.props && i.props.type === "number";
			us(e, t ? "change" : "input", (t) => {
				t.target.composing || e[fc](ys(e.value, n, a));
			}), (n || a) && us(e, "change", () => {
				e.value = ys(e.value, n, a);
			}), t || (us(e, "compositionstart", _s), us(e, "compositionend", vs), us(e, "change", vs));
		},
		mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
			let i = t ?? "", a = e[pc];
			delete e[pc], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[fc](ys(e.value, n, r)) : e.value = i;
		},
		beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
			if (e[fc] = dc(o), e.composing) return;
			let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? _e(e.value) : e.value, c = t ?? "";
			if (s === c) return;
			let l = e.getRootNode();
			(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
		}
	}, hc = {
		deep: !0,
		created(e, t, n) {
			e[fc] = dc(n), us(e, "change", () => {
				let t = e._modelValue, n = Cs(e), r = e.checked, i = e[fc];
				if (E(t)) {
					let e = m(t, n), a = e !== -1;
					if (r && !a) i(t.concat(n));
					else if (!r && a) {
						let n = [...t];
						n.splice(e, 1), i(n);
					}
				} else if (O(t)) {
					let e = new Set(t);
					r ? e.add(n) : e.delete(n), i(e);
				} else i(ws(e, r));
			});
		},
		mounted: bs,
		beforeUpdate(e, t, n) {
			e[fc] = dc(n), bs(e, t, n);
		}
	}, gc = {
		created(e, { value: t }, n) {
			e.checked = p(t, n.props.value), e[fc] = dc(n), us(e, "change", () => {
				e[fc](Cs(e));
			});
		},
		beforeUpdate(e, { value: t, oldValue: n }, r) {
			e[fc] = dc(r), t !== n && (e.checked = p(t, r.props.value));
		}
	}, _c = {
		deep: !0,
		created(e, { value: t, modifiers: { number: n } }, r) {
			e._modelValue = t, us(e, "change", () => {
				let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? _e(Cs(e)) : Cs(e)), r = e.multiple, i = r ? O(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? E(i) ? t.slice() : t : i];
				try {
					e[fc](i);
				} finally {
					Fn(() => {
						e._pendingValue === a && (e._pendingValue = void 0);
					});
				}
			}), e[fc] = dc(r);
		},
		mounted(e, { value: t, modifiers: { number: n } }) {
			Ss(e, t, n);
		},
		beforeUpdate(e, { value: t }, n) {
			e._modelValue = t, e[fc] = dc(n);
		},
		updated(e, { value: t, modifiers: { number: n } }) {
			let r = e._pendingValue;
			e._pendingValue = void 0, r && r[0] === e.multiple && xs(t, r[1], r[0]) || Ss(e, t, n);
		}
	}, vc = {
		created(e, t, n) {
			Es(e, t, n, null, "created");
		},
		mounted(e, t, n) {
			Es(e, t, n, null, "mounted");
		},
		beforeUpdate(e, t, n, r) {
			Es(e, t, n, r, "beforeUpdate");
		},
		updated(e, t, n, r) {
			Es(e, t, n, r, "updated");
		}
	}, yc = [
		"ctrl",
		"shift",
		"alt",
		"meta"
	], bc = {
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
		exact: (e, t) => yc.some((n) => e[`${n}Key`] && !t.includes(n))
	}, xc = (e, t) => {
		if (!e) return e;
		let n = e._withMods ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n, ...r) => {
			for (let e = 0; e < t.length; e++) {
				let r = bc[t[e]];
				if (r && r(n, t)) return;
			}
			return e(n, ...r);
		}));
	}, Sc = /* @__PURE__ */ S({ patchProp: uc }, Ls), wc = ((...e) => {
		let t = Ds().createApp(...e), { mount: n } = t;
		return t.mount = (e) => {
			let r = ks(e);
			if (!r) return;
			let i = t._component;
			A(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
			let a = n(r, !1, Os(r));
			return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
		}, t;
	});
})), Y = t((() => {
	Tc();
}));
// node_modules/vue-sonner/lib/index.css
Y();
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var Ec = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Dc = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function Oc(e) {
	return e != null;
}
function kc(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Ec.width, a = e.size ?? e.height ?? Ec.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Dc(...c) : Dc("lucide", ...s, ...c), u = t.strokeWidth ?? Ec["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Ec.width) / Number(t.size ?? t.width ?? Ec.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Ec).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Oc(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Oc(t.width) && { [r("width")]: t.width },
			..."height" in t && Oc(t.height) && { [r("height")]: t.height },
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
var Ac = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, jc = (e) => e === "", Mc = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), Nc = /* @__PURE__ */ Symbol("lucide-icons");
function Pc() {
	return Jn(Nc, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
Y();
var Fc = (...e) => {
	let t = e.find((e) => e != null);
	return jc(t) || t === !0;
}, Ic = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && Mc(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = Pc(), S = Fc(i, a, y), C = Fc(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = kc(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Ac(m),
		attributes: m
	});
	return ea("svg", T, [...E.map(([e, t]) => ea(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
Y();
function X(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => ea(Ic, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Lc = X({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Rc = X({
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
}), zc = X({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Bc = X({
	name: "arrow-up-down",
	size: 24,
	node: [
		["path", {
			d: "m21 16-4 4-4-4",
			key: "f6ql7i"
		}],
		["path", {
			d: "M17 20V4",
			key: "1ejh1v"
		}],
		["path", {
			d: "m3 8 4-4 4 4",
			key: "11wl7u"
		}],
		["path", {
			d: "M7 4v16",
			key: "1glfcx"
		}]
	]
}), Vc = X({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Hc = X({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Uc = X({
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
}), Wc = X({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Gc = X({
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
}), Kc = X({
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
}), qc = X({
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
}), Jc = X({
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
}), Yc = X({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Xc = X({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), Zc = X({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), Qc = X({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), $c = X({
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
}), el = X({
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
}), tl = X({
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
}), nl = X({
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
}), rl = X({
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
}), il = X({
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
}), al = X({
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
}), ol = X({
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
}), sl = X({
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
}), cl = X({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), ll = X({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), ul = X({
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
}), dl = X({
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
}), fl = X({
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
}), pl = X({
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
}), ml = X({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), hl = X({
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
}), gl = X({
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
}), _l = X({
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
}), vl = X({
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
}), yl = X({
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
}), bl = X({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), xl = X({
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
}), Sl = X({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), Cl = X({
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
}), wl = X({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), Tl = X({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), El = X({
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
}), Dl = X({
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
}), Ol = X({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), kl = X({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), Al = X({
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
}), jl = X({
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
}), Ml = X({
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
}), Nl = X({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Pl = X({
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
}), Fl = X({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Il = X({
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
}), Ll = X({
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
}), Rl = X({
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
}), zl = X({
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
}), Bl = X({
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
}), Vl = X({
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
}), Hl = X({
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
}), Ul = X({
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
}), Wl = X({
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
}), Gl = X({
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
// node_modules/@vueuse/shared/dist/index.js
function Kl(e, t) {
	return Ae() ? (je(e, t), !0) : !1;
}
function ql() {
	let e = /* @__PURE__ */ new Set(), t = (t) => {
		e.delete(t);
	};
	return {
		on: (n) => {
			e.add(n);
			let r = () => t(n);
			return Kl(r), { off: r };
		},
		off: t,
		trigger: (...t) => Promise.all(Array.from(e).map((e) => e(...t))),
		clear: () => {
			e.clear();
		}
	};
}
function Jl(...e) {
	if (e.length !== 1) return /* @__PURE__ */ Ot(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ dt(Et(() => ({
		get: t,
		set: ou
	}))) : /* @__PURE__ */ I(t);
}
function Yl(e) {
	return Array.isArray(e) ? e : [e];
}
function Xl(e) {
	return /* @__PURE__ */ lt(/* @__PURE__ */ bt(e) ? new Proxy({}, {
		get(t, n, r) {
			return L(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return /* @__PURE__ */ bt(e.value[n]) && !/* @__PURE__ */ bt(r) ? e.value[n].value = r : e.value[n] = r, !0;
		},
		deleteProperty(t, n) {
			return Reflect.deleteProperty(e.value, n);
		},
		has(t, n) {
			return Reflect.has(e.value, n);
		},
		ownKeys() {
			return Object.keys(e.value);
		},
		getOwnPropertyDescriptor() {
			return {
				enumerable: !0,
				configurable: !0
			};
		}
	}) : e);
}
function Zl(e) {
	return Xl(J(e));
}
function Ql(e, ...t) {
	let n = t.flat(), r = n[0];
	return Zl(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ Dt(e)).filter(([e, t]) => !r(wt(t), e)) : Object.entries(/* @__PURE__ */ Dt(e)).filter((e) => !n.includes(e[0]))));
}
function $l(e, t = 1e4) {
	return Et((n, r) => {
		let i = wt(e), a, o = () => setTimeout(() => {
			i = wt(e), r();
		}, wt(t));
		return Kl(() => {
			clearTimeout(a);
		}), {
			get() {
				return n(), i;
			},
			set(e) {
				i = e, r(), clearTimeout(a), a = o();
			}
		};
	});
}
function eu(e, t, n = {}) {
	let { immediate: r = !0, immediateCallback: i = !1 } = n, a = /* @__PURE__ */ xt(!1), o;
	function s() {
		o &&= (clearTimeout(o), void 0);
	}
	function c() {
		a.value = !1, s();
	}
	function l(...n) {
		i && e(), s(), a.value = !0, o = setTimeout(() => {
			a.value = !1, o = void 0, e(...n);
		}, wt(t));
	}
	return r && (a.value = !0, nu && l()), Kl(c), {
		isPending: /* @__PURE__ */ ft(a),
		start: l,
		stop: c
	};
}
function tu(e, t, n) {
	return Qn(e, t, {
		...n,
		immediate: !0
	});
}
var nu, ru, iu, au, ou, su = t((() => {
	Y(), nu = typeof window < "u" && typeof document < "u", typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, ru = (e) => e !== void 0, iu = Object.prototype.toString, au = (e) => iu.call(e) === "[object Object]", ou = () => {};
}));
// node_modules/@vueuse/core/dist/index.js
function cu(e) {
	let t = wt(e);
	return t?.$el ?? t;
}
function lu(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = J(() => {
		let t = Yl(wt(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return tu(() => [
		n.value?.map((e) => cu(e)) ?? [_u].filter((e) => e != null),
		Yl(wt(n.value ? e[1] : e[0])),
		Yl(L(n.value ? e[2] : e[1])),
		wt(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = au(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
function uu() {
	let e = /* @__PURE__ */ xt(!1), t = No();
	return t && Ra(() => {
		e.value = !0;
	}, t), e;
}
function du(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function fu(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = _u, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = du(t);
	return lu(i, a, (e) => {
		e.repeat && wt(s) || c(e) && n(e);
	}, o);
}
function pu(e) {
	return JSON.parse(JSON.stringify(e));
}
function mu(e, t = {}) {
	let n = /* @__PURE__ */ xt(!1), r = /* @__PURE__ */ xt(null), i = 0, a = !0;
	if (nu) {
		let o = typeof t == "function" ? { onDrop: t } : t, s = o.multiple ?? !0, c = o.preventDefaultForUnhandled ?? !1, l = (e) => {
			let t = Array.from(e.dataTransfer?.files ?? []);
			return t.length === 0 ? null : s ? t : [t[0]];
		}, u = (e) => {
			let t = L(o.dataTypes);
			return typeof t == "function" ? t(e) : !t?.length || e.length !== 0 && e.every((e) => t.some((t) => e.includes(t)));
		}, d = (e) => {
			if (o.checkValidity) return o.checkValidity(e);
			let t = Array.from(e ?? []).map((e) => e.type), n = u(t), r = s || e.length <= 1;
			return n && r;
		}, f = () => /^(?:(?!chrome|android).)*safari/i.test(navigator.userAgent) && !("chrome" in window), p = (e, t) => {
			let s = e.dataTransfer?.items;
			if (a = (s && d(s)) ?? !1, c && e.preventDefault(), !f() && !a) {
				e.dataTransfer && (e.dataTransfer.dropEffect = "none");
				return;
			}
			e.preventDefault(), e.dataTransfer && (e.dataTransfer.dropEffect = "copy");
			let u = l(e);
			switch (t) {
				case "enter":
					var p;
					i += 1, n.value = !0, (p = o.onEnter) == null || p.call(o, null, e);
					break;
				case "over":
					var m;
					(m = o.onOver) == null || m.call(o, null, e);
					break;
				case "leave":
					var h;
					--i, i === 0 && (n.value = !1), (h = o.onLeave) == null || h.call(o, null, e);
					break;
				case "drop": if (i = 0, n.value = !1, a) {
					var g;
					r.value = u, (g = o.onDrop) == null || g.call(o, u, e);
				}
			}
		};
		lu(e, "dragenter", (e) => p(e, "enter")), lu(e, "dragover", (e) => p(e, "over")), lu(e, "dragleave", (e) => p(e, "leave")), lu(e, "drop", (e) => p(e, "drop"));
	}
	return {
		files: r,
		isOverDropZone: n
	};
}
function hu(e, t) {
	let n = /* @__PURE__ */ xt(t);
	return Qn(Jl(e), (e, t) => {
		n.value = t;
	}, { flush: "sync" }), /* @__PURE__ */ dt(n);
}
function gu(e, t, n, r = {}) {
	var i, a;
	let { clone: o = !1, passive: s = !1, eventName: c, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = No(), p = n || f?.emit || (f == null || (i = f.$emit) == null ? void 0 : i.bind(f)) || (f == null || (a = f.proxy) == null || (a = a.$emit) == null ? void 0 : a.bind(f?.proxy)), m = c;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => o ? typeof o == "function" ? o(e) : pu(e) : e, g = () => ru(e[t]) ? h(e[t]) : u, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (s) {
		let n = /* @__PURE__ */ I(g()), r = !1;
		return Qn(() => e[t], (e) => {
			r || (r = !0, n.value = h(e), Fn(() => r = !1));
		}), Qn(n, (n) => {
			!r && (n !== e[t] || l) && _(n);
		}, { deep: l }), n;
	}
	return J({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var _u, vu, yu = t((() => {
	su(), Y(), su(), _u = nu ? window : void 0, vu = nu ? window.document : void 0, nu && window.navigator, nu && window.location;
}));
// node_modules/reka-ui/dist/shared/createContext.js
function bu(e, t) {
	return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function xu(e, t) {
	return [(n) => {
		let r = Jn(t, n);
		if (r || r === null) return r;
		throw Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
	}, (e) => (qn(t, e), e)];
}
function Su(e, t, n) {
	return xu(t, Symbol.for(`reka-ui@${e}:${bu(t, n)}`));
}
function Cu(e, t) {
	return Su(wu, e, t);
}
var wu, Tu = t((() => {
	Y(), wu = "2.12.0";
}));
// node_modules/reka-ui/dist/shared/disabledAttr.js
function Eu(e) {
	return typeof e == "string" && !e.includes("-");
}
function Du(e, t) {
	let n = t.disabled;
	return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && Eu(e) && e !== "template" && !Ou.includes(e) ? "true" : void 0;
}
var Ou, ku = t((() => {
	Ou = [
		"button",
		"input",
		"select",
		"textarea",
		"fieldset",
		"option",
		"optgroup"
	];
}));
// node_modules/reka-ui/dist/shared/handleAndDispatchCustomEvent.js
function Au(e, t, n) {
	let r = n.originalEvent.target, i = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(i);
}
var ju = t((() => {}));
// node_modules/reka-ui/dist/shared/renderSlotFragments.js
function Mu(e) {
	return e ? e.flatMap((e) => e.type === K ? Mu(e.children) : [e]) : [];
}
var Nu = t((() => {
	Y();
})), Pu, Fu, Iu = t((() => {
	Tu(), Y(), [Pu, Fu] = /*#__PURE__*/ Cu("ConfigProvider");
}));
// node_modules/reka-ui/dist/shared/bodyPointerEvents.js
function Lu(e, t) {
	let n = zu.get(e);
	n || (n = {
		owners: /* @__PURE__ */ new Set(),
		original: e.body.style.pointerEvents
	}, zu.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function Ru(e, t) {
	let n = zu.get(e);
	n?.owners.delete(t) && n.owners.size === 0 && (zu.delete(e), e.body.style.pointerEvents = n.original);
}
var zu, Bu = t((() => {
	zu = /* @__PURE__ */ new WeakMap();
}));
// node_modules/defu/dist/defu.mjs
function Vu(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null || Symbol.iterator in e ? !1 : Symbol.toStringTag in e ? Object.prototype.toString.call(e) === "[object Module]" : !0;
}
function Hu(e, t, n = ".", r) {
	if (!Vu(t)) return Hu(e, {}, n, r);
	let i = { ...t };
	for (let t of Object.keys(e)) {
		if (t === "__proto__" || t === "constructor") continue;
		let a = e[t];
		a != null && (r && r(i, t, a, n) || (i[t] = Array.isArray(a) && Array.isArray(i[t]) ? [...a, ...i[t]] : Vu(a) && Vu(i[t]) ? Hu(a, i[t], (n ? `${n}.` : "") + t.toString(), r) : a));
	}
	return i;
}
function Uu(e) {
	return (...t) => t.reduce((t, n) => Hu(t, n, "", e), {});
}
var Wu, Gu = t((() => {
	Wu = Uu();
}));
// node_modules/reka-ui/dist/shared/useDirection.js
function Ku(e) {
	let t = Pu({ dir: /* @__PURE__ */ I("ltr") });
	return J(() => e?.value || t.dir?.value || "ltr");
}
var qu = t((() => {
	Iu(), Y();
}));
// node_modules/reka-ui/dist/shared/useEmitAsProps.js
function Ju(e) {
	let t = No(), n = t?.type.emits, r = {};
	return n?.length || console.warn(`No emitted event found. Please check component: ${t?.type.__name}`), n?.forEach((t) => {
		r[me(ue(t))] = (...n) => e(t, ...n);
	}), r;
}
var Yu = t((() => {
	Y();
}));
// node_modules/reka-ui/dist/shared/resolveElement.js
function Xu(e) {
	if (e && "$el" in e && ["#text", "#comment"].includes(e.$el?.nodeName)) {
		let t = e.$.subTree;
		for (; t.component;) t = t.component.subTree;
		let n = e.$el.nextElementSibling;
		return t.anchor && n && n.compareDocumentPosition(t.anchor) & 4 ? n : void 0;
	}
	return cu(e);
}
var Zu = t((() => {
	yu();
}));
// node_modules/reka-ui/dist/shared/useForwardExpose.js
function Qu() {
	let e = No(), t = /* @__PURE__ */ I(), n = J(() => r());
	Ba(() => {
		n.value !== r() && Ct(t);
	});
	function r() {
		return Xu(t.value);
	}
	if (!nu) return {
		forwardRef: (e) => {
			t.value = e;
		},
		currentRef: t,
		currentElement: n
	};
	let i = Object.assign({}, e.exposed), a = {};
	for (let t in e.props) Object.defineProperty(a, t, {
		enumerable: !0,
		configurable: !0,
		get: () => e.props[t]
	});
	if (Object.keys(i).length > 0) for (let e in i) Object.defineProperty(a, e, {
		enumerable: !0,
		configurable: !0,
		get: () => i[e]
	});
	Object.defineProperty(a, "$el", {
		enumerable: !0,
		configurable: !0,
		get: () => {
			let n = t.value;
			return n ? n instanceof Element ? n : n.$el : e.vnode.el;
		}
	}), e.exposed = a;
	let o, s, c = [];
	function l(e) {
		let t = 0;
		for (let n in e) if (c[t++] !== n) return !1;
		return t === c.length;
	}
	function u(r) {
		if (!(r && r === o && r === t.value && r.$.exposed === s && r.$el && l(s))) {
			if (t.value = r && "$el" in r && !r.$el ? null : r, o = void 0, s = void 0, c = [], !r || !t.value) e.exposed = a, n.value;
			else if (!(r instanceof Element) && !Object.hasOwn(r, "$el")) {
				let n = r.$.exposed, i = a;
				for (let e in n) {
					c.push(e), i === a && (i = Object.defineProperties({}, Object.getOwnPropertyDescriptors(a)));
					let n = Object.getOwnPropertyDescriptor(a, e);
					Object.defineProperty(i, e, {
						enumerable: !0,
						configurable: !0,
						get: () => {
							let r = t.value, i = r instanceof Element ? void 0 : r?.$?.exposed;
							return i && e in i ? i[e] : n?.get?.();
						}
					});
				}
				e.exposed = i, o = r, s = n;
			}
		}
	}
	return {
		forwardRef: u,
		currentRef: t,
		currentElement: n
	};
}
var $u = t((() => {
	Zu(), Y(), su();
}));
// node_modules/reka-ui/dist/shared/useForwardProps.js
function ed(e) {
	let t = No(), n = Object.keys(t?.type.props ?? {}).reduce((e, n) => {
		let r = (t?.type.props[n]).default;
		return r !== void 0 && (e[n] = r), e;
	}, {}), r = /* @__PURE__ */ Ot(e);
	return J(() => {
		let e = {}, i = t?.vnode.props ?? {};
		return Object.keys(i).forEach((t) => {
			e[ue(t)] = i[t];
		}), Object.keys({
			...n,
			...e
		}).reduce((e, t) => (r.value[t] !== void 0 && (e[t] = r.value[t]), e), {});
	});
}
var td = t((() => {
	Y();
}));
// node_modules/reka-ui/dist/shared/useForwardPropsEmits.js
function nd(e, t) {
	let n = ed(e), r = t ? Ju(t) : {};
	return J(() => ({
		...n.value,
		...r
	}));
}
var rd = t((() => {
	Yu(), td(), Y();
}));
// node_modules/reka-ui/dist/shared/useGraceArea.js
function id(e, t) {
	let n = $l(!1, 300);
	Kl(() => {
		n.value = !1;
	});
	let r = /* @__PURE__ */ I(null), i = ql();
	function a() {
		r.value = null, n.value = !1;
	}
	function o(e, t) {
		if (!t) return;
		let i = e.currentTarget, a = {
			x: e.clientX,
			y: e.clientY
		}, o = od(a, ad(a, i.getBoundingClientRect()), 1), s = sd(t.getBoundingClientRect()), c = ld([...o, ...s]);
		r.value = c, n.value = !0;
	}
	return Yn((n) => {
		if (e.value && t.value) {
			let r = e.value, i = t.value, a = (e) => o(e, i), s = (e) => o(e, r);
			r.addEventListener("pointerleave", a), i.addEventListener("pointerleave", s), n(() => {
				r.removeEventListener("pointerleave", a), i.removeEventListener("pointerleave", s);
			});
		}
	}), Yn((n) => {
		if (r.value) {
			let o = (n) => {
				if (!r.value || !(n.target instanceof Element)) return;
				let o = n.target, s = {
					x: n.clientX,
					y: n.clientY
				}, c = e.value?.contains(o) || t.value?.contains(o), l = !cd(s, r.value), u = !!o.closest("[data-grace-area-trigger]");
				c ? a() : (l || u) && (a(), i.trigger());
			}, s = e.value?.ownerDocument;
			s?.addEventListener("pointermove", o), n(() => s?.removeEventListener("pointermove", o));
		}
	}), {
		isPointerInTransit: n,
		onPointerExit: i.on
	};
}
function ad(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function od(e, t, n = 5) {
	let r = [];
	switch (t) {
		case "top":
			r.push({
				x: e.x - n,
				y: e.y + n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "bottom":
			r.push({
				x: e.x - n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y - n
			});
			break;
		case "left":
			r.push({
				x: e.x + n,
				y: e.y - n
			}, {
				x: e.x + n,
				y: e.y + n
			});
			break;
		case "right": r.push({
			x: e.x - n,
			y: e.y - n
		}, {
			x: e.x - n,
			y: e.y + n
		});
	}
	return r;
}
function sd(e) {
	let { top: t, right: n, bottom: r, left: i } = e;
	return [
		{
			x: i,
			y: t
		},
		{
			x: n,
			y: t
		},
		{
			x: n,
			y: r
		},
		{
			x: i,
			y: r
		}
	];
}
function cd(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e].x, s = t[e].y, c = t[a].x, l = t[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
function ld(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), ud(t);
}
function ud(e) {
	if (e.length <= 1) return e.slice();
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (; t.length >= 2;) {
			let e = t.at(-1), n = t[t.length - 2];
			if ((e.x - n.x) * (r.y - n.y) >= (e.y - n.y) * (r.x - n.x)) t.pop();
			else break;
		}
		t.push(r);
	}
	t.pop();
	let n = [];
	for (let t = e.length - 1; t >= 0; t--) {
		let r = e[t];
		for (; n.length >= 2;) {
			let e = n.at(-1), t = n[n.length - 2];
			if ((e.x - t.x) * (r.y - t.y) >= (e.y - t.y) * (r.x - t.x)) n.pop();
			else break;
		}
		n.push(r);
	}
	return n.pop(), t.length === 1 && n.length === 1 && t[0].x === n[0].x && t[0].y === n[0].y ? t : t.concat(n);
}
var dd = t((() => {
	Y(), su();
}));
// node_modules/reka-ui/dist/shared/useAgentRegistration.js
function fd(e, t, n, r, i) {
	md.root?.(e, t, n, r, i);
}
var pd, md, hd = t((() => {
	pd = Symbol.for("reka-ui:agent"), md = globalThis[pd] ||= {};
}));
// node_modules/reka-ui/dist/shared/useId.js
function gd(e, t = "reka") {
	if (e) return e;
	let n = Pu({ useId: void 0 }), r = n.useId ? n.useId() : gr();
	return t ? `${t}-${r}` : r;
}
var _d = t((() => {
	Iu(), Y();
}));
// node_modules/reka-ui/dist/shared/useSize.js
function vd(e) {
	let t = /* @__PURE__ */ I(), n = J(() => t.value?.width ?? 0), r = J(() => t.value?.height ?? 0), i;
	return Ra(() => {
		let n = cu(e);
		n ? (t.value = {
			width: n.offsetWidth,
			height: n.offsetHeight
		}, i = new ResizeObserver((e) => {
			if (!Array.isArray(e) || !e.length) return;
			let r = e[0], i, a;
			if ("borderBoxSize" in r) {
				let e = r.borderBoxSize, t = Array.isArray(e) ? e[0] : e;
				i = t.inlineSize, a = t.blockSize;
			} else i = n.offsetWidth, a = n.offsetHeight;
			t.value = {
				width: i,
				height: a
			};
		}), i.observe(n, { box: "border-box" })) : t.value = void 0;
	}), Ha(() => {
		i?.disconnect(), i = void 0;
	}), {
		width: n,
		height: r
	};
}
var yd = t((() => {
	Y(), yu();
}));
// node_modules/reka-ui/dist/shared/useStateMachine.js
function bd(e, t) {
	let n = /* @__PURE__ */ I(e);
	function r(e) {
		return t[n.value][e] ?? n.value;
	}
	return {
		state: n,
		dispatch: (e) => {
			n.value = r(e);
		}
	};
}
var xd = t((() => {
	Y();
}));
// node_modules/reka-ui/dist/shared/useTriggerId.js
function Sd(e) {
	let t = Dd.get(e);
	return t || (t = /* @__PURE__ */ I(0), Dd.set(e, t)), t;
}
function Cd(e, t) {
	for (let n of t) {
		let t = /* @__PURE__ */ I(e[n]);
		Object.defineProperty(e, n, {
			enumerable: !0,
			get: () => t.value,
			set: (e) => {
				t.value = e;
			}
		});
	}
	return e;
}
function wd(e, t) {
	Qn(t, (t) => {
		t?.id && t.id !== e.contentId && (e.contentId = t.id);
	}, { flush: "post" });
}
function Td(e, t) {
	let n = Sd(e), r = No(), i = !1, a = (e) => {
		e !== i && (i = e, n.value += e ? 1 : -1);
	}, o = !1, s = () => {
		let e = t.value;
		return !!e && (o ? e.isConnected : !!e.parentNode);
	}, c, l, u = () => {
		if (c ??= new MutationObserver(() => {
			s() ? !o && t.value.parentNode !== l && u() : (a(!1), o ? c.disconnect() : r.proxy?.$forceUpdate());
		}), c.disconnect(), o) {
			i && c.observe(t.value.getRootNode(), {
				childList: !0,
				subtree: !0
			});
			return;
		}
		l = t.value?.parentNode;
		let e = r.vnode.el;
		for (let t of l ? [l] : [e, e?.parentNode]) t && c.observe(t, { childList: !0 });
	}, d = () => {
		a(s()), u();
	};
	La(() => {
		for (let e = r.parent; e && !o; e = e.parent) o = !!e.isDeactivated;
		a(!o);
	}), Ra(d), Qn(t, d, { flush: "post" }), wr(() => {
		o = !1, d();
	}), Tr(() => {
		o = !0, d();
	}), Va(() => {
		c?.disconnect(), a(!1);
	});
}
function Ed(e, t = e) {
	let n = Sd(t);
	return J(() => n.value > 0 && e.contentId || void 0);
}
var Dd, Od = t((() => {
	Y(), Dd = /* @__PURE__ */ new WeakMap();
}));
xd(), Y(), yu(), su();
function kd(e, t) {
	let n = /* @__PURE__ */ I(), r = /* @__PURE__ */ I("none"), i = /* @__PURE__ */ I(e), a = e.value ? "mounted" : "unmounted", o, s = t.value?.ownerDocument.defaultView ?? _u, { state: c, dispatch: l } = bd(a, {
		mounted: {
			UNMOUNT: "unmounted",
			ANIMATION_OUT: "unmountSuspended"
		},
		unmountSuspended: {
			MOUNT: "mounted",
			ANIMATION_END: "unmounted"
		},
		unmounted: { MOUNT: "mounted" }
	}), u = (e) => {
		if (nu) {
			let n = new CustomEvent(e, {
				bubbles: !1,
				cancelable: !1
			});
			t.value?.dispatchEvent(n);
		}
	}, d = !1, f = () => {
		u("enter"), Ad(t.value) === "none" && u("after-enter");
	};
	Qn(e, async (e, i) => {
		let a = i !== e;
		if (await Fn(), a) {
			d = !1;
			let a = r.value, o = Ad(t.value);
			e ? (l("MOUNT"), t.value ? f() : d = !0) : o === "none" || o === "undefined" || n.value?.display === "none" ? (l("UNMOUNT"), u("leave"), u("after-leave")) : i && a !== o ? (l("ANIMATION_OUT"), u("leave")) : (l("UNMOUNT"), u("after-leave"));
		}
	}, { immediate: !0 });
	let p = (e) => {
		if (e.target !== t.value) return;
		let n = Ad(t.value), r = n.includes(CSS.escape(e.animationName)), a = c.value === "mounted" ? "enter" : "leave";
		if (r && (u(`after-${a}`), l("ANIMATION_END"), !i.value)) {
			let e = t.value.style.animationFillMode;
			t.value.style.animationFillMode = "forwards", o = s?.setTimeout(() => {
				t.value?.style.animationFillMode === "forwards" && (t.value.style.animationFillMode = e);
			});
		}
		n === "none" && l("ANIMATION_END");
	}, m = (e) => {
		e.target === t.value && (r.value = Ad(t.value));
	}, h = Qn(t, (e, t, r) => {
		e ? (n.value = getComputedStyle(e), e.addEventListener("animationstart", m), e.addEventListener("animationcancel", p), e.addEventListener("animationend", p), r(() => {
			n.value = void 0, o !== void 0 && s?.clearTimeout(o), e.removeEventListener("animationstart", m), e.removeEventListener("animationcancel", p), e.removeEventListener("animationend", p);
		}), d && (d = !1, f())) : l("ANIMATION_END");
	}, { immediate: !0 }), g = Qn(c, (e) => {
		r.value = e === "mounted" ? Ad(t.value) : "none";
	});
	return Ha(() => {
		h(), g(), o !== void 0 && s?.clearTimeout(o);
	}), { isPresent: J(() => ["mounted", "unmountSuspended"].includes(c.value)) };
}
function Ad(e) {
	return e && getComputedStyle(e).animationName || "none";
}
Nu(), Y(), yu();
var jd = /*#__PURE__*/ hr({
	name: "Presence",
	props: {
		present: {
			type: Boolean,
			required: !0
		},
		forceMount: { type: Boolean }
	},
	slots: {},
	setup(e, { slots: t, expose: n }) {
		let { present: r, forceMount: i } = /* @__PURE__ */ Dt(e), a = /* @__PURE__ */ I(), { isPresent: o } = kd(r, a);
		n({ present: o });
		let s = t.default({ present: o.value });
		s = Mu(s || []);
		let c = No();
		if (s && s?.length > 1) {
			let e = c?.parent?.type.name ? `<${c.parent.type.name} />` : "component";
			throw Error([
				`Detected an invalid children for \`${e}\` for  \`Presence\` component.`,
				"",
				"Note: Presence works similarly to `v-if` directly, but it waits for animation/transition to finished before unmounting. So it expect only one direct child of valid VNode type.",
				"You can apply a few solutions:",
				["Provide a single child element so that `presence` directive attach correctly.", "Ensure the first child is an actual element instead of a raw text node or comment node."].map((e) => `  - ${e}`).join("\n")
			].join("\n"));
		}
		return () => i.value || r.value || o.value ? ea(t.default({ present: o.value })[0], { ref: (e) => {
			let t = cu(e);
			return t ? (t?.hasAttribute === void 0 || (t?.hasAttribute("data-reka-popper-content-wrapper") ? a.value = t.firstElementChild : a.value = t), t) : (a.value = void 0, t);
		} }) : null;
	}
});
// node_modules/reka-ui/dist/Primitive/Slot.js
function Md(e, t) {
	if (!t.default) return null;
	let n = Mu(t.default()), r = n.findIndex((e) => e.type !== Co);
	if (r === -1) return n;
	let i = n[r], a = i.props ? Vi(e, i.props) : e;
	a !== e && delete a.ref;
	let o = Ii({
		...i,
		props: {}
	}, a);
	o.props.disabled === !1 && Eu(o.type) && (o.props.disabled = void 0);
	let s = Du(o.type, o.props);
	return s && (o.props["aria-disabled"] = s), n.length === 1 ? o : (n[r] = o, n);
}
var Nd = t((() => {
	ku(), Nu(), Y();
}));
// node_modules/reka-ui/dist/Primitive/Primitive.js
function Pd(e) {
	return !!e && typeof e == "object" && (!!e.template || Pd(e.extends) || Array.isArray(e.mixins) && e.mixins.some(Pd));
}
function Fd(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((e) => typeof e == "function") ? !0 : Pd(t);
}
function Id(e) {
	return !zd.test(e) || Bd.test(e) ? !1 : e.includes("-") || !Vd.test(e);
}
function Ld(e) {
	return typeof e == "string" ? !Id(e) : Fd(e);
}
var Rd, zd, Bd, Vd, Hd, Ud = t((() => {
	ku(), Nd(), Y(), Rd = [
		"area",
		"img",
		"input"
	], zd = /^[a-z][\w.-]*$/i, Bd = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, Vd = /[_.]/, Hd = /*#__PURE__*/ hr({
		name: "Primitive",
		inheritAttrs: !1,
		props: {
			asChild: {
				type: Boolean,
				default: !1
			},
			as: {
				type: [String, Object],
				default: "div"
			}
		},
		setup(e) {
			let { attrs: t, slots: n } = No(), r = /* @__PURE__ */ vt(e), i = r.asChild ? "template" : r.as;
			return typeof i == "string" && Rd.includes(i) ? () => ea(i, t) : i === "template" ? () => Md(t, n) : () => {
				let e = Ld(r.as) ? "div" : r.as, i = Du(e, t);
				return ea(e, i ? {
					...t,
					"aria-disabled": i
				} : t, { default: n.default });
			};
		}
	});
})), Wd, Gd = t((() => {
	Y(), Wd = /*#__PURE__*/ lt({
		layersRoot: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set()
	});
}));
// node_modules/reka-ui/dist/DismissableLayer/utils.js
function Kd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e.ownerDocument?.defaultView;
	return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function qd(e, t) {
	if (!Kd(t)) return !1;
	if (e.contains(t)) return !0;
	let n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
	if (r?.hasAttribute("data-editable-root") && n?.hasAttribute("data-editable-root") && ![...Wd.layersRoot].some((n) => n.contains(t) && !n.contains(e))) return !1;
	let i = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
	return !!(n && (r === n || i.indexOf(r) < i.indexOf(n)));
}
function Jd(e, t, n = !0, r = () => !0) {
	let i = /* @__PURE__ */ I(!1), a = /* @__PURE__ */ I(() => {}), o = /* @__PURE__ */ new WeakMap(), s = !1, c = [], l = () => {};
	function u() {
		s = !1, l();
		let e = c;
		c = [], e.forEach((e) => e());
	}
	function d(e) {
		s ? c.push(e) : e();
	}
	return Yn((d) => {
		if (!nu || !wt(n)) return;
		let f = t?.value?.ownerDocument ?? globalThis.document, p = () => u(), m = (e) => {
			s && u(), o.set(e, r());
		}, h = async (n) => {
			let c = n.target;
			if (t?.value && c) {
				if (!(o.get(n) ?? r())) f.removeEventListener("click", a.value), i.value = !1;
				else if (qd(t.value, c)) f.removeEventListener("click", a.value), i.value = !1;
				else {
					if (n.target && !i.value) {
						let t = { originalEvent: n };
						function r() {
							Au(Xd, e, t);
						}
						if (n.pointerType === "touch") {
							f.removeEventListener("click", a.value), a.value = () => {
								r(), u();
							}, f.addEventListener("click", a.value, { once: !0 }), s = !0, l();
							let e, t = () => {
								window.clearTimeout(e), e = window.setTimeout(u);
							};
							f.addEventListener("click", t, !0), l = () => {
								window.clearTimeout(e), f.removeEventListener("click", t, !0), l = () => {};
							};
						} else r();
					} else f.removeEventListener("click", a.value);
					i.value = !1;
				}
			}
		}, g = window.setTimeout(() => {
			f.addEventListener("pointerdown", m, !0), f.addEventListener("pointerdown", h), f.addEventListener("pointercancel", p, !0);
		}, 0);
		d(() => {
			window.clearTimeout(g), f.removeEventListener("pointerdown", m, !0), f.removeEventListener("pointerdown", h), f.removeEventListener("pointercancel", p, !0), f.removeEventListener("click", a.value), s = !1, c = [], l();
		});
	}), {
		onPointerDownCapture: () => {
			wt(n) && (i.value = !0);
		},
		runAfterTouchPress: d
	};
}
function Yd(e, t, n = !0) {
	let r = /* @__PURE__ */ I(!1);
	return Yn((i) => {
		if (!nu || !wt(n)) return;
		let a = t?.value?.ownerDocument ?? globalThis.document, o = async (n) => {
			if (!t?.value) return;
			await Fn(), await Fn();
			let i = n.target;
			t.value && i && !qd(t.value, i) && n.target && !r.value && Au(Zd, e, { originalEvent: n });
		};
		a.addEventListener("focusin", o), i(() => a.removeEventListener("focusin", o));
	}), {
		onFocusCapture: () => {
			wt(n) && (r.value = !0);
		},
		onBlurCapture: () => {
			wt(n) && (r.value = !1);
		}
	};
}
var Xd, Zd, Qd = t((() => {
	ju(), Gd(), Y(), su(), Xd = "dismissableLayer.pointerDownOutside", Zd = "dismissableLayer.focusOutside";
})), $d, ef = t((() => {
	Bu(), $u(), Ud(), Gd(), Qd(), Y(), yu(), $d = /* @__PURE__ */ hr({
		__name: "DismissableLayer",
		props: {
			disableOutsidePointerEvents: {
				type: Boolean,
				required: !1,
				default: !1
			},
			asChild: {
				type: Boolean,
				required: !1
			},
			as: {
				type: [
					String,
					Object,
					Function
				],
				required: !1
			},
			present: {
				type: Boolean,
				required: !1,
				default: !0
			},
			exiting: {
				type: Boolean,
				required: !1,
				default: !1
			}
		},
		emits: [
			"escapeKeyDown",
			"pointerDownOutside",
			"focusOutside",
			"interactOutside",
			"dismiss"
		],
		setup(e, { emit: t }) {
			let n = e, r = t, a = J(() => n.present && !n.exiting), { forwardRef: o, currentElement: s } = Qu(), c = J(() => s.value?.ownerDocument ?? globalThis.document), l = J(() => Wd.layersRoot), u = J(() => s.value ? Array.from(l.value).indexOf(s.value) : -1), d = J(() => Wd.layersWithOutsidePointerEventsDisabled.size > 0), f = J(() => {
				let e = Array.from(l.value), [t] = e.filter((e) => Wd.layersWithOutsidePointerEventsDisabled.has(e)).slice(-1), n = e.indexOf(t);
				return u.value >= n;
			}), p = Jd(async (e) => {
				let t = [...Wd.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("pointerDownOutside", e), r("interactOutside", e), await Fn(), e.defaultPrevented || r("dismiss"));
			}, s, () => a.value, () => f.value), m = Yd((e) => p.runAfterTouchPress(() => {
				let t = [...Wd.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("focusOutside", e), r("interactOutside", e), e.defaultPrevented || r("dismiss"));
			}), s);
			return fu("Escape", (e) => {
				a.value && u.value === l.value.size - 1 && (r("escapeKeyDown", e), e.defaultPrevented || r("dismiss"));
			}, { target: () => c.value?.defaultView ?? globalThis.window }), Qn([
				s,
				() => n.disableOutsidePointerEvents,
				() => n.present
			], ([e, t, n], r, i) => {
				if (e && n && t) {
					let t = e.ownerDocument;
					Lu(t, e), Wd.layersWithOutsidePointerEventsDisabled.add(e), i(() => {
						Wd.layersWithOutsidePointerEventsDisabled.delete(e), Ru(t, e);
					});
				}
			}, { immediate: !0 }), Qn([s, a], ([e, t], n, r) => {
				e && t && (l.value.add(e), r(() => {
					l.value.delete(e);
				}));
			}, { immediate: !0 }), Yn((e) => {
				e(() => {
					s.value && (l.value.delete(s.value), Wd.layersWithOutsidePointerEventsDisabled.delete(s.value));
				});
			}), (t, n) => (B(), H(L(Hd), {
				ref: L(o),
				"as-child": e.asChild,
				as: e.as,
				"data-dismissable-layer": "",
				style: i({ pointerEvents: d.value ? f.value ? "auto" : "none" : void 0 }),
				onFocusCapture: L(m).onFocusCapture,
				onBlurCapture: L(m).onBlurCapture,
				onPointerdownCapture: L(p).onPointerDownCapture
			}, {
				default: Gn(() => [Nr(t.$slots, "default")]),
				_: 3
			}, 8, [
				"as-child",
				"as",
				"style",
				"onFocusCapture",
				"onBlurCapture",
				"onPointerdownCapture"
			]));
		}
	});
}));
Iu(), hd(), Y(), yu();
var tf = /* @__PURE__ */ hr({
	__name: "Teleport",
	props: {
		to: {
			type: null,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		defer: {
			type: Boolean,
			required: !1
		},
		forceMount: {
			type: Boolean,
			required: !1
		}
	},
	setup(e) {
		let t = e, n = Pu({}), r = J(() => t.to ?? n.teleportTo?.value ?? "body"), i = uu();
		return fd("portal", t, t), (t, n) => L(i) || e.forceMount ? (B(), H(Ta, {
			key: 0,
			to: r.value,
			disabled: e.disabled,
			defer: e.defer
		}, [Nr(t.$slots, "default")], 8, [
			"to",
			"disabled",
			"defer"
		])) : G("v-if", !0);
	}
}), nf, rf = t((() => {
	Ud(), Y(), nf = /* @__PURE__ */ hr({
		__name: "VisuallyHidden",
		props: {
			feature: {
				type: String,
				required: !1,
				default: "focusable"
			},
			asChild: {
				type: Boolean,
				required: !1
			},
			as: {
				type: [
					String,
					Object,
					Function
				],
				required: !1,
				default: "span"
			}
		},
		setup(e) {
			let t = e;
			function n(e) {
				let { name: n } = e;
				return (t.feature === "fully-hidden" || String(e["aria-hidden"]) === "true") && typeof n == "string" && n ? n : void 0;
			}
			return (t, r) => (B(), H(L(Hd), {
				as: e.as,
				"as-child": e.asChild,
				"aria-label": n(t.$attrs),
				"aria-hidden": e.feature === "fully-hidden" ? "true" : void 0,
				"data-hidden": e.feature === "fully-hidden" ? "" : void 0,
				tabindex: e.feature === "fully-hidden" ? "-1" : void 0,
				style: {
					position: "absolute",
					border: 0,
					width: "1px",
					height: "1px",
					padding: 0,
					margin: "-1px",
					overflow: "hidden",
					clip: "rect(0, 0, 0, 0)",
					clipPath: "inset(50%)",
					whiteSpace: "nowrap",
					wordWrap: "normal",
					top: "-1px",
					left: "-1px"
				}
			}, {
				default: Gn(() => [Nr(t.$slots, "default")]),
				_: 3
			}, 8, [
				"as",
				"as-child",
				"aria-label",
				"aria-hidden",
				"data-hidden",
				"tabindex"
			]));
		}
	});
}));
// node_modules/reka-ui/dist/Popper/PopperRootContext.js
function af(e) {
	let t = lf.get(e);
	return t || (t = /*#__PURE__*/ Cu(`PopperRoot (${e})`), lf.set(e, t)), t;
}
function of(e) {
	return (e ? af(e) : cf)[0]();
}
function sf(e, t) {
	cf[1](e), t && af(t)[1](e);
}
var cf, lf, uf = t((() => {
	Tu(), cf = /*#__PURE__*/ Cu("PopperRoot"), lf = /* @__PURE__ */ new Map();
}));
$u(), Ud(), uf(), Y();
var df = /* @__PURE__ */ hr({
	__name: "PopperAnchor",
	props: {
		reference: {
			type: null,
			required: !1
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1
		},
		scope: {
			type: String,
			required: !1
		}
	},
	setup(e) {
		let t = e, { forwardRef: n, currentElement: r } = Qu(), i = of(t.scope);
		return Xn(() => {
			i.onAnchorChange(t.reference ?? r.value);
		}), (t, r) => (B(), H(L(Hd), {
			ref: L(n),
			as: e.as,
			"as-child": e.asChild
		}, {
			default: Gn(() => [Nr(t.$slots, "default")]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
$u(), Ud(), Y();
var ff = {
	key: 0,
	d: "M0 0L6 6L12 0"
}, pf = {
	key: 1,
	d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
}, mf = /* @__PURE__ */ hr({
	__name: "Arrow",
	props: {
		width: {
			type: Number,
			required: !1,
			default: 10
		},
		height: {
			type: Number,
			required: !1,
			default: 5
		},
		rounded: {
			type: Boolean,
			required: !1
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1,
			default: "svg"
		}
	},
	setup(e) {
		let t = e;
		return Qu(), (n, r) => (B(), H(L(Hd), Vi(t, {
			width: e.width,
			height: e.height,
			viewBox: e.asChild ? void 0 : "0 0 12 6",
			preserveAspectRatio: e.asChild ? void 0 : "none"
		}), {
			default: Gn(() => [Nr(n.$slots, "default", {}, () => [e.rounded ? (B(), V("path", pf)) : (B(), V("path", ff))])]),
			_: 3
		}, 16, [
			"width",
			"height",
			"viewBox",
			"preserveAspectRatio"
		]));
	}
}), hf, gf, _f = t((() => {
	Tu(), [hf, gf] = /*#__PURE__*/ Cu("PopperContent");
}));
$u(), _f(), Y();
var vf = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, yf = /* @__PURE__ */ hr({
	inheritAttrs: !1,
	__name: "PopperArrow",
	props: {
		width: {
			type: Number,
			required: !1
		},
		height: {
			type: Number,
			required: !1
		},
		rounded: {
			type: Boolean,
			required: !1
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1,
			default: "svg"
		}
	},
	setup(e) {
		let { forwardRef: t } = Qu(), n = hf(), r = J(() => vf[n.placedSide.value]);
		return (a, o) => (B(), V("span", {
			ref: (e) => {
				L(n).onArrowChange(e ?? void 0);
			},
			style: i({
				position: "absolute",
				left: L(n).arrowX?.value ? `${L(n).arrowX?.value}px` : void 0,
				top: L(n).arrowY?.value ? `${L(n).arrowY?.value}px` : void 0,
				[r.value]: 0,
				transformOrigin: {
					top: "",
					right: "0 0",
					bottom: "center 0",
					left: "100% 0"
				}[L(n).placedSide.value],
				transform: {
					top: "translateY(100%)",
					right: "translateY(50%) rotate(90deg) translateX(-50%)",
					bottom: "rotate(180deg)",
					left: "translateY(50%) rotate(-90deg) translateX(50%)"
				}[L(n).placedSide.value],
				visibility: L(n).shouldHideArrow.value ? "hidden" : void 0
			})
		}, [q(mf, Vi(a.$attrs, {
			ref: L(t),
			style: { display: "block" },
			as: e.as,
			"as-child": e.asChild,
			rounded: e.rounded,
			width: e.width,
			height: e.height
		}), {
			default: Gn(() => [Nr(a.$slots, "default")]),
			_: 3
		}, 16, [
			"as",
			"as-child",
			"rounded",
			"width",
			"height"
		])], 4));
	}
});
// node_modules/reka-ui/dist/Popper/utils.js
function bf(e) {
	return e !== null;
}
function xf(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = Sf(n), u = {
				start: e.dir === "rtl" ? "100%" : "0%",
				center: "50%",
				end: e.dir === "rtl" ? "0%" : "100%"
			}[l], d = {
				start: "0%",
				center: "50%",
				end: "100%"
			}[l], f = (i.arrow?.x ?? 0) + o / 2, p = (i.arrow?.y ?? 0) + s / 2, m = "", h = "";
			return c === "bottom" ? (m = a ? u : `${f}px`, h = `${-s}px`) : c === "top" ? (m = a ? u : `${f}px`, h = `${r.floating.height + s}px`) : c === "right" ? (m = `${-s}px`, h = a ? d : `${p}px`) : c === "left" && (m = `${r.floating.width + s}px`, h = a ? d : `${p}px`), { data: {
				x: m,
				y: h
			} };
		}
	};
}
function Sf(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var Cf = t((() => {}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function wf(e, t, n) {
	return Uf(e, Hf(t, n));
}
function Tf(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Ef(e) {
	return e.split("-")[0];
}
function Df(e) {
	return e.split("-")[1];
}
function Of(e) {
	return e === "x" ? "y" : "x";
}
function kf(e) {
	return e === "y" ? "height" : "width";
}
function Af(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function jf(e) {
	return Of(Af(e));
}
function Mf(e, t, n) {
	n === void 0 && (n = !1);
	let r = Df(e), i = jf(e), a = kf(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = Lf(o)), [o, Lf(o)];
}
function Nf(e) {
	let t = Lf(e);
	return [
		Pf(e),
		t,
		Pf(t)
	];
}
function Pf(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function Ff(e, t, n) {
	return Af(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
}
function If(e, t, n, r) {
	let i = Df(e), a = Ff(e, n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Pf)))), a;
}
function Lf(e) {
	let t = Ef(e);
	return qf[t] + e.slice(t.length);
}
function Rf(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function zf(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : Rf(e);
}
function Bf(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
var Vf, Hf, Uf, Wf, Gf, Kf, qf, Jf = t((() => {
	Vf = [
		"top",
		"right",
		"bottom",
		"left"
	], Hf = Math.min, Uf = Math.max, Wf = Math.round, Gf = Math.floor, Kf = (e) => ({
		x: e,
		y: e
	}), qf = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	};
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Yf(e, t, n) {
	let { reference: r, floating: i } = e, a = Af(t), o = jf(t), s = kf(a), c = kf(o), l = Ef(t), u = Df(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function Xf(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = Tf(t, e), p = zf(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = Bf(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = Bf(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g), y = g.width ? v.width / g.width : 0, b = g.height ? v.height / g.height : 0, x = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: y || b || 1,
		y: b || y || 1
	};
	return {
		top: (h.top - v.top + p.top) / x.y,
		bottom: (v.bottom - h.bottom + p.bottom) / x.y,
		left: (h.left - v.left + p.left) / x.x,
		right: (v.right - h.right + p.right) / x.x
	};
}
function Zf(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function Qf(e) {
	return Vf.some((t) => e[t] >= 0);
}
async function $f(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = Ef(n), s = Df(n), c = Af(n) === "y", l = ap.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = Tf(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var ep, tp, np, rp, ip, ap, op, sp, cp, lp, up = t((() => {
	Jf(), ep = 50, tp = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: Xf
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = Yf(l, r, c), f = r, p = 0, m = {};
		for (let n = 0; n < a.length; n++) {
			let h = a[n];
			if (!h) continue;
			let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
				x: u,
				y: d,
				initialPlacement: r,
				placement: f,
				strategy: i,
				middlewareData: m,
				rects: l,
				platform: s,
				elements: {
					reference: e,
					floating: t
				}
			});
			u = v ?? u, d = y ?? d, m[g] = {
				...m[g],
				...b
			}, x && p < ep && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = Yf(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, np = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = Tf(e, t) || {};
			if (s == null) return {};
			let l = zf(c), u = jf(n), d = kf(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
			b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
			let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = Hf(l[m], S), w = Hf(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = wf(C, E, T), O = !o.arrow && Df(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, k = O ? E < C ? E - C : E - T : 0;
			return {
				[u]: t[u] + k,
				data: {
					[u]: D,
					centerOffset: E - D - k,
					...O && { alignmentOffset: k }
				},
				reset: O
			};
		}
	}), rp = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = Tf(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = Ef(r), _ = Af(o), v = Ef(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [Lf(o)] : Nf(o)), x = p !== "none";
				!d && x && b.push(...If(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = Mf(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === Af(t) || T.every((e) => Af(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (n || (f === "bestFit" ? n = T.filter((e) => {
						let t = Af(e.placement);
						return !x || t === _ || t === "y";
					}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : f === "initialPlacement" && (n = o)), r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, ip = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = Tf(e, t), o = i === "escaped", s = Zf(await r.detectOverflow(t, {
					...a,
					...o ? { altBoundary: !0 } : { elementContext: "reference" }
				}), o ? n.floating : n.reference);
				return { data: {
					[i + "Offsets"]: s,
					[i]: Qf(s)
				} };
			}
		};
	}, ap = /*#__PURE__*/ new Set(["left", "top"]), op = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await $f(t, e);
				return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
					x: r + s.x,
					y: i + s.y,
					data: {
						...s,
						placement: a
					}
				};
			}
		};
	}, sp = function(e) {
		return e === void 0 && (e = {}), {
			name: "shift",
			options: e,
			async fn(t) {
				let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
					let { x: t, y: n } = e;
					return {
						x: t,
						y: n
					};
				} }, ...l } = Tf(e, t), u = await a.detectOverflow(t, l), d = Af(i), f = Of(d), p = t[f], m = t[d], h = (e, t) => wf(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
				o && (p = h(f, p)), s && (m = h(d, m));
				let g = c.fn({
					...t,
					[f]: p,
					[d]: m
				});
				return {
					...g,
					data: {
						x: g.x - n,
						y: g.y - r,
						enabled: {
							[f]: o,
							[d]: s
						}
					}
				};
			}
		};
	}, cp = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = Tf(e, t), c = Af(n), l = Of(c), u = t[l], d = t[c], f = Tf(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
				if (o) {
					let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
					u < t ? u = t : u > n && (u = n);
				}
				if (s) {
					let e = l === "y" ? "width" : "height", t = ap.has(Ef(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
					d < o ? d = o : d > s && (d = s);
				}
				return {
					[l]: u,
					[c]: d
				};
			}
		};
	}, lp = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = Tf(e, t), c = await i.detectOverflow(t, s), l = Ef(n), u = Df(n), d = Af(n) === "y", { width: f, height: p } = r.floating, m, h;
				d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Hf(p - c[m], g), y = Hf(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Uf(c.left, c.right) : S = p - 2 * Uf(c.top, c.bottom)), await o({
					...t,
					availableWidth: C,
					availableHeight: S
				});
				let w = await i.getDimensions(a.floating);
				return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
			}
		};
	};
}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function dp() {
	return typeof window < "u";
}
function fp(e) {
	return hp(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function pp(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function mp(e) {
	return ((hp(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function hp(e) {
	return dp() ? e instanceof Node || e instanceof pp(e).Node : !1;
}
function gp(e) {
	return dp() ? e instanceof Element || e instanceof pp(e).Element : !1;
}
function _p(e) {
	return dp() ? e instanceof HTMLElement || e instanceof pp(e).HTMLElement : !1;
}
function vp(e) {
	return !dp() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof pp(e).ShadowRoot;
}
function yp(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = Ep(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function bp(e) {
	return /^(table|td|th)$/.test(fp(e));
}
function xp(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < Mp.length;) try {
		if (e.matches(Mp[t])) return !0;
		t++;
	} catch {
		Mp.splice(t, 1);
	}
	return !1;
}
function Sp(e) {
	let t = gp(e) ? Ep(e) : e;
	return Fp(t.transform) || Fp(t.translate) || Fp(t.scale) || Fp(t.rotate) || Fp(t.perspective) || !wp() && (Fp(t.backdropFilter) || Fp(t.filter)) || Np.test(t.willChange || "") || Pp.test(t.contain || "");
}
function Cp(e) {
	let t = Op(e);
	for (; _p(t) && !Tp(t);) {
		if (Sp(t)) return t;
		if (xp(t)) return null;
		t = Op(t);
	}
	return null;
}
function wp() {
	return Ip ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), Ip;
}
function Tp(e) {
	return /^(html|body|#document)$/.test(fp(e));
}
function Ep(e) {
	return pp(e).getComputedStyle(e);
}
function Dp(e) {
	return gp(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function Op(e) {
	if (fp(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || vp(e) && e.host || mp(e);
	return vp(t) ? t.host : t;
}
function kp(e) {
	let t = Op(e);
	return Tp(t) ? (e.ownerDocument || e).body || mp(e) : _p(t) && yp(t) ? t : kp(t);
}
function Ap(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = kp(e), i = r === e.ownerDocument?.body || r === mp(e), a = pp(r);
	if (i) {
		let e = jp(a);
		return t.concat(a, a.visualViewport || [], r && yp(r) ? r : [], e && n ? Ap(e) : []);
	}
	return t.concat(r, Ap(r, [], n));
}
function jp(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var Mp, Np, Pp, Fp, Ip, Lp = t((() => {
	Mp = [":popover-open", ":modal"], Np = /transform|translate|scale|rotate|perspective|filter/, Pp = /paint|layout|strict|content/, Fp = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function Rp(e) {
	let t = Ep(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = _p(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Wf(n) !== a || Wf(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function zp(e) {
	return gp(e) ? e : e.contextElement;
}
function Bp(e) {
	let t = zp(e);
	if (!_p(t)) return Kf(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Rp(t), o = (a ? Wf(n.width) : n.width) / r, s = (a ? Wf(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
function Vp(e) {
	let t = pp(e);
	return !wp() || !t.visualViewport ? um : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Hp(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === pp(e);
}
function Up(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = zp(e), o = t && (!r || gp(r)) ? Bp(r || e) : Kf(1), s = Hp(a, n, r) ? Vp(a) : Kf(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = pp(a), t = gp(r) ? pp(r) : r, n = e, i = jp(n);
		for (; i && t !== n;) {
			let e = Bp(i), t = i.getBoundingClientRect(), r = Ep(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = pp(i), i = jp(n);
		}
	}
	return Bf({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Wp(e) {
	return e.currentCSSZoom || 1;
}
function Gp(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function Kp(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Gp(e, n),
		y: n.top + t.scrollTop
	};
}
function qp(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = mp(r);
	if (r === o) return n;
	let s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = Kf(1), l = 0, u = 0, d = _p(r);
	if ((d || !a) && ((fp(r) !== "body" || yp(o)) && (s = Dp(r)), d)) {
		let e = Up(r);
		c = Bp(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
	}
	let f = !d && !a ? Kp(o, s) : Kf(0);
	return !gp(r) && t && (c = Kf(Wp(t.floating))), {
		width: n.width * c.x,
		height: n.height * c.y,
		x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
		y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
	};
}
function Jp(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Yp(e) {
	let t = Dp(e), n = e.ownerDocument.body || e, r = Uf(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Uf(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Gp(e), o = -t.scrollTop;
	return Ep(n).direction === "rtl" && (a += Uf(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function Xp(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = pp(e), a = mp(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !wp() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	let d = Gp(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * Wp(a);
	if (d <= 0 && f > 0 && f / Wp(a.ownerDocument.body || a) <= dm) {
		let e = Ep(a).scrollbarGutter;
		e && e !== "auto" && (s -= f);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function Zp(e, t) {
	let n = Up(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Bp(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function Qp(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Xp(e, n, t);
	else if (t === "document") r = Yp(mp(e));
	else if (gp(t)) r = Zp(t, n);
	else {
		let n = Vp(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return Bf(r);
}
function $p(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Ap(e, [], !1).filter((e) => gp(e) && !Tp(e)), i = null, a = Ep(e).position === "fixed", o = a ? Op(e) : e;
	for (; gp(o) && !Tp(o);) {
		let e = Ep(o), t = Sp(o), n = i ? i.position : a ? "fixed" : "";
		if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, xp(o)) {
			let e = Ap(o, [], !1);
			r = r.filter((t) => !e.includes(t));
			break;
		}
		o = Op(o);
	}
	return t.set(e, r), r;
}
function em(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? xp(t) ? [] : $p(t, this._c) : [].concat(n), r], o = Qp(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = Qp(t, a[e], i);
		s = Uf(n.top, s), c = Hf(n.right, c), l = Hf(n.bottom, l), u = Uf(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function tm(e) {
	let { width: t, height: n } = Rp(e);
	return {
		width: t,
		height: n
	};
}
function nm(e, t, n, r) {
	let i = _p(t), a = mp(t), o = n === "fixed", s = Up(e, !0, o, t), c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = 0, u = 0;
	if ((i || !o) && ((fp(t) !== "body" || yp(a)) && (c = Dp(t)), i)) {
		let e = Up(t, !0, o, t);
		l = e.x + t.clientLeft, u = e.y + t.clientTop;
	}
	i || (l = Gp(a));
	let d = !i && !o ? Kp(a, c) : Kf(0), f = gp(t) ? 1 : Wp(r);
	return {
		x: (s.left + c.scrollLeft - l - d.x) / f,
		y: (s.top + c.scrollTop - u - d.y) / f,
		width: s.width / f,
		height: s.height / f
	};
}
function rm(e) {
	return Ep(e).position === "static";
}
function im(e, t) {
	if (!_p(e) || Ep(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return mp(e) === n && (n = n.ownerDocument.body), n;
}
function am(e, t) {
	let n = pp(e);
	if (xp(e)) return n;
	if (!_p(e)) {
		let t = Op(e);
		for (; t && !Tp(t);) {
			if (gp(t) && !rm(t)) return t;
			t = Op(t);
		}
		return n;
	}
	let r = im(e, t);
	for (; r && bp(r) && rm(r);) r = im(r, t);
	return r && Tp(r) && rm(r) && !Sp(r) ? n : r || Cp(e) || n;
}
function om(e) {
	return Ep(e).direction === "rtl";
}
function sm(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function cm(e, t, n) {
	let r = null, i, a = mp(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Gf(d), h = Gf(a.clientWidth - (u + f)), g = Gf(a.clientHeight - (d + p)), _ = Gf(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: wf(0, c, 1) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!sm(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = pp(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function lm(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = zp(e), u = i || a ? [...l ? Ap(l) : [], ...t ? Ap(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? cm(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
	o && (p = new ResizeObserver((e) => {
		let r = !1, i = !1;
		e.forEach((e) => {
			let { target: n, contentRect: a } = e;
			if (n !== t) {
				r = !0, i = !0;
				return;
			}
			g && (g = !1, r = !0);
			let { width: o, height: s } = a;
			(o !== m || s !== h) && (r = !0), m = o, h = s;
		}), r && (p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		}), g = i), n());
	}), l && !c && p.observe(l), t && p.observe(t));
	let _, v = null, y = !1;
	c && b();
	function b() {
		let t = Up(e);
		v && !sm(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var um, dm, fm, pm, mm, hm, gm, _m, vm, ym, bm, xm, Sm = t((() => {
	up(), Jf(), Lp(), um = /*#__PURE__*/ Kf(0), dm = 25, fm = async function(e) {
		let t = this.getOffsetParent || am, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: nm(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, pm = {
		convertOffsetParentRelativeRectToViewportRelativeRect: qp,
		getDocumentElement: mp,
		getClippingRect: em,
		getOffsetParent: am,
		getElementRects: fm,
		getClientRects: Jp,
		getDimensions: tm,
		getScale: Bp,
		isElement: gp,
		isRTL: om
	}, mm = op, hm = sp, gm = rp, _m = lp, vm = ip, ym = np, bm = cp, xm = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...pm,
			...i.platform,
			_c: r
		};
		return tp(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function Cm(e) {
	return typeof e == "object" && !!e && "$el" in e;
}
function wm(e) {
	if (Cm(e)) {
		let t = e.$el;
		return hp(t) && fp(t) === "#comment" ? null : t;
	}
	return e;
}
function Tm(e) {
	return {
		name: "arrow",
		options: e,
		fn(t) {
			let n = wm(wt(e.element));
			return n == null ? {} : ym({
				element: n,
				padding: e.padding
			}).fn(t);
		}
	};
}
function Em(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function Dm(e, t) {
	let n = Em(e);
	return Math.round(t * n) / n;
}
function Om(e, t, n) {
	n === void 0 && (n = {});
	let r = n.whileElementsMounted, i = J(() => wt(n.open) ?? !0), a = J(() => wt(n.middleware)), o = J(() => wt(n.placement) ?? "bottom"), s = J(() => wt(n.strategy) ?? "absolute"), c = J(() => wt(n.transform) ?? !0), l = J(() => wm(e.value)), u = J(() => wm(t.value)), d = /* @__PURE__ */ I(0), f = /* @__PURE__ */ I(0), p = /* @__PURE__ */ I(s.value), m = /* @__PURE__ */ I(o.value), h = /* @__PURE__ */ xt({}), g = /* @__PURE__ */ I(!1), _ = J(() => {
		let e = {
			position: p.value,
			left: "0",
			top: "0"
		};
		if (!u.value) return e;
		let t = Dm(u.value, d.value), n = Dm(u.value, f.value);
		return c.value ? {
			...e,
			transform: "translate(" + t + "px, " + n + "px)",
			...Em(u.value) >= 1.5 && { willChange: "transform" }
		} : {
			position: p.value,
			left: t + "px",
			top: n + "px"
		};
	}), v;
	function y() {
		if (l.value == null || u.value == null) return;
		let e = i.value;
		xm(l.value, u.value, {
			middleware: a.value,
			placement: o.value,
			strategy: s.value
		}).then((t) => {
			d.value = t.x, f.value = t.y, p.value = t.strategy, m.value = t.placement, h.value = t.middlewareData, g.value = e !== !1;
		});
	}
	function b() {
		typeof v == "function" && (v(), v = void 0);
	}
	function x() {
		b(), r === void 0 ? y() : l.value != null && u.value != null && (v = r(l.value, u.value, y));
	}
	function S() {
		i.value || (g.value = !1);
	}
	return Qn([
		a,
		o,
		s,
		i
	], y, { flush: "sync" }), Qn([l, u], x, { flush: "sync" }), Qn(i, S, { flush: "sync" }), Ae() && je(b), {
		x: /* @__PURE__ */ ft(d),
		y: /* @__PURE__ */ ft(f),
		strategy: /* @__PURE__ */ ft(p),
		placement: /* @__PURE__ */ ft(m),
		middlewareData: /* @__PURE__ */ ft(h),
		isPositioned: /* @__PURE__ */ ft(g),
		floatingStyles: _,
		update: y
	};
}
var km = t((() => {
	Sm(), Lp(), Y();
})), Am, jm, Mm, Nm = t((() => {
	qu(), $u(), yd(), Ud(), uf(), _f(), Cf(), Y(), km(), Am = ["dir"], jm = {
		side: "bottom",
		sideOffset: 0,
		sideFlip: !0,
		fallbackAxisSideDirection: "none",
		align: "center",
		alignOffset: 0,
		alignFlip: !0,
		arrowPadding: 0,
		hideShiftedArrow: !0,
		avoidCollisions: !0,
		collisionBoundary: () => [],
		collisionPadding: 0,
		sticky: "partial",
		hideWhenDetached: !1,
		positionStrategy: "fixed",
		updatePositionStrategy: "optimized",
		prioritizePosition: !1
	}, Mm = /* @__PURE__ */ hr({
		inheritAttrs: !1,
		__name: "PopperContent",
		props: /* @__PURE__ */ zr({
			memoDependencies: {
				type: Array,
				required: !1
			},
			side: {
				type: null,
				required: !1
			},
			sideOffset: {
				type: Number,
				required: !1
			},
			sideFlip: {
				type: Boolean,
				required: !1
			},
			fallbackAxisSideDirection: {
				type: String,
				required: !1
			},
			align: {
				type: null,
				required: !1
			},
			alignOffset: {
				type: Number,
				required: !1
			},
			alignFlip: {
				type: Boolean,
				required: !1
			},
			avoidCollisions: {
				type: Boolean,
				required: !1
			},
			collisionBoundary: {
				type: null,
				required: !1
			},
			collisionPadding: {
				type: [Number, Object],
				required: !1
			},
			arrowPadding: {
				type: Number,
				required: !1
			},
			hideShiftedArrow: {
				type: Boolean,
				required: !1
			},
			sticky: {
				type: String,
				required: !1
			},
			hideWhenDetached: {
				type: Boolean,
				required: !1
			},
			positionStrategy: {
				type: String,
				required: !1
			},
			updatePositionStrategy: {
				type: String,
				required: !1
			},
			disableUpdateOnLayoutShift: {
				type: Boolean,
				required: !1
			},
			prioritizePosition: {
				type: Boolean,
				required: !1
			},
			reference: {
				type: null,
				required: !1
			},
			dir: {
				type: String,
				required: !1
			},
			asChild: {
				type: Boolean,
				required: !1
			},
			as: {
				type: [
					String,
					Object,
					Function
				],
				required: !1
			},
			scope: {
				type: String,
				required: !1
			},
			present: {
				type: Boolean,
				required: !1
			}
		}, {
			present: !0,
			...jm
		}),
		emits: ["placed"],
		setup(e, { emit: t }) {
			let n = e, r = t, a = of(n.scope), { forwardRef: o, currentElement: s } = Qu(), c = Ku(J(() => n.dir)), l = /* @__PURE__ */ I(), u = /* @__PURE__ */ I(), { width: d, height: f } = vd(u), p = J(() => n.side + (n.align === "center" ? "" : `-${n.align}`)), m = J(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				...n.collisionPadding
			}), h = J(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = J(() => ({
				padding: m.value,
				boundary: h.value.filter(bf),
				altBoundary: h.value.length > 0
			})), _ = J(() => ({
				mainAxis: n.sideFlip,
				crossAxis: n.alignFlip,
				fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
			})), v = J(() => [
				mm({
					mainAxis: n.sideOffset + f.value,
					alignmentAxis: n.alignOffset
				}),
				n.prioritizePosition && n.avoidCollisions && gm({
					...g.value,
					..._.value
				}),
				n.avoidCollisions && hm({
					mainAxis: !0,
					crossAxis: !!n.prioritizePosition,
					limiter: n.sticky === "partial" ? bm() : void 0,
					...g.value
				}),
				!n.prioritizePosition && n.avoidCollisions && gm({
					...g.value,
					..._.value
				}),
				_m({
					...g.value,
					apply: ({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--reka-popper-available-width", `${n}px`), o.setProperty("--reka-popper-available-height", `${r}px`), o.setProperty("--reka-popper-anchor-width", `${i}px`), o.setProperty("--reka-popper-anchor-height", `${a}px`);
					}
				}),
				u.value && Tm({
					element: u.value,
					padding: n.arrowPadding
				}),
				xf({
					arrowWidth: d.value,
					arrowHeight: f.value,
					dir: c.value
				}),
				n.hideWhenDetached && vm({
					strategy: "referenceHidden",
					...g.value
				})
			]), y = /* @__PURE__ */ I(!1);
			Tr(() => y.value = !0), wr(() => y.value = !1);
			let { floatingStyles: b, placement: x, isPositioned: S, middlewareData: C, update: w } = Om(J(() => n.present && !y.value ? n.reference ?? a.anchor.value : void 0), l, {
				strategy: n.positionStrategy,
				placement: p,
				whileElementsMounted: (...e) => lm(...e, {
					layoutShift: !n.disableUpdateOnLayoutShift,
					animationFrame: n.updatePositionStrategy === "always"
				}),
				middleware: v
			}), T = J(() => Sf(x.value)[0]), E = J(() => Sf(x.value)[1]);
			Xn(() => {
				S.value && r("placed");
			});
			let D = J(() => {
				let e = C.value.arrow?.centerOffset !== 0;
				return n.hideShiftedArrow && e;
			});
			Yn(() => {
				s.value && l.value && (l.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
			});
			let O = J(() => b.value.position), k = J(() => b.value.left), A = J(() => b.value.top), j = J(() => S.value ? b.value.transform : "translate(0, -200%)"), M = J(() => b.value.willChange), N = J(() => [C.value.transformOrigin?.x, C.value.transformOrigin?.y].join(" ")), ee = J(() => !!C.value.hide?.referenceHidden), te = J(() => C.value.arrow?.x ?? 0), ne = J(() => C.value.arrow?.y ?? 0);
			return gf({
				placedSide: T,
				onArrowChange: (e) => u.value = e,
				arrowX: te,
				arrowY: ne,
				shouldHideArrow: D
			}), (e, t) => (B(), V("div", {
				ref_key: "floatingRef",
				ref: l,
				"data-reka-popper-content-wrapper": "",
				dir: L(c),
				style: i({
					position: O.value,
					left: k.value,
					top: A.value,
					transform: j.value,
					...M.value && { willChange: M.value },
					minWidth: "max-content",
					"--reka-popper-transform-origin": N.value,
					...ee.value && {
						visibility: "hidden",
						pointerEvents: "none"
					}
				})
			}, [n.memoDependencies ? ta([
				n.asChild,
				n.as,
				T.value,
				E.value,
				L(c),
				L(S),
				...Object.values(e.$attrs),
				...n.memoDependencies
			], () => (B(), H(L(Hd), Vi({
				key: 0,
				ref: L(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: L(c),
				style: { animation: L(S) ? void 0 : "none" }
			}), {
				default: Gn(() => [Nr(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			])), t, 0) : (B(), H(L(Hd), Vi({
				key: 1,
				ref: L(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: L(c),
				style: { animation: L(S) ? void 0 : "none" }
			}), {
				default: Gn(() => [Nr(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			]))], 12, Am));
		}
	});
})), Pm, Fm = t((() => {
	uf(), Y(), Pm = /* @__PURE__ */ hr({
		inheritAttrs: !1,
		__name: "PopperRoot",
		props: { scope: {
			type: String,
			required: !1
		} },
		setup(e) {
			let t = e, n = /* @__PURE__ */ I();
			return sf({
				anchor: n,
				onAnchorChange: (e) => n.value = e
			}, t.scope), (e, t) => Nr(e.$slots, "default");
		}
	});
}));
$u(), Y();
var Im = /* @__PURE__ */ hr({
	__name: "TooltipArrow",
	props: {
		width: {
			type: Number,
			required: !1,
			default: 10
		},
		height: {
			type: Number,
			required: !1,
			default: 5
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1,
			default: "svg"
		}
	},
	setup(e) {
		let t = e;
		return Qu(), (e, n) => (B(), H(L(yf), s(Fi(t)), {
			default: Gn(() => [Nr(e.$slots, "default")]),
			_: 3
		}, 16));
	}
}), Lm, Rm, zm, Bm = t((() => {
	Tu(), $u(), Y(), su(), [Lm, Rm] = /*#__PURE__*/ Cu("TooltipProvider"), zm = /* @__PURE__ */ hr({
		inheritAttrs: !1,
		__name: "TooltipProvider",
		props: {
			delayDuration: {
				type: Number,
				required: !1,
				default: 700
			},
			skipDelayDuration: {
				type: Number,
				required: !1,
				default: 300
			},
			disableHoverableContent: {
				type: Boolean,
				required: !1,
				default: !1
			},
			disableClosingTrigger: {
				type: Boolean,
				required: !1
			},
			disabled: {
				type: Boolean,
				required: !1
			},
			ignoreNonKeyboardFocus: {
				type: Boolean,
				required: !1,
				default: !1
			},
			content: {
				type: Object,
				required: !1
			}
		},
		setup(e) {
			let { delayDuration: t, skipDelayDuration: n, disableHoverableContent: r, disableClosingTrigger: i, ignoreNonKeyboardFocus: a, disabled: o, content: s } = /* @__PURE__ */ Dt(e);
			Qu();
			let c = /* @__PURE__ */ I(!0), l = /* @__PURE__ */ I(!1), { start: u, stop: d } = eu(() => {
				c.value = !0;
			}, n, { immediate: !1 });
			return Rm({
				isOpenDelayed: c,
				delayDuration: t,
				onOpen() {
					d(), c.value = !1;
				},
				onClose() {
					u();
				},
				isPointerInTransitRef: l,
				disableHoverableContent: r,
				disableClosingTrigger: i,
				disabled: o,
				ignoreNonKeyboardFocus: a,
				content: s
			}), (e, t) => Nr(e.$slots, "default");
		}
	});
})), Vm, Hm = t((() => {
	Vm = "tooltip.open";
})), Um, Wm, Gm, Km = t((() => {
	Tu(), $u(), Od(), Fm(), Bm(), Hm(), Y(), yu(), [Um, Wm] = /*#__PURE__*/ Cu("TooltipRoot"), Gm = /* @__PURE__ */ hr({
		__name: "TooltipRoot",
		props: {
			defaultOpen: {
				type: Boolean,
				required: !1,
				default: !1
			},
			open: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			delayDuration: {
				type: Number,
				required: !1,
				default: void 0
			},
			disableHoverableContent: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			disableClosingTrigger: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			disabled: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			ignoreNonKeyboardFocus: {
				type: Boolean,
				required: !1,
				default: void 0
			}
		},
		emits: ["update:open"],
		setup(e, { emit: t }) {
			let n = e, r = t;
			Qu();
			let i = Lm(), a = J(() => n.disableHoverableContent ?? i.disableHoverableContent.value), o = J(() => n.disableClosingTrigger ?? i.disableClosingTrigger.value), s = J(() => n.disabled ?? i.disabled.value), c = J(() => n.delayDuration ?? i.delayDuration.value), l = J(() => n.ignoreNonKeyboardFocus ?? i.ignoreNonKeyboardFocus.value), u = gu(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			Qn(u, (e) => {
				i.onClose && (e ? (i.onOpen(), document.dispatchEvent(new CustomEvent(Vm))) : i.onClose());
			});
			let d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(), p = J(() => u.value ? d.value ? "delayed-open" : "instant-open" : "closed"), { start: m, stop: h } = eu(() => {
				d.value = !0, u.value = !0;
			}, c, { immediate: !1 });
			function g() {
				h(), d.value = !1, u.value = !0;
			}
			function _() {
				h(), u.value = !1;
			}
			function v() {
				m();
			}
			return Tr(h), Wm(Cd({
				contentId: "",
				open: u,
				stateAttribute: p,
				trigger: f,
				onTriggerChange(e) {
					f.value = e;
				},
				onTriggerEnter() {
					i.isOpenDelayed.value ? v() : g();
				},
				onTriggerLeave() {
					a.value ? _() : h();
				},
				onOpen: g,
				onClose: _,
				disableHoverableContent: a,
				disableClosingTrigger: o,
				disabled: s,
				ignoreNonKeyboardFocus: l
			}, ["contentId"])), (e, t) => (B(), H(L(Pm), { scope: "tooltip" }, {
				default: Gn(() => [Nr(e.$slots, "default", { open: L(u) })]),
				_: 3
			}));
		}
	});
})), qm, Jm = t((() => {
	Zu(), $u(), Od(), ef(), rf(), Nm(), Bm(), Hm(), Km(), Y(), yu(), Gu(), qm = /* @__PURE__ */ hr({
		__name: "TooltipContentImpl",
		props: {
			ariaLabel: {
				type: String,
				required: !1
			},
			asChild: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			as: {
				type: [
					String,
					Object,
					Function
				],
				required: !1
			},
			side: {
				type: null,
				required: !1
			},
			sideOffset: {
				type: Number,
				required: !1
			},
			fallbackAxisSideDirection: {
				type: String,
				required: !1
			},
			align: {
				type: null,
				required: !1
			},
			alignOffset: {
				type: Number,
				required: !1
			},
			avoidCollisions: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			collisionBoundary: {
				type: null,
				required: !1
			},
			collisionPadding: {
				type: [Number, Object],
				required: !1
			},
			arrowPadding: {
				type: Number,
				required: !1
			},
			sticky: {
				type: String,
				required: !1
			},
			hideWhenDetached: {
				type: Boolean,
				required: !1,
				default: void 0
			},
			positionStrategy: {
				type: String,
				required: !1
			},
			updatePositionStrategy: {
				type: String,
				required: !1
			}
		},
		emits: ["escapeKeyDown", "pointerDownOutside"],
		setup(e, { emit: t }) {
			let n = e, r = t, i = Um(), a = Lm(), { forwardRef: o, currentElement: s } = Qu(), c = J(() => n.ariaLabel || s.value?.textContent), l = /* @__PURE__ */ I(), u = J(() => Xu(l.value));
			wd(i, u), Td(i, u);
			let d = J(() => {
				let { ariaLabel: e, ...t } = n;
				return Wu(t, a.content.value ?? {}, {
					side: "top",
					sideOffset: 0,
					align: "center",
					avoidCollisions: !0,
					collisionBoundary: [],
					collisionPadding: 0,
					arrowPadding: 0,
					sticky: "partial",
					hideWhenDetached: !1
				});
			});
			return Ra(() => {
				lu(window, "scroll", (e) => {
					e.target?.contains(i.trigger.value) && i.onClose();
				}, { capture: !0 }), lu(document, Vm, i.onClose);
			}), (e, t) => (B(), H(L($d), {
				"as-child": "",
				"disable-outside-pointer-events": !1,
				onEscapeKeyDown: t[0] ||= (e) => r("escapeKeyDown", e),
				onPointerDownOutside: t[1] ||= (e) => {
					L(i).disableClosingTrigger.value && L(i).trigger.value?.contains(e.target) && e.preventDefault(), r("pointerDownOutside", e);
				},
				onFocusOutside: t[2] ||= xc(() => {}, ["prevent"]),
				onDismiss: t[3] ||= (e) => L(i).onClose()
			}, {
				default: Gn(() => [q(L(Mm), Vi({
					ref: L(o),
					scope: "tooltip",
					"data-state": L(i).stateAttribute.value
				}, {
					...e.$attrs,
					...d.value
				}, { style: {
					"--reka-tooltip-content-transform-origin": "var(--reka-popper-transform-origin)",
					"--reka-tooltip-content-available-width": "var(--reka-popper-available-width)",
					"--reka-tooltip-content-available-height": "var(--reka-popper-available-height)",
					"--reka-tooltip-trigger-width": "var(--reka-popper-anchor-width)",
					"--reka-tooltip-trigger-height": "var(--reka-popper-anchor-height)"
				} }), {
					default: Gn(() => [Nr(e.$slots, "default"), q(L(nf), {
						id: L(i).contentId,
						ref_key: "description",
						ref: l,
						role: "tooltip"
					}, {
						default: Gn(() => [W(F(c.value), 1)]),
						_: 1
					}, 8, ["id"])]),
					_: 3
				}, 16, ["data-state"])]),
				_: 3
			}));
		}
	});
})), Ym = /* @__PURE__ */ n({ default: () => qm }), Xm = t((() => {
	Jm();
})), Zm, Qm = t((() => {
	$u(), td(), dd(), Bm(), Km(), Jm(), Y(), yu(), Zm = /* @__PURE__ */ hr({
		__name: "TooltipContentHoverable",
		props: {
			ariaLabel: {
				type: String,
				required: !1
			},
			asChild: {
				type: Boolean,
				required: !1
			},
			as: {
				type: [
					String,
					Object,
					Function
				],
				required: !1
			},
			side: {
				type: null,
				required: !1
			},
			sideOffset: {
				type: Number,
				required: !1
			},
			fallbackAxisSideDirection: {
				type: String,
				required: !1
			},
			align: {
				type: null,
				required: !1
			},
			alignOffset: {
				type: Number,
				required: !1
			},
			avoidCollisions: {
				type: Boolean,
				required: !1
			},
			collisionBoundary: {
				type: null,
				required: !1
			},
			collisionPadding: {
				type: [Number, Object],
				required: !1
			},
			arrowPadding: {
				type: Number,
				required: !1
			},
			sticky: {
				type: String,
				required: !1
			},
			hideWhenDetached: {
				type: Boolean,
				required: !1
			},
			positionStrategy: {
				type: String,
				required: !1
			},
			updatePositionStrategy: {
				type: String,
				required: !1
			}
		},
		setup(e) {
			let t = ed(e), { forwardRef: n, currentElement: r } = Qu(), { trigger: i, onClose: a } = Um(), o = Lm(), { isPointerInTransit: s, onPointerExit: c } = id(i, r);
			return o.isPointerInTransitRef = s, c(() => {
				a();
			}), lu(r, "pointermove", (e) => {
				let t = r.value;
				t && e.pointerType !== "touch" && t.ownerDocument.elementsFromPoint?.(e.clientX, e.clientY).some((e) => {
					if (t.contains(e)) return !1;
					let n = e.closest("[data-grace-area-trigger]");
					return !!n && n !== i.value;
				}) && a();
			}), (e, r) => (B(), H(qm, Vi({ ref: L(n) }, L(t)), {
				default: Gn(() => [Nr(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), $m = /* @__PURE__ */ n({ default: () => Zm }), eh = t((() => {
	Qm();
}));
$u(), rd(), Km(), Y();
var th = /* @__PURE__ */ Sr({
	loader: () => Promise.resolve().then(() => (Xm(), Ym)).then((e) => e.default),
	suspensible: !1
}), nh = /* @__PURE__ */ Sr({
	loader: () => Promise.resolve().then(() => (eh(), $m)).then((e) => e.default),
	suspensible: !1
}), rh = /* @__PURE__ */ hr({
	__name: "TooltipContent",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		ariaLabel: {
			type: String,
			required: !1
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1
		},
		side: {
			type: null,
			required: !1
		},
		sideOffset: {
			type: Number,
			required: !1
		},
		fallbackAxisSideDirection: {
			type: String,
			required: !1
		},
		align: {
			type: null,
			required: !1
		},
		alignOffset: {
			type: Number,
			required: !1
		},
		avoidCollisions: {
			type: Boolean,
			required: !1
		},
		collisionBoundary: {
			type: null,
			required: !1
		},
		collisionPadding: {
			type: [Number, Object],
			required: !1
		},
		arrowPadding: {
			type: Number,
			required: !1
		},
		sticky: {
			type: String,
			required: !1
		},
		hideWhenDetached: {
			type: Boolean,
			required: !1
		},
		positionStrategy: {
			type: String,
			required: !1
		},
		updatePositionStrategy: {
			type: String,
			required: !1
		}
	},
	emits: ["escapeKeyDown", "pointerDownOutside"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Um(), a = nd(n, r), { forwardRef: o } = Qu();
		return (t, n) => (B(), H(L(jd), { present: e.forceMount || L(i).open.value }, {
			default: Gn(() => [(B(), H(Ar(L(i).disableHoverableContent.value ? L(th) : L(nh)), Vi({ ref: L(o) }, L(a)), {
				default: Gn(() => [Nr(t.$slots, "default")]),
				_: 3
			}, 16))]),
			_: 3
		}, 8, ["present"]));
	}
});
// node_modules/reka-ui/dist/Tooltip/TooltipPortal.js
Y();
var ih = /* @__PURE__ */ hr({
	__name: "TooltipPortal",
	props: {
		to: {
			type: null,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		defer: {
			type: Boolean,
			required: !1
		},
		forceMount: {
			type: Boolean,
			required: !1
		}
	},
	setup(e) {
		let t = e;
		return (e, n) => (B(), H(L(tf), s(Fi(t)), {
			default: Gn(() => [Nr(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
$u(), _d(), Od(), Ud(), Bm(), Km(), Y();
var ah = /* @__PURE__ */ hr({
	__name: "TooltipTrigger",
	props: {
		reference: {
			type: null,
			required: !1
		},
		asChild: {
			type: Boolean,
			required: !1
		},
		as: {
			type: [
				String,
				Object,
				Function
			],
			required: !1,
			default: "button"
		}
	},
	setup(e) {
		let t = e, n = Um(), r = Lm();
		n.contentId ||= gd(void 0, "reka-tooltip-content");
		let i = Ed(n), { forwardRef: a, currentElement: o } = Qu(), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ I(!1), l = J(() => n.disabled.value ? {} : {
			click: _,
			focus: h,
			pointermove: p,
			pointerleave: m,
			pointerdown: f,
			blur: g
		});
		Qn(o, (e) => {
			n.onTriggerChange(e);
		}, { immediate: !0 });
		let u;
		function d() {
			u = setTimeout(() => {
				s.value = !1;
			}, 1);
		}
		Va(() => {
			document.removeEventListener("pointerup", d), clearTimeout(u);
		});
		function f() {
			n.open.value && !n.disableClosingTrigger.value && n.onClose(), s.value = !0, document.addEventListener("pointerup", d, { once: !0 });
		}
		function p(e) {
			e.pointerType !== "touch" && !c.value && !r.isPointerInTransitRef.value && (n.onTriggerEnter(), c.value = !0);
		}
		function m() {
			n.onTriggerLeave(), c.value = !1;
		}
		function h(e) {
			s.value || (!n.ignoreNonKeyboardFocus.value || e.target.matches?.(":focus-visible")) && n.onOpen();
		}
		function g() {
			n.onClose();
		}
		function _() {
			n.disableClosingTrigger.value || n.onClose();
		}
		return (r, s) => (B(), H(L(df), {
			scope: "tooltip",
			"as-child": "",
			reference: e.reference ?? L(o)
		}, {
			default: Gn(() => [q(L(Hd), Vi({
				ref: L(a),
				"aria-describedby": L(n).open.value ? L(i) : void 0,
				"data-state": L(n).stateAttribute.value,
				as: e.as,
				"as-child": t.asChild,
				type: r.$attrs.type ?? (!t.asChild && e.as === "button" ? "button" : void 0),
				"data-grace-area-trigger": ""
			}, Fr(l.value)), {
				default: Gn(() => [Nr(r.$slots, "default")]),
				_: 3
			}, 16, [
				"aria-describedby",
				"data-state",
				"as",
				"as-child",
				"type"
			])]),
			_: 3
		}, 8, ["reference"]));
	}
});
Y(), yu(), td();
var oh = "\n[data-input-otp] {\n  --nojs-bg: white !important;\n  --nojs-fg: black !important;\n\n  background-color: var(--nojs-bg) !important;\n  color: var(--nojs-fg) !important;\n  caret-color: var(--nojs-fg) !important;\n  letter-spacing: .25em !important;\n  text-align: center !important;\n  border: 1px solid var(--nojs-fg) !important;\n  border-radius: 4px !important;\n  width: 100% !important;\n}\n@media (prefers-color-scheme: dark) {\n  [data-input-otp] {\n    --nojs-bg: black !important;\n    --nojs-fg: white !important;\n  }\n}", sh = /* @__PURE__ */ hr({
	props: { fallback: {
		type: String,
		required: !0
	} },
	setup(e) {
		return () => ea("noscript", { innerHTML: `<style>${e.fallback}</style>` });
	}
}), ch = Symbol("vue-otp-context");
function lh(e) {
	return [
		setTimeout(e, 0),
		setTimeout(e, 10),
		setTimeout(e, 50)
	];
}
var uh = 18, dh = 40, fh = `${dh}px`;
function ph(e) {
	let t = e.getBoundingClientRect().right, n = e;
	for (; n;) {
		if (getComputedStyle(n).overflowX !== "visible") return n.getBoundingClientRect().left + n.clientLeft + n.clientWidth - t;
		n = n.parentElement;
	}
	return document.documentElement.clientWidth - t;
}
var mh = "[data-lastpass-icon-root],com-1password-button,[data-dashlanecreated],[style$=\"2147483647 !important;\"]";
function hh({ containerRef: e, inputRef: t, pushPasswordManagerStrategy: n, isFocused: r }) {
	let i = /* @__PURE__ */ I(!1), a = /* @__PURE__ */ I(!1), o = /* @__PURE__ */ I(!1), s = J(() => n !== "none" && (n === "increase-width" || n === "experimental-no-flickering") && i.value && a.value), c = () => {
		let r = e.value, s = t.value;
		if (!r || !s || o.value || n === "none") return;
		let c = r, l = c.getBoundingClientRect().left + c.offsetWidth, u = c.getBoundingClientRect().top + c.offsetHeight / 2, d = l - uh, f = u;
		(document.querySelectorAll(mh).length !== 0 || document.elementFromPoint(d, f) !== r) && (a.value = ph(r) >= dh, i.value = !0, o.value = !0);
	}, l = () => {
		let t = e.value;
		t && n !== "none" && (a.value = ph(t) >= dh);
	}, u;
	return Ra(() => {
		l(), u = setInterval(l, 1e3);
	}), Ha(() => {
		clearInterval(u);
	}), Qn([r, t], (e, t, r) => {
		let [i, a] = e, s = i || document.activeElement === a;
		if (n === "none" || !s) return;
		let l = setTimeout(c, 0), u = setTimeout(c, 2e3), d = setTimeout(c, 5e3), f = setTimeout(() => {
			o.value = !0;
		}, 6e3);
		r(() => {
			clearTimeout(l), clearTimeout(u), clearTimeout(d), clearTimeout(f);
		});
	}), {
		hasPWMBadge: i,
		willPushPWMBadge: s,
		PWM_BADGE_SPACE_WIDTH: fh
	};
}
var gh = { style: {
	position: "absolute",
	inset: "0",
	"pointer-events": "none"
} }, _h = [
	"value",
	"data-input-otp-placeholder-shown",
	"data-input-otp-mss",
	"data-input-otp-mse",
	"aria-placeholder",
	"pattern",
	"spellcheck"
], vh = /* @__PURE__ */ hr({
	name: "OTPInput",
	inheritAttrs: !1,
	__name: "OTPInput",
	props: /* @__PURE__ */ Br({
		maxlength: {},
		textAlign: { default: "left" },
		inputmode: { default: "numeric" },
		containerClass: {},
		pushPasswordManagerStrategy: { default: "increase-width" },
		noScriptCssFallback: { default: oh },
		defaultValue: { default: "" },
		pasteTransformer: {},
		nonce: {},
		accept: {},
		alt: {},
		autocomplete: { default: "one-time-code" },
		autofocus: { type: Boolean },
		capture: { type: [Boolean, String] },
		checked: { type: [
			Boolean,
			Array,
			Set
		] },
		crossorigin: {},
		disabled: { type: Boolean },
		enterKeyHint: {},
		form: {},
		formaction: {},
		formenctype: {},
		formmethod: {},
		formnovalidate: { type: Boolean },
		formtarget: {},
		height: {},
		indeterminate: { type: Boolean },
		list: {},
		max: {},
		min: {},
		minlength: {},
		multiple: { type: Boolean },
		name: {},
		pattern: {},
		placeholder: {},
		readonly: { type: Boolean },
		required: { type: Boolean },
		size: {},
		spellcheck: { type: Boolean },
		src: {},
		step: {},
		type: {},
		value: {},
		width: {}
	}, {
		modelValue: { default(e) {
			return e.defaultValue;
		} },
		modelModifiers: {}
	}),
	emits: /* @__PURE__ */ Br([
		"complete",
		"change",
		"select",
		"input",
		"focus",
		"blur",
		"mouseover",
		"mouseleave",
		"paste"
	], ["update:modelValue"]),
	setup(e, { expose: t, emit: n }) {
		let r = e, a = n, [s] = ni(e, "modelValue"), c = hu(s), l = J(() => r.pattern ? typeof r.pattern == "string" ? new RegExp(r.pattern) : r.pattern : null), u = /* @__PURE__ */ xt(!1), d = /* @__PURE__ */ xt(!1), f = /* @__PURE__ */ xt(null), p = /* @__PURE__ */ xt(null), m = /* @__PURE__ */ xt(null), h = /* @__PURE__ */ xt(null), g = _u?.CSS?.supports?.("-webkit-touch-callout", "none"), _ = { prev: [
			m.value?.selectionStart,
			m.value?.selectionEnd,
			m.value?.selectionDirection
		] };
		function v(e, t) {
			try {
				e.insertRule(t);
			} catch {
				console.warn("input-otp could not insert CSS rule:", t);
			}
		}
		Ra(() => {
			let e = m.value, t = h.value;
			if (!e || !t) return;
			s.value !== e.value && (s.value = e.value), _.prev = [
				e.selectionStart,
				e.selectionEnd,
				e.selectionDirection ?? "none"
			];
			let n = lu(vu, "selectionchange", i, { capture: !0 });
			function i() {
				if (!e) return;
				if (vu?.activeElement !== e) {
					f.value = null, p.value = null;
					return;
				}
				let t = e.selectionStart, n = e.selectionEnd, r = e.selectionDirection, i = e.maxLength, a = e.value, o = _.prev, s = -1, c = -1, l;
				if (a.length !== 0 && t !== null && n !== null) {
					let r = t === n, u = t === a.length && a.length < i;
					if (r && !u) {
						let e = t;
						if (e === 0) s = 0, c = 1, l = "forward";
						else if (e === i) s = e - 1, c = e, l = "backward";
						else if (i > 1 && a.length > 1) {
							let t = 0;
							if (o[0] !== null && o[1] !== null) {
								l = e < o[1] ? "backward" : "forward";
								let n = o[0] === o[1] && o[0] < i;
								l === "backward" && !n && (t = -1);
							}
							s = t + e, c = t + e + 1;
						}
					}
					s !== -1 && c !== -1 && s !== c && e.setSelectionRange(s, c, l);
				}
				let u = s === -1 ? t : s, d = c === -1 ? n : c, m = l ?? r;
				f.value = u, p.value = d, _.prev = [
					u,
					d,
					m
				];
			}
			if (i(), vu?.activeElement === e && (d.value = !0), !vu?.getElementById("input-otp-style")) {
				let e = vu?.createElement("style");
				if (e.id = "input-otp-style", r.nonce && e.setAttribute("nonce", r.nonce), vu?.head.appendChild(e), e.sheet) {
					let t = "background: transparent !important; color: transparent !important; border-color: transparent !important; opacity: 0 !important; box-shadow: none !important; -webkit-box-shadow: none !important; -webkit-text-fill-color: transparent !important;";
					v(e.sheet, "[data-input-otp]::selection { background: transparent !important; color: transparent !important; }"), v(e.sheet, `[data-input-otp]:autofill { ${t} }`), v(e.sheet, `[data-input-otp]:-webkit-autofill { ${t} }`), v(e.sheet, "@supports (-webkit-touch-callout: none) { [data-input-otp] { letter-spacing: -.6em !important; font-weight: 100 !important; font-stretch: ultra-condensed; font-optical-sizing: none !important; left: -1px !important; right: 1px !important; } }"), v(e.sheet, "[data-input-otp] + * { pointer-events: all !important; }");
				}
			}
			let a = () => {
				t && t.style.setProperty("--root-height", `${t.clientHeight}px`);
			};
			a();
			let o = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
			o?.observe(t), Ha(() => {
				n(), o?.disconnect();
			});
		}), Qn([s], (e, t, n) => {
			let r = lh(() => {
				if (!m.value) return;
				m.value?.dispatchEvent(new Event("input"));
				let e = m.value?.selectionStart, t = m.value?.selectionEnd, n = m.value?.selectionDirection;
				e !== null && t !== null && (f.value = e ?? null, p.value = t ?? null, _.prev = [
					e,
					t,
					n
				]);
			});
			n(() => {
				r.forEach((e) => clearTimeout(e));
			});
		}, { immediate: !0 }), Yn(() => {
			c.value !== void 0 && s.value !== c.value && c.value.length < r.maxlength && s.value.length === r.maxlength && a("complete", s.value);
		});
		let y = hh({
			containerRef: h,
			inputRef: m,
			pushPasswordManagerStrategy: r.pushPasswordManagerStrategy,
			isFocused: d
		});
		function b(e) {
			if (e.inputType === "insertText" && e.data !== null) {
				let t = e.currentTarget, n = t.selectionStart ?? 0, i = t.selectionEnd ?? 0, a = t.value, o = (n === i ? a.slice(0, n) + e.data + a.slice(n) : a.slice(0, n) + e.data + a.slice(i)).slice(0, r.maxlength);
				o.length > 0 && l.value && !l.value.test(o) && e.preventDefault();
			}
		}
		function x(e) {
			let t = e.currentTarget.value.slice(0, r.maxlength);
			t.length > 0 && l.value && !l.value.test(t) ? e.preventDefault() : (typeof c.value == "string" && t.length < c.value.length && vu?.dispatchEvent(new Event("selectionchange")), s.value = t, a("input", t));
		}
		function S() {
			let e = m.value;
			if (e) {
				let t = Math.min(e.value.length, r.maxlength - 1), n = e.value.length;
				e.setSelectionRange(t, n), f.value = t, p.value = n;
			}
			d.value = !0;
		}
		function C(e) {
			let t = m.value;
			if (!t || !r.pasteTransformer && (!g || !e.clipboardData || !t)) return;
			let n = e?.clipboardData?.getData("text/plain"), i = r?.pasteTransformer ? r.pasteTransformer(n) : n;
			e.preventDefault();
			let o = m.value?.selectionStart, c = m.value?.selectionEnd, u = (o === c ? s.value.slice(0, o) + i + s.value.slice(o) : s.value.slice(0, o) + i + s.value.slice(c)).slice(0, r.maxlength);
			if (u.length > 0 && l.value && !l.value.test(u)) return;
			s.value = u, a("input", u);
			let d = Math.min(u.length, r.maxlength - 1), h = u.length;
			t?.setSelectionRange(d, h), f.value = d, p.value = h;
		}
		let w = ed(Ql(r, "containerClass", "value", "pattern", "defaultValue", "pushPasswordManagerStrategy", "noScriptCssFallback", "nonce", "modelValue")), T = J(() => ({
			position: "relative",
			cursor: r.disabled ? "default" : "text",
			userSelect: "none",
			WebkitUserSelect: "none",
			pointerEvents: "none"
		})), E = J(() => ({
			position: "absolute",
			inset: 0,
			width: y.willPushPWMBadge.value ? `calc(100% + ${y.PWM_BADGE_SPACE_WIDTH})` : "100%",
			clipPath: y.willPushPWMBadge.value ? `inset(0 ${y.PWM_BADGE_SPACE_WIDTH} 0 0)` : void 0,
			height: "100%",
			display: "flex",
			textAlign: r.textAlign,
			opacity: "1",
			color: "transparent",
			pointerEvents: "all",
			background: "transparent",
			caretColor: "transparent",
			border: "0 solid transparent",
			outline: "0 solid transparent",
			boxShadow: "none",
			lineHeight: "1",
			letterSpacing: "-.5em",
			fontSize: "var(--root-height, 16px)",
			fontFamily: "monospace",
			fontVariantNumeric: "tabular-nums"
		})), D = J(() => ({
			slots: Array.from({ length: Number(r.maxlength) }).map((e, t) => {
				let n = d.value && f.value !== null && p.value !== null && (f.value === p.value && t === f.value || t >= f.value && t < p.value), i = s.value[t] === void 0 ? null : s.value[t];
				return {
					char: i,
					placeholderChar: s.value[0] === void 0 ? r?.placeholder?.[t] ?? null : null,
					isActive: n,
					hasFakeCaret: n && i === null
				};
			}),
			isFocused: d.value,
			isHovering: !r.disabled && u.value
		}));
		return qn(ch, D), t(Object.defineProperty({}, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => m
		})), (t, n) => (B(), V(K, null, [e.noScriptCssFallback === null ? G("v-if", !0) : (B(), H(L(sh), {
			key: 0,
			fallback: e.noScriptCssFallback
		}, null, 8, ["fallback"])), U("div", {
			ref_key: "containerRef",
			ref: h,
			"data-input-otp-container": "",
			translate: "no",
			style: i(T.value),
			class: o(e.containerClass)
		}, [Nr(t.$slots, "default", {
			slots: D.value.slots,
			isFocused: d.value,
			isHovering: !e.disabled && u.value
		}), U("div", gh, [U("input", Vi({
			ref_key: "inputRef",
			ref: m,
			value: L(s),
			"data-input-otp": "",
			"data-input-otp-placeholder-shown": L(s).length === 0 || void 0,
			"data-input-otp-mss": f.value,
			"data-input-otp-mse": p.value,
			"aria-placeholder": e.placeholder,
			style: E.value,
			pattern: l.value?.source
		}, {
			...t.$attrs,
			...L(w)
		}, {
			spellcheck: e.spellcheck ?? !1,
			onBeforeinput: b,
			onMouseover: n[0] ||= (e) => {
				u.value = !0, a("mouseover", e);
			},
			onMouseleave: n[1] ||= (e) => {
				u.value = !1, a("mouseleave", e);
			},
			onPaste: n[2] ||= (e) => {
				C(e), a("paste", e);
			},
			onInput: x,
			onFocus: n[3] ||= (e) => {
				S(), a("focus", e);
			},
			onBlur: n[4] ||= (e) => {
				d.value = !1, a("blur", e);
			}
		}), null, 16, _h)])], 6)], 64));
	}
}), yh = "^\\d+$", bh = "无法识别服务返回的数据格式，请稍后重试。", xh = "响应传输中断，请检查网络后重试。", Sh = "该请求已受理，请勿重复提交。", Ch = "请求失败，请检查服务及输入格式";
function wh(e, t) {
	if (e >= 200 && e < 300) try {
		return {
			kind: "json",
			data: JSON.parse(t)
		};
	} catch {
		return {
			kind: "invalid-json",
			message: bh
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
function Th(e) {
	let t = /* @__PURE__ */ Error(bh);
	return t.status = e, t.reconnect = !1, t;
}
function Eh(e, t) {
	if (e >= 200 && e < 300) {
		let e = /* @__PURE__ */ Error(xh);
		return e.status = 0, e.reconnect = !0, e.cause = t, e;
	}
	let n = /* @__PURE__ */ Error(e === 409 ? Sh : Ch);
	return n.status = e, n.reconnect = !1, n.cause = t, n;
}
// src/idempotency.js
var Dh = /^[A-Za-z0-9_.:-]{1,128}$/;
function Oh() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : e?.getRandomValues ? [...e.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((e) => e.toString(16).padStart(2, "0")).join("") : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
var kh = null, Ah = (e) => typeof e == "string" && Dh.test(e);
function jh() {
	return "q-" + Oh();
}
function Mh() {
	return kh = jh(), kh;
}
function Nh() {
	kh = null;
}
function Ph(e, t) {
	return Ah(t) && (e["Idempotency-Key"] = t), e;
}
function Fh(e) {
	return !e || e.name === "AbortError" ? !1 : e.reconnect === !0 ? !0 : e.reconnect === !1 ? !1 : e.name === "TypeError" || e.name === "TimeoutError";
}
async function Ih(e, { key: t, attempts: n = 1 } = {}) {
	for (let r = 0;; r++) try {
		return await e(r);
	} catch (e) {
		if (r >= n || !Ah(t) || !Fh(e)) throw e;
	}
}
// node_modules/vue-sonner/lib/index.js
Y();
var Lh = 1, Rh = new class {
	subscribers;
	toasts;
	dismissedToasts;
	constructor() {
		this.subscribers = [], this.toasts = [], this.dismissedToasts = /* @__PURE__ */ new Set();
	}
	subscribe = (e) => (this.subscribers.push(e), () => {
		let t = this.subscribers.indexOf(e);
		this.subscribers.splice(t, 1);
	});
	publish = (e) => {
		this.subscribers.forEach((t) => t(e));
	};
	addToast = (e) => {
		this.publish(e), this.toasts = [...this.toasts, e];
	};
	create = (e) => {
		let { message: t, ...n } = e, r = typeof e.id == "number" || e.id && e.id?.length > 0 ? e.id : Lh++, i = this.toasts.find((e) => e.id === r), a = e.dismissible === void 0 || e.dismissible;
		return this.dismissedToasts.has(r) && this.dismissedToasts.delete(r), i ? this.toasts = this.toasts.map((n) => n.id === r ? (this.publish({
			...n,
			...e,
			id: r,
			title: t
		}), {
			...n,
			...e,
			id: r,
			dismissible: a,
			title: t
		}) : n) : this.addToast({
			title: t,
			...n,
			dismissible: a,
			id: r
		}), r;
	};
	dismiss = (e) => (e || e === 0 ? (this.dismissedToasts.add(e), requestAnimationFrame(() => this.subscribers.forEach((t) => t({
		id: e,
		dismiss: !0
	})))) : this.toasts.forEach((e) => {
		this.subscribers.forEach((t) => t({
			id: e.id,
			dismiss: !0
		}));
	}), e);
	message = (e, t) => this.create({
		...t,
		message: e,
		type: "default"
	});
	error = (e, t) => this.create({
		...t,
		type: "error",
		message: e
	});
	success = (e, t) => this.create({
		...t,
		type: "success",
		message: e
	});
	info = (e, t) => this.create({
		...t,
		type: "info",
		message: e
	});
	warning = (e, t) => this.create({
		...t,
		type: "warning",
		message: e
	});
	loading = (e, t) => this.create({
		...t,
		type: "loading",
		message: e
	});
	promise = (e, t) => {
		if (!t) return;
		let n;
		t.loading !== void 0 && (n = this.create({
			...t,
			promise: e,
			type: "loading",
			message: t.loading,
			description: typeof t.description == "function" ? void 0 : t.description
		}));
		let r = Promise.resolve(e instanceof Function ? e() : e), i = n !== void 0, a, o = r.then(async (e) => {
			if (a = ["resolve", e], Mi(e)) i = !1, this.create({
				id: n,
				type: "default",
				message: e
			});
			else if (Bh(e) && !e.ok) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(`HTTP error! status: ${e.status}`) : t.error, a = typeof t.description == "function" ? await t.description(`HTTP error! status: ${e.status}`) : t.description, o = typeof r == "object" && !Mi(r) ? r : {
					message: r || "",
					id: n || ""
				};
				this.create({
					id: n,
					type: "error",
					description: a,
					...o
				});
			} else if (e instanceof Error) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Mi(r) ? r : {
					message: r || "",
					id: n || ""
				};
				this.create({
					id: n,
					type: "error",
					description: a,
					...o
				});
			} else if (t.success !== void 0) {
				i = !1;
				let r = typeof t.success == "function" ? await t.success(e) : t.success, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Mi(r) ? r : {
					message: r || "",
					id: n || ""
				};
				this.create({
					id: n,
					type: "success",
					description: a,
					...o
				});
			}
		}).catch(async (e) => {
			if (a = ["reject", e], t.error !== void 0) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Mi(r) ? r : {
					message: r || "",
					id: n || ""
				};
				this.create({
					id: n,
					type: "error",
					description: a,
					...o
				});
			}
		}).finally(() => {
			i && (this.dismiss(n), n = void 0), t.finally?.();
		}), s = () => new Promise((e, t) => o.then(() => a[0] === "reject" ? t(a[1]) : e(a[1])).catch(t));
		return typeof n != "string" && typeof n != "number" ? { unwrap: s } : Object.assign(n, { unwrap: s });
	};
	custom = (e, t) => {
		let n = t?.id || Lh++, r = this.toasts.find((e) => e.id === n), i = t?.dismissible === void 0 || t.dismissible;
		return this.dismissedToasts.has(n) && this.dismissedToasts.delete(n), r ? this.toasts = this.toasts.map((r) => r.id === n ? (this.publish({
			...r,
			component: e,
			dismissible: i,
			id: n,
			...t
		}), {
			...r,
			component: e,
			dismissible: i,
			id: n,
			...t
		}) : r) : this.addToast({
			component: e,
			dismissible: i,
			id: n,
			...t
		}), n;
	};
	getActiveToasts = () => this.toasts.filter((e) => !this.dismissedToasts.has(e.id));
}();
function zh(e, t) {
	return Rh.create({
		message: e,
		type: "default",
		...t
	});
}
var Bh = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", Vh = Object.assign(zh, {
	success: Rh.success,
	info: Rh.info,
	warning: Rh.warning,
	error: Rh.error,
	custom: Rh.custom,
	message: Rh.message,
	promise: Rh.promise,
	dismiss: Rh.dismiss,
	loading: Rh.loading
}, {
	getHistory: () => Rh.toasts,
	getToasts: () => Rh.getActiveToasts()
});
function Hh(e) {
	return e.label !== void 0;
}
var Uh = 3, Wh = "24px", Gh = "16px", Kh = 4e3, qh = 356, Jh = 14, Yh = 45, Xh = 200;
function Zh() {
	let e = /* @__PURE__ */ I(!1);
	return Yn((t) => {
		let n = () => {
			e.value = document.hidden;
		};
		document.addEventListener("visibilitychange", n), t(() => {
			document.removeEventListener("visibilitychange", n);
		});
	}), { isDocumentHidden: e };
}
function Qh(...e) {
	return e.filter(Boolean).join(" ");
}
function $h(e) {
	let [t, n] = e.split("-"), r = [];
	return t && r.push(t), n && r.push(n), r;
}
function eg(e, t) {
	let n = {};
	return [e, t].forEach((e, t) => {
		let r = t === 1, i = r ? "--mobile-offset" : "--offset", a = r ? Gh : Wh;
		function o(e) {
			[
				"top",
				"right",
				"bottom",
				"left"
			].forEach((t) => {
				n[`${i}-${t}`] = typeof e == "number" ? `${e}px` : e;
			});
		}
		typeof e == "number" || typeof e == "string" ? o(e) : typeof e == "object" ? [
			"top",
			"right",
			"bottom",
			"left"
		].forEach((t) => {
			e[t] === void 0 ? n[`${i}-${t}`] = a : n[`${i}-${t}`] = typeof e[t] == "number" ? `${e[t]}px` : e[t];
		}) : o(a);
	}), n;
}
var tg = [
	"data-rich-colors",
	"data-styled",
	"data-mounted",
	"data-promise",
	"data-swiped",
	"data-removed",
	"data-visible",
	"data-y-position",
	"data-x-position",
	"data-index",
	"data-front",
	"data-swiping",
	"data-dismissible",
	"data-type",
	"data-invert",
	"data-swipe-out",
	"data-swipe-direction",
	"data-expanded",
	"data-testid"
], ng = [
	"aria-label",
	"data-disabled",
	"data-close-button-position"
], rg = /* @__PURE__ */ hr({
	__name: "Toast",
	props: {
		toast: {},
		toasts: {},
		index: {},
		swipeDirections: {},
		expanded: { type: Boolean },
		invert: { type: Boolean },
		heights: {},
		gap: {},
		position: {},
		closeButtonPosition: {},
		visibleToasts: {},
		expandByDefault: { type: Boolean },
		closeButton: { type: Boolean },
		interacting: { type: Boolean },
		style: {},
		cancelButtonStyle: {},
		actionButtonStyle: {},
		duration: {},
		class: {},
		unstyled: { type: Boolean },
		descriptionClass: {},
		loadingIcon: {},
		classes: {},
		icons: {},
		closeButtonAriaLabel: {},
		defaultRichColors: { type: Boolean }
	},
	emits: [
		"update:heights",
		"update:height",
		"removeToast"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, a = /* @__PURE__ */ I(null), c = /* @__PURE__ */ I(null), l = /* @__PURE__ */ I(!1), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(!1), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(0), h = /* @__PURE__ */ I(0), g = /* @__PURE__ */ I(n.toast.duration || n.duration || Kh), _ = /* @__PURE__ */ I(null), v = /* @__PURE__ */ I(null), y = J(() => n.index === 0), b = J(() => n.index + 1 <= n.visibleToasts), x = J(() => n.toast.type), S = J(() => n.toast.dismissible !== !1), C = J(() => n.toast.class || ""), w = J(() => n.descriptionClass || ""), T = J(() => {
			let e = n.toast.position || n.position, t = n.heights.filter((t) => t.position === e).findIndex((e) => e.toastId === n.toast.id);
			return t >= 0 ? t : 0;
		}), E = J(() => {
			let e = n.toast.position || n.position;
			return n.heights.filter((t) => t.position === e).reduce((e, t, n) => n >= T.value ? e : e + t.height, 0);
		}), D = J(() => T.value * n.gap + E.value || 0), O = J(() => n.toast.closeButton ?? n.closeButton), k = J(() => n.toast.duration || n.duration || Kh), A = /* @__PURE__ */ I(0), j = /* @__PURE__ */ I(0), M = /* @__PURE__ */ I(null), N = J(() => n.position.split("-")), ee = J(() => N.value[0]), te = J(() => N.value[1]), ne = J(() => typeof n.toast.title != "string"), re = J(() => typeof n.toast.description != "string"), { isDocumentHidden: ie } = Zh(), ae = J(() => x.value && x.value === "loading");
		Ra(() => {
			l.value = !0, g.value = k.value;
		}), Yn(async () => {
			if (!l.value || !v.value) return;
			await Fn();
			let e = v.value, t = e.style.height;
			e.style.height = "auto";
			let i = e.getBoundingClientRect().height;
			e.style.height = t, h.value = i, r("update:height", {
				toastId: n.toast.id,
				height: i,
				position: n.toast.position || n.position
			});
		});
		function oe() {
			u.value = !0, m.value = D.value, setTimeout(() => {
				r("removeToast", n.toast);
			}, Xh);
		}
		function se() {
			if (ae.value || !S.value) return {};
			oe(), n.toast.onDismiss?.(n.toast);
		}
		function ce(e) {
			e.button !== 2 && !ae.value && S.value && (_.value = /* @__PURE__ */ new Date(), m.value = D.value, e.target.setPointerCapture(e.pointerId), e.target.tagName !== "BUTTON" && (d.value = !0, M.value = {
				x: e.clientX,
				y: e.clientY
			}));
		}
		function le() {
			if (f.value || !S.value) return;
			M.value = null;
			let e = Number(v.value?.style.getPropertyValue("--swipe-amount-x").replace("px", "") || 0), t = Number(v.value?.style.getPropertyValue("--swipe-amount-y").replace("px", "") || 0), r = (/* @__PURE__ */ new Date()).getTime() - (_.value?.getTime() || 0), i = a.value === "x" ? e : t, o = Math.abs(i) / r;
			Math.abs(i) >= Yh || o > .11 ? (m.value = D.value, n.toast.onDismiss?.(n.toast), a.value === "x" ? c.value = e > 0 ? "right" : "left" : c.value = t > 0 ? "down" : "up", oe(), f.value = !0) : (v.value?.style.setProperty("--swipe-amount-x", "0px"), v.value?.style.setProperty("--swipe-amount-y", "0px"), p.value = !1, d.value = !1, a.value = null);
		}
		function ue(e) {
			if (!M.value || !S.value || (window?.getSelection()?.toString()?.length ?? !1)) return;
			let t = e.clientY - M.value.y, r = e.clientX - M.value.x, i = n.swipeDirections ?? $h(n.position);
			!a.value && (Math.abs(r) > 1 || Math.abs(t) > 1) && (a.value = Math.abs(r) > Math.abs(t) ? "x" : "y");
			let o = {
				x: 0,
				y: 0
			}, s = (e) => 1 / (1.5 + Math.abs(e) / 20);
			if (a.value === "y") {
				if (i.includes("top") || i.includes("bottom")) {
					if (i.includes("top") && t < 0 || i.includes("bottom") && t > 0) o.y = t;
					else {
						let e = t * s(t);
						o.y = Math.abs(e) < Math.abs(t) ? e : t;
					}
				}
			} else if (a.value === "x" && (i.includes("left") || i.includes("right"))) {
				if (i.includes("left") && r < 0 || i.includes("right") && r > 0) o.x = r;
				else {
					let e = r * s(r);
					o.x = Math.abs(e) < Math.abs(r) ? e : r;
				}
			}
			(Math.abs(o.x) > 0 || Math.abs(o.y) > 0) && (p.value = !0), v.value?.style.setProperty("--swipe-amount-x", `${o.x}px`), v.value?.style.setProperty("--swipe-amount-y", `${o.y}px`);
		}
		Ra(() => {
			if (l.value = !0, !v.value) return;
			let e = v.value.getBoundingClientRect().height;
			h.value = e;
			let t = [{
				toastId: n.toast.id,
				height: e,
				position: n.toast.position
			}, ...n.heights];
			r("update:heights", t);
		}), Va(() => {
			v.value && r("removeToast", n.toast);
		}), Yn((e) => {
			if (n.toast.promise && x.value === "loading" || n.toast.duration === Infinity || n.toast.type === "loading") return;
			let t;
			n.expanded || n.interacting || ie.value ? (() => {
				if (j.value < A.value) {
					let e = (/* @__PURE__ */ new Date()).getTime() - A.value;
					g.value -= e;
				}
				j.value = (/* @__PURE__ */ new Date()).getTime();
			})() : g.value !== Infinity && (A.value = (/* @__PURE__ */ new Date()).getTime(), t = setTimeout(() => {
				n.toast.onAutoClose?.(n.toast), oe();
			}, g.value)), e(() => {
				clearTimeout(t);
			});
		}), Qn(() => n.toast.delete, (e) => {
			e !== void 0 && e && (oe(), n.toast.onDismiss?.(n.toast));
		}, { deep: !0 });
		function de() {
			d.value = !1, a.value = null, M.value = null;
		}
		return (e, t) => (B(), V("li", {
			tabindex: "0",
			ref_key: "toastRef",
			ref: v,
			class: o(L(Qh)(n.class, C.value, e.classes?.toast, e.toast.classes?.toast, e.classes?.[x.value], e.toast?.classes?.[x.value])),
			"data-sonner-toast": "",
			"data-rich-colors": e.toast.richColors ?? e.defaultRichColors,
			"data-styled": !(e.toast.component || e.toast?.unstyled || e.unstyled),
			"data-mounted": l.value,
			"data-promise": !!e.toast.promise,
			"data-swiped": p.value,
			"data-removed": u.value,
			"data-visible": b.value,
			"data-y-position": ee.value,
			"data-x-position": te.value,
			"data-index": e.index,
			"data-front": y.value,
			"data-swiping": d.value,
			"data-dismissible": S.value,
			"data-type": x.value,
			"data-invert": e.toast.invert || e.invert,
			"data-swipe-out": f.value,
			"data-swipe-direction": c.value,
			"data-expanded": !!(e.expanded || e.expandByDefault && l.value),
			"data-testid": e.toast.testId,
			style: i({
				"--index": e.index,
				"--toasts-before": e.index,
				"--z-index": e.toasts.length - e.index,
				"--offset": `${u.value ? m.value : D.value}px`,
				"--initial-height": e.expandByDefault ? "auto" : `${h.value}px`,
				...e.style,
				...n.toast.style
			}),
			onDragend: de,
			onPointerdown: ce,
			onPointerup: le,
			onPointermove: ue
		}, [O.value && !e.toast.component && x.value !== "loading" ? (B(), V("button", {
			key: 0,
			"aria-label": e.closeButtonAriaLabel || "Close toast",
			"data-disabled": ae.value,
			"data-close-button": "true",
			"data-close-button-position": e.closeButtonPosition,
			class: o(L(Qh)(e.classes?.closeButton, e.toast?.classes?.closeButton)),
			onClick: se
		}, [e.icons?.close ? (B(), H(Ar(e.icons?.close), { key: 0 })) : Nr(e.$slots, "close-icon", { key: 1 })], 10, ng)) : G("v-if", !0), e.toast.component ? (B(), H(Ar(e.toast.component), Vi({ key: 1 }, e.toast.componentProps, {
			onCloseToast: se,
			isPaused: e.$props.expanded || e.$props.interacting || L(ie)
		}), null, 16, ["isPaused"])) : (B(), V(K, { key: 2 }, [
			x.value !== "default" || e.toast.icon || e.toast.promise ? (B(), V("div", {
				key: 0,
				"data-icon": "",
				class: o(L(Qh)(e.classes?.icon, e.toast?.classes?.icon))
			}, [e.toast.icon ? (B(), H(Ar(e.toast.icon), { key: 0 })) : (B(), V(K, { key: 1 }, [x.value === "loading" ? Nr(e.$slots, "loading-icon", { key: 0 }) : x.value === "success" ? Nr(e.$slots, "success-icon", { key: 1 }) : x.value === "error" ? Nr(e.$slots, "error-icon", { key: 2 }) : x.value === "warning" ? Nr(e.$slots, "warning-icon", { key: 3 }) : x.value === "info" ? Nr(e.$slots, "info-icon", { key: 4 }) : G("v-if", !0)], 64))], 2)) : G("v-if", !0),
			U("div", {
				"data-content": "",
				class: o(L(Qh)(e.classes?.content, e.toast?.classes?.content))
			}, [U("div", {
				"data-title": "",
				class: o(L(Qh)(e.classes?.title, e.toast.classes?.title))
			}, [ne.value ? (B(), H(Ar(e.toast.title), s(Vi({ key: 0 }, e.toast.componentProps)), null, 16)) : (B(), V(K, { key: 1 }, [W(F(e.toast.title), 1)], 64))], 2), e.toast.description ? (B(), V("div", {
				key: 0,
				"data-description": "",
				class: o(L(Qh)(e.descriptionClass, w.value, e.classes?.description, e.toast.classes?.description))
			}, [re.value ? (B(), H(Ar(e.toast.description), s(Vi({ key: 0 }, e.toast.componentProps)), null, 16)) : (B(), V(K, { key: 1 }, [W(F(e.toast.description), 1)], 64))], 2)) : G("v-if", !0)], 2),
			e.toast.cancel ? (B(), V("button", {
				key: 1,
				style: i(e.toast.cancelButtonStyle || e.cancelButtonStyle),
				class: o(L(Qh)(e.classes?.cancelButton, e.toast.classes?.cancelButton)),
				"data-button": "",
				"data-cancel": "",
				onClick: t[0] ||= (t) => {
					L(Hh)(e.toast.cancel) && S.value && (e.toast.cancel.onClick?.(t), oe());
				}
			}, F(L(Hh)(e.toast.cancel) ? e.toast.cancel?.label : e.toast.cancel), 7)) : G("v-if", !0),
			e.toast.action ? (B(), V("button", {
				key: 2,
				style: i(e.toast.actionButtonStyle || e.actionButtonStyle),
				class: o(L(Qh)(e.classes?.actionButton, e.toast.classes?.actionButton)),
				"data-button": "",
				"data-action": "",
				onClick: t[1] ||= (t) => {
					L(Hh)(e.toast.action) && (e.toast.action.onClick?.(t), t.defaultPrevented || oe());
				}
			}, F(L(Hh)(e.toast.action) ? e.toast.action?.label : e.toast.action), 7)) : G("v-if", !0)
		], 64))], 46, tg));
	}
}), ig = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, ag = {}, og = {
	xmlns: "http://www.w3.org/2000/svg",
	width: "12",
	height: "12",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stoke-width": "1.5",
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
function sg(e, t) {
	return B(), V("svg", og, t[0] ||= [U("line", {
		x1: "18",
		y1: "6",
		x2: "6",
		y2: "18"
	}, null, -1), U("line", {
		x1: "6",
		y1: "6",
		x2: "18",
		y2: "18"
	}, null, -1)]);
}
var cg = /* @__PURE__ */ ig(ag, [["render", sg]]), lg = ["data-visible"], ug = { class: "sonner-spinner" }, dg = /* @__PURE__ */ hr({
	__name: "Loader",
	props: { visible: { type: Boolean } },
	setup(e) {
		let t = Array(12).fill(0);
		return (e, n) => (B(), V("div", {
			class: "sonner-loading-wrapper",
			"data-visible": e.visible
		}, [U("div", ug, [(B(!0), V(K, null, z(L(t), (e) => (B(), V("div", {
			key: `spinner-bar-${e}`,
			class: "sonner-loading-bar"
		}))), 128))])], 8, lg));
	}
}), fg = {}, pg = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function mg(e, t) {
	return B(), V("svg", pg, t[0] ||= [U("path", {
		"fill-rule": "evenodd",
		d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var hg = /* @__PURE__ */ ig(fg, [["render", mg]]), gg = {}, _g = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function vg(e, t) {
	return B(), V("svg", _g, t[0] ||= [U("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var yg = /* @__PURE__ */ ig(gg, [["render", vg]]), bg = {}, xg = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Sg(e, t) {
	return B(), V("svg", xg, t[0] ||= [U("path", {
		"fill-rule": "evenodd",
		d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Cg = /* @__PURE__ */ ig(bg, [["render", Sg]]), wg = {}, Tg = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Eg(e, t) {
	return B(), V("svg", Tg, t[0] ||= [U("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Dg = /* @__PURE__ */ ig(wg, [["render", Eg]]), Og = ["aria-label"], kg = [
	"data-sonner-theme",
	"dir",
	"data-theme",
	"data-rich-colors",
	"data-y-position",
	"data-x-position"
], Ag = typeof window < "u" && typeof document < "u";
function jg() {
	if (typeof window > "u" || typeof document > "u") return "ltr";
	let e = document.documentElement.getAttribute("dir");
	return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var Mg = /* @__PURE__ */ hr({
	name: "Toaster",
	inheritAttrs: !1,
	__name: "Toaster",
	props: {
		id: {},
		invert: {
			type: Boolean,
			default: !1
		},
		theme: { default: "light" },
		position: { default: "bottom-right" },
		closeButtonPosition: { default: "top-left" },
		hotkey: { default: () => ["altKey", "KeyT"] },
		richColors: {
			type: Boolean,
			default: !1
		},
		expand: {
			type: Boolean,
			default: !1
		},
		duration: {},
		gap: { default: Jh },
		visibleToasts: { default: Uh },
		closeButton: {
			type: Boolean,
			default: !1
		},
		toastOptions: { default: () => ({}) },
		class: { default: "" },
		style: {},
		offset: { default: Wh },
		mobileOffset: { default: Gh },
		dir: { default: "auto" },
		swipeDirections: {},
		icons: {},
		containerAriaLabel: { default: "Notifications" }
	},
	setup(e) {
		let t = e, n = Ir(), r = /* @__PURE__ */ I([]), a = J(() => t.id ? r.value.filter((e) => e.toasterId === t.id) : r.value.filter((e) => !e.toasterId));
		function s(e, t) {
			return a.value.filter((n) => !n.position && t === 0 || n.position === e);
		}
		let c = J(() => {
			let e = a.value.filter((e) => e.position).map((e) => e.position);
			return e.length > 0 ? Array.from(new Set([t.position].concat(e))) : [t.position];
		}), l = J(() => {
			let e = {};
			return c.value.forEach((t) => {
				e[t] = r.value.filter((e) => e.position === t);
			}), e;
		}), u = /* @__PURE__ */ I([]), d = /* @__PURE__ */ I({}), f = /* @__PURE__ */ I(!1);
		Yn(() => {
			c.value.forEach((e) => {
				e in d.value || (d.value[e] = !1);
			});
		});
		let p = /* @__PURE__ */ I(t.theme === "system" ? typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t.theme), m = /* @__PURE__ */ I(null), h = /* @__PURE__ */ I(null), g = /* @__PURE__ */ I(!1), _ = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
		function v(e) {
			r.value.find((t) => t.id === e.id)?.delete || Rh.dismiss(e.id), r.value = r.value.filter(({ id: t }) => t !== e.id), setTimeout(() => {
				r.value.find((t) => t.id === e.id) || (u.value = u.value.filter((t) => t.toastId !== e.id));
			}, 250);
		}
		function y(e) {
			g.value && !e.currentTarget?.contains?.(e.relatedTarget) && (g.value = !1, h.value &&= (h.value.focus({ preventScroll: !0 }), null));
		}
		function b(e) {
			e.target instanceof HTMLElement && e.target.dataset.dismissible === "false" || g.value || (g.value = !0, h.value = e.relatedTarget);
		}
		function x(e) {
			e.target && e.target instanceof HTMLElement && e.target.dataset.dismissible === "false" || (f.value = !0);
		}
		Yn((e) => {
			e(Rh.subscribe((e) => {
				e.dismiss ? requestAnimationFrame(() => {
					r.value = r.value.map((t) => t.id === e.id ? {
						...t,
						delete: !0
					} : t);
				}) : Fn(() => {
					let t = r.value.findIndex((t) => t.id === e.id);
					t === -1 ? r.value = [e, ...r.value] : r.value = [
						...r.value.slice(0, t),
						{
							...r.value[t],
							...e
						},
						...r.value.slice(t + 1)
					];
				});
			}));
		}), Yn((e) => {
			if (typeof window > "u") return;
			if (t.theme !== "system") {
				p.value = t.theme;
				return;
			}
			let n = window.matchMedia("(prefers-color-scheme: dark)"), r = (e) => {
				p.value = e ? "dark" : "light";
			};
			r(n.matches);
			let i = (e) => {
				r(e.matches);
			};
			try {
				n.addEventListener("change", i);
			} catch {
				n.addListener(i);
			}
			e(() => {
				try {
					n.removeEventListener("change", i);
				} catch {
					n.removeListener(i);
				}
			});
		}), Yn(() => {
			m.value && h.value && (h.value.focus({ preventScroll: !0 }), h.value = null, g.value = !1);
		}), Yn(() => {
			r.value.length <= 1 && Object.keys(d.value).forEach((e) => {
				d.value[e] = !1;
			});
		}), Yn((e) => {
			function n(e) {
				let n = t.hotkey.every((t) => e[t] || e.code === t), r = Array.isArray(m.value) ? m.value[0] : m.value;
				n && (c.value.forEach((e) => {
					d.value[e] = !0;
				}), r?.focus());
				let i = document.activeElement === m.value || r?.contains(document.activeElement);
				e.code === "Escape" && i && c.value.forEach((e) => {
					d.value[e] = !1;
				});
			}
			Ag && (document.addEventListener("keydown", n), e(() => {
				document.removeEventListener("keydown", n);
			}));
		});
		function S(e) {
			let t = e.currentTarget, n = t.getAttribute("data-y-position") + "-" + t.getAttribute("data-x-position");
			d.value[n] = !0;
		}
		function C(e) {
			if (!f.value) {
				let t = e.currentTarget, n = t.getAttribute("data-y-position") + "-" + t.getAttribute("data-x-position");
				d.value[n] = !1;
			}
		}
		function w() {
			Object.keys(d.value).forEach((e) => {
				d.value[e] = !1;
			});
		}
		function T() {
			f.value = !1;
		}
		function E(e) {
			u.value = e;
		}
		function D(e) {
			let t = u.value.findIndex((t) => t.toastId === e.toastId);
			if (t !== -1) u.value[t] = e;
			else {
				let t = u.value.findIndex((t) => t.position === e.position);
				t === -1 ? u.value.unshift(e) : u.value.splice(t, 0, e);
			}
		}
		return (e, r) => (B(), V(K, null, [G(" Remove item from normal navigation flow, only available via hotkey "), U("section", {
			"aria-label": `${e.containerAriaLabel} ${L(_)}`,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"aria-atomic": "false"
		}, [(B(!0), V(K, null, z(c.value, (r, a) => (B(), V("ol", Vi({
			key: r,
			ref_for: !0,
			ref_key: "listRef",
			ref: m,
			"data-sonner-toaster": "",
			"data-sonner-theme": p.value,
			class: t.class,
			dir: e.dir === "auto" ? jg() : e.dir,
			tabIndex: -1,
			"data-theme": e.theme,
			"data-rich-colors": e.richColors,
			"data-y-position": r.split("-")[0],
			"data-x-position": r.split("-")[1],
			style: {
				"--front-toast-height": `${u.value[0]?.height || 0}px`,
				"--width": `${L(qh)}px`,
				"--gap": `${e.gap}px`,
				...e.style,
				...L(n).style,
				...L(eg)(e.offset, e.mobileOffset)
			}
		}, { ref_for: !0 }, e.$attrs, {
			onBlur: y,
			onFocus: b,
			onMouseenter: S,
			onMousemove: S,
			onMouseleave: C,
			onDragend: w,
			onPointerdown: x,
			onPointerup: T
		}), [(B(!0), V(K, null, z(s(r, a), (n, a) => (B(), H(rg, {
			key: n.id,
			heights: u.value,
			icons: e.icons,
			index: a,
			toast: n,
			defaultRichColors: e.richColors,
			duration: e.toastOptions?.duration ?? e.duration,
			class: o(e.toastOptions?.class ?? ""),
			descriptionClass: e.toastOptions?.descriptionClass,
			invert: e.invert,
			visibleToasts: e.visibleToasts,
			closeButton: e.toastOptions?.closeButton ?? e.closeButton,
			interacting: f.value,
			position: r,
			closeButtonPosition: e.toastOptions?.closeButtonPosition ?? e.closeButtonPosition,
			style: i(e.toastOptions?.style),
			unstyled: e.toastOptions?.unstyled,
			classes: e.toastOptions?.classes,
			cancelButtonStyle: e.toastOptions?.cancelButtonStyle,
			actionButtonStyle: e.toastOptions?.actionButtonStyle,
			"close-button-aria-label": e.toastOptions?.closeButtonAriaLabel,
			toasts: l.value[r],
			expandByDefault: e.expand,
			gap: e.gap,
			expanded: d.value[r] || !1,
			swipeDirections: t.swipeDirections,
			"onUpdate:heights": E,
			"onUpdate:height": D,
			onRemoveToast: v
		}, {
			"close-icon": Gn(() => [Nr(e.$slots, "close-icon", {}, () => [q(cg)])]),
			"loading-icon": Gn(() => [Nr(e.$slots, "loading-icon", {}, () => [q(dg, { visible: n.type === "loading" }, null, 8, ["visible"])])]),
			"success-icon": Gn(() => [Nr(e.$slots, "success-icon", {}, () => [q(hg)])]),
			"error-icon": Gn(() => [Nr(e.$slots, "error-icon", {}, () => [q(Dg)])]),
			"warning-icon": Gn(() => [Nr(e.$slots, "warning-icon", {}, () => [q(Cg)])]),
			"info-icon": Gn(() => [Nr(e.$slots, "info-icon", {}, () => [q(yg)])]),
			_: 2
		}, 1032, [
			"heights",
			"icons",
			"index",
			"toast",
			"defaultRichColors",
			"duration",
			"class",
			"descriptionClass",
			"invert",
			"visibleToasts",
			"closeButton",
			"interacting",
			"position",
			"closeButtonPosition",
			"style",
			"unstyled",
			"classes",
			"cancelButtonStyle",
			"actionButtonStyle",
			"close-button-aria-label",
			"toasts",
			"expandByDefault",
			"gap",
			"expanded",
			"swipeDirections"
		]))), 128))], 16, kg))), 128))], 8, Og)], 2112));
	}
});
// src/request.js
function Ng() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Pg(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Fg(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function Ig(e) {
	return e?.code === "body_read_error";
}
function Lg(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(Ng());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(Ng());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function Rg(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function zg(e) {
	if (Pg(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function Bg(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function Vg(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = zg, onRetry: s = () => {}, wait: c = Lg } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Ng();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || Pg(e)) throw Ng();
			if (t >= n || !o(e, t)) throw e;
			let u = Bg(t, e, {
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
function Hg(e) {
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
async function Ug(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = Hg(t), a = !1, o = () => {
		a = !0, r.cancel(Ng()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Ng();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || Pg(e) ? Ng() : Fg(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Ng();
		i.end();
	} catch (e) {
		throw a || Pg(e) ? Ng() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function Wg() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(Ng()), r = new AbortController(), e ? r.abort(Ng()) : t.add(r);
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
				n++, r && r.abort(Ng()), r = null;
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
				for (let e of t) e.abort(Ng());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
Y();
var Gg = /* @__PURE__ */ xt({}), Kg = /* @__PURE__ */ xt([]), qg = /* @__PURE__ */ I(""), Jg = /* @__PURE__ */ I(!1), Yg = /* @__PURE__ */ I(!1), Xg = J(() => new Map(Kg.value.map((e) => [e.id, e]))), Zg = (e) => Xg.value.get(e)?.name || e, Qg = (e) => Vh(String(e), { id: "heartqa-notice:" + String(e) }), $g = (e) => Vh.error(e.message || String(e), { id: "heartqa-notice:" + (e.message || String(e)) }), e_ = "guest", t_ = /* @__PURE__ */ xt(null), n_ = /* @__PURE__ */ I(""), r_ = /* @__PURE__ */ xt(null), i_ = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
i_?.addEventListener("message", () => {
	t_.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function a_(e, t = !0) {
	t && i_?.postMessage("changed"), e_ = e?.marker || "guest", t_.value = e?.account || null, n_.value = "", r_.value = null;
}
async function o_() {
	try {
		a_(await Z("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		a_(null, !1);
	}
}
async function s_() {
	await Z("/api/auth/logout", {}), a_(null), location.replace("/#login");
}
var c_ = (e) => document.querySelector(e), l_ = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), u_ = {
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
}, d_ = (e, t = "") => `<span class="tag ${t}">${l_(u_[e] || e)}</span>`, f_ = {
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
function p_(e, t, n = e_, r) {
	e === 401 && n !== "guest" && n === e_ && (a_(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : f_[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = Rg(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function m_(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.reconnect = !0, t.cause = e, t;
}
async function h_(e, t) {
	try {
		return await t(e);
	} catch (t) {
		if (Pg(t)) throw t;
		let n = Eh(e.status, t);
		throw n.network = e.ok, n;
	}
}
async function Z(e, t, n, r = {}, i) {
	let a = {
		headers: {},
		cache: "no-store"
	}, o = e_;
	return a.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : o, t === void 0 ? n && (a.method = n) : (a.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? a.body = t : (a.headers["Content-Type"] = "application/json", a.body = JSON.stringify(t))), r?.signal && (a.signal = r.signal), Ph(a.headers, i), Ih(() => g_(e, a, o, r), { key: i });
}
async function g_(e, t, n, r) {
	let i;
	try {
		i = await fetch(e, t);
	} catch (e) {
		throw Pg(e) ? e : m_(e);
	}
	if (r?.receive && i.ok) {
		let e = Symbol("stream-result"), t, a = !1, o = !1;
		try {
			await Ug(i.body, (s) => {
				if (o = !0, s.data.trim() === "[DONE]") throw a = !0, e;
				let c;
				try {
					c = JSON.parse(s.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (c && typeof c == "object") {
					if (c.type === "result") throw t = c.data, a = !0, e;
					if (c.type === "error") throw p_(c.status || i.status || 500, c.detail, n, c.retry_after);
					if (c.type === "done") throw a = !0, e;
					r.receive(c);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) {
				if (Ig(t)) {
					let e = m_(t.cause ?? t);
					throw e.reconnect = !o, e;
				}
				throw t;
			}
		}
		if (a && t !== void 0) return t;
		let s = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw s.code = "stream_incomplete", s.reconnect = !o, s;
	}
	let a = await h_(i, (e) => e.text()), { kind: o, data: s } = wh(i.status, a);
	if (!i.ok) {
		let e = p_(i.status, s?.detail, n, i.headers?.get?.("Retry-After"));
		throw e.retryable = i.headers?.get?.("X-HeartQA-Retryable") === "true", e.code = i.headers?.get?.("X-HeartQA-Error-Code") || "", e;
	}
	if (i.status === 204 || i.status === 205) return {};
	if (o === "invalid-json") {
		let e = Th(i.status);
		throw e.code = "invalid_response", e;
	}
	return s;
}
async function __(e, t) {
	let n = e_, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw Pg(e) ? e : m_(e);
	}
	if (!r.ok) {
		let e = await h_(r, (e) => e.text()), { data: t } = wh(r.status, e);
		throw p_(r.status, t?.detail || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await h_(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var v_ = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function y_(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var b_ = 0, x_ = null;
async function S_() {
	let e = ++b_;
	x_?.abort();
	let t = new AbortController();
	x_ = t;
	try {
		let n = await Z("/health", void 0, void 0, { signal: t.signal });
		e === b_ && (Gg.value = n);
	} catch (t) {
		if (Pg(t) && e !== b_) return;
		throw t;
	} finally {
		x_ === t && (x_ = null);
	}
}
var C_ = 0, w_ = null, T_ = null;
function E_({ force: e = !1 } = {}) {
	if (!e) {
		if (Yg.value) return Promise.resolve(Kg.value);
		if (T_) return T_;
	}
	let t = ++C_;
	w_?.abort();
	let n = new AbortController();
	w_ = n, Jg.value = !0, qg.value = "";
	let r = (async () => {
		try {
			let e = await Z("/api/wiki", void 0, void 0, { signal: n.signal });
			return t === C_ && (Kg.value = e, Yg.value = !0), Kg.value;
		} catch (e) {
			if (t === C_) {
				if (Pg(e)) return Kg.value;
				Kg.value = [], Yg.value = !1, qg.value = e.message || String(e);
			}
			throw e;
		} finally {
			t === C_ && (Jg.value = !1, w_ === n && (w_ = null), T_ === r && (T_ = null));
		}
	})();
	return T_ = r, r;
}
// \0plugin-vue:export-helper
var D_ = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
// src/Mark.vue
Y();
var O_ = {}, k_ = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function A_(e, t) {
	return B(), V("svg", k_, [...t[0] ||= [Li("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var j_ = /*#__PURE__*/ D_(O_, [["render", A_]]), M_ = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function N_(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function P_(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function F_(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function I_(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function L_(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !N_()) return n;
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
			r = !0, E(), document.removeEventListener("visibilitychange", te), s?.disconnect(), c?.disconnect();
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
	function N(e) {
		if (o = 0, r || u || !l || document.hidden || !i || !O || !k) return;
		let n = x ? Math.min(.05, Math.max(.001, (e - x) / 1e3)) : 1 / 60;
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), F_(h, v ? g : p, v ? _ : m, n);
		try {
			if (!M()) return;
			I_(T, {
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
				beat: P_(b)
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
		o = requestAnimationFrame(N);
	}
	function ee() {
		r || u || !l || document.hidden || o || (o = requestAnimationFrame(N));
	}
	function te() {
		document.hidden ? E() : ee();
	}
	try {
		let t = await navigator.gpu.requestAdapter({ powerPreference: "low-power" });
		if (!t || r) return n;
		if (i = await t.requestDevice(), r) return i.destroy(), n;
		if (i.lost.then(() => D(!0)), O = e.getContext("webgpu"), !O) return D(!1), n;
		j = navigator.gpu.getPreferredCanvasFormat();
		let o = i.createShaderModule({ code: M_ });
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
			l = e.some((e) => e.isIntersecting), l ? ee() : E();
		}, { threshold: .01 }), c.observe(e)), document.addEventListener("visibilitychange", te), ee(), {
			active: !0,
			setPointer(e, t, n) {
				v = !!n, v && (g = Math.max(0, Math.min(1, e)), _ = Math.max(0, Math.min(1, t)));
			},
			setTheme(e) {
				d = !!e;
			},
			setPaused(e) {
				u = !!e, u ? E() : ee();
			},
			destroy() {
				D(!1);
			}
		});
	} catch {
		return D(!1), n;
	}
}
// src/LiquidGlass.vue
Y();
var R_ = /*#__PURE__*/ D_({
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
		let t = e, n = /* @__PURE__ */ I(null), r = /* @__PURE__ */ I(!1), i = /* @__PURE__ */ I(!1), a = null, s = null, c = null, l = null, u = !1;
		function d() {
			return document.documentElement.dataset.theme === "night";
		}
		function f() {
			return document.documentElement.classList.contains("still") || !!c?.matches;
		}
		function p() {
			let e = !t.active || f();
			i.value = f(), a?.setTheme(d()), a?.setPaused(e);
		}
		function m(e) {
			if (!a?.active || !s) return;
			let t = s.getBoundingClientRect();
			if (t.width <= 0 || t.height <= 0) return;
			let n = (e.clientX - t.left) / t.width, r = (e.clientY - t.top) / t.height;
			a.setPointer(n, r, !0);
		}
		function h() {
			a?.setPointer(.5, .5, !1);
		}
		function g() {
			p();
		}
		function _() {
			s?.removeEventListener("pointermove", m), s?.removeEventListener("pointerleave", h), c?.removeEventListener?.("change", g), l?.disconnect(), s = null, c = null, l = null;
		}
		return Qn(() => t.active, () => {
			p();
		}), Ra(async () => {
			let e = n.value;
			if (!e || !N_()) return;
			c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = f();
			let o = !1, v = await L_(e, {
				variant: t.variant,
				dark: d(),
				paused: !t.active || f(),
				onReady() {
					u || (r.value = !0);
				},
				onFallback() {
					o = !0, _(), a = null, u || (r.value = !1);
				}
			});
			u || o || !v.active ? (v.destroy(), _()) : (a = v, s = e.parentElement, s?.addEventListener("pointermove", m, { passive: !0 }), s?.addEventListener("pointerleave", h, { passive: !0 }), c.addEventListener?.("change", g), l = new MutationObserver(() => p()), l.observe(document.documentElement, {
				attributes: !0,
				attributeFilter: ["data-theme", "class"]
			}), p());
		}), Ha(() => {
			u = !0, _(), a?.destroy(), a = null;
		}), (t, a) => (B(), V("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: o(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]);
Y(), Km();
var z_ = {
	__name: "Tip",
	props: {
		text: {
			type: String,
			default: ""
		},
		side: {
			type: String,
			default: "bottom"
		}
	},
	setup(e) {
		return (t, n) => (B(), H(L(Gm), null, {
			default: Gn(() => [q(L(ah), { "as-child": "" }, {
				default: Gn(() => [Nr(t.$slots, "default")]),
				_: 3
			}), q(L(ih), null, {
				default: Gn(() => [q(L(rh), {
					class: "qa-tip",
					side: e.side,
					"side-offset": 7,
					"collision-padding": 8
				}, {
					default: Gn(() => [Nr(t.$slots, "content", {}, () => [W(F(e.text), 1)]), q(L(Im), {
						class: "qa-tip-arrow",
						width: 10,
						height: 5
					})]),
					_: 3
				}, 8, ["side"])]),
				_: 3
			})]),
			_: 3
		}));
	}
};
// src/Login.vue
Y();
var B_ = {
	class: "scene",
	"aria-label": "心知救助短片"
}, V_ = { class: "rescue-logo" }, H_ = {
	key: 2,
	class: "skip"
}, U_ = { class: "scene-copy" }, W_ = { class: "overline" }, G_ = {
	key: 3,
	class: "timeline"
}, K_ = ["disabled"], q_ = {
	key: 0,
	class: "access"
}, J_ = ["aria-label"], Y_ = { class: "login-body" }, X_ = { class: "entry-badge" }, Z_ = {
	class: "auth-seg",
	role: "tablist",
	"aria-label": "认证方式"
}, Q_ = ["aria-selected"], $_ = ["aria-selected"], ev = ["aria-selected"], tv = { for: "user" }, nv = { class: "login-field" }, rv = [
	"maxlength",
	"minlength",
	"placeholder"
], iv = { class: "login-field" }, av = { class: "code-card-info" }, ov = ["disabled"], sv = { class: "code-bar" }, cv = { for: "pwd" }, lv = { class: "login-field" }, uv = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], dv = ["aria-label"], fv = { class: "login-field" }, pv = {
	key: 3,
	class: "issue",
	role: "alert"
}, mv = ["disabled"], hv = {
	class: "guest",
	href: "#ask"
}, gv = {
	key: 0,
	class: "auth-success",
	role: "status"
}, _v = "heartqa.rescue.seen", vv = /*#__PURE__*/ D_({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ I(!t.quiet && !n.matches && !sessionStorage.getItem(_v)), a = /* @__PURE__ */ I(!1), s = /* @__PURE__ */ I(), c = /* @__PURE__ */ I(), l = /* @__PURE__ */ I(0), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I("login"), f = J(() => d.value === "login" ? 0 : d.value === "register" ? 1 : 2), p = /* @__PURE__ */ I(""), m = /* @__PURE__ */ I(""), h = /* @__PURE__ */ I(null), g = /* @__PURE__ */ I(!1), _ = /* @__PURE__ */ I("idle"), v = /* @__PURE__ */ I("通过邮箱获取 6 位验证码"), y = /* @__PURE__ */ I("10 分钟内有效，支持整段粘贴自动填充"), b = /* @__PURE__ */ I(0), x = /* @__PURE__ */ I(!1), S = /* @__PURE__ */ I("登录成功"), C = /* @__PURE__ */ new Map(), w = 0;
		function T() {
			let e = p.value.trim().toLowerCase() + ":" + (d.value === "reset" ? "reset" : "register"), t = C.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return b.value = n, n > 0;
		}
		function E(e) {
			ee.value || (d.value = e, N.value = "", j.value = "", k.value = "", m.value = "", M.value = !1, T() || (_.value = "idle", v.value = "通过邮箱获取 6 位验证码", y.value = "10 分钟内有效，支持整段粘贴自动填充"));
		}
		function D() {
			N.value = "", T() || (_.value = "idle", v.value = "邮箱已更改，请重新获取验证码", y.value = "冷却时间按邮箱独立计算，新邮箱可立即发送");
		}
		async function O() {
			if (g.value || b.value > 0) return;
			let e = p.value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
				_.value = "failed", v.value = "邮箱格式有误", y.value = "请输入有效的电子邮箱地址（如 name@example.com）";
				return;
			}
			g.value = !0, _.value = "idle", v.value = "正在发送验证码…", y.value = "请稍候片刻", N.value = "";
			let t = d.value === "reset" ? "reset" : "register";
			try {
				let n = await Z("/api/auth/email-code", {
					email: e,
					purpose: t
				}), r = Number(n.cooldown_seconds) || 60;
				C.set(e.toLowerCase() + ":" + t, Date.now() + r * 1e3), _.value = "sent", v.value = n.message || `验证码已发送至 ${e}`, y.value = n.preview_code ? `本地教学模式 · 测试验证码：${n.preview_code}（10 分钟内有效，可直接输入或粘贴）` : "10 分钟内有效，没收到请查看垃圾邮件", T(), clearInterval(w), w = setInterval(() => {
					T() || clearInterval(w);
				}, 500), await Fn(), h.value?.$el?.focus();
			} catch (e) {
				_.value = "failed", v.value = "验证码发送失败", y.value = e.message || "请稍后重试";
			} finally {
				g.value = !1;
			}
		}
		let k = /* @__PURE__ */ I(""), A = /* @__PURE__ */ I(""), j = /* @__PURE__ */ I(""), M = /* @__PURE__ */ I(!1), N = /* @__PURE__ */ I(""), ee = /* @__PURE__ */ I(!1), te = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], ne = J(() => te[l.value] || te[0]), re = !1, ie, ae, oe = !1;
		function se() {
			if (oe) return;
			oe = !0;
			let e = new Image();
			e.decoding = "async", e.src = "/ui/rescue.webp";
		}
		function ce() {
			ae &&= (ae.cancel(), null);
		}
		function le(e) {
			let t = c.value, n = s.value;
			if (!t || !n || !r.value) return;
			let i = ((Number.isFinite(n.duration) && n.duration > 0 ? n.duration : 7) || 7) * 1e3, a = Math.max(0, Math.min(i, (n.currentTime || 0) * 1e3));
			typeof t.animate == "function" ? (ae ? ae.effect?.getTiming().duration !== i && ae.effect.updateTiming({ duration: i }) : ae = t.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
				duration: i,
				easing: "linear",
				fill: "forwards"
			}), ae.playbackRate = n.playbackRate || 1, ae.currentTime = a, e && !n.paused && !n.ended ? ae.play() : ae.pause()) : t.style.transform = `scaleX(${a / i})`;
		}
		function ue() {
			le(!0), se();
		}
		function de() {
			ae?.pause();
		}
		function fe(e) {
			let t = e.target, n = t.currentTime / (t.duration || 7), r = n < .41 ? 0 : n < .8 ? 1 : 2;
			r !== l.value && (l.value = r), !ae && c.value && le(!t.paused && !t.ended);
		}
		function pe(e = !1) {
			r.value && (clearTimeout(ie), ce(), sessionStorage.setItem(_v, "1"), u.value = e, a.value = !e && !t.quiet && !n.matches, r.value = !1, s.value?.pause());
		}
		function me() {
			if (!r.value || !s.value) return;
			let e = s.value;
			ce(), ie = setTimeout(() => pe(!0), 11e3), e.play().catch(() => {
				s.value === e && pe(!0);
			});
		}
		async function P() {
			M.value = !1, l.value = 0, a.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Fn(), me();
		}
		function he(e) {
			e.key === "Escape" && r.value && pe();
		}
		function ge(e) {
			e.matches && pe();
		}
		Ra(() => {
			window.addEventListener("keydown", he), n.addEventListener("change", ge), me();
		}), Ha(() => {
			re = !0, clearTimeout(ie), ce(), clearInterval(w), window.removeEventListener("keydown", he), n.removeEventListener("change", ge);
		});
		async function _e() {
			if (ee.value || r.value) return;
			if (N.value = "", M.value = !1, d.value !== "reset" && !A.value.trim()) {
				N.value = "请输入用户名";
				return;
			}
			if (d.value !== "login") {
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.value.trim())) {
					N.value = "请输入有效的绑定邮箱";
					return;
				}
				if (m.value.length !== 6) {
					N.value = "请输入完整的 6 位邮箱验证码";
					return;
				}
				if (j.value !== k.value) {
					N.value = "两次输入的密码不一致";
					return;
				}
			}
			let e = location.hash;
			ee.value = !0;
			try {
				if (d.value === "reset") {
					if (await Z("/api/auth/reset-password", {
						email: p.value.trim(),
						email_code: m.value,
						new_password: j.value
					}), re) return;
					S.value = "密码已重置，请使用新密码登录", x.value = !0, setTimeout(() => {
						re || (x.value = !1, E("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = d.value === "register" ? {
					username: A.value.trim(),
					password: j.value,
					email: p.value.trim(),
					email_code: m.value
				} : {
					username: A.value.trim(),
					password: j.value
				}, i = await Z("/api/auth/" + (d.value === "register" ? "register" : "login") + "?web=true", r);
				if (re || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				j.value = "", a_(i), S.value = d.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", x.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					re || location.replace(a);
				}, t.quiet || n.matches ? 350 : 950);
			} catch (e) {
				N.value = e.status === 401 ? "用户名/邮箱或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				ee.value = !1;
			}
		}
		return (t, n) => (B(), V("div", { class: o(["entrance", {
			playing: r.value,
			transitioned: a.value
		}]) }, [U("section", B_, [
			r.value ? (B(), V("video", {
				key: 0,
				ref_key: "film",
				ref: s,
				muted: "",
				playsinline: "",
				preload: "auto",
				disablepictureinpicture: "",
				"aria-label": "救护车穿过夜晚的街道，抵达亮着灯的医院",
				src: "/ui/rescue.webm",
				onLoadedmetadata: n[0] ||= (e) => le(!1),
				onPlaying: ue,
				onWaiting: de,
				onPause: de,
				onRatechange: n[1] ||= (e) => le(!0),
				onTimeupdate: fe,
				onEnded: n[2] ||= (e) => pe(),
				onError: n[3] ||= (e) => pe(!0)
			}, null, 544)) : (B(), V(K, { key: 1 }, [n[20] ||= U("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), q(R_, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			U("div", V_, [
				q(j_),
				n[21] ||= W("心知 ", -1),
				n[22] ||= U("span", null, "HeartQA", -1)
			]),
			r.value ? (B(), V("div", H_, [U("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => pe()
			}, "访客进入"), U("button", { onClick: n[5] ||= (e) => pe() }, [n[23] ||= W("跳过短片 ", -1), q(L(Fl), { size: 16 })])])) : G("", !0),
			U("div", U_, [U("div", W_, [q(L(Lc), { size: 21 }), W(F(r.value ? "急救途中" : "心电科普工作台"), 1)]), (B(), V("div", {
				class: "headline",
				key: r.value ? l.value : "end"
			}, F(r.value ? ne.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (B(), V("div", G_, [U("span", {
				ref_key: "timelineBar",
				ref: c
			}, null, 512)])) : u.value ? G("", !0) : (B(), V("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: P,
				disabled: ee.value
			}, [
				q(L($c), { size: 21 }),
				n[24] ||= W(" 重播短片 ", -1),
				n[25] ||= U("small", null, "00:07", -1)
			], 8, K_))
		]), r.value ? G("", !0) : (B(), V("main", q_, [
			q(z_, { text: e.dark ? "浅色模式" : "深色模式" }, {
				default: Gn(() => [U("button", {
					class: "plain theme",
					onClick: n[6] ||= (e) => t.$emit("theme"),
					"aria-label": e.dark ? "浅色模式" : "深色模式"
				}, [(B(), H(Ar(e.dark ? L(zl) : L(bl)), { size: 20 }))], 8, J_)]),
				_: 1
			}, 8, ["text"]),
			U("div", Y_, [
				U("div", X_, [q(L(Nl), { size: 17 }), n[26] ||= W("心知学习空间", -1)]),
				U("div", Z_, [
					U("div", {
						class: "auth-seg-thumb",
						style: i({ transform: "translateX(" + f.value * 100 + "%)" })
					}, null, 4),
					U("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "login",
						class: o({ on: d.value === "login" }),
						onClick: n[7] ||= (e) => E("login")
					}, "登录", 10, Q_),
					U("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "register",
						class: o({ on: d.value === "register" }),
						onClick: n[8] ||= (e) => E("register")
					}, "邮箱注册", 10, $_),
					U("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "reset",
						class: o({ on: d.value === "reset" }),
						onClick: n[9] ||= (e) => E("reset")
					}, "找回密码", 10, ev)
				]),
				U("h1", null, F(d.value === "register" ? "创建学习账号" : d.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
				U("p", null, F(d.value === "register" ? "绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。" : d.value === "reset" ? "输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。" : "使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。"), 1),
				U("form", {
					id: "login",
					onSubmit: xc(_e, ["prevent"])
				}, [
					d.value === "reset" ? G("", !0) : (B(), V(K, { key: 0 }, [U("label", tv, F(d.value === "login" ? "用户名或邮箱" : "用户名"), 1), U("div", nv, [q(L(Ul), { size: 19 }), R(U("input", {
						id: "user",
						"onUpdate:modelValue": n[10] ||= (e) => A.value = e,
						required: "",
						maxlength: d.value === "register" ? 32 : 160,
						minlength: d.value === "register" ? 2 : 1,
						autocomplete: "username",
						placeholder: d.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
						onInput: n[11] ||= (e) => N.value = ""
					}, null, 40, rv), [[mc, A.value]])])], 64)),
					d.value === "login" ? G("", !0) : (B(), V(K, { key: 1 }, [
						n[27] ||= U("label", { for: "email" }, "绑定邮箱", -1),
						U("div", iv, [q(L(vl), { size: 19 }), R(U("input", {
							id: "email",
							"onUpdate:modelValue": n[12] ||= (e) => p.value = e,
							type: "email",
							required: "",
							maxlength: "160",
							autocomplete: "email",
							placeholder: "name@example.com",
							onInput: D
						}, null, 544), [[mc, p.value]])]),
						n[28] ||= U("label", { for: "email-otp" }, "邮箱验证码", -1),
						U("div", {
							class: o(["code-card", _.value]),
							role: "status",
							"aria-live": "polite"
						}, [
							U("div", av, [U("strong", null, F(v.value), 1), U("span", null, F(y.value), 1)]),
							U("button", {
								type: "button",
								class: "code-send-btn",
								disabled: g.value || b.value > 0,
								onClick: O
							}, F(g.value ? "发送中…" : b.value > 0 ? b.value + "s 后重发" : "发送验证码"), 9, ov),
							U("div", sv, [U("i", { style: i({ width: b.value / 60 * 100 + "%" }) }, null, 4)])
						], 2),
						q(L(vh), {
							ref_key: "otpInput",
							ref: h,
							id: "email-otp",
							modelValue: m.value,
							"onUpdate:modelValue": n[13] ||= (e) => m.value = e,
							maxlength: 6,
							pattern: L(yh),
							"aria-label": "6 位邮箱验证码",
							"container-class": "otp-grid",
							onInput: n[14] ||= (e) => N.value = ""
						}, {
							default: Gn(({ slots: e }) => [(B(!0), V(K, null, z(e, (e, t) => (B(), V("div", {
								key: t,
								class: o(["otp-box", {
									filled: !!e.char,
									active: e.isActive
								}])
							}, F(e.char || ""), 3))), 128))]),
							_: 1
						}, 8, ["modelValue", "pattern"])
					], 64)),
					U("label", cv, F(d.value === "reset" ? "新密码" : "密码"), 1),
					U("div", lv, [
						q(L(hl), { size: 19 }),
						R(U("input", {
							id: "pwd",
							"onUpdate:modelValue": n[15] ||= (e) => j.value = e,
							required: "",
							maxlength: "256",
							type: M.value ? "text" : "password",
							autocomplete: d.value === "login" ? "current-password" : "new-password",
							minlength: d.value === "login" ? 1 : 12,
							placeholder: d.value === "login" ? "请输入密码" : "至少 12 个字符",
							onInput: n[16] ||= (e) => N.value = ""
						}, null, 40, uv), [[vc, j.value]]),
						U("button", {
							type: "button",
							class: "plain",
							"aria-label": M.value ? "隐藏密码" : "显示密码",
							onClick: n[17] ||= (e) => M.value = !M.value
						}, [(B(), H(Ar(M.value ? L(al) : L(ol)), { size: 19 }))], 8, dv)
					]),
					d.value === "login" ? G("", !0) : (B(), V(K, { key: 2 }, [n[29] ||= U("label", { for: "confirm-pwd" }, "确认密码", -1), U("div", fv, [q(L(hl), { size: 19 }), R(U("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[18] ||= (e) => k.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[19] ||= (e) => N.value = ""
					}, null, 544), [[mc, k.value]])])], 64)),
					N.value ? (B(), V("div", pv, F(N.value), 1)) : G("", !0),
					U("button", {
						class: "enter",
						type: "submit",
						disabled: ee.value
					}, [W(F(ee.value ? "请稍候…" : d.value === "register" ? "验证邮箱并注册" : d.value === "reset" ? "重置密码" : "登录") + " ", 1), q(L(zc), { size: 19 })], 8, mv)
				], 32),
				n[32] ||= U("div", { class: "divider" }, "仅浏览学习内容", -1),
				U("a", hv, [n[30] ||= W("以访客身份进入问答 ", -1), q(L(zc), { size: 17 })]),
				x.value ? (B(), V("div", gv, [n[31] ||= U("svg", {
					class: "ok-mark",
					width: "58",
					height: "58",
					viewBox: "0 0 64 64",
					fill: "none"
				}, [U("circle", {
					cx: "32",
					cy: "32",
					r: "26",
					stroke: "#16a34a",
					"stroke-width": "3.5"
				}), U("path", {
					d: "M21 33 L29 41 L44 25",
					stroke: "#16a34a",
					"stroke-width": "3.8",
					"stroke-linecap": "round",
					"stroke-linejoin": "round"
				})], -1), U("strong", null, F(S.value), 1)])) : G("", !0)
			]),
			n[33] ||= U("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-58a877dc"]]), yv = 4, bv = [];
function xv(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	bv.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), bv.length > 8 && bv.shift();
}
function Sv(e) {
	for (let t = bv.length - 1; t >= 0; t--) bv[t].age += e, bv[t].age > 3.5 && bv.splice(t, 1);
	return bv;
}
function Cv(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var wv = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", Tv = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", Ev = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function Dv(e, t = {}) {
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
		u || (o += n, Sv(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: wv }), u = await t.createRenderPipelineAsync({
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
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = Cv(n.mode), f[7] = n.bpm;
						let s = Math.max(0, bv.length - yv);
						for (let e = 0; e < yv; e++) {
							let t = 8 + e * 4, n = bv[s + e];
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
		t(_.VERTEX_SHADER, Tv), t(_.FRAGMENT_SHADER, Ev), _.linkProgram(a), _.useProgram(a);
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
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, Cv(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, bv.length - yv);
			for (let e = 0; e < yv; e++) {
				let n = bv[t + e];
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
// src/webgpu/LiquidCanvas.vue
Y();
var Ov = /*#__PURE__*/ D_({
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
		let n = e, r = t, i = /* @__PURE__ */ I(null), a = null, o = !1;
		return Qn(() => [
			n.dark,
			n.quiet,
			n.mode
		], ([e, t, n]) => {
			a?.setOptions({
				dark: e,
				quiet: t,
				mode: n
			});
		}), Ra(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await Dv(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Ha(() => {
			o = !0, a?.destroy(), a = null;
		}), (e, t) => (B(), V("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-d5d14c9f"]]);
String.raw;
var kv = String.raw, Av = (() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), jv = typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), Mv = typeof matchMedia < "u" ? matchMedia("(prefers-reduced-motion: reduce)") : null, Nv = "--_number-flow-d-opacity", Pv = "--_number-flow-d-width", Fv = "--_number-flow-dx", Iv = "--_number-flow-d", Lv = (() => {
	try {
		return CSS.registerProperty({
			name: Nv,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: Fv,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: Pv,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: Iv,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})(), Rv = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", zv = `calc(${Rv} * 2)`, Bv = "var(--number-flow-mask-width, 0.5em)", Vv = `calc(${Bv} / var(--scale-x))`, Hv = "#000 0, transparent 71%", Uv = kv`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${Pv}) / var(--width));transform:translateX(var(${Fv})) scaleX(var(--scale-x));margin:0 calc(-1 * ${Bv});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${Vv},#000 calc(100% - ${Vv}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${zv},#000 calc(100% - ${zv}),transparent 100% ),radial-gradient(at bottom right,${Hv}),radial-gradient(at bottom left,${Hv}),radial-gradient(at top left,${Hv}),radial-gradient(at top right,${Hv});-webkit-mask-size:100% calc(100% - ${zv} * 2),calc(100% - ${Vv} * 2) 100%,${Vv} ${zv},${Vv} ${zv},${Vv} ${zv},${Vv} ${zv};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${Rv} ${Bv};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${Fv})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${Iv})}.digit__num,.number .section::after{padding:${Rv} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${Nv}))}`, Wv = typeof HTMLElement < "u" ? HTMLElement : class {};
kv`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${Rv} 0}.symbol{white-space:pre}`;
var Gv = (e, t, n) => {
	let r = document.createElement(e), [i, a] = Array.isArray(t) ? [void 0, t] : [t, n];
	return i && Object.assign(r, i), a?.forEach((e) => r.appendChild(e)), r;
}, Kv = (e, t) => t === "left" ? e.offsetLeft : ((e.offsetParent instanceof HTMLElement ? e.offsetParent : null)?.offsetWidth ?? 0) - e.offsetWidth - e.offsetLeft, qv = (e) => e.offsetWidth > 0 && e.offsetHeight > 0, Jv = (e, t) => {
	typeof HTMLElement < "u" && typeof customElements < "u" && !customElements.get(e) && customElements.define(e, t);
};
function Yv(e, t, { reverse: n = !1 } = {}) {
	let r = e.length;
	for (let i = n ? r - 1 : 0; n ? i >= 0 : i < r; n ? i-- : i++) t(e[i], i);
}
function Xv(e, t, n, r) {
	let i = t.formatToParts(e);
	n && i.unshift({
		type: "prefix",
		value: n
	}), r && i.push({
		type: "suffix",
		value: r
	});
	let a = [], o = [], s = [], c = [], l = {}, u = (e) => `${e}:${l[e] = (l[e] ?? -1) + 1}`, d = "", f = !1, p = !1;
	for (let e of i) {
		d += e.value;
		let t = e.type === "minusSign" || e.type === "plusSign" ? "sign" : e.type;
		t === "integer" ? (f = !0, o.push(...e.value.split("").map((e) => ({
			type: t,
			value: parseInt(e)
		})))) : t === "group" ? o.push({
			type: t,
			value: e.value
		}) : t === "decimal" ? (p = !0, s.push({
			type: t,
			value: e.value,
			key: u(t)
		})) : t === "fraction" ? s.push(...e.value.split("").map((e) => ({
			type: t,
			value: parseInt(e),
			key: u(t),
			pos: -1 - l[t]
		}))) : (f || p ? c : a).push({
			type: t,
			value: e.value,
			key: u(t)
		});
	}
	let m = [];
	for (let e = o.length - 1; e >= 0; e--) {
		let t = o[e];
		m.unshift(t.type === "integer" ? {
			...t,
			key: u(t.type),
			pos: l[t.type]
		} : {
			...t,
			key: u(t.type)
		});
	}
	return {
		pre: a,
		integer: m,
		fraction: s,
		post: c,
		valueAsString: d,
		value: typeof e == "string" ? parseFloat(e) : e
	};
}
var Zv = jv && Av && Lv, Qv = class extends Wv {
	constructor() {
		super(), this.created = !1, this.batched = !1, this._preUpdated = !1;
		let { animated: e, ...t } = this.constructor.defaultProps;
		this._animated = this.computedAnimated = e, Object.assign(this, t);
	}
	get animated() {
		return this._animated;
	}
	set animated(e) {
		var t;
		this.animated !== e && (this._animated = e, (t = this.shadowRoot) == null || t.getAnimations().forEach((e) => e.finish()));
	}
	set data(e) {
		var t, n;
		if (e == null || e === this._data) return;
		let { pre: r, integer: i, fraction: a, post: o, value: s } = e;
		if (this.created) {
			let c = this._data;
			this._data = e, this.computedTrend = typeof this.trend == "function" ? this.trend(c.value, s) : this.trend, this.computedAnimated = Zv && this._animated && (!this.respectMotionPreference || !((t = Mv) != null && t.matches)) && qv(this) && this.ownerDocument.visibilityState === "visible", (n = this.plugins) == null || n.forEach((t) => t.onUpdate?.call(t, e, c, this)), this.batched || this.willUpdate(), this._pre.update(r), this._num.update({
				integer: i,
				fraction: a
			}), this._post.update(o), this.batched || this.didUpdate();
		} else {
			this._data = e, this.attachShadow({ mode: "open" });
			try {
				this._internals ??= this.attachInternals(), this._internals.role = "img";
			} catch {}
			let t = document.createElement("style");
			this.nonce && (t.nonce = this.nonce), t.textContent = Uv, this.shadowRoot.appendChild(t), this._pre = new ny(this, r, {
				justify: "right",
				part: "left"
			}), this.shadowRoot.appendChild(this._pre.el), this._num = new $v(this, i, a), this.shadowRoot.appendChild(this._num.el), this._post = new ny(this, o, {
				justify: "left",
				part: "right"
			}), this.shadowRoot.appendChild(this._post.el), this.created = !0;
		}
		try {
			this._internals.ariaLabel = e.valueAsString;
		} catch {}
	}
	willUpdate() {
		var e;
		this._preUpdated = Zv && this._animated && (!this.respectMotionPreference || !((e = Mv) != null && e.matches)) && this.ownerDocument.visibilityState === "visible", this._preUpdated && (this._pre.willUpdate(), this._num.willUpdate(), this._post.willUpdate());
	}
	didUpdate() {
		if (!this.computedAnimated || !this._preUpdated) return;
		this._abortAnimationsFinish ? this._abortAnimationsFinish.abort() : this.dispatchEvent(new Event("animationsstart")), this._pre.didUpdate(), this._num.didUpdate(), this._post.didUpdate();
		let e = new AbortController();
		Promise.all(this.shadowRoot.getAnimations().map((e) => e.finished)).then(() => {
			e.signal.aborted || (this.dispatchEvent(new Event("animationsfinish")), this._abortAnimationsFinish = void 0);
		}), this._abortAnimationsFinish = e;
	}
};
Qv.defaultProps = {
	transformTiming: {
		duration: 900,
		easing: "linear(0,.005,.019,.039,.066,.096,.129,.165,.202,.24,.278,.316,.354,.39,.426,.461,.494,.526,.557,.586,.614,.64,.665,.689,.711,.731,.751,.769,.786,.802,.817,.831,.844,.856,.867,.877,.887,.896,.904,.912,.919,.925,.931,.937,.942,.947,.951,.955,.959,.962,.965,.968,.971,.973,.976,.978,.98,.981,.983,.984,.986,.987,.988,.989,.99,.991,.992,.992,.993,.994,.994,.995,.995,.996,.996,.9963,.9967,.9969,.9972,.9975,.9977,.9979,.9981,.9982,.9984,.9985,.9987,.9988,.9989,1)"
	},
	spinTiming: void 0,
	opacityTiming: {
		duration: 450,
		easing: "ease-out"
	},
	animated: !0,
	trend: (e, t) => Math.sign(t - e),
	respectMotionPreference: !0,
	plugins: void 0,
	digits: void 0
};
var $v = class {
	constructor(e, t, n, { className: r, ...i } = {}) {
		this.flow = e, this._integer = new ty(e, t, {
			justify: "right",
			part: "integer"
		}), this._fraction = new ty(e, n, {
			justify: "left",
			part: "fraction"
		}), this._inner = Gv("span", { className: "number__inner" }, [this._integer.el, this._fraction.el]), this.el = Gv("span", {
			...i,
			part: "number",
			className: `number ${r ?? ""}`
		}, [this._inner]);
	}
	willUpdate() {
		this._prevWidth = this.el.offsetWidth, this._prevLeft = this.el.getBoundingClientRect().left, this._integer.willUpdate(), this._fraction.willUpdate();
	}
	update({ integer: e, fraction: t }) {
		this._integer.update(e), this._fraction.update(t);
	}
	didUpdate() {
		let e = this.el.getBoundingClientRect();
		this._integer.didUpdate(), this._fraction.didUpdate();
		let t = this._prevLeft - e.left, n = this.el.offsetWidth, r = this._prevWidth - n;
		this.el.style.setProperty("--width", String(n)), this.el.animate({
			[Fv]: [`${t}px`, "0px"],
			[Pv]: [r, 0]
		}, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, ey = class {
	constructor(e, t, { justify: n, className: r, ...i }, a) {
		this.flow = e, this.children = /* @__PURE__ */ new Map(), this.onCharRemove = (e) => () => {
			this.children.delete(e);
		}, this.justify = n;
		let o = t.map((e) => this.addChar(e).el);
		this.el = Gv("span", {
			...i,
			className: `section section--justify-${n} ${r ?? ""}`
		}, a ? a(o) : o);
	}
	addChar(e, { startDigitsAtZero: t = !1, ...n } = {}) {
		let r = e.type === "integer" || e.type === "fraction" ? new ay(this, e.type, t ? 0 : e.value, e.pos, {
			...n,
			onRemove: this.onCharRemove(e.key)
		}) : new oy(this, e.type, e.value, {
			...n,
			onRemove: this.onCharRemove(e.key)
		});
		return this.children.set(e.key, r), r;
	}
	unpop(e) {
		e.el.removeAttribute("inert"), e.el.style.top = "", e.el.style[this.justify] = "";
	}
	pop(e) {
		e.forEach((e) => {
			e.el.style.top = `${e.el.offsetTop}px`, e.el.style[this.justify] = `${Kv(e.el, this.justify)}px`;
		}), e.forEach((e) => {
			e.el.setAttribute("inert", ""), e.present = !1;
		});
	}
	addNewAndUpdateExisting(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = this.justify === "left", i = r ? "prepend" : "append";
		if (Yv(e, (e) => {
			let r;
			this.children.has(e.key) ? (r = this.children.get(e.key), n.set(e, r), this.unpop(r), r.present = !0) : (r = this.addChar(e, {
				startDigitsAtZero: !0,
				animateIn: !0
			}), t.set(e, r)), this.el[i](r.el);
		}, { reverse: r }), this.flow.computedAnimated) {
			let e = this.el.getBoundingClientRect();
			t.forEach((t) => {
				t.willUpdate(e);
			});
		}
		t.forEach((e, t) => {
			e.update(t.value);
		}), n.forEach((e, t) => {
			e.update(t.value);
		});
	}
	willUpdate() {
		let e = this.el.getBoundingClientRect();
		this._prevOffset = e[this.justify], this.children.forEach((t) => t.willUpdate(e));
	}
	didUpdate() {
		let e = this.el.getBoundingClientRect();
		this.children.forEach((t) => t.didUpdate(e));
		let t = e[this.justify], n = this._prevOffset - t;
		n && this.children.size && this.el.animate({ transform: [`translateX(${n}px)`, "none"] }, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, ty = class extends ey {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n), this.unpop(n);
		}), this.addNewAndUpdateExisting(e), t.forEach((e) => {
			e instanceof ay && e.update(0);
		}), this.pop(t);
	}
}, ny = class extends ey {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n);
		}), this.pop(t), this.addNewAndUpdateExisting(e);
	}
}, ry = class {
	constructor(e, t, { onRemove: n, animateIn: r = !1 } = {}) {
		this.flow = e, this.el = t, this._present = !0, this._remove = () => {
			var e;
			this.el.remove(), (e = this._onRemove) == null || e.call(this);
		}, this.el.classList.add("animate-presence"), this.flow.computedAnimated && r && this.el.animate({ "--_number-flow-d-opacity": [-.9999, 0] }, {
			...this.flow.opacityTiming,
			composite: "accumulate"
		}), this._onRemove = n;
	}
	get present() {
		return this._present;
	}
	set present(e) {
		if (this._present !== e) {
			if (this._present = e, e ? this.el.removeAttribute("inert") : this.el.setAttribute("inert", ""), !this.flow.computedAnimated) {
				e || this._remove();
				return;
			}
			this.el.style.setProperty("--_number-flow-d-opacity", e ? "0" : "-.999"), this.el.animate({ [Nv]: e ? [-.9999, 0] : [.999, 0] }, {
				...this.flow.opacityTiming,
				composite: "accumulate"
			}), e ? this.flow.removeEventListener("animationsfinish", this._remove) : this.flow.addEventListener("animationsfinish", this._remove, { once: !0 });
		}
	}
}, iy = class extends ry {
	constructor(e, t, n, r) {
		super(e.flow, n, r), this.section = e, this.value = t, this.el = n;
	}
}, ay = class extends iy {
	constructor(e, t, n, r, i) {
		let a = (e.flow.digits?.[r]?.max ?? 9) + 1, o = Array.from({ length: a }).map((e, t) => {
			let r = Gv("span", { className: "digit__num" }, [document.createTextNode(String(t))]);
			return t !== n && r.setAttribute("inert", ""), r.style.setProperty("--n", String(t)), r;
		}), s = Gv("span", {
			part: `digit ${t}-digit`,
			className: "digit"
		}, o);
		s.style.setProperty("--current", String(n)), s.style.setProperty("--length", String(a)), super(e, n, s, i), this.pos = r, this._onAnimationsFinish = () => {
			this.el.classList.remove("is-spinning");
		}, this._numbers = o, this.length = a;
	}
	willUpdate(e) {
		let t = this.el.getBoundingClientRect();
		this._prevValue = this.value;
		let n = t[this.section.justify] - e[this.section.justify], r = t.width / 2;
		this._prevCenter = this.section.justify === "left" ? n + r : n - r;
	}
	update(e) {
		this.el.style.setProperty("--current", String(e)), this._numbers.forEach((t, n) => n === e ? t.removeAttribute("inert") : t.setAttribute("inert", "")), this.value = e;
	}
	didUpdate(e) {
		let t = this.el.getBoundingClientRect(), n = t[this.section.justify] - e[this.section.justify], r = t.width / 2, i = this.section.justify === "left" ? n + r : n - r, a = this._prevCenter - i;
		a && this.el.animate({ transform: [`translateX(${a}px)`, "none"] }, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
		let o = this.getDelta();
		o && (this.el.classList.add("is-spinning"), this.el.animate({ "--_number-flow-d": [-o, 0] }, {
			...this.flow.spinTiming ?? this.flow.transformTiming,
			composite: "accumulate"
		}), this.flow.addEventListener("animationsfinish", this._onAnimationsFinish, { once: !0 }));
	}
	getDelta() {
		if (this.flow.plugins) for (let e of this.flow.plugins) {
			let t = e.getDelta?.call(e, this.value, this._prevValue, this);
			if (t != null) return t;
		}
		let e = this.value - this._prevValue, t = this.flow.computedTrend || Math.sign(e);
		return t < 0 && this.value > this._prevValue ? this.value - this.length - this._prevValue : t > 0 && this.value < this._prevValue ? this.length - this._prevValue + this.value : e;
	}
}, oy = class extends iy {
	constructor(e, t, n, r) {
		let i = Gv("span", {
			className: "symbol__value",
			textContent: n
		});
		super(e, n, Gv("span", {
			part: `symbol ${t}`,
			className: "symbol"
		}, [i]), r), this.type = t, this._children = /* @__PURE__ */ new Map(), this._onChildRemove = (e) => () => {
			this._children.delete(e);
		}, this._children.set(n, new ry(this.flow, i, { onRemove: this._onChildRemove(n) }));
	}
	willUpdate(e) {
		if (this.type === "decimal") return;
		let t = this.el.getBoundingClientRect();
		this._prevOffset = t[this.section.justify] - e[this.section.justify];
	}
	update(e) {
		if (this.value !== e) {
			let t = this._children.get(this.value);
			t && (t.present = !1);
			let n = this._children.get(e);
			if (n) n.present = !0;
			else {
				let t = Gv("span", {
					className: "symbol__value",
					textContent: e
				});
				this.el.appendChild(t), this._children.set(e, new ry(this.flow, t, {
					animateIn: !0,
					onRemove: this._onChildRemove(e)
				}));
			}
		}
		this.value = e;
	}
	didUpdate(e) {
		if (this.type === "decimal") return;
		let t = this.el.getBoundingClientRect()[this.section.justify] - e[this.section.justify], n = this._prevOffset - t;
		n && this.el.animate({ transform: [`translateX(${n}px)`, "none"] }, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
};
// node_modules/@number-flow/vue/dist/index.js
Y();
var sy = String.raw;
(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)");
var cy = "--_number-flow-d-opacity", ly = "--_number-flow-d-width", uy = "--_number-flow-dx", dy = "--_number-flow-d";
(() => {
	try {
		return CSS.registerProperty({
			name: cy,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: uy,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: ly,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: dy,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})();
var fy = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", py = `calc(${fy} * 2)`, my = "var(--number-flow-mask-width, 0.5em)", hy = `calc(${my} / var(--scale-x))`, gy = "#000 0, transparent 71%", _y = sy`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${ly}) / var(--width));transform:translateX(var(${uy})) scaleX(var(--scale-x));margin:0 calc(-1 * ${my});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${hy},#000 calc(100% - ${hy}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${py},#000 calc(100% - ${py}),transparent 100% ),radial-gradient(at bottom right,${gy}),radial-gradient(at bottom left,${gy}),radial-gradient(at top left,${gy}),radial-gradient(at top right,${gy});-webkit-mask-size:100% calc(100% - ${py} * 2),calc(100% - ${hy} * 2) 100%,${hy} ${py},${hy} ${py},${hy} ${py},${hy} ${py};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${fy} ${my};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${uy})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${dy})}.digit__num,.number .section::after{padding:${fy} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${cy}))}`, vy = sy`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${fy} 0}.symbol{white-space:pre}`, yy = (e = "") => sy`:where(number-flow${e}){line-height:1}number-flow${e} > span{font-kerning:none;display:inline-block;padding:${py} 0}`, by = (e) => [
	vy,
	yy(e),
	_y
], xy = Symbol(), Sy = [
	"batched",
	"trend",
	"plugins",
	"animated",
	"transformTiming",
	"spinTiming",
	"opacityTiming",
	"respectMotionPreference",
	"nonce",
	"data-will-change",
	"digits",
	"innerHTML",
	"data"
], Cy = /* @__PURE__ */ hr({
	inheritAttrs: !1,
	__name: "index",
	props: {
		transformTiming: { default: () => Qv.defaultProps.transformTiming },
		spinTiming: { default: () => Qv.defaultProps.spinTiming },
		opacityTiming: { default: () => Qv.defaultProps.opacityTiming },
		animated: {
			type: Boolean,
			default: () => Qv.defaultProps.animated
		},
		respectMotionPreference: {
			type: Boolean,
			default: () => Qv.defaultProps.respectMotionPreference
		},
		trend: {
			type: [Number, Function],
			default: () => Qv.defaultProps.trend
		},
		plugins: { default: () => Qv.defaultProps.plugins },
		digits: { default: () => Qv.defaultProps.digits },
		locales: {},
		format: {},
		value: {},
		prefix: {},
		suffix: {},
		nonce: {},
		willChange: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["animationsstart", "animationsfinish"],
	setup(e, { expose: t, emit: n }) {
		let r = /* @__PURE__ */ I();
		t({ el: r });
		let i = n, a = J(() => new Intl.NumberFormat(e.locales, e.format)), o = J(() => Xv(e.value, a.value, e.prefix, e.suffix)), s = Jn(xy, void 0);
		return s?.(r, o), (e, t) => (B(), V("number-flow-vue", Vi({
			ref_key: "el",
			ref: r
		}, e.$attrs, {
			batched: !!L(s),
			trend: e.trend,
			plugins: e.plugins,
			animated: e.animated,
			transformTiming: e.transformTiming,
			spinTiming: e.spinTiming,
			opacityTiming: e.opacityTiming,
			respectMotionPreference: e.respectMotionPreference,
			nonce: e.nonce,
			"data-will-change": e.willChange ? "" : void 0,
			digits: e.digits,
			innerHTML: L(void 0),
			"data-allow-mismatch": "",
			onAnimationsstart: t[0] ||= (e) => i("animationsstart"),
			onAnimationsfinish: t[1] ||= (e) => i("animationsfinish"),
			data: o.value
		}), null, 16, Sy));
	}
});
by("-vue"), Jv("number-flow-vue", Qv);
// src/motion.js
function wy() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function Ty(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function Ey(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || wy()) return;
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
function Dy(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, wy()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (wy()) return;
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
var Oy = /[\u0000-\u001f\u007f]/;
function ky(e) {
	if (typeof e != "string" || Oy.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function Ay(e) {
	if (typeof e != "string" || Oy.test(e)) return "";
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
function jy(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function My(e, t) {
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
function Ny(e, t, n, r) {
	let { nodes: i, box: a } = My(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(jy(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${l_(Zg(e.from) + " · " + e.predicate + " → " + Zg(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(jy(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${l_(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${l_(e.name)}">
    <title>${l_(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${l_(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || wy()) {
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
					let e = Ty(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = Ty(r, 180, 520) * Math.exp(-t.age * .7);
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
		wy() || (xv(n, r, .92), y.push({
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
	c_("#zoomIn").onclick = () => T(.8), c_("#zoomOut").onclick = () => T(1.25), c_("#fitMap").onclick = () => Ny(e, t, n, r), e.onkeydown = (e) => {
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
function Py(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(l_);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + l_(Zg(e.from)) + " → " + l_(e.predicate) + " → " + l_(Zg(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + l_(Zg(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? d_(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${l_(e)}">${l_(e.slice(0, 8))}…${l_(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function Fy(e) {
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
function Iy(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + l_(r.join("。")) + "</p>" : "";
}
function Ly(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${l_(t.trace.retrieval_ms ?? "—")}</td><td>${l_(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${d_("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
Y();
var Ry = ["viewBox"], zy = ["d", "stroke"], By = ["x", "y"], Vy = ["transform"], Hy = ["d"], Uy = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, Wy = ["d"], Gy = ["points"], Ky = ["d"], qy = ["x", "height"], Jy = {
	key: 2,
	"pointer-events": "none"
}, Yy = ["d"], Xy = ["cx", "cy"], Zy = ["transform"], Qy = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, $y = /*#__PURE__*/ D_({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, a = t.mini ? 0 : 54, s = r - a - 10, c = t.mini ? 360 : 1e3, l = J(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, c).map(Math.abs))))), u = J(() => t.mini ? 23 / l.value : 42 / Math.ceil(l.value)), d = J(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, c).map((e, t) => (a + s * t / c).toFixed(2) + "," + (-e * u.value).toFixed(2)).join(" ")
		}))), f = /* @__PURE__ */ I();
		function p(e) {
			if (t.mini) return;
			let i = e.currentTarget.getBoundingClientRect(), o = (e.clientX - i.left) / i.width * r, l = (e.clientY - i.top) / i.height * (n * d.value.length + 26), u = Math.floor(l / n), p = Math.round((o - a) / s * c);
			u >= d.value.length || p < 0 || p >= c ? f.value = null : f.value = {
				x: o,
				index: u,
				lead: d.value[u].name,
				t: (p / 100).toFixed(2),
				v: t.wave.values[t.indices[u]][p]
			};
		}
		return (t, c) => (B(), V("svg", {
			class: o(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				L(r),
				L(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: p,
			onPointerleave: c[0] ||= (e) => f.value = null
		}, [
			e.mini ? G("", !0) : (B(), V(K, { key: 0 }, [(B(), V(K, null, z(51, (t, r) => U("path", {
				key: r,
				d: "M" + (L(a) + s * r / 50) + " 1v" + L(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, zy)), 64)), (B(), V(K, null, z(11, (t, r) => U("text", {
				key: "tick" + r,
				x: L(a) + r * s / 10,
				y: L(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, F(r) + "s ", 9, By)), 64))], 64)),
			(B(!0), V(K, null, z(d.value, (t, r) => (B(), V("g", {
				key: t.name,
				transform: "translate(0," + L(n) * (r + .5) + ")"
			}, [e.mini ? G("", !0) : (B(), V(K, { key: 0 }, [
				U("path", {
					d: "M" + L(a) + " 0h" + s,
					stroke: "var(--line)"
				}, null, 8, Hy),
				U("text", Uy, F(t.name), 1),
				c[1] ||= U("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				U("path", {
					d: "M38 2h5v-" + u.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, Wy)
			], 64)), U("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, Gy)], 8, Vy))), 128)),
			!f.value && (e.playing || e.mini) ? (B(), V("g", {
				key: 1,
				class: "sweep",
				style: i({ "--distance": s + "px" })
			}, [U("path", {
				d: "M" + L(a) + " 0v" + L(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, Ky), U("rect", {
				x: L(a) - 15,
				width: "15",
				height: L(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, qy)], 4)) : G("", !0),
			f.value ? (B(), V("g", Jy, [
				U("path", {
					d: "M" + f.value.x + " 0v" + L(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, Yy),
				U("circle", {
					cx: f.value.x,
					cy: (f.value.index + .5) * L(n) - f.value.v * u.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, Xy),
				U("g", { transform: "translate(" + Math.min(f.value.x + 5, 622) + "," + (f.value.index * L(n) + 3) + ")" }, [c[2] ||= U("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), U("text", Qy, F(f.value.lead) + "　" + F(f.value.t) + " s　" + F(f.value.v.toFixed(3)) + " mV ", 1)], 8, Zy)
			])) : G("", !0)
		], 42, Ry));
	}
}, [["__scopeId", "data-v-bb1e1932"]]);
// src/Heart.vue
Y();
var eb = {
	class: "art",
	"aria-hidden": "true"
}, tb = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, nb = { transform: "translate(43 0)" }, rb = { class: "heart" }, ib = { "clip-path": "url(#vent)" }, ab = ["d"], ob = {
	fill: "none",
	"stroke-linecap": "round"
}, sb = ["d", "stroke-width"], cb = ["d", "stroke-width"], lb = /*#__PURE__*/ D_({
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
		return (e, n) => (B(), V("div", eb, [(B(), V("svg", tb, [n[5] ||= Li("<defs data-v-1df0be43><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-1df0be43><stop stop-color=\"#f3f7ff\" data-v-1df0be43></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-1df0be43></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-1df0be43></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-1df0be43><stop stop-color=\"#514bcc\" data-v-1df0be43></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-1df0be43></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-1df0be43></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-1df0be43><stop stop-color=\"#f7fcff\" data-v-1df0be43></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-1df0be43></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-1df0be43></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-1df0be43><stop stop-color=\"#e5faff\" data-v-1df0be43></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-1df0be43></stop></radialGradient><linearGradient id=\"signal\" data-v-1df0be43><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-1df0be43></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-1df0be43></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-1df0be43></path><clipPath id=\"vent\" data-v-1df0be43><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-1df0be43></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-1df0be43><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-1df0be43></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-1df0be43></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-1df0be43></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-1df0be43><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-1df0be43></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-1df0be43></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-1df0be43></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-1df0be43><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-1df0be43></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-1df0be43></use></g>", 4), U("g", nb, [U("g", rb, [
			n[4] ||= Li("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-1df0be43></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-1df0be43></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-1df0be43></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-1df0be43></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-1df0be43></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-1df0be43></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-1df0be43></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-1df0be43></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-1df0be43></path>", 9),
			U("g", ib, [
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
				(B(), V(K, null, z(30, (e) => U("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, ab)), 64))
			]),
			U("g", ob, [
				(B(), V(K, null, z(t, (e, t) => U("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, sb)), 64)),
				(B(), V(K, null, z(t, (e, t) => U("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, cb)), 64)),
				n[3] ||= U("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-1df0be43"]]);
Y(), yu();
var ub = { class: "ask-page" }, db = { class: "hero" }, fb = { class: "hero-content" }, pb = {
	key: 0,
	class: "drop-hint",
	role: "status"
}, mb = ["placeholder"], hb = {
	key: 1,
	class: "attachments",
	"aria-label": "已选附件"
}, gb = ["src", "alt"], _b = {
	key: 1,
	class: "attachment-icon"
}, vb = { class: "attachment-copy" }, yb = ["title"], bb = ["title"], xb = ["title"], Sb = [
	"aria-label",
	"disabled",
	"onClick"
], Cb = {
	key: 2,
	class: "attachment-consent",
	"aria-label": "附件处理与外部授权"
}, wb = { class: "consent-head" }, Tb = { class: "consent-status" }, Eb = { class: "consent-actions" }, Db = ["aria-expanded"], Ob = ["disabled"], kb = ["disabled"], Ab = {
	key: 0,
	class: "consent-scope",
	id: "attachment-consent-scope"
}, jb = { class: "consent-options" }, Mb = { class: "consent-item-head" }, Nb = ["checked", "disabled"], Pb = { key: 0 }, Fb = { class: "consent-meta" }, Ib = { class: "consent-item-head" }, Lb = ["checked", "disabled"], Rb = { key: 0 }, zb = { class: "consent-meta" }, Bb = {
	key: 3,
	class: "attachment-error",
	role: "alert"
}, Vb = { class: "toolbar" }, Hb = ["disabled", "aria-label"], Ub = { class: "tool-select" }, Wb = ["disabled"], Gb = ["value"], Kb = { class: "tool-select context" }, qb = ["disabled"], Jb = ["value"], Yb = { id: "options" }, Xb = { "aria-label": "问答设置" }, Zb = { class: "settings" }, Qb = ["value"], $b = ["disabled"], ex = { key: 0 }, tx = ["disabled"], nx = ["disabled"], rx = {
	key: 0,
	id: "catalog-warning",
	class: "muted",
	role: "status"
}, ix = { class: "attachment-limits-bar" }, ax = {
	key: 1,
	class: "provider-hint"
}, ox = {
	key: 2,
	class: "save-choice"
}, sx = ["disabled"], cx = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, lx = { class: "follow-top" }, ux = ["href", "title"], dx = ["disabled"], fx = { class: "follow-options" }, px = [
	"disabled",
	"aria-pressed",
	"onClick"
], mx = { class: "ask-grid" }, hx = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, gx = {
	key: 0,
	class: "asked"
}, _x = { class: "question-title" }, vx = {
	key: 0,
	class: "topic"
}, yx = ["href"], bx = {
	key: 0,
	class: "asked-attachments"
}, xx = ["href", "title"], Sx = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, Cx = { class: "spread" }, wx = { class: "row" }, Tx = {
	key: 0,
	class: "answer"
}, Ex = {
	key: 1,
	class: "answer"
}, Dx = {
	key: 2,
	class: "panel"
}, Ox = {
	key: 0,
	class: "muted"
}, kx = {
	key: 3,
	class: "panel"
}, Ax = ["innerHTML"], jx = { class: "spread" }, Mx = { class: "row" }, Nx = { class: "tile" }, Px = ["onClick"], Fx = {
	key: 0,
	class: "observation"
}, Ix = { class: "answer" }, Lx = ["data-ref"], Rx = {
	key: 1,
	class: "observation"
}, zx = { class: "answer" }, Bx = {
	key: 2,
	class: "muted"
}, Vx = {
	key: 3,
	class: "muted"
}, Hx = {
	key: 4,
	class: "muted"
}, Ux = {
	key: 5,
	class: "muted"
}, Wx = { key: 0 }, Gx = {
	key: 1,
	class: "route-summary"
}, Kx = {
	key: 2,
	class: "answer"
}, qx = {
	key: 3,
	class: "muted"
}, Jx = {
	key: 4,
	class: "row sources"
}, Yx = ["href"], Xx = ["data-ref"], Zx = {
	key: 6,
	class: "read-links row"
}, Qx = ["href"], $x = ["href"], eS = { class: "line trace" }, tS = ["innerHTML"], nS = {
	key: 0,
	class: "muted"
}, rS = { class: "muted" }, iS = ["innerHTML"], aS = ["href"], oS = ["href"], sS = ["data-ref"], cS = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, lS = { class: "spread" }, uS = { class: "muted" }, dS = {
	key: 0,
	class: "attachment-gallery"
}, fS = ["href", "title"], pS = ["src", "alt"], mS = {
	key: 1,
	class: "attachment-texts"
}, hS = { class: "spread" }, gS = ["href", "title"], _S = { class: "muted" }, vS = {
	key: 2,
	class: "attachment-files"
}, yS = ["href", "title"], bS = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, xS = { class: "panel quick" }, SS = { class: "row" }, CS = ["href"], wS = { class: "stack aside-ask" }, TS = { class: "panel ideas" }, ES = { class: "spread" }, DS = [
	"disabled",
	"data-ask",
	"onClick"
], OS = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, kS = { class: "spread" }, AS = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", jS = /*#__PURE__*/ D_({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = Wg(), r = n.channel(), i = n.channel(), a = !1, s = [
			"Holter 和常规心电图有什么区别？",
			"P 波反映什么？QRS 波群又反映什么？",
			"请介绍 SR 的中文含义。Holter 的价格是多少？",
			"QTc 校正的原始间期终点所在的波形反映什么？",
			"心脏磁共振是什么？脉搏血氧测定又是什么意思？",
			"心输出量和每搏输出量分别是什么？",
			"测量射血分数时用的检查，采用的成像方式是什么？",
			"右束支传到的心室，在收缩时泵入的动脉是什么？",
			"前负荷反映牵伸程度的组织，所在的器官是什么？"
		], c = {
			auto: "JEV 智能选路",
			local: "本地规则",
			trained: "本地模型 · 实验",
			rag: "文档 RAG",
			sag: "图谱 SAG",
			hybrid: "RAG + 图谱 + SAG2",
			sag2: "SAG2 词项扩展",
			compare3: "三路对照",
			compare: "两路对照"
		}, l = {
			max_bytes: 52428800,
			max_files_per_question: 5,
			max_text_read_bytes: 2097152,
			max_pdf_pages: 200,
			max_docx_xml_bytes: 16777216,
			max_image_pixels: 25e6,
			max_image_edge: 12e3,
			parse_timeout_seconds: 15,
			ttl_seconds: 86400,
			guest_ttl_seconds: 7200,
			max_user_bytes: 209715200,
			max_guest_bytes: 104857600,
			max_user_files: 40,
			max_guest_files: 20,
			upload_per_minute_user: 30,
			upload_per_minute_guest: 15
		}, u = /* @__PURE__ */ xt(l), d = 0, f = J(() => Number(u.value?.max_files_per_question) || 5), p = J(() => Number(u.value?.max_bytes) || 52428800), m = J(() => {
			let e = u.value, t = t_.value ? "user" : "guest";
			return e?.effective?.role === t ? e.effective : null;
		}), h = J(() => {
			let e = u.value || l;
			return m.value?.ttl_seconds ? Number(m.value.ttl_seconds) : t_.value ? Number(e.ttl_seconds) || 86400 : Number(e.guest_ttl_seconds) || 7200;
		}), g = J(() => {
			let e = u.value || l;
			return m.value?.max_account_files ? Number(m.value.max_account_files) : t_.value ? Number(e.max_user_files) || 40 : Number(e.max_guest_files) || 20;
		}), _ = J(() => {
			let e = u.value || l;
			return m.value?.max_account_bytes ? Number(m.value.max_account_bytes) : t_.value ? Number(e.max_user_bytes) || 209715200 : Number(e.max_guest_bytes) || 104857600;
		}), v = J(() => {
			let e = u.value || l;
			return m.value?.upload_per_minute ? Number(m.value.upload_per_minute) : t_.value ? Number(e.upload_per_minute_user) || 30 : Number(e.upload_per_minute_guest) || 15;
		}), y = /* @__PURE__ */ new Set([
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
		]), b = {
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
		}, x = /* @__PURE__ */ xt(null), S = J(() => N.value?.conversation?.needs_choice);
		function C(e) {
			let t = e.target.value;
			x.value && t && !x.value.topics.some((e) => e.id === t) && (T(), k.value = t);
		}
		function w(e) {
			k.value = e, S.value && (N.value = null, M.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function T() {
			x.value = null, k.value = "", S.value && (N.value = null, M.value = "");
		}
		let E = /* @__PURE__ */ I(!0), D = /* @__PURE__ */ I(""), O = /* @__PURE__ */ I("auto"), k = /* @__PURE__ */ I(Xg.value.has(t.route.id) ? t.route.id : ""), A = /* @__PURE__ */ I({
			generator: Gg.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Gg.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), j = /* @__PURE__ */ I(!1), M = /* @__PURE__ */ I(""), N = /* @__PURE__ */ xt(null), ee = /* @__PURE__ */ I(""), te = /* @__PURE__ */ xt(), ne = /* @__PURE__ */ I(!0), re = /* @__PURE__ */ I(!1), ie = /* @__PURE__ */ I(0), ae = J(() => O.value === "auto" || O.value === "hybrid"), oe = /* @__PURE__ */ I({
			material: "",
			answer: ""
		}), se = /* @__PURE__ */ I("");
		function ce(e) {
			e.type === "stage" && (se.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在读取已授权附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage] || se.value), e.type === "progress" && (se.value = e.section === "material" ? e.status === "validating" ? "正在校验附件教学内容" : "正在缓冲附件解读输出（通过校验前不展示正文）" : e.status === "validating" ? "正在校验回答出处与内容" : "正在缓冲回答输出（通过校验前不展示正文）"), e.type === "delta" && (oe.value[e.section] += e.text), e.type === "reset" && (oe.value[e.section] = "", e.notice && (se.value = e.notice));
		}
		function le() {
			j.value && (r.cancel(), j.value = !1, se.value = "", ee.value = "已停止生成，输入内容已保留。");
		}
		function ue() {
			return $e(M.value, ne.value, a);
		}
		let de = /* @__PURE__ */ I([]), fe = /* @__PURE__ */ I([]), pe = /* @__PURE__ */ I(), me = /* @__PURE__ */ I(""), P = /* @__PURE__ */ I("local"), he = /* @__PURE__ */ I({
			embedding: !1,
			multimodal: !1
		}), ge = /* @__PURE__ */ I(!1), _e = J(() => {
			let e = Gg.value?.attachment_processing?.purposes || {};
			return {
				embedding: {
					label: e.embedding?.label || "附件向量化（语义检索排序）",
					enabled: !!(e.embedding?.enabled ?? Gg.value?.models?.wemm),
					target_service: e.embedding?.target_service || "Moark (api.moark.com)",
					model: e.embedding?.model || "WeMM-Embedding-9B",
					purpose: e.embedding?.purpose || "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
					data_scope: e.embedding?.data_scope || "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。"
				},
				multimodal: {
					label: e.multimodal?.label || "附件多模态教学解读",
					enabled: !!(e.multimodal?.enabled ?? Gg.value?.models?.lingshu),
					target_service: e.multimodal?.target_service || "Moark (api.moark.com)",
					model: e.multimodal?.model || "Lingshu-32B",
					purpose: e.multimodal?.purpose || "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
					data_scope: e.multimodal?.data_scope || "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。"
				}
			};
		}), ve = J(() => ae.value && _e.value.embedding.enabled), ye = J(() => ae.value && A.value.generator === "lingshu" && _e.value.multimodal.enabled), be = J(() => {
			if (P.value === "cancelled" || P.value === "revoked") return "已取消/撤销云端授权 · 保持本地处理";
			let e = [];
			return P.value === "granted" && he.value.embedding && ve.value && e.push("向量化"), P.value === "granted" && he.value.multimodal && ye.value && e.push("多模态解读"), e.length ? `已授权本次云端处理：${e.join(" + ")}` : "当前为本地附件处理（不发送至云端）";
		});
		function xe(e = "local") {
			P.value = e, he.value = {
				embedding: !1,
				multimodal: !1
			};
		}
		function Se(e, t) {
			let n = {
				...he.value,
				[e]: !!t
			};
			he.value = n, n.embedding || n.multimodal ? (P.value = "granted", ge.value = !0) : P.value = "local";
		}
		function Ce() {
			xe("local"), ge.value = !1, Qg("已设为本地附件处理，不会发送附件至云端");
		}
		async function we() {
			le();
			let e = de.value.filter((e) => e.id);
			xe("cancelled");
			for (let t of e) try {
				let e = await Z("/api/attachments/" + t.id + "/revoke", {});
				de.value = de.value.map((n) => n.id === t.id ? {
					...n,
					...e
				} : n);
			} catch {}
			Qg("已取消并撤销附件外部处理授权，停止新请求");
		}
		Qn(ae, (e) => {
			!e && P.value === "granted" && xe("local");
		}), Qn(() => A.value.generator, (e) => {
			e !== "lingshu" && he.value.multimodal && Se("multimodal", !1);
		});
		let Te = J(() => de.value.some((e) => e.uploading)), Ee = /* @__PURE__ */ I(null), { isOverDropZone: De } = mu(Ee, {
			multiple: !0,
			checkValidity: (e) => Array.from(e).some((e) => e.kind === "file"),
			onDrop: (e) => {
				e?.length && Ye(e);
			}
		}), Oe = J(() => ie.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]);
		function ke(e) {
			let t = e && typeof e == "object" ? e : {};
			return {
				...t,
				entities: Array.isArray(t.entities) ? t.entities : [],
				paths: Array.isArray(t.paths) ? t.paths : [],
				attempts: Array.isArray(t.attempts) ? t.attempts : []
			};
		}
		function Ae(e) {
			return (Array.isArray(e) ? e : []).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				citations: Array.isArray(e.citations) ? e.citations : []
			}));
		}
		function je(e) {
			return Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [];
		}
		function Me(e) {
			let t = e && typeof e == "object" ? e : {}, n = (Array.isArray(t.subanswers) && t.subanswers.length ? t.subanswers : [t]).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				claims: Ae(e.claims),
				citations: je(e.citations),
				trace: ke(e.trace)
			}));
			return {
				...t,
				claims: Ae(t.claims),
				citations: je(t.citations),
				trace: ke(t.trace),
				parts: n
			};
		}
		let Ne = J(() => {
			let e = N.value;
			return !e || e.conversation?.needs_choice ? [] : (re.value ? [
				[e.rag, "RAG 文档检索"],
				[e.sag, "SAG 图谱检索"],
				[e.hybrid, "RAG + 图谱 + SAG2"]
			] : [[e, "回答与依据"]]).filter(([e]) => e && typeof e == "object").map(([e, t]) => {
				let n = Me(e);
				return {
					a: n,
					title: t,
					parts: n.parts,
					keywords: [...new Set(n.parts.flatMap((e) => e.trace.entities || []))].slice(0, 3)
				};
			});
		}), Pe = J(() => {
			let e = N.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = re.value ? [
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
		}), Fe = J(() => Pe.value.filter((e) => e.kind === "image")), Ie = J(() => Pe.value.filter((e) => e.kind === "text")), Le = J(() => Pe.value.filter((e) => e.kind === "file"));
		function Re(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].filter((e) => typeof e == "string").map((e) => {
				let n = t.citations.findIndex((t) => t.id === e);
				return {
					...n >= 0 ? t.citations[n] : { id: e },
					n: n + 1
				};
			});
		}
		function ze(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(jy).join(",");
		}
		function Be(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function Ve(e) {
			let t = e.name || "附件";
			if (y.has(Be(t))) return t;
			let n = b[e.type];
			return n ? `${t}.${n}` : null;
		}
		function He(e) {
			if (!Number.isFinite(e)) return "";
			if (e < 1024) return e + " B";
			if (e < 1048576) return Math.max(1, Math.round(e / 1024)) + " KB";
			let t = e / 1024 / 1024;
			return (Number.isInteger(t) ? String(t) : t.toFixed(1)) + " MB";
		}
		function Ue(e) {
			let t = Math.max(1, Math.round(Number(e) || 0));
			if (t < 60) return `${t} 秒`;
			if (t < 3600) return `${Math.round(t / 60)} 分钟`;
			let n = t / 3600;
			return `${Number.isInteger(n) ? n : n.toFixed(1)} 小时`;
		}
		function We(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			if (t * 1e3 <= Date.now()) return "已过期";
			let n = /* @__PURE__ */ new Date(t * 1e3), r = (e) => String(e).padStart(2, "0"), i = /* @__PURE__ */ new Date();
			return n.getFullYear() === i.getFullYear() && n.getMonth() === i.getMonth() && n.getDate() === i.getDate() ? `${r(n.getHours())}:${r(n.getMinutes())} 到期` : `${r(n.getMonth() + 1)}-${r(n.getDate())} ${r(n.getHours())}:${r(n.getMinutes())} 到期`;
		}
		function Ge(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			let n = (/* @__PURE__ */ new Date(t * 1e3)).toLocaleString("zh-CN", { hour12: !1 });
			return t * 1e3 <= Date.now() ? "已过期（原到期时间：" + n + "）" : "预计到期时间：" + n;
		}
		function Ke(e) {
			if (e.uploading) return "上传中…";
			let t = [], n = He(e.size);
			n && t.push(n);
			let r = We(e.expires_at);
			return r && t.push(r), t.join(" · ");
		}
		async function qe() {
			let e = ++d;
			try {
				let t = await Z("/api/attachments/limits");
				if (e !== d) return;
				u.value = {
					...l,
					...t
				};
			} catch {}
		}
		Qn(() => t_.value?.username || "", () => {
			qe();
		});
		function Je() {
			pe.value?.click();
		}
		async function Ye(e) {
			if (j.value || Te.value) return Qg("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				me.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (de.value.length >= f.value) {
						me.value = `最多添加 ${f.value} 个附件，请移除已有附件后再试。`;
						break;
					}
					if (e.size > p.value) {
						me.value = `单个附件不能超过 ${He(p.value)}：${t}，请压缩或拆分后重新上传。`;
						continue;
					}
					if (e.size === 0) {
						me.value = `附件内容为空：${t}，请选择非空文件。`;
						continue;
					}
					let n = Ve(e);
					if (!n) {
						me.value = `暂不支持该文件类型：${t}。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。`;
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
						].includes(Be(n)) ? "image" : "document",
						uploading: !0
					};
					de.value = [...de.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await Z("/api/attachments", t);
						de.value = de.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e), xe("local");
					} catch (e) {
						de.value = de.value.filter((e) => e.key !== r.key);
						let n = e.retryable ? e.retryAfterMs ? `（可重试，建议约 ${Math.ceil(e.retryAfterMs / 1e3)} 秒后重试）` : "（可稍后重试）" : "";
						me.value = `${t}：${e.message}${n}`;
					}
				}
			}
		}
		async function Xe(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await Ye(t);
		}
		function Ze(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), Ye(t));
		}
		async function Qe(e) {
			if (!(j.value || e.uploading) && (me.value = "", de.value = de.value.filter((t) => t.key !== e.key), xe("local"), de.value.length || (ge.value = !1), e.id)) try {
				await Z("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function $e(e, t = !1, n = !1) {
			if (j.value) return;
			if (Te.value) return Qg("附件仍在上传，请稍候");
			if (!e.trim()) return Qg("请先输入问题");
			n || xv(window.innerWidth * .5, window.innerHeight * .36, .72);
			let i = de.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size,
				expires_at: e.expires_at
			}));
			ee.value = "", N.value = null, j.value = !0, M.value = e.trim(), fe.value = i, ne.value = t, a = n;
			let o = O.value;
			re.value = o.startsWith("compare");
			let s = !n && !re.value && ae.value && A.value.generator === "lingshu", c = !n && i.length > 0 && P.value === "granted" && he.value.embedding && ve.value, l = !n && i.length > 0 && P.value === "granted" && he.value.multimodal && ye.value, u = i.length ? {
				status: P.value === "cancelled" || P.value === "revoked" ? P.value : c || l ? "granted" : "local",
				embedding: c,
				multimodal: l,
				attachment_ids: i.map((e) => e.id)
			} : null;
			oe.value = {
				material: "",
				answer: ""
			}, se.value = "正在检索已发布资料";
			let d = r.start(), f = (e) => {
				d.current() && ce(e);
			}, p = Mh();
			try {
				let e = await Z("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: M.value,
					reply_to: x.value?.id && (!k.value || x.value.topics.some((e) => e.id === k.value)) ? x.value.id : null,
					save_history: !n && E.value && t_.value?.role === "user",
					mode: re.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: k.value || null,
					attachments: i.map((e) => e.id),
					...u ? { attachment_consent: u } : {},
					...A.value,
					semantic: !n && ae.value,
					rerank: !n && ae.value && A.value.rerank,
					generator: n || !ae.value && A.value.generator === "lingshu" ? "extract" : A.value.generator
				}, void 0, s ? {
					signal: d.signal,
					receive: f
				} : { signal: d.signal }, p);
				if (!d.current()) return;
				N.value = e;
				let r = e.conversation;
				if (r?.needs_choice) {
					x.value = {
						...x.value,
						topics: r.topics
					}, D.value.trim() || (D.value = M.value);
					return;
				}
				(r || x.value) && (k.value = ""), x.value = r?.topics?.length ? {
					...r,
					question: M.value
				} : null, !t && D.value.trim() === M.value && (D.value = ""), de.value = [], me.value = "", xe("local"), ge.value = !1;
			} catch (e) {
				if (!d.current()) return;
				ee.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				d.current() && Nh(), d.current() && (j.value = !1), d.end();
			}
		}
		function et(e) {
			T(), $e(s[e]);
		}
		function tt(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function nt(e) {
			try {
				await navigator.clipboard.writeText(e), Qg("已复制回答");
			} catch {
				Qg("无法使用剪贴板，请选中文字复制");
			}
		}
		async function rt() {
			let e = i.start();
			try {
				let t = await Vg(() => Z("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
					attempts: 2,
					signal: e.signal,
					base: 250,
					max: 800
				});
				e.current() && (te.value = t.wave);
			} catch {} finally {
				e.end();
			}
		}
		function it() {
			E_({ force: !0 }).catch(() => {});
		}
		return Ha(() => n.dispose()), Ra(async () => {
			let e = E_().catch(() => {});
			if (rt(), qe(), r_.value || n_.value) {
				let e = r_.value;
				x.value = e?.parent || null, k.value = e?.topic || "", D.value = n_.value, n_.value = "", r_.value = null, ne.value = !1, document.getElementById("question")?.focus();
			} else await e, n.disposed || (!k.value && Xg.value.has(t.route.id) && (k.value = t.route.id), $e(k.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(k.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Zg(k.value) + "是什么意思？" : s[0], !k.value, !0));
		}), (e, t) => (B(), V("div", ub, [
			U("section", db, [
				q(R_, { variant: "hero" }),
				q(lb),
				U("div", fb, [
					t[44] ||= U("h1", null, "心电知识问答", -1),
					t[45] ||= U("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
					U("form", {
						ref_key: "composer",
						ref: Ee,
						class: o(["composer", { "drop-active": L(De) }]),
						id: "qa",
						onSubmit: t[14] ||= xc((e) => $e(D.value), ["prevent"])
					}, [
						L(De) ? (B(), V("div", pb, [q(L(Sl), { size: 18 }), t[17] ||= W("松开鼠标，添加为附件 ", -1)])) : G("", !0),
						R(U("textarea", {
							id: "question",
							"onUpdate:modelValue": t[0] ||= (e) => D.value = e,
							onKeydown: tt,
							onPaste: Ze,
							maxlength: "500",
							"aria-label": "科普问题",
							placeholder: k.value ? "输入关于" + L(Zg)(k.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
						}, null, 40, mb), [[mc, D.value]]),
						de.value.length ? (B(), V("div", hb, [(B(!0), V(K, null, z(de.value, (e) => (B(), V("div", {
							class: "attachment",
							key: e.key
						}, [
							e.kind === "image" && e.url ? (B(), V("img", {
								key: 0,
								src: e.url,
								alt: e.name,
								loading: "lazy"
							}, null, 8, gb)) : (B(), V("span", _b, [e.uploading ? (B(), H(L(ml), {
								key: 0,
								size: 18,
								class: "spin"
							})) : e.kind === "image" ? (B(), H(L(ul), {
								key: 1,
								size: 19
							})) : (B(), H(L(sl), {
								key: 2,
								size: 19
							}))])),
							U("span", vb, [
								U("b", { title: e.name }, F(e.name), 9, yb),
								U("small", {
									class: "attachment-meta",
									title: Ge(e.expires_at)
								}, F(Ke(e)), 9, bb),
								!e.uploading && e.warning ? (B(), V("small", {
									key: 0,
									class: "attachment-warning",
									title: e.warning
								}, F(e.warning), 9, xb)) : G("", !0)
							]),
							q(z_, { text: "移除 " + e.name }, {
								default: Gn(() => [U("button", {
									type: "button",
									class: "plain attachment-remove",
									"aria-label": "移除 " + e.name,
									disabled: j.value || e.uploading,
									onClick: (t) => Qe(e)
								}, [q(L(Gl), { size: 15 })], 8, Sb)]),
								_: 2
							}, 1032, ["text"])
						]))), 128))])) : G("", !0),
						de.value.length ? (B(), V("section", Cb, [U("div", wb, [U("div", Tb, [t[18] ||= U("strong", null, "附件处理", -1), U("span", { class: o(["consent-pill", P.value === "granted" ? "granted" : P.value === "cancelled" || P.value === "revoked" ? "cancelled" : "local"]) }, F(be.value), 3)]), U("div", Eb, [
							U("button", {
								type: "button",
								id: "attachment-scope-toggle",
								class: "consent-btn",
								"aria-expanded": String(ge.value),
								onClick: t[1] ||= (e) => ge.value = !ge.value
							}, F(ge.value ? "收起授权范围" : "查看授权范围"), 9, Db),
							U("button", {
								type: "button",
								id: "attachment-keep-local",
								class: "consent-btn",
								disabled: j.value,
								onClick: Ce
							}, " 继续本地处理 ", 8, Ob),
							U("button", {
								type: "button",
								id: "attachment-cancel-consent",
								class: "consent-btn danger",
								disabled: Te.value,
								onClick: we
							}, " 取消授权 ", 8, kb)
						])]), ge.value ? (B(), V("div", Ab, [t[25] ||= U("p", { class: "consent-lead" }, " 默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。 ", -1), U("div", jb, [U("label", { class: o(["consent-item", { disabled: !ve.value }]) }, [U("div", Mb, [
							U("input", {
								type: "checkbox",
								id: "consent-embedding",
								checked: he.value.embedding,
								disabled: !ve.value || j.value,
								onChange: t[2] ||= (e) => Se("embedding", e.target.checked)
							}, null, 40, Nb),
							U("span", null, F(_e.value.embedding.label), 1),
							ve.value ? G("", !0) : (B(), V("small", Pb, "未启用（保持本地排序）"))
						]), U("dl", Fb, [
							U("div", null, [t[19] ||= U("dt", null, "目标服务", -1), U("dd", null, F(_e.value.embedding.target_service) + " · " + F(_e.value.embedding.model), 1)]),
							U("div", null, [t[20] ||= U("dt", null, "处理用途", -1), U("dd", null, F(_e.value.embedding.purpose), 1)]),
							U("div", null, [t[21] ||= U("dt", null, "数据范围", -1), U("dd", null, F(_e.value.embedding.data_scope), 1)])
						])], 2), U("label", { class: o(["consent-item", { disabled: !ye.value }]) }, [U("div", Ib, [
							U("input", {
								type: "checkbox",
								id: "consent-multimodal",
								checked: he.value.multimodal,
								disabled: !ye.value || j.value,
								onChange: t[3] ||= (e) => Se("multimodal", e.target.checked)
							}, null, 40, Lb),
							U("span", null, F(_e.value.multimodal.label), 1),
							ye.value ? G("", !0) : (B(), V("small", Rb, "未启用（保持本地参考）"))
						]), U("dl", zb, [
							U("div", null, [t[22] ||= U("dt", null, "目标服务", -1), U("dd", null, F(_e.value.multimodal.target_service) + " · " + F(_e.value.multimodal.model), 1)]),
							U("div", null, [t[23] ||= U("dt", null, "处理用途", -1), U("dd", null, F(_e.value.multimodal.purpose), 1)]),
							U("div", null, [t[24] ||= U("dt", null, "数据范围", -1), U("dd", null, F(_e.value.multimodal.data_scope), 1)])
						])], 2)])])) : G("", !0)])) : G("", !0),
						me.value ? (B(), V("p", Bb, F(me.value), 1)) : G("", !0),
						U("div", Vb, [
							q(z_, { text: `上传图片或文件，单个不超过 ${He(p.value)}，单次最多 ${f.value} 个` }, {
								default: Gn(() => [U("button", {
									type: "button",
									class: "tool-select attach-btn",
									disabled: j.value || Te.value || de.value.length >= f.value,
									"aria-label": `上传图片或文件，单个不超过 ${He(p.value)}，单次最多 ${f.value} 个`,
									onClick: Je
								}, [q(L(Sl), { size: 17 }), U("span", null, "附件" + F(de.value.length ? ` ${de.value.length}/${f.value}` : ""), 1)], 8, Hb)]),
								_: 1
							}, 8, ["text"]),
							U("input", {
								ref_key: "attachmentInput",
								ref: pe,
								id: "attachment-input",
								type: "file",
								multiple: "",
								hidden: "",
								accept: AS,
								onChange: Xe
							}, null, 544),
							U("label", Ub, [
								q(L(Kc), { size: 17 }),
								U("span", null, F(c[O.value]), 1),
								q(L(Xc), { size: 14 }),
								R(U("select", {
									id: "mode",
									disabled: j.value,
									"onUpdate:modelValue": t[4] ||= (e) => O.value = e,
									"aria-label": "检索方式"
								}, [(B(), V(K, null, z(c, (e, t) => U("option", {
									value: t,
									key: t
								}, F(e), 9, Gb)), 64))], 8, Wb), [[_c, O.value]])
							]),
							U("label", Kb, [
								k.value ? (B(), H(L(Wc), {
									key: 1,
									size: 16
								})) : (B(), H(L(Tl), {
									key: 0,
									size: 16
								})),
								U("span", null, F(k.value ? L(Zg)(k.value) : "关联术语"), 1),
								R(U("select", {
									id: "context",
									disabled: j.value,
									onChange: C,
									"aria-label": "上下文术语",
									"onUpdate:modelValue": t[5] ||= (e) => k.value = e
								}, [t[26] ||= U("option", { value: "" }, "无指定术语", -1), (B(!0), V(K, null, z(L(Kg), (e) => (B(), V("option", {
									value: e.id,
									key: e.id
								}, F(e.name), 9, Jb))), 128))], 40, qb), [[_c, k.value]])
							]),
							U("details", Yb, [q(z_, { text: "问答设置" }, {
								default: Gn(() => [U("summary", Xb, [q(L(Il), { size: 17 })])]),
								_: 1
							}), U("div", Zb, [
								U("label", null, [t[30] ||= W("回答生成", -1), U("select", {
									id: "generator",
									value: !ae.value && A.value.generator === "lingshu" ? "extract" : A.value.generator,
									onChange: t[6] ||= (e) => A.value.generator = e.target.value
								}, [
									U("option", {
										value: "lingshu",
										disabled: !ae.value
									}, "Lingshu-32B · 流式", 8, $b),
									t[27] ||= U("option", { value: "extract" }, "资料摘要", -1),
									t[28] ||= U("option", { value: "ollama" }, "Ollama", -1),
									t[29] ||= U("option", { value: "lora" }, "LoRA", -1)
								], 40, Qb)]),
								U("label", null, [t[32] ||= W("SAG2 本地评分", -1), R(U("select", {
									id: "scorer",
									"onUpdate:modelValue": t[7] ||= (e) => A.value.scorer = e
								}, [...t[31] ||= [
									U("option", { value: "rules" }, "原规则", -1),
									U("option", { value: "seeds" }, "模型评分", -1),
									U("option", { value: "rule_rerank" }, "规则评分与重排", -1),
									U("option", { value: "trained" }, "模型评分与重排", -1)
								]], 512), [[_c, A.value.scorer]])]),
								U("label", null, [t[33] ||= W("候选上限", -1), R(U("input", {
									id: "budget",
									type: "number",
									required: "",
									min: "1",
									max: "48",
									"onUpdate:modelValue": t[8] ||= (e) => A.value.candidate_limit = e
								}, null, 512), [[
									mc,
									A.value.candidate_limit,
									void 0,
									{ number: !0 }
								]])]),
								U("label", null, [t[34] ||= W("引用上限", -1), R(U("input", {
									id: "limit",
									type: "number",
									required: "",
									min: "1",
									max: "12",
									"onUpdate:modelValue": t[9] ||= (e) => A.value.limit = e
								}, null, 512), [[
									mc,
									A.value.limit,
									void 0,
									{ number: !0 }
								]])]),
								U("label", null, [t[36] ||= W("复核方式", -1), R(U("select", {
									id: "reviewer",
									"onUpdate:modelValue": t[10] ||= (e) => A.value.reviewer = e
								}, [...t[35] ||= [U("option", { value: "none" }, "规则校验", -1), U("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[_c, A.value.reviewer]])]),
								L(Gg).models?.reranker?.enabled && ae.value ? (B(), V("label", ex, [t[39] ||= W(" Qwen 重排 ", -1), R(U("select", {
									id: "rerank",
									"onUpdate:modelValue": t[11] ||= (e) => A.value.rerank = e
								}, [
									U("option", {
										value: "jev",
										disabled: !L(Gg).models?.reranker?.adaptive
									}, "JEV 按需决定", 8, tx),
									t[37] ||= U("option", { value: !0 }, "全量重排", -1),
									t[38] ||= U("option", { value: !1 }, "关闭重排", -1)
								], 512), [[_c, A.value.rerank]])])) : G("", !0),
								U("div", null, [U("label", null, [R(U("input", {
									type: "checkbox",
									id: "relation",
									"onUpdate:modelValue": t[12] ||= (e) => A.value.relation_lookup = e
								}, null, 512), [[hc, A.value.relation_lookup]]), t[40] ||= W("补查中间关系", -1)]), U("label", null, [R(U("input", {
									type: "checkbox",
									id: "endpoint",
									"onUpdate:modelValue": t[13] ||= (e) => A.value.endpoint_lookup = e
								}, null, 512), [[hc, A.value.endpoint_lookup]]), t[41] ||= W("补查终点定义", -1)])]),
								t[42] ||= U("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
							])]),
							U("button", {
								id: "go",
								class: "primary",
								disabled: j.value || Te.value
							}, [W(F(j.value ? "检索中" : "提问") + " ", 1), q(L(Hc), { size: 18 })], 8, nx)
						])
					], 34),
					L(qg) ? (B(), V("p", rx, [W(" 术语目录加载失败：" + F(L(qg)) + "。仍可直接提问， ", 1), U("button", {
						type: "button",
						class: "plain",
						onClick: it
					}, "重试加载目录")])) : G("", !0),
					U("details", ix, [U("summary", null, " 附件限制：单文件 ≤ " + F(He(p.value)) + "，单问最多 " + F(f.value) + " 个，" + F(L(t_) ? "登录用户" : "访客") + "保留 " + F(Ue(h.value)), 1), U("p", null, " 支持 PNG/JPG/WEBP/GIF 图片（单边 ≤ " + F(u.value.max_image_edge) + " px，总像素 ≤ " + F(Math.round((u.value.max_image_pixels || 25e6) / 1e4)) + " 万）及 PDF（最多 " + F(u.value.max_pdf_pages) + " 页）、DOCX（正文展开 ≤ " + F(He(u.value.max_docx_xml_bytes)) + "）、TXT/MD/CSV/JSON（读取前 " + F(He(u.value.max_text_read_bytes)) + "）。当前配额：最多保留 " + F(g.value) + " 个 / " + F(He(_.value)) + "，每分钟最多上传 " + F(v.value) + " 次；超期自动分批清理。 ", 1)]),
					ae.value ? (B(), V("p", ax, " 云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : G("", !0),
					L(t_)?.role === "user" ? (B(), V("label", ox, [R(U("input", {
						type: "checkbox",
						"onUpdate:modelValue": t[15] ||= (e) => E.value = e,
						disabled: j.value
					}, null, 8, sx), [[hc, E.value]]), t[43] ||= W("保存到历史问答 · 不保存附件内容", -1)])) : G("", !0)
				])
			]),
			x.value ? (B(), V("section", cx, [U("div", lx, [
				U("strong", null, F(S.value ? "请选择指代对象" : k.value ? "正在追问" : "继续追问"), 1),
				U("a", {
					href: "#history/" + x.value.id,
					title: x.value.question
				}, F(x.value.question), 9, ux),
				U("button", {
					type: "button",
					class: "plain",
					disabled: j.value,
					onClick: T
				}, [q(L(Gl), { size: 14 }), t[46] ||= W("新话题 ", -1)], 8, dx)
			]), U("div", fx, [(B(!0), V(K, null, z(x.value.topics, (e) => (B(), V("button", {
				key: e.id,
				disabled: j.value,
				"aria-pressed": k.value === e.id,
				onClick: (t) => w(e.id)
			}, [W(F(e.name) + " ", 1), q(L(Vc), { size: 14 })], 8, px))), 128)), U("small", null, F(S.value ? "选中后确认上方问题，再点提问。" : k.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : G("", !0),
			U("div", mx, [U("section", hx, [
				M.value ? (B(), V("div", gx, [U("div", _x, [
					ne.value ? (B(), V("span", vx, "示例")) : G("", !0),
					U("h2", null, F(M.value), 1),
					N.value?.conversation?.parent_id && !S.value ? (B(), V("a", {
						key: 1,
						class: "tag",
						href: "#history/" + N.value.conversation.parent_id
					}, "承接上一问 · " + F(N.value.conversation.context_entity ? L(Zg)(N.value.conversation.context_entity) : "多项追问"), 9, yx)) : G("", !0)
				]), fe.value.length ? (B(), V("div", bx, [(B(!0), V(K, null, z(fe.value, (e) => (B(), V("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: [e.name, Ge(e.expires_at)].filter(Boolean).join(" · ")
				}, [e.kind === "image" ? (B(), H(L(ul), {
					key: 0,
					size: 13
				})) : (B(), H(L(sl), {
					key: 1,
					size: 13
				})), W(F(e.name), 1)], 8, xx))), 128))])) : G("", !0)])) : G("", !0),
				j.value ? (B(), V("div", Sx, [
					U("div", Cx, [U("div", wx, [
						q(L(Lc), { size: 20 }),
						W(F(se.value), 1),
						t[47] ||= U("span", { class: "dots" }, "…", -1)
					]), U("button", {
						type: "button",
						onClick: le
					}, "停止生成")]),
					oe.value.material ? (B(), V("p", Tx, F(oe.value.material), 1)) : G("", !0),
					oe.value.answer ? (B(), V("p", Ex, F(oe.value.answer), 1)) : G("", !0)
				])) : ee.value ? (B(), V("div", Dx, [
					t[48] ||= U("h3", null, "查询未完成", -1),
					U("p", null, F(ee.value), 1),
					x.value ? G("", !0) : (B(), V("p", Ox, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					U("button", { onClick: ue }, "重新查询")
				])) : G("", !0),
				S.value ? (B(), V("div", kx, [...t[49] ||= [U("h3", null, "需要补充", -1), U("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : G("", !0),
				N.value && re.value && !S.value ? (B(), V("div", {
					key: 4,
					innerHTML: L(Ly)(N.value)
				}, null, 8, Ax)) : G("", !0),
				(B(!0), V(K, null, z(Ne.value, ({ a: e, title: n, parts: r, keywords: i }) => (B(), V("article", {
					class: "panel answer-card",
					key: n
				}, [
					U("div", jx, [U("div", Mx, [
						U("span", Nx, [q(L(Ll), { size: 18 })]),
						U("h2", null, F(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (B(), V("span", {
							key: 0,
							class: o(["verdict", e.status])
						}, [e.status === "answered" ? (B(), H(L(Yc), {
							key: 0,
							size: 15
						})) : G("", !0), W(F(L(u_)[e.status] || e.status), 1)], 2)) : G("", !0)
					]), q(z_, { text: "复制回答" }, {
						default: Gn(() => [U("button", {
							class: "plain",
							"aria-label": "复制回答",
							onClick: (t) => nt([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
						}, [q(L(tl), { size: 17 })], 8, Px)]),
						_: 2
					}, 1024)]),
					e.lead && e.lead.text !== e.answer ? (B(), V("section", Fx, [
						t[50] ||= U("h3", null, "Lingshu · 要点摘录", -1),
						U("p", Ix, F(e.lead.text), 1),
						(B(!0), V(K, null, z(e.lead.citations, (t) => (B(), V("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + F(e.citations.findIndex((e) => e.id === t) + 1), 9, Lx))), 128))
					])) : G("", !0),
					e.material_answer ? (B(), V("section", Rx, [
						t[51] ||= U("h3", null, "附件解读 · Lingshu-32B", -1),
						U("p", zx, F(e.material_answer), 1),
						t[52] ||= U("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : G("", !0),
					e.trace.lingshu?.material_notice && [
						"fallback",
						"local_only",
						"cancelled",
						"revoked"
					].includes(e.trace.lingshu?.material) ? (B(), V("p", Bx, F(e.trace.lingshu.material_notice), 1)) : e.trace.lingshu?.material === "fallback" ? (B(), V("p", Vx, " 附件解读未完成，可查看下方原始附件。 ")) : G("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (B(), V("p", Hx, F(e.trace.lingshu?.answer_notice || "云端生成未完成或未通过出处核验，已使用本地资料摘要。"), 1)) : G("", !0),
					e.trace.attachments?.embedding?.notice ? (B(), V("p", Ux, F(e.trace.attachments.embedding.notice), 1)) : G("", !0),
					(B(!0), V(K, null, z(r, (t, n) => (B(), V("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (B(), V("h3", Wx, F(n + 1) + ". " + F(t.question), 1)) : G("", !0),
						t.trace.decision?.mode ? (B(), V("small", Gx, F(L(Fy)(t.trace)), 1)) : G("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (B(), V("p", Kx, F(t.answer), 1)) : (B(), V("p", qx, "知识库未检索到直接依据。")),
						t.claims.length ? (B(), V("div", Jx, [t.trace.paths?.length && t.trace.entities.length ? (B(), V("a", {
							key: 0,
							class: "proof-link",
							href: ze(t.trace)
						}, "查看证据路径 →", 8, Yx)) : G("", !0), (B(!0), V(K, null, z(Re(t, e), (e) => (B(), V("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							U("b", null, F(e.n), 1),
							W(F(L(y_)(e)) + " · 第 " + F(e.id.split(".").pop()) + " 段 ", 1),
							q(L(Vc), { size: 14 })
						], 8, Xx))), 128))])) : G("", !0)
					]))), 128)),
					e.status === "answered" && i.length && L(Gg).textbooks?.books ? (B(), V("div", Zx, [
						q(L(Wc), { size: 16 }),
						t[53] ||= W(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (B(), V("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(L(Zg)(i[0]))
						}, "语义查原文 ↗", 8, Qx)) : G("", !0),
						(B(!0), V(K, null, z(i, (e) => (B(), V("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(L(Zg)(e))
						}, F(L(Zg)(e)) + " ↗", 9, $x))), 128))
					])) : G("", !0),
					U("details", eS, [U("summary", null, [
						t[54] ||= U("span", { class: "trace-title" }, "检索过程", -1),
						U("span", null, F(e.trace.selected?.toUpperCase() || "分流") + "　·　" + F(e.trace.elapsed_ms) + " ms", 1),
						q(L(Xc), { size: 16 })
					]), (B(!0), V(K, null, z(r, (e, t) => (B(), V("div", {
						key: t,
						class: "trace-inner"
					}, [
						U("b", null, F(t + 1) + "　" + F(e.trace.selected?.toUpperCase() || "未检索") + "　" + F(e.trace.generator) + "　" + F(e.trace.entities.map(L(Zg)).join("、")), 1),
						U("div", { innerHTML: L(Iy)(e.trace) }, null, 8, tS),
						e.trace.candidates ? (B(), V("p", nS, " 召回 " + F(e.trace.candidates.retrieved) + " 段，候选 " + F(e.trace.candidates.eligible) + " 段。 ", 1)) : G("", !0),
						U("p", rS, F(e.trace.fallback ? "图服务不可用，已回退。" : "") + F(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + F(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						U("div", { innerHTML: L(Py)(e.trace) }, null, 8, iS),
						(B(!0), V(K, null, z(e.trace.paths, (e, t) => (B(), V("div", {
							class: "edge",
							key: t
						}, [
							U("a", { href: "#wiki/" + e.from }, F(L(Zg)(e.from)), 9, aS),
							W(" → " + F(e.predicate) + " → ", 1),
							U("a", { href: "#wiki/" + e.to }, F(L(Zg)(e.to)), 9, oS),
							U("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, sS)
						]))), 128))
					]))), 128))])
				]))), 128)),
				N.value && Pe.value.length ? (B(), V("section", cS, [
					U("div", lS, [U("h3", null, [q(L(Sl), { size: 19 }), t[55] ||= W("附件参考", -1)]), U("small", uS, F(N.value?.trace?.attachments?.ranking === "wemm-embedding" ? "已授权云端向量排序" : "本地读取") + " · " + F(Pe.value.length) + " 条", 1)]),
					t[56] ||= U("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					Fe.value.length ? (B(), V("div", dS, [(B(!0), V(K, null, z(Fe.value, (e) => (B(), V("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: [e.name, Ge(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [U("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, pS), U("span", null, F(e.name), 1)], 8, fS))), 128))])) : G("", !0),
					Ie.value.length ? (B(), V("div", mS, [(B(!0), V(K, null, z(Ie.value, (e) => (B(), V("article", {
						class: "attachment-text",
						key: e.id
					}, [U("div", hS, [U("a", {
						href: e.url,
						title: [e.name, Ge(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [q(L(sl), { size: 15 }), W(F(e.name), 1)], 8, gS), U("small", _S, F(e.match === "preview" ? "正文预览" : e.section), 1)]), U("p", null, F(e.text), 1)]))), 128))])) : G("", !0),
					Le.value.length ? (B(), V("div", vS, [(B(!0), V(K, null, z(Le.value, (e) => (B(), V("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: [e.name, Ge(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [q(L(sl), { size: 15 }), W(F(e.name), 1)], 8, yS))), 128))])) : G("", !0)
				])) : N.value && fe.value.length ? (B(), V("section", bS, [U("h3", null, [q(L(Sl), { size: 19 }), t[57] ||= W("附件参考", -1)]), t[58] ||= U("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : G("", !0),
				U("section", xS, [t[59] ||= U("h3", null, "术语速查", -1), U("div", SS, [(B(!0), V(K, null, z([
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
				].filter((e) => L(Xg).has(e)), (e) => (B(), V("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, F(L(Zg)(e)), 9, CS))), 128))])])
			]), U("aside", wS, [U("section", TS, [U("div", ES, [U("h3", null, [q(L(pl), { size: 19 }), t[60] ||= W("推荐问题", -1)]), U("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => ie.value = 1 - ie.value
			}, [q(L(kl), { size: 14 }), t[61] ||= W("换一换", -1)])]), q(Ws, {
				name: "page",
				mode: "out-in"
			}, {
				default: Gn(() => [(B(), V("div", { key: ie.value }, [(B(!0), V(K, null, z(Oe.value, (e) => (B(), V("button", {
					class: "example",
					disabled: j.value || Te.value,
					key: e,
					"data-ask": e,
					onClick: (t) => et(e)
				}, [W(F(s[e]), 1), q(L(Vc), { size: 16 })], 8, DS))), 128))]))]),
				_: 1
			})]), U("a", OS, [
				U("div", kS, [t[62] ||= U("small", null, "PTB-XL　/　00009", -1), q(L(Vc), { size: 20 })]),
				t[63] ||= U("h3", null, "从一段心电波形开始", -1),
				te.value ? (B(), H($y, {
					key: 0,
					wave: te.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : G("", !0),
				t[64] ||= U("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-be0be4a8"]]);
// src/Wiki.vue
Y();
var MS = { class: "heading" }, NS = { key: 0 }, PS = {
	key: 1,
	class: "muted"
}, FS = { class: "grid reverse" }, IS = { class: "panel directory" }, LS = { class: "search-field" }, RS = {
	key: 0,
	id: "catalog-error",
	class: "muted",
	role: "alert"
}, zS = {
	key: 1,
	class: "list",
	id: "terms"
}, BS = ["data-wiki", "onClick"], VS = { key: 0 }, HS = { key: 1 }, US = {
	id: "entry",
	class: "stack"
}, WS = {
	key: 0,
	class: "panel"
}, GS = { class: "panel" }, KS = { class: "spread" }, qS = { class: "tag" }, JS = ["href"], YS = {
	key: 0,
	class: "tag warn"
}, XS = { class: "muted" }, ZS = ["data-ref"], QS = ["data-ref"], $S = { class: "panel" }, eC = { class: "spread" }, tC = { class: "tag" }, nC = ["href"], rC = {
	key: 0,
	class: "network"
}, iC = ["href"], aC = { class: "predicate" }, oC = ["data-ref"], sC = ["href"], cC = {
	key: 1,
	class: "muted"
}, lC = { class: "row line" }, uC = ["href"], dC = {
	key: 2,
	class: "loading"
}, fC = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ xt(null), a = /* @__PURE__ */ xt([]), s = /* @__PURE__ */ I("本地发布记录"), c = /* @__PURE__ */ I(""), l = J(() => [...new Set(Kg.value.map((e) => e.kind))]), u = J(() => {
			let e = v_(r.value);
			return Kg.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => v_(t).includes(e))));
		}), d = J(() => new Set(i.value.definitions.map((e) => e.citation))), f = J(() => [...i.value.sections].sort((e, t) => Number(d.value.has(t.citation)) - Number(d.value.has(e.citation))));
		async function p() {
			c.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await Z(e), n = t.relations;
				if (Gg.value.neo4j === "ready") try {
					let r = await Z("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, s.value = "Neo4j") : (t = await Z(e), n = t.relations);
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
				c.value = e.message;
			}
		}
		function m(e) {
			location.hash = "wiki/" + e;
		}
		function h() {
			E_({ force: !0 }).catch(() => {});
		}
		return Ra(() => {
			E_().catch(() => {}), p();
		}), (e, g) => (B(), V("div", null, [U("div", MS, [g[2] ||= U("h1", null, "术语百科", -1), L(Gg).inventory && L(Yg) ? (B(), V("p", NS, F(L(Kg).length.toLocaleString()) + " 个术语 · " + F(L(Gg).published_sources.toLocaleString()) + " 条来源记录 · " + F(L(Gg).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : L(Gg).inventory && L(qg) ? (B(), V("p", PS, " 术语目录暂不可用；下方词条详情仍可读取。 ")) : G("", !0)]), U("div", FS, [U("aside", IS, [
			U("label", LS, [q(L(jl), { size: 17 }), R(U("input", {
				id: "filter",
				"onUpdate:modelValue": g[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[mc, r.value]])]),
			R(U("select", {
				id: "term-kind",
				"onUpdate:modelValue": g[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [g[3] ||= U("option", { value: "" }, "全部类别", -1), (B(!0), V(K, null, z(l.value, (e) => (B(), V("option", { key: e }, F(e), 1))), 128))], 512), [[_c, n.value]]),
			L(qg) ? (B(), V("p", RS, [W(" 术语目录加载失败：" + F(L(qg)) + " ", 1), U("button", {
				id: "retry-catalog",
				type: "button",
				onClick: h
			}, "重试目录")])) : (B(), V("div", zS, [(B(!0), V(K, null, z(u.value, (e) => (B(), V("button", {
				class: o({ sel: e.id === L(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => m(e.id)
			}, [W(F(e.name) + " ", 1), U("small", null, F(e.id), 1)], 10, BS))), 128)), L(Jg) && !L(Yg) ? (B(), V("p", VS, "正在加载术语目录…")) : u.value.length ? G("", !0) : (B(), V("p", HS, "暂无匹配条目"))]))
		]), U("div", US, [c.value ? (B(), V("section", WS, [W(F(c.value) + " ", 1), U("button", { onClick: p }, "重试")])) : i.value ? (B(), V(K, { key: 1 }, [U("section", GS, [
			U("div", KS, [U("h2", null, [W(F(i.value.name) + " ", 1), U("span", qS, F(i.value.kind), 1)]), U("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [g[4] ||= W("围绕此术语提问 ", -1), q(L(zc), { size: 16 })], 8, JS)]),
			i.value.kind === "HPO 关联索引" ? (B(), V("p", YS, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : G("", !0),
			U("p", XS, "名称与别名　" + F(i.value.aliases.join(" / ")), 1),
			(B(!0), V(K, null, z(f.value, (e) => (B(), V("div", {
				class: "line",
				key: e.citation
			}, [
				U("small", null, F(d.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				U("p", null, F(e.text), 1),
				U("button", {
					class: "ref",
					"data-ref": e.citation
				}, F(L(y_)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, ZS)
			]))), 128)),
			(B(!0), V(K, null, z(i.value.misconceptions, (e) => (B(), V("blockquote", { key: e.citation }, [W(" 易混点　" + F(e.text) + " ", 1), U("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, QS)]))), 128))
		]), U("section", $S, [
			U("div", eC, [
				U("h2", null, [q(L(Wl), { size: 21 }), g[5] ||= W("关系图谱", -1)]),
				U("span", tC, F(s.value), 1),
				U("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, nC)
			]),
			a.value.length ? (B(), V("div", rC, [(B(!0), V(K, null, z(a.value, (e, n) => (B(), V("div", {
				class: "connection",
				key: n
			}, [
				U("a", {
					class: o(["concept", { selected: e.from === L(t) }]),
					href: "#wiki/" + e.from
				}, [U("small", null, F(L(Xg).get(e.from)?.kind), 1), U("b", null, F(L(Zg)(e.from)), 1)], 10, iC),
				U("div", aC, [
					U("span", null, F(e.relation), 1),
					g[6] ||= U("div", { class: "arrow" }, null, -1),
					U("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, oC)
				]),
				U("a", {
					class: o(["concept", { selected: e.to === L(t) }]),
					href: "#wiki/" + e.to
				}, [U("small", null, F(L(Xg).get(e.to)?.kind), 1), U("b", null, F(L(Zg)(e.to)), 1)], 10, sC)
			]))), 128))])) : (B(), V("p", cC, "暂无已发布的关系。")),
			U("div", lC, [g[7] ||= W(" 同段出现 ", -1), (B(!0), V(K, null, z(i.value.related, (e) => (B(), V("a", {
				key: e,
				href: "#wiki/" + e
			}, F(L(Zg)(e)), 9, uC))), 128))])
		])], 64)) : (B(), V("p", dC, "正在查找术语…"))])])]));
	}
};
// src/Books.vue
Y();
var pC = { class: "books-page stack" }, mC = { class: "heading" }, hC = { key: 0 }, gC = { class: "picker" }, _C = ["value"], vC = ["disabled"], yC = ["value"], bC = { class: "primary" }, xC = { class: "row semantic-options" }, SC = { key: 0 }, CC = { key: 1 }, wC = {
	class: "row",
	id: "examples"
}, TC = ["onClick"], EC = {
	key: 0,
	role: "alert"
}, DC = { class: "spread" }, OC = { id: "total" }, kC = {
	key: 0,
	class: "muted"
}, AC = {
	key: 1,
	class: "muted"
}, jC = {
	class: "stack",
	id: "blocks"
}, MC = { class: "spread" }, NC = { class: "tag" }, PC = { key: 0 }, FC = { lang: "en" }, IC = { class: "spread line" }, LC = { class: "row" }, RC = ["href"], zC = ["href"], BC = ["href"], VC = { key: 0 }, HC = {
	key: 2,
	class: "row pager"
}, UC = ["disabled"], WC = ["disabled"], GC = {
	key: 2,
	id: "catalog"
}, KC = ["href"], qC = { class: "cover" }, JC = { class: "muted" }, YC = { class: "spread" }, XC = { class: "panel" }, ZC = ["href"], QC = ["href"], $C = /*#__PURE__*/ D_({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ I(t.get("book") || ""), r = /* @__PURE__ */ I(t.get("chapter") || ""), a = /* @__PURE__ */ I(t.get("q") || ""), o = /* @__PURE__ */ I(t.get("semantic") === "true"), s = Number(t.get("offset") || 0), c = /* @__PURE__ */ xt({}), l = /* @__PURE__ */ xt(), u = /* @__PURE__ */ xt(), d = /* @__PURE__ */ I(""), f = J(() => c.value[n.value]?.chapters || {}), p = [
			ll,
			Rl,
			Gc,
			Lc,
			qc,
			Pl
		];
		function m(e = {}) {
			return "/ui/books.html?" + new URLSearchParams(e);
		}
		function h() {
			location.href = m({
				book: n.value,
				chapter: r.value,
				q: a.value.trim(),
				...o.value && a.value.trim() ? { semantic: "true" } : {}
			});
		}
		function g(e) {
			location.href = m({
				...Object.fromEntries(t),
				offset: s + e
			});
		}
		Ra(async () => {
			try {
				let e = await Z("/api/textbooks");
				if (l.value = e, c.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !c.value[n.value] || r.value && !f.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || a.value) && (t.set("limit", 8), u.value = await Z("/api/textbooks/search?" + t));
			} catch (e) {
				d.value = e.message;
			}
		});
		function _(e) {
			a.value = e, h();
		}
		return (e, t) => (B(), V("div", pC, [
			U("div", mC, [t[7] ||= U("h1", null, "开放教材库", -1), l.value ? (B(), V("p", hC, F(Object.keys(c.value).length) + " 本教材 · " + F(l.value.chapters) + " 章 · " + F(l.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : G("", !0)]),
			U("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: xc(h, ["prevent"])
			}, [
				U("div", gC, [
					U("label", null, [t[9] ||= W("教材", -1), R(U("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= U("option", { value: "" }, "全部教材", -1), (B(!0), V(K, null, z(c.value, (e, t) => (B(), V("option", {
						value: t,
						key: t
					}, F(e.name), 9, _C))), 128))], 544), [[_c, n.value]])]),
					U("label", null, [t[11] ||= W("章节", -1), R(U("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= U("option", { value: "" }, "全部章节", -1), (B(!0), V(K, null, z(f.value, (e, t) => (B(), V("option", {
						key: t,
						value: t
					}, " 第 " + F(e.number) + " 章 · " + F(e.name), 9, yC))), 128))], 8, vC), [[_c, r.value]])]),
					U("label", null, [t[12] ||= W("正文检索", -1), R(U("input", {
						"onUpdate:modelValue": t[3] ||= (e) => a.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[mc, a.value]])]),
					U("button", bC, [q(L(jl), { size: 16 }), t[13] ||= W("检索", -1)])
				]),
				U("div", xC, [
					U("label", null, [R(U("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => o.value = e
					}, null, 512), [[hc, o.value]]), t[14] ||= W(" WeMM 语义检索", -1)]),
					l.value?.vectors ? (B(), V("small", SC, "已索引 " + F(l.value.vectors.indexed.toLocaleString()) + " / " + F(l.value.count.toLocaleString()) + " 段", 1)) : G("", !0),
					o.value ? (B(), V("small", CC, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : G("", !0)
				]),
				U("div", wC, [t[15] ||= U("small", null, "常用主题", -1), (B(), V(K, null, z([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => U("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => _(e)
				}, F(e), 9, TC)), 64))])
			], 32),
			d.value ? (B(), V("p", EC, [W(F(d.value) + " ", 1), t[16] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)])) : u.value ? (B(), V(K, { key: 1 }, [
				U("div", DC, [U("h2", OC, F(u.value.total ? (u.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + u.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= U("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				u.value.vectors && !u.value.vectors.candidates ? (B(), V("p", kC, " 未取得可用的语义候选，已按关键词搜索。 ")) : G("", !0),
				u.value.vectors?.status === "partial" ? (B(), V("p", AC, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : G("", !0),
				U("div", jC, [(B(!0), V(K, null, z(u.value.items, (e) => (B(), V("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					U("div", MC, [U("h3", null, F(c.value[e.book].name) + " · 第 " + F(c.value[e.book].chapters[e.chapter].number) + " 章 " + F(c.value[e.book].chapters[e.chapter].name), 1), U("span", NC, "本地段号 " + F(e.seq), 1)]),
					U("small", null, F(e.part) + "　" + F(e.heading), 1),
					e.summary ? (B(), V("blockquote", PC, "中文摘要　" + F(e.summary), 1)) : G("", !0),
					U("p", FC, F(e.body), 1),
					U("div", IC, [U("small", null, F(c.value[e.book].title) + " · Open RN · " + F(c.value[e.book].year) + " · CC BY 4.0", 1), U("div", LC, [
						U("a", { href: m({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, RC),
						U("a", { href: m({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, zC),
						U("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, BC)
					])])
				]))), 128)), u.value.items.length ? G("", !0) : (B(), V("p", VC, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				u.value.total > 8 || L(s) ? (B(), V("div", HC, [
					U("button", {
						id: "prev",
						disabled: L(s) < 8,
						onClick: t[5] ||= (e) => g(-8)
					}, [q(L(Zc), { size: 17 }), t[18] ||= W("上一页", -1)], 8, UC),
					W(F(1 + Math.floor(L(s) / 8)) + " / " + F(Math.ceil(u.value.total / 8)), 1),
					U("button", {
						id: "next",
						disabled: L(s) + 8 >= u.value.total,
						onClick: t[6] ||= (e) => g(8)
					}, [t[19] ||= W(" 下一页", -1), q(L(Qc), { size: 17 })], 8, WC)
				])) : G("", !0)
			], 64)) : l.value ? (B(), V("div", GC, [(B(!0), V(K, null, z(Object.entries(c.value), ([e, t], n) => (B(), V("a", {
				class: "panel bookcard",
				key: e,
				href: m({ book: e }),
				style: i({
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
			}, [U("div", qC, [(B(), H(Ar(p[n]), {
				size: 42,
				"stroke-width": 1.35
			})), U("span", null, "OPEN RN　/　0" + F(n + 1), 1)]), U("div", null, [
				U("small", null, F(t.year) + " · " + F(t.edition) + " edition", 1),
				U("h2", null, F(t.name), 1),
				U("div", JC, F(t.title), 1),
				U("div", YC, [W(F(Object.keys(t.chapters).length) + " 章 · " + F(t.count.toLocaleString()) + " 段 ", 1), q(L(zc), { size: 17 })])
			])], 12, KC))), 128))])) : G("", !0),
			t[22] ||= U("div", { class: "spread" }, [U("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), U("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			U("details", XC, [
				t[20] ||= U("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= U("p", null, [
					W(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					U("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					W("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(B(!0), V(K, null, z(c.value, (e) => (B(), V("p", { key: e.url }, [
					U("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, F(e.title), 9, ZC),
					W(" · " + F(e.year) + " · " + F(e.editors.join(" & ")) + " (eds.) · ", 1),
					U("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, QC)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]);
// src/Ecg.vue
Y();
var ew = {
	key: 0,
	class: "panel"
}, tw = {
	key: 1,
	class: "grid ecg-view"
}, nw = { class: "panel" }, rw = { class: "spread" }, iw = { class: "row" }, aw = ["disabled"], ow = ["value"], sw = {
	key: 0,
	value: "file",
	disabled: ""
}, cw = ["value"], lw = {
	id: "waveSource",
	class: "muted"
}, uw = {
	class: "wave",
	id: "plot"
}, dw = { class: "spread line" }, fw = ["href"], pw = { class: "panel" }, mw = { id: "prediction" }, hw = { class: "muted" }, gw = { class: "spread" }, _w = { class: "meter" }, vw = { class: "spread" }, yw = ["href"], bw = { key: 1 }, xw = { key: 0 }, Sw = {
	key: 1,
	class: "line"
}, Cw = { class: "panel" }, ww = { class: "row" }, Tw = ["disabled"], Ew = {
	id: "importStatus",
	role: "status"
}, Dw = {
	key: 2,
	class: "loading"
}, Ow = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ I("0,1,2"), r = /* @__PURE__ */ I(t), a = /* @__PURE__ */ I([]), o = /* @__PURE__ */ I({}), s = /* @__PURE__ */ xt(), c = /* @__PURE__ */ xt(), l = /* @__PURE__ */ I(), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I(""), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(null), h = [];
		function g() {
			h.forEach((e) => e()), h = m.value ? [...m.value.querySelectorAll(".panel")].map((e) => Dy(e, 2.4)) : [];
		}
		let _ = J(() => n.value === "all" ? c.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function v() {
			f.value = "";
			try {
				[a.value, o.value, s.value] = await Promise.all([
					Z("/api/samples"),
					Z("/api/ecg/model"),
					Z("/api/samples/" + encodeURIComponent(t))
				]), c.value = s.value, await Fn(), g();
			} catch (e) {
				f.value = e.message;
			}
		}
		function y() {
			r.value === t ? (c.value = s.value, d.value = "", n.value = "0,1,2", xv(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
		}
		function b() {
			let e = document.createElement("a");
			e.href = URL.createObjectURL(new Blob([JSON.stringify(s.value.wave)], { type: "application/json" })), e.download = t + ".json", e.click(), setTimeout(() => URL.revokeObjectURL(e.href), 3e3);
		}
		async function x(e) {
			let t = e.target.files[0];
			if (t) {
				u.value = !0, d.value = "正在校验波形并计算候选标签…";
				try {
					if (t.size > 15e5) throw Error("请选择小于 1.5 MB 的教学波形。");
					let e = JSON.parse(await t.text()), i = await Z("/api/ecg/analyze", e);
					c.value = {
						wave: e,
						inference: i,
						filename: t.name
					}, r.value = "file", n.value = "0,1,2", d.value = "已完成导入分析。导出示例仅提供公开样例的格式。";
				} catch (e) {
					d.value = "导入失败，仍显示上一份波形和标签。" + (e instanceof SyntaxError ? "文件不是有效的 JSON。" : e.message);
				} finally {
					u.value = !1, e.target.value = "";
				}
			}
		}
		return Ra(() => {
			E_().catch(() => {}), v();
		}), Ha(() => h.forEach((e) => e())), (e, h) => (B(), V("div", null, [h[16] ||= U("div", { class: "heading" }, [U("h1", null, "十二导联心电样例"), U("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), f.value ? (B(), V("section", ew, [W(F(f.value) + " ", 1), U("button", { onClick: v }, "重试")])) : c.value ? (B(), V("div", tw, [U("section", nw, [
			U("div", rw, [U("div", iw, [R(U("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: u.value,
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				onChange: y
			}, [(B(!0), V(K, null, z(a.value, (e) => (B(), V("option", {
				value: e.id,
				key: e.id
			}, F(e.id.toUpperCase()), 9, ow))), 128)), r.value === "file" ? (B(), V("option", sw, "已导入教学波形")) : G("", !0)], 40, aw), [[_c, r.value]]), R(U("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e
			}, [
				h[4] ||= U("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				h[5] ||= U("option", { value: "3,4,5" }, "加压导联", -1),
				h[6] ||= U("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				h[7] ||= U("option", { value: "all" }, "全部 12 导联", -1),
				(B(!0), V(K, null, z(c.value.wave.leads, (e, t) => (B(), V("option", {
					key: t,
					value: String(t)
				}, F(e), 9, cw))), 128))
			], 512), [[_c, n.value]])]), U("button", {
				class: "btn",
				onClick: h[2] ||= (e) => p.value = !p.value
			}, [(B(), H(Ar(p.value ? L(Cl) : L(wl)), { size: 15 })), W(F(p.value ? "停止扫描" : "扫描波形"), 1)])]),
			U("p", lw, F(r.value === "file" ? "当前显示导入文件 " + c.value.filename : "当前显示公开样例 " + L(t).toUpperCase()), 1),
			U("div", uw, [(B(), H($y, {
				key: n.value + r.value,
				wave: c.value.wave,
				indices: _.value,
				playing: p.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			U("div", dw, [h[8] ||= U("small", null, "10 秒　/　100 Hz　/　mV", -1), R(U("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: s.value.source
			}, "PTB-XL 1.0.3 ↗", 8, fw), [[Xs, r.value !== "file"]])])
		]), U("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: m
		}, [U("section", pw, [U("h2", null, [q(L(Al), { size: 20 }), h[9] ||= W("模型候选标签", -1)]), U("div", mw, [
			U("p", hw, F(c.value.inference.model_version || o.value.status) + " · 分数非诊断概率", 1),
			(B(!0), V(K, null, z(c.value.inference.candidates, (e) => (B(), V("div", {
				class: "line",
				key: e.entity
			}, [
				U("div", gw, [U("b", null, F(e.label) + "　" + F(L(Zg)(e.entity)), 1), U("strong", null, F(e.score.toFixed(3)), 1)]),
				U("div", _w, [U("i", { style: i({ width: e.score * 100 + "%" }) }, null, 4)]),
				U("div", vw, [U("small", null, "阈值 " + F(e.threshold.toFixed(3)), 1), e.wiki_url ? (B(), V("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, yw)) : (B(), V("span", bw, "暂无词条"))])
			]))), 128)),
			c.value.inference.candidates.length ? G("", !0) : (B(), V("p", xw, F(c.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			c.value.dataset_annotations ? (B(), V("details", Sw, [h[10] ||= U("summary", null, "数据集原始标注", -1), U("pre", null, F(JSON.stringify(c.value.dataset_annotations, null, 2)), 1)])) : G("", !0)
		])]), U("section", Cw, [
			h[13] ||= U("h3", null, "导入教学波形", -1),
			h[14] ||= U("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			U("div", ww, [U("button", {
				id: "save",
				onClick: b
			}, [q(L(rl), { size: 15 }), h[11] ||= W("导出示例", -1)]), U("button", {
				class: "primary",
				id: "open",
				onClick: h[3] ||= (e) => l.value.click(),
				disabled: u.value
			}, [q(L(Hl), { size: 15 }), h[12] ||= W("导入分析 ", -1)], 8, Tw)]),
			U("input", {
				ref_key: "file",
				ref: l,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: x
			}, null, 544),
			U("p", Ew, F(d.value), 1)
		])], 512)])) : (B(), V("div", Dw, [q(L(Lc)), h[15] ||= W("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function kw() {
	let e = (e) => document.getElementById(e), t = Wg(), n = t.channel(), r = {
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
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = ky(a?.url);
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
			let e = await Vg(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw Pg(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = Rg(e.headers.get("Retry-After"));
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
			t.current() && !Pg(e) && g(e);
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
Y();
var Aw = { class: "stack evaluate" }, jw = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return Ra(() => {
			t = kw();
		}), Ha(() => t?.()), (e, t) => (B(), V("div", Aw, [...t[0] ||= [U("div", { class: "spread" }, [U("div", null, [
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
		])], -1), Li("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
};
// src/Network.vue
Y();
var Mw = { class: "network-view" }, Nw = {
	key: 0,
	id: "catalog-warning",
	class: "panel",
	role: "alert"
}, Pw = {
	key: 1,
	class: "panel atlas"
}, Fw = { class: "spread atlas-tools" }, Iw = ["value"], Lw = ["value"], Rw = {
	class: "levels",
	"aria-label": "展开层数"
}, zw = [
	"data-depth",
	"aria-pressed",
	"onClick"
], Bw = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, Vw = {
	key: 0,
	class: "panel"
}, Hw = {
	key: 1,
	id: "exploreArea"
}, Uw = { class: "atlas-grid" }, Ww = { class: "map-wrap" }, Gw = { class: "map-key" }, Kw = { key: 0 }, qw = { class: "spread" }, Jw = { class: "tag" }, Yw = { class: "row map-nav" }, Xw = ["href"], Zw = ["href"], Qw = ["href"], $w = { key: 0 }, eT = ["data-index"], tT = ["data-select", "onClick"], nT = ["data-select", "onClick"], rT = ["data-ref"], iT = {
	key: 1,
	class: "muted"
}, aT = { class: "map-note" }, oT = { key: 2 }, sT = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = J(() => e.route.id || (Xg.value.has("QT") ? "QT" : Kg.value[0]?.id)), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ I(2), i = /* @__PURE__ */ xt(null), a = /* @__PURE__ */ xt(null), s = /* @__PURE__ */ I(""), c = /* @__PURE__ */ I(), l = /* @__PURE__ */ I(), u = J(() => i.value?.source === "sqlite"), d = 0, f = null;
		function p(e) {
			location.hash = "network/" + e.target.value;
		}
		function m(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(jy(e)) - [...n].indexOf(jy(t)));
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
			}, l.value && (l.value.scrollTop = 0);
		}
		async function h(e) {
			let o = ++d;
			r.value = e, i.value = null, s.value = "", a.value = null;
			try {
				let r = await Z("/api/explore/" + encodeURIComponent(t.value) + "?depth=" + e);
				if (o !== d) return;
				i.value = r, await Fn(), o === d && c.value && (Ny(c.value, r, n, m), f?.(), f = l.value ? Dy(l.value, 2.2) : null);
			} catch (e) {
				d === o && (s.value = e.message);
			}
		}
		function g() {
			E_({ force: !0 }).catch(() => {});
		}
		return Ra(() => {
			E_().catch(() => {}), t.value && h(n.size > 2 ? 3 : 2);
		}), Qn(t, (e) => {
			e && h(n.size > 2 ? 3 : 2);
		}), Ha(() => {
			d++, f?.();
		}), (e, d) => (B(), V("div", Mw, [
			d[6] ||= U("div", { class: "heading" }, [U("h1", null, "心电知识图谱"), U("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1),
			L(qg) ? (B(), V("p", Nw, [W(" 术语目录加载失败：" + F(L(qg)) + " ", 1), U("button", {
				type: "button",
				onClick: g
			}, "重试加载目录")])) : G("", !0),
			t.value ? (B(), V("section", Pw, [U("div", Fw, [
				U("label", null, [d[1] ||= W("中心术语 ", -1), U("select", {
					id: "origin",
					value: t.value,
					onChange: p
				}, [(B(!0), V(K, null, z(L(Kg), (e) => (B(), V("option", {
					key: e.id,
					value: e.id
				}, F(e.name) + " · " + F(e.id), 9, Lw))), 128))], 40, Iw)]),
				U("div", Rw, [(B(), V(K, null, z([
					1,
					2,
					3
				], (e) => U("button", {
					key: e,
					"data-depth": e,
					"aria-pressed": r.value === e,
					onClick: (t) => h(e)
				}, F(e) + " 层 ", 9, zw)), 64))]),
				U("span", Bw, F(i.value ? (u.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : s.value ? "读取失败" : "正在查询…"), 1)
			]), s.value ? (B(), V("p", Vw, [W(F(s.value) + " ", 1), U("button", {
				id: "reloadMap",
				onClick: d[0] ||= (e) => h(r.value)
			}, "重试")])) : i.value ? (B(), V("div", Hw, [U("div", Uw, [U("div", Ww, [
				(B(), V("svg", {
					ref_key: "svg",
					ref: c,
					id: "atlasSVG",
					"aria-label": "术语关系图"
				}, null, 512)),
				U("div", Gw, [
					d[2] ||= U("span", null, "中心", -1),
					d[3] ||= U("span", null, "直接关联", -1),
					d[4] ||= U("span", null, "间接关联", -1),
					L(n).size ? (B(), V("span", Kw, "引用路径")) : G("", !0)
				]),
				d[5] ||= U("div", { class: "zoom" }, [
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
				ref: l,
				"aria-live": "polite"
			}, [a.value ? (B(), V(K, { key: 0 }, [
				U("div", qw, [U("h2", null, F(a.value.n.name), 1), U("span", Jw, F(a.value.n.kind), 1)]),
				U("div", Yw, [
					U("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, Xw),
					U("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, Zw),
					a.value.n.id === t.value ? G("", !0) : (B(), V("a", {
						key: 0,
						href: "#network/" + a.value.n.id
					}, "设为中心 →", 8, Qw))
				]),
				(B(!0), V(K, null, z(a.value.groups, (e) => (B(), V("section", {
					key: a.value.n.id + e.path,
					class: o({ "route-proof": e.path })
				}, [
					U("h3", null, F(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
					e.path && L(n).size !== e.list.length ? (B(), V("small", $w, "当前层数或版本未覆盖全部引用，请重新核对。")) : G("", !0),
					(B(!0), V(K, null, z(e.list, (e) => (B(), V("div", {
						key: L(jy)(e),
						"data-index": [...L(n)].indexOf(L(jy)(e)) + 1,
						class: o(["fact", { picked: e === a.value.focus }])
					}, [U("div", null, [
						U("button", {
							class: "textbtn",
							"data-select": e.from,
							onClick: (t) => a.value.select(e.from)
						}, F(L(Zg)(e.from)), 9, tT),
						U("span", null, F(e.predicate) + " → ", 1),
						U("button", {
							class: "textbtn",
							"data-select": e.to,
							onClick: (t) => a.value.select(e.to)
						}, F(L(Zg)(e.to)), 9, nT)
					]), U("button", {
						class: "ref",
						"data-ref": e.support
					}, " 关系依据 · 第 " + F(e.support.split(".").pop()) + " 段 ↗ ", 9, rT)], 10, eT))), 128)),
					!e.path && !e.list.length ? (B(), V("p", iT, "还没有已发布的关系。")) : G("", !0)
				], 2))), 128))
			], 64)) : G("", !0)], 512)]), U("div", aT, " 拖动节点可调整布局，拖动空白处可平移。" + F(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + F(u.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : G("", !0)])) : (B(), V("p", oT, "暂无已发布的术语。"))
		]));
	}
}, cT = {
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
}, lT = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, uT = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, dT = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function fT(e) {
	return cT[e] || `未识别原因（${e || "unknown"}）`;
}
function pT(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function mT(e) {
	return e === "withdrawn" || e === "superseded";
}
function hT(e) {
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
function gT(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: pT(t).map((e) => ({
			code: e,
			label: fT(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: fT(t)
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
async function _T(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await Vg(() => t(e, n), {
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
async function vT(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function yT(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = gT(t);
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
Y();
var bT = ["open"], xT = { class: "form-grid" }, ST = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], CT = { id: "entityKeys" }, wT = ["value"], TT = { class: "form-grid" }, ET = ["data-key", "onUpdate:modelValue"], DT = ["onUpdate:modelValue"], OT = ["onClick"], kT = { class: "form-grid" }, AT = ["onUpdate:modelValue"], jT = ["onUpdate:modelValue"], MT = ["value"], NT = ["data-key", "onUpdate:modelValue"], PT = { class: "form-grid" }, FT = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], IT = ["onClick"], LT = ["onClick"], RT = ["onClick"], zT = {
	class: "edit-error",
	role: "status"
}, BT = {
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
		return (t, n) => (B(), V("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= U("summary", null, "编辑资料并另存草稿", -1),
			U("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + F(i.value ? "表单" : " JSON"), 1),
			R(U("div", {
				class: "fields",
				onInput: v
			}, [
				U("div", xT, [(B(), V(K, null, z(c, (t, n) => U("label", { key: n }, [W(F(t), 1), R(U("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, ST), [[vc, p.value[n]]])])), 64))]),
				n[6] ||= U("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				U("datalist", CT, [(B(!0), V(K, null, z(p.value.entities, (e, t) => (B(), V("option", {
					value: e.id,
					key: t
				}, F(e.name), 9, wT))), 128))]),
				(B(!0), V(K, null, z(p.value.entities, (e, t) => (B(), V("fieldset", {
					class: "entity",
					key: t
				}, [
					U("legend", null, "实体 " + F(t + 1), 1),
					U("div", TT, [(B(), V(K, null, z(l, (t, n) => U("label", { key: n }, [W(F(t), 1), R(U("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, ET), [[mc, e[n]]])])), 64)), U("label", null, [n[3] ||= W("别名（每行一个，可选）", -1), R(U("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, DT), [[mc, e.aliases]])])]),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, OT)
				]))), 128)),
				U("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(B(!0), V(K, null, z(p.value.passages, (e, t) => (B(), V("fieldset", {
					class: "passage",
					key: t
				}, [
					U("legend", null, "证据段落 " + F(t + 1), 1),
					U("div", kT, [U("label", null, [n[4] ||= W("章节或页码", -1), R(U("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, AT), [[mc, e.section]])]), U("label", null, [n[5] ||= W("段落类型", -1), R(U("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(B(), V(K, null, z(s, (e, t) => U("option", {
						key: t,
						value: t
					}, F(e), 9, MT)), 64))], 40, jT), [[_c, e.kind]])])]),
					(B(), V(K, null, z(u, (t, n) => U("label", { key: n }, [W(F(t), 1), R(U("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, NT), [[mc, e[n]]])])), 64)),
					(B(!0), V(K, null, z(e.relations, (t, n) => (B(), V("fieldset", {
						class: "relation",
						key: n
					}, [
						U("legend", null, "关系 " + F(n + 1), 1),
						U("div", PT, [(B(), V(K, null, z(d, (e, n) => U("label", { key: n }, [W(F(e), 1), R(U("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, FT), [[mc, t[n]]])])), 64))]),
						U("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, IT)
					]))), 128)),
					U("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, LT),
					U("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, RT)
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
			], 544), [[Xs, !i.value]]),
			R(U("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Xs, i.value], [mc, a.value]]),
			U("p", zT, F(o.value), 1),
			U("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, bT));
	}
};
// src/BatchOutcome.vue
Y();
var VT = { class: "batch-outcome" }, HT = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, UT = { "data-batch-count": "created" }, WT = { "data-batch-count": "rejected" }, GT = { "data-batch-count": "skipped" }, KT = {
	key: 0,
	class: "muted"
}, qT = {
	key: 1,
	class: "batch-section"
}, JT = { class: "batch-items" }, YT = { key: 0 }, XT = { key: 1 }, ZT = ["title"], QT = {
	key: 2,
	class: "batch-section"
}, $T = { class: "batch-items" }, eE = {
	key: 0,
	class: "reason"
}, tE = {
	key: 3,
	class: "batch-section"
}, nE = { class: "batch-items" }, rE = { class: "reason" }, iE = /*#__PURE__*/ D_({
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
		let t = e, n = J(() => gT(t.result || {}));
		return (t, r) => (B(), V("div", VT, [
			U("div", HT, [
				U("span", null, [U("b", UT, F(n.value.createdCount), 1), W(" " + F(e.createdLabel), 1)]),
				U("span", null, [U("b", WT, F(n.value.rejectedCount), 1), r[0] ||= W(" 已拒绝", -1)]),
				U("span", null, [U("b", GT, F(n.value.skippedCount), 1), r[1] ||= W(" 已跳过", -1)])
			]),
			n.value.total ? G("", !0) : (B(), V("p", KT, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (B(), V("div", qT, [r[2] ||= U("h4", null, "已创建", -1), U("ul", JT, [(B(!0), V(K, null, z(n.value.ids, (t) => (B(), V("li", { key: t }, [e.createdMeta[t] ? (B(), V("span", YT, [W(F(e.createdMeta[t].source) + " ", 1), U("small", null, "v" + F(e.createdMeta[t].version), 1)])) : (B(), V("span", XT, "修订")), U("code", {
				class: "digest",
				title: t
			}, F(t), 9, ZT)]))), 128))])])) : G("", !0),
			n.value.rejectedCount ? (B(), V("div", QT, [r[3] ||= U("h4", null, "已拒绝", -1), U("ul", $T, [(B(!0), V(K, null, z(n.value.rejected, (e) => (B(), V("li", { key: e.source }, [
				U("b", null, F(e.source), 1),
				(B(!0), V(K, null, z(e.reasons, (e) => (B(), V("span", {
					key: e.code,
					class: "reason"
				}, [W(F(e.label) + " ", 1), U("code", null, F(e.code), 1)]))), 128)),
				e.reasons.length ? G("", !0) : (B(), V("span", eE, "未提供原因"))
			]))), 128))])])) : G("", !0),
			n.value.skippedCount ? (B(), V("div", tE, [r[4] ||= U("h4", null, "已跳过", -1), U("ul", nE, [(B(!0), V(K, null, z(n.value.skipped, (e) => (B(), V("li", { key: e.source }, [U("b", null, F(e.source), 1), U("span", rE, [W(F(e.label) + " ", 1), U("code", null, F(e.reason), 1)])]))), 128))])])) : G("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]);
// src/AdminJobs.vue
Y();
var aE = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, oE = { class: "row job-controls" }, sE = ["disabled"], cE = ["disabled"], lE = ["disabled"], uE = ["disabled"], dE = ["disabled"], fE = ["disabled"], pE = ["disabled"], mE = {
	key: 0,
	class: "warn"
}, hE = {
	key: 1,
	role: "alert",
	class: "warn"
}, gE = {
	key: 2,
	role: "alert",
	class: "line"
}, _E = {
	key: 3,
	class: "muted"
}, vE = {
	key: 4,
	id: "jobs-loaded"
}, yE = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, bE = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, xE = ["data-job-id"], SE = { class: "spread" }, CE = { class: "row" }, wE = { class: "tag" }, TE = {
	key: 0,
	class: "warn"
}, EE = { key: 0 }, DE = {
	key: 0,
	class: "warn"
}, OE = {
	key: 2,
	class: "muted"
}, kE = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, AE = ["disabled"], jE = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, ME = {
	key: 7,
	class: "muted"
}, NE = /*#__PURE__*/ D_({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = Wg(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ I([]), f = /* @__PURE__ */ I(!1), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(!1), h = /* @__PURE__ */ I(""), g = /* @__PURE__ */ I(""), _ = /* @__PURE__ */ I(!1), v = /* @__PURE__ */ I(!1), y = /* @__PURE__ */ I(""), b = /* @__PURE__ */ I(0), x = /* @__PURE__ */ I(""), S = /* @__PURE__ */ I(), C = /* @__PURE__ */ I({}), w = /* @__PURE__ */ I([]), T = /* @__PURE__ */ I(!1), E = (e) => e.state === "queued" || e.state === "running", D = J(() => d.value.filter(E).length), O = J(() => d.value.map((e) => ({
			...e,
			summary: yT(e)
		})));
		function k() {
			s && clearTimeout(s), s = null;
		}
		function A(e = 2e3) {
			r.disposed || _.value || (k(), s = r.timeout(() => {
				s = null, ne();
			}, e));
		}
		function j() {
			_.value = !0, k(), i.cancel(), p.value = !1, m.value = !1;
		}
		function M() {
			_.value = !1, ne();
		}
		async function N(e) {
			let t = e.filter((e) => !C.value[e]);
			if (!t.length) {
				w.value = [];
				return;
			}
			let n = o.start();
			T.value = !0;
			try {
				let { meta: e, failed: r } = await _T(t, (e, t) => Z("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
				if (!n.current()) return;
				C.value = {
					...C.value,
					...e
				}, w.value = r;
			} finally {
				n.current() && (T.value = !1), n.end();
			}
		}
		async function ee(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !C.value[e]);
			t.length ? await N(t) : w.value = [];
		}
		function te() {
			!T.value && w.value.length && N([...w.value]);
		}
		async function ne(e = !1) {
			e || k();
			let t = i.start();
			f.value ? m.value = !0 : p.value = !0;
			try {
				let r = await Vg(() => Z("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? A(2e3) : k(), ee(r);
			} catch (e) {
				if (Pg(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && A(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : Bg(u, e, {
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
		async function ie(e) {
			if (v.value) return;
			if (b.value > 0) {
				y.value = `维护队列已满，约 ${b.value} 秒后再试。`;
				return;
			}
			y.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = hT(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await Z("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), Qg(e === "import" ? "已提交导入任务" : "已提交维护任务"), A(600);
			} catch (e) {
				if (Pg(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && re(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function ae(e) {
			try {
				let t = await vT(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return Ra(() => ne(!0)), Ha(() => {
			c && clearInterval(c), k(), r.dispose();
		}), (e, t) => (B(), V("details", aE, [
			U("summary", null, "后台任务与维护反馈 · " + F(D.value) + " 项进行中", 1),
			t[8] ||= U("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			U("div", oE, [
				U("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: ae
				}, null, 40, sE),
				U("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => ie("import")
				}, " 提交导入任务 ", 8, cE),
				U("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => ie("vectors")
				}, " 构建向量 ", 8, lE),
				U("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => ie("graph")
				}, " 同步图谱任务 ", 8, uE),
				U("button", {
					type: "button",
					onClick: M,
					disabled: m.value
				}, "刷新任务", 8, dE),
				_.value ? (B(), V("button", {
					key: 1,
					type: "button",
					onClick: M
				}, "继续刷新")) : (B(), V("button", {
					key: 0,
					type: "button",
					onClick: j,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, fE))
			]),
			R(U("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, pE), [[mc, x.value]]),
			b.value ? (B(), V("p", mE, "维护队列已满，约 " + F(b.value) + " 秒后可重试。", 1)) : G("", !0),
			y.value ? (B(), V("p", hE, F(y.value), 1)) : G("", !0),
			h.value ? (B(), V("div", gE, [U("p", null, F(h.value), 1), U("button", {
				type: "button",
				onClick: t[4] ||= (e) => ne(!0)
			}, "重试")])) : G("", !0),
			!f.value && !h.value && p.value ? (B(), V("p", _E, "正在读取后台任务…")) : G("", !0),
			f.value ? (B(), V("div", vE, [d.value.length ? (B(), V("div", bE, [(B(!0), V(K, null, z(O.value, (e) => (B(), V("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [U("div", SE, [U("div", CE, [U("span", wE, F(L(lT)[e.state] || e.state), 1), U("b", null, F(L(uT)[e.kind] || e.kind), 1)]), U("small", null, F(new Date(e.created).toLocaleString()) + " · " + F(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (B(), V("p", TE, [W(" 失败：" + F(L(dT)[e.error] || e.error || "未知错误"), 1), e.error ? (B(), V("code", EE, F(e.error), 1)) : G("", !0)])) : e.summary?.import ? (B(), V(K, { key: 1 }, [e.summary.empty ? (B(), V("p", DE, F(e.summary.text), 1)) : G("", !0), q(iE, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (B(), V("p", OE, F(e.summary.text), 1)) : G("", !0)], 8, xE))), 128))])) : (B(), V("p", yE, "暂无后台任务。"))])) : G("", !0),
			w.value.length ? (B(), V("p", kE, [W(" 有 " + F(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), U("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: te
			}, F(T.value ? "正在重试…" : "重试读取来源信息"), 9, AE)])) : G("", !0),
			g.value && f.value ? (B(), V("div", jE, [
				t[5] ||= U("b", null, "任务刷新中断：", -1),
				W(F(g.value), 1),
				t[6] ||= U("br", null, null, -1),
				t[7] ||= U("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				U("button", {
					type: "button",
					onClick: M
				}, "立即刷新")
			])) : G("", !0),
			_.value ? (B(), V("p", ME, "已暂停自动刷新，后台任务仍在运行。")) : G("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]);
// src/AdminSourceApproval.vue
Y();
var PE = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, FE = { class: "spread" }, IE = ["disabled"], LE = {
	key: 0,
	class: "muted"
}, RE = {
	key: 1,
	role: "alert",
	class: "line"
}, zE = { class: "contract-top" }, BE = {
	id: "contract-list",
	class: "list contract-list"
}, VE = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], HE = { class: "tag" }, UE = { key: 0 }, WE = {
	key: 0,
	id: "contract-active"
}, GE = { class: "spread" }, KE = { class: "muted" }, qE = { class: "tag" }, JE = { key: 0 }, YE = {
	key: 0,
	role: "alert",
	class: "warn"
}, XE = {
	key: 1,
	class: "muted"
}, ZE = { key: 2 }, QE = {
	id: "contract-review-log",
	class: "review-log"
}, $E = { class: "tag" }, eD = {
	key: 3,
	class: "muted"
}, tD = { id: "contract-review" }, nD = { class: "row" }, rD = ["disabled"], iD = ["disabled"], aD = {
	key: 1,
	class: "muted"
}, oD = { class: "spread" }, sD = { key: 0 }, cD = {
	key: 1,
	class: "tag"
}, lD = {
	key: 2,
	class: "tag"
}, uD = { class: "muted" }, dD = { id: "contract-digest" }, fD = {
	key: 0,
	class: "muted"
}, pD = { class: "contract-fields" }, mD = { for: "contract-source-type" }, hD = ["disabled"], gD = { for: "contract-edition" }, _D = ["disabled"], vD = { for: "contract-responsible" }, yD = ["disabled"], bD = { class: "check-label" }, xD = ["disabled"], SD = { for: "contract-license" }, CD = ["disabled"], wD = ["for"], TD = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], ED = ["for"], DD = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], OD = ["for"], kD = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], AD = {
	key: 0,
	class: "muted"
}, jD = { class: "row" }, MD = ["disabled"], ND = ["disabled"], PD = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, FD = { key: 0 }, ID = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, LD = {
	key: 1,
	class: "muted"
}, RD = { id: "contract-batch-import" }, zD = ["disabled"], BD = ["disabled"], VD = { class: "row" }, HD = ["disabled"], UD = {
	key: 0,
	role: "alert",
	class: "warn"
}, WD = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, GD = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, KD = ["disabled"], qD = /*#__PURE__*/ D_({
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
		let n = e, r = t, i = Wg();
		Ha(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ I([]), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I(!1), f = /* @__PURE__ */ I(""), p = /* @__PURE__ */ I(!1), m = /* @__PURE__ */ I(!1), h = /* @__PURE__ */ I(""), g = /* @__PURE__ */ I(null), _ = /* @__PURE__ */ I(""), v = /* @__PURE__ */ I(""), y = /* @__PURE__ */ I(null), b = /* @__PURE__ */ I(""), x = /* @__PURE__ */ I({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ I(""), C = /* @__PURE__ */ I(!1), w = /* @__PURE__ */ I(""), T = /* @__PURE__ */ I(null), E = /* @__PURE__ */ I({}), D = /* @__PURE__ */ I([]), O = /* @__PURE__ */ I(!1), k = "", A = J(() => l.value.find((e) => e.digest === n.digest)), j = J(() => l.value.find((e) => e.digest === v.value) || A.value);
		function M(e) {
			return (e?.passages || []).map((e, t) => ({
				passage: t + 1,
				chapter: e.section || "",
				page: "",
				locator: ""
			}));
		}
		function N() {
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
		Qn([() => n.digest, () => A.value?.digest], () => {
			s.cancel(), v.value = "", N();
		}, { immediate: !0 }), Qn(x, () => {
			k && JSON.stringify(ne()) !== k && (y.value = null);
		}, { deep: !0 });
		async function ee(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await Vg(() => Z("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (Pg(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function te(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await Z("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!Pg(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		Qn(j, (e) => {
			e ? te(e) : g.value = null;
		}, { immediate: !0 });
		function ne() {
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
		async function re(e, t, n) {
			let r = s.start();
			try {
				return await Z(t, n, void 0, { signal: r.signal });
			} finally {
				r.end();
			}
		}
		async function ie() {
			if (m.value || !n.article?.source) return;
			m.value = !0, h.value = "";
			let e = ne(), t = JSON.stringify(e);
			try {
				let n = await re("preflight", "/api/admin/source-contracts/preflight", e);
				if (JSON.stringify(ne()) !== t) {
					h.value = "表单已更改，请重新预检。";
					return;
				}
				y.value = n, k = t, Qg(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				Pg(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
			} finally {
				m.value = !1;
			}
		}
		async function ae() {
			if (m.value || !n.article?.source) return;
			let e = n.article, t = n.digest;
			m.value = !0, h.value = "";
			try {
				let r = await re("register", "/api/admin/source-contracts", ne());
				if (n.article !== e || n.digest !== t) return;
				v.value = r.digest, Qg("来源契约已登记，等待审核"), await ee();
			} catch (e) {
				Pg(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function oe(e) {
			let t = j.value;
			if (m.value || !t) return;
			let n = t.source, r = t.digest;
			m.value = !0, h.value = "";
			try {
				if (await re("review", "/api/admin/source-contracts/" + encodeURIComponent(n) + "/" + encodeURIComponent(r) + "/review", {
					decision: e,
					note: b.value
				}), j.value?.source !== n || j.value?.digest !== r) return;
				Qg(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await ee();
			} catch (e) {
				Pg(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function se(e) {
			try {
				let t = await vT(e);
				if (t == null) return;
				S.value = t, w.value = "";
			} catch {
				w.value = "无法读取这个 JSON 文件。";
			}
		}
		async function ce(e, t) {
			if (!e.length) {
				D.value = [];
				return;
			}
			let { meta: n, failed: r } = await _T(e, (e, t) => Z("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
			t?.aborted || (E.value = {
				...E.value,
				...n
			}, D.value = r);
		}
		async function le() {
			if (O.value || !D.value.length) return;
			O.value = !0;
			let e = c.start();
			try {
				await ce([...D.value], e.signal);
			} finally {
				O.value = !1, e.end();
			}
		}
		async function ue() {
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
				let n = await Z("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await ce(n.created, t.signal), !t.current()))) return;
				Qg("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!Pg(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return Ra(() => ee(!0)), (e, t) => (B(), V("section", PE, [U("div", FE, [t[13] ||= U("div", null, [U("h3", { id: "source-approval-title" }, "来源审批与批次导入"), U("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), U("button", {
			type: "button",
			onClick: t[0] ||= (e) => ee(!0),
			disabled: d.value
		}, "刷新契约", 8, IE)]), d.value && !u.value ? (B(), V("p", LE, "正在读取来源契约…")) : f.value ? (B(), V("div", RE, [U("p", null, F(f.value), 1), U("button", {
			type: "button",
			onClick: t[1] ||= (e) => ee(!0)
		}, "重试")])) : (B(), V(K, { key: 2 }, [
			U("div", zE, [U("div", null, [t[15] ||= U("h4", null, "契约列表", -1), U("div", BE, [(B(!0), V(K, null, z(l.value, (e) => (B(), V("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": j.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [U("span", null, [
				U("b", null, F(e.source), 1),
				t[14] ||= W(),
				U("small", null, F(e.digest.slice(0, 12)) + "…", 1)
			]), U("span", HE, F(L(u_)[e.review_status] || e.review_status), 1)], 8, VE))), 128)), l.value.length ? G("", !0) : (B(), V("small", UE, "暂无来源契约"))])]), U("div", null, [j.value ? (B(), V("div", WE, [
				U("div", GE, [U("h4", null, F(j.value.source) + " · " + F(j.value.digest.slice(0, 12)) + "…", 1), v.value ? (B(), V("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : G("", !0)]),
				U("p", KE, [
					t[16] ||= W(" 审核状态：", -1),
					U("span", qE, F(L(u_)[j.value.review_status] || j.value.review_status), 1),
					j.value.reviewer ? (B(), V("span", JE, " · 审核人 " + F(j.value.reviewer), 1)) : G("", !0)
				]),
				_.value ? (B(), V("p", YE, F(_.value), 1)) : G("", !0),
				g.value?.declaration ? (B(), V("p", XE, [
					W(" 授权范围：" + F(g.value.declaration.license_scope), 1),
					t[17] ||= U("br", null, null, -1),
					W("版次：" + F(g.value.declaration.edition) + " · 责任人：" + F(g.value.declaration.responsible), 1)
				])) : G("", !0),
				g.value?.review_log?.length ? (B(), V("div", ZE, [t[18] ||= U("h5", null, "审批记录", -1), U("ul", QE, [(B(!0), V(K, null, z(g.value.review_log, (e) => (B(), V("li", { key: e.id }, [
					U("span", $E, F(L(u_)[e.decision] || e.decision), 1),
					U("small", null, F(e.reviewer) + " · " + F(e.at), 1),
					U("p", null, F(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (B(), V("p", eD, "暂无审批记录")) : G("", !0),
				U("div", tD, [R(U("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[mc, b.value]]), U("div", nD, [U("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => oe("approved")
				}, " 审核通过 ", 8, rD), U("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => oe("rejected")
				}, " 退回契约 ", 8, iD)])])
			])) : (B(), V("p", aD, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= U("hr", null, null, -1),
			n.article?.source ? (B(), V(K, { key: 0 }, [
				U("div", oD, [U("h4", null, [
					W(" 当前修订 · " + F(n.article.source) + " ", 1),
					n.version ? (B(), V("small", sD, "v" + F(n.version), 1)) : G("", !0),
					A.value ? (B(), V("span", cD, F(L(u_)[A.value.review_status] || A.value.review_status), 1)) : (B(), V("span", lD, "未登记契约"))
				]), U("span", uD, [t[19] ||= W("摘要 ", -1), U("code", dD, F(n.digest || "（保存后生成）"), 1)])]),
				A.value ? (B(), V("p", fD, [t[20] ||= W(" 这一内容摘要已有契约。 ", -1), U("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = A.value.digest
				}, "查看或审核")])) : G("", !0),
				U("form", {
					id: "contract-form",
					onSubmit: xc(ie, ["prevent"])
				}, [
					U("div", pD, [
						U("label", mD, [t[22] ||= W(" 来源类型 ", -1), R(U("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [Li("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, hD), [[_c, x.value.source_type]])]),
						U("label", gD, [t[23] ||= W(" 版次 ", -1), R(U("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, _D), [[mc, x.value.edition]])]),
						U("label", vD, [t[24] ||= W(" 来源责任人 ", -1), R(U("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, yD), [[mc, x.value.responsible]])]),
						U("label", bD, [R(U("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, xD), [[hc, x.value.publication_allowed]]), t[25] ||= W(" 允许公开发布 ", -1)])
					]),
					U("label", SD, [t[26] ||= W(" 授权范围 ", -1), R(U("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, CD), [[mc, x.value.license_scope]])]),
					U("fieldset", null, [
						t[27] ||= U("legend", null, "逐段出处", -1),
						t[28] ||= U("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(B(!0), V(K, null, z(x.value.locations, (e, t) => (B(), V("div", {
							key: t,
							class: "contract-location"
						}, [
							U("b", null, "第 " + F(t + 1) + " 段", 1),
							U("label", { for: "contract-chapter-" + t }, [W(" 第 " + F(t + 1) + " 段章节 ", 1), R(U("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, TD), [[mc, e.chapter]])], 8, wD),
							U("label", { for: "contract-page-" + t }, [W(" 第 " + F(t + 1) + " 段页码 ", 1), R(U("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, DD), [[mc, e.page]])], 8, ED),
							U("label", { for: "contract-locator-" + t }, [W(" 第 " + F(t + 1) + " 段原文定位 ", 1), R(U("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, kD), [[mc, e.locator]])], 8, OD)
						]))), 128)),
						x.value.locations.length ? G("", !0) : (B(), V("p", AD, "该修订没有段落，无法登记逐段出处。"))
					]),
					U("div", jD, [U("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, MD), U("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: ae
					}, " 登记来源契约 ", 8, ND)])
				], 32),
				y.value ? (B(), V("div", PD, [y.value.ready ? (B(), V("p", FD, [...t[29] ||= [U("b", null, "预检通过。", -1), W("可以登记来源契约；登记后仍需审核。", -1)]])) : (B(), V(K, { key: 1 }, [U("p", null, [U("b", null, "预检未通过（" + F(y.value.reasons.length) + " 项）", 1)]), U("ul", null, [(B(!0), V(K, null, z(y.value.reasons, (e) => (B(), V("li", { key: e }, [W(F(L(fT)(e)) + " ", 1), U("code", null, F(e), 1)]))), 128))])], 64))])) : G("", !0),
				h.value ? (B(), V("p", ID, F(h.value), 1)) : G("", !0)
			], 64)) : (B(), V("p", LD, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= U("hr", null, null, -1),
			U("section", RD, [
				t[30] ||= U("h4", null, "来源契约批次导入", -1),
				t[31] ||= U("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				U("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: se
				}, null, 40, zD),
				R(U("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, BD), [[mc, S.value]]),
				U("div", VD, [U("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: ue
				}, F(C.value ? "正在导入…" : "导入来源契约批次"), 9, HD)]),
				w.value ? (B(), V("p", UD, F(w.value), 1)) : G("", !0),
				T.value ? (B(), V("div", WD, [q(iE, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (B(), V("p", GD, [W(" 有 " + F(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), U("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: O.value,
					onClick: le
				}, F(O.value ? "正在重试…" : "重试读取来源信息"), 9, KD)])) : G("", !0)])) : G("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]);
// src/Admin.vue
Y();
var JD = { class: "admin-view" }, YD = { class: "row" }, XD = ["disabled"], ZD = ["disabled"], QD = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, $D = ["disabled"], eO = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, tO = { class: "stack" }, nO = { class: "panel" }, rO = { class: "list" }, iO = ["data-open", "onClick"], aO = { class: "tag" }, oO = { key: 0 }, sO = { class: "panel" }, cO = {
	id: "published-list",
	class: "list"
}, lO = ["data-open", "onClick"], uO = { key: 0 }, dO = {
	class: "panel",
	id: "archive"
}, fO = { class: "list" }, pO = ["data-open", "onClick"], mO = { key: 0 }, hO = { class: "stack" }, gO = {
	key: 0,
	class: "loading"
}, _O = { class: "spread" }, vO = { class: "tag" }, yO = { class: "row" }, bO = ["data-open", "onClick"], xO = { class: "twocol line" }, SO = { class: "muted" }, CO = { key: 1 }, wO = {
	key: 0,
	class: "muted"
}, TO = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, EO = {
	key: 2,
	class: "muted"
}, DO = {
	key: 3,
	class: "muted"
}, OO = { class: "row" }, kO = ["disabled"], AO = ["disabled"], jO = { key: 5 }, MO = { class: "tag" }, NO = ["disabled"], PO = ["disabled"], FO = ["disabled"], IO = {
	key: 9,
	class: "muted"
}, LO = { class: "panel" }, RO = { class: "list" }, zO = ["data-open", "onClick"], BO = { key: 1 }, VO = {
	key: 1,
	class: "panel line",
	role: "alert"
}, HO = ["disabled"], UO = {
	key: 2,
	class: "loading"
}, WO = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ I(!1), n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(!1), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ xt(null), s = /* @__PURE__ */ xt(null), c = /* @__PURE__ */ I(!1), l = /* @__PURE__ */ I(), u = /* @__PURE__ */ I(!0), d = /* @__PURE__ */ I(""), f = Wg(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = J(() => o.value?.sources.map((e) => ({
			...e,
			match: v_(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = J(() => v.value.filter((e) => e.match.includes(v_(r.value)))), b = J(() => s.value?.current), x = J(() => b.value?.state === "draft");
		Ha(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			Pg(e) || (e.status === 401 && (o.value = null, s.value = null), $g(e));
		}
		async function C(e = !1) {
			let t = p.start();
			try {
				let [e, n, r, i] = await Vg(() => Promise.all([
					Z("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					Z("/api/revisions?limit=200", void 0, void 0, { signal: t.signal }),
					Z("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					Z("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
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
				if (Pg(e) || !t.current()) return !1;
				throw d.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (o.value = null, s.value = null), e;
			} finally {
				e && (u.value = !1), t.end();
			}
		}
		Ra(async () => {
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
				let n = (t) => Z(t, void 0, void 0, { signal: e.signal }), [r, o] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), c = o.find((e) => e.state === "published"), l = c?.id || null, u = l ? (await n("/api/revisions/" + l)).article : null;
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
			let t = Wg();
			g.add(t);
			let r = t.channel().start(), o = ++_;
			c.value = !0, s.value = null, n.value = "", i.value = !1, a.value = "";
			try {
				let t = e ? await Z("/api/revisions/" + e, void 0, void 0, { signal: r.signal }) : null, n = t?.article || {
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
				}, i = e ? await Z("/api/sources/" + n.source + "/history", void 0, void 0, { signal: r.signal }) : [], a = i.find((e) => e.state === "published")?.id || null, u = a ? (await Z("/api/revisions/" + a, void 0, void 0, { signal: r.signal })).article : null;
				if (!r.current() || o !== _) return;
				s.value = {
					current: t,
					article: n,
					history: i,
					base: a,
					live: u,
					id: e,
					ticket: o
				}, c.value = !1, await Fn(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || Pg(e)) return;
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
					if (await Z("/api/admin/graph/sync", {}, void 0, { signal: u.signal }), !u.current()) return;
					await S_(), u.current() && Qg("已同步图谱");
					return;
				}
				if (e === "logout") {
					await s_(), _++;
					for (let e of g) e.dispose();
					g.clear(), p.cancel(), s.value = null, o.value = null, d.value = "", r.value = "", c.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && a.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await Z("/api/revisions", {
						base_revision: l.base,
						article: a
					}, void 0, { signal: u.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await Z("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				}, void 0, { signal: u.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (t_.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!mT(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (u_[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await Z("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && (await S_(), await E_({ force: !0 }).catch(() => {})), u.current() && Qg("操作已记录");
			} catch (e) {
				u.current() && !Pg(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (B(), V("div", JD, [o.value ? (B(), V(K, { key: 0 }, [
			f[22] ||= U("div", { class: "heading" }, [U("h1", null, "资料维护"), U("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			U("div", YD, [
				U("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [q(L(Tl), { size: 16 }), f[12] ||= W("新增资料", -1)]),
				U("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [q(L(El), { size: 15 }), f[13] ||= W("同步 Neo4j", -1)], 8, XD),
				U("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [q(L(_l), { size: 15 }), f[14] ||= W("退出登录 ", -1)], 8, ZD)
			]),
			d.value ? (B(), V("div", QD, [
				f[15] ||= U("b", null, "维护资料加载失败：", -1),
				W(F(d.value) + " ", 1),
				U("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, $D)
			])) : G("", !0),
			q(NE, { onChanged: T }),
			U("div", eO, [U("aside", tO, [
				U("div", nO, [f[16] ||= U("h3", null, "修订队列", -1), U("div", rO, [(B(!0), V(K, null, z(o.value.drafts, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [W(F(e.source) + " v" + F(e.version) + " ", 1), U("span", aO, F(L(u_)[e.review] || e.review), 1)], 8, iO))), 128)), o.value.drafts.length ? G("", !0) : (B(), V("small", oO, "暂无草稿"))])]),
				U("div", sO, [
					f[17] ||= U("h3", null, "发布中的来源", -1),
					R(U("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[mc, r.value]]),
					U("div", cO, [(B(!0), V(K, null, z(y.value, (e) => (B(), V("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [W(F(e.source) + " ", 1), U("small", null, "v" + F(e.version) + " →", 1)], 8, lO))), 128)), y.value.length ? G("", !0) : (B(), V("small", uO, "暂无匹配来源"))])
				]),
				U("div", dO, [f[18] ||= U("h3", null, "已下架的来源", -1), U("div", fO, [(B(!0), V(K, null, z(o.value.archive, (e) => (B(), V("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [W(F(e.source) + " ", 1), U("small", null, "v" + F(e.version) + " →", 1)], 8, pO))), 128)), o.value.archive.length ? G("", !0) : (B(), V("small", mO, "暂无下架资料"))])])
			]), U("div", hO, [
				U("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (B(), V("p", gO, "正在读取所选版本…")) : s.value ? (B(), V(K, { key: 1 }, [
					U("div", _O, [U("h2", null, F(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), U("span", vO, F(L(u_)[b.value?.state] || "待录入"), 1)]),
					U("div", yO, [(B(!0), V(K, null, z(s.value.history, (e) => (B(), V("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + F(e.version) + " " + F(L(u_)[e.state]), 9, bO))), 128))]),
					U("div", xO, [(B(!0), V(K, null, z([s.value.live, b.value?.article], (e, t) => (B(), V("div", { key: t }, [U("h3", null, F(t ? "选定版本" : "当前发布内容"), 1), e ? (B(), V(K, { key: 0 }, [
						W(F(e.title) + " ", 1),
						U("p", SO, F(e.entities.length) + " 个实体，" + F(e.passages.length) + " 个段落，" + F(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(B(!0), V(K, null, z(e.passages, (e) => (B(), V("p", { key: e.section }, F(e.summary), 1))), 128))
					], 64)) : (B(), V("p", CO, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (B(), V("p", wO, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : G("", !0),
					(B(), H(BT, {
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
					a.value ? (B(), V("p", TO, F(a.value), 1)) : G("", !0),
					i.value ? (B(), V("p", EO, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (B(), V("p", DO, "审核与发布仅针对已保存的 v" + F(b.value.version) + "。", 1)) : G("", !0),
					x.value && !b.value.review ? (B(), V(K, { key: 4 }, [R(U("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[mc, n.value]]), U("div", OO, [U("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, kO), U("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, AO)])], 64)) : G("", !0),
					b.value?.review ? (B(), V("p", jO, [U("span", MO, F(L(u_)[b.value.review.decision]), 1), W("　" + F(b.value.review.note), 1)])) : G("", !0),
					x.value && b.value.review?.decision === "approved" ? (B(), V("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, NO)) : G("", !0),
					b.value?.state === "published" ? (B(), V("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, PO)) : G("", !0),
					L(t_)?.role === "admin" && L(mT)(b.value?.state) ? (B(), V("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, FO)) : G("", !0),
					L(mT)(b.value?.state) ? (B(), V("p", IO, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : G("", !0)
				], 64)) : (B(), V(K, { key: 2 }, [f[19] ||= U("h2", null, "选择要维护的版本", -1), f[20] ||= U("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				q(qD, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				U("section", LO, [f[21] ||= U("h3", null, "最近操作", -1), U("div", RO, [(B(!0), V(K, null, z(o.value.log, (e, t) => (B(), V("div", {
					class: "spread",
					key: t
				}, [U("small", null, F(e.at) + " UTC　" + F(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (B(), V("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, F(e.action) + " · " + F(e.target.slice(0, 8)), 9, zO)) : (B(), V("span", BO, F(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (B(), V("div", VO, [
			f[23] ||= U("h2", null, "维护资料加载失败", -1),
			U("p", null, F(d.value), 1),
			U("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, F(u.value ? "正在重试…" : "重试"), 9, HO)
		])) : (B(), V("div", UO, "正在加载维护资料…"))]));
	}
};
// node_modules/@tanstack/table-core/build/lib/index.mjs
function GO(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function KO(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: GO(n, t[e])
		}));
	};
}
function qO(e) {
	return e instanceof Function;
}
function JO(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "number");
}
function YO(e, t) {
	let n = [], r = (e) => {
		e.forEach((e) => {
			n.push(e);
			let i = t(e);
			i != null && i.length && r(i);
		});
	};
	return r(e), n;
}
function Q(e, t, n) {
	let r = [], i;
	return (a) => {
		let o;
		n.key && n.debug && (o = Date.now());
		let s = e(a);
		if (!(s.length !== r.length || s.some((e, t) => r[t] !== e))) return i;
		r = s;
		let c;
		if (n.key && n.debug && (c = Date.now()), i = t(...s), n == null || n.onChange == null || n.onChange(i), n.key && n.debug && n != null && n.debug()) {
			let e = Math.round((Date.now() - o) * 100) / 100, t = Math.round((Date.now() - c) * 100) / 100, r = t / 16, i = (e, t) => {
				for (e = String(e); e.length < t;) e = " " + e;
				return e;
			};
			console.info(`%c⏱ ${i(t, 5)} /${i(e, 5)} ms`, `
            font-size: .6rem;
            font-weight: bold;
            color: hsl(${Math.max(0, Math.min(120 - 120 * r, 120))}deg 100% 31%);`, n?.key);
		}
		return i;
	};
}
function $(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
function XO(e, t, n, r) {
	let i = {
		id: `${t.id}_${n.id}`,
		row: t,
		column: n,
		getValue: () => t.getValue(r),
		renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
		getContext: Q(() => [
			e,
			n,
			t,
			i
		], (e, t, n, r) => ({
			table: e,
			column: t,
			row: n,
			cell: r,
			getValue: r.getValue,
			renderValue: r.renderValue
		}), $(e.options, "debugCells", "cell.getContext"))
	};
	return e._features.forEach((r) => {
		r.createCell == null || r.createCell(i, n, t, e);
	}, {}), i;
}
function ZO(e, t, n, r) {
	let i = {
		...e._getDefaultColumnDef(),
		...t
	}, a = i.accessorKey, o = i.id ?? (a ? typeof String.prototype.replaceAll == "function" ? a.replaceAll(".", "_") : a.replace(/\./g, "_") : void 0) ?? (typeof i.header == "string" ? i.header : void 0), s;
	if (i.accessorFn ? s = i.accessorFn : a && (s = a.includes(".") ? (e) => {
		let t = e;
		for (let e of a.split(".")) t = t?.[e];
		return t;
	} : (e) => e[i.accessorKey]), !o) throw Error();
	let c = {
		id: `${String(o)}`,
		accessorFn: s,
		parent: r,
		depth: n,
		columnDef: i,
		columns: [],
		getFlatColumns: Q(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], $(e.options, "debugColumns", "column.getFlatColumns")),
		getLeafColumns: Q(() => [e._getOrderColumnsFn()], (e) => {
			var t;
			return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
		}, $(e.options, "debugColumns", "column.getLeafColumns"))
	};
	for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
	return c;
}
var QO = "debugHeaders";
function $O(e, t, n) {
	let r = {
		id: n.id ?? t.id,
		column: t,
		index: n.index,
		isPlaceholder: !!n.isPlaceholder,
		placeholderId: n.placeholderId,
		depth: n.depth,
		subHeaders: [],
		colSpan: 0,
		rowSpan: 0,
		headerGroup: null,
		getLeafHeaders: () => {
			let e = [], t = (n) => {
				n.subHeaders && n.subHeaders.length && n.subHeaders.map(t), e.push(n);
			};
			return t(r), e;
		},
		getContext: () => ({
			table: e,
			header: r,
			column: t
		})
	};
	return e._features.forEach((t) => {
		t.createHeader == null || t.createHeader(r, e);
	}), r;
}
var ek = { createTable: (e) => {
	e.getHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return tk(t, [
			...a,
			...s,
			...o
		], e);
	}, $(e.options, QO, "getHeaderGroups")), e.getCenterHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), tk(t, n, e, "center")), $(e.options, QO, "getCenterHeaderGroups")), e.getLeftHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => tk(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), $(e.options, QO, "getLeftHeaderGroups")), e.getRightHeaderGroups = Q(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => tk(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), $(e.options, QO, "getRightHeaderGroups")), e.getFooterGroups = Q(() => [e.getHeaderGroups()], (e) => [...e].reverse(), $(e.options, QO, "getFooterGroups")), e.getLeftFooterGroups = Q(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), $(e.options, QO, "getLeftFooterGroups")), e.getCenterFooterGroups = Q(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), $(e.options, QO, "getCenterFooterGroups")), e.getRightFooterGroups = Q(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), $(e.options, QO, "getRightFooterGroups")), e.getFlatHeaders = Q(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, QO, "getFlatHeaders")), e.getLeftFlatHeaders = Q(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, QO, "getLeftFlatHeaders")), e.getCenterFlatHeaders = Q(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, QO, "getCenterFlatHeaders")), e.getRightFlatHeaders = Q(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), $(e.options, QO, "getRightFlatHeaders")), e.getCenterLeafHeaders = Q(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, QO, "getCenterLeafHeaders")), e.getLeftLeafHeaders = Q(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, QO, "getLeftLeafHeaders")), e.getRightLeafHeaders = Q(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), $(e.options, QO, "getRightLeafHeaders")), e.getLeafHeaders = Q(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), $(e.options, QO, "getLeafHeaders"));
} };
function tk(e, t, n, r) {
	let i = 0, a = function(e, t) {
		t === void 0 && (t = 1), i = Math.max(i, t), e.filter((e) => e.getIsVisible()).forEach((e) => {
			var n;
			(n = e.columns) != null && n.length && a(e.columns, t + 1);
		}, 0);
	};
	a(e);
	let o = [], s = (e, t) => {
		let i = {
			depth: t,
			id: [r, `${t}`].filter(Boolean).join("_"),
			headers: []
		}, a = [];
		e.forEach((e) => {
			let o = [...a].reverse()[0], s = e.column.depth === i.depth, c, l = !1;
			if (s && e.column.parent ? c = e.column.parent : (c = e.column, l = !0), o && o?.column === c) o.subHeaders.push(e);
			else {
				let i = $O(n, c, {
					id: [
						r,
						t,
						c.id,
						e?.id
					].filter(Boolean).join("_"),
					isPlaceholder: l,
					placeholderId: l ? `${a.filter((e) => e.column === c).length}` : void 0,
					depth: t,
					index: a.length
				});
				i.subHeaders.push(e), a.push(i);
			}
			i.headers.push(e), e.headerGroup = i;
		}), o.push(i), t > 0 && s(a, t - 1);
	};
	s(t.map((e, t) => $O(n, e, {
		depth: i,
		index: t
	})), i - 1), o.reverse();
	let c = (e) => e.filter((e) => e.column.getIsVisible()).map((e) => {
		let t = 0, n = 0, r = [0];
		e.subHeaders && e.subHeaders.length ? (r = [], c(e.subHeaders).forEach((e) => {
			let { colSpan: n, rowSpan: i } = e;
			t += n, r.push(i);
		})) : t = 1;
		let i = Math.min(...r);
		return n += i, e.colSpan = t, e.rowSpan = n, {
			colSpan: t,
			rowSpan: n
		};
	});
	return c(o[0]?.headers ?? []), o;
}
var nk = (e, t, n, r, i, a, o) => {
	let s = {
		id: t,
		index: r,
		original: n,
		depth: i,
		parentId: o,
		_valuesCache: {},
		_uniqueValuesCache: {},
		getValue: (t) => {
			if (s._valuesCache.hasOwnProperty(t)) return s._valuesCache[t];
			let n = e.getColumn(t);
			if (n != null && n.accessorFn) return s._valuesCache[t] = n.accessorFn(s.original, r), s._valuesCache[t];
		},
		getUniqueValues: (t) => {
			if (s._uniqueValuesCache.hasOwnProperty(t)) return s._uniqueValuesCache[t];
			let n = e.getColumn(t);
			if (n != null && n.accessorFn) return n.columnDef.getUniqueValues ? (s._uniqueValuesCache[t] = n.columnDef.getUniqueValues(s.original, r), s._uniqueValuesCache[t]) : (s._uniqueValuesCache[t] = [s.getValue(t)], s._uniqueValuesCache[t]);
		},
		renderValue: (t) => s.getValue(t) ?? e.options.renderFallbackValue,
		subRows: a ?? [],
		getLeafRows: () => YO(s.subRows, (e) => e.subRows),
		getParentRow: () => s.parentId ? e.getRow(s.parentId, !0) : void 0,
		getParentRows: () => {
			let e = [], t = s;
			for (;;) {
				let n = t.getParentRow();
				if (!n) break;
				e.push(n), t = n;
			}
			return e.reverse();
		},
		getAllCells: Q(() => [e.getAllLeafColumns()], (t) => t.map((t) => XO(e, s, t, t.id)), $(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: Q(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), $(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, rk = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, ik = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
ik.autoRemove = (e) => mk(e);
var ak = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
ak.autoRemove = (e) => mk(e);
var ok = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
ok.autoRemove = (e) => mk(e);
var sk = (e, t, n) => e.getValue(t)?.includes(n);
sk.autoRemove = (e) => mk(e);
var ck = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
ck.autoRemove = (e) => mk(e) || !(e != null && e.length);
var lk = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
lk.autoRemove = (e) => mk(e) || !(e != null && e.length);
var uk = (e, t, n) => e.getValue(t) === n;
uk.autoRemove = (e) => mk(e);
var dk = (e, t, n) => e.getValue(t) == n;
dk.autoRemove = (e) => mk(e);
var fk = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
fk.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -Infinity : r, o = n === null || Number.isNaN(i) ? Infinity : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, fk.autoRemove = (e) => mk(e) || mk(e[0]) && mk(e[1]);
var pk = {
	includesString: ik,
	includesStringSensitive: ak,
	equalsString: ok,
	arrIncludes: sk,
	arrIncludesAll: ck,
	arrIncludesSome: lk,
	equals: uk,
	weakEquals: dk,
	inNumberRange: fk
};
function mk(e) {
	return e == null || e === "";
}
var hk = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: KO("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? pk.includesString : typeof n == "number" ? pk.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? pk.equals : Array.isArray(n) ? pk.arrIncludes : pk.weakEquals;
		}, e.getFilterFn = () => qO(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? pk[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = GO(n, i ? i.value : void 0);
				if (gk(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
				let o = {
					id: e.id,
					value: a
				};
				return i ? t?.map((t) => t.id === e.id ? o : t) ?? [] : t != null && t.length ? [...t, o] : [o];
			});
		};
	},
	createRow: (e, t) => {
		e.columnFilters = {}, e.columnFiltersMeta = {};
	},
	createTable: (e) => {
		e.setColumnFilters = (t) => {
			let n = e.getAllLeafColumns();
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => GO(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && gk(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function gk(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var _k = {
	sum: (e, t, n) => n.reduce((t, n) => {
		let r = n.getValue(e);
		return t + (typeof r == "number" ? r : 0);
	}, 0),
	min: (e, t, n) => {
		let r;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r > n || r === void 0 && n >= n) && (r = n);
		}), r;
	},
	max: (e, t, n) => {
		let r;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r < n || r === void 0 && n >= n) && (r = n);
		}), r;
	},
	extent: (e, t, n) => {
		let r, i;
		return n.forEach((t) => {
			let n = t.getValue(e);
			n != null && (r === void 0 ? n >= n && (r = i = n) : (r > n && (r = n), i < n && (i = n)));
		}), [r, i];
	},
	mean: (e, t) => {
		let n = 0, r = 0;
		if (t.forEach((t) => {
			let i = t.getValue(e);
			i != null && (i = +i) >= i && (++n, r += i);
		}), n) return r / n;
	},
	median: (e, t) => {
		if (!t.length) return;
		let n = t.map((t) => t.getValue(e));
		if (!JO(n)) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, vk = {
	getDefaultColumnDef: () => ({
		aggregatedCell: (e) => {
			var t;
			return ((t = e.getValue()) == null || t.toString == null ? void 0 : t.toString()) ?? null;
		},
		aggregationFn: "auto"
	}),
	getInitialState: (e) => ({
		grouping: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onGroupingChange: KO("grouping", e),
		groupedColumnMode: "reorder"
	}),
	createColumn: (e, t) => {
		e.toggleGrouping = () => {
			t.setGrouping((t) => t != null && t.includes(e.id) ? t.filter((t) => t !== e.id) : [...t ?? [], e.id]);
		}, e.getCanGroup = () => (e.columnDef.enableGrouping ?? !0) && (t.options.enableGrouping ?? !0) && (!!e.accessorFn || !!e.columnDef.getGroupingValue), e.getIsGrouped = () => t.getState().grouping?.includes(e.id), e.getGroupedIndex = () => t.getState().grouping?.indexOf(e.id), e.getToggleGroupingHandler = () => {
			let t = e.getCanGroup();
			return () => {
				t && e.toggleGrouping();
			};
		}, e.getAutoAggregationFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			if (typeof n == "number") return _k.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return _k.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return qO(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? _k[e.columnDef.aggregationFn];
		};
	},
	createTable: (e) => {
		e.setGrouping = (t) => e.options.onGroupingChange == null ? void 0 : e.options.onGroupingChange(t), e.resetGrouping = (t) => {
			e.setGrouping(t ? [] : e.initialState?.grouping ?? []);
		}, e.getPreGroupedRowModel = () => e.getFilteredRowModel(), e.getGroupedRowModel = () => (!e._getGroupedRowModel && e.options.getGroupedRowModel && (e._getGroupedRowModel = e.options.getGroupedRowModel(e)), e.options.manualGrouping || !e._getGroupedRowModel ? e.getPreGroupedRowModel() : e._getGroupedRowModel());
	},
	createRow: (e, t) => {
		e.getIsGrouped = () => !!e.groupingColumnId, e.getGroupingValue = (n) => {
			if (e._groupingValuesCache.hasOwnProperty(n)) return e._groupingValuesCache[n];
			let r = t.getColumn(n);
			return r != null && r.columnDef.getGroupingValue ? (e._groupingValuesCache[n] = r.columnDef.getGroupingValue(e.original), e._groupingValuesCache[n]) : e.getValue(n);
		}, e._groupingValuesCache = {};
	},
	createCell: (e, t, n, r) => {
		e.getIsGrouped = () => t.getIsGrouped() && t.id === n.groupingColumnId, e.getIsPlaceholder = () => !e.getIsGrouped() && t.getIsGrouped(), e.getIsAggregated = () => {
			var t;
			return !e.getIsGrouped() && !e.getIsPlaceholder() && !!((t = n.subRows) != null && t.length);
		};
	}
};
function yk(e, t, n) {
	if (!(t != null && t.length) || !n) return e;
	let r = e.filter((e) => !t.includes(e.id));
	return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
}
var bk = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: KO("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = Q((e) => [jk(t, e)], (t) => t.findIndex((t) => t.id === e.id), $(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => jk(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = jk(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = Q(() => [
			e.getState().columnOrder,
			e.getState().grouping,
			e.options.groupedColumnMode
		], (e, t, n) => (r) => {
			let i = [];
			if (!(e != null && e.length)) i = r;
			else {
				let t = [...e], n = [...r];
				for (; n.length && t.length;) {
					let e = t.shift(), r = n.findIndex((t) => t.id === e);
					r > -1 && i.push(n.splice(r, 1)[0]);
				}
				i = [...i, ...n];
			}
			return yk(i, t, n);
		}, $(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, xk = () => ({
	left: [],
	right: []
}), Sk = {
	getInitialState: (e) => ({
		columnPinning: xk(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: KO("columnPinning", e) }),
	createColumn: (e, t) => {
		e.pin = (n) => {
			let r = e.getLeafColumns().map((e) => e.id).filter(Boolean);
			t.setColumnPinning((e) => n === "right" ? {
				left: (e?.left ?? []).filter((e) => !(r != null && r.includes(e))),
				right: [...(e?.right ?? []).filter((e) => !(r != null && r.includes(e))), ...r]
			} : n === "left" ? {
				left: [...(e?.left ?? []).filter((e) => !(r != null && r.includes(e))), ...r],
				right: (e?.right ?? []).filter((e) => !(r != null && r.includes(e)))
			} : {
				left: (e?.left ?? []).filter((e) => !(r != null && r.includes(e))),
				right: (e?.right ?? []).filter((e) => !(r != null && r.includes(e)))
			});
		}, e.getCanPin = () => e.getLeafColumns().some((e) => (e.columnDef.enablePinning ?? !0) && (t.options.enableColumnPinning ?? t.options.enablePinning ?? !0)), e.getIsPinned = () => {
			let n = e.getLeafColumns().map((e) => e.id), { left: r, right: i } = t.getState().columnPinning, a = n.some((e) => r?.includes(e)), o = n.some((e) => i?.includes(e));
			return a ? "left" : o ? "right" : !1;
		}, e.getPinnedIndex = () => {
			var n;
			let r = e.getIsPinned();
			return r ? ((n = t.getState().columnPinning) == null || (n = n[r]) == null ? void 0 : n.indexOf(e.id)) ?? -1 : 0;
		};
	},
	createRow: (e, t) => {
		e.getCenterVisibleCells = Q(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, $(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = Q(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), $(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = Q(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), $(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? xk() : e.initialState?.columnPinning ?? xk()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = Q(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), $(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = Q(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), $(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = Q(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, $(e.options, "debugColumns", "getCenterLeafColumns"));
	}
};
function Ck(e) {
	return e || (typeof document < "u" ? document : null);
}
var wk = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, Tk = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), Ek = {
	getDefaultColumnDef: () => wk,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: Tk(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: KO("columnSizing", e),
		onColumnSizingInfoChange: KO("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? wk.minSize, n ?? e.columnDef.size ?? wk.size), e.columnDef.maxSize ?? wk.maxSize);
		}, e.getStart = Q((e) => [
			e,
			jk(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), $(t.options, "debugColumns", "getStart")), e.getAfter = Q((e) => [
			e,
			jk(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), $(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
			t.setColumnSizing((t) => {
				let { [e.id]: n, ...r } = t;
				return r;
			});
		}, e.getCanResize = () => (e.columnDef.enableResizing ?? !0) && (t.options.enableColumnResizing ?? !0), e.getIsResizing = () => t.getState().columnSizingInfo.isResizingColumn === e.id;
	},
	createHeader: (e, t) => {
		e.getSize = () => {
			let t = 0, n = (e) => {
				e.subHeaders.length ? e.subHeaders.forEach(n) : t += e.column.getSize() ?? 0;
			};
			return n(e), t;
		}, e.getStart = () => {
			if (e.index > 0) {
				let t = e.headerGroup.headers[e.index - 1];
				return t.getStart() + t.getSize();
			}
			return 0;
		}, e.getResizeHandler = (n) => {
			let r = t.getColumn(e.column.id), i = r?.getCanResize();
			return (a) => {
				if (!r || !i || (a.persist == null || a.persist(), kk(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = kk(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
					typeof n == "number" && (t.setColumnSizingInfo((e) => {
						let r = t.options.columnResizeDirection === "rtl" ? -1 : 1, i = (n - (e?.startOffset ?? 0)) * r, a = Math.max(i / (e?.startSize ?? 0), -.999999);
						return e.columnSizingStart.forEach((e) => {
							let [t, n] = e;
							l[t] = Math.round(Math.max(n + n * a, 0) * 100) / 100;
						}), {
							...e,
							deltaOffset: i,
							deltaPercentage: a
						};
					}), (t.options.columnResizeMode === "onChange" || e === "end") && t.setColumnSizing((e) => ({
						...e,
						...l
					})));
				}, d = (e) => u("move", e), f = (e) => {
					u("end", e), t.setColumnSizingInfo((e) => ({
						...e,
						isResizingColumn: !1,
						startOffset: null,
						startSize: null,
						deltaOffset: null,
						deltaPercentage: null,
						columnSizingStart: []
					}));
				}, p = Ck(n), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = Ok() ? { passive: !1 } : !1;
				kk(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
					...e,
					startOffset: c,
					startSize: o,
					deltaOffset: 0,
					deltaPercentage: 0,
					columnSizingStart: s,
					isResizingColumn: r.id
				}));
			};
		};
	},
	createTable: (e) => {
		e.setColumnSizing = (t) => e.options.onColumnSizingChange == null ? void 0 : e.options.onColumnSizingChange(t), e.setColumnSizingInfo = (t) => e.options.onColumnSizingInfoChange == null ? void 0 : e.options.onColumnSizingInfoChange(t), e.resetColumnSizing = (t) => {
			e.setColumnSizing(t ? {} : e.initialState.columnSizing ?? {});
		}, e.resetHeaderSizeInfo = (t) => {
			e.setColumnSizingInfo(t ? Tk() : e.initialState.columnSizingInfo ?? Tk());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, Dk = null;
function Ok() {
	if (typeof Dk == "boolean") return Dk;
	let e = !1;
	try {
		let t = { get passive() {
			return e = !0, !1;
		} }, n = () => {};
		window.addEventListener("test", n, t), window.removeEventListener("test", n);
	} catch {
		e = !1;
	}
	return Dk = e, Dk;
}
function kk(e) {
	return e.type === "touchstart";
}
var Ak = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: KO("columnVisibility", e) }),
	createColumn: (e, t) => {
		e.toggleVisibility = (n) => {
			e.getCanHide() && t.setColumnVisibility((t) => ({
				...t,
				[e.id]: n ?? !e.getIsVisible()
			}));
		}, e.getIsVisible = () => {
			let n = e.columns;
			return (n.length ? n.some((e) => e.getIsVisible()) : t.getState().columnVisibility?.[e.id]) ?? !0;
		}, e.getCanHide = () => (e.columnDef.enableHiding ?? !0) && (t.options.enableHiding ?? !0), e.getToggleVisibilityHandler = () => (t) => {
			e.toggleVisibility == null || e.toggleVisibility(t.target.checked);
		};
	},
	createRow: (e, t) => {
		e._getAllVisibleCells = Q(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), $(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = Q(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], $(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => Q(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), $(e.options, "debugColumns", t));
		e.getVisibleFlatColumns = t("getVisibleFlatColumns", () => e.getAllFlatColumns()), e.getVisibleLeafColumns = t("getVisibleLeafColumns", () => e.getAllLeafColumns()), e.getLeftVisibleLeafColumns = t("getLeftVisibleLeafColumns", () => e.getLeftLeafColumns()), e.getRightVisibleLeafColumns = t("getRightVisibleLeafColumns", () => e.getRightLeafColumns()), e.getCenterVisibleLeafColumns = t("getCenterVisibleLeafColumns", () => e.getCenterLeafColumns()), e.setColumnVisibility = (t) => e.options.onColumnVisibilityChange == null ? void 0 : e.options.onColumnVisibilityChange(t), e.resetColumnVisibility = (t) => {
			e.setColumnVisibility(t ? {} : e.initialState.columnVisibility ?? {});
		}, e.toggleAllColumnsVisible = (t) => {
			t ??= !e.getIsAllColumnsVisible(), e.setColumnVisibility(e.getAllLeafColumns().reduce((e, n) => ({
				...e,
				[n.id]: t || !(n.getCanHide != null && n.getCanHide())
			}), {}));
		}, e.getIsAllColumnsVisible = () => !e.getAllLeafColumns().some((e) => !(e.getIsVisible != null && e.getIsVisible())), e.getIsSomeColumnsVisible = () => e.getAllLeafColumns().some((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), e.getToggleAllColumnsVisibilityHandler = () => (t) => {
			e.toggleAllColumnsVisible(t.target?.checked);
		};
	}
};
function jk(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var Mk = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, Nk = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: KO("globalFilter", e),
		globalFilterFn: "auto",
		getColumnCanGlobalFilter: (t) => {
			var n;
			let r = (n = e.getCoreRowModel().flatRows[0]) == null || (n = n._getAllCellsByColumnId()[t.id]) == null ? void 0 : n.getValue();
			return typeof r == "string" || typeof r == "number";
		}
	}),
	createColumn: (e, t) => {
		e.getCanGlobalFilter = () => (e.columnDef.enableGlobalFilter ?? !0) && (t.options.enableGlobalFilter ?? !0) && (t.options.enableFilters ?? !0) && ((t.options.getColumnCanGlobalFilter == null ? void 0 : t.options.getColumnCanGlobalFilter(e)) ?? !0) && !!e.accessorFn;
	},
	createTable: (e) => {
		e.getGlobalAutoFilterFn = () => pk.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return qO(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? pk[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, Pk = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: KO("expanded", e),
		paginateExpandedRows: !0
	}),
	createTable: (e) => {
		let t = !1, n = !1;
		e._autoResetExpanded = () => {
			if (!t) e._queue(() => {
				t = !0;
			});
			else if (e.options.autoResetAll ?? e.options.autoResetExpanded ?? !e.options.manualExpanding) {
				if (n) return;
				n = !0, e._queue(() => {
					e.resetExpanded(), n = !1;
				});
			}
		}, e.setExpanded = (t) => e.options.onExpandedChange == null ? void 0 : e.options.onExpandedChange(t), e.toggleAllRowsExpanded = (t) => {
			t ?? !e.getIsAllRowsExpanded() ? e.setExpanded(!0) : e.setExpanded({});
		}, e.resetExpanded = (t) => {
			e.setExpanded(t ? {} : e.initialState?.expanded ?? {});
		}, e.getCanSomeRowsExpand = () => e.getPrePaginationRowModel().flatRows.some((e) => e.getCanExpand()), e.getToggleAllRowsExpandedHandler = () => (t) => {
			t.persist == null || t.persist(), e.toggleAllRowsExpanded();
		}, e.getIsSomeRowsExpanded = () => {
			let t = e.getState().expanded;
			return t === !0 || Object.values(t).some(Boolean);
		}, e.getIsAllRowsExpanded = () => {
			let t = e.getState().expanded;
			return typeof t == "boolean" ? t === !0 : !(!Object.keys(t).length || e.getRowModel().flatRows.some((e) => !e.getIsExpanded()));
		}, e.getExpandedDepth = () => {
			let t = 0;
			return (e.getState().expanded === !0 ? Object.keys(e.getRowModel().rowsById) : Object.keys(e.getState().expanded)).forEach((e) => {
				let n = e.split(".");
				t = Math.max(t, n.length);
			}), t;
		}, e.getPreExpandedRowModel = () => e.getSortedRowModel(), e.getExpandedRowModel = () => (!e._getExpandedRowModel && e.options.getExpandedRowModel && (e._getExpandedRowModel = e.options.getExpandedRowModel(e)), e.options.manualExpanding || !e._getExpandedRowModel ? e.getPreExpandedRowModel() : e._getExpandedRowModel());
	},
	createRow: (e, t) => {
		e.toggleExpanded = (n) => {
			t.setExpanded((r) => {
				let i = r === !0 || !!(r != null && r[e.id]), a = {};
				if (r === !0 ? Object.keys(t.getRowModel().rowsById).forEach((e) => {
					a[e] = !0;
				}) : a = r, n ??= !i, !i && n) return {
					...a,
					[e.id]: !0
				};
				if (i && !n) {
					let { [e.id]: t, ...n } = a;
					return n;
				}
				return r;
			});
		}, e.getIsExpanded = () => {
			let n = t.getState().expanded;
			return !!((t.options.getIsRowExpanded == null ? void 0 : t.options.getIsRowExpanded(e)) ?? (n === !0 || n?.[e.id]));
		}, e.getCanExpand = () => {
			var n;
			return (t.options.getRowCanExpand == null ? void 0 : t.options.getRowCanExpand(e)) ?? ((t.options.enableExpanding ?? !0) && !!((n = e.subRows) != null && n.length));
		}, e.getIsAllParentsExpanded = () => {
			let n = !0, r = e;
			for (; n && r.parentId;) r = t.getRow(r.parentId, !0), n = r.getIsExpanded();
			return n;
		}, e.getToggleExpandedHandler = () => {
			let t = e.getCanExpand();
			return () => {
				t && e.toggleExpanded();
			};
		};
	}
}, Fk = 0, Ik = 10, Lk = () => ({
	pageIndex: Fk,
	pageSize: Ik
}), Rk = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...Lk(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: KO("pagination", e) }),
	createTable: (e) => {
		let t = !1, n = !1;
		e._autoResetPageIndex = () => {
			if (!t) e._queue(() => {
				t = !0;
			});
			else if (e.options.autoResetAll ?? e.options.autoResetPageIndex ?? !e.options.manualPagination) {
				if (n) return;
				n = !0, e._queue(() => {
					e.resetPageIndex(), n = !1;
				});
			}
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => GO(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? Lk() : e.initialState.pagination ?? Lk());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = GO(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? Fk : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? Fk);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? Ik : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? Ik);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, GO(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = GO(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = Q(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, $(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, zk = () => ({
	top: [],
	bottom: []
}), Bk = {
	getInitialState: (e) => ({
		rowPinning: zk(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: KO("rowPinning", e) }),
	createRow: (e, t) => {
		e.pin = (n, r, i) => {
			let a = r ? e.getLeafRows().map((e) => {
				let { id: t } = e;
				return t;
			}) : [], o = i ? e.getParentRows().map((e) => {
				let { id: t } = e;
				return t;
			}) : [], s = /* @__PURE__ */ new Set([
				...o,
				e.id,
				...a
			]);
			t.setRowPinning((e) => n === "bottom" ? {
				top: (e?.top ?? []).filter((e) => !(s != null && s.has(e))),
				bottom: [...(e?.bottom ?? []).filter((e) => !(s != null && s.has(e))), ...Array.from(s)]
			} : n === "top" ? {
				top: [...(e?.top ?? []).filter((e) => !(s != null && s.has(e))), ...Array.from(s)],
				bottom: (e?.bottom ?? []).filter((e) => !(s != null && s.has(e)))
			} : {
				top: (e?.top ?? []).filter((e) => !(s != null && s.has(e))),
				bottom: (e?.bottom ?? []).filter((e) => !(s != null && s.has(e)))
			});
		}, e.getCanPin = () => {
			let { enableRowPinning: n, enablePinning: r } = t.options;
			return typeof n == "function" ? n(e) : n ?? r ?? !0;
		}, e.getIsPinned = () => {
			let n = [e.id], { top: r, bottom: i } = t.getState().rowPinning, a = n.some((e) => r?.includes(e)), o = n.some((e) => i?.includes(e));
			return a ? "top" : o ? "bottom" : !1;
		}, e.getPinnedIndex = () => {
			let n = e.getIsPinned();
			return n ? ((n === "top" ? t.getTopRows() : t.getBottomRows())?.map((e) => {
				let { id: t } = e;
				return t;
			}))?.indexOf(e.id) ?? -1 : -1;
		};
	},
	createTable: (e) => {
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? zk() : e.initialState?.rowPinning ?? zk()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = Q(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), $(e.options, "debugRows", "getTopRows")), e.getBottomRows = Q(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), $(e.options, "debugRows", "getBottomRows")), e.getCenterRows = Q(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, $(e.options, "debugRows", "getCenterRows"));
	}
}, Vk = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: KO("rowSelection", e),
		enableRowSelection: !0,
		enableMultiRowSelection: !0,
		enableSubRowSelection: !0
	}),
	createTable: (e) => {
		e.setRowSelection = (t) => e.options.onRowSelectionChange == null ? void 0 : e.options.onRowSelectionChange(t), e.resetRowSelection = (t) => e.setRowSelection(t ? {} : e.initialState.rowSelection ?? {}), e.toggleAllRowsSelected = (t) => {
			e.setRowSelection((n) => {
				t = t === void 0 ? !e.getIsAllRowsSelected() : t;
				let r = { ...n }, i = e.getPreGroupedRowModel().flatRows;
				return t ? i.forEach((e) => {
					e.getCanSelect() && (r[e.id] = !0);
				}) : i.forEach((e) => {
					delete r[e.id];
				}), r;
			});
		}, e.toggleAllPageRowsSelected = (t) => e.setRowSelection((n) => {
			let r = t === void 0 ? !e.getIsAllPageRowsSelected() : t, i = { ...n };
			return e.getRowModel().rows.forEach((t) => {
				Hk(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = Q(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? Uk(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = Q(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? Uk(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = Q(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? Uk(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, $(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
			let t = e.getFilteredRowModel().flatRows, { rowSelection: n } = e.getState(), r = !!(t.length && Object.keys(n).length);
			return r && t.some((e) => e.getCanSelect() && !n[e.id]) && (r = !1), r;
		}, e.getIsAllPageRowsSelected = () => {
			let t = e.getPaginationRowModel().flatRows.filter((e) => e.getCanSelect()), { rowSelection: n } = e.getState(), r = !!t.length;
			return r && t.some((e) => !n[e.id]) && (r = !1), r;
		}, e.getIsSomeRowsSelected = () => {
			let t = Object.keys(e.getState().rowSelection ?? {}).length;
			return t > 0 && t < e.getFilteredRowModel().flatRows.length;
		}, e.getIsSomePageRowsSelected = () => {
			let t = e.getPaginationRowModel().flatRows;
			return !e.getIsAllPageRowsSelected() && t.filter((e) => e.getCanSelect()).some((e) => e.getIsSelected() || e.getIsSomeSelected());
		}, e.getToggleAllRowsSelectedHandler = () => (t) => {
			e.toggleAllRowsSelected(t.target.checked);
		}, e.getToggleAllPageRowsSelectedHandler = () => (t) => {
			e.toggleAllPageRowsSelected(t.target.checked);
		};
	},
	createRow: (e, t) => {
		e.toggleSelected = (n, r) => {
			let i = e.getIsSelected();
			t.setRowSelection((a) => {
				if (n = n === void 0 ? !i : n, e.getCanSelect() && i === n) return a;
				let o = { ...a };
				return Hk(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return Wk(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return Gk(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return Gk(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, Hk = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => Hk(e, t.id, n, r, i));
};
function Uk(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = Wk(e, n);
			if (o && (r.push(e), i[e.id] = e), (t = e.subRows) != null && t.length && (e = {
				...e,
				subRows: a(e.subRows)
			}), o) return e;
		}).filter(Boolean);
	};
	return {
		rows: a(t.rows),
		flatRows: r,
		rowsById: i
	};
}
function Wk(e, t) {
	return t[e.id] ?? !1;
}
function Gk(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (Wk(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = Gk(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var Kk = /([0-9]+)/gm, qk = (e, t, n) => tA(eA(e.getValue(n)).toLowerCase(), eA(t.getValue(n)).toLowerCase()), Jk = (e, t, n) => tA(eA(e.getValue(n)), eA(t.getValue(n))), Yk = (e, t, n) => $k(eA(e.getValue(n)).toLowerCase(), eA(t.getValue(n)).toLowerCase()), Xk = (e, t, n) => $k(eA(e.getValue(n)), eA(t.getValue(n))), Zk = (e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n);
	return r > i ? 1 : r < i ? -1 : 0;
}, Qk = (e, t, n) => $k(e.getValue(n), t.getValue(n));
function $k(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function eA(e) {
	return typeof e == "number" ? isNaN(e) || e === Infinity || e === -Infinity ? "" : String(e) : typeof e == "string" ? e : "";
}
function tA(e, t) {
	let n = e.split(Kk).filter(Boolean), r = t.split(Kk).filter(Boolean);
	for (; n.length && r.length;) {
		let e = n.shift(), t = r.shift(), i = parseInt(e, 10), a = parseInt(t, 10), o = [i, a].sort();
		if (isNaN(o[0])) {
			if (e > t) return 1;
			if (t > e) return -1;
		} else {
			if (isNaN(o[1])) return isNaN(i) ? -1 : 1;
			if (i > a) return 1;
			if (a > i) return -1;
		}
	}
	return n.length - r.length;
}
var nA = {
	alphanumeric: qk,
	alphanumericCaseSensitive: Jk,
	text: Yk,
	textCaseSensitive: Xk,
	datetime: Zk,
	basic: Qk
}, rA = [
	ek,
	Ak,
	bk,
	Sk,
	rk,
	hk,
	Mk,
	Nk,
	{
		getInitialState: (e) => ({
			sorting: [],
			...e
		}),
		getDefaultColumnDef: () => ({
			sortingFn: "auto",
			sortUndefined: 1
		}),
		getDefaultOptions: (e) => ({
			onSortingChange: KO("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return nA.datetime;
					if (typeof n == "string" && (r = !0, n.split(Kk).length > 1)) return nA.alphanumeric;
				}
				return r ? nA.text : nA.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return qO(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? nA[e.columnDef.sortingFn];
			}, e.toggleSorting = (n, r) => {
				let i = e.getNextSortingOrder(), a = n != null;
				t.setSorting((o) => {
					let s = o?.find((t) => t.id === e.id), c = o?.findIndex((t) => t.id === e.id), l = [], u, d = a ? n : i === "desc";
					return u = o != null && o.length && e.getCanMultiSort() && r ? s ? "toggle" : "add" : o != null && o.length && c !== o.length - 1 ? "replace" : s ? "toggle" : "replace", u === "toggle" && (a || i || (u = "remove")), u === "add" ? (l = [...o, {
						id: e.id,
						desc: d
					}], l.splice(0, l.length - (t.options.maxMultiSortColCount ?? 2 ** 53 - 1))) : l = u === "toggle" ? o.map((t) => t.id === e.id ? {
						...t,
						desc: d
					} : t) : u === "remove" ? o.filter((t) => t.id !== e.id) : [{
						id: e.id,
						desc: d
					}], l;
				});
			}, e.getFirstSortDir = () => e.columnDef.sortDescFirst ?? t.options.sortDescFirst ?? e.getAutoSortDir() === "desc" ? "desc" : "asc", e.getNextSortingOrder = (n) => {
				let r = e.getFirstSortDir(), i = e.getIsSorted();
				return i ? i !== r && (t.options.enableSortingRemoval ?? !0) && (!n || (t.options.enableMultiRemove ?? !0)) ? !1 : i === "desc" ? "asc" : "desc" : r;
			}, e.getCanSort = () => (e.columnDef.enableSorting ?? !0) && (t.options.enableSorting ?? !0) && !!e.accessorFn, e.getCanMultiSort = () => e.columnDef.enableMultiSort ?? t.options.enableMultiSort ?? !!e.accessorFn, e.getIsSorted = () => {
				let n = t.getState().sorting?.find((t) => t.id === e.id);
				return n ? n.desc ? "desc" : "asc" : !1;
			}, e.getSortIndex = () => t.getState().sorting?.findIndex((t) => t.id === e.id) ?? -1, e.clearSorting = () => {
				t.setSorting((t) => t != null && t.length ? t.filter((t) => t.id !== e.id) : []);
			}, e.getToggleSortingHandler = () => {
				let n = e.getCanSort();
				return (r) => {
					n && (r.persist == null || r.persist(), e.toggleSorting == null || e.toggleSorting(void 0, e.getCanMultiSort() ? t.options.isMultiSortEvent == null ? void 0 : t.options.isMultiSortEvent(r) : !1));
				};
			};
		},
		createTable: (e) => {
			e.setSorting = (t) => e.options.onSortingChange == null ? void 0 : e.options.onSortingChange(t), e.resetSorting = (t) => {
				e.setSorting(t ? [] : e.initialState?.sorting ?? []);
			}, e.getPreSortedRowModel = () => e.getGroupedRowModel(), e.getSortedRowModel = () => (!e._getSortedRowModel && e.options.getSortedRowModel && (e._getSortedRowModel = e.options.getSortedRowModel(e)), e.options.manualSorting || !e._getSortedRowModel ? e.getPreSortedRowModel() : e._getSortedRowModel());
		}
	},
	vk,
	Pk,
	Rk,
	Bk,
	Vk,
	Ek
];
function iA(e) {
	let t = [...rA, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = (e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
		...r,
		...e
	}, a = { ...e.initialState ?? {} };
	n._features.forEach((e) => {
		a = (e.getInitialState == null ? void 0 : e.getInitialState(a)) ?? a;
	});
	let o = [], s = !1, c = {
		_features: t,
		options: {
			...r,
			...e
		},
		initialState: a,
		_queue: (e) => {
			o.push(e), s || (s = !0, Promise.resolve().then(() => {
				for (; o.length;) o.shift()();
				s = !1;
			}).catch((e) => setTimeout(() => {
				throw e;
			})));
		},
		reset: () => {
			n.setState(n.initialState);
		},
		setOptions: (e) => {
			let t = GO(e, n.options);
			n.options = i(t);
		},
		getState: () => n.options.state,
		setState: (e) => {
			n.options.onStateChange == null || n.options.onStateChange(e);
		},
		_getRowId: (e, t, r) => (n.options.getRowId == null ? void 0 : n.options.getRowId(e, t, r)) ?? `${r ? [r.id, t].join(".") : t}`,
		getCoreRowModel: () => (n._getCoreRowModel ||= n.options.getCoreRowModel(n), n._getCoreRowModel()),
		getRowModel: () => n.getPaginationRowModel(),
		getRow: (e, t) => {
			let r = (t ? n.getPrePaginationRowModel() : n.getRowModel()).rowsById[e];
			if (!r && (r = n.getCoreRowModel().rowsById[e], !r)) throw Error();
			return r;
		},
		_getDefaultColumnDef: Q(() => [n.options.defaultColumn], (e) => (e ??= {}, {
			header: (e) => {
				let t = e.header.column.columnDef;
				return t.accessorKey ? t.accessorKey : t.accessorFn ? t.id : null;
			},
			cell: (e) => {
				var t;
				return ((t = e.renderValue()) == null || t.toString == null ? void 0 : t.toString()) ?? null;
			},
			...n._features.reduce((e, t) => Object.assign(e, t.getDefaultColumnDef == null ? void 0 : t.getDefaultColumnDef()), {}),
			...e
		}), $(e, "debugColumns", "_getDefaultColumnDef")),
		_getColumnDefs: () => n.options.columns,
		getAllColumns: Q(() => [n._getColumnDefs()], (e) => {
			let t = function(e, r, i) {
				return i === void 0 && (i = 0), e.map((e) => {
					let a = ZO(n, e, i, r), o = e;
					return a.columns = o.columns ? t(o.columns, a, i + 1) : [], a;
				});
			};
			return t(e);
		}, $(e, "debugColumns", "getAllColumns")),
		getAllFlatColumns: Q(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), $(e, "debugColumns", "getAllFlatColumns")),
		_getAllFlatColumnsById: Q(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), $(e, "debugColumns", "getAllFlatColumnsById")),
		getAllLeafColumns: Q(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), $(e, "debugColumns", "getAllLeafColumns")),
		getColumn: (e) => n._getAllFlatColumnsById()[e]
	};
	Object.assign(n, c);
	for (let e = 0; e < n._features.length; e++) {
		let t = n._features[e];
		t == null || t.createTable == null || t.createTable(n);
	}
	return n;
}
function aA() {
	return (e) => Q(() => [e.options.data], (t) => {
		let n = {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, r = function(t, i, a) {
			i === void 0 && (i = 0);
			let o = [];
			for (let c = 0; c < t.length; c++) {
				let l = nk(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
				if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
					var s;
					l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
				}
			}
			return o;
		};
		return n.rows = r(t), n;
	}, $(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function oA() {
	return (e) => Q(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
		if (!n.rows.length || !(t != null && t.length)) return n;
		let r = e.getState().sorting, i = [], a = r.filter((t) => e.getColumn(t.id)?.getCanSort()), o = {};
		a.forEach((t) => {
			let n = e.getColumn(t.id);
			n && (o[t.id] = {
				sortUndefined: n.columnDef.sortUndefined,
				invertSorting: n.columnDef.invertSorting,
				sortingFn: n.getSortingFn()
			});
		});
		let s = (e) => {
			let t = e.map((e) => ({ ...e }));
			return t.sort((e, t) => {
				for (let n = 0; n < a.length; n += 1) {
					let r = a[n], i = o[r.id], s = i.sortUndefined, c = r?.desc ?? !1, l = 0;
					if (s) {
						let n = e.getValue(r.id), i = t.getValue(r.id), a = n === void 0, o = i === void 0;
						if (a || o) {
							if (s === "first") return a ? -1 : 1;
							if (s === "last") return a ? 1 : -1;
							l = a && o ? 0 : a ? s : -s;
						}
					}
					if (l === 0 && (l = i.sortingFn(e, t, r.id)), l !== 0) return c && (l *= -1), i.invertSorting && (l *= -1), l;
				}
				return e.index - t.index;
			}), t.forEach((e) => {
				var t;
				i.push(e), (t = e.subRows) != null && t.length && (e.subRows = s(e.subRows));
			}), t;
		};
		return {
			rows: s(n.rows),
			flatRows: i,
			rowsById: n.rowsById
		};
	}, $(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
// node_modules/@tanstack/vue-table/build/lib/index.mjs
Y();
function sA() {
	return !0;
}
var cA = Symbol("merge-proxy"), lA = {
	get(e, t, n) {
		return t === cA ? n : e.get(t);
	},
	has(e, t) {
		return e.has(t);
	},
	set: sA,
	deleteProperty: sA,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: sA,
			deleteProperty: sA
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function uA(e) {
	return "value" in e ? e.value : e;
}
function dA() {
	var e = [...arguments];
	return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = uA(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in uA(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(uA(e[n])));
			return [...Array.from(new Set(t))];
		}
	}, lA);
}
function fA(e) {
	return dA(e, { data: L(e.data) });
}
function pA(e) {
	let t = /* @__PURE__ */ bt(e.data), n = iA(dA({
		state: {},
		onStateChange: () => {},
		renderFallbackValue: null,
		mergeOptions(e, n) {
			return t ? {
				...e,
				...n
			} : dA(e, n);
		}
	}, t ? fA(e) : e));
	if (t) {
		let t = /* @__PURE__ */ xt(e.data);
		Qn(t, () => {
			n.setState((e) => ({
				...e,
				data: t.value
			}));
		}, { immediate: !0 });
	}
	let r = /* @__PURE__ */ I(n.initialState);
	return Yn(() => {
		n.setOptions((n) => {
			let i = new Proxy({}, { get: (e, t) => r.value[t] });
			return dA(n, t ? fA(e) : e, {
				state: dA(i, e.state ?? {}),
				onStateChange: (t) => {
					t instanceof Function ? r.value = t(r.value) : r.value = t, e.onStateChange == null || e.onStateChange(t);
				}
			});
		});
	}), n;
}
// src/AdminEvaluation.vue
Y();
var mA = { class: "board stack" }, hA = { class: "heading spread" }, gA = { class: "row" }, _A = ["disabled"], vA = ["disabled"], yA = ["disabled"], bA = {
	key: 0,
	class: "panel error"
}, xA = {
	key: 1,
	class: "loading"
}, SA = {
	class: "cards",
	"aria-label": "核心指标"
}, CA = { class: "metric" }, wA = { key: 0 }, TA = { key: 1 }, EA = { class: "metric" }, DA = { class: "metric" }, OA = { class: "metric" }, kA = { class: "metric accent" }, AA = { class: "metric" }, jA = { class: "panel" }, MA = { class: "spread section-head" }, NA = { class: "muted" }, PA = { class: "split sections" }, FA = { class: "chips" }, IA = { key: 0 }, LA = { class: "chips" }, RA = { key: 0 }, zA = { class: "chips" }, BA = { class: "chips" }, VA = { key: 0 }, HA = { class: "chips" }, UA = { class: "chip" }, WA = { class: "table-wrap" }, GA = { class: "table" }, KA = ["aria-sort"], qA = ["onClick"], JA = { class: "num" }, YA = { class: "num" }, XA = { class: "num" }, ZA = { class: "link-cell" }, QA = ["href"], $A = { key: 0 }, ej = { class: "chips" }, tj = {
	key: 1,
	class: "empty"
}, nj = { class: "panel" }, rj = { class: "spread section-head" }, ij = { class: "tag" }, aj = {
	key: 0,
	class: "table-wrap"
}, oj = { class: "table" }, sj = ["aria-sort"], cj = ["onClick"], lj = { class: "code" }, uj = { class: "num" }, dj = { class: "num" }, fj = { class: "num" }, pj = {
	key: 1,
	class: "empty"
}, mj = {
	key: 2,
	class: "empty"
}, hj = { class: "panel" }, gj = { class: "spread section-head" }, _j = {
	key: 0,
	class: "tag"
}, vj = {
	key: 1,
	class: "tag warn"
}, yj = { class: "muted" }, bj = { class: "chips spec" }, xj = { class: "chip" }, Sj = { class: "chip" }, Cj = { class: "chip" }, wj = { class: "chip" }, Tj = { class: "chip" }, Ej = { class: "chip" }, Dj = { class: "table-wrap" }, Oj = { class: "table" }, kj = { class: "code" }, Aj = { class: "bar-cell" }, jj = ["value", "aria-label"], Mj = { class: "num" }, Nj = { class: "num" }, Pj = { class: "num" }, Fj = { class: "num" }, Ij = { class: "failures" }, Lj = {
	key: 0,
	class: "muted"
}, Rj = { key: 0 }, zj = { key: 1 }, Bj = {
	key: 1,
	class: "empty"
}, Vj = { class: "split sections" }, Hj = { class: "panel" }, Uj = { class: "spread section-head" }, Wj = {
	key: 0,
	class: "table-wrap"
}, Gj = { class: "table compact" }, Kj = { class: "num" }, qj = { class: "num" }, Jj = { class: "num" }, Yj = {
	key: 1,
	class: "empty"
}, Xj = { class: "panel" }, Zj = {
	key: 0,
	class: "history"
}, Qj = {
	key: 1,
	class: "empty"
}, $j = { class: "privacy" }, eM = /*#__PURE__*/ D_({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ I(null), n = /* @__PURE__ */ I(!1), r = /* @__PURE__ */ I(""), i = J(() => t.value?.online || {}), a = J(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), s = J(() => a.value.latest), c = J(() => t.value?.offline?.scores?.scores || []), l = J(() => t.value?.offline?.scores?.status || "disabled"), u = J(() => {
			if (!s.value?.arms) return [];
			let e = Object.entries(s.value.arms), t = Math.max(...e.map(([, e]) => e.summary.complete));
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
		}), d = J(() => u.value.find((e) => e.best) || u.value[0]), f = J(() => {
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
		}), p = {
			rag: "BM25 RAG",
			sag: "Neo4j SAG",
			hybrid: "RAG + 图谱",
			auto: "自动选路",
			unknown: "未记录"
		}, m = {
			trained: "本地训练模型",
			local: "本地规则",
			jev: "JEV",
			manual: "手动指定",
			none: "未记录"
		}, h = {
			not_used: "未启用向量",
			ready: "索引就绪",
			partial: "索引不完整",
			not_indexed: "索引未建立",
			unavailable: "向量不可用",
			disabled: "向量未配置",
			empty: "向量无结果",
			unknown: "未记录"
		}, g = {
			ok: "正常",
			error: "错误",
			unknown: "未记录"
		}, _ = {
			extract: "抽取式",
			extract_verified_summary: "抽取摘要（已核验）",
			ollama: "Ollama",
			lora: "LoRA",
			lora_verified: "LoRA（已核验）",
			lingshu: "Lingshu",
			lingshu_verified: "Lingshu（已核验）",
			none: "未生成",
			unknown: "未记录"
		}, v = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", y = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), b = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", x = (e) => u_[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未知", w = (e) => h[e] || e || "未使用", T = (e) => _[e] || e || "未记录", E = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, D = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", O = J(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		})), k = (e) => {
			let t = Object.values(e.arms || {}).map((e) => e.summary.complete_rate);
			return t.length ? Math.max(...t) : null;
		}, A = J(() => i.value.recent || []), j = /* @__PURE__ */ I([]), M = pA({
			data: A,
			columns: [
				{
					accessorKey: "started_at",
					header: "时间",
					sortDescFirst: !0
				},
				{
					accessorKey: "trace_id",
					header: "追踪"
				},
				{
					accessorKey: "status",
					header: "状态"
				},
				{
					id: "path",
					header: "路径",
					accessorFn: (e) => (e.selected || []).map(S).join(" · ")
				},
				{
					accessorKey: "elapsed_ms",
					header: "耗时",
					sortDescFirst: !0,
					sortUndefined: "last",
					meta: { num: !0 }
				},
				{
					accessorKey: "citations",
					header: "引用",
					sortDescFirst: !0,
					sortUndefined: "last",
					meta: { num: !0 }
				},
				{
					accessorKey: "nodes",
					header: "节点",
					sortDescFirst: !0,
					sortUndefined: "last",
					meta: { num: !0 }
				},
				{
					id: "trace",
					header: "",
					enableSorting: !1
				}
			],
			getCoreRowModel: aA(),
			getSortedRowModel: oA(),
			state: { get sorting() {
				return j.value;
			} },
			onSortingChange: (e) => {
				j.value = typeof e == "function" ? e(j.value) : e;
			},
			getRowId: (e) => e.trace_id
		}), N = /* @__PURE__ */ I([]), ee = pA({
			data: f,
			columns: [
				{
					accessorKey: "label",
					header: "节点"
				},
				{
					accessorKey: "count",
					header: "调用",
					sortDescFirst: !0,
					meta: { num: !0 }
				},
				{
					accessorKey: "avg",
					header: "平均",
					sortDescFirst: !0,
					sortUndefined: "last",
					meta: { num: !0 }
				},
				{
					accessorKey: "p95",
					header: "P95",
					sortDescFirst: !0,
					sortUndefined: "last",
					meta: { num: !0 }
				},
				{
					id: "status",
					header: "状态",
					enableSorting: !1
				}
			],
			getCoreRowModel: aA(),
			getSortedRowModel: oA(),
			state: { get sorting() {
				return N.value;
			} },
			onSortingChange: (e) => {
				N.value = typeof e == "function" ? e(N.value) : e;
			},
			getRowId: (e) => e.name
		});
		async function te() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await Z("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, $g(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function ne(e) {
			try {
				e === "csv" ? await __("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await __("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				$g(e);
			}
		}
		return Ra(te), (e, p) => (B(), V("div", mA, [
			U("div", hA, [U("div", null, [U("h1", null, [q(L(cl), { size: 28 }), p[2] ||= W("评测看板", -1)]), p[3] ||= U("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), U("div", gA, [
				U("button", {
					type: "button",
					disabled: n.value,
					onClick: te
				}, [q(L(El), {
					size: 15,
					class: o({ spin: n.value })
				}, null, 8, ["class"]), p[4] ||= W("刷新 ", -1)], 8, _A),
				U("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[0] ||= (e) => ne("json")
				}, [q(L(rl), { size: 15 }), p[5] ||= W("导出 JSON ", -1)], 8, vA),
				U("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[1] ||= (e) => ne("csv")
				}, [q(L(rl), { size: 15 }), p[6] ||= W("导出 CSV ", -1)], 8, yA)
			])]),
			r.value ? (B(), V("div", bA, [
				q(L(Vl), { size: 18 }),
				U("span", null, F(r.value), 1),
				U("button", {
					type: "button",
					onClick: te
				}, "重试")
			])) : G("", !0),
			n.value && !t.value ? (B(), V("div", xA, "正在汇总评测记录…")) : t.value ? (B(), V(K, { key: 2 }, [
				U("section", SA, [
					U("div", CA, [
						p[7] ||= U("span", null, "在线问答", -1),
						U("b", null, F(i.value.available ? y(i.value.total) : "—"), 1),
						i.value.available ? (B(), V("small", wA, "已隔离 " + F(y(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (B(), V("small", TA, "Langfuse：" + F(i.value.status), 1))
					]),
					U("div", EA, [
						p[8] ||= U("span", null, "回答完成率", -1),
						U("b", null, F(i.value.available ? v(i.value.answer_rate) : "—"), 1),
						U("small", null, F(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					U("div", DA, [
						p[9] ||= U("span", null, "端到端 P95", -1),
						U("b", null, F(i.value.available ? b(i.value.latency?.p95) : "—"), 1),
						U("small", null, F(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					U("div", OA, [
						p[10] ||= U("span", null, "节点调用", -1),
						U("b", null, F(i.value.available ? y(i.value.nodes_total) : "—"), 1),
						U("small", null, F(i.value.available ? y(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					U("div", kA, [
						p[11] ||= U("span", null, "独立多跳最佳完整率", -1),
						U("b", null, F(s.value ? v(d.value?.summary?.complete_rate) : "—"), 1),
						U("small", null, F(s.value ? d.value?.label : "尚未生成正式报告"), 1)
					]),
					U("div", AA, [
						p[12] ||= U("span", null, "独立题集", -1),
						U("b", null, F(s.value ? y(s.value.dataset.question_count) : "—"), 1),
						U("small", null, F(s.value ? s.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				U("section", jA, [U("div", MA, [p[13] ||= U("div", null, [U("h2", null, "在线运行"), U("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), U("span", { class: o(["tag", { warn: !i.value.available }]) }, F(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (B(), V(K, { key: 0 }, [
					U("p", NA, " 抽样 " + F(y(i.value.sampled)) + " 条根记录，排除合成评测 " + F(y(i.value.synthetic_excluded)) + " 条；当前统计 " + F(y(i.value.total)) + " 条，其中升级前或无来源标记 " + F(y(i.value.unmarked)) + " 条。" + F(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					U("div", PA, [
						U("div", null, [p[14] ||= U("h3", null, "回答状态", -1), U("div", FA, [(B(!0), V(K, null, z(i.value.status_counts, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [W(F(x(t)) + " ", 1), U("b", null, F(y(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? G("", !0) : (B(), V("small", IA, "暂无问答"))])]),
						U("div", null, [p[15] ||= U("h3", null, "检索路径", -1), U("div", LA, [(B(!0), V(K, null, z(i.value.routes, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [W(F(S(t)) + " ", 1), U("b", null, F(y(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? G("", !0) : (B(), V("small", RA, "暂无路径"))])]),
						U("div", null, [p[16] ||= U("h3", null, "选路来源", -1), U("div", zA, [(B(!0), V(K, null, z(i.value.decisions, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [W(F(C(t)) + " ", 1), U("b", null, F(y(e)), 1)]))), 128))])]),
						U("div", null, [p[17] ||= U("h3", null, "生成器", -1), U("div", BA, [(B(!0), V(K, null, z(i.value.generators, (e, t) => (B(), V("span", {
							key: t,
							class: "chip"
						}, [W(F(T(t)) + " ", 1), U("b", null, F(y(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? G("", !0) : (B(), V("small", VA, "暂无记录"))])]),
						U("div", null, [p[19] ||= U("h3", null, "降级与回退", -1), U("div", HA, [
							(B(!0), V(K, null, z(i.value.vectors, (e, t) => (B(), V("span", {
								key: t,
								class: "chip"
							}, [W(F(w(t)) + " ", 1), U("b", null, F(y(e)), 1)]))), 128)),
							U("span", UA, [p[18] ||= W("换路/回退 ", -1), U("b", null, F(y(i.value.fallback)), 1)]),
							(B(!0), V(K, null, z(O.value, (e) => (B(), V("span", {
								key: e.key,
								class: "chip"
							}, [W(F(e.title) + " ", 1), U("b", null, F(y(e.count)), 1)]))), 128))
						])])
					]),
					p[22] ||= U("div", { class: "subhead" }, [U("h3", null, "最近问答"), U("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					U("div", WA, [U("table", GA, [U("thead", null, [U("tr", null, [(B(!0), V(K, null, z(L(M).getHeaderGroups()[0].headers, (e) => (B(), V("th", {
						key: e.id,
						class: o(e.column.columnDef.meta?.num ? "num" : void 0),
						"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
					}, [e.column.getCanSort() ? (B(), V("button", {
						key: 0,
						type: "button",
						class: "sort-button",
						onClick: (t) => e.column.toggleSorting()
					}, [W(F(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (B(), H(L(Hc), {
						key: 0,
						size: 12
					})) : e.column.getIsSorted() === "desc" ? (B(), H(L(Rc), {
						key: 1,
						size: 12
					})) : (B(), H(L(Bc), {
						key: 2,
						size: 12
					}))], 8, qA)) : (B(), V(K, { key: 1 }, [W(F(e.column.columnDef.header), 1)], 64))], 10, KA))), 128))])]), U("tbody", null, [(B(!0), V(K, null, z(L(M).getRowModel().rows, (e) => (B(), V("tr", { key: e.id }, [
						U("td", null, F(E(e.original.started_at)), 1),
						U("td", null, [U("code", null, F(e.original.trace_id.slice(0, 8)), 1)]),
						U("td", null, F(x(e.original.status)), 1),
						U("td", null, F((e.original.selected || []).map(S).join(" · ") || "—"), 1),
						U("td", JA, F(b(e.original.elapsed_ms)), 1),
						U("td", YA, F(y(e.original.citations)), 1),
						U("td", XA, F(y(e.original.nodes)), 1),
						U("td", ZA, [D(e.original.trace_id) ? (B(), V("a", {
							key: 0,
							href: D(e.original.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [q(L(il), { size: 14 })], 8, QA)) : G("", !0)])
					]))), 128)), L(M).getRowModel().rows.length ? G("", !0) : (B(), V("tr", $A, [...p[20] ||= [U("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (B(), V(K, { key: 0 }, [p[21] ||= U("div", { class: "subhead" }, [U("h3", null, "最近未完成"), U("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), U("div", ej, [(B(!0), V(K, null, z(i.value.failed, (e) => (B(), V("span", {
						key: e.trace_id,
						class: "chip"
					}, [U("code", null, F(e.trace_id.slice(0, 8)), 1), W(" · " + F(x(e.status)), 1)]))), 128))])], 64)) : G("", !0)
				], 64)) : (B(), V("p", tj, " 未连接到本机 Langfuse（" + F(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				U("section", nj, [U("div", rj, [p[23] ||= U("div", null, [U("h2", null, "LangGraph 节点耗时"), U("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), U("span", ij, F(y(f.value.length)) + " 类节点", 1)]), f.value.length ? (B(), V("div", aj, [U("table", oj, [U("thead", null, [U("tr", null, [(B(!0), V(K, null, z(L(ee).getHeaderGroups()[0].headers, (e) => (B(), V("th", {
					key: e.id,
					class: o(e.column.columnDef.meta?.num ? "num" : void 0),
					"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
				}, [e.column.getCanSort() ? (B(), V("button", {
					key: 0,
					type: "button",
					class: "sort-button",
					onClick: (t) => e.column.toggleSorting()
				}, [W(F(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (B(), H(L(Hc), {
					key: 0,
					size: 12
				})) : e.column.getIsSorted() === "desc" ? (B(), H(L(Rc), {
					key: 1,
					size: 12
				})) : (B(), H(L(Bc), {
					key: 2,
					size: 12
				}))], 8, cj)) : (B(), V(K, { key: 1 }, [W(F(e.column.columnDef.header), 1)], 64))], 10, sj))), 128))])]), U("tbody", null, [(B(!0), V(K, null, z(L(ee).getRowModel().rows, (e) => (B(), V("tr", { key: e.id }, [
					U("td", null, [U("b", null, F(e.original.label), 1), U("small", lj, F(e.original.name), 1)]),
					U("td", uj, F(y(e.original.count)), 1),
					U("td", dj, F(b(e.original.avg)), 1),
					U("td", fj, F(b(e.original.p95)), 1),
					U("td", null, [(B(!0), V(K, null, z(e.original.status, (e, t) => (B(), V("span", {
						key: t,
						class: o(["chip", { warn: t === "error" }])
					}, [W(F(g[t] || x(t)) + " ", 1), U("b", null, F(y(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (B(), V("p", pj, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (B(), V("p", mj, "Langfuse 未连接，节点统计暂不可用。"))]),
				U("section", hj, [U("div", gj, [p[24] ||= U("div", null, [U("h2", null, "独立多跳对照"), U("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), s.value ? (B(), V("span", _j, F(s.value.dataset.label), 1)) : (B(), V("span", vj, "暂无报告"))]), s.value ? (B(), V(K, { key: 0 }, [
					U("p", yj, [
						p[25] ||= W(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						U("code", null, F(s.value.dataset.digest.slice(0, 16)) + "…", 1),
						p[26] ||= W("。 ", -1)
					]),
					U("div", bj, [
						U("span", xj, [p[27] ||= W("题目 ", -1), U("b", null, F(s.value.dataset.question_count), 1)]),
						U("span", Sj, [p[28] ||= W("轮次 ", -1), U("b", null, F(s.value.rounds), 1)]),
						U("span", Cj, [p[29] ||= W("候选上限 ", -1), U("b", null, F(s.value.settings.candidate_limit), 1)]),
						U("span", wj, [p[30] ||= W("引用上限 ", -1), U("b", null, F(s.value.settings.limit), 1)]),
						U("span", Tj, [p[31] ||= W("生成器 ", -1), U("b", null, F(s.value.settings.generator), 1)]),
						U("span", Ej, [p[32] ||= W("重排 ", -1), U("b", null, F(s.value.settings.scorer === "rules" ? "未启用" : s.value.settings.scorer), 1)])
					]),
					U("div", Dj, [U("table", Oj, [p[33] ||= U("thead", null, [U("tr", null, [
						U("th", null, "检索方案"),
						U("th", null, "两跳完整"),
						U("th", null, "三跳完整"),
						U("th", null, "整体完整率"),
						U("th", { class: "num" }, "证据覆盖"),
						U("th", { class: "num" }, "引用精确"),
						U("th", { class: "num" }, "P50"),
						U("th", { class: "num" }, "P95")
					])], -1), U("tbody", null, [(B(!0), V(K, null, z(u.value, (e) => (B(), V("tr", {
						key: e.key,
						class: o({ best: e.best })
					}, [
						U("td", null, [U("b", null, F(e.label), 1), U("small", kj, F(e.mode) + F(e.semantic ? " + vector" : ""), 1)]),
						U("td", null, F(e.summary.by_hops[2].complete) + "/" + F(e.summary.by_hops[2].total), 1),
						U("td", null, F(e.summary.by_hops[3].complete) + "/" + F(e.summary.by_hops[3].total), 1),
						U("td", Aj, [U("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, jj), U("b", null, F(v(e.summary.complete_rate)), 1)]),
						U("td", Mj, F(v(e.summary.evidence_recall)), 1),
						U("td", Nj, F(v(e.summary.citation_precision)), 1),
						U("td", Pj, F(b(e.summary.request_ms?.p50)), 1),
						U("td", Fj, F(b(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					p[34] ||= U("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					U("details", Ij, [U("summary", null, "未答全明细（" + F(s.value.missing.length) + " 条）", 1), (B(!0), V(K, null, z(u.value, (e) => (B(), V("div", {
						key: e.key,
						class: "failure-group"
					}, [
						U("h4", null, [W(F(e.label) + " ", 1), U("small", null, F(e.failed.length) + " / " + F(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? G("", !0) : (B(), V("p", Lj, "全部答全。")),
						(B(!0), V(K, null, z(e.failed, (e) => (B(), V("p", {
							key: e.id,
							class: "failure"
						}, [
							U("b", null, F(e.id), 1),
							W(" · " + F(x(e.status)) + " · " + F(e.question) + " ", 1),
							e.missing.length ? (B(), V("small", Rj, "缺失：" + F(e.missing.join("、")), 1)) : G("", !0),
							e.extra.length ? (B(), V("small", zj, "额外：" + F(e.extra.join("、")), 1)) : G("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (B(), V("p", Bj, [...p[35] ||= [
					W(" 尚未生成独立多跳评测报告。运行 ", -1),
					U("code", null, "python -m benchmarks.independent_eval", -1),
					W(" 后刷新。 ", -1)
				]]))]),
				U("div", Vj, [U("section", Hj, [U("div", Uj, [p[36] ||= U("div", null, [U("h2", null, "Langfuse 离线评分"), U("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), U("span", { class: o(["tag", { warn: l.value !== "configured" }]) }, F(l.value), 3)]), c.value.length ? (B(), V("div", Wj, [U("table", Gj, [p[37] ||= U("thead", null, [U("tr", null, [
					U("th", null, "评分"),
					U("th", null, "组"),
					U("th", { class: "num" }, "数量"),
					U("th", { class: "num" }, "均值"),
					U("th", { class: "num" }, "P95")
				])], -1), U("tbody", null, [(B(!0), V(K, null, z(c.value, (e) => (B(), V("tr", { key: e.name }, [
					U("td", null, [U("code", null, F(e.name), 1)]),
					U("td", null, F(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					U("td", Kj, F(y(e.n)), 1),
					U("td", qj, F(y(e.avg)), 1),
					U("td", Jj, F(y(e.p95)), 1)
				]))), 128))])])])) : (B(), V("p", Yj, "暂无离线评分，或 Langfuse 未连接。"))]), U("section", Xj, [p[38] ||= U("div", { class: "spread section-head" }, [U("div", null, [U("h2", null, "评测历史"), U("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (B(), V("div", Zj, [(B(!0), V(K, null, z(a.value.history, (e) => (B(), V("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					U("time", null, F(E(e.generated_at)), 1),
					U("strong", null, F(e.dataset.label), 1),
					U("small", null, F(e.rounds) + " 轮 · 最佳 " + F(v(k(e))), 1)
				]))), 128))])) : (B(), V("p", Qj, "暂无历史记录。"))])]),
				U("p", $j, F(t.value.privacy), 1)
			], 64)) : G("", !0)
		]));
	}
}, [["__scopeId", "data-v-ae0d50f4"]]);
// src/Profile.vue
Y();
var tM = {
	key: 0,
	class: "personal stack"
}, nM = { class: "profile-head" }, rM = { class: "avatar" }, iM = { class: "who" }, aM = { class: "row" }, oM = ["disabled"], sM = { class: "personal-grid" }, cM = { class: "stack" }, lM = { class: "spread" }, uM = { class: "muted" }, dM = ["disabled"], fM = {
	key: 0,
	class: "panel"
}, pM = { class: "spread" }, mM = { href: "#history" }, hM = ["href"], gM = {
	key: 0,
	class: "muted"
}, _M = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, vM = {
	key: 0,
	role: "alert"
}, yM = ["disabled"], bM = {
	__name: "Profile",
	setup(e) {
		let t = t_.value, n = /* @__PURE__ */ I(t.nickname), r = /* @__PURE__ */ I(""), i = /* @__PURE__ */ I(""), a = /* @__PURE__ */ I(""), o = /* @__PURE__ */ I(null), s = /* @__PURE__ */ I(!1), c = /* @__PURE__ */ I("");
		Ra(async () => {
			if (t.role === "user") try {
				o.value = await Z("/api/history?limit=3");
			} catch (e) {
				$g(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await s_();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await Z("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						t_.value?.username === t.username && (t_.value = e, n.value = e.nickname, Qg("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await Z("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), a_(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, $g(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => L(t_) ? (B(), V("div", tM, [U("div", nM, [
			U("div", rM, F(Array.from(L(t_).nickname)[0]), 1),
			U("div", iM, [U("h1", null, F(L(t_).nickname), 1), U("div", aM, [U("span", null, [q(L(Nl), { size: 14 }), W(" " + F(L(t_).role === "user" ? "普通用户" : "管理员"), 1)]), U("small", null, "@" + F(L(t_).username), 1)])]),
			U("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [q(L(_l), { size: 16 }), t[7] ||= W("退出登录", -1)], 8, oM)
		]), U("div", sM, [U("div", cM, [U("form", {
			class: "panel",
			onSubmit: t[2] ||= xc((e) => l("nickname"), ["prevent"])
		}, [
			U("h2", null, [q(L(Ul)), t[8] ||= W("个人资料", -1)]),
			U("label", null, [t[9] ||= W("昵称", -1), R(U("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[mc, n.value]])]),
			U("div", lM, [U("small", uM, F(L(t_).created_at ? "加入于 " + (/* @__PURE__ */ new Date(L(t_).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), U("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === L(t_).nickname
			}, "保存昵称", 8, dM)])
		], 32), L(t_).role === "user" ? (B(), V("section", fM, [U("div", pM, [U("h2", null, [q(L(Dl)), t[10] ||= W("最近问答", -1)]), U("a", mM, "全部记录 " + F(o.value?.total) + " →", 1)]), o.value ? (B(), V(K, { key: 0 }, [(B(!0), V(K, null, z(o.value.items, (e) => (B(), V("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [U("span", null, F(e.question), 1), q(L(zc), { size: 16 })], 8, hM))), 128)), o.value.total ? G("", !0) : (B(), V("p", gM, [...t[11] ||= [W("还没有保存过问答。", -1), U("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : G("", !0)])) : (B(), V("a", _M, [t[12] ||= W("进入资料维护", -1), q(L(zc))]))]), U("form", {
			class: "panel",
			onSubmit: t[6] ||= xc((e) => l("password"), ["prevent"])
		}, [
			U("h2", null, [q(L(dl)), t[13] ||= W("修改密码", -1)]),
			U("label", null, [t[14] ||= W("当前密码", -1), R(U("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, r.value]])]),
			U("label", null, [t[15] ||= W("新密码", -1), R(U("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, i.value]])]),
			U("label", null, [t[16] ||= W("确认新密码", -1), R(U("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, a.value]])]),
			t[17] ||= U("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (B(), V("p", vM, F(c.value), 1)) : G("", !0),
			U("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, yM)
		], 32)])])) : G("", !0);
	}
};
// src/Records.vue
Y();
var xM = {
	key: 0,
	class: "personal stack"
}, SM = { class: "spread" }, CM = ["disabled"], wM = { class: "records-grid" }, TM = { class: "panel" }, EM = {
	"aria-label": "搜索",
	class: "primary"
}, DM = { class: "spread record-count" }, OM = { class: "record-list" }, kM = [
	"aria-pressed",
	"disabled",
	"onClick"
], AM = {
	key: 0,
	class: "spread pager"
}, jM = ["disabled"], MM = ["disabled"], NM = {
	class: "panel record-detail",
	"aria-live": "polite"
}, PM = {
	key: 0,
	role: "alert"
}, FM = { class: "spread" }, IM = { class: "tag" }, LM = { key: 0 }, RM = {
	key: 1,
	class: "turn-links"
}, zM = ["href"], BM = ["onClick", "href"], VM = {
	key: 2,
	class: "follow-options"
}, HM = ["onClick", "disabled"], UM = { class: "tag" }, WM = { key: 0 }, GM = ["disabled", "data-ref"], KM = { key: 0 }, qM = { class: "spread" }, JM = ["disabled"], YM = ["disabled"], XM = {
	key: 2,
	class: "muted"
}, ZM = {
	key: 3,
	class: "empty"
}, QM = 8, $M = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ I(""), r = /* @__PURE__ */ I([]), i = /* @__PURE__ */ I(0), a = /* @__PURE__ */ I(0), o = /* @__PURE__ */ I(null), s = /* @__PURE__ */ I(null), c = /* @__PURE__ */ I(!1), l = /* @__PURE__ */ I(!1), u = /* @__PURE__ */ I(!1), d = /* @__PURE__ */ I(""), f = Wg(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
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
				let n = await Vg(() => Z("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !Pg(e) && (d.value = e.message);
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
				let o = await Vg(() => Z("/api/history?" + new URLSearchParams({
					offset: e,
					limit: QM,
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
				n.current() && !Pg(e) && (d.value = e.message);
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
				if (await Z("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: r.signal }), !r.current() || !v()) return;
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && Qg(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !Pg(e) && $g(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function A(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			r_.value = {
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
			if (t && !Xg.value.has(t)) {
				u.value = !0;
				try {
					await E_().catch(() => {});
				} finally {
					u.value = !1;
				}
				if (s.value !== e) return;
			}
			let n = t && Xg.value.has(t) ? {
				parent: null,
				topic: t
			} : null, r = g.start();
			u.value = !0;
			try {
				if (!t && e.parent) {
					let { id: t, question: i, topics: a } = await Z("/api/history/" + e.parent.id, void 0, void 0, { signal: r.signal });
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
				r_.value = n, n_.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !Pg(e) && $g(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return Ra(() => {
			E_().catch(() => {}), E(0, t.route.id);
		}), Ha(() => f.dispose()), (e, t) => L(t_)?.role === "user" ? (B(), V("div", xM, [U("div", SM, [t[7] ||= U("div", null, [U("h1", null, "历史问答"), U("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), U("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => k(!0)
		}, [q(L(Bl), { size: 16 }), t[6] ||= W("清空全部 ", -1)], 8, CM)]), U("div", wM, [U("section", TM, [
			U("form", {
				class: "record-search",
				onSubmit: xc(O, ["prevent"])
			}, [R(U("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: O
			}, null, 544), [[mc, n.value]]), U("button", EM, [q(L(jl), { size: 18 })])], 32),
			U("div", DM, [U("h3", null, [q(L(Dl), { size: 16 }), t[8] ||= W("我的提问", -1)]), U("small", null, "共 " + F(i.value) + " 条", 1)]),
			U("div", OM, [(B(!0), V(K, null, z(r.value, (e) => (B(), V("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [U("span", null, F(e.parent_id ? "↳ " : "") + F(e.question), 1), U("small", null, F(S(e.created_at)) + " · " + F(x(e.mode)), 1)], 8, kM))), 128))]),
			i.value > QM ? (B(), V("div", AM, [
				U("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - QM)
				}, "上一页", 8, jM),
				U("small", null, F(1 + a.value / QM) + " / " + F(Math.ceil(i.value / QM)), 1),
				U("button", {
					disabled: a.value + QM >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + QM)
				}, " 下一页 ", 8, MM)
			])) : G("", !0)
		]), U("section", NM, [d.value ? (B(), V("div", PM, [U("p", null, F(d.value), 1), U("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (B(), V(K, { key: 1 }, [
			U("div", FM, [U("span", IM, F(x(s.value.mode)), 1), U("small", null, F(S(s.value.created_at)), 1)]),
			U("h2", null, F(s.value.question), 1),
			s.value.context_entity ? (B(), V("small", LM, "关联术语 · " + F(L(Zg)(s.value.context_entity)), 1)) : G("", !0),
			s.value.parent || s.value.children.length ? (B(), V("div", RM, [s.value.parent ? (B(), V("a", {
				key: 0,
				onClick: t[4] ||= xc((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + F(s.value.parent.question), 9, zM)) : G("", !0), (B(!0), V(K, null, z(s.value.children, (e) => (B(), V("a", {
				onClick: xc((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + F(e.question), 9, BM))), 128))])) : G("", !0),
			s.value.topics.length ? (B(), V("div", VM, [t[9] ||= U("small", null, "接着问", -1), (B(!0), V(K, null, z(s.value.topics, (e) => (B(), V("button", {
				key: e.id,
				onClick: (t) => A(e.id),
				disabled: l.value
			}, [W(F(e.name) + " ", 1), q(L(Vc), { size: 14 })], 8, HM))), 128))])) : G("", !0),
			(B(!0), V(K, null, z(s.value.responses, (e, t) => (B(), V("article", { key: t }, [U("h3", null, [
				q(L(yl), { size: 17 }),
				W(F(x(e.method)), 1),
				U("span", UM, F(L(u_)[e.status] || e.status), 1)
			]), (B(!0), V(K, null, z(e.parts, (t, n) => (B(), V("div", { key: n }, [
				e.parts.length > 1 ? (B(), V("strong", WM, F(n + 1) + ". " + F(t.question), 1)) : G("", !0),
				U("p", null, F(t.answer), 1),
				(B(!0), V(K, null, z(t.sources, (e) => (B(), V("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [W(F(e.title) + " · 第 " + F(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (B(), H(L(Vc), {
					key: 1,
					size: 13
				})) : (B(), V("span", KM, " · 原版本已失效"))], 8, GM))), 128))
			]))), 128))]))), 128)),
			U("div", qM, [U("button", {
				class: "primary",
				onClick: j,
				disabled: l.value || u.value
			}, [q(L(Ol), { size: 15 }), t[10] ||= W("重新提问", -1)], 8, JM), U("button", {
				onClick: t[5] ||= (e) => k(!1),
				disabled: l.value
			}, [q(L(Bl), { size: 15 }), t[11] ||= W("删除记录", -1)], 8, YM)])
		], 64)) : c.value || o.value ? (B(), V("p", XM, "正在读取记录…")) : (B(), V("div", ZM, [
			q(L(Dl), { size: 42 }),
			U("h2", null, F(L(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= U("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : G("", !0);
	}
};
Y(), Bm();
var eN = {
	key: 0,
	class: "loading"
}, tN = ["inert"], nN = ["href"], rN = { "aria-label": "主导航" }, iN = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], aN = { class: "side-bottom" }, oN = {
	key: 0,
	class: "db-widget"
}, sN = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, cN = { class: "surface" }, lN = { class: "bar" }, uN = ["aria-expanded"], dN = { class: "crumb" }, fN = { class: "bar-actions" }, pN = ["href", "title"], mN = ["title"], hN = ["aria-label"], gN = { id: "main" }, _N = {
	key: 0,
	class: "panel"
}, vN = {
	key: 1,
	class: "loading"
}, yN = { class: "disclaimer" }, bN = { id: "inside" }, xN = { class: "muted" }, SN = { class: "tag" }, CN = { class: "muted" }, wN = {
	key: 0,
	class: "muted"
}, TN = { class: "muted" }, EN = { class: "row" }, DN = ["href"], ON = ["href"], kN = {
	key: 2,
	class: "muted"
}, AN = { key: 2 }, jN = /*#__PURE__*/ D_({
	__name: "App",
	setup(e) {
		let t = J(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					yl
				],
				[
					"wiki",
					"术语百科",
					Wc
				],
				[
					"books",
					"教材库",
					fl
				],
				[
					"network",
					"知识图谱",
					Wl
				],
				[
					"ecg",
					"心电样例",
					Lc
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Jc
			], ...t_.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				cl
			], [
				"admin",
				"资料维护",
				Ml
			]] : []]],
			["我的空间", t_.value ? [...t_.value.role === "user" ? [[
				"history",
				"历史问答",
				Dl
			]] : [], [
				"profile",
				"个人中心",
				Ul
			]] : [[
				"login",
				"登录 / 注册",
				gl
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ I(location.hash), i = J(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = t_.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: t_.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !t_.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: jS,
			wiki: fC,
			books: $C,
			ecg: Ow,
			network: sT,
			admin: WO,
			"admin-eval": eM,
			profile: bM,
			history: $M,
			eval: jw
		};
		function s(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let c = J(() => i.value.page === "login"), l = J(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), u = /* @__PURE__ */ I(""), d = null, f = J(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), p = J(() => f.value[1].find(([e]) => e === i.value.page)[1]), m = /* @__PURE__ */ I(!1), h = window.matchMedia("(max-width: 860px)"), g = /* @__PURE__ */ I(h.matches), _ = /* @__PURE__ */ I(!1), v = /* @__PURE__ */ I(!1), y = J(() => g.value ? v.value ? "关闭导航" : "打开导航" : _.value ? "展开侧栏" : "收起侧栏");
		function b() {
			g.value = h.matches, v.value = !1;
		}
		let x = /* @__PURE__ */ I(localStorage.getItem("heartqa.motion") === "off");
		Qn(x, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let S = /* @__PURE__ */ I(localStorage.getItem("heartqa.theme") === "night");
		Qn(S, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let C = /* @__PURE__ */ I(!1), w = /* @__PURE__ */ I(""), T = /* @__PURE__ */ I(), E = /* @__PURE__ */ xt(null), D = /* @__PURE__ */ I(""), O = /* @__PURE__ */ I(!1), k = J(() => ky(E.value?.url)), A = J(() => Ay(E.value?.reading_url)), j = J(() => !!E.value?.url && !k.value || !!E.value?.reading_url && !A.value), M = Wg(), N = M.channel(), ee = 0;
		async function te(e) {
			let t = N.start(), n = ++ee;
			if (E.value = null, D.value = "", O.value = !e, T.value.open || T.value.showModal(), !e) t.end();
			else try {
				let r = await Z("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === ee && T.value?.open && (E.value = r);
			} catch (e) {
				t.current() && n === ee && T.value?.open && !Pg(e) && (D.value = e.message);
			}
		}
		function ne() {
			ee++, N.cancel();
		}
		function re(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && te(t);
		}
		async function ie() {
			w.value = "";
			try {
				await S_(), C.value = !0;
			} catch (e) {
				w.value = e.message;
			}
		}
		function ae() {
			v.value = !1, ee++, T.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), C.value && S_().catch($g);
		}
		function oe(e) {
			e.key === "Escape" && (v.value = !1);
		}
		return Qn(p, (e) => document.title = e + " · 心知", { immediate: !0 }), Ra(() => {
			window.addEventListener("hashchange", ae), window.addEventListener("keydown", oe), h.addEventListener("change", b), d = Ey(), o_().catch($g).finally(() => {
				m.value = !0, ie();
			});
		}), Ha(() => {
			M.dispose(), window.removeEventListener("hashchange", ae), window.removeEventListener("keydown", oe), h.removeEventListener("change", b), d?.();
		}), (e, d) => (B(), H(L(zm), {
			"delay-duration": 350,
			"skip-delay-duration": 600
		}, {
			default: Gn(() => [
				q(Ov, {
					dark: S.value,
					quiet: x.value,
					mode: l.value,
					onRenderer: d[0] ||= (e) => u.value = e
				}, null, 8, [
					"dark",
					"quiet",
					"mode"
				]),
				m.value ? c.value ? (B(), H(vv, {
					key: 1,
					quiet: x.value,
					dark: S.value,
					onTheme: d[1] ||= (e) => S.value = !S.value
				}, null, 8, ["quiet", "dark"])) : (B(), V("div", {
					key: 2,
					class: o(["shell", {
						collapsed: _.value && !g.value,
						drawer: v.value
					}]),
					onClick: re
				}, [
					v.value ? (B(), V("div", {
						key: 0,
						class: "veil",
						onClick: d[2] ||= (e) => v.value = !1
					})) : G("", !0),
					U("aside", {
						class: "side",
						id: "sidebar",
						inert: g.value && !v.value
					}, [
						U("a", {
							class: "wordmark",
							href: s("ask"),
							onClick: d[3] ||= (e) => v.value = !1
						}, [q(j_), d[11] ||= U("span", null, [W("心知 "), U("em", null, "HeartQA")], -1)], 8, nN),
						U("nav", rN, [(B(!0), V(K, null, z(t.value, ([e, t]) => (B(), V("section", { key: e }, [U("h3", null, F(e), 1), (B(!0), V(K, null, z(t, ([e, t, n]) => (B(), V("a", {
							key: e,
							href: s(e),
							onClick: d[4] ||= (e) => v.value = !1,
							title: t,
							"aria-label": t,
							"aria-current": i.value.page === e ? "page" : void 0
						}, [(B(), H(Ar(n), { size: 20 })), U("span", null, F(t), 1)], 8, iN))), 128))]))), 128))]),
						U("div", aN, [L(Gg).inventory ? (B(), V("section", oN, [U("h3", null, [q(L(nl), { size: 16 }), d[12] ||= W("本地知识库", -1)]), (B(!0), V(K, null, z([
							["知识实体", L(Gg).inventory.entities],
							["图谱关系", L(Gg).inventory.relations],
							["证据段落", L(Gg).inventory.passages]
						], ([e, t]) => (B(), V("p", { key: e }, [U("span", null, F(e), 1), U("b", null, [q(L(Cy), {
							value: t,
							locales: "en-US",
							animated: !x.value,
							"aria-label": t.toLocaleString("en-US")
						}, null, 8, [
							"value",
							"animated",
							"aria-label"
						])])]))), 128))])) : G("", !0), U("a", sN, [
							q(L(Uc), { size: 18 }),
							d[13] ||= U("span", null, "接口文档", -1),
							q(L(Vc), { size: 15 })
						])])
					], 8, tN),
					U("div", cN, [
						U("header", lN, [
							q(z_, { text: y.value }, {
								default: Gn(() => [U("button", {
									class: "plain",
									"aria-label": "切换侧栏",
									"aria-controls": "sidebar",
									"aria-expanded": g.value ? v.value : !_.value,
									onClick: d[5] ||= (e) => g.value ? v.value = !v.value : _.value = !_.value
								}, [q(L(xl), { size: 19 })], 8, uN)]),
								_: 1
							}, 8, ["text"]),
							U("div", dN, [
								U("span", null, F(f.value[0]), 1),
								q(L(Qc), { size: 15 }),
								U("strong", null, F(p.value), 1)
							]),
							U("div", fN, [
								U("a", {
									class: "account-link",
									href: s(L(t_) ? "profile" : "login"),
									title: L(t_)?.username || "登录 / 注册"
								}, [q(L(Ul), { size: 16 }), U("span", null, F(L(t_)?.nickname || "登录"), 1)], 8, pN),
								u.value && u.value !== "css" ? (B(), V("span", {
									key: 0,
									class: "gpu-pill",
									title: "液态玻璃着色器后端：" + u.value.toUpperCase()
								}, [d[14] ||= U("i", null, null, -1), W(F(x.value ? "静谧" : u.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, mN)) : G("", !0),
								U("span", { class: o(["online", { offline: L(Gg).neo4j !== "ready" }]) }, [d[15] ||= U("i", null, null, -1), W(F(L(Gg).neo4j === "ready" ? "图谱在线" : C.value ? "文档模式" : "连接中"), 1)], 2),
								q(z_, { text: S.value ? "浅色模式" : "深色模式" }, {
									default: Gn(() => [U("button", {
										class: "plain",
										onClick: d[6] ||= (e) => S.value = !S.value,
										"aria-label": S.value ? "浅色模式" : "深色模式"
									}, [(B(), H(Ar(S.value ? L(zl) : L(bl)), { size: 19 }))], 8, hN)]),
									_: 1
								}, 8, ["text"]),
								q(z_, { text: "使用说明" }, {
									default: Gn(() => [U("button", {
										class: "plain",
										"aria-label": "使用说明",
										onClick: d[7] ||= (e) => te()
									}, [q(L(el), { size: 20 })])]),
									_: 1
								})
							])
						]),
						U("main", gN, [!C.value && w.value ? (B(), V("section", _N, [U("p", null, F(w.value), 1), U("button", { onClick: ie }, "重新连接")])) : C.value ? G("", !0) : (B(), V("div", vN, [q(L(Lc), { class: "breath" }), d[16] ||= W(" 正在连接本地知识库…", -1)])), q(Ws, {
							name: "page",
							mode: "out-in"
						}, {
							default: Gn(() => [C.value ? (B(), H(Ar(a[i.value.page]), {
								key: L(n) || r.value,
								route: i.value
							}, null, 8, ["route"])) : G("", !0)]),
							_: 1
						})]),
						U("footer", yN, [
							q(L(Nl), { size: 15 }),
							d[17] ||= W("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
							d[18] ||= U("a", {
								href: "https://obophenotype.github.io/human-phenotype-ontology/",
								target: "_blank",
								rel: "noopener"
							}, "HPO 2026-12-09 ↗", -1)
						])
					]),
					U("dialog", {
						id: "details",
						ref_key: "dialog",
						ref: T,
						onClose: ne,
						onClick: d[10] ||= xc((e) => T.value.close(), ["self"])
					}, [U("div", bN, [U("button", {
						class: "plain close",
						"aria-label": "关闭",
						onClick: d[8] ||= (e) => T.value.close()
					}, [q(L(Gl), { size: 20 })]), O.value ? (B(), V(K, { key: 0 }, [
						d[20] ||= U("h2", null, "使用心知", -1),
						U("label", null, [R(U("input", {
							type: "checkbox",
							"onUpdate:modelValue": d[9] ||= (e) => x.value = e
						}, null, 512), [[hc, x.value]]), d[19] ||= W(" 减少动画效果", -1)]),
						d[21] ||= U("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
						d[22] ||= U("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
						d[23] ||= U("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
						U("p", xN, " 本机已发布 " + F(L(Gg).published_sources) + " 条来源记录，包含 " + F(L(Gg).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
					], 64)) : E.value ? (B(), V(K, { key: 1 }, [
						U("span", SN, F(E.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
						U("h2", null, F(E.value.title), 1),
						U("p", CN, F(E.value.publisher) + " / " + F(E.value.section), 1),
						d[26] ||= U("h3", { class: "line" }, "知识摘要", -1),
						U("p", null, F(E.value.summary), 1),
						d[27] ||= U("h3", null, "原文短摘", -1),
						U("blockquote", null, F(E.value.excerpt), 1),
						E.value.source.startsWith("hpo_") ? (B(), V("p", wN, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : G("", !0),
						U("p", TN, [
							W(" 资料版本 v" + F(E.value.version) + " · 第 " + F(E.value.id.split(".").pop()) + " 段", 1),
							d[24] ||= U("br", null, null, -1),
							W("版本编号　" + F(E.value.revision), 1)
						]),
						U("div", EN, [
							A.value ? (B(), V("a", {
								key: 0,
								class: "btn",
								href: A.value
							}, "对照教材原段", 8, DN)) : G("", !0),
							k.value ? (B(), V("a", {
								key: 1,
								class: "primary btn",
								target: "_blank",
								rel: "noreferrer",
								href: k.value
							}, [d[25] ||= W("访问来源网站 ", -1), q(L(il), { size: 15 })], 8, ON)) : G("", !0),
							j.value ? (B(), V("span", kN, "来源链接不符合 HTTPS 安全规则，未显示。")) : G("", !0)
						])
					], 64)) : (B(), V("p", AN, F(D.value || "正在回读当前发布版本…"), 1))])], 544)
				], 2)) : (B(), V("div", eN, "正在连接心知…")),
				q(L(Mg), {
					class: "heartqa-toaster",
					theme: S.value ? "dark" : "light",
					position: "bottom-center",
					duration: 4700,
					gap: 8,
					"visible-toasts": 3,
					"rich-colors": "",
					"close-button": "",
					"toast-options": { closeButtonAriaLabel: "关闭通知" },
					"container-aria-label": "操作通知"
				}, null, 8, ["theme"])
			]),
			_: 1
		}));
	}
}, [["__scopeId", "data-v-fe9d25eb"]]);
Y(), wc(jN).mount("#app");
