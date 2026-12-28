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
			let r = e[n], o = A(r) ? a(r) : i(r);
			if (o) for (let e in o) t[e] = o[e];
		}
		return t;
	}
	if (A(e) || M(e)) return e;
}
function a(e) {
	let t = {};
	return e.replace(we, (e) => e.startsWith("/*") ? "" : e).split(Se).forEach((e) => {
		if (e) {
			let n = e.split(Ce);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function o(e) {
	let t = "";
	if (A(e)) t = e;
	else if (E(e)) for (let n = 0; n < e.length; n++) {
		let r = o(e[n]);
		r && (t += r + " ");
	}
	else if (M(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function s(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !A(t) && (e.class = o(t)), n && (e.style = i(n)), e;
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
	let r = ee(e), i = ee(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = j(e), i = j(t), r || i ? e === t : (r = E(e), i = E(t), r || i ? r && i ? f(e, t, n, l) : !1 : (r = M(e), i = M(t), r || i ? !r || !i ? !1 : f(e, t, n, d) : String(e) === String(t))));
}
function m(e, t) {
	return e.findIndex((e) => p(e, t));
}
function h(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? ne(e) : String(e);
}
var g, _, v, y, b, x, S, C, w, T, E, D, O, ee, k, A, j, M, te, N, ne, re, ie, ae, oe, se, ce, le, ue, de, fe, pe, me, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, De, P, Oe, ke, Ae = t((() => {
	g = {}, _ = [], v = () => {}, y = () => !1, b = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), x = (e) => e.startsWith("onUpdate:"), S = Object.assign, C = (e, t) => {
		let n = e.indexOf(t);
		n > -1 && e.splice(n, 1);
	}, w = Object.prototype.hasOwnProperty, T = (e, t) => w.call(e, t), E = Array.isArray, D = (e) => ne(e) === "[object Map]", O = (e) => ne(e) === "[object Set]", ee = (e) => ne(e) === "[object Date]", k = (e) => typeof e == "function", A = (e) => typeof e == "string", j = (e) => typeof e == "symbol", M = (e) => typeof e == "object" && !!e, te = (e) => (M(e) || k(e)) && k(e.then) && k(e.catch), N = Object.prototype.toString, ne = (e) => N.call(e), re = (e) => ne(e).slice(8, -1), ie = (e) => ne(e) === "[object Object]", ae = (e) => A(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, oe = /* @__PURE__ */ r(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), se = 1e4, ce = (e) => {
		let t = /* @__PURE__ */ Object.create(null), n = 0;
		return ((r) => {
			let i = t[r];
			return i === void 0 ? (++n > se && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
		});
	}, le = /-\w/g, ue = /* @__PURE__ */ ce((e) => e.replace(le, (e) => e.slice(1).toUpperCase())), de = /\B([A-Z])/g, fe = /* @__PURE__ */ ce((e) => e.replace(de, "-$1").toLowerCase()), pe = /* @__PURE__ */ ce((e) => e.charAt(0).toUpperCase() + e.slice(1)), me = /* @__PURE__ */ ce((e) => e ? `on${pe(e)}` : ""), he = (e, t) => !Object.is(e, t), ge = (e, ...t) => {
		for (let n = 0; n < e.length; n++) e[n](...t);
	}, _e = (e, t, n, r = !1) => {
		Object.defineProperty(e, t, {
			configurable: !0,
			enumerable: !1,
			writable: r,
			value: n
		});
	}, ve = (e) => {
		let t = parseFloat(e);
		return isNaN(t) ? e : t;
	}, ye = (e) => {
		let t = A(e) ? Number(e) : NaN;
		return isNaN(t) ? e : t;
	}, xe = () => be ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, Se = /;(?![^(]*\))/g, Ce = /:([^]+)/, we = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g, Te = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Ee = /* @__PURE__ */ r(Te), De = (e) => !!(e && e.__v_isRef === !0), P = (e) => A(e) ? e : e == null ? "" : E(e) || M(e) && (e.toString === N || !k(e.toString)) ? De(e) ? P(e.value) : JSON.stringify(e, Oe, 2) : String(e), Oe = (e, t) => De(t) ? Oe(e, t.value) : D(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ke(t, r) + " =>"] = n, e), {}) } : O(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ke(e)) } : j(t) ? ke(t) : M(t) && !E(t) && !ie(t) ? String(t) : t, ke = (e, t = "") => j(e) ? `Symbol(${e.description ?? t})` : e;
}));
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
function je(e) {
	return new Lt(e);
}
function Me() {
	return It;
}
function Ne(e, t = !1) {
	It && (It.active ? It.cleanups.push(e) : e());
}
function Pe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Ut, Ut = e) : (e.next = Ht, Ht = e);
}
function Fe() {
	Vt++;
}
function Ie() {
	if (--Vt > 0) return;
	if (Ut) {
		let e = Ut;
		for (Ut = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Ht;) {
		let t = Ht;
		for (Ht = void 0; t;) {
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
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === Kt) || (e.globalVersion = Kt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !ze(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = Rt, r = Wt;
	Rt = e, Wt = !0;
	try {
		Le(e);
		let n = e.fn(e._value);
		(t.version === 0 || he(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		Rt = n, Wt = r, Re(e), e.flags &= -3;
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
function Ue() {
	Gt.push(Wt), Wt = !1;
}
function We() {
	let e = Gt.pop();
	Wt = e === void 0 || e;
}
function Ge(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = Rt;
		Rt = void 0;
		try {
			t();
		} finally {
			Rt = e;
		}
	}
}
function Ke(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) Ke(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
function qe(e, t, n) {
	if (Wt && Rt) {
		let t = Yt.get(e);
		t || Yt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Jt()), r.map = t, r.key = n), r.track();
	}
}
function Je(e, t, n, r, i, a) {
	let o = Yt.get(e);
	if (!o) {
		Kt++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Fe(), t === "clear") o.forEach(s);
	else {
		let i = E(e), a = i && ae(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Qt || !j(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Qt)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Xt)), D(e) && s(o.get(Zt)));
				break;
			case "delete":
				i || (s(o.get(Xt)), D(e) && s(o.get(Zt)));
				break;
			case "set": D(e) && s(o.get(Xt));
		}
	}
	Ie();
}
function Ye(e, t) {
	let n = Yt.get(e);
	return n && n.get(t);
}
function Xe(e) {
	let t = /* @__PURE__ */ bt(e);
	return t === e || (qe(t, "iterate", Qt), /* @__PURE__ */ vt(e)) ? t : /* @__PURE__ */ _t(e) ? /* @__PURE__ */ gt(e) ? t.map((e) => Sn(xn(e))) : t.map(Sn) : t.map(xn);
}
function Ze(e) {
	return qe(e = /* @__PURE__ */ bt(e), "iterate", Qt), e;
}
function Qe(e, t) {
	return /* @__PURE__ */ _t(e) ? Sn(/* @__PURE__ */ gt(e) ? xn(t) : t) : xn(t);
}
function $e(e, t, n) {
	let r = Ze(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ vt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => et(a.next(), n), i !== en[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => et(a._next(), n);
	}
	return a;
}
function et(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
function tt(e, t, n, r, i, a) {
	let o = Ze(e), s = o !== e && !/* @__PURE__ */ vt(e), c = o[t];
	if (c !== en[t]) {
		let t = c.apply(e, a);
		return s ? xn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, Qe(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function nt(e, t, n, r) {
	let i = Ze(e), a = i !== e && !/* @__PURE__ */ vt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = Qe(e, t)), n.call(this, t, Qe(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? Qe(e, c) : c;
}
function rt(e, t, n) {
	let r = /* @__PURE__ */ bt(e);
	qe(r, "iterate", Qt);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ yt(n[0]) ? (n[0] = /* @__PURE__ */ bt(n[0]), r[t](...n)) : i;
}
function it(e, t, n = []) {
	Ue(), Fe();
	let r = (/* @__PURE__ */ bt(e))[t].apply(e, n);
	return Ie(), We(), r;
}
function at(e) {
	j(e) || (e = String(e));
	let t = /* @__PURE__ */ bt(this);
	return qe(t, "has", e), t.hasOwnProperty(e);
}
function ot(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ bt(i), o = D(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? dn : t ? Sn : xn;
		return !t && qe(a, "iterate", c ? Zt : Xt), S(Object.create(l), { next() {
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
function st(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function ct(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ bt(r), a = /* @__PURE__ */ bt(n);
			e || (he(n, a) && qe(i, "get", n), qe(i, "get", a));
			let { has: o } = fn(i), s = t ? dn : e ? Sn : xn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && qe(/* @__PURE__ */ bt(t), "iterate", Xt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ bt(n), i = /* @__PURE__ */ bt(t);
			return e || (he(t, i) && qe(r, "has", t), qe(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ bt(a), s = t ? dn : e ? Sn : xn;
			return !e && qe(o, "iterate", Xt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return S(n, e ? {
		add: st("add"),
		set: st("set"),
		delete: st("delete"),
		clear: st("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ bt(this), r = fn(n), i = /* @__PURE__ */ bt(e), a = !t && !/* @__PURE__ */ vt(e) && !/* @__PURE__ */ _t(e) ? i : e;
			return r.has.call(n, a) || he(e, a) && r.has.call(n, e) || he(i, a) && r.has.call(n, i) || (n.add(a), Je(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ vt(n) || /* @__PURE__ */ _t(n) || (n = /* @__PURE__ */ bt(n));
			let r = /* @__PURE__ */ bt(this), { has: i, get: a } = fn(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ bt(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? he(n, s) && Je(r, "set", e, n, s) : Je(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ bt(this), { has: n, get: r } = fn(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ bt(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Je(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ bt(this), t = e.size !== 0, n = e.clear();
			return t && Je(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = ot(r, e, t);
	}), n;
}
function lt(e, t) {
	let n = ct(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(T(n, i) && i in r ? n : r, i, a);
}
function ut(e) {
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
function dt(e) {
	return /* @__PURE__ */ _t(e) ? e : ht(e, !1, sn, pn, _n);
}
// @__NO_SIDE_EFFECTS__
function ft(e) {
	return ht(e, !1, ln, mn, vn);
}
// @__NO_SIDE_EFFECTS__
function pt(e) {
	return ht(e, !0, cn, hn, yn);
}
// @__NO_SIDE_EFFECTS__
function mt(e) {
	return ht(e, !0, un, gn, bn);
}
function ht(e, t, n, r, i) {
	if (!M(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = ut(re(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function gt(e) {
	return /* @__PURE__ */ _t(e) ? /* @__PURE__ */ gt(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function _t(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function vt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function yt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function bt(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ bt(t) : e;
}
function xt(e) {
	return !T(e, "__v_skip") && Object.isExtensible(e) && _e(e, "__v_skip", !0), e;
}
// @__NO_SIDE_EFFECTS__
function St(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	return wt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function Ct(e) {
	return wt(e, !0);
}
function wt(e, t) {
	return /* @__PURE__ */ St(e) ? e : new Cn(e, t);
}
function Tt(e) {
	e.dep && e.dep.trigger();
}
function I(e) {
	return /* @__PURE__ */ St(e) ? e.value : e;
}
function Et(e) {
	return k(e) ? e() : I(e);
}
function Dt(e) {
	return /* @__PURE__ */ gt(e) ? e : new Proxy(e, wn);
}
function Ot(e) {
	return new Tn(e);
}
// @__NO_SIDE_EFFECTS__
function kt(e) {
	let t = E(e) ? Array(e.length) : {};
	for (let n in e) t[n] = jt(e, n);
	return t;
}
// @__NO_SIDE_EFFECTS__
function At(e, t, n) {
	return /* @__PURE__ */ St(e) ? e : k(e) ? new Dn(e) : M(e) && arguments.length > 1 ? jt(e, t, n) : /* @__PURE__ */ F(e);
}
function jt(e, t, n) {
	return new En(e, t, n);
}
// @__NO_SIDE_EFFECTS__
function Mt(e, t, n = !1) {
	let r, i;
	return k(e) ? r = e : (r = e.get, i = e.set), new On(r, i, n);
}
function Nt(e, t = !1, n = jn) {
	if (n) {
		let t = An.get(n);
		t || An.set(n, t = []), t.push(e);
	}
}
function Pt(e, t, n = g) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ vt(e) || i === !1 || i === 0 ? Ft(e, 1) : Ft(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ St(e) ? (d = () => e.value, m = /* @__PURE__ */ vt(e)) : /* @__PURE__ */ gt(e) ? (d = () => l(e), m = !0) : E(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ gt(e) || /* @__PURE__ */ vt(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ St(e)) return e.value;
		if (/* @__PURE__ */ gt(e)) return l(e);
		if (k(e)) return c ? c(e, 2) : e();
	})) : d = k(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			Ue();
			try {
				f();
			} finally {
				We();
			}
		}
		let t = jn;
		jn = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			jn = t;
		}
	} : v, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => Ft(e(), t);
	}
	let _ = Me(), y = () => {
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
	let b = h ? Array(e.length).fill(kn) : kn, x = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => he(e, b[t])) : he(n, b))) {
					let e = jn;
					Ue();
					try {
						f && f(), jn = u;
						let e = [
							n,
							b === kn ? void 0 : h && b[0] === kn ? [] : b,
							p
						];
						b = n, c ? c(t, 3, e) : t(...e);
					} finally {
						jn = e, We();
					}
				}
			} else u.run();
		}
	};
	return s && s(x), u = new Bt(d), u.scheduler = o ? () => o(x, !1) : x, p = (e) => Nt(e, !1, u), f = u.onStop = () => {
		let e = An.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			An.delete(u);
		}
	}, t ? r ? x(!0) : b = u.run() : o ? o(x.bind(null, !0), !0) : u.run(), y.pause = u.pause.bind(u), y.resume = u.resume.bind(u), y.stop = y, y;
}
function Ft(e, t = Infinity, n) {
	if (t <= 0 || !M(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ St(e)) Ft(e.value, t, n);
	else if (E(e)) for (let r = 0; r < e.length; r++) Ft(e[r], t, n);
	else if (O(e) || D(e)) e.forEach((e) => {
		Ft(e, t, n);
	});
	else if (ie(e)) {
		for (let r in e) Ft(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Ft(e[r], t, n);
	}
	return e;
}
var It, Lt, Rt, zt, Bt, Vt, Ht, Ut, Wt, Gt, Kt, qt, Jt, Yt, Xt, Zt, Qt, $t, en, tn, nn, rn, an, on, sn, cn, ln, un, dn, fn, pn, mn, hn, gn, _n, vn, yn, bn, xn, Sn, Cn, wn, Tn, En, Dn, On, kn, An, jn, Mn = t((() => {
	Ae(), Lt = class {
		constructor(e = !1) {
			this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && It && (It.active ? (this.parent = It, this.index = (It.scopes || (It.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
				let t = It;
				try {
					return It = this, e();
				} finally {
					It = t;
				}
			}
		}
		on() {
			++this._on === 1 && (this.prevScope = It, It = this);
		}
		off() {
			if (this._on > 0 && --this._on === 0) {
				if (It === this) It = this.prevScope;
				else {
					let e = It;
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
	}, zt = /* @__PURE__ */ new WeakSet(), Bt = class {
		constructor(e) {
			this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, It && (It.active ? It.effects.push(this) : this.flags &= -2);
		}
		pause() {
			this.flags |= 64;
		}
		resume() {
			this.flags & 64 && (this.flags &= -65, zt.has(this) && (zt.delete(this), this.trigger()));
		}
		notify() {
			this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Pe(this);
		}
		run() {
			if (!(this.flags & 1)) return this.fn();
			this.flags |= 2, Ge(this), Le(this);
			let e = Rt, t = Wt;
			Rt = this, Wt = !0;
			try {
				return this.fn();
			} finally {
				Re(this), Rt = e, Wt = t, this.flags &= -3;
			}
		}
		stop() {
			if (this.flags & 1) {
				for (let e = this.deps; e; e = e.nextDep) Ve(e);
				this.deps = this.depsTail = void 0, Ge(this), this.onStop && this.onStop(), this.flags &= -2;
			}
		}
		trigger() {
			this.flags & 64 ? zt.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
		}
		runIfDirty() {
			ze(this) && this.run();
		}
		get dirty() {
			return ze(this);
		}
	}, Vt = 0, Wt = !0, Gt = [], Kt = 0, qt = class {
		constructor(e, t) {
			this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
		}
	}, Jt = class {
		constructor(e) {
			this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
		}
		track(e) {
			if (!Rt || !Wt || Rt === this.computed) return;
			let t = this.activeLink;
			if (t === void 0 || t.sub !== Rt) t = this.activeLink = new qt(Rt, this), Rt.deps ? (t.prevDep = Rt.depsTail, Rt.depsTail.nextDep = t, Rt.depsTail = t) : Rt.deps = Rt.depsTail = t, Ke(t);
			else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
				let e = t.nextDep;
				e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = Rt.depsTail, t.nextDep = void 0, Rt.depsTail.nextDep = t, Rt.depsTail = t, Rt.deps === t && (Rt.deps = e);
			}
			return t;
		}
		trigger(e) {
			this.version++, Kt++, this.notify(e);
		}
		notify(e) {
			Fe();
			try {
				for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
			} finally {
				Ie();
			}
		}
	}, Yt = /* @__PURE__ */ new WeakMap(), Xt = /* @__PURE__ */ Symbol(""), Zt = /* @__PURE__ */ Symbol(""), Qt = /* @__PURE__ */ Symbol(""), $t = {
		__proto__: null,
		[Symbol.iterator]() {
			return $e(this, Symbol.iterator, (e) => Qe(this, e));
		},
		concat(...e) {
			return Xe(this).concat(...e.map((e) => E(e) ? Xe(e) : e));
		},
		entries() {
			return $e(this, "entries", (e) => (e[1] = Qe(this, e[1]), e));
		},
		every(e, t) {
			return tt(this, "every", e, t, void 0, arguments);
		},
		filter(e, t) {
			return tt(this, "filter", e, t, (e) => e.map((e) => Qe(this, e)), arguments);
		},
		find(e, t) {
			return tt(this, "find", e, t, (e) => Qe(this, e), arguments);
		},
		findIndex(e, t) {
			return tt(this, "findIndex", e, t, void 0, arguments);
		},
		findLast(e, t) {
			return tt(this, "findLast", e, t, (e) => Qe(this, e), arguments);
		},
		findLastIndex(e, t) {
			return tt(this, "findLastIndex", e, t, void 0, arguments);
		},
		forEach(e, t) {
			return tt(this, "forEach", e, t, void 0, arguments);
		},
		includes(...e) {
			return rt(this, "includes", e);
		},
		indexOf(...e) {
			return rt(this, "indexOf", e);
		},
		join(e) {
			return Xe(this).join(e);
		},
		lastIndexOf(...e) {
			return rt(this, "lastIndexOf", e);
		},
		map(e, t) {
			return tt(this, "map", e, t, void 0, arguments);
		},
		pop() {
			return it(this, "pop");
		},
		push(...e) {
			return it(this, "push", e);
		},
		reduce(e, ...t) {
			return nt(this, "reduce", e, t);
		},
		reduceRight(e, ...t) {
			return nt(this, "reduceRight", e, t);
		},
		shift() {
			return it(this, "shift");
		},
		some(e, t) {
			return tt(this, "some", e, t, void 0, arguments);
		},
		splice(...e) {
			return it(this, "splice", e);
		},
		toReversed() {
			return Xe(this).toReversed();
		},
		toSorted(e) {
			return Xe(this).toSorted(e);
		},
		toSpliced(...e) {
			return Xe(this).toSpliced(...e);
		},
		unshift(...e) {
			return it(this, "unshift", e);
		},
		values() {
			return $e(this, "values", (e) => Qe(this, e));
		}
	}, en = Array.prototype, tn = /* @__PURE__ */ r("__proto__,__v_isRef,__isVue"), nn = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(j)), rn = class {
		constructor(e = !1, t = !1) {
			this._isReadonly = e, this._isShallow = t;
		}
		get(e, t, n) {
			if (t === "__v_skip") return e.__v_skip;
			let r = this._isReadonly, i = this._isShallow;
			if (t === "__v_isReactive") return !r;
			if (t === "__v_isReadonly") return r;
			if (t === "__v_isShallow") return i;
			if (t === "__v_raw") return n === (r ? i ? bn : yn : i ? vn : _n).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
			let a = E(e);
			if (!r) {
				let e;
				if (a && (e = $t[t])) return e;
				if (t === "hasOwnProperty") return at;
			}
			let o = Reflect.get(e, t, /* @__PURE__ */ St(e) ? e : n);
			if ((j(t) ? nn.has(t) : tn(t)) || (r || qe(e, "get", t), i)) return o;
			if (/* @__PURE__ */ St(o)) {
				let e = a && ae(t) ? o : o.value;
				return r && M(e) ? /* @__PURE__ */ pt(e) : e;
			}
			return M(o) ? r ? /* @__PURE__ */ pt(o) : /* @__PURE__ */ dt(o) : o;
		}
	}, an = class extends rn {
		constructor(e = !1) {
			super(!1, e);
		}
		set(e, t, n, r) {
			let i = e[t], a = E(e) && ae(t);
			if (!this._isShallow) {
				let e = /* @__PURE__ */ _t(i);
				if (!/* @__PURE__ */ vt(n) && !/* @__PURE__ */ _t(n) && (i = /* @__PURE__ */ bt(i), n = /* @__PURE__ */ bt(n)), !a && /* @__PURE__ */ St(i) && !/* @__PURE__ */ St(n)) return e || (i.value = n), !0;
			}
			let o = a ? Number(t) < e.length : T(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ St(e) ? e : r);
			return e === /* @__PURE__ */ bt(r) && s && (o ? he(n, i) && Je(e, "set", t, n, i) : Je(e, "add", t, n)), s;
		}
		deleteProperty(e, t) {
			let n = T(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
			return i && n && Je(e, "delete", t, void 0, r), i;
		}
		has(e, t) {
			let n = Reflect.has(e, t);
			return j(t) && nn.has(t) || qe(e, "has", t), n;
		}
		ownKeys(e) {
			return qe(e, "iterate", E(e) ? "length" : Xt), Reflect.ownKeys(e);
		}
	}, on = class extends rn {
		constructor(e = !1) {
			super(!0, e);
		}
		set(e, t) {
			return !0;
		}
		deleteProperty(e, t) {
			return !0;
		}
	}, sn = /* @__PURE__ */ new an(), cn = /* @__PURE__ */ new on(), ln = /* @__PURE__ */ new an(!0), un = /* @__PURE__ */ new on(!0), dn = (e) => e, fn = (e) => Reflect.getPrototypeOf(e), pn = { get: /* @__PURE__ */ lt(!1, !1) }, mn = { get: /* @__PURE__ */ lt(!1, !0) }, hn = { get: /* @__PURE__ */ lt(!0, !1) }, gn = { get: /* @__PURE__ */ lt(!0, !0) }, _n = /* @__PURE__ */ new WeakMap(), vn = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ new WeakMap(), bn = /* @__PURE__ */ new WeakMap(), xn = (e) => M(e) ? /* @__PURE__ */ dt(e) : e, Sn = (e) => M(e) ? /* @__PURE__ */ pt(e) : e, Cn = class {
		constructor(e, t) {
			this.dep = new Jt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ bt(e), this._value = t ? e : xn(e), this.__v_isShallow = t;
		}
		get value() {
			return this.dep.track(), this._value;
		}
		set value(e) {
			let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ vt(e) || /* @__PURE__ */ _t(e);
			e = n ? e : /* @__PURE__ */ bt(e), he(e, t) && (this._rawValue = e, this._value = n ? e : xn(e), this.dep.trigger());
		}
	}, wn = {
		get: (e, t, n) => t === "__v_raw" ? e : I(Reflect.get(e, t, n)),
		set: (e, t, n, r) => {
			let i = e[t];
			return /* @__PURE__ */ St(i) && !/* @__PURE__ */ St(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
		}
	}, Tn = class {
		constructor(e) {
			this.__v_isRef = !0, this._value = void 0;
			let t = this.dep = new Jt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
			this._get = n, this._set = r;
		}
		get value() {
			return this._value = this._get();
		}
		set value(e) {
			this._set(e);
		}
	}, En = class {
		constructor(e, t, n) {
			this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = j(t) ? t : String(t), this._raw = /* @__PURE__ */ bt(e);
			let r = !0, i = e;
			if (!E(e) || j(this._key) || !ae(this._key)) do
				r = !/* @__PURE__ */ yt(i) || /* @__PURE__ */ vt(i);
			while (r && (i = i.__v_raw));
			this._shallow = r;
		}
		get value() {
			let e = this._object[this._key];
			return this._shallow && (e = I(e)), this._value = e === void 0 ? this._defaultValue : e;
		}
		set value(e) {
			if (this._shallow && /* @__PURE__ */ St(this._raw[this._key])) {
				let t = this._object[this._key];
				if (/* @__PURE__ */ St(t)) {
					t.value = e;
					return;
				}
			}
			this._object[this._key] = e;
		}
		get dep() {
			return Ye(this._raw, this._key);
		}
	}, Dn = class {
		constructor(e) {
			this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
		}
		get value() {
			return this._value = this._getter();
		}
	}, On = class {
		constructor(e, t, n) {
			this.fn = e, this.setter = t, this._value = void 0, this.dep = new Jt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = Kt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
		}
		notify() {
			if (this.flags |= 16, !(this.flags & 8) && Rt !== this) return Pe(this, !0), !0;
		}
		get value() {
			let e = this.dep.track();
			return Be(this), e && (e.version = this.dep.version), this._value;
		}
		set value(e) {
			this.setter && this.setter(e);
		}
	}, kn = {}, An = /* @__PURE__ */ new WeakMap(), jn = void 0;
}));
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function Nn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		Fn(e, t, n);
	}
}
function Pn(e, t, n, r) {
	if (k(e)) {
		let i = Nn(e, t, n, r);
		return i && te(i) && i.catch((e) => {
			Fn(e, t, n, void 0, !0);
		}), i;
	}
	if (E(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Pn(e[a], t, n, r));
		return i;
	}
}
function Fn(e, t, n, r = !0, i = !1) {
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
			Ue(), Nn(o, null, 10, [
				e,
				a,
				s
			]), We();
			return;
		}
	}
	In(e, n, a, r, s);
}
function In(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
function Ln(e) {
	let t = ua || la;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Rn(e) {
	let t = aa + 1, n = ia.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = ia[r], a = fa(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function zn(e) {
	if (!(e.flags & 1)) {
		let t = fa(e), n = ia[ia.length - 1];
		!n || !(e.flags & 2) && t >= fa(n) ? ia.push(e) : ia.splice(Rn(t), 0, e), e.flags |= 1, Bn();
	}
}
function Bn() {
	ua ||= la.then(Gn);
}
function Vn(e) {
	if (!E(e)) sa && e.id === -1 ? sa.splice(ca + 1, 0, e) : e.flags & 1 || (oa.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) oa.push(e[t]);
	Bn();
}
function Hn(e, t, n, r = aa + 1) {
	for (; r < ia.length; r++) {
		let n = ia[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			ia.splice(r, 1), r = e ? r - 1 : aa, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Un(e, t, n = 0) {
	if (oa.length) {
		let e = oa, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < oa.length; i++) {
				let a = oa[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? oa[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => fa(e) - fa(t));
		if (oa.length = r, sa) {
			for (let e = 0; e < i.length; e++) sa.push(i[e]);
			return;
		}
		for (sa = i, ca = 0; ca < sa.length; ca++) {
			let e = sa[ca];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		sa = null, ca = 0;
	}
}
function Wn(e, t) {
	if (da) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(oa);
	e(), da = !0;
	try {
		Hn(void 0, t), Un(void 0, n, t);
	} finally {
		da = !1;
	}
}
function Gn(e) {
	try {
		for (aa = 0; aa < ia.length; aa++) {
			let e = ia[aa];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Nn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; aa < ia.length; aa++) {
			let e = ia[aa];
			e && (e.flags &= -2);
		}
		aa = -1, ia.length = 0, Un(e), ua = null, (ia.length || oa.length) && Gn(e);
	}
}
function Kn(e) {
	let t = pa;
	return pa = e, ma = e && e.type.__scopeId || null, t;
}
function L(e, t = pa, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && ji(-1);
		let i = Kn(t), a = Eo.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Eo.length; e > a; e--) Ai();
			Kn(i), r._d && ji(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function qn(e, t) {
	if (pa === null) return e;
	let n = Qi(pa), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = g] = t[e];
		i && (k(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && Ft(a), r.push({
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
function Jn(e, t, n, r) {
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
		l && (Ue(), Pn(l, n, 8, [
			e.el,
			c,
			i,
			t
		]), We());
	}
}
function Yn(e, t) {
	if (No) {
		let n = No.provides, r = No.parent && No.parent.provides;
		r === n && (n = No.provides = Object.create(r)), n[e] = t;
	}
}
function Xn(e, t, n = !1) {
	let r = Po();
	if (r || no) {
		let i = no ? no._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && k(t) ? t.call(r && r.proxy) : t;
	}
}
function Zn() {
	return !!(Po() || no);
}
function Qn(e, t) {
	return tr(e, null, t);
}
function $n(e, t) {
	return tr(e, null, { flush: "post" });
}
function er(e, t) {
	return tr(e, null, { flush: "sync" });
}
function R(e, t, n) {
	return tr(e, t, n);
}
function tr(e, t, n = g) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = S({}, n), c = t && r || !t && a !== "post", l;
	if (zo) {
		if (a === "sync") {
			let e = ga();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = v, e.resume = v, e.pause = v, e;
		}
	}
	let u = No;
	s.call = (e, t, n) => Pn(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, bo(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : zn(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Pt(e, t, s);
	return zo && (l ? l.push(f) : c && f()), f;
}
function nr(e, t, n) {
	let r = this.proxy, i = A(e) ? e.includes(".") ? rr(r, e) : () => r[e] : e.bind(r, r), a;
	k(t) ? a = t : (a = t.handler, n = t);
	let o = Lo(this), s = tr(i, a.bind(r), n);
	return o(), s;
}
function rr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
function ir(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !_a.has(e) && (!d || ba(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function ar(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
	let m = t.target = wa(t.props, c), h = ba(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (f(m, c), p(e, t), t.targetAnchor || sr(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || sr(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), or(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
function or(e, t) {
	let n = e.ctx;
	n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function sr(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[va] = o, e && (r(a, e, i), r(o, e, i)), o;
}
function cr() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return za(() => {
		e.isMounted = !0;
	}), Ha(() => {
		e.isUnmounting = !0;
	}), e;
}
function lr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== wo) {
			t = n;
			break;
		}
	}
	return t;
}
function ur(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function dr(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: d, onLeave: f, onAfterLeave: p, onLeaveCancelled: m, onBeforeAppear: h, onAppear: g, onAfterAppear: _, onAppearCancelled: v } = t, y = String(e.key), b = ur(n, e), x = (e, t) => {
		e && Pn(e, r, 9, t);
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
			t[Da] && t[Da](!0);
			let a = b[y];
			if (a && Pi(e, a)) {
				let e = a.el[Da];
				if (!e) {
					let t = gr(a);
					e = t && t.el[Da];
				}
				e && e();
			}
			x(r, [t]);
		},
		enter(e) {
			if (e[Da]) {
				C.delayedLeave && C.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = g || c, r = _ || l, a = v || u;
				else return;
			}
			let o = !1;
			e[Oa] = (t) => {
				o || (o = !0, x(t ? a : r, [e]), C.delayedLeave && C.delayedLeave(), e[Oa] = void 0);
			};
			let s = e[Oa].bind(null, !1);
			t ? S(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Oa] && t[Oa](!0), n.isUnmounting) return r();
			x(d, [t]);
			let a = !1;
			t[Da] = (n) => {
				a || (a = !0, r(), x(n ? m : p, [t]), t[Da] = void 0, b[i] === e && delete b[i]);
			};
			let o = t[Da].bind(null, !1);
			b[i] = e, f ? S(f, [t, o]) : o();
		},
		clone(e) {
			let i = dr(e, t, n, r);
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
function fr(e) {
	if (Ia(e)) return e = Li(e), e.children = null, e;
}
function pr(e) {
	if (!Ia(e)) return ya(e.type) && e.children ? lr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && k(n.default)) return n.default();
	}
}
function mr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		mr(ya(n.type) && pr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && mr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === J && E(e.children)) {
		let n = ci(e.children, !1);
		n && mr(n, t);
	}
}
function hr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === J ? (o.patchFlag & 128 && i++, r = r.concat(hr(o.children, t, s))) : (t || o.type !== wo) && r.push(s == null ? o : Li(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function gr(e) {
	if (e.component) return gr(e.component.subTree);
	if (e.type === J) {
		let t = E(e.children) && ci(e.children, !1);
		return t ? gr(t) : void 0;
	}
	if (e.type !== wo) return e;
}
// @__NO_SIDE_EFFECTS__
function z(e, t) {
	return k(e) ? /* @__PURE__ */ S({ name: e.name }, t, { setup: e }) : e;
}
function _r() {
	let e = Po();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function vr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function yr(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
function br(e, t, n, r, i = !1) {
	if (E(e)) {
		e.forEach((e, a) => br(e, t && (E(t) ? t[a] : t), n, r, i));
		return;
	}
	if (Fa(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && br(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Qi(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === g ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ bt(d), p = d === g ? y : (e) => !yr(u, e) && T(f, e), m = (e, t) => !(t && yr(u, t));
	if (l != null && l !== c) {
		if (xr(t), A(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ St(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (k(c)) Nn(c, s, 12, [o, u]);
	else {
		let t = A(c), r = /* @__PURE__ */ St(c);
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
					s(), Na.delete(e);
				};
				t.id = -1, Na.set(e, t), bo(t, n);
			} else xr(e), s();
		}
	}
}
function xr(e) {
	let t = Na.get(e);
	t && (t.flags |= 8, Na.delete(e));
}
function Sr(e, t) {
	if (Pa(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Pa(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
// @__NO_SIDE_EFFECTS__
function Cr(e) {
	k(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ z({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => Sr(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = No;
			if (vr(e), u) return () => wr(u, e);
			let t = (t) => {
				l = null, Fn(t, e, 13, !r, !0);
			};
			if (s && e.suspense || zo) return p().then((t) => () => wr(t, e)).catch((e) => (t(e), () => r ? Y(r, { error: e }) : null));
			let a = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(), d = /* @__PURE__ */ F(!!i), f, m;
			return Ne(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && Ia(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return wr(u, e);
				if (c.value && r) return Y(r, { error: c.value });
				if (n && !d.value) return wr(n, e);
			};
		}
	});
}
function wr(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = Y(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
function Tr(e, t) {
	Dr(e, "a", t);
}
function Er(e, t) {
	Dr(e, "da", t);
}
function Dr(e, t, n = No) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (kr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Ia(e.parent.vnode) && Or(r, t, n, e), e = e.parent;
	}
}
function Or(e, t, n, r) {
	let i = kr(t, e, r, !0), a = kr("um", () => C(r[t], i), n);
	a.flags = 16;
}
function kr(e, t, n = No, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ue();
			let i = Lo(n), a = Pn(t, n, e, r);
			return i(), We(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
function Ar(e, t = No) {
	kr("ec", e, t);
}
function jr(e) {
	return A(e) ? Mr(qa, e, !1) || e : e || Ja;
}
function Mr(e, t, n = !0, r = !1) {
	let i = pa || No;
	if (i) {
		let n = i.type;
		if (e === qa) {
			let e = $i(n, !1);
			if (e && (e === t || e === ue(t) || e === pe(ue(t)))) return n;
		}
		let a = Nr(i[e] || n[e], t) || Nr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Nr(e, t) {
	return e && (e[t] || e[ue(t)] || e[pe(ue(t))]);
}
function B(e, t, n, r) {
	let i, a = n && n[r], o = E(e);
	if (o || A(e)) {
		let n = o && /* @__PURE__ */ gt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ vt(e), s = /* @__PURE__ */ _t(e), e = Ze(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Sn(xn(e[n])) : xn(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (M(e)) {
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
function V(e, t, n, r, i, a) {
	if (n ??= {}, pa.ce || pa.parent && Fa(pa.parent) && pa.parent.ce) {
		let e = a != null && n.key == null ? S({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), H(), W(J, null, [Y("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Eo.length;
	H();
	let c;
	try {
		let i = o && Pr(o(n)), s = n.key || a || i && i.key;
		c = W(J, { key: (s && !j(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Eo.length; e > s; e--) Ai();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Pr(e) {
	return e.some((e) => !Ni(e) || !(e.type === wo || e.type === J && !Pr(e.children))) ? e : null;
}
function Fr(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : me(r)] = e[r];
	return n;
}
function Ir() {
	return Rr("useSlots").slots;
}
function Lr() {
	return Rr("useAttrs").attrs;
}
function Rr(e) {
	let t = Po();
	return t.setupContext ||= Zi(t);
}
function zr(e) {
	return E(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Br(e, t) {
	let n = zr(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? E(r) || k(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function Vr(e, t) {
	return !e || !t ? e || t : E(e) && E(t) ? e.concat(t) : S({}, zr(e), zr(t));
}
function Hr(e) {
	let t = Kr(e), n = e.proxy, r = e.ctx;
	$a = !1, t.beforeCreate && Wr(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: y, destroyed: b, unmounted: x, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: D, expose: O, inheritAttrs: ee, components: A, directives: j, filters: te } = t;
	if (l && Ur(l, r, null), o) for (let e in o) {
		let t = o[e];
		k(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		M(t) && (e.data = /* @__PURE__ */ dt(t));
	}
	if ($a = !0, a) for (let e in a) {
		let t = a[e], i = k(t) ? t.bind(n, n) : k(t.get) ? t.get.bind(n, n) : v, o = !k(t) && k(t.set) ? t.set.bind(n) : v, s = X({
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
	if (s) for (let e in s) Gr(s[e], r, n, e);
	if (c) {
		let e = k(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Yn(t, e[t]);
		});
	}
	u && Wr(u, e, "c");
	function N(e, t) {
		E(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (N(Ra, d), N(za, f), N(Ba, p), N(Va, m), N(Tr, h), N(Er, g), N(Ar, T), N(Ka, C), N(Ga, w), N(Ha, y), N(Ua, x), N(Wa, D), E(O)) {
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
	S && e.render === v && (e.render = S), ee != null && (e.inheritAttrs = ee), A && (e.components = A), j && (e.directives = j), D && vr(e);
}
function Ur(e, t, n = v) {
	E(e) && (e = Xr(e));
	for (let n in e) {
		let r = e[n], i;
		i = M(r) ? "default" in r ? Xn(r.from || n, r.default, !0) : Xn(r.from || n) : Xn(r), /* @__PURE__ */ St(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Wr(e, t, n) {
	Pn(E(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Gr(e, t, n, r) {
	let i = r.includes(".") ? rr(n, r) : () => n[r];
	if (A(e)) {
		let n = t[e];
		k(n) && R(i, n);
	} else if (k(e)) R(i, e.bind(n));
	else if (M(e)) {
		if (E(e)) e.forEach((e) => Gr(e, t, n, r));
		else {
			let r = k(e.handler) ? e.handler.bind(n) : t[e.handler];
			k(r) && R(i, r, e);
		}
	}
}
function Kr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => qr(c, e, o, !0)), qr(c, t, o)), M(t) && a.set(t, c), c;
}
function qr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && qr(e, a, n, !0), i && i.forEach((t) => qr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = eo[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
function Jr(e, t) {
	return t ? e ? function() {
		return S(k(e) ? e.call(this, this) : e, k(t) ? t.call(this, this) : t);
	} : t : e;
}
function Yr(e, t) {
	return Qr(Xr(e), Xr(t));
}
function Xr(e) {
	if (E(e)) {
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
	return e ? S(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function $r(e, t) {
	return e ? E(e) && E(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : S(/* @__PURE__ */ Object.create(null), zr(e), zr(t ?? {})) : t;
}
function ei(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = S(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Zr(e[r], t[r]);
	return n;
}
function ti() {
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
function ni(e, t) {
	return function(n, r = null) {
		k(n) || (n = S({}, n)), r != null && !M(r) && (r = null);
		let i = ti(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: to++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Wo,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && k(e.install) ? (a.add(e), e.install(c, ...t)) : k(e) && (a.add(e), e(c, ...t))), c;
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
					let u = c._ceVNode || Y(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Qi(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Pn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = no;
				no = c;
				try {
					return e();
				} finally {
					no = t;
				}
			}
		};
		return c;
	};
}
function ri(e, t, n = g) {
	let r = Po(), i = ue(t), a = fe(t), o = ro(e, i), s = Ot((o, s) => {
		let c, l = g, u;
		return er(() => {
			let t = e[i];
			he(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!he(o, c) && !(l !== g && he(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), he(e, l) && (he(e, o) && !he(o, u) || f && l !== g && !he(o, c)) && s(), l = e, u = o;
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
function ii(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || g, i = n, a = t.startsWith("update:"), o = a && ro(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => A(e) ? e.trim() : e)), o.number && (i = i.map(ve)));
	let s, c = r[s = me(t)] || r[s = me(ue(t))];
	!c && a && (c = r[s = me(fe(t))]), c && Pn(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Pn(l, e, 6, i);
	}
}
function ai(e, t, n = !1) {
	let r = n ? io : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!k(e)) {
		let r = (e) => {
			let n = ai(e, t, !0);
			n && (s = !0, S(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (M(e) && r.set(e, null), null) : (E(a) ? a.forEach((e) => o[e] = null) : S(o, a), M(e) && r.set(e, o), o);
}
function oi(e, t) {
	return !e || !b(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), T(e, t[0].toLowerCase() + t.slice(1)) || T(e, fe(t)) || T(e, t));
}
function si(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = Kn(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = zi(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = zi(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : ao(s);
		}
	} catch (t) {
		Eo.length = 0, Fn(t, e, 1), _ = Y(wo);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(x) && (v = oo(v, a)), y = Li(y, v, !1, !0));
	}
	return n.dirs && (y = Li(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && mr(ya(y.type) && pr(y) || y, n.transition), _ = y, Kn(g), _;
}
function ci(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Ni(r)) {
			if (r.type !== wo || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
function li(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? ui(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (di(o, r, n) && !oi(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || ui(r, o, l) : !!o;
	return !1;
}
function ui(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!T(e, a) || di(t, e, a) && !oi(n, a)) return !0;
	}
	return !1;
}
function di(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && M(r) && M(i) ? !p(r, i) : r !== i;
}
function fi({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
function pi(e, t, n, r = !1) {
	let i = {}, a = co();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), hi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ ft(i) : e.type.props ? i : a, e.attrs = a;
}
function mi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ bt(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (oi(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (T(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = ue(o);
						i[t] = gi(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		hi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (T(t, a) || (r = fe(a)) !== a && T(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = gi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && T(t, e) || (delete a[e], l = !0);
	}
	l && Je(e.attrs, "set", "");
}
function hi(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (oe(c)) continue;
		let l = t[c], u;
		i && T(i, u = ue(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : oi(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ bt(n), r = s || g;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = gi(i, t, s, r[s], e, !T(r, s));
		}
	}
	return o;
}
function gi(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = T(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && k(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Lo(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === fe(n)) && (r = !0));
	}
	return r;
}
function _i(e, t, n = !1) {
	let r = n ? uo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!k(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = _i(e, t, !0);
			S(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return M(e) && r.set(e, _), _;
	if (E(a)) for (let e = 0; e < a.length; e++) {
		let t = ue(a[e]);
		vi(t) && (o[t] = g);
	}
	else if (a) for (let e in a) {
		let t = ue(e);
		if (vi(t)) {
			let n = a[e], r = o[t] = E(n) || k(n) ? { type: n } : S({}, n), i = r.type, c = !1, l = !0;
			if (E(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = k(t) && t.name;
				if (n === "Boolean") {
					c = !0;
					break;
				}
				n === "String" && (l = !1);
			}
			else c = k(i) && i.name === "Boolean";
			r[0] = c, r[1] = l, (c || T(r, "default")) && s.push(t);
		}
	}
	let l = [o, s];
	return M(e) && r.set(e, l), l;
}
function vi(e) {
	return e[0] !== "$" && !oe(e);
}
function yi(e) {
	return bi(e);
}
function bi(e, t) {
	let n = xe();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = v, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Pi(e, t) && (r = pe(e), ce(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === _ && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case Co:
				y(e, t, n, r);
				break;
			case wo:
				b(e, t, n, r);
				break;
			case To:
				e ?? x(t, n, r, o);
				break;
			case J:
				A(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? j(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, he);
		}
		u != null && i ? br(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && br(e.ref, null, a, e, !0);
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
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, xi(e, c), l, d), _ && Jn(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !oe(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Ui(p, i, e);
		}
		_ && Jn(e, null, i, "beforeMount");
		let v = Ci(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[So] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && bo(() => {
			try {
				p && Ui(p, i, e), v && g.enter(f), _ && Jn(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || xo(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Bi(e[l]) : zi(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || g, m = t.props || g, h;
		if (n && Si(n, !1), (h = m.onVnodeBeforeUpdate) && Ui(h, n, t, e), f && Jn(t, e, n, "beforeUpdate"), n && Si(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? ee(e.dynamicChildren, d, c, n, r, xi(t, i), o) : s || re(e, t, c, null, n, r, xi(t, i), o, !1), l > 0) {
			if (l & 16) k(c, p, m, n, i);
			else if (l & 2 && p.class !== m.class && a(c, "class", null, m.class, i), l & 4 && a(c, "style", p.style, m.style, i), l & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], o = p[r], s = m[r];
					(s !== o || r === "value") && a(c, r, o, s, i, n);
				}
			}
			l & 1 && e.children !== t.children && u(c, t.children);
		} else !s && d == null && k(c, p, m, n, i);
		((h = m.onVnodeUpdated) || f) && bo(() => {
			h && Ui(h, n, t, e), f && Jn(t, e, n, "updated");
		}, r);
	}, ee = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Oi(c), f = u && (c.type === J || !Pi(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, k = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== g) for (let o in t) !oe(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (oe(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, A = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (ee(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && wi(e, t, !0)) : re(e, t, n, f, a, o, c, l, u);
	}, j = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : M(t, n, r, i, a, o, c) : te(e, t, c);
	}, M = (e, t, n, r, i, a, o) => {
		let s = e.component = Gi(e, r, i);
		if (Ia(e) && (s.ctx.renderer = he), qi(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, N, o, a), !e.el) {
				let r = s.subTree = Y(wo);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else N(s, e, t, n, i, a, o);
	}, te = (e, t, n) => {
		let r = t.component = e.component;
		if (li(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, ne(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, N = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = Ei(e);
					if (n) {
						t && (t.el = c.el, ne(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? bo(t, i) : l());
							};
							t.flags = 48, bo(t, i);
						});
						return;
					}
				}
				let u = t, f;
				Si(e, !1), t ? (t.el = c.el, ne(e, t, o)) : t = c, n && ge(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Ui(f, s, t, c), Si(e, !0);
				let p = si(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || Oi(m)), pe(m), e, i, a), t.el = p.el, u === null && fi(e, p.el), r && bo(r, i), (f = t.props && t.props.onVnodeUpdated) && bo(() => Ui(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Fa(t);
				if (Si(e, !1), l && ge(l), !m && (o = c && c.onVnodeBeforeMount) && Ui(o, d, t), Si(e, !0), s && ve) {
					let t = () => {
						e.subTree = si(e), ve(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = si(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && bo(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					bo(() => Ui(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Fa(d.vnode) && d.vnode.shapeFlag & 256) && e.a && bo(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Bt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => zn(u), Si(e, !0), l();
	}, ne = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, mi(e, t.props, r, n), yo(e, t.children, n), Ue(), Hn(e), We();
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
			let r = t[f] = c ? Bi(t[f]) : zi(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? fe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? Bi(t[l]) : zi(t[l]);
			if (Pi(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? Bi(t[f]) : zi(t[f]);
			if (Pi(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? Bi(t[l]) : zi(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) ce(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? Bi(t[l]) : zi(t[l]);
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
				else for (v = m; v <= f; v++) if (C[v - m] === 0 && Pi(r, t[v])) {
					u = v;
					break;
				}
				u === void 0 ? ce(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? Ti(C) : _;
			for (v = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Oi(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (v < 0 || l !== w[v] ? se(d, n, p, 2) : v--);
			}
		}
	}, se = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) se(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, he);
		else if (c === J) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) se(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === To) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[Da] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), bo(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[Da];
					s._isLeaving && s[Da](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, ce = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ue(), br(s, null, n, e, !0), We()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Fa(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Ui(_, t, e), u & 6) de(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Jn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, he, r) : l && !l.hasOnce && (a !== J || d > 0 && d & 64) ? fe(l, t, n, !1, !0) : (a === J && d & 384 || !i && u & 16) && fe(c, t, n), r && le(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && bo(() => {
			_ && Ui(_, t, e), h && Jn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, le = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === J;
		if (o && !a) {
			ue(n, r);
			return;
		}
		if (t === To) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? gr(e) : e, c = () => {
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
		Di(c), Di(l), r && ge(r), i.stop(), a ? (a.flags |= 8, ce(o, e, t, n)) : o && (o.transition = e.vnode.transition, ce(o, e, t, n)), s && bo(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, bo(u, t);
	}, fe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ce(e[o], t, n, r, i);
	}, pe = (e) => {
		if (e.shapeFlag & 6) return pe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[va];
		return n ? f(n) : t;
	}, me = (e, t, n) => {
		Wn(() => {
			e == null ? t._vnode && ce(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Wi());
	}, he = {
		p: h,
		um: ce,
		m: se,
		r: le,
		mt: M,
		mc: D,
		pc: re,
		pbc: ee,
		n: pe,
		o: e
	}, _e, ve;
	return t && ([_e, ve] = t(he)), {
		render: me,
		hydrate: _e,
		createApp: ni(me, _e)
	};
}
function xi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function Si({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function Ci(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function wi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (E(r) && E(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Bi(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && wi(t, a)), a.type === Co && (a.patchFlag === -1 && (a = i[e] = Bi(a)), a.el = t.el), a.type === wo && !a.el && (a.el = t.el);
	}
}
function Ti(e) {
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
function Ei(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ei(t);
}
function Di(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Oi(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Oi(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Oi(n.activeBranch) : null;
}
function ki(e, t) {
	t && t.pendingBranch ? E(e) ? t.effects.push(...e) : t.effects.push(e) : Vn(e);
}
function H(e = !1) {
	Eo.push(Do = e ? null : []);
}
function Ai() {
	Eo.pop(), Do = Eo[Eo.length - 1] || null;
}
function ji(e, t = !1) {
	Oo += e, e < 0 && Do && t && (Do.hasOnce = !0);
}
function Mi(e) {
	return e.dynamicChildren = Oo > 0 ? Do || _ : null, Ai(), Oo > 0 && Do && Do.push(e), e;
}
function U(e, t, n, r, i, a) {
	return Mi(G(e, t, n, r, i, a, !0));
}
function W(e, t, n, r, i) {
	return Mi(Y(e, t, n, r, i, !0));
}
function Ni(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Pi(e, t) {
	return e.type === t.type && e.key === t.key;
}
function G(e, t = null, n = null, r = 0, i = null, a = e === J ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && ko(t),
		ref: t && Ao(t),
		scopeId: ma,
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
		ctx: pa
	};
	return s ? (Vi(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= A(n) ? 8 : 16), Oo > 0 && !o && Do && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Do.push(c), c;
}
function Fi(e, t = null, n = null, r = 0, a = null, s = !1) {
	if (e && e !== Ja || (e = wo), Ni(e)) {
		let r = Li(e, t, !0);
		return n && Vi(r, n), Oo > 0 && !s && Do && (r.shapeFlag & 6 ? Do[Do.indexOf(e)] = r : Do.push(r)), r.patchFlag = -2, r;
	}
	if (ea(e) && (e = e.__vccOpts), t) {
		t = Ii(t);
		let { class: e, style: n } = t;
		e && !A(e) && (t.class = o(e)), M(n) && (/* @__PURE__ */ yt(n) && !E(n) && (n = S({}, n)), t.style = i(n));
	}
	let c = A(e) ? 1 : xo(e) ? 128 : ya(e) ? 64 : M(e) ? 4 : k(e) ? 2 : 0;
	return G(e, t, n, r, a, c, s, !0);
}
function Ii(e) {
	return e ? /* @__PURE__ */ yt(e) ? S({}, e) : lo(e) ? S({}, e[Ho] || e) : e : null;
}
function Li(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Hi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && ko(l),
		ref: t && t.ref ? n && a ? E(a) ? a.concat(Ao(t)) : [a, Ao(t)] : Ao(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== J ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Li(e.ssContent),
		ssFallback: e.ssFallback && Li(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && mr(u, c.clone(u)), u;
}
function K(e = " ", t = 0) {
	return Y(Co, null, e, t);
}
function Ri(e, t) {
	let n = Y(To, null, e);
	return n.staticCount = t, n;
}
function q(e = "", t = !1) {
	return t ? (H(), W(wo, null, e)) : Y(wo, null, e);
}
function zi(e) {
	return e == null || typeof e == "boolean" ? Y(wo) : E(e) ? Y(J, null, e.slice()) : Ni(e) ? Bi(e) : Y(Co, null, String(e));
}
function Bi(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Li(e);
}
function Vi(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (E(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Vi(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !lo(t) ? t._ctx = pa : r === 3 && pa && (pa.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (k(t)) {
		if (r & 65) {
			Vi(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: pa
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [K(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Hi(...e) {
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
function Ui(e, t, n, r = null) {
	Pn(e, t, 7, [n, r]);
}
function Wi() {
	return Mo;
}
function Gi(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || jo, a = {
		uid: Mo++,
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
		scope: new Lt(!0),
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
		propsOptions: _i(r, i),
		emitsOptions: ai(r, i),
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = ii.bind(null, a), e.ce && e.ce(a), a;
}
function Ki(e) {
	return e.vnode.shapeFlag & 4;
}
function qi(e, t = !1, n = !1) {
	t && Io(t);
	let { props: r, children: i } = e.vnode, a = Ki(e);
	pi(e, r, a, t), vo(e, i, n || t);
	let o = a ? Ji(e, t) : void 0;
	return t && Io(!1), o;
}
function Ji(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Qa);
	let { setup: r } = n;
	if (r) {
		Ue();
		let n = e.setupContext = r.length > 1 ? Zi(e) : null, i = Lo(e), a = Nn(r, e, 0, [e.props, n]), o = te(a);
		if (We(), i(), (o || e.sp) && !Fa(e) && vr(e), o) {
			if (a.then(Ro, Ro), t) return a.then((n) => {
				Io(!0);
				try {
					Yi(e, n, t);
				} finally {
					Io(!1);
				}
			}).catch((t) => {
				Fn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Yi(e, a, t);
	} else Xi(e, t);
}
function Yi(e, t, n) {
	k(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : M(t) && (e.setupState = Dt(t)), Xi(e, n);
}
function Xi(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && Bo && !r.render) {
			let t = r.template || Kr(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r;
				r.render = Bo(t, S(S({
					isCustomElement: n,
					delimiters: a
				}, i), o));
			}
		}
		e.render = r.render || v, Vo && Vo(e);
	}
	{
		let t = Lo(e);
		Ue();
		try {
			Hr(e);
		} finally {
			We(), t();
		}
	}
}
function Zi(e) {
	return {
		attrs: new Proxy(e.attrs, Uo),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Qi(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Dt(xt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Xa) return Xa[n](e);
		},
		has(e, t) {
			return t in e || t in Xa;
		}
	}) : e.proxy;
}
function $i(e, t = !0) {
	return k(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function ea(e) {
	return k(e) && "__vccOpts" in e;
}
function ta(e, t, n) {
	try {
		ji(-1);
		let r = arguments.length;
		return r === 2 ? M(t) && !E(t) ? Ni(t) ? Y(e, null, [t]) : Y(e, t) : Y(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Ni(n) && (n = [n]), Y(e, t, n));
	} finally {
		ji(1);
	}
}
function na(e, t, n, r) {
	let i = n[r];
	if (i && ra(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function ra(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (he(n[e], t[e])) return !1;
	return Oo > 0 && Do && Do.push(e), !0;
}
var ia, aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, bo, xo, So, J, Co, wo, To, Eo, Do, Oo, ko, Ao, Y, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo, Bo, Vo, Ho, Uo, X, Wo, Go = t((() => {
	Mn(), Ae(), ia = [], aa = -1, oa = [], sa = null, ca = 0, la = /* @__PURE__ */ Promise.resolve(), ua = null, da = !1, fa = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id, pa = null, ma = null, ha = /* @__PURE__ */ Symbol.for("v-scx"), ga = () => Xn(ha), _a = /* @__PURE__ */ new WeakMap(), va = /* @__PURE__ */ Symbol("_vte"), ya = (e) => e.__isTeleport, ba = (e) => e && (e.disabled || e.disabled === ""), xa = (e) => e && (e.defer || e.defer === ""), Sa = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Ca = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, wa = (e, t) => {
		let n = e && e.to;
		return A(n) ? t ? t(n) : null : n;
	}, Ta = {
		name: "Teleport",
		__isTeleport: !0,
		process(e, t, n, r, i, a, o, s, c, l) {
			let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = ba(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
				e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
			}, x = (e = t) => {
				let n = ba(e.props), r = e.target = wa(e.props, m), a = sr(r, e, h, p);
				r && (o !== "svg" && Sa(r) ? o = "svg" : o !== "mathml" && Ca(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), or(e, !1)));
			}, S = (e) => {
				let t = () => {
					if (_a.get(e) === t) {
						if (_a.delete(e), ba(e.props)) {
							let t = _(e.el) || n;
							b(e, t, e.anchor), or(e, !0);
						}
						x(e);
					}
				};
				_a.set(e, t), bo(t, a);
			};
			if (e == null) {
				let e = t.el = h(""), i = t.anchor = h("");
				if (p(e, n, r), p(i, n, r), xa(t.props) || a && a.pendingBranch) {
					S(t);
					return;
				}
				v && (b(t, n, i), or(t, !0)), x();
			} else {
				t.el = e.el;
				let r = t.anchor = e.anchor, u = _a.get(e);
				if (u) {
					u.flags |= 8, _a.delete(e), S(t);
					return;
				}
				t.targetStart = e.targetStart;
				let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = ba(e.props), _ = g ? n : p, b = g ? r : h;
				if (o === "svg" || Sa(p) ? o = "svg" : (o === "mathml" || Ca(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), wi(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : ir(t, n, r, l, 1);
				else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
					let e = wa(t.props, m);
					e && (t.target = e, ir(t, e, null, l, 0));
				} else g && ir(t, p, h, l, 1);
				or(t, v);
			}
		},
		remove(e, t, n, { um: r, o: { remove: i } }, a) {
			let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = ba(f), m = a || !p, h = _a.get(e);
			if (h && (h.flags |= 8, _a.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
				let i = s[e];
				r(i, t, n, m, !!i.dynamicChildren);
			}
		},
		move: ir,
		hydrate: ar
	}, Ea = Ta, Da = /* @__PURE__ */ Symbol("_leaveCb"), Oa = /* @__PURE__ */ Symbol("_enterCb"), ka = [Function, Array], Aa = {
		mode: String,
		appear: Boolean,
		persisted: Boolean,
		onBeforeEnter: ka,
		onEnter: ka,
		onAfterEnter: ka,
		onEnterCancelled: ka,
		onBeforeLeave: ka,
		onLeave: ka,
		onAfterLeave: ka,
		onLeaveCancelled: ka,
		onBeforeAppear: ka,
		onAppear: ka,
		onAfterAppear: ka,
		onAppearCancelled: ka
	}, ja = {
		name: "BaseTransition",
		props: Aa,
		setup(e, { slots: t }) {
			let n = Po(), r = cr();
			return () => {
				let i = t.default && hr(t.default(), !0), a = i && i.length ? lr(i) : n.subTree ? q() : void 0;
				if (!a) return;
				let o = /* @__PURE__ */ bt(e), { mode: s } = o;
				if (r.isLeaving) return fr(a);
				let c = pr(a);
				if (!c) return fr(a);
				let l = dr(c, o, r, n);
				c.type !== wo && mr(c, l);
				let u = n.subTree && pr(n.subTree);
				if (u && u.type !== wo && !Pi(u, c) && gr(n.subTree)) {
					let e = dr(u, o, r, n);
					if (mr(u, e), s === "out-in" && c.type !== wo) return r.isLeaving = !0, e.afterLeave = () => {
						if (r.isLeaving = !1, !(n.job.flags & 8)) {
							if (n.effect.flags & 2) {
								let e = () => {
									n.job.flags & 8 || n.update();
								};
								e.i = n, zn(e);
							} else n.update();
						}
						delete e.afterLeave, u = void 0;
					}, fr(a);
					s === "in-out" && c.type !== wo ? e.delayLeave = (e, t, n) => {
						let i = ur(r, u);
						i[String(u.key)] = u, e[Da] = () => {
							t(), e[Da] = void 0, delete l.delayedLeave, u = void 0;
						}, l.delayedLeave = () => {
							n(), delete l.delayedLeave, u = void 0;
						};
					} : u = void 0;
				} else u &&= void 0;
				return a;
			};
		}
	}, Ma = ja, Na = /* @__PURE__ */ new WeakMap(), Pa = (e) => e.nodeType === 8, xe().requestIdleCallback, xe().cancelIdleCallback, Fa = (e) => !!e.type.__asyncLoader, Ia = (e) => e.type.__isKeepAlive, La = (e) => (t, n = No) => {
		zo && e !== "sp" || kr(e, (...e) => t(...e), n);
	}, Ra = La("bm"), za = La("m"), Ba = La("bu"), Va = La("u"), Ha = La("bum"), Ua = La("um"), Wa = La("sp"), Ga = La("rtg"), Ka = La("rtc"), qa = "components", Ja = /* @__PURE__ */ Symbol.for("v-ndc"), Ya = (e) => e ? Ki(e) ? Qi(e) : Ya(e.parent) : null, Xa = /* @__PURE__ */ S(/* @__PURE__ */ Object.create(null), {
		$: (e) => e,
		$el: (e) => e.vnode.el,
		$data: (e) => e.data,
		$props: (e) => e.props,
		$attrs: (e) => e.attrs,
		$slots: (e) => e.slots,
		$refs: (e) => e.refs,
		$parent: (e) => Ya(e.parent),
		$root: (e) => Ya(e.root),
		$host: (e) => e.ce,
		$emit: (e) => e.emit,
		$options: (e) => Kr(e),
		$forceUpdate: (e) => e.f ||= () => {
			zn(e.update);
		},
		$nextTick: (e) => e.n ||= Ln.bind(e.proxy),
		$watch: (e) => nr.bind(e)
	}), Za = (e, t) => e !== g && !e.__isScriptSetup && T(e, t), Qa = {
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
				else if (Za(r, t)) return o[t] = 1, r[t];
				else if (i !== g && T(i, t)) return o[t] = 2, i[t];
				else if (T(a, t)) return o[t] = 3, a[t];
				else if (n !== g && T(n, t)) return o[t] = 4, n[t];
				else $a && (o[t] = 0);
			}
			let l = Xa[t], u, d;
			if (l) return t === "$attrs" && qe(e.attrs, "get", ""), l(e);
			if ((u = s.__cssModules) && (u = u[t])) return u;
			if (n !== g && T(n, t)) return o[t] = 4, n[t];
			if (d = c.config.globalProperties, T(d, t)) return d[t];
		},
		set({ _: e }, t, n) {
			let { data: r, setupState: i, ctx: a } = e;
			return Za(i, t) ? (i[t] = n, !0) : r !== g && T(r, t) ? (r[t] = n, !0) : T(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
		},
		has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
			let c;
			return !!(n[s] || e !== g && s[0] !== "$" && T(e, s) || Za(t, s) || T(a, s) || T(r, s) || T(Xa, s) || T(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
		},
		defineProperty(e, t, n) {
			return n.get == null ? T(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
		}
	}, $a = !0, eo = {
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
	}, to = 0, no = null, ro = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${ue(t)}Modifiers`] || e[`${fe(t)}Modifiers`], io = /* @__PURE__ */ new WeakMap(), ao = (e) => {
		let t;
		for (let n in e) (n === "class" || n === "style" || b(n)) && ((t ||= {})[n] = e[n]);
		return t;
	}, oo = (e, t) => {
		let n = {};
		for (let r in e) x(r) && r.slice(9) in t || (n[r] = e[r]);
		return n;
	}, so = {}, co = () => Object.create(so), lo = (e) => Object.getPrototypeOf(e) === so, uo = /* @__PURE__ */ new WeakMap(), fo = (e) => e === "_" || e === "_ctx" || e === "$stable", po = (e) => E(e) ? e.map(zi) : [zi(e)], mo = (e, t, n) => {
		if (t._n) return t;
		let r = L((...e) => po(t(...e)), n);
		return r._c = !1, r;
	}, ho = (e, t, n) => {
		let r = e._ctx;
		for (let n in e) {
			if (fo(n)) continue;
			let i = e[n];
			if (k(i)) t[n] = mo(n, i, r);
			else if (i != null) {
				let e = po(i);
				t[n] = () => e;
			}
		}
	}, go = (e, t) => {
		let n = po(t);
		e.slots.default = () => n;
	}, _o = (e, t, n) => {
		for (let r in t) (n || !fo(r)) && (e[r] = t[r]);
	}, vo = (e, t, n) => {
		let r = e.slots = co();
		if (e.vnode.shapeFlag & 32) {
			let e = t._;
			e ? (_o(r, t, n), n && _e(r, "_", e, !0)) : ho(t, r);
		} else t && go(e, t);
	}, yo = (e, t, n) => {
		let { vnode: r, slots: i } = e, a = !0, o = g;
		if (r.shapeFlag & 32) {
			let e = t._;
			e ? n && e === 1 ? a = !1 : _o(i, t, n) : (a = !t.$stable, ho(t, i)), o = t;
		} else t && (go(e, t), o = { default: 1 });
		if (a) for (let e in i) !fo(e) && o[e] == null && delete i[e];
	}, bo = ki, xo = (e) => e.__isSuspense, So = /* @__PURE__ */ Symbol("_deferredEnter"), J = /* @__PURE__ */ Symbol.for("v-fgt"), Co = /* @__PURE__ */ Symbol.for("v-txt"), wo = /* @__PURE__ */ Symbol.for("v-cmt"), To = /* @__PURE__ */ Symbol.for("v-stc"), Eo = [], Do = null, Oo = 1, ko = ({ key: e }) => e ?? null, Ao = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : A(e) || /* @__PURE__ */ St(e) || k(e) ? {
		i: pa,
		r: e,
		k: t,
		f: !!n
	} : e), Y = Fi, jo = /* @__PURE__ */ ti(), Mo = 0, No = null, Po = () => No || pa;
	{
		let e = xe(), t = (t, n) => {
			let r;
			return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
				r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
			};
		};
		Fo = t("__VUE_INSTANCE_SETTERS__", (e) => No = e), Io = t("__VUE_SSR_SETTERS__", (e) => zo = e);
	}
	Lo = (e) => {
		let t = No;
		return Fo(e), e.scope.on(), () => {
			e.scope.off(), Fo(t);
		};
	}, Ro = () => {
		No && No.scope.off(), Fo(null);
	}, zo = !1, Ho = /* @__PURE__ */ Symbol(), Uo = { get(e, t) {
		return qe(e, "get", ""), t === Ho ? e : e[t];
	} }, X = (e, t) => /* @__PURE__ */ Mt(e, t, zo), Wo = "3.5.46";
}));
// node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
function Ko(e) {
	let t = {};
	for (let n in e) n in Hs || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = qo(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: C = _, onAppear: w = v, onAppearCancelled: T = y } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, Xo(e, t ? u : s), Xo(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, Xo(e, d), Xo(e, p), Xo(e, f), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : v, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, Ks(i, [t, o]), Zo(() => {
			Xo(t, e ? c : a), t._enterResolve === o && (Yo(t, e ? u : s), qs(i) || Qo(t, r, h, o));
		});
	};
	return S(t, {
		onBeforeEnter(e) {
			Ks(_, [e]), Yo(e, a), Yo(e, o);
		},
		onBeforeAppear(e) {
			Ks(C, [e]), Yo(e, c), Yo(e, l);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, Yo(e, d), e._enterCancelled ? (Yo(e, f), ns(e)) : (ns(e), Yo(e, f)), Zo(() => {
				e._leaveResolve === n && (Xo(e, d), Yo(e, p), qs(b) || Qo(e, r, g, n));
			}), Ks(b, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Ks(y, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Ks(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Ks(x, [e]);
		}
	});
}
function qo(e) {
	if (e == null) return null;
	if (M(e)) return [Jo(e.enter), Jo(e.leave)];
	{
		let t = Jo(e);
		return [t, t];
	}
}
function Jo(e) {
	return ye(e);
}
function Yo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Vs] || (e[Vs] = /* @__PURE__ */ new Set())).add(t);
}
function Xo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Vs];
	n && (n.delete(t), n.size || (e[Vs] = void 0));
}
function Zo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
function Qo(e, t, n, r) {
	let i = e._endId = ++Js, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = $o(e, t);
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
function $o(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${zs}Delay`), a = r(`${zs}Duration`), o = es(i, a), s = r(`${Bs}Delay`), c = r(`${Bs}Duration`), l = es(s, c), u = null, d = 0, f = 0;
	t === zs ? o > 0 && (u = zs, d = o, f = a.length) : t === Bs ? l > 0 && (u = Bs, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? zs : Bs : null, f = u ? u === zs ? a.length : c.length : 0);
	let p = u === zs && /\b(?:transform|all)(?:,|$)/.test(r(`${zs}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function es(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => ts(t) + ts(e[n])));
}
function ts(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ns(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function rs(e, t, n) {
	let r = e[Vs];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
function is(e, t) {
	e.style.display = t ? e[Ys] : "none", e[Xs] = !t;
}
function as(e, t, n) {
	let r = e.style, i = A(n), a = !1;
	if (n && !i) {
		if (t) {
			if (A(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? os(r, t, "");
			}
			else for (let e in t) n[e] ?? os(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? os(r, i, "") : cs(e, i, !A(t) && t ? t[i] : void 0, o) || os(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Qs];
			e && (n += ";" + e), r.cssText = n, a = $s.test(n);
		}
	} else t && e.removeAttribute("style");
	Ys in e && (i && t === n || (e[Ys] = a ? r.display : ""), e[Xs] && (r.display = "none"));
}
function os(e, t, n) {
	if (E(n)) n.forEach((n) => os(e, t, n));
	else if (n ??= "", t.startsWith("--")) ec.test(n) ? e.setProperty(t, n.replace(ec, ""), "important") : e.setProperty(t, n);
	else {
		let r = ss(e, t);
		ec.test(n) ? e.setProperty(fe(r), n.replace(ec, ""), "important") : e[r] = n;
	}
}
function ss(e, t) {
	let n = nc[t];
	if (n) return n;
	let r = ue(t);
	if (r !== "filter" && r in e) return nc[t] = r;
	r = pe(r);
	for (let n = 0; n < tc.length; n++) {
		let i = tc[n] + r;
		if (i in e) return nc[t] = i;
	}
	return t;
}
function cs(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && A(r) && n === r;
}
function ls(e, t, n, r, i, a = Ee(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(rc, t.slice(6, t.length)) : e.setAttributeNS(rc, t, n) : n == null || a && !c(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : j(n) ? String(n) : n);
}
function us(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? Ns(n) : n);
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
function ds(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function fs(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function ps(e, t, n, r, i = null) {
	let a = e[ic] || (e[ic] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = ms(t);
		r ? ds(e, n, a[t] = hs(r, i), s) : o && (fs(e, n, o, s), a[t] = void 0);
	}
}
function ms(e) {
	let t, n;
	for (; (n = e.match(ac)) && !oc.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : fe(e.slice(2)), t];
}
function hs(e, t) {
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
				e && Pn(e, t, 5, a);
			}
		} else Pn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = lc(), n;
}
function gs(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && uc(t) && k(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return uc(t) && A(n) ? !1 : t in e;
}
function _s(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = ue(t);
	return Array.isArray(n) ? n.some((e) => ue(e) === r) : Object.keys(n).some((e) => ue(e) === r);
}
function vs(e) {
	e.target.composing = !0;
}
function ys(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
function bs(e, t, n) {
	return t && (e = e.trim()), n && (e = ve(e)), e;
}
function xs(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (E(t)) i = m(t, r.props.value) > -1;
	else if (O(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = p(t, Ts(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function Ss(e, t, n) {
	if (!n || E(e)) return p(e, t);
	if (O(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Cs(e, t, n = !1) {
	let r = e.multiple, i = E(t);
	if (!r || i || O(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = ws(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : m(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ve(s));
			} else if (p(ws(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function ws(e) {
	return "_value" in e ? e._value : e.value;
}
function Ts(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
function Es(e, t) {
	switch (e) {
		case "SELECT": return vc;
		case "TEXTAREA": return hc;
		default: switch (t) {
			case "checkbox": return gc;
			case "radio": return _c;
			default: return hc;
		}
	}
}
function Ds(e, t, n, r, i) {
	let a = Es(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Os() {
	return Ec ||= yi(Tc);
}
function ks(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function As(e) {
	return A(e) ? document.querySelector(e) : e;
}
var js, Ms, Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, wc, Tc, Ec, Dc, Oc = t((() => {
	if (Go(), Go(), Ae(), js = void 0, Ms = typeof window < "u" && window.trustedTypes, Ms) try {
		js = /* @__PURE__ */ Ms.createPolicy("vue", { createHTML: (e) => e });
	} catch {}
	Ns = js ? (e) => js.createHTML(e) : (e) => e, Ps = "http://www.w3.org/2000/svg", Fs = "http://www.w3.org/1998/Math/MathML", Is = typeof document < "u" ? document : null, Ls = Is && /* @__PURE__ */ Is.createElement("template"), Rs = {
		insert: (e, t, n) => {
			t.insertBefore(e, n || null);
		},
		remove: (e) => {
			let t = e.parentNode;
			t && t.removeChild(e);
		},
		createElement: (e, t, n, r) => {
			let i = t === "svg" ? Is.createElementNS(Ps, e) : t === "mathml" ? Is.createElementNS(Fs, e) : n ? Is.createElement(e, { is: n }) : Is.createElement(e);
			return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
		},
		createText: (e) => Is.createTextNode(e),
		createComment: (e) => Is.createComment(e),
		setText: (e, t) => {
			e.nodeValue = t;
		},
		setElementText: (e, t) => {
			e.textContent = t;
		},
		parentNode: (e) => e.parentNode,
		nextSibling: (e) => e.nextSibling,
		querySelector: (e) => Is.querySelector(e),
		setScopeId(e, t) {
			e.setAttribute(t, "");
		},
		insertStaticContent(e, t, n, r, i, a) {
			let o = n ? n.previousSibling : t.lastChild;
			if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
			else {
				Ls.innerHTML = Ns(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
				let i = Ls.content;
				if (r === "svg" || r === "mathml") {
					let e = i.firstChild;
					for (; e.firstChild;) i.appendChild(e.firstChild);
					i.removeChild(e);
				}
				t.insertBefore(i, n);
			}
			return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
		}
	}, zs = "transition", Bs = "animation", Vs = /* @__PURE__ */ Symbol("_vtc"), Hs = {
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
	}, Us = /* @__PURE__ */ S({}, Aa, Hs), Ws = (e) => (e.displayName = "Transition", e.props = Us, e), Gs = /* @__PURE__ */ Ws((e, { slots: t }) => ta(Ma, Ko(e), t)), Ks = (e, t = []) => {
		E(e) ? e.forEach((e) => e(...t)) : e && e(...t);
	}, qs = (e) => e ? E(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1, Js = 0, Ys = /* @__PURE__ */ Symbol("_vod"), Xs = /* @__PURE__ */ Symbol("_vsh"), Zs = {
		name: "show",
		beforeMount(e, { value: t }, { transition: n }) {
			e[Ys] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : is(e, t);
		},
		mounted(e, { value: t }, { transition: n }) {
			n && t && n.enter(e);
		},
		updated(e, { value: t, oldValue: n }, { transition: r }) {
			!t != !n && (r ? t ? (r.beforeEnter(e), is(e, !0), r.enter(e)) : r.leave(e, () => {
				is(e, !1);
			}) : is(e, t));
		},
		beforeUnmount(e, { value: t }) {
			is(e, t);
		}
	}, Qs = /* @__PURE__ */ Symbol(""), $s = /(?:^|;)\s*display\s*:/, ec = /\s*!important$/, tc = [
		"Webkit",
		"Moz",
		"ms"
	], nc = {}, rc = "http://www.w3.org/1999/xlink", ic = /* @__PURE__ */ Symbol("_vei"), ac = /(Once|Passive|Capture)$/, oc = /^on:?(?:Once|Passive|Capture)$/, sc = 0, cc = /* @__PURE__ */ Promise.resolve(), lc = () => sc ||= (cc.then(() => sc = 0), Date.now()), uc = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, dc = (e, t, n, r, i, a) => {
		let o = i === "svg";
		t === "class" ? rs(e, r, o) : t === "style" ? as(e, n, r) : b(t) ? x(t) || ps(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : gs(e, t, r, o)) ? (us(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || ls(e, t, r, o, a, t !== "value")) : e._isVueCE && (_s(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !A(r))) ? us(e, ue(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), ls(e, t, r, o));
	}, fc = (e) => {
		let t = e.props["onUpdate:modelValue"] || !1;
		return E(t) ? (e) => ge(t, e) : t;
	}, pc = /* @__PURE__ */ Symbol("_assign"), mc = /* @__PURE__ */ Symbol("_initialValue"), hc = {
		created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
			e.parentNode && (e.type === "text" ? e[mc] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[mc] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[pc] = fc(i);
			let a = r || i.props && i.props.type === "number";
			ds(e, t ? "change" : "input", (t) => {
				t.target.composing || e[pc](bs(e.value, n, a));
			}), (n || a) && ds(e, "change", () => {
				e.value = bs(e.value, n, a);
			}), t || (ds(e, "compositionstart", vs), ds(e, "compositionend", ys), ds(e, "change", ys));
		},
		mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
			let i = t ?? "", a = e[mc];
			delete e[mc], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[pc](bs(e.value, n, r)) : e.value = i;
		},
		beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
			if (e[pc] = fc(o), e.composing) return;
			let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ve(e.value) : e.value, c = t ?? "";
			if (s === c) return;
			let l = e.getRootNode();
			(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
		}
	}, gc = {
		deep: !0,
		created(e, t, n) {
			e[pc] = fc(n), ds(e, "change", () => {
				let t = e._modelValue, n = ws(e), r = e.checked, i = e[pc];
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
				} else i(Ts(e, r));
			});
		},
		mounted: xs,
		beforeUpdate(e, t, n) {
			e[pc] = fc(n), xs(e, t, n);
		}
	}, _c = {
		created(e, { value: t }, n) {
			e.checked = p(t, n.props.value), e[pc] = fc(n), ds(e, "change", () => {
				e[pc](ws(e));
			});
		},
		beforeUpdate(e, { value: t, oldValue: n }, r) {
			e[pc] = fc(r), t !== n && (e.checked = p(t, r.props.value));
		}
	}, vc = {
		deep: !0,
		created(e, { value: t, modifiers: { number: n } }, r) {
			e._modelValue = t, ds(e, "change", () => {
				let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ve(ws(e)) : ws(e)), r = e.multiple, i = r ? O(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? E(i) ? t.slice() : t : i];
				try {
					e[pc](i);
				} finally {
					Ln(() => {
						e._pendingValue === a && (e._pendingValue = void 0);
					});
				}
			}), e[pc] = fc(r);
		},
		mounted(e, { value: t, modifiers: { number: n } }) {
			Cs(e, t, n);
		},
		beforeUpdate(e, { value: t }, n) {
			e._modelValue = t, e[pc] = fc(n);
		},
		updated(e, { value: t, modifiers: { number: n } }) {
			let r = e._pendingValue;
			e._pendingValue = void 0, r && r[0] === e.multiple && Ss(t, r[1], r[0]) || Cs(e, t, n);
		}
	}, yc = {
		created(e, t, n) {
			Ds(e, t, n, null, "created");
		},
		mounted(e, t, n) {
			Ds(e, t, n, null, "mounted");
		},
		beforeUpdate(e, t, n, r) {
			Ds(e, t, n, r, "beforeUpdate");
		},
		updated(e, t, n, r) {
			Ds(e, t, n, r, "updated");
		}
	}, bc = [
		"ctrl",
		"shift",
		"alt",
		"meta"
	], xc = {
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
		exact: (e, t) => bc.some((n) => e[`${n}Key`] && !t.includes(n))
	}, Sc = (e, t) => {
		if (!e) return e;
		let n = e._withMods ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n, ...r) => {
			for (let e = 0; e < t.length; e++) {
				let r = xc[t[e]];
				if (r && r(n, t)) return;
			}
			return e(n, ...r);
		}));
	}, Cc = {
		esc: "escape",
		space: " ",
		up: "arrow-up",
		left: "arrow-left",
		right: "arrow-right",
		down: "arrow-down",
		delete: "backspace"
	}, wc = (e, t) => {
		let n = e._withKeys ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n) => {
			if (!("key" in n)) return;
			let r = fe(n.key);
			if (t.some((e) => e === r || Cc[e] === r)) return e(n);
		}));
	}, Tc = /* @__PURE__ */ S({ patchProp: dc }, Rs), Dc = ((...e) => {
		let t = Os().createApp(...e), { mount: n } = t;
		return t.mount = (e) => {
			let r = As(e);
			if (!r) return;
			let i = t._component;
			k(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
			let a = n(r, !1, ks(r));
			return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
		}, t;
	});
})), Z = t((() => {
	Oc();
}));
// node_modules/vue-sonner/lib/index.css
Z();
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var kc = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Ac = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function jc(e) {
	return e != null;
}
function Mc(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? kc.width, a = e.size ?? e.height ?? kc.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Ac(...c) : Ac("lucide", ...s, ...c), u = t.strokeWidth ?? kc["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? kc.width) / Number(t.size ?? t.width ?? kc.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(kc).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && jc(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && jc(t.width) && { [r("width")]: t.width },
			..."height" in t && jc(t.height) && { [r("height")]: t.height },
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
var Nc = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Pc = (e) => e === "", Fc = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), Ic = /* @__PURE__ */ Symbol("lucide-icons");
function Lc() {
	return Xn(Ic, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
Z();
var Rc = (...e) => {
	let t = e.find((e) => e != null);
	return Pc(t) || t === !0;
}, zc = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && Fc(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = Lc(), S = Rc(i, a, y), C = Rc(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = Mc(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Nc(m),
		attributes: m
	});
	return ta("svg", T, [...E.map(([e, t]) => ta(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
Z();
function Q(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => ta(zc, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Bc = Q({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Vc = Q({
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
}), Hc = Q({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Uc = Q({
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
}), Wc = Q({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Gc = Q({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Kc = Q({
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
}), qc = Q({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Jc = Q({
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
}), Yc = Q({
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
}), Xc = Q({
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
}), Zc = Q({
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
}), Qc = Q({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), $c = Q({
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
}), el = Q({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), tl = Q({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), nl = Q({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), rl = Q({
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
}), il = Q({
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
}), al = Q({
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
}), ol = Q({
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
}), sl = Q({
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
}), cl = Q({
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
}), ll = Q({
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
}), ul = Q({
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
}), dl = Q({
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
}), fl = Q({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), pl = Q({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), ml = Q({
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
}), hl = Q({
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
}), gl = Q({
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
}), _l = Q({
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
}), vl = Q({
	name: "list-filter",
	size: 24,
	node: [
		["path", {
			d: "M2 5h20",
			key: "1fs1ex"
		}],
		["path", {
			d: "M6 12h12",
			key: "8npq4p"
		}],
		["path", {
			d: "M9 19h6",
			key: "456am0"
		}]
	]
}), yl = Q({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), bl = Q({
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
}), xl = Q({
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
}), Sl = Q({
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
}), Cl = Q({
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
}), wl = Q({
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
}), Tl = Q({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), El = Q({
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
}), Dl = Q({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), Ol = Q({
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
}), kl = Q({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), Al = Q({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), jl = Q({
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
}), Ml = Q({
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
}), Nl = Q({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Pl = Q({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), Fl = Q({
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
}), Il = Q({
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
}), Ll = Q({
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
}), Rl = Q({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), zl = Q({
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
}), Bl = Q({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Vl = Q({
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
}), Hl = Q({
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
}), Ul = Q({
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
}), Wl = Q({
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
}), Gl = Q({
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
}), Kl = Q({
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
}), ql = Q({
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
}), Jl = Q({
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
}), Yl = Q({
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
}), Xl = Q({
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
function Zl(e, t, n = {}) {
	let r, i, a, o = !0, s = () => {
		o = !0, a();
	};
	R(e, s, {
		flush: "sync",
		...n
	});
	let c = typeof t == "function" ? t : t.get, l = typeof t == "function" ? void 0 : t.set, u = Ot((e, t) => (i = e, a = t, {
		get() {
			return o &&= (r = c(r), !1), i(), r;
		},
		set(e) {
			l?.(e);
		}
	}));
	return u.trigger = s, u;
}
function Ql(e, t) {
	return Me() ? (Ne(e, t), !0) : !1;
}
function $l() {
	let e = /* @__PURE__ */ new Set(), t = (t) => {
		e.delete(t);
	};
	return {
		on: (n) => {
			e.add(n);
			let r = () => t(n);
			return Ql(r), { off: r };
		},
		off: t,
		trigger: (...t) => Promise.all(Array.from(e).map((e) => e(...t))),
		clear: () => {
			e.clear();
		}
	};
}
function eu(e) {
	let t = !1, n, r = je(!0);
	return ((...i) => (t ||= (n = r.run(() => e(...i)), !0), n));
}
function tu() {
	var e, t;
	return _u && !!((e = window) != null && (e = e.navigator) != null && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) == null || (t = t.navigator) == null ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
}
function nu(...e) {
	if (e.length !== 1) return /* @__PURE__ */ At(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ pt(Ot(() => ({
		get: t,
		set: xu
	}))) : /* @__PURE__ */ F(t);
}
function ru(e) {
	return e.endsWith("rem") ? Number.parseFloat(e) * 16 : Number.parseFloat(e);
}
function iu(e) {
	return Array.isArray(e) ? e : [e];
}
function au(e) {
	return e || Po();
}
function ou(e) {
	if (!_u) return e;
	let t = 0, n, r, i = () => {
		--t, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
	};
	return ((...a) => (t += 1, r || (r = je(!0), n = r.run(() => e(...a))), Ql(i), n));
}
function su(e) {
	return /* @__PURE__ */ dt(/* @__PURE__ */ St(e) ? new Proxy({}, {
		get(t, n, r) {
			return I(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return /* @__PURE__ */ St(e.value[n]) && !/* @__PURE__ */ St(r) ? e.value[n].value = r : e.value[n] = r, !0;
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
function cu(e) {
	return su(X(e));
}
function lu(e, ...t) {
	let n = t.flat(), r = n[0];
	return cu(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ kt(e)).filter(([e, t]) => !r(Et(t), e)) : Object.entries(/* @__PURE__ */ kt(e)).filter((e) => !n.includes(e[0]))));
}
function uu(e, t = 1e4) {
	return Ot((n, r) => {
		let i = Et(e), a, o = () => setTimeout(() => {
			i = Et(e), r();
		}, Et(t));
		return Ql(() => {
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
function du(e, t) {
	au(t) && Ha(e, t);
}
function fu(e, t = !0, n) {
	au(n) ? za(e, n) : t ? e() : Ln(e);
}
function pu(e, t, n = {}) {
	let { immediate: r = !0, immediateCallback: i = !1 } = n, a = /* @__PURE__ */ Ct(!1), o;
	function s() {
		o &&= (clearTimeout(o), void 0);
	}
	function c() {
		a.value = !1, s();
	}
	function l(...n) {
		i && e(), s(), a.value = !0, o = setTimeout(() => {
			a.value = !1, o = void 0, e(...n);
		}, Et(t));
	}
	return r && (a.value = !0, _u && l()), Ql(c), {
		isPending: /* @__PURE__ */ mt(a),
		start: l,
		stop: c
	};
}
function mu(e, t, n) {
	return R(e, t, {
		...n,
		immediate: !0
	});
}
var hu, gu, _u, vu, yu, bu, xu, Su, Cu = t((() => {
	Z(), hu = /* @__PURE__ */ new WeakMap(), gu = (...e) => {
		let t = e[0], n = Po()?.proxy ?? Me();
		if (n == null && !Zn()) throw Error("injectLocal must be called in setup");
		return n && hu.has(n) && t in hu.get(n) ? hu.get(n)[t] : Xn(...e);
	}, _u = typeof window < "u" && typeof document < "u", typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, vu = (e) => e !== void 0, yu = Object.prototype.toString, bu = (e) => yu.call(e) === "[object Object]", xu = () => {}, Su = /* #__PURE__ */ tu();
}));
// node_modules/@vueuse/core/dist/index.js
function wu(e) {
	let t = Et(e);
	return t?.$el ?? t;
}
function Tu(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = X(() => {
		let t = iu(Et(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return mu(() => [
		n.value?.map((e) => wu(e)) ?? [Bu].filter((e) => e != null),
		iu(Et(n.value ? e[1] : e[0])),
		iu(I(n.value ? e[2] : e[1])),
		Et(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = bu(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
function Eu() {
	let e = /* @__PURE__ */ Ct(!1), t = Po();
	return t && za(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function Du(e) {
	let t = Eu();
	return X(() => (t.value, !!e()));
}
function Ou(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function ku(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = Bu, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = Ou(t);
	return Tu(i, a, (e) => {
		e.repeat && Et(s) || c(e) && n(e);
	}, o);
}
/* @__NO_SIDE_EFFECTS__ */
function Au() {
	let e = Zn() ? gu(Hu, null) : null;
	return typeof e == "number" ? e : void 0;
}
function ju(e, t = {}) {
	let { window: n = Bu, ssrWidth: r = /* @__PURE__ */ Au() } = t, i = /* @__PURE__ */ Du(() => n && "matchMedia" in n && typeof n.matchMedia == "function"), a = /* @__PURE__ */ Ct(typeof r == "number"), o = /* @__PURE__ */ Ct(), s = /* @__PURE__ */ Ct(!1);
	return Qn(() => {
		if (a.value) {
			a.value = !i.value;
			let t = Et(e).split(",");
			s.value = t.some((e) => {
				let t = e.includes("not all"), n = e.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), i = e.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), a = !!(n || i);
				return n && a && (a = r >= ru(n[1])), i && a && (a = r <= ru(i[1])), t ? !a : a;
			});
		} else i.value && (o.value = n.matchMedia(Et(e)), s.value = o.value.matches);
	}), Tu(o, "change", (e) => {
		s.value = e.matches;
	}, { passive: !0 }), X(() => s.value);
}
function Mu(e) {
	return JSON.parse(JSON.stringify(e));
}
function Nu(e) {
	let t = Po(), n = Zl(() => null, () => e ? wu(e) : t.proxy.$el);
	return Va(n.trigger), za(n.trigger), n;
}
function Pu(e, t = {}) {
	let n = /* @__PURE__ */ Ct(!1), r = /* @__PURE__ */ Ct(null), i = 0, a = !0;
	if (_u) {
		let o = typeof t == "function" ? { onDrop: t } : t, s = o.multiple ?? !0, c = o.preventDefaultForUnhandled ?? !1, l = (e) => {
			let t = Array.from(e.dataTransfer?.files ?? []);
			return t.length === 0 ? null : s ? t : [t[0]];
		}, u = (e) => {
			let t = I(o.dataTypes);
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
		Tu(e, "dragenter", (e) => p(e, "enter")), Tu(e, "dragover", (e) => p(e, "over")), Tu(e, "dragleave", (e) => p(e, "leave")), Tu(e, "drop", (e) => p(e, "drop"));
	}
	return {
		files: r,
		isOverDropZone: n
	};
}
function Fu(e, t, n = {}) {
	let { window: r = Bu, ...i } = n, a, o = /* @__PURE__ */ Du(() => r && "ResizeObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = R(X(() => {
		let t = Et(e);
		return Array.isArray(t) ? t.map((e) => wu(e)) : [wu(t)];
	}), (e) => {
		if (s(), o.value && r) {
			a = new ResizeObserver(t);
			for (let t of e) t && a.observe(t, i);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), l = () => {
		s(), c();
	};
	return Ql(l), {
		isSupported: o,
		stop: l
	};
}
function Iu(e, t = {
	width: 0,
	height: 0
}, n = {}) {
	let { window: r = Bu, box: i = "content-box" } = n, a = X(() => {
		var t;
		return (t = wu(e)) == null || (t = t.namespaceURI) == null ? void 0 : t.includes("svg");
	}), o = /* @__PURE__ */ Ct(t.width), s = /* @__PURE__ */ Ct(t.height), { stop: c } = Fu(e, ([t]) => {
		let n = i === "border-box" ? t.borderBoxSize : i === "content-box" ? t.contentBoxSize : t.devicePixelContentBoxSize;
		if (r && a.value) {
			let t = wu(e);
			if (t) {
				let e = t.getBoundingClientRect();
				o.value = e.width, s.value = e.height;
			}
		} else if (n) {
			let e = iu(n);
			o.value = e.reduce((e, { inlineSize: t }) => e + t, 0), s.value = e.reduce((e, { blockSize: t }) => e + t, 0);
		} else o.value = t.contentRect.width, s.value = t.contentRect.height;
	}, n);
	fu(() => {
		let n = wu(e);
		if (n && "offsetWidth" in n) {
			if (i === "content-box" && r) {
				let e = r.getComputedStyle(n), t = Number.parseFloat(e.paddingLeft) + Number.parseFloat(e.paddingRight), i = Number.parseFloat(e.paddingTop) + Number.parseFloat(e.paddingBottom), a = Number.parseFloat(e.borderLeftWidth) + Number.parseFloat(e.borderRightWidth), c = Number.parseFloat(e.borderTopWidth) + Number.parseFloat(e.borderBottomWidth);
				o.value = n.offsetWidth - t - a, s.value = n.offsetHeight - i - c;
			} else o.value = n.offsetWidth, s.value = n.offsetHeight;
		} else n && (o.value = t.width, s.value = t.height);
	});
	let l = R(() => wu(e), (e) => {
		o.value = e ? t.width : 0, s.value = e ? t.height : 0;
	});
	function u() {
		c(), l();
	}
	return {
		width: o,
		height: s,
		stop: u
	};
}
function Lu(e = Nu()) {
	let t = /* @__PURE__ */ Ct(), n = () => {
		let n = wu(e);
		n && (t.value = n.parentElement);
	};
	return fu(n), R(() => Et(e), n), t;
}
function Ru(e, t) {
	let n = /* @__PURE__ */ Ct(t);
	return R(nu(e), (e, t) => {
		n.value = t;
	}, { flush: "sync" }), /* @__PURE__ */ pt(n);
}
function zu(e, t, n, r = {}) {
	var i, a;
	let { clone: o = !1, passive: s = !1, eventName: c, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = Po(), p = n || f?.emit || (f == null || (i = f.$emit) == null ? void 0 : i.bind(f)) || (f == null || (a = f.proxy) == null || (a = a.$emit) == null ? void 0 : a.bind(f?.proxy)), m = c;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => o ? typeof o == "function" ? o(e) : Mu(e) : e, g = () => vu(e[t]) ? h(e[t]) : u, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (s) {
		let n = /* @__PURE__ */ F(g()), r = !1;
		return R(() => e[t], (e) => {
			r || (r = !0, n.value = h(e), Ln(() => r = !1));
		}), R(n, (n) => {
			!r && (n !== e[t] || l) && _(n);
		}, { deep: l }), n;
	}
	return X({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var Bu, Vu, Hu, Uu = t((() => {
	Cu(), Z(), Cu(), Bu = _u ? window : void 0, Vu = _u ? window.document : void 0, _u && window.navigator, _u && window.location, Hu = Symbol("vueuse-ssr-width");
}));
// node_modules/ohash/dist/_chunks/is-equal.mjs
function Wu(e) {
	return typeof e == "string" ? `'${e}'` : new Yu().serialize(e);
}
function Gu(e, t) {
	if (e === t) return 0;
	let n = Math.min(e.length, t.length), r = 0;
	for (let i = 0; i < n; i++) {
		let n = e.charCodeAt(i), a = t.charCodeAt(i);
		if (n === a) continue;
		let o = n < 128 && Ju[n] ? Ju[n] : n + 128, s = a < 128 && Ju[a] ? Ju[a] : a + 128;
		if (o !== s) return o < s ? -1 : 1;
		r === 0 && (r = n > a ? -1 : 1);
	}
	return e.length === t.length ? r : e.length < t.length ? -1 : 1;
}
function Ku(e, t) {
	return e === t || Wu(e) === Wu(t);
}
var qu, Ju, Yu, Xu = t((() => {
	qu = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Ju = /*@__PURE__*/ (function() {
		let e = /* @__PURE__ */ new Uint8Array(128);
		for (let t = 0; t < 69; t++) e[qu.charCodeAt(t)] = t + 1;
		for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
		return e;
	})(), Yu = /*@__PURE__*/ (function() {
		class e {
			#e = /* @__PURE__ */ new Map();
			compare(e, t) {
				let n = typeof e, r = typeof t;
				return n === "string" && r === "string" ? Gu(e, t) : n === "number" && r === "number" ? e - t : Gu(this.serialize(e, !0), this.serialize(t, !0));
			}
			serialize(e, t) {
				if (e === null) return "null";
				switch (typeof e) {
					case "string": return t ? e : `'${e}'`;
					case "bigint": return `${e}n`;
					case "object": return this.$object(e);
					case "function": return this.$function(e);
				}
				return String(e);
			}
			serializeObject(e) {
				let t = Object.prototype.toString.call(e);
				if (t !== "[object Object]") return this.serializeBuiltInType(t.length < 10 ? `unknown:${t}` : t.slice(8, -1), e);
				let n = e.constructor, r = n === Object || n === void 0 ? "" : n.name;
				if (r !== "" && globalThis[r] === n) return this.serializeBuiltInType(r, e);
				if ("toJSON" in e && typeof e.toJSON == "function") {
					let t = e.toJSON();
					return r + (typeof t == "object" && t ? this.$object(t) : `(${this.serialize(t)})`);
				}
				let i = Object.keys(e).sort(Gu), a = `${r}{`;
				for (let t = 0; t < i.length; t++) {
					let n = i[t];
					a += `${n}:${this.serialize(e[n])}`, t < i.length - 1 && (a += ",");
				}
				return a + "}";
			}
			serializeBuiltInType(e, t) {
				let n = this["$" + e];
				if (n) return n.call(this, t);
				if (typeof t.entries == "function") return this.serializeObjectEntries(e, t.entries());
				throw Error(`Cannot serialize ${e}`);
			}
			serializeObjectEntries(e, t) {
				let n = Array.from(t).sort((e, t) => this.compare(e[0], t[0])), r = `${e}{`;
				for (let e = 0; e < n.length; e++) {
					let [t, i] = n[e];
					r += `${this.serialize(t, !0)}:${this.serialize(i)}`, e < n.length - 1 && (r += ",");
				}
				return r + "}";
			}
			$object(e) {
				let t = this.#e.get(e);
				return t === void 0 && (this.#e.set(e, `#${this.#e.size}`), t = this.serializeObject(e), this.#e.set(e, t)), t;
			}
			$function(e) {
				let t = Function.prototype.toString.call(e);
				return t.slice(-15) === "[native code] }" ? `${e.name || ""}()[native]` : `${e.name}(${e.length})${t.replace(/\s*\n\s*/g, "")}`;
			}
			$Array(e) {
				let t = "[";
				for (let n = 0; n < e.length; n++) t += this.serialize(e[n]), n < e.length - 1 && (t += ",");
				return t + "]";
			}
			$Date(e) {
				try {
					return `Date(${e.toISOString()})`;
				} catch {
					return "Date(null)";
				}
			}
			$ArrayBuffer(e) {
				return `ArrayBuffer[${new Uint8Array(e).join(",")}]`;
			}
			$Set(e) {
				return `Set${this.$Array(Array.from(e).sort((e, t) => this.compare(e, t)))}`;
			}
			$Map(e) {
				return this.serializeObjectEntries("Map", e.entries());
			}
		}
		for (let t of [
			"Error",
			"RegExp",
			"URL"
		]) e.prototype["$" + t] = function(e) {
			return `${t}(${e})`;
		};
		for (let t of [
			"Int8Array",
			"Uint8Array",
			"Uint8ClampedArray",
			"Int16Array",
			"Uint16Array",
			"Int32Array",
			"Uint32Array",
			"Float32Array",
			"Float64Array"
		]) e.prototype["$" + t] = function(e) {
			return `${t}[${e.join(",")}]`;
		};
		for (let t of ["BigInt64Array", "BigUint64Array"]) e.prototype["$" + t] = function(e) {
			return `${t}[${e.join("n,")}${e.length > 0 ? "n" : ""}]`;
		};
		return e;
	})();
})), Zu = t((() => {
	Xu();
}));
// node_modules/reka-ui/dist/shared/arrays.js
function Qu(e, t, n) {
	let r = e.findIndex((e) => Ku(e, t)), i = e.findIndex((e) => Ku(e, n));
	if (r === -1 || i === -1) return [];
	let [a, o] = [r, i].sort((e, t) => e - t);
	return e.slice(a, o + 1);
}
var $u = t((() => {
	Zu();
}));
// node_modules/reka-ui/dist/shared/clamp.js
function ed(e, t = -Infinity, n = Infinity) {
	return Math.min(n, Math.max(t, e));
}
var td = t((() => {}));
// node_modules/reka-ui/dist/shared/createContext.js
function nd(e, t) {
	return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function rd(e, t) {
	return [(n) => {
		let r = Xn(t, n);
		if (r || r === null) return r;
		throw Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
	}, (e) => (Yn(t, e), e)];
}
function id(e, t, n) {
	return rd(t, Symbol.for(`reka-ui@${e}:${nd(t, n)}`));
}
function ad(e, t) {
	return id(od, e, t);
}
var od, sd = t((() => {
	Z(), od = "2.12.0";
}));
// node_modules/reka-ui/dist/shared/disabledAttr.js
function cd(e) {
	return typeof e == "string" && !e.includes("-");
}
function ld(e, t, n) {
	return !n && t !== "template" && cd(t) ? e || void 0 : e;
}
function ud(e, t) {
	let n = t.disabled;
	return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && cd(e) && e !== "template" && !dd.includes(e) ? "true" : void 0;
}
var dd, fd = t((() => {
	dd = [
		"button",
		"input",
		"select",
		"textarea",
		"fieldset",
		"option",
		"optgroup"
	];
}));
// node_modules/reka-ui/dist/shared/getActiveElement.js
function pd() {
	let e = document.activeElement;
	if (e == null) return null;
	for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null;) e = e.shadowRoot.activeElement;
	return e;
}
var md = t((() => {}));
// node_modules/reka-ui/dist/shared/handleAndDispatchCustomEvent.js
function hd(e, t, n) {
	let r = n.originalEvent.target, i = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(i);
}
var gd = t((() => {}));
// node_modules/reka-ui/dist/shared/nullish.js
function _d(e) {
	return e == null;
}
var vd = t((() => {}));
// node_modules/reka-ui/dist/shared/isValueEqualOrExist.js
function yd(e, t) {
	return _d(e) ? !1 : Array.isArray(e) ? e.some((e) => Ku(e, t)) : Ku(e, t);
}
var bd = t((() => {
	vd(), Zu();
}));
// node_modules/reka-ui/dist/shared/renderSlotFragments.js
function xd(e) {
	return e ? e.flatMap((e) => e.type === J ? xd(e.children) : [e]) : [];
}
var Sd = t((() => {
	Z();
})), Cd, wd, Td = t((() => {
	sd(), Z(), [Cd, wd] = /*#__PURE__*/ ad("ConfigProvider");
}));
// node_modules/reka-ui/dist/shared/bodyPointerEvents.js
function Ed(e, t) {
	let n = Od.get(e);
	n || (n = {
		owners: /* @__PURE__ */ new Set(),
		original: e.body.style.pointerEvents
	}, Od.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function Dd(e, t) {
	let n = Od.get(e);
	n?.owners.delete(t) && n.owners.size === 0 && (Od.delete(e), e.body.style.pointerEvents = n.original);
}
var Od, kd = t((() => {
	Od = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useBodyScrollLock.js
function Ad(e) {
	let t = Math.random().toString(36).substring(2, 7), n = Pd();
	n.value.set(t, e ?? !1);
	let r = X({
		get: () => n.value.get(t) ?? !1,
		set: (e) => n.value.set(t, e)
	});
	return du(() => {
		n.value.delete(t);
	}), r;
}
function jd(e) {
	let t = window.getComputedStyle(e);
	if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
	{
		let t = e.parentNode;
		return !(t instanceof Element) || t.tagName === "BODY" ? !1 : jd(t);
	}
}
function Md(e) {
	let t = e || window.event, n = t.target;
	return n instanceof Element && jd(n) ? !1 : t.touches.length > 1 || (t.preventDefault && t.cancelable && t.preventDefault(), !1);
}
var Nd, Pd, Fd = t((() => {
	Td(), kd(), Z(), Uu(), Cu(), Nd = Symbol("useBodyScrollLock"), Pd = ou(() => {
		let e = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ F(), n, r = X(() => {
			for (let t of e.value.values()) if (t) return !0;
			return !1;
		}), i = Cd({ scrollBody: /* @__PURE__ */ F(!0) }), a = null, o = () => {
			n &&= (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, void 0), Dd(document, Nd), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", Su && a?.(), t.value = void 0;
		};
		return R(r, (e, s) => {
			if (!_u) return;
			if (!e) {
				s && o();
				return;
			}
			t.value === void 0 && (t.value = document.body.style.overflow);
			let c = window.innerWidth - document.documentElement.clientWidth;
			if (c > 0) {
				let { style: e } = document.body;
				n ??= {
					paddingRight: e.paddingRight,
					marginRight: e.marginRight
				};
				let t = i.scrollBody?.value;
				if (t) {
					let n = typeof t == "object" ? t : {}, { padding: r = n.margin !== !0, margin: i = !1 } = n, a = getComputedStyle(document.body), o = (e, t) => e === !0 ? `${(Number.parseFloat(t) || 0) + c}px` : typeof e == "number" ? `${e}px` : String(e), s = r === !1 ? void 0 : o(r, a.paddingRight), l = i === !1 ? void 0 : o(i, a.marginRight);
					s !== void 0 && (e.paddingRight = s), l !== void 0 && (e.marginRight = l);
				}
				document.documentElement.style.setProperty("--scrollbar-width", `${c}px`), document.body.style.overflow = "hidden";
			}
			if (Su) {
				let e, t = Tu(document, [
					"touchstart",
					"touchend",
					"touchcancel"
				], (t) => {
					let n = t.touches[0];
					e = t.type === "touchstart" && t.touches.length === 1 ? {
						identifier: n.identifier,
						x: n.clientX,
						y: n.clientY
					} : void 0;
				}, { passive: !0 }), n = Tu(document, "touchmove", (t) => {
					let n = t.touches[0];
					e && t.touches.length === 1 && n.identifier === e.identifier && Math.hypot(n.clientX - e.x, n.clientY - e.y) <= .01 || (e = void 0, Md(t));
				}, { passive: !1 });
				a = () => {
					t(), n();
				};
			}
			Ln(() => {
				r.value && (Ed(document, Nd), document.body.style.overflow = "hidden");
			});
		}, {
			immediate: !0,
			flush: "sync"
		}), e;
	});
}));
// node_modules/defu/dist/defu.mjs
function Id(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null || Symbol.iterator in e ? !1 : Symbol.toStringTag in e ? Object.prototype.toString.call(e) === "[object Module]" : !0;
}
function Ld(e, t, n = ".", r) {
	if (!Id(t)) return Ld(e, {}, n, r);
	let i = { ...t };
	for (let t of Object.keys(e)) {
		if (t === "__proto__" || t === "constructor") continue;
		let a = e[t];
		a != null && (r && r(i, t, a, n) || (i[t] = Array.isArray(a) && Array.isArray(i[t]) ? [...a, ...i[t]] : Id(a) && Id(i[t]) ? Ld(a, i[t], (n ? `${n}.` : "") + t.toString(), r) : a));
	}
	return i;
}
function Rd(e) {
	return (...t) => t.reduce((t, n) => Ld(t, n, "", e), {});
}
var zd, Bd = t((() => {
	zd = Rd();
}));
// node_modules/reka-ui/dist/shared/useComposing.js
function Vd() {
	return typeof navigator < "u" && Wd.test(navigator.userAgent);
}
function Hd(e) {
	let t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(!0), r = /* @__PURE__ */ F(!1), i = X(() => t.value && n.value);
	function a() {
		t.value = !0, n.value = !0, r.value = !1;
	}
	function o(e) {
		e.data && (Ud.test(e.data) ? (n.value = !0, r.value = !0) : Vd() && !r.value && (n.value = !1));
	}
	function s(n) {
		Ln(() => {
			t.value = !1, e?.(n);
		});
	}
	return {
		isComposing: t,
		shouldDeferInput: i,
		handleCompositionStart: a,
		handleCompositionUpdate: o,
		handleCompositionEnd: s
	};
}
var Ud, Wd, Gd = t((() => {
	Z(), Ud = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, Wd = /android/i;
}));
// node_modules/reka-ui/dist/shared/useDirection.js
function Kd(e) {
	let t = Cd({ dir: /* @__PURE__ */ F("ltr") });
	return X(() => e?.value || t.dir?.value || "ltr");
}
var qd = t((() => {
	Td(), Z();
}));
// node_modules/reka-ui/dist/shared/useEmitAsProps.js
function Jd(e) {
	let t = Po(), n = t?.type.emits, r = {};
	return n?.length || console.warn(`No emitted event found. Please check component: ${t?.type.__name}`), n?.forEach((t) => {
		r[me(ue(t))] = (...n) => e(t, ...n);
	}), r;
}
var Yd = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useFocusGuards.js
function Xd(e = !0) {
	Qn((t) => {
		if (!_u || !Et(e)) return;
		let n = document.querySelectorAll("[data-reka-focus-guard]");
		document.body.insertAdjacentElement("afterbegin", n[0] ?? Zd()), document.body.insertAdjacentElement("beforeend", n[1] ?? Zd()), Qd++, t(() => {
			Qd === 1 && document.querySelectorAll("[data-reka-focus-guard]").forEach((e) => e.remove()), Qd--;
		});
	});
}
function Zd() {
	let e = document.createElement("span");
	return e.setAttribute("data-reka-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
var Qd, $d = t((() => {
	Z(), Cu(), Qd = 0;
}));
// node_modules/reka-ui/dist/shared/useFormControl.js
function ef(e) {
	return X(() => !Et(e) || !!wu(e)?.closest("form"));
}
var tf = t((() => {
	Z(), Uu();
}));
// node_modules/reka-ui/dist/shared/resolveElement.js
function nf(e) {
	if (e && "$el" in e && ["#text", "#comment"].includes(e.$el?.nodeName)) {
		let t = e.$.subTree;
		for (; t.component;) t = t.component.subTree;
		let n = e.$el.nextElementSibling;
		return t.anchor && n && n.compareDocumentPosition(t.anchor) & 4 ? n : void 0;
	}
	return wu(e);
}
var rf = t((() => {
	Uu();
}));
// node_modules/reka-ui/dist/shared/useForwardExpose.js
function af() {
	let e = Po(), t = /* @__PURE__ */ F(), n = X(() => r());
	Va(() => {
		n.value !== r() && Tt(t);
	});
	function r() {
		return nf(t.value);
	}
	if (!_u) return {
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
var of = t((() => {
	rf(), Z(), Cu();
}));
// node_modules/reka-ui/dist/shared/useForwardProps.js
function sf(e) {
	let t = Po(), n = Object.keys(t?.type.props ?? {}).reduce((e, n) => {
		let r = (t?.type.props[n]).default;
		return r !== void 0 && (e[n] = r), e;
	}, {}), r = /* @__PURE__ */ At(e);
	return X(() => {
		let e = {}, i = t?.vnode.props ?? {};
		return Object.keys(i).forEach((t) => {
			e[ue(t)] = i[t];
		}), Object.keys({
			...n,
			...e
		}).reduce((e, t) => (r.value[t] !== void 0 && (e[t] = r.value[t]), e), {});
	});
}
var cf = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useForwardPropsEmits.js
function lf(e, t) {
	let n = sf(e), r = t ? Jd(t) : {};
	return X(() => ({
		...n.value,
		...r
	}));
}
var uf = t((() => {
	Yd(), cf(), Z();
}));
// node_modules/reka-ui/dist/shared/useForwardScopeId.js
function df() {
	let e = Po()?.vnode?.scopeId;
	return e ? { [e]: "" } : {};
}
var ff = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useGraceArea.js
function pf(e, t) {
	let n = uu(!1, 300);
	Ql(() => {
		n.value = !1;
	});
	let r = /* @__PURE__ */ F(null), i = $l();
	function a() {
		r.value = null, n.value = !1;
	}
	function o(e, t) {
		if (!t) return;
		let i = e.currentTarget, a = {
			x: e.clientX,
			y: e.clientY
		}, o = hf(a, mf(a, i.getBoundingClientRect()), 1), s = gf(t.getBoundingClientRect()), c = vf([...o, ...s]);
		r.value = c, n.value = !0;
	}
	return Qn((n) => {
		if (e.value && t.value) {
			let r = e.value, i = t.value, a = (e) => o(e, i), s = (e) => o(e, r);
			r.addEventListener("pointerleave", a), i.addEventListener("pointerleave", s), n(() => {
				r.removeEventListener("pointerleave", a), i.removeEventListener("pointerleave", s);
			});
		}
	}), Qn((n) => {
		if (r.value) {
			let o = (n) => {
				if (!r.value || !(n.target instanceof Element)) return;
				let o = n.target, s = {
					x: n.clientX,
					y: n.clientY
				}, c = e.value?.contains(o) || t.value?.contains(o), l = !_f(s, r.value), u = !!o.closest("[data-grace-area-trigger]");
				c ? a() : (l || u) && (a(), i.trigger());
			}, s = e.value?.ownerDocument;
			s?.addEventListener("pointermove", o), n(() => s?.removeEventListener("pointermove", o));
		}
	}), {
		isPointerInTransit: n,
		onPointerExit: i.on
	};
}
function mf(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function hf(e, t, n = 5) {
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
function gf(e) {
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
function _f(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e].x, s = t[e].y, c = t[a].x, l = t[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
function vf(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), yf(t);
}
function yf(e) {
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
var bf = t((() => {
	Z(), Cu();
}));
// node_modules/reka-ui/dist/shared/useAgentRegistration.js
function xf(e, t, n, r, i) {
	wf.root?.(e, t, n, r, i);
}
function Sf(e, t, n, r) {
	wf.item?.(e, t, n, r);
}
var Cf, wf, Tf = t((() => {
	Cf = Symbol.for("reka-ui:agent"), wf = globalThis[Cf] ||= {};
})), Ef, Df, Of, kf, Af, jf, Mf, Nf, Pf, Ff = t((() => {
	Ef = function(e) {
		return typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body;
	}, Df = /* @__PURE__ */ new WeakMap(), Of = /* @__PURE__ */ new WeakMap(), kf = {}, Af = 0, jf = function(e) {
		return e && (e.host || jf(e.parentNode));
	}, Mf = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = jf(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}, Nf = function(e, t, n, r) {
		var i = Mf(t, Array.isArray(e) ? e : [e]);
		kf[n] || (kf[n] = /* @__PURE__ */ new WeakMap());
		var a = kf[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
			e && !s.has(e) && (s.add(e), l(e.parentNode));
		};
		i.forEach(l);
		var u = function(e) {
			e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
				if (s.has(e)) u(e);
				else try {
					var t = e.getAttribute(r), i = t !== null && t !== "false", c = (Df.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
					Df.set(e, c), a.set(e, l), o.push(e), c === 1 && i && Of.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
				} catch (t) {
					console.error("aria-hidden: cannot operate on ", e, t);
				}
			});
		};
		return u(t), s.clear(), Af++, function() {
			o.forEach(function(e) {
				var t = Df.get(e) - 1, i = a.get(e) - 1;
				Df.set(e, t), a.set(e, i), t || (Of.has(e) || e.removeAttribute(r), Of.delete(e)), i || e.removeAttribute(n);
			}), Af--, Af || (Df = /* @__PURE__ */ new WeakMap(), Df = /* @__PURE__ */ new WeakMap(), Of = /* @__PURE__ */ new WeakMap(), kf = {});
		};
	}, Pf = function(e, t, n) {
		n === void 0 && (n = "data-aria-hidden");
		var r = Array.from(Array.isArray(e) ? e : [e]), i = t || Ef(e);
		return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), Nf(r, i, n, "aria-hidden")) : function() {
			return null;
		};
	};
}));
// node_modules/reka-ui/dist/shared/useHideOthers.js
function If(e) {
	let t;
	function n() {
		t?.(), t = void 0;
	}
	R(() => wu(e), async (e, r, i) => {
		if (n(), !e) return;
		let a = !1;
		if (i(() => {
			a = !0;
		}), await Ln(), await Ln(), a) return;
		let o = !1;
		try {
			o = !!e?.closest("[popover]:not(:popover-open)");
		} catch {}
		o || (wf.hiding?.(), t = Pf(e));
	}, { flush: "sync" }), Ha(n);
}
var Lf = t((() => {
	Tf(), Z(), Uu(), Ff();
}));
// node_modules/reka-ui/dist/shared/useId.js
function Rf(e, t = "reka") {
	if (e) return e;
	let n = Cd({ useId: void 0 }), r = n.useId ? n.useId() : _r();
	return t ? `${t}-${r}` : r;
}
var zf = t((() => {
	Td(), Z();
}));
// node_modules/reka-ui/dist/shared/useKbd.js
function Bf() {
	return {
		ALT: "Alt",
		ARROW_DOWN: "ArrowDown",
		ARROW_LEFT: "ArrowLeft",
		ARROW_RIGHT: "ArrowRight",
		ARROW_UP: "ArrowUp",
		BACKSPACE: "Backspace",
		CAPS_LOCK: "CapsLock",
		CONTROL: "Control",
		DELETE: "Delete",
		END: "End",
		ENTER: "Enter",
		ESCAPE: "Escape",
		F1: "F1",
		F10: "F10",
		F11: "F11",
		F12: "F12",
		F2: "F2",
		F3: "F3",
		F4: "F4",
		F5: "F5",
		F6: "F6",
		F7: "F7",
		F8: "F8",
		F9: "F9",
		HOME: "Home",
		META: "Meta",
		PAGE_DOWN: "PageDown",
		PAGE_UP: "PageUp",
		SHIFT: "Shift",
		SPACE: " ",
		TAB: "Tab",
		CTRL: "Control",
		ASTERISK: "*",
		SPACE_CODE: "Space"
	};
}
var Vf = t((() => {}));
// node_modules/reka-ui/dist/shared/useReferencedId.js
function Hf(e, t, n) {
	let r = Qf.get(e);
	r || Qf.set(e, r = {});
	let i = r[t];
	if (i) return i;
	if (i = r[t] = {
		claims: /* @__PURE__ */ new Map(),
		types: /* @__PURE__ */ new Set(),
		id: /* @__PURE__ */ Ct()
	}, n) {
		let n = Object.getOwnPropertyDescriptor(e, t), r = n?.value, a = n?.get ? () => n.get.call(e) : () => r, { types: o, id: s } = i;
		Object.defineProperty(e, t, {
			configurable: !0,
			enumerable: !0,
			get() {
				let e = Po(), t = a();
				return e && o.has(e.type) ? t : s.value || t;
			},
			set: n?.set ? (t) => {
				n.set.call(e, t);
			} : (e) => {
				r = e;
			}
		});
	}
	return i;
}
function Uf(e) {
	let t = e.claims.values().next().value;
	e.id.value !== t && (e.id.value = t);
}
function Wf(e) {
	let t = e.attrs.id;
	return typeof t == "string" && t ? t : void 0;
}
function Gf(e) {
	return e.provides;
}
function Kf(e, t) {
	for (let n = e.parent; n; n = n.parent) {
		let e = Gf(n);
		if (!(n.parent && e === Gf(n.parent)) && Object.getOwnPropertySymbols(e).some((n) => e[n] === t)) return n;
	}
}
function qf(e, t) {
	if (e) {
		if (e.component) t(e.component), qf(e.component.subTree, t);
		else if (e.suspense) qf(e.suspense.activeBranch, t), qf(e.suspense.pendingBranch, t);
		else if (Array.isArray(e.children)) for (let n of e.children) qf(n, t);
	}
}
function Jf(e, t) {
	let n = Kf(e, t);
	n && n.update && (n.proxy?.$forceUpdate(), qf(n.subTree, (t) => {
		t !== e && !t.isUnmounted && t.update && t.proxy?.$forceUpdate();
	}));
}
function Yf(e) {
	let t = e.subTree?.el?.id;
	return t && t !== e.subTree.props?.id ? t : void 0;
}
function Xf(e, t, n, r, i, a) {
	let o = !Qf.get(t)?.[n], s = Hf(t, n, r);
	s.types.add(e.type);
	let c = () => {
		let t = i && Yf(e) || Wf(e);
		t ? s.claims.set(e, t) : s.claims.delete(e), Uf(s);
	};
	c(), o && r && Jf(e, t);
	let l, u;
	if (i) {
		let t = () => {
			c();
			let t = e.subTree?.el;
			t !== u && typeof MutationObserver < "u" && (u = t ?? void 0, l ??= new MutationObserver(c), l.disconnect(), t instanceof Element && l.observe(t, {
				attributes: !0,
				attributeFilter: ["id"]
			}));
		};
		a ? za(t, e) : t(), Va(t, e);
	} else Ba(c, e);
	Ha(() => {
		l?.disconnect(), s.claims.delete(e), Uf(s);
	}, e);
}
function Zf(e, t, n = !0) {
	let r = Po();
	if (!r) return;
	let i = !!r.props.asChild;
	Wf(r) ? Xf(r, e, t, n, i, !0) : i && za(() => {
		Yf(r) && Xf(r, e, t, n, !0, !1);
	});
}
var Qf, $f = t((() => {
	Z(), Qf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useSize.js
function ep(e) {
	let t = /* @__PURE__ */ F(), n = X(() => t.value?.width ?? 0), r = X(() => t.value?.height ?? 0), i;
	return za(() => {
		let n = wu(e);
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
	}), Ua(() => {
		i?.disconnect(), i = void 0;
	}), {
		width: n,
		height: r
	};
}
var tp = t((() => {
	Z(), Uu();
}));
// node_modules/reka-ui/dist/shared/useStateMachine.js
function np(e, t) {
	let n = /* @__PURE__ */ F(e);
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
var rp = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useTriggerId.js
function ip(e) {
	let t = dp.get(e);
	return t || (t = /* @__PURE__ */ F(0), dp.set(e, t)), t;
}
function ap(e, t) {
	for (let n of t) {
		let t = /* @__PURE__ */ F(e[n]);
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
function op(e, t, n) {
	let r = Lr(), i = r.id;
	typeof i == "string" && i ? e.triggerId = i : !e.triggerId && n && (e.triggerId = n()), Ba(() => {
		r.id !== i && (i = r.id, typeof i == "string" && i && (e.triggerId = i));
	});
	let a = () => {
		let n = t.value?.id;
		n && n !== e.triggerId && (e.triggerId = n);
	};
	za(a), Va(a);
}
function sp(e, t) {
	op({
		get triggerId() {
			return e.contentId;
		},
		set triggerId(t) {
			e.contentId = t;
		}
	}, t), cp(e, t);
}
function cp(e, t) {
	R(t, (t) => {
		t?.id && t.id !== e.contentId && (e.contentId = t.id);
	}, { flush: "post" });
}
function lp(e, t) {
	let n = ip(e), r = Po(), i = !1, a = (e) => {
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
	Ra(() => {
		for (let e = r.parent; e && !o; e = e.parent) o = !!e.isDeactivated;
		a(!o);
	}), za(d), R(t, d, { flush: "post" }), Tr(() => {
		o = !1, d();
	}), Er(() => {
		o = !0, d();
	}), Ha(() => {
		c?.disconnect(), a(!1);
	});
}
function up(e, t = e) {
	let n = ip(t);
	return X(() => n.value > 0 && e.contentId || void 0);
}
var dp, fp = t((() => {
	Z(), dp = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useTypeahead.js
function pp(e) {
	return e.value?.textValue || e.ref.textContent?.trim() || "";
}
function mp(e) {
	let t = uu("", 1e3), n = (e, n, r) => (t.value += e, gp(n, t.value, r, pp));
	return {
		search: t,
		handleTypeaheadSearch: (r, i) => {
			if (e) {
				t.value += r, e(r);
				return;
			}
			let a = n(r, i, i.find((e) => e.ref === pd()));
			return a && a.ref.focus(), a?.ref;
		},
		findTypeaheadMatch: n,
		resetTypeahead: () => {
			t.value = "";
		}
	};
}
function hp(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
function gp(e, t, n, r = String) {
	let i = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, a = n ? e.indexOf(n) : -1, o = hp(e, Math.max(a, 0));
	i.length === 1 && (o = o.filter((e) => e !== n));
	let s = o.find((e) => r(e).toLowerCase().startsWith(i.toLowerCase()));
	return s === n ? void 0 : s;
}
var _p = t((() => {
	md(), Cu();
}));
rp(), Z(), Uu(), Cu();
function vp(e, t) {
	let n = /* @__PURE__ */ F(), r = /* @__PURE__ */ F("none"), i = /* @__PURE__ */ F(e), a = e.value ? "mounted" : "unmounted", o, s = t.value?.ownerDocument.defaultView ?? Bu, { state: c, dispatch: l } = np(a, {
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
		if (_u) {
			let n = new CustomEvent(e, {
				bubbles: !1,
				cancelable: !1
			});
			t.value?.dispatchEvent(n);
		}
	}, d = !1, f = () => {
		u("enter"), yp(t.value) === "none" && u("after-enter");
	};
	R(e, async (e, i) => {
		let a = i !== e;
		if (await Ln(), a) {
			d = !1;
			let a = r.value, o = yp(t.value);
			e ? (l("MOUNT"), t.value ? f() : d = !0) : o === "none" || o === "undefined" || n.value?.display === "none" ? (l("UNMOUNT"), u("leave"), u("after-leave")) : i && a !== o ? (l("ANIMATION_OUT"), u("leave")) : (l("UNMOUNT"), u("after-leave"));
		}
	}, { immediate: !0 });
	let p = (e) => {
		if (e.target !== t.value) return;
		let n = yp(t.value), r = n.includes(CSS.escape(e.animationName)), a = c.value === "mounted" ? "enter" : "leave";
		if (r && (u(`after-${a}`), l("ANIMATION_END"), !i.value)) {
			let e = t.value.style.animationFillMode;
			t.value.style.animationFillMode = "forwards", o = s?.setTimeout(() => {
				t.value?.style.animationFillMode === "forwards" && (t.value.style.animationFillMode = e);
			});
		}
		n === "none" && l("ANIMATION_END");
	}, m = (e) => {
		e.target === t.value && (r.value = yp(t.value));
	}, h = R(t, (e, t, r) => {
		e ? (n.value = getComputedStyle(e), e.addEventListener("animationstart", m), e.addEventListener("animationcancel", p), e.addEventListener("animationend", p), r(() => {
			n.value = void 0, o !== void 0 && s?.clearTimeout(o), e.removeEventListener("animationstart", m), e.removeEventListener("animationcancel", p), e.removeEventListener("animationend", p);
		}), d && (d = !1, f())) : l("ANIMATION_END");
	}, { immediate: !0 }), g = R(c, (e) => {
		r.value = e === "mounted" ? yp(t.value) : "none";
	});
	return Ua(() => {
		h(), g(), o !== void 0 && s?.clearTimeout(o);
	}), { isPresent: X(() => ["mounted", "unmountSuspended"].includes(c.value)) };
}
function yp(e) {
	return e && getComputedStyle(e).animationName || "none";
}
Sd(), Z(), Uu();
var bp = /*#__PURE__*/ z({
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
		let { present: r, forceMount: i } = /* @__PURE__ */ kt(e), a = /* @__PURE__ */ F(), { isPresent: o } = vp(r, a);
		n({ present: o });
		let s = t.default({ present: o.value });
		s = xd(s || []);
		let c = Po();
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
		return () => i.value || r.value || o.value ? ta(t.default({ present: o.value })[0], { ref: (e) => {
			let t = wu(e);
			return t ? (t?.hasAttribute === void 0 || (t?.hasAttribute("data-reka-popper-content-wrapper") ? a.value = t.firstElementChild : a.value = t), t) : (a.value = void 0, t);
		} }) : null;
	}
});
// node_modules/reka-ui/dist/Primitive/Slot.js
function xp(e, t) {
	if (!t.default) return null;
	let n = xd(t.default()), r = n.findIndex((e) => e.type !== wo);
	if (r === -1) return n;
	let i = n[r], a = i.props ? Hi(e, i.props) : e;
	a !== e && delete a.ref;
	let o = Li({
		...i,
		props: {}
	}, a);
	o.props.disabled === !1 && cd(o.type) && (o.props.disabled = void 0);
	let s = ud(o.type, o.props);
	return s && (o.props["aria-disabled"] = s), n.length === 1 ? o : (n[r] = o, n);
}
var Sp, Cp = t((() => {
	fd(), Sd(), Z(), Sp = /*#__PURE__*/ z({
		name: "PrimitiveSlot",
		inheritAttrs: !1,
		setup() {
			let { attrs: e, slots: t } = Po();
			return () => xp(e, t);
		}
	});
}));
// node_modules/reka-ui/dist/Primitive/Primitive.js
function wp(e) {
	return !!e && typeof e == "object" && (!!e.template || wp(e.extends) || Array.isArray(e.mixins) && e.mixins.some(wp));
}
function Tp(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((e) => typeof e == "function") ? !0 : wp(t);
}
function Ep(e) {
	return !kp.test(e) || Ap.test(e) ? !1 : e.includes("-") || !jp.test(e);
}
function Dp(e) {
	return typeof e == "string" ? !Ep(e) : Tp(e);
}
var Op, kp, Ap, jp, Mp, Np = t((() => {
	fd(), Cp(), Z(), Op = [
		"area",
		"img",
		"input"
	], kp = /^[a-z][\w.-]*$/i, Ap = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, jp = /[_.]/, Mp = /*#__PURE__*/ z({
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
			let { attrs: t, slots: n } = Po(), r = /* @__PURE__ */ bt(e), i = r.asChild ? "template" : r.as;
			return typeof i == "string" && Op.includes(i) ? () => ta(i, t) : i === "template" ? () => xp(t, n) : () => {
				let e = Dp(r.as) ? "div" : r.as, i = ud(e, t);
				return ta(e, i ? {
					...t,
					"aria-disabled": i
				} : t, { default: n.default });
			};
		}
	});
}));
rf(), Z();
function Pp() {
	let e = /* @__PURE__ */ F();
	return {
		primitiveElement: e,
		currentElement: X(() => nf(e.value))
	};
}
sd(), of(), Tf(), fp(), Np(), Z(), Uu();
var [Fp, Ip] = /*#__PURE__*/ ad("CollapsibleRoot"), Lp = /* @__PURE__ */ z({
	__name: "CollapsibleRoot",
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
		disabled: {
			type: Boolean,
			required: !1
		},
		unmountOnHide: {
			type: Boolean,
			required: !1,
			default: !0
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
		}
	},
	emits: ["update:open"],
	setup(e, { expose: t, emit: n }) {
		let r = e, i = zu(r, "open", n, {
			defaultValue: r.defaultOpen,
			passive: r.open === void 0
		}), { disabled: a, unmountOnHide: o } = /* @__PURE__ */ kt(r);
		return xf("collapsible", Ip(ap({
			contentId: "",
			disabled: a,
			open: i,
			unmountOnHide: o,
			onOpenToggle: () => {
				a.value || (i.value = !i.value);
			}
		}, ["contentId"])), r), t({ open: i }), af(), (t, n) => (H(), W(I(Mp), {
			as: e.as,
			"as-child": r.asChild,
			"data-state": I(i) ? "open" : "closed",
			"data-disabled": I(a) ? "" : void 0
		}, {
			default: L(() => [V(t.$slots, "default", { open: I(i) })]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state",
			"data-disabled"
		]));
	}
});
of(), zf(), fp(), Np(), Z();
var Rp = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "CollapsibleContent",
	props: {
		forceMount: {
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
			required: !1
		}
	},
	emits: ["contentFound"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Fp();
		i.contentId ||= Rf(void 0, "reka-collapsible-content");
		let a = /* @__PURE__ */ F(), { forwardRef: o, currentElement: s } = af();
		sp(i, s);
		let c = /* @__PURE__ */ F(0), l = /* @__PURE__ */ F(0), u = X(() => i.open.value), d = /* @__PURE__ */ F(u.value), f = /* @__PURE__ */ F(), p = !1;
		R(() => [u.value, a.value?.present], async () => {
			await Ln();
			let e = s.value;
			if (!e || (f.value = f.value || {
				transitionDuration: e.style.transitionDuration,
				animationName: e.style.animationName
			}, !p && !a.value?.present)) return;
			p = !0, e.style.transitionDuration = "0s", e.style.animationName = "none";
			let t = e.getBoundingClientRect();
			l.value = t.height, c.value = t.width, d.value || (e.style.transitionDuration = f.value.transitionDuration, e.style.animationName = f.value.animationName);
		}, { immediate: !0 });
		let m = X(() => d.value && i.open.value);
		za(() => {
			requestAnimationFrame(() => {
				d.value = !1;
			});
		});
		function h(e) {
			let t = s.value;
			t && e.target === t && requestAnimationFrame(() => {
				t.getAnimations?.().some((e) => "animationName" in e && e.playState !== "finished") || (t.style.animationName = "none");
			});
		}
		function g() {
			requestAnimationFrame(() => {
				i.onOpenToggle(), r("contentFound");
			});
		}
		let _;
		function v(e) {
			e !== _ && (_?.removeEventListener("animationend", h), _?.removeEventListener("beforematch", g), _ = e, e?.addEventListener("animationend", h), e?.addEventListener("beforematch", g));
		}
		return R(s, v, {
			immediate: !0,
			flush: "post"
		}), Ha(() => v(void 0)), (t, r) => (H(), W(I(bp), {
			ref_key: "presentRef",
			ref: a,
			present: e.forceMount || I(i).open.value,
			"force-mount": !0
		}, {
			default: L(({ present: r }) => [Y(I(Mp), Hi(t.$attrs, {
				id: I(i).contentId,
				ref: I(o),
				"as-child": n.asChild,
				as: e.as,
				hidden: r ? void 0 : I(i).unmountOnHide.value ? "" : "until-found",
				"data-state": m.value ? void 0 : I(i).open.value ? "open" : "closed",
				"data-disabled": I(i).disabled?.value ? "" : void 0,
				style: {
					"--reka-collapsible-content-height": `${l.value}px`,
					"--reka-collapsible-content-width": `${c.value}px`
				}
			}), {
				default: L(() => [!I(i).unmountOnHide.value || r ? V(t.$slots, "default", {}, void 0, void 0, 0) : q("v-if", !0)]),
				_: 2
			}, 1040, [
				"id",
				"as-child",
				"as",
				"hidden",
				"data-state",
				"data-disabled",
				"style"
			])]),
			_: 3
		}, 8, ["present"]));
	}
});
fd(), of(), Np(), Z();
var zp = /* @__PURE__ */ z({
	__name: "CollapsibleTrigger",
	props: {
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
		let t = e;
		af();
		let n = Fp();
		return (r, i) => (H(), W(I(Mp), {
			type: e.as === "button" ? "button" : void 0,
			as: e.as,
			"as-child": t.asChild,
			"aria-controls": I(n).contentId || void 0,
			"aria-expanded": I(n).open.value,
			"data-state": I(n).open.value ? "open" : "closed",
			"data-disabled": I(n).disabled?.value ? "" : void 0,
			disabled: I(ld)(I(n).disabled?.value, t.as, t.asChild),
			onClick: I(n).onOpenToggle
		}, {
			default: L(() => [V(r.$slots, "default")]),
			_: 3
		}, 8, [
			"type",
			"as",
			"as-child",
			"aria-controls",
			"aria-expanded",
			"data-state",
			"data-disabled",
			"disabled",
			"onClick"
		]));
	}
});
Z(), Cu();
function Bp(e) {
	let t = Object.keys(e), n = Me(), r = /* @__PURE__ */ Ct(0), i = !1;
	function a() {
		if (i = !0, !_u || n && !n.active) return;
		let a = () => R(t.map((t) => e[t]), () => {
			r.value++;
		}, {
			flush: "sync",
			once: !0
		});
		n ? n.run(a) : a();
	}
	return () => {
		let n = {};
		if (i) {
			for (let r of t) n[r] = e[r]();
			return n;
		}
		r.value;
		for (let r of t) {
			let t = !1, o;
			Object.defineProperty(n, r, {
				enumerable: !0,
				configurable: !0,
				get() {
					return t || (t = !0, o = e[r](), i || a()), o;
				}
			});
		}
		return n;
	};
}
bd(), Z(), Zu(), Uu();
function Vp({ type: e, defaultValue: t, modelValue: n }) {
	let r = n || t;
	return n !== void 0 || t !== void 0 ? Array.isArray(r) ? "multiple" : "single" : e ?? "single";
}
function Hp({ type: e, defaultValue: t, modelValue: n }) {
	return e || Vp({
		type: e,
		defaultValue: t,
		modelValue: n
	});
}
function Up({ type: e, defaultValue: t }) {
	return t === void 0 ? e === "single" ? void 0 : [] : t;
}
function Wp(e, t) {
	let n = X(() => Hp(e)), r = zu(e, "modelValue", t, {
		defaultValue: Up(e),
		passive: e.modelValue === void 0,
		deep: !0
	});
	function i(e) {
		if (n.value === "single") r.value = Ku(e, r.value) ? void 0 : e;
		else {
			let t = Array.isArray(r.value) ? [...r.value || []] : [r.value].filter(Boolean);
			if (yd(t, e)) {
				let n = t.findIndex((t) => Ku(t, e));
				t.splice(n, 1);
			} else t.push(e);
			r.value = t;
		}
	}
	return {
		modelValue: r,
		changeModelValue: i,
		isSingle: X(() => n.value === "single")
	};
}
sd(), Tf(), fp(), Z(), Uu();
var [Gp, Kp] = /*#__PURE__*/ ad("DialogRoot"), qp = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "DialogRoot",
	props: {
		open: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		defaultOpen: {
			type: Boolean,
			required: !1,
			default: !1
		},
		modal: {
			type: Boolean,
			required: !1,
			default: !0
		},
		unmountOnHide: {
			type: Boolean,
			required: !1,
			default: !0
		}
	},
	emits: ["update:open"],
	setup(e, { emit: t }) {
		let n = e, r = zu(n, "open", t, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), i = /* @__PURE__ */ F(), a = /* @__PURE__ */ F(), o = /* @__PURE__ */ F(!1), { modal: s, unmountOnHide: c } = /* @__PURE__ */ kt(n), l = Gp(null), u = /* @__PURE__ */ F(0), d;
		if (l) {
			let e = Symbol("nestedDialog");
			R([r, u], ([t, n]) => l.onNestedOpenChange(e, n + +!!t), { immediate: !0 }), Ha(() => l.onNestedOpenChange(e, 0));
		}
		return xf("dialog", Kp(ap({
			open: r,
			modal: s,
			unmountOnHide: c,
			openModal: () => {
				r.value = !0;
			},
			onOpenChange: (e) => {
				r.value = e;
			},
			onOpenToggle: () => {
				r.value = !r.value;
			},
			contentId: "",
			titleId: "",
			descriptionId: "",
			triggerElement: i,
			contentElement: a,
			overlayPresent: o,
			nestedOpenDialogCount: u,
			onNestedOpenChange: (e, t) => {
				d ??= /* @__PURE__ */ new Map(), t > 0 ? d.set(e, t) : d.delete(e);
				let n = 0;
				for (let e of d.values()) n += e;
				u.value = n;
			}
		}, ["contentId"])), n), (e, t) => V(e.$slots, "default", {
			open: I(r),
			close: () => r.value = !1
		});
	}
});
of(), Np(), Z();
var Jp = /* @__PURE__ */ z({
	__name: "DialogClose",
	props: {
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
		let t = e;
		af();
		let n = Gp();
		return (r, i) => (H(), W(I(Mp), Hi(t, {
			type: e.as === "button" ? "button" : void 0,
			onClick: i[0] ||= (e) => I(n).onOpenChange(!1)
		}), {
			default: L(() => [V(r.$slots, "default")]),
			_: 3
		}, 16, ["type"]));
	}
});
// node_modules/reka-ui/dist/shared/vShowWhenKept.js
Z();
var Yp = "kept", Xp = (e) => e.arg === Yp, Zp = (e) => ({
	...e,
	transition: null
}), Qp = (e) => e.transition?.persisted ? e : Zp(e), $p = {
	name: "show",
	beforeMount(e, t, n, r) {
		Xp(t) && Zs.beforeMount(e, t, Qp(n), r);
	},
	mounted(e, t, n, r) {
		Xp(t) && Zs.mounted(e, t, Qp(n), r);
	},
	updated(e, t, n, r) {
		let i = r.dirs?.some((e) => e.dir === $p && Xp(e)) ?? !1;
		Xp(t) ? i ? Zs.updated(e, t, n, r) : Zs.beforeMount(e, t, Zp(n), null) : i && Zs.updated(e, {
			...t,
			value: !0
		}, n, r);
	},
	beforeUnmount(e, t, n, r) {
		Xp(t) && Zs.beforeUnmount(e, t, n, r);
	},
	getSSRProps(e) {
		return Xp(e) && !e.value ? { style: { display: "none" } } : {};
	}
};
// node_modules/reka-ui/dist/FocusScope/utils.js
function em(e) {
	let t = e?.ownerDocument;
	if (!t) return !1;
	let n = _m.get(e);
	for (let e = n?.parent; e; e = e.parent) if (e.focusLeftAtUnmount !== void 0) return e.focusLeftAtUnmount;
	let r = t.activeElement;
	for (; r?.shadowRoot?.activeElement;) r = r.shadowRoot.activeElement;
	if (!r || r === t.body || r === t.documentElement) return !1;
	for (let t = r; t; t = t.parentElement ?? t.getRootNode().host ?? null) {
		if (t === e) return !1;
		for (let e = _m.get(t); e; e = e.parent) if (e === n) return !1;
	}
	return !0;
}
function tm(e, t) {
	let n = t;
	for (; n;) {
		if (e.contains(n)) return !0;
		n = n.getRootNode().host ?? null;
	}
	return !1;
}
function nm(e, { select: t = !1 } = {}) {
	let n = pd();
	for (let r of e) if (pm(r, { select: t }), pd() !== n) return !0;
}
function rm(e, t = im(e)) {
	return [um(t, e), um([...t].reverse(), e)];
}
function im(e) {
	let t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return am(e) || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (; n.nextNode();) t.push(n.currentNode);
	return cm(t, e).sort((e, t) => e.tabIndex === t.tabIndex ? 0 : e.tabIndex === 0 ? 1 : t.tabIndex === 0 ? -1 : e.tabIndex - t.tabIndex);
}
function am(e) {
	return !!e.disabled || e.matches(":disabled");
}
function om(e) {
	return e?.tagName === "INPUT" && e.type === "radio";
}
function sm(e, t) {
	return om(e) && om(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function cm(e, t) {
	let n = e.filter((e) => om(e) && e.checked && e.name !== "" && !dm(e, { upTo: t }));
	if (!n.length) return e;
	let r = pd();
	return e.filter((e) => !om(e) || e === r || n.includes(e) || !n.some((t) => sm(t, e)));
}
function lm(e, t) {
	let n = e.indexOf(t);
	n === -1 && (n = e.findIndex((e) => sm(e, t)));
	let r = om(t) ? [t] : [];
	return e.filter((e, t) => !om(e) || e.name === "" ? t > n : dm(e, {}) || !e.checked && r.some((t) => sm(t, e)) ? !1 : (r.push(e), t > n));
}
function um(e, t) {
	for (let n of e) if (!dm(n, { upTo: t })) return n;
}
function dm(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function fm(e) {
	return e instanceof HTMLInputElement && "select" in e;
}
function pm(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = pd();
		e.focus({ preventScroll: !0 }), e !== n && fm(e) && t && e.select();
	}
}
var mm, hm, gm, _m, vm = t((() => {
	md(), mm = "focusScope.autoFocusOnMount", hm = "focusScope.autoFocusOnUnmount", gm = {
		bubbles: !1,
		cancelable: !0
	}, _m = /* @__PURE__ */ new WeakMap();
})), ym, bm = t((() => {
	Z(), ym = /*#__PURE__*/ dt({
		layersRoot: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set()
	});
}));
// node_modules/reka-ui/dist/DismissableLayer/utils.js
function xm(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e.ownerDocument?.defaultView;
	return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function Sm(e, t) {
	if (!xm(t)) return !1;
	if (e.contains(t)) return !0;
	let n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
	if (r?.hasAttribute("data-editable-root") && n?.hasAttribute("data-editable-root") && ![...ym.layersRoot].some((n) => n.contains(t) && !n.contains(e))) return !1;
	let i = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
	return !!(n && (r === n || i.indexOf(r) < i.indexOf(n)));
}
function Cm(e, t, n = !0, r = () => !0) {
	let i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(() => {}), o = /* @__PURE__ */ new WeakMap(), s = !1, c = [], l = () => {};
	function u() {
		s = !1, l();
		let e = c;
		c = [], e.forEach((e) => e());
	}
	function d(e) {
		s ? c.push(e) : e();
	}
	return Qn((d) => {
		if (!_u || !Et(n)) return;
		let f = t?.value?.ownerDocument ?? globalThis.document, p = () => u(), m = (e) => {
			s && u(), o.set(e, r());
		}, h = async (n) => {
			let c = n.target;
			if (t?.value && c) {
				if (!(o.get(n) ?? r())) f.removeEventListener("click", a.value), i.value = !1;
				else if (Sm(t.value, c)) f.removeEventListener("click", a.value), i.value = !1;
				else {
					if (n.target && !i.value) {
						let t = { originalEvent: n };
						function r() {
							hd(Tm, e, t);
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
			Et(n) && (i.value = !0);
		},
		runAfterTouchPress: d
	};
}
function wm(e, t, n = !0) {
	let r = /* @__PURE__ */ F(!1);
	return Qn((i) => {
		if (!_u || !Et(n)) return;
		let a = t?.value?.ownerDocument ?? globalThis.document, o = async (n) => {
			if (!t?.value) return;
			await Ln(), await Ln();
			let i = n.target;
			t.value && i && !Sm(t.value, i) && n.target && !r.value && hd(Em, e, { originalEvent: n });
		};
		a.addEventListener("focusin", o), i(() => a.removeEventListener("focusin", o));
	}), {
		onFocusCapture: () => {
			Et(n) && (r.value = !0);
		},
		onBlurCapture: () => {
			Et(n) && (r.value = !1);
		}
	};
}
var Tm, Em, Dm = t((() => {
	gd(), bm(), Z(), Cu(), Tm = "dismissableLayer.pointerDownOutside", Em = "dismissableLayer.focusOutside";
})), Om, km = t((() => {
	kd(), of(), Np(), bm(), Dm(), Z(), Uu(), Om = /* @__PURE__ */ z({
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
			let n = e, r = t, a = X(() => n.present && !n.exiting), { forwardRef: o, currentElement: s } = af(), c = X(() => s.value?.ownerDocument ?? globalThis.document), l = X(() => ym.layersRoot), u = X(() => s.value ? Array.from(l.value).indexOf(s.value) : -1), d = X(() => ym.layersWithOutsidePointerEventsDisabled.size > 0), f = X(() => {
				let e = Array.from(l.value), [t] = e.filter((e) => ym.layersWithOutsidePointerEventsDisabled.has(e)).slice(-1), n = e.indexOf(t);
				return u.value >= n;
			}), p = Cm(async (e) => {
				let t = [...ym.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("pointerDownOutside", e), r("interactOutside", e), await Ln(), e.defaultPrevented || r("dismiss"));
			}, s, () => a.value, () => f.value), m = wm((e) => p.runAfterTouchPress(() => {
				let t = [...ym.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("focusOutside", e), r("interactOutside", e), e.defaultPrevented || r("dismiss"));
			}), s);
			return ku("Escape", (e) => {
				a.value && u.value === l.value.size - 1 && (r("escapeKeyDown", e), e.defaultPrevented || r("dismiss"));
			}, { target: () => c.value?.defaultView ?? globalThis.window }), R([
				s,
				() => n.disableOutsidePointerEvents,
				() => n.present
			], ([e, t, n], r, i) => {
				if (e && n && t) {
					let t = e.ownerDocument;
					Ed(t, e), ym.layersWithOutsidePointerEventsDisabled.add(e), i(() => {
						ym.layersWithOutsidePointerEventsDisabled.delete(e), Dd(t, e);
					});
				}
			}, { immediate: !0 }), R([s, a], ([e, t], n, r) => {
				e && t && (l.value.add(e), r(() => {
					l.value.delete(e);
				}));
			}, { immediate: !0 }), Qn((e) => {
				e(() => {
					s.value && (l.value.delete(s.value), ym.layersWithOutsidePointerEventsDisabled.delete(s.value));
				});
			}), (t, n) => (H(), W(I(Mp), {
				ref: I(o),
				"as-child": e.asChild,
				as: e.as,
				"data-dismissable-layer": "",
				style: i({ pointerEvents: d.value ? f.value ? "auto" : "none" : void 0 }),
				onFocusCapture: I(m).onFocusCapture,
				onBlurCapture: I(m).onBlurCapture,
				onPointerdownCapture: I(p).onPointerDownCapture
			}, {
				default: L(() => [V(t.$slots, "default")]),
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
// node_modules/reka-ui/dist/FocusScope/stack.js
function Am() {
	let e = Mm();
	return {
		add(t) {
			let n = e.value[0];
			t !== n && n?.pause(), e.value = jm(e.value, t), e.value.unshift(t), t.resume();
		},
		remove(t) {
			e.value = jm(e.value, t), e.value[0]?.resume();
		}
	};
}
function jm(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
var Mm, Nm = t((() => {
	Z(), Uu(), Mm = eu(() => /* @__PURE__ */ F([]));
})), Pm, Fm, Im = t((() => {
	md(), of(), Np(), vm(), Nm(), Z(), Cu(), Pm = Symbol("FocusScopeNode"), Fm = /* @__PURE__ */ z({
		__name: "FocusScope",
		props: {
			loop: {
				type: Boolean,
				required: !1,
				default: !1
			},
			trapped: {
				type: Boolean,
				required: !1,
				default: !1
			},
			present: {
				type: Boolean,
				required: !1,
				default: !0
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
			}
		},
		emits: ["mountAutoFocus", "unmountAutoFocus"],
		setup(e, { emit: t }) {
			let n = e, r = t, { currentRef: i, currentElement: a } = af(), o = /* @__PURE__ */ F(null), s = Am(), c = { parent: Xn(Pm, void 0) };
			Yn(Pm, c), R(a, (e) => {
				e && _m.set(e, c);
			}, { immediate: !0 });
			let l = /*#__PURE__*/ dt({
				paused: !1,
				pause() {
					this.paused = !0;
				},
				resume() {
					this.paused = !1, u();
				}
			});
			function u() {
				let e = a.value, t = o.value;
				if (!n.trapped || l.paused || !e || t === null) return;
				let r = pd();
				r && tm(e, r) ? o.value = r : e.contains(t) || pm(e);
			}
			Qn((e) => {
				if (!_u) return;
				let t = a.value;
				if (!n.trapped) return;
				let r = t?.ownerDocument ?? document, i = t ? t.getRootNode() : r;
				function s(e) {
					if (l.paused || !t) return;
					let n = e.target;
					t.contains(n) ? o.value = n : pm(o.value, { select: !0 });
				}
				function c(e) {
					if (l.paused || !t) return;
					let n = e.relatedTarget;
					n !== null && (t.contains(n) || pm(o.value, { select: !0 }));
				}
				function d(e) {
					e.some((e) => e.removedNodes.length > 0) && u();
				}
				function f(e) {
					if (l.paused || !t) return;
					let n = e.composedPath()[0];
					tm(t, n) || pm(o.value, { select: !0 });
				}
				i.addEventListener("focusin", s), i.addEventListener("focusout", c), i !== r && r.addEventListener("focusin", f);
				let p = new MutationObserver(d);
				t && p.observe(t, {
					childList: !0,
					subtree: !0
				}), e(() => {
					i.removeEventListener("focusin", s), i.removeEventListener("focusout", c), i !== r && r.removeEventListener("focusin", f), p.disconnect();
				});
			});
			function d(e, t) {
				let n = new CustomEvent(mm, gm), i = (e) => r("mountAutoFocus", e);
				e.addEventListener(mm, i), e.dispatchEvent(n), e.removeEventListener(mm, i), n.defaultPrevented || (nm(im(e), { select: !0 }), pd() === t && pm(e));
			}
			Qn(async (e) => {
				let t = a.value, i = !1;
				if (e(() => {
					i = !0;
				}), await Ln(), !t || i) return;
				n.present !== !1 && s.add(l);
				let o = pd();
				!t.contains(o) && n.present !== !1 && d(t, o), e(() => {
					let e = new CustomEvent(hm, gm), n = (e) => {
						r("unmountAutoFocus", e);
					};
					t.addEventListener(hm, n), c.focusLeftAtUnmount = em(t), t.dispatchEvent(e), t.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
						!e.defaultPrevented && !em(t) && pm(o ?? document.body, { select: !0 }), t.removeEventListener(hm, n), s.remove(l), t.removeAttribute("data-focus-scope-unmounting"), c.focusLeftAtUnmount = void 0;
					}, 0);
				});
			}), R(() => n.present, async (e, t) => {
				if (!_u) return;
				if (e === !1 && t === !0) {
					s.remove(l);
					return;
				}
				if (e !== !0 || t !== !1) return;
				s.add(l), await Ln();
				let n = a.value;
				if (!n) return;
				let r = pd();
				n.contains(r) || d(n, r);
			});
			function f(e) {
				if (!n.loop && !n.trapped || l.paused) return;
				let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, r = pd();
				if (t && r) {
					let t = e.currentTarget, i = im(t), [a, o] = rm(t, i);
					a && o ? um(lm(e.shiftKey ? [...i].reverse() : i, r), t) || (e.preventDefault(), n.loop && pm(e.shiftKey ? o : a, { select: !0 })) : r === t && e.preventDefault();
				}
			}
			return (t, n) => (H(), W(I(Mp), {
				ref_key: "currentRef",
				ref: i,
				tabindex: "-1",
				"as-child": e.asChild,
				as: e.as,
				onKeydown: f
			}, {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}, 8, ["as-child", "as"]));
		}
	});
}));
// node_modules/reka-ui/dist/Menu/utils.js
md();
var Lm = ["Enter", " "], Rm = [
	"ArrowDown",
	"PageUp",
	"Home"
], zm = [
	"ArrowUp",
	"PageDown",
	"End"
];
[...Rm, ...zm], [...Lm], [...Lm];
function Bm(e) {
	return e ? "open" : "closed";
}
function Vm(e) {
	let t = pd();
	for (let n of e) if (n === t || (n.focus(), pd() !== t)) return;
}
md(), vm(), Z();
var Hm = /* @__PURE__ */ new WeakMap(), Um = /* @__PURE__ */ new WeakSet();
function Wm(e, t) {
	Hm.set(e, t), Um.add(e), setTimeout(() => Um.delete(e));
}
function Gm(e, t) {
	if (Um.delete(e)) return;
	let n = pd();
	n && t && tm(t, n) || Hm.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function Km(e) {
	return Hm.get(e) ?? void 0;
}
function qm(e) {
	return [Km(e), e.triggerElement.value].find((e) => e?.isConnected);
}
of(), zf(), fp(), km(), Im(), Z(), Cu();
var Jm = /* @__PURE__ */ z({
	__name: "DialogContentImpl",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		trapFocus: {
			type: Boolean,
			required: !1
		},
		disableOutsidePointerEvents: {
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
			required: !1
		},
		present: {
			type: Boolean,
			required: !1
		}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Gp(), { forwardRef: a, currentElement: o } = af();
		return sp(i, o), lp(i, o), i.titleId ||= Rf(void 0, "reka-dialog-title"), i.descriptionId ||= Rf(void 0, "reka-dialog-description"), za(() => {
			i.contentElement = o;
		}), R(i.open, (e) => {
			e && _u && Gm(i, o.value);
		}, {
			immediate: !0,
			flush: "sync"
		}), Ua(() => {
			i.contentElement === o && (i.contentElement = /* @__PURE__ */ Ct());
		}), (t, o) => (H(), W(I(Fm), {
			"as-child": "",
			loop: "",
			trapped: n.trapFocus,
			present: n.present,
			onMountAutoFocus: o[5] ||= (e) => r("openAutoFocus", e),
			onUnmountAutoFocus: o[6] ||= (e) => r("closeAutoFocus", e)
		}, {
			default: L(() => [Y(I(Om), Hi({
				id: I(i).contentId,
				ref: I(a),
				as: e.as,
				"as-child": e.asChild,
				present: I(i).open.value && n.present,
				"disable-outside-pointer-events": e.disableOutsidePointerEvents,
				role: "dialog",
				"aria-describedby": I(i).descriptionId,
				"aria-labelledby": I(i).titleId,
				"data-state": I(Bm)(I(i).open.value),
				"data-nested-dialog-open": I(i).nestedOpenDialogCount.value > 0 ? "" : void 0,
				style: { "--nested-dialogs": I(i).nestedOpenDialogCount.value }
			}, t.$attrs, {
				onDismiss: o[0] ||= (e) => I(i).onOpenChange(!1),
				onEscapeKeyDown: o[1] ||= (e) => r("escapeKeyDown", e),
				onFocusOutside: o[2] ||= (e) => r("focusOutside", e),
				onInteractOutside: o[3] ||= (e) => r("interactOutside", e),
				onPointerDownOutside: o[4] ||= (e) => r("pointerDownOutside", e)
			}), {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}, 16, [
				"id",
				"as",
				"as-child",
				"present",
				"disable-outside-pointer-events",
				"aria-describedby",
				"aria-labelledby",
				"data-state",
				"data-nested-dialog-open",
				"style"
			])]),
			_: 3
		}, 8, ["trapped", "present"]));
	}
});
Fd(), Yd(), of(), Lf(), vm(), Z();
var Ym = /* @__PURE__ */ z({
	__name: "DialogContentModal",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		trapFocus: {
			type: Boolean,
			required: !1
		},
		disableOutsidePointerEvents: {
			type: Boolean,
			required: !1,
			default: !0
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
			required: !0
		}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Gp(), a = Ad(!1);
		R([
			() => n.present,
			i.overlayPresent,
			i.open
		], ([e, t, n]) => {
			e ? t ? a.value = !0 : n && (a.value = !1) : a.value = !1;
		}, {
			immediate: !0,
			flush: "post"
		});
		let o = Jd(r), { forwardRef: s, currentElement: c } = af();
		If(X(() => i.open.value && n.present ? c.value : void 0));
		let l = X(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && !em(i.contentElement.value ?? null) && qm(i)?.focus();
		}), (t, r) => (H(), W(Jm, Hi({
			...l.value,
			...I(o)
		}, {
			ref: I(s),
			present: e.present,
			"trap-focus": I(i).open.value,
			"disable-outside-pointer-events": n.disableOutsidePointerEvents,
			onCloseAutoFocus: r[0] ||= (e) => {
				e.defaultPrevented || (e.preventDefault(), I(em)(e.target) || I(qm)(I(i))?.focus());
			},
			onPointerDownOutside: r[1] ||= (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			},
			onFocusOutside: r[2] ||= (e) => {
				e.preventDefault();
			}
		}), {
			default: L(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, [
			"present",
			"trap-focus",
			"disable-outside-pointer-events"
		]));
	}
});
Yd(), of(), vm(), Z();
var Xm = /* @__PURE__ */ z({
	__name: "DialogContentNonModal",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		trapFocus: {
			type: Boolean,
			required: !1
		},
		disableOutsidePointerEvents: {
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
			required: !1
		},
		present: {
			type: Boolean,
			required: !0
		}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(e, { emit: t }) {
		let n = e, r = Jd(t);
		af();
		let i = Gp(), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), s = X(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && (!a.value && !em(i.contentElement.value ?? null) && qm(i)?.focus(), a.value = !1, o.value = !1);
		}), (t, n) => (H(), W(Jm, Hi({
			...s.value,
			...I(r)
		}, {
			present: e.present,
			"trap-focus": !1,
			"disable-outside-pointer-events": !1,
			onCloseAutoFocus: n[0] ||= (e) => {
				e.defaultPrevented || (!a.value && !I(em)(e.target) && I(qm)(I(i))?.focus(), e.preventDefault()), a.value = !1, o.value = !1;
			},
			onInteractOutside: n[1] ||= (e) => {
				e.defaultPrevented || (a.value = !0, e.detail.originalEvent.type === "pointerdown" && (o.value = !0));
				let t = e.target;
				[I(i).triggerElement.value, I(Km)(I(i))].some((e) => e?.contains(t)) && e.preventDefault(), e.detail.originalEvent.type === "focusin" && o.value && e.preventDefault();
			}
		}), {
			default: L(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, ["present"]));
	}
});
Yd(), of(), Z();
var Zm = /* @__PURE__ */ z({
	__name: "DialogContent",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		disableOutsidePointerEvents: {
			type: Boolean,
			required: !1,
			default: void 0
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
		}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Gp(), a = Jd(r), { forwardRef: o } = af(), s = X(() => n.forceMount || !i.unmountOnHide.value), c = X(() => !n.forceMount && !i.unmountOnHide.value), l = X(() => c.value ? "kept" : null), u = X(() => i.modal.value ? Ym : Xm);
		return (e, t) => (H(), W(I(bp), {
			present: I(i).open.value,
			"force-mount": s.value
		}, {
			default: L(({ present: t }) => [qn((H(), W(jr(u.value), Hi({
				ref: I(o),
				present: !s.value || t
			}, {
				...n,
				...I(a),
				...e.$attrs
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, ["present"])), [[
				I($p),
				!c.value || t,
				l.value
			]])]),
			_: 3
		}, 8, ["present", "force-mount"]));
	}
});
Fd(), of(), Np(), Z();
var Qm = /* @__PURE__ */ z({
	__name: "DialogOverlayImpl",
	props: {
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
		}
	},
	setup(e) {
		let t = e, n = Gp(), r = Ad(t.present);
		return R(() => t.present, (e) => r.value = e), R(() => t.present || n.open.value, (e) => n.overlayPresent.value = e, { immediate: !0 }), Ha(() => n.overlayPresent.value = !1), af(), (t, r) => (H(), W(I(Mp), {
			as: e.as,
			"as-child": e.asChild,
			"data-state": I(n).open.value ? "open" : "closed",
			style: { "pointer-events": "auto" },
			onPointerdown: r[0] ||= Sc(() => {}, [
				"left",
				"self",
				"prevent"
			])
		}, {
			default: L(() => [V(t.$slots, "default")]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state"
		]));
	}
});
of(), Z();
var $m = /* @__PURE__ */ z({
	__name: "DialogOverlay",
	props: {
		forceMount: {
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
			required: !1
		}
	},
	setup(e) {
		let t = e, n = Gp(), { forwardRef: r } = af(), i = X(() => t.forceMount || !n.unmountOnHide.value);
		return (t, a) => I(n)?.modal.value ? (H(), W(I(bp), {
			key: 0,
			present: I(n).open.value,
			"force-mount": i.value
		}, {
			default: L(({ present: a }) => [qn(Y(Qm, Hi(t.$attrs, {
				ref: I(r),
				as: e.as,
				"as-child": e.asChild,
				present: !i.value || a
			}), {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}, 16, [
				"as",
				"as-child",
				"present"
			]), [[Zs, e.forceMount || I(n).unmountOnHide.value || a]])]),
			_: 3
		}, 8, ["present", "force-mount"])) : q("v-if", !0);
	}
});
Td(), Tf(), Z(), Uu();
var eh = /* @__PURE__ */ z({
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
		let t = e, n = Cd({}), r = X(() => t.to ?? n.teleportTo?.value ?? "body"), i = Eu();
		return xf("portal", t, t), (t, n) => I(i) || e.forceMount ? (H(), W(Ea, {
			key: 0,
			to: r.value,
			disabled: e.disabled,
			defer: e.defer
		}, [V(t.$slots, "default")], 8, [
			"to",
			"disabled",
			"defer"
		])) : q("v-if", !0);
	}
});
// node_modules/reka-ui/dist/Dialog/DialogPortal.js
Z();
var th = /* @__PURE__ */ z({
	__name: "DialogPortal",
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
		return (e, n) => (H(), W(I(eh), s(Ii(t)), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
of(), $f(), Np(), Z();
var nh = /* @__PURE__ */ z({
	__name: "DialogTitle",
	props: {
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
			default: "h2"
		}
	},
	setup(e) {
		let t = e, n = Gp();
		return Zf(n, "titleId"), af(), (e, r) => (H(), W(I(Mp), Hi(t, { id: I(n).titleId }), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
of(), zf(), fp(), Np(), Z();
var rh = /* @__PURE__ */ z({
	__name: "DialogTrigger",
	props: {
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
		let t = e, n = Gp(), { forwardRef: r, currentElement: i } = af();
		n.contentId ||= Rf(void 0, "reka-dialog-content");
		let a = up(n);
		za(() => {
			n.triggerElement.value = i.value;
		});
		function o(e) {
			n.open.value || Wm(n, e.currentTarget), n.onOpenToggle();
		}
		return (i, s) => (H(), W(I(Mp), Hi(t, {
			ref: I(r),
			type: e.as === "button" ? "button" : void 0,
			"aria-haspopup": "dialog",
			"aria-expanded": I(n).open.value || !1,
			"aria-controls": I(n).open.value ? I(a) : void 0,
			"data-state": I(n).open.value ? "open" : "closed",
			onClick: o
		}), {
			default: L(() => [V(i.$slots, "default")]),
			_: 3
		}, 16, [
			"type",
			"aria-expanded",
			"aria-controls",
			"data-state"
		]));
	}
});
// node_modules/reka-ui/dist/Collection/collectionOrder.js
Z();
var ih = "data-reka-collection-item", ah = `[${ih}]`, oh = "data-disabled";
function sh(e) {
	return e.getAttribute(oh) !== "";
}
function ch(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n.nodeType === 1 && (n.hasAttribute("data-reka-collection-item") || n.querySelector(ah))) return !0;
	}
	return !1;
}
function lh(e) {
	for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
	return !1;
}
var uh, dh = !1;
function fh(e) {
	let t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
	if (t !== uh && (uh = t, dh = !1, t)) try {
		let n = e.ownerDocument, r = n.createElement("div"), i = new t(() => {});
		i.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
		let a = i.takeRecords();
		i.disconnect(), dh = a.length === 1 && a[0].addedNodes.length === 1;
	} catch {
		dh = !1;
	}
	return dh ? t : void 0;
}
function ph(e, t) {
	let n = null, r = [], i = null, a = !1, o = null, s, c = null;
	function l() {
		n = null, i = null, r = [];
	}
	function u() {
		if (l(), c) {
			try {
				o.disconnect();
			} catch {}
			c = null;
		}
	}
	function d(e) {
		for (let t = 0; t < e.length; t++) {
			let n = e[t];
			if (n.type === "attributes") {
				if (n.attributeName === oh) {
					i = null;
					continue;
				}
			} else if (!ch(n.addedNodes) && !lh(n.removedNodes)) continue;
			l();
			return;
		}
	}
	function f(t) {
		let o = /* @__PURE__ */ bt(e.value), s = t.querySelectorAll(ah), c = [];
		for (let e = 0; e < s.length; e++) o.has(s[e]) && c.push(s[e]);
		if (a = c.length === o.size, a) r = c;
		else {
			let e = new Set(c);
			r = [];
			for (let t of o.keys()) e.has(t) || r.push(t);
			for (let e = 0; e < c.length; e++) r.push(c[e]);
		}
		n = r.map((e) => /*#__PURE__*/ dt(o.get(e))), i = null;
	}
	function p() {
		let e = [];
		for (let t = 0; t < r.length; t++) sh(r[t]) && e.push(n[t]);
		return e;
	}
	function m(r = !1) {
		let m = t.value;
		if (!m) return c && u(), [];
		let h = e.value.size, g = fh(m);
		if (!g) {
			c && u(), f(m);
			let e = r ? n : p();
			return l(), e;
		}
		if (c !== m || s !== g) u(), s !== g && (o = new g(d), s = g), o.observe(m, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [ih, oh]
		}), c = m;
		else {
			let e = o.takeRecords();
			e.length && d(e);
		}
		return n && n.length === h || f(m), r ? n.slice() : a ? (i ??= p()).slice() : p();
	}
	return {
		getItems: m,
		invalidate: l,
		reset: u
	};
}
Cp(), Z();
function mh() {
	let e = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ F(), n = ph(e, t), r = (n, r = !1) => {
		if (!t.value) return;
		let i = e.value.get(n);
		return i && (r || i.ref.dataset.disabled !== "") ? i : void 0;
	}, i = /*#__PURE__*/ z({
		name: "CollectionSlot",
		inheritAttrs: !1,
		setup(e, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = Pp();
			return R(o, () => {
				t.value = o.value, n.reset();
			}), Ha(() => {
				t.value === o.value && (t.value = void 0, n.reset());
			}), () => ta(Sp, {
				ref: a,
				...i
			}, r);
		}
	});
	function a(t, r) {
		let i;
		function a() {
			i &&= (e.value.delete(i), n.invalidate(), void 0);
		}
		function o() {
			let o = t.value ?? void 0;
			o !== i && (a(), o && (i = xt(o), e.value.set(i, {
				ref: o,
				get value() {
					return r();
				}
			}), n.invalidate()));
		}
		za(o), Va(o), Ha(a);
	}
	let o = /*#__PURE__*/ z({
		name: "CollectionItem",
		inheritAttrs: !1,
		props: { value: { validator: () => !0 } },
		setup(t, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = Pp();
			return Qn((r) => {
				if (o.value) {
					let i = xt(o.value);
					e.value.set(i, {
						ref: o.value,
						value: t.value
					}), n.invalidate(), r(() => {
						e.value.delete(i), n.invalidate();
					});
				}
			}), () => ta(Sp, {
				...i,
				[ih]: "",
				ref: a
			}, r);
		}
	}), s = X(() => Array.from(e.value.values())), c = X(() => e.value.size);
	return {
		collectionRef: t,
		itemMap: e,
		order: n,
		registerItem: a,
		api: {
			getItems: n.getItems,
			getItem: r,
			reactiveItems: s,
			itemMapSize: c,
			CollectionSlot: i,
			CollectionItem: o
		}
	};
}
function hh(e) {
	return Xn(`${e}CollectionProvider`) ?? mh();
}
function gh(e, t = () => void 0, n = {}) {
	hh(n.key ?? "").registerItem(e, t);
}
function _h(e = {}) {
	let { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`, i;
	if (n) {
		i = mh(), Yn(r, i);
		let { order: e } = i;
		Ne(e.reset);
	} else i = hh(t);
	let { getItems: a, getItem: o, reactiveItems: s, itemMapSize: c, CollectionSlot: l, CollectionItem: u } = i.api;
	return {
		getItems: a,
		getItem: o,
		reactiveItems: s,
		itemMapSize: c,
		CollectionSlot: l,
		CollectionItem: u
	};
}
// node_modules/reka-ui/dist/shared/createKeyedSelector.js
Z();
var vh = /* @__PURE__ */ new Set(), yh = class {
	strong = void 0;
	weak = void 0;
	current = void 0;
	currentRef = void 0;
	activeRef = void 0;
	pending = void 0;
	updating = !1;
	queued = void 0;
	constructor(e, t) {
		this.multiple = e, arguments.length > 1 && this.start(t);
	}
	start(e) {
		this.current = e, this.currentRef = /* @__PURE__ */ Ct(e), this.activeRef = /* @__PURE__ */ Ct(this.isActive(e));
	}
	init() {
		let e = this.pending;
		e && (this.pending = void 0, e());
	}
	isActive(e) {
		return this.multiple ? !!e && e.size > 0 : e != null;
	}
	matches(e, t) {
		return e == null ? !1 : this.multiple ? e.has(t) : e === t;
	}
	cell(e) {
		return typeof e == "object" || typeof e == "function" ? this.weak?.get(e) : this.strong?.get(e);
	}
	get active() {
		return this.init(), this.activeRef.value;
	}
	is(e) {
		if (e == null) return !1;
		this.init();
		let t = this.cell(e);
		return t ? t.ref.value : this.matches(this.currentRef.value, e);
	}
	hold(e) {
		this.init();
		let t = this.cell(e);
		if (t) {
			t.holders++;
			return;
		}
		let n = {
			ref: /* @__PURE__ */ Ct(this.matches(this.current, e)),
			holders: 1
		};
		typeof e == "object" || typeof e == "function" ? (this.weak ??= /* @__PURE__ */ new WeakMap()).set(e, n) : (this.strong ??= /* @__PURE__ */ new Map()).set(e, n);
	}
	release(e) {
		let t = this.cell(e);
		!t || --t.holders > 0 || (typeof e == "object" || typeof e == "function" ? this.weak.delete(e) : this.strong.delete(e));
	}
	flip(e, t) {
		if (e == null) return;
		let n = this.cell(e);
		n && (n.ref.value = t);
	}
	update(e) {
		if (this.queued = { next: e }, !this.updating) {
			this.updating = !0;
			try {
				let e;
				for (; e = this.queued;) this.queued = void 0, this.apply(e.next);
			} finally {
				this.updating = !1, this.queued = void 0;
			}
		}
	}
	apply(e) {
		let t = this.current;
		if (this.current = e, this.multiple) {
			let n = t ?? vh, r = e ?? vh;
			for (let e of n) r.has(e) || this.flip(e, !1);
			for (let e of r) n.has(e) || this.flip(e, !0);
		} else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
		this.currentRef.value = e, this.activeRef.value = this.isActive(e);
	}
};
function bh(e) {
	return xh(new yh(!1), e);
}
function xh(e, t, n) {
	let r = Me();
	return e.pending = () => {
		let i = !1, a = () => R(t, (t) => {
			i ? (e.update(t), n?.(e.current)) : (i = !0, e.start(t));
		}, {
			flush: "sync",
			immediate: !0
		});
		r ? r.run(a) : a();
	}, e;
}
var Sh = class {
	key = void 0;
	constructor(e) {
		this.selector = e;
	}
	read(e) {
		return this.set(e), this.selector.is(e);
	}
	set(e) {
		let t = this.key;
		e !== t && (e != null && this.selector.hold(e), t != null && this.selector.release(t), this.key = e);
	}
	release() {
		this.set(void 0);
	}
};
function Ch(e, t) {
	let n = new Sh(e);
	return Me() && Ne(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHidden.js
var wh, Th = t((() => {
	Np(), Z(), wh = /* @__PURE__ */ z({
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
			return (t, r) => (H(), W(I(Mp), {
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
				default: L(() => [V(t.$slots, "default")]),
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
Th(), Z();
var Eh = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "VisuallyHiddenInputBubble",
	props: {
		name: {
			type: String,
			required: !0
		},
		value: {
			type: null,
			required: !0
		},
		checked: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		required: {
			type: Boolean,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		feature: {
			type: String,
			required: !1,
			default: "fully-hidden"
		}
	},
	setup(e) {
		let t = e, { primitiveElement: n, currentElement: r } = Pp();
		return R(X(() => t.checked ?? t.value), (e, n) => {
			if (!r.value) return;
			let i = r.value, a = window.HTMLInputElement.prototype, o = t.checked === void 0 ? "value" : "checked", s = Object.getOwnPropertyDescriptor(a, o).set;
			if (s && e !== n) {
				let t = new Event("input", { bubbles: !0 }), n = new Event("change", { bubbles: !0 });
				s.call(i, e ?? ""), i.dispatchEvent(t), i.dispatchEvent(n);
			}
		}, { flush: "post" }), (e, r) => (H(), W(wh, Hi({
			ref_key: "primitiveElement",
			ref: n
		}, {
			...t,
			...e.$attrs
		}, { as: "input" }), null, 16));
	}
});
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHiddenInput.js
Z();
var Dh = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "VisuallyHiddenInput",
	props: {
		name: {
			type: String,
			required: !0
		},
		value: {
			type: null,
			required: !0
		},
		checked: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		required: {
			type: Boolean,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		feature: {
			type: String,
			required: !1,
			default: "fully-hidden"
		}
	},
	setup(e) {
		let t = e, n = X(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = X(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
			name: t.name,
			value: t.value
		}] : typeof t.value == "object" && Array.isArray(t.value) ? t.value.flatMap((e, n) => typeof e == "object" && e ? Object.entries(e).map(([e, r]) => ({
			name: `${t.name}[${n}][${e}]`,
			value: r
		})) : {
			name: `${t.name}[${n}]`,
			value: e
		}) : t.value !== null && typeof t.value == "object" && !Array.isArray(t.value) ? Object.entries(t.value).map(([e, n]) => ({
			name: `${t.name}[${e}]`,
			value: n
		})) : []);
		return (i, a) => (H(), U(J, null, [q(" We render single input if it's required "), n.value ? (H(), W(Eh, Hi({ key: e.name }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"])) : (H(!0), U(J, { key: 1 }, B(r.value, (e) => (H(), W(Eh, Hi({ key: e.name }, { ref_for: !0 }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"]))), 128))], 2112));
	}
});
// node_modules/reka-ui/dist/Listbox/utils.js
Zu();
function Oh(e) {
	return e?.querySelector("[data-state=checked]");
}
function kh(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => Ah(e, t, n)) : Ah(e, t, n);
}
function Ah(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Ku(e, t);
}
Z(), Zu(), Cu();
var jh = /* @__PURE__ */ new Set([
	"[object Object]",
	"[object Array]",
	"[object Map]",
	"[object Set]"
]);
function Mh(e, t, n) {
	if (typeof e != "object" || !e || t.has(e)) return !0;
	let r = Object.prototype.toString.call(e);
	if (!jh.has(r) || n && !/* @__PURE__ */ gt(e)) return !1;
	if (t.add(e), r === "[object Map]") {
		for (let [r, i] of e) if (!Mh(r, t, n) || !Mh(i, t, n)) return !1;
		return !0;
	}
	let i = r === "[object Object]" ? Object.values(e) : e;
	for (let e of i) if (!Mh(e, t, n)) return !1;
	return !0;
}
function Nh(e, t, n) {
	if (e === void 0) return null;
	if (typeof t != "function") {
		if (typeof t == "string") {
			if (typeof e == "string") return n ? `s:${e}` : void 0;
			if (n && typeof e == "object" && e && !/* @__PURE__ */ gt(e)) return;
			let r = e?.[t];
			switch (typeof r) {
				case "undefined": return "k:u";
				case "string": return `k:s:${r}`;
				case "boolean": return `k:b:${r}`;
				case "bigint": return `k:i:${r}`;
				case "number": return Number.isNaN(r) ? void 0 : `k:d:${r}`;
				default: return r === null ? "k:n" : void 0;
			}
		}
		if (typeof e == "string") return `s:${e}`;
		try {
			return Mh(e, /* @__PURE__ */ new Set(), n) ? `h:${Wu(e)}` : void 0;
		} catch {
			return;
		}
	}
}
var Ph = class {
	selector = void 0;
	keyed = void 0;
	constructor(e, t) {
		if (this.model = e, this.by = t, typeof t == "function" || !_u) return;
		let n = this.selector = new yh(!0);
		xh(n, () => this.modelKeys(), (e) => {
			this.keyed.value = e !== null;
		});
		let r = n.pending;
		n.pending = () => {
			r(), this.keyed = /* @__PURE__ */ Ct(n.current !== null);
		};
	}
	modelKeys() {
		let e = this.model(), t = /* @__PURE__ */ new Set();
		for (let n of Array.isArray(e) ? e : [e]) {
			let e = Nh(n, this.by, !0);
			if (e === void 0) return null;
			e !== null && t.add(e);
		}
		return t;
	}
	createHold() {
		return this.selector && new Sh(this.selector);
	}
	isSelected(e, t) {
		let n = this.selector;
		if (!n) return kh(this.model(), e, this.by);
		if (n.init(), !this.keyed.value) return t?.release(), kh(this.model(), e, this.by);
		if (t?.key == null && !n.active) return !1;
		let r = Nh(e, this.by, !1);
		return r === null ? (t?.release(), !1) : r === void 0 ? (t?.release(), kh(this.model(), e, this.by)) : t ? t.read(r) : n.is(r);
	}
};
// node_modules/reka-ui/dist/RovingFocus/utils.js
md();
var Fh = "rovingFocusGroup.onEntryFocus", Ih = {
	bubbles: !1,
	cancelable: !0
}, Lh = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function Rh(e, t) {
	return t === "rtl" ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function zh(e, t, n) {
	let r = Rh(e.key, n);
	if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r))) return Lh[r];
}
function Bh(e, t = !1) {
	let n = pd();
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), pd() !== n)) return;
}
function Vh(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
$u(), sd(), md(), qd(), tf(), Tf(), Vf(), _p(), Np(), Z(), Uu(), Cu();
var [Hh, Uh] = /*#__PURE__*/ ad("ListboxRoot"), [Wh, Gh] = /*#__PURE__*/ ad("ListboxHighlightScroll"), Kh = /* @__PURE__ */ z({
	__name: "ListboxRoot",
	props: {
		modelValue: {
			type: null,
			required: !1
		},
		defaultValue: {
			type: null,
			required: !1
		},
		multiple: {
			type: Boolean,
			required: !1
		},
		max: {
			type: Number,
			required: !1,
			default: 0
		},
		orientation: {
			type: String,
			required: !1,
			default: "vertical"
		},
		dir: {
			type: String,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		selectionBehavior: {
			type: String,
			required: !1,
			default: "toggle"
		},
		highlightOnHover: {
			type: Boolean,
			required: !1
		},
		loop: {
			type: Boolean,
			required: !1
		},
		by: {
			type: [String, Function],
			required: !1
		},
		keepFocusOnValueChange: {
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
			required: !1
		},
		name: {
			type: String,
			required: !1
		},
		required: {
			type: Boolean,
			required: !1
		}
	},
	emits: [
		"update:modelValue",
		"highlight",
		"entryFocus",
		"leave",
		"invalid"
	],
	setup(e, { expose: t, emit: n }) {
		let r = e, i = n, { multiple: a, max: o, highlightOnHover: c, loop: l, orientation: u, disabled: d, selectionBehavior: f, dir: p } = /* @__PURE__ */ kt(r), { getItems: m, getItem: h } = _h({ isProvider: !0 }), { handleTypeaheadSearch: g } = mp(), { primitiveElement: _, currentElement: v } = Pp(), y = Bf(), b = Kd(p), x = Wh(null);
		Gh({
			suppressHighlightScroll: /* @__PURE__ */ F(!1),
			onHighlightScrollRequest: () => {}
		});
		let S = ef(v), C = /* @__PURE__ */ F(), w = /* @__PURE__ */ F(!1), T = /* @__PURE__ */ F(!0), E = zu(r, "modelValue", i, {
			defaultValue: r.defaultValue ?? (a.value ? [] : void 0),
			passive: r.modelValue === void 0,
			deep: !0
		}), D = new Ph(() => E.value, r.by), O = Bp({ modelValue: () => E.value });
		function ee(e) {
			return !a.value || !o.value || e.length <= o.value ? !1 : (i("invalid", e[o.value]), !0);
		}
		function k(e) {
			if (r.multiple) {
				let t = Array.isArray(E.value) ? [...E.value] : [], n = t.findIndex((t) => Ah(t, e, r.by));
				if (r.selectionBehavior === "toggle" && n === -1 && ee([...t, e])) return !1;
				w.value = !0, r.selectionBehavior === "toggle" ? (n === -1 ? t.push(e) : t.splice(n, 1), E.value = t) : (E.value = [e], C.value = e);
			} else w.value = !0, r.selectionBehavior === "toggle" && Ah(E.value, e, r.by) ? E.value = void 0 : E.value = e;
			return setTimeout(() => {
				w.value = !1;
			}, 1), !0;
		}
		let A = /* @__PURE__ */ F(null), j = bh(() => A.value), M = /* @__PURE__ */ F(null), te = /* @__PURE__ */ F(!1), N = /* @__PURE__ */ F(!1), ne = 0, re, ie = $l(), ae = $l(), oe = $l();
		function se() {
			return m().map((e) => e.ref);
		}
		function ce(e, t = !0, n) {
			if (!e) return;
			A.value = e;
			let r = x?.suppressHighlightScroll.value ?? !1;
			(n ?? T.value) && (r ? A.value.focus({ preventScroll: !0 }) : A.value.focus()), r ? x?.onHighlightScrollRequest(t ? () => {
				let e = A.value;
				e?.isConnected && e.scrollIntoView({ block: "nearest" });
			} : void 0) : t && A.value.scrollIntoView({ block: "nearest" });
			let a = h(e);
			i("highlight", a);
		}
		function le() {
			ne++, re = void 0;
		}
		function ue(e) {
			if (ne !== e) return;
			let t = re;
			if (!t || t.token !== e) return;
			re = void 0;
			let n = v.value, i = pd(), a = !i || i === document.body || i === document.documentElement, o = !!t.activeElement && t.selectedElement.contains(t.activeElement);
			if (te.value || d.value || !T.value || !n?.isConnected || !a || !o || t.selectedElement.isConnected || A.value && A.value !== t.selectedElement) return;
			let s = m(), c = t.candidates.findIndex((e) => e.ref === t.selectedElement);
			if (c === -1) return;
			M.value !== t.selectedElement && M.value?.isConnected || (M.value = null);
			let l = (e) => {
				let t = s.find((t) => Ah(t.value, e.value, r.by));
				return t?.ref.isConnected ? t : void 0;
			}, u = [...t.candidates.slice(c + 1), ...t.candidates.slice(0, c).reverse()], f;
			for (let e of u) {
				let t = l(e);
				if (t) {
					f = t;
					break;
				}
			}
			f && ce(f.ref);
		}
		function de(e, t) {
			let n = ++ne;
			re = void 0;
			let r = pd(), i = !!r && e.contains(r), a = i && !te.value && !d.value && T.value && e?.isConnected ? m(!0) : [], o = i && a.some((t) => t.ref === e) ? {
				token: n,
				selectedElement: e,
				candidates: a.map((e) => ({
					ref: e.ref,
					value: e.value
				})),
				activeElement: r
			} : void 0;
			if (!t()) {
				ne === n && (re = void 0, ce(e));
				return;
			}
			if (ne !== n) return;
			let s = pd() !== r;
			s || ce(e), o && !s && ne === n && (re = o, Ln(() => ue(n)));
		}
		function fe(e, t = {}) {
			let n = t.focus !== !1 && void 0;
			if (te.value) oe.trigger({
				value: e,
				focus: n
			});
			else {
				let t = m().find((t) => Ah(t.value, e, r.by));
				t && ce(t.ref, !0, n);
			}
		}
		function pe(e) {
			if (A.value && A.value.isConnected) {
				if (e.ctrlKey || e.metaKey || e.altKey) return;
				e.preventDefault(), e.stopPropagation(), N.value || A.value.click();
			}
		}
		function me(e) {
			if (T.value) {
				if (w.value = !0, te.value) ae.trigger(e);
				else {
					let t = e.altKey || e.ctrlKey || e.metaKey;
					if (t && e.key === "a" && a.value) {
						let t = m(), n = t.map((e) => e.value);
						e.preventDefault(), ee(n) || (E.value = [...n]);
						let r = t.at(-1);
						r && ce(r.ref);
					} else if (!t && e.key.length === 1) {
						let t = g(e.key, m());
						t && ce(t);
					}
				}
				setTimeout(() => {
					w.value = !1;
				}, 1);
			}
		}
		function he() {
			N.value = !0;
		}
		function ge() {
			Ln(() => {
				N.value = !1;
			});
		}
		function _e() {
			Ln(() => {
				Se(new KeyboardEvent("keydown", { key: "PageUp" }));
			});
		}
		function ve(e) {
			le();
			let t = A.value;
			t?.isConnected && (M.value = t), A.value = null, i("leave", e);
		}
		async function ye(e) {
			let t = e.relatedTarget || e.target;
			await Ln();
			let n = v.value;
			A.value && n && !n.contains(t) && !n.contains(pd()) && ve(e);
		}
		function be(e) {
			le();
			let t = new CustomEvent("listbox.entryFocus", {
				bubbles: !1,
				cancelable: !0
			});
			if (e.currentTarget?.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
				if (M.value) ce(M.value);
				else {
					let e = se()?.[0];
					ce(e);
				}
			}
		}
		function xe(e) {
			let t = m(!0).map((e) => e.ref), n = e === "next" ? t.at(-1) : t[0];
			if (!n) return !1;
			let r = Number(n.getAttribute("aria-posinset")), i = Number(n.getAttribute("aria-setsize"));
			return e === "next" ? r === i : r === 1;
		}
		function Se(e) {
			let t = zh(e, u.value, b.value);
			if (!t) return;
			let n = se();
			if (A.value) {
				if (t === "last") n.reverse();
				else if (t === "prev" || t === "next") {
					t === "prev" && n.reverse();
					let r = n.indexOf(A.value), i = l.value && r === n.length - 1;
					if (i && te.value) {
						if (xe(t)) {
							let n = t === "next" ? y.HOME : y.END;
							return ae.trigger(new KeyboardEvent("keydown", {
								key: n,
								shiftKey: e.shiftKey
							}));
						}
						n = [];
					} else n = i ? n.slice(0, 1) : n.slice(r + 1);
				}
				Ce(e, n[0]);
			}
			if (n.length) {
				let e = !A.value && t === "prev" ? n.length - 1 : 0;
				ce(n[e]);
			}
			if (te.value) return ae.trigger(e);
		}
		function Ce(e, t) {
			if (!te.value && r.selectionBehavior === "replace" && a.value && Array.isArray(E.value) && (!e.altKey && !e.ctrlKey && !e.metaKey || e.shiftKey) && e.shiftKey) {
				let n = m().filter((e) => e.ref.dataset.disabled !== ""), r = n.find((e) => e.ref === t)?.value;
				if (e.key === y.END ? r = n.at(-1)?.value : e.key === y.HOME && (r = n[0]?.value), !r || !C.value) return;
				let i = Qu(n.map((e) => e.value), C.value, r);
				ee(i) || (E.value = i);
			}
		}
		function we(e, t = !0) {
			return Te(e, t, !1);
		}
		async function Te(e, t, n, r) {
			if (_u && (await Ln(), !r?.())) {
				if (te.value) ie.trigger({
					event: e,
					scroll: t,
					keepFocus: n,
					isStale: r
				});
				else {
					let e = se(), n = e.find((e) => e.dataset.state === "checked"), r = t ? void 0 : !1;
					n ? ce(n, t, r) : e.length && ce(e[0], t, r);
				}
			}
		}
		let Ee = !1, De = 0;
		return R(E, () => {
			if (!w.value) {
				let e = Ee;
				Ee = !0;
				let t = e && !!r.keepFocusOnValueChange && !v.value?.contains(pd()), n = r.keepFocusOnValueChange ? ++De : void 0, i = n === void 0 ? void 0 : () => n !== De;
				Ln(() => {
					i?.() || Te(void 0, e && !t, t, i);
				});
			}
		}, {
			immediate: !0,
			deep: !0
		}), t({
			highlightedElement: A,
			highlightItem: fe,
			highlightFirstItem: _e,
			highlightSelected: we,
			getItems: m
		}), xf("listbox", Uh({
			modelValue: E,
			onValueChange: k,
			onSelection: de,
			multiple: a,
			max: o,
			exceedsMax: ee,
			orientation: u,
			dir: b,
			disabled: d,
			highlightOnHover: c,
			loop: l,
			highlightedElement: A,
			highlight: j,
			selection: D,
			isVirtual: te,
			virtualFocusHook: ie,
			virtualKeydownHook: ae,
			virtualHighlightHook: oe,
			by: r.by,
			firstValue: C,
			selectionBehavior: f,
			focusable: T,
			onLeave: ve,
			onEnter: be,
			changeHighlight: ce,
			onKeydownEnter: pe,
			onKeydownNavigation: Se,
			onKeydownTypeAhead: me,
			onCompositionStart: he,
			onCompositionEnd: ge,
			highlightFirstItem: _e
		}), r, v), (t, n) => (H(), W(I(Mp), {
			ref_key: "primitiveElement",
			ref: _,
			as: e.as,
			"as-child": e.asChild,
			dir: I(b),
			"data-disabled": I(d) ? "" : void 0,
			onPointerleave: ve,
			onFocusout: ye
		}, {
			default: L(() => [V(t.$slots, "default", s(Ii(I(O)()))), I(S) && e.name ? (H(), W(I(Dh), {
				key: 0,
				name: e.name,
				value: I(E),
				disabled: I(d),
				required: e.required
			}, null, 8, [
				"name",
				"value",
				"disabled",
				"required"
			])) : q("v-if", !0)]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"dir",
			"data-disabled"
		]));
	}
});
Np(), Z(), Cu();
var qh = /* @__PURE__ */ z({
	__name: "ListboxContent",
	props: {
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
		}
	},
	setup(e) {
		let { CollectionSlot: t } = _h(), n = Hh(), r = uu(!1, 10), i = X(() => n.focusable.value && !n.highlightedElement.value ? "0" : "-1");
		return (a, o) => (H(), W(I(t), null, {
			default: L(() => [Y(I(Mp), {
				role: "listbox",
				as: e.as,
				"as-child": e.asChild,
				tabindex: i.value,
				"aria-orientation": I(n).orientation.value,
				"aria-multiselectable": !!I(n).multiple.value,
				"data-orientation": I(n).orientation.value,
				onMousedown: o[0] ||= Sc((e) => r.value = !0, ["left"]),
				onFocus: o[1] ||= (e) => {
					I(r) || I(n).onEnter(e);
				},
				onKeydown: [
					o[2] ||= wc((e) => {
						(I(n).orientation.value !== "vertical" || e.key !== "ArrowLeft" && e.key !== "ArrowRight") && (I(n).orientation.value !== "horizontal" || e.key !== "ArrowUp" && e.key !== "ArrowDown") && (e.preventDefault(), I(n).focusable.value && I(n).onKeydownNavigation(e));
					}, [
						"down",
						"up",
						"left",
						"right",
						"home",
						"end"
					]),
					wc(I(n).onKeydownEnter, ["enter"]),
					I(n).onKeydownTypeAhead
				]
			}, {
				default: L(() => [V(a.$slots, "default")]),
				_: 3
			}, 8, [
				"as",
				"as-child",
				"tabindex",
				"aria-orientation",
				"aria-multiselectable",
				"data-orientation",
				"onKeydown"
			])]),
			_: 3
		}));
	}
});
Gd(), Np(), Z(), Uu();
var Jh = /* @__PURE__ */ z({
	__name: "ListboxFilter",
	props: {
		modelValue: {
			type: String,
			required: !1
		},
		autoFocus: {
			type: Boolean,
			required: !1
		},
		disabled: {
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
			default: "input"
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = zu(n, "modelValue", t, {
			defaultValue: "",
			passive: n.modelValue === void 0
		}), i = Hh(), { primitiveElement: a, currentElement: o } = Pp(), s = X(() => n.disabled || i.disabled.value || !1), c = /* @__PURE__ */ F();
		er(() => c.value = i.highlightedElement.value?.id), za(() => {
			i.focusable.value = !1, setTimeout(() => {
				n.autoFocus && o.value?.focus();
			}, 1);
		}), Ua(() => {
			i.focusable.value = !0;
		});
		let { isComposing: l, shouldDeferInput: u, handleCompositionStart: d, handleCompositionUpdate: f, handleCompositionEnd: p } = Hd((e) => {
			r.value = e.target.value, i.onCompositionEnd(), i.highlightFirstItem();
		});
		function m() {
			i.onCompositionStart(), d();
		}
		function h(e) {
			u.value || (r.value = e.target.value, i.highlightFirstItem());
		}
		function g(e) {
			l.value || (e.preventDefault(), i.onKeydownNavigation(e));
		}
		function _(e) {
			l.value || i.onKeydownEnter(e);
		}
		return (t, n) => (H(), W(I(Mp), {
			ref_key: "primitiveElement",
			ref: a,
			as: e.as,
			"as-child": e.asChild,
			value: I(r),
			disabled: s.value ? "" : void 0,
			"data-disabled": s.value ? "" : void 0,
			"aria-disabled": s.value ?? void 0,
			"aria-activedescendant": c.value,
			type: "text",
			onKeydown: [wc(g, [
				"down",
				"up",
				"home",
				"end"
			]), wc(_, ["enter"])],
			onInput: h,
			onCompositionstart: m,
			onCompositionupdate: I(f),
			onCompositionend: I(p)
		}, {
			default: L(() => [V(t.$slots, "default", { modelValue: I(r) })]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"value",
			"disabled",
			"data-disabled",
			"aria-disabled",
			"aria-activedescendant",
			"onCompositionupdate",
			"onCompositionend"
		]));
	}
});
sd(), gd(), of(), Tf(), zf(), Np(), Z();
var Yh = "listbox.select", [Xh, Zh] = /*#__PURE__*/ ad("ListboxItem"), Qh = /* @__PURE__ */ z({
	__name: "ListboxItem",
	props: {
		value: {
			type: null,
			required: !0
		},
		disabled: {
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
			default: "div"
		}
	},
	emits: ["select"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Rf(void 0, "reka-listbox-item"), { CollectionItem: a } = _h(), { forwardRef: o, currentElement: s } = af(), c = Hh();
		Sf(c, n, s);
		let l = X(c.highlight ? Ch(c.highlight, () => s.value) : () => s.value != null && s.value === c.highlightedElement.value), u = c.selection, d = u?.createHold();
		d && Ne(() => d.release());
		let f = X(() => u ? u.isSelected(n.value, d) : kh(c.modelValue.value, n.value, c.by)), p = X(() => c.disabled.value || n.disabled);
		Ha(() => {
			!c.isVirtual.value && c.highlightedElement.value === s.value && (c.highlightedElement.value = null);
		});
		async function m(e) {
			r("select", e), e?.defaultPrevented || !p.value && e && c.onSelection(s.value, () => c.onValueChange(n.value));
		}
		function h(e) {
			hd(Yh, m, {
				originalEvent: e,
				value: n.value
			});
		}
		return Zh({ isSelected: f }), (t, n) => (H(), W(I(a), { value: e.value }, {
			default: L(() => [na([
				l.value,
				f.value,
				p.value,
				I(c).focusable.value,
				...Object.entries(t.$attrs).flat()
			], () => Y(I(Mp), Hi({ id: I(i) }, t.$attrs, {
				ref: I(o),
				role: "option",
				tabindex: I(c).focusable.value ? l.value ? "0" : "-1" : -1,
				"aria-selected": f.value,
				"aria-disabled": p.value || void 0,
				as: e.as,
				"as-child": e.asChild,
				disabled: p.value ? "" : void 0,
				"data-disabled": p.value ? "" : void 0,
				"data-highlighted": l.value ? "" : void 0,
				"data-state": f.value ? "checked" : "unchecked",
				onClick: h,
				onKeydown: wc(Sc(h, ["prevent"]), ["space"]),
				onPointermove: n[0] ||= () => {
					I(c).highlightedElement.value !== I(s) && I(c).highlightOnHover.value && I(c).changeHighlight(I(s), !1, !1);
				}
			}), {
				default: L(() => [V(t.$slots, "default", { selected: f.value })]),
				_: 3
			}, 16, [
				"id",
				"tabindex",
				"aria-selected",
				"aria-disabled",
				"as",
				"as-child",
				"disabled",
				"data-disabled",
				"data-highlighted",
				"data-state",
				"onKeydown"
			]), n, 1)]),
			_: 3
		}, 8, ["value"]));
	}
});
// node_modules/@tanstack/virtual-core/dist/esm/lazy-measurements.js
function $h(e) {
	return typeof e == "object" ? e.key : e;
}
function eg(e, t, n) {
	let r = e.length;
	return new Proxy(e, { get(e, i, a) {
		if (typeof i == "string") {
			let a = i.charCodeAt(0);
			if (a >= 48 && a <= 57) {
				let a = +i;
				if (Number.isInteger(a) && a >= 0 && a < r) {
					let r = e[a];
					if (typeof r != "object") {
						let i = t[a * 2];
						r = e[a] = {
							index: a,
							key: r,
							start: i,
							size: t[a * 2 + 1],
							end: i + t[a * 2 + 1],
							lane: 0
						}, n.push(a);
					}
					return r;
				}
			}
			if (i === "length") return r;
		}
		return Reflect.get(e, i, a);
	} });
}
// node_modules/@tanstack/virtual-core/dist/esm/utils.js
function tg(e, t, n) {
	let r = n.initialDeps ?? [], i, a = !0;
	function o() {
		let o = e();
		return (o.length !== r.length || o.some((e, t) => r[t] !== e)) && (r = o, i = t(...o), n?.onChange && !(a && n.skipInitialOnChange) && n.onChange(i), a = !1), i;
	}
	return o.updateDeps = (e) => {
		r = e;
	}, o;
}
function ng(e, t) {
	if (e === void 0) throw Error(`Unexpected undefined${t ? `: ${t}` : ""}`);
	return e;
}
var rg = (e, t) => Math.abs(e - t) < 1.01, ig = (e, t, n) => {
	let r;
	return Object.assign(function(...i) {
		e.clearTimeout(r), r = e.setTimeout(() => t.apply(this, i), n);
	}, { cancel: () => {
		e.clearTimeout(r);
	} });
};
// node_modules/@tanstack/virtual-core/dist/esm/scroll-classifier.js
function ag({ offset: e, isScrolling: t, elementMax: n, holdOffset: r, scrollOffset: i, pendingWrite: a, clampedMaxAtWrite: o, ownWriteAt: s }) {
	return t && a === null && e === i ? "spurious" : a !== null && Math.abs(e - a.target) < 1.5 ? "readBack" : a !== null && !a.smooth && n !== null && a.target > n + r + .5 && Math.abs(e - (n + r)) < 1.5 || a !== null && !a.smooth && a.lowMaxes?.some((t) => Math.abs(e - t) < 1.5) ? "clampedReadBack" : o !== null && Math.abs(e - o) < 1.5 ? "clampedEcho" : !t && s !== null && Math.abs(e - s) < 1.5 ? "restEcho" : "external";
}
var og = (e) => e === "smooth" || e === "smoothFinishing";
function sg({ kind: e, offset: t, command: n, target: r, prevOffset: i, maxOffset: a }) {
	let o, s = () => o ??= r();
	return e !== "spurious" && e !== "readBack" && e !== "clampedReadBack" && n?.index != null && n.phase !== "queued" && !og(n.phase) && !rg(t, n.lastTargetOffset) && !rg(t, s()) && !(i > t && !rg(i, t) && rg(t, a())) && (e !== "restEcho" || s() === n.lastTargetOffset) && e !== "clampedEcho";
}
var cg = 40;
function lg(e) {
	let t = e[e.length - 1];
	if (t === void 0) return !1;
	let n = e.length - 2;
	for (; n >= 0 && t.t - e[n].t < cg;) n--;
	if (n < 0) return !1;
	let r = e[n], i = n - 1;
	for (; i >= 0 && r.t - e[i].t < cg;) i--;
	if (i < 0) return !1;
	let a = e[i], o = (t.offset - r.offset) / (t.t - r.t), s = (r.offset - a.offset) / (r.t - a.t);
	return o * s >= 0 && Math.abs(o) >= 2 * Math.abs(s) && Math.abs(o) - Math.abs(s) >= .8;
}
function ug(e) {
	let t = e[e.length - 1];
	if (t === void 0) return !1;
	let n = e.length - 2;
	for (; n >= 0 && t.t - e[n].t < cg;) n--;
	if (n < 0) return !1;
	let r = e[n];
	return Math.abs(t.offset - r.offset) / (t.t - r.t) >= .05;
}
// node_modules/@tanstack/virtual-core/dist/esm/ios-gesture.js
var dg, fg = () => {
	if (dg !== void 0) return dg;
	if (typeof navigator > "u") return dg = !1;
	if (/iP(hone|od|ad)/.test(navigator.userAgent)) return dg = !0;
	let e = navigator.maxTouchPoints;
	return dg = navigator.platform === "MacIntel" && e !== void 0 && e > 0;
}, pg, mg = () => pg === void 0 ? pg = fg() && typeof CSS < "u" && typeof CSS.supports == "function" && CSS.supports("overflow-anchor: auto") : pg, hg = () => !fg() || mg(), gg, _g = () => {
	if (gg !== void 0) return gg;
	if (typeof navigator > "u") return gg = !1;
	let e = navigator.userAgent;
	return gg = /AppleWebKit/.test(e) && !/Chrome|Chromium|Android|jsdom|HappyDOM/.test(e);
}, vg = {
	capture: !0,
	passive: !0
}, yg = class {
	constructor(e) {
		this.host = e, this._touch = null, this.inMotion = () => this._touch !== null && this._touch.phase !== "lateFling", this.dragging = () => this._touch?.phase === "down" && this._touch.moved, this.tail = () => this._touch?.phase === "tail" ? this._touch.moved ? "fling" : "tap" : null, this.onScroll = ({ isScrolling: e, ownReadBack: t, moved: n, external: r }) => (e && this._touch?.phase === "tail" ? this._openTail(this._touch.moved || !t, !1) : this._touch?.phase === "lateFling" && (this.host.now() > this._touch.until ? this._touch = null : r && e && n && this._openTail(!0, !1)), !t && e && n && this._touch?.phase === "down" ? (this._touch.moved = !0, !0) : !1), this.touchStart = () => {
			this.end(), this._touch = {
				phase: "down",
				moved: !1
			};
		}, this.touchEnd = () => {
			let e = this._touch?.phase === "down" && this._touch.moved;
			this.end(), this._openTail(e, e);
		}, this.end = () => {
			let e = this.host.getWindow();
			this._touch?.phase === "tail" && e != null && e.clearTimeout(this._touch.timerId), this._touch = null;
		}, this.listen = (e) => {
			let t = () => this.touchStart(), n = () => this.touchEnd();
			return e.addEventListener("touchstart", t, vg), e.addEventListener("touchend", n, vg), e.addEventListener("touchcancel", n, vg), () => {
				e.removeEventListener("touchstart", t, vg), e.removeEventListener("touchend", n, vg), e.removeEventListener("touchcancel", n, vg), this.end();
			};
		}, this._openTail = (e, t) => {
			let n = this.host.getWindow();
			if (n == null) return;
			this.end();
			let r = {
				phase: "tail",
				moved: e,
				awaitingFling: t,
				timerId: n.setTimeout(() => {
					this.host.tailStillMoving() ? this._openTail(r.moved, r.awaitingFling) : (this._touch = r.awaitingFling ? {
						phase: "lateFling",
						until: this.host.now() + 1e3
					} : null, this.host.onTailClosed());
				}, 150)
			};
			this._touch = r;
		};
	}
	get touch() {
		return this._touch;
	}
}, bg = (e) => {
	let { clientWidth: t, clientHeight: n } = e;
	return {
		width: t,
		height: n
	};
}, xg = (e) => {
	let t = /* @__PURE__ */ new Set();
	return {
		schedule: (n) => {
			let r = e.requestAnimationFrame(() => {
				t.delete(r), n();
			});
			t.add(r);
		},
		cancel: () => {
			t.forEach((t) => e.cancelAnimationFrame(t)), t.clear();
		}
	};
}, Sg = (e) => e, Cg = (e) => {
	let t = e.overscan * Math.max(e.lanes ?? 1, 1), n = Math.max(e.startIndex - t, 0), r = Math.min(e.endIndex + t, e.count - 1) - n + 1, i = Array(r);
	for (let e = 0; e < r; e++) i[e] = n + e;
	return i;
}, wg = (e, t) => {
	let n = e.scrollElement;
	if (!n) return;
	let r = e.targetWindow;
	if (!r) return;
	let i = (e) => {
		let { width: n, height: r } = e;
		t({
			width: Math.round(n),
			height: Math.round(r)
		});
	};
	if (i(bg(n)), !r.ResizeObserver) return () => {};
	let a = xg(r), o = new r.ResizeObserver(() => {
		let t = () => {
			i(bg(n));
		};
		e.options.useAnimationFrameWithResizeObserver ? a.schedule(t) : t();
	});
	return o.observe(n, { box: "content-box" }), () => {
		o.unobserve(n), a.cancel();
	};
}, Tg = { passive: !0 }, Eg = typeof window > "u" || "onscrollend" in window, Dg = (e, t, n) => {
	let r = e.scrollElement;
	if (!r) return;
	let i = e.targetWindow;
	if (!i) return;
	let a = e.options.useScrollendEvent && Eg, o = 0, s = a ? null : ig(i, () => t(n(r), !1), e.options.isScrollingResetDelay), c = (e) => () => {
		o = n(r), s?.(), t(o, e);
	}, l = c(!0), u = c(!1);
	return r.addEventListener("scroll", l, Tg), a && r.addEventListener("scrollend", u, Tg), () => {
		r.removeEventListener("scroll", l), a && r.removeEventListener("scrollend", u), s?.cancel();
	};
}, Og = (e, t) => Dg(e, t, (t) => {
	let { horizontal: n, isRtl: r } = e.options;
	return n ? t.scrollLeft * (r && -1 || 1) : t.scrollTop;
}), kg = (e, t, n) => {
	if (n.options.useCachedMeasurements) {
		let t = n.indexFromElement(e), r = n.options.getItemKey(t);
		return n.itemSizeCache.get(r) ?? n.options.estimateSize(t);
	}
	if (t?.borderBoxSize) {
		let e = t.borderBoxSize[0];
		if (e) return Math.round(e[n.options.horizontal ? "inlineSize" : "blockSize"]);
	}
	if (!t) {
		let t = n.indexFromElement(e), r = n.options.getItemKey(t), i = n.itemSizeCache.get(r);
		if (i !== void 0) return i;
	}
	return e[n.options.horizontal ? "offsetWidth" : "offsetHeight"];
}, Ag = (e, { adjustments: t = 0, behavior: n }, r) => {
	var i;
	let { scrollElement: a, options: o } = r, s = e + t, c = o.horizontal && o.isRtl;
	(i = a?.scrollTo) == null || i.call(a, {
		[o.horizontal ? "left" : "top"]: c ? -s : s,
		behavior: n
	});
}, jg = (e, t) => e === "smooth" ? t ? "smoothLanded" : "smooth" : "instant", Mg = (e) => e?.phase === "smooth" || e?.phase === "smoothLanded";
function Ng(e, t, n, r) {
	if (t === 0) return !1;
	let i = r(0), a = /* @__PURE__ */ new Set(), o = 0;
	for (; o < e;) {
		let e = n(o);
		if (e === i) break;
		a.add(e), o++;
	}
	let s = e - o;
	if (s === 0 || s >= t) return !1;
	for (let e = 0; e < s; e++) if (r(e) !== n(o + e)) return !1;
	for (let e = s; e < t; e++) if (a.has(r(e))) return !1;
	return !0;
}
var Pg = class {
	constructor(e) {
		this.unsubs = [], this._ownInitialOffset = !1, this._detachedFrom = null, this._lastSeenOffset = null, this.scrollElement = null, this.targetWindow = null, this.isScrolling = !1, this._scrollState = null, this.measurementsCache = [], this._singleLaneMeasurements = null, this.itemSizeCache = /* @__PURE__ */ new Map(), this.elementKeys = /* @__PURE__ */ new WeakMap(), this.itemSizeCacheVersion = 0, this.builtMeasurementOptions = null, this.builtItemSizeCacheVersion = -1, this.pendingResizes = [], this.laneAssignments = /* @__PURE__ */ new Map(), this.laneLastIndex = [], this.pendingMin = null, this.prevLanes = void 0, this.lanesChangedFlag = !1, this.lanesSettling = !1, this.initialMeasurementsCacheApplied = !1, this.pendingScrollAnchor = null, this.scrollRect = null, this.scrollOffset = null, this.scrollDirection = null, this._holdOffset = 0, this._wheelTimer = null, this._edgeFlushFrame = null, this._reportedOverscroll = !1, this._trailing = 0, this._drawnListEnd = Infinity, this._iosGesture = new yg({
			getWindow: () => this.targetWindow,
			now: () => this.now(),
			tailStillMoving: () => {
				let e = this.scrollState;
				if (e?.phase !== "queued" || this.pendingWrite !== null) return !1;
				let t = this._readElementOffset();
				return t === null || this._lastElementOffset === null || Math.abs(t - this._lastElementOffset) < 1 ? !1 : (this._lastElementOffset = t, e.samples = [...e.samples ?? [], {
					t: this.now(),
					offset: t
				}], !0);
			},
			onTailClosed: () => {
				let e = this.scrollState;
				e?.phase === "queued" && ug(e.samples ?? []) && (this.scrollState = null), this._flushHoldIfReady(!0), this._writeAwaitingCommand(), this._retryClampedAdjustment();
			}
		}), this._lastElementOffset = null, this.pendingWrite = null, this._ownWriteAt = null, this._clampedAdjustment = null, this.elementsCache = /* @__PURE__ */ new Map(), this._resizeBatch = null, this._dropQueued = !1, this._remountedNodes = /* @__PURE__ */ new WeakSet(), this._measuringRemount = !1, this.now = () => {
			var e;
			return ((e = this.targetWindow?.performance)?.now)?.call(e) ?? Date.now();
		}, this.observer = /* @__PURE__ */ (() => {
			let e = null, t = null, n = !1, r = !1, i = /* @__PURE__ */ new Set(), a = () => {
				if (e) return e;
				let r = this.targetWindow;
				if (!r || !r.ResizeObserver) return null;
				let i = t = xg(r);
				return e = new r.ResizeObserver((e) => {
					let t = () => {
						let t = { sync: !1 };
						this._resizeBatch = t;
						try {
							e.forEach(o);
						} finally {
							this._resizeBatch = null, t.notify && (this.notify(t.sync), this._noteClampMax(), this._flushHoldIfReady(!0), this._retryClampedAdjustment(), this.measureElement(null));
						}
					};
					if (this.options.useAnimationFrameWithResizeObserver) i.schedule(t);
					else {
						n = !0;
						try {
							t();
						} finally {
							n = !1;
						}
					}
				});
			}, o = (e) => {
				let t = e.target, n = this.indexFromElement(t);
				if (!t.isConnected) {
					this.observer.unobserve(t);
					let e = this.elementKeys.get(t);
					e !== void 0 && this.elementsCache.get(e) === t && this.elementsCache.delete(e);
				} else if (this.isIndexInRange(n) && this.shouldMeasureDuringScroll(n)) {
					this._measuringRemount = this._remountedNodes.delete(t);
					try {
						this.resizeItem(n, this.options.measureElement(t, e, this));
					} finally {
						this._measuringRemount = !1;
					}
				}
			};
			return {
				disconnect: () => {
					var n;
					(n = a()) == null || n.disconnect(), t?.cancel(), i.clear(), r = !1, e = null, t = null;
				},
				observe: (o) => {
					let s = a();
					s && (n ? (i.add(o), r || (r = !0, t?.schedule(() => {
						r = !1, i.forEach((t) => {
							t.isConnected && e?.observe(t, { box: "border-box" });
						}), i.clear();
					}))) : s.observe(o, { box: "border-box" }));
				},
				unobserve: (e) => {
					var t;
					i.delete(e), (t = a()) == null || t.unobserve(e);
				},
				isDelivering: () => n,
				asDelivery: (e) => {
					let t = n;
					n = !0;
					try {
						e();
					} finally {
						n = t;
					}
				}
			};
		})(), this.range = null, this.setOptions = (e) => {
			let t = {
				debug: !1,
				initialOffset: 0,
				overscan: 1,
				paddingStart: 0,
				paddingEnd: 0,
				scrollPaddingStart: 0,
				scrollPaddingEnd: 0,
				horizontal: !1,
				getItemKey: Sg,
				rangeExtractor: Cg,
				onChange: () => {},
				measureElement: kg,
				initialRect: {
					width: 0,
					height: 0
				},
				scrollMargin: 0,
				gap: 0,
				indexAttribute: "data-index",
				initialMeasurementsCache: [],
				lanes: 1,
				anchorTo: "start",
				followOnAppend: !1,
				scrollEndThreshold: 1,
				isScrollingResetDelay: 150,
				enabled: !0,
				isRtl: !1,
				useScrollendEvent: !1,
				useAnimationFrameWithResizeObserver: !1,
				laneAssignmentMode: "estimate",
				useCachedMeasurements: !1
			};
			for (let n in e) {
				let r = e[n];
				r !== void 0 && (t[n] = r);
			}
			this._ownInitialOffset = e.initialOffset !== void 0;
			let n = this.options, r = null, i = null, a = !1;
			if (n !== void 0 && n.enabled && t.enabled && t.anchorTo === "end" && this.scrollElement !== null) {
				let e = n.count, o = t.count, s = n.lanes === 1 && this.canShiftFromPendingResizes(), c = s ? this.measurementsCache : this.getMeasurements(), l = this._singleLaneMeasurements?.items ?? c, u = (e) => $h(l[e]), d = e > 0 ? u(0) : null, f = e > 0 ? u(e - 1) : null, p = o !== e || e > 0 && o > 0 && (t.getItemKey(0) !== d || t.getItemKey(o - 1) !== f), m = t.paddingStart !== n.paddingStart, h = t.getItemKey !== n.getItemKey && t.scrollMargin === n.scrollMargin && this.scrollState === null && this.pendingScrollAnchor === null && this._clampedAdjustment === null;
				if (p || m || h) {
					a = p;
					let l = e > 0 ? s ? this.pendingItemForOffset(this.getScrollOffset()) : this.getVirtualItemForOffset(this.getScrollOffset()) ?? c[0] : null;
					for (; l && !s && c[l.index].size === 0 && c[l.index + 1]?.start === l.start;) l = c[l.index + 1];
					l && (r = [
						l.key,
						this.getScrollOffset() - l.start,
						l.start,
						l.index
					]);
					let d = t.followOnAppend === !0 ? "auto" : t.followOnAppend || null;
					d && o > 0 && (e === 0 || t.getItemKey(o - 1) !== f) && this.isAtEnd(n.scrollEndThreshold) && (o > e || Ng(e, o, u, t.getItemKey)) && (i = d);
				}
			}
			this.options = t, a && (this.pendingMin = 0, this.itemSizeCacheVersion++);
			let o = null;
			if (r && this.scrollOffset !== null && !this._awaitingCommandReadBack()) {
				let [e, t, n, s] = r, c = this.getMeasurements(), { count: l, getItemKey: u } = this.options, d = s < l && u(s) === e ? s : 0;
				for (; d < l && u(d) !== e;) d++;
				if (d < l) {
					let e = c[d];
					if (e && (a || Math.abs(e.start - n) > .01)) {
						let n = Math.max(0, e.start + t);
						!i && n !== this.scrollOffset && (o = n - this.scrollOffset, this.scrollOffset = n);
					}
				}
			}
			i ? this.pendingScrollAnchor = {
				kind: "follow",
				behavior: i
			} : o !== null && (this._canWriteScroll() ? this.pendingScrollAnchor = {
				kind: "anchor",
				delta: o
			} : (this._holdOffset += o, this._followAnchor(o)));
		}, this.notify = (e) => {
			var t, n;
			(n = (t = this.options).onChange) == null || n.call(t, this, e);
		}, this.maybeNotify = tg(() => (this.calculateRange(), [
			this.isScrolling,
			this.range ? this.range.startIndex : null,
			this.range ? this.range.endIndex : null
		]), (e) => {
			this.notify(e);
		}, {
			key: !1,
			debug: () => this.options.debug,
			initialDeps: [
				this.isScrolling,
				this.range ? this.range.startIndex : null,
				this.range ? this.range.endIndex : null
			]
		}), this.cleanup = () => {
			var e;
			this.unsubs.filter(Boolean).forEach((e) => e()), this.unsubs = [], this.scrollState = null, this.observer.disconnect(), this.rafId != null && this.targetWindow && (this.targetWindow.cancelAnimationFrame(this.rafId), this.rafId = null), (e = this._momentumStop) == null || e.restore(), this._momentumStop = null, this.isScrolling = !1, this.scrollDirection = null, this._holdOffset = 0, this.targetWindow && (this._wheelTimer !== null && this.targetWindow.clearTimeout(this._wheelTimer), this._edgeFlushFrame !== null && this.targetWindow.cancelAnimationFrame(this._edgeFlushFrame)), this._wheelTimer = null, this._edgeFlushFrame = null, this._reportedOverscroll = !1, this._trailing = 0, this._clampedAdjustment = null, this.pendingWrite = null, this._ownWriteAt = null, this.scrollElement !== null && (this._detachedFrom = this.scrollElement), this.scrollElement = null, this.targetWindow = null;
		}, this._didMount = () => () => {
			this.cleanup();
		}, this._willUpdate = () => {
			let e = this.options.enabled ? this.options.getScrollElement() : null;
			if (this.scrollElement !== e) {
				if (this.cleanup(), !e) {
					this.maybeNotify();
					return;
				}
				if (this.scrollElement = e, this.targetWindow = this.scrollElement && "ownerDocument" in this.scrollElement ? this.scrollElement.ownerDocument.defaultView : this.scrollElement?.window ?? null, !this._ownInitialOffset) {
					let e = this._readElementOffset();
					e !== null && (this.scrollOffset = e);
				} else if (e === this._detachedFrom && this.scrollOffset !== null) {
					let e = this._readElementOffset();
					e !== null && this._lastSeenOffset !== null && Math.abs(e - this._lastSeenOffset) > 1 && (this.scrollOffset = e);
				}
				this._detachedFrom = null, this.elementsCache.forEach((e) => {
					this.observer.observe(e);
				});
				let t = !1;
				if (this.unsubs.push(this.options.observeElementRect(this, (e) => {
					this.options.useCachedMeasurements || (this.scrollRect = e, this.maybeNotify(), t && this.measureElement(null));
				})), t = !0, this.unsubs.push(this.options.observeElementOffset(this, (e, t) => {
					let n = t ? this._elementMaxScrollOffset() : null;
					this._readTrailing(n);
					let r = this._reportedOverscroll;
					this._reportedOverscroll = e < 0 || n !== null && e > n + 1;
					let i = e;
					this._lastElementOffset = i, this._lastSeenOffset = i, e = this._toLayoutOffset(e);
					let a = this._classifyScrollEvent(e, t, n);
					if (a === "spurious") return;
					a === "readBack" ? e = this.pendingWrite.target : a === "clampedReadBack" && this.scrollState?.index != null && e < this.getMaxScrollOffset() - 1.5 ? this.scrollState.lastTargetOffset = e : sg({
						kind: a,
						offset: e,
						command: this.scrollState,
						target: () => this.getScrollStateTarget(this.scrollState),
						prevOffset: this.getScrollOffset(),
						maxOffset: () => this.getMaxScrollOffset()
					}) && (this.scrollState = null), this.pendingWrite = null, a === "readBack" || a === "clampedReadBack" || a === "clampedEcho" ? this._ownWriteAt = e : a !== "restEcho" && (this._ownWriteAt = null), this._clampedAdjustment !== null && Math.abs(e - this._clampedAdjustment.maxAtWrite) >= 1.5 && (this._clampedAdjustment = null);
					let o = this.getScrollOffset(), s = this.scrollDirection;
					this.scrollDirection = t ? o === e ? this.scrollDirection : o < e ? "forward" : "backward" : null, this.scrollOffset = e, this.isScrolling = t;
					let c = this.scrollState;
					if (c?.phase === "queued" && a === "external" && t) {
						if (r || this._reportedOverscroll) c.samples = [];
						else {
							let e = this.now();
							c.samples = [...(c.samples ?? []).filter((t) => e - t.t <= 200), {
								t: e,
								offset: i
							}], (s !== null && this.scrollDirection !== s || lg(c.samples)) && (this.scrollState = null);
						}
					}
					this._iosGesture.onScroll({
						isScrolling: t,
						ownReadBack: a === "readBack",
						moved: e !== o,
						external: a === "external" && this.scrollState?.phase !== "smooth" && this.scrollState?.phase !== "smoothFinishing"
					}) && this.scrollState?.phase === "queued" && (this.scrollState = null), this._flushHoldIfReady(!0), this._flushHoldAtTop(), this.scrollState && this.scheduleScrollReconcile(), this.maybeNotify();
				})), "addEventListener" in this.scrollElement) {
					let e = this.scrollElement;
					if (this.unsubs.push(this._iosGesture.listen(e)), _g()) {
						let t = () => {
							let e = this.targetWindow;
							e !== null && (this._wheelTimer !== null && e.clearTimeout(this._wheelTimer), this._wheelTimer = e.setTimeout(() => {
								this._wheelTimer = null, this._flushHoldIfReady(!0), this._retryClampedAdjustment();
							}, 150), this._flushHoldAtTop());
						};
						e.addEventListener("wheel", t, Tg), this.unsubs.push(() => e.removeEventListener("wheel", t));
					}
				}
				this._scrollToOffset(this.getScrollOffset()), this._readTrailing(this._elementMaxScrollOffset()), this.maybeNotify();
			}
			this._noteClampMax();
			let t = this.pendingScrollAnchor;
			if (this.pendingScrollAnchor = null, t && this.scrollElement && this.options.enabled) {
				if (t.kind === "anchor") this._clampedAdjustment = this._clampedBy(this.getScrollOffset()), this._canWriteScroll() ? Mg(this.scrollState) && !this._landedBeforeAnchor(this.scrollState, t.delta) ? this._clampedAdjustment = null : (this._followAnchor(t.delta), this._scrollToOffset(this.getScrollOffset())) : (this._holdOffset += t.delta, this._followAnchor(t.delta), this.notify(!1));
				else {
					let e = this.scrollState, n = e?.toEnd ? e.onSettled : void 0;
					e && n && (e.onSettled = void 0), this.scrollToEnd({
						behavior: t.behavior,
						onSettled: n
					});
				}
			}
			this._flushHoldIfReady(!1), this._retryClampedAdjustment(!0);
		}, this._classifyScrollEvent = (e, t, n) => ag({
			offset: e,
			isScrolling: t,
			elementMax: n,
			holdOffset: this._holdOffset,
			scrollOffset: this.scrollOffset,
			pendingWrite: this.pendingWrite,
			clampedMaxAtWrite: this._clampedAdjustment?.maxAtWrite ?? null,
			ownWriteAt: this._ownWriteAt
		}), this._retryClampedAdjustment = (e = !1) => {
			if (!this.scrollElement || !this.options.enabled || !this._canWriteScroll()) return;
			let t = this._clampedAdjustment;
			if (t !== null) {
				let { target: e, maxAtWrite: n } = t, r = this.getMaxScrollOffset();
				if (r > n + .5) {
					this._clampedAdjustment = e > r + .5 ? {
						target: e,
						maxAtWrite: r
					} : null, this._scrollToOffset(e);
					return;
				}
			}
			let n = t?.target ?? this.scrollOffset;
			if (e && n !== null && (t !== null || n > 0 && this._holdOffset === 0) && this._isUnscrollable()) {
				this._clampedAdjustment = null;
				let e = this.scrollOffset !== null && this.scrollOffset > 0;
				e && (this.scrollOffset = 0), this.pendingWrite !== null && rg(this.pendingWrite.target, n) && (this.pendingWrite.target = 0), this.scrollState !== null && this.scrollState.index == null && (this.scrollState.lastTargetOffset = 0), e && this.notify(!1);
			}
		}, this._writeAwaitingCommand = () => {
			let e = this.scrollState;
			if (e === null || e.phase !== "queued") return;
			let { behavior: t } = e;
			this.getMeasurements(), e.index != null && e.align === "auto" && (e.autoEdge = this.getAutoEdge(e.index));
			let n = this.getScrollStateTarget(e);
			e.lastTargetOffset = n, this._clampedAdjustment = null, e.phase = jg(t, e.index != null && rg(n, this.getScrollOffset())), this._scrollToOffset(n, { behavior: t }), this.scheduleScrollReconcile();
		}, this._readElementOffset = () => {
			let e = this.scrollElement;
			if (e == null) return null;
			let { horizontal: t, isRtl: n } = this.options;
			return typeof e.scrollTop == "number" ? t ? e.scrollLeft * (n && -1 || 1) : e.scrollTop : typeof e.scrollY == "number" ? t ? e.scrollX * (n && -1 || 1) : e.scrollY : null;
		}, this._canWriteScroll = () => !(fg() && this._iosGesture.inMotion()) && !this._reportedOverscroll && this._wheelTimer === null, this._holdAtTop = () => {
			if (this._holdOffset === 0) return !1;
			let e = this._readElementOffset();
			return e !== null && Math.min(e, e + this._holdOffset) < this.options.scrollMargin + 1;
		}, this._flushHoldAtTop = () => {
			let e = this.targetWindow;
			e !== null && this._wheelTimer !== null && this._edgeFlushFrame === null && this._holdAtTop() && (this._edgeFlushFrame = e.requestAnimationFrame(() => {
				this._edgeFlushFrame = e.requestAnimationFrame(() => {
					this._edgeFlushFrame = null, this._wheelTimer !== null && this._holdAtTop() && (e.clearTimeout(this._wheelTimer), this._wheelTimer = null, this._flushHoldIfReady(!0), this._retryClampedAdjustment());
				});
			}));
		}, this._flushHoldIfReady = (e) => {
			if (this._holdOffset === 0 || !this.scrollElement || !this.options.enabled || !this._canWriteScroll() || this.scrollState?.phase === "smooth") return;
			this._holdOffset = 0, this.scrollOffset !== null && this.scrollOffset < 0 && (this.scrollOffset = 0), this.notify(e);
			let t = this.getCommandWrittenOffset() ?? this.getScrollOffset();
			this._clampedAdjustment = this._clampedBy(t), this._scrollToOffset(t);
		}, this.rafId = null, this.getSize = () => this.options.enabled ? (this.scrollRect = this.scrollRect ?? this.options.initialRect, this.scrollRect[this.options.horizontal ? "width" : "height"]) : (this.scrollRect = null, 0), this.getScrollOffset = () => this.options.enabled ? (this.scrollOffset = this.scrollOffset ?? (typeof this.options.initialOffset == "function" ? this.options.initialOffset(this) : this.options.initialOffset), this.scrollOffset) : (this.scrollOffset = null, 0), this.getMeasurementOptions = tg(() => [
			this.options.count,
			this.options.paddingStart,
			this.options.scrollMargin,
			this.options.getItemKey,
			this.options.enabled,
			this.options.lanes,
			this.options.laneAssignmentMode,
			this.options.gap
		], (e, t, n, r, i, a, o, s) => (this.prevLanes !== void 0 && this.prevLanes !== a && (this.lanesChangedFlag = !0), this.prevLanes = a, this.pendingMin = null, {
			count: e,
			paddingStart: t,
			scrollMargin: n,
			getItemKey: r,
			enabled: i,
			lanes: a,
			laneAssignmentMode: o,
			gap: s
		}), { key: !1 }), this.laneKey = (e, t) => this.options.laneAssignmentMode === "measured" ? t : e, this.isIndexInRange = (e) => e >= 0 && e < this.options.count, this.getMeasurements = tg(() => [this.getMeasurementOptions(), this.itemSizeCacheVersion], (e, t) => {
			let { count: n, paddingStart: r, scrollMargin: i, getItemKey: a, enabled: o, lanes: s, laneAssignmentMode: c, gap: l } = e, u = s === 1 && this.pendingResizes.length > 0 && this.canShiftFromPendingResizes() && this.pendingResizes.every(({ index: e }) => $h(this._singleLaneMeasurements.items[e]) === a(e)) ? this.pendingResizes : null;
			this.builtMeasurementOptions = e, this.builtItemSizeCacheVersion = t, this.pendingResizes = [];
			let d = this.itemSizeCache;
			if (!o) return this.measurementsCache = [], this._singleLaneMeasurements = null, this.itemSizeCache.clear(), this.laneAssignments.clear(), this.initialMeasurementsCacheApplied = !1, [];
			if (c === "estimate" && this.laneAssignments.size > n) for (let e of this.laneAssignments.keys()) typeof e == "number" && e >= n && this.laneAssignments.delete(e);
			this.lanesChangedFlag && (this.lanesChangedFlag = !1, this.lanesSettling = !0, this.measurementsCache = [], this._singleLaneMeasurements = null, this.itemSizeCache.clear(), this.laneAssignments.clear(), this.pendingMin = null), !this.initialMeasurementsCacheApplied && this.measurementsCache.length === 0 && !this.lanesSettling && (this.initialMeasurementsCacheApplied = !0, this.measurementsCache = this.options.initialMeasurementsCache, this.measurementsCache.forEach((e) => {
				this.itemSizeCache.set(e.key, e.size), s > 1 && (c === "measured" || e.index >= s) && e.index < n && Number.isInteger(e.lane) && e.lane >= 0 && e.lane < s && a(e.index) === e.key && this.laneAssignments.set(this.laneKey(e.index, e.key), e.lane);
			}));
			let f = this.lanesSettling ? 0 : this.pendingMin ?? 0;
			if (this.pendingMin = null, this.lanesSettling && this.measurementsCache.length === n && (this.lanesSettling = !1), s === 1 && u) {
				let { flat: e, items: t, built: r } = this._singleLaneMeasurements, i = Array.from(new Set(u.map((e) => e.index))).sort((e, t) => e - t), a = i.map((n) => {
					let r = d.get($h(t[n])), i = typeof r == "number" ? r : this.options.estimateSize(n), a = i - e[n * 2 + 1];
					return e[n * 2 + 1] = i, a;
				}), o = 0;
				for (let t = 0; t < i.length; t++) {
					if (o += a[t], o === 0) continue;
					let r = t + 1 < i.length ? i[t + 1] + 1 : n;
					for (let n = i[t] + 1; n < r; n++) e[n * 2] += o;
				}
				let s = 0;
				for (let e of r) e < i[0] ? r[s++] = e : t[e] = $h(t[e]);
				r.length = s, this._singleLaneMeasurements = {
					flat: e,
					items: t,
					built: r
				};
				let c = eg(t, e, r);
				return this.measurementsCache = c, c;
			}
			if (s === 1) {
				let e = n * 2, t = this._singleLaneMeasurements?.flat;
				if (!t || t.length < e) {
					let n = new Float64Array(e);
					t && f > 0 && n.set(t.subarray(0, f * 2)), t = n;
				}
				let o = f === 0 ? Array(n) : this._singleLaneMeasurements.items.slice(), s;
				if (f === 0) s = r + i;
				else {
					let e = f - 1;
					s = t[e * 2] + t[e * 2 + 1] + l;
				}
				for (let e = f; e < n; e++) {
					let n = a(e);
					o[e] = n;
					let r = d.get(n), i = typeof r == "number" ? r : this.options.estimateSize(e);
					t[e * 2] = s, t[e * 2 + 1] = i, s += i + l;
				}
				let c = f === 0 ? [] : this._singleLaneMeasurements.built.filter((e) => e < f);
				this._singleLaneMeasurements = {
					flat: t,
					items: o,
					built: c
				};
				let u = eg(o, t, c);
				return this.measurementsCache = u, u;
			}
			let p = this.measurementsCache.slice(0, f), m = Array(s).fill(void 0), h = new Float64Array(s), g = 0;
			for (let e = 0; e < f; e++) {
				let t = p[e];
				t && (m[t.lane] === void 0 && g++, m[t.lane] = e, h[t.lane] = t.end);
			}
			for (let e = f; e < n; e++) {
				let t = a(e), n = this.laneKey(e, t), o = this.laneAssignments.get(n), u, f, _ = c === "estimate" || d.has(t);
				if (o !== void 0 && this.options.lanes > 1) {
					u = o;
					let e = m[u], t = e === void 0 ? void 0 : p[e];
					f = t ? t.end + l : r + i;
				} else if (g === s) {
					let e = 0, t = h[0], r = m[0];
					for (let n = 1; n < s; n++) {
						let i = h[n];
						(i < t || i === t && m[n] < r) && (e = n, t = i, r = m[n]);
					}
					u = e, f = t + l, _ && this.laneAssignments.set(n, u);
				} else u = m.indexOf(void 0), f = r + i, _ && this.laneAssignments.set(n, u);
				let v = d.get(t), y = typeof v == "number" ? v : this.options.estimateSize(e), b = f + y;
				p[e] = {
					index: e,
					start: f,
					size: y,
					end: b,
					key: t,
					lane: u
				}, m[u] === void 0 && g++, m[u] = e, h[u] = b;
			}
			return this.measurementsCache = p, this.laneLastIndex = m, p;
		}, {
			key: !1,
			debug: () => this.options.debug
		}), this.calculateRange = tg(() => [
			this.getMeasurements(),
			this.getSize(),
			this.getScrollOffset(),
			this.options.lanes,
			this._getLayoutTotalSize() + this.options.scrollMargin,
			this._trailing
		], (e, t, n, r, i, a) => {
			if (e.length === 0 || t === 0) return this.range = null, null;
			let o = Math.max(i + a - t, 0);
			return this.range = Lg(e, t, Math.min(n, o), r, r === 1 && this._singleLaneMeasurements !== null ? this._singleLaneMeasurements.flat : null, this.laneLastIndex), this.range;
		}, {
			key: !1,
			debug: () => this.options.debug
		}), this.getVirtualIndexes = tg(() => {
			let e = null, t = null, n = this.calculateRange();
			return n && (e = n.startIndex, t = n.endIndex), this.maybeNotify.updateDeps([
				this.isScrolling,
				e,
				t
			]), [
				this.options.rangeExtractor,
				this.options.overscan,
				this.options.count,
				e,
				t,
				this.options.lanes
			];
		}, (e, t, n, r, i, a) => r === null || i === null ? [] : e({
			startIndex: r,
			endIndex: i,
			overscan: t,
			count: n,
			lanes: a
		}), {
			key: !1,
			debug: () => this.options.debug
		}), this.indexFromElement = (e) => {
			let t = this.options.indexAttribute, n = e.getAttribute(t);
			return n ? parseInt(n, 10) : (console.warn(`Missing attribute name '${t}={index}' on measured element.`), -1);
		}, this.shouldMeasureDuringScroll = (e) => {
			if (this.scrollState?.phase !== "smooth") return !0;
			let t = this.scrollState.index ?? this.getVirtualItemForOffset(this.scrollState.lastTargetOffset)?.index;
			if (t !== void 0 && this.range) {
				let n = Math.max(this.options.overscan, Math.ceil((this.range.endIndex - this.range.startIndex) / 2)), r = Math.max(0, t - n), i = Math.min(this.options.count - 1, t + n);
				return e >= r && e <= i;
			}
			return !0;
		}, this.remeasureMountedRows = () => {
			this.elementsCache.forEach((e) => {
				this.observer.unobserve(e), this.observer.observe(e);
			});
		}, this.dropDisconnected = () => {
			this.elementsCache.forEach((e, t) => {
				e.isConnected || (this.observer.unobserve(e), this.elementsCache.delete(t));
			});
		}, this.measureElement = (e) => {
			if (!e) {
				this.dropDisconnected(), this._dropQueued || (this._dropQueued = !0, queueMicrotask(() => {
					this._dropQueued = !1, this.dropDisconnected();
				}));
				return;
			}
			if (!e.isConnected && !e.getAttribute(this.options.indexAttribute)) {
				let t = this.observer.isDelivering();
				queueMicrotask(() => {
					e.getAttribute(this.options.indexAttribute) ? t ? this.observer.asDelivery(() => this.measureElement(e)) : this.measureElement(e) : this.indexFromElement(e);
				});
				return;
			}
			let t = this.indexFromElement(e);
			if (!this.isIndexInRange(t)) return;
			let n = this.options.getItemKey(t), r = this.elementsCache.get(n);
			if (r !== e) {
				r && this.observer.unobserve(r);
				let t = this.elementKeys.get(e);
				t !== void 0 && this.elementsCache.get(t) === e && (this.elementsCache.delete(t), this.observer.unobserve(e)), this.observer.observe(e), this.elementsCache.set(n, e), this.elementKeys.set(e, n), t === void 0 ? r === void 0 && this.itemSizeCache.has(n) && this._remountedNodes.add(e) : this._remountedNodes.delete(e);
			}
			e.isConnected && (!this.isScrolling || this.scrollState) && this.shouldMeasureDuringScroll(t) && this.resizeItem(t, this.options.measureElement(e, void 0, this));
		}, this.onlyPendingResizesSinceBuild = () => this.itemSizeCacheVersion === this.builtItemSizeCacheVersion + this.pendingResizes.length, this.canShiftFromPendingResizes = () => (this.options.lanes === 1 ? this._singleLaneMeasurements !== null : this.options.laneAssignmentMode === "estimate") && !this.lanesChangedFlag && !this.lanesSettling && this.getMeasurementOptions() === this.builtMeasurementOptions && this.onlyPendingResizesSinceBuild(), this.callbackItem = (e, t, n, r) => {
			let i = this.measurementsCache[e];
			return i && i.start === n && i.size === r ? i : {
				index: e,
				key: t,
				start: n,
				size: r,
				end: n + r,
				lane: i?.lane ?? 0
			};
		}, this.resizeItem = (e, t) => {
			var n;
			if (!this.isIndexInRange(e)) return;
			this.getMeasurementOptions() === this.builtMeasurementOptions && this.onlyPendingResizesSinceBuild() || this.getMeasurements();
			let r = 0, i = this.options.lanes === 1 ? 0 : this.measurementsCache[e]?.lane ?? 0, a = this.options.anchorTo === "end" && this.options.lanes === 1 && !Mg(this.scrollState) && this.canShiftFromPendingResizes(), o = 0;
			if (this._resizeBatch?.sync || a) {
				if (this.canShiftFromPendingResizes()) for (let t of this.pendingResizes) t.index < e && t.lane === i && (r += t.delta), o += t.delta;
				else this.getMeasurements();
			}
			let s, c, l, u = this._singleLaneMeasurements?.flat;
			if (this.options.lanes === 1 && u != null) l = this.options.getItemKey(e), c = u[e * 2] + r, s = u[e * 2 + 1];
			else {
				let t = this.measurementsCache[e];
				if (!t) return;
				l = t.key, c = t.start + r, s = t.size;
			}
			let d = this.itemSizeCache.get(l) ?? s, f = t - d;
			if (f !== 0) {
				let r = a ? this.singleLaneTotalSize(o) : void 0, s = this.options.anchorTo === "end" && !Mg(this.scrollState) && this.getVirtualDistanceFromEnd(r) <= this.options.scrollEndThreshold, u = s ? r ?? this._getLayoutTotalSize() : 0, p = s && a ? this.singleLaneTotalSize(o + f) : void 0, m = this.getScrollOffset(), h = this._measuringRemount || !this.itemSizeCache.has(l) ? c < m : c + d <= m && this.scrollDirection !== "backward", g = !Mg(this.scrollState) && (this.shouldAdjustScrollPositionOnItemSizeChange === void 0 ? h : this.shouldAdjustScrollPositionOnItemSizeChange(this.callbackItem(e, l, c, d), f, this));
				(this.pendingMin === null || e < this.pendingMin) && (this.pendingMin = e), this.itemSizeCache.set(l, t), this.itemSizeCacheVersion++, this.pendingResizes.push({
					index: e,
					delta: f,
					lane: i
				});
				let _ = !1;
				if (this._awaitingCommandReadBack() || (s ? _ = this.applyScrollAdjustment((p ?? this._getLayoutTotalSize()) - u) : g && (_ = this.applyScrollAdjustment(f))), this._resizeBatch) {
					this._resizeBatch.notify = !0, (n = this._resizeBatch).sync || (n.sync = _);
					return;
				}
				this.notify(_), this._noteClampMax(), this._flushHoldIfReady(!0), this._retryClampedAdjustment();
			} else if (!this.options.useCachedMeasurements) {
				this.itemSizeCache.has(l) || this.itemSizeCache.set(l, t);
				let n = this.laneKey(e, l);
				if (this.options.lanes > 1 && !this.laneAssignments.has(n)) {
					let t = this.getMeasurements()[e];
					t && this.laneAssignments.set(n, t.lane);
				}
			}
		}, this.getVirtualItems = tg(() => [
			this.getVirtualIndexes(),
			this.getMeasurements(),
			this._holdOffset
		], (e, t, n) => {
			let r = [];
			for (let i = 0, a = e.length; i < a; i++) {
				let a = t[e[i]];
				r.push(n === 0 ? a : {
					...a,
					start: a.start - n,
					end: a.end - n
				});
			}
			return r;
		}, {
			key: !1,
			debug: () => this.options.debug
		}), this.getVirtualItemForOffset = (e) => {
			let t = this.getMeasurements();
			if (t.length === 0) return;
			let n = this._singleLaneMeasurements?.flat, r = this.options.lanes === 1 && n != null;
			return ng(t[Fg(0, t.length - 1, r ? (e) => n[e * 2] : (e) => ng(t[e]).start, e)]);
		}, this._noteClampMax = () => {
			if (!this._awaitingCommandReadBack()) return;
			let e = this._elementMaxScrollOffset();
			if (e === null) return;
			let t = this.pendingWrite, n = Math.max(e, 0) + this._holdOffset;
			if (n >= t.target) return;
			let r = t.lowMaxes ??= [];
			r[r.length - 1] !== n && r.push(n);
		}, this.getMaxScrollOffset = () => (this._elementMaxScrollOffset() ?? 0) + this._holdOffset, this._toLayoutOffset = (e) => {
			let t = e + this._holdOffset;
			return this.pendingScrollAnchor?.kind === "anchor" && (t += this.pendingScrollAnchor.delta), t;
		}, this._readTrailing = (e) => {
			if (e === null) return;
			let t = e + this.getSize() - this._drawnListEnd;
			this._trailing = t > 0 ? t : 0;
		}, this._elementMaxScrollOffset = () => {
			let e = this.scrollElement;
			if (e === null) return null;
			if ("scrollHeight" in e) return this.options.horizontal ? e.scrollWidth - e.clientWidth : e.scrollHeight - e.clientHeight;
			if ("document" in e) {
				let t = e.document.documentElement;
				return this.options.horizontal ? t.scrollWidth - e.innerWidth : t.scrollHeight - e.innerHeight;
			}
			return null;
		}, this._momentumStop = null, this._stopMomentum = (e) => {
			let t = this.scrollElement, n = this.targetWindow;
			if (t === null || n === null) return;
			let r = "document" in t ? t.document.scrollingElement : t;
			if (!r?.style) return;
			if (this._momentumStop) {
				this._momentumStop.done = e;
				return;
			}
			let { style: i } = r, a = this.options.horizontal ? "overflow-x" : "overflow-y", o = i.getPropertyValue(a), s = i.getPropertyPriority(a), c = () => this.options.horizontal ? r.clientHeight : r.clientWidth, l = c();
			if (i.setProperty(a, "hidden", "important"), c() !== l) {
				i.setProperty(a, o, s);
				return;
			}
			let u = {
				restore: () => i.getPropertyValue(a) !== "hidden" || i.getPropertyPriority(a) !== "important" ? !1 : (i.setProperty(a, o, s), !0),
				done: e
			};
			this._momentumStop = u, n.requestAnimationFrame(() => n.requestAnimationFrame(() => {
				this._momentumStop === u && (this._momentumStop = null, u.restore() && u.done());
			}));
		}, this._isUnscrollable = () => {
			if (this._getLayoutTotalSize() + this.options.scrollMargin - this.getSize() > 0 || this._drawnListEnd !== Math.max(this._getLayoutTotalSize() - this._holdOffset, 0) + this.options.scrollMargin) return !1;
			let e = this._elementMaxScrollOffset();
			return e !== null && e <= .5;
		}, this._clampedBy = (e) => {
			let t = this._elementMaxScrollOffset();
			if (t === null) return null;
			let n = t + this._holdOffset;
			return e > n + .5 ? {
				target: e,
				maxAtWrite: n
			} : null;
		}, this.getVirtualDistanceFromEnd = (e = this._getLayoutTotalSize()) => Math.max(e + this.options.scrollMargin - this.getSize() - this.getScrollOffset(), 0), this.getDistanceFromEnd = () => Math.max(this.getMaxScrollOffset() - this.getScrollOffset(), 0), this.isAtEnd = (e = this.options.scrollEndThreshold) => this.getDistanceFromEnd() <= e, this.getOffsetForAlignment = (e, t, n = 0) => {
			if (!this.scrollElement) return 0;
			let r = this.getSize(), i = this.getScrollOffset();
			t === "auto" && (t = e >= i + r ? "end" : "start"), t === "center" ? e += (n - r) / 2 : t === "end" && (e -= r);
			let a = this.getMaxScrollOffset();
			return Math.max(Math.min(a, e), 0);
		}, this.getOffsetForIndex = (e, t = "auto") => this._getOffsetForIndex(e, t), this.scrollToOffset = (e, { align: t = "start", behavior: n = "auto", onSettled: r } = {}) => {
			this._startScroll({
				index: null,
				align: t
			}, this.getOffsetForAlignment(e, t), n, "absolute", r);
		}, this.scrollToIndex = (e, { align: t = "auto", behavior: n = "auto", onSettled: r } = {}) => {
			e = Math.max(0, Math.min(e, this.options.count - 1));
			let i = this.getOffsetForIndex(e, t);
			if (!i) {
				r && queueMicrotask(() => r(!1));
				return;
			}
			let [a] = i, o = t === "auto" ? this.getAutoEdge(e) : void 0;
			this._startScroll({
				index: e,
				align: t,
				autoEdge: o
			}, a, n, "absolute", r);
		}, this.scrollBy = (e, { behavior: t = "auto", onSettled: n } = {}) => {
			let r = this.getOffsetForAlignment((this.getCommandWrittenOffset() ?? this.getScrollOffset()) + e, "start");
			this._startScroll({
				index: null,
				align: "start"
			}, r, t, "relative", n);
		}, this.scrollToEnd = ({ behavior: e = "auto", onSettled: t } = {}) => {
			this.options.count > 0 ? this._startScroll({
				index: this.options.count - 1,
				align: "end",
				toEnd: !0
			}, Math.max(this.getMaxScrollOffset(), 0), e, "absolute", t) : this._startScroll({
				index: null,
				align: "start",
				toEnd: !0
			}, this.getOffsetForAlignment(Math.max(this.getTotalSize() - this.getSize(), 0), "start"), e, "absolute", t);
		}, this.cancelScroll = () => {
			this.rafId != null && this.targetWindow && (this.targetWindow.cancelAnimationFrame(this.rafId), this.rafId = null), this.scrollState = null;
		}, this.getTotalSize = () => {
			let e = Math.max(this._getLayoutTotalSize() - this._holdOffset, 0);
			return this._drawnListEnd = e + this.options.scrollMargin, e;
		}, this.pendingItemForOffset = (e) => {
			let { flat: t, items: n } = this._singleLaneMeasurements, r = (e) => {
				let n = t[e * 2];
				for (let t of this.pendingResizes) t.index < e && (n += t.delta);
				return n;
			}, i = Fg(0, this.options.count - 1, r, e);
			for (; i + 1 < this.options.count && r(i + 1) === r(i);) i++;
			return {
				key: $h(n[i]),
				start: r(i),
				index: i
			};
		}, this.singleLaneTotalSize = (e) => {
			let t = this._singleLaneMeasurements.flat, n = this.options.count - 1;
			return Math.max(t[n * 2] + t[n * 2 + 1] + e - this.options.scrollMargin + this.options.paddingEnd, 0);
		}, this._getLayoutTotalSize = () => {
			let e = this.getMeasurements(), t;
			if (e.length === 0) t = this.options.scrollMargin + this.options.paddingStart;
			else if (this.options.lanes === 1) {
				let n = e.length - 1, r = this._singleLaneMeasurements?.flat;
				t = r == null ? e[n]?.end ?? 0 : r[n * 2] + r[n * 2 + 1];
			} else {
				t = -Infinity;
				for (let n of this.laneLastIndex) n !== void 0 && (t = Math.max(t, e[n].end));
			}
			return Math.max(t - this.options.scrollMargin + this.options.paddingEnd, 0);
		}, this.takeSnapshot = () => {
			let e = [];
			if (this.itemSizeCache.size === 0) return e;
			let t = this.getMeasurements(), n = this.options.lanes === 1 ? this._singleLaneMeasurements?.items : null;
			for (let r = 0; r < t.length; r++) {
				let i = n ? $h(n[r]) : t[r].key;
				if (this.itemSizeCache.has(i)) {
					let n = t[r];
					e.push({
						index: n.index,
						key: n.key,
						start: n.start,
						size: n.size,
						end: n.end,
						lane: n.lane
					});
				}
			}
			return e;
		}, this._scrollToOffset = (e, { adjustments: t, behavior: n } = {}) => {
			let r = {
				target: e + (t ?? 0),
				smooth: n === "smooth"
			};
			this.pendingWrite = r, this.options.scrollToFn(e - this._holdOffset, {
				behavior: n,
				adjustments: t
			}, this);
			let i = this._readElementOffset();
			return i !== null && (this._lastSeenOffset = i), r;
		}, this.getCommandWrittenOffset = () => this.scrollState !== null && this.pendingWrite !== null && !this.pendingWrite.smooth ? this.pendingWrite.target : null, this._awaitingCommandReadBack = () => {
			let e = this.getCommandWrittenOffset();
			return !(fg() && this._iosGesture.dragging()) && e !== null && !rg(e, this.getScrollOffset());
		}, this._followOffsetTarget = (e) => {
			this.scrollState !== null && this.scrollState.index == null && (this.scrollState.lastTargetOffset += e);
		}, this._landedBeforeAnchor = (e, t) => e.phase !== "queued" && (e.stableFrames > 0 || rg(this.getScrollOffset() - t, e.lastTargetOffset)), this._followAnchor = (e) => {
			this._followOffsetTarget(e);
			let t = this.scrollState;
			t?.index != null && !t.toEnd && this._landedBeforeAnchor(t, e) && (t.reached = !0, this.scrollState = null);
		}, this.measure = ({ keepMeasured: e = !1 } = {}) => {
			this.pendingMin = null, e || (this.itemSizeCache.clear(), this.laneAssignments.clear()), this.itemSizeCacheVersion++, this.notify(!1);
		}, this.setOptions(e);
	}
	get scrollState() {
		return this._scrollState;
	}
	set scrollState(e) {
		let t = this._scrollState;
		if (this._scrollState = e, t?.phase === "smooth" && e?.phase !== "smooth" && this.remeasureMountedRows(), t !== null && t !== e && t.onSettled) {
			let { onSettled: e, reached: n = !1 } = t;
			queueMicrotask(() => e(n));
		}
	}
	get scrollAdjustments() {
		return 0;
	}
	applyScrollAdjustment(e, t) {
		if (e === 0) return !1;
		if (this._followOffsetTarget(e), this._canWriteScroll()) {
			let n = this.getScrollOffset();
			this._clampedAdjustment = this._clampedBy(n + e);
			let r = this._scrollToOffset(n, {
				adjustments: e,
				behavior: t
			});
			r.target < 0 && (r.target = 0);
			let i = this.scrollState;
			return i !== null && i.index == null && i.lastTargetOffset < 0 && (i.lastTargetOffset = 0), this.scrollOffset !== null && (this.pendingWrite === r && (this.scrollOffset += e), this.scrollOffset < 0 && (this.scrollOffset = 0)), !0;
		}
		return this._holdOffset += e, this.scrollOffset !== null && (this.scrollOffset += e), !0;
	}
	scheduleScrollReconcile() {
		this.targetWindow ? this.rafId ??= this.targetWindow.requestAnimationFrame(() => {
			this.rafId = null, this.reconcileScroll();
		}) : this.scrollState = null;
	}
	getScrollStateTarget(e) {
		let t = e.index == null ? void 0 : e.toEnd ? [Math.max(this.getMaxScrollOffset(), 0)] : this._getOffsetForIndex(e.index, e.align, e.autoEdge);
		return t ? t[0] : e.lastTargetOffset;
	}
	reconcileScroll() {
		if (!this.scrollState || !this.scrollElement) return;
		if (this.options.count === 0 && this.scrollState.index != null && !this.scrollState.toEnd || this.now() - this.scrollState.startedAt > 5e3) {
			this.scrollState = null;
			return;
		}
		if (this.scrollState.phase === "queued") {
			this.scheduleScrollReconcile();
			return;
		}
		this.scrollState.toEnd && this.scrollState.index == null && this.options.count > 0 && (this.scrollState.index = this.options.count - 1, this.scrollState.align = "end"), this.getMeasurements();
		let e = this.getScrollStateTarget(this.scrollState), t = this.scrollState.index == null ? 1 : this.options.useAnimationFrameWithResizeObserver ? 3 : 2, n = e !== this.scrollState.lastTargetOffset;
		if (!n && rg(e, this.getScrollOffset())) {
			if (this.scrollState.phase === "smooth" ? (this.scrollState.phase = "smoothLanded", this.remeasureMountedRows()) : this.scrollState.phase === "smoothFinishing" && (this.scrollState.phase = "instant"), this.scrollState.stableFrames++, this.scrollState.stableFrames >= t) {
				let t = this.scrollState;
				t.reached = !0, this.getScrollOffset() !== e && this._scrollToOffset(e, { behavior: "auto" }), this.scrollState === t && (this.scrollState = null);
				return;
			}
		} else if (this.scrollState.stableFrames = 0, n) {
			let t = this.getSize() || 600, n = Math.abs(e - this.getScrollOffset()), r = Mg(this.scrollState) && n > t;
			this.scrollState.lastTargetOffset = e, r ? this.scrollState.phase = "smooth" : this.scrollState.phase === "smooth" ? (this.scrollState.phase = "smoothFinishing", this.remeasureMountedRows()) : this.scrollState.phase === "smoothLanded" && (this.scrollState.phase = "instant"), this._clampedAdjustment = null, this._scrollToOffset(e, { behavior: r ? "smooth" : "auto" });
		} else this.scrollState.index != null && this.scrollState.phase === "instant" && this.pendingWrite === null && this._canWriteScroll() && (this._clampedAdjustment = null, this._scrollToOffset(e, { behavior: "auto" }));
		this.scheduleScrollReconcile();
	}
	getAutoEdge(e) {
		let t = this.getMeasurements()[Math.max(0, Math.min(e, this.options.count - 1))];
		if (!t) return;
		let n = this.getSize(), r = this.getScrollOffset(), i = r + this.options.scrollPaddingStart, a = r + n - this.options.scrollPaddingEnd;
		if (!(n > 0 && t.size > a - i && t.start <= i && t.end >= a)) {
			if (t.end >= a) return "end";
			if (t.start <= i) return "start";
		}
	}
	_getOffsetForIndex(e, t, n = t === "auto" ? this.getAutoEdge(e) : void 0) {
		e = Math.max(0, Math.min(e, this.options.count - 1));
		let r = this.getSize(), i = this.getScrollOffset(), a = this.getMeasurements()[e];
		if (!a) return;
		if (t === "auto") {
			if (n === void 0) return [i, t];
			let e = r <= 0 || a.size <= r - this.options.scrollPaddingStart - this.options.scrollPaddingEnd;
			t = n === "end" && e ? "end" : "start";
		}
		if (t === "end" && e === this.options.count - 1) {
			let e = this.getMaxScrollOffset(), { lanes: n, paddingEnd: i, scrollMargin: o, scrollPaddingStart: s, scrollPaddingEnd: c } = this.options, l = a.end + c - r, u = e - i + c;
			if (n > 1 && Math.min(u, e) + s > a.start) {
				let e = this._getLayoutTotalSize() + o - i;
				u = Math.max(u - (e - a.end), l);
			}
			return u = Math.min(u, e), u + s >= a.end && (u = l), [Math.max(Math.min(u, e), 0), t];
		}
		let o = t === "end" ? a.end + this.options.scrollPaddingEnd : a.start - this.options.scrollPaddingStart;
		return [this.getOffsetForAlignment(o, t, a.size), t];
	}
	_startScroll(e, t, n, r, i) {
		this._wheelTimer !== null && this.targetWindow && (this.targetWindow.clearTimeout(this._wheelTimer), this._wheelTimer = null, this.scrollState = null, this._flushHoldIfReady(!0)), this.pendingScrollAnchor = null, this._clampedAdjustment = null;
		let a = this._iosGesture.tail();
		if (r === "absolute" && a !== null) {
			if (a === "fling" && hg()) {
				this._stopMomentum(() => {
					this.scrollState?.phase !== "queued" || this._iosGesture.tail() !== "fling" || this._reportedOverscroll || (this._iosGesture.end(), this._flushHoldIfReady(!0), this._writeAwaitingCommand());
				}), this.scrollState = {
					...e,
					startedAt: this.now(),
					lastTargetOffset: t,
					stableFrames: 0,
					phase: "queued",
					behavior: n,
					samples: [],
					onSettled: i
				}, this.scheduleScrollReconcile();
				return;
			}
			this._iosGesture.end();
		}
		t < this._holdOffset && this._canWriteScroll() && (this.scrollState = null, this._flushHoldIfReady(!0), this._clampedAdjustment = null, t = Math.min(t, Math.max(this.getMaxScrollOffset(), 0))), this.scrollState = {
			...e,
			startedAt: this.now(),
			lastTargetOffset: t,
			stableFrames: 0,
			behavior: n,
			phase: jg(n, e.index != null && rg(t, this.getScrollOffset())),
			onSettled: i
		}, this._scrollToOffset(t, { behavior: n }), this.scheduleScrollReconcile();
	}
}, Fg = (e, t, n, r) => {
	for (; e <= t;) {
		let i = (e + t) / 2 | 0, a = n(i);
		if (a < r) e = i + 1;
		else if (a > r) t = i - 1;
		else return i;
	}
	return e > 0 ? e - 1 : 0;
};
function Ig(e, t, n) {
	let r = 0;
	for (; r <= t;) {
		let i = (r + t) / 2 | 0, a = e[i * 2];
		if (a < n) r = i + 1;
		else if (a > n) t = i - 1;
		else return i;
	}
	return r > 0 ? r - 1 : 0;
}
function Lg(e, t, n, r, i, a) {
	let o = e.length - 1;
	if (e.length <= r) return {
		startIndex: 0,
		endIndex: o
	};
	if (r === 1 && i !== null) {
		let e = Ig(i, o, n), r = e, a = n + t;
		for (; r < o && i[r * 2] + i[r * 2 + 1] < a;) r++;
		return {
			startIndex: e,
			endIndex: r
		};
	}
	let s = Fg(0, o, (t) => e[t].start, n), c = s;
	if (r === 1) for (; c < o && e[c].end < n + t;) c++;
	else if (r > 1) {
		let i = Array(r).fill(0);
		for (; c < o && i.some((e, r) => e < n + t && (a[r] ?? -1) >= c);) {
			let t = e[c];
			i[t.lane] = t.end, c++;
		}
		let l = Array(r).fill(n + t);
		for (; s >= 0 && l.some((e) => e >= n);) {
			let t = e[s];
			l[t.lane] = t.start, s--;
		}
		s = Math.max(0, s - s % r), c = Math.min(o, c + (r - 1 - c % r));
	}
	return {
		startIndex: s,
		endIndex: c
	};
}
// node_modules/@tanstack/vue-virtual/dist/esm/index.js
Z();
function Rg(e) {
	let t = new Pg(I(e)), n = /* @__PURE__ */ Ct(t), r = t._didMount();
	return R(() => I(e).getScrollElement(), () => {
		t._willUpdate();
	}, { immediate: !0 }), R(() => I(e), (e) => {
		t.setOptions({
			...e,
			onChange: (t, r) => {
				var i;
				Tt(n), (i = e.onChange) == null || i.call(e, t, r);
			}
		}), t._willUpdate(), Tt(n);
	}, { immediate: !0 }), Ne(r), n;
}
function zg(e) {
	return Rg(X(() => ({
		observeElementRect: wg,
		observeElementOffset: Og,
		scrollToFn: Ag,
		...I(e)
	})));
}
$u(), md(), _p(), Z(), Uu(), Cu();
var Bg = /* @__PURE__ */ z({
	__name: "ListboxVirtualizer",
	props: {
		options: {
			type: Array,
			required: !0
		},
		overscan: {
			type: Number,
			required: !1
		},
		estimateSize: {
			type: [Number, Function],
			required: !1
		},
		textContent: {
			type: Function,
			required: !1
		}
	},
	setup(e) {
		let t = e, n = Ir(), r = Hh(), a = Lu(), { getItems: o } = _h();
		r.isVirtual.value = !0;
		let s = X(() => {
			let e = a.value;
			if (e) {
				let t = window.getComputedStyle(e);
				return {
					start: Number.parseFloat(t.paddingBlockStart || t.paddingTop),
					end: Number.parseFloat(t.paddingBlockEnd || t.paddingBottom)
				};
			}
			return {
				start: 0,
				end: 0
			};
		}), c, l = /* @__PURE__ */ Ct(0), u = zg({
			get scrollPaddingStart() {
				return s.value.start;
			},
			get scrollPaddingEnd() {
				return s.value.end;
			},
			get count() {
				return t.options.length;
			},
			get horizontal() {
				return r.orientation.value === "horizontal";
			},
			estimateSize(e) {
				return typeof t.estimateSize == "function" ? t.estimateSize(e) : t.estimateSize ?? 28;
			},
			getScrollElement() {
				return a.value;
			},
			overscan: t.overscan ?? 12,
			get rangeExtractor() {
				return l.value, (e) => {
					let t = Cg(e), n = r.highlightedElement.value, i = c ?? (n?.isConnected ? Number(n.dataset.index) : NaN);
					if (Number.isNaN(i)) return t;
					let a = Cg({
						...e,
						startIndex: i,
						endIndex: i,
						overscan: 1
					});
					return [.../* @__PURE__ */ new Set([...a, ...t])].sort((e, t) => e - t);
				};
			}
		}), d;
		R(r.highlightedElement, (e) => {
			d = e ? o(!0).find((t) => t.ref === e) : void 0;
		}), R(() => t.options.slice(), (e) => {
			if (!d) return;
			let { value: t } = d, n = r.highlightedElement.value;
			if (Ah(e[c ?? Number(n?.dataset.index)], t, r.by)) return;
			let i = e.findIndex((e) => Ah(e, t, r.by));
			if (i === -1) {
				c = void 0, r.highlightedElement.value = null;
				return;
			}
			let o = !!n?.contains(pd());
			c = i, l.value++, Ln(() => {
				if (c !== i || (c = void 0, r.highlightedElement.value !== n)) return;
				let e = a.value?.querySelector(`[data-index="${i}"]`);
				e ? (r.changeHighlight(e, !1, !1), o && e.focus({ preventScroll: !0 })) : r.highlightedElement.value = null;
			});
		});
		let f = X(() => u.value.getVirtualItems().map((e) => {
			let r = n.default({
				option: t.options[e.index],
				virtualizer: u.value,
				virtualItem: e
			})[0];
			return {
				item: e,
				is: Li(r.type === J && Array.isArray(r.children) ? r.children.find((e) => typeof e.type != "symbol") : r, {
					key: `${e.key}`,
					"data-index": e.index,
					"aria-setsize": t.options.length,
					"aria-posinset": e.index + 1,
					style: {
						position: "absolute",
						top: 0,
						left: 0,
						transform: `translateY(${e.start}px)`,
						overflowAnchor: "none"
					}
				})
			};
		}));
		r.virtualFocusHook.on(({ event: e, scroll: n, keepFocus: i, isStale: s }) => {
			let c = t.options.findIndex((e) => Array.isArray(r.modelValue.value) ? Ah(e, r.modelValue.value[0], r.by) : Ah(e, r.modelValue.value, r.by));
			c === -1 ? n && s ? (u.value.scrollToIndex(0), requestAnimationFrame(() => {
				let e = o().find((e) => e.ref.dataset.disabled !== "")?.ref;
				e && !s() && r.changeHighlight(e);
			})) : n ? r.highlightFirstItem() : (i && u.value.scrollToIndex(0), requestAnimationFrame(() => {
				let e = o().find((e) => e.ref.dataset.disabled !== "")?.ref;
				e && !s?.() && r.changeHighlight(e, !1, !1);
			})) : (e?.preventDefault(), u.value.scrollToIndex(c, { align: "start" }), requestAnimationFrame(() => {
				if (s?.()) return;
				let t = Oh(a.value);
				if (t) {
					let i = e ? !0 : n ? void 0 : !1;
					r.changeHighlight(t, n, i);
				}
			}));
		}), r.virtualHighlightHook.on(({ value: e, focus: n }) => {
			let i = t.options.findIndex((t) => Ah(t, e, r.by));
			i !== -1 && (u.value.scrollToIndex(i, { align: "start" }), requestAnimationFrame(() => {
				let t = o().find((t) => Ah(t.value, e, r.by));
				t && r.changeHighlight(t.ref, !0, n);
			}));
		});
		let p = uu("", 1e3), m = X(() => {
			let e = (e) => t.textContent ? t.textContent(e) : e?.toString().toLowerCase();
			return t.options.map((t, n) => ({
				index: n,
				textContent: e(t)
			}));
		});
		function h(e, n) {
			if (!r.firstValue?.value || !r.multiple.value || !Array.isArray(r.modelValue.value)) return;
			let i = o().filter((e) => e.ref.dataset.disabled !== "").find((e) => e.ref === r.highlightedElement.value)?.value;
			if (!i) return;
			let a = null;
			switch (n) {
				case "prev":
				case "next":
					a = Qu(t.options, r.firstValue.value, i);
					break;
				case "first":
					a = Qu(t.options, r.firstValue.value, t.options?.[0]);
					break;
				case "last": a = Qu(t.options, r.firstValue.value, t.options.at(-1));
			}
			r.exceedsMax(a ?? []) || (r.modelValue.value = a);
		}
		return r.virtualKeydownHook.on((e) => {
			let n = e.altKey || e.ctrlKey || e.metaKey;
			if (e.key === "Tab" && !n) return;
			let i = Lh[e.key];
			if (n && e.key === "a" && r.multiple.value ? (e.preventDefault(), r.exceedsMax([...t.options]) || (r.modelValue.value = [...t.options]), i = "last") : e.shiftKey && i && h(e, i), ["first", "last"].includes(i)) {
				e.preventDefault();
				let n = i === "first" ? 0 : t.options.length - 1;
				u.value.scrollToIndex(n), requestAnimationFrame(() => {
					let e = o(), t = i === "first" ? e[0] : e.at(-1);
					t && r.changeHighlight(t.ref);
				});
			} else if (!i && !n && e.key.length === 1) {
				p.value += e.key;
				let t = Number(pd()?.getAttribute("data-index")), n = m.value[t].textContent, i = gp(m.value.map((e) => e.textContent ?? ""), p.value, n), o = m.value.find((e) => e.textContent === i);
				o && (u.value.scrollToIndex(o.index, { align: "start" }), requestAnimationFrame(() => {
					let e = a.value.querySelector(`[data-index="${o.index}"]`);
					e instanceof HTMLElement && r.changeHighlight(e);
				}));
			}
		}), (e, t) => (H(), U("div", {
			"data-reka-virtualizer": "",
			style: i({
				position: "relative",
				width: "100%",
				height: `${I(u).getTotalSize()}px`
			})
		}, [(H(!0), U(J, null, B(f.value, ({ is: e, item: t }) => (H(), W(jr(e), { key: t.index }))), 128))], 4));
	}
});
// node_modules/reka-ui/dist/Popper/PopperRootContext.js
function Vg(e) {
	let t = Gg.get(e);
	return t || (t = /*#__PURE__*/ ad(`PopperRoot (${e})`), Gg.set(e, t)), t;
}
function Hg(e) {
	return (e ? Vg(e) : Wg)[0]();
}
function Ug(e, t) {
	Wg[1](e), t && Vg(t)[1](e);
}
var Wg, Gg, Kg = t((() => {
	sd(), Wg = /*#__PURE__*/ ad("PopperRoot"), Gg = /* @__PURE__ */ new Map();
}));
of(), Np(), Kg(), Z();
var qg = /* @__PURE__ */ z({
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
		let t = e, { forwardRef: n, currentElement: r } = af(), i = Hg(t.scope);
		return $n(() => {
			i.onAnchorChange(t.reference ?? r.value);
		}), (t, r) => (H(), W(I(Mp), {
			ref: I(n),
			as: e.as,
			"as-child": e.asChild
		}, {
			default: L(() => [V(t.$slots, "default")]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
of(), Np(), Z();
var Jg = {
	key: 0,
	d: "M0 0L6 6L12 0"
}, Yg = {
	key: 1,
	d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
}, Xg = /* @__PURE__ */ z({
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
		return af(), (n, r) => (H(), W(I(Mp), Hi(t, {
			width: e.width,
			height: e.height,
			viewBox: e.asChild ? void 0 : "0 0 12 6",
			preserveAspectRatio: e.asChild ? void 0 : "none"
		}), {
			default: L(() => [V(n.$slots, "default", {}, () => [e.rounded ? (H(), U("path", Yg)) : (H(), U("path", Jg))])]),
			_: 3
		}, 16, [
			"width",
			"height",
			"viewBox",
			"preserveAspectRatio"
		]));
	}
}), Zg, Qg, $g = t((() => {
	sd(), [Zg, Qg] = /*#__PURE__*/ ad("PopperContent");
}));
of(), $g(), Z();
var e_ = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, t_ = /* @__PURE__ */ z({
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
		let { forwardRef: t } = af(), n = Zg(), r = X(() => e_[n.placedSide.value]);
		return (a, o) => (H(), U("span", {
			ref: (e) => {
				I(n).onArrowChange(e ?? void 0);
			},
			style: i({
				position: "absolute",
				left: I(n).arrowX?.value ? `${I(n).arrowX?.value}px` : void 0,
				top: I(n).arrowY?.value ? `${I(n).arrowY?.value}px` : void 0,
				[r.value]: 0,
				transformOrigin: {
					top: "",
					right: "0 0",
					bottom: "center 0",
					left: "100% 0"
				}[I(n).placedSide.value],
				transform: {
					top: "translateY(100%)",
					right: "translateY(50%) rotate(90deg) translateX(-50%)",
					bottom: "rotate(180deg)",
					left: "translateY(50%) rotate(-90deg) translateX(50%)"
				}[I(n).placedSide.value],
				visibility: I(n).shouldHideArrow.value ? "hidden" : void 0
			})
		}, [Y(Xg, Hi(a.$attrs, {
			ref: I(t),
			style: { display: "block" },
			as: e.as,
			"as-child": e.asChild,
			rounded: e.rounded,
			width: e.width,
			height: e.height
		}), {
			default: L(() => [V(a.$slots, "default")]),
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
function n_(e) {
	return e !== null;
}
function r_(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = i_(n), u = {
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
function i_(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var a_ = t((() => {}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function o_(e, t, n) {
	return T_(e, w_(t, n));
}
function s_(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function c_(e) {
	return e.split("-")[0];
}
function l_(e) {
	return e.split("-")[1];
}
function u_(e) {
	return e === "x" ? "y" : "x";
}
function d_(e) {
	return e === "y" ? "height" : "width";
}
function f_(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function p_(e) {
	return u_(f_(e));
}
function m_(e, t, n) {
	n === void 0 && (n = !1);
	let r = l_(e), i = p_(e), a = d_(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = y_(o)), [o, y_(o)];
}
function h_(e) {
	let t = y_(e);
	return [
		g_(e),
		t,
		g_(t)
	];
}
function g_(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function __(e, t, n) {
	return f_(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
}
function v_(e, t, n, r) {
	let i = l_(e), a = __(e, n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(g_)))), a;
}
function y_(e) {
	let t = c_(e);
	return k_[t] + e.slice(t.length);
}
function b_(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function x_(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : b_(e);
}
function S_(e) {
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
var C_, w_, T_, E_, D_, O_, k_, A_ = t((() => {
	C_ = [
		"top",
		"right",
		"bottom",
		"left"
	], w_ = Math.min, T_ = Math.max, E_ = Math.round, D_ = Math.floor, O_ = (e) => ({
		x: e,
		y: e
	}), k_ = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	};
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function j_(e, t, n) {
	let { reference: r, floating: i } = e, a = f_(t), o = p_(t), s = d_(a), c = d_(o), l = c_(t), u = l_(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function M_(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = s_(t, e), p = x_(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = S_(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = S_(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
function N_(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function P_(e) {
	return C_.some((t) => e[t] >= 0);
}
async function F_(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = c_(n), s = l_(n), c = f_(n) === "y", l = V_.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = s_(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var I_, L_, R_, z_, B_, V_, H_, U_, W_, G_, K_ = t((() => {
	A_(), I_ = 50, L_ = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: M_
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = j_(l, r, c), f = r, p = 0, m = {};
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
			}, x && p < I_ && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = j_(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, R_ = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = s_(e, t) || {};
			if (s == null) return {};
			let l = x_(c), u = p_(n), d = d_(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
			b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
			let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = w_(l[m], S), w = w_(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = o_(C, E, T), O = !o.arrow && l_(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, ee = O ? E < C ? E - C : E - T : 0;
			return {
				[u]: t[u] + ee,
				data: {
					[u]: D,
					centerOffset: E - D - ee,
					...O && { alignmentOffset: ee }
				},
				reset: O
			};
		}
	}), z_ = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = s_(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = c_(r), _ = f_(o), v = c_(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [y_(o)] : h_(o)), x = p !== "none";
				!d && x && b.push(...v_(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = m_(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === f_(t) || T.every((e) => f_(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (n || (f === "bestFit" ? n = T.filter((e) => {
						let t = f_(e.placement);
						return !x || t === _ || t === "y";
					}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : f === "initialPlacement" && (n = o)), r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, B_ = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = s_(e, t), o = i === "escaped", s = N_(await r.detectOverflow(t, {
					...a,
					...o ? { altBoundary: !0 } : { elementContext: "reference" }
				}), o ? n.floating : n.reference);
				return { data: {
					[i + "Offsets"]: s,
					[i]: P_(s)
				} };
			}
		};
	}, V_ = /*#__PURE__*/ new Set(["left", "top"]), H_ = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await F_(t, e);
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
	}, U_ = function(e) {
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
				} }, ...l } = s_(e, t), u = await a.detectOverflow(t, l), d = f_(i), f = u_(d), p = t[f], m = t[d], h = (e, t) => o_(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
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
	}, W_ = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = s_(e, t), c = f_(n), l = u_(c), u = t[l], d = t[c], f = s_(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
				if (o) {
					let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
					u < t ? u = t : u > n && (u = n);
				}
				if (s) {
					let e = l === "y" ? "width" : "height", t = V_.has(c_(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
					d < o ? d = o : d > s && (d = s);
				}
				return {
					[l]: u,
					[c]: d
				};
			}
		};
	}, G_ = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = s_(e, t), c = await i.detectOverflow(t, s), l = c_(n), u = l_(n), d = f_(n) === "y", { width: f, height: p } = r.floating, m, h;
				d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = w_(p - c[m], g), y = w_(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * T_(c.left, c.right) : S = p - 2 * T_(c.top, c.bottom)), await o({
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
function q_() {
	return typeof window < "u";
}
function J_(e) {
	return Z_(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Y_(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function X_(e) {
	return ((Z_(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function Z_(e) {
	return q_() ? e instanceof Node || e instanceof Y_(e).Node : !1;
}
function Q_(e) {
	return q_() ? e instanceof Element || e instanceof Y_(e).Element : !1;
}
function $_(e) {
	return q_() ? e instanceof HTMLElement || e instanceof Y_(e).HTMLElement : !1;
}
function ev(e) {
	return !q_() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Y_(e).ShadowRoot;
}
function tv(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = cv(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function nv(e) {
	return /^(table|td|th)$/.test(J_(e));
}
function rv(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < mv.length;) try {
		if (e.matches(mv[t])) return !0;
		t++;
	} catch {
		mv.splice(t, 1);
	}
	return !1;
}
function iv(e) {
	let t = Q_(e) ? cv(e) : e;
	return _v(t.transform) || _v(t.translate) || _v(t.scale) || _v(t.rotate) || _v(t.perspective) || !ov() && (_v(t.backdropFilter) || _v(t.filter)) || hv.test(t.willChange || "") || gv.test(t.contain || "");
}
function av(e) {
	let t = uv(e);
	for (; $_(t) && !sv(t);) {
		if (iv(t)) return t;
		if (rv(t)) return null;
		t = uv(t);
	}
	return null;
}
function ov() {
	return vv ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), vv;
}
function sv(e) {
	return /^(html|body|#document)$/.test(J_(e));
}
function cv(e) {
	return Y_(e).getComputedStyle(e);
}
function lv(e) {
	return Q_(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function uv(e) {
	if (J_(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || ev(e) && e.host || X_(e);
	return ev(t) ? t.host : t;
}
function dv(e) {
	let t = uv(e);
	return sv(t) ? (e.ownerDocument || e).body || X_(e) : $_(t) && tv(t) ? t : dv(t);
}
function fv(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = dv(e), i = r === e.ownerDocument?.body || r === X_(e), a = Y_(r);
	if (i) {
		let e = pv(a);
		return t.concat(a, a.visualViewport || [], r && tv(r) ? r : [], e && n ? fv(e) : []);
	}
	return t.concat(r, fv(r, [], n));
}
function pv(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var mv, hv, gv, _v, vv, yv = t((() => {
	mv = [":popover-open", ":modal"], hv = /transform|translate|scale|rotate|perspective|filter/, gv = /paint|layout|strict|content/, _v = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function bv(e) {
	let t = cv(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = $_(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = E_(n) !== a || E_(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function xv(e) {
	return Q_(e) ? e : e.contextElement;
}
function Sv(e) {
	let t = xv(e);
	if (!$_(t)) return O_(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = bv(t), o = (a ? E_(n.width) : n.width) / r, s = (a ? E_(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
function Cv(e) {
	let t = Y_(e);
	return !ov() || !t.visualViewport ? Kv : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function wv(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === Y_(e);
}
function Tv(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = xv(e), o = t && (!r || Q_(r)) ? Sv(r || e) : O_(1), s = wv(a, n, r) ? Cv(a) : O_(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = Y_(a), t = Q_(r) ? Y_(r) : r, n = e, i = pv(n);
		for (; i && t !== n;) {
			let e = Sv(i), t = i.getBoundingClientRect(), r = cv(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = Y_(i), i = pv(n);
		}
	}
	return S_({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function Ev(e) {
	return e.currentCSSZoom || 1;
}
function Dv(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function Ov(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Dv(e, n),
		y: n.top + t.scrollTop
	};
}
function kv(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = X_(r);
	if (r === o) return n;
	let s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = O_(1), l = 0, u = 0, d = $_(r);
	if ((d || !a) && ((J_(r) !== "body" || tv(o)) && (s = lv(r)), d)) {
		let e = Tv(r);
		c = Sv(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
	}
	let f = !d && !a ? Ov(o, s) : O_(0);
	return !Q_(r) && t && (c = O_(Ev(t.floating))), {
		width: n.width * c.x,
		height: n.height * c.y,
		x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
		y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
	};
}
function Av(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function jv(e) {
	let t = lv(e), n = e.ownerDocument.body || e, r = T_(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = T_(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Dv(e), o = -t.scrollTop;
	return cv(n).direction === "rtl" && (a += T_(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function Mv(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = Y_(e), a = X_(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !ov() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	let d = Dv(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * Ev(a);
	if (d <= 0 && f > 0 && f / Ev(a.ownerDocument.body || a) <= qv) {
		let e = cv(a).scrollbarGutter;
		e && e !== "auto" && (s -= f);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function Nv(e, t) {
	let n = Tv(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Sv(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function Pv(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = Mv(e, n, t);
	else if (t === "document") r = jv(X_(e));
	else if (Q_(t)) r = Nv(t, n);
	else {
		let n = Cv(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return S_(r);
}
function Fv(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = fv(e, [], !1).filter((e) => Q_(e) && !sv(e)), i = null, a = cv(e).position === "fixed", o = a ? uv(e) : e;
	for (; Q_(o) && !sv(o);) {
		let e = cv(o), t = iv(o), n = i ? i.position : a ? "fixed" : "";
		if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, rv(o)) {
			let e = fv(o, [], !1);
			r = r.filter((t) => !e.includes(t));
			break;
		}
		o = uv(o);
	}
	return t.set(e, r), r;
}
function Iv(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? rv(t) ? [] : Fv(t, this._c) : [].concat(n), r], o = Pv(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = Pv(t, a[e], i);
		s = T_(n.top, s), c = w_(n.right, c), l = w_(n.bottom, l), u = T_(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function Lv(e) {
	let { width: t, height: n } = bv(e);
	return {
		width: t,
		height: n
	};
}
function Rv(e, t, n, r) {
	let i = $_(t), a = X_(t), o = n === "fixed", s = Tv(e, !0, o, t), c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = 0, u = 0;
	if ((i || !o) && ((J_(t) !== "body" || tv(a)) && (c = lv(t)), i)) {
		let e = Tv(t, !0, o, t);
		l = e.x + t.clientLeft, u = e.y + t.clientTop;
	}
	i || (l = Dv(a));
	let d = !i && !o ? Ov(a, c) : O_(0), f = Q_(t) ? 1 : Ev(r);
	return {
		x: (s.left + c.scrollLeft - l - d.x) / f,
		y: (s.top + c.scrollTop - u - d.y) / f,
		width: s.width / f,
		height: s.height / f
	};
}
function zv(e) {
	return cv(e).position === "static";
}
function Bv(e, t) {
	if (!$_(e) || cv(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return X_(e) === n && (n = n.ownerDocument.body), n;
}
function Vv(e, t) {
	let n = Y_(e);
	if (rv(e)) return n;
	if (!$_(e)) {
		let t = uv(e);
		for (; t && !sv(t);) {
			if (Q_(t) && !zv(t)) return t;
			t = uv(t);
		}
		return n;
	}
	let r = Bv(e, t);
	for (; r && nv(r) && zv(r);) r = Bv(r, t);
	return r && sv(r) && zv(r) && !iv(r) ? n : r || av(e) || n;
}
function Hv(e) {
	return cv(e).direction === "rtl";
}
function Uv(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function Wv(e, t, n) {
	let r = null, i, a = X_(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = D_(d), h = D_(a.clientWidth - (u + f)), g = D_(a.clientHeight - (d + p)), _ = D_(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: o_(0, c, 1) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!Uv(l, e.getBoundingClientRect())) return s();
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
	let c = Y_(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function Gv(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = xv(e), u = i || a ? [...l ? fv(l) : [], ...t ? fv(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? Wv(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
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
		let t = Tv(e);
		v && !Uv(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var Kv, qv, Jv, Yv, Xv, Zv, Qv, $v, ey, ty, ny, ry, iy = t((() => {
	K_(), A_(), yv(), Kv = /*#__PURE__*/ O_(0), qv = 25, Jv = async function(e) {
		let t = this.getOffsetParent || Vv, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: Rv(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, Yv = {
		convertOffsetParentRelativeRectToViewportRelativeRect: kv,
		getDocumentElement: X_,
		getClippingRect: Iv,
		getOffsetParent: Vv,
		getElementRects: Jv,
		getClientRects: Av,
		getDimensions: Lv,
		getScale: Sv,
		isElement: Q_,
		isRTL: Hv
	}, Xv = H_, Zv = U_, Qv = z_, $v = G_, ey = B_, ty = R_, ny = W_, ry = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...Yv,
			...i.platform,
			_c: r
		};
		return L_(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function ay(e) {
	return typeof e == "object" && !!e && "$el" in e;
}
function oy(e) {
	if (ay(e)) {
		let t = e.$el;
		return Z_(t) && J_(t) === "#comment" ? null : t;
	}
	return e;
}
function sy(e) {
	return {
		name: "arrow",
		options: e,
		fn(t) {
			let n = oy(Et(e.element));
			return n == null ? {} : ty({
				element: n,
				padding: e.padding
			}).fn(t);
		}
	};
}
function cy(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function ly(e, t) {
	let n = cy(e);
	return Math.round(t * n) / n;
}
function uy(e, t, n) {
	n === void 0 && (n = {});
	let r = n.whileElementsMounted, i = X(() => Et(n.open) ?? !0), a = X(() => Et(n.middleware)), o = X(() => Et(n.placement) ?? "bottom"), s = X(() => Et(n.strategy) ?? "absolute"), c = X(() => Et(n.transform) ?? !0), l = X(() => oy(e.value)), u = X(() => oy(t.value)), d = /* @__PURE__ */ F(0), f = /* @__PURE__ */ F(0), p = /* @__PURE__ */ F(s.value), m = /* @__PURE__ */ F(o.value), h = /* @__PURE__ */ Ct({}), g = /* @__PURE__ */ F(!1), _ = X(() => {
		let e = {
			position: p.value,
			left: "0",
			top: "0"
		};
		if (!u.value) return e;
		let t = ly(u.value, d.value), n = ly(u.value, f.value);
		return c.value ? {
			...e,
			transform: "translate(" + t + "px, " + n + "px)",
			...cy(u.value) >= 1.5 && { willChange: "transform" }
		} : {
			position: p.value,
			left: t + "px",
			top: n + "px"
		};
	}), v;
	function y() {
		if (l.value == null || u.value == null) return;
		let e = i.value;
		ry(l.value, u.value, {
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
	return R([
		a,
		o,
		s,
		i
	], y, { flush: "sync" }), R([l, u], x, { flush: "sync" }), R(i, S, { flush: "sync" }), Me() && Ne(b), {
		x: /* @__PURE__ */ mt(d),
		y: /* @__PURE__ */ mt(f),
		strategy: /* @__PURE__ */ mt(p),
		placement: /* @__PURE__ */ mt(m),
		middlewareData: /* @__PURE__ */ mt(h),
		isPositioned: /* @__PURE__ */ mt(g),
		floatingStyles: _,
		update: y
	};
}
var dy = t((() => {
	iy(), yv(), Z();
})), fy, py, my, hy = t((() => {
	qd(), of(), tp(), Np(), Kg(), $g(), a_(), Z(), dy(), fy = ["dir"], py = {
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
	}, my = /* @__PURE__ */ z({
		inheritAttrs: !1,
		__name: "PopperContent",
		props: /* @__PURE__ */ Br({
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
			...py
		}),
		emits: ["placed"],
		setup(e, { emit: t }) {
			let n = e, r = t, a = Hg(n.scope), { forwardRef: o, currentElement: s } = af(), c = Kd(X(() => n.dir)), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ F(), { width: d, height: f } = ep(u), p = X(() => n.side + (n.align === "center" ? "" : `-${n.align}`)), m = X(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				...n.collisionPadding
			}), h = X(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = X(() => ({
				padding: m.value,
				boundary: h.value.filter(n_),
				altBoundary: h.value.length > 0
			})), _ = X(() => ({
				mainAxis: n.sideFlip,
				crossAxis: n.alignFlip,
				fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
			})), v = X(() => [
				Xv({
					mainAxis: n.sideOffset + f.value,
					alignmentAxis: n.alignOffset
				}),
				n.prioritizePosition && n.avoidCollisions && Qv({
					...g.value,
					..._.value
				}),
				n.avoidCollisions && Zv({
					mainAxis: !0,
					crossAxis: !!n.prioritizePosition,
					limiter: n.sticky === "partial" ? ny() : void 0,
					...g.value
				}),
				!n.prioritizePosition && n.avoidCollisions && Qv({
					...g.value,
					..._.value
				}),
				$v({
					...g.value,
					apply: ({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--reka-popper-available-width", `${n}px`), o.setProperty("--reka-popper-available-height", `${r}px`), o.setProperty("--reka-popper-anchor-width", `${i}px`), o.setProperty("--reka-popper-anchor-height", `${a}px`);
					}
				}),
				u.value && sy({
					element: u.value,
					padding: n.arrowPadding
				}),
				r_({
					arrowWidth: d.value,
					arrowHeight: f.value,
					dir: c.value
				}),
				n.hideWhenDetached && ey({
					strategy: "referenceHidden",
					...g.value
				})
			]), y = /* @__PURE__ */ F(!1);
			Er(() => y.value = !0), Tr(() => y.value = !1);
			let { floatingStyles: b, placement: x, isPositioned: S, middlewareData: C, update: w } = uy(X(() => n.present && !y.value ? n.reference ?? a.anchor.value : void 0), l, {
				strategy: n.positionStrategy,
				placement: p,
				whileElementsMounted: (...e) => Gv(...e, {
					layoutShift: !n.disableUpdateOnLayoutShift,
					animationFrame: n.updatePositionStrategy === "always"
				}),
				middleware: v
			}), T = X(() => i_(x.value)[0]), E = X(() => i_(x.value)[1]);
			$n(() => {
				S.value && r("placed");
			});
			let D = X(() => {
				let e = C.value.arrow?.centerOffset !== 0;
				return n.hideShiftedArrow && e;
			});
			Qn(() => {
				s.value && l.value && (l.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
			});
			let O = X(() => b.value.position), ee = X(() => b.value.left), k = X(() => b.value.top), A = X(() => S.value ? b.value.transform : "translate(0, -200%)"), j = X(() => b.value.willChange), M = X(() => [C.value.transformOrigin?.x, C.value.transformOrigin?.y].join(" ")), te = X(() => !!C.value.hide?.referenceHidden), N = X(() => C.value.arrow?.x ?? 0), ne = X(() => C.value.arrow?.y ?? 0);
			return Qg({
				placedSide: T,
				onArrowChange: (e) => u.value = e,
				arrowX: N,
				arrowY: ne,
				shouldHideArrow: D
			}), (e, t) => (H(), U("div", {
				ref_key: "floatingRef",
				ref: l,
				"data-reka-popper-content-wrapper": "",
				dir: I(c),
				style: i({
					position: O.value,
					left: ee.value,
					top: k.value,
					transform: A.value,
					...j.value && { willChange: j.value },
					minWidth: "max-content",
					"--reka-popper-transform-origin": M.value,
					...te.value && {
						visibility: "hidden",
						pointerEvents: "none"
					}
				})
			}, [n.memoDependencies ? na([
				n.asChild,
				n.as,
				T.value,
				E.value,
				I(c),
				I(S),
				...Object.values(e.$attrs),
				...n.memoDependencies
			], () => (H(), W(I(Mp), Hi({
				key: 0,
				ref: I(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: I(c),
				style: { animation: I(S) ? void 0 : "none" }
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			])), t, 0) : (H(), W(I(Mp), Hi({
				key: 1,
				ref: I(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: I(c),
				style: { animation: I(S) ? void 0 : "none" }
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			]))], 12, fy));
		}
	});
})), gy, _y = t((() => {
	Kg(), Z(), gy = /* @__PURE__ */ z({
		inheritAttrs: !1,
		__name: "PopperRoot",
		props: { scope: {
			type: String,
			required: !1
		} },
		setup(e) {
			let t = e, n = /* @__PURE__ */ F();
			return Ug({
				anchor: n,
				onAnchorChange: (e) => n.value = e
			}, t.scope), (e, t) => V(e.$slots, "default");
		}
	});
}));
Td(), Z();
function vy(e) {
	let t = Cd({ nonce: /* @__PURE__ */ F() });
	return X(() => e?.value || t.nonce?.value);
}
sd(), qd(), Np(), Z(), Uu();
var [yy, by] = /*#__PURE__*/ ad("RovingFocusGroup"), xy = Symbol("RovingFocusGroupNoActiveItem");
function Sy(e) {
	Yn(xy, e);
}
var Cy = /* @__PURE__ */ z({
	__name: "RovingFocusGroup",
	props: {
		orientation: {
			type: String,
			required: !1,
			default: void 0
		},
		dir: {
			type: String,
			required: !1
		},
		loop: {
			type: Boolean,
			required: !1,
			default: !1
		},
		currentTabStopId: {
			type: [String, null],
			required: !1
		},
		defaultCurrentTabStopId: {
			type: String,
			required: !1
		},
		preventScrollOnEntryFocus: {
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
		}
	},
	emits: ["entryFocus", "update:currentTabStopId"],
	setup(e, { expose: t, emit: n }) {
		let r = e, i = n, { loop: a, orientation: o, dir: s } = /* @__PURE__ */ kt(r), c = Kd(s), l = zu(r, "currentTabStopId", i, {
			defaultValue: r.defaultCurrentTabStopId,
			passive: r.currentTabStopId === void 0
		}), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(0), { getItems: p, CollectionSlot: m } = _h({ isProvider: !0 });
		function h(e) {
			let t = !d.value;
			if (e.currentTarget && e.target === e.currentTarget && t && !u.value) {
				let t = new CustomEvent(Fh, Ih);
				if (e.currentTarget.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
					let e = p().map((e) => e.ref).filter((e) => e.dataset.disabled !== "");
					Bh([
						e.find((e) => e.getAttribute("data-active") === ""),
						e.find((e) => e.getAttribute("data-highlighted") === ""),
						e.find((e) => e.id === l.value),
						...e
					].filter(Boolean), r.preventScrollOnEntryFocus);
				}
			}
			d.value = !1;
		}
		function g() {
			setTimeout(() => {
				d.value = !1;
			}, 1);
		}
		t({ getItems: p });
		let _ = Xn(xy, void 0);
		Yn(xy, void 0);
		let v;
		return by({
			loop: a,
			dir: c,
			orientation: o,
			currentTabStopId: l,
			tabStop: bh(() => l.value),
			getItems: p,
			onItemFocus: (e) => {
				l.value = e;
			},
			onItemShiftTab: () => {
				u.value = !0;
			},
			onFocusableItemAdd: () => {
				f.value++;
			},
			onFocusableItemRemove: () => {
				f.value--;
			},
			claimPreMountTabStop: (e, t) => !t && !_?.() ? !1 : (v ??= e, v === e)
		}), (t, n) => (H(), W(I(m), null, {
			default: L(() => [Y(I(Mp), {
				tabindex: u.value || f.value === 0 ? -1 : 0,
				"data-orientation": I(o),
				as: e.as,
				"as-child": e.asChild,
				dir: I(c),
				style: { outline: "none" },
				onMousedown: n[0] ||= (e) => d.value = !0,
				onMouseup: g,
				onFocus: h,
				onBlur: n[1] ||= (e) => u.value = !1
			}, {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}, 8, [
				"tabindex",
				"data-orientation",
				"as",
				"as-child",
				"dir"
			])]),
			_: 3
		}));
	}
});
zf(), Z();
function wy(e) {
	let t = yy(), n = Rf(), r = () => e.tabStopId?.() || n, i = () => e.focusable?.() ?? !0, a = /* @__PURE__ */ Ct(!1), o = i() && t.claimPreMountTabStop(r(), !!e.active?.()), s = new Sh(t.tabStop);
	Ne(() => s.release());
	let c = () => s.read(r()) || o && !t.tabStop.active && !a.value, l = !1, u = (e) => {
		e !== l && (l = e, e ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
	};
	za(() => {
		a.value = !0, u(i());
	}), R(i, (e) => {
		a.value && u(e);
	}), Ua(() => u(!1));
	function d(n) {
		if (n.defaultPrevented) return;
		if (n.key === "Tab" && n.shiftKey) {
			t.onItemShiftTab();
			return;
		}
		if (n.target !== n.currentTarget) return;
		let r = zh(n, t.orientation.value, t.dir.value);
		if (r !== void 0) {
			if (n.metaKey || n.ctrlKey || n.altKey || !e.allowShiftKey?.() && n.shiftKey) return;
			n.preventDefault();
			let i = t.getItems().map((e) => e.ref);
			if (r === "last") i.reverse();
			else if (r === "prev" || r === "next") {
				r === "prev" && i.reverse();
				let e = i.indexOf(n.currentTarget);
				i = t.loop.value ? Vh(i, e + 1) : i.slice(e + 1);
			}
			Ln(() => Bh(i));
		}
	}
	let f, p = (e) => {
		e !== f && (f?.removeEventListener("keydown", d), f = e, e?.addEventListener("keydown", d));
	};
	Ha(() => p(void 0));
	let m = () => p(e.element.value ?? void 0);
	za(m), Va(m), gh(e.element, () => e.value?.());
	function h(e) {
		i() ? t.onItemFocus(r()) : e.preventDefault();
	}
	function g() {
		t.onItemFocus(r());
	}
	function _(e) {
		p(e.currentTarget);
	}
	return { attrs: () => ({
		[ih]: "",
		tabindex: c() ? 0 : -1,
		"data-orientation": t.orientation.value,
		"data-active": e.active?.() ? "" : void 0,
		"data-disabled": i() ? void 0 : "",
		onMousedown: h,
		onFocus: g,
		onFocusin: _
	}) };
}
of(), Np(), Z();
var Ty = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "RovingFocusItem",
	props: {
		tabStopId: {
			type: String,
			required: !1
		},
		focusable: {
			type: Boolean,
			required: !1,
			default: !0
		},
		active: {
			type: Boolean,
			required: !1
		},
		allowShiftKey: {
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
			default: "span"
		}
	},
	setup(e) {
		let t = e, n = Lr(), { forwardRef: r, currentElement: i } = af(), a = wy({
			element: i,
			tabStopId: () => t.tabStopId,
			focusable: () => t.focusable,
			active: () => t.active,
			allowShiftKey: () => t.allowShiftKey,
			value: () => n.value
		});
		function o() {
			let e = n;
			if ("value" in e) {
				let { value: t, ...n } = e;
				e = n;
			}
			return Hi(e, a.attrs());
		}
		return (t, n) => (H(), W(I(Mp), Hi(o(), {
			ref: I(r),
			as: e.as,
			"as-child": e.asChild
		}), {
			default: L(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, ["as", "as-child"]));
	}
});
sd(), Z();
var [Ey, Dy] = /*#__PURE__*/ ad("FieldRoot"), Oy, ky, Ay, jy = t((() => {
	sd(), Tf(), fp(), _y(), Z(), Uu(), [Oy, ky] = /*#__PURE__*/ ad("PopoverRoot"), Ay = /* @__PURE__ */ z({
		__name: "PopoverRoot",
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
			modal: {
				type: Boolean,
				required: !1,
				default: !1
			},
			unmountOnHide: {
				type: Boolean,
				required: !1,
				default: !0
			}
		},
		emits: ["update:open"],
		setup(e, { emit: t }) {
			let n = e, r = t, { modal: i, unmountOnHide: a } = /* @__PURE__ */ kt(n), o = zu(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			return xf("popover", ky(ap({
				contentId: "",
				triggerId: "",
				modal: i,
				open: o,
				unmountOnHide: a,
				onOpenChange: (e) => {
					o.value = e;
				},
				onOpenToggle: () => {
					o.value = !o.value;
				},
				triggerElement: /* @__PURE__ */ F(),
				hasCustomAnchor: /* @__PURE__ */ F(!1)
			}, ["triggerId", "contentId"])), n), (e, t) => (H(), W(I(gy), { scope: "popover" }, {
				default: L(() => [V(e.$slots, "default", {
					open: I(o),
					close: () => o.value = !1
				})]),
				_: 3
			}));
		}
	});
})), My, Ny = t((() => {
	$d(), of(), cf(), fp(), km(), Im(), hy(), jy(), Z(), Cu(), My = /* @__PURE__ */ z({
		__name: "PopoverContentImpl",
		props: {
			trapFocus: {
				type: Boolean,
				required: !1
			},
			present: {
				type: Boolean,
				required: !1,
				default: !0
			},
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
			disableOutsidePointerEvents: {
				type: Boolean,
				required: !1
			}
		},
		emits: [
			"escapeKeyDown",
			"pointerDownOutside",
			"focusOutside",
			"interactOutside",
			"openAutoFocus",
			"closeAutoFocus"
		],
		setup(e, { emit: t }) {
			let n = e, r = t, i = sf(lu(n, "trapFocus", "disableOutsidePointerEvents", "present")), { forwardRef: a, currentElement: o } = af(), s = Oy();
			return sp(s, o), lp(s, o), Xd(() => n.present), (t, n) => (H(), W(I(Fm), {
				"as-child": "",
				loop: "",
				trapped: e.trapFocus,
				present: e.present,
				onMountAutoFocus: n[5] ||= (e) => r("openAutoFocus", e),
				onUnmountAutoFocus: n[6] ||= (e) => r("closeAutoFocus", e)
			}, {
				default: L(() => [Y(I(Om), {
					"as-child": "",
					present: I(s).open.value && e.present,
					"disable-outside-pointer-events": e.disableOutsidePointerEvents,
					onPointerDownOutside: n[0] ||= (e) => r("pointerDownOutside", e),
					onInteractOutside: n[1] ||= (e) => r("interactOutside", e),
					onEscapeKeyDown: n[2] ||= (e) => r("escapeKeyDown", e),
					onFocusOutside: n[3] ||= (e) => r("focusOutside", e),
					onDismiss: n[4] ||= (e) => I(s).onOpenChange(!1)
				}, {
					default: L(() => [Y(I(my), Hi(I(i), {
						id: I(s).contentId,
						ref: I(a),
						scope: "popover",
						present: e.present,
						"data-state": I(s).open.value ? "open" : "closed",
						"aria-labelledby": I(s).triggerId,
						style: {
							"--reka-popover-content-transform-origin": "var(--reka-popper-transform-origin)",
							"--reka-popover-content-available-width": "var(--reka-popper-available-width)",
							"--reka-popover-content-available-height": "var(--reka-popper-available-height)",
							"--reka-popover-trigger-width": "var(--reka-popper-anchor-width)",
							"--reka-popover-trigger-height": "var(--reka-popper-anchor-height)"
						},
						role: "dialog"
					}), {
						default: L(() => [V(t.$slots, "default")]),
						_: 3
					}, 16, [
						"id",
						"present",
						"data-state",
						"aria-labelledby"
					])]),
					_: 3
				}, 8, ["present", "disable-outside-pointer-events"])]),
				_: 3
			}, 8, ["trapped", "present"]));
		}
	});
})), Py, Fy = t((() => {
	Fd(), of(), uf(), Lf(), vm(), jy(), Ny(), Z(), Py = /* @__PURE__ */ z({
		__name: "PopoverContentModal",
		props: {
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
			disableOutsidePointerEvents: {
				type: Boolean,
				required: !1
			},
			present: {
				type: Boolean,
				required: !1,
				default: !0
			}
		},
		emits: [
			"escapeKeyDown",
			"pointerDownOutside",
			"focusOutside",
			"interactOutside",
			"openAutoFocus",
			"closeAutoFocus"
		],
		setup(e, { emit: t }) {
			let n = e, r = t, i = Oy(), a = /* @__PURE__ */ F(!1), o = Ad(n.present);
			R(() => n.present, (e) => {
				o.value = e;
			});
			let s = lf(n, r), { forwardRef: c, currentElement: l } = af();
			return If(X(() => i.open.value && n.present ? l.value : void 0)), R(() => n.present, (e, t) => {
				!e && t && (!a.value && !em(l.value ?? null) && i.triggerElement.value?.focus(), a.value = !1);
			}), (e, t) => (H(), W(My, Hi(I(s), {
				ref: I(c),
				"trap-focus": I(i).open.value,
				"disable-outside-pointer-events": "",
				onCloseAutoFocus: t[0] ||= (e) => {
					e.defaultPrevented || (e.preventDefault(), !a.value && !I(em)(e.target) && I(i).triggerElement.value?.focus());
				},
				onPointerDownOutside: t[1] ||= (e) => {
					let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0, r = t.button === 2 || n;
					a.value = r;
				},
				onFocusOutside: t[2] ||= Sc(() => {}, ["prevent"])
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, ["trap-focus"]));
		}
	});
})), Iy = /* @__PURE__ */ n({ default: () => Py }), Ly = t((() => {
	Fy();
})), Ry, zy = t((() => {
	of(), uf(), vm(), jy(), Ny(), Z(), Ry = /* @__PURE__ */ z({
		__name: "PopoverContentNonModal",
		props: {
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
			disableOutsidePointerEvents: {
				type: Boolean,
				required: !1
			},
			present: {
				type: Boolean,
				required: !1,
				default: !0
			}
		},
		emits: [
			"escapeKeyDown",
			"pointerDownOutside",
			"focusOutside",
			"interactOutside",
			"openAutoFocus",
			"closeAutoFocus"
		],
		setup(e, { emit: t }) {
			let n = e, r = t, i = Oy(), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), s = lf(n, r), { forwardRef: c, currentElement: l } = af();
			return R(() => n.present, (e, t) => {
				!e && t && (!a.value && !em(l.value ?? null) && i.triggerElement.value?.focus(), a.value = !1, o.value = !1);
			}), (e, t) => (H(), W(My, Hi(I(s), {
				ref: I(c),
				"trap-focus": !1,
				"disable-outside-pointer-events": !1,
				onCloseAutoFocus: t[0] ||= (e) => {
					e.defaultPrevented || (!a.value && !I(em)(e.target) && I(i).triggerElement.value?.focus(), e.preventDefault()), a.value = !1, o.value = !1;
				},
				onInteractOutside: t[1] ||= async (e) => {
					e.defaultPrevented || (a.value = !0, e.detail.originalEvent.type === "pointerdown" && (o.value = !0));
					let t = e.target;
					I(i).triggerElement.value?.contains(t) && e.preventDefault(), e.detail.originalEvent.type === "focusin" && o.value && e.preventDefault();
				}
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), By = /* @__PURE__ */ n({ default: () => Ry }), Vy = t((() => {
	zy();
}));
of(), uf(), zf(), jy(), Z();
var Hy = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => (Ly(), Iy)).then((e) => e.default),
	suspensible: !1
}), Uy = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => (Vy(), By)).then((e) => e.default),
	suspensible: !1
}), Wy = /* @__PURE__ */ z({
	__name: "PopoverContent",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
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
		disableOutsidePointerEvents: {
			type: Boolean,
			required: !1
		}
	},
	emits: [
		"escapeKeyDown",
		"pointerDownOutside",
		"focusOutside",
		"interactOutside",
		"openAutoFocus",
		"closeAutoFocus"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = Oy(), a = lf(n, r), { forwardRef: o } = af();
		i.contentId ||= Rf(void 0, "reka-popover-content");
		let s = X(() => n.forceMount || !i.unmountOnHide.value), c = X(() => !n.forceMount && !i.unmountOnHide.value), l = X(() => c.value ? "kept" : null), u = X(() => i.modal.value ? Hy : Uy);
		return (e, t) => (H(), W(I(bp), {
			present: I(i).open.value,
			"force-mount": s.value
		}, {
			default: L(({ present: t }) => [qn((H(), W(jr(u.value), Hi(I(a), {
				ref: I(o),
				present: !s.value || t
			}), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, ["present"])), [[
				I($p),
				!c.value || t,
				l.value
			]])]),
			_: 3
		}, 8, ["present", "force-mount"]));
	}
});
// node_modules/reka-ui/dist/Popover/PopoverPortal.js
Z();
var Gy = /* @__PURE__ */ z({
	__name: "PopoverPortal",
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
		return (e, n) => (H(), W(I(eh), s(Ii(t)), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
of(), zf(), fp(), Np(), jy(), Z();
var Ky = /* @__PURE__ */ z({
	__name: "PopoverTrigger",
	props: {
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
		let t = e, n = Oy(), { forwardRef: r, currentElement: i } = af();
		op(n, i, () => Rf(void 0, "reka-popover-trigger")), n.contentId ||= Rf(void 0, "reka-popover-content");
		let a = up(n);
		return za(() => {
			n.triggerElement.value = i.value;
		}), (i, o) => (H(), W(jr(I(n).hasCustomAnchor.value ? I(Mp) : I(qg)), {
			scope: I(n).hasCustomAnchor.value ? void 0 : "popover",
			"as-child": ""
		}, {
			default: L(() => [Y(I(Mp), {
				id: I(n).triggerId,
				ref: I(r),
				type: e.as === "button" ? "button" : void 0,
				"aria-haspopup": "dialog",
				"aria-expanded": I(n).open.value,
				"aria-controls": I(n).open.value ? I(a) : void 0,
				"data-state": I(n).open.value ? "open" : "closed",
				as: e.as,
				"as-child": t.asChild,
				onClick: I(n).onOpenToggle
			}, {
				default: L(() => [V(i.$slots, "default")]),
				_: 3
			}, 8, [
				"id",
				"type",
				"aria-expanded",
				"aria-controls",
				"data-state",
				"as",
				"as-child",
				"onClick"
			])]),
			_: 3
		}, 8, ["scope"]));
	}
});
sd(), vd(), of(), Np(), Z(), Uu();
var qy = 100, [Jy, Yy] = /*#__PURE__*/ ad("ProgressRoot"), Xy = (e) => typeof e == "number";
function Zy(e, t) {
	return _d(e) || Xy(e) && !Number.isNaN(e) && e <= t && e >= 0 ? e : (console.error(`Invalid prop \`value\` of value \`${e}\` supplied to \`ProgressRoot\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${qy} if no \`max\` prop is set)
  - \`null\`  or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`), null);
}
function Qy(e) {
	return Xy(e) && !Number.isNaN(e) && e > 0 ? e : (console.error(`Invalid prop \`max\` of value \`${e}\` supplied to \`ProgressRoot\`. Only numbers greater than 0 are valid max values. Defaulting to \`${qy}\`.`), qy);
}
var $y = /* @__PURE__ */ z({
	__name: "ProgressRoot",
	props: {
		modelValue: {
			type: [Number, null],
			required: !1
		},
		max: {
			type: Number,
			required: !1,
			default: qy
		},
		getValueLabel: {
			type: Function,
			required: !1,
			default: (e, t) => Xy(e) ? `${Math.round(e / t * qy)}%` : void 0
		},
		getValueText: {
			type: Function,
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
		}
	},
	emits: ["update:modelValue", "update:max"],
	setup(e, { emit: t }) {
		let n = e, r = t;
		af();
		let i = zu(n, "modelValue", r), a = X(() => Qy(n.max)), o = X(() => Zy(i.value, a.value));
		Qn(() => {
			a.value !== n.max && r("update:max", a.value);
		}), $n(() => {
			o.value !== i.value && (i.value = o.value);
		});
		let s = X(() => _d(o.value) ? "indeterminate" : o.value === a.value ? "complete" : "loading");
		return Yy({
			modelValue: o,
			max: a,
			progressState: s
		}), (t, n) => (H(), W(I(Mp), {
			"as-child": e.asChild,
			as: e.as,
			"aria-valuemax": a.value,
			"aria-valuemin": 0,
			"aria-valuenow": Xy(o.value) ? o.value : void 0,
			"aria-valuetext": e.getValueText?.(o.value, a.value),
			"aria-label": e.getValueLabel(o.value, a.value),
			role: "progressbar",
			"data-state": s.value,
			"data-value": o.value ?? void 0,
			"data-max": a.value
		}, {
			default: L(() => [V(t.$slots, "default", { modelValue: o.value })]),
			_: 3
		}, 8, [
			"as-child",
			"as",
			"aria-valuemax",
			"aria-valuenow",
			"aria-valuetext",
			"aria-label",
			"data-state",
			"data-value",
			"data-max"
		]));
	}
});
of(), Np(), Z();
var eb = /* @__PURE__ */ z({
	__name: "ProgressIndicator",
	props: {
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
		}
	},
	setup(e) {
		let t = e, n = Jy();
		return af(), (e, r) => (H(), W(I(Mp), Hi(t, {
			"data-state": I(n).progressState.value,
			"data-value": I(n).modelValue?.value ?? void 0,
			"data-max": I(n).max.value
		}), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, [
			"data-state",
			"data-value",
			"data-max"
		]));
	}
});
// node_modules/reka-ui/dist/Select/utils.js
Zu();
var tb = [
	" ",
	"Enter",
	"ArrowUp",
	"ArrowDown"
], nb = [" ", "Enter"];
function rb(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => ib(e, t, n)) : ib(e, t, n);
}
function ib(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Ku(e, t);
}
function ab(e) {
	return e == null || e === "" || Array.isArray(e) && e.length === 0;
}
sd(), vd(), qd(), tf(), Tf(), fp(), _y(), Z(), Uu();
var ob = ["value"], sb = ["selected"], [cb, lb] = /*#__PURE__*/ ad("SelectRoot"), ub = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "SelectRoot",
	props: {
		open: {
			type: Boolean,
			required: !1,
			default: void 0
		},
		defaultOpen: {
			type: Boolean,
			required: !1
		},
		defaultValue: {
			type: null,
			required: !1
		},
		modelValue: {
			type: null,
			required: !1,
			default: void 0
		},
		nullableValue: {
			type: String,
			required: !1,
			default: ""
		},
		by: {
			type: [String, Function],
			required: !1
		},
		dir: {
			type: String,
			required: !1
		},
		multiple: {
			type: Boolean,
			required: !1
		},
		autocomplete: {
			type: String,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		name: {
			type: String,
			required: !1
		},
		required: {
			type: Boolean,
			required: !1
		}
	},
	emits: ["update:modelValue", "update:open"],
	setup(e, { emit: t }) {
		let n = e, r = t, { multiple: i, dir: a } = /* @__PURE__ */ kt(n), o = Ey(null), s = X(() => n.name ?? o?.name.value), c = X(() => o ? n.required || o.required.value : n.required), l = X(() => !!(n.disabled || o?.disabled.value)), u = zu(n, "modelValue", r, {
			defaultValue: n.defaultValue ?? (i.value ? [] : void 0),
			passive: n.modelValue === void 0,
			deep: !0
		}), d = zu(n, "open", r, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), f = /* @__PURE__ */ F(), p = /* @__PURE__ */ F(), m = /* @__PURE__ */ F({
			x: 0,
			y: 0
		}), h = X(() => i.value && Array.isArray(u.value) ? u.value?.length === 0 : _d(u.value));
		R(u, () => {
			o?.reportControlState({ filled: !h.value });
		}), _h({ isProvider: !0 });
		let g = Kd(a), _ = ef(f), v = /* @__PURE__ */ F(/* @__PURE__ */ new Set()), y = /* @__PURE__ */ F(), b = X(() => `${i.value ? "multiple" : "single"}:${Array.from(v.value).map((e) => e.value).join(";")}`);
		R([i, u], ([e, t], [n, r]) => {
			e !== n && t !== r && y.value?.selectElement?.dispatchEvent(new Event("change", { bubbles: !0 }));
		}, { flush: "post" });
		function x(e) {
			let t;
			if (i.value) {
				let r = Array.isArray(u.value) ? [...u.value] : [], i = r.findIndex((t) => ib(t, e, n.by));
				i === -1 ? r.push(e) : r.splice(i, 1), t = [...r];
			} else t = e;
			u.value = t, o?.handleControlInput({ value: t });
		}
		let S = /* @__PURE__ */ new Map();
		function C(e) {
			return e === null || typeof e == "string" || typeof e == "number" || typeof e == "boolean" || typeof e == "bigint";
		}
		function w(e) {
			return typeof e == "string" || n.by === void 0 && C(e);
		}
		function T(e) {
			if (e !== void 0) {
				if (w(e)) {
					let t = S.get(e);
					return t && (/* @__PURE__ */ bt(v.value)).has(t) ? t : void 0;
				}
				for (let t of v.value) if (rb(e, t.value, n.by)) return t;
			}
		}
		function E(e) {
			let t = /* @__PURE__ */ bt(e);
			v.value.delete(t), S.get(t.value) === t && S.delete(t.value);
		}
		return xf("select", lb(ap({
			triggerElement: f,
			onTriggerChange: (e) => {
				f.value = e;
			},
			valueElement: p,
			onValueElementChange: (e) => {
				p.value = e;
			},
			contentId: "",
			modelValue: u,
			onValueChange: x,
			by: n.by,
			open: d,
			multiple: i,
			required: c,
			onOpenChange: (e) => {
				d.value = e;
			},
			dir: g,
			triggerPointerDownPosRef: m,
			disabled: l,
			isEmptyModelValue: h,
			optionsSet: v,
			onOptionAdd: (e) => {
				let t = T(e.value);
				t && E(t), v.value.add(e), C(e.value) && S.set(e.value, /* @__PURE__ */ bt(e));
			},
			onOptionRemove: (e) => {
				let t = T(e.value);
				t && E(t);
			}
		}, ["contentId"])), n), (t, n) => (H(), W(I(gy), { scope: "select" }, {
			default: L(() => [V(t.$slots, "default", {
				modelValue: I(u),
				open: I(d)
			}), I(_) && s.value ? (H(), W(db, {
				key: b.value,
				ref_key: "bubbleSelect",
				ref: y,
				"aria-hidden": "true",
				tabindex: "-1",
				multiple: I(i),
				required: c.value,
				name: s.value,
				autocomplete: e.autocomplete,
				disabled: l.value,
				value: I(u)
			}, {
				default: L(() => [I(_d)(I(u)) ? (H(), U("option", {
					key: 0,
					value: e.nullableValue,
					selected: ""
				}, null, 8, ob)) : q("v-if", !0), (H(!0), U(J, null, B(Array.from(v.value), (t) => (H(), U("option", Hi({ key: t.value ?? "" }, { ref_for: !0 }, t, { selected: I(i) ? I(rb)(I(u), t.value, e.by) : void 0 }), null, 16, sb))), 128))]),
				_: 1
			}, 8, [
				"multiple",
				"required",
				"name",
				"autocomplete",
				"disabled",
				"value"
			])) : q("v-if", !0)]),
			_: 3
		}));
	}
});
Th(), Z();
var db = /* @__PURE__ */ z({
	__name: "BubbleSelect",
	props: {
		autocomplete: {
			type: String,
			required: !1
		},
		autofocus: {
			type: Boolean,
			required: !1
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		form: {
			type: String,
			required: !1
		},
		multiple: {
			type: Boolean,
			required: !1
		},
		name: {
			type: String,
			required: !1
		},
		required: {
			type: Boolean,
			required: !1
		},
		size: {
			type: Number,
			required: !1
		},
		value: {
			type: null,
			required: !1
		}
	},
	setup(e, { expose: t }) {
		let n = e, r = /* @__PURE__ */ F(), i = cb(), a = X(() => {
			if (!n.multiple) return n;
			let { value: e, ...t } = n;
			return t;
		});
		R(() => n.value, (e, t) => {
			let i = window.HTMLSelectElement.prototype, a = Object.getOwnPropertyDescriptor(i, "value").set;
			if (e !== t && a && r.value) {
				let t = new Event("change", { bubbles: !0 });
				n.multiple || a.call(r.value, e), r.value.dispatchEvent(t);
			}
		}, { flush: n.multiple ? "post" : "pre" }), t({ selectElement: r });
		function o(e) {
			i.onValueChange(e.target.value);
		}
		return (t, n) => (H(), W(I(wh), {
			"as-child": "",
			"aria-label": e.name || void 0
		}, {
			default: L(() => [G("select", Hi({
				ref_key: "selectElement",
				ref: r
			}, a.value, { onInput: o }), [V(t.$slots, "default")], 16)]),
			_: 3
		}, 8, ["aria-label"]));
	}
});
cf(), hy(), Z();
var fb = /* @__PURE__ */ z({
	__name: "SelectPopperPosition",
	props: {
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
			required: !1,
			default: "start"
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
			required: !1,
			default: 10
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
		}
	},
	setup(e) {
		let t = sf(e);
		return (e, n) => (H(), W(I(my), Hi({ scope: "select" }, I(t), { style: {
			boxSizing: "border-box",
			"--reka-select-content-transform-origin": "var(--reka-popper-transform-origin)",
			"--reka-select-content-available-width": "var(--reka-popper-available-width)",
			"--reka-select-content-available-height": "var(--reka-popper-available-height)",
			"--reka-select-trigger-width": "var(--reka-popper-anchor-width)",
			"--reka-select-trigger-height": "var(--reka-popper-anchor-height)"
		} }), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
sd(), Fd(), $d(), of(), cf(), Lf(), fp(), _p(), vm(), km(), Im(), Z(), Uu();
var pb = {
	onViewportChange: () => {},
	itemTextRefCallback: () => {},
	itemRefCallback: () => {}
}, [mb, hb] = /*#__PURE__*/ ad("SelectContent"), gb = /* @__PURE__ */ z({
	__name: "SelectContentImpl",
	props: {
		position: {
			type: String,
			required: !1,
			default: "item-aligned"
		},
		bodyLock: {
			type: Boolean,
			required: !1,
			default: !0
		},
		loop: {
			type: Boolean,
			required: !1
		},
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
			required: !1,
			default: "start"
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
		disableOutsidePointerEvents: {
			type: Boolean,
			required: !1,
			default: !0
		}
	},
	emits: [
		"closeAutoFocus",
		"escapeKeyDown",
		"pointerDownOutside"
	],
	setup(e, { emit: t }) {
		let n = e, r = t, i = cb();
		Xd(), Ad(n.bodyLock);
		let { CollectionSlot: a, getItems: o } = _h(), s = /* @__PURE__ */ F(), { forwardRef: c } = af();
		If(s), sp(i, s), lp(i, s);
		let { search: l, handleTypeaheadSearch: u } = mp(), d = /* @__PURE__ */ F(), f = /* @__PURE__ */ F(), p = /* @__PURE__ */ F(), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F(!1);
		function _() {
			f.value && s.value && Vm([f.value, s.value]);
		}
		R(m, () => {
			_();
		});
		let { onOpenChange: v, triggerPointerDownPosRef: y } = i;
		Qn((e) => {
			if (!s.value) return;
			let t = {
				x: 0,
				y: 0
			}, n = (e) => {
				t = {
					x: Math.abs(Math.round(e.pageX) - (y.value?.x ?? 0)),
					y: Math.abs(Math.round(e.pageY) - (y.value?.y ?? 0))
				};
			}, r = (e) => {
				e.pointerType !== "touch" && (t.x <= 10 && t.y <= 10 ? e.preventDefault() : s.value?.contains(e.target) || v(!1), document.removeEventListener("pointermove", n), y.value = null);
			};
			y.value !== null && (document.addEventListener("pointermove", n), document.addEventListener("pointerup", r, {
				capture: !0,
				once: !0
			})), e(() => {
				document.removeEventListener("pointermove", n), document.removeEventListener("pointerup", r, { capture: !0 });
			});
		});
		function b(e) {
			let t = e.ctrlKey || e.altKey || e.metaKey;
			if (e.key === "Tab" && e.preventDefault(), e.code === "Space") {
				if (l.value === "") return;
				e.preventDefault();
			}
			if (!t && e.key.length === 1 && u(e.key, o()), [
				"ArrowUp",
				"ArrowDown",
				"Home",
				"End"
			].includes(e.key)) {
				let t = [...o().map((e) => e.ref)];
				if (["ArrowUp", "End"].includes(e.key) && (t = t.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(e.key)) {
					let r = e.target, i = t.indexOf(r);
					t = n.loop ? hp(t, i + 1) : t.slice(i + 1);
				}
				setTimeout(() => Vm(t)), e.preventDefault();
			}
		}
		let x = lu(n, "loop"), S = sf(X(() => n.position === "popper" ? x : {}).value);
		return hb({
			content: s,
			viewport: d,
			onViewportChange: (e) => {
				d.value = e;
			},
			itemRefCallback: (e, t, n) => {
				let r = !h.value && !n, a = rb(i.modelValue.value, t, i.by);
				if (i.multiple.value) {
					if (g.value) return;
					(a || r) && (f.value = e, a && (g.value = !0));
				} else (a || r) && (f.value = e);
				r && (h.value = !0);
			},
			selectedItem: f,
			selectedItemText: p,
			onItemLeave: () => {
				s.value?.focus();
			},
			itemTextRefCallback: (e, t, n) => {
				let r = !h.value && !n;
				(rb(i.modelValue.value, t, i.by) || r) && (p.value = e);
			},
			focusSelectedItem: _,
			position: n.position,
			isPositioned: m,
			searchRef: l
		}), (t, n) => (H(), W(I(a), null, {
			default: L(() => [Y(I(Fm), {
				"as-child": "",
				onMountAutoFocus: n[6] ||= Sc(() => {}, ["prevent"]),
				onUnmountAutoFocus: n[7] ||= (e) => {
					r("closeAutoFocus", e), e.defaultPrevented || (I(em)(e.target) || I(i).triggerElement.value?.focus({ preventScroll: !0 }), e.preventDefault());
				}
			}, {
				default: L(() => [Y(I(Om), {
					"as-child": "",
					"disable-outside-pointer-events": e.disableOutsidePointerEvents,
					onFocusOutside: n[2] ||= Sc(() => {}, ["prevent"]),
					onDismiss: n[3] ||= (e) => I(i).onOpenChange(!1),
					onEscapeKeyDown: n[4] ||= (e) => r("escapeKeyDown", e),
					onPointerDownOutside: n[5] ||= (e) => r("pointerDownOutside", e)
				}, {
					default: L(() => [(H(), W(jr(e.position === "popper" ? fb : yb), Hi({
						...t.$attrs,
						...I(S)
					}, {
						id: I(i).contentId,
						ref: (e) => {
							if (I(c)(e), !e) return;
							let t = I(wu)(e);
							t?.hasAttribute("data-reka-popper-content-wrapper") ? s.value = t.firstElementChild : s.value = t;
						},
						role: "listbox",
						"data-state": I(i).open.value ? "open" : "closed",
						dir: I(i).dir.value,
						style: {
							display: "flex",
							flexDirection: "column",
							outline: "none"
						},
						onContextmenu: n[0] ||= Sc(() => {}, ["prevent"]),
						onPlaced: n[1] ||= (e) => m.value = !0,
						onKeydown: b
					}), {
						default: L(() => [V(t.$slots, "default")]),
						_: 3
					}, 16, [
						"id",
						"data-state",
						"dir",
						"onKeydown"
					]))]),
					_: 3
				}, 8, ["disable-outside-pointer-events"])]),
				_: 3
			})]),
			_: 3
		}));
	}
});
td(), sd(), of(), Np(), Z(), Uu();
var [_b, vb] = /*#__PURE__*/ ad("SelectItemAlignedPosition"), yb = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "SelectItemAlignedPosition",
	props: {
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
		}
	},
	emits: ["placed"],
	setup(e, { emit: t }) {
		let n = e, r = t, { getItems: a } = _h(), o = cb(), s = mb(), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!0), u = /* @__PURE__ */ F(), { forwardRef: d, currentElement: f } = af(), { viewport: p, selectedItem: m, selectedItemText: h, focusSelectedItem: g } = s;
		function _() {
			if (o.triggerElement.value && o.valueElement.value && u.value && f.value && p?.value && m?.value && h?.value) {
				let e = o.triggerElement.value.getBoundingClientRect(), t = f.value.getBoundingClientRect(), n = o.valueElement.value.getBoundingClientRect(), i = h.value.getBoundingClientRect();
				if (o.dir.value !== "rtl") {
					let r = i.left - t.left, a = n.left - r, o = e.left - a, s = e.width + o, c = Math.max(s, t.width), l = window.innerWidth - 10, d = ed(a, 10, Math.max(10, l - c));
					u.value.style.minWidth = `${s}px`, u.value.style.left = `${d}px`;
				} else {
					let r = t.right - i.right, a = window.innerWidth - n.right - r, o = window.innerWidth - e.right - a, s = e.width + o, c = Math.max(s, t.width), l = window.innerWidth - 10, d = ed(a, 10, Math.max(10, l - c));
					u.value.style.minWidth = `${s}px`, u.value.style.right = `${d}px`;
				}
				let s = a().map((e) => e.ref), l = window.innerHeight - 20, d = p.value.scrollHeight, g = window.getComputedStyle(f.value), _ = Number.parseInt(g.borderTopWidth, 10), v = Number.parseInt(g.paddingTop, 10), y = Number.parseInt(g.borderBottomWidth, 10), b = Number.parseInt(g.paddingBottom, 10), x = _ + v + d + b + y, S = Math.min(m.value.offsetHeight * 5, x), C = window.getComputedStyle(p.value), w = Number.parseInt(C.paddingTop, 10), T = Number.parseInt(C.paddingBottom, 10), E = e.top + e.height / 2 - 10, D = l - E, O = m.value.offsetHeight / 2, ee = m.value.offsetTop + O, k = _ + v + ee, A = x - k;
				if (k <= E) {
					let e = m.value === s.at(-1);
					u.value.style.bottom = "0px";
					let t = f.value.clientHeight - p.value.offsetTop - p.value.offsetHeight, n = k + Math.max(D, O + (e ? T : 0) + t + y);
					u.value.style.height = `${n}px`;
				} else {
					let e = m.value === s[0];
					u.value.style.top = "0px";
					let t = Math.max(E, _ + p.value.offsetTop + (e ? w : 0) + O) + A;
					u.value.style.height = `${t}px`, p.value.scrollTop = k - E + p.value.offsetTop;
				}
				u.value.style.margin = "10px 0", u.value.style.minHeight = `${S}px`, u.value.style.maxHeight = `${l}px`, r("placed"), requestAnimationFrame(() => c.value = !0);
			}
		}
		let v = /* @__PURE__ */ F("");
		za(async () => {
			await Ln(), _(), f.value && (v.value = window.getComputedStyle(f.value).zIndex);
		});
		function y(e) {
			e && l.value === !0 && (_(), g?.(), l.value = !1);
		}
		return Fu(o.triggerElement, () => {
			_();
		}), vb({
			contentWrapper: u,
			shouldExpandOnScrollRef: c,
			onScrollButtonChange: y
		}), (e, t) => (H(), U("div", {
			ref_key: "contentWrapperElement",
			ref: u,
			style: i({
				display: "flex",
				flexDirection: "column",
				position: "fixed",
				zIndex: v.value
			})
		}, [Y(I(Mp), Hi({
			ref: I(d),
			style: {
				boxSizing: "border-box",
				maxHeight: "100%"
			}
		}, {
			...e.$attrs,
			...n
		}), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16)], 4));
	}
});
// node_modules/reka-ui/dist/Select/SelectProvider.js
Z();
var bb = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "SelectProvider",
	props: { context: {
		type: Object,
		required: !0
	} },
	setup(e) {
		return lb(e.context), hb(pb), (e, t) => V(e.$slots, "default");
	}
});
uf(), Z();
var xb = { key: 1 }, Sb = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "SelectContent",
	props: {
		forceMount: {
			type: Boolean,
			required: !1
		},
		position: {
			type: String,
			required: !1
		},
		bodyLock: {
			type: Boolean,
			required: !1
		},
		loop: {
			type: Boolean,
			required: !1
		},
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
		disableOutsidePointerEvents: {
			type: Boolean,
			required: !1
		}
	},
	emits: [
		"closeAutoFocus",
		"escapeKeyDown",
		"pointerDownOutside"
	],
	setup(e, { emit: t }) {
		let n = e, r = lf(n, t), i = cb(), { CollectionSlot: a } = _h(), o = /* @__PURE__ */ F();
		za(() => {
			o.value = new DocumentFragment();
		});
		let c = /* @__PURE__ */ F(), l = X(() => n.forceMount || i.open.value), u = /* @__PURE__ */ F(l.value);
		R([l, () => c.value?.present], ([e, t]) => {
			u.value = e || !!t;
		}, { flush: "post" });
		let d = Lr(), f = () => Object.fromEntries(Object.entries(d).filter(([e]) => e.startsWith("data-agent-")));
		return (e, t) => l.value || u.value ? (H(), W(I(bp), {
			key: 0,
			ref_key: "presenceRef",
			ref: c,
			present: l.value
		}, {
			default: L(() => [Y(gb, s(Ii({
				...I(r),
				...e.$attrs
			})), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16)]),
			_: 3
		}, 8, ["present"])) : o.value ? (H(), U("div", xb, [(H(), W(Ea, { to: o.value }, [Y(bb, { context: I(i) }, {
			default: L(() => [Y(I(a), null, {
				default: L(() => [G("div", s(Ii(f())), [V(e.$slots, "default")], 16)]),
				_: 3
			})]),
			_: 3
		}, 8, ["context"])], 8, ["to"]))])) : q("v-if", !0);
	}
});
Np(), Z();
var Cb = /* @__PURE__ */ z({
	__name: "SelectIcon",
	props: {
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
		return (t, n) => (H(), W(I(Mp), {
			"aria-hidden": "true",
			as: e.as,
			"as-child": e.asChild
		}, {
			default: L(() => [V(t.$slots, "default", {}, () => [n[0] ||= K("▼", -1)])]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
sd(), md(), gd(), of(), Tf(), zf(), Np(), Z();
var [wb, Tb] = /*#__PURE__*/ ad("SelectItem"), Eb = /* @__PURE__ */ z({
	__name: "SelectItem",
	props: {
		value: {
			type: null,
			required: !0
		},
		disabled: {
			type: Boolean,
			required: !1
		},
		textValue: {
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
		}
	},
	emits: ["select"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = cb(), a = X(() => !!(n.disabled || i.disabled?.value)), o = mb(), { forwardRef: s, currentElement: c } = af();
		Sf(i, n, c);
		let { CollectionItem: l } = _h(), u = X(() => rb(i.modelValue?.value, n.value, i.by)), d = /* @__PURE__ */ F(!1), f = n.textValue ?? "", p = "select.select";
		async function m(e) {
			if (e.defaultPrevented || a.value) return;
			let t = {
				originalEvent: e,
				value: n.value
			};
			hd(p, h, t);
		}
		async function h(e) {
			await Ln(), r("select", e), e.defaultPrevented || a.value || (i.onValueChange(n.value), i.multiple.value || i.onOpenChange(!1));
		}
		function g(e) {
			a.value || hd(p, (e) => {
				r("select", e), e.defaultPrevented || i.onValueChange(n.value);
			}, {
				originalEvent: e,
				value: n.value
			});
		}
		function _(e) {
			return e.pointerType === "touch";
		}
		let v = !1, y, b = !1;
		function x(e) {
			v = _(e), y = void 0, v || e.currentTarget.focus({ preventScroll: !0 });
		}
		function S(e) {
			_(e) ? v && (y = e) : m(e);
		}
		function C(e) {
			let t = v, n = y;
			if (v = !1, y = void 0, e.defaultPrevented) return;
			let r = e.detail === 0 && !b;
			(t || r) && m(n ?? e);
		}
		function w() {
			setTimeout(() => {
				b = !1;
			});
		}
		function T() {
			d.value = !1, b = !1;
		}
		async function E(e) {
			await Ln(), e.defaultPrevented || (a.value ? o.onItemLeave?.() : _(e) || e.currentTarget?.focus({ preventScroll: !0 }));
		}
		async function D(e) {
			await Ln(), e.defaultPrevented || e.currentTarget === pd() && o.onItemLeave?.();
		}
		async function O(e) {
			nb.includes(e.key) && (b = !0), await Ln(), e.defaultPrevented || (o.searchRef?.value === "" || e.key !== " ") && (nb.includes(e.key) && m(e), e.key === " " && e.preventDefault());
		}
		if (n.value === "") throw Error("A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.");
		let ee = {
			get textValue() {
				return f;
			},
			get value() {
				return n.value;
			},
			typeaheadSelect: g
		};
		za(() => {
			c.value && o.itemRefCallback(c.value, n.value, n.disabled);
		});
		let k = Tb({
			value: n.value,
			disabled: X(() => !!n.disabled),
			textId: Rf(void 0, "reka-select-item-text"),
			isSelected: u,
			onItemTextChange: (e) => {
				f = ((f || e?.textContent) ?? "").trim();
			}
		});
		return (t, n) => (H(), W(I(l), { value: ee }, {
			default: L(() => [Y(I(Mp), {
				ref: I(s),
				role: "option",
				"aria-labelledby": I(k).textId,
				"data-highlighted": d.value ? "" : void 0,
				"aria-selected": u.value,
				"data-state": u.value ? "checked" : "unchecked",
				"aria-disabled": a.value || void 0,
				"data-disabled": a.value ? "" : void 0,
				tabindex: a.value ? void 0 : -1,
				as: e.as,
				"as-child": e.asChild,
				onFocus: n[0] ||= (e) => d.value = !0,
				onBlur: T,
				onClick: C,
				onPointerup: S,
				onPointerdown: x,
				onPointermove: E,
				onPointerleave: D,
				onKeydown: O,
				onKeyup: w
			}, {
				default: L(() => [V(t.$slots, "default", { selected: u.value })]),
				_: 3
			}, 8, [
				"aria-labelledby",
				"data-highlighted",
				"aria-selected",
				"data-state",
				"aria-disabled",
				"data-disabled",
				"tabindex",
				"as",
				"as-child"
			])]),
			_: 3
		}));
	}
});
of(), Np(), Z();
var Db = /* @__PURE__ */ z({
	__name: "SelectItemIndicator",
	props: {
		forceMount: {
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
			default: "span"
		}
	},
	setup(e) {
		let { forwardRef: t } = af(), n = wb(), r = /* @__PURE__ */ F();
		return (i, a) => e.forceMount || I(n).isSelected.value || r.value?.present ? (H(), W(I(bp), {
			key: 0,
			ref_key: "presenceRef",
			ref: r,
			present: e.forceMount || I(n).isSelected.value
		}, {
			default: L(() => [Y(I(Mp), {
				ref: I(t),
				"aria-hidden": "true",
				"data-state": I(n).isSelected.value ? "checked" : "unchecked",
				as: e.as,
				"as-child": e.asChild
			}, {
				default: L(() => [V(i.$slots, "default")]),
				_: 3
			}, 8, [
				"data-state",
				"as",
				"as-child"
			])]),
			_: 3
		}, 8, ["present"])) : q("v-if", !0);
	}
});
of(), $f(), Np(), Z();
var Ob = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "SelectItemText",
	props: {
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
		let t = e, n = cb(), r = mb(), i = wb();
		Zf(i, "textId");
		let { forwardRef: a, currentElement: o } = af(), s = X(() => ({
			value: i.value,
			disabled: i.disabled.value,
			textContent: o.value?.textContent ?? i.value?.toString() ?? ""
		}));
		return za(() => {
			o.value && (i.onItemTextChange(o.value), r.itemTextRefCallback(o.value, i.value, i.disabled.value), n.onOptionAdd(s.value));
		}), Ua(() => {
			n.onOptionRemove(s.value);
		}), (e, n) => (H(), W(I(Mp), Hi({
			id: I(i).textId,
			ref: I(a)
		}, {
			...t,
			...e.$attrs
		}), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
// node_modules/reka-ui/dist/Select/SelectPortal.js
Z();
var kb = /* @__PURE__ */ z({
	__name: "SelectPortal",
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
		return (e, n) => (H(), W(I(eh), s(Ii(t)), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
fd(), of(), zf(), fp(), _p(), Np(), Z();
var Ab = /* @__PURE__ */ z({
	__name: "SelectTrigger",
	props: {
		disabled: {
			type: Boolean,
			required: !1
		},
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
		let t = e, n = cb(), { forwardRef: r, currentElement: i } = af(), a = X(() => n.disabled?.value || t.disabled);
		n.contentId ||= Rf(void 0, "reka-select-content");
		let o = up(n);
		za(() => {
			n.onTriggerChange(i.value);
		});
		let s = Ey(null), c = Lr();
		function l() {
			return c.id ?? s?.fieldId.value;
		}
		function u() {
			let e = (e, t) => [e, t].filter(Boolean).join(" ") || void 0;
			return {
				...s?.dataAttributes.value,
				id: l(),
				"aria-labelledby": e(c["aria-labelledby"], s?.labelId.value),
				"aria-describedby": e(c["aria-describedby"], s?.describedBy.value),
				"aria-invalid": c["aria-invalid"] ?? (s?.invalid.value || void 0)
			};
		}
		function d() {
			s?.handleControlFocus();
		}
		function f() {
			s?.handleControlBlur();
		}
		let p;
		za(() => {
			p = s?.registerControl({
				id: l,
				element: () => i.value,
				getValue: () => n.modelValue.value,
				required: () => !!n.required?.value
			});
		}), Ha(() => p?.());
		let { getItems: m } = _h(), { search: h, handleTypeaheadSearch: g, findTypeaheadMatch: _, resetTypeahead: v } = mp();
		function y(e) {
			let t = m(), r = t.find((e) => rb(n.modelValue.value, (/* @__PURE__ */ bt(e.value)).value, n.by)), i = _(e.key, t, r);
			i && !a.value && !n.multiple.value && (/* @__PURE__ */ bt(i.value)).typeaheadSelect(e);
		}
		function b() {
			a.value || (n.onOpenChange(!0), v());
		}
		function x(e) {
			b(), n.triggerPointerDownPosRef.value = {
				x: Math.round(e.pageX),
				y: Math.round(e.pageY)
			};
		}
		function S(e) {
			return e.button === 0 && e.ctrlKey === !1;
		}
		let C = !1;
		function w(e) {
			if (e.defaultPrevented) return;
			if (e.pointerType === "touch") return e.preventDefault();
			let t = e.target;
			t.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId), S(e) && (x(e), C = !0);
		}
		function T(e) {
			e.defaultPrevented || S(e) && e.preventDefault();
		}
		function E(e) {
			e.defaultPrevented || C || e.currentTarget?.focus(), C = !1;
		}
		function D(e) {
			e.defaultPrevented || (e.preventDefault(), e.pointerType === "touch" && x(e));
		}
		function O(e) {
			if (e.defaultPrevented) return;
			let t = h.value !== "";
			!(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && (n.open.value ? g(e.key, m()) : y(e)), t && e.key === " " || tb.includes(e.key) && (b(), e.preventDefault());
		}
		return (i, s) => (H(), W(I(qg), {
			scope: "select",
			"as-child": "",
			reference: e.reference
		}, {
			default: L(() => [Y(I(Mp), Hi(u(), {
				ref: I(r),
				role: "combobox",
				type: e.as === "button" ? "button" : void 0,
				"aria-controls": I(n).open.value ? I(o) : void 0,
				"aria-expanded": I(n).open.value || !1,
				"aria-required": I(n).required?.value,
				"aria-autocomplete": "none",
				disabled: I(ld)(a.value, t.as, t.asChild),
				dir: I(n)?.dir.value,
				"data-state": I(n)?.open.value ? "open" : "closed",
				"data-disabled": a.value ? "" : void 0,
				"data-placeholder": I(ab)(I(n).modelValue?.value) ? "" : void 0,
				"as-child": e.asChild,
				as: e.as,
				onClick: E,
				onPointerdown: w,
				onMousedown: T,
				onFocus: d,
				onBlur: f,
				onPointerup: D,
				onKeydown: O
			}), {
				default: L(() => [V(i.$slots, "default")]),
				_: 3
			}, 16, [
				"type",
				"aria-controls",
				"aria-expanded",
				"aria-required",
				"disabled",
				"dir",
				"data-state",
				"data-disabled",
				"data-placeholder",
				"as-child",
				"as"
			])]),
			_: 3
		}, 8, ["reference"]));
	}
});
of(), Np(), Z();
var jb = /* @__PURE__ */ z({
	__name: "SelectValue",
	props: {
		placeholder: {
			type: String,
			required: !1,
			default: ""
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
		let t = e, { forwardRef: n, currentElement: r } = af(), i = cb();
		za(() => {
			i.valueElement = r;
		});
		let a = X(() => {
			let e = [], t = Array.from(i.optionsSet.value), n = (e) => t.find((t) => rb(e, t.value, i.by));
			return e = Array.isArray(i.modelValue.value) ? i.modelValue.value.map((e) => n(e)?.textContent ?? "") : [n(i.modelValue.value)?.textContent ?? ""], e.filter(Boolean);
		}), o = X(() => a.value.length ? a.value.join(", ") : t.placeholder);
		return (r, s) => (H(), W(I(Mp), {
			ref: I(n),
			as: e.as,
			"as-child": e.asChild,
			style: { pointerEvents: "none" },
			"data-placeholder": a.value.length ? void 0 : t.placeholder
		}, {
			default: L(() => [V(r.$slots, "default", {
				selectedLabel: a.value,
				modelValue: I(i).modelValue.value
			}, () => [K(P(o.value), 1)])]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-placeholder"
		]));
	}
});
of(), Np(), Z();
var Mb = /* @__PURE__ */ z({
	__name: "SelectViewport",
	props: {
		nonce: {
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
		}
	},
	setup(e) {
		let t = e, { nonce: n } = /* @__PURE__ */ kt(t), r = vy(n), i = mb(), a = i.position === "item-aligned" ? _b() : void 0, { forwardRef: o, currentElement: s } = af();
		za(() => {
			i?.onViewportChange(s.value);
		});
		let c = /* @__PURE__ */ F(0);
		function l(e) {
			let t = e.currentTarget, { shouldExpandOnScrollRef: n, contentWrapper: r } = a ?? {};
			if (n?.value && r?.value) {
				let e = Math.abs(c.value - t.scrollTop);
				if (e > 0) {
					let n = window.innerHeight - 20, i = Number.parseFloat(r.value.style.minHeight), a = Number.parseFloat(r.value.style.height), o = Math.max(i, a);
					if (o < n) {
						let i = o + e, a = Math.min(n, i), s = i - a;
						r.value.style.height = `${a}px`, r.value.style.bottom === "0px" && (t.scrollTop = s > 0 ? s : 0, r.value.style.justifyContent = "flex-end");
					}
				}
			}
			c.value = t.scrollTop;
		}
		return (e, n) => (H(), U(J, null, [Y(I(Mp), Hi({
			ref: I(o),
			"data-reka-select-viewport": "",
			role: "presentation"
		}, {
			...e.$attrs,
			...t
		}, {
			style: {
				position: "relative",
				flex: 1,
				overflow: "hidden auto"
			},
			onScroll: l
		}), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16), Y(I(Mp), {
			as: "style",
			nonce: I(r)
		}, {
			default: L(() => [...n[0] ||= [K(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-select-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-select-viewport]::-webkit-scrollbar { display: none; } ", -1)]]),
			_: 1
		}, 8, ["nonce"])], 64));
	}
});
sd(), qd(), of(), Tf(), zf(), Np(), Z(), Uu();
var [Nb, Pb] = /*#__PURE__*/ ad("TabsRoot"), Fb = /* @__PURE__ */ z({
	__name: "TabsRoot",
	props: {
		defaultValue: {
			type: null,
			required: !1
		},
		orientation: {
			type: String,
			required: !1,
			default: "horizontal"
		},
		dir: {
			type: String,
			required: !1
		},
		activationMode: {
			type: String,
			required: !1,
			default: "automatic"
		},
		modelValue: {
			type: null,
			required: !1
		},
		unmountOnHide: {
			type: Boolean,
			required: !1,
			default: !0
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
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, { orientation: i, unmountOnHide: a, dir: o } = /* @__PURE__ */ kt(n), c = Kd(o);
		af();
		let l = zu(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		}), u = /* @__PURE__ */ F(), d = /* @__PURE__ */ Ct(/* @__PURE__ */ new Set()), f = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), p = /* @__PURE__ */ F(/* @__PURE__ */ new Map());
		xf("tabs", Pb({
			modelValue: l,
			selection: bh(() => l.value),
			changeModelValue: (e) => {
				l.value = e;
			},
			orientation: i,
			dir: c,
			unmountOnHide: a,
			activationMode: n.activationMode,
			baseId: Rf(void 0, "reka-tabs"),
			tabsList: u,
			contentIds: d,
			registerContent: (e) => {
				d.value = /* @__PURE__ */ new Set([...d.value, e]);
			},
			unregisterContent: (e) => {
				let t = new Set(d.value);
				t.delete(e), d.value = t;
			},
			triggerIds: f,
			renderedContentIds: p
		}), n);
		let m = Bp({ modelValue: () => l.value });
		return (t, n) => (H(), W(I(Mp), {
			dir: I(c),
			"data-orientation": I(i),
			"as-child": e.asChild,
			as: e.as
		}, {
			default: L(() => [V(t.$slots, "default", s(Ii(I(m)())))]),
			_: 3
		}, 8, [
			"dir",
			"data-orientation",
			"as-child",
			"as"
		]));
	}
});
fp(), Z();
function Ib(e, t) {
	return `${e}-trigger-${t}`;
}
function Lb(e, t) {
	return `${e}-content-${t}`;
}
function Rb(e, t, n, r) {
	let i = X(() => e.value.get(t.value) ?? r()), a;
	return op({
		get triggerId() {
			return i.value;
		},
		set triggerId(n) {
			a !== void 0 && a !== t.value && e.value.delete(a), a = t.value, e.value.set(t.value, n);
		}
	}, n), R(() => t.value, (t) => {
		if (a === void 0 || a === t) return;
		let n = e.value.get(a);
		e.value.delete(a), a = t, n && e.value.set(t, n);
	}, { flush: "sync" }), Ha(() => {
		a !== void 0 && e.value.delete(a);
	}), i;
}
function zb(e, t) {
	let n = Ch(e.selection, t);
	return () => {
		let r = t(), i = n();
		return r == null ? r === e.modelValue.value : r === r && i;
	};
}
of(), Np(), Z();
var Bb = /* @__PURE__ */ z({
	__name: "TabsContent",
	props: {
		value: {
			type: [String, Number],
			required: !0
		},
		forceMount: {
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
			required: !1
		}
	},
	setup(e) {
		let t = e, { forwardRef: n, currentElement: r } = af(), a = Nb(), o = X(() => a.triggerIds.value.get(t.value) ?? Ib(a.baseId, t.value)), s = Rb(a.renderedContentIds, t, r, () => Lb(a.baseId, t.value)), c = zb(a, () => t.value), l = /* @__PURE__ */ F(c());
		return za(() => {
			a.registerContent(t.value), requestAnimationFrame(() => {
				l.value = !1;
			});
		}), R(() => t.value, (e, t) => {
			a.unregisterContent(t), a.registerContent(e);
		}), Ha(() => {
			a.unregisterContent(t.value);
		}), (t, r) => (H(), W(I(bp), {
			present: e.forceMount || I(c)(),
			"force-mount": ""
		}, {
			default: L(({ present: r }) => [Y(I(Mp), {
				id: I(s),
				ref: I(n),
				"as-child": e.asChild,
				as: e.as,
				role: "tabpanel",
				"data-state": I(c)() ? "active" : "inactive",
				"data-orientation": I(a).orientation.value,
				"aria-labelledby": o.value,
				hidden: !r,
				tabindex: "0",
				style: i({ animationDuration: l.value ? "0s" : void 0 })
			}, {
				default: L(() => [!I(a).unmountOnHide.value || r ? V(t.$slots, "default", {}, void 0, void 0, 0) : q("v-if", !0)]),
				_: 2
			}, 1032, [
				"id",
				"as-child",
				"as",
				"data-state",
				"data-orientation",
				"aria-labelledby",
				"hidden",
				"style"
			])]),
			_: 3
		}, 8, ["present"]));
	}
});
of(), Np(), Z(), Uu();
var Vb = /* @__PURE__ */ z({
	__name: "TabsIndicator",
	props: {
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
		}
	},
	setup(e, { expose: t }) {
		let n = e, r = Nb();
		t({ updateIndicatorStyle: s }), af();
		let i = Eu(), a = /* @__PURE__ */ F({
			size: null,
			thickness: null,
			position: null
		}), o = /* @__PURE__ */ F([]);
		R(() => [r.modelValue.value, r?.dir.value], () => {
			s();
		}, {
			immediate: !0,
			flush: "post"
		}), $n(() => {
			o.value = Array.from(r.tabsList.value?.querySelectorAll("[role=\"tab\"]") || []);
		}), Fu(X(() => [r.tabsList.value, ...o.value]), s);
		function s() {
			let e = r.tabsList.value?.querySelector("[role=\"tab\"][data-state=\"active\"]");
			e && (r.orientation.value === "horizontal" ? a.value = {
				size: e.offsetWidth,
				thickness: e.offsetHeight,
				position: e.offsetLeft
			} : a.value = {
				size: e.offsetHeight,
				thickness: e.offsetWidth,
				position: e.offsetTop
			});
		}
		return (e, t) => I(i) && typeof a.value.size == "number" ? (H(), W(I(Mp), Hi({ key: 0 }, n, { style: {
			"--reka-tabs-indicator-size": `${a.value.size}px`,
			"--reka-tabs-indicator-thickness": `${a.value.thickness}px`,
			"--reka-tabs-indicator-position": `${a.value.position}px`
		} }), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, ["style"])) : q("v-if", !0);
	}
});
of(), Np(), Z();
var Hb = /* @__PURE__ */ z({
	__name: "TabsList",
	props: {
		loop: {
			type: Boolean,
			required: !1,
			default: !0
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
		}
	},
	setup(e) {
		let { loop: t } = /* @__PURE__ */ kt(e), { forwardRef: n, currentElement: r } = af(), i = Nb();
		return i.tabsList = r, Sy(() => i.modelValue.value === void 0), (r, a) => (H(), W(I(Cy), {
			"as-child": "",
			orientation: I(i).orientation.value,
			dir: I(i).dir.value,
			loop: I(t)
		}, {
			default: L(() => [Y(I(Mp), {
				ref: I(n),
				role: "tablist",
				"as-child": e.asChild,
				as: e.as,
				"aria-orientation": I(i).orientation.value
			}, {
				default: L(() => [V(r.$slots, "default")]),
				_: 3
			}, 8, [
				"as-child",
				"as",
				"aria-orientation"
			])]),
			_: 3
		}, 8, [
			"orientation",
			"dir",
			"loop"
		]));
	}
});
fd(), of(), Tf(), Np(), Z();
var Ub = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "TabsTrigger",
	props: {
		value: {
			type: [String, Number],
			required: !0
		},
		disabled: {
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
			required: !1,
			default: "button"
		}
	},
	setup(e) {
		let t = e, { forwardRef: n, currentElement: r } = af(), i = Nb();
		Sf(i, t, r);
		let a = Rb(i.triggerIds, t, r, () => Ib(i.baseId, t.value)), o = X(() => i.contentIds.value.has(t.value) ? i.renderedContentIds.value.get(t.value) ?? Lb(i.baseId, t.value) : void 0), s = zb(i, () => t.value), c = wy({
			element: r,
			focusable: () => !t.disabled,
			active: s
		});
		return (r, l) => (H(), W(I(Mp), Hi(Hi(r.$attrs, I(c).attrs()), {
			id: I(a),
			ref: I(n),
			role: "tab",
			type: e.as === "button" ? "button" : void 0,
			as: e.as,
			"as-child": e.asChild,
			"aria-selected": I(s)() ? "true" : "false",
			"aria-controls": o.value,
			"data-state": I(s)() ? "active" : "inactive",
			disabled: I(ld)(e.disabled, t.as, t.asChild),
			"data-disabled": e.disabled ? "" : void 0,
			"data-orientation": I(i).orientation.value,
			onMousedown: l[0] ||= (t) => {
				t.defaultPrevented || (!e.disabled && t.button === 0 && t.ctrlKey === !1 ? I(i).changeModelValue(e.value) : t.preventDefault());
			},
			onKeydown: l[1] ||= wc((t) => {
				t.defaultPrevented || I(i).changeModelValue(e.value);
			}, ["enter", "space"]),
			onFocus: l[2] ||= () => {
				let t = I(i).activationMode !== "manual";
				!I(s)() && !e.disabled && t && I(i).changeModelValue(e.value);
			}
		}), {
			default: L(() => [V(r.$slots, "default")]),
			_: 3
		}, 16, [
			"id",
			"type",
			"as",
			"as-child",
			"aria-selected",
			"aria-controls",
			"data-state",
			"disabled",
			"data-disabled",
			"data-orientation"
		]));
	}
});
sd(), qd(), tf(), of(), Tf(), Np(), Z();
var [Wb, Gb] = /*#__PURE__*/ ad("ToggleGroupRoot"), Kb = /* @__PURE__ */ z({
	__name: "ToggleGroupRoot",
	props: {
		rovingFocus: {
			type: Boolean,
			required: !1,
			default: !0
		},
		disabled: {
			type: Boolean,
			required: !1,
			default: !1
		},
		orientation: {
			type: String,
			required: !1
		},
		dir: {
			type: String,
			required: !1
		},
		loop: {
			type: Boolean,
			required: !1,
			default: !0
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
		name: {
			type: String,
			required: !1
		},
		required: {
			type: Boolean,
			required: !1
		},
		type: {
			type: String,
			required: !1
		},
		modelValue: {
			type: null,
			required: !1
		},
		defaultValue: {
			type: null,
			required: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, { loop: i, rovingFocus: a, disabled: o, dir: s } = /* @__PURE__ */ kt(n), c = Kd(s), { forwardRef: l, currentElement: u } = af(), { modelValue: d, changeModelValue: f, isSingle: p } = Wp(n, r), m = ef(u);
		return xf("toggle-group", Gb({
			isSingle: p,
			modelValue: d,
			changeModelValue: f,
			dir: c,
			orientation: n.orientation,
			loop: i,
			rovingFocus: a,
			disabled: o
		}), n, u), Sy(() => a.value && (d.value == null || Array.isArray(d.value) && d.value.length === 0)), (t, n) => (H(), W(jr(I(a) ? I(Cy) : I(Mp)), {
			"as-child": "",
			orientation: I(a) ? e.orientation : void 0,
			dir: I(c),
			loop: I(a) ? I(i) : void 0
		}, {
			default: L(() => [Y(I(Mp), {
				ref: I(l),
				role: "group",
				"as-child": e.asChild,
				as: e.as
			}, {
				default: L(() => [V(t.$slots, "default", { modelValue: I(d) }), I(m) && e.name ? (H(), W(Dh, {
					key: 0,
					name: e.name,
					required: e.required,
					disabled: I(o),
					value: I(d)
				}, null, 8, [
					"name",
					"required",
					"disabled",
					"value"
				])) : q("v-if", !0)]),
				_: 3
			}, 8, ["as-child", "as"])]),
			_: 3
		}, 8, [
			"orientation",
			"dir",
			"loop"
		]));
	}
});
fd(), tf(), of(), ff(), Tf(), Np(), Z(), Uu();
var qb = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "Toggle",
	props: {
		defaultValue: {
			type: Boolean,
			required: !1
		},
		modelValue: {
			type: [Boolean, null],
			required: !1,
			default: void 0
		},
		disabled: {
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
			required: !1,
			default: "button"
		},
		name: {
			type: String,
			required: !1
		},
		required: {
			type: Boolean,
			required: !1
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = e, r = t, { forwardRef: i, currentElement: a } = af(), o = df(), s = Wb(null), c = zu(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		});
		function l() {
			c.value = !c.value;
		}
		s || xf("toggle", c, n, a);
		let u = X(() => c.value ? "on" : "off"), d = ef(a);
		return (t, r) => (H(), U(J, null, [Y(I(Mp), Hi({
			ref: I(i),
			type: e.as === "button" ? "button" : void 0,
			"as-child": n.asChild,
			as: e.as,
			"aria-pressed": I(c),
			"data-state": u.value,
			"data-disabled": e.disabled ? "" : void 0,
			disabled: I(ld)(e.disabled, n.as, n.asChild)
		}, {
			...I(o),
			...t.$attrs
		}, { onClick: l }), {
			default: L(() => [V(t.$slots, "default", {
				modelValue: I(c),
				disabled: e.disabled,
				pressed: I(c),
				state: u.value
			})]),
			_: 3
		}, 16, [
			"type",
			"as-child",
			"as",
			"aria-pressed",
			"data-state",
			"data-disabled",
			"disabled"
		]), I(d) && e.name && !I(s) ? (H(), W(Dh, Hi({
			key: 0,
			type: "checkbox",
			name: e.name,
			value: I(c),
			checked: !!I(c),
			disabled: e.disabled,
			required: e.required
		}, I(o)), null, 16, [
			"name",
			"value",
			"checked",
			"disabled",
			"required"
		])) : q("v-if", !0)], 64));
	}
});
bd(), of(), ff(), Tf(), Np(), Z();
var Jb = /* @__PURE__ */ z({
	__name: "ToggleGroupItem",
	props: {
		value: {
			type: null,
			required: !0
		},
		disabled: {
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
			default: "button"
		}
	},
	setup(e) {
		let t = e, n = Wb(), r = X(() => n.disabled?.value || t.disabled), i = X(() => yd(n.modelValue.value, t.value)), { forwardRef: a, currentElement: o } = af();
		Sf(n, t, o);
		let c = df();
		return (o, l) => (H(), W(jr(I(n).rovingFocus.value ? I(Ty) : I(Mp)), Hi({ "as-child": "" }, I(n).rovingFocus.value ? {
			focusable: !r.value,
			active: i.value
		} : {}), {
			default: L(() => [Y(I(qb), Hi({
				...I(c),
				...t
			}, {
				ref: I(a),
				disabled: r.value,
				"model-value": i.value,
				"onUpdate:modelValue": l[0] ||= (t) => I(n).changeModelValue(e.value)
			}), {
				default: L((e) => [V(o.$slots, "default", s(Ii(e)))]),
				_: 3
			}, 16, ["disabled", "model-value"])]),
			_: 3
		}, 16));
	}
});
fd(), of(), Np(), Z();
var Yb = /* @__PURE__ */ z({
	__name: "ToolbarButton",
	props: {
		disabled: {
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
			default: "button"
		}
	},
	setup(e) {
		let t = e, { forwardRef: n } = af();
		return (r, i) => (H(), W(I(Ty), {
			"as-child": "",
			focusable: !e.disabled
		}, {
			default: L(() => [Y(I(Mp), Hi({
				ref: I(n),
				type: e.as === "button" ? "button" : void 0
			}, t, { disabled: I(ld)(e.disabled, t.as, t.asChild) }), {
				default: L(() => [V(r.$slots, "default")]),
				_: 3
			}, 16, ["type", "disabled"])]),
			_: 3
		}, 8, ["focusable"]));
	}
});
sd(), qd(), of(), Np(), Z();
var [Xb, Zb] = /*#__PURE__*/ ad("ToolbarRoot"), Qb = /* @__PURE__ */ z({
	__name: "ToolbarRoot",
	props: {
		orientation: {
			type: String,
			required: !1,
			default: "horizontal"
		},
		dir: {
			type: String,
			required: !1
		},
		loop: {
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
			required: !1
		}
	},
	setup(e) {
		let { orientation: t, dir: n } = /* @__PURE__ */ kt(e), r = Kd(n), { forwardRef: i } = af();
		return Zb({
			orientation: t,
			dir: r
		}), Sy(() => !0), (n, a) => (H(), W(I(Cy), {
			"as-child": "",
			orientation: I(t),
			dir: I(r),
			loop: e.loop
		}, {
			default: L(() => [Y(I(Mp), {
				ref: I(i),
				role: "toolbar",
				"aria-orientation": I(t),
				"as-child": e.asChild,
				as: e.as
			}, {
				default: L(() => [V(n.$slots, "default")]),
				_: 3
			}, 8, [
				"aria-orientation",
				"as-child",
				"as"
			])]),
			_: 3
		}, 8, [
			"orientation",
			"dir",
			"loop"
		]));
	}
});
of(), Z();
var $b = /* @__PURE__ */ z({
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
		return af(), (e, n) => (H(), W(I(t_), s(Ii(t)), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
}), ex, tx, nx, rx = t((() => {
	sd(), of(), Z(), Cu(), [ex, tx] = /*#__PURE__*/ ad("TooltipProvider"), nx = /* @__PURE__ */ z({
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
			let { delayDuration: t, skipDelayDuration: n, disableHoverableContent: r, disableClosingTrigger: i, ignoreNonKeyboardFocus: a, disabled: o, content: s } = /* @__PURE__ */ kt(e);
			af();
			let c = /* @__PURE__ */ F(!0), l = /* @__PURE__ */ F(!1), { start: u, stop: d } = pu(() => {
				c.value = !0;
			}, n, { immediate: !1 });
			return tx({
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
			}), (e, t) => V(e.$slots, "default");
		}
	});
})), ix, ax = t((() => {
	ix = "tooltip.open";
})), ox, sx, cx, lx = t((() => {
	sd(), of(), fp(), _y(), rx(), ax(), Z(), Uu(), [ox, sx] = /*#__PURE__*/ ad("TooltipRoot"), cx = /* @__PURE__ */ z({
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
			af();
			let i = ex(), a = X(() => n.disableHoverableContent ?? i.disableHoverableContent.value), o = X(() => n.disableClosingTrigger ?? i.disableClosingTrigger.value), s = X(() => n.disabled ?? i.disabled.value), c = X(() => n.delayDuration ?? i.delayDuration.value), l = X(() => n.ignoreNonKeyboardFocus ?? i.ignoreNonKeyboardFocus.value), u = zu(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			R(u, (e) => {
				i.onClose && (e ? (i.onOpen(), document.dispatchEvent(new CustomEvent(ix))) : i.onClose());
			});
			let d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(), p = X(() => u.value ? d.value ? "delayed-open" : "instant-open" : "closed"), { start: m, stop: h } = pu(() => {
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
			return Er(h), sx(ap({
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
			}, ["contentId"])), (e, t) => (H(), W(I(gy), { scope: "tooltip" }, {
				default: L(() => [V(e.$slots, "default", { open: I(u) })]),
				_: 3
			}));
		}
	});
})), ux, dx = t((() => {
	rf(), of(), fp(), km(), Th(), hy(), rx(), ax(), lx(), Z(), Uu(), Bd(), ux = /* @__PURE__ */ z({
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
			let n = e, r = t, i = ox(), a = ex(), { forwardRef: o, currentElement: s } = af(), c = X(() => n.ariaLabel || s.value?.textContent), l = /* @__PURE__ */ F(), u = X(() => nf(l.value));
			cp(i, u), lp(i, u);
			let d = X(() => {
				let { ariaLabel: e, ...t } = n;
				return zd(t, a.content.value ?? {}, {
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
			return za(() => {
				Tu(window, "scroll", (e) => {
					e.target?.contains(i.trigger.value) && i.onClose();
				}, { capture: !0 }), Tu(document, ix, i.onClose);
			}), (e, t) => (H(), W(I(Om), {
				"as-child": "",
				"disable-outside-pointer-events": !1,
				onEscapeKeyDown: t[0] ||= (e) => r("escapeKeyDown", e),
				onPointerDownOutside: t[1] ||= (e) => {
					I(i).disableClosingTrigger.value && I(i).trigger.value?.contains(e.target) && e.preventDefault(), r("pointerDownOutside", e);
				},
				onFocusOutside: t[2] ||= Sc(() => {}, ["prevent"]),
				onDismiss: t[3] ||= (e) => I(i).onClose()
			}, {
				default: L(() => [Y(I(my), Hi({
					ref: I(o),
					scope: "tooltip",
					"data-state": I(i).stateAttribute.value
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
					default: L(() => [V(e.$slots, "default"), Y(I(wh), {
						id: I(i).contentId,
						ref_key: "description",
						ref: l,
						role: "tooltip"
					}, {
						default: L(() => [K(P(c.value), 1)]),
						_: 1
					}, 8, ["id"])]),
					_: 3
				}, 16, ["data-state"])]),
				_: 3
			}));
		}
	});
})), fx = /* @__PURE__ */ n({ default: () => ux }), px = t((() => {
	dx();
})), mx, hx = t((() => {
	of(), cf(), bf(), rx(), lx(), dx(), Z(), Uu(), mx = /* @__PURE__ */ z({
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
			let t = sf(e), { forwardRef: n, currentElement: r } = af(), { trigger: i, onClose: a } = ox(), o = ex(), { isPointerInTransit: s, onPointerExit: c } = pf(i, r);
			return o.isPointerInTransitRef = s, c(() => {
				a();
			}), Tu(r, "pointermove", (e) => {
				let t = r.value;
				t && e.pointerType !== "touch" && t.ownerDocument.elementsFromPoint?.(e.clientX, e.clientY).some((e) => {
					if (t.contains(e)) return !1;
					let n = e.closest("[data-grace-area-trigger]");
					return !!n && n !== i.value;
				}) && a();
			}), (e, r) => (H(), W(ux, Hi({ ref: I(n) }, I(t)), {
				default: L(() => [V(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), gx = /* @__PURE__ */ n({ default: () => mx }), _x = t((() => {
	hx();
}));
of(), uf(), lx(), Z();
var vx = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => (px(), fx)).then((e) => e.default),
	suspensible: !1
}), yx = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => (_x(), gx)).then((e) => e.default),
	suspensible: !1
}), bx = /* @__PURE__ */ z({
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
		let n = e, r = t, i = ox(), a = lf(n, r), { forwardRef: o } = af();
		return (t, n) => (H(), W(I(bp), { present: e.forceMount || I(i).open.value }, {
			default: L(() => [(H(), W(jr(I(i).disableHoverableContent.value ? I(vx) : I(yx)), Hi({ ref: I(o) }, I(a)), {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}, 16))]),
			_: 3
		}, 8, ["present"]));
	}
});
// node_modules/reka-ui/dist/Tooltip/TooltipPortal.js
Z();
var xx = /* @__PURE__ */ z({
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
		return (e, n) => (H(), W(I(eh), s(Ii(t)), {
			default: L(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
of(), zf(), fp(), Np(), rx(), lx(), Z();
var Sx = /* @__PURE__ */ z({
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
		let t = e, n = ox(), r = ex();
		n.contentId ||= Rf(void 0, "reka-tooltip-content");
		let i = up(n), { forwardRef: a, currentElement: o } = af(), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(!1), l = X(() => n.disabled.value ? {} : {
			click: _,
			focus: h,
			pointermove: p,
			pointerleave: m,
			pointerdown: f,
			blur: g
		});
		R(o, (e) => {
			n.onTriggerChange(e);
		}, { immediate: !0 });
		let u;
		function d() {
			u = setTimeout(() => {
				s.value = !1;
			}, 1);
		}
		Ha(() => {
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
		return (r, s) => (H(), W(I(qg), {
			scope: "tooltip",
			"as-child": "",
			reference: e.reference ?? I(o)
		}, {
			default: L(() => [Y(I(Mp), Hi({
				ref: I(a),
				"aria-describedby": I(n).open.value ? I(i) : void 0,
				"data-state": I(n).stateAttribute.value,
				as: e.as,
				"as-child": t.asChild,
				type: r.$attrs.type ?? (!t.asChild && e.as === "button" ? "button" : void 0),
				"data-grace-area-trigger": ""
			}, Fr(l.value)), {
				default: L(() => [V(r.$slots, "default")]),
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
Z(), Uu(), cf();
var Cx = "\n[data-input-otp] {\n  --nojs-bg: white !important;\n  --nojs-fg: black !important;\n\n  background-color: var(--nojs-bg) !important;\n  color: var(--nojs-fg) !important;\n  caret-color: var(--nojs-fg) !important;\n  letter-spacing: .25em !important;\n  text-align: center !important;\n  border: 1px solid var(--nojs-fg) !important;\n  border-radius: 4px !important;\n  width: 100% !important;\n}\n@media (prefers-color-scheme: dark) {\n  [data-input-otp] {\n    --nojs-bg: black !important;\n    --nojs-fg: white !important;\n  }\n}", wx = /* @__PURE__ */ z({
	props: { fallback: {
		type: String,
		required: !0
	} },
	setup(e) {
		return () => ta("noscript", { innerHTML: `<style>${e.fallback}</style>` });
	}
}), Tx = Symbol("vue-otp-context");
function Ex(e) {
	return [
		setTimeout(e, 0),
		setTimeout(e, 10),
		setTimeout(e, 50)
	];
}
var Dx = 18, Ox = 40, kx = `${Ox}px`;
function Ax(e) {
	let t = e.getBoundingClientRect().right, n = e;
	for (; n;) {
		if (getComputedStyle(n).overflowX !== "visible") return n.getBoundingClientRect().left + n.clientLeft + n.clientWidth - t;
		n = n.parentElement;
	}
	return document.documentElement.clientWidth - t;
}
var jx = "[data-lastpass-icon-root],com-1password-button,[data-dashlanecreated],[style$=\"2147483647 !important;\"]";
function Mx({ containerRef: e, inputRef: t, pushPasswordManagerStrategy: n, isFocused: r }) {
	let i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), s = X(() => n !== "none" && (n === "increase-width" || n === "experimental-no-flickering") && i.value && a.value), c = () => {
		let r = e.value, s = t.value;
		if (!r || !s || o.value || n === "none") return;
		let c = r, l = c.getBoundingClientRect().left + c.offsetWidth, u = c.getBoundingClientRect().top + c.offsetHeight / 2, d = l - Dx, f = u;
		(document.querySelectorAll(jx).length !== 0 || document.elementFromPoint(d, f) !== r) && (a.value = Ax(r) >= Ox, i.value = !0, o.value = !0);
	}, l = () => {
		let t = e.value;
		t && n !== "none" && (a.value = Ax(t) >= Ox);
	}, u;
	return za(() => {
		l(), u = setInterval(l, 1e3);
	}), Ua(() => {
		clearInterval(u);
	}), R([r, t], (e, t, r) => {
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
		PWM_BADGE_SPACE_WIDTH: kx
	};
}
var Nx = { style: {
	position: "absolute",
	inset: "0",
	"pointer-events": "none"
} }, Px = [
	"value",
	"data-input-otp-placeholder-shown",
	"data-input-otp-mss",
	"data-input-otp-mse",
	"aria-placeholder",
	"pattern",
	"spellcheck"
], Fx = /* @__PURE__ */ z({
	name: "OTPInput",
	inheritAttrs: !1,
	__name: "OTPInput",
	props: /* @__PURE__ */ Vr({
		maxlength: {},
		textAlign: { default: "left" },
		inputmode: { default: "numeric" },
		containerClass: {},
		pushPasswordManagerStrategy: { default: "increase-width" },
		noScriptCssFallback: { default: Cx },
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
	emits: /* @__PURE__ */ Vr([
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
		let r = e, a = n, [s] = ri(e, "modelValue"), c = Ru(s), l = X(() => r.pattern ? typeof r.pattern == "string" ? new RegExp(r.pattern) : r.pattern : null), u = /* @__PURE__ */ Ct(!1), d = /* @__PURE__ */ Ct(!1), f = /* @__PURE__ */ Ct(null), p = /* @__PURE__ */ Ct(null), m = /* @__PURE__ */ Ct(null), h = /* @__PURE__ */ Ct(null), g = Bu?.CSS?.supports?.("-webkit-touch-callout", "none"), _ = { prev: [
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
		za(() => {
			let e = m.value, t = h.value;
			if (!e || !t) return;
			s.value !== e.value && (s.value = e.value), _.prev = [
				e.selectionStart,
				e.selectionEnd,
				e.selectionDirection ?? "none"
			];
			let n = Tu(Vu, "selectionchange", i, { capture: !0 });
			function i() {
				if (!e) return;
				if (Vu?.activeElement !== e) {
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
			if (i(), Vu?.activeElement === e && (d.value = !0), !Vu?.getElementById("input-otp-style")) {
				let e = Vu?.createElement("style");
				if (e.id = "input-otp-style", r.nonce && e.setAttribute("nonce", r.nonce), Vu?.head.appendChild(e), e.sheet) {
					let t = "background: transparent !important; color: transparent !important; border-color: transparent !important; opacity: 0 !important; box-shadow: none !important; -webkit-box-shadow: none !important; -webkit-text-fill-color: transparent !important;";
					v(e.sheet, "[data-input-otp]::selection { background: transparent !important; color: transparent !important; }"), v(e.sheet, `[data-input-otp]:autofill { ${t} }`), v(e.sheet, `[data-input-otp]:-webkit-autofill { ${t} }`), v(e.sheet, "@supports (-webkit-touch-callout: none) { [data-input-otp] { letter-spacing: -.6em !important; font-weight: 100 !important; font-stretch: ultra-condensed; font-optical-sizing: none !important; left: -1px !important; right: 1px !important; } }"), v(e.sheet, "[data-input-otp] + * { pointer-events: all !important; }");
				}
			}
			let a = () => {
				t && t.style.setProperty("--root-height", `${t.clientHeight}px`);
			};
			a();
			let o = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
			o?.observe(t), Ua(() => {
				n(), o?.disconnect();
			});
		}), R([s], (e, t, n) => {
			let r = Ex(() => {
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
		}, { immediate: !0 }), Qn(() => {
			c.value !== void 0 && s.value !== c.value && c.value.length < r.maxlength && s.value.length === r.maxlength && a("complete", s.value);
		});
		let y = Mx({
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
			t.length > 0 && l.value && !l.value.test(t) ? e.preventDefault() : (typeof c.value == "string" && t.length < c.value.length && Vu?.dispatchEvent(new Event("selectionchange")), s.value = t, a("input", t));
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
		let w = sf(lu(r, "containerClass", "value", "pattern", "defaultValue", "pushPasswordManagerStrategy", "noScriptCssFallback", "nonce", "modelValue")), T = X(() => ({
			position: "relative",
			cursor: r.disabled ? "default" : "text",
			userSelect: "none",
			WebkitUserSelect: "none",
			pointerEvents: "none"
		})), E = X(() => ({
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
		})), D = X(() => ({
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
		return Yn(Tx, D), t(Object.defineProperty({}, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => m
		})), (t, n) => (H(), U(J, null, [e.noScriptCssFallback === null ? q("v-if", !0) : (H(), W(I(wx), {
			key: 0,
			fallback: e.noScriptCssFallback
		}, null, 8, ["fallback"])), G("div", {
			ref_key: "containerRef",
			ref: h,
			"data-input-otp-container": "",
			translate: "no",
			style: i(T.value),
			class: o(e.containerClass)
		}, [V(t.$slots, "default", {
			slots: D.value.slots,
			isFocused: d.value,
			isHovering: !e.disabled && u.value
		}), G("div", Nx, [G("input", Hi({
			ref_key: "inputRef",
			ref: m,
			value: I(s),
			"data-input-otp": "",
			"data-input-otp-placeholder-shown": I(s).length === 0 || void 0,
			"data-input-otp-mss": f.value,
			"data-input-otp-mse": p.value,
			"aria-placeholder": e.placeholder,
			style: E.value,
			pattern: l.value?.source
		}, {
			...t.$attrs,
			...I(w)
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
		}), null, 16, Px)])], 6)], 64));
	}
}), Ix = "^\\d+$", Lx = "无法识别服务返回的数据格式，请稍后重试。", Rx = "响应传输中断，请检查网络后重试。", zx = "该请求已受理，请勿重复提交。", Bx = "请求失败，请检查服务及输入格式";
function Vx(e, t) {
	if (e >= 200 && e < 300) try {
		return {
			kind: "json",
			data: JSON.parse(t)
		};
	} catch {
		return {
			kind: "invalid-json",
			message: Lx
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
function Hx(e) {
	let t = /* @__PURE__ */ Error(Lx);
	return t.status = e, t.reconnect = !1, t;
}
function Ux(e, t) {
	if (e >= 200 && e < 300) {
		let e = /* @__PURE__ */ Error(Rx);
		return e.status = 0, e.reconnect = !0, e.cause = t, e;
	}
	let n = /* @__PURE__ */ Error(e === 409 ? zx : Bx);
	return n.status = e, n.reconnect = !1, n.cause = t, n;
}
// src/idempotency.js
var Wx = /^[A-Za-z0-9_.:-]{1,128}$/;
function Gx() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : e?.getRandomValues ? [...e.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((e) => e.toString(16).padStart(2, "0")).join("") : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
var Kx = null, qx = (e) => typeof e == "string" && Wx.test(e);
function Jx() {
	return "q-" + Gx();
}
function Yx() {
	return Kx = Jx(), Kx;
}
function Xx() {
	Kx = null;
}
function Zx(e, t) {
	return qx(t) && (e["Idempotency-Key"] = t), e;
}
function Qx(e) {
	return !e || e.name === "AbortError" ? !1 : e.reconnect === !0 ? !0 : e.reconnect === !1 ? !1 : e.name === "TypeError" || e.name === "TimeoutError";
}
async function $x(e, { key: t, attempts: n = 1 } = {}) {
	for (let r = 0;; r++) try {
		return await e(r);
	} catch (e) {
		if (r >= n || !qx(t) || !Qx(e)) throw e;
	}
}
// node_modules/vue-sonner/lib/index.js
Z();
var eS = 1, tS = new class {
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
		let { message: t, ...n } = e, r = typeof e.id == "number" || e.id && e.id?.length > 0 ? e.id : eS++, i = this.toasts.find((e) => e.id === r), a = e.dismissible === void 0 || e.dismissible;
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
			if (a = ["resolve", e], Ni(e)) i = !1, this.create({
				id: n,
				type: "default",
				message: e
			});
			else if (rS(e) && !e.ok) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(`HTTP error! status: ${e.status}`) : t.error, a = typeof t.description == "function" ? await t.description(`HTTP error! status: ${e.status}`) : t.description, o = typeof r == "object" && !Ni(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ni(r) ? r : {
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
				let r = typeof t.success == "function" ? await t.success(e) : t.success, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ni(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ni(r) ? r : {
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
		let n = t?.id || eS++, r = this.toasts.find((e) => e.id === n), i = t?.dismissible === void 0 || t.dismissible;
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
function nS(e, t) {
	return tS.create({
		message: e,
		type: "default",
		...t
	});
}
var rS = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", iS = Object.assign(nS, {
	success: tS.success,
	info: tS.info,
	warning: tS.warning,
	error: tS.error,
	custom: tS.custom,
	message: tS.message,
	promise: tS.promise,
	dismiss: tS.dismiss,
	loading: tS.loading
}, {
	getHistory: () => tS.toasts,
	getToasts: () => tS.getActiveToasts()
});
function aS(e) {
	return e.label !== void 0;
}
var oS = 3, sS = "24px", cS = "16px", lS = 4e3, uS = 356, dS = 14, fS = 45, pS = 200;
function mS() {
	let e = /* @__PURE__ */ F(!1);
	return Qn((t) => {
		let n = () => {
			e.value = document.hidden;
		};
		document.addEventListener("visibilitychange", n), t(() => {
			document.removeEventListener("visibilitychange", n);
		});
	}), { isDocumentHidden: e };
}
function hS(...e) {
	return e.filter(Boolean).join(" ");
}
function gS(e) {
	let [t, n] = e.split("-"), r = [];
	return t && r.push(t), n && r.push(n), r;
}
function _S(e, t) {
	let n = {};
	return [e, t].forEach((e, t) => {
		let r = t === 1, i = r ? "--mobile-offset" : "--offset", a = r ? cS : sS;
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
var vS = [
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
], yS = [
	"aria-label",
	"data-disabled",
	"data-close-button-position"
], bS = /* @__PURE__ */ z({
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
		let n = e, r = t, a = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(0), h = /* @__PURE__ */ F(0), g = /* @__PURE__ */ F(n.toast.duration || n.duration || lS), _ = /* @__PURE__ */ F(null), v = /* @__PURE__ */ F(null), y = X(() => n.index === 0), b = X(() => n.index + 1 <= n.visibleToasts), x = X(() => n.toast.type), S = X(() => n.toast.dismissible !== !1), C = X(() => n.toast.class || ""), w = X(() => n.descriptionClass || ""), T = X(() => {
			let e = n.toast.position || n.position, t = n.heights.filter((t) => t.position === e).findIndex((e) => e.toastId === n.toast.id);
			return t >= 0 ? t : 0;
		}), E = X(() => {
			let e = n.toast.position || n.position;
			return n.heights.filter((t) => t.position === e).reduce((e, t, n) => n >= T.value ? e : e + t.height, 0);
		}), D = X(() => T.value * n.gap + E.value || 0), O = X(() => n.toast.closeButton ?? n.closeButton), ee = X(() => n.toast.duration || n.duration || lS), k = /* @__PURE__ */ F(0), A = /* @__PURE__ */ F(0), j = /* @__PURE__ */ F(null), M = X(() => n.position.split("-")), te = X(() => M.value[0]), N = X(() => M.value[1]), ne = X(() => typeof n.toast.title != "string"), re = X(() => typeof n.toast.description != "string"), { isDocumentHidden: ie } = mS(), ae = X(() => x.value && x.value === "loading");
		za(() => {
			l.value = !0, g.value = ee.value;
		}), Qn(async () => {
			if (!l.value || !v.value) return;
			await Ln();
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
			}, pS);
		}
		function se() {
			if (ae.value || !S.value) return {};
			oe(), n.toast.onDismiss?.(n.toast);
		}
		function ce(e) {
			e.button !== 2 && !ae.value && S.value && (_.value = /* @__PURE__ */ new Date(), m.value = D.value, e.target.setPointerCapture(e.pointerId), e.target.tagName !== "BUTTON" && (d.value = !0, j.value = {
				x: e.clientX,
				y: e.clientY
			}));
		}
		function le() {
			if (f.value || !S.value) return;
			j.value = null;
			let e = Number(v.value?.style.getPropertyValue("--swipe-amount-x").replace("px", "") || 0), t = Number(v.value?.style.getPropertyValue("--swipe-amount-y").replace("px", "") || 0), r = (/* @__PURE__ */ new Date()).getTime() - (_.value?.getTime() || 0), i = a.value === "x" ? e : t, o = Math.abs(i) / r;
			Math.abs(i) >= fS || o > .11 ? (m.value = D.value, n.toast.onDismiss?.(n.toast), a.value === "x" ? c.value = e > 0 ? "right" : "left" : c.value = t > 0 ? "down" : "up", oe(), f.value = !0) : (v.value?.style.setProperty("--swipe-amount-x", "0px"), v.value?.style.setProperty("--swipe-amount-y", "0px"), p.value = !1, d.value = !1, a.value = null);
		}
		function ue(e) {
			if (!j.value || !S.value || (window?.getSelection()?.toString()?.length ?? !1)) return;
			let t = e.clientY - j.value.y, r = e.clientX - j.value.x, i = n.swipeDirections ?? gS(n.position);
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
		za(() => {
			if (l.value = !0, !v.value) return;
			let e = v.value.getBoundingClientRect().height;
			h.value = e;
			let t = [{
				toastId: n.toast.id,
				height: e,
				position: n.toast.position
			}, ...n.heights];
			r("update:heights", t);
		}), Ha(() => {
			v.value && r("removeToast", n.toast);
		}), Qn((e) => {
			if (n.toast.promise && x.value === "loading" || n.toast.duration === Infinity || n.toast.type === "loading") return;
			let t;
			n.expanded || n.interacting || ie.value ? (() => {
				if (A.value < k.value) {
					let e = (/* @__PURE__ */ new Date()).getTime() - k.value;
					g.value -= e;
				}
				A.value = (/* @__PURE__ */ new Date()).getTime();
			})() : g.value !== Infinity && (k.value = (/* @__PURE__ */ new Date()).getTime(), t = setTimeout(() => {
				n.toast.onAutoClose?.(n.toast), oe();
			}, g.value)), e(() => {
				clearTimeout(t);
			});
		}), R(() => n.toast.delete, (e) => {
			e !== void 0 && e && (oe(), n.toast.onDismiss?.(n.toast));
		}, { deep: !0 });
		function de() {
			d.value = !1, a.value = null, j.value = null;
		}
		return (e, t) => (H(), U("li", {
			tabindex: "0",
			ref_key: "toastRef",
			ref: v,
			class: o(I(hS)(n.class, C.value, e.classes?.toast, e.toast.classes?.toast, e.classes?.[x.value], e.toast?.classes?.[x.value])),
			"data-sonner-toast": "",
			"data-rich-colors": e.toast.richColors ?? e.defaultRichColors,
			"data-styled": !(e.toast.component || e.toast?.unstyled || e.unstyled),
			"data-mounted": l.value,
			"data-promise": !!e.toast.promise,
			"data-swiped": p.value,
			"data-removed": u.value,
			"data-visible": b.value,
			"data-y-position": te.value,
			"data-x-position": N.value,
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
		}, [O.value && !e.toast.component && x.value !== "loading" ? (H(), U("button", {
			key: 0,
			"aria-label": e.closeButtonAriaLabel || "Close toast",
			"data-disabled": ae.value,
			"data-close-button": "true",
			"data-close-button-position": e.closeButtonPosition,
			class: o(I(hS)(e.classes?.closeButton, e.toast?.classes?.closeButton)),
			onClick: se
		}, [e.icons?.close ? (H(), W(jr(e.icons?.close), { key: 0 })) : V(e.$slots, "close-icon", { key: 1 })], 10, yS)) : q("v-if", !0), e.toast.component ? (H(), W(jr(e.toast.component), Hi({ key: 1 }, e.toast.componentProps, {
			onCloseToast: se,
			isPaused: e.$props.expanded || e.$props.interacting || I(ie)
		}), null, 16, ["isPaused"])) : (H(), U(J, { key: 2 }, [
			x.value !== "default" || e.toast.icon || e.toast.promise ? (H(), U("div", {
				key: 0,
				"data-icon": "",
				class: o(I(hS)(e.classes?.icon, e.toast?.classes?.icon))
			}, [e.toast.icon ? (H(), W(jr(e.toast.icon), { key: 0 })) : (H(), U(J, { key: 1 }, [x.value === "loading" ? V(e.$slots, "loading-icon", { key: 0 }) : x.value === "success" ? V(e.$slots, "success-icon", { key: 1 }) : x.value === "error" ? V(e.$slots, "error-icon", { key: 2 }) : x.value === "warning" ? V(e.$slots, "warning-icon", { key: 3 }) : x.value === "info" ? V(e.$slots, "info-icon", { key: 4 }) : q("v-if", !0)], 64))], 2)) : q("v-if", !0),
			G("div", {
				"data-content": "",
				class: o(I(hS)(e.classes?.content, e.toast?.classes?.content))
			}, [G("div", {
				"data-title": "",
				class: o(I(hS)(e.classes?.title, e.toast.classes?.title))
			}, [ne.value ? (H(), W(jr(e.toast.title), s(Hi({ key: 0 }, e.toast.componentProps)), null, 16)) : (H(), U(J, { key: 1 }, [K(P(e.toast.title), 1)], 64))], 2), e.toast.description ? (H(), U("div", {
				key: 0,
				"data-description": "",
				class: o(I(hS)(e.descriptionClass, w.value, e.classes?.description, e.toast.classes?.description))
			}, [re.value ? (H(), W(jr(e.toast.description), s(Hi({ key: 0 }, e.toast.componentProps)), null, 16)) : (H(), U(J, { key: 1 }, [K(P(e.toast.description), 1)], 64))], 2)) : q("v-if", !0)], 2),
			e.toast.cancel ? (H(), U("button", {
				key: 1,
				style: i(e.toast.cancelButtonStyle || e.cancelButtonStyle),
				class: o(I(hS)(e.classes?.cancelButton, e.toast.classes?.cancelButton)),
				"data-button": "",
				"data-cancel": "",
				onClick: t[0] ||= (t) => {
					I(aS)(e.toast.cancel) && S.value && (e.toast.cancel.onClick?.(t), oe());
				}
			}, P(I(aS)(e.toast.cancel) ? e.toast.cancel?.label : e.toast.cancel), 7)) : q("v-if", !0),
			e.toast.action ? (H(), U("button", {
				key: 2,
				style: i(e.toast.actionButtonStyle || e.actionButtonStyle),
				class: o(I(hS)(e.classes?.actionButton, e.toast.classes?.actionButton)),
				"data-button": "",
				"data-action": "",
				onClick: t[1] ||= (t) => {
					I(aS)(e.toast.action) && (e.toast.action.onClick?.(t), t.defaultPrevented || oe());
				}
			}, P(I(aS)(e.toast.action) ? e.toast.action?.label : e.toast.action), 7)) : q("v-if", !0)
		], 64))], 46, vS));
	}
}), xS = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, SS = {}, CS = {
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
function wS(e, t) {
	return H(), U("svg", CS, t[0] ||= [G("line", {
		x1: "18",
		y1: "6",
		x2: "6",
		y2: "18"
	}, null, -1), G("line", {
		x1: "6",
		y1: "6",
		x2: "18",
		y2: "18"
	}, null, -1)]);
}
var TS = /* @__PURE__ */ xS(SS, [["render", wS]]), ES = ["data-visible"], DS = { class: "sonner-spinner" }, OS = /* @__PURE__ */ z({
	__name: "Loader",
	props: { visible: { type: Boolean } },
	setup(e) {
		let t = Array(12).fill(0);
		return (e, n) => (H(), U("div", {
			class: "sonner-loading-wrapper",
			"data-visible": e.visible
		}, [G("div", DS, [(H(!0), U(J, null, B(I(t), (e) => (H(), U("div", {
			key: `spinner-bar-${e}`,
			class: "sonner-loading-bar"
		}))), 128))])], 8, ES));
	}
}), kS = {}, AS = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function jS(e, t) {
	return H(), U("svg", AS, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var MS = /* @__PURE__ */ xS(kS, [["render", jS]]), NS = {}, PS = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function FS(e, t) {
	return H(), U("svg", PS, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var IS = /* @__PURE__ */ xS(NS, [["render", FS]]), LS = {}, RS = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function zS(e, t) {
	return H(), U("svg", RS, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var BS = /* @__PURE__ */ xS(LS, [["render", zS]]), VS = {}, HS = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function US(e, t) {
	return H(), U("svg", HS, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var WS = /* @__PURE__ */ xS(VS, [["render", US]]), GS = ["aria-label"], KS = [
	"data-sonner-theme",
	"dir",
	"data-theme",
	"data-rich-colors",
	"data-y-position",
	"data-x-position"
], qS = typeof window < "u" && typeof document < "u";
function JS() {
	if (typeof window > "u" || typeof document > "u") return "ltr";
	let e = document.documentElement.getAttribute("dir");
	return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var YS = /* @__PURE__ */ z({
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
		gap: { default: dS },
		visibleToasts: { default: oS },
		closeButton: {
			type: Boolean,
			default: !1
		},
		toastOptions: { default: () => ({}) },
		class: { default: "" },
		style: {},
		offset: { default: sS },
		mobileOffset: { default: cS },
		dir: { default: "auto" },
		swipeDirections: {},
		icons: {},
		containerAriaLabel: { default: "Notifications" }
	},
	setup(e) {
		let t = e, n = Lr(), r = /* @__PURE__ */ F([]), a = X(() => t.id ? r.value.filter((e) => e.toasterId === t.id) : r.value.filter((e) => !e.toasterId));
		function s(e, t) {
			return a.value.filter((n) => !n.position && t === 0 || n.position === e);
		}
		let c = X(() => {
			let e = a.value.filter((e) => e.position).map((e) => e.position);
			return e.length > 0 ? Array.from(new Set([t.position].concat(e))) : [t.position];
		}), l = X(() => {
			let e = {};
			return c.value.forEach((t) => {
				e[t] = r.value.filter((e) => e.position === t);
			}), e;
		}), u = /* @__PURE__ */ F([]), d = /* @__PURE__ */ F({}), f = /* @__PURE__ */ F(!1);
		Qn(() => {
			c.value.forEach((e) => {
				e in d.value || (d.value[e] = !1);
			});
		});
		let p = /* @__PURE__ */ F(t.theme === "system" ? typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t.theme), m = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(null), g = /* @__PURE__ */ F(!1), _ = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
		function v(e) {
			r.value.find((t) => t.id === e.id)?.delete || tS.dismiss(e.id), r.value = r.value.filter(({ id: t }) => t !== e.id), setTimeout(() => {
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
		Qn((e) => {
			e(tS.subscribe((e) => {
				e.dismiss ? requestAnimationFrame(() => {
					r.value = r.value.map((t) => t.id === e.id ? {
						...t,
						delete: !0
					} : t);
				}) : Ln(() => {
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
		}), Qn((e) => {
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
		}), Qn(() => {
			m.value && h.value && (h.value.focus({ preventScroll: !0 }), h.value = null, g.value = !1);
		}), Qn(() => {
			r.value.length <= 1 && Object.keys(d.value).forEach((e) => {
				d.value[e] = !1;
			});
		}), Qn((e) => {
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
			qS && (document.addEventListener("keydown", n), e(() => {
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
		return (e, r) => (H(), U(J, null, [q(" Remove item from normal navigation flow, only available via hotkey "), G("section", {
			"aria-label": `${e.containerAriaLabel} ${I(_)}`,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"aria-atomic": "false"
		}, [(H(!0), U(J, null, B(c.value, (r, a) => (H(), U("ol", Hi({
			key: r,
			ref_for: !0,
			ref_key: "listRef",
			ref: m,
			"data-sonner-toaster": "",
			"data-sonner-theme": p.value,
			class: t.class,
			dir: e.dir === "auto" ? JS() : e.dir,
			tabIndex: -1,
			"data-theme": e.theme,
			"data-rich-colors": e.richColors,
			"data-y-position": r.split("-")[0],
			"data-x-position": r.split("-")[1],
			style: {
				"--front-toast-height": `${u.value[0]?.height || 0}px`,
				"--width": `${I(uS)}px`,
				"--gap": `${e.gap}px`,
				...e.style,
				...I(n).style,
				...I(_S)(e.offset, e.mobileOffset)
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
		}), [(H(!0), U(J, null, B(s(r, a), (n, a) => (H(), W(bS, {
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
			"close-icon": L(() => [V(e.$slots, "close-icon", {}, () => [Y(TS)])]),
			"loading-icon": L(() => [V(e.$slots, "loading-icon", {}, () => [Y(OS, { visible: n.type === "loading" }, null, 8, ["visible"])])]),
			"success-icon": L(() => [V(e.$slots, "success-icon", {}, () => [Y(MS)])]),
			"error-icon": L(() => [V(e.$slots, "error-icon", {}, () => [Y(WS)])]),
			"warning-icon": L(() => [V(e.$slots, "warning-icon", {}, () => [Y(BS)])]),
			"info-icon": L(() => [V(e.$slots, "info-icon", {}, () => [Y(IS)])]),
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
		]))), 128))], 16, KS))), 128))], 8, GS)], 2112));
	}
});
// src/request.js
function XS() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function ZS(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function QS(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function $S(e) {
	return e?.code === "body_read_error";
}
function eC(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(XS());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(XS());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function tC(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function nC(e) {
	if (ZS(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function rC(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function iC(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = nC, onRetry: s = () => {}, wait: c = eC } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw XS();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || ZS(e)) throw XS();
			if (t >= n || !o(e, t)) throw e;
			let u = rC(t, e, {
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
function aC(e) {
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
async function oC(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = aC(t), a = !1, o = () => {
		a = !0, r.cancel(XS()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), XS();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || ZS(e) ? XS() : QS(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw XS();
		i.end();
	} catch (e) {
		throw a || ZS(e) ? XS() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function sC() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(XS()), r = new AbortController(), e ? r.abort(XS()) : t.add(r);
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
				n++, r && r.abort(XS()), r = null;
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
				for (let e of t) e.abort(XS());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
Z();
var cC = /* @__PURE__ */ Ct({}), lC = /* @__PURE__ */ Ct([]), uC = /* @__PURE__ */ F(""), dC = /* @__PURE__ */ F(!1), fC = /* @__PURE__ */ F(!1), pC = X(() => new Map(lC.value.map((e) => [e.id, e]))), mC = (e) => pC.value.get(e)?.name || e, hC = (e) => iS(String(e), { id: "heartqa-notice:" + String(e) }), gC = (e) => iS.error(e.message || String(e), { id: "heartqa-notice:" + (e.message || String(e)) }), _C = "guest", vC = /* @__PURE__ */ Ct(null), yC = /* @__PURE__ */ F(""), bC = /* @__PURE__ */ Ct(null), xC = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
xC?.addEventListener("message", () => {
	vC.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function SC(e, t = !0) {
	t && xC?.postMessage("changed"), _C = e?.marker || "guest", vC.value = e?.account || null, yC.value = "", bC.value = null;
}
async function CC() {
	try {
		SC(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		SC(null, !1);
	}
}
async function wC() {
	await $("/api/auth/logout", {}), SC(null), location.replace("/#login");
}
var TC = (e) => document.querySelector(e), EC = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), DC = {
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
}, OC = (e, t = "") => `<span class="tag ${t}">${EC(DC[e] || e)}</span>`, kC = {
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
function AC(e, t, n = _C, r) {
	e === 401 && n !== "guest" && n === _C && (SC(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : kC[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = tC(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function jC(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.reconnect = !0, t.cause = e, t;
}
async function MC(e, t) {
	try {
		return await t(e);
	} catch (t) {
		if (ZS(t)) throw t;
		let n = Ux(e.status, t);
		throw n.network = e.ok, n;
	}
}
async function $(e, t, n, r = {}, i) {
	let a = {
		headers: {},
		cache: "no-store"
	}, o = _C;
	return a.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : o, t === void 0 ? n && (a.method = n) : (a.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? a.body = t : (a.headers["Content-Type"] = "application/json", a.body = JSON.stringify(t))), r?.signal && (a.signal = r.signal), Zx(a.headers, i), $x(() => NC(e, a, o, r), { key: i });
}
async function NC(e, t, n, r) {
	let i;
	try {
		i = await fetch(e, t);
	} catch (e) {
		throw ZS(e) ? e : jC(e);
	}
	if (r?.receive && i.ok) {
		let e = Symbol("stream-result"), t, a = !1, o = !1;
		try {
			await oC(i.body, (s) => {
				if (o = !0, s.data.trim() === "[DONE]") throw a = !0, e;
				let c;
				try {
					c = JSON.parse(s.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (c && typeof c == "object") {
					if (c.type === "result") throw t = c.data, a = !0, e;
					if (c.type === "error") throw AC(c.status || i.status || 500, c.detail, n, c.retry_after);
					if (c.type === "done") throw a = !0, e;
					r.receive(c);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) {
				if ($S(t)) {
					let e = jC(t.cause ?? t);
					throw e.reconnect = !o, e;
				}
				throw t;
			}
		}
		if (a && t !== void 0) return t;
		let s = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw s.code = "stream_incomplete", s.reconnect = !o, s;
	}
	let a = await MC(i, (e) => e.text()), { kind: o, data: s } = Vx(i.status, a);
	if (!i.ok) {
		let e = AC(i.status, s?.detail, n, i.headers?.get?.("Retry-After"));
		throw e.retryable = i.headers?.get?.("X-HeartQA-Retryable") === "true", e.code = i.headers?.get?.("X-HeartQA-Error-Code") || "", e;
	}
	if (i.status === 204 || i.status === 205) return {};
	if (o === "invalid-json") {
		let e = Hx(i.status);
		throw e.code = "invalid_response", e;
	}
	return r?.withHeaders ? {
		data: s,
		headers: i.headers
	} : s;
}
async function PC(e, t) {
	let n = _C, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw ZS(e) ? e : jC(e);
	}
	if (!r.ok) {
		let e = await MC(r, (e) => e.text()), { data: t } = Vx(r.status, e);
		throw AC(r.status, t?.detail || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await MC(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var FC = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function IC(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var LC = 0, RC = null;
async function zC() {
	let e = ++LC;
	RC?.abort();
	let t = new AbortController();
	RC = t;
	try {
		let n = await $("/health", void 0, void 0, { signal: t.signal });
		e === LC && (cC.value = n);
	} catch (t) {
		if (ZS(t) && e !== LC) return;
		throw t;
	} finally {
		RC === t && (RC = null);
	}
}
var BC = 0, VC = null, HC = null;
function UC({ force: e = !1 } = {}) {
	if (!e) {
		if (fC.value) return Promise.resolve(lC.value);
		if (HC) return HC;
	}
	let t = ++BC;
	VC?.abort();
	let n = new AbortController();
	VC = n, dC.value = !0, uC.value = "";
	let r = (async () => {
		try {
			let e = await $("/api/wiki", void 0, void 0, { signal: n.signal });
			return t === BC && (lC.value = e, fC.value = !0), lC.value;
		} catch (e) {
			if (t === BC) {
				if (ZS(e)) return lC.value;
				lC.value = [], fC.value = !1, uC.value = e.message || String(e);
			}
			throw e;
		} finally {
			t === BC && (dC.value = !1, VC === n && (VC = null), HC === r && (HC = null));
		}
	})();
	return HC = r, r;
}
// \0plugin-vue:export-helper
var WC = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
// src/Mark.vue
Z();
var GC = {}, KC = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function qC(e, t) {
	return H(), U("svg", KC, [...t[0] ||= [Ri("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var JC = /*#__PURE__*/ WC(GC, [["render", qC]]), YC = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function XC(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function ZC(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function QC(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function $C(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function ew(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !XC()) return n;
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
			r = !0, E(), document.removeEventListener("visibilitychange", N), s?.disconnect(), c?.disconnect();
			try {
				a?.destroy();
			} catch {}
			try {
				i?.destroy();
			} catch {}
			a = null, i = null, e && t.onFallback?.();
		}
	}
	let O = null, ee = null, k = null, A = null;
	function j() {
		if (r || !i || !O) return !1;
		let t = e.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, 2), a = Math.max(1, Math.round(t.width * n)), o = Math.max(1, Math.round(t.height * n));
		return a === C && o === w && e.width === a && e.height === o || (C = a, w = o, e.width = a, e.height = o, O.configure({
			device: i,
			format: A,
			alphaMode: "premultiplied"
		})), !0;
	}
	function M(e) {
		if (o = 0, r || u || !l || document.hidden || !i || !O || !ee) return;
		let n = x ? Math.min(.05, Math.max(.001, (e - x) / 1e3)) : 1 / 60;
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), QC(h, v ? g : p, v ? _ : m, n);
		try {
			if (!j()) return;
			$C(T, {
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
				beat: ZC(b)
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
			r.setPipeline(ee), r.setBindGroup(0, k), r.draw(3, 1, 0, 0), r.end(), i.queue.submit([n.finish()]), S || (S = !0, t.onReady?.());
		} catch {
			D(!0);
			return;
		}
		o = requestAnimationFrame(M);
	}
	function te() {
		r || u || !l || document.hidden || o || (o = requestAnimationFrame(M));
	}
	function N() {
		document.hidden ? E() : te();
	}
	try {
		let t = await navigator.gpu.requestAdapter({ powerPreference: "low-power" });
		if (!t || r) return n;
		if (i = await t.requestDevice(), r) return i.destroy(), n;
		if (i.lost.then(() => D(!0)), O = e.getContext("webgpu"), !O) return D(!1), n;
		A = navigator.gpu.getPreferredCanvasFormat();
		let o = i.createShaderModule({ code: YC });
		if (typeof o.getCompilationInfo == "function") {
			let e = await o.getCompilationInfo();
			if (r || e.messages.some((e) => e.type === "error")) return D(!1), n;
		}
		let f = !1, p = !1;
		try {
			typeof i.pushErrorScope == "function" && typeof i.popErrorScope == "function" && (i.pushErrorScope("validation"), p = !0), a = i.createBuffer({
				size: 64,
				usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
			}), ee = i.createRenderPipeline({
				layout: "auto",
				vertex: {
					module: o,
					entryPoint: "vs_main"
				},
				fragment: {
					module: o,
					entryPoint: "fs_main",
					targets: [{ format: A }]
				},
				primitive: { topology: "triangle-list" }
			}), k = i.createBindGroup({
				layout: ee.getBindGroupLayout(0),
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
		return r || f || !a || !ee || !k ? (D(!1), n) : (j(), typeof ResizeObserver < "u" && (s = new ResizeObserver(() => {
			if (!r) try {
				j();
			} catch {
				D(!0);
			}
		}), s.observe(e)), typeof IntersectionObserver < "u" && (c = new IntersectionObserver((e) => {
			l = e.some((e) => e.isIntersecting), l ? te() : E();
		}, { threshold: .01 }), c.observe(e)), document.addEventListener("visibilitychange", N), te(), {
			active: !0,
			setPointer(e, t, n) {
				v = !!n, v && (g = Math.max(0, Math.min(1, e)), _ = Math.max(0, Math.min(1, t)));
			},
			setTheme(e) {
				d = !!e;
			},
			setPaused(e) {
				u = !!e, u ? E() : te();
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
Z();
var tw = /*#__PURE__*/ WC({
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
		let t = e, n = /* @__PURE__ */ F(null), r = /* @__PURE__ */ F(!1), i = /* @__PURE__ */ F(!1), a = null, s = null, c = null, l = null, u = !1;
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
		return R(() => t.active, () => {
			p();
		}), za(async () => {
			let e = n.value;
			if (!e || !XC()) return;
			c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = f();
			let o = !1, v = await ew(e, {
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
		}), Ua(() => {
			u = !0, _(), a?.destroy(), a = null;
		}), (t, a) => (H(), U("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: o(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]);
Z(), lx();
var nw = {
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
		return (t, n) => (H(), W(I(cx), null, {
			default: L(() => [Y(I(Sx), { "as-child": "" }, {
				default: L(() => [V(t.$slots, "default")]),
				_: 3
			}), Y(I(xx), null, {
				default: L(() => [Y(I(bx), {
					class: "qa-tip",
					side: e.side,
					"side-offset": 7,
					"collision-padding": 8
				}, {
					default: L(() => [V(t.$slots, "content", {}, () => [K(P(e.text), 1)]), Y(I($b), {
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
Z();
var rw = {
	class: "scene",
	"aria-label": "心知救助短片"
}, iw = { class: "rescue-logo" }, aw = {
	key: 2,
	class: "skip"
}, ow = { class: "scene-copy" }, sw = { class: "overline" }, cw = {
	key: 3,
	class: "timeline"
}, lw = ["disabled"], uw = ["aria-label"], dw = { class: "entry-badge" }, fw = { for: "user" }, pw = { class: "login-field" }, mw = [
	"maxlength",
	"minlength",
	"placeholder"
], hw = { class: "login-field" }, gw = { class: "code-card-info" }, _w = ["disabled"], vw = { for: "pwd" }, yw = { class: "login-field" }, bw = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], xw = ["aria-label"], Sw = { class: "login-field" }, Cw = {
	key: 3,
	class: "issue",
	role: "alert"
}, ww = ["disabled"], Tw = {
	class: "guest",
	href: "#ask"
}, Ew = {
	key: 0,
	class: "auth-success",
	role: "status"
}, Dw = "heartqa.rescue.seen", Ow = /*#__PURE__*/ WC({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ F(!t.quiet && !n.matches && !sessionStorage.getItem(Dw)), a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(0), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F("login"), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F("idle"), _ = /* @__PURE__ */ F("通过邮箱获取 6 位验证码"), v = /* @__PURE__ */ F("10 分钟内有效，支持整段粘贴自动填充"), y = /* @__PURE__ */ F(0), b = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F("登录成功"), S = /* @__PURE__ */ new Map(), C = 0;
		function w() {
			let e = f.value.trim().toLowerCase() + ":" + (d.value === "reset" ? "reset" : "register"), t = S.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return y.value = n, n > 0;
		}
		function T(e) {
			M.value || (d.value = e, j.value = "", k.value = "", O.value = "", p.value = "", A.value = !1, w() || (g.value = "idle", _.value = "通过邮箱获取 6 位验证码", v.value = "10 分钟内有效，支持整段粘贴自动填充"));
		}
		function E() {
			j.value = "", w() || (g.value = "idle", _.value = "邮箱已更改，请重新获取验证码", v.value = "冷却时间按邮箱独立计算，新邮箱可立即发送");
		}
		async function D() {
			if (h.value || y.value > 0) return;
			let e = f.value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
				g.value = "failed", _.value = "邮箱格式有误", v.value = "请输入有效的电子邮箱地址（如 name@example.com）";
				return;
			}
			h.value = !0, g.value = "idle", _.value = "正在发送验证码…", v.value = "请稍候片刻", j.value = "";
			let t = d.value === "reset" ? "reset" : "register";
			try {
				let n = await $("/api/auth/email-code", {
					email: e,
					purpose: t
				}), r = Number(n.cooldown_seconds) || 60;
				S.set(e.toLowerCase() + ":" + t, Date.now() + r * 1e3), g.value = "sent", _.value = n.message || `验证码已发送至 ${e}`, v.value = n.preview_code ? `本地教学模式 · 测试验证码：${n.preview_code}（10 分钟内有效，可直接输入或粘贴）` : "10 分钟内有效，没收到请查看垃圾邮件", w(), clearInterval(C), C = setInterval(() => {
					w() || clearInterval(C);
				}, 500), await Ln(), m.value?.$el?.focus();
			} catch (e) {
				g.value = "failed", _.value = "验证码发送失败", v.value = e.message || "请稍后重试";
			} finally {
				h.value = !1;
			}
		}
		let O = /* @__PURE__ */ F(""), ee = /* @__PURE__ */ F(""), k = /* @__PURE__ */ F(""), A = /* @__PURE__ */ F(!1), j = /* @__PURE__ */ F(""), M = /* @__PURE__ */ F(!1), te = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], N = X(() => te[l.value] || te[0]), ne = !1, re, ie = 0, ae = 0, oe, se = !1;
		function ce() {
			if (se) return;
			se = !0;
			let e = new Image();
			e.decoding = "async", e.src = "/ui/rescue.webp";
		}
		function le() {
			oe &&= (oe.cancel(), null);
		}
		function ue(e) {
			let t = c.value, n = s.value;
			if (!t || !n || !r.value) return;
			let i = ((Number.isFinite(n.duration) && n.duration > 0 ? n.duration : 7) || 7) * 1e3, a = Math.max(0, Math.min(i, (n.currentTime || 0) * 1e3));
			typeof t.animate == "function" ? (oe ? oe.effect?.getTiming().duration !== i && oe.effect.updateTiming({ duration: i }) : oe = t.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
				duration: i,
				easing: "linear",
				fill: "forwards"
			}), oe.playbackRate = n.playbackRate || 1, oe.currentTime = a, e && !n.paused && !n.ended ? oe.play() : oe.pause()) : t.style.transform = `scaleX(${a / i})`;
		}
		function de() {
			ue(!0), ce();
		}
		function fe() {
			oe?.pause();
		}
		function pe(e) {
			clearTimeout(re);
			let t = 25e3 - (performance.now() - ie);
			re = setTimeout(() => he(!0), Math.max(0, Math.min(e, t)));
		}
		function me(e) {
			let t = e.target;
			if (!r.value || t !== s.value) return;
			t.currentTime > ae && (ae = t.currentTime, pe(5e3));
			let n = t.currentTime / (t.duration || 7), i = n < .41 ? 0 : n < .8 ? 1 : 2;
			i !== l.value && (l.value = i), !oe && c.value && ue(!t.paused && !t.ended);
		}
		function he(e = !1) {
			r.value && (clearTimeout(re), le(), sessionStorage.setItem(Dw, "1"), u.value = e, a.value = !e && !t.quiet && !n.matches, r.value = !1, s.value?.pause());
		}
		function ge() {
			if (!r.value || !s.value) return;
			let e = s.value;
			le(), ie = performance.now(), ae = 0, pe(11e3), e.play().catch(() => {
				s.value === e && he(!0);
			});
		}
		async function _e() {
			A.value = !1, l.value = 0, a.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Ln(), ge();
		}
		function ve(e) {
			e.key === "Escape" && r.value && he();
		}
		function ye(e) {
			e.matches && he();
		}
		za(() => {
			window.addEventListener("keydown", ve), n.addEventListener("change", ye), ge();
		}), Ua(() => {
			ne = !0, clearTimeout(re), le(), clearInterval(C), window.removeEventListener("keydown", ve), n.removeEventListener("change", ye);
		});
		async function be() {
			if (M.value || r.value) return;
			if (j.value = "", A.value = !1, d.value !== "reset" && !ee.value.trim()) {
				j.value = "请输入用户名";
				return;
			}
			if (d.value !== "login") {
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) {
					j.value = "请输入有效的绑定邮箱";
					return;
				}
				if (p.value.length !== 6) {
					j.value = "请输入完整的 6 位邮箱验证码";
					return;
				}
				if (k.value !== O.value) {
					j.value = "两次输入的密码不一致";
					return;
				}
			}
			let e = location.hash;
			M.value = !0;
			try {
				if (d.value === "reset") {
					if (await $("/api/auth/reset-password", {
						email: f.value.trim(),
						email_code: p.value,
						new_password: k.value
					}), ne) return;
					x.value = "密码已重置，请使用新密码登录", b.value = !0, setTimeout(() => {
						ne || (b.value = !1, T("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = d.value === "register" ? {
					username: ee.value.trim(),
					password: k.value,
					email: f.value.trim(),
					email_code: p.value
				} : {
					username: ee.value.trim(),
					password: k.value
				}, i = await $("/api/auth/" + (d.value === "register" ? "register" : "login") + "?web=true", r);
				if (ne || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				k.value = "", SC(i), x.value = d.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", b.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					ne || location.replace(a);
				}, t.quiet || n.matches ? 350 : 950);
			} catch (e) {
				j.value = e.status === 401 ? "用户名/邮箱或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				M.value = !1;
			}
		}
		return (t, n) => (H(), U("div", { class: o(["entrance", {
			playing: r.value,
			transitioned: a.value
		}]) }, [G("section", rw, [
			r.value ? (H(), U("video", {
				key: 0,
				ref_key: "film",
				ref: s,
				muted: "",
				playsinline: "",
				preload: "auto",
				disablepictureinpicture: "",
				"aria-label": "救护车穿过夜晚的街道，抵达亮着灯的医院",
				src: "/ui/rescue.webm",
				onLoadedmetadata: n[0] ||= (e) => ue(!1),
				onPlaying: de,
				onWaiting: fe,
				onPause: fe,
				onRatechange: n[1] ||= (e) => ue(!0),
				onTimeupdate: me,
				onEnded: n[2] ||= (e) => he(),
				onError: n[3] ||= (e) => he(!0)
			}, null, 544)) : (H(), U(J, { key: 1 }, [n[17] ||= G("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), Y(tw, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			G("div", iw, [
				Y(JC),
				n[18] ||= K("心知 ", -1),
				n[19] ||= G("span", null, "HeartQA", -1)
			]),
			r.value ? (H(), U("div", aw, [G("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => he()
			}, "访客进入"), G("button", { onClick: n[5] ||= (e) => he() }, [n[20] ||= K("跳过短片 ", -1), Y(I(Bl), { size: 16 })])])) : q("", !0),
			G("div", ow, [G("div", sw, [Y(I(Bc), { size: 21 }), K(P(r.value ? "急救途中" : "心电科普工作台"), 1)]), (H(), U("div", {
				class: "headline",
				key: r.value ? l.value : "end"
			}, P(r.value ? N.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (H(), U("div", cw, [G("span", {
				ref_key: "timelineBar",
				ref: c
			}, null, 512)])) : u.value ? q("", !0) : (H(), U("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: _e,
				disabled: M.value
			}, [
				Y(I(rl), { size: 21 }),
				n[21] ||= K(" 重播短片 ", -1),
				n[22] ||= G("small", null, "00:07", -1)
			], 8, lw))
		]), r.value ? q("", !0) : (H(), U("main", {
			key: 0,
			class: o(["access", { extended: d.value !== "login" }])
		}, [
			Y(nw, { text: e.dark ? "浅色模式" : "深色模式" }, {
				default: L(() => [G("button", {
					class: "plain theme",
					onClick: n[6] ||= (e) => t.$emit("theme"),
					"aria-label": e.dark ? "浅色模式" : "深色模式"
				}, [(H(), W(jr(e.dark ? I(Wl) : I(Tl)), { size: 20 }))], 8, uw)]),
				_: 1
			}, 8, ["text"]),
			Y(I(Fb), {
				class: "login-body",
				"model-value": d.value,
				"activation-mode": "manual",
				"onUpdate:modelValue": T
			}, {
				default: L(() => [
					G("div", dw, [Y(I(Rl), { size: 17 }), n[23] ||= K("心知学习空间", -1)]),
					Y(I(Hb), {
						class: "auth-seg",
						"aria-label": "认证方式"
					}, {
						default: L(() => [
							Y(I(Vb), { class: "auth-seg-thumb" }),
							Y(I(Ub), {
								value: "login",
								disabled: M.value
							}, {
								default: L(() => [...n[24] ||= [K("登录", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							Y(I(Ub), {
								value: "register",
								disabled: M.value
							}, {
								default: L(() => [...n[25] ||= [K("邮箱注册", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							Y(I(Ub), {
								value: "reset",
								disabled: M.value
							}, {
								default: L(() => [...n[26] ||= [K("找回密码", -1)]]),
								_: 1
							}, 8, ["disabled"])
						]),
						_: 1
					}),
					(H(), W(I(Bb), {
						key: d.value,
						value: d.value,
						tabindex: "-1"
					}, {
						default: L(() => [
							G("h1", null, P(d.value === "register" ? "创建学习账号" : d.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
							G("p", null, P(d.value === "register" ? "验证邮箱后，可保存和管理问答记录。" : d.value === "reset" ? "验证注册邮箱后，设置新密码。" : "使用用户名或绑定邮箱登录，管理员也从这里进入。"), 1),
							G("form", {
								id: "login",
								onSubmit: Sc(be, ["prevent"])
							}, [
								d.value === "reset" ? q("", !0) : (H(), U(J, { key: 0 }, [G("label", fw, P(d.value === "login" ? "用户名或邮箱" : "用户名"), 1), G("div", pw, [Y(I(Jl), { size: 19 }), qn(G("input", {
									id: "user",
									"onUpdate:modelValue": n[7] ||= (e) => ee.value = e,
									required: "",
									maxlength: d.value === "register" ? 32 : 160,
									minlength: d.value === "register" ? 2 : 1,
									autocomplete: "username",
									placeholder: d.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
									onInput: n[8] ||= (e) => j.value = ""
								}, null, 40, mw), [[hc, ee.value]])])], 64)),
								d.value === "login" ? q("", !0) : (H(), U(J, { key: 1 }, [
									n[27] ||= G("label", { for: "email" }, "绑定邮箱", -1),
									G("div", hw, [Y(I(Cl), { size: 19 }), qn(G("input", {
										id: "email",
										"onUpdate:modelValue": n[9] ||= (e) => f.value = e,
										type: "email",
										required: "",
										maxlength: "160",
										autocomplete: "email",
										placeholder: "name@example.com",
										onInput: E
									}, null, 544), [[hc, f.value]])]),
									n[28] ||= G("label", { for: "email-otp" }, "邮箱验证码", -1),
									G("div", {
										class: o(["code-card", g.value]),
										role: "status",
										"aria-live": "polite"
									}, [
										G("div", gw, [G("strong", null, P(_.value), 1), G("span", null, P(v.value), 1)]),
										G("button", {
											type: "button",
											class: "code-send-btn",
											disabled: h.value || y.value > 0,
											onClick: D
										}, P(h.value ? "发送中…" : y.value > 0 ? y.value + "s 后重发" : "发送验证码"), 9, _w),
										y.value ? (H(), W(I($y), {
											key: 0,
											class: "code-bar",
											"model-value": y.value,
											max: 60,
											"aria-label": "重新发送等待时间",
											"get-value-label": (e) => e + " 秒"
										}, {
											default: L(() => [Y(I(eb), {
												as: "i",
												style: i({ width: y.value / 60 * 100 + "%" })
											}, null, 8, ["style"])]),
											_: 1
										}, 8, ["model-value", "get-value-label"])) : q("", !0)
									], 2),
									Y(I(Fx), {
										ref_key: "otpInput",
										ref: m,
										id: "email-otp",
										modelValue: p.value,
										"onUpdate:modelValue": n[10] ||= (e) => p.value = e,
										maxlength: 6,
										pattern: I(Ix),
										"aria-label": "6 位邮箱验证码",
										"container-class": "otp-grid",
										onInput: n[11] ||= (e) => j.value = ""
									}, {
										default: L(({ slots: e }) => [(H(!0), U(J, null, B(e, (e, t) => (H(), U("div", {
											key: t,
											class: o(["otp-box", {
												filled: !!e.char,
												active: e.isActive
											}])
										}, P(e.char || ""), 3))), 128))]),
										_: 1
									}, 8, ["modelValue", "pattern"])
								], 64)),
								G("label", vw, P(d.value === "reset" ? "新密码" : "密码"), 1),
								G("div", yw, [
									Y(I(bl), { size: 19 }),
									qn(G("input", {
										id: "pwd",
										"onUpdate:modelValue": n[12] ||= (e) => k.value = e,
										required: "",
										maxlength: "256",
										type: A.value ? "text" : "password",
										autocomplete: d.value === "login" ? "current-password" : "new-password",
										minlength: d.value === "login" ? 1 : 12,
										placeholder: d.value === "login" ? "请输入密码" : "至少 12 个字符",
										onInput: n[13] ||= (e) => j.value = ""
									}, null, 40, bw), [[yc, k.value]]),
									G("button", {
										type: "button",
										class: "plain",
										"aria-label": A.value ? "隐藏密码" : "显示密码",
										onClick: n[14] ||= (e) => A.value = !A.value
									}, [(H(), W(jr(A.value ? I(ll) : I(ul)), { size: 19 }))], 8, xw)
								]),
								d.value === "login" ? q("", !0) : (H(), U(J, { key: 2 }, [n[29] ||= G("label", { for: "confirm-pwd" }, "确认密码", -1), G("div", Sw, [Y(I(bl), { size: 19 }), qn(G("input", {
									id: "confirm-pwd",
									"onUpdate:modelValue": n[15] ||= (e) => O.value = e,
									type: "password",
									autocomplete: "new-password",
									required: "",
									maxlength: "256",
									placeholder: "请再次输入密码",
									onInput: n[16] ||= (e) => j.value = ""
								}, null, 544), [[hc, O.value]])])], 64)),
								j.value ? (H(), U("div", Cw, P(j.value), 1)) : q("", !0),
								G("button", {
									class: "enter",
									type: "submit",
									disabled: M.value
								}, [K(P(M.value ? "请稍候…" : d.value === "register" ? "验证邮箱并注册" : d.value === "reset" ? "重置密码" : "登录") + " ", 1), Y(I(Hc), { size: 19 })], 8, ww)
							], 32)
						]),
						_: 1
					}, 8, ["value"])),
					n[32] ||= G("div", { class: "divider" }, "仅浏览学习内容", -1),
					G("a", Tw, [n[30] ||= K("以访客身份进入问答 ", -1), Y(I(Hc), { size: 17 })]),
					b.value ? (H(), U("div", Ew, [n[31] ||= G("svg", {
						class: "ok-mark",
						width: "58",
						height: "58",
						viewBox: "0 0 64 64",
						fill: "none"
					}, [G("circle", {
						cx: "32",
						cy: "32",
						r: "26",
						stroke: "#16a34a",
						"stroke-width": "3.5"
					}), G("path", {
						d: "M21 33 L29 41 L44 25",
						stroke: "#16a34a",
						"stroke-width": "3.8",
						"stroke-linecap": "round",
						"stroke-linejoin": "round"
					})], -1), G("strong", null, P(x.value), 1)])) : q("", !0)
				]),
				_: 1
			}, 8, ["model-value"]),
			n[33] ||= G("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		], 2))], 2));
	}
}, [["__scopeId", "data-v-7ee79f50"]]), kw = 4, Aw = [];
function jw(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	Aw.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), Aw.length > 8 && Aw.shift();
}
function Mw(e) {
	for (let t = Aw.length - 1; t >= 0; t--) Aw[t].age += e, Aw[t].age > 3.5 && Aw.splice(t, 1);
	return Aw;
}
function Nw(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var Pw = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", Fw = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", Iw = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function Lw(e, t = {}) {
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
		u || (o += n, Mw(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: Pw }), u = await t.createRenderPipelineAsync({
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
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = Nw(n.mode), f[7] = n.bpm;
						let s = Math.max(0, Aw.length - kw);
						for (let e = 0; e < kw; e++) {
							let t = 8 + e * 4, n = Aw[s + e];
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
		t(_.VERTEX_SHADER, Fw), t(_.FRAGMENT_SHADER, Iw), _.linkProgram(a), _.useProgram(a);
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
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, Nw(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, Aw.length - kw);
			for (let e = 0; e < kw; e++) {
				let n = Aw[t + e];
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
Z();
var Rw = /*#__PURE__*/ WC({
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
		let n = e, r = t, i = /* @__PURE__ */ F(null), a = null, o = !1;
		return R(() => [
			n.dark,
			n.quiet,
			n.mode
		], ([e, t, n]) => {
			a?.setOptions({
				dark: e,
				quiet: t,
				mode: n
			});
		}), za(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await Lw(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Ua(() => {
			o = !0, a?.destroy(), a = null;
		}), (e, t) => (H(), U("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-d5d14c9f"]]);
String.raw;
var zw = String.raw, Bw = (() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), Vw = typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), Hw = typeof matchMedia < "u" ? matchMedia("(prefers-reduced-motion: reduce)") : null, Uw = "--_number-flow-d-opacity", Ww = "--_number-flow-d-width", Gw = "--_number-flow-dx", Kw = "--_number-flow-d", qw = (() => {
	try {
		return CSS.registerProperty({
			name: Uw,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: Gw,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: Ww,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: Kw,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})(), Jw = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", Yw = `calc(${Jw} * 2)`, Xw = "var(--number-flow-mask-width, 0.5em)", Zw = `calc(${Xw} / var(--scale-x))`, Qw = "#000 0, transparent 71%", $w = zw`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${Ww}) / var(--width));transform:translateX(var(${Gw})) scaleX(var(--scale-x));margin:0 calc(-1 * ${Xw});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${Zw},#000 calc(100% - ${Zw}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${Yw},#000 calc(100% - ${Yw}),transparent 100% ),radial-gradient(at bottom right,${Qw}),radial-gradient(at bottom left,${Qw}),radial-gradient(at top left,${Qw}),radial-gradient(at top right,${Qw});-webkit-mask-size:100% calc(100% - ${Yw} * 2),calc(100% - ${Zw} * 2) 100%,${Zw} ${Yw},${Zw} ${Yw},${Zw} ${Yw},${Zw} ${Yw};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${Jw} ${Xw};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${Gw})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${Kw})}.digit__num,.number .section::after{padding:${Jw} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${Uw}))}`, eT = typeof HTMLElement < "u" ? HTMLElement : class {};
zw`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${Jw} 0}.symbol{white-space:pre}`;
var tT = (e, t, n) => {
	let r = document.createElement(e), [i, a] = Array.isArray(t) ? [void 0, t] : [t, n];
	return i && Object.assign(r, i), a?.forEach((e) => r.appendChild(e)), r;
}, nT = (e, t) => t === "left" ? e.offsetLeft : ((e.offsetParent instanceof HTMLElement ? e.offsetParent : null)?.offsetWidth ?? 0) - e.offsetWidth - e.offsetLeft, rT = (e) => e.offsetWidth > 0 && e.offsetHeight > 0, iT = (e, t) => {
	typeof HTMLElement < "u" && typeof customElements < "u" && !customElements.get(e) && customElements.define(e, t);
};
function aT(e, t, { reverse: n = !1 } = {}) {
	let r = e.length;
	for (let i = n ? r - 1 : 0; n ? i >= 0 : i < r; n ? i-- : i++) t(e[i], i);
}
function oT(e, t, n, r) {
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
var sT = Vw && Bw && qw, cT = class extends eT {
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
			this._data = e, this.computedTrend = typeof this.trend == "function" ? this.trend(c.value, s) : this.trend, this.computedAnimated = sT && this._animated && (!this.respectMotionPreference || !((t = Hw) != null && t.matches)) && rT(this) && this.ownerDocument.visibilityState === "visible", (n = this.plugins) == null || n.forEach((t) => t.onUpdate?.call(t, e, c, this)), this.batched || this.willUpdate(), this._pre.update(r), this._num.update({
				integer: i,
				fraction: a
			}), this._post.update(o), this.batched || this.didUpdate();
		} else {
			this._data = e, this.attachShadow({ mode: "open" });
			try {
				this._internals ??= this.attachInternals(), this._internals.role = "img";
			} catch {}
			let t = document.createElement("style");
			this.nonce && (t.nonce = this.nonce), t.textContent = $w, this.shadowRoot.appendChild(t), this._pre = new fT(this, r, {
				justify: "right",
				part: "left"
			}), this.shadowRoot.appendChild(this._pre.el), this._num = new lT(this, i, a), this.shadowRoot.appendChild(this._num.el), this._post = new fT(this, o, {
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
		this._preUpdated = sT && this._animated && (!this.respectMotionPreference || !((e = Hw) != null && e.matches)) && this.ownerDocument.visibilityState === "visible", this._preUpdated && (this._pre.willUpdate(), this._num.willUpdate(), this._post.willUpdate());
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
cT.defaultProps = {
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
var lT = class {
	constructor(e, t, n, { className: r, ...i } = {}) {
		this.flow = e, this._integer = new dT(e, t, {
			justify: "right",
			part: "integer"
		}), this._fraction = new dT(e, n, {
			justify: "left",
			part: "fraction"
		}), this._inner = tT("span", { className: "number__inner" }, [this._integer.el, this._fraction.el]), this.el = tT("span", {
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
			[Gw]: [`${t}px`, "0px"],
			[Ww]: [r, 0]
		}, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, uT = class {
	constructor(e, t, { justify: n, className: r, ...i }, a) {
		this.flow = e, this.children = /* @__PURE__ */ new Map(), this.onCharRemove = (e) => () => {
			this.children.delete(e);
		}, this.justify = n;
		let o = t.map((e) => this.addChar(e).el);
		this.el = tT("span", {
			...i,
			className: `section section--justify-${n} ${r ?? ""}`
		}, a ? a(o) : o);
	}
	addChar(e, { startDigitsAtZero: t = !1, ...n } = {}) {
		let r = e.type === "integer" || e.type === "fraction" ? new hT(this, e.type, t ? 0 : e.value, e.pos, {
			...n,
			onRemove: this.onCharRemove(e.key)
		}) : new gT(this, e.type, e.value, {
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
			e.el.style.top = `${e.el.offsetTop}px`, e.el.style[this.justify] = `${nT(e.el, this.justify)}px`;
		}), e.forEach((e) => {
			e.el.setAttribute("inert", ""), e.present = !1;
		});
	}
	addNewAndUpdateExisting(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = this.justify === "left", i = r ? "prepend" : "append";
		if (aT(e, (e) => {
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
}, dT = class extends uT {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n), this.unpop(n);
		}), this.addNewAndUpdateExisting(e), t.forEach((e) => {
			e instanceof hT && e.update(0);
		}), this.pop(t);
	}
}, fT = class extends uT {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n);
		}), this.pop(t), this.addNewAndUpdateExisting(e);
	}
}, pT = class {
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
			this.el.style.setProperty("--_number-flow-d-opacity", e ? "0" : "-.999"), this.el.animate({ [Uw]: e ? [-.9999, 0] : [.999, 0] }, {
				...this.flow.opacityTiming,
				composite: "accumulate"
			}), e ? this.flow.removeEventListener("animationsfinish", this._remove) : this.flow.addEventListener("animationsfinish", this._remove, { once: !0 });
		}
	}
}, mT = class extends pT {
	constructor(e, t, n, r) {
		super(e.flow, n, r), this.section = e, this.value = t, this.el = n;
	}
}, hT = class extends mT {
	constructor(e, t, n, r, i) {
		let a = (e.flow.digits?.[r]?.max ?? 9) + 1, o = Array.from({ length: a }).map((e, t) => {
			let r = tT("span", { className: "digit__num" }, [document.createTextNode(String(t))]);
			return t !== n && r.setAttribute("inert", ""), r.style.setProperty("--n", String(t)), r;
		}), s = tT("span", {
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
}, gT = class extends mT {
	constructor(e, t, n, r) {
		let i = tT("span", {
			className: "symbol__value",
			textContent: n
		});
		super(e, n, tT("span", {
			part: `symbol ${t}`,
			className: "symbol"
		}, [i]), r), this.type = t, this._children = /* @__PURE__ */ new Map(), this._onChildRemove = (e) => () => {
			this._children.delete(e);
		}, this._children.set(n, new pT(this.flow, i, { onRemove: this._onChildRemove(n) }));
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
				let t = tT("span", {
					className: "symbol__value",
					textContent: e
				});
				this.el.appendChild(t), this._children.set(e, new pT(this.flow, t, {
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
Z();
var _T = String.raw;
(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)");
var vT = "--_number-flow-d-opacity", yT = "--_number-flow-d-width", bT = "--_number-flow-dx", xT = "--_number-flow-d";
(() => {
	try {
		return CSS.registerProperty({
			name: vT,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: bT,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: yT,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: xT,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})();
var ST = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", CT = `calc(${ST} * 2)`, wT = "var(--number-flow-mask-width, 0.5em)", TT = `calc(${wT} / var(--scale-x))`, ET = "#000 0, transparent 71%", DT = _T`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${yT}) / var(--width));transform:translateX(var(${bT})) scaleX(var(--scale-x));margin:0 calc(-1 * ${wT});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${TT},#000 calc(100% - ${TT}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${CT},#000 calc(100% - ${CT}),transparent 100% ),radial-gradient(at bottom right,${ET}),radial-gradient(at bottom left,${ET}),radial-gradient(at top left,${ET}),radial-gradient(at top right,${ET});-webkit-mask-size:100% calc(100% - ${CT} * 2),calc(100% - ${TT} * 2) 100%,${TT} ${CT},${TT} ${CT},${TT} ${CT},${TT} ${CT};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${ST} ${wT};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${bT})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${xT})}.digit__num,.number .section::after{padding:${ST} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${vT}))}`, OT = _T`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${ST} 0}.symbol{white-space:pre}`, kT = (e = "") => _T`:where(number-flow${e}){line-height:1}number-flow${e} > span{font-kerning:none;display:inline-block;padding:${CT} 0}`, AT = (e) => [
	OT,
	kT(e),
	DT
], jT = Symbol(), MT = [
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
], NT = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "index",
	props: {
		transformTiming: { default: () => cT.defaultProps.transformTiming },
		spinTiming: { default: () => cT.defaultProps.spinTiming },
		opacityTiming: { default: () => cT.defaultProps.opacityTiming },
		animated: {
			type: Boolean,
			default: () => cT.defaultProps.animated
		},
		respectMotionPreference: {
			type: Boolean,
			default: () => cT.defaultProps.respectMotionPreference
		},
		trend: {
			type: [Number, Function],
			default: () => cT.defaultProps.trend
		},
		plugins: { default: () => cT.defaultProps.plugins },
		digits: { default: () => cT.defaultProps.digits },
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
		let r = /* @__PURE__ */ F();
		t({ el: r });
		let i = n, a = X(() => new Intl.NumberFormat(e.locales, e.format)), o = X(() => oT(e.value, a.value, e.prefix, e.suffix)), s = Xn(jT, void 0);
		return s?.(r, o), (e, t) => (H(), U("number-flow-vue", Hi({
			ref_key: "el",
			ref: r
		}, e.$attrs, {
			batched: !!I(s),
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
			innerHTML: I(void 0),
			"data-allow-mismatch": "",
			onAnimationsstart: t[0] ||= (e) => i("animationsstart"),
			onAnimationsfinish: t[1] ||= (e) => i("animationsfinish"),
			data: o.value
		}), null, 16, MT));
	}
});
AT("-vue"), iT("number-flow-vue", cT), Z(), Uu();
var PT = { class: "palette-search" }, FT = {
	key: 0,
	role: "status"
}, IT = /*#__PURE__*/ WC({
	__name: "PagePalette",
	props: {
		groups: Array,
		href: Function
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F("");
		R(n, () => {
			r.value = "";
		});
		let i = X(() => t.groups.flatMap(([e, t]) => t.filter(([t, n]) => (n + " " + e + " " + t).includes(r.value.trim().toLowerCase())).map(([t, n, r]) => ({
			key: t,
			title: n,
			icon: r,
			group: e
		}))));
		ku(["k", "K"], (e) => {
			!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.isComposing || e.defaultPrevented || document.querySelector("#details, [role=listbox][data-state=open]") || (e.preventDefault(), e.repeat || (n.value = !n.value));
		});
		function a(e) {
			n.value = !1, location.assign(t.href(e));
		}
		return (e, t) => (H(), W(I(qp), {
			open: n.value,
			"onUpdate:open": t[1] ||= (e) => n.value = e
		}, {
			default: L(() => [Y(I(rh), {
				class: "plain",
				"aria-label": "搜索页面",
				title: "搜索页面 (Ctrl / ⌘ K)"
			}, {
				default: L(() => [Y(I(Il), { size: 19 })]),
				_: 1
			}), Y(I(th), null, {
				default: L(() => [Y(I($m), { class: "palette-overlay" }), Y(I(Zm), {
					class: "palette",
					"aria-describedby": void 0
				}, {
					default: L(() => [Y(I(nh), { class: "palette-title" }, {
						default: L(() => [...t[2] ||= [K("快速跳转", -1)]]),
						_: 1
					}), Y(I(Kh), { "onUpdate:modelValue": a }, {
						default: L(() => [
							G("div", PT, [
								Y(I(Il), { size: 19 }),
								Y(I(Jh), {
									modelValue: r.value,
									"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
									"auto-focus": "",
									"aria-label": "页面名称",
									placeholder: "搜索页面或分组…"
								}, null, 8, ["modelValue"]),
								Y(I(Jp), {
									class: "plain",
									"aria-label": "关闭搜索"
								}, {
									default: L(() => [Y(I(Xl), { size: 18 })]),
									_: 1
								})
							]),
							Y(I(qh), {
								class: "palette-list",
								"aria-label": "可访问页面"
							}, {
								default: L(() => [(H(!0), U(J, null, B(i.value, (e) => (H(), W(I(Qh), {
									key: e.key,
									value: e.key,
									class: "palette-item"
								}, {
									default: L(() => [
										(H(), W(jr(e.icon), { size: 17 })),
										K(" " + P(e.title), 1),
										G("small", null, P(e.group), 1)
									]),
									_: 2
								}, 1032, ["value"]))), 128))]),
								_: 1
							}),
							i.value.length ? q("", !0) : (H(), U("p", FT, "没有匹配的页面"))
						]),
						_: 1
					})]),
					_: 1
				})]),
				_: 1
			})]),
			_: 1
		}, 8, ["open"]));
	}
}, [["__scopeId", "data-v-bb495dd8"]]);
// src/motion.js
function LT() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function RT(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function zT(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || LT()) return;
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
function BT(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, LT()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (LT()) return;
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
var VT = /[\u0000-\u001f\u007f]/;
function HT(e) {
	if (typeof e != "string" || VT.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function UT(e) {
	if (typeof e != "string" || VT.test(e)) return "";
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
function WT(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function GT(e, t) {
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
function KT(e, t, n, r) {
	let { nodes: i, box: a } = GT(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(WT(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${EC(mC(e.from) + " · " + e.predicate + " → " + mC(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(WT(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${EC(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${EC(e.name)}">
    <title>${EC(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${EC(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || LT()) {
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
					let e = RT(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = RT(r, 180, 520) * Math.exp(-t.age * .7);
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
		LT() || (jw(n, r, .92), y.push({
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
	TC("#zoomIn").onclick = () => T(.8), TC("#zoomOut").onclick = () => T(1.25), TC("#fitMap").onclick = () => KT(e, t, n, r), e.onkeydown = (e) => {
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
function qT(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(EC);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + EC(mC(e.from)) + " → " + EC(e.predicate) + " → " + EC(mC(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + EC(mC(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? OC(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${EC(e)}">${EC(e.slice(0, 8))}…${EC(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function JT(e) {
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
function YT(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + EC(r.join("。")) + "</p>" : "";
}
function XT(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${EC(t.trace.retrieval_ms ?? "—")}</td><td>${EC(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${OC("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
Z();
var ZT = ["viewBox"], QT = ["d", "stroke"], $T = ["x", "y"], eE = ["transform"], tE = ["d"], nE = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, rE = ["d"], iE = ["points", "stroke-width"], aE = ["d"], oE = ["x", "height"], sE = {
	key: 2,
	"pointer-events": "none"
}, cE = ["d"], lE = ["cx", "cy"], uE = ["transform"], dE = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, fE = /*#__PURE__*/ WC({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		compact: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : t.compact ? 390 : 820, a = t.mini ? 0 : 54, s = r - a - 10, c = t.mini ? 360 : 1e3, l = X(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, c).map(Math.abs))))), u = X(() => t.mini ? 23 / l.value : 42 / Math.ceil(l.value)), d = X(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, c).map((e, t) => (a + s * t / c).toFixed(2) + "," + (-e * u.value).toFixed(2)).join(" ")
		}))), f = /* @__PURE__ */ F();
		function p(e) {
			if (t.mini) return;
			let i = e.currentTarget.getBoundingClientRect(), o = (e.clientX - i.left) / i.width * r, l = (e.clientY - i.top) / i.height * (n * d.value.length + 26), u = Math.floor(l / n), p = Math.round((o - a) / s * c);
			u < 0 || u >= d.value.length || p < 0 || p >= c ? f.value = null : f.value = {
				x: o,
				index: u,
				lead: d.value[u].name,
				t: (p / 100).toFixed(2),
				v: t.wave.values[t.indices[u]][p]
			};
		}
		return (t, c) => (H(), U("svg", {
			class: o(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				I(r),
				I(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: p,
			onPointerleave: c[0] ||= (e) => f.value = null
		}, [
			e.mini ? q("", !0) : (H(), U(J, { key: 0 }, [(H(), U(J, null, B(51, (t, r) => G("path", {
				key: r,
				d: "M" + (I(a) + s * r / 50) + " 1v" + I(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, QT)), 64)), (H(), U(J, null, B(11, (t, r) => G("text", {
				key: "tick" + r,
				x: I(a) + r * s / 10,
				y: I(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, P(r) + "s ", 9, $T)), 64))], 64)),
			(H(!0), U(J, null, B(d.value, (t, r) => (H(), U("g", {
				key: t.name,
				transform: "translate(0," + I(n) * (r + .5) + ")"
			}, [e.mini ? q("", !0) : (H(), U(J, { key: 0 }, [
				G("path", {
					d: "M" + I(a) + " 0h" + s,
					stroke: "var(--line)"
				}, null, 8, tE),
				G("text", nE, P(t.name), 1),
				c[1] ||= G("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				G("path", {
					d: "M38 2h5v-" + u.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, rE)
			], 64)), G("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": e.compact ? 1.15 : 1.75,
				"stroke-linejoin": "round"
			}, null, 8, iE)], 8, eE))), 128)),
			!f.value && (e.playing || e.mini) ? (H(), U("g", {
				key: 1,
				class: "sweep",
				style: i({ "--distance": s + "px" })
			}, [G("path", {
				d: "M" + I(a) + " 0v" + I(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, aE), G("rect", {
				x: I(a) - 15,
				width: "15",
				height: I(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, oE)], 4)) : q("", !0),
			f.value ? (H(), U("g", sE, [
				G("path", {
					d: "M" + f.value.x + " 0v" + I(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, cE),
				G("circle", {
					cx: f.value.x,
					cy: (f.value.index + .5) * I(n) - f.value.v * u.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, lE),
				G("g", { transform: "translate(" + Math.min(f.value.x + 5, I(r) - 198) + "," + (f.value.index * I(n) + 3) + ")" }, [c[2] ||= G("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), G("text", dE, P(f.value.lead) + "　" + P(f.value.t) + " s　" + P(f.value.v.toFixed(3)) + " mV ", 1)], 8, uE)
			])) : q("", !0)
		], 42, ZT));
	}
}, [["__scopeId", "data-v-f64d7d7e"]]);
Z(), Uu();
var pE = { class: "ask-page" }, mE = { class: "spread ask-heading" }, hE = { class: "ask-grid" }, gE = { class: "ask-body" }, _E = {
	key: 0,
	class: "asked"
}, vE = { class: "question-title" }, yE = {
	key: 0,
	class: "topic"
}, bE = ["href"], xE = {
	key: 0,
	class: "asked-attachments"
}, SE = ["href", "title"], CE = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, wE = { class: "spread" }, TE = { class: "row" }, EE = {
	key: 0,
	class: "answer"
}, DE = {
	key: 1,
	class: "answer"
}, OE = {
	key: 2,
	class: "panel"
}, kE = {
	key: 0,
	class: "muted"
}, AE = {
	key: 3,
	class: "panel"
}, jE = ["innerHTML"], ME = { class: "spread" }, NE = { class: "row" }, PE = { class: "tile" }, FE = ["onClick"], IE = {
	key: 0,
	class: "observation"
}, LE = { class: "answer" }, RE = ["data-ref"], zE = {
	key: 1,
	class: "observation"
}, BE = { class: "answer" }, VE = {
	key: 2,
	class: "muted"
}, HE = {
	key: 3,
	class: "muted"
}, UE = {
	key: 4,
	class: "muted"
}, WE = {
	key: 5,
	class: "muted"
}, GE = { key: 0 }, KE = {
	key: 1,
	class: "route-summary"
}, qE = {
	key: 2,
	class: "answer"
}, JE = {
	key: 3,
	class: "muted"
}, YE = {
	key: 4,
	class: "row sources"
}, XE = ["href"], ZE = ["data-ref"], QE = {
	key: 6,
	class: "read-links row"
}, $E = ["href"], eD = ["href"], tD = { class: "line trace" }, nD = ["innerHTML"], rD = {
	key: 0,
	class: "muted"
}, iD = { class: "muted" }, aD = ["innerHTML"], oD = ["href"], sD = ["href"], cD = ["data-ref"], lD = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, uD = { class: "spread" }, dD = { class: "muted" }, fD = {
	key: 0,
	class: "attachment-gallery"
}, pD = ["href", "title"], mD = ["src", "alt"], hD = {
	key: 1,
	class: "attachment-texts"
}, gD = { class: "spread" }, _D = ["href", "title"], vD = { class: "muted" }, yD = {
	key: 2,
	class: "attachment-files"
}, bD = ["href", "title"], xD = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, SD = { class: "hero" }, CD = { class: "hero-content" }, wD = {
	key: 0,
	class: "drop-hint",
	role: "status"
}, TD = ["placeholder"], ED = {
	key: 1,
	class: "attachments",
	"aria-label": "已选附件"
}, DD = ["src", "alt"], OD = {
	key: 1,
	class: "attachment-icon"
}, kD = { class: "attachment-copy" }, AD = ["title"], jD = ["title"], MD = ["title"], ND = [
	"aria-label",
	"disabled",
	"onClick"
], PD = {
	key: 2,
	class: "attachment-consent",
	"aria-label": "附件处理与外部授权"
}, FD = { class: "consent-head" }, ID = { class: "consent-status" }, LD = { class: "consent-actions" }, RD = ["aria-expanded"], zD = ["disabled"], BD = ["disabled"], VD = {
	key: 0,
	class: "consent-scope",
	id: "attachment-consent-scope"
}, HD = { class: "consent-options" }, UD = { class: "consent-item-head" }, WD = ["checked", "disabled"], GD = { key: 0 }, KD = { class: "consent-meta" }, qD = { class: "consent-item-head" }, JD = ["checked", "disabled"], YD = { key: 0 }, XD = { class: "consent-meta" }, ZD = {
	key: 3,
	class: "attachment-error",
	role: "alert"
}, QD = { class: "toolbar" }, $D = ["disabled", "aria-label"], eO = { class: "tool-select" }, tO = ["disabled"], nO = ["value"], rO = { class: "tool-select context" }, iO = ["disabled"], aO = ["value"], oO = { id: "options" }, sO = { "aria-label": "问答设置" }, cO = { class: "settings" }, lO = ["value"], uO = ["disabled"], dO = { key: 0 }, fO = ["disabled"], pO = ["disabled"], mO = {
	key: 0,
	id: "catalog-warning",
	class: "muted",
	role: "status"
}, hO = { class: "attachment-limits-bar" }, gO = {
	key: 1,
	class: "provider-hint"
}, _O = {
	key: 2,
	class: "save-choice"
}, vO = ["disabled"], yO = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, bO = { class: "follow-top" }, xO = ["href", "title"], SO = ["disabled"], CO = { class: "follow-options" }, wO = [
	"disabled",
	"aria-pressed",
	"onClick"
], TO = {
	class: "stack aside-ask",
	"aria-label": "学习辅助"
}, EO = ["data-ref"], DO = {
	key: 1,
	class: "panel related"
}, OO = ["href"], kO = ["href", "aria-label"], AO = {
	key: 2,
	class: "panel quick"
}, jO = { class: "row" }, MO = ["href"], NO = { class: "panel ideas" }, PO = { class: "spread" }, FO = [
	"disabled",
	"data-ask",
	"onClick"
], IO = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, LO = { class: "spread" }, RO = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", zO = /*#__PURE__*/ WC({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = sC(), r = n.channel(), i = n.channel(), a = !1, s = [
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
		}, u = /* @__PURE__ */ Ct(l), d = 0, f = X(() => Number(u.value?.max_files_per_question) || 5), p = X(() => Number(u.value?.max_bytes) || 52428800), m = X(() => {
			let e = u.value, t = vC.value ? "user" : "guest";
			return e?.effective?.role === t ? e.effective : null;
		}), h = X(() => {
			let e = u.value || l;
			return m.value?.ttl_seconds ? Number(m.value.ttl_seconds) : vC.value ? Number(e.ttl_seconds) || 86400 : Number(e.guest_ttl_seconds) || 7200;
		}), g = X(() => {
			let e = u.value || l;
			return m.value?.max_account_files ? Number(m.value.max_account_files) : vC.value ? Number(e.max_user_files) || 40 : Number(e.max_guest_files) || 20;
		}), _ = X(() => {
			let e = u.value || l;
			return m.value?.max_account_bytes ? Number(m.value.max_account_bytes) : vC.value ? Number(e.max_user_bytes) || 209715200 : Number(e.max_guest_bytes) || 104857600;
		}), v = X(() => {
			let e = u.value || l;
			return m.value?.upload_per_minute ? Number(m.value.upload_per_minute) : vC.value ? Number(e.upload_per_minute_user) || 30 : Number(e.upload_per_minute_guest) || 15;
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
		}, x = /* @__PURE__ */ Ct(null), S = !0;
		function C() {
			S = !1;
		}
		let w = X(() => N.value?.conversation?.needs_choice);
		function T(e) {
			let t = e.target.value;
			x.value && t && !x.value.topics.some((e) => e.id === t) && (D(), A.value = t);
		}
		function E(e) {
			A.value = e, w.value && (N.value = null, te.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function D() {
			x.value = null, A.value = "", w.value && (N.value = null, te.value = "");
		}
		let O = /* @__PURE__ */ F(!0), ee = /* @__PURE__ */ F(""), k = /* @__PURE__ */ F("auto"), A = /* @__PURE__ */ F(pC.value.has(t.route.id) ? t.route.id : ""), j = /* @__PURE__ */ F({
			generator: cC.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: cC.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), M = /* @__PURE__ */ F(!1), te = /* @__PURE__ */ F(""), N = /* @__PURE__ */ Ct(null), ne = /* @__PURE__ */ F(""), re = /* @__PURE__ */ Ct(), ie = /* @__PURE__ */ F(!0), ae = /* @__PURE__ */ F(!1), oe = /* @__PURE__ */ F(0), se = X(() => k.value === "auto" || k.value === "hybrid"), ce = /* @__PURE__ */ F({
			material: "",
			answer: ""
		}), le = /* @__PURE__ */ F("");
		function ue(e) {
			e.type === "stage" && (le.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在读取已授权附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage] || le.value), e.type === "progress" && (le.value = e.section === "material" ? e.status === "validating" ? "正在校验附件教学内容" : "正在缓冲附件解读输出（通过校验前不展示正文）" : e.status === "validating" ? "正在校验回答出处与内容" : "正在缓冲回答输出（通过校验前不展示正文）"), e.type === "delta" && (ce.value[e.section] += e.text), e.type === "reset" && (ce.value[e.section] = "", e.notice && (le.value = e.notice));
		}
		function de() {
			M.value && (r.cancel(), M.value = !1, le.value = "", ne.value = "已停止生成，输入内容已保留。");
		}
		function fe() {
			return st(te.value, ie.value, a);
		}
		let pe = /* @__PURE__ */ F([]), me = /* @__PURE__ */ F([]), he = /* @__PURE__ */ F(), ge = /* @__PURE__ */ F(""), _e = /* @__PURE__ */ F("local"), ve = /* @__PURE__ */ F({
			embedding: !1,
			multimodal: !1
		}), ye = /* @__PURE__ */ F(!1), be = X(() => {
			let e = cC.value?.attachment_processing?.purposes || {};
			return {
				embedding: {
					label: e.embedding?.label || "附件向量化（语义检索排序）",
					enabled: !!(e.embedding?.enabled ?? cC.value?.models?.wemm),
					target_service: e.embedding?.target_service || "Moark (api.moark.com)",
					model: e.embedding?.model || "WeMM-Embedding-9B",
					purpose: e.embedding?.purpose || "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
					data_scope: e.embedding?.data_scope || "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。"
				},
				multimodal: {
					label: e.multimodal?.label || "附件多模态教学解读",
					enabled: !!(e.multimodal?.enabled ?? cC.value?.models?.lingshu),
					target_service: e.multimodal?.target_service || "Moark (api.moark.com)",
					model: e.multimodal?.model || "Lingshu-32B",
					purpose: e.multimodal?.purpose || "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
					data_scope: e.multimodal?.data_scope || "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。"
				}
			};
		}), xe = X(() => se.value && be.value.embedding.enabled), Se = X(() => se.value && j.value.generator === "lingshu" && be.value.multimodal.enabled), Ce = X(() => {
			if (_e.value === "cancelled" || _e.value === "revoked") return "已取消/撤销云端授权 · 保持本地处理";
			let e = [];
			return _e.value === "granted" && ve.value.embedding && xe.value && e.push("向量化"), _e.value === "granted" && ve.value.multimodal && Se.value && e.push("多模态解读"), e.length ? `已授权本次云端处理：${e.join(" + ")}` : "当前为本地附件处理（不发送至云端）";
		});
		function we(e = "local") {
			_e.value = e, ve.value = {
				embedding: !1,
				multimodal: !1
			};
		}
		function Te(e, t) {
			let n = {
				...ve.value,
				[e]: !!t
			};
			ve.value = n, n.embedding || n.multimodal ? (_e.value = "granted", ye.value = !0) : _e.value = "local";
		}
		function Ee() {
			we("local"), ye.value = !1, hC("已设为本地附件处理，不会发送附件至云端");
		}
		async function De() {
			de();
			let e = pe.value.filter((e) => e.id);
			we("cancelled");
			for (let t of e) try {
				let e = await $("/api/attachments/" + t.id + "/revoke", {});
				pe.value = pe.value.map((n) => n.id === t.id ? {
					...n,
					...e
				} : n);
			} catch {}
			hC("已取消并撤销附件外部处理授权，停止新请求");
		}
		R(se, (e) => {
			!e && _e.value === "granted" && we("local");
		}), R(() => j.value.generator, (e) => {
			e !== "lingshu" && ve.value.multimodal && Te("multimodal", !1);
		});
		let Oe = X(() => pe.value.some((e) => e.uploading)), ke = /* @__PURE__ */ F(null), Ae = /* @__PURE__ */ F(null), je = /* @__PURE__ */ F(null);
		function Me() {
			Ae.value?.focus({ preventScroll: !0 }), Ae.value?.scrollIntoView({ block: "center" });
		}
		let { isOverDropZone: Ne } = Pu(ke, {
			multiple: !0,
			checkValidity: (e) => Array.from(e).some((e) => e.kind === "file"),
			onDrop: (e) => {
				e?.length && rt(e);
			}
		}), Pe = X(() => oe.value ? [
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
		function Fe(e) {
			let t = e && typeof e == "object" ? e : {};
			return {
				...t,
				entities: Array.isArray(t.entities) ? t.entities : [],
				paths: Array.isArray(t.paths) ? t.paths : [],
				attempts: Array.isArray(t.attempts) ? t.attempts : []
			};
		}
		function Ie(e) {
			return (Array.isArray(e) ? e : []).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				citations: Array.isArray(e.citations) ? e.citations : []
			}));
		}
		function Le(e) {
			return Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [];
		}
		function Re(e) {
			let t = e && typeof e == "object" ? e : {}, n = (Array.isArray(t.subanswers) && t.subanswers.length ? t.subanswers : [t]).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				claims: Ie(e.claims),
				citations: Le(e.citations),
				trace: Fe(e.trace)
			}));
			return {
				...t,
				claims: Ie(t.claims),
				citations: Le(t.citations),
				trace: Fe(t.trace),
				parts: n
			};
		}
		let ze = X(() => {
			let e = N.value;
			return !e || e.conversation?.needs_choice ? [] : (ae.value ? [
				[e.rag, "RAG 文档检索"],
				[e.sag, "SAG 图谱检索"],
				[e.hybrid, "RAG + 图谱 + SAG2"]
			] : [[e, "回答与依据"]]).filter(([e]) => e && typeof e == "object").map(([e, t]) => {
				let n = Re(e);
				return {
					a: n,
					title: t,
					parts: n.parts,
					keywords: [...new Set(n.parts.flatMap((e) => e.trace.entities || []))].slice(0, 3)
				};
			});
		}), Be = X(() => {
			let e = N.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = ae.value ? [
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
		}), Ve = X(() => Be.value.filter((e) => e.kind === "image")), He = X(() => Be.value.filter((e) => e.kind === "text")), Ue = X(() => Be.value.filter((e) => e.kind === "file"));
		function We(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].filter((e) => typeof e == "string").map((e) => {
				let n = t.citations.findIndex((t) => t.id === e);
				return {
					...n >= 0 ? t.citations[n] : { id: e },
					n: n + 1
				};
			});
		}
		let Ge = X(() => {
			if (ae.value) return [];
			let e = /* @__PURE__ */ new Map();
			for (let { parts: t, a: n } of ze.value) for (let r of t) for (let t of We(r, n)) t.id && t.n > 0 && e.set(t.id, t);
			return [...e.values()].sort((e, t) => e.n - t.n);
		}), Ke = X(() => [...new Set(ze.value.flatMap(({ keywords: e }) => e))].filter((e) => pC.value.has(e)).slice(0, 4));
		function qe(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(WT).join(",");
		}
		function Je(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function Ye(e) {
			let t = e.name || "附件";
			if (y.has(Je(t))) return t;
			let n = b[e.type];
			return n ? `${t}.${n}` : null;
		}
		function Xe(e) {
			if (!Number.isFinite(e)) return "";
			if (e < 1024) return e + " B";
			if (e < 1048576) return Math.max(1, Math.round(e / 1024)) + " KB";
			let t = e / 1024 / 1024;
			return (Number.isInteger(t) ? String(t) : t.toFixed(1)) + " MB";
		}
		function Ze(e) {
			let t = Math.max(1, Math.round(Number(e) || 0));
			if (t < 60) return `${t} 秒`;
			if (t < 3600) return `${Math.round(t / 60)} 分钟`;
			let n = t / 3600;
			return `${Number.isInteger(n) ? n : n.toFixed(1)} 小时`;
		}
		function Qe(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			if (t * 1e3 <= Date.now()) return "已过期";
			let n = /* @__PURE__ */ new Date(t * 1e3), r = (e) => String(e).padStart(2, "0"), i = /* @__PURE__ */ new Date();
			return n.getFullYear() === i.getFullYear() && n.getMonth() === i.getMonth() && n.getDate() === i.getDate() ? `${r(n.getHours())}:${r(n.getMinutes())} 到期` : `${r(n.getMonth() + 1)}-${r(n.getDate())} ${r(n.getHours())}:${r(n.getMinutes())} 到期`;
		}
		function $e(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			let n = (/* @__PURE__ */ new Date(t * 1e3)).toLocaleString("zh-CN", { hour12: !1 });
			return t * 1e3 <= Date.now() ? "已过期（原到期时间：" + n + "）" : "预计到期时间：" + n;
		}
		function et(e) {
			if (e.uploading) return "上传中…";
			let t = [], n = Xe(e.size);
			n && t.push(n);
			let r = Qe(e.expires_at);
			return r && t.push(r), t.join(" · ");
		}
		async function tt() {
			let e = ++d;
			try {
				let t = await $("/api/attachments/limits");
				if (e !== d) return;
				u.value = {
					...l,
					...t
				};
			} catch {}
		}
		R(() => vC.value?.username || "", () => {
			tt();
		});
		function nt() {
			C(), he.value?.click();
		}
		async function rt(e) {
			if (M.value || Oe.value) return hC("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				C(), ge.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (pe.value.length >= f.value) {
						ge.value = `最多添加 ${f.value} 个附件，请移除已有附件后再试。`;
						break;
					}
					if (e.size > p.value) {
						ge.value = `单个附件不能超过 ${Xe(p.value)}：${t}，请压缩或拆分后重新上传。`;
						continue;
					}
					if (e.size === 0) {
						ge.value = `附件内容为空：${t}，请选择非空文件。`;
						continue;
					}
					let n = Ye(e);
					if (!n) {
						ge.value = `暂不支持该文件类型：${t}。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。`;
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
						].includes(Je(n)) ? "image" : "document",
						uploading: !0
					};
					pe.value = [...pe.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await $("/api/attachments", t);
						pe.value = pe.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e), we("local");
					} catch (e) {
						pe.value = pe.value.filter((e) => e.key !== r.key);
						let n = e.retryable ? e.retryAfterMs ? `（可重试，建议约 ${Math.ceil(e.retryAfterMs / 1e3)} 秒后重试）` : "（可稍后重试）" : "";
						ge.value = `${t}：${e.message}${n}`;
					}
				}
			}
		}
		async function it(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await rt(t);
		}
		function at(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), rt(t));
		}
		async function ot(e) {
			if (!(M.value || e.uploading) && (ge.value = "", pe.value = pe.value.filter((t) => t.key !== e.key), we("local"), pe.value.length || (ye.value = !1), e.id)) try {
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function st(e, t = !1, n = !1) {
			if (n || C(), M.value) return;
			if (Oe.value) return hC("附件仍在上传，请稍候");
			if (!e.trim()) return hC("请先输入问题");
			n || jw(window.innerWidth * .5, window.innerHeight * .36, .72);
			let i = pe.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size,
				expires_at: e.expires_at
			}));
			ne.value = "", N.value = null, M.value = !0, te.value = e.trim(), me.value = i, ie.value = t, a = n, n || Ln(() => je.value?.scrollIntoView({ block: "start" }));
			let o = k.value;
			ae.value = o.startsWith("compare");
			let s = !n && !ae.value && se.value && j.value.generator === "lingshu", c = !n && i.length > 0 && _e.value === "granted" && ve.value.embedding && xe.value, l = !n && i.length > 0 && _e.value === "granted" && ve.value.multimodal && Se.value, u = i.length ? {
				status: _e.value === "cancelled" || _e.value === "revoked" ? _e.value : c || l ? "granted" : "local",
				embedding: c,
				multimodal: l,
				attachment_ids: i.map((e) => e.id)
			} : null;
			ce.value = {
				material: "",
				answer: ""
			}, le.value = "正在检索已发布资料";
			let d = r.start(), f = (e) => {
				d.current() && ue(e);
			}, p = Yx();
			try {
				let e = await $("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: te.value,
					reply_to: x.value?.id && (!A.value || x.value.topics.some((e) => e.id === A.value)) ? x.value.id : null,
					save_history: !n && O.value && vC.value?.role === "user",
					mode: ae.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: A.value || null,
					attachments: i.map((e) => e.id),
					...u ? { attachment_consent: u } : {},
					...j.value,
					semantic: !n && se.value,
					rerank: !n && se.value && j.value.rerank,
					generator: n || !se.value && j.value.generator === "lingshu" ? "extract" : j.value.generator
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
					}, ee.value.trim() || (ee.value = te.value);
					return;
				}
				(r || x.value) && (A.value = ""), x.value = r?.topics?.length ? {
					...r,
					question: te.value
				} : null, !t && ee.value.trim() === te.value && (ee.value = ""), pe.value = [], ge.value = "", we("local"), ye.value = !1;
			} catch (e) {
				if (!d.current()) return;
				ne.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				d.current() && Xx(), d.current() && (M.value = !1), d.end();
			}
		}
		function ct(e) {
			D(), st(s[e]);
		}
		function lt(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function ut(e) {
			try {
				await navigator.clipboard.writeText(e), hC("已复制回答");
			} catch {
				hC("无法使用剪贴板，请选中文字复制");
			}
		}
		async function dt() {
			let e = i.start();
			try {
				let t = await iC(() => $("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
					attempts: 2,
					signal: e.signal,
					base: 250,
					max: 800
				});
				e.current() && (re.value = t.wave);
			} catch {} finally {
				e.end();
			}
		}
		function ft() {
			n.disposed || te.value || x.value || A.value || !pC.value.has(t.route.id) || (A.value = t.route.id);
		}
		function pt() {
			UC({ force: !0 }).then(ft).catch(() => {});
		}
		return Ua(() => n.dispose()), za(async () => {
			let e = UC().catch(() => {});
			if (dt(), tt(), bC.value || yC.value) {
				let e = bC.value;
				x.value = e?.parent || null, A.value = e?.topic || "", ee.value = yC.value, yC.value = "", bC.value = null, ie.value = !1, document.getElementById("question")?.focus();
			} else await e, ft(), !n.disposed && S && st(A.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(A.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : mC(A.value) + "是什么意思？" : s[0], !A.value, !0);
		}), (e, t) => (H(), U("div", pE, [G("div", mE, [t[18] ||= G("div", null, [G("h1", null, "心电知识问答"), G("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。")], -1), G("button", {
			class: "ask-jump",
			onClick: Me
		}, [Y(I(Wc), { size: 16 }), t[17] ||= K("去提问", -1)])]), G("div", hE, [G("div", gE, [
			G("section", {
				class: "stack",
				id: "answer",
				ref_key: "answerPane",
				ref: je,
				"aria-live": "polite"
			}, [
				te.value ? (H(), U("div", _E, [G("div", vE, [
					ie.value ? (H(), U("span", yE, "示例")) : q("", !0),
					G("h2", null, P(te.value), 1),
					N.value?.conversation?.parent_id && !w.value ? (H(), U("a", {
						key: 1,
						class: "tag",
						href: "#history/" + N.value.conversation.parent_id
					}, "承接上一问 · " + P(N.value.conversation.context_entity ? I(mC)(N.value.conversation.context_entity) : "多项追问"), 9, bE)) : q("", !0)
				]), me.value.length ? (H(), U("div", xE, [(H(!0), U(J, null, B(me.value, (e) => (H(), U("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: [e.name, $e(e.expires_at)].filter(Boolean).join(" · ")
				}, [e.kind === "image" ? (H(), W(I(ml), {
					key: 0,
					size: 13
				})) : (H(), W(I(dl), {
					key: 1,
					size: 13
				})), K(P(e.name), 1)], 8, SE))), 128))])) : q("", !0)])) : q("", !0),
				M.value ? (H(), U("div", CE, [
					G("div", wE, [G("div", TE, [
						Y(I(Bc), { size: 20 }),
						K(P(le.value), 1),
						t[19] ||= G("span", { class: "dots" }, "…", -1)
					]), G("button", {
						type: "button",
						onClick: de
					}, "停止生成")]),
					ce.value.material ? (H(), U("p", EE, P(ce.value.material), 1)) : q("", !0),
					ce.value.answer ? (H(), U("p", DE, P(ce.value.answer), 1)) : q("", !0)
				])) : ne.value ? (H(), U("div", OE, [
					t[20] ||= G("h3", null, "查询未完成", -1),
					G("p", null, P(ne.value), 1),
					x.value ? q("", !0) : (H(), U("p", kE, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					G("button", { onClick: fe }, "重新查询")
				])) : q("", !0),
				w.value ? (H(), U("div", AE, [...t[21] ||= [G("h3", null, "需要补充", -1), G("p", null, "请从下方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : q("", !0),
				N.value && ae.value && !w.value ? (H(), U("div", {
					key: 4,
					innerHTML: I(XT)(N.value)
				}, null, 8, jE)) : q("", !0),
				(H(!0), U(J, null, B(ze.value, ({ a: e, title: n, parts: r, keywords: i }) => (H(), U("article", {
					class: "panel answer-card",
					key: n
				}, [
					G("div", ME, [G("div", NE, [
						G("span", PE, [Y(I(Hl), { size: 18 })]),
						G("h2", null, P(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (H(), U("span", {
							key: 0,
							class: o(["verdict", e.status])
						}, [e.status === "answered" ? (H(), W(I(Qc), {
							key: 0,
							size: 15
						})) : q("", !0), K(P(I(DC)[e.status] || e.status), 1)], 2)) : q("", !0)
					]), Y(nw, { text: "复制回答" }, {
						default: L(() => [G("button", {
							class: "plain",
							"aria-label": "复制回答",
							onClick: (t) => ut([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
						}, [Y(I(al), { size: 17 })], 8, FE)]),
						_: 2
					}, 1024)]),
					e.lead && e.lead.text !== e.answer ? (H(), U("section", IE, [
						t[22] ||= G("h3", null, "Lingshu · 要点摘录", -1),
						G("p", LE, P(e.lead.text), 1),
						(H(!0), U(J, null, B(e.lead.citations, (t) => (H(), U("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + P(e.citations.findIndex((e) => e.id === t) + 1), 9, RE))), 128))
					])) : q("", !0),
					e.material_answer ? (H(), U("section", zE, [
						t[23] ||= G("h3", null, "附件解读 · Lingshu-32B", -1),
						G("p", BE, P(e.material_answer), 1),
						t[24] ||= G("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : q("", !0),
					e.trace.lingshu?.material_notice && [
						"fallback",
						"local_only",
						"cancelled",
						"revoked"
					].includes(e.trace.lingshu?.material) ? (H(), U("p", VE, P(e.trace.lingshu.material_notice), 1)) : e.trace.lingshu?.material === "fallback" ? (H(), U("p", HE, " 附件解读未完成，可查看下方原始附件。 ")) : q("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (H(), U("p", UE, P(e.trace.lingshu?.answer_notice || "云端生成未完成或未通过出处核验，已使用本地资料摘要。"), 1)) : q("", !0),
					e.trace.attachments?.embedding?.notice ? (H(), U("p", WE, P(e.trace.attachments.embedding.notice), 1)) : q("", !0),
					(H(!0), U(J, null, B(r, (t, n) => (H(), U("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (H(), U("h3", GE, P(n + 1) + ". " + P(t.question), 1)) : q("", !0),
						t.trace.decision?.mode ? (H(), U("small", KE, P(I(JT)(t.trace)), 1)) : q("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (H(), U("p", qE, P(t.answer), 1)) : (H(), U("p", JE, "知识库未检索到直接依据。")),
						t.claims.length ? (H(), U("div", YE, [t.trace.paths?.length && t.trace.entities.length ? (H(), U("a", {
							key: 0,
							class: "proof-link",
							href: qe(t.trace)
						}, "查看证据路径 →", 8, XE)) : q("", !0), (H(!0), U(J, null, B(We(t, e), (e) => (H(), U("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							G("b", null, P(e.n), 1),
							K(P(I(IC)(e)) + " · 第 " + P(e.id.split(".").pop()) + " 段 ", 1),
							Y(I(Wc), { size: 14 })
						], 8, ZE))), 128))])) : q("", !0)
					]))), 128)),
					e.status === "answered" && i.length && I(cC).textbooks?.books ? (H(), U("div", QE, [
						Y(I(qc), { size: 16 }),
						t[25] ||= K(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (H(), U("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(I(mC)(i[0]))
						}, "语义查原文 ↗", 8, $E)) : q("", !0),
						(H(!0), U(J, null, B(i, (e) => (H(), U("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(I(mC)(e))
						}, P(I(mC)(e)) + " ↗", 9, eD))), 128))
					])) : q("", !0),
					G("details", tD, [G("summary", null, [
						t[26] ||= G("span", { class: "trace-title" }, "检索过程", -1),
						G("span", null, P(e.trace.selected?.toUpperCase() || "分流") + "　·　" + P(e.trace.elapsed_ms) + " ms", 1),
						Y(I(el), { size: 16 })
					]), (H(!0), U(J, null, B(r, (e, t) => (H(), U("div", {
						key: t,
						class: "trace-inner"
					}, [
						G("b", null, P(t + 1) + "　" + P(e.trace.selected?.toUpperCase() || "未检索") + "　" + P(e.trace.generator) + "　" + P(e.trace.entities.map(I(mC)).join("、")), 1),
						G("div", { innerHTML: I(YT)(e.trace) }, null, 8, nD),
						e.trace.candidates ? (H(), U("p", rD, " 召回 " + P(e.trace.candidates.retrieved) + " 段，候选 " + P(e.trace.candidates.eligible) + " 段。 ", 1)) : q("", !0),
						G("p", iD, P(e.trace.fallback ? "图服务不可用，已回退。" : "") + P(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + P(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						G("div", { innerHTML: I(qT)(e.trace) }, null, 8, aD),
						(H(!0), U(J, null, B(e.trace.paths, (e, t) => (H(), U("div", {
							class: "edge",
							key: t
						}, [
							G("a", { href: "#wiki/" + e.from }, P(I(mC)(e.from)), 9, oD),
							K(" → " + P(e.predicate) + " → ", 1),
							G("a", { href: "#wiki/" + e.to }, P(I(mC)(e.to)), 9, sD),
							G("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, cD)
						]))), 128))
					]))), 128))])
				]))), 128)),
				N.value && Be.value.length ? (H(), U("section", lD, [
					G("div", uD, [G("h3", null, [Y(I(Dl), { size: 19 }), t[27] ||= K("附件参考", -1)]), G("small", dD, P(N.value?.trace?.attachments?.ranking === "wemm-embedding" ? "已授权云端向量排序" : "本地读取") + " · " + P(Be.value.length) + " 条", 1)]),
					t[28] ||= G("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					Ve.value.length ? (H(), U("div", fD, [(H(!0), U(J, null, B(Ve.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: [e.name, $e(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [G("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, mD), G("span", null, P(e.name), 1)], 8, pD))), 128))])) : q("", !0),
					He.value.length ? (H(), U("div", hD, [(H(!0), U(J, null, B(He.value, (e) => (H(), U("article", {
						class: "attachment-text",
						key: e.id
					}, [G("div", gD, [G("a", {
						href: e.url,
						title: [e.name, $e(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [Y(I(dl), { size: 15 }), K(P(e.name), 1)], 8, _D), G("small", vD, P(e.match === "preview" ? "正文预览" : e.section), 1)]), G("p", null, P(e.text), 1)]))), 128))])) : q("", !0),
					Ue.value.length ? (H(), U("div", yD, [(H(!0), U(J, null, B(Ue.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: [e.name, $e(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [Y(I(dl), { size: 15 }), K(P(e.name), 1)], 8, bD))), 128))])) : q("", !0)
				])) : N.value && me.value.length ? (H(), U("section", xD, [G("h3", null, [Y(I(Dl), { size: 19 }), t[29] ||= K("附件参考", -1)]), t[30] ||= G("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : q("", !0)
			], 512),
			G("section", SD, [Y(tw, { variant: "hero" }), G("div", CD, [
				G("h2", null, P(x.value ? "继续追问" : "提出问题"), 1),
				G("form", {
					ref_key: "composer",
					ref: ke,
					class: o(["composer", { "drop-active": I(Ne) }]),
					id: "qa",
					onInput: C,
					onChange: C,
					onSubmit: t[14] ||= Sc((e) => st(ee.value), ["prevent"])
				}, [
					I(Ne) ? (H(), U("div", wD, [Y(I(Dl), { size: 18 }), t[31] ||= K("松开鼠标，添加为附件 ", -1)])) : q("", !0),
					qn(G("textarea", {
						ref_key: "question",
						ref: Ae,
						id: "question",
						"onUpdate:modelValue": t[0] ||= (e) => ee.value = e,
						onKeydown: lt,
						onPaste: at,
						maxlength: "500",
						"aria-label": "科普问题",
						placeholder: A.value ? "输入关于" + I(mC)(A.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
					}, null, 40, TD), [[hc, ee.value]]),
					pe.value.length ? (H(), U("div", ED, [(H(!0), U(J, null, B(pe.value, (e) => (H(), U("div", {
						class: "attachment",
						key: e.key
					}, [
						e.kind === "image" && e.url ? (H(), U("img", {
							key: 0,
							src: e.url,
							alt: e.name,
							loading: "lazy"
						}, null, 8, DD)) : (H(), U("span", OD, [e.uploading ? (H(), W(I(yl), {
							key: 0,
							size: 18,
							class: "spin"
						})) : e.kind === "image" ? (H(), W(I(ml), {
							key: 1,
							size: 19
						})) : (H(), W(I(dl), {
							key: 2,
							size: 19
						}))])),
						G("span", kD, [
							G("b", { title: e.name }, P(e.name), 9, AD),
							G("small", {
								class: "attachment-meta",
								title: $e(e.expires_at)
							}, P(et(e)), 9, jD),
							!e.uploading && e.warning ? (H(), U("small", {
								key: 0,
								class: "attachment-warning",
								title: e.warning
							}, P(e.warning), 9, MD)) : q("", !0)
						]),
						Y(nw, { text: "移除 " + e.name }, {
							default: L(() => [G("button", {
								type: "button",
								class: "plain attachment-remove",
								"aria-label": "移除 " + e.name,
								disabled: M.value || e.uploading,
								onClick: (t) => ot(e)
							}, [Y(I(Xl), { size: 15 })], 8, ND)]),
							_: 2
						}, 1032, ["text"])
					]))), 128))])) : q("", !0),
					pe.value.length ? (H(), U("section", PD, [G("div", FD, [G("div", ID, [t[32] ||= G("strong", null, "附件处理", -1), G("span", { class: o(["consent-pill", _e.value === "granted" ? "granted" : _e.value === "cancelled" || _e.value === "revoked" ? "cancelled" : "local"]) }, P(Ce.value), 3)]), G("div", LD, [
						G("button", {
							type: "button",
							id: "attachment-scope-toggle",
							class: "consent-btn",
							"aria-expanded": String(ye.value),
							onClick: t[1] ||= (e) => ye.value = !ye.value
						}, P(ye.value ? "收起授权范围" : "查看授权范围"), 9, RD),
						G("button", {
							type: "button",
							id: "attachment-keep-local",
							class: "consent-btn",
							disabled: M.value,
							onClick: Ee
						}, " 继续本地处理 ", 8, zD),
						G("button", {
							type: "button",
							id: "attachment-cancel-consent",
							class: "consent-btn danger",
							disabled: Oe.value,
							onClick: De
						}, " 取消授权 ", 8, BD)
					])]), ye.value ? (H(), U("div", VD, [t[39] ||= G("p", { class: "consent-lead" }, " 默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。 ", -1), G("div", HD, [G("label", { class: o(["consent-item", { disabled: !xe.value }]) }, [G("div", UD, [
						G("input", {
							type: "checkbox",
							id: "consent-embedding",
							checked: ve.value.embedding,
							disabled: !xe.value || M.value,
							onChange: t[2] ||= (e) => Te("embedding", e.target.checked)
						}, null, 40, WD),
						G("span", null, P(be.value.embedding.label), 1),
						xe.value ? q("", !0) : (H(), U("small", GD, "未启用（保持本地排序）"))
					]), G("dl", KD, [
						G("div", null, [t[33] ||= G("dt", null, "目标服务", -1), G("dd", null, P(be.value.embedding.target_service) + " · " + P(be.value.embedding.model), 1)]),
						G("div", null, [t[34] ||= G("dt", null, "处理用途", -1), G("dd", null, P(be.value.embedding.purpose), 1)]),
						G("div", null, [t[35] ||= G("dt", null, "数据范围", -1), G("dd", null, P(be.value.embedding.data_scope), 1)])
					])], 2), G("label", { class: o(["consent-item", { disabled: !Se.value }]) }, [G("div", qD, [
						G("input", {
							type: "checkbox",
							id: "consent-multimodal",
							checked: ve.value.multimodal,
							disabled: !Se.value || M.value,
							onChange: t[3] ||= (e) => Te("multimodal", e.target.checked)
						}, null, 40, JD),
						G("span", null, P(be.value.multimodal.label), 1),
						Se.value ? q("", !0) : (H(), U("small", YD, "未启用（保持本地参考）"))
					]), G("dl", XD, [
						G("div", null, [t[36] ||= G("dt", null, "目标服务", -1), G("dd", null, P(be.value.multimodal.target_service) + " · " + P(be.value.multimodal.model), 1)]),
						G("div", null, [t[37] ||= G("dt", null, "处理用途", -1), G("dd", null, P(be.value.multimodal.purpose), 1)]),
						G("div", null, [t[38] ||= G("dt", null, "数据范围", -1), G("dd", null, P(be.value.multimodal.data_scope), 1)])
					])], 2)])])) : q("", !0)])) : q("", !0),
					ge.value ? (H(), U("p", ZD, P(ge.value), 1)) : q("", !0),
					G("div", QD, [
						Y(nw, { text: `上传图片或文件，单个不超过 ${Xe(p.value)}，单次最多 ${f.value} 个` }, {
							default: L(() => [G("button", {
								type: "button",
								class: "tool-select attach-btn",
								disabled: M.value || Oe.value || pe.value.length >= f.value,
								"aria-label": `上传图片或文件，单个不超过 ${Xe(p.value)}，单次最多 ${f.value} 个`,
								onClick: nt
							}, [Y(I(Dl), { size: 17 }), G("span", null, "附件" + P(pe.value.length ? ` ${pe.value.length}/${f.value}` : ""), 1)], 8, $D)]),
							_: 1
						}, 8, ["text"]),
						G("input", {
							ref_key: "attachmentInput",
							ref: he,
							id: "attachment-input",
							type: "file",
							multiple: "",
							hidden: "",
							accept: RO,
							onChange: it
						}, null, 544),
						G("label", eO, [
							Y(I(Yc), { size: 17 }),
							G("span", null, P(c[k.value]), 1),
							Y(I(el), { size: 14 }),
							qn(G("select", {
								id: "mode",
								disabled: M.value,
								"onUpdate:modelValue": t[4] ||= (e) => k.value = e,
								"aria-label": "检索方式"
							}, [(H(), U(J, null, B(c, (e, t) => G("option", {
								value: t,
								key: t
							}, P(e), 9, nO)), 64))], 8, tO), [[vc, k.value]])
						]),
						G("label", rO, [
							A.value ? (H(), W(I(qc), {
								key: 1,
								size: 16
							})) : (H(), W(I(Al), {
								key: 0,
								size: 16
							})),
							G("span", null, P(A.value ? I(mC)(A.value) : "关联术语"), 1),
							qn(G("select", {
								id: "context",
								disabled: M.value,
								onChange: T,
								"aria-label": "上下文术语",
								"onUpdate:modelValue": t[5] ||= (e) => A.value = e
							}, [t[40] ||= G("option", { value: "" }, "无指定术语", -1), (H(!0), U(J, null, B(I(lC), (e) => (H(), U("option", {
								value: e.id,
								key: e.id
							}, P(e.name), 9, aO))), 128))], 40, iO), [[vc, A.value]])
						]),
						G("details", oO, [Y(nw, { text: "问答设置" }, {
							default: L(() => [G("summary", sO, [Y(I(Vl), { size: 17 })])]),
							_: 1
						}), G("div", cO, [
							G("label", null, [t[44] ||= K("回答生成", -1), G("select", {
								id: "generator",
								value: !se.value && j.value.generator === "lingshu" ? "extract" : j.value.generator,
								onChange: t[6] ||= (e) => j.value.generator = e.target.value
							}, [
								G("option", {
									value: "lingshu",
									disabled: !se.value
								}, "Lingshu-32B · 流式", 8, uO),
								t[41] ||= G("option", { value: "extract" }, "资料摘要", -1),
								t[42] ||= G("option", { value: "ollama" }, "Ollama", -1),
								t[43] ||= G("option", { value: "lora" }, "LoRA", -1)
							], 40, lO)]),
							G("label", null, [t[46] ||= K("SAG2 本地评分", -1), qn(G("select", {
								id: "scorer",
								"onUpdate:modelValue": t[7] ||= (e) => j.value.scorer = e
							}, [...t[45] ||= [
								G("option", { value: "rules" }, "原规则", -1),
								G("option", { value: "seeds" }, "模型评分", -1),
								G("option", { value: "rule_rerank" }, "规则评分与重排", -1),
								G("option", { value: "trained" }, "模型评分与重排", -1)
							]], 512), [[vc, j.value.scorer]])]),
							G("label", null, [t[47] ||= K("候选上限", -1), qn(G("input", {
								id: "budget",
								type: "number",
								required: "",
								min: "1",
								max: "48",
								"onUpdate:modelValue": t[8] ||= (e) => j.value.candidate_limit = e
							}, null, 512), [[
								hc,
								j.value.candidate_limit,
								void 0,
								{ number: !0 }
							]])]),
							G("label", null, [t[48] ||= K("引用上限", -1), qn(G("input", {
								id: "limit",
								type: "number",
								required: "",
								min: "1",
								max: "12",
								"onUpdate:modelValue": t[9] ||= (e) => j.value.limit = e
							}, null, 512), [[
								hc,
								j.value.limit,
								void 0,
								{ number: !0 }
							]])]),
							G("label", null, [t[50] ||= K("复核方式", -1), qn(G("select", {
								id: "reviewer",
								"onUpdate:modelValue": t[10] ||= (e) => j.value.reviewer = e
							}, [...t[49] ||= [G("option", { value: "none" }, "规则校验", -1), G("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[vc, j.value.reviewer]])]),
							I(cC).models?.reranker?.enabled && se.value ? (H(), U("label", dO, [t[53] ||= K(" Qwen 重排 ", -1), qn(G("select", {
								id: "rerank",
								"onUpdate:modelValue": t[11] ||= (e) => j.value.rerank = e
							}, [
								G("option", {
									value: "jev",
									disabled: !I(cC).models?.reranker?.adaptive
								}, "JEV 按需决定", 8, fO),
								t[51] ||= G("option", { value: !0 }, "全量重排", -1),
								t[52] ||= G("option", { value: !1 }, "关闭重排", -1)
							], 512), [[vc, j.value.rerank]])])) : q("", !0),
							G("div", null, [G("label", null, [qn(G("input", {
								type: "checkbox",
								id: "relation",
								"onUpdate:modelValue": t[12] ||= (e) => j.value.relation_lookup = e
							}, null, 512), [[gc, j.value.relation_lookup]]), t[54] ||= K("补查中间关系", -1)]), G("label", null, [qn(G("input", {
								type: "checkbox",
								id: "endpoint",
								"onUpdate:modelValue": t[13] ||= (e) => j.value.endpoint_lookup = e
							}, null, 512), [[gc, j.value.endpoint_lookup]]), t[55] ||= K("补查终点定义", -1)])]),
							t[56] ||= G("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
						])]),
						G("button", {
							id: "go",
							class: "primary",
							disabled: M.value || Oe.value
						}, [K(P(M.value ? "检索中" : "提问") + " ", 1), Y(I(Gc), { size: 18 })], 8, pO)
					])
				], 34),
				I(uC) ? (H(), U("p", mO, [K(" 术语目录加载失败：" + P(I(uC)) + "。仍可直接提问， ", 1), G("button", {
					type: "button",
					class: "plain",
					onClick: pt
				}, "重试加载目录")])) : q("", !0),
				G("details", hO, [G("summary", null, " 附件限制：单文件 ≤ " + P(Xe(p.value)) + "，单问最多 " + P(f.value) + " 个，" + P(I(vC) ? "登录用户" : "访客") + "保留 " + P(Ze(h.value)), 1), G("p", null, " 支持 PNG/JPG/WEBP/GIF 图片（单边 ≤ " + P(u.value.max_image_edge) + " px，总像素 ≤ " + P(Math.round((u.value.max_image_pixels || 25e6) / 1e4)) + " 万）及 PDF（最多 " + P(u.value.max_pdf_pages) + " 页）、DOCX（正文展开 ≤ " + P(Xe(u.value.max_docx_xml_bytes)) + "）、TXT/MD/CSV/JSON（读取前 " + P(Xe(u.value.max_text_read_bytes)) + "）。当前配额：最多保留 " + P(g.value) + " 个 / " + P(Xe(_.value)) + "，每分钟最多上传 " + P(v.value) + " 次；超期自动分批清理。 ", 1)]),
				se.value ? (H(), U("p", gO, " 云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : q("", !0),
				I(vC)?.role === "user" ? (H(), U("label", _O, [qn(G("input", {
					type: "checkbox",
					"onUpdate:modelValue": t[15] ||= (e) => O.value = e,
					disabled: M.value
				}, null, 8, vO), [[gc, O.value]]), t[57] ||= K("保存到历史问答 · 不保存附件内容", -1)])) : q("", !0)
			])]),
			x.value ? (H(), U("section", yO, [G("div", bO, [
				G("strong", null, P(w.value ? "请选择指代对象" : A.value ? "正在追问" : "继续追问"), 1),
				G("a", {
					href: "#history/" + x.value.id,
					title: x.value.question
				}, P(x.value.question), 9, xO),
				G("button", {
					type: "button",
					class: "plain",
					disabled: M.value,
					onClick: D
				}, [Y(I(Xl), { size: 14 }), t[58] ||= K("新话题 ", -1)], 8, SO)
			]), G("div", CO, [(H(!0), U(J, null, B(x.value.topics, (e) => (H(), U("button", {
				key: e.id,
				disabled: M.value,
				"aria-pressed": A.value === e.id,
				onClick: (t) => E(e.id)
			}, [K(P(e.name) + " ", 1), Y(I(Wc), { size: 14 })], 8, wO))), 128)), G("small", null, P(w.value ? "选中后确认上方问题，再点提问。" : A.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : q("", !0)
		]), G("aside", TO, [
			Ge.value.length ? (H(), W(I(Lp), {
				key: 0,
				class: "panel source-index",
				"default-open": ""
			}, {
				default: L(() => [Y(I(zp), null, {
					default: L(() => [
						Y(I(qc), { size: 18 }),
						t[59] ||= K("引用来源 ", -1),
						G("span", null, P(Ge.value.length), 1),
						Y(I(el), { size: 16 })
					]),
					_: 1
				}), Y(I(Rp), null, {
					default: L(() => [(H(!0), U(J, null, B(Ge.value, (e) => (H(), U("button", {
						key: e.id,
						"data-ref": e.id,
						class: "source-entry"
					}, [
						G("b", null, P(e.n), 1),
						G("span", null, [K(P(I(IC)(e)), 1), G("small", null, "第 " + P(e.id.split(".").pop()) + " 段", 1)]),
						Y(I(Wc), { size: 16 })
					], 8, EO))), 128))]),
					_: 1
				})]),
				_: 1
			})) : q("", !0),
			Ke.value.length ? (H(), U("section", DO, [G("h3", null, [Y(I(qc), { size: 18 }), t[60] ||= K("关联知识", -1)]), (H(!0), U(J, null, B(Ke.value, (e) => (H(), U("div", {
				key: e,
				class: "spread"
			}, [G("a", { href: "#wiki/" + e }, P(I(mC)(e)), 9, OO), G("a", {
				href: "#network/" + e,
				"aria-label": "查看" + I(mC)(e) + "知识图谱"
			}, [t[61] ||= K(" 查看图谱 ", -1), Y(I(Wc), { size: 14 })], 8, kO)]))), 128))])) : q("", !0),
			I(pC).size ? (H(), U("section", AO, [t[62] ||= G("h3", null, "术语速查", -1), G("div", jO, [(H(!0), U(J, null, B([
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
			].filter((e) => I(pC).has(e)), (e) => (H(), U("a", {
				class: "tag",
				key: e,
				href: "#wiki/" + e
			}, P(I(mC)(e)), 9, MO))), 128))])])) : q("", !0),
			G("section", NO, [G("div", PO, [G("h3", null, [Y(I(_l), { size: 19 }), t[63] ||= K("推荐问题", -1)]), G("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => oe.value = 1 - oe.value
			}, [Y(I(Pl), { size: 14 }), t[64] ||= K("换一换", -1)])]), Y(Gs, {
				name: "page",
				mode: "out-in"
			}, {
				default: L(() => [(H(), U("div", { key: oe.value }, [(H(!0), U(J, null, B(Pe.value, (e) => (H(), U("button", {
					class: "example",
					disabled: M.value || Oe.value,
					key: e,
					"data-ask": e,
					onClick: (t) => ct(e)
				}, [K(P(s[e]), 1), Y(I(Wc), { size: 16 })], 8, FO))), 128))]))]),
				_: 1
			})]),
			G("a", IO, [
				G("div", LO, [t[65] ||= G("small", null, "PTB-XL　/　00009", -1), Y(I(Wc), { size: 20 })]),
				t[66] ||= G("h3", null, "从一段心电波形开始", -1),
				re.value ? (H(), W(fE, {
					key: 0,
					wave: re.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : q("", !0),
				t[67] ||= G("span", null, "12 导联　·　100 Hz", -1)
			])
		])])]));
	}
}, [["__scopeId", "data-v-60764e48"]]);
Z(), Uu();
var BO = {
	__name: "LearningIndex",
	props: /*@__PURE__*/ Vr({
		title: String,
		summary: String
	}, {
		modelValue: {
			type: Boolean,
			required: !0
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = ri(e, "modelValue"), n = ju("(max-width: 960px)");
		return (r, i) => (H(), W(I(Lp), {
			as: "aside",
			class: "panel learning-index",
			open: !I(n) || t.value,
			"onUpdate:open": i[0] ||= (e) => t.value = e
		}, {
			default: L(() => [G("h2", null, [(H(), W(jr(I(n) ? I(zp) : "span"), { class: "learning-toggle" }, {
				default: L(() => [
					Y(I(vl), { size: 18 }),
					K(P(e.title), 1),
					G("small", null, P(e.summary), 1),
					I(n) ? (H(), W(I(el), {
						key: 0,
						size: 18
					})) : q("", !0)
				]),
				_: 1
			}))]), Y(I(Rp), { class: "index-body" }, {
				default: L(() => [V(r.$slots, "default")]),
				_: 3
			})]),
			_: 3
		}, 8, ["open"]));
	}
};
// src/WorkspaceSelect.vue
Z();
var VO = {
	__name: "WorkspaceSelect",
	props: /*@__PURE__*/ Vr({
		id: String,
		label: String,
		all: String,
		options: Object,
		disabled: Boolean,
		disabledKey: String
	}, {
		modelValue: {
			type: String,
			required: !0
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = ri(e, "modelValue");
		return (n, r) => (H(), U("label", null, [K(P(e.label) + " ", 1), Y(I(ub), {
			"model-value": t.value ? "key:" + t.value : "all",
			disabled: e.disabled,
			"onUpdate:modelValue": r[0] ||= (e) => t.value = e === "all" ? "" : e.slice(4)
		}, {
			default: L(() => [Y(I(Ab), {
				id: e.id,
				"aria-label": e.label,
				class: "workspace-trigger"
			}, {
				default: L(() => [Y(I(jb), { placeholder: e.all }, null, 8, ["placeholder"]), Y(I(Cb), { "as-child": "" }, {
					default: L(() => [Y(I(el), { size: 16 })]),
					_: 1
				})]),
				_: 1
			}, 8, ["id", "aria-label"]), Y(I(kb), null, {
				default: L(() => [Y(I(Sb), {
					class: "workspace-menu",
					position: "popper",
					"side-offset": 5,
					"collision-padding": 10
				}, {
					default: L(() => [Y(I(Mb), null, {
						default: L(() => [e.all ? (H(), W(I(Eb), {
							key: 0,
							value: "all",
							class: "workspace-option"
						}, {
							default: L(() => [Y(I(Ob), null, {
								default: L(() => [K(P(e.all), 1)]),
								_: 1
							}), Y(I(Db), null, {
								default: L(() => [Y(I($c), { size: 16 })]),
								_: 1
							})]),
							_: 1
						})) : q("", !0), (H(!0), U(J, null, B(e.options, (t, r) => (H(), W(I(Eb), {
							key: r,
							disabled: r === e.disabledKey,
							value: "key:" + r,
							class: "workspace-option"
						}, {
							default: L(() => [Y(I(Ob), null, {
								default: L(() => [V(n.$slots, "default", { item: t })]),
								_: 2
							}, 1024), Y(I(Db), null, {
								default: L(() => [Y(I($c), { size: 16 })]),
								_: 1
							})]),
							_: 2
						}, 1032, ["disabled", "value"]))), 128))]),
						_: 3
					})]),
					_: 3
				})]),
				_: 3
			})]),
			_: 3
		}, 8, ["model-value", "disabled"])]));
	}
};
// src/filter-terms.js
function HO(e, t, n = "") {
	let r = FC(t);
	if (!n && !r) return e;
	let i = [], a = [];
	for (let t of e) {
		if (n && t.kind !== n) continue;
		if (!r) {
			a.push(t);
			continue;
		}
		let e = [
			t.id,
			t.name,
			...t.aliases
		].map(FC);
		e.includes(r) ? i.push(t) : e.some((e) => e.includes(r)) && a.push(t);
	}
	return i.concat(a);
}
// src/Wiki.vue
Z();
var UO = { class: "learning-page" }, WO = { class: "heading" }, GO = { key: 0 }, KO = {
	key: 1,
	class: "muted"
}, qO = { class: "learning-grid" }, JO = { class: "search-field" }, YO = {
	key: 0,
	id: "catalog-error",
	class: "muted",
	role: "alert"
}, XO = [
	"aria-current",
	"data-wiki",
	"onClick"
], ZO = { key: 0 }, QO = { key: 1 }, $O = {
	id: "entry",
	class: "stack"
}, ek = {
	key: 0,
	class: "panel"
}, tk = { class: "panel" }, nk = { class: "spread" }, rk = { class: "tag" }, ik = ["href"], ak = {
	key: 0,
	class: "tag warn"
}, ok = { class: "muted" }, sk = ["data-ref"], ck = ["data-ref"], lk = { class: "panel" }, uk = { class: "spread" }, dk = { class: "tag" }, fk = ["href"], pk = {
	key: 0,
	class: "network"
}, mk = ["href"], hk = { class: "predicate" }, gk = ["data-ref"], _k = ["href"], vk = {
	key: 1,
	class: "muted"
}, yk = { class: "row line" }, bk = ["href"], xk = {
	key: 2,
	class: "loading"
}, Sk = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e, n = t.route.id || "ECG", r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ Ct(null), s = /* @__PURE__ */ Ct([]), c = /* @__PURE__ */ F("本地发布记录"), l = /* @__PURE__ */ F(""), u = X(() => Object.fromEntries(lC.value.map(({ kind: e }) => [e, e]))), d = /* @__PURE__ */ F(!t.route.id), f = /* @__PURE__ */ F(null);
		R([f, fC], ([e]) => {
			let t = e?.querySelector("[aria-current]");
			t && (e.scrollTop += t.getBoundingClientRect().top - e.getBoundingClientRect().top - (e.clientHeight - t.offsetHeight) / 2);
		}, { flush: "post" });
		let p = X(() => HO(lC.value, i.value, r.value)), m = X(() => new Set(a.value.definitions.map((e) => e.citation))), h = X(() => [...a.value.sections].sort((e, t) => Number(m.value.has(t.citation)) - Number(m.value.has(e.citation))));
		async function g() {
			l.value = "";
			let e = "/api/wiki/" + encodeURIComponent(n);
			try {
				let t = await $(e), n = t.relations;
				if (cC.value.neo4j === "ready") try {
					let r = await $("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, c.value = "Neo4j") : (t = await $(e), n = t.relations);
				} catch (r) {
					[409, 404].includes(r.status) && (t = await $(e), n = t.relations);
				}
				a.value = t, s.value = n.map((e) => ({
					from: e.from || e.subject,
					to: e.to || e.object,
					relation: e.predicate,
					pid: e.support || e.citation
				}));
			} catch (e) {
				l.value = e.message;
			}
		}
		function _(e) {
			d.value = !1, location.hash = "wiki/" + e;
		}
		function v() {
			UC({ force: !0 }).catch(() => {});
		}
		return za(() => {
			UC().catch(() => {}), g();
		}), (e, t) => (H(), U("div", UO, [G("div", WO, [t[3] ||= G("h1", null, "术语百科", -1), I(cC).inventory && I(fC) ? (H(), U("p", GO, P(I(lC).length.toLocaleString()) + " 个术语 · " + P(I(cC).published_sources.toLocaleString()) + " 条来源记录 · " + P(I(cC).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : I(cC).inventory && I(uC) ? (H(), U("p", KO, " 术语目录暂不可用；下方词条详情仍可读取。 ")) : q("", !0)]), G("div", qO, [Y(BO, {
			modelValue: d.value,
			"onUpdate:modelValue": t[2] ||= (e) => d.value = e,
			title: "术语目录",
			summary: I(fC) ? p.value.length + " 个术语" : ""
		}, {
			default: L(() => [
				G("label", JO, [Y(I(Il), { size: 17 }), qn(G("input", {
					id: "filter",
					"onUpdate:modelValue": t[0] ||= (e) => i.value = e,
					"aria-label": "搜索术语",
					placeholder: "搜索名称、别名或编号"
				}, null, 512), [[hc, i.value]])]),
				Y(VO, {
					id: "term-kind",
					modelValue: r.value,
					"onUpdate:modelValue": t[1] ||= (e) => r.value = e,
					label: "术语分类",
					all: "全部类别",
					options: u.value
				}, {
					default: L(({ item: e }) => [K(P(e), 1)]),
					_: 1
				}, 8, ["modelValue", "options"]),
				I(uC) ? (H(), U("p", YO, [K(" 术语目录加载失败：" + P(I(uC)) + " ", 1), G("button", {
					id: "retry-catalog",
					type: "button",
					onClick: v
				}, "重试目录")])) : (H(), U("div", {
					key: 1,
					ref_key: "termList",
					ref: f,
					class: "list",
					id: "terms"
				}, [(H(!0), U(J, null, B(p.value, (e) => (H(), U("button", {
					class: o({ sel: e.id === I(n) }),
					"aria-current": e.id === I(n) ? "true" : void 0,
					"data-wiki": e.id,
					key: e.id,
					onClick: (t) => _(e.id)
				}, [K(P(e.name) + " ", 1), G("small", null, P(e.id), 1)], 10, XO))), 128)), I(dC) && !I(fC) ? (H(), U("p", ZO, "正在加载术语目录…")) : p.value.length ? q("", !0) : (H(), U("p", QO, "暂无匹配条目"))], 512))
			]),
			_: 1
		}, 8, ["modelValue", "summary"]), G("div", $O, [l.value ? (H(), U("section", ek, [K(P(l.value) + " ", 1), G("button", { onClick: g }, "重试")])) : a.value ? (H(), U(J, { key: 1 }, [G("section", tk, [
			G("div", nk, [G("h2", null, [K(P(a.value.name) + " ", 1), G("span", rk, P(a.value.kind), 1)]), G("a", {
				href: "#ask/" + a.value.id,
				class: "btn primary"
			}, [t[4] ||= K("围绕此术语提问 ", -1), Y(I(Hc), { size: 16 })], 8, ik)]),
			a.value.kind === "HPO 关联索引" ? (H(), U("p", ak, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : q("", !0),
			G("p", ok, "名称与别名　" + P(a.value.aliases.join(" / ")), 1),
			(H(!0), U(J, null, B(h.value, (e) => (H(), U("div", {
				class: "line",
				key: e.citation
			}, [
				G("small", null, P(m.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				G("p", null, P(e.text), 1),
				G("button", {
					class: "ref",
					"data-ref": e.citation
				}, P(I(IC)(a.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, sk)
			]))), 128)),
			(H(!0), U(J, null, B(a.value.misconceptions, (e) => (H(), U("blockquote", { key: e.citation }, [K(" 易混点　" + P(e.text) + " ", 1), G("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, ck)]))), 128))
		]), G("section", lk, [
			G("div", uk, [
				G("h2", null, [Y(I(Yl), { size: 21 }), t[5] ||= K("关系图谱", -1)]),
				G("span", dk, P(c.value), 1),
				G("a", { href: "#network/" + a.value.id }, "展开多层关系 →", 8, fk)
			]),
			s.value.length ? (H(), U("div", pk, [(H(!0), U(J, null, B(s.value, (e, r) => (H(), U("div", {
				class: "connection",
				key: r
			}, [
				G("a", {
					class: o(["concept", { selected: e.from === I(n) }]),
					href: "#wiki/" + e.from
				}, [G("small", null, P(I(pC).get(e.from)?.kind), 1), G("b", null, P(I(mC)(e.from)), 1)], 10, mk),
				G("div", hk, [
					G("span", null, P(e.relation), 1),
					t[6] ||= G("div", { class: "arrow" }, null, -1),
					G("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, gk)
				]),
				G("a", {
					class: o(["concept", { selected: e.to === I(n) }]),
					href: "#wiki/" + e.to
				}, [G("small", null, P(I(pC).get(e.to)?.kind), 1), G("b", null, P(I(mC)(e.to)), 1)], 10, _k)
			]))), 128))])) : (H(), U("p", vk, "暂无已发布的关系。")),
			G("div", yk, [t[7] ||= K(" 同段出现 ", -1), (H(!0), U(J, null, B(a.value.related, (e) => (H(), U("a", {
				key: e,
				href: "#wiki/" + e
			}, P(I(mC)(e)), 9, bk))), 128))])
		])], 64)) : (H(), U("p", xk, "正在查找术语…"))])])]));
	}
};
// src/Books.vue
Z();
var Ck = { class: "books-page stack" }, wk = { class: "heading" }, Tk = { key: 0 }, Ek = { class: "picker" }, Dk = { class: "primary" }, Ok = { class: "row semantic-options" }, kk = { key: 0 }, Ak = { key: 1 }, jk = {
	class: "row",
	id: "examples"
}, Mk = ["onClick"], Nk = {
	key: 0,
	role: "alert"
}, Pk = { class: "spread" }, Fk = { id: "total" }, Ik = {
	key: 0,
	class: "muted"
}, Lk = {
	key: 1,
	class: "muted"
}, Rk = [
	"aria-current",
	"aria-controls",
	"onClick"
], zk = {
	class: "stack",
	id: "blocks"
}, Bk = ["id"], Vk = { class: "spread" }, Hk = { class: "tag" }, Uk = { key: 0 }, Wk = { lang: "en" }, Gk = { class: "spread line" }, Kk = { class: "row" }, qk = ["href"], Jk = ["href"], Yk = ["href"], Xk = { key: 0 }, Zk = {
	key: 2,
	class: "row pager"
}, Qk = ["disabled"], $k = ["disabled"], eA = {
	key: 2,
	id: "catalog"
}, tA = ["href"], nA = { class: "cover" }, rA = { class: "muted" }, iA = { class: "spread" }, aA = ["href"], oA = ["href"], sA = /*#__PURE__*/ WC({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ F(t.get("book") || ""), r = /* @__PURE__ */ F(t.get("chapter") || ""), a = /* @__PURE__ */ F(t.get("q") || ""), s = /* @__PURE__ */ F(t.get("semantic") === "true"), c = Number(t.get("offset") || 0), l = /* @__PURE__ */ Ct({}), u = /* @__PURE__ */ Ct(), d = /* @__PURE__ */ Ct(), f = /* @__PURE__ */ F(""), p = X(() => l.value[n.value]?.chapters || {}), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(null);
		async function g(e) {
			h.value = e, m.value = !1, await Ln();
			let t = document.getElementById("passage-" + e);
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({ block: "start" });
		}
		let _ = [
			pl,
			Ul,
			Jc,
			Bc,
			Xc,
			zl
		];
		function v(e = {}) {
			return "/ui/books.html?" + new URLSearchParams(e);
		}
		function y(e) {
			n.value = e, r.value = "";
		}
		function b() {
			location.href = v({
				book: n.value,
				chapter: r.value,
				q: a.value.trim(),
				...s.value && a.value.trim() ? { semantic: "true" } : {}
			});
		}
		function x(e) {
			location.href = v({
				...Object.fromEntries(t),
				offset: c + e
			});
		}
		za(async () => {
			try {
				let e = await $("/api/textbooks");
				if (u.value = e, l.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !l.value[n.value] || r.value && !p.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || a.value) && (t.set("limit", 8), d.value = await $("/api/textbooks/search?" + t));
			} catch (e) {
				f.value = e.message;
			}
		});
		function S(e) {
			a.value = e, b();
		}
		return (e, t) => (H(), U("div", Ck, [
			G("div", wk, [t[6] ||= G("h1", null, "开放教材库", -1), u.value ? (H(), U("p", Tk, P(Object.keys(l.value).length) + " 本教材 · " + P(u.value.chapters) + " 章 · " + P(u.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : q("", !0)]),
			G("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: Sc(b, ["prevent"])
			}, [
				G("div", Ek, [
					Y(VO, {
						id: "book",
						label: "教材",
						all: "全部教材",
						options: l.value,
						"model-value": n.value,
						"onUpdate:modelValue": y
					}, {
						default: L(({ item: e }) => [K(P(e.name), 1)]),
						_: 1
					}, 8, ["options", "model-value"]),
					Y(VO, {
						id: "chapter",
						label: "章节",
						all: "全部章节",
						options: p.value,
						modelValue: r.value,
						"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
						disabled: !n.value
					}, {
						default: L(({ item: e }) => [K("第 " + P(e.number) + " 章 · " + P(e.name), 1)]),
						_: 1
					}, 8, [
						"options",
						"modelValue",
						"disabled"
					]),
					G("label", null, [t[7] ||= K("正文检索", -1), qn(G("input", {
						"onUpdate:modelValue": t[1] ||= (e) => a.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[hc, a.value]])]),
					G("button", Dk, [Y(I(Il), { size: 16 }), t[8] ||= K("检索", -1)])
				]),
				G("div", Ok, [
					G("label", null, [qn(G("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[2] ||= (e) => s.value = e
					}, null, 512), [[gc, s.value]]), t[9] ||= K(" WeMM 语义检索", -1)]),
					u.value?.vectors ? (H(), U("small", kk, "已索引 " + P(u.value.vectors.indexed.toLocaleString()) + " / " + P(u.value.count.toLocaleString()) + " 段", 1)) : q("", !0),
					s.value ? (H(), U("small", Ak, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : q("", !0)
				]),
				G("div", jk, [t[10] ||= G("small", null, "常用主题", -1), (H(), U(J, null, B([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => G("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => S(e)
				}, P(e), 9, Mk)), 64))])
			], 32),
			f.value ? (H(), U("p", Nk, [K(P(f.value) + " ", 1), t[11] ||= G("a", { href: "/ui/books.html" }, "回到目录", -1)])) : d.value ? (H(), U(J, { key: 1 }, [
				G("div", Pk, [G("h2", Fk, P(d.value.total ? (d.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + d.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[12] ||= G("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				d.value.vectors && !d.value.vectors.candidates ? (H(), U("p", Ik, " 未取得可用的语义候选，已按关键词搜索。 ")) : q("", !0),
				d.value.vectors?.status === "partial" ? (H(), U("p", Lk, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : q("", !0),
				G("div", { class: o(["reading-layout", { indexed: d.value.items.length > 1 }]) }, [d.value.items.length > 1 ? (H(), W(BO, {
					key: 0,
					modelValue: m.value,
					"onUpdate:modelValue": t[3] ||= (e) => m.value = e,
					class: "passage-index",
					title: "本页目录",
					summary: d.value.items.length + " 段"
				}, {
					default: L(() => [(H(!0), U(J, null, B(d.value.items, (e, t) => (H(), U("button", {
						key: t,
						"aria-current": h.value === t ? "location" : void 0,
						"aria-controls": "passage-" + t,
						onClick: (e) => g(t)
					}, [G("b", null, P(I(c) + t + 1), 1), G("span", null, [K(P(l.value[e.book].name) + " · 第 " + P(l.value[e.book].chapters[e.chapter].number) + " 章 ", 1), G("small", null, P(e.heading || l.value[e.book].chapters[e.chapter].name) + " · 段 " + P(e.seq), 1)])], 8, Rk))), 128))]),
					_: 1
				}, 8, ["modelValue", "summary"])) : q("", !0), G("div", zk, [(H(!0), U(J, null, B(d.value.items, (e, t) => (H(), U("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel",
					id: "passage-" + t,
					tabindex: "-1"
				}, [
					G("div", Vk, [G("h3", null, P(l.value[e.book].name) + " · 第 " + P(l.value[e.book].chapters[e.chapter].number) + " 章 " + P(l.value[e.book].chapters[e.chapter].name), 1), G("span", Hk, "本地段号 " + P(e.seq), 1)]),
					G("small", null, P(e.part) + "　" + P(e.heading), 1),
					e.summary ? (H(), U("blockquote", Uk, "中文摘要　" + P(e.summary), 1)) : q("", !0),
					G("p", Wk, P(e.body), 1),
					G("div", Gk, [G("small", null, P(l.value[e.book].title) + " · Open RN · " + P(l.value[e.book].year) + " · CC BY 4.0", 1), G("div", Kk, [
						G("a", { href: v({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, qk),
						G("a", { href: v({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, Jk),
						G("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, Yk)
					])])
				], 8, Bk))), 128)), d.value.items.length ? q("", !0) : (H(), U("p", Xk, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))])], 2),
				d.value.total > 8 || I(c) ? (H(), U("div", Zk, [
					G("button", {
						id: "prev",
						disabled: I(c) < 8,
						onClick: t[4] ||= (e) => x(-8)
					}, [Y(I(tl), { size: 17 }), t[13] ||= K("上一页", -1)], 8, Qk),
					K(P(1 + Math.floor(I(c) / 8)) + " / " + P(Math.ceil(d.value.total / 8)), 1),
					G("button", {
						id: "next",
						disabled: I(c) + 8 >= d.value.total,
						onClick: t[5] ||= (e) => x(8)
					}, [t[14] ||= K(" 下一页", -1), Y(I(nl), { size: 17 })], 8, $k)
				])) : q("", !0)
			], 64)) : u.value ? (H(), U("div", eA, [(H(!0), U(J, null, B(Object.entries(l.value), ([e, t], n) => (H(), U("a", {
				class: "panel bookcard",
				key: e,
				href: v({ book: e }),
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
			}, [G("div", nA, [(H(), W(jr(_[n]), {
				size: 42,
				"stroke-width": 1.35
			})), G("span", null, "OPEN RN　/　0" + P(n + 1), 1)]), G("div", null, [
				G("small", null, P(t.year) + " · " + P(t.edition) + " edition", 1),
				G("h2", null, P(t.name), 1),
				G("div", rA, P(t.title), 1),
				G("div", iA, [K(P(Object.keys(t.chapters).length) + " 章 · " + P(t.count.toLocaleString()) + " 段 ", 1), Y(I(Hc), { size: 17 })])
			])], 12, tA))), 128))])) : q("", !0),
			t[17] ||= G("div", { class: "spread" }, [G("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), G("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			Y(I(Lp), { class: "panel" }, {
				default: L(() => [Y(I(zp), { class: "source-toggle" }, {
					default: L(() => [t[15] ||= K(" 来源、授权与加工说明 ", -1), Y(I(el), { size: 17 })]),
					_: 1
				}), Y(I(Rp), null, {
					default: L(() => [t[16] ||= G("p", null, [
						K(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
						G("a", {
							href: "https://creativecommons.org/licenses/by/4.0/",
							target: "_blank",
							rel: "noreferrer"
						}, "CC BY 4.0"),
						K("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
					], -1), (H(!0), U(J, null, B(l.value, (e) => (H(), U("p", { key: e.url }, [
						G("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, P(e.title), 9, aA),
						K(" · " + P(e.year) + " · " + P(e.editors.join(" & ")) + " (eds.) · ", 1),
						G("a", {
							href: e.archive,
							target: "_blank",
							rel: "noreferrer"
						}, "原始档案", 8, oA)
					]))), 128))]),
					_: 1
				})]),
				_: 1
			})
		]));
	}
}, [["__scopeId", "data-v-491164b3"]]);
Z(), Uu();
var cA = { class: "analysis-page" }, lA = {
	key: 0,
	class: "panel"
}, uA = {
	key: 1,
	class: "ecg-view"
}, dA = { class: "panel" }, fA = { class: "wave-tools" }, pA = {
	id: "waveSource",
	class: "muted"
}, mA = { class: "spread" }, hA = ["data-view", "tabindex"], gA = { class: "spread line" }, _A = ["href"], vA = { class: "stack" }, yA = { class: "panel" }, bA = { id: "prediction" }, xA = { class: "muted" }, SA = { class: "spread" }, CA = { class: "meter" }, wA = { class: "spread" }, TA = ["href"], EA = { key: 1 }, DA = { key: 0 }, OA = { class: "panel" }, kA = { class: "row" }, AA = ["disabled"], jA = {
	id: "importStatus",
	role: "status"
}, MA = {
	key: 2,
	class: "loading"
}, NA = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ F("limb"), r = /* @__PURE__ */ F(t), a = /* @__PURE__ */ F([]), o = /* @__PURE__ */ F({}), s = /* @__PURE__ */ Ct(), c = /* @__PURE__ */ Ct(), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F("fit"), h = /* @__PURE__ */ F(null), { width: g } = Iu(h), _ = X(() => m.value === "fit" && g.value > 0 && g.value < 560), v = X(() => {
			let e = Object.fromEntries(a.value.map(({ id: e }) => [e, e.toUpperCase()]));
			return r.value === "file" && (e.file = "已导入教学波形"), e;
		}), y = X(() => ({
			limb: "肢体导联 I、II、III",
			augmented: "加压导联",
			chest: "胸前导联",
			all: "全部 12 导联",
			...Object.fromEntries(c.value.wave.leads.map((e, t) => ["single-" + t, e]))
		})), b = {
			limb: [
				0,
				1,
				2
			],
			augmented: [
				3,
				4,
				5
			],
			chest: [
				6,
				7,
				8,
				9,
				10,
				11
			]
		}, x = X(() => n.value === "all" ? c.value.wave.leads.map((e, t) => t) : b[n.value] ?? [Number(n.value.slice(7))]);
		async function S() {
			f.value = "";
			try {
				[a.value, o.value, s.value] = await Promise.all([
					$("/api/samples"),
					$("/api/ecg/model"),
					$("/api/samples/" + encodeURIComponent(t))
				]), c.value = s.value;
			} catch (e) {
				f.value = e.message;
			}
		}
		function C(e) {
			r.value = e, r.value === t ? (c.value = s.value, d.value = "", n.value = "limb", jw(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
		}
		function w() {
			let e = document.createElement("a");
			e.href = URL.createObjectURL(new Blob([JSON.stringify(s.value.wave)], { type: "application/json" })), e.download = t + ".json", e.click(), setTimeout(() => URL.revokeObjectURL(e.href), 3e3);
		}
		async function T(e) {
			let t = e.target.files[0];
			if (t) {
				u.value = !0, d.value = "正在校验波形并计算候选标签…";
				try {
					if (t.size > 15e5) throw Error("请选择小于 1.5 MB 的教学波形。");
					let e = JSON.parse(await t.text()), i = await $("/api/ecg/analyze", e);
					c.value = {
						wave: e,
						inference: i,
						filename: t.name
					}, r.value = "file", n.value = "limb", d.value = "已完成导入分析。导出示例仅提供公开样例的格式。";
				} catch (e) {
					d.value = "导入失败，仍显示上一份波形和标签。" + (e instanceof SyntaxError ? "文件不是有效的 JSON。" : e.message);
				} finally {
					u.value = !1, e.target.value = "";
				}
			}
		}
		return za(() => {
			UC().catch(() => {}), S();
		}), (e, a) => (H(), U("div", cA, [a[14] ||= G("div", { class: "heading" }, [G("h1", null, "十二导联心电样例"), G("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), f.value ? (H(), U("section", lA, [K(P(f.value) + " ", 1), G("button", { onClick: S }, "重试")])) : c.value ? (H(), U("div", uA, [G("section", dA, [
			G("div", fA, [
				Y(VO, {
					id: "record",
					label: "样例编号",
					"model-value": r.value,
					disabled: u.value,
					"disabled-key": "file",
					options: v.value,
					"onUpdate:modelValue": C
				}, {
					default: L(({ item: e }) => [K(P(e), 1)]),
					_: 1
				}, 8, [
					"model-value",
					"disabled",
					"options"
				]),
				Y(VO, {
					id: "lead",
					label: "选择导联",
					modelValue: n.value,
					"onUpdate:modelValue": a[0] ||= (e) => n.value = e,
					options: y.value
				}, {
					default: L(({ item: e }) => [K(P(e), 1)]),
					_: 1
				}, 8, ["modelValue", "options"]),
				G("button", {
					class: "btn",
					onClick: a[1] ||= (e) => p.value = !p.value
				}, [(H(), W(jr(p.value ? I(Ol) : I(kl)), { size: 15 })), K(P(p.value ? "停止扫描" : "扫描波形"), 1)])
			]),
			G("p", pA, P(r.value === "file" ? "当前显示导入文件 " + c.value.filename : "当前显示公开样例 " + I(t).toUpperCase()), 1),
			G("div", mA, [Y(I(Kb), {
				class: "workspace-switch",
				type: "single",
				"aria-label": "波形视图",
				"model-value": m.value,
				"onUpdate:modelValue": a[2] ||= (e) => m.value = e || m.value
			}, {
				default: L(() => [Y(I(Jb), { value: "fit" }, {
					default: L(() => [...a[4] ||= [K("全览", -1)]]),
					_: 1
				}), Y(I(Jb), { value: "zoom" }, {
					default: L(() => [...a[5] ||= [K("放大", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["model-value"]), G("small", null, P(m.value === "zoom" ? "横向滚动查看波形" : "10 秒全览"), 1)]),
			G("div", {
				class: "wave",
				id: "plot",
				ref_key: "plot",
				ref: h,
				"data-view": m.value,
				tabindex: m.value === "zoom" ? 0 : void 0
			}, [(H(), W(fE, {
				key: n.value + r.value + _.value,
				compact: _.value,
				wave: c.value.wave,
				indices: x.value,
				playing: p.value
			}, null, 8, [
				"compact",
				"wave",
				"indices",
				"playing"
			]))], 8, hA),
			G("div", gA, [a[6] ||= G("small", null, "10 秒　/　100 Hz　/　mV", -1), qn(G("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: s.value.source
			}, "PTB-XL 1.0.3 ↗", 8, _A), [[Zs, r.value !== "file"]])])
		]), G("aside", vA, [G("section", yA, [G("h2", null, [Y(I(Fl), { size: 20 }), a[7] ||= K("模型候选标签", -1)]), G("div", bA, [
			G("p", xA, P(c.value.inference.model_version || o.value.status) + " · 分数非诊断概率", 1),
			(H(!0), U(J, null, B(c.value.inference.candidates, (e) => (H(), U("div", {
				class: "line",
				key: e.entity
			}, [
				G("div", SA, [G("b", null, P(e.label) + "　" + P(I(mC)(e.entity)), 1), G("strong", null, P(e.score.toFixed(3)), 1)]),
				G("div", CA, [G("i", { style: i({ width: e.score * 100 + "%" }) }, null, 4)]),
				G("div", wA, [G("small", null, "阈值 " + P(e.threshold.toFixed(3)), 1), e.wiki_url ? (H(), U("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, TA)) : (H(), U("span", EA, "暂无词条"))])
			]))), 128)),
			c.value.inference.candidates.length ? q("", !0) : (H(), U("p", DA, P(c.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			c.value.dataset_annotations ? (H(), W(I(Lp), {
				key: 1,
				class: "line"
			}, {
				default: L(() => [Y(I(zp), { class: "method-toggle" }, {
					default: L(() => [a[8] ||= K("数据集原始标注", -1), Y(I(el), { size: 16 })]),
					_: 1
				}), Y(I(Rp), null, {
					default: L(() => [G("pre", null, P(JSON.stringify(c.value.dataset_annotations, null, 2)), 1)]),
					_: 1
				})]),
				_: 1
			})) : q("", !0)
		])]), G("section", OA, [
			a[11] ||= G("h3", null, "导入教学波形", -1),
			a[12] ||= G("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			G("div", kA, [G("button", {
				id: "save",
				onClick: w
			}, [Y(I(sl), { size: 15 }), a[9] ||= K("导出示例", -1)]), G("button", {
				class: "primary",
				id: "open",
				onClick: a[3] ||= (e) => l.value.click(),
				disabled: u.value
			}, [Y(I(ql), { size: 15 }), a[10] ||= K("导入分析 ", -1)], 8, AA)]),
			G("input", {
				ref_key: "file",
				ref: l,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: T
			}, null, 544),
			G("p", jA, P(d.value), 1)
		])])])) : (H(), U("div", MA, [Y(I(Bc)), a[13] ||= K("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function PA(e) {
	let t = (e) => document.getElementById(e), n = sC(), r = n.channel(), i = {
		rules: "原规则",
		seeds: "仅模型评分",
		rule_rerank: "规则重排",
		trained: "模型重排"
	}, a, o, s;
	function c(e, t, n) {
		let r = document.createElement(e);
		return t !== void 0 && (r.textContent = t), n && (r.className = n), r;
	}
	function l() {
		return a.schema === "hpo-confirm-v1" ? a.groups.find((e) => e.endpoint_lookup === (t("lookup").value === "on")) : a.groups.find((e) => e.mode === t("mode").value && e.budget === Number(t("budget").value));
	}
	function u(e, t) {
		return e.filter((e) => e[t].complete).length + "/" + e.length;
	}
	function d() {
		let { metrics: n, rows: r } = l(), o = n.trained, s = a.schema !== "passage-eval-v1", d = s ? "rule_rerank" : "rules", f = o.complete - n[d].complete, m = r.filter((e) => e.trained.ranking.join("|") !== e[d].ranking.join("|")).length;
		t("summary").replaceChildren(c("strong", f === 0 ? "同为 " + u(r, "trained") : (f > 0 ? "+" : "") + f + " 题"), c("span", "模型重排相对" + i[d] + "，补齐 " + o.wins.length + " 题，退步 " + o.losses.length + " 题"), c("small", s ? m + " 题排序不同 · 配对检验 p = " + o.paired_p : "与规则重排相比，有 " + r.filter((e) => e.trained.complete !== e.rule_rerank.complete).length + " 题结果不同")), e(Object.keys(i).filter((e) => n[e]).map((e) => {
			let { count: t, complete: a, map: o, p50: s, p95: c } = n[e];
			return {
				arm: e,
				method: i[e],
				count: t,
				complete: a,
				rate: a / t,
				total: u(r, e),
				two: u(r.filter((e) => e.hops === 2), e),
				three: u(r.filter((e) => e.hops === 3), e),
				map: o,
				p50: s,
				p95: c
			};
		})), p();
	}
	function f(e, t) {
		let n = e[t].complete;
		return e.trained.complete ? n ? "均答全" : "补齐" : n ? "退步" : "均未答全";
	}
	function p() {
		let e = t("baseline").value, n = t("filter").value, r = l().rows.filter((t) => ({
			all: !0,
			three: t.hops === 3,
			miss: !t.trained.complete,
			win: !t[e].complete && t.trained.complete,
			loss: t[e].complete && !t.trained.complete
		})[n]), i = t("questions");
		if (i.replaceChildren(), !r.length) {
			i.append(c("p", "没有符合条件的题目。")), t("detail").replaceChildren(c("p", "可切换筛选条件或检索路径。"));
			return;
		}
		let a = r.find((e) => e.case === o) || r.find((t) => t[e].complete !== t.trained.complete) || r[0];
		for (let n of r) {
			let r = c("button"), a = c("span", n.case + " · " + n.hops + " 跳", "code");
			a.append(c("span", f(n, e), n.trained.complete ? "tag" : "tag warn")), r.append(a, document.createTextNode(s.get(n.case).question)), r.dataset.id = n.case, r.onclick = () => {
				h(n, e), matchMedia("(max-width: 960px)").matches && (t("detail").focus({ preventScroll: !0 }), t("detail").scrollIntoView());
			}, i.append(r);
		}
		h(a, e);
		let u = i.querySelector("[aria-pressed=true]");
		i.scrollTop += u.getBoundingClientRect().top - i.getBoundingClientRect().top - 12;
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
	function h(e, n) {
		o = e.case;
		for (let e of t("questions").children) e.setAttribute("aria-pressed", String(e.dataset.id === o));
		let r = s.get(o), l = c("div", void 0, "duo"), u = c("details"), d = c("ol");
		for (let [e, t] of r.expected.entries()) {
			let n = c("li", t + "　" + a.summaries[t]), i = r.path?.[e], o = a.references?.[t], s = HT(o?.url);
			if (o && s) {
				let e = c("a", " 查阅《" + o.title + "》 ↗");
				e.href = s, e.target = "_blank", e.rel = "noopener noreferrer", n.append(e, c("small", "　" + o.publisher + " · " + o.section));
			} else if (/^HP:\d{7}$/.test(i)) {
				let e = c("a", " 查阅 " + i + " ↗");
				e.href = "https://www.ebi.ac.uk/ols4/ontologies/hp/classes/http%253A%252F%252Fpurl.obolibrary.org%252Fobo%252F" + i.replace(":", "_"), e.target = "_blank", e.rel = "noopener noreferrer", n.append(e);
			}
			d.append(n);
		}
		u.append(c("summary", "查看标准证据与摘要"), d), l.append(m(i[n], e[n], r.expected), m(i.trained, e.trained, r.expected)), t("detail").replaceChildren(c("small", o + "  /  " + r.links.length + " 跳"), c("h2", r.question), c("p", r.labels ? r.labels.map((e, t) => e + (r.links[t] ? "（" + r.links[t][1] + "）" : "")).join(" → ") : r.path ? r.path.map((e, t) => a.summaries[r.expected[t]].split("（HP:")[0] + " (" + e + ")").join(" → ") : r.links.map((e) => e[1]).join(" → ") + " → 终点解释", "muted"), u, l);
	}
	function g(e, n) {
		let r = e.schema === "bridge-replay-v1", c = r || e.schema === "bridge-v1", l = e.schema === "bridge-reg-v1", u = l || r, f = c || l || e.schema === "mixed-zh-v1", p = e.schema === "hpo-confirm-v1", m = f || p || e.schema === "hpo-eval-v1";
		if (!m && e.schema !== "passage-eval-v1" || e.groups.length !== (u ? 1 : p ? 2 : 6) || e.cases.length !== (p ? 52 : f ? 48 : m ? 60 : 36)) throw Error();
		let h = m ? ["rule_rerank", "trained"] : Object.keys(i), g = u ? [["hybrid", 8]] : p ? [[!1, 8], [!0, 8]] : ["hybrid", "sag2"].flatMap((e) => [
			4,
			8,
			16
		].map((t) => [e, t]));
		for (let [t, n] of g) {
			let r = e.groups.find((e) => (p ? e.mode === "hybrid" && e.endpoint_lookup === t : e.mode === t) && e.budget === n);
			if (r.rows.length !== e.cases.length) throw Error();
			for (let e of h) {
				let { count: t, map: i, p50: a, p95: o } = r.metrics[e];
				if (t !== r.rows.length || ![
					i,
					a,
					o
				].every(Number.isFinite) || r.metrics[e].complete !== r.rows.filter((t) => t[e].complete).length) throw Error();
				for (let t of r.rows) {
					let r = t[e];
					if (r.ranking.length > n || !r.ranking.every((e) => Number.isFinite(r.scores[e]))) throw Error();
				}
			}
		}
		t("lookup-controls").hidden = !p, t("lookup").value = "off", t("mode").disabled = t("budget").disabled = p || u, (p || u) && (t("mode").value = "hybrid", t("budget").value = "8"), t("baseline").replaceChildren(...h.filter((e) => e !== "trained").map((e) => new Option(i[e], e))), t("baseline").disabled = m, t("filter").value = "all", t("scope").textContent = f ? (c ? "15 道两跳、33 道三跳，起始术语互不重复。" : "32 道两跳、16 道三跳。") + "每题核对 3 或 4 个不同页面，均含至少两种关系，其中 " + e.cross_publishers + " 题跨域名。未解析出标准链的题计为未答全，AP 计 0。不同页面可能来自同一机构。" : p ? "52 道独立追加题，44 道两跳、8 道三跳。164 个标准证据段落互不重复，且与前 60 题的标准证据无交集。未能解析为预期关系链的题计为未答全，AP 按 0 计。" : m ? "60 条独立分类路径，含 24 道两跳和 36 道三跳题。按起始术语、上位关系与终点定义核对 HPO 记录。多个条目可来自同一套本体，来源记录数不等同于独立文献数。" : "原规则和仅模型评分组按原顺序补入段落。此组使用扩库前的心电语料。", a = e, s = new Map(e.cases.map((e) => [e.case, e])), o = null, t("source").textContent = "模型 " + e.model + " · 题集 SHA-256 " + e.cases_digest + " · 参数 SHA-256 " + e.digest;
		let _ = p && e.stage === "repaired";
		t("study").textContent = r ? "同题复测 · 根据首测漏答调整了问法解析。使用相同 48 题，仅用于回归验证。" : l ? "旧题回归 · 复测原有 48 题，含 13 道修复前漏答。固定组合检索、8 段和两种补查。" : c ? e.relation_lookup ? "独立新题 · 同时补查中间关系和终点定义。可切换到仅补终点，对照相同的 48 道题。" : "独立新题 · 仅补终点。中间关系由原检索和两轮扩展提供。" : f ? e.endpoint_lookup ? "终点补查已开启 · 同一批 48 题的对照实验。" : "跨来源首测 · 终点补查已关闭。主实验使用组合检索，最多保留 8 段。" : p ? _ ? "拆问修复复测 · 沿用第二批 52 题。终点定义请求与主问合并，点击上方开关查看补查效果。" : "第二批首测 · 更换全部标准证据。固定组合检索和 8 段上限，切换终点补查比较四组结果。" : m ? e.endpoint_lookup ? "补查复测 · 看过首测漏答后增加终点定义查询。本次复用了首测题目，不能用来估计新题表现。" : "独立首测 · 两组均关闭终点补查，使用相同的候选上限。" : "扩库前的心电题 · 四种评分方式对照。", t("meta").textContent = n + "　" + e.cases.length + (u ? " 道回归题 · " : c ? " 道新题 · " : f && e.endpoint_lookup ? " 道对照题 · " : e.endpoint_lookup || _ ? " 道复测题 · " : " 道新题 · ") + e.inventory.sources + " 条来源记录 · 每组重复 " + e.repeats + " 轮", t("overview").hidden = t("inspect").hidden = !1, t("retry").hidden = !0, d();
	}
	function _(e, n = !1) {
		t("meta").textContent = "无法读取这份评测报告，请检查导出的报告格式和题目数量。" + (e?.message ? "（" + e.message + "）" : ""), t("overview").hidden = t("inspect").hidden = !0, t("retry").hidden = n;
	}
	for (let e of [
		"mode",
		"budget",
		"baseline",
		"filter",
		"lookup"
	]) n.listen(t(e), "change", () => {
		o = null, d();
	});
	n.listen(t("import"), "click", () => t("file").click()), n.listen(t("file"), "change", async () => {
		let e = t("file").files[0];
		if (!e) return;
		let n = r.start();
		t("meta").textContent = "正在读取本机文件…", t("retry").hidden = !0;
		try {
			if (e.size > 8388608) throw Error("文件超过 8 MB");
			let t = JSON.parse(await e.text());
			n.current() && g(t, "本机文件 · " + e.name);
		} catch (e) {
			n.current() && _(e, !0);
		} finally {
			t("file").value = "", n.end();
		}
	});
	async function v() {
		let e = r.start(), n = t("dataset").value, i = "/api/evaluation/" + encodeURIComponent(n);
		t("download").href = i, t("download").download = n + ".json", t("meta").textContent = "读取本地评测记录…", t("retry").hidden = !0;
		try {
			let t = await iC(async () => {
				let t;
				try {
					t = await fetch(i, { signal: e.signal });
				} catch (e) {
					throw ZS(e) || (e.network = !0), e;
				}
				if (!t.ok) {
					let e = "";
					try {
						e = (await t.json())?.detail || "";
					} catch {}
					let n = Error(typeof e == "string" && e ? e : "HTTP " + t.status);
					n.status = t.status;
					let r = tC(t.headers.get("Retry-After"));
					throw r != null && (n.retryAfterMs = r), n;
				}
				return t.json();
			}, {
				attempts: 2,
				signal: e.signal,
				base: 300
			});
			e.current() && g(t, "内置评测");
		} catch (t) {
			e.current() && !ZS(t) && _(t);
		} finally {
			e.end();
		}
	}
	n.listen(t("dataset"), "change", v), n.listen(t("retry"), "click", v);
	let y = new URLSearchParams(location.search).get("set");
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
	].includes(y) && (t("dataset").value = y), v(), () => n.dispose();
}
// node_modules/@tanstack/table-core/build/lib/index.mjs
function FA(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function IA(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: FA(n, t[e])
		}));
	};
}
function LA(e) {
	return e instanceof Function;
}
function RA(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "number");
}
function zA(e, t) {
	let n = [], r = (e) => {
		e.forEach((e) => {
			n.push(e);
			let i = t(e);
			i != null && i.length && r(i);
		});
	};
	return r(e), n;
}
function BA(e, t, n) {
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
function VA(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
function HA(e, t, n, r) {
	let i = {
		id: `${t.id}_${n.id}`,
		row: t,
		column: n,
		getValue: () => t.getValue(r),
		renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
		getContext: BA(() => [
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
		}), VA(e.options, "debugCells", "cell.getContext"))
	};
	return e._features.forEach((r) => {
		r.createCell == null || r.createCell(i, n, t, e);
	}, {}), i;
}
function UA(e, t, n, r) {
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
		getFlatColumns: BA(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], VA(e.options, "debugColumns", "column.getFlatColumns")),
		getLeafColumns: BA(() => [e._getOrderColumnsFn()], (e) => {
			var t;
			return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
		}, VA(e.options, "debugColumns", "column.getLeafColumns"))
	};
	for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
	return c;
}
var WA = "debugHeaders";
function GA(e, t, n) {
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
var KA = { createTable: (e) => {
	e.getHeaderGroups = BA(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return qA(t, [
			...a,
			...s,
			...o
		], e);
	}, VA(e.options, WA, "getHeaderGroups")), e.getCenterHeaderGroups = BA(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), qA(t, n, e, "center")), VA(e.options, WA, "getCenterHeaderGroups")), e.getLeftHeaderGroups = BA(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => qA(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), VA(e.options, WA, "getLeftHeaderGroups")), e.getRightHeaderGroups = BA(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => qA(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), VA(e.options, WA, "getRightHeaderGroups")), e.getFooterGroups = BA(() => [e.getHeaderGroups()], (e) => [...e].reverse(), VA(e.options, WA, "getFooterGroups")), e.getLeftFooterGroups = BA(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), VA(e.options, WA, "getLeftFooterGroups")), e.getCenterFooterGroups = BA(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), VA(e.options, WA, "getCenterFooterGroups")), e.getRightFooterGroups = BA(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), VA(e.options, WA, "getRightFooterGroups")), e.getFlatHeaders = BA(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), VA(e.options, WA, "getFlatHeaders")), e.getLeftFlatHeaders = BA(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), VA(e.options, WA, "getLeftFlatHeaders")), e.getCenterFlatHeaders = BA(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), VA(e.options, WA, "getCenterFlatHeaders")), e.getRightFlatHeaders = BA(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), VA(e.options, WA, "getRightFlatHeaders")), e.getCenterLeafHeaders = BA(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), VA(e.options, WA, "getCenterLeafHeaders")), e.getLeftLeafHeaders = BA(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), VA(e.options, WA, "getLeftLeafHeaders")), e.getRightLeafHeaders = BA(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), VA(e.options, WA, "getRightLeafHeaders")), e.getLeafHeaders = BA(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), VA(e.options, WA, "getLeafHeaders"));
} };
function qA(e, t, n, r) {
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
				let i = GA(n, c, {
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
	s(t.map((e, t) => GA(n, e, {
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
var JA = (e, t, n, r, i, a, o) => {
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
		getLeafRows: () => zA(s.subRows, (e) => e.subRows),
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
		getAllCells: BA(() => [e.getAllLeafColumns()], (t) => t.map((t) => HA(e, s, t, t.id)), VA(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: BA(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), VA(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, YA = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, XA = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
XA.autoRemove = (e) => oj(e);
var ZA = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
ZA.autoRemove = (e) => oj(e);
var QA = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
QA.autoRemove = (e) => oj(e);
var $A = (e, t, n) => e.getValue(t)?.includes(n);
$A.autoRemove = (e) => oj(e);
var ej = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
ej.autoRemove = (e) => oj(e) || !(e != null && e.length);
var tj = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
tj.autoRemove = (e) => oj(e) || !(e != null && e.length);
var nj = (e, t, n) => e.getValue(t) === n;
nj.autoRemove = (e) => oj(e);
var rj = (e, t, n) => e.getValue(t) == n;
rj.autoRemove = (e) => oj(e);
var ij = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
ij.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -Infinity : r, o = n === null || Number.isNaN(i) ? Infinity : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, ij.autoRemove = (e) => oj(e) || oj(e[0]) && oj(e[1]);
var aj = {
	includesString: XA,
	includesStringSensitive: ZA,
	equalsString: QA,
	arrIncludes: $A,
	arrIncludesAll: ej,
	arrIncludesSome: tj,
	equals: nj,
	weakEquals: rj,
	inNumberRange: ij
};
function oj(e) {
	return e == null || e === "";
}
var sj = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: IA("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? aj.includesString : typeof n == "number" ? aj.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? aj.equals : Array.isArray(n) ? aj.arrIncludes : aj.weakEquals;
		}, e.getFilterFn = () => LA(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? aj[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = FA(n, i ? i.value : void 0);
				if (cj(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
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
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => FA(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && cj(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function cj(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var lj = {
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
		if (!RA(n)) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, uj = {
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
		onGroupingChange: IA("grouping", e),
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
			if (typeof n == "number") return lj.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return lj.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return LA(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? lj[e.columnDef.aggregationFn];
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
function dj(e, t, n) {
	if (!(t != null && t.length) || !n) return e;
	let r = e.filter((e) => !t.includes(e.id));
	return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
}
var fj = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: IA("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = BA((e) => [Cj(t, e)], (t) => t.findIndex((t) => t.id === e.id), VA(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => Cj(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = Cj(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = BA(() => [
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
			return dj(i, t, n);
		}, VA(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, pj = () => ({
	left: [],
	right: []
}), mj = {
	getInitialState: (e) => ({
		columnPinning: pj(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: IA("columnPinning", e) }),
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
		e.getCenterVisibleCells = BA(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, VA(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = BA(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), VA(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = BA(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), VA(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? pj() : e.initialState?.columnPinning ?? pj()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = BA(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), VA(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = BA(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), VA(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = BA(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, VA(e.options, "debugColumns", "getCenterLeafColumns"));
	}
};
function hj(e) {
	return e || (typeof document < "u" ? document : null);
}
var gj = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, _j = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), vj = {
	getDefaultColumnDef: () => gj,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: _j(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: IA("columnSizing", e),
		onColumnSizingInfoChange: IA("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? gj.minSize, n ?? e.columnDef.size ?? gj.size), e.columnDef.maxSize ?? gj.maxSize);
		}, e.getStart = BA((e) => [
			e,
			Cj(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), VA(t.options, "debugColumns", "getStart")), e.getAfter = BA((e) => [
			e,
			Cj(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), VA(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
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
				if (!r || !i || (a.persist == null || a.persist(), xj(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = xj(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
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
				}, p = hj(n), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = bj() ? { passive: !1 } : !1;
				xj(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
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
			e.setColumnSizingInfo(t ? _j() : e.initialState.columnSizingInfo ?? _j());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, yj = null;
function bj() {
	if (typeof yj == "boolean") return yj;
	let e = !1;
	try {
		let t = { get passive() {
			return e = !0, !1;
		} }, n = () => {};
		window.addEventListener("test", n, t), window.removeEventListener("test", n);
	} catch {
		e = !1;
	}
	return yj = e, yj;
}
function xj(e) {
	return e.type === "touchstart";
}
var Sj = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: IA("columnVisibility", e) }),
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
		e._getAllVisibleCells = BA(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), VA(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = BA(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], VA(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => BA(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), VA(e.options, "debugColumns", t));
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
function Cj(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var wj = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, Tj = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: IA("globalFilter", e),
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
		e.getGlobalAutoFilterFn = () => aj.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return LA(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? aj[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, Ej = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: IA("expanded", e),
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
}, Dj = 0, Oj = 10, kj = () => ({
	pageIndex: Dj,
	pageSize: Oj
}), Aj = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...kj(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: IA("pagination", e) }),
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
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => FA(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? kj() : e.initialState.pagination ?? kj());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = FA(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? Dj : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? Dj);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? Oj : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? Oj);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, FA(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = FA(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = BA(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, VA(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, jj = () => ({
	top: [],
	bottom: []
}), Mj = {
	getInitialState: (e) => ({
		rowPinning: jj(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: IA("rowPinning", e) }),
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
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? jj() : e.initialState?.rowPinning ?? jj()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = BA(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), VA(e.options, "debugRows", "getTopRows")), e.getBottomRows = BA(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), VA(e.options, "debugRows", "getBottomRows")), e.getCenterRows = BA(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, VA(e.options, "debugRows", "getCenterRows"));
	}
}, Nj = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: IA("rowSelection", e),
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
				Pj(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = BA(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? Fj(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, VA(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = BA(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? Fj(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, VA(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = BA(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? Fj(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, VA(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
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
				return Pj(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return Ij(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return Lj(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return Lj(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, Pj = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => Pj(e, t.id, n, r, i));
};
function Fj(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = Ij(e, n);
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
function Ij(e, t) {
	return t[e.id] ?? !1;
}
function Lj(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (Ij(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = Lj(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var Rj = /([0-9]+)/gm, zj = (e, t, n) => qj(Kj(e.getValue(n)).toLowerCase(), Kj(t.getValue(n)).toLowerCase()), Bj = (e, t, n) => qj(Kj(e.getValue(n)), Kj(t.getValue(n))), Vj = (e, t, n) => Gj(Kj(e.getValue(n)).toLowerCase(), Kj(t.getValue(n)).toLowerCase()), Hj = (e, t, n) => Gj(Kj(e.getValue(n)), Kj(t.getValue(n))), Uj = (e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n);
	return r > i ? 1 : r < i ? -1 : 0;
}, Wj = (e, t, n) => Gj(e.getValue(n), t.getValue(n));
function Gj(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function Kj(e) {
	return typeof e == "number" ? isNaN(e) || e === Infinity || e === -Infinity ? "" : String(e) : typeof e == "string" ? e : "";
}
function qj(e, t) {
	let n = e.split(Rj).filter(Boolean), r = t.split(Rj).filter(Boolean);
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
var Jj = {
	alphanumeric: zj,
	alphanumericCaseSensitive: Bj,
	text: Vj,
	textCaseSensitive: Hj,
	datetime: Uj,
	basic: Wj
}, Yj = [
	KA,
	Sj,
	fj,
	mj,
	YA,
	sj,
	wj,
	Tj,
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
			onSortingChange: IA("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return Jj.datetime;
					if (typeof n == "string" && (r = !0, n.split(Rj).length > 1)) return Jj.alphanumeric;
				}
				return r ? Jj.text : Jj.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return LA(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? Jj[e.columnDef.sortingFn];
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
	uj,
	Ej,
	Aj,
	Mj,
	Nj,
	vj
];
function Xj(e) {
	let t = [...Yj, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = (e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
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
			let t = FA(e, n.options);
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
		_getDefaultColumnDef: BA(() => [n.options.defaultColumn], (e) => (e ??= {}, {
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
		}), VA(e, "debugColumns", "_getDefaultColumnDef")),
		_getColumnDefs: () => n.options.columns,
		getAllColumns: BA(() => [n._getColumnDefs()], (e) => {
			let t = function(e, r, i) {
				return i === void 0 && (i = 0), e.map((e) => {
					let a = UA(n, e, i, r), o = e;
					return a.columns = o.columns ? t(o.columns, a, i + 1) : [], a;
				});
			};
			return t(e);
		}, VA(e, "debugColumns", "getAllColumns")),
		getAllFlatColumns: BA(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), VA(e, "debugColumns", "getAllFlatColumns")),
		_getAllFlatColumnsById: BA(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), VA(e, "debugColumns", "getAllFlatColumnsById")),
		getAllLeafColumns: BA(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), VA(e, "debugColumns", "getAllLeafColumns")),
		getColumn: (e) => n._getAllFlatColumnsById()[e]
	};
	Object.assign(n, c);
	for (let e = 0; e < n._features.length; e++) {
		let t = n._features[e];
		t == null || t.createTable == null || t.createTable(n);
	}
	return n;
}
function Zj() {
	return (e) => BA(() => [e.options.data], (t) => {
		let n = {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, r = function(t, i, a) {
			i === void 0 && (i = 0);
			let o = [];
			for (let c = 0; c < t.length; c++) {
				let l = JA(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
				if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
					var s;
					l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
				}
			}
			return o;
		};
		return n.rows = r(t), n;
	}, VA(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function Qj() {
	return (e) => BA(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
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
	}, VA(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
// node_modules/@tanstack/vue-table/build/lib/index.mjs
Z();
function $j() {
	return !0;
}
var eM = Symbol("merge-proxy"), tM = {
	get(e, t, n) {
		return t === eM ? n : e.get(t);
	},
	has(e, t) {
		return e.has(t);
	},
	set: $j,
	deleteProperty: $j,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: $j,
			deleteProperty: $j
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function nM(e) {
	return "value" in e ? e.value : e;
}
function rM() {
	var e = [...arguments];
	return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = nM(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in nM(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(nM(e[n])));
			return [...Array.from(new Set(t))];
		}
	}, tM);
}
function iM(e) {
	return rM(e, { data: I(e.data) });
}
function aM(e) {
	let t = /* @__PURE__ */ St(e.data), n = Xj(rM({
		state: {},
		onStateChange: () => {},
		renderFallbackValue: null,
		mergeOptions(e, n) {
			return t ? {
				...e,
				...n
			} : rM(e, n);
		}
	}, t ? iM(e) : e));
	if (t) {
		let t = /* @__PURE__ */ Ct(e.data);
		R(t, () => {
			n.setState((e) => ({
				...e,
				data: t.value
			}));
		}, { immediate: !0 });
	}
	let r = /* @__PURE__ */ F(n.initialState);
	return Qn(() => {
		n.setOptions((n) => {
			let i = new Proxy({}, { get: (e, t) => r.value[t] });
			return rM(n, t ? iM(e) : e, {
				state: rM(i, e.state ?? {}),
				onStateChange: (t) => {
					t instanceof Function ? r.value = t(r.value) : r.value = t, e.onStateChange == null || e.onStateChange(t);
				}
			});
		});
	}), n;
}
Z(), Uu();
var oM = { class: "tablewrap" }, sM = { "aria-label": "评分方法对照" }, cM = ["aria-sort"], lM = ["onClick"], uM = { id: "scores" }, dM = {
	key: 0,
	class: "rate-cell"
}, fM = ["max", "value"], pM = {
	__name: "ScoreTable",
	props: { rows: {
		type: Array,
		required: !0
	} },
	setup(e) {
		let t = e, n = ju("(max-width: 760px)"), r = /* @__PURE__ */ F("coverage"), i = aM({
			get data() {
				return t.rows;
			},
			columns: [
				{
					accessorKey: "method",
					header: "评分方法",
					enableSorting: !1
				},
				{
					accessorKey: "rate",
					header: "完整回答率"
				},
				{
					accessorKey: "two",
					header: "两跳",
					enableSorting: !1
				},
				{
					accessorKey: "three",
					header: "三跳",
					enableSorting: !1
				},
				{
					accessorKey: "map",
					header: "MAP"
				},
				{
					accessorKey: "p50",
					header: "P50"
				},
				{
					accessorKey: "p95",
					header: "P95"
				}
			],
			getCoreRowModel: Zj(),
			getSortedRowModel: Qj(),
			enableMultiSort: !1
		});
		R([n, r], () => {
			let e = !n.value || r.value === "coverage", t = !n.value || r.value === "timing";
			i.setColumnVisibility({
				rate: e,
				two: e,
				three: e,
				map: t,
				p50: t,
				p95: t
			}), i.resetSorting();
		}, { immediate: !0 }), R(() => t.rows, () => i.resetSorting());
		function a(e) {
			let t = e.getValue();
			return e.column.id === "map" ? t.toFixed(4) : ["p50", "p95"].includes(e.column.id) ? t.toFixed(2) + " ms" : t;
		}
		return (e, t) => (H(), U(J, null, [I(n) ? (H(), W(I(Kb), {
			key: 0,
			type: "single",
			class: "workspace-switch",
			"aria-label": "显示指标",
			"model-value": r.value,
			"onUpdate:modelValue": t[0] ||= (e) => r.value = e || r.value
		}, {
			default: L(() => [Y(I(Jb), { value: "coverage" }, {
				default: L(() => [...t[1] ||= [K("回答完整度", -1)]]),
				_: 1
			}), Y(I(Jb), { value: "timing" }, {
				default: L(() => [...t[2] ||= [K("排序与耗时", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["model-value"])) : q("", !0), G("div", oM, [G("table", sM, [G("thead", null, [(H(!0), U(J, null, B(I(i).getHeaderGroups(), (e) => (H(), U("tr", { key: e.id }, [(H(!0), U(J, null, B(e.headers, ({ column: e }) => (H(), U("th", {
			key: e.id,
			scope: "col",
			"aria-sort": e.getIsSorted() === "asc" ? "ascending" : e.getIsSorted() === "desc" ? "descending" : void 0
		}, [e.getCanSort() ? (H(), U("button", {
			key: 0,
			type: "button",
			onClick: (t) => e.toggleSorting()
		}, [K(P(e.columnDef.header) + " ", 1), (H(), W(jr(e.getIsSorted() === "asc" ? I(Gc) : e.getIsSorted() ? I(Vc) : I(Uc)), { size: 13 }))], 8, lM)) : (H(), U(J, { key: 1 }, [K(P(e.columnDef.header), 1)], 64))], 8, cM))), 128))]))), 128))]), G("tbody", uM, [(H(!0), U(J, null, B(I(i).getRowModel().rows, (e) => (H(), U("tr", {
			key: e.id,
			class: o({ trained: e.original.arm === "trained" })
		}, [(H(!0), U(J, null, B(e.getVisibleCells(), (t) => (H(), U("td", { key: t.id }, [t.column.id === "rate" ? (H(), U("div", dM, [G("progress", {
			max: e.original.count,
			value: e.original.complete,
			"aria-label": "完整回答数"
		}, null, 8, fM), G("span", null, P((100 * e.original.complete / e.original.count).toFixed(1)) + "%　" + P(e.original.total), 1)])) : (H(), U(J, { key: 1 }, [K(P(a(t)), 1)], 64))]))), 128))], 2))), 128))])])])], 64));
	}
};
// src/Evaluation.vue
Z();
var mM = { class: "stack evaluate analysis-page" }, hM = {
	class: "panel",
	id: "overview",
	hidden: ""
}, gM = {
	id: "inspect",
	tabindex: "-1",
	hidden: ""
}, _M = { class: "workspace" }, vM = {
	__name: "Evaluation",
	setup(e) {
		let t = /* @__PURE__ */ Ct([]);
		function n(e) {
			let t = document.getElementById(e);
			t.focus({ preventScroll: !0 }), t.scrollIntoView();
		}
		let r = null;
		return za(() => {
			r = PA((e) => {
				t.value = e;
			});
		}), Ua(() => r?.()), (e, r) => (H(), U("div", mM, [
			r[7] ||= G("div", { class: "report-heading" }, [G("div", null, [
				G("h1", null, "多跳问题完整回答率"),
				G("p", {
					id: "meta",
					class: "muted",
					role: "status"
				}, "读取本地评测记录…"),
				G("button", {
					type: "button",
					id: "retry",
					hidden: ""
				}, "重试读取")
			]), G("div", { class: "row report-tools" }, [
				G("a", {
					class: "btn",
					href: "/ui/book-study.html"
				}, "教材题验收 ↗"),
				G("select", {
					id: "dataset",
					"aria-label": "内置题集"
				}, [
					G("option", { value: "bridge" }, "新题 · 关系与终点补查"),
					G("option", { value: "bridge-terminal" }, "新题 · 仅补终点"),
					G("option", { value: "bridge-replay" }, "同题复测 · 问法修复后"),
					G("option", { value: "bridge-regression" }, "旧题 · 修复后回归"),
					G("option", { value: "mixed" }, "跨来源 · 48 题"),
					G("option", { value: "mixed-lookup" }, "跨来源 · 终点补查"),
					G("option", { value: "hpo" }, "独立首测 · HPO 60 题"),
					G("option", { value: "hpo-lookup" }, "补查复测 · 同一批 60 题"),
					G("option", { value: "hpo-confirm" }, "第二批首测 · 52 题"),
					G("option", { value: "hpo-repaired" }, "拆问修复复测 · 52 题"),
					G("option", { value: "passages" }, "原心电库 · 36 题")
				]),
				G("button", {
					type: "button",
					id: "import"
				}, "打开本地报告"),
				G("input", {
					type: "file",
					hidden: "",
					id: "file",
					accept: ".json"
				}),
				G("a", {
					id: "download",
					href: "/api/evaluation/bridge",
					download: "bridge.json"
				}, "下载内置报告 ↓")
			])], -1),
			G("section", hM, [
				r[2] ||= Ri("<div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div>", 3),
				Y(pM, { rows: t.value }, null, 8, ["rows"]),
				G("button", {
					class: "jump-review",
					type: "button",
					onClick: r[0] ||= (e) => n("inspect")
				}, "逐题核对 ↓"),
				r[3] ||= G("details", null, [
					G("summary", null, "判分、耗时与数据来源"),
					G("p", { id: "scope" }),
					G("p", null, " 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 "),
					G("p", null, " 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 "),
					G("p", null, [K(" 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。"), G("a", {
						href: "https://obophenotype.github.io/human-phenotype-ontology/",
						target: "_blank",
						rel: "noopener"
					}, "查看项目说明 ↗")]),
					G("p", { id: "source" }),
					G("p", null, "这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。")
				], -1)
			]),
			G("section", gM, [r[6] ||= Ri("<div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div>", 1), G("div", _M, [
				r[4] ||= G("div", {
					class: "panel",
					id: "questions",
					tabindex: "-1"
				}, null, -1),
				r[5] ||= G("article", {
					class: "panel",
					id: "detail",
					tabindex: "-1",
					"aria-live": "polite"
				}, null, -1),
				G("button", {
					type: "button",
					class: "jump-review",
					onClick: r[1] ||= (e) => n("questions")
				}, "返回题目列表 ↑")
			])])
		]));
	}
};
Z(), jy();
var yM = ["title"], bM = {
	key: 0,
	class: "muted",
	role: "status"
}, xM = {
	__name: "GraphCenter",
	props: { center: String },
	emits: ["select"],
	setup(e, { emit: t }) {
		let n = e, r = t, i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(""), o = X(() => HO(lC.value, a.value).map((e) => e.id));
		function s(e) {
			i.value = !1, e && e !== n.center && r("select", e);
		}
		return (t, n) => (H(), U("label", null, [n[3] ||= K("中心术语 ", -1), Y(I(Ay), {
			open: i.value,
			"onUpdate:open": [n[1] ||= (e) => i.value = e, n[2] ||= (e) => a.value = ""]
		}, {
			default: L(() => [Y(I(Ky), {
				id: "origin",
				class: "workspace-trigger",
				"data-center": e.center,
				disabled: !I(lC).length
			}, {
				default: L(() => [G("span", null, P(I(mC)(e.center)) + " · " + P(e.center), 1), Y(I(el), { size: 16 })]),
				_: 1
			}, 8, ["data-center", "disabled"]), Y(I(Gy), null, {
				default: L(() => [Y(I(Wy), {
					class: "workspace-menu term-picker",
					"aria-label": "切换中心术语",
					align: "start",
					"side-offset": 5,
					"collision-padding": 12
				}, {
					default: L(() => [Y(I(Kh), {
						"model-value": e.center,
						"onUpdate:modelValue": s
					}, {
						default: L(() => [
							Y(I(Jh), {
								modelValue: a.value,
								"onUpdate:modelValue": n[0] ||= (e) => a.value = e,
								"auto-focus": "",
								"aria-label": "查找中心术语",
								placeholder: "搜索名称、别名或编号"
							}, null, 8, ["modelValue"]),
							Y(I(qh), {
								class: "term-results",
								"aria-label": "匹配术语"
							}, {
								default: L(() => [Y(I(Bg), {
									options: o.value,
									"estimate-size": 44
								}, {
									default: L(({ option: t }) => [Y(I(Qh), {
										value: t,
										class: "workspace-option"
									}, {
										default: L(() => [
											G("span", { title: I(mC)(t) }, P(I(mC)(t)), 9, yM),
											G("small", null, P(t), 1),
											t === e.center ? (H(), W(I($c), {
												key: 0,
												size: 16
											})) : q("", !0)
										]),
										_: 2
									}, 1032, ["value"])]),
									_: 1
								}, 8, ["options"])]),
								_: 1
							}),
							o.value.length ? q("", !0) : (H(), U("p", bM, "暂无匹配术语"))
						]),
						_: 1
					}, 8, ["model-value"])]),
					_: 1
				})]),
				_: 1
			})]),
			_: 1
		}, 8, ["open"])]));
	}
};
// src/Network.vue
Z();
var SM = { class: "network-view" }, CM = {
	key: 0,
	id: "catalog-warning",
	class: "panel",
	role: "alert"
}, wM = {
	key: 1,
	class: "panel atlas"
}, TM = { class: "spread atlas-tools" }, EM = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, DM = {
	key: 0,
	class: "panel"
}, OM = {
	key: 1,
	id: "exploreArea"
}, kM = { class: "atlas-grid" }, AM = { class: "map-wrap" }, jM = { class: "map-key" }, MM = { key: 0 }, NM = { class: "spread inspector-heading" }, PM = { class: "spread" }, FM = { class: "tag" }, IM = { class: "row map-nav" }, LM = ["href"], RM = ["href"], zM = ["href"], BM = ["href"], VM = { key: 0 }, HM = ["data-index"], UM = ["data-select", "onClick"], WM = ["data-select", "onClick"], GM = ["data-ref"], KM = {
	key: 1,
	class: "muted"
}, qM = { class: "map-note" }, JM = { key: 2 }, YM = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = X(() => e.route.id || (pC.value.has("QT") ? "QT" : lC.value[0]?.id)), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ F(2), i = /* @__PURE__ */ Ct(null), a = /* @__PURE__ */ Ct(null), s = /* @__PURE__ */ F(""), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(), u = X(() => i.value?.source === "sqlite"), d = X(() => "/ui/books.html?" + new URLSearchParams({ q: a.value?.n.name || "" }));
		function f() {
			c.value?.focus({ preventScroll: !0 }), c.value?.scrollIntoView({ block: "center" });
		}
		let p = 0, m = null;
		function h(e) {
			location.hash = "network/" + e;
		}
		function g(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(WT(e)) - [...n].indexOf(WT(t)));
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
		async function _(e) {
			let o = ++p;
			r.value = e, i.value = null, s.value = "", a.value = null;
			try {
				let r = await $("/api/explore/" + encodeURIComponent(t.value) + "?depth=" + e);
				if (o !== p) return;
				i.value = r, await Ln(), o === p && c.value && (KT(c.value, r, n, g), m?.(), m = l.value ? BT(l.value, 2.2) : null);
			} catch (e) {
				p === o && (s.value = e.message);
			}
		}
		function v() {
			UC({ force: !0 }).catch(() => {});
		}
		return za(() => {
			UC().catch(() => {}), t.value && _(n.size > 2 ? 3 : 2);
		}), R(t, (e) => {
			e && _(n.size > 2 ? 3 : 2);
		}), Ua(() => {
			p++, m?.();
		}), (e, p) => (H(), U("div", SM, [
			p[9] ||= G("div", { class: "heading" }, [G("h1", null, "心电知识图谱"), G("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1),
			I(uC) ? (H(), U("p", CM, [K(" 术语目录加载失败：" + P(I(uC)) + " ", 1), G("button", {
				type: "button",
				onClick: v
			}, "重试加载目录")])) : q("", !0),
			t.value ? (H(), U("section", wM, [G("div", TM, [
				Y(xM, {
					center: t.value,
					onSelect: h
				}, null, 8, ["center"]),
				Y(I(Kb), {
					class: "levels workspace-switch",
					"aria-label": "展开层数",
					type: "single",
					orientation: "horizontal",
					"model-value": r.value,
					"onUpdate:modelValue": p[0] ||= (e) => _(e ?? r.value)
				}, {
					default: L(() => [(H(), U(J, null, B([
						1,
						2,
						3
					], (e) => Y(I(Jb), {
						key: e,
						value: e,
						"data-depth": e
					}, {
						default: L(() => [K(P(e) + " 层 ", 1)]),
						_: 2
					}, 1032, ["value", "data-depth"])), 64))]),
					_: 1
				}, 8, ["model-value"]),
				G("span", EM, P(i.value ? (u.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : s.value ? "读取失败" : "正在查询…"), 1)
			]), s.value ? (H(), U("p", DM, [K(P(s.value) + " ", 1), G("button", {
				id: "reloadMap",
				onClick: p[1] ||= (e) => _(r.value)
			}, "重试")])) : i.value ? (H(), U("div", OM, [G("div", kM, [G("div", AM, [
				(H(), U("svg", {
					ref_key: "svg",
					ref: c,
					id: "atlasSVG",
					tabindex: "-1",
					"aria-label": "术语关系图"
				}, null, 512)),
				G("div", jM, [
					p[2] ||= G("span", null, "中心", -1),
					p[3] ||= G("span", null, "直接关联", -1),
					p[4] ||= G("span", null, "间接关联", -1),
					I(n).size ? (H(), U("span", MM, "引用路径")) : q("", !0)
				]),
				p[5] ||= G("div", { class: "zoom" }, [
					G("button", {
						id: "zoomOut",
						"aria-label": "缩小"
					}, "−"),
					G("button", { id: "fitMap" }, "复位"),
					G("button", {
						id: "zoomIn",
						"aria-label": "放大"
					}, "＋")
				], -1)
			]), G("aside", {
				id: "inspector",
				ref_key: "pane",
				ref: l,
				"aria-live": "polite"
			}, [a.value ? (H(), U(J, { key: 0 }, [
				G("div", NM, [p[7] ||= K(" 当前节点 ", -1), G("button", {
					class: "plain back-map",
					onClick: f
				}, [Y(I(Gc), { size: 15 }), p[6] ||= K("回到图谱", -1)])]),
				G("div", PM, [G("h2", null, P(a.value.n.name), 1), G("span", FM, P(a.value.n.kind), 1)]),
				G("div", IM, [
					G("a", {
						href: d.value,
						class: "read-term"
					}, [Y(I(qc), { size: 15 }), p[8] ||= K("查教材", -1)], 8, LM),
					G("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, RM),
					G("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, zM),
					a.value.n.id === t.value ? q("", !0) : (H(), U("a", {
						key: 0,
						href: "#network/" + a.value.n.id
					}, "设为中心 →", 8, BM))
				]),
				(H(!0), U(J, null, B(a.value.groups, (e) => (H(), U("section", {
					key: a.value.n.id + e.path,
					class: o({ "route-proof": e.path })
				}, [
					G("h3", null, P(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
					e.path && I(n).size !== e.list.length ? (H(), U("small", VM, "当前层数或版本未覆盖全部引用，请重新核对。")) : q("", !0),
					(H(!0), U(J, null, B(e.list, (e) => (H(), U("div", {
						key: I(WT)(e),
						"data-index": [...I(n)].indexOf(I(WT)(e)) + 1,
						class: o(["fact", { picked: e === a.value.focus }])
					}, [G("div", null, [
						G("button", {
							class: "textbtn",
							"data-select": e.from,
							onClick: (t) => a.value.select(e.from)
						}, P(I(mC)(e.from)), 9, UM),
						G("span", null, P(e.predicate) + " → ", 1),
						G("button", {
							class: "textbtn",
							"data-select": e.to,
							onClick: (t) => a.value.select(e.to)
						}, P(I(mC)(e.to)), 9, WM)
					]), G("button", {
						class: "ref",
						"data-ref": e.support
					}, " 关系依据 · 第 " + P(e.support.split(".").pop()) + " 段 ↗ ", 9, GM)], 10, HM))), 128)),
					!e.path && !e.list.length ? (H(), U("p", KM, "还没有已发布的关系。")) : q("", !0)
				], 2))), 128))
			], 64)) : q("", !0)], 512)]), G("div", qM, " 拖动节点可调整布局，拖动空白处可平移。" + P(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + P(u.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : q("", !0)])) : (H(), U("p", JM, "暂无已发布的术语。"))
		]));
	}
}, XM = {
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
}, ZM = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, QM = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, $M = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function eN(e) {
	return XM[e] || `未识别原因（${e || "unknown"}）`;
}
function tN(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function nN(e) {
	return e === "withdrawn" || e === "superseded";
}
function rN(e) {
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
function iN(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: tN(t).map((e) => ({
			code: e,
			label: eN(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: eN(t)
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
async function aN(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await iC(() => t(e, n), {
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
async function oN(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function sN(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = iN(t);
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
Z();
var cN = ["open"], lN = { class: "form-grid" }, uN = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], dN = { id: "entityKeys" }, fN = ["value"], pN = { class: "form-grid" }, mN = ["data-key", "onUpdate:modelValue"], hN = ["onUpdate:modelValue"], gN = ["onClick"], _N = { class: "form-grid" }, vN = ["onUpdate:modelValue"], yN = ["onUpdate:modelValue"], bN = ["value"], xN = ["data-key", "onUpdate:modelValue"], SN = { class: "form-grid" }, CN = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], wN = ["onClick"], TN = ["onClick"], EN = ["onClick"], DN = {
	class: "edit-error",
	role: "status"
}, ON = {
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
		return (t, n) => (H(), U("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= G("summary", null, "编辑资料并另存草稿", -1),
			G("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + P(i.value ? "表单" : " JSON"), 1),
			qn(G("div", {
				class: "fields",
				onInput: v
			}, [
				G("div", lN, [(H(), U(J, null, B(c, (t, n) => G("label", { key: n }, [K(P(t), 1), qn(G("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, uN), [[yc, p.value[n]]])])), 64))]),
				n[6] ||= G("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				G("datalist", dN, [(H(!0), U(J, null, B(p.value.entities, (e, t) => (H(), U("option", {
					value: e.id,
					key: t
				}, P(e.name), 9, fN))), 128))]),
				(H(!0), U(J, null, B(p.value.entities, (e, t) => (H(), U("fieldset", {
					class: "entity",
					key: t
				}, [
					G("legend", null, "实体 " + P(t + 1), 1),
					G("div", pN, [(H(), U(J, null, B(l, (t, n) => G("label", { key: n }, [K(P(t), 1), qn(G("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, mN), [[hc, e[n]]])])), 64)), G("label", null, [n[3] ||= K("别名（每行一个，可选）", -1), qn(G("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, hN), [[hc, e.aliases]])])]),
					G("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, gN)
				]))), 128)),
				G("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(H(!0), U(J, null, B(p.value.passages, (e, t) => (H(), U("fieldset", {
					class: "passage",
					key: t
				}, [
					G("legend", null, "证据段落 " + P(t + 1), 1),
					G("div", _N, [G("label", null, [n[4] ||= K("章节或页码", -1), qn(G("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, vN), [[hc, e.section]])]), G("label", null, [n[5] ||= K("段落类型", -1), qn(G("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(H(), U(J, null, B(s, (e, t) => G("option", {
						key: t,
						value: t
					}, P(e), 9, bN)), 64))], 40, yN), [[vc, e.kind]])])]),
					(H(), U(J, null, B(u, (t, n) => G("label", { key: n }, [K(P(t), 1), qn(G("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, xN), [[hc, e[n]]])])), 64)),
					(H(!0), U(J, null, B(e.relations, (t, n) => (H(), U("fieldset", {
						class: "relation",
						key: n
					}, [
						G("legend", null, "关系 " + P(n + 1), 1),
						G("div", SN, [(H(), U(J, null, B(d, (e, n) => G("label", { key: n }, [K(P(e), 1), qn(G("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, CN), [[hc, t[n]]])])), 64))]),
						G("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, wN)
					]))), 128)),
					G("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, TN),
					G("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, EN)
				]))), 128)),
				G("button", {
					"data-add": "passage",
					onClick: n[1] ||= (e) => _(p.value.passages, null, {
						kind: "definition",
						entities: "",
						terms: "",
						relations: []
					})
				}, " ＋ 添加段落 ")
			], 544), [[Zs, !i.value]]),
			qn(G("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Zs, i.value], [hc, a.value]]),
			G("p", DN, P(o.value), 1),
			G("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, cN));
	}
};
// src/BatchOutcome.vue
Z();
var kN = { class: "batch-outcome" }, AN = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, jN = { "data-batch-count": "created" }, MN = { "data-batch-count": "rejected" }, NN = { "data-batch-count": "skipped" }, PN = {
	key: 0,
	class: "muted"
}, FN = {
	key: 1,
	class: "batch-section"
}, IN = { class: "batch-items" }, LN = { key: 0 }, RN = { key: 1 }, zN = ["title"], BN = {
	key: 2,
	class: "batch-section"
}, VN = { class: "batch-items" }, HN = {
	key: 0,
	class: "reason"
}, UN = {
	key: 3,
	class: "batch-section"
}, WN = { class: "batch-items" }, GN = { class: "reason" }, KN = /*#__PURE__*/ WC({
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
		let t = e, n = X(() => iN(t.result || {}));
		return (t, r) => (H(), U("div", kN, [
			G("div", AN, [
				G("span", null, [G("b", jN, P(n.value.createdCount), 1), K(" " + P(e.createdLabel), 1)]),
				G("span", null, [G("b", MN, P(n.value.rejectedCount), 1), r[0] ||= K(" 已拒绝", -1)]),
				G("span", null, [G("b", NN, P(n.value.skippedCount), 1), r[1] ||= K(" 已跳过", -1)])
			]),
			n.value.total ? q("", !0) : (H(), U("p", PN, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (H(), U("div", FN, [r[2] ||= G("h4", null, "已创建", -1), G("ul", IN, [(H(!0), U(J, null, B(n.value.ids, (t) => (H(), U("li", { key: t }, [e.createdMeta[t] ? (H(), U("span", LN, [K(P(e.createdMeta[t].source) + " ", 1), G("small", null, "v" + P(e.createdMeta[t].version), 1)])) : (H(), U("span", RN, "修订")), G("code", {
				class: "digest",
				title: t
			}, P(t), 9, zN)]))), 128))])])) : q("", !0),
			n.value.rejectedCount ? (H(), U("div", BN, [r[3] ||= G("h4", null, "已拒绝", -1), G("ul", VN, [(H(!0), U(J, null, B(n.value.rejected, (e) => (H(), U("li", { key: e.source }, [
				G("b", null, P(e.source), 1),
				(H(!0), U(J, null, B(e.reasons, (e) => (H(), U("span", {
					key: e.code,
					class: "reason"
				}, [K(P(e.label) + " ", 1), G("code", null, P(e.code), 1)]))), 128)),
				e.reasons.length ? q("", !0) : (H(), U("span", HN, "未提供原因"))
			]))), 128))])])) : q("", !0),
			n.value.skippedCount ? (H(), U("div", UN, [r[4] ||= G("h4", null, "已跳过", -1), G("ul", WN, [(H(!0), U(J, null, B(n.value.skipped, (e) => (H(), U("li", { key: e.source }, [G("b", null, P(e.source), 1), G("span", GN, [K(P(e.label) + " ", 1), G("code", null, P(e.reason), 1)])]))), 128))])])) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]);
// src/AdminJobs.vue
Z();
var qN = { class: "row job-controls" }, JN = ["disabled"], YN = ["disabled"], XN = ["disabled"], ZN = ["disabled"], QN = ["disabled"], $N = ["disabled"], eP = ["disabled"], tP = {
	key: 0,
	class: "warn"
}, nP = {
	key: 1,
	role: "alert",
	class: "warn"
}, rP = {
	key: 2,
	role: "alert",
	class: "line"
}, iP = {
	key: 3,
	class: "muted"
}, aP = {
	key: 4,
	id: "jobs-loaded"
}, oP = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, sP = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, cP = ["data-job-id"], lP = { class: "spread" }, uP = { class: "row" }, dP = { class: "tag" }, fP = {
	key: 0,
	class: "warn"
}, pP = { key: 0 }, mP = {
	key: 0,
	class: "warn"
}, hP = {
	key: 2,
	class: "muted"
}, gP = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, _P = ["disabled"], vP = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, yP = {
	key: 7,
	class: "muted"
}, bP = /*#__PURE__*/ WC({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { expose: t, emit: n }) {
		let r = n, i = sC(), a = i.channel(), o = i.channel(), s = i.channel(), c = null, l = null, u = 0, d = 0, f = /* @__PURE__ */ F([]), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F(""), _ = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(!1), b = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F(0), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(), w = /* @__PURE__ */ F({}), T = /* @__PURE__ */ F([]), E = /* @__PURE__ */ F(!1), D = (e) => e.state === "queued" || e.state === "running", O = X(() => f.value.filter(D).length);
		t({ activeCount: O });
		let ee = X(() => f.value.map((e) => ({
			...e,
			summary: sN(e)
		})));
		function k() {
			c && clearTimeout(c), c = null;
		}
		function A(e = 2e3) {
			i.disposed || v.value || (k(), c = i.timeout(() => {
				c = null, re();
			}, e));
		}
		function j() {
			v.value = !0, k(), a.cancel(), m.value = !1, h.value = !1;
		}
		function M() {
			v.value = !1, re();
		}
		async function te(e) {
			let t = e.filter((e) => !w.value[e]);
			if (!t.length) {
				T.value = [];
				return;
			}
			let n = s.start();
			E.value = !0;
			try {
				let { meta: e, failed: r } = await aN(t, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
				if (!n.current()) return;
				w.value = {
					...w.value,
					...e
				}, T.value = r;
			} finally {
				n.current() && (E.value = !1), n.end();
			}
		}
		async function N(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !w.value[e]);
			t.length ? await te(t) : T.value = [];
		}
		function ne() {
			!E.value && T.value.length && te([...T.value]);
		}
		async function re(e = !1) {
			e || k();
			let t = a.start();
			p.value ? h.value = !0 : m.value = !0;
			try {
				let n = await iC(() => $("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(f.value.map((e) => [e.id, e.state]));
				f.value = n, p.value = !0, g.value = "", _.value = "", d = 0, n.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && r("changed"), n.some(D) && !v.value ? A(2e3) : k(), N(n);
			} catch (e) {
				if (ZS(e) || !t.current()) return;
				p.value ? (d += 1, _.value = e.message, f.value.some(D) && A(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : rC(d, e, {
					base: 2e3,
					max: 8e3
				}))) : g.value = e.status === 404 ? "当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。" : e.message;
			} finally {
				t.current() && (m.value = !1, h.value = !1), t.end();
			}
		}
		function ie(e) {
			u = Date.now() + e, x.value = Math.max(1, Math.ceil(e / 1e3)), l && clearInterval(l), l = setInterval(() => {
				x.value = Math.max(0, Math.ceil((u - Date.now()) / 1e3)), x.value || (clearInterval(l), l = null);
			}, 250);
		}
		async function ae(e) {
			if (y.value) return;
			if (x.value > 0) {
				b.value = `维护队列已满，约 ${x.value} 秒后再试。`;
				return;
			}
			b.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = rN(S.value);
			} catch (e) {
				b.value = e.message;
				return;
			}
			y.value = !0;
			let n = o.start();
			try {
				let r = await $("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				a.cancel(), m.value = h.value = !1, f.value = [r, ...f.value.filter((e) => e.id !== r.id)], p.value = !0, g.value = "", _.value = "", v.value = !1, d = 0, e === "import" && (S.value = "", C.value && (C.value.value = "")), hC(e === "import" ? "已提交导入任务" : "已提交维护任务"), A(600);
			} catch (e) {
				if (ZS(e) || !n.current()) return;
				e.status === 404 ? b.value = "当前后端暂不支持后台任务接口。" : b.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && ie(e.retryAfterMs);
			} finally {
				y.value = !1, n.end();
			}
		}
		async function oe(e) {
			try {
				let t = await oN(e);
				if (t == null) return;
				S.value = t, b.value = "";
			} catch {
				b.value = "无法读取这个 JSON 文件。";
			}
		}
		return za(() => re(!0)), Ua(() => {
			l && clearInterval(l), k(), i.dispose();
		}), (e, t) => (H(), W(I(Lp), {
			class: "panel maintenance",
			id: "admin-jobs",
			"default-open": "",
			"unmount-on-hide": !1
		}, {
			default: L(() => [Y(I(zp), { class: "job-toggle" }, {
				default: L(() => [K(" 后台任务与维护反馈 · " + P(O.value) + " 项进行中 ", 1), Y(I(el), { size: 18 })]),
				_: 1
			}), Y(I(Rp), null, {
				default: L(() => [
					t[8] ||= G("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
					G("div", qN, [
						G("input", {
							ref_key: "fileInput",
							ref: C,
							id: "job-import-file",
							type: "file",
							accept: ".json,application/json",
							"aria-label": "草稿 JSON 文件",
							disabled: y.value || x.value > 0,
							onChange: oe
						}, null, 40, JN),
						G("button", {
							type: "button",
							"data-action": "job-import",
							disabled: y.value || x.value > 0,
							onClick: t[0] ||= (e) => ae("import")
						}, " 提交导入任务 ", 8, YN),
						G("button", {
							type: "button",
							"data-action": "job-vectors",
							disabled: y.value || x.value > 0,
							onClick: t[1] ||= (e) => ae("vectors")
						}, " 构建向量 ", 8, XN),
						G("button", {
							type: "button",
							"data-action": "job-graph",
							disabled: y.value || x.value > 0,
							onClick: t[2] ||= (e) => ae("graph")
						}, " 同步图谱任务 ", 8, ZN),
						G("button", {
							type: "button",
							onClick: M,
							disabled: h.value
						}, "刷新任务", 8, QN),
						v.value ? (H(), U("button", {
							key: 1,
							type: "button",
							onClick: M
						}, "继续刷新")) : (H(), U("button", {
							key: 0,
							type: "button",
							onClick: j,
							disabled: !O.value && !h.value
						}, "暂停自动刷新", 8, $N))
					]),
					qn(G("textarea", {
						id: "job-import-json",
						"onUpdate:modelValue": t[3] ||= (e) => S.value = e,
						rows: "3",
						"aria-label": "草稿批次 JSON",
						placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
						disabled: y.value
					}, null, 8, eP), [[hc, S.value]]),
					x.value ? (H(), U("p", tP, "维护队列已满，约 " + P(x.value) + " 秒后可重试。", 1)) : q("", !0),
					b.value ? (H(), U("p", nP, P(b.value), 1)) : q("", !0),
					g.value ? (H(), U("div", rP, [G("p", null, P(g.value), 1), G("button", {
						type: "button",
						onClick: t[4] ||= (e) => re(!0)
					}, "重试")])) : q("", !0),
					!p.value && !g.value && m.value ? (H(), U("p", iP, "正在读取后台任务…")) : q("", !0),
					p.value ? (H(), U("div", aP, [f.value.length ? (H(), U("div", sP, [(H(!0), U(J, null, B(ee.value, (e) => (H(), U("article", {
						key: e.id,
						class: "job-row",
						"data-job-id": e.id
					}, [G("div", lP, [G("div", uP, [G("span", dP, P(I(ZM)[e.state] || e.state), 1), G("b", null, P(I(QM)[e.kind] || e.kind), 1)]), G("small", null, P(new Date(e.created).toLocaleString()) + " · " + P(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (H(), U("p", fP, [K(" 失败：" + P(I($M)[e.error] || e.error || "未知错误"), 1), e.error ? (H(), U("code", pP, P(e.error), 1)) : q("", !0)])) : e.summary?.import ? (H(), U(J, { key: 1 }, [e.summary.empty ? (H(), U("p", mP, P(e.summary.text), 1)) : q("", !0), Y(KN, {
						result: e.result,
						"created-meta": w.value,
						"created-label": "已创建草稿"
					}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (H(), U("p", hP, P(e.summary.text), 1)) : q("", !0)], 8, cP))), 128))])) : (H(), U("p", oP, "暂无后台任务。"))])) : q("", !0),
					T.value.length ? (H(), U("p", gP, [K(" 有 " + P(T.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), G("button", {
						type: "button",
						"data-action": "retry-jobs-meta",
						disabled: E.value,
						onClick: ne
					}, P(E.value ? "正在重试…" : "重试读取来源信息"), 9, _P)])) : q("", !0),
					_.value && p.value ? (H(), U("div", vP, [
						t[5] ||= G("b", null, "任务刷新中断：", -1),
						K(P(_.value), 1),
						t[6] ||= G("br", null, null, -1),
						t[7] ||= G("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
						G("button", {
							type: "button",
							onClick: M
						}, "立即刷新")
					])) : q("", !0),
					v.value ? (H(), U("p", yP, "已暂停自动刷新，后台任务仍在运行。")) : q("", !0)
				]),
				_: 1
			})]),
			_: 1
		}));
	}
}, [["__scopeId", "data-v-d307c422"]]);
// src/AdminSourceApproval.vue
Z();
var xP = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, SP = { class: "spread" }, CP = ["disabled"], wP = {
	key: 0,
	class: "muted"
}, TP = {
	key: 1,
	role: "alert",
	class: "line"
}, EP = { class: "contract-top" }, DP = {
	id: "contract-list",
	class: "list contract-list"
}, OP = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], kP = { class: "tag" }, AP = { key: 0 }, jP = {
	key: 0,
	id: "contract-active"
}, MP = { class: "spread" }, NP = { class: "muted" }, PP = { class: "tag" }, FP = { key: 0 }, IP = {
	key: 0,
	role: "alert",
	class: "warn"
}, LP = {
	key: 1,
	class: "muted"
}, RP = { key: 2 }, zP = {
	id: "contract-review-log",
	class: "review-log"
}, BP = { class: "tag" }, VP = {
	key: 3,
	class: "muted"
}, HP = { id: "contract-review" }, UP = { class: "row" }, WP = ["disabled"], GP = ["disabled"], KP = {
	key: 1,
	class: "muted"
}, qP = { class: "spread" }, JP = { key: 0 }, YP = {
	key: 1,
	class: "tag"
}, XP = {
	key: 2,
	class: "tag"
}, ZP = { class: "muted" }, QP = { id: "contract-digest" }, $P = {
	key: 0,
	class: "muted"
}, eF = { class: "contract-fields" }, tF = { for: "contract-source-type" }, nF = ["disabled"], rF = { for: "contract-edition" }, iF = ["disabled"], aF = { for: "contract-responsible" }, oF = ["disabled"], sF = { class: "check-label" }, cF = ["disabled"], lF = { for: "contract-license" }, uF = ["disabled"], dF = ["for"], fF = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], pF = ["for"], mF = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], hF = ["for"], gF = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], _F = {
	key: 0,
	class: "muted"
}, vF = { class: "row" }, yF = ["disabled"], bF = ["disabled"], xF = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, SF = { key: 0 }, CF = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, wF = {
	key: 1,
	class: "muted"
}, TF = { id: "contract-batch-import" }, EF = ["disabled"], DF = ["disabled"], OF = { class: "row" }, kF = ["disabled"], AF = {
	key: 0,
	role: "alert",
	class: "warn"
}, jF = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, MF = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, NF = ["disabled"], PF = /*#__PURE__*/ WC({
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
		let n = e, r = t, i = sC();
		Ua(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ F([]), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F(null), _ = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(""), y = /* @__PURE__ */ F(null), b = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(""), T = /* @__PURE__ */ F(null), E = /* @__PURE__ */ F({}), D = /* @__PURE__ */ F([]), O = /* @__PURE__ */ F(!1), ee = "", k = X(() => l.value.find((e) => e.digest === n.digest)), A = X(() => l.value.find((e) => e.digest === v.value) || k.value);
		function j(e) {
			return (e?.passages || []).map((e, t) => ({
				passage: t + 1,
				chapter: e.section || "",
				page: "",
				locator: ""
			}));
		}
		function M() {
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
			y.value = null, h.value = "", b.value = "", ee = "";
		}
		R([() => n.digest, () => k.value?.digest], () => {
			s.cancel(), v.value = "", M();
		}, { immediate: !0 }), R(x, () => {
			ee && JSON.stringify(ne()) !== ee && (y.value = null);
		}, { deep: !0 });
		async function te(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await iC(() => $("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (ZS(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function N(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await $("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!ZS(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		R(A, (e) => {
			e ? N(e) : g.value = null;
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
				return await $(t, n, void 0, { signal: r.signal });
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
				y.value = n, ee = t, hC(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				ZS(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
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
				v.value = r.digest, hC("来源契约已登记，等待审核"), await te();
			} catch (e) {
				ZS(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function oe(e) {
			let t = A.value;
			if (m.value || !t) return;
			let n = t.source, r = t.digest;
			m.value = !0, h.value = "";
			try {
				if (await re("review", "/api/admin/source-contracts/" + encodeURIComponent(n) + "/" + encodeURIComponent(r) + "/review", {
					decision: e,
					note: b.value
				}), A.value?.source !== n || A.value?.digest !== r) return;
				hC(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await te();
			} catch (e) {
				ZS(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function se(e) {
			try {
				let t = await oN(e);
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
			let { meta: n, failed: r } = await aN(e, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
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
				let n = await $("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await ce(n.created, t.signal), !t.current()))) return;
				hC("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!ZS(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return za(() => te(!0)), (e, t) => (H(), U("section", xP, [G("div", SP, [t[13] ||= G("div", null, [G("h3", { id: "source-approval-title" }, "来源审批与批次导入"), G("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), G("button", {
			type: "button",
			onClick: t[0] ||= (e) => te(!0),
			disabled: d.value
		}, "刷新契约", 8, CP)]), d.value && !u.value ? (H(), U("p", wP, "正在读取来源契约…")) : f.value ? (H(), U("div", TP, [G("p", null, P(f.value), 1), G("button", {
			type: "button",
			onClick: t[1] ||= (e) => te(!0)
		}, "重试")])) : (H(), U(J, { key: 2 }, [
			G("div", EP, [G("div", null, [t[15] ||= G("h4", null, "契约列表", -1), G("div", DP, [(H(!0), U(J, null, B(l.value, (e) => (H(), U("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": A.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [G("span", null, [
				G("b", null, P(e.source), 1),
				t[14] ||= K(),
				G("small", null, P(e.digest.slice(0, 12)) + "…", 1)
			]), G("span", kP, P(I(DC)[e.review_status] || e.review_status), 1)], 8, OP))), 128)), l.value.length ? q("", !0) : (H(), U("small", AP, "暂无来源契约"))])]), G("div", null, [A.value ? (H(), U("div", jP, [
				G("div", MP, [G("h4", null, P(A.value.source) + " · " + P(A.value.digest.slice(0, 12)) + "…", 1), v.value ? (H(), U("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : q("", !0)]),
				G("p", NP, [
					t[16] ||= K(" 审核状态：", -1),
					G("span", PP, P(I(DC)[A.value.review_status] || A.value.review_status), 1),
					A.value.reviewer ? (H(), U("span", FP, " · 审核人 " + P(A.value.reviewer), 1)) : q("", !0)
				]),
				_.value ? (H(), U("p", IP, P(_.value), 1)) : q("", !0),
				g.value?.declaration ? (H(), U("p", LP, [
					K(" 授权范围：" + P(g.value.declaration.license_scope), 1),
					t[17] ||= G("br", null, null, -1),
					K("版次：" + P(g.value.declaration.edition) + " · 责任人：" + P(g.value.declaration.responsible), 1)
				])) : q("", !0),
				g.value?.review_log?.length ? (H(), U("div", RP, [t[18] ||= G("h5", null, "审批记录", -1), G("ul", zP, [(H(!0), U(J, null, B(g.value.review_log, (e) => (H(), U("li", { key: e.id }, [
					G("span", BP, P(I(DC)[e.decision] || e.decision), 1),
					G("small", null, P(e.reviewer) + " · " + P(e.at), 1),
					G("p", null, P(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (H(), U("p", VP, "暂无审批记录")) : q("", !0),
				G("div", HP, [qn(G("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[hc, b.value]]), G("div", UP, [G("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => oe("approved")
				}, " 审核通过 ", 8, WP), G("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => oe("rejected")
				}, " 退回契约 ", 8, GP)])])
			])) : (H(), U("p", KP, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= G("hr", null, null, -1),
			n.article?.source ? (H(), U(J, { key: 0 }, [
				G("div", qP, [G("h4", null, [
					K(" 当前修订 · " + P(n.article.source) + " ", 1),
					n.version ? (H(), U("small", JP, "v" + P(n.version), 1)) : q("", !0),
					k.value ? (H(), U("span", YP, P(I(DC)[k.value.review_status] || k.value.review_status), 1)) : (H(), U("span", XP, "未登记契约"))
				]), G("span", ZP, [t[19] ||= K("摘要 ", -1), G("code", QP, P(n.digest || "（保存后生成）"), 1)])]),
				k.value ? (H(), U("p", $P, [t[20] ||= K(" 这一内容摘要已有契约。 ", -1), G("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = k.value.digest
				}, "查看或审核")])) : q("", !0),
				G("form", {
					id: "contract-form",
					onSubmit: Sc(ie, ["prevent"])
				}, [
					G("div", eF, [
						G("label", tF, [t[22] ||= K(" 来源类型 ", -1), qn(G("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [Ri("<option value=\"textbook\" data-v-73d51b19>教材</option><option value=\"professional_society\" data-v-73d51b19>专业学会</option><option value=\"hospital_teaching\" data-v-73d51b19>医院教学</option><option value=\"guideline\" data-v-73d51b19>指南</option><option value=\"other\" data-v-73d51b19>其他</option>", 5)]], 8, nF), [[vc, x.value.source_type]])]),
						G("label", rF, [t[23] ||= K(" 版次 ", -1), qn(G("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, iF), [[hc, x.value.edition]])]),
						G("label", aF, [t[24] ||= K(" 来源责任人 ", -1), qn(G("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, oF), [[hc, x.value.responsible]])]),
						G("label", sF, [qn(G("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, cF), [[gc, x.value.publication_allowed]]), t[25] ||= K(" 允许公开发布 ", -1)])
					]),
					G("label", lF, [t[26] ||= K(" 授权范围 ", -1), qn(G("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, uF), [[hc, x.value.license_scope]])]),
					G("fieldset", null, [
						t[27] ||= G("legend", null, "逐段出处", -1),
						t[28] ||= G("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(H(!0), U(J, null, B(x.value.locations, (e, t) => (H(), U("div", {
							key: t,
							class: "contract-location"
						}, [
							G("b", null, "第 " + P(t + 1) + " 段", 1),
							G("label", { for: "contract-chapter-" + t }, [K(" 第 " + P(t + 1) + " 段章节 ", 1), qn(G("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, fF), [[hc, e.chapter]])], 8, dF),
							G("label", { for: "contract-page-" + t }, [K(" 第 " + P(t + 1) + " 段页码 ", 1), qn(G("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, mF), [[hc, e.page]])], 8, pF),
							G("label", { for: "contract-locator-" + t }, [K(" 第 " + P(t + 1) + " 段原文定位 ", 1), qn(G("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, gF), [[hc, e.locator]])], 8, hF)
						]))), 128)),
						x.value.locations.length ? q("", !0) : (H(), U("p", _F, "该修订没有段落，无法登记逐段出处。"))
					]),
					G("div", vF, [G("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, yF), G("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: ae
					}, " 登记来源契约 ", 8, bF)])
				], 32),
				y.value ? (H(), U("div", xF, [y.value.ready ? (H(), U("p", SF, [...t[29] ||= [G("b", null, "预检通过。", -1), K("可以登记来源契约；登记后仍需审核。", -1)]])) : (H(), U(J, { key: 1 }, [G("p", null, [G("b", null, "预检未通过（" + P(y.value.reasons.length) + " 项）", 1)]), G("ul", null, [(H(!0), U(J, null, B(y.value.reasons, (e) => (H(), U("li", { key: e }, [K(P(I(eN)(e)) + " ", 1), G("code", null, P(e), 1)]))), 128))])], 64))])) : q("", !0),
				h.value ? (H(), U("p", CF, P(h.value), 1)) : q("", !0)
			], 64)) : (H(), U("p", wF, "先从来源目录选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= G("hr", null, null, -1),
			G("section", TF, [
				t[30] ||= G("h4", null, "来源契约批次导入", -1),
				t[31] ||= G("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				G("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: se
				}, null, 40, EF),
				qn(G("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, DF), [[hc, S.value]]),
				G("div", OF, [G("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: ue
				}, P(C.value ? "正在导入…" : "导入来源契约批次"), 9, kF)]),
				w.value ? (H(), U("p", AF, P(w.value), 1)) : q("", !0),
				T.value ? (H(), U("div", jF, [Y(KN, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (H(), U("p", MF, [K(" 有 " + P(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), G("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: O.value,
					onClick: le
				}, P(O.value ? "正在重试…" : "重试读取来源信息"), 9, NF)])) : q("", !0)])) : q("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-73d51b19"]]);
// src/Admin.vue
Z();
var FF = { class: "admin-view management" }, IF = { class: "admin-heading" }, LF = { class: "row admin-actions" }, RF = ["disabled"], zF = ["disabled"], BF = ["aria-label"], VF = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, HF = ["disabled"], UF = { class: "admin-grid" }, WF = {
	class: "stack",
	id: "source-index",
	tabindex: "-1",
	"aria-label": "来源目录"
}, GF = { class: "panel" }, KF = { key: 0 }, qF = { class: "list" }, JF = [
	"data-open",
	"aria-current",
	"onClick"
], YF = { class: "tag" }, XF = { key: 0 }, ZF = {
	key: 0,
	role: "alert"
}, QF = ["disabled"], $F = {
	key: 2,
	role: "status"
}, eI = { class: "panel" }, tI = {
	id: "published-list",
	class: "list"
}, nI = [
	"data-open",
	"aria-current",
	"onClick"
], rI = { key: 0 }, iI = { key: 0 }, aI = {
	class: "panel",
	id: "archive"
}, oI = { class: "list" }, sI = [
	"data-open",
	"aria-current",
	"onClick"
], cI = { key: 0 }, lI = { class: "stack" }, uI = {
	class: "panel",
	id: "editor",
	tabindex: "-1"
}, dI = {
	key: 0,
	class: "loading"
}, fI = { class: "spread" }, pI = { class: "tag" }, mI = { class: "row" }, hI = ["data-open", "onClick"], gI = { class: "twocol line" }, _I = { class: "muted" }, vI = { key: 1 }, yI = {
	key: 0,
	class: "muted"
}, bI = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, xI = {
	key: 2,
	class: "muted"
}, SI = {
	key: 3,
	class: "muted"
}, CI = { class: "row" }, wI = ["disabled"], TI = ["disabled"], EI = { key: 5 }, DI = { class: "tag" }, OI = ["disabled"], kI = ["disabled"], AI = ["disabled"], jI = {
	key: 9,
	class: "muted"
}, MI = {
	class: "panel",
	id: "admin-log",
	tabindex: "-1"
}, NI = { class: "list" }, PI = ["data-open", "onClick"], FI = { key: 1 }, II = {
	key: 1,
	class: "panel line",
	role: "alert"
}, LI = ["disabled"], RI = {
	key: 2,
	class: "loading"
}, zI = 200, BI = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ F(null), n = [
			["source-index", "来源"],
			["editor", "编辑"],
			["source-approval", "审批"],
			["admin-jobs", "任务"],
			["admin-log", "记录"]
		];
		function r(e) {
			let t = document.getElementById(e);
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({ block: "start" });
		}
		let i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(""), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(""), l = /* @__PURE__ */ Ct(null), u = /* @__PURE__ */ Ct(null), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(!0), p = /* @__PURE__ */ F(""), m = sC(), h = m.channel(), g = m.channel(), _ = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(""), y = /* @__PURE__ */ F(!1);
		async function b(e, t = 0) {
			let { data: n, headers: r } = await $(`/api/revisions?limit=${zI}` + (t ? `&offset=${t}` : ""), void 0, void 0, {
				signal: e,
				withHeaders: !0
			});
			return {
				drafts: n.slice(0, 199),
				nextDraft: n[199]?.id,
				draftVersion: r.get("X-HeartQA-Draft-Version")
			};
		}
		async function x() {
			let e = l.value;
			if (!e?.nextDraft || _.value || y.value) return;
			let t = g.start();
			_.value = !0, v.value = "";
			try {
				let { drafts: n, nextDraft: r, draftVersion: i } = await b(t.signal, e.drafts.length);
				if (!t.current() || e !== l.value) return;
				if (i !== e.draftVersion || n[0]?.id !== e.nextDraft) {
					hC("修订队列已变化，正在重新加载首页。"), await M();
					return;
				}
				let a = new Set(e.drafts.map((e) => e.id));
				l.value = {
					...e,
					drafts: e.drafts.concat(n.filter((e) => !a.has(e.id))),
					nextDraft: r
				};
			} catch (e) {
				if (!t.current() || ZS(e)) return;
				e.status === 401 ? k(e) : v.value = e.message || "无法读取后续草稿。";
			} finally {
				t.current() && (_.value = !1), t.end();
			}
		}
		let S = m.channel(), C = m.channel(), w = /* @__PURE__ */ new Set(), T = 0, E = X(() => l.value?.sources.map((e) => ({
			...e,
			match: FC(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), D = X(() => E.value.filter((e) => e.match.includes(FC(o.value)))), O = X(() => u.value?.current), ee = X(() => O.value?.state === "draft");
		Ua(() => {
			for (let e of w) e.dispose();
			w.clear(), m.dispose();
		});
		function k(e) {
			ZS(e) || (e.status === 401 && (l.value = null, u.value = null), gC(e));
		}
		async function A(e = !1) {
			let t = h.start();
			g.cancel(), _.value = !1, v.value = "", y.value = !0;
			try {
				let [e, n, r, i] = await iC(() => Promise.all([
					$("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					b(t.signal),
					$("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					$("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
				]), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				return t.current() ? (l.value = {
					sources: e,
					...n,
					log: r,
					archive: i
				}, p.value = "", !0) : !1;
			} catch (e) {
				if (ZS(e) || !t.current()) return !1;
				throw p.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (l.value = null, u.value = null), e;
			} finally {
				t.current() && (y.value = !1), e && (f.value = !1), t.end();
			}
		}
		za(async () => {
			try {
				await A(!0);
			} catch (e) {
				e.status === 401 && k(e);
			}
		});
		async function j() {
			f.value = !0, p.value = "";
			try {
				await A(!0);
			} catch (e) {
				e.status === 401 && k(e);
			} finally {
				f.value = !1;
			}
		}
		async function M() {
			if (!l.value) return;
			let e = S.start();
			try {
				if (!await A() || !e.current()) return;
				let t = u.value;
				if (!t?.id) return;
				let n = (t) => $(t, void 0, void 0, { signal: e.signal }), [r, i] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), a = i.find((e) => e.state === "published"), o = a?.id || null, l = o ? (await n("/api/revisions/" + o)).article : null;
				if (!e.current() || u.value !== t) return;
				s.value && o !== t.base && (c.value = a ? `当前发布版本已更新为 v${a.version}。未保存的编辑已保留；提交新草稿将基于 v${a.version} 保存，不会自动覆盖现行内容。` : "当前来源已没有发布版本。未保存的编辑已保留；仍可提交新草稿。"), u.value = {
					...t,
					current: r,
					history: i,
					live: l,
					base: o
				};
			} catch (t) {
				e.current() && k(t);
			} finally {
				e.end();
			}
		}
		async function te(e) {
			let t = sC();
			w.add(t);
			let n = t.channel().start(), i = ++T;
			d.value = !0, u.value = null, a.value = "", s.value = !1, c.value = "";
			try {
				let t = e ? await $("/api/revisions/" + e, void 0, void 0, { signal: n.signal }) : null, a = t?.article || {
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
				}, o = e ? await $("/api/sources/" + a.source + "/history", void 0, void 0, { signal: n.signal }) : [], s = o.find((e) => e.state === "published")?.id || null, c = s ? (await $("/api/revisions/" + s, void 0, void 0, { signal: n.signal })).article : null;
				if (!n.current() || i !== T) return;
				u.value = {
					current: t,
					article: a,
					history: o,
					base: s,
					live: c,
					id: e,
					ticket: i
				}, d.value = !1, await Ln(), n.current() && i === T && r("editor");
			} catch (e) {
				if (!n.current() || i !== T || ZS(e)) return;
				d.value = !1, k(e);
			} finally {
				n.end(), t.dispose(), w.delete(t);
			}
		}
		async function N(e, t) {
			if (i.value) return;
			let n = u.value;
			i.value = !0;
			let r = C.start();
			try {
				if (e === "sync") {
					if (await $("/api/admin/graph/sync", {}, void 0, { signal: r.signal }), !r.current()) return;
					await zC(), r.current() && hC("已同步图谱");
					return;
				}
				if (e === "logout") {
					await wC(), T++;
					for (let e of w) e.dispose();
					w.clear(), h.cancel(), u.value = null, l.value = null, p.value = "", o.value = "", d.value = !1;
					return;
				}
				if (!n || s.value && e !== "save") return;
				let i = n.id;
				if (e === "save") {
					if (n.id && t.source !== n.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					i = (await $("/api/revisions", {
						base_revision: n.base,
						article: t
					}, void 0, { signal: r.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await $("/api/revisions/" + i + "/review", {
					decision: e,
					note: a.value
				}, void 0, { signal: r.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (vC.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!nN(n.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + n.article.source + " 回滚到 v" + n.current.version + "（" + (DC[n.current.state] || n.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + n.article.source + " v" + n.current.version + "？")) return;
					await $("/api/revisions/" + i + "/" + e, {}, void 0, { signal: r.signal });
				} else return;
				if (!r.current() || (await A(), !r.current())) return;
				n === u.value && await te(i), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && (await zC(), await UC({ force: !0 }).catch(() => {})), r.current() && hC("操作已记录");
			} catch (e) {
				r.current() && !ZS(e) && k(e);
			} finally {
				i.value = !1, r.end();
			}
		}
		return (e, m) => (H(), U("div", FF, [l.value ? (H(), U(J, { key: 0 }, [
			G("div", IF, [m[15] ||= G("div", { class: "heading" }, [G("h1", null, "资料维护"), G("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1), G("div", LF, [
				G("button", {
					"data-action": "new",
					class: "primary",
					onClick: m[0] ||= (e) => te()
				}, [Y(I(Al), { size: 16 }), m[12] ||= K("新增资料", -1)]),
				G("button", {
					"data-action": "sync",
					onClick: m[1] ||= (e) => N("sync"),
					disabled: i.value
				}, [Y(I(jl), { size: 15 }), m[13] ||= K("同步 Neo4j", -1)], 8, RF),
				G("button", {
					"data-action": "logout",
					onClick: m[2] ||= (e) => N("logout"),
					disabled: i.value
				}, [Y(I(Sl), { size: 15 }), m[14] ||= K("退出登录 ", -1)], 8, zF)
			])]),
			Y(I(Qb), {
				class: "admin-nav",
				"aria-label": "维护区导航"
			}, {
				default: L(() => [(H(), U(J, null, B(n, ([e, n]) => Y(I(Yb), {
					key: e,
					"aria-controls": e,
					onClick: (t) => r(e)
				}, {
					default: L(() => [K(P(n) + " ", 1), e === "admin-jobs" && t.value?.activeCount ? (H(), U("span", {
						key: 0,
						"aria-label": t.value.activeCount + " 项进行中"
					}, P(t.value.activeCount), 9, BF)) : q("", !0)]),
					_: 2
				}, 1032, ["aria-controls", "onClick"])), 64))]),
				_: 1
			}),
			p.value ? (H(), U("div", VF, [
				m[16] ||= G("b", null, "维护资料加载失败：", -1),
				K(P(p.value) + " ", 1),
				G("button", {
					type: "button",
					onClick: j,
					disabled: f.value
				}, "重试", 8, HF)
			])) : q("", !0),
			G("div", UF, [G("aside", WF, [
				G("div", GF, [
					G("h3", null, [m[17] ||= K(" 修订队列 ", -1), l.value.nextDraft ? (H(), U("small", KF, "已加载 " + P(l.value.drafts.length), 1)) : q("", !0)]),
					G("div", qF, [(H(!0), U(J, null, B(l.value.drafts, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						"aria-current": u.value?.id === e.id ? "true" : void 0,
						onClick: (t) => te(e.id)
					}, [K(P(e.source) + " v" + P(e.version) + " ", 1), G("span", YF, P(I(DC)[e.review] || e.review), 1)], 8, JF))), 128)), l.value.drafts.length ? q("", !0) : (H(), U("small", XF, "暂无草稿"))]),
					v.value ? (H(), U("p", ZF, P(v.value), 1)) : q("", !0),
					l.value.nextDraft ? (H(), U("button", {
						key: 1,
						type: "button",
						"data-action": "more-drafts",
						disabled: _.value || y.value,
						onClick: x
					}, P(_.value ? "加载中…" : v.value ? "重试加载草稿" : "加载更多草稿"), 9, QF)) : l.value.drafts.length ? (H(), U("small", $F, "已显示全部 " + P(l.value.drafts.length) + " 份草稿", 1)) : q("", !0)
				]),
				G("div", eI, [
					G("h3", null, [m[18] ||= K(" 发布中的来源 ", -1), G("small", null, P(D.value.length) + " / " + P(E.value.length), 1)]),
					qn(G("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": m[3] ||= (e) => o.value = e
					}, null, 512), [[hc, o.value]]),
					G("div", tI, [(H(!0), U(J, null, B(D.value, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						"aria-current": u.value?.id === e.id ? "true" : void 0,
						onClick: (t) => te(e.id)
					}, [G("span", null, [K(P(e.title || e.source), 1), e.title ? (H(), U("small", rI, P(e.source), 1)) : q("", !0)]), G("small", null, "v" + P(e.version) + " →", 1)], 8, nI))), 128)), D.value.length ? q("", !0) : (H(), U("small", iI, "暂无匹配来源"))])
				]),
				G("div", aI, [G("h3", null, [m[19] ||= K(" 已下架的来源 ", -1), G("small", null, P(l.value.archive.length), 1)]), G("div", oI, [(H(!0), U(J, null, B(l.value.archive, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					"aria-current": u.value?.id === e.id ? "true" : void 0,
					onClick: (t) => te(e.id)
				}, [K(P(e.source) + " ", 1), G("small", null, "v" + P(e.version) + " →", 1)], 8, sI))), 128)), l.value.archive.length ? q("", !0) : (H(), U("small", cI, "暂无下架资料"))])])
			]), G("div", lI, [G("section", uI, [d.value ? (H(), U("p", dI, "正在读取所选版本…")) : u.value ? (H(), U(J, { key: 1 }, [
				G("div", fI, [G("h2", null, P(O.value ? u.value.article.source + "　v" + O.value.version : "新建来源"), 1), G("span", pI, P(I(DC)[O.value?.state] || "待录入"), 1)]),
				G("div", mI, [(H(!0), U(J, null, B(u.value.history, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => te(e.id)
				}, " v" + P(e.version) + " " + P(I(DC)[e.state]), 9, hI))), 128))]),
				G("div", gI, [(H(!0), U(J, null, B([u.value.live, O.value?.article], (e, t) => (H(), U("div", { key: t }, [G("h3", null, P(t ? "选定版本" : "当前发布内容"), 1), e ? (H(), U(J, { key: 0 }, [
					K(P(e.title) + " ", 1),
					G("p", _I, P(e.entities.length) + " 个实体，" + P(e.passages.length) + " 个段落，" + P(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
					(H(!0), U(J, null, B(e.passages, (e) => (H(), U("p", { key: e.section }, P(e.summary), 1))), 128))
				], 64)) : (H(), U("p", vI, "无现行版本"))]))), 128))]),
				/^hpo_\d{7}$/.test(u.value.article.source) ? (H(), U("p", yI, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : q("", !0),
				(H(), W(ON, {
					key: u.value.ticket,
					article: u.value.article,
					existing: !!u.value.id,
					inert: i.value,
					onDirty: m[4] ||= (e) => s.value = !0,
					onSave: m[5] ||= (e) => N("save", e)
				}, null, 8, [
					"article",
					"existing",
					"inert"
				])),
				c.value ? (H(), U("p", bI, P(c.value), 1)) : q("", !0),
				s.value ? (H(), U("p", xI, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : ee.value ? (H(), U("p", SI, "审核与发布仅针对已保存的 v" + P(O.value.version) + "。", 1)) : q("", !0),
				ee.value && !O.value.review ? (H(), U(J, { key: 4 }, [qn(G("textarea", {
					class: "line",
					id: "note",
					placeholder: "填写审核意见",
					"onUpdate:modelValue": m[6] ||= (e) => a.value = e
				}, null, 512), [[hc, a.value]]), G("div", CI, [G("button", {
					"data-action": "approved",
					disabled: i.value || s.value,
					onClick: m[7] ||= (e) => N("approved")
				}, " 审核通过", 8, wI), G("button", {
					"data-action": "rejected",
					disabled: i.value || s.value,
					onClick: m[8] ||= (e) => N("rejected")
				}, " 退回 ", 8, TI)])], 64)) : q("", !0),
				O.value?.review ? (H(), U("p", EI, [G("span", DI, P(I(DC)[O.value.review.decision]), 1), K("　" + P(O.value.review.note), 1)])) : q("", !0),
				ee.value && O.value.review?.decision === "approved" ? (H(), U("button", {
					key: 6,
					class: "primary",
					"data-action": "publish",
					disabled: i.value || s.value,
					onClick: m[9] ||= (e) => N("publish")
				}, " 发布此版本 ", 8, OI)) : q("", !0),
				O.value?.state === "published" ? (H(), U("button", {
					key: 7,
					class: "danger line",
					"data-action": "withdraw",
					disabled: i.value || s.value,
					onClick: m[10] ||= (e) => N("withdraw")
				}, " 下架此版本 ", 8, kI)) : q("", !0),
				I(vC)?.role === "admin" && I(nN)(O.value?.state) ? (H(), U("button", {
					key: 8,
					class: "line",
					"data-action": "rollback",
					disabled: i.value || s.value,
					onClick: m[11] ||= (e) => N("rollback")
				}, " 回滚到此历史版本 ", 8, AI)) : q("", !0),
				I(nN)(O.value?.state) ? (H(), U("p", jI, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : q("", !0)
			], 64)) : (H(), U(J, { key: 2 }, [m[20] ||= G("h2", null, "选择要维护的版本", -1), m[21] ||= G("p", null, "新建资料，或从来源目录选择已发布、修订中或已下架的版本。", -1)], 64))]), Y(PF, {
				tabindex: "-1",
				article: u.value?.article || null,
				digest: O.value?.digest || "",
				version: O.value?.version || 0,
				onChanged: M
			}, null, 8, [
				"article",
				"digest",
				"version"
			])])]),
			Y(bP, {
				ref_key: "tasks",
				ref: t,
				tabindex: "-1",
				onChanged: M
			}, null, 512),
			G("section", MI, [m[22] ||= G("h3", null, "最近操作", -1), G("div", NI, [(H(!0), U(J, null, B(l.value.log, (e, t) => (H(), U("div", {
				class: "spread",
				key: t
			}, [G("small", null, P(e.at) + " UTC　" + P(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (H(), U("button", {
				key: 0,
				style: { width: "auto" },
				"data-open": e.target,
				onClick: (t) => te(e.target)
			}, P(e.action) + " · " + P(e.target.slice(0, 8)), 9, PI)) : (H(), U("span", FI, P(e.action), 1))]))), 128))])])
		], 64)) : p.value ? (H(), U("div", II, [
			m[23] ||= G("h2", null, "维护资料加载失败", -1),
			G("p", null, P(p.value), 1),
			G("button", {
				type: "button",
				onClick: j,
				disabled: f.value
			}, P(f.value ? "正在重试…" : "重试"), 9, LI)
		])) : (H(), U("div", RI, "正在加载维护资料…"))]));
	}
};
// src/AdminEvaluation.vue
Z();
var VI = { class: "board stack management" }, HI = { class: "heading spread" }, UI = { class: "row" }, WI = ["disabled"], GI = ["disabled"], KI = ["disabled"], qI = {
	key: 0,
	class: "panel error"
}, JI = {
	key: 1,
	class: "loading"
}, YI = {
	class: "cards",
	"aria-label": "核心指标"
}, XI = { class: "metric" }, ZI = { key: 0 }, QI = { key: 1 }, $I = { class: "metric" }, eL = { class: "metric" }, tL = { class: "metric" }, nL = { class: "metric accent" }, rL = { class: "metric" }, iL = { class: "panel" }, aL = { class: "spread section-head" }, oL = { class: "muted" }, sL = { class: "split sections" }, cL = { class: "chips" }, lL = { key: 0 }, uL = { class: "chips" }, dL = { key: 0 }, fL = { class: "chips" }, pL = { class: "chips" }, mL = { key: 0 }, hL = { class: "chips" }, gL = { class: "chip" }, _L = { class: "table-wrap" }, vL = { class: "table" }, yL = ["aria-sort"], bL = ["onClick"], xL = { class: "num" }, SL = { class: "num" }, CL = { class: "num" }, wL = { class: "link-cell" }, TL = ["href"], EL = { key: 0 }, DL = { class: "chips" }, OL = {
	key: 1,
	class: "empty"
}, kL = { class: "panel" }, AL = { class: "spread section-head" }, jL = { class: "tag" }, ML = {
	key: 0,
	class: "table-wrap"
}, NL = { class: "table" }, PL = ["aria-sort"], FL = ["onClick"], IL = { class: "code" }, LL = { class: "num" }, RL = { class: "num" }, zL = { class: "num" }, BL = {
	key: 1,
	class: "empty"
}, VL = {
	key: 2,
	class: "empty"
}, HL = { class: "panel" }, UL = { class: "spread section-head" }, WL = {
	key: 0,
	class: "tag"
}, GL = {
	key: 1,
	class: "tag warn"
}, KL = { class: "muted" }, qL = { class: "chips spec" }, JL = { class: "chip" }, YL = { class: "chip" }, XL = { class: "chip" }, ZL = { class: "chip" }, QL = { class: "chip" }, $L = { class: "chip" }, eR = { class: "table-wrap" }, tR = { class: "table" }, nR = { class: "code" }, rR = { class: "bar-cell" }, iR = ["value", "aria-label"], aR = { class: "num" }, oR = { class: "num" }, sR = { class: "num" }, cR = { class: "num" }, lR = { class: "failures" }, uR = {
	key: 0,
	class: "muted"
}, dR = { key: 0 }, fR = { key: 1 }, pR = {
	key: 1,
	class: "empty"
}, mR = { class: "split sections" }, hR = { class: "panel" }, gR = { class: "spread section-head" }, _R = {
	key: 0,
	class: "table-wrap"
}, vR = { class: "table compact" }, yR = { class: "num" }, bR = { class: "num" }, xR = { class: "num" }, SR = {
	key: 1,
	class: "empty"
}, CR = { class: "panel" }, wR = {
	key: 0,
	class: "history"
}, TR = {
	key: 1,
	class: "empty"
}, ER = { class: "privacy" }, DR = /*#__PURE__*/ WC({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ F(null), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F(""), i = X(() => t.value?.online || {}), a = X(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), s = X(() => a.value.latest), c = X(() => t.value?.offline?.scores?.scores || []), l = X(() => t.value?.offline?.scores?.status || "disabled"), u = X(() => {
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
		}), d = X(() => u.value.find((e) => e.best) || u.value[0]), f = X(() => {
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
		}, v = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", y = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), b = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", x = (e) => DC[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未知", w = (e) => h[e] || e || "未使用", T = (e) => _[e] || e || "未记录", E = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, D = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", O = X(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		}, k = X(() => i.value.recent || []), A = /* @__PURE__ */ F([]), j = aM({
			data: k,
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
			getCoreRowModel: Zj(),
			getSortedRowModel: Qj(),
			state: { get sorting() {
				return A.value;
			} },
			onSortingChange: (e) => {
				A.value = typeof e == "function" ? e(A.value) : e;
			},
			getRowId: (e) => e.trace_id
		}), M = /* @__PURE__ */ F([]), te = aM({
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
			getCoreRowModel: Zj(),
			getSortedRowModel: Qj(),
			state: { get sorting() {
				return M.value;
			} },
			onSortingChange: (e) => {
				M.value = typeof e == "function" ? e(M.value) : e;
			},
			getRowId: (e) => e.name
		});
		async function N() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await $("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, gC(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function ne(e) {
			try {
				e === "csv" ? await PC("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await PC("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				gC(e);
			}
		}
		return za(N), (e, p) => (H(), U("div", VI, [
			G("div", HI, [G("div", null, [G("h1", null, [Y(I(fl), { size: 28 }), p[2] ||= K("评测看板", -1)]), p[3] ||= G("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), G("div", UI, [
				G("button", {
					type: "button",
					disabled: n.value,
					onClick: N
				}, [Y(I(jl), {
					size: 15,
					class: o({ spin: n.value })
				}, null, 8, ["class"]), p[4] ||= K("刷新 ", -1)], 8, WI),
				G("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[0] ||= (e) => ne("json")
				}, [Y(I(sl), { size: 15 }), p[5] ||= K("导出 JSON ", -1)], 8, GI),
				G("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[1] ||= (e) => ne("csv")
				}, [Y(I(sl), { size: 15 }), p[6] ||= K("导出 CSV ", -1)], 8, KI)
			])]),
			r.value ? (H(), U("div", qI, [
				Y(I(Kl), { size: 18 }),
				G("span", null, P(r.value), 1),
				G("button", {
					type: "button",
					onClick: N
				}, "重试")
			])) : q("", !0),
			n.value && !t.value ? (H(), U("div", JI, "正在汇总评测记录…")) : t.value ? (H(), U(J, { key: 2 }, [
				G("section", YI, [
					G("div", XI, [
						p[7] ||= G("span", null, "在线问答", -1),
						G("b", null, P(i.value.available ? y(i.value.total) : "—"), 1),
						i.value.available ? (H(), U("small", ZI, "已隔离 " + P(y(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (H(), U("small", QI, "Langfuse：" + P(i.value.status), 1))
					]),
					G("div", $I, [
						p[8] ||= G("span", null, "回答完成率", -1),
						G("b", null, P(i.value.available ? v(i.value.answer_rate) : "—"), 1),
						G("small", null, P(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					G("div", eL, [
						p[9] ||= G("span", null, "端到端 P95", -1),
						G("b", null, P(i.value.available ? b(i.value.latency?.p95) : "—"), 1),
						G("small", null, P(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					G("div", tL, [
						p[10] ||= G("span", null, "节点调用", -1),
						G("b", null, P(i.value.available ? y(i.value.nodes_total) : "—"), 1),
						G("small", null, P(i.value.available ? y(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					G("div", nL, [
						p[11] ||= G("span", null, "独立多跳最佳完整率", -1),
						G("b", null, P(s.value ? v(d.value?.summary?.complete_rate) : "—"), 1),
						G("small", null, P(s.value ? d.value?.label : "尚未生成正式报告"), 1)
					]),
					G("div", rL, [
						p[12] ||= G("span", null, "独立题集", -1),
						G("b", null, P(s.value ? y(s.value.dataset.question_count) : "—"), 1),
						G("small", null, P(s.value ? s.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				G("section", iL, [G("div", aL, [p[13] ||= G("div", null, [G("h2", null, "在线运行"), G("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), G("span", { class: o(["tag", { warn: !i.value.available }]) }, P(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (H(), U(J, { key: 0 }, [
					G("p", oL, " 抽样 " + P(y(i.value.sampled)) + " 条根记录，排除合成评测 " + P(y(i.value.synthetic_excluded)) + " 条；当前统计 " + P(y(i.value.total)) + " 条，其中升级前或无来源标记 " + P(y(i.value.unmarked)) + " 条。" + P(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					G("div", sL, [
						G("div", null, [p[14] ||= G("h3", null, "回答状态", -1), G("div", cL, [(H(!0), U(J, null, B(i.value.status_counts, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(P(x(t)) + " ", 1), G("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? q("", !0) : (H(), U("small", lL, "暂无问答"))])]),
						G("div", null, [p[15] ||= G("h3", null, "检索路径", -1), G("div", uL, [(H(!0), U(J, null, B(i.value.routes, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(P(S(t)) + " ", 1), G("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? q("", !0) : (H(), U("small", dL, "暂无路径"))])]),
						G("div", null, [p[16] ||= G("h3", null, "选路来源", -1), G("div", fL, [(H(!0), U(J, null, B(i.value.decisions, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(P(C(t)) + " ", 1), G("b", null, P(y(e)), 1)]))), 128))])]),
						G("div", null, [p[17] ||= G("h3", null, "生成器", -1), G("div", pL, [(H(!0), U(J, null, B(i.value.generators, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(P(T(t)) + " ", 1), G("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? q("", !0) : (H(), U("small", mL, "暂无记录"))])]),
						G("div", null, [p[19] ||= G("h3", null, "降级与回退", -1), G("div", hL, [
							(H(!0), U(J, null, B(i.value.vectors, (e, t) => (H(), U("span", {
								key: t,
								class: "chip"
							}, [K(P(w(t)) + " ", 1), G("b", null, P(y(e)), 1)]))), 128)),
							G("span", gL, [p[18] ||= K("换路/回退 ", -1), G("b", null, P(y(i.value.fallback)), 1)]),
							(H(!0), U(J, null, B(O.value, (e) => (H(), U("span", {
								key: e.key,
								class: "chip"
							}, [K(P(e.title) + " ", 1), G("b", null, P(y(e.count)), 1)]))), 128))
						])])
					]),
					p[22] ||= G("div", { class: "subhead" }, [G("h3", null, "最近问答"), G("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					G("div", _L, [G("table", vL, [G("thead", null, [G("tr", null, [(H(!0), U(J, null, B(I(j).getHeaderGroups()[0].headers, (e) => (H(), U("th", {
						key: e.id,
						class: o(e.column.columnDef.meta?.num ? "num" : void 0),
						"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
					}, [e.column.getCanSort() ? (H(), U("button", {
						key: 0,
						type: "button",
						class: "sort-button",
						onClick: (t) => e.column.toggleSorting()
					}, [K(P(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (H(), W(I(Gc), {
						key: 0,
						size: 12
					})) : e.column.getIsSorted() === "desc" ? (H(), W(I(Vc), {
						key: 1,
						size: 12
					})) : (H(), W(I(Uc), {
						key: 2,
						size: 12
					}))], 8, bL)) : (H(), U(J, { key: 1 }, [K(P(e.column.columnDef.header), 1)], 64))], 10, yL))), 128))])]), G("tbody", null, [(H(!0), U(J, null, B(I(j).getRowModel().rows, (e) => (H(), U("tr", { key: e.id }, [
						G("td", null, P(E(e.original.started_at)), 1),
						G("td", null, [G("code", null, P(e.original.trace_id.slice(0, 8)), 1)]),
						G("td", null, P(x(e.original.status)), 1),
						G("td", null, P((e.original.selected || []).map(S).join(" · ") || "—"), 1),
						G("td", xL, P(b(e.original.elapsed_ms)), 1),
						G("td", SL, P(y(e.original.citations)), 1),
						G("td", CL, P(y(e.original.nodes)), 1),
						G("td", wL, [D(e.original.trace_id) ? (H(), U("a", {
							key: 0,
							href: D(e.original.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [Y(I(cl), { size: 14 })], 8, TL)) : q("", !0)])
					]))), 128)), I(j).getRowModel().rows.length ? q("", !0) : (H(), U("tr", EL, [...p[20] ||= [G("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (H(), U(J, { key: 0 }, [p[21] ||= G("div", { class: "subhead" }, [G("h3", null, "最近未完成"), G("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), G("div", DL, [(H(!0), U(J, null, B(i.value.failed, (e) => (H(), U("span", {
						key: e.trace_id,
						class: "chip"
					}, [G("code", null, P(e.trace_id.slice(0, 8)), 1), K(" · " + P(x(e.status)), 1)]))), 128))])], 64)) : q("", !0)
				], 64)) : (H(), U("p", OL, " 未连接到本机 Langfuse（" + P(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				G("section", kL, [G("div", AL, [p[23] ||= G("div", null, [G("h2", null, "LangGraph 节点耗时"), G("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), G("span", jL, P(y(f.value.length)) + " 类节点", 1)]), f.value.length ? (H(), U("div", ML, [G("table", NL, [G("thead", null, [G("tr", null, [(H(!0), U(J, null, B(I(te).getHeaderGroups()[0].headers, (e) => (H(), U("th", {
					key: e.id,
					class: o(e.column.columnDef.meta?.num ? "num" : void 0),
					"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
				}, [e.column.getCanSort() ? (H(), U("button", {
					key: 0,
					type: "button",
					class: "sort-button",
					onClick: (t) => e.column.toggleSorting()
				}, [K(P(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (H(), W(I(Gc), {
					key: 0,
					size: 12
				})) : e.column.getIsSorted() === "desc" ? (H(), W(I(Vc), {
					key: 1,
					size: 12
				})) : (H(), W(I(Uc), {
					key: 2,
					size: 12
				}))], 8, FL)) : (H(), U(J, { key: 1 }, [K(P(e.column.columnDef.header), 1)], 64))], 10, PL))), 128))])]), G("tbody", null, [(H(!0), U(J, null, B(I(te).getRowModel().rows, (e) => (H(), U("tr", { key: e.id }, [
					G("td", null, [G("b", null, P(e.original.label), 1), G("small", IL, P(e.original.name), 1)]),
					G("td", LL, P(y(e.original.count)), 1),
					G("td", RL, P(b(e.original.avg)), 1),
					G("td", zL, P(b(e.original.p95)), 1),
					G("td", null, [(H(!0), U(J, null, B(e.original.status, (e, t) => (H(), U("span", {
						key: t,
						class: o(["chip", { warn: t === "error" }])
					}, [K(P(g[t] || x(t)) + " ", 1), G("b", null, P(y(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (H(), U("p", BL, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (H(), U("p", VL, "Langfuse 未连接，节点统计暂不可用。"))]),
				G("section", HL, [G("div", UL, [p[24] ||= G("div", null, [G("h2", null, "独立多跳对照"), G("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), s.value ? (H(), U("span", WL, P(s.value.dataset.label), 1)) : (H(), U("span", GL, "暂无报告"))]), s.value ? (H(), U(J, { key: 0 }, [
					G("p", KL, [
						p[25] ||= K(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						G("code", null, P(s.value.dataset.digest.slice(0, 16)) + "…", 1),
						p[26] ||= K("。 ", -1)
					]),
					G("div", qL, [
						G("span", JL, [p[27] ||= K("题目 ", -1), G("b", null, P(s.value.dataset.question_count), 1)]),
						G("span", YL, [p[28] ||= K("轮次 ", -1), G("b", null, P(s.value.rounds), 1)]),
						G("span", XL, [p[29] ||= K("候选上限 ", -1), G("b", null, P(s.value.settings.candidate_limit), 1)]),
						G("span", ZL, [p[30] ||= K("引用上限 ", -1), G("b", null, P(s.value.settings.limit), 1)]),
						G("span", QL, [p[31] ||= K("生成器 ", -1), G("b", null, P(s.value.settings.generator), 1)]),
						G("span", $L, [p[32] ||= K("重排 ", -1), G("b", null, P(s.value.settings.scorer === "rules" ? "未启用" : s.value.settings.scorer), 1)])
					]),
					G("div", eR, [G("table", tR, [p[33] ||= G("thead", null, [G("tr", null, [
						G("th", null, "检索方案"),
						G("th", null, "两跳完整"),
						G("th", null, "三跳完整"),
						G("th", null, "整体完整率"),
						G("th", { class: "num" }, "证据覆盖"),
						G("th", { class: "num" }, "引用精确"),
						G("th", { class: "num" }, "P50"),
						G("th", { class: "num" }, "P95")
					])], -1), G("tbody", null, [(H(!0), U(J, null, B(u.value, (e) => (H(), U("tr", {
						key: e.key,
						class: o({ best: e.best })
					}, [
						G("td", null, [G("b", null, P(e.label), 1), G("small", nR, P(e.mode) + P(e.semantic ? " + vector" : ""), 1)]),
						G("td", null, P(e.summary.by_hops[2].complete) + "/" + P(e.summary.by_hops[2].total), 1),
						G("td", null, P(e.summary.by_hops[3].complete) + "/" + P(e.summary.by_hops[3].total), 1),
						G("td", rR, [G("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, iR), G("b", null, P(v(e.summary.complete_rate)), 1)]),
						G("td", aR, P(v(e.summary.evidence_recall)), 1),
						G("td", oR, P(v(e.summary.citation_precision)), 1),
						G("td", sR, P(b(e.summary.request_ms?.p50)), 1),
						G("td", cR, P(b(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					p[34] ||= G("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					G("details", lR, [G("summary", null, "未答全明细（" + P(s.value.missing.length) + " 条）", 1), (H(!0), U(J, null, B(u.value, (e) => (H(), U("div", {
						key: e.key,
						class: "failure-group"
					}, [
						G("h4", null, [K(P(e.label) + " ", 1), G("small", null, P(e.failed.length) + " / " + P(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? q("", !0) : (H(), U("p", uR, "全部答全。")),
						(H(!0), U(J, null, B(e.failed, (e) => (H(), U("p", {
							key: e.id,
							class: "failure"
						}, [
							G("b", null, P(e.id), 1),
							K(" · " + P(x(e.status)) + " · " + P(e.question) + " ", 1),
							e.missing.length ? (H(), U("small", dR, "缺失：" + P(e.missing.join("、")), 1)) : q("", !0),
							e.extra.length ? (H(), U("small", fR, "额外：" + P(e.extra.join("、")), 1)) : q("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (H(), U("p", pR, [...p[35] ||= [
					K(" 尚未生成独立多跳评测报告。运行 ", -1),
					G("code", null, "python -m benchmarks.independent_eval", -1),
					K(" 后刷新。 ", -1)
				]]))]),
				G("div", mR, [G("section", hR, [G("div", gR, [p[36] ||= G("div", null, [G("h2", null, "Langfuse 离线评分"), G("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), G("span", { class: o(["tag", { warn: l.value !== "configured" }]) }, P(l.value), 3)]), c.value.length ? (H(), U("div", _R, [G("table", vR, [p[37] ||= G("thead", null, [G("tr", null, [
					G("th", null, "评分"),
					G("th", null, "组"),
					G("th", { class: "num" }, "数量"),
					G("th", { class: "num" }, "均值"),
					G("th", { class: "num" }, "P95")
				])], -1), G("tbody", null, [(H(!0), U(J, null, B(c.value, (e) => (H(), U("tr", { key: e.name }, [
					G("td", null, [G("code", null, P(e.name), 1)]),
					G("td", null, P(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					G("td", yR, P(y(e.n)), 1),
					G("td", bR, P(y(e.avg)), 1),
					G("td", xR, P(y(e.p95)), 1)
				]))), 128))])])])) : (H(), U("p", SR, "暂无离线评分，或 Langfuse 未连接。"))]), G("section", CR, [p[38] ||= G("div", { class: "spread section-head" }, [G("div", null, [G("h2", null, "评测历史"), G("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (H(), U("div", wR, [(H(!0), U(J, null, B(a.value.history, (e) => (H(), U("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					G("time", null, P(E(e.generated_at)), 1),
					G("strong", null, P(e.dataset.label), 1),
					G("small", null, P(e.rounds) + " 轮 · 最佳 " + P(v(ee(e))), 1)
				]))), 128))])) : (H(), U("p", TR, "暂无历史记录。"))])]),
				G("p", ER, P(t.value.privacy), 1)
			], 64)) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-b223236b"]]);
// src/Profile.vue
Z();
var OR = {
	key: 0,
	class: "learning-page personal stack"
}, kR = { class: "profile-head panel" }, AR = { class: "avatar" }, jR = { class: "who" }, MR = { class: "row" }, NR = ["disabled"], PR = { class: "personal-grid" }, FR = { class: "stack" }, IR = { class: "spread" }, LR = { class: "muted" }, RR = ["disabled"], zR = {
	key: 0,
	class: "panel"
}, BR = { class: "spread" }, VR = { href: "#history" }, HR = ["href"], UR = {
	key: 0,
	class: "muted"
}, WR = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, GR = ["disabled"], KR = {
	key: 0,
	role: "alert"
}, qR = {
	__name: "Profile",
	setup(e) {
		let t = vC.value, n = /* @__PURE__ */ F(t.nickname), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F("");
		za(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				gC(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await wC();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						vC.value?.username === t.username && (vC.value = e, n.value = e.nickname, hC("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), SC(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, gC(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => I(vC) ? (H(), U("div", OR, [
			G("div", kR, [
				G("div", AR, P(Array.from(I(vC).nickname)[0]), 1),
				G("div", jR, [G("h1", null, P(I(vC).nickname), 1), G("div", MR, [G("span", null, [Y(I(Rl), { size: 14 }), K(" " + P(I(vC).role === "user" ? "普通用户" : "管理员"), 1)]), G("small", null, "@" + P(I(vC).username), 1)])]),
				G("button", {
					disabled: s.value,
					onClick: t[0] ||= (e) => l("logout")
				}, [Y(I(Sl), { size: 16 }), t[7] ||= K("退出登录", -1)], 8, NR)
			]),
			G("div", PR, [G("div", FR, [G("form", {
				class: "panel",
				onSubmit: t[2] ||= Sc((e) => l("nickname"), ["prevent"])
			}, [
				G("h2", null, [Y(I(Jl)), t[8] ||= K("个人资料", -1)]),
				G("label", null, [t[9] ||= K("昵称", -1), qn(G("input", {
					id: "nickname",
					"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
					autocomplete: "nickname",
					required: "",
					maxlength: "32"
				}, null, 512), [[hc, n.value]])]),
				G("div", IR, [G("small", LR, P(I(vC).created_at ? "加入于 " + (/* @__PURE__ */ new Date(I(vC).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), G("button", {
					class: "primary",
					disabled: s.value || n.value.trim() === I(vC).nickname
				}, "保存昵称", 8, RR)])
			], 32), I(vC).role === "user" ? (H(), U("section", zR, [G("div", BR, [G("h2", null, [Y(I(Ml)), t[10] ||= K("最近问答", -1)]), G("a", VR, "全部记录 " + P(o.value?.total) + " →", 1)]), o.value ? (H(), U(J, { key: 0 }, [(H(!0), U(J, null, B(o.value.items, (e) => (H(), U("a", {
				class: "recent",
				key: e.id,
				href: "#history/" + e.id
			}, [G("span", null, P(e.question), 1), Y(I(Hc), { size: 16 })], 8, HR))), 128)), o.value.total ? q("", !0) : (H(), U("p", UR, [...t[11] ||= [K("还没有保存过问答。", -1), G("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : q("", !0)])) : (H(), U("a", WR, [t[12] ||= K("进入资料维护", -1), Y(I(Hc))]))]), Y(I(Lp), {
				class: "panel security",
				"default-open": ""
			}, {
				default: L(() => [G("h2", null, [Y(I(zp), { class: "learning-toggle" }, {
					default: L(() => [
						Y(I(hl)),
						t[13] ||= K("修改密码", -1),
						Y(I(el))
					]),
					_: 1
				})]), Y(I(Rp), { "as-child": "" }, {
					default: L(() => [G("form", { onSubmit: t[6] ||= Sc((e) => l("password"), ["prevent"]) }, [
						G("label", null, [t[14] ||= K("当前密码", -1), qn(G("input", {
							type: "password",
							id: "old-password",
							autocomplete: "current-password",
							"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
							maxlength: "256",
							required: ""
						}, null, 512), [[hc, r.value]])]),
						G("label", null, [t[15] ||= K("新密码", -1), qn(G("input", {
							type: "password",
							id: "new-password",
							autocomplete: "new-password",
							"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
							placeholder: "至少 12 个字符",
							minlength: "12",
							maxlength: "256",
							required: ""
						}, null, 512), [[hc, i.value]])]),
						G("label", null, [t[16] ||= K("确认新密码", -1), qn(G("input", {
							type: "password",
							id: "repeat-password",
							autocomplete: "new-password",
							"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
							maxlength: "256",
							required: ""
						}, null, 512), [[hc, a.value]])]),
						t[17] ||= G("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
						G("button", {
							class: "primary",
							disabled: s.value
						}, "更新密码并退出", 8, GR)
					], 32)]),
					_: 1
				})]),
				_: 1
			})]),
			c.value ? (H(), U("p", KR, P(c.value), 1)) : q("", !0)
		])) : q("", !0);
	}
};
// src/Records.vue
Z();
var JR = {
	key: 0,
	class: "learning-page personal stack"
}, YR = { class: "spread history-heading" }, XR = ["disabled"], ZR = { class: "learning-grid" }, QR = {
	"aria-label": "搜索",
	class: "primary"
}, $R = { class: "record-list" }, ez = [
	"aria-pressed",
	"disabled",
	"onClick"
], tz = {
	key: 0,
	class: "spread pager"
}, nz = ["disabled"], rz = ["disabled"], iz = {
	class: "panel record-detail",
	"aria-live": "polite"
}, az = {
	key: 0,
	role: "alert"
}, oz = { class: "spread" }, sz = { class: "tag" }, cz = { key: 0 }, lz = {
	key: 1,
	class: "turn-links"
}, uz = ["href"], dz = ["onClick", "href"], fz = {
	key: 2,
	class: "follow-options"
}, pz = ["onClick", "disabled"], mz = { class: "tag" }, hz = { key: 0 }, gz = ["disabled", "data-ref"], _z = { key: 0 }, vz = { class: "spread" }, yz = ["disabled"], bz = ["disabled"], xz = {
	key: 2,
	class: "muted"
}, Sz = {
	key: 3,
	class: "empty"
}, Cz = 8, wz = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = /* @__PURE__ */ F(!1), n = e, r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F([]), a = /* @__PURE__ */ F(0), o = /* @__PURE__ */ F(0), s = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(""), p = sC(), m = p.channel(), h = p.channel(), g = p.channel(), _ = p.channel(), v = "";
		function y() {
			return !p.disposed && n.route?.page === "history" && location.hash.split("/")[0] === "#history";
		}
		function b(e) {
			return y() ? (location.hash !== e && history.replaceState(history.state, "", e), !0) : !1;
		}
		function x() {
			_.cancel(), d.value = !1;
		}
		let S = (e) => ({
			auto: "智能检索",
			compare: "两路对照",
			compare3: "三路对照",
			hybrid: "组合检索",
			mixed: "混合检索"
		})[e] || e.toUpperCase(), C = (e) => (/* @__PURE__ */ new Date(e * 1e3)).toLocaleString("zh-CN", {
			hour12: !1,
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			year: "numeric"
		});
		async function w(e) {
			x();
			let t = h.start();
			if (s.value = Number(e) || null, c.value = null, f.value = "", !e) t.current() && b("#history"), t.end();
			else try {
				let n = await iC(() => $("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				c.value = n, b("#history/" + n.id);
			} catch (e) {
				t.current() && !ZS(e) && (f.value = e.message);
			} finally {
				t.end();
			}
		}
		let T = 0, E = null;
		async function D(e = 0, t = null) {
			T = e, E = t ?? null, x();
			let n = m.start();
			h.cancel(), l.value = !0, f.value = "", c.value = null, s.value = null;
			try {
				let r = await iC(() => $("/api/history?" + new URLSearchParams({
					offset: e,
					limit: Cz,
					q: v
				}), void 0, void 0, { signal: n.signal }), {
					attempts: 2,
					signal: n.signal,
					base: 300
				});
				if (!n.current()) return;
				if (e && !r.items.length && r.total) return D(0);
				i.value = r.items, a.value = r.total, o.value = e, await w(t || i.value[0]?.id);
			} catch (e) {
				n.current() && !ZS(e) && (f.value = e.message);
			} finally {
				n.current() && (l.value = !1), n.end();
			}
		}
		function O() {
			return D(T, E);
		}
		function ee() {
			v = r.value.trim(), D();
		}
		async function k(e) {
			let t = c.value?.id;
			if (u.value || !t && !e || !confirm(e ? "清空此账号的所有问答记录？包括未显示的记录，操作无法撤销。" : "删除当前问答记录？操作无法撤销。")) return;
			u.value = !0, x();
			let n = g.start();
			try {
				if (await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: n.signal }), !n.current() || !y()) return;
				e && (r.value = "", v = ""), b("#history"), await D(e ? 0 : o.value), n.current() && hC(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				n.current() && !ZS(e) && gC(e);
			} finally {
				n.current() && (u.value = !1), n.end();
			}
		}
		function A(e) {
			x();
			let { id: t, question: n, topics: r } = c.value;
			bC.value = {
				parent: {
					id: t,
					question: n,
					topics: r
				},
				topic: e
			}, location.hash = "ask";
		}
		async function j() {
			if (u.value || d.value) return;
			let e = c.value;
			if (!e) return;
			let t = e.context_entity;
			if (t && !pC.value.has(t)) {
				d.value = !0;
				try {
					await UC().catch(() => {});
				} finally {
					d.value = !1;
				}
				if (c.value !== e) return;
			}
			let n = t && pC.value.has(t) ? {
				parent: null,
				topic: t
			} : null, r = _.start();
			d.value = !0;
			try {
				if (!t && e.parent) {
					let { id: t, question: i, topics: a } = await $("/api/history/" + e.parent.id, void 0, void 0, { signal: r.signal });
					if (!r.current() || c.value !== e || !y()) return;
					n = {
						parent: {
							id: t,
							question: i,
							topics: a
						},
						topic: ""
					};
				}
				if (!r.current() || c.value !== e || !y()) return;
				bC.value = n, yC.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !ZS(e) && gC(e);
			} finally {
				r.current() && (d.value = !1), r.end();
			}
		}
		return za(() => {
			UC().catch(() => {}), D(0, n.route.id);
		}), Ua(() => p.dispose()), (e, n) => I(vC)?.role === "user" ? (H(), U("div", JR, [G("div", YR, [n[8] ||= G("div", null, [G("h1", null, "历史问答"), G("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), G("button", {
			disabled: u.value || l.value || !a.value,
			onClick: n[0] ||= (e) => k(!0)
		}, [Y(I(Gl), { size: 16 }), n[7] ||= K("清空全部 ", -1)], 8, XR)]), G("div", ZR, [Y(BO, {
			modelValue: t.value,
			"onUpdate:modelValue": n[4] ||= (e) => t.value = e,
			title: "我的提问",
			summary: "共 " + a.value + " 条"
		}, {
			default: L(() => [
				G("form", {
					class: "record-search",
					onSubmit: Sc(ee, ["prevent"])
				}, [qn(G("input", {
					type: "search",
					"aria-label": "搜索历史问题",
					"onUpdate:modelValue": n[1] ||= (e) => r.value = e,
					placeholder: "搜索历史问题",
					maxlength: "500",
					onSearch: ee
				}, null, 544), [[hc, r.value]]), G("button", QR, [Y(I(Il), { size: 18 })])], 32),
				G("div", $R, [(H(!0), U(J, null, B(i.value, (e) => (H(), U("button", {
					class: "record-row",
					key: e.id,
					"aria-pressed": s.value === e.id,
					disabled: u.value,
					onClick: (n) => {
						t.value = !1, w(e.id);
					}
				}, [G("span", null, P(e.parent_id ? "↳ " : "") + P(e.question), 1), G("small", null, P(C(e.created_at)) + " · " + P(S(e.mode)), 1)], 8, ez))), 128))]),
				a.value > Cz ? (H(), U("div", tz, [
					G("button", {
						disabled: !o.value || u.value || l.value,
						onClick: n[2] ||= (e) => D(o.value - Cz)
					}, "上一页", 8, nz),
					G("small", null, P(1 + o.value / Cz) + " / " + P(Math.ceil(a.value / Cz)), 1),
					G("button", {
						disabled: o.value + Cz >= a.value || u.value || l.value,
						onClick: n[3] ||= (e) => D(o.value + Cz)
					}, " 下一页 ", 8, rz)
				])) : q("", !0)
			]),
			_: 1
		}, 8, ["modelValue", "summary"]), G("section", iz, [f.value ? (H(), U("div", az, [G("p", null, P(f.value), 1), G("button", {
			type: "button",
			onClick: O
		}, "重试加载")])) : c.value ? (H(), U(J, { key: 1 }, [
			G("div", oz, [G("span", sz, P(S(c.value.mode)), 1), G("small", null, P(C(c.value.created_at)), 1)]),
			G("h2", null, P(c.value.question), 1),
			c.value.context_entity ? (H(), U("small", cz, "关联术语 · " + P(I(mC)(c.value.context_entity)), 1)) : q("", !0),
			c.value.parent || c.value.children.length ? (H(), U("div", lz, [c.value.parent ? (H(), U("a", {
				key: 0,
				onClick: n[5] ||= Sc((e) => w(c.value.parent.id), ["prevent"]),
				href: "#history/" + c.value.parent.id
			}, "↑ 上一问 · " + P(c.value.parent.question), 9, uz)) : q("", !0), (H(!0), U(J, null, B(c.value.children, (e) => (H(), U("a", {
				onClick: Sc((t) => w(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + P(e.question), 9, dz))), 128))])) : q("", !0),
			c.value.topics.length ? (H(), U("div", fz, [n[9] ||= G("small", null, "接着问", -1), (H(!0), U(J, null, B(c.value.topics, (e) => (H(), U("button", {
				key: e.id,
				onClick: (t) => A(e.id),
				disabled: u.value
			}, [K(P(e.name) + " ", 1), Y(I(Wc), { size: 14 })], 8, pz))), 128))])) : q("", !0),
			(H(!0), U(J, null, B(c.value.responses, (e, t) => (H(), U("article", { key: t }, [G("h3", null, [
				Y(I(wl), { size: 17 }),
				K(P(S(e.method)), 1),
				G("span", mz, P(I(DC)[e.status] || e.status), 1)
			]), (H(!0), U(J, null, B(e.parts, (t, n) => (H(), U("div", { key: n }, [
				e.parts.length > 1 ? (H(), U("strong", hz, P(n + 1) + ". " + P(t.question), 1)) : q("", !0),
				G("p", null, P(t.answer), 1),
				(H(!0), U(J, null, B(t.sources, (e) => (H(), U("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [K(P(e.title) + " · 第 " + P(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (H(), W(I(Wc), {
					key: 1,
					size: 13
				})) : (H(), U("span", _z, " · 原版本已失效"))], 8, gz))), 128))
			]))), 128))]))), 128)),
			G("div", vz, [G("button", {
				class: "primary",
				onClick: j,
				disabled: u.value || d.value
			}, [Y(I(Nl), { size: 15 }), n[10] ||= K("重新提问", -1)], 8, yz), G("button", {
				onClick: n[6] ||= (e) => k(!1),
				disabled: u.value
			}, [Y(I(Gl), { size: 15 }), n[11] ||= K("删除记录", -1)], 8, bz)])
		], 64)) : l.value || s.value ? (H(), U("p", xz, "正在读取记录…")) : (H(), U("div", Sz, [
			Y(I(Ml), { size: 42 }),
			G("h2", null, P(I(v) ? "没有匹配的问题" : "还没有问答记录"), 1),
			n[12] ||= G("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : q("", !0);
	}
};
Z(), Uu(), rx();
var Tz = {
	key: 0,
	class: "loading"
}, Ez = ["inert"], Dz = ["href"], Oz = { "aria-label": "主导航" }, kz = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], Az = { class: "side-bottom" }, jz = {
	key: 0,
	class: "db-widget"
}, Mz = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, Nz = { class: "surface" }, Pz = { class: "bar" }, Fz = ["aria-expanded"], Iz = { class: "crumb" }, Lz = { class: "bar-actions" }, Rz = ["href", "title"], zz = ["title"], Bz = ["aria-label"], Vz = { id: "main" }, Hz = {
	key: 0,
	class: "panel"
}, Uz = {
	key: 1,
	class: "loading"
}, Wz = { class: "disclaimer" }, Gz = { id: "inside" }, Kz = { class: "muted" }, qz = { class: "tag" }, Jz = { class: "muted" }, Yz = {
	key: 0,
	class: "muted"
}, Xz = { class: "muted" }, Zz = { class: "row" }, Qz = ["href"], $z = ["href"], eB = {
	key: 2,
	class: "muted"
}, tB = { role: "status" }, nB = /*#__PURE__*/ WC({
	__name: "App",
	setup(e) {
		let t = X(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					wl
				],
				[
					"wiki",
					"术语百科",
					qc
				],
				[
					"books",
					"教材库",
					gl
				],
				[
					"network",
					"知识图谱",
					Yl
				],
				[
					"ecg",
					"心电样例",
					Bc
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Zc
			], ...vC.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				fl
			], [
				"admin",
				"资料维护",
				Ll
			]] : []]],
			["我的空间", vC.value ? [...vC.value.role === "user" ? [[
				"history",
				"历史问答",
				Ml
			]] : [], [
				"profile",
				"个人中心",
				Jl
			]] : [[
				"login",
				"登录 / 注册",
				xl
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ F(location.hash), i = X(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = vC.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: vC.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !vC.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: zO,
			wiki: Sk,
			books: sA,
			ecg: NA,
			network: YM,
			admin: BI,
			"admin-eval": DR,
			profile: qR,
			history: wz,
			eval: vM
		};
		function s(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let c = X(() => i.value.page === "login"), l = X(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), u = /* @__PURE__ */ F(""), d = null, f = X(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), p = X(() => f.value[1].find(([e]) => e === i.value.page)[1]), m = /* @__PURE__ */ F(!1), h = ju("(max-width: 960px)"), g = ju("(min-width: 961px) and (max-width: 1179px)"), _ = /* @__PURE__ */ F(g.value), v = /* @__PURE__ */ F(!1);
		R(g, (e) => {
			_.value = e;
		}), R(h, () => {
			v.value = !1;
		});
		let y = X(() => h.value ? v.value ? "关闭导航" : "打开导航" : _.value ? "展开侧栏" : "收起侧栏"), b = /* @__PURE__ */ F(localStorage.getItem("heartqa.motion") === "off");
		R(b, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let x = /* @__PURE__ */ F(localStorage.getItem("heartqa.theme") === "night");
		R(x, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let S = /* @__PURE__ */ F(!1), C = /* @__PURE__ */ F(""), w = /* @__PURE__ */ F(!1), T = /* @__PURE__ */ Ct(null), E = /* @__PURE__ */ F(""), D = /* @__PURE__ */ F(!1), O = X(() => HT(T.value?.url)), ee = X(() => UT(T.value?.reading_url)), k = X(() => !!T.value?.url && !O.value || !!T.value?.reading_url && !ee.value), A = sC(), j = A.channel(), M = 0;
		async function te(e) {
			let t = j.start(), n = ++M;
			if (T.value = null, E.value = "", D.value = !e, w.value = !0, !e) t.end();
			else try {
				let r = await $("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === M && w.value && (T.value = r);
			} catch (e) {
				t.current() && n === M && w.value && !ZS(e) && (E.value = e.message);
			}
		}
		function N() {
			w.value = !1, M++, j.cancel();
		}
		function ne(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && te(t);
		}
		async function re() {
			C.value = "";
			try {
				await zC(), S.value = !0;
			} catch (e) {
				C.value = e.message;
			}
		}
		function ie() {
			v.value = !1, N(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), S.value && zC().catch(gC);
		}
		function ae(e) {
			e.key === "Escape" && (v.value = !1);
		}
		return R(p, (e) => document.title = e + " · 心知", { immediate: !0 }), za(() => {
			window.addEventListener("hashchange", ie), window.addEventListener("keydown", ae), d = zT(), CC().catch(gC).finally(() => {
				m.value = !0, re();
			});
		}), Ua(() => {
			A.dispose(), window.removeEventListener("hashchange", ie), window.removeEventListener("keydown", ae), d?.();
		}), (e, d) => (H(), W(I(nx), {
			"delay-duration": 350,
			"skip-delay-duration": 600
		}, {
			default: L(() => [
				Y(Rw, {
					dark: x.value,
					quiet: b.value,
					mode: l.value,
					onRenderer: d[0] ||= (e) => u.value = e
				}, null, 8, [
					"dark",
					"quiet",
					"mode"
				]),
				m.value ? c.value ? (H(), W(Ow, {
					key: 1,
					quiet: b.value,
					dark: x.value,
					onTheme: d[1] ||= (e) => x.value = !x.value
				}, null, 8, ["quiet", "dark"])) : (H(), U("div", {
					key: 2,
					class: o(["shell", {
						collapsed: _.value && !I(h),
						drawer: v.value
					}]),
					onClick: ne
				}, [
					v.value ? (H(), U("div", {
						key: 0,
						class: "veil",
						onClick: d[2] ||= (e) => v.value = !1
					})) : q("", !0),
					G("aside", {
						class: "side",
						id: "sidebar",
						inert: I(h) && !v.value
					}, [
						G("a", {
							class: "wordmark",
							href: s("ask"),
							onClick: d[3] ||= (e) => v.value = !1
						}, [Y(JC), d[10] ||= G("span", null, [K("心知 "), G("em", null, "HeartQA")], -1)], 8, Dz),
						G("nav", Oz, [(H(!0), U(J, null, B(t.value, ([e, t]) => (H(), U("section", { key: e }, [G("h3", null, P(e), 1), (H(!0), U(J, null, B(t, ([e, t, n]) => (H(), U("a", {
							key: e,
							href: s(e),
							onClick: d[4] ||= (e) => v.value = !1,
							title: t,
							"aria-label": t,
							"aria-current": i.value.page === e ? "page" : void 0
						}, [(H(), W(jr(n), { size: 20 })), G("span", null, P(t), 1)], 8, kz))), 128))]))), 128))]),
						G("div", Az, [I(cC).inventory ? (H(), U("section", jz, [G("h3", null, [Y(I(ol), { size: 16 }), d[11] ||= K("本地知识库", -1)]), (H(!0), U(J, null, B([
							["知识实体", I(cC).inventory.entities],
							["图谱关系", I(cC).inventory.relations],
							["证据段落", I(cC).inventory.passages]
						], ([e, t]) => (H(), U("p", { key: e }, [G("span", null, P(e), 1), G("b", null, [Y(I(NT), {
							value: t,
							locales: "en-US",
							animated: !b.value,
							"aria-label": t.toLocaleString("en-US")
						}, null, 8, [
							"value",
							"animated",
							"aria-label"
						])])]))), 128))])) : q("", !0), G("a", Mz, [
							Y(I(Kc), { size: 18 }),
							d[12] ||= G("span", null, "接口文档", -1),
							Y(I(Wc), { size: 15 })
						])])
					], 8, Ez),
					G("div", Nz, [
						G("header", Pz, [
							Y(nw, { text: y.value }, {
								default: L(() => [G("button", {
									class: "plain",
									"aria-label": "切换侧栏",
									"aria-controls": "sidebar",
									"aria-expanded": I(h) ? v.value : !_.value,
									onClick: d[5] ||= (e) => I(h) ? v.value = !v.value : _.value = !_.value
								}, [Y(I(El), { size: 19 })], 8, Fz)]),
								_: 1
							}, 8, ["text"]),
							G("div", Iz, [
								G("span", null, P(f.value[0]), 1),
								Y(I(nl), { size: 15 }),
								G("strong", null, P(p.value), 1)
							]),
							G("div", Lz, [
								Y(IT, {
									groups: t.value,
									href: s
								}, null, 8, ["groups"]),
								G("a", {
									class: "account-link",
									href: s(I(vC) ? "profile" : "login"),
									title: I(vC)?.username || "登录 / 注册"
								}, [Y(I(Jl), { size: 16 }), G("span", null, P(I(vC)?.nickname || "登录"), 1)], 8, Rz),
								u.value && u.value !== "css" ? (H(), U("span", {
									key: 0,
									class: "gpu-pill",
									title: "液态玻璃着色器后端：" + u.value.toUpperCase()
								}, [d[13] ||= G("i", null, null, -1), K(P(b.value ? "静谧" : u.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, zz)) : q("", !0),
								G("span", { class: o(["online", { offline: I(cC).neo4j !== "ready" }]) }, [d[14] ||= G("i", null, null, -1), K(P(I(cC).neo4j === "ready" ? "图谱在线" : S.value ? "文档模式" : "连接中"), 1)], 2),
								Y(nw, { text: x.value ? "浅色模式" : "深色模式" }, {
									default: L(() => [G("button", {
										class: "plain",
										onClick: d[6] ||= (e) => x.value = !x.value,
										"aria-label": x.value ? "浅色模式" : "深色模式"
									}, [(H(), W(jr(x.value ? I(Wl) : I(Tl)), { size: 19 }))], 8, Bz)]),
									_: 1
								}, 8, ["text"]),
								Y(nw, { text: "使用说明" }, {
									default: L(() => [G("button", {
										class: "plain",
										"aria-label": "使用说明",
										onClick: d[7] ||= (e) => te()
									}, [Y(I(il), { size: 20 })])]),
									_: 1
								})
							])
						]),
						G("main", Vz, [!S.value && C.value ? (H(), U("section", Hz, [G("p", null, P(C.value), 1), G("button", { onClick: re }, "重新连接")])) : S.value ? q("", !0) : (H(), U("div", Uz, [Y(I(Bc), { class: "breath" }), d[15] ||= K(" 正在连接本地知识库…", -1)])), Y(Gs, {
							name: "page",
							mode: "out-in"
						}, {
							default: L(() => [S.value ? (H(), W(jr(a[i.value.page]), {
								class: "workspace-page",
								key: I(n) || r.value,
								route: i.value
							}, null, 8, ["route"])) : q("", !0)]),
							_: 1
						})]),
						G("footer", Wz, [
							Y(I(Rl), { size: 15 }),
							d[16] ||= K("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
							d[17] ||= G("a", {
								href: "https://obophenotype.github.io/human-phenotype-ontology/",
								target: "_blank",
								rel: "noopener"
							}, "HPO 2026-12-09 ↗", -1)
						])
					]),
					Y(I(qp), {
						open: w.value,
						"onUpdate:open": d[9] ||= (e) => !e && N()
					}, {
						default: L(() => [Y(I(th), null, {
							default: L(() => [Y(I($m), { class: "reference-overlay" }), Y(I(Zm), {
								id: "details",
								class: "reference-modal",
								"aria-describedby": void 0
							}, {
								default: L(() => [G("div", Gz, [Y(I(Jp), {
									class: "plain close",
									"aria-label": "关闭"
								}, {
									default: L(() => [Y(I(Xl), { size: 20 })]),
									_: 1
								}), D.value ? (H(), U(J, { key: 0 }, [
									Y(I(nh), null, {
										default: L(() => [...d[18] ||= [K("使用心知", -1)]]),
										_: 1
									}),
									G("label", null, [qn(G("input", {
										type: "checkbox",
										"onUpdate:modelValue": d[8] ||= (e) => b.value = e
									}, null, 512), [[gc, b.value]]), d[19] ||= K(" 减少动画效果", -1)]),
									d[20] ||= G("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
									d[21] ||= G("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
									d[22] ||= G("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
									G("p", Kz, " 本机已发布 " + P(I(cC).published_sources) + " 条来源记录，包含 " + P(I(cC).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
								], 64)) : T.value ? (H(), U(J, { key: 1 }, [
									G("span", qz, P(T.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
									Y(I(nh), null, {
										default: L(() => [K(P(T.value.title), 1)]),
										_: 1
									}),
									G("p", Jz, P(T.value.publisher) + " / " + P(T.value.section), 1),
									d[25] ||= G("h3", { class: "line" }, "知识摘要", -1),
									G("p", null, P(T.value.summary), 1),
									d[26] ||= G("h3", null, "原文短摘", -1),
									G("blockquote", null, P(T.value.excerpt), 1),
									T.value.source.startsWith("hpo_") ? (H(), U("p", Yz, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : q("", !0),
									G("p", Xz, [
										K(" 资料版本 v" + P(T.value.version) + " · 第 " + P(T.value.id.split(".").pop()) + " 段", 1),
										d[23] ||= G("br", null, null, -1),
										K("版本编号　" + P(T.value.revision), 1)
									]),
									G("div", Zz, [
										ee.value ? (H(), U("a", {
											key: 0,
											class: "btn",
											href: ee.value
										}, "对照教材原段", 8, Qz)) : q("", !0),
										O.value ? (H(), U("a", {
											key: 1,
											class: "primary btn",
											target: "_blank",
											rel: "noreferrer",
											href: O.value
										}, [d[24] ||= K("访问来源网站 ", -1), Y(I(cl), { size: 15 })], 8, $z)) : q("", !0),
										k.value ? (H(), U("span", eB, "来源链接不符合 HTTPS 安全规则，未显示。")) : q("", !0)
									])
								], 64)) : (H(), U(J, { key: 2 }, [Y(I(nh), null, {
									default: L(() => [...d[27] ||= [K("引用详情", -1)]]),
									_: 1
								}), G("p", tB, P(E.value || "正在回读当前发布版本…"), 1)], 64))])]),
								_: 1
							})]),
							_: 1
						})]),
						_: 1
					}, 8, ["open"])
				], 2)) : (H(), U("div", Tz, "正在连接心知…")),
				Y(I(YS), {
					class: "heartqa-toaster",
					theme: x.value ? "dark" : "light",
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
}, [["__scopeId", "data-v-5f362972"]]);
Z(), Dc(nB).mount("#app");
