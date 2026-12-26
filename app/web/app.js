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
	return e.replace(we, (e) => e.startsWith("/*") ? "" : e).split(Se).forEach((e) => {
		if (e) {
			let n = e.split(Ce);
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
var g, _, v, y, b, x, S, C, w, T, E, D, O, k, A, j, M, N, ee, te, ne, re, ie, ae, oe, se, ce, le, ue, de, fe, pe, me, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, De, P, Oe, ke, Ae = t((() => {
	g = {}, _ = [], v = () => {}, y = () => !1, b = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), x = (e) => e.startsWith("onUpdate:"), S = Object.assign, C = (e, t) => {
		let n = e.indexOf(t);
		n > -1 && e.splice(n, 1);
	}, w = Object.prototype.hasOwnProperty, T = (e, t) => w.call(e, t), E = Array.isArray, D = (e) => ne(e) === "[object Map]", O = (e) => ne(e) === "[object Set]", k = (e) => ne(e) === "[object Date]", A = (e) => typeof e == "function", j = (e) => typeof e == "string", M = (e) => typeof e == "symbol", N = (e) => typeof e == "object" && !!e, ee = (e) => (N(e) || A(e)) && A(e.then) && A(e.catch), te = Object.prototype.toString, ne = (e) => te.call(e), re = (e) => ne(e).slice(8, -1), ie = (e) => ne(e) === "[object Object]", ae = (e) => j(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, oe = /* @__PURE__ */ r(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), se = 1e4, ce = (e) => {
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
		let t = j(e) ? Number(e) : NaN;
		return isNaN(t) ? e : t;
	}, xe = () => be ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, Se = /;(?![^(]*\))/g, Ce = /:([^]+)/, we = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g, Te = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", Ee = /* @__PURE__ */ r(Te), De = (e) => !!(e && e.__v_isRef === !0), P = (e) => j(e) ? e : e == null ? "" : E(e) || N(e) && (e.toString === te || !A(e.toString)) ? De(e) ? P(e.value) : JSON.stringify(e, Oe, 2) : String(e), Oe = (e, t) => De(t) ? Oe(e, t.value) : D(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[ke(t, r) + " =>"] = n, e), {}) } : O(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => ke(e)) } : M(t) ? ke(t) : N(t) && !E(t) && !ie(t) ? String(t) : t, ke = (e, t = "") => M(e) ? `Symbol(${e.description ?? t})` : e;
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
				(n === "length" || n === Qt || !M(n) && n >= e) && s(t);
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
	M(e) || (e = String(e));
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
	if (!N(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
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
	return A(e) ? e() : I(e);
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
	return /* @__PURE__ */ St(e) ? e : A(e) ? new Dn(e) : N(e) && arguments.length > 1 ? jt(e, t, n) : /* @__PURE__ */ F(e);
}
function jt(e, t, n) {
	return new En(e, t, n);
}
// @__NO_SIDE_EFFECTS__
function Mt(e, t, n = !1) {
	let r, i;
	return A(e) ? r = e : (r = e.get, i = e.set), new On(r, i, n);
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
		if (A(e)) return c ? c(e, 2) : e();
	})) : d = A(e) ? t ? c ? () => c(e, 2) : e : () => {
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
	if (t <= 0 || !N(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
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
	}, en = Array.prototype, tn = /* @__PURE__ */ r("__proto__,__v_isRef,__isVue"), nn = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(M)), rn = class {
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
			if ((M(t) ? nn.has(t) : tn(t)) || (r || qe(e, "get", t), i)) return o;
			if (/* @__PURE__ */ St(o)) {
				let e = a && ae(t) ? o : o.value;
				return r && N(e) ? /* @__PURE__ */ pt(e) : e;
			}
			return N(o) ? r ? /* @__PURE__ */ pt(o) : /* @__PURE__ */ dt(o) : o;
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
			return M(t) && nn.has(t) || qe(e, "has", t), n;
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
	}, sn = /* @__PURE__ */ new an(), cn = /* @__PURE__ */ new on(), ln = /* @__PURE__ */ new an(!0), un = /* @__PURE__ */ new on(!0), dn = (e) => e, fn = (e) => Reflect.getPrototypeOf(e), pn = { get: /* @__PURE__ */ lt(!1, !1) }, mn = { get: /* @__PURE__ */ lt(!1, !0) }, hn = { get: /* @__PURE__ */ lt(!0, !1) }, gn = { get: /* @__PURE__ */ lt(!0, !0) }, _n = /* @__PURE__ */ new WeakMap(), vn = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ new WeakMap(), bn = /* @__PURE__ */ new WeakMap(), xn = (e) => N(e) ? /* @__PURE__ */ dt(e) : e, Sn = (e) => N(e) ? /* @__PURE__ */ pt(e) : e, Cn = class {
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
			this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = M(t) ? t : String(t), this._raw = /* @__PURE__ */ bt(e);
			let r = !0, i = e;
			if (!E(e) || M(this._key) || !ae(this._key)) do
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
	if (A(e)) {
		let i = Nn(e, t, n, r);
		return i && ee(i) && i.catch((e) => {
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
	let t = sa || oa;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function Rn(e) {
	let t = na + 1, n = ta.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = ta[r], a = la(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function zn(e) {
	if (!(e.flags & 1)) {
		let t = la(e), n = ta[ta.length - 1];
		!n || !(e.flags & 2) && t >= la(n) ? ta.push(e) : ta.splice(Rn(t), 0, e), e.flags |= 1, Bn();
	}
}
function Bn() {
	sa ||= oa.then(Gn);
}
function Vn(e) {
	if (!E(e)) ia && e.id === -1 ? ia.splice(aa + 1, 0, e) : e.flags & 1 || (ra.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) ra.push(e[t]);
	Bn();
}
function Hn(e, t, n, r = na + 1) {
	for (; r < ta.length; r++) {
		let n = ta[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			ta.splice(r, 1), r = e ? r - 1 : na, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Un(e, t, n = 0) {
	if (ra.length) {
		let e = ra, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < ra.length; i++) {
				let a = ra[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? ra[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => la(e) - la(t));
		if (ra.length = r, ia) {
			for (let e = 0; e < i.length; e++) ia.push(i[e]);
			return;
		}
		for (ia = i, aa = 0; aa < ia.length; aa++) {
			let e = ia[aa];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		ia = null, aa = 0;
	}
}
function Wn(e, t) {
	if (ca) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(ra);
	e(), ca = !0;
	try {
		Hn(void 0, t), Un(void 0, n, t);
	} finally {
		ca = !1;
	}
}
function Gn(e) {
	try {
		for (na = 0; na < ta.length; na++) {
			let e = ta[na];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Nn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; na < ta.length; na++) {
			let e = ta[na];
			e && (e.flags &= -2);
		}
		na = -1, ta.length = 0, Un(e), sa = null, (ta.length || ra.length) && Gn(e);
	}
}
function Kn(e) {
	let t = ua;
	return ua = e, da = e && e.type.__scopeId || null, t;
}
function L(e, t = ua, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Oi(-1);
		let i = Kn(t), a = Co.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Co.length; e > a; e--) Di();
			Kn(i), r._d && Oi(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function R(e, t) {
	if (ua === null) return e;
	let n = Yi(ua), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = g] = t[e];
		i && (A(i) && (i = {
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
function qn(e, t, n, r) {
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
function Jn(e, t) {
	if (Ao) {
		let n = Ao.provides, r = Ao.parent && Ao.parent.provides;
		r === n && (n = Ao.provides = Object.create(r)), n[e] = t;
	}
}
function Yn(e, t, n = !1) {
	let r = jo();
	if (r || $a) {
		let i = $a ? $a._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && A(t) ? t.call(r && r.proxy) : t;
	}
}
function Xn(e, t) {
	return $n(e, null, t);
}
function Zn(e, t) {
	return $n(e, null, { flush: "post" });
}
function Qn(e, t) {
	return $n(e, null, { flush: "sync" });
}
function z(e, t, n) {
	return $n(e, t, n);
}
function $n(e, t, n = g) {
	let { immediate: r, deep: i, flush: a, once: o } = n, s = S({}, n), c = t && r || !t && a !== "post", l;
	if (Io) {
		if (a === "sync") {
			let e = pa();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = v, e.resume = v, e.pause = v, e;
		}
	}
	let u = Ao;
	s.call = (e, t, n) => Pn(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, _o(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : zn(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Pt(e, t, s);
	return Io && (l ? l.push(f) : c && f()), f;
}
function er(e, t, n) {
	let r = this.proxy, i = j(e) ? e.includes(".") ? tr(r, e) : () => r[e] : e.bind(r, r), a;
	A(t) ? a = t : (a = t.handler, n = t);
	let o = Po(this), s = $n(i, a.bind(r), n);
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
	if (d && r(o, t, n), !ma.has(e) && (!d || _a(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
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
	let m = t.target = xa(t.props, c), h = _a(t.props);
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
	return a[ha] = o, e && (r(a, e, i), r(o, e, i)), o;
}
function or() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return Ia(() => {
		e.isMounted = !0;
	}), za(() => {
		e.isUnmounting = !0;
	}), e;
}
function sr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== xo) {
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
			t[wa] && t[wa](!0);
			let a = b[y];
			if (a && ji(e, a)) {
				let e = a.el[wa];
				if (!e) {
					let t = mr(a);
					e = t && t.el[wa];
				}
				e && e();
			}
			x(r, [t]);
		},
		enter(e) {
			if (e[wa]) {
				C.delayedLeave && C.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = g || c, r = _ || l, a = v || u;
				else return;
			}
			let o = !1;
			e[Ta] = (t) => {
				o || (o = !0, x(t ? a : r, [e]), C.delayedLeave && C.delayedLeave(), e[Ta] = void 0);
			};
			let s = e[Ta].bind(null, !1);
			t ? S(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Ta] && t[Ta](!0), n.isUnmounting) return r();
			x(d, [t]);
			let a = !1;
			t[wa] = (n) => {
				a || (a = !0, r(), x(n ? m : p, [t]), t[wa] = void 0, b[i] === e && delete b[i]);
			};
			let o = t[wa].bind(null, !1);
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
	if (Na(e)) return e = Pi(e), e.children = null, e;
}
function dr(e) {
	if (!Na(e)) return ga(e.type) && e.children ? sr(e.children) : e;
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
		fr(ga(n.type) && dr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && fr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === Y && E(e.children)) {
		let n = ai(e.children, !1);
		n && fr(n, t);
	}
}
function pr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === Y ? (o.patchFlag & 128 && i++, r = r.concat(pr(o.children, t, s))) : (t || o.type !== xo) && r.push(s == null ? o : Pi(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function mr(e) {
	if (e.component) return mr(e.component.subTree);
	if (e.type === Y) {
		let t = E(e.children) && ai(e.children, !1);
		return t ? mr(t) : void 0;
	}
	if (e.type !== xo) return e;
}
// @__NO_SIDE_EFFECTS__
function B(e, t) {
	return A(e) ? /* @__PURE__ */ S({ name: e.name }, t, { setup: e }) : e;
}
function hr() {
	let e = jo();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function gr(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function _r(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
function vr(e, t, n, r, i = !1) {
	if (E(e)) {
		e.forEach((e, a) => vr(e, t && (E(t) ? t[a] : t), n, r, i));
		return;
	}
	if (Ma(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && vr(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Yi(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === g ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ bt(d), p = d === g ? y : (e) => !_r(u, e) && T(f, e), m = (e, t) => !(t && _r(u, t));
	if (l != null && l !== c) {
		if (yr(t), j(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ St(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (A(c)) Nn(c, s, 12, [o, u]);
	else {
		let t = j(c), r = /* @__PURE__ */ St(c);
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
					s(), Aa.delete(e);
				};
				t.id = -1, Aa.set(e, t), _o(t, n);
			} else yr(e), s();
		}
	}
}
function yr(e) {
	let t = Aa.get(e);
	t && (t.flags |= 8, Aa.delete(e));
}
function br(e, t) {
	if (ja(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (ja(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
// @__NO_SIDE_EFFECTS__
function xr(e) {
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
	return /* @__PURE__ */ B({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => br(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = Ao;
			if (gr(e), u) return () => Sr(u, e);
			let t = (t) => {
				l = null, Fn(t, e, 13, !r, !0);
			};
			if (s && e.suspense || Io) return p().then((t) => () => Sr(t, e)).catch((e) => (t(e), () => r ? X(r, { error: e }) : null));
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
				e.isUnmounted || (a.value = !0, e.parent && Na(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Sr(u, e);
				if (c.value && r) return X(r, { error: c.value });
				if (n && !d.value) return Sr(n, e);
			};
		}
	});
}
function Sr(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = X(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
function Cr(e, t) {
	Tr(e, "a", t);
}
function wr(e, t) {
	Tr(e, "da", t);
}
function Tr(e, t, n = Ao) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (Dr(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) Na(e.parent.vnode) && Er(r, t, n, e), e = e.parent;
	}
}
function Er(e, t, n, r) {
	let i = Dr(t, e, r, !0), a = Dr("um", () => C(r[t], i), n);
	a.flags = 16;
}
function Dr(e, t, n = Ao, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			Ue();
			let i = Po(n), a = Pn(t, n, e, r);
			return i(), We(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
function Or(e, t = Ao) {
	Dr("ec", e, t);
}
function kr(e) {
	return j(e) ? Ar(Wa, e, !1) || e : e || Ga;
}
function Ar(e, t, n = !0, r = !1) {
	let i = ua || Ao;
	if (i) {
		let n = i.type;
		if (e === Wa) {
			let e = Xi(n, !1);
			if (e && (e === t || e === ue(t) || e === pe(ue(t)))) return n;
		}
		let a = jr(i[e] || n[e], t) || jr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function jr(e, t) {
	return e && (e[t] || e[ue(t)] || e[pe(ue(t))]);
}
function V(e, t, n, r) {
	let i, a = n && n[r], o = E(e);
	if (o || j(e)) {
		let n = o && /* @__PURE__ */ gt(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ vt(e), s = /* @__PURE__ */ _t(e), e = Ze(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Sn(xn(e[n])) : xn(e[n]) : e[n], n, void 0, a && a[n]);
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
function H(e, t, n, r, i, a) {
	if (n ??= {}, ua.ce || ua.parent && Ma(ua.parent) && ua.parent.ce) {
		let e = a != null && n.key == null ? S({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), U(), G(Y, null, [X("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Co.length;
	U();
	let c;
	try {
		let i = o && Mr(o(n)), s = n.key || a || i && i.key;
		c = G(Y, { key: (s && !M(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Co.length; e > s; e--) Di();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Mr(e) {
	return e.some((e) => !Ai(e) || !(e.type === xo || e.type === Y && !Mr(e.children))) ? e : null;
}
function Nr(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : me(r)] = e[r];
	return n;
}
function Pr() {
	return Fr("useAttrs").attrs;
}
function Fr(e) {
	let t = jo();
	return t.setupContext ||= Ji(t);
}
function Ir(e) {
	return E(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Lr(e, t) {
	let n = Ir(e);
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
function Rr(e, t) {
	return !e || !t ? e || t : E(e) && E(t) ? e.concat(t) : S({}, Ir(e), Ir(t));
}
function zr(e) {
	let t = Ur(e), n = e.proxy, r = e.ctx;
	Xa = !1, t.beforeCreate && Vr(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: y, destroyed: b, unmounted: x, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: D, expose: O, inheritAttrs: k, components: j, directives: M, filters: ee } = t;
	if (l && Br(l, r, null), o) for (let e in o) {
		let t = o[e];
		A(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		N(t) && (e.data = /* @__PURE__ */ dt(t));
	}
	if (Xa = !0, a) for (let e in a) {
		let t = a[e], i = A(t) ? t.bind(n, n) : A(t.get) ? t.get.bind(n, n) : v, o = !A(t) && A(t.set) ? t.set.bind(n) : v, s = Z({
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
	if (s) for (let e in s) Hr(s[e], r, n, e);
	if (c) {
		let e = A(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Jn(t, e[t]);
		});
	}
	u && Vr(u, e, "c");
	function te(e, t) {
		E(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (te(Fa, d), te(Ia, f), te(La, p), te(Ra, m), te(Cr, h), te(wr, g), te(Or, T), te(Ua, C), te(Ha, w), te(za, y), te(Ba, x), te(Va, D), E(O)) {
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
	S && e.render === v && (e.render = S), k != null && (e.inheritAttrs = k), j && (e.components = j), M && (e.directives = M), D && gr(e);
}
function Br(e, t, n = v) {
	E(e) && (e = qr(e));
	for (let n in e) {
		let r = e[n], i;
		i = N(r) ? "default" in r ? Yn(r.from || n, r.default, !0) : Yn(r.from || n) : Yn(r), /* @__PURE__ */ St(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Vr(e, t, n) {
	Pn(E(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Hr(e, t, n, r) {
	let i = r.includes(".") ? tr(n, r) : () => n[r];
	if (j(e)) {
		let n = t[e];
		A(n) && z(i, n);
	} else if (A(e)) z(i, e.bind(n));
	else if (N(e)) {
		if (E(e)) e.forEach((e) => Hr(e, t, n, r));
		else {
			let r = A(e.handler) ? e.handler.bind(n) : t[e.handler];
			A(r) && z(i, r, e);
		}
	}
}
function Ur(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Wr(c, e, o, !0)), Wr(c, t, o)), N(t) && a.set(t, c), c;
}
function Wr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Wr(e, a, n, !0), i && i.forEach((t) => Wr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Za[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
function Gr(e, t) {
	return t ? e ? function() {
		return S(A(e) ? e.call(this, this) : e, A(t) ? t.call(this, this) : t);
	} : t : e;
}
function Kr(e, t) {
	return Yr(qr(e), qr(t));
}
function qr(e) {
	if (E(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Jr(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Yr(e, t) {
	return e ? S(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Xr(e, t) {
	return e ? E(e) && E(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : S(/* @__PURE__ */ Object.create(null), Ir(e), Ir(t ?? {})) : t;
}
function Zr(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = S(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Jr(e[r], t[r]);
	return n;
}
function Qr() {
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
function $r(e, t) {
	return function(n, r = null) {
		A(n) || (n = S({}, n)), r != null && !N(r) && (r = null);
		let i = Qr(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: Qa++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Vo,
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
					let u = c._ceVNode || X(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Yi(u.component);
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
				let t = $a;
				$a = c;
				try {
					return e();
				} finally {
					$a = t;
				}
			}
		};
		return c;
	};
}
function ei(e, t, n = g) {
	let r = jo(), i = ue(t), a = fe(t), o = eo(e, i), s = Ot((o, s) => {
		let c, l = g, u;
		return Qn(() => {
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
function ti(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || g, i = n, a = t.startsWith("update:"), o = a && eo(r, t.slice(7));
	o && (o.trim && (i = n.map((e) => j(e) ? e.trim() : e)), o.number && (i = i.map(ve)));
	let s, c = r[s = me(t)] || r[s = me(ue(t))];
	!c && a && (c = r[s = me(fe(t))]), c && Pn(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Pn(l, e, 6, i);
	}
}
function ni(e, t, n = !1) {
	let r = n ? to : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!A(e)) {
		let r = (e) => {
			let n = ni(e, t, !0);
			n && (s = !0, S(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (N(e) && r.set(e, null), null) : (E(a) ? a.forEach((e) => o[e] = null) : S(o, a), N(e) && r.set(e, o), o);
}
function ri(e, t) {
	return !e || !b(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), T(e, t[0].toLowerCase() + t.slice(1)) || T(e, fe(t)) || T(e, t));
}
function ii(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = Kn(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = Ii(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = Ii(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : no(s);
		}
	} catch (t) {
		Co.length = 0, Fn(t, e, 1), _ = X(xo);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(x) && (v = ro(v, a)), y = Pi(y, v, !1, !0));
	}
	return n.dirs && (y = Pi(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && fr(ga(y.type) && dr(y) || y, n.transition), _ = y, Kn(g), _;
}
function ai(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (Ai(r)) {
			if (r.type !== xo || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
function oi(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? si(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (ci(o, r, n) && !ri(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || si(r, o, l) : !!o;
	return !1;
}
function si(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!T(e, a) || ci(t, e, a) && !ri(n, a)) return !0;
	}
	return !1;
}
function ci(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && N(r) && N(i) ? !p(r, i) : r !== i;
}
function li({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
function ui(e, t, n, r = !1) {
	let i = {}, a = ao();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), fi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ ft(i) : e.type.props ? i : a, e.attrs = a;
}
function di(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ bt(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ri(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (T(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = ue(o);
						i[t] = pi(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		fi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (T(t, a) || (r = fe(a)) !== a && T(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = pi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && T(t, e) || (delete a[e], l = !0);
	}
	l && Je(e.attrs, "set", "");
}
function fi(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (oe(c)) continue;
		let l = t[c], u;
		i && T(i, u = ue(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : ri(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ bt(n), r = s || g;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = pi(i, t, s, r[s], e, !T(r, s));
		}
	}
	return o;
}
function pi(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = T(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && A(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Po(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === fe(n)) && (r = !0));
	}
	return r;
}
function mi(e, t, n = !1) {
	let r = n ? so : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!A(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = mi(e, t, !0);
			S(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return N(e) && r.set(e, _), _;
	if (E(a)) for (let e = 0; e < a.length; e++) {
		let t = ue(a[e]);
		hi(t) && (o[t] = g);
	}
	else if (a) for (let e in a) {
		let t = ue(e);
		if (hi(t)) {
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
function hi(e) {
	return e[0] !== "$" && !oe(e);
}
function gi(e) {
	return _i(e);
}
function _i(e, t) {
	let n = xe();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = v, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !ji(e, t) && (r = pe(e), ce(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === _ && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case bo:
				y(e, t, n, r);
				break;
			case xo:
				b(e, t, n, r);
				break;
			case So:
				e ?? x(t, n, r, o);
				break;
			case Y:
				j(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? M(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, he);
		}
		u != null && i ? vr(u, e && e.ref, a, t || e, !t) : u == null && e && e.ref != null && vr(e.ref, null, a, e, !0);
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
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, vi(e, c), l, d), _ && qn(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !oe(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Bi(p, i, e);
		}
		_ && qn(e, null, i, "beforeMount");
		let v = bi(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[yo] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && _o(() => {
			try {
				p && Bi(p, i, e), v && g.enter(f), _ && qn(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || vo(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Li(e[l]) : Ii(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, O = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || g, m = t.props || g, h;
		if (n && yi(n, !1), (h = m.onVnodeBeforeUpdate) && Bi(h, n, t, e), f && qn(t, e, n, "beforeUpdate"), n && yi(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? k(e.dynamicChildren, d, c, n, r, vi(t, i), o) : s || re(e, t, c, null, n, r, vi(t, i), o, !1), l > 0) {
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
		((h = m.onVnodeUpdated) || f) && _o(() => {
			h && Bi(h, n, t, e), f && qn(t, e, n, "updated");
		}, r);
	}, k = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ti(c), f = u && (c.type === Y || !ji(c, l) || c.shapeFlag & 198) ? d(u) : n;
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
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (k(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && xi(e, t, !0)) : re(e, t, n, f, a, o, c, l, u);
	}, M = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : N(t, n, r, i, a, o, c) : ee(e, t, c);
	}, N = (e, t, n, r, i, a, o) => {
		let s = e.component = Hi(e, r, i);
		if (Na(e) && (s.ctx.renderer = he), Wi(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, te, o, a), !e.el) {
				let r = s.subTree = X(xo);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else te(s, e, t, n, i, a, o);
	}, ee = (e, t, n) => {
		let r = t.component = e.component;
		if (oi(e, t, n)) {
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
					let n = Ci(e);
					if (n) {
						t && (t.el = c.el, ne(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? _o(t, i) : l());
							};
							t.flags = 48, _o(t, i);
						});
						return;
					}
				}
				let u = t, f;
				yi(e, !1), t ? (t.el = c.el, ne(e, t, o)) : t = c, n && ge(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Bi(f, s, t, c), yi(e, !0);
				let p = ii(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || Ti(m)), pe(m), e, i, a), t.el = p.el, u === null && li(e, p.el), r && _o(r, i), (f = t.props && t.props.onVnodeUpdated) && _o(() => Bi(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Ma(t);
				if (yi(e, !1), l && ge(l), !m && (o = c && c.onVnodeBeforeMount) && Bi(o, d, t), yi(e, !0), s && ve) {
					let t = () => {
						e.subTree = ii(e), ve(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ii(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && _o(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					_o(() => Bi(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Ma(d.vnode) && d.vnode.shapeFlag & 256) && e.a && _o(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Bt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => zn(u), yi(e, !0), l();
	}, ne = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, di(e, t.props, r, n), go(e, t.children, n), Ue(), Hn(e), We();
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
			let r = t[f] = c ? Li(t[f]) : Ii(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? fe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? Li(t[l]) : Ii(t[l]);
			if (ji(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? Li(t[f]) : Ii(t[f]);
			if (ji(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? Li(t[l]) : Ii(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) ce(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? Li(t[l]) : Ii(t[l]);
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
				else for (v = m; v <= f; v++) if (C[v - m] === 0 && ji(r, t[v])) {
					u = v;
					break;
				}
				u === void 0 ? ce(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? Si(C) : _;
			for (v = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Ti(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (v < 0 || l !== w[v] ? se(d, n, p, 2) : v--);
			}
		}
	}, se = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) se(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, he);
		else if (c === Y) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) se(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === So) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[wa] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), _o(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[wa];
					s._isLeaving && s[wa](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, ce = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (Ue(), vr(s, null, n, e, !0), We()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Ma(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Bi(_, t, e), u & 6) de(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && qn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, he, r) : l && !l.hasOnce && (a !== Y || d > 0 && d & 64) ? fe(l, t, n, !1, !0) : (a === Y && d & 384 || !i && u & 16) && fe(c, t, n), r && le(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && _o(() => {
			_ && Bi(_, t, e), h && qn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, le = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === Y;
		if (o && !a) {
			ue(n, r);
			return;
		}
		if (t === So) {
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
		wi(c), wi(l), r && ge(r), i.stop(), a ? (a.flags |= 8, ce(o, e, t, n)) : o && (o.transition = e.vnode.transition, ce(o, e, t, n)), s && _o(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, _o(u, t);
	}, fe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) ce(e[o], t, n, r, i);
	}, pe = (e) => {
		if (e.shapeFlag & 6) return pe(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[ha];
		return n ? f(n) : t;
	}, me = (e, t, n) => {
		Wn(() => {
			e == null ? t._vnode && ce(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Vi());
	}, he = {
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
	}, _e, ve;
	return t && ([_e, ve] = t(he)), {
		render: me,
		hydrate: _e,
		createApp: $r(me, _e)
	};
}
function vi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function yi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function bi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function xi(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (E(r) && E(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Li(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && xi(t, a)), a.type === bo && (a.patchFlag === -1 && (a = i[e] = Li(a)), a.el = t.el), a.type === xo && !a.el && (a.el = t.el);
	}
}
function Si(e) {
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
function Ci(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : Ci(t);
}
function wi(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ti(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ti(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ti(n.activeBranch) : null;
}
function Ei(e, t) {
	t && t.pendingBranch ? E(e) ? t.effects.push(...e) : t.effects.push(e) : Vn(e);
}
function U(e = !1) {
	Co.push(wo = e ? null : []);
}
function Di() {
	Co.pop(), wo = Co[Co.length - 1] || null;
}
function Oi(e, t = !1) {
	To += e, e < 0 && wo && t && (wo.hasOnce = !0);
}
function ki(e) {
	return e.dynamicChildren = To > 0 ? wo || _ : null, Di(), To > 0 && wo && wo.push(e), e;
}
function W(e, t, n, r, i, a) {
	return ki(K(e, t, n, r, i, a, !0));
}
function G(e, t, n, r, i) {
	return ki(X(e, t, n, r, i, !0));
}
function Ai(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function ji(e, t) {
	return e.type === t.type && e.key === t.key;
}
function K(e, t = null, n = null, r = 0, i = null, a = e === Y ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Eo(t),
		ref: t && Do(t),
		scopeId: da,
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
		ctx: ua
	};
	return s ? (Ri(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= j(n) ? 8 : 16), To > 0 && !o && wo && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && wo.push(c), c;
}
function Mi(e, t = null, n = null, r = 0, a = null, s = !1) {
	if (e && e !== Ga || (e = xo), Ai(e)) {
		let r = Pi(e, t, !0);
		return n && Ri(r, n), To > 0 && !s && wo && (r.shapeFlag & 6 ? wo[wo.indexOf(e)] = r : wo.push(r)), r.patchFlag = -2, r;
	}
	if (Zi(e) && (e = e.__vccOpts), t) {
		t = Ni(t);
		let { class: e, style: n } = t;
		e && !j(e) && (t.class = o(e)), N(n) && (/* @__PURE__ */ yt(n) && !E(n) && (n = S({}, n)), t.style = i(n));
	}
	let c = j(e) ? 1 : vo(e) ? 128 : ga(e) ? 64 : N(e) ? 4 : A(e) ? 2 : 0;
	return K(e, t, n, r, a, c, s, !0);
}
function Ni(e) {
	return e ? /* @__PURE__ */ yt(e) ? S({}, e) : oo(e) ? S({}, e[zo] || e) : e : null;
}
function Pi(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? zi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Eo(l),
		ref: t && t.ref ? n && a ? E(a) ? a.concat(Do(t)) : [a, Do(t)] : Do(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== Y ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Pi(e.ssContent),
		ssFallback: e.ssFallback && Pi(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && fr(u, c.clone(u)), u;
}
function q(e = " ", t = 0) {
	return X(bo, null, e, t);
}
function Fi(e, t) {
	let n = X(So, null, e);
	return n.staticCount = t, n;
}
function J(e = "", t = !1) {
	return t ? (U(), G(xo, null, e)) : X(xo, null, e);
}
function Ii(e) {
	return e == null || typeof e == "boolean" ? X(xo) : E(e) ? X(Y, null, e.slice()) : Ai(e) ? Li(e) : X(bo, null, String(e));
}
function Li(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Pi(e);
}
function Ri(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (E(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Ri(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !oo(t) ? t._ctx = ua : r === 3 && ua && (ua.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (A(t)) {
		if (r & 65) {
			Ri(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: ua
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [q(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function zi(...e) {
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
function Bi(e, t, n, r = null) {
	Pn(e, t, 7, [n, r]);
}
function Vi() {
	return ko;
}
function Hi(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || Oo, a = {
		uid: ko++,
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
		propsOptions: mi(r, i),
		emitsOptions: ni(r, i),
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = ti.bind(null, a), e.ce && e.ce(a), a;
}
function Ui(e) {
	return e.vnode.shapeFlag & 4;
}
function Wi(e, t = !1, n = !1) {
	t && No(t);
	let { props: r, children: i } = e.vnode, a = Ui(e);
	ui(e, r, a, t), ho(e, i, n || t);
	let o = a ? Gi(e, t) : void 0;
	return t && No(!1), o;
}
function Gi(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ya);
	let { setup: r } = n;
	if (r) {
		Ue();
		let n = e.setupContext = r.length > 1 ? Ji(e) : null, i = Po(e), a = Nn(r, e, 0, [e.props, n]), o = ee(a);
		if (We(), i(), (o || e.sp) && !Ma(e) && gr(e), o) {
			if (a.then(Fo, Fo), t) return a.then((n) => {
				No(!0);
				try {
					Ki(e, n, t);
				} finally {
					No(!1);
				}
			}).catch((t) => {
				Fn(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Ki(e, a, t);
	} else qi(e, t);
}
function Ki(e, t, n) {
	A(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : N(t) && (e.setupState = Dt(t)), qi(e, n);
}
function qi(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && Lo && !r.render) {
			let t = r.template || Ur(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r;
				r.render = Lo(t, S(S({
					isCustomElement: n,
					delimiters: a
				}, i), o));
			}
		}
		e.render = r.render || v, Ro && Ro(e);
	}
	{
		let t = Po(e);
		Ue();
		try {
			zr(e);
		} finally {
			We(), t();
		}
	}
}
function Ji(e) {
	return {
		attrs: new Proxy(e.attrs, Bo),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Yi(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Dt(xt(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in qa) return qa[n](e);
		},
		has(e, t) {
			return t in e || t in qa;
		}
	}) : e.proxy;
}
function Xi(e, t = !0) {
	return A(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Zi(e) {
	return A(e) && "__vccOpts" in e;
}
function Qi(e, t, n) {
	try {
		Oi(-1);
		let r = arguments.length;
		return r === 2 ? N(t) && !E(t) ? Ai(t) ? X(e, null, [t]) : X(e, t) : X(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Ai(n) && (n = [n]), X(e, t, n));
	} finally {
		Oi(1);
	}
}
function $i(e, t, n, r) {
	let i = n[r];
	if (i && ea(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function ea(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (he(n[e], t[e])) return !1;
	return To > 0 && wo && wo.push(e), !0;
}
var ta, na, ra, ia, aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, Y, bo, xo, So, Co, wo, To, Eo, Do, X, Oo, ko, Ao, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo, Bo, Z, Vo, Ho = t((() => {
	Mn(), Ae(), ta = [], na = -1, ra = [], ia = null, aa = 0, oa = /* @__PURE__ */ Promise.resolve(), sa = null, ca = !1, la = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id, ua = null, da = null, fa = /* @__PURE__ */ Symbol.for("v-scx"), pa = () => Yn(fa), ma = /* @__PURE__ */ new WeakMap(), ha = /* @__PURE__ */ Symbol("_vte"), ga = (e) => e.__isTeleport, _a = (e) => e && (e.disabled || e.disabled === ""), va = (e) => e && (e.defer || e.defer === ""), ya = (e) => typeof SVGElement < "u" && e instanceof SVGElement, ba = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, xa = (e, t) => {
		let n = e && e.to;
		return j(n) ? t ? t(n) : null : n;
	}, Sa = {
		name: "Teleport",
		__isTeleport: !0,
		process(e, t, n, r, i, a, o, s, c, l) {
			let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = _a(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
				e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
			}, x = (e = t) => {
				let n = _a(e.props), r = e.target = xa(e.props, m), a = ar(r, e, h, p);
				r && (o !== "svg" && ya(r) ? o = "svg" : o !== "mathml" && ba(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ir(e, !1)));
			}, S = (e) => {
				let t = () => {
					if (ma.get(e) === t) {
						if (ma.delete(e), _a(e.props)) {
							let t = _(e.el) || n;
							b(e, t, e.anchor), ir(e, !0);
						}
						x(e);
					}
				};
				ma.set(e, t), _o(t, a);
			};
			if (e == null) {
				let e = t.el = h(""), i = t.anchor = h("");
				if (p(e, n, r), p(i, n, r), va(t.props) || a && a.pendingBranch) {
					S(t);
					return;
				}
				v && (b(t, n, i), ir(t, !0)), x();
			} else {
				t.el = e.el;
				let r = t.anchor = e.anchor, u = ma.get(e);
				if (u) {
					u.flags |= 8, ma.delete(e), S(t);
					return;
				}
				t.targetStart = e.targetStart;
				let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = _a(e.props), _ = g ? n : p, b = g ? r : h;
				if (o === "svg" || ya(p) ? o = "svg" : (o === "mathml" || ba(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), xi(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : nr(t, n, r, l, 1);
				else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
					let e = xa(t.props, m);
					e && (t.target = e, nr(t, e, null, l, 0));
				} else g && nr(t, p, h, l, 1);
				ir(t, v);
			}
		},
		remove(e, t, n, { um: r, o: { remove: i } }, a) {
			let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = _a(f), m = a || !p, h = ma.get(e);
			if (h && (h.flags |= 8, ma.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
				let i = s[e];
				r(i, t, n, m, !!i.dynamicChildren);
			}
		},
		move: nr,
		hydrate: rr
	}, Ca = Sa, wa = /* @__PURE__ */ Symbol("_leaveCb"), Ta = /* @__PURE__ */ Symbol("_enterCb"), Ea = [Function, Array], Da = {
		mode: String,
		appear: Boolean,
		persisted: Boolean,
		onBeforeEnter: Ea,
		onEnter: Ea,
		onAfterEnter: Ea,
		onEnterCancelled: Ea,
		onBeforeLeave: Ea,
		onLeave: Ea,
		onAfterLeave: Ea,
		onLeaveCancelled: Ea,
		onBeforeAppear: Ea,
		onAppear: Ea,
		onAfterAppear: Ea,
		onAppearCancelled: Ea
	}, Oa = {
		name: "BaseTransition",
		props: Da,
		setup(e, { slots: t }) {
			let n = jo(), r = or();
			return () => {
				let i = t.default && pr(t.default(), !0), a = i && i.length ? sr(i) : n.subTree ? J() : void 0;
				if (!a) return;
				let o = /* @__PURE__ */ bt(e), { mode: s } = o;
				if (r.isLeaving) return ur(a);
				let c = dr(a);
				if (!c) return ur(a);
				let l = lr(c, o, r, n);
				c.type !== xo && fr(c, l);
				let u = n.subTree && dr(n.subTree);
				if (u && u.type !== xo && !ji(u, c) && mr(n.subTree)) {
					let e = lr(u, o, r, n);
					if (fr(u, e), s === "out-in" && c.type !== xo) return r.isLeaving = !0, e.afterLeave = () => {
						if (r.isLeaving = !1, !(n.job.flags & 8)) {
							if (n.effect.flags & 2) {
								let e = () => {
									n.job.flags & 8 || n.update();
								};
								e.i = n, zn(e);
							} else n.update();
						}
						delete e.afterLeave, u = void 0;
					}, ur(a);
					s === "in-out" && c.type !== xo ? e.delayLeave = (e, t, n) => {
						let i = cr(r, u);
						i[String(u.key)] = u, e[wa] = () => {
							t(), e[wa] = void 0, delete l.delayedLeave, u = void 0;
						}, l.delayedLeave = () => {
							n(), delete l.delayedLeave, u = void 0;
						};
					} : u = void 0;
				} else u &&= void 0;
				return a;
			};
		}
	}, ka = Oa, Aa = /* @__PURE__ */ new WeakMap(), ja = (e) => e.nodeType === 8, xe().requestIdleCallback, xe().cancelIdleCallback, Ma = (e) => !!e.type.__asyncLoader, Na = (e) => e.type.__isKeepAlive, Pa = (e) => (t, n = Ao) => {
		Io && e !== "sp" || Dr(e, (...e) => t(...e), n);
	}, Fa = Pa("bm"), Ia = Pa("m"), La = Pa("bu"), Ra = Pa("u"), za = Pa("bum"), Ba = Pa("um"), Va = Pa("sp"), Ha = Pa("rtg"), Ua = Pa("rtc"), Wa = "components", Ga = /* @__PURE__ */ Symbol.for("v-ndc"), Ka = (e) => e ? Ui(e) ? Yi(e) : Ka(e.parent) : null, qa = /* @__PURE__ */ S(/* @__PURE__ */ Object.create(null), {
		$: (e) => e,
		$el: (e) => e.vnode.el,
		$data: (e) => e.data,
		$props: (e) => e.props,
		$attrs: (e) => e.attrs,
		$slots: (e) => e.slots,
		$refs: (e) => e.refs,
		$parent: (e) => Ka(e.parent),
		$root: (e) => Ka(e.root),
		$host: (e) => e.ce,
		$emit: (e) => e.emit,
		$options: (e) => Ur(e),
		$forceUpdate: (e) => e.f ||= () => {
			zn(e.update);
		},
		$nextTick: (e) => e.n ||= Ln.bind(e.proxy),
		$watch: (e) => er.bind(e)
	}), Ja = (e, t) => e !== g && !e.__isScriptSetup && T(e, t), Ya = {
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
				else if (Ja(r, t)) return o[t] = 1, r[t];
				else if (i !== g && T(i, t)) return o[t] = 2, i[t];
				else if (T(a, t)) return o[t] = 3, a[t];
				else if (n !== g && T(n, t)) return o[t] = 4, n[t];
				else Xa && (o[t] = 0);
			}
			let l = qa[t], u, d;
			if (l) return t === "$attrs" && qe(e.attrs, "get", ""), l(e);
			if ((u = s.__cssModules) && (u = u[t])) return u;
			if (n !== g && T(n, t)) return o[t] = 4, n[t];
			if (d = c.config.globalProperties, T(d, t)) return d[t];
		},
		set({ _: e }, t, n) {
			let { data: r, setupState: i, ctx: a } = e;
			return Ja(i, t) ? (i[t] = n, !0) : r !== g && T(r, t) ? (r[t] = n, !0) : T(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
		},
		has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
			let c;
			return !!(n[s] || e !== g && s[0] !== "$" && T(e, s) || Ja(t, s) || T(a, s) || T(r, s) || T(qa, s) || T(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
		},
		defineProperty(e, t, n) {
			return n.get == null ? T(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
		}
	}, Xa = !0, Za = {
		data: Gr,
		props: Xr,
		emits: Xr,
		methods: Yr,
		computed: Yr,
		beforeCreate: Jr,
		created: Jr,
		beforeMount: Jr,
		mounted: Jr,
		beforeUpdate: Jr,
		updated: Jr,
		beforeDestroy: Jr,
		beforeUnmount: Jr,
		destroyed: Jr,
		unmounted: Jr,
		activated: Jr,
		deactivated: Jr,
		errorCaptured: Jr,
		serverPrefetch: Jr,
		components: Yr,
		directives: Yr,
		watch: Zr,
		provide: Gr,
		inject: Kr
	}, Qa = 0, $a = null, eo = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${ue(t)}Modifiers`] || e[`${fe(t)}Modifiers`], to = /* @__PURE__ */ new WeakMap(), no = (e) => {
		let t;
		for (let n in e) (n === "class" || n === "style" || b(n)) && ((t ||= {})[n] = e[n]);
		return t;
	}, ro = (e, t) => {
		let n = {};
		for (let r in e) x(r) && r.slice(9) in t || (n[r] = e[r]);
		return n;
	}, io = {}, ao = () => Object.create(io), oo = (e) => Object.getPrototypeOf(e) === io, so = /* @__PURE__ */ new WeakMap(), co = (e) => e === "_" || e === "_ctx" || e === "$stable", lo = (e) => E(e) ? e.map(Ii) : [Ii(e)], uo = (e, t, n) => {
		if (t._n) return t;
		let r = L((...e) => lo(t(...e)), n);
		return r._c = !1, r;
	}, fo = (e, t, n) => {
		let r = e._ctx;
		for (let n in e) {
			if (co(n)) continue;
			let i = e[n];
			if (A(i)) t[n] = uo(n, i, r);
			else if (i != null) {
				let e = lo(i);
				t[n] = () => e;
			}
		}
	}, po = (e, t) => {
		let n = lo(t);
		e.slots.default = () => n;
	}, mo = (e, t, n) => {
		for (let r in t) (n || !co(r)) && (e[r] = t[r]);
	}, ho = (e, t, n) => {
		let r = e.slots = ao();
		if (e.vnode.shapeFlag & 32) {
			let e = t._;
			e ? (mo(r, t, n), n && _e(r, "_", e, !0)) : fo(t, r);
		} else t && po(e, t);
	}, go = (e, t, n) => {
		let { vnode: r, slots: i } = e, a = !0, o = g;
		if (r.shapeFlag & 32) {
			let e = t._;
			e ? n && e === 1 ? a = !1 : mo(i, t, n) : (a = !t.$stable, fo(t, i)), o = t;
		} else t && (po(e, t), o = { default: 1 });
		if (a) for (let e in i) !co(e) && o[e] == null && delete i[e];
	}, _o = Ei, vo = (e) => e.__isSuspense, yo = /* @__PURE__ */ Symbol("_deferredEnter"), Y = /* @__PURE__ */ Symbol.for("v-fgt"), bo = /* @__PURE__ */ Symbol.for("v-txt"), xo = /* @__PURE__ */ Symbol.for("v-cmt"), So = /* @__PURE__ */ Symbol.for("v-stc"), Co = [], wo = null, To = 1, Eo = ({ key: e }) => e ?? null, Do = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : j(e) || /* @__PURE__ */ St(e) || A(e) ? {
		i: ua,
		r: e,
		k: t,
		f: !!n
	} : e), X = Mi, Oo = /* @__PURE__ */ Qr(), ko = 0, Ao = null, jo = () => Ao || ua;
	{
		let e = xe(), t = (t, n) => {
			let r;
			return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
				r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
			};
		};
		Mo = t("__VUE_INSTANCE_SETTERS__", (e) => Ao = e), No = t("__VUE_SSR_SETTERS__", (e) => Io = e);
	}
	Po = (e) => {
		let t = Ao;
		return Mo(e), e.scope.on(), () => {
			e.scope.off(), Mo(t);
		};
	}, Fo = () => {
		Ao && Ao.scope.off(), Mo(null);
	}, Io = !1, zo = /* @__PURE__ */ Symbol(), Bo = { get(e, t) {
		return qe(e, "get", ""), t === zo ? e : e[t];
	} }, Z = (e, t) => /* @__PURE__ */ Mt(e, t, Io), Vo = "3.5.46";
}));
// node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
function Uo(e) {
	let t = {};
	for (let n in e) n in zs || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = Wo(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: C = _, onAppear: w = v, onAppearCancelled: T = y } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, qo(e, t ? u : s), qo(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, qo(e, d), qo(e, p), qo(e, f), t && t();
	}, O = (e) => (t, n) => {
		let i = e ? w : v, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, Us(i, [t, o]), Jo(() => {
			qo(t, e ? c : a), t._enterResolve === o && (Ko(t, e ? u : s), Ws(i) || Yo(t, r, h, o));
		});
	};
	return S(t, {
		onBeforeEnter(e) {
			Us(_, [e]), Ko(e, a), Ko(e, o);
		},
		onBeforeAppear(e) {
			Us(C, [e]), Ko(e, c), Ko(e, l);
		},
		onEnter: O(!1),
		onAppear: O(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, Ko(e, d), e._enterCancelled ? (Ko(e, f), $o(e)) : ($o(e), Ko(e, f)), Jo(() => {
				e._leaveResolve === n && (qo(e, d), Ko(e, p), Ws(b) || Yo(e, r, g, n));
			}), Us(b, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Us(y, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Us(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Us(x, [e]);
		}
	});
}
function Wo(e) {
	if (e == null) return null;
	if (N(e)) return [Go(e.enter), Go(e.leave)];
	{
		let t = Go(e);
		return [t, t];
	}
}
function Go(e) {
	return ye(e);
}
function Ko(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[Rs] || (e[Rs] = /* @__PURE__ */ new Set())).add(t);
}
function qo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[Rs];
	n && (n.delete(t), n.size || (e[Rs] = void 0));
}
function Jo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
function Yo(e, t, n, r) {
	let i = e._endId = ++Gs, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Xo(e, t);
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
function Xo(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Is}Delay`), a = r(`${Is}Duration`), o = Zo(i, a), s = r(`${Ls}Delay`), c = r(`${Ls}Duration`), l = Zo(s, c), u = null, d = 0, f = 0;
	t === Is ? o > 0 && (u = Is, d = o, f = a.length) : t === Ls ? l > 0 && (u = Ls, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Is : Ls : null, f = u ? u === Is ? a.length : c.length : 0);
	let p = u === Is && /\b(?:transform|all)(?:,|$)/.test(r(`${Is}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function Zo(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => Qo(t) + Qo(e[n])));
}
function Qo(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function $o(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function es(e, t, n) {
	let r = e[Rs];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
function ts(e, t) {
	e.style.display = t ? e[Ks] : "none", e[qs] = !t;
}
function ns(e, t, n) {
	let r = e.style, i = j(n), a = !1;
	if (n && !i) {
		if (t) {
			if (j(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? rs(r, t, "");
			}
			else for (let e in t) n[e] ?? rs(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? rs(r, i, "") : as(e, i, !j(t) && t ? t[i] : void 0, o) || rs(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Ys];
			e && (n += ";" + e), r.cssText = n, a = Xs.test(n);
		}
	} else t && e.removeAttribute("style");
	Ks in e && (i && t === n || (e[Ks] = a ? r.display : ""), e[qs] && (r.display = "none"));
}
function rs(e, t, n) {
	if (E(n)) n.forEach((n) => rs(e, t, n));
	else if (n ??= "", t.startsWith("--")) Zs.test(n) ? e.setProperty(t, n.replace(Zs, ""), "important") : e.setProperty(t, n);
	else {
		let r = is(e, t);
		Zs.test(n) ? e.setProperty(fe(r), n.replace(Zs, ""), "important") : e[r] = n;
	}
}
function is(e, t) {
	let n = $s[t];
	if (n) return n;
	let r = ue(t);
	if (r !== "filter" && r in e) return $s[t] = r;
	r = pe(r);
	for (let n = 0; n < Qs.length; n++) {
		let i = Qs[n] + r;
		if (i in e) return $s[t] = i;
	}
	return t;
}
function as(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && j(r) && n === r;
}
function os(e, t, n, r, i, a = Ee(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(ec, t.slice(6, t.length)) : e.setAttributeNS(ec, t, n) : n == null || a && !c(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : M(n) ? String(n) : n);
}
function ss(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? As(n) : n);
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
function cs(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function ls(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function us(e, t, n, r, i = null) {
	let a = e[tc] || (e[tc] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = ds(t);
		r ? cs(e, n, a[t] = fs(r, i), s) : o && (ls(e, n, o, s), a[t] = void 0);
	}
}
function ds(e) {
	let t, n;
	for (; (n = e.match(nc)) && !rc.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : fe(e.slice(2)), t];
}
function fs(e, t) {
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
	return n.value = e, n.attached = oc(), n;
}
function ps(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && sc(t) && A(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return sc(t) && j(n) ? !1 : t in e;
}
function ms(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = ue(t);
	return Array.isArray(n) ? n.some((e) => ue(e) === r) : Object.keys(n).some((e) => ue(e) === r);
}
function hs(e) {
	e.target.composing = !0;
}
function gs(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
function _s(e, t, n) {
	return t && (e = e.trim()), n && (e = ve(e)), e;
}
function vs(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (E(t)) i = m(t, r.props.value) > -1;
	else if (O(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = p(t, Ss(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function ys(e, t, n) {
	if (!n || E(e)) return p(e, t);
	if (O(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function bs(e, t, n = !1) {
	let r = e.multiple, i = E(t);
	if (!r || i || O(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = xs(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : m(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ve(s));
			} else if (p(xs(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function xs(e) {
	return "_value" in e ? e._value : e.value;
}
function Ss(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
function Cs(e, t) {
	switch (e) {
		case "SELECT": return hc;
		case "TEXTAREA": return fc;
		default: switch (t) {
			case "checkbox": return pc;
			case "radio": return mc;
			default: return fc;
		}
	}
}
function ws(e, t, n, r, i) {
	let a = Cs(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Ts() {
	return Cc ||= gi(Sc);
}
function Es(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Ds(e) {
	return j(e) ? document.querySelector(e) : e;
}
var Os, ks, As, js, Ms, Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, wc, Tc = t((() => {
	if (Ho(), Ho(), Ae(), Os = void 0, ks = typeof window < "u" && window.trustedTypes, ks) try {
		Os = /* @__PURE__ */ ks.createPolicy("vue", { createHTML: (e) => e });
	} catch {}
	As = Os ? (e) => Os.createHTML(e) : (e) => e, js = "http://www.w3.org/2000/svg", Ms = "http://www.w3.org/1998/Math/MathML", Ns = typeof document < "u" ? document : null, Ps = Ns && /* @__PURE__ */ Ns.createElement("template"), Fs = {
		insert: (e, t, n) => {
			t.insertBefore(e, n || null);
		},
		remove: (e) => {
			let t = e.parentNode;
			t && t.removeChild(e);
		},
		createElement: (e, t, n, r) => {
			let i = t === "svg" ? Ns.createElementNS(js, e) : t === "mathml" ? Ns.createElementNS(Ms, e) : n ? Ns.createElement(e, { is: n }) : Ns.createElement(e);
			return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
		},
		createText: (e) => Ns.createTextNode(e),
		createComment: (e) => Ns.createComment(e),
		setText: (e, t) => {
			e.nodeValue = t;
		},
		setElementText: (e, t) => {
			e.textContent = t;
		},
		parentNode: (e) => e.parentNode,
		nextSibling: (e) => e.nextSibling,
		querySelector: (e) => Ns.querySelector(e),
		setScopeId(e, t) {
			e.setAttribute(t, "");
		},
		insertStaticContent(e, t, n, r, i, a) {
			let o = n ? n.previousSibling : t.lastChild;
			if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
			else {
				Ps.innerHTML = As(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
				let i = Ps.content;
				if (r === "svg" || r === "mathml") {
					let e = i.firstChild;
					for (; e.firstChild;) i.appendChild(e.firstChild);
					i.removeChild(e);
				}
				t.insertBefore(i, n);
			}
			return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
		}
	}, Is = "transition", Ls = "animation", Rs = /* @__PURE__ */ Symbol("_vtc"), zs = {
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
	}, Bs = /* @__PURE__ */ S({}, Da, zs), Vs = (e) => (e.displayName = "Transition", e.props = Bs, e), Hs = /* @__PURE__ */ Vs((e, { slots: t }) => Qi(ka, Uo(e), t)), Us = (e, t = []) => {
		E(e) ? e.forEach((e) => e(...t)) : e && e(...t);
	}, Ws = (e) => e ? E(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1, Gs = 0, Ks = /* @__PURE__ */ Symbol("_vod"), qs = /* @__PURE__ */ Symbol("_vsh"), Js = {
		name: "show",
		beforeMount(e, { value: t }, { transition: n }) {
			e[Ks] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : ts(e, t);
		},
		mounted(e, { value: t }, { transition: n }) {
			n && t && n.enter(e);
		},
		updated(e, { value: t, oldValue: n }, { transition: r }) {
			!t != !n && (r ? t ? (r.beforeEnter(e), ts(e, !0), r.enter(e)) : r.leave(e, () => {
				ts(e, !1);
			}) : ts(e, t));
		},
		beforeUnmount(e, { value: t }) {
			ts(e, t);
		}
	}, Ys = /* @__PURE__ */ Symbol(""), Xs = /(?:^|;)\s*display\s*:/, Zs = /\s*!important$/, Qs = [
		"Webkit",
		"Moz",
		"ms"
	], $s = {}, ec = "http://www.w3.org/1999/xlink", tc = /* @__PURE__ */ Symbol("_vei"), nc = /(Once|Passive|Capture)$/, rc = /^on:?(?:Once|Passive|Capture)$/, ic = 0, ac = /* @__PURE__ */ Promise.resolve(), oc = () => ic ||= (ac.then(() => ic = 0), Date.now()), sc = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, cc = (e, t, n, r, i, a) => {
		let o = i === "svg";
		t === "class" ? es(e, r, o) : t === "style" ? ns(e, n, r) : b(t) ? x(t) || us(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : ps(e, t, r, o)) ? (ss(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || os(e, t, r, o, a, t !== "value")) : e._isVueCE && (ms(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !j(r))) ? ss(e, ue(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), os(e, t, r, o));
	}, lc = (e) => {
		let t = e.props["onUpdate:modelValue"] || !1;
		return E(t) ? (e) => ge(t, e) : t;
	}, uc = /* @__PURE__ */ Symbol("_assign"), dc = /* @__PURE__ */ Symbol("_initialValue"), fc = {
		created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
			e.parentNode && (e.type === "text" ? e[dc] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[dc] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[uc] = lc(i);
			let a = r || i.props && i.props.type === "number";
			cs(e, t ? "change" : "input", (t) => {
				t.target.composing || e[uc](_s(e.value, n, a));
			}), (n || a) && cs(e, "change", () => {
				e.value = _s(e.value, n, a);
			}), t || (cs(e, "compositionstart", hs), cs(e, "compositionend", gs), cs(e, "change", gs));
		},
		mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
			let i = t ?? "", a = e[dc];
			delete e[dc], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[uc](_s(e.value, n, r)) : e.value = i;
		},
		beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
			if (e[uc] = lc(o), e.composing) return;
			let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ve(e.value) : e.value, c = t ?? "";
			if (s === c) return;
			let l = e.getRootNode();
			(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
		}
	}, pc = {
		deep: !0,
		created(e, t, n) {
			e[uc] = lc(n), cs(e, "change", () => {
				let t = e._modelValue, n = xs(e), r = e.checked, i = e[uc];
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
				} else i(Ss(e, r));
			});
		},
		mounted: vs,
		beforeUpdate(e, t, n) {
			e[uc] = lc(n), vs(e, t, n);
		}
	}, mc = {
		created(e, { value: t }, n) {
			e.checked = p(t, n.props.value), e[uc] = lc(n), cs(e, "change", () => {
				e[uc](xs(e));
			});
		},
		beforeUpdate(e, { value: t, oldValue: n }, r) {
			e[uc] = lc(r), t !== n && (e.checked = p(t, r.props.value));
		}
	}, hc = {
		deep: !0,
		created(e, { value: t, modifiers: { number: n } }, r) {
			e._modelValue = t, cs(e, "change", () => {
				let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ve(xs(e)) : xs(e)), r = e.multiple, i = r ? O(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? E(i) ? t.slice() : t : i];
				try {
					e[uc](i);
				} finally {
					Ln(() => {
						e._pendingValue === a && (e._pendingValue = void 0);
					});
				}
			}), e[uc] = lc(r);
		},
		mounted(e, { value: t, modifiers: { number: n } }) {
			bs(e, t, n);
		},
		beforeUpdate(e, { value: t }, n) {
			e._modelValue = t, e[uc] = lc(n);
		},
		updated(e, { value: t, modifiers: { number: n } }) {
			let r = e._pendingValue;
			e._pendingValue = void 0, r && r[0] === e.multiple && ys(t, r[1], r[0]) || bs(e, t, n);
		}
	}, gc = {
		created(e, t, n) {
			ws(e, t, n, null, "created");
		},
		mounted(e, t, n) {
			ws(e, t, n, null, "mounted");
		},
		beforeUpdate(e, t, n, r) {
			ws(e, t, n, r, "beforeUpdate");
		},
		updated(e, t, n, r) {
			ws(e, t, n, r, "updated");
		}
	}, _c = [
		"ctrl",
		"shift",
		"alt",
		"meta"
	], vc = {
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
		exact: (e, t) => _c.some((n) => e[`${n}Key`] && !t.includes(n))
	}, yc = (e, t) => {
		if (!e) return e;
		let n = e._withMods ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n, ...r) => {
			for (let e = 0; e < t.length; e++) {
				let r = vc[t[e]];
				if (r && r(n, t)) return;
			}
			return e(n, ...r);
		}));
	}, bc = {
		esc: "escape",
		space: " ",
		up: "arrow-up",
		left: "arrow-left",
		right: "arrow-right",
		down: "arrow-down",
		delete: "backspace"
	}, xc = (e, t) => {
		let n = e._withKeys ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n) => {
			if (!("key" in n)) return;
			let r = fe(n.key);
			if (t.some((e) => e === r || bc[e] === r)) return e(n);
		}));
	}, Sc = /* @__PURE__ */ S({ patchProp: cc }, Fs), wc = ((...e) => {
		let t = Ts().createApp(...e), { mount: n } = t;
		return t.mount = (e) => {
			let r = Ds(e);
			if (!r) return;
			let i = t._component;
			A(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
			let a = n(r, !1, Es(r));
			return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
		}, t;
	});
})), Q = t((() => {
	Tc();
}));
// node_modules/vue-sonner/lib/index.css
Q();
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
	return Yn(Nc, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
Q();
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
	return Qi("svg", T, [...E.map(([e, t]) => Qi(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
Q();
function $(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => Qi(Ic, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Lc = $({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Rc = $({
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
}), zc = $({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Bc = $({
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
}), Vc = $({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Hc = $({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Uc = $({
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
}), Wc = $({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Gc = $({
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
}), Kc = $({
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
}), qc = $({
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
}), Jc = $({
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
}), Yc = $({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Xc = $({
	name: "check",
	size: 24,
	node: [["path", {
		d: "M20 6 9 17l-5-5",
		key: "1gmf2c"
	}]]
}), Zc = $({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), Qc = $({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), $c = $({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), el = $({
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
}), tl = $({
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
}), nl = $({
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
}), rl = $({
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
}), il = $({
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
}), al = $({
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
}), ol = $({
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
}), sl = $({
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
}), cl = $({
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
}), ll = $({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), ul = $({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), dl = $({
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
}), fl = $({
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
}), pl = $({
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
}), ml = $({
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
}), hl = $({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), gl = $({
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
}), _l = $({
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
}), vl = $({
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
}), yl = $({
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
}), bl = $({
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
}), xl = $({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), Sl = $({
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
}), Cl = $({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), wl = $({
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
}), Tl = $({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), El = $({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), Dl = $({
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
}), Ol = $({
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
}), kl = $({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Al = $({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), jl = $({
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
}), Ml = $({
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
}), Nl = $({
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
}), Pl = $({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Fl = $({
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
}), Il = $({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Ll = $({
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
}), Rl = $({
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
}), zl = $({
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
}), Bl = $({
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
}), Vl = $({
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
}), Hl = $({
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
}), Ul = $({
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
}), Wl = $({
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
}), Gl = $({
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
}), Kl = $({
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
// node_modules/ohash/dist/_chunks/is-equal.mjs
function ql(e) {
	return typeof e == "string" ? `'${e}'` : new Ql().serialize(e);
}
function Jl(e, t) {
	if (e === t) return 0;
	let n = Math.min(e.length, t.length), r = 0;
	for (let i = 0; i < n; i++) {
		let n = e.charCodeAt(i), a = t.charCodeAt(i);
		if (n === a) continue;
		let o = n < 128 && Zl[n] ? Zl[n] : n + 128, s = a < 128 && Zl[a] ? Zl[a] : a + 128;
		if (o !== s) return o < s ? -1 : 1;
		r === 0 && (r = n > a ? -1 : 1);
	}
	return e.length === t.length ? r : e.length < t.length ? -1 : 1;
}
function Yl(e, t) {
	return e === t || ql(e) === ql(t);
}
var Xl, Zl, Ql, $l = t((() => {
	Xl = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Zl = /*@__PURE__*/ (function() {
		let e = /* @__PURE__ */ new Uint8Array(128);
		for (let t = 0; t < 69; t++) e[Xl.charCodeAt(t)] = t + 1;
		for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
		return e;
	})(), Ql = /*@__PURE__*/ (function() {
		class e {
			#e = /* @__PURE__ */ new Map();
			compare(e, t) {
				let n = typeof e, r = typeof t;
				return n === "string" && r === "string" ? Jl(e, t) : n === "number" && r === "number" ? e - t : Jl(this.serialize(e, !0), this.serialize(t, !0));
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
				let i = Object.keys(e).sort(Jl), a = `${r}{`;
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
})), eu = t((() => {
	$l();
}));
// node_modules/reka-ui/dist/shared/arrays.js
function tu(e, t, n) {
	let r = e.findIndex((e) => Yl(e, t)), i = e.findIndex((e) => Yl(e, n));
	if (r === -1 || i === -1) return [];
	let [a, o] = [r, i].sort((e, t) => e - t);
	return e.slice(a, o + 1);
}
var nu = t((() => {
	eu();
}));
// node_modules/reka-ui/dist/shared/clamp.js
function ru(e, t = -Infinity, n = Infinity) {
	return Math.min(n, Math.max(t, e));
}
var iu = t((() => {}));
// node_modules/reka-ui/dist/shared/createContext.js
function au(e, t) {
	return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function ou(e, t) {
	return [(n) => {
		let r = Yn(t, n);
		if (r || r === null) return r;
		throw Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
	}, (e) => (Jn(t, e), e)];
}
function su(e, t, n) {
	return ou(t, Symbol.for(`reka-ui@${e}:${au(t, n)}`));
}
function cu(e, t) {
	return su(lu, e, t);
}
var lu, uu = t((() => {
	Q(), lu = "2.12.0";
}));
// node_modules/reka-ui/dist/shared/disabledAttr.js
function du(e) {
	return typeof e == "string" && !e.includes("-");
}
function fu(e, t, n) {
	return !n && t !== "template" && du(t) ? e || void 0 : e;
}
function pu(e, t) {
	let n = t.disabled;
	return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && du(e) && e !== "template" && !mu.includes(e) ? "true" : void 0;
}
var mu, hu = t((() => {
	mu = [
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
function gu() {
	let e = document.activeElement;
	if (e == null) return null;
	for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null;) e = e.shadowRoot.activeElement;
	return e;
}
var _u = t((() => {}));
// node_modules/reka-ui/dist/shared/handleAndDispatchCustomEvent.js
function vu(e, t, n) {
	let r = n.originalEvent.target, i = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(i);
}
var yu = t((() => {}));
// node_modules/reka-ui/dist/shared/nullish.js
function bu(e) {
	return e == null;
}
var xu = t((() => {}));
// node_modules/reka-ui/dist/shared/isValueEqualOrExist.js
function Su(e, t) {
	return bu(e) ? !1 : Array.isArray(e) ? e.some((e) => Yl(e, t)) : Yl(e, t);
}
var Cu = t((() => {
	xu(), eu();
}));
// node_modules/@vueuse/shared/dist/index.js
function wu(e, t) {
	return Me() ? (Ne(e, t), !0) : !1;
}
function Tu() {
	let e = /* @__PURE__ */ new Set(), t = (t) => {
		e.delete(t);
	};
	return {
		on: (n) => {
			e.add(n);
			let r = () => t(n);
			return wu(r), { off: r };
		},
		off: t,
		trigger: (...t) => Promise.all(Array.from(e).map((e) => e(...t))),
		clear: () => {
			e.clear();
		}
	};
}
function Eu(e) {
	let t = !1, n, r = je(!0);
	return ((...i) => (t ||= (n = r.run(() => e(...i)), !0), n));
}
function Du() {
	var e, t;
	return zu && !!((e = window) != null && (e = e.navigator) != null && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) == null || (t = t.navigator) == null ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
}
function Ou(...e) {
	if (e.length !== 1) return /* @__PURE__ */ At(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ pt(Ot(() => ({
		get: t,
		set: Uu
	}))) : /* @__PURE__ */ F(t);
}
function ku(e) {
	return Array.isArray(e) ? e : [e];
}
function Au(e) {
	return e || jo();
}
function ju(e) {
	if (!zu) return e;
	let t = 0, n, r, i = () => {
		--t, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
	};
	return ((...a) => (t += 1, r || (r = je(!0), n = r.run(() => e(...a))), wu(i), n));
}
function Mu(e) {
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
function Nu(e) {
	return Mu(Z(e));
}
function Pu(e, ...t) {
	let n = t.flat(), r = n[0];
	return Nu(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ kt(e)).filter(([e, t]) => !r(Et(t), e)) : Object.entries(/* @__PURE__ */ kt(e)).filter((e) => !n.includes(e[0]))));
}
function Fu(e, t = 1e4) {
	return Ot((n, r) => {
		let i = Et(e), a, o = () => setTimeout(() => {
			i = Et(e), r();
		}, Et(t));
		return wu(() => {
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
function Iu(e, t) {
	Au(t) && za(e, t);
}
function Lu(e, t, n = {}) {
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
	return r && (a.value = !0, zu && l()), wu(c), {
		isPending: /* @__PURE__ */ mt(a),
		start: l,
		stop: c
	};
}
function Ru(e, t, n) {
	return z(e, t, {
		...n,
		immediate: !0
	});
}
var zu, Bu, Vu, Hu, Uu, Wu, Gu = t((() => {
	Q(), zu = typeof window < "u" && typeof document < "u", typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, Bu = (e) => e !== void 0, Vu = Object.prototype.toString, Hu = (e) => Vu.call(e) === "[object Object]", Uu = () => {}, Wu = /* #__PURE__ */ Du();
}));
// node_modules/@vueuse/core/dist/index.js
function Ku(e) {
	let t = Et(e);
	return t?.$el ?? t;
}
function qu(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = Z(() => {
		let t = ku(Et(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return Ru(() => [
		n.value?.map((e) => Ku(e)) ?? [rd].filter((e) => e != null),
		ku(Et(n.value ? e[1] : e[0])),
		ku(I(n.value ? e[2] : e[1])),
		Et(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = Hu(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
function Ju() {
	let e = /* @__PURE__ */ Ct(!1), t = jo();
	return t && Ia(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function Yu(e) {
	let t = Ju();
	return Z(() => (t.value, !!e()));
}
function Xu(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function Zu(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = rd, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = Xu(t);
	return qu(i, a, (e) => {
		e.repeat && Et(s) || c(e) && n(e);
	}, o);
}
function Qu(e) {
	return JSON.parse(JSON.stringify(e));
}
function $u(e, t = {}) {
	let n = /* @__PURE__ */ Ct(!1), r = /* @__PURE__ */ Ct(null), i = 0, a = !0;
	if (zu) {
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
		qu(e, "dragenter", (e) => p(e, "enter")), qu(e, "dragover", (e) => p(e, "over")), qu(e, "dragleave", (e) => p(e, "leave")), qu(e, "drop", (e) => p(e, "drop"));
	}
	return {
		files: r,
		isOverDropZone: n
	};
}
function ed(e, t, n = {}) {
	let { window: r = rd, ...i } = n, a, o = /* @__PURE__ */ Yu(() => r && "ResizeObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = z(Z(() => {
		let t = Et(e);
		return Array.isArray(t) ? t.map((e) => Ku(e)) : [Ku(t)];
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
	return wu(l), {
		isSupported: o,
		stop: l
	};
}
function td(e, t) {
	let n = /* @__PURE__ */ Ct(t);
	return z(Ou(e), (e, t) => {
		n.value = t;
	}, { flush: "sync" }), /* @__PURE__ */ pt(n);
}
function nd(e, t, n, r = {}) {
	var i, a;
	let { clone: o = !1, passive: s = !1, eventName: c, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = jo(), p = n || f?.emit || (f == null || (i = f.$emit) == null ? void 0 : i.bind(f)) || (f == null || (a = f.proxy) == null || (a = a.$emit) == null ? void 0 : a.bind(f?.proxy)), m = c;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => o ? typeof o == "function" ? o(e) : Qu(e) : e, g = () => Bu(e[t]) ? h(e[t]) : u, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (s) {
		let n = /* @__PURE__ */ F(g()), r = !1;
		return z(() => e[t], (e) => {
			r || (r = !0, n.value = h(e), Ln(() => r = !1));
		}), z(n, (n) => {
			!r && (n !== e[t] || l) && _(n);
		}, { deep: l }), n;
	}
	return Z({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var rd, id, ad = t((() => {
	Gu(), Q(), Gu(), rd = zu ? window : void 0, id = zu ? window.document : void 0, zu && window.navigator, zu && window.location;
}));
// node_modules/reka-ui/dist/shared/renderSlotFragments.js
function od(e) {
	return e ? e.flatMap((e) => e.type === Y ? od(e.children) : [e]) : [];
}
var sd = t((() => {
	Q();
})), cd, ld, ud = t((() => {
	uu(), Q(), [cd, ld] = /*#__PURE__*/ cu("ConfigProvider");
}));
// node_modules/reka-ui/dist/shared/bodyPointerEvents.js
function dd(e, t) {
	let n = pd.get(e);
	n || (n = {
		owners: /* @__PURE__ */ new Set(),
		original: e.body.style.pointerEvents
	}, pd.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function fd(e, t) {
	let n = pd.get(e);
	n?.owners.delete(t) && n.owners.size === 0 && (pd.delete(e), e.body.style.pointerEvents = n.original);
}
var pd, md = t((() => {
	pd = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useBodyScrollLock.js
function hd(e) {
	let t = Math.random().toString(36).substring(2, 7), n = yd();
	n.value.set(t, e ?? !1);
	let r = Z({
		get: () => n.value.get(t) ?? !1,
		set: (e) => n.value.set(t, e)
	});
	return Iu(() => {
		n.value.delete(t);
	}), r;
}
function gd(e) {
	let t = window.getComputedStyle(e);
	if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
	{
		let t = e.parentNode;
		return !(t instanceof Element) || t.tagName === "BODY" ? !1 : gd(t);
	}
}
function _d(e) {
	let t = e || window.event, n = t.target;
	return n instanceof Element && gd(n) ? !1 : t.touches.length > 1 || (t.preventDefault && t.cancelable && t.preventDefault(), !1);
}
var vd, yd, bd = t((() => {
	ud(), md(), Q(), ad(), Gu(), vd = Symbol("useBodyScrollLock"), yd = ju(() => {
		let e = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ F(), n, r = Z(() => {
			for (let t of e.value.values()) if (t) return !0;
			return !1;
		}), i = cd({ scrollBody: /* @__PURE__ */ F(!0) }), a = null, o = () => {
			n &&= (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, void 0), fd(document, vd), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", Wu && a?.(), t.value = void 0;
		};
		return z(r, (e, s) => {
			if (!zu) return;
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
			if (Wu) {
				let e, t = qu(document, [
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
				}, { passive: !0 }), n = qu(document, "touchmove", (t) => {
					let n = t.touches[0];
					e && t.touches.length === 1 && n.identifier === e.identifier && Math.hypot(n.clientX - e.x, n.clientY - e.y) <= .01 || (e = void 0, _d(t));
				}, { passive: !1 });
				a = () => {
					t(), n();
				};
			}
			Ln(() => {
				r.value && (dd(document, vd), document.body.style.overflow = "hidden");
			});
		}, {
			immediate: !0,
			flush: "sync"
		}), e;
	});
}));
// node_modules/defu/dist/defu.mjs
function xd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null || Symbol.iterator in e ? !1 : Symbol.toStringTag in e ? Object.prototype.toString.call(e) === "[object Module]" : !0;
}
function Sd(e, t, n = ".", r) {
	if (!xd(t)) return Sd(e, {}, n, r);
	let i = { ...t };
	for (let t of Object.keys(e)) {
		if (t === "__proto__" || t === "constructor") continue;
		let a = e[t];
		a != null && (r && r(i, t, a, n) || (i[t] = Array.isArray(a) && Array.isArray(i[t]) ? [...a, ...i[t]] : xd(a) && xd(i[t]) ? Sd(a, i[t], (n ? `${n}.` : "") + t.toString(), r) : a));
	}
	return i;
}
function Cd(e) {
	return (...t) => t.reduce((t, n) => Sd(t, n, "", e), {});
}
var wd, Td = t((() => {
	wd = Cd();
}));
// node_modules/reka-ui/dist/shared/useComposing.js
function Ed() {
	return typeof navigator < "u" && kd.test(navigator.userAgent);
}
function Dd(e) {
	let t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(!0), r = /* @__PURE__ */ F(!1), i = Z(() => t.value && n.value);
	function a() {
		t.value = !0, n.value = !0, r.value = !1;
	}
	function o(e) {
		e.data && (Od.test(e.data) ? (n.value = !0, r.value = !0) : Ed() && !r.value && (n.value = !1));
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
var Od, kd, Ad = t((() => {
	Q(), Od = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, kd = /android/i;
}));
// node_modules/reka-ui/dist/shared/useDirection.js
function jd(e) {
	let t = cd({ dir: /* @__PURE__ */ F("ltr") });
	return Z(() => e?.value || t.dir?.value || "ltr");
}
var Md = t((() => {
	ud(), Q();
}));
// node_modules/reka-ui/dist/shared/useEmitAsProps.js
function Nd(e) {
	let t = jo(), n = t?.type.emits, r = {};
	return n?.length || console.warn(`No emitted event found. Please check component: ${t?.type.__name}`), n?.forEach((t) => {
		r[me(ue(t))] = (...n) => e(t, ...n);
	}), r;
}
var Pd = t((() => {
	Q();
}));
// node_modules/reka-ui/dist/shared/useFocusGuards.js
function Fd(e = !0) {
	Xn((t) => {
		if (!zu || !Et(e)) return;
		let n = document.querySelectorAll("[data-reka-focus-guard]");
		document.body.insertAdjacentElement("afterbegin", n[0] ?? Id()), document.body.insertAdjacentElement("beforeend", n[1] ?? Id()), Ld++, t(() => {
			Ld === 1 && document.querySelectorAll("[data-reka-focus-guard]").forEach((e) => e.remove()), Ld--;
		});
	});
}
function Id() {
	let e = document.createElement("span");
	return e.setAttribute("data-reka-focus-guard", ""), e.tabIndex = 0, e.style.outline = "none", e.style.opacity = "0", e.style.position = "fixed", e.style.pointerEvents = "none", e;
}
var Ld, Rd = t((() => {
	Q(), Gu(), Ld = 0;
}));
// node_modules/reka-ui/dist/shared/useFormControl.js
function zd(e) {
	return Z(() => !Et(e) || !!Ku(e)?.closest("form"));
}
var Bd = t((() => {
	Q(), ad();
}));
// node_modules/reka-ui/dist/shared/resolveElement.js
function Vd(e) {
	if (e && "$el" in e && ["#text", "#comment"].includes(e.$el?.nodeName)) {
		let t = e.$.subTree;
		for (; t.component;) t = t.component.subTree;
		let n = e.$el.nextElementSibling;
		return t.anchor && n && n.compareDocumentPosition(t.anchor) & 4 ? n : void 0;
	}
	return Ku(e);
}
var Hd = t((() => {
	ad();
}));
// node_modules/reka-ui/dist/shared/useForwardExpose.js
function Ud() {
	let e = jo(), t = /* @__PURE__ */ F(), n = Z(() => r());
	Ra(() => {
		n.value !== r() && Tt(t);
	});
	function r() {
		return Vd(t.value);
	}
	if (!zu) return {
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
var Wd = t((() => {
	Hd(), Q(), Gu();
}));
// node_modules/reka-ui/dist/shared/useForwardProps.js
function Gd(e) {
	let t = jo(), n = Object.keys(t?.type.props ?? {}).reduce((e, n) => {
		let r = (t?.type.props[n]).default;
		return r !== void 0 && (e[n] = r), e;
	}, {}), r = /* @__PURE__ */ At(e);
	return Z(() => {
		let e = {}, i = t?.vnode.props ?? {};
		return Object.keys(i).forEach((t) => {
			e[ue(t)] = i[t];
		}), Object.keys({
			...n,
			...e
		}).reduce((e, t) => (r.value[t] !== void 0 && (e[t] = r.value[t]), e), {});
	});
}
var Kd = t((() => {
	Q();
}));
// node_modules/reka-ui/dist/shared/useForwardPropsEmits.js
function qd(e, t) {
	let n = Gd(e), r = t ? Nd(t) : {};
	return Z(() => ({
		...n.value,
		...r
	}));
}
var Jd = t((() => {
	Pd(), Kd(), Q();
}));
// node_modules/reka-ui/dist/shared/useForwardScopeId.js
function Yd() {
	let e = jo()?.vnode?.scopeId;
	return e ? { [e]: "" } : {};
}
var Xd = t((() => {
	Q();
}));
// node_modules/reka-ui/dist/shared/useGraceArea.js
function Zd(e, t) {
	let n = Fu(!1, 300);
	wu(() => {
		n.value = !1;
	});
	let r = /* @__PURE__ */ F(null), i = Tu();
	function a() {
		r.value = null, n.value = !1;
	}
	function o(e, t) {
		if (!t) return;
		let i = e.currentTarget, a = {
			x: e.clientX,
			y: e.clientY
		}, o = $d(a, Qd(a, i.getBoundingClientRect()), 1), s = ef(t.getBoundingClientRect()), c = nf([...o, ...s]);
		r.value = c, n.value = !0;
	}
	return Xn((n) => {
		if (e.value && t.value) {
			let r = e.value, i = t.value, a = (e) => o(e, i), s = (e) => o(e, r);
			r.addEventListener("pointerleave", a), i.addEventListener("pointerleave", s), n(() => {
				r.removeEventListener("pointerleave", a), i.removeEventListener("pointerleave", s);
			});
		}
	}), Xn((n) => {
		if (r.value) {
			let o = (n) => {
				if (!r.value || !(n.target instanceof Element)) return;
				let o = n.target, s = {
					x: n.clientX,
					y: n.clientY
				}, c = e.value?.contains(o) || t.value?.contains(o), l = !tf(s, r.value), u = !!o.closest("[data-grace-area-trigger]");
				c ? a() : (l || u) && (a(), i.trigger());
			}, s = e.value?.ownerDocument;
			s?.addEventListener("pointermove", o), n(() => s?.removeEventListener("pointermove", o));
		}
	}), {
		isPointerInTransit: n,
		onPointerExit: i.on
	};
}
function Qd(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function $d(e, t, n = 5) {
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
function ef(e) {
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
function tf(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e].x, s = t[e].y, c = t[a].x, l = t[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
function nf(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), rf(t);
}
function rf(e) {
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
var af = t((() => {
	Q(), Gu();
}));
// node_modules/reka-ui/dist/shared/useAgentRegistration.js
function of(e, t, n, r, i) {
	lf.root?.(e, t, n, r, i);
}
function sf(e, t, n, r) {
	lf.item?.(e, t, n, r);
}
var cf, lf, uf = t((() => {
	cf = Symbol.for("reka-ui:agent"), lf = globalThis[cf] ||= {};
})), df, ff, pf, mf, hf, gf, _f, vf, yf, bf = t((() => {
	df = function(e) {
		return typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body;
	}, ff = /* @__PURE__ */ new WeakMap(), pf = /* @__PURE__ */ new WeakMap(), mf = {}, hf = 0, gf = function(e) {
		return e && (e.host || gf(e.parentNode));
	}, _f = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = gf(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}, vf = function(e, t, n, r) {
		var i = _f(t, Array.isArray(e) ? e : [e]);
		mf[n] || (mf[n] = /* @__PURE__ */ new WeakMap());
		var a = mf[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
			e && !s.has(e) && (s.add(e), l(e.parentNode));
		};
		i.forEach(l);
		var u = function(e) {
			e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
				if (s.has(e)) u(e);
				else try {
					var t = e.getAttribute(r), i = t !== null && t !== "false", c = (ff.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
					ff.set(e, c), a.set(e, l), o.push(e), c === 1 && i && pf.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
				} catch (t) {
					console.error("aria-hidden: cannot operate on ", e, t);
				}
			});
		};
		return u(t), s.clear(), hf++, function() {
			o.forEach(function(e) {
				var t = ff.get(e) - 1, i = a.get(e) - 1;
				ff.set(e, t), a.set(e, i), t || (pf.has(e) || e.removeAttribute(r), pf.delete(e)), i || e.removeAttribute(n);
			}), hf--, hf || (ff = /* @__PURE__ */ new WeakMap(), ff = /* @__PURE__ */ new WeakMap(), pf = /* @__PURE__ */ new WeakMap(), mf = {});
		};
	}, yf = function(e, t, n) {
		n === void 0 && (n = "data-aria-hidden");
		var r = Array.from(Array.isArray(e) ? e : [e]), i = t || df(e);
		return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), vf(r, i, n, "aria-hidden")) : function() {
			return null;
		};
	};
}));
// node_modules/reka-ui/dist/shared/useHideOthers.js
function xf(e) {
	let t;
	function n() {
		t?.(), t = void 0;
	}
	z(() => Ku(e), async (e, r, i) => {
		if (n(), !e) return;
		let a = !1;
		if (i(() => {
			a = !0;
		}), await Ln(), await Ln(), a) return;
		let o = !1;
		try {
			o = !!e?.closest("[popover]:not(:popover-open)");
		} catch {}
		o || (lf.hiding?.(), t = yf(e));
	}, { flush: "sync" }), za(n);
}
var Sf = t((() => {
	uf(), Q(), ad(), bf();
}));
// node_modules/reka-ui/dist/shared/useId.js
function Cf(e, t = "reka") {
	if (e) return e;
	let n = cd({ useId: void 0 }), r = n.useId ? n.useId() : hr();
	return t ? `${t}-${r}` : r;
}
var wf = t((() => {
	ud(), Q();
}));
// node_modules/reka-ui/dist/shared/useKbd.js
function Tf() {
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
var Ef = t((() => {}));
// node_modules/reka-ui/dist/shared/useReferencedId.js
function Df(e, t, n) {
	let r = Lf.get(e);
	r || Lf.set(e, r = {});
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
				let e = jo(), t = a();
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
function Of(e) {
	let t = e.claims.values().next().value;
	e.id.value !== t && (e.id.value = t);
}
function kf(e) {
	let t = e.attrs.id;
	return typeof t == "string" && t ? t : void 0;
}
function Af(e) {
	return e.provides;
}
function jf(e, t) {
	for (let n = e.parent; n; n = n.parent) {
		let e = Af(n);
		if (!(n.parent && e === Af(n.parent)) && Object.getOwnPropertySymbols(e).some((n) => e[n] === t)) return n;
	}
}
function Mf(e, t) {
	if (e) {
		if (e.component) t(e.component), Mf(e.component.subTree, t);
		else if (e.suspense) Mf(e.suspense.activeBranch, t), Mf(e.suspense.pendingBranch, t);
		else if (Array.isArray(e.children)) for (let n of e.children) Mf(n, t);
	}
}
function Nf(e, t) {
	let n = jf(e, t);
	n && n.update && (n.proxy?.$forceUpdate(), Mf(n.subTree, (t) => {
		t !== e && !t.isUnmounted && t.update && t.proxy?.$forceUpdate();
	}));
}
function Pf(e) {
	let t = e.subTree?.el?.id;
	return t && t !== e.subTree.props?.id ? t : void 0;
}
function Ff(e, t, n, r, i, a) {
	let o = !Lf.get(t)?.[n], s = Df(t, n, r);
	s.types.add(e.type);
	let c = () => {
		let t = i && Pf(e) || kf(e);
		t ? s.claims.set(e, t) : s.claims.delete(e), Of(s);
	};
	c(), o && r && Nf(e, t);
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
		a ? Ia(t, e) : t(), Ra(t, e);
	} else La(c, e);
	za(() => {
		l?.disconnect(), s.claims.delete(e), Of(s);
	}, e);
}
function If(e, t, n = !0) {
	let r = jo();
	if (!r) return;
	let i = !!r.props.asChild;
	kf(r) ? Ff(r, e, t, n, i, !0) : i && Ia(() => {
		Pf(r) && Ff(r, e, t, n, !0, !1);
	});
}
var Lf, Rf = t((() => {
	Q(), Lf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useSize.js
function zf(e) {
	let t = /* @__PURE__ */ F(), n = Z(() => t.value?.width ?? 0), r = Z(() => t.value?.height ?? 0), i;
	return Ia(() => {
		let n = Ku(e);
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
	}), Ba(() => {
		i?.disconnect(), i = void 0;
	}), {
		width: n,
		height: r
	};
}
var Bf = t((() => {
	Q(), ad();
}));
// node_modules/reka-ui/dist/shared/useStateMachine.js
function Vf(e, t) {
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
var Hf = t((() => {
	Q();
}));
// node_modules/reka-ui/dist/shared/useTriggerId.js
function Uf(e) {
	let t = Xf.get(e);
	return t || (t = /* @__PURE__ */ F(0), Xf.set(e, t)), t;
}
function Wf(e, t) {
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
function Gf(e, t, n) {
	let r = Pr(), i = r.id;
	typeof i == "string" && i ? e.triggerId = i : !e.triggerId && n && (e.triggerId = n()), La(() => {
		r.id !== i && (i = r.id, typeof i == "string" && i && (e.triggerId = i));
	});
	let a = () => {
		let n = t.value?.id;
		n && n !== e.triggerId && (e.triggerId = n);
	};
	Ia(a), Ra(a);
}
function Kf(e, t) {
	Gf({
		get triggerId() {
			return e.contentId;
		},
		set triggerId(t) {
			e.contentId = t;
		}
	}, t), qf(e, t);
}
function qf(e, t) {
	z(t, (t) => {
		t?.id && t.id !== e.contentId && (e.contentId = t.id);
	}, { flush: "post" });
}
function Jf(e, t) {
	let n = Uf(e), r = jo(), i = !1, a = (e) => {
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
	Fa(() => {
		for (let e = r.parent; e && !o; e = e.parent) o = !!e.isDeactivated;
		a(!o);
	}), Ia(d), z(t, d, { flush: "post" }), Cr(() => {
		o = !1, d();
	}), wr(() => {
		o = !0, d();
	}), za(() => {
		c?.disconnect(), a(!1);
	});
}
function Yf(e, t = e) {
	let n = Uf(t);
	return Z(() => n.value > 0 && e.contentId || void 0);
}
var Xf, Zf = t((() => {
	Q(), Xf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useTypeahead.js
function Qf(e) {
	return e.value?.textValue || e.ref.textContent?.trim() || "";
}
function $f(e) {
	let t = Fu("", 1e3), n = (e, n, r) => (t.value += e, tp(n, t.value, r, Qf));
	return {
		search: t,
		handleTypeaheadSearch: (r, i) => {
			if (e) {
				t.value += r, e(r);
				return;
			}
			let a = n(r, i, i.find((e) => e.ref === gu()));
			return a && a.ref.focus(), a?.ref;
		},
		findTypeaheadMatch: n,
		resetTypeahead: () => {
			t.value = "";
		}
	};
}
function ep(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
function tp(e, t, n, r = String) {
	let i = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, a = n ? e.indexOf(n) : -1, o = ep(e, Math.max(a, 0));
	i.length === 1 && (o = o.filter((e) => e !== n));
	let s = o.find((e) => r(e).toLowerCase().startsWith(i.toLowerCase()));
	return s === n ? void 0 : s;
}
var np = t((() => {
	_u(), Gu();
}));
Hf(), Q(), ad(), Gu();
function rp(e, t) {
	let n = /* @__PURE__ */ F(), r = /* @__PURE__ */ F("none"), i = /* @__PURE__ */ F(e), a = e.value ? "mounted" : "unmounted", o, s = t.value?.ownerDocument.defaultView ?? rd, { state: c, dispatch: l } = Vf(a, {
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
		if (zu) {
			let n = new CustomEvent(e, {
				bubbles: !1,
				cancelable: !1
			});
			t.value?.dispatchEvent(n);
		}
	}, d = !1, f = () => {
		u("enter"), ip(t.value) === "none" && u("after-enter");
	};
	z(e, async (e, i) => {
		let a = i !== e;
		if (await Ln(), a) {
			d = !1;
			let a = r.value, o = ip(t.value);
			e ? (l("MOUNT"), t.value ? f() : d = !0) : o === "none" || o === "undefined" || n.value?.display === "none" ? (l("UNMOUNT"), u("leave"), u("after-leave")) : i && a !== o ? (l("ANIMATION_OUT"), u("leave")) : (l("UNMOUNT"), u("after-leave"));
		}
	}, { immediate: !0 });
	let p = (e) => {
		if (e.target !== t.value) return;
		let n = ip(t.value), r = n.includes(CSS.escape(e.animationName)), a = c.value === "mounted" ? "enter" : "leave";
		if (r && (u(`after-${a}`), l("ANIMATION_END"), !i.value)) {
			let e = t.value.style.animationFillMode;
			t.value.style.animationFillMode = "forwards", o = s?.setTimeout(() => {
				t.value?.style.animationFillMode === "forwards" && (t.value.style.animationFillMode = e);
			});
		}
		n === "none" && l("ANIMATION_END");
	}, m = (e) => {
		e.target === t.value && (r.value = ip(t.value));
	}, h = z(t, (e, t, r) => {
		e ? (n.value = getComputedStyle(e), e.addEventListener("animationstart", m), e.addEventListener("animationcancel", p), e.addEventListener("animationend", p), r(() => {
			n.value = void 0, o !== void 0 && s?.clearTimeout(o), e.removeEventListener("animationstart", m), e.removeEventListener("animationcancel", p), e.removeEventListener("animationend", p);
		}), d && (d = !1, f())) : l("ANIMATION_END");
	}, { immediate: !0 }), g = z(c, (e) => {
		r.value = e === "mounted" ? ip(t.value) : "none";
	});
	return Ba(() => {
		h(), g(), o !== void 0 && s?.clearTimeout(o);
	}), { isPresent: Z(() => ["mounted", "unmountSuspended"].includes(c.value)) };
}
function ip(e) {
	return e && getComputedStyle(e).animationName || "none";
}
sd(), Q(), ad();
var ap = /*#__PURE__*/ B({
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
		let { present: r, forceMount: i } = /* @__PURE__ */ kt(e), a = /* @__PURE__ */ F(), { isPresent: o } = rp(r, a);
		n({ present: o });
		let s = t.default({ present: o.value });
		s = od(s || []);
		let c = jo();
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
		return () => i.value || r.value || o.value ? Qi(t.default({ present: o.value })[0], { ref: (e) => {
			let t = Ku(e);
			return t ? (t?.hasAttribute === void 0 || (t?.hasAttribute("data-reka-popper-content-wrapper") ? a.value = t.firstElementChild : a.value = t), t) : (a.value = void 0, t);
		} }) : null;
	}
});
// node_modules/reka-ui/dist/Primitive/Slot.js
function op(e, t) {
	if (!t.default) return null;
	let n = od(t.default()), r = n.findIndex((e) => e.type !== xo);
	if (r === -1) return n;
	let i = n[r], a = i.props ? zi(e, i.props) : e;
	a !== e && delete a.ref;
	let o = Pi({
		...i,
		props: {}
	}, a);
	o.props.disabled === !1 && du(o.type) && (o.props.disabled = void 0);
	let s = pu(o.type, o.props);
	return s && (o.props["aria-disabled"] = s), n.length === 1 ? o : (n[r] = o, n);
}
var sp, cp = t((() => {
	hu(), sd(), Q(), sp = /*#__PURE__*/ B({
		name: "PrimitiveSlot",
		inheritAttrs: !1,
		setup() {
			let { attrs: e, slots: t } = jo();
			return () => op(e, t);
		}
	});
}));
// node_modules/reka-ui/dist/Primitive/Primitive.js
function lp(e) {
	return !!e && typeof e == "object" && (!!e.template || lp(e.extends) || Array.isArray(e.mixins) && e.mixins.some(lp));
}
function up(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((e) => typeof e == "function") ? !0 : lp(t);
}
function dp(e) {
	return !mp.test(e) || hp.test(e) ? !1 : e.includes("-") || !gp.test(e);
}
function fp(e) {
	return typeof e == "string" ? !dp(e) : up(e);
}
var pp, mp, hp, gp, _p, vp = t((() => {
	hu(), cp(), Q(), pp = [
		"area",
		"img",
		"input"
	], mp = /^[a-z][\w.-]*$/i, hp = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, gp = /[_.]/, _p = /*#__PURE__*/ B({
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
			let { attrs: t, slots: n } = jo(), r = /* @__PURE__ */ bt(e), i = r.asChild ? "template" : r.as;
			return typeof i == "string" && pp.includes(i) ? () => Qi(i, t) : i === "template" ? () => op(t, n) : () => {
				let e = fp(r.as) ? "div" : r.as, i = pu(e, t);
				return Qi(e, i ? {
					...t,
					"aria-disabled": i
				} : t, { default: n.default });
			};
		}
	});
}));
Hd(), Q();
function yp() {
	let e = /* @__PURE__ */ F();
	return {
		primitiveElement: e,
		currentElement: Z(() => Vd(e.value))
	};
}
uu(), Wd(), uf(), Zf(), vp(), Q(), ad();
var [bp, xp] = /*#__PURE__*/ cu("CollapsibleRoot"), Sp = /* @__PURE__ */ B({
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
		let r = e, i = nd(r, "open", n, {
			defaultValue: r.defaultOpen,
			passive: r.open === void 0
		}), { disabled: a, unmountOnHide: o } = /* @__PURE__ */ kt(r);
		return of("collapsible", xp(Wf({
			contentId: "",
			disabled: a,
			open: i,
			unmountOnHide: o,
			onOpenToggle: () => {
				a.value || (i.value = !i.value);
			}
		}, ["contentId"])), r), t({ open: i }), Ud(), (t, n) => (U(), G(I(_p), {
			as: e.as,
			"as-child": r.asChild,
			"data-state": I(i) ? "open" : "closed",
			"data-disabled": I(a) ? "" : void 0
		}, {
			default: L(() => [H(t.$slots, "default", { open: I(i) })]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state",
			"data-disabled"
		]));
	}
});
Wd(), wf(), Zf(), vp(), Q();
var Cp = /* @__PURE__ */ B({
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
		let n = e, r = t, i = bp();
		i.contentId ||= Cf(void 0, "reka-collapsible-content");
		let a = /* @__PURE__ */ F(), { forwardRef: o, currentElement: s } = Ud();
		Kf(i, s);
		let c = /* @__PURE__ */ F(0), l = /* @__PURE__ */ F(0), u = Z(() => i.open.value), d = /* @__PURE__ */ F(u.value), f = /* @__PURE__ */ F(), p = !1;
		z(() => [u.value, a.value?.present], async () => {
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
		let m = Z(() => d.value && i.open.value);
		Ia(() => {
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
		return z(s, v, {
			immediate: !0,
			flush: "post"
		}), za(() => v(void 0)), (t, r) => (U(), G(I(ap), {
			ref_key: "presentRef",
			ref: a,
			present: e.forceMount || I(i).open.value,
			"force-mount": !0
		}, {
			default: L(({ present: r }) => [X(I(_p), zi(t.$attrs, {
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
				default: L(() => [!I(i).unmountOnHide.value || r ? H(t.$slots, "default", {}, void 0, void 0, 0) : J("v-if", !0)]),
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
hu(), Wd(), vp(), Q();
var wp = /* @__PURE__ */ B({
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
		Ud();
		let n = bp();
		return (r, i) => (U(), G(I(_p), {
			type: e.as === "button" ? "button" : void 0,
			as: e.as,
			"as-child": t.asChild,
			"aria-controls": I(n).contentId || void 0,
			"aria-expanded": I(n).open.value,
			"data-state": I(n).open.value ? "open" : "closed",
			"data-disabled": I(n).disabled?.value ? "" : void 0,
			disabled: I(fu)(I(n).disabled?.value, t.as, t.asChild),
			onClick: I(n).onOpenToggle
		}, {
			default: L(() => [H(r.$slots, "default")]),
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
Q(), Gu();
function Tp(e) {
	let t = Object.keys(e), n = Me(), r = /* @__PURE__ */ Ct(0), i = !1;
	function a() {
		if (i = !0, !zu || n && !n.active) return;
		let a = () => z(t.map((t) => e[t]), () => {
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
Cu(), Q(), eu(), ad();
function Ep({ type: e, defaultValue: t, modelValue: n }) {
	let r = n || t;
	return n !== void 0 || t !== void 0 ? Array.isArray(r) ? "multiple" : "single" : e ?? "single";
}
function Dp({ type: e, defaultValue: t, modelValue: n }) {
	return e || Ep({
		type: e,
		defaultValue: t,
		modelValue: n
	});
}
function Op({ type: e, defaultValue: t }) {
	return t === void 0 ? e === "single" ? void 0 : [] : t;
}
function kp(e, t) {
	let n = Z(() => Dp(e)), r = nd(e, "modelValue", t, {
		defaultValue: Op(e),
		passive: e.modelValue === void 0,
		deep: !0
	});
	function i(e) {
		if (n.value === "single") r.value = Yl(e, r.value) ? void 0 : e;
		else {
			let t = Array.isArray(r.value) ? [...r.value || []] : [r.value].filter(Boolean);
			if (Su(t, e)) {
				let n = t.findIndex((t) => Yl(t, e));
				t.splice(n, 1);
			} else t.push(e);
			r.value = t;
		}
	}
	return {
		modelValue: r,
		changeModelValue: i,
		isSingle: Z(() => n.value === "single")
	};
}
uu(), uf(), Zf(), Q(), ad();
var [Ap, jp] = /*#__PURE__*/ cu("DialogRoot"), Mp = /* @__PURE__ */ B({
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
		let n = e, r = nd(n, "open", t, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), i = /* @__PURE__ */ F(), a = /* @__PURE__ */ F(), o = /* @__PURE__ */ F(!1), { modal: s, unmountOnHide: c } = /* @__PURE__ */ kt(n), l = Ap(null), u = /* @__PURE__ */ F(0), d;
		if (l) {
			let e = Symbol("nestedDialog");
			z([r, u], ([t, n]) => l.onNestedOpenChange(e, n + +!!t), { immediate: !0 }), za(() => l.onNestedOpenChange(e, 0));
		}
		return of("dialog", jp(Wf({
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
		}, ["contentId"])), n), (e, t) => H(e.$slots, "default", {
			open: I(r),
			close: () => r.value = !1
		});
	}
});
Wd(), vp(), Q();
var Np = /* @__PURE__ */ B({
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
		Ud();
		let n = Ap();
		return (r, i) => (U(), G(I(_p), zi(t, {
			type: e.as === "button" ? "button" : void 0,
			onClick: i[0] ||= (e) => I(n).onOpenChange(!1)
		}), {
			default: L(() => [H(r.$slots, "default")]),
			_: 3
		}, 16, ["type"]));
	}
});
// node_modules/reka-ui/dist/shared/vShowWhenKept.js
Q();
var Pp = "kept", Fp = (e) => e.arg === Pp, Ip = (e) => ({
	...e,
	transition: null
}), Lp = (e) => e.transition?.persisted ? e : Ip(e), Rp = {
	name: "show",
	beforeMount(e, t, n, r) {
		Fp(t) && Js.beforeMount(e, t, Lp(n), r);
	},
	mounted(e, t, n, r) {
		Fp(t) && Js.mounted(e, t, Lp(n), r);
	},
	updated(e, t, n, r) {
		let i = r.dirs?.some((e) => e.dir === Rp && Fp(e)) ?? !1;
		Fp(t) ? i ? Js.updated(e, t, n, r) : Js.beforeMount(e, t, Ip(n), null) : i && Js.updated(e, {
			...t,
			value: !0
		}, n, r);
	},
	beforeUnmount(e, t, n, r) {
		Fp(t) && Js.beforeUnmount(e, t, n, r);
	},
	getSSRProps(e) {
		return Fp(e) && !e.value ? { style: { display: "none" } } : {};
	}
};
// node_modules/reka-ui/dist/FocusScope/utils.js
function zp(e) {
	let t = e?.ownerDocument;
	if (!t) return !1;
	let n = nm.get(e);
	for (let e = n?.parent; e; e = e.parent) if (e.focusLeftAtUnmount !== void 0) return e.focusLeftAtUnmount;
	let r = t.activeElement;
	for (; r?.shadowRoot?.activeElement;) r = r.shadowRoot.activeElement;
	if (!r || r === t.body || r === t.documentElement) return !1;
	for (let t = r; t; t = t.parentElement ?? t.getRootNode().host ?? null) {
		if (t === e) return !1;
		for (let e = nm.get(t); e; e = e.parent) if (e === n) return !1;
	}
	return !0;
}
function Bp(e, t) {
	let n = t;
	for (; n;) {
		if (e.contains(n)) return !0;
		n = n.getRootNode().host ?? null;
	}
	return !1;
}
function Vp(e, { select: t = !1 } = {}) {
	let n = gu();
	for (let r of e) if (Qp(r, { select: t }), gu() !== n) return !0;
}
function Hp(e, t = Up(e)) {
	return [Yp(t, e), Yp([...t].reverse(), e)];
}
function Up(e) {
	let t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return Wp(e) || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (; n.nextNode();) t.push(n.currentNode);
	return qp(t, e).sort((e, t) => e.tabIndex === t.tabIndex ? 0 : e.tabIndex === 0 ? 1 : t.tabIndex === 0 ? -1 : e.tabIndex - t.tabIndex);
}
function Wp(e) {
	return !!e.disabled || e.matches(":disabled");
}
function Gp(e) {
	return e?.tagName === "INPUT" && e.type === "radio";
}
function Kp(e, t) {
	return Gp(e) && Gp(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function qp(e, t) {
	let n = e.filter((e) => Gp(e) && e.checked && e.name !== "" && !Xp(e, { upTo: t }));
	if (!n.length) return e;
	let r = gu();
	return e.filter((e) => !Gp(e) || e === r || n.includes(e) || !n.some((t) => Kp(t, e)));
}
function Jp(e, t) {
	let n = e.indexOf(t);
	n === -1 && (n = e.findIndex((e) => Kp(e, t)));
	let r = Gp(t) ? [t] : [];
	return e.filter((e, t) => !Gp(e) || e.name === "" ? t > n : Xp(e, {}) || !e.checked && r.some((t) => Kp(t, e)) ? !1 : (r.push(e), t > n));
}
function Yp(e, t) {
	for (let n of e) if (!Xp(n, { upTo: t })) return n;
}
function Xp(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function Zp(e) {
	return e instanceof HTMLInputElement && "select" in e;
}
function Qp(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = gu();
		e.focus({ preventScroll: !0 }), e !== n && Zp(e) && t && e.select();
	}
}
var $p, em, tm, nm, rm = t((() => {
	_u(), $p = "focusScope.autoFocusOnMount", em = "focusScope.autoFocusOnUnmount", tm = {
		bubbles: !1,
		cancelable: !0
	}, nm = /* @__PURE__ */ new WeakMap();
})), im, am = t((() => {
	Q(), im = /*#__PURE__*/ dt({
		layersRoot: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set()
	});
}));
// node_modules/reka-ui/dist/DismissableLayer/utils.js
function om(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e.ownerDocument?.defaultView;
	return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function sm(e, t) {
	if (!om(t)) return !1;
	if (e.contains(t)) return !0;
	let n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
	if (r?.hasAttribute("data-editable-root") && n?.hasAttribute("data-editable-root") && ![...im.layersRoot].some((n) => n.contains(t) && !n.contains(e))) return !1;
	let i = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
	return !!(n && (r === n || i.indexOf(r) < i.indexOf(n)));
}
function cm(e, t, n = !0, r = () => !0) {
	let i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(() => {}), o = /* @__PURE__ */ new WeakMap(), s = !1, c = [], l = () => {};
	function u() {
		s = !1, l();
		let e = c;
		c = [], e.forEach((e) => e());
	}
	function d(e) {
		s ? c.push(e) : e();
	}
	return Xn((d) => {
		if (!zu || !Et(n)) return;
		let f = t?.value?.ownerDocument ?? globalThis.document, p = () => u(), m = (e) => {
			s && u(), o.set(e, r());
		}, h = async (n) => {
			let c = n.target;
			if (t?.value && c) {
				if (!(o.get(n) ?? r())) f.removeEventListener("click", a.value), i.value = !1;
				else if (sm(t.value, c)) f.removeEventListener("click", a.value), i.value = !1;
				else {
					if (n.target && !i.value) {
						let t = { originalEvent: n };
						function r() {
							vu(um, e, t);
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
function lm(e, t, n = !0) {
	let r = /* @__PURE__ */ F(!1);
	return Xn((i) => {
		if (!zu || !Et(n)) return;
		let a = t?.value?.ownerDocument ?? globalThis.document, o = async (n) => {
			if (!t?.value) return;
			await Ln(), await Ln();
			let i = n.target;
			t.value && i && !sm(t.value, i) && n.target && !r.value && vu(dm, e, { originalEvent: n });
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
var um, dm, fm = t((() => {
	yu(), am(), Q(), Gu(), um = "dismissableLayer.pointerDownOutside", dm = "dismissableLayer.focusOutside";
})), pm, mm = t((() => {
	md(), Wd(), vp(), am(), fm(), Q(), ad(), pm = /* @__PURE__ */ B({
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
			let n = e, r = t, a = Z(() => n.present && !n.exiting), { forwardRef: o, currentElement: s } = Ud(), c = Z(() => s.value?.ownerDocument ?? globalThis.document), l = Z(() => im.layersRoot), u = Z(() => s.value ? Array.from(l.value).indexOf(s.value) : -1), d = Z(() => im.layersWithOutsidePointerEventsDisabled.size > 0), f = Z(() => {
				let e = Array.from(l.value), [t] = e.filter((e) => im.layersWithOutsidePointerEventsDisabled.has(e)).slice(-1), n = e.indexOf(t);
				return u.value >= n;
			}), p = cm(async (e) => {
				let t = [...im.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("pointerDownOutside", e), r("interactOutside", e), await Ln(), e.defaultPrevented || r("dismiss"));
			}, s, () => a.value, () => f.value), m = lm((e) => p.runAfterTouchPress(() => {
				let t = [...im.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("focusOutside", e), r("interactOutside", e), e.defaultPrevented || r("dismiss"));
			}), s);
			return Zu("Escape", (e) => {
				a.value && u.value === l.value.size - 1 && (r("escapeKeyDown", e), e.defaultPrevented || r("dismiss"));
			}, { target: () => c.value?.defaultView ?? globalThis.window }), z([
				s,
				() => n.disableOutsidePointerEvents,
				() => n.present
			], ([e, t, n], r, i) => {
				if (e && n && t) {
					let t = e.ownerDocument;
					dd(t, e), im.layersWithOutsidePointerEventsDisabled.add(e), i(() => {
						im.layersWithOutsidePointerEventsDisabled.delete(e), fd(t, e);
					});
				}
			}, { immediate: !0 }), z([s, a], ([e, t], n, r) => {
				e && t && (l.value.add(e), r(() => {
					l.value.delete(e);
				}));
			}, { immediate: !0 }), Xn((e) => {
				e(() => {
					s.value && (l.value.delete(s.value), im.layersWithOutsidePointerEventsDisabled.delete(s.value));
				});
			}), (t, n) => (U(), G(I(_p), {
				ref: I(o),
				"as-child": e.asChild,
				as: e.as,
				"data-dismissable-layer": "",
				style: i({ pointerEvents: d.value ? f.value ? "auto" : "none" : void 0 }),
				onFocusCapture: I(m).onFocusCapture,
				onBlurCapture: I(m).onBlurCapture,
				onPointerdownCapture: I(p).onPointerDownCapture
			}, {
				default: L(() => [H(t.$slots, "default")]),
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
function hm() {
	let e = _m();
	return {
		add(t) {
			let n = e.value[0];
			t !== n && n?.pause(), e.value = gm(e.value, t), e.value.unshift(t), t.resume();
		},
		remove(t) {
			e.value = gm(e.value, t), e.value[0]?.resume();
		}
	};
}
function gm(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
var _m, vm = t((() => {
	Q(), ad(), _m = Eu(() => /* @__PURE__ */ F([]));
})), ym, bm, xm = t((() => {
	_u(), Wd(), vp(), rm(), vm(), Q(), Gu(), ym = Symbol("FocusScopeNode"), bm = /* @__PURE__ */ B({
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
			let n = e, r = t, { currentRef: i, currentElement: a } = Ud(), o = /* @__PURE__ */ F(null), s = hm(), c = { parent: Yn(ym, void 0) };
			Jn(ym, c), z(a, (e) => {
				e && nm.set(e, c);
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
				let r = gu();
				r && Bp(e, r) ? o.value = r : e.contains(t) || Qp(e);
			}
			Xn((e) => {
				if (!zu) return;
				let t = a.value;
				if (!n.trapped) return;
				let r = t?.ownerDocument ?? document, i = t ? t.getRootNode() : r;
				function s(e) {
					if (l.paused || !t) return;
					let n = e.target;
					t.contains(n) ? o.value = n : Qp(o.value, { select: !0 });
				}
				function c(e) {
					if (l.paused || !t) return;
					let n = e.relatedTarget;
					n !== null && (t.contains(n) || Qp(o.value, { select: !0 }));
				}
				function d(e) {
					e.some((e) => e.removedNodes.length > 0) && u();
				}
				function f(e) {
					if (l.paused || !t) return;
					let n = e.composedPath()[0];
					Bp(t, n) || Qp(o.value, { select: !0 });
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
				let n = new CustomEvent($p, tm), i = (e) => r("mountAutoFocus", e);
				e.addEventListener($p, i), e.dispatchEvent(n), e.removeEventListener($p, i), n.defaultPrevented || (Vp(Up(e), { select: !0 }), gu() === t && Qp(e));
			}
			Xn(async (e) => {
				let t = a.value, i = !1;
				if (e(() => {
					i = !0;
				}), await Ln(), !t || i) return;
				n.present !== !1 && s.add(l);
				let o = gu();
				!t.contains(o) && n.present !== !1 && d(t, o), e(() => {
					let e = new CustomEvent(em, tm), n = (e) => {
						r("unmountAutoFocus", e);
					};
					t.addEventListener(em, n), c.focusLeftAtUnmount = zp(t), t.dispatchEvent(e), t.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
						!e.defaultPrevented && !zp(t) && Qp(o ?? document.body, { select: !0 }), t.removeEventListener(em, n), s.remove(l), t.removeAttribute("data-focus-scope-unmounting"), c.focusLeftAtUnmount = void 0;
					}, 0);
				});
			}), z(() => n.present, async (e, t) => {
				if (!zu) return;
				if (e === !1 && t === !0) {
					s.remove(l);
					return;
				}
				if (e !== !0 || t !== !1) return;
				s.add(l), await Ln();
				let n = a.value;
				if (!n) return;
				let r = gu();
				n.contains(r) || d(n, r);
			});
			function f(e) {
				if (!n.loop && !n.trapped || l.paused) return;
				let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, r = gu();
				if (t && r) {
					let t = e.currentTarget, i = Up(t), [a, o] = Hp(t, i);
					a && o ? Yp(Jp(e.shiftKey ? [...i].reverse() : i, r), t) || (e.preventDefault(), n.loop && Qp(e.shiftKey ? o : a, { select: !0 })) : r === t && e.preventDefault();
				}
			}
			return (t, n) => (U(), G(I(_p), {
				ref_key: "currentRef",
				ref: i,
				tabindex: "-1",
				"as-child": e.asChild,
				as: e.as,
				onKeydown: f
			}, {
				default: L(() => [H(t.$slots, "default")]),
				_: 3
			}, 8, ["as-child", "as"]));
		}
	});
}));
// node_modules/reka-ui/dist/Menu/utils.js
_u();
var Sm = ["Enter", " "], Cm = [
	"ArrowDown",
	"PageUp",
	"Home"
], wm = [
	"ArrowUp",
	"PageDown",
	"End"
];
[...Cm, ...wm], [...Sm], [...Sm];
function Tm(e) {
	return e ? "open" : "closed";
}
function Em(e) {
	let t = gu();
	for (let n of e) if (n === t || (n.focus(), gu() !== t)) return;
}
_u(), rm(), Q();
var Dm = /* @__PURE__ */ new WeakMap(), Om = /* @__PURE__ */ new WeakSet();
function km(e, t) {
	Dm.set(e, t), Om.add(e), setTimeout(() => Om.delete(e));
}
function Am(e, t) {
	if (Om.delete(e)) return;
	let n = gu();
	n && t && Bp(t, n) || Dm.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function jm(e) {
	return Dm.get(e) ?? void 0;
}
function Mm(e) {
	return [jm(e), e.triggerElement.value].find((e) => e?.isConnected);
}
Wd(), wf(), Zf(), mm(), xm(), Q(), Gu();
var Nm = /* @__PURE__ */ B({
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
		let n = e, r = t, i = Ap(), { forwardRef: a, currentElement: o } = Ud();
		return Kf(i, o), Jf(i, o), i.titleId ||= Cf(void 0, "reka-dialog-title"), i.descriptionId ||= Cf(void 0, "reka-dialog-description"), Ia(() => {
			i.contentElement = o;
		}), z(i.open, (e) => {
			e && zu && Am(i, o.value);
		}, {
			immediate: !0,
			flush: "sync"
		}), Ba(() => {
			i.contentElement === o && (i.contentElement = /* @__PURE__ */ Ct());
		}), (t, o) => (U(), G(I(bm), {
			"as-child": "",
			loop: "",
			trapped: n.trapFocus,
			present: n.present,
			onMountAutoFocus: o[5] ||= (e) => r("openAutoFocus", e),
			onUnmountAutoFocus: o[6] ||= (e) => r("closeAutoFocus", e)
		}, {
			default: L(() => [X(I(pm), zi({
				id: I(i).contentId,
				ref: I(a),
				as: e.as,
				"as-child": e.asChild,
				present: I(i).open.value && n.present,
				"disable-outside-pointer-events": e.disableOutsidePointerEvents,
				role: "dialog",
				"aria-describedby": I(i).descriptionId,
				"aria-labelledby": I(i).titleId,
				"data-state": I(Tm)(I(i).open.value),
				"data-nested-dialog-open": I(i).nestedOpenDialogCount.value > 0 ? "" : void 0,
				style: { "--nested-dialogs": I(i).nestedOpenDialogCount.value }
			}, t.$attrs, {
				onDismiss: o[0] ||= (e) => I(i).onOpenChange(!1),
				onEscapeKeyDown: o[1] ||= (e) => r("escapeKeyDown", e),
				onFocusOutside: o[2] ||= (e) => r("focusOutside", e),
				onInteractOutside: o[3] ||= (e) => r("interactOutside", e),
				onPointerDownOutside: o[4] ||= (e) => r("pointerDownOutside", e)
			}), {
				default: L(() => [H(t.$slots, "default")]),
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
bd(), Pd(), Wd(), Sf(), rm(), Q();
var Pm = /* @__PURE__ */ B({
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
		let n = e, r = t, i = Ap(), a = hd(!1);
		z([
			() => n.present,
			i.overlayPresent,
			i.open
		], ([e, t, n]) => {
			e ? t ? a.value = !0 : n && (a.value = !1) : a.value = !1;
		}, {
			immediate: !0,
			flush: "post"
		});
		let o = Nd(r), { forwardRef: s, currentElement: c } = Ud();
		xf(Z(() => i.open.value && n.present ? c.value : void 0));
		let l = Z(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return z(() => n.present, (e, t) => {
			!e && t && !zp(i.contentElement.value ?? null) && Mm(i)?.focus();
		}), (t, r) => (U(), G(Nm, zi({
			...l.value,
			...I(o)
		}, {
			ref: I(s),
			present: e.present,
			"trap-focus": I(i).open.value,
			"disable-outside-pointer-events": n.disableOutsidePointerEvents,
			onCloseAutoFocus: r[0] ||= (e) => {
				e.defaultPrevented || (e.preventDefault(), I(zp)(e.target) || I(Mm)(I(i))?.focus());
			},
			onPointerDownOutside: r[1] ||= (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			},
			onFocusOutside: r[2] ||= (e) => {
				e.preventDefault();
			}
		}), {
			default: L(() => [H(t.$slots, "default")]),
			_: 3
		}, 16, [
			"present",
			"trap-focus",
			"disable-outside-pointer-events"
		]));
	}
});
Pd(), Wd(), rm(), Q();
var Fm = /* @__PURE__ */ B({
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
		let n = e, r = Nd(t);
		Ud();
		let i = Ap(), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), s = Z(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return z(() => n.present, (e, t) => {
			!e && t && (!a.value && !zp(i.contentElement.value ?? null) && Mm(i)?.focus(), a.value = !1, o.value = !1);
		}), (t, n) => (U(), G(Nm, zi({
			...s.value,
			...I(r)
		}, {
			present: e.present,
			"trap-focus": !1,
			"disable-outside-pointer-events": !1,
			onCloseAutoFocus: n[0] ||= (e) => {
				e.defaultPrevented || (!a.value && !I(zp)(e.target) && I(Mm)(I(i))?.focus(), e.preventDefault()), a.value = !1, o.value = !1;
			},
			onInteractOutside: n[1] ||= (e) => {
				e.defaultPrevented || (a.value = !0, e.detail.originalEvent.type === "pointerdown" && (o.value = !0));
				let t = e.target;
				[I(i).triggerElement.value, I(jm)(I(i))].some((e) => e?.contains(t)) && e.preventDefault(), e.detail.originalEvent.type === "focusin" && o.value && e.preventDefault();
			}
		}), {
			default: L(() => [H(t.$slots, "default")]),
			_: 3
		}, 16, ["present"]));
	}
});
Pd(), Wd(), Q();
var Im = /* @__PURE__ */ B({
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
		let n = e, r = t, i = Ap(), a = Nd(r), { forwardRef: o } = Ud(), s = Z(() => n.forceMount || !i.unmountOnHide.value), c = Z(() => !n.forceMount && !i.unmountOnHide.value), l = Z(() => c.value ? "kept" : null), u = Z(() => i.modal.value ? Pm : Fm);
		return (e, t) => (U(), G(I(ap), {
			present: I(i).open.value,
			"force-mount": s.value
		}, {
			default: L(({ present: t }) => [R((U(), G(kr(u.value), zi({
				ref: I(o),
				present: !s.value || t
			}, {
				...n,
				...I(a),
				...e.$attrs
			}), {
				default: L(() => [H(e.$slots, "default")]),
				_: 3
			}, 16, ["present"])), [[
				I(Rp),
				!c.value || t,
				l.value
			]])]),
			_: 3
		}, 8, ["present", "force-mount"]));
	}
});
bd(), Wd(), vp(), Q();
var Lm = /* @__PURE__ */ B({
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
		let t = e, n = Ap(), r = hd(t.present);
		return z(() => t.present, (e) => r.value = e), z(() => t.present || n.open.value, (e) => n.overlayPresent.value = e, { immediate: !0 }), za(() => n.overlayPresent.value = !1), Ud(), (t, r) => (U(), G(I(_p), {
			as: e.as,
			"as-child": e.asChild,
			"data-state": I(n).open.value ? "open" : "closed",
			style: { "pointer-events": "auto" },
			onPointerdown: r[0] ||= yc(() => {}, [
				"left",
				"self",
				"prevent"
			])
		}, {
			default: L(() => [H(t.$slots, "default")]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state"
		]));
	}
});
Wd(), Q();
var Rm = /* @__PURE__ */ B({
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
		let t = e, n = Ap(), { forwardRef: r } = Ud(), i = Z(() => t.forceMount || !n.unmountOnHide.value);
		return (t, a) => I(n)?.modal.value ? (U(), G(I(ap), {
			key: 0,
			present: I(n).open.value,
			"force-mount": i.value
		}, {
			default: L(({ present: a }) => [R(X(Lm, zi(t.$attrs, {
				ref: I(r),
				as: e.as,
				"as-child": e.asChild,
				present: !i.value || a
			}), {
				default: L(() => [H(t.$slots, "default")]),
				_: 3
			}, 16, [
				"as",
				"as-child",
				"present"
			]), [[Js, e.forceMount || I(n).unmountOnHide.value || a]])]),
			_: 3
		}, 8, ["present", "force-mount"])) : J("v-if", !0);
	}
});
ud(), uf(), Q(), ad();
var zm = /* @__PURE__ */ B({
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
		let t = e, n = cd({}), r = Z(() => t.to ?? n.teleportTo?.value ?? "body"), i = Ju();
		return of("portal", t, t), (t, n) => I(i) || e.forceMount ? (U(), G(Ca, {
			key: 0,
			to: r.value,
			disabled: e.disabled,
			defer: e.defer
		}, [H(t.$slots, "default")], 8, [
			"to",
			"disabled",
			"defer"
		])) : J("v-if", !0);
	}
});
// node_modules/reka-ui/dist/Dialog/DialogPortal.js
Q();
var Bm = /* @__PURE__ */ B({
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
		return (e, n) => (U(), G(I(zm), s(Ni(t)), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Wd(), Rf(), vp(), Q();
var Vm = /* @__PURE__ */ B({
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
		let t = e, n = Ap();
		return If(n, "titleId"), Ud(), (e, r) => (U(), G(I(_p), zi(t, { id: I(n).titleId }), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
Wd(), wf(), Zf(), vp(), Q();
var Hm = /* @__PURE__ */ B({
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
		let t = e, n = Ap(), { forwardRef: r, currentElement: i } = Ud();
		n.contentId ||= Cf(void 0, "reka-dialog-content");
		let a = Yf(n);
		Ia(() => {
			n.triggerElement.value = i.value;
		});
		function o(e) {
			n.open.value || km(n, e.currentTarget), n.onOpenToggle();
		}
		return (i, s) => (U(), G(I(_p), zi(t, {
			ref: I(r),
			type: e.as === "button" ? "button" : void 0,
			"aria-haspopup": "dialog",
			"aria-expanded": I(n).open.value || !1,
			"aria-controls": I(n).open.value ? I(a) : void 0,
			"data-state": I(n).open.value ? "open" : "closed",
			onClick: o
		}), {
			default: L(() => [H(i.$slots, "default")]),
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
Q();
var Um = "data-reka-collection-item", Wm = `[${Um}]`, Gm = "data-disabled";
function Km(e) {
	return e.getAttribute(Gm) !== "";
}
function qm(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n.nodeType === 1 && (n.hasAttribute("data-reka-collection-item") || n.querySelector(Wm))) return !0;
	}
	return !1;
}
function Jm(e) {
	for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
	return !1;
}
var Ym, Xm = !1;
function Zm(e) {
	let t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
	if (t !== Ym && (Ym = t, Xm = !1, t)) try {
		let n = e.ownerDocument, r = n.createElement("div"), i = new t(() => {});
		i.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
		let a = i.takeRecords();
		i.disconnect(), Xm = a.length === 1 && a[0].addedNodes.length === 1;
	} catch {
		Xm = !1;
	}
	return Xm ? t : void 0;
}
function Qm(e, t) {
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
				if (n.attributeName === Gm) {
					i = null;
					continue;
				}
			} else if (!qm(n.addedNodes) && !Jm(n.removedNodes)) continue;
			l();
			return;
		}
	}
	function f(t) {
		let o = /* @__PURE__ */ bt(e.value), s = t.querySelectorAll(Wm), c = [];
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
		for (let t = 0; t < r.length; t++) Km(r[t]) && e.push(n[t]);
		return e;
	}
	function m(r = !1) {
		let m = t.value;
		if (!m) return c && u(), [];
		let h = e.value.size, g = Zm(m);
		if (!g) {
			c && u(), f(m);
			let e = r ? n : p();
			return l(), e;
		}
		if (c !== m || s !== g) u(), s !== g && (o = new g(d), s = g), o.observe(m, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [Um, Gm]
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
cp(), Q();
function $m() {
	let e = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ F(), n = Qm(e, t), r = (n, r = !1) => {
		if (!t.value) return;
		let i = e.value.get(n);
		return i && (r || i.ref.dataset.disabled !== "") ? i : void 0;
	}, i = /*#__PURE__*/ B({
		name: "CollectionSlot",
		inheritAttrs: !1,
		setup(e, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = yp();
			return z(o, () => {
				t.value = o.value, n.reset();
			}), za(() => {
				t.value === o.value && (t.value = void 0, n.reset());
			}), () => Qi(sp, {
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
		Ia(o), Ra(o), za(a);
	}
	let o = /*#__PURE__*/ B({
		name: "CollectionItem",
		inheritAttrs: !1,
		props: { value: { validator: () => !0 } },
		setup(t, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = yp();
			return Xn((r) => {
				if (o.value) {
					let i = xt(o.value);
					e.value.set(i, {
						ref: o.value,
						value: t.value
					}), n.invalidate(), r(() => {
						e.value.delete(i), n.invalidate();
					});
				}
			}), () => Qi(sp, {
				...i,
				[Um]: "",
				ref: a
			}, r);
		}
	}), s = Z(() => Array.from(e.value.values())), c = Z(() => e.value.size);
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
function eh(e) {
	return Yn(`${e}CollectionProvider`) ?? $m();
}
function th(e, t = () => void 0, n = {}) {
	eh(n.key ?? "").registerItem(e, t);
}
function nh(e = {}) {
	let { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`, i;
	if (n) {
		i = $m(), Jn(r, i);
		let { order: e } = i;
		Ne(e.reset);
	} else i = eh(t);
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
Q();
var rh = /* @__PURE__ */ new Set(), ih = class {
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
			let n = t ?? rh, r = e ?? rh;
			for (let e of n) r.has(e) || this.flip(e, !1);
			for (let e of r) n.has(e) || this.flip(e, !0);
		} else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
		this.currentRef.value = e, this.activeRef.value = this.isActive(e);
	}
};
function ah(e) {
	return oh(new ih(!1), e);
}
function oh(e, t, n) {
	let r = Me();
	return e.pending = () => {
		let i = !1, a = () => z(t, (t) => {
			i ? (e.update(t), n?.(e.current)) : (i = !0, e.start(t));
		}, {
			flush: "sync",
			immediate: !0
		});
		r ? r.run(a) : a();
	}, e;
}
var sh = class {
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
function ch(e, t) {
	let n = new sh(e);
	return Me() && Ne(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHidden.js
var lh, uh = t((() => {
	vp(), Q(), lh = /* @__PURE__ */ B({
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
			return (t, r) => (U(), G(I(_p), {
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
				default: L(() => [H(t.$slots, "default")]),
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
uh(), Q();
var dh = /* @__PURE__ */ B({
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
		let t = e, { primitiveElement: n, currentElement: r } = yp();
		return z(Z(() => t.checked ?? t.value), (e, n) => {
			if (!r.value) return;
			let i = r.value, a = window.HTMLInputElement.prototype, o = t.checked === void 0 ? "value" : "checked", s = Object.getOwnPropertyDescriptor(a, o).set;
			if (s && e !== n) {
				let t = new Event("input", { bubbles: !0 }), n = new Event("change", { bubbles: !0 });
				s.call(i, e ?? ""), i.dispatchEvent(t), i.dispatchEvent(n);
			}
		}, { flush: "post" }), (e, r) => (U(), G(lh, zi({
			ref_key: "primitiveElement",
			ref: n
		}, {
			...t,
			...e.$attrs
		}, { as: "input" }), null, 16));
	}
});
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHiddenInput.js
Q();
var fh = /* @__PURE__ */ B({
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
		let t = e, n = Z(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = Z(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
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
		return (i, a) => (U(), W(Y, null, [J(" We render single input if it's required "), n.value ? (U(), G(dh, zi({ key: e.name }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"])) : (U(!0), W(Y, { key: 1 }, V(r.value, (e) => (U(), G(dh, zi({ key: e.name }, { ref_for: !0 }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"]))), 128))], 2112));
	}
});
// node_modules/reka-ui/dist/Listbox/utils.js
eu();
function ph(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => mh(e, t, n)) : mh(e, t, n);
}
function mh(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Yl(e, t);
}
Q(), eu(), Gu();
var hh = /* @__PURE__ */ new Set([
	"[object Object]",
	"[object Array]",
	"[object Map]",
	"[object Set]"
]);
function gh(e, t, n) {
	if (typeof e != "object" || !e || t.has(e)) return !0;
	let r = Object.prototype.toString.call(e);
	if (!hh.has(r) || n && !/* @__PURE__ */ gt(e)) return !1;
	if (t.add(e), r === "[object Map]") {
		for (let [r, i] of e) if (!gh(r, t, n) || !gh(i, t, n)) return !1;
		return !0;
	}
	let i = r === "[object Object]" ? Object.values(e) : e;
	for (let e of i) if (!gh(e, t, n)) return !1;
	return !0;
}
function _h(e, t, n) {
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
			return gh(e, /* @__PURE__ */ new Set(), n) ? `h:${ql(e)}` : void 0;
		} catch {
			return;
		}
	}
}
var vh = class {
	selector = void 0;
	keyed = void 0;
	constructor(e, t) {
		if (this.model = e, this.by = t, typeof t == "function" || !zu) return;
		let n = this.selector = new ih(!0);
		oh(n, () => this.modelKeys(), (e) => {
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
			let e = _h(n, this.by, !0);
			if (e === void 0) return null;
			e !== null && t.add(e);
		}
		return t;
	}
	createHold() {
		return this.selector && new sh(this.selector);
	}
	isSelected(e, t) {
		let n = this.selector;
		if (!n) return ph(this.model(), e, this.by);
		if (n.init(), !this.keyed.value) return t?.release(), ph(this.model(), e, this.by);
		if (t?.key == null && !n.active) return !1;
		let r = _h(e, this.by, !1);
		return r === null ? (t?.release(), !1) : r === void 0 ? (t?.release(), ph(this.model(), e, this.by)) : t ? t.read(r) : n.is(r);
	}
};
// node_modules/reka-ui/dist/RovingFocus/utils.js
_u();
var yh = "rovingFocusGroup.onEntryFocus", bh = {
	bubbles: !1,
	cancelable: !0
}, xh = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function Sh(e, t) {
	return t === "rtl" ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function Ch(e, t, n) {
	let r = Sh(e.key, n);
	if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r))) return xh[r];
}
function wh(e, t = !1) {
	let n = gu();
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), gu() !== n)) return;
}
function Th(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
nu(), uu(), _u(), Md(), Bd(), uf(), Ef(), np(), vp(), Q(), ad(), Gu();
var [Eh, Dh] = /*#__PURE__*/ cu("ListboxRoot"), [Oh, kh] = /*#__PURE__*/ cu("ListboxHighlightScroll"), Ah = /* @__PURE__ */ B({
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
		let r = e, i = n, { multiple: a, max: o, highlightOnHover: c, loop: l, orientation: u, disabled: d, selectionBehavior: f, dir: p } = /* @__PURE__ */ kt(r), { getItems: m, getItem: h } = nh({ isProvider: !0 }), { handleTypeaheadSearch: g } = $f(), { primitiveElement: _, currentElement: v } = yp(), y = Tf(), b = jd(p), x = Oh(null);
		kh({
			suppressHighlightScroll: /* @__PURE__ */ F(!1),
			onHighlightScrollRequest: () => {}
		});
		let S = zd(v), C = /* @__PURE__ */ F(), w = /* @__PURE__ */ F(!1), T = /* @__PURE__ */ F(!0), E = nd(r, "modelValue", i, {
			defaultValue: r.defaultValue ?? (a.value ? [] : void 0),
			passive: r.modelValue === void 0,
			deep: !0
		}), D = new vh(() => E.value, r.by), O = Tp({ modelValue: () => E.value });
		function k(e) {
			return !a.value || !o.value || e.length <= o.value ? !1 : (i("invalid", e[o.value]), !0);
		}
		function A(e) {
			if (r.multiple) {
				let t = Array.isArray(E.value) ? [...E.value] : [], n = t.findIndex((t) => mh(t, e, r.by));
				if (r.selectionBehavior === "toggle" && n === -1 && k([...t, e])) return !1;
				w.value = !0, r.selectionBehavior === "toggle" ? (n === -1 ? t.push(e) : t.splice(n, 1), E.value = t) : (E.value = [e], C.value = e);
			} else w.value = !0, r.selectionBehavior === "toggle" && mh(E.value, e, r.by) ? E.value = void 0 : E.value = e;
			return setTimeout(() => {
				w.value = !1;
			}, 1), !0;
		}
		let j = /* @__PURE__ */ F(null), M = ah(() => j.value), N = /* @__PURE__ */ F(null), ee = /* @__PURE__ */ F(!1), te = /* @__PURE__ */ F(!1), ne = 0, re, ie = Tu(), ae = Tu(), oe = Tu();
		function se() {
			return m().map((e) => e.ref);
		}
		function ce(e, t = !0, n) {
			if (!e) return;
			j.value = e;
			let r = x?.suppressHighlightScroll.value ?? !1;
			(n ?? T.value) && (r ? j.value.focus({ preventScroll: !0 }) : j.value.focus()), r ? x?.onHighlightScrollRequest(t ? () => {
				let e = j.value;
				e?.isConnected && e.scrollIntoView({ block: "nearest" });
			} : void 0) : t && j.value.scrollIntoView({ block: "nearest" });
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
			let n = v.value, i = gu(), a = !i || i === document.body || i === document.documentElement, o = !!t.activeElement && t.selectedElement.contains(t.activeElement);
			if (ee.value || d.value || !T.value || !n?.isConnected || !a || !o || t.selectedElement.isConnected || j.value && j.value !== t.selectedElement) return;
			let s = m(), c = t.candidates.findIndex((e) => e.ref === t.selectedElement);
			if (c === -1) return;
			N.value !== t.selectedElement && N.value?.isConnected || (N.value = null);
			let l = (e) => {
				let t = s.find((t) => mh(t.value, e.value, r.by));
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
			let r = gu(), i = !!r && e.contains(r), a = i && !ee.value && !d.value && T.value && e?.isConnected ? m(!0) : [], o = i && a.some((t) => t.ref === e) ? {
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
			let s = gu() !== r;
			s || ce(e), o && !s && ne === n && (re = o, Ln(() => ue(n)));
		}
		function fe(e, t = {}) {
			let n = t.focus !== !1 && void 0;
			if (ee.value) oe.trigger({
				value: e,
				focus: n
			});
			else {
				let t = m().find((t) => mh(t.value, e, r.by));
				t && ce(t.ref, !0, n);
			}
		}
		function pe(e) {
			if (j.value && j.value.isConnected) {
				if (e.ctrlKey || e.metaKey || e.altKey) return;
				e.preventDefault(), e.stopPropagation(), te.value || j.value.click();
			}
		}
		function me(e) {
			if (T.value) {
				if (w.value = !0, ee.value) ae.trigger(e);
				else {
					let t = e.altKey || e.ctrlKey || e.metaKey;
					if (t && e.key === "a" && a.value) {
						let t = m(), n = t.map((e) => e.value);
						e.preventDefault(), k(n) || (E.value = [...n]);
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
			te.value = !0;
		}
		function ge() {
			Ln(() => {
				te.value = !1;
			});
		}
		function _e() {
			Ln(() => {
				Se(new KeyboardEvent("keydown", { key: "PageUp" }));
			});
		}
		function ve(e) {
			le();
			let t = j.value;
			t?.isConnected && (N.value = t), j.value = null, i("leave", e);
		}
		async function ye(e) {
			let t = e.relatedTarget || e.target;
			await Ln();
			let n = v.value;
			j.value && n && !n.contains(t) && !n.contains(gu()) && ve(e);
		}
		function be(e) {
			le();
			let t = new CustomEvent("listbox.entryFocus", {
				bubbles: !1,
				cancelable: !0
			});
			if (e.currentTarget?.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
				if (N.value) ce(N.value);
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
			let t = Ch(e, u.value, b.value);
			if (!t) return;
			let n = se();
			if (j.value) {
				if (t === "last") n.reverse();
				else if (t === "prev" || t === "next") {
					t === "prev" && n.reverse();
					let r = n.indexOf(j.value), i = l.value && r === n.length - 1;
					if (i && ee.value) {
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
				let e = !j.value && t === "prev" ? n.length - 1 : 0;
				ce(n[e]);
			}
			if (ee.value) return ae.trigger(e);
		}
		function Ce(e, t) {
			if (!ee.value && r.selectionBehavior === "replace" && a.value && Array.isArray(E.value) && (!e.altKey && !e.ctrlKey && !e.metaKey || e.shiftKey) && e.shiftKey) {
				let n = m().filter((e) => e.ref.dataset.disabled !== ""), r = n.find((e) => e.ref === t)?.value;
				if (e.key === y.END ? r = n.at(-1)?.value : e.key === y.HOME && (r = n[0]?.value), !r || !C.value) return;
				let i = tu(n.map((e) => e.value), C.value, r);
				k(i) || (E.value = i);
			}
		}
		function we(e, t = !0) {
			return Te(e, t, !1);
		}
		async function Te(e, t, n, r) {
			if (zu && (await Ln(), !r?.())) {
				if (ee.value) ie.trigger({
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
		return z(E, () => {
			if (!w.value) {
				let e = Ee;
				Ee = !0;
				let t = e && !!r.keepFocusOnValueChange && !v.value?.contains(gu()), n = r.keepFocusOnValueChange ? ++De : void 0, i = n === void 0 ? void 0 : () => n !== De;
				Ln(() => {
					i?.() || Te(void 0, e && !t, t, i);
				});
			}
		}, {
			immediate: !0,
			deep: !0
		}), t({
			highlightedElement: j,
			highlightItem: fe,
			highlightFirstItem: _e,
			highlightSelected: we,
			getItems: m
		}), of("listbox", Dh({
			modelValue: E,
			onValueChange: A,
			onSelection: de,
			multiple: a,
			max: o,
			exceedsMax: k,
			orientation: u,
			dir: b,
			disabled: d,
			highlightOnHover: c,
			loop: l,
			highlightedElement: j,
			highlight: M,
			selection: D,
			isVirtual: ee,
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
		}), r, v), (t, n) => (U(), G(I(_p), {
			ref_key: "primitiveElement",
			ref: _,
			as: e.as,
			"as-child": e.asChild,
			dir: I(b),
			"data-disabled": I(d) ? "" : void 0,
			onPointerleave: ve,
			onFocusout: ye
		}, {
			default: L(() => [H(t.$slots, "default", s(Ni(I(O)()))), I(S) && e.name ? (U(), G(I(fh), {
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
			])) : J("v-if", !0)]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"dir",
			"data-disabled"
		]));
	}
});
vp(), Q(), Gu();
var jh = /* @__PURE__ */ B({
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
		let { CollectionSlot: t } = nh(), n = Eh(), r = Fu(!1, 10), i = Z(() => n.focusable.value && !n.highlightedElement.value ? "0" : "-1");
		return (a, o) => (U(), G(I(t), null, {
			default: L(() => [X(I(_p), {
				role: "listbox",
				as: e.as,
				"as-child": e.asChild,
				tabindex: i.value,
				"aria-orientation": I(n).orientation.value,
				"aria-multiselectable": !!I(n).multiple.value,
				"data-orientation": I(n).orientation.value,
				onMousedown: o[0] ||= yc((e) => r.value = !0, ["left"]),
				onFocus: o[1] ||= (e) => {
					I(r) || I(n).onEnter(e);
				},
				onKeydown: [
					o[2] ||= xc((e) => {
						(I(n).orientation.value !== "vertical" || e.key !== "ArrowLeft" && e.key !== "ArrowRight") && (I(n).orientation.value !== "horizontal" || e.key !== "ArrowUp" && e.key !== "ArrowDown") && (e.preventDefault(), I(n).focusable.value && I(n).onKeydownNavigation(e));
					}, [
						"down",
						"up",
						"left",
						"right",
						"home",
						"end"
					]),
					xc(I(n).onKeydownEnter, ["enter"]),
					I(n).onKeydownTypeAhead
				]
			}, {
				default: L(() => [H(a.$slots, "default")]),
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
Ad(), vp(), Q(), ad();
var Mh = /* @__PURE__ */ B({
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
		let n = e, r = nd(n, "modelValue", t, {
			defaultValue: "",
			passive: n.modelValue === void 0
		}), i = Eh(), { primitiveElement: a, currentElement: o } = yp(), s = Z(() => n.disabled || i.disabled.value || !1), c = /* @__PURE__ */ F();
		Qn(() => c.value = i.highlightedElement.value?.id), Ia(() => {
			i.focusable.value = !1, setTimeout(() => {
				n.autoFocus && o.value?.focus();
			}, 1);
		}), Ba(() => {
			i.focusable.value = !0;
		});
		let { isComposing: l, shouldDeferInput: u, handleCompositionStart: d, handleCompositionUpdate: f, handleCompositionEnd: p } = Dd((e) => {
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
		return (t, n) => (U(), G(I(_p), {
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
			onKeydown: [xc(g, [
				"down",
				"up",
				"home",
				"end"
			]), xc(_, ["enter"])],
			onInput: h,
			onCompositionstart: m,
			onCompositionupdate: I(f),
			onCompositionend: I(p)
		}, {
			default: L(() => [H(t.$slots, "default", { modelValue: I(r) })]),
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
uu(), yu(), Wd(), uf(), wf(), vp(), Q();
var Nh = "listbox.select", [Ph, Fh] = /*#__PURE__*/ cu("ListboxItem"), Ih = /* @__PURE__ */ B({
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
		let n = e, r = t, i = Cf(void 0, "reka-listbox-item"), { CollectionItem: a } = nh(), { forwardRef: o, currentElement: s } = Ud(), c = Eh();
		sf(c, n, s);
		let l = Z(c.highlight ? ch(c.highlight, () => s.value) : () => s.value != null && s.value === c.highlightedElement.value), u = c.selection, d = u?.createHold();
		d && Ne(() => d.release());
		let f = Z(() => u ? u.isSelected(n.value, d) : ph(c.modelValue.value, n.value, c.by)), p = Z(() => c.disabled.value || n.disabled);
		za(() => {
			!c.isVirtual.value && c.highlightedElement.value === s.value && (c.highlightedElement.value = null);
		});
		async function m(e) {
			r("select", e), e?.defaultPrevented || !p.value && e && c.onSelection(s.value, () => c.onValueChange(n.value));
		}
		function h(e) {
			vu(Nh, m, {
				originalEvent: e,
				value: n.value
			});
		}
		return Fh({ isSelected: f }), (t, n) => (U(), G(I(a), { value: e.value }, {
			default: L(() => [$i([
				l.value,
				f.value,
				p.value,
				I(c).focusable.value,
				...Object.entries(t.$attrs).flat()
			], () => X(I(_p), zi({ id: I(i) }, t.$attrs, {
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
				onKeydown: xc(yc(h, ["prevent"]), ["space"]),
				onPointermove: n[0] ||= () => {
					I(c).highlightedElement.value !== I(s) && I(c).highlightOnHover.value && I(c).changeHighlight(I(s), !1, !1);
				}
			}), {
				default: L(() => [H(t.$slots, "default", { selected: f.value })]),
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
// node_modules/reka-ui/dist/Popper/PopperRootContext.js
function Lh(e) {
	let t = Vh.get(e);
	return t || (t = /*#__PURE__*/ cu(`PopperRoot (${e})`), Vh.set(e, t)), t;
}
function Rh(e) {
	return (e ? Lh(e) : Bh)[0]();
}
function zh(e, t) {
	Bh[1](e), t && Lh(t)[1](e);
}
var Bh, Vh, Hh = t((() => {
	uu(), Bh = /*#__PURE__*/ cu("PopperRoot"), Vh = /* @__PURE__ */ new Map();
}));
Wd(), vp(), Hh(), Q();
var Uh = /* @__PURE__ */ B({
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
		let t = e, { forwardRef: n, currentElement: r } = Ud(), i = Rh(t.scope);
		return Zn(() => {
			i.onAnchorChange(t.reference ?? r.value);
		}), (t, r) => (U(), G(I(_p), {
			ref: I(n),
			as: e.as,
			"as-child": e.asChild
		}, {
			default: L(() => [H(t.$slots, "default")]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
Wd(), vp(), Q();
var Wh = {
	key: 0,
	d: "M0 0L6 6L12 0"
}, Gh = {
	key: 1,
	d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
}, Kh = /* @__PURE__ */ B({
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
		return Ud(), (n, r) => (U(), G(I(_p), zi(t, {
			width: e.width,
			height: e.height,
			viewBox: e.asChild ? void 0 : "0 0 12 6",
			preserveAspectRatio: e.asChild ? void 0 : "none"
		}), {
			default: L(() => [H(n.$slots, "default", {}, () => [e.rounded ? (U(), W("path", Gh)) : (U(), W("path", Wh))])]),
			_: 3
		}, 16, [
			"width",
			"height",
			"viewBox",
			"preserveAspectRatio"
		]));
	}
}), qh, Jh, Yh = t((() => {
	uu(), [qh, Jh] = /*#__PURE__*/ cu("PopperContent");
}));
Wd(), Yh(), Q();
var Xh = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, Zh = /* @__PURE__ */ B({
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
		let { forwardRef: t } = Ud(), n = qh(), r = Z(() => Xh[n.placedSide.value]);
		return (a, o) => (U(), W("span", {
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
		}, [X(Kh, zi(a.$attrs, {
			ref: I(t),
			style: { display: "block" },
			as: e.as,
			"as-child": e.asChild,
			rounded: e.rounded,
			width: e.width,
			height: e.height
		}), {
			default: L(() => [H(a.$slots, "default")]),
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
function Qh(e) {
	return e !== null;
}
function $h(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = eg(n), u = {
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
function eg(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var tg = t((() => {}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function ng(e, t, n) {
	return xg(e, bg(t, n));
}
function rg(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function ig(e) {
	return e.split("-")[0];
}
function ag(e) {
	return e.split("-")[1];
}
function og(e) {
	return e === "x" ? "y" : "x";
}
function sg(e) {
	return e === "y" ? "height" : "width";
}
function cg(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function lg(e) {
	return og(cg(e));
}
function ug(e, t, n) {
	n === void 0 && (n = !1);
	let r = ag(e), i = lg(e), a = sg(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = hg(o)), [o, hg(o)];
}
function dg(e) {
	let t = hg(e);
	return [
		fg(e),
		t,
		fg(t)
	];
}
function fg(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function pg(e, t, n) {
	return cg(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
}
function mg(e, t, n, r) {
	let i = ag(e), a = pg(e, n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(fg)))), a;
}
function hg(e) {
	let t = ig(e);
	return Tg[t] + e.slice(t.length);
}
function gg(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function _g(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : gg(e);
}
function vg(e) {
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
var yg, bg, xg, Sg, Cg, wg, Tg, Eg = t((() => {
	yg = [
		"top",
		"right",
		"bottom",
		"left"
	], bg = Math.min, xg = Math.max, Sg = Math.round, Cg = Math.floor, wg = (e) => ({
		x: e,
		y: e
	}), Tg = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	};
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Dg(e, t, n) {
	let { reference: r, floating: i } = e, a = cg(t), o = lg(t), s = sg(a), c = sg(o), l = ig(t), u = ag(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function Og(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = rg(t, e), p = _g(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = vg(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = vg(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
function kg(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function Ag(e) {
	return yg.some((t) => e[t] >= 0);
}
async function jg(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = ig(n), s = ag(n), c = cg(n) === "y", l = Lg.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = rg(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var Mg, Ng, Pg, Fg, Ig, Lg, Rg, zg, Bg, Vg, Hg = t((() => {
	Eg(), Mg = 50, Ng = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: Og
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = Dg(l, r, c), f = r, p = 0, m = {};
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
			}, x && p < Mg && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = Dg(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, Pg = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = rg(e, t) || {};
			if (s == null) return {};
			let l = _g(c), u = lg(n), d = sg(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
			b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
			let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = bg(l[m], S), w = bg(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = ng(C, E, T), O = !o.arrow && ag(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, k = O ? E < C ? E - C : E - T : 0;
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
	}), Fg = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = rg(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = ig(r), _ = cg(o), v = ig(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [hg(o)] : dg(o)), x = p !== "none";
				!d && x && b.push(...mg(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = ug(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === cg(t) || T.every((e) => cg(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (n || (f === "bestFit" ? n = T.filter((e) => {
						let t = cg(e.placement);
						return !x || t === _ || t === "y";
					}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : f === "initialPlacement" && (n = o)), r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, Ig = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = rg(e, t), o = i === "escaped", s = kg(await r.detectOverflow(t, {
					...a,
					...o ? { altBoundary: !0 } : { elementContext: "reference" }
				}), o ? n.floating : n.reference);
				return { data: {
					[i + "Offsets"]: s,
					[i]: Ag(s)
				} };
			}
		};
	}, Lg = /*#__PURE__*/ new Set(["left", "top"]), Rg = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await jg(t, e);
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
	}, zg = function(e) {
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
				} }, ...l } = rg(e, t), u = await a.detectOverflow(t, l), d = cg(i), f = og(d), p = t[f], m = t[d], h = (e, t) => ng(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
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
	}, Bg = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = rg(e, t), c = cg(n), l = og(c), u = t[l], d = t[c], f = rg(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
				if (o) {
					let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
					u < t ? u = t : u > n && (u = n);
				}
				if (s) {
					let e = l === "y" ? "width" : "height", t = Lg.has(ig(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
					d < o ? d = o : d > s && (d = s);
				}
				return {
					[l]: u,
					[c]: d
				};
			}
		};
	}, Vg = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = rg(e, t), c = await i.detectOverflow(t, s), l = ig(n), u = ag(n), d = cg(n) === "y", { width: f, height: p } = r.floating, m, h;
				d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = bg(p - c[m], g), y = bg(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * xg(c.left, c.right) : S = p - 2 * xg(c.top, c.bottom)), await o({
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
function Ug() {
	return typeof window < "u";
}
function Wg(e) {
	return qg(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Gg(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Kg(e) {
	return ((qg(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function qg(e) {
	return Ug() ? e instanceof Node || e instanceof Gg(e).Node : !1;
}
function Jg(e) {
	return Ug() ? e instanceof Element || e instanceof Gg(e).Element : !1;
}
function Yg(e) {
	return Ug() ? e instanceof HTMLElement || e instanceof Gg(e).HTMLElement : !1;
}
function Xg(e) {
	return !Ug() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Gg(e).ShadowRoot;
}
function Zg(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = i_(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Qg(e) {
	return /^(table|td|th)$/.test(Wg(e));
}
function $g(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < u_.length;) try {
		if (e.matches(u_[t])) return !0;
		t++;
	} catch {
		u_.splice(t, 1);
	}
	return !1;
}
function e_(e) {
	let t = Jg(e) ? i_(e) : e;
	return p_(t.transform) || p_(t.translate) || p_(t.scale) || p_(t.rotate) || p_(t.perspective) || !n_() && (p_(t.backdropFilter) || p_(t.filter)) || d_.test(t.willChange || "") || f_.test(t.contain || "");
}
function t_(e) {
	let t = o_(e);
	for (; Yg(t) && !r_(t);) {
		if (e_(t)) return t;
		if ($g(t)) return null;
		t = o_(t);
	}
	return null;
}
function n_() {
	return m_ ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), m_;
}
function r_(e) {
	return /^(html|body|#document)$/.test(Wg(e));
}
function i_(e) {
	return Gg(e).getComputedStyle(e);
}
function a_(e) {
	return Jg(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function o_(e) {
	if (Wg(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Xg(e) && e.host || Kg(e);
	return Xg(t) ? t.host : t;
}
function s_(e) {
	let t = o_(e);
	return r_(t) ? (e.ownerDocument || e).body || Kg(e) : Yg(t) && Zg(t) ? t : s_(t);
}
function c_(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = s_(e), i = r === e.ownerDocument?.body || r === Kg(e), a = Gg(r);
	if (i) {
		let e = l_(a);
		return t.concat(a, a.visualViewport || [], r && Zg(r) ? r : [], e && n ? c_(e) : []);
	}
	return t.concat(r, c_(r, [], n));
}
function l_(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var u_, d_, f_, p_, m_, h_ = t((() => {
	u_ = [":popover-open", ":modal"], d_ = /transform|translate|scale|rotate|perspective|filter/, f_ = /paint|layout|strict|content/, p_ = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function g_(e) {
	let t = i_(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Yg(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Sg(n) !== a || Sg(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function __(e) {
	return Jg(e) ? e : e.contextElement;
}
function v_(e) {
	let t = __(e);
	if (!Yg(t)) return wg(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = g_(t), o = (a ? Sg(n.width) : n.width) / r, s = (a ? Sg(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
function y_(e) {
	let t = Gg(e);
	return !n_() || !t.visualViewport ? H_ : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function b_(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === Gg(e);
}
function x_(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = __(e), o = t && (!r || Jg(r)) ? v_(r || e) : wg(1), s = b_(a, n, r) ? y_(a) : wg(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = Gg(a), t = Jg(r) ? Gg(r) : r, n = e, i = l_(n);
		for (; i && t !== n;) {
			let e = v_(i), t = i.getBoundingClientRect(), r = i_(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = Gg(i), i = l_(n);
		}
	}
	return vg({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function S_(e) {
	return e.currentCSSZoom || 1;
}
function C_(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function w_(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - C_(e, n),
		y: n.top + t.scrollTop
	};
}
function T_(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Kg(r);
	if (r === o) return n;
	let s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = wg(1), l = 0, u = 0, d = Yg(r);
	if ((d || !a) && ((Wg(r) !== "body" || Zg(o)) && (s = a_(r)), d)) {
		let e = x_(r);
		c = v_(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
	}
	let f = !d && !a ? w_(o, s) : wg(0);
	return !Jg(r) && t && (c = wg(S_(t.floating))), {
		width: n.width * c.x,
		height: n.height * c.y,
		x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
		y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
	};
}
function E_(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function D_(e) {
	let t = a_(e), n = e.ownerDocument.body || e, r = xg(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = xg(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + C_(e), o = -t.scrollTop;
	return i_(n).direction === "rtl" && (a += xg(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function O_(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = Gg(e), a = Kg(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !n_() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	let d = C_(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * S_(a);
	if (d <= 0 && f > 0 && f / S_(a.ownerDocument.body || a) <= U_) {
		let e = i_(a).scrollbarGutter;
		e && e !== "auto" && (s -= f);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function k_(e, t) {
	let n = x_(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = v_(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function A_(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = O_(e, n, t);
	else if (t === "document") r = D_(Kg(e));
	else if (Jg(t)) r = k_(t, n);
	else {
		let n = y_(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return vg(r);
}
function j_(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = c_(e, [], !1).filter((e) => Jg(e) && !r_(e)), i = null, a = i_(e).position === "fixed", o = a ? o_(e) : e;
	for (; Jg(o) && !r_(o);) {
		let e = i_(o), t = e_(o), n = i ? i.position : a ? "fixed" : "";
		if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, $g(o)) {
			let e = c_(o, [], !1);
			r = r.filter((t) => !e.includes(t));
			break;
		}
		o = o_(o);
	}
	return t.set(e, r), r;
}
function M_(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? $g(t) ? [] : j_(t, this._c) : [].concat(n), r], o = A_(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = A_(t, a[e], i);
		s = xg(n.top, s), c = bg(n.right, c), l = bg(n.bottom, l), u = xg(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function N_(e) {
	let { width: t, height: n } = g_(e);
	return {
		width: t,
		height: n
	};
}
function P_(e, t, n, r) {
	let i = Yg(t), a = Kg(t), o = n === "fixed", s = x_(e, !0, o, t), c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = 0, u = 0;
	if ((i || !o) && ((Wg(t) !== "body" || Zg(a)) && (c = a_(t)), i)) {
		let e = x_(t, !0, o, t);
		l = e.x + t.clientLeft, u = e.y + t.clientTop;
	}
	i || (l = C_(a));
	let d = !i && !o ? w_(a, c) : wg(0), f = Jg(t) ? 1 : S_(r);
	return {
		x: (s.left + c.scrollLeft - l - d.x) / f,
		y: (s.top + c.scrollTop - u - d.y) / f,
		width: s.width / f,
		height: s.height / f
	};
}
function F_(e) {
	return i_(e).position === "static";
}
function I_(e, t) {
	if (!Yg(e) || i_(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Kg(e) === n && (n = n.ownerDocument.body), n;
}
function L_(e, t) {
	let n = Gg(e);
	if ($g(e)) return n;
	if (!Yg(e)) {
		let t = o_(e);
		for (; t && !r_(t);) {
			if (Jg(t) && !F_(t)) return t;
			t = o_(t);
		}
		return n;
	}
	let r = I_(e, t);
	for (; r && Qg(r) && F_(r);) r = I_(r, t);
	return r && r_(r) && F_(r) && !e_(r) ? n : r || t_(e) || n;
}
function R_(e) {
	return i_(e).direction === "rtl";
}
function z_(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function B_(e, t, n) {
	let r = null, i, a = Kg(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Cg(d), h = Cg(a.clientWidth - (u + f)), g = Cg(a.clientHeight - (d + p)), _ = Cg(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: ng(0, c, 1) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!z_(l, e.getBoundingClientRect())) return s();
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
	let c = Gg(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function V_(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = __(e), u = i || a ? [...l ? c_(l) : [], ...t ? c_(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? B_(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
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
		let t = x_(e);
		v && !z_(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var H_, U_, W_, G_, K_, q_, J_, Y_, X_, Z_, Q_, $_, ev = t((() => {
	Hg(), Eg(), h_(), H_ = /*#__PURE__*/ wg(0), U_ = 25, W_ = async function(e) {
		let t = this.getOffsetParent || L_, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: P_(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, G_ = {
		convertOffsetParentRelativeRectToViewportRelativeRect: T_,
		getDocumentElement: Kg,
		getClippingRect: M_,
		getOffsetParent: L_,
		getElementRects: W_,
		getClientRects: E_,
		getDimensions: N_,
		getScale: v_,
		isElement: Jg,
		isRTL: R_
	}, K_ = Rg, q_ = zg, J_ = Fg, Y_ = Vg, X_ = Ig, Z_ = Pg, Q_ = Bg, $_ = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...G_,
			...i.platform,
			_c: r
		};
		return Ng(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function tv(e) {
	return typeof e == "object" && !!e && "$el" in e;
}
function nv(e) {
	if (tv(e)) {
		let t = e.$el;
		return qg(t) && Wg(t) === "#comment" ? null : t;
	}
	return e;
}
function rv(e) {
	return {
		name: "arrow",
		options: e,
		fn(t) {
			let n = nv(Et(e.element));
			return n == null ? {} : Z_({
				element: n,
				padding: e.padding
			}).fn(t);
		}
	};
}
function iv(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function av(e, t) {
	let n = iv(e);
	return Math.round(t * n) / n;
}
function ov(e, t, n) {
	n === void 0 && (n = {});
	let r = n.whileElementsMounted, i = Z(() => Et(n.open) ?? !0), a = Z(() => Et(n.middleware)), o = Z(() => Et(n.placement) ?? "bottom"), s = Z(() => Et(n.strategy) ?? "absolute"), c = Z(() => Et(n.transform) ?? !0), l = Z(() => nv(e.value)), u = Z(() => nv(t.value)), d = /* @__PURE__ */ F(0), f = /* @__PURE__ */ F(0), p = /* @__PURE__ */ F(s.value), m = /* @__PURE__ */ F(o.value), h = /* @__PURE__ */ Ct({}), g = /* @__PURE__ */ F(!1), _ = Z(() => {
		let e = {
			position: p.value,
			left: "0",
			top: "0"
		};
		if (!u.value) return e;
		let t = av(u.value, d.value), n = av(u.value, f.value);
		return c.value ? {
			...e,
			transform: "translate(" + t + "px, " + n + "px)",
			...iv(u.value) >= 1.5 && { willChange: "transform" }
		} : {
			position: p.value,
			left: t + "px",
			top: n + "px"
		};
	}), v;
	function y() {
		if (l.value == null || u.value == null) return;
		let e = i.value;
		$_(l.value, u.value, {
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
	return z([
		a,
		o,
		s,
		i
	], y, { flush: "sync" }), z([l, u], x, { flush: "sync" }), z(i, S, { flush: "sync" }), Me() && Ne(b), {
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
var sv = t((() => {
	ev(), h_(), Q();
})), cv, lv, uv, dv = t((() => {
	Md(), Wd(), Bf(), vp(), Hh(), Yh(), tg(), Q(), sv(), cv = ["dir"], lv = {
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
	}, uv = /* @__PURE__ */ B({
		inheritAttrs: !1,
		__name: "PopperContent",
		props: /* @__PURE__ */ Lr({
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
			...lv
		}),
		emits: ["placed"],
		setup(e, { emit: t }) {
			let n = e, r = t, a = Rh(n.scope), { forwardRef: o, currentElement: s } = Ud(), c = jd(Z(() => n.dir)), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ F(), { width: d, height: f } = zf(u), p = Z(() => n.side + (n.align === "center" ? "" : `-${n.align}`)), m = Z(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				...n.collisionPadding
			}), h = Z(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = Z(() => ({
				padding: m.value,
				boundary: h.value.filter(Qh),
				altBoundary: h.value.length > 0
			})), _ = Z(() => ({
				mainAxis: n.sideFlip,
				crossAxis: n.alignFlip,
				fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
			})), v = Z(() => [
				K_({
					mainAxis: n.sideOffset + f.value,
					alignmentAxis: n.alignOffset
				}),
				n.prioritizePosition && n.avoidCollisions && J_({
					...g.value,
					..._.value
				}),
				n.avoidCollisions && q_({
					mainAxis: !0,
					crossAxis: !!n.prioritizePosition,
					limiter: n.sticky === "partial" ? Q_() : void 0,
					...g.value
				}),
				!n.prioritizePosition && n.avoidCollisions && J_({
					...g.value,
					..._.value
				}),
				Y_({
					...g.value,
					apply: ({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--reka-popper-available-width", `${n}px`), o.setProperty("--reka-popper-available-height", `${r}px`), o.setProperty("--reka-popper-anchor-width", `${i}px`), o.setProperty("--reka-popper-anchor-height", `${a}px`);
					}
				}),
				u.value && rv({
					element: u.value,
					padding: n.arrowPadding
				}),
				$h({
					arrowWidth: d.value,
					arrowHeight: f.value,
					dir: c.value
				}),
				n.hideWhenDetached && X_({
					strategy: "referenceHidden",
					...g.value
				})
			]), y = /* @__PURE__ */ F(!1);
			wr(() => y.value = !0), Cr(() => y.value = !1);
			let { floatingStyles: b, placement: x, isPositioned: S, middlewareData: C, update: w } = ov(Z(() => n.present && !y.value ? n.reference ?? a.anchor.value : void 0), l, {
				strategy: n.positionStrategy,
				placement: p,
				whileElementsMounted: (...e) => V_(...e, {
					layoutShift: !n.disableUpdateOnLayoutShift,
					animationFrame: n.updatePositionStrategy === "always"
				}),
				middleware: v
			}), T = Z(() => eg(x.value)[0]), E = Z(() => eg(x.value)[1]);
			Zn(() => {
				S.value && r("placed");
			});
			let D = Z(() => {
				let e = C.value.arrow?.centerOffset !== 0;
				return n.hideShiftedArrow && e;
			});
			Xn(() => {
				s.value && l.value && (l.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
			});
			let O = Z(() => b.value.position), k = Z(() => b.value.left), A = Z(() => b.value.top), j = Z(() => S.value ? b.value.transform : "translate(0, -200%)"), M = Z(() => b.value.willChange), N = Z(() => [C.value.transformOrigin?.x, C.value.transformOrigin?.y].join(" ")), ee = Z(() => !!C.value.hide?.referenceHidden), te = Z(() => C.value.arrow?.x ?? 0), ne = Z(() => C.value.arrow?.y ?? 0);
			return Jh({
				placedSide: T,
				onArrowChange: (e) => u.value = e,
				arrowX: te,
				arrowY: ne,
				shouldHideArrow: D
			}), (e, t) => (U(), W("div", {
				ref_key: "floatingRef",
				ref: l,
				"data-reka-popper-content-wrapper": "",
				dir: I(c),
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
			}, [n.memoDependencies ? $i([
				n.asChild,
				n.as,
				T.value,
				E.value,
				I(c),
				I(S),
				...Object.values(e.$attrs),
				...n.memoDependencies
			], () => (U(), G(I(_p), zi({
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
				default: L(() => [H(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			])), t, 0) : (U(), G(I(_p), zi({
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
				default: L(() => [H(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			]))], 12, cv));
		}
	});
})), fv, pv = t((() => {
	Hh(), Q(), fv = /* @__PURE__ */ B({
		inheritAttrs: !1,
		__name: "PopperRoot",
		props: { scope: {
			type: String,
			required: !1
		} },
		setup(e) {
			let t = e, n = /* @__PURE__ */ F();
			return zh({
				anchor: n,
				onAnchorChange: (e) => n.value = e
			}, t.scope), (e, t) => H(e.$slots, "default");
		}
	});
}));
ud(), Q();
function mv(e) {
	let t = cd({ nonce: /* @__PURE__ */ F() });
	return Z(() => e?.value || t.nonce?.value);
}
uu(), Md(), vp(), Q(), ad();
var [hv, gv] = /*#__PURE__*/ cu("RovingFocusGroup"), _v = Symbol("RovingFocusGroupNoActiveItem");
function vv(e) {
	Jn(_v, e);
}
var yv = /* @__PURE__ */ B({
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
		let r = e, i = n, { loop: a, orientation: o, dir: s } = /* @__PURE__ */ kt(r), c = jd(s), l = nd(r, "currentTabStopId", i, {
			defaultValue: r.defaultCurrentTabStopId,
			passive: r.currentTabStopId === void 0
		}), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(0), { getItems: p, CollectionSlot: m } = nh({ isProvider: !0 });
		function h(e) {
			let t = !d.value;
			if (e.currentTarget && e.target === e.currentTarget && t && !u.value) {
				let t = new CustomEvent(yh, bh);
				if (e.currentTarget.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
					let e = p().map((e) => e.ref).filter((e) => e.dataset.disabled !== "");
					wh([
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
		let _ = Yn(_v, void 0);
		Jn(_v, void 0);
		let v;
		return gv({
			loop: a,
			dir: c,
			orientation: o,
			currentTabStopId: l,
			tabStop: ah(() => l.value),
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
		}), (t, n) => (U(), G(I(m), null, {
			default: L(() => [X(I(_p), {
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
				default: L(() => [H(t.$slots, "default")]),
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
wf(), Q();
function bv(e) {
	let t = hv(), n = Cf(), r = () => e.tabStopId?.() || n, i = () => e.focusable?.() ?? !0, a = /* @__PURE__ */ Ct(!1), o = i() && t.claimPreMountTabStop(r(), !!e.active?.()), s = new sh(t.tabStop);
	Ne(() => s.release());
	let c = () => s.read(r()) || o && !t.tabStop.active && !a.value, l = !1, u = (e) => {
		e !== l && (l = e, e ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
	};
	Ia(() => {
		a.value = !0, u(i());
	}), z(i, (e) => {
		a.value && u(e);
	}), Ba(() => u(!1));
	function d(n) {
		if (n.defaultPrevented) return;
		if (n.key === "Tab" && n.shiftKey) {
			t.onItemShiftTab();
			return;
		}
		if (n.target !== n.currentTarget) return;
		let r = Ch(n, t.orientation.value, t.dir.value);
		if (r !== void 0) {
			if (n.metaKey || n.ctrlKey || n.altKey || !e.allowShiftKey?.() && n.shiftKey) return;
			n.preventDefault();
			let i = t.getItems().map((e) => e.ref);
			if (r === "last") i.reverse();
			else if (r === "prev" || r === "next") {
				r === "prev" && i.reverse();
				let e = i.indexOf(n.currentTarget);
				i = t.loop.value ? Th(i, e + 1) : i.slice(e + 1);
			}
			Ln(() => wh(i));
		}
	}
	let f, p = (e) => {
		e !== f && (f?.removeEventListener("keydown", d), f = e, e?.addEventListener("keydown", d));
	};
	za(() => p(void 0));
	let m = () => p(e.element.value ?? void 0);
	Ia(m), Ra(m), th(e.element, () => e.value?.());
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
		[Um]: "",
		tabindex: c() ? 0 : -1,
		"data-orientation": t.orientation.value,
		"data-active": e.active?.() ? "" : void 0,
		"data-disabled": i() ? void 0 : "",
		onMousedown: h,
		onFocus: g,
		onFocusin: _
	}) };
}
Wd(), vp(), Q();
var xv = /* @__PURE__ */ B({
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
		let t = e, n = Pr(), { forwardRef: r, currentElement: i } = Ud(), a = bv({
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
			return zi(e, a.attrs());
		}
		return (t, n) => (U(), G(I(_p), zi(o(), {
			ref: I(r),
			as: e.as,
			"as-child": e.asChild
		}), {
			default: L(() => [H(t.$slots, "default")]),
			_: 3
		}, 16, ["as", "as-child"]));
	}
});
uu(), Q();
var [Sv, Cv] = /*#__PURE__*/ cu("FieldRoot");
// node_modules/reka-ui/dist/Select/utils.js
eu();
var wv = [
	" ",
	"Enter",
	"ArrowUp",
	"ArrowDown"
], Tv = [" ", "Enter"];
function Ev(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => Dv(e, t, n)) : Dv(e, t, n);
}
function Dv(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Yl(e, t);
}
function Ov(e) {
	return e == null || e === "" || Array.isArray(e) && e.length === 0;
}
uu(), xu(), Md(), Bd(), uf(), Zf(), pv(), Q(), ad();
var kv = ["value"], Av = ["selected"], [jv, Mv] = /*#__PURE__*/ cu("SelectRoot"), Nv = /* @__PURE__ */ B({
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
		let n = e, r = t, { multiple: i, dir: a } = /* @__PURE__ */ kt(n), o = Sv(null), s = Z(() => n.name ?? o?.name.value), c = Z(() => o ? n.required || o.required.value : n.required), l = Z(() => !!(n.disabled || o?.disabled.value)), u = nd(n, "modelValue", r, {
			defaultValue: n.defaultValue ?? (i.value ? [] : void 0),
			passive: n.modelValue === void 0,
			deep: !0
		}), d = nd(n, "open", r, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), f = /* @__PURE__ */ F(), p = /* @__PURE__ */ F(), m = /* @__PURE__ */ F({
			x: 0,
			y: 0
		}), h = Z(() => i.value && Array.isArray(u.value) ? u.value?.length === 0 : bu(u.value));
		z(u, () => {
			o?.reportControlState({ filled: !h.value });
		}), nh({ isProvider: !0 });
		let g = jd(a), _ = zd(f), v = /* @__PURE__ */ F(/* @__PURE__ */ new Set()), y = /* @__PURE__ */ F(), b = Z(() => `${i.value ? "multiple" : "single"}:${Array.from(v.value).map((e) => e.value).join(";")}`);
		z([i, u], ([e, t], [n, r]) => {
			e !== n && t !== r && y.value?.selectElement?.dispatchEvent(new Event("change", { bubbles: !0 }));
		}, { flush: "post" });
		function x(e) {
			let t;
			if (i.value) {
				let r = Array.isArray(u.value) ? [...u.value] : [], i = r.findIndex((t) => Dv(t, e, n.by));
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
				for (let t of v.value) if (Ev(e, t.value, n.by)) return t;
			}
		}
		function E(e) {
			let t = /* @__PURE__ */ bt(e);
			v.value.delete(t), S.get(t.value) === t && S.delete(t.value);
		}
		return of("select", Mv(Wf({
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
		}, ["contentId"])), n), (t, n) => (U(), G(I(fv), { scope: "select" }, {
			default: L(() => [H(t.$slots, "default", {
				modelValue: I(u),
				open: I(d)
			}), I(_) && s.value ? (U(), G(Pv, {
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
				default: L(() => [I(bu)(I(u)) ? (U(), W("option", {
					key: 0,
					value: e.nullableValue,
					selected: ""
				}, null, 8, kv)) : J("v-if", !0), (U(!0), W(Y, null, V(Array.from(v.value), (t) => (U(), W("option", zi({ key: t.value ?? "" }, { ref_for: !0 }, t, { selected: I(i) ? I(Ev)(I(u), t.value, e.by) : void 0 }), null, 16, Av))), 128))]),
				_: 1
			}, 8, [
				"multiple",
				"required",
				"name",
				"autocomplete",
				"disabled",
				"value"
			])) : J("v-if", !0)]),
			_: 3
		}));
	}
});
uh(), Q();
var Pv = /* @__PURE__ */ B({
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
		let n = e, r = /* @__PURE__ */ F(), i = jv(), a = Z(() => {
			if (!n.multiple) return n;
			let { value: e, ...t } = n;
			return t;
		});
		z(() => n.value, (e, t) => {
			let i = window.HTMLSelectElement.prototype, a = Object.getOwnPropertyDescriptor(i, "value").set;
			if (e !== t && a && r.value) {
				let t = new Event("change", { bubbles: !0 });
				n.multiple || a.call(r.value, e), r.value.dispatchEvent(t);
			}
		}, { flush: n.multiple ? "post" : "pre" }), t({ selectElement: r });
		function o(e) {
			i.onValueChange(e.target.value);
		}
		return (t, n) => (U(), G(I(lh), {
			"as-child": "",
			"aria-label": e.name || void 0
		}, {
			default: L(() => [K("select", zi({
				ref_key: "selectElement",
				ref: r
			}, a.value, { onInput: o }), [H(t.$slots, "default")], 16)]),
			_: 3
		}, 8, ["aria-label"]));
	}
});
Kd(), dv(), Q();
var Fv = /* @__PURE__ */ B({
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
		let t = Gd(e);
		return (e, n) => (U(), G(I(uv), zi({ scope: "select" }, I(t), { style: {
			boxSizing: "border-box",
			"--reka-select-content-transform-origin": "var(--reka-popper-transform-origin)",
			"--reka-select-content-available-width": "var(--reka-popper-available-width)",
			"--reka-select-content-available-height": "var(--reka-popper-available-height)",
			"--reka-select-trigger-width": "var(--reka-popper-anchor-width)",
			"--reka-select-trigger-height": "var(--reka-popper-anchor-height)"
		} }), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
uu(), bd(), Rd(), Wd(), Kd(), Sf(), Zf(), np(), rm(), mm(), xm(), Q(), ad();
var Iv = {
	onViewportChange: () => {},
	itemTextRefCallback: () => {},
	itemRefCallback: () => {}
}, [Lv, Rv] = /*#__PURE__*/ cu("SelectContent"), zv = /* @__PURE__ */ B({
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
		let n = e, r = t, i = jv();
		Fd(), hd(n.bodyLock);
		let { CollectionSlot: a, getItems: o } = nh(), s = /* @__PURE__ */ F(), { forwardRef: c } = Ud();
		xf(s), Kf(i, s), Jf(i, s);
		let { search: l, handleTypeaheadSearch: u } = $f(), d = /* @__PURE__ */ F(), f = /* @__PURE__ */ F(), p = /* @__PURE__ */ F(), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F(!1);
		function _() {
			f.value && s.value && Em([f.value, s.value]);
		}
		z(m, () => {
			_();
		});
		let { onOpenChange: v, triggerPointerDownPosRef: y } = i;
		Xn((e) => {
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
					t = n.loop ? ep(t, i + 1) : t.slice(i + 1);
				}
				setTimeout(() => Em(t)), e.preventDefault();
			}
		}
		let x = Pu(n, "loop"), S = Gd(Z(() => n.position === "popper" ? x : {}).value);
		return Rv({
			content: s,
			viewport: d,
			onViewportChange: (e) => {
				d.value = e;
			},
			itemRefCallback: (e, t, n) => {
				let r = !h.value && !n, a = Ev(i.modelValue.value, t, i.by);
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
				(Ev(i.modelValue.value, t, i.by) || r) && (p.value = e);
			},
			focusSelectedItem: _,
			position: n.position,
			isPositioned: m,
			searchRef: l
		}), (t, n) => (U(), G(I(a), null, {
			default: L(() => [X(I(bm), {
				"as-child": "",
				onMountAutoFocus: n[6] ||= yc(() => {}, ["prevent"]),
				onUnmountAutoFocus: n[7] ||= (e) => {
					r("closeAutoFocus", e), e.defaultPrevented || (I(zp)(e.target) || I(i).triggerElement.value?.focus({ preventScroll: !0 }), e.preventDefault());
				}
			}, {
				default: L(() => [X(I(pm), {
					"as-child": "",
					"disable-outside-pointer-events": e.disableOutsidePointerEvents,
					onFocusOutside: n[2] ||= yc(() => {}, ["prevent"]),
					onDismiss: n[3] ||= (e) => I(i).onOpenChange(!1),
					onEscapeKeyDown: n[4] ||= (e) => r("escapeKeyDown", e),
					onPointerDownOutside: n[5] ||= (e) => r("pointerDownOutside", e)
				}, {
					default: L(() => [(U(), G(kr(e.position === "popper" ? Fv : Hv), zi({
						...t.$attrs,
						...I(S)
					}, {
						id: I(i).contentId,
						ref: (e) => {
							if (I(c)(e), !e) return;
							let t = I(Ku)(e);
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
						onContextmenu: n[0] ||= yc(() => {}, ["prevent"]),
						onPlaced: n[1] ||= (e) => m.value = !0,
						onKeydown: b
					}), {
						default: L(() => [H(t.$slots, "default")]),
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
iu(), uu(), Wd(), vp(), Q(), ad();
var [Bv, Vv] = /*#__PURE__*/ cu("SelectItemAlignedPosition"), Hv = /* @__PURE__ */ B({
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
		let n = e, r = t, { getItems: a } = nh(), o = jv(), s = Lv(), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!0), u = /* @__PURE__ */ F(), { forwardRef: d, currentElement: f } = Ud(), { viewport: p, selectedItem: m, selectedItemText: h, focusSelectedItem: g } = s;
		function _() {
			if (o.triggerElement.value && o.valueElement.value && u.value && f.value && p?.value && m?.value && h?.value) {
				let e = o.triggerElement.value.getBoundingClientRect(), t = f.value.getBoundingClientRect(), n = o.valueElement.value.getBoundingClientRect(), i = h.value.getBoundingClientRect();
				if (o.dir.value !== "rtl") {
					let r = i.left - t.left, a = n.left - r, o = e.left - a, s = e.width + o, c = Math.max(s, t.width), l = window.innerWidth - 10, d = ru(a, 10, Math.max(10, l - c));
					u.value.style.minWidth = `${s}px`, u.value.style.left = `${d}px`;
				} else {
					let r = t.right - i.right, a = window.innerWidth - n.right - r, o = window.innerWidth - e.right - a, s = e.width + o, c = Math.max(s, t.width), l = window.innerWidth - 10, d = ru(a, 10, Math.max(10, l - c));
					u.value.style.minWidth = `${s}px`, u.value.style.right = `${d}px`;
				}
				let s = a().map((e) => e.ref), l = window.innerHeight - 20, d = p.value.scrollHeight, g = window.getComputedStyle(f.value), _ = Number.parseInt(g.borderTopWidth, 10), v = Number.parseInt(g.paddingTop, 10), y = Number.parseInt(g.borderBottomWidth, 10), b = Number.parseInt(g.paddingBottom, 10), x = _ + v + d + b + y, S = Math.min(m.value.offsetHeight * 5, x), C = window.getComputedStyle(p.value), w = Number.parseInt(C.paddingTop, 10), T = Number.parseInt(C.paddingBottom, 10), E = e.top + e.height / 2 - 10, D = l - E, O = m.value.offsetHeight / 2, k = m.value.offsetTop + O, A = _ + v + k, j = x - A;
				if (A <= E) {
					let e = m.value === s.at(-1);
					u.value.style.bottom = "0px";
					let t = f.value.clientHeight - p.value.offsetTop - p.value.offsetHeight, n = A + Math.max(D, O + (e ? T : 0) + t + y);
					u.value.style.height = `${n}px`;
				} else {
					let e = m.value === s[0];
					u.value.style.top = "0px";
					let t = Math.max(E, _ + p.value.offsetTop + (e ? w : 0) + O) + j;
					u.value.style.height = `${t}px`, p.value.scrollTop = A - E + p.value.offsetTop;
				}
				u.value.style.margin = "10px 0", u.value.style.minHeight = `${S}px`, u.value.style.maxHeight = `${l}px`, r("placed"), requestAnimationFrame(() => c.value = !0);
			}
		}
		let v = /* @__PURE__ */ F("");
		Ia(async () => {
			await Ln(), _(), f.value && (v.value = window.getComputedStyle(f.value).zIndex);
		});
		function y(e) {
			e && l.value === !0 && (_(), g?.(), l.value = !1);
		}
		return ed(o.triggerElement, () => {
			_();
		}), Vv({
			contentWrapper: u,
			shouldExpandOnScrollRef: c,
			onScrollButtonChange: y
		}), (e, t) => (U(), W("div", {
			ref_key: "contentWrapperElement",
			ref: u,
			style: i({
				display: "flex",
				flexDirection: "column",
				position: "fixed",
				zIndex: v.value
			})
		}, [X(I(_p), zi({
			ref: I(d),
			style: {
				boxSizing: "border-box",
				maxHeight: "100%"
			}
		}, {
			...e.$attrs,
			...n
		}), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16)], 4));
	}
});
// node_modules/reka-ui/dist/Select/SelectProvider.js
Q();
var Uv = /* @__PURE__ */ B({
	inheritAttrs: !1,
	__name: "SelectProvider",
	props: { context: {
		type: Object,
		required: !0
	} },
	setup(e) {
		return Mv(e.context), Rv(Iv), (e, t) => H(e.$slots, "default");
	}
});
Jd(), Q();
var Wv = { key: 1 }, Gv = /* @__PURE__ */ B({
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
		let n = e, r = qd(n, t), i = jv(), { CollectionSlot: a } = nh(), o = /* @__PURE__ */ F();
		Ia(() => {
			o.value = new DocumentFragment();
		});
		let c = /* @__PURE__ */ F(), l = Z(() => n.forceMount || i.open.value), u = /* @__PURE__ */ F(l.value);
		z([l, () => c.value?.present], ([e, t]) => {
			u.value = e || !!t;
		}, { flush: "post" });
		let d = Pr(), f = () => Object.fromEntries(Object.entries(d).filter(([e]) => e.startsWith("data-agent-")));
		return (e, t) => l.value || u.value ? (U(), G(I(ap), {
			key: 0,
			ref_key: "presenceRef",
			ref: c,
			present: l.value
		}, {
			default: L(() => [X(zv, s(Ni({
				...I(r),
				...e.$attrs
			})), {
				default: L(() => [H(e.$slots, "default")]),
				_: 3
			}, 16)]),
			_: 3
		}, 8, ["present"])) : o.value ? (U(), W("div", Wv, [(U(), G(Ca, { to: o.value }, [X(Uv, { context: I(i) }, {
			default: L(() => [X(I(a), null, {
				default: L(() => [K("div", s(Ni(f())), [H(e.$slots, "default")], 16)]),
				_: 3
			})]),
			_: 3
		}, 8, ["context"])], 8, ["to"]))])) : J("v-if", !0);
	}
});
vp(), Q();
var Kv = /* @__PURE__ */ B({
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
		return (t, n) => (U(), G(I(_p), {
			"aria-hidden": "true",
			as: e.as,
			"as-child": e.asChild
		}, {
			default: L(() => [H(t.$slots, "default", {}, () => [n[0] ||= q("▼", -1)])]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
uu(), _u(), yu(), Wd(), uf(), wf(), vp(), Q();
var [qv, Jv] = /*#__PURE__*/ cu("SelectItem"), Yv = /* @__PURE__ */ B({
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
		let n = e, r = t, i = jv(), a = Z(() => !!(n.disabled || i.disabled?.value)), o = Lv(), { forwardRef: s, currentElement: c } = Ud();
		sf(i, n, c);
		let { CollectionItem: l } = nh(), u = Z(() => Ev(i.modelValue?.value, n.value, i.by)), d = /* @__PURE__ */ F(!1), f = n.textValue ?? "", p = "select.select";
		async function m(e) {
			if (e.defaultPrevented || a.value) return;
			let t = {
				originalEvent: e,
				value: n.value
			};
			vu(p, h, t);
		}
		async function h(e) {
			await Ln(), r("select", e), e.defaultPrevented || a.value || (i.onValueChange(n.value), i.multiple.value || i.onOpenChange(!1));
		}
		function g(e) {
			a.value || vu(p, (e) => {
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
			await Ln(), e.defaultPrevented || e.currentTarget === gu() && o.onItemLeave?.();
		}
		async function O(e) {
			Tv.includes(e.key) && (b = !0), await Ln(), e.defaultPrevented || (o.searchRef?.value === "" || e.key !== " ") && (Tv.includes(e.key) && m(e), e.key === " " && e.preventDefault());
		}
		if (n.value === "") throw Error("A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.");
		let k = {
			get textValue() {
				return f;
			},
			get value() {
				return n.value;
			},
			typeaheadSelect: g
		};
		Ia(() => {
			c.value && o.itemRefCallback(c.value, n.value, n.disabled);
		});
		let A = Jv({
			value: n.value,
			disabled: Z(() => !!n.disabled),
			textId: Cf(void 0, "reka-select-item-text"),
			isSelected: u,
			onItemTextChange: (e) => {
				f = ((f || e?.textContent) ?? "").trim();
			}
		});
		return (t, n) => (U(), G(I(l), { value: k }, {
			default: L(() => [X(I(_p), {
				ref: I(s),
				role: "option",
				"aria-labelledby": I(A).textId,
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
				default: L(() => [H(t.$slots, "default", { selected: u.value })]),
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
Wd(), vp(), Q();
var Xv = /* @__PURE__ */ B({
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
		let { forwardRef: t } = Ud(), n = qv(), r = /* @__PURE__ */ F();
		return (i, a) => e.forceMount || I(n).isSelected.value || r.value?.present ? (U(), G(I(ap), {
			key: 0,
			ref_key: "presenceRef",
			ref: r,
			present: e.forceMount || I(n).isSelected.value
		}, {
			default: L(() => [X(I(_p), {
				ref: I(t),
				"aria-hidden": "true",
				"data-state": I(n).isSelected.value ? "checked" : "unchecked",
				as: e.as,
				"as-child": e.asChild
			}, {
				default: L(() => [H(i.$slots, "default")]),
				_: 3
			}, 8, [
				"data-state",
				"as",
				"as-child"
			])]),
			_: 3
		}, 8, ["present"])) : J("v-if", !0);
	}
});
Wd(), Rf(), vp(), Q();
var Zv = /* @__PURE__ */ B({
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
		let t = e, n = jv(), r = Lv(), i = qv();
		If(i, "textId");
		let { forwardRef: a, currentElement: o } = Ud(), s = Z(() => ({
			value: i.value,
			disabled: i.disabled.value,
			textContent: o.value?.textContent ?? i.value?.toString() ?? ""
		}));
		return Ia(() => {
			o.value && (i.onItemTextChange(o.value), r.itemTextRefCallback(o.value, i.value, i.disabled.value), n.onOptionAdd(s.value));
		}), Ba(() => {
			n.onOptionRemove(s.value);
		}), (e, n) => (U(), G(I(_p), zi({
			id: I(i).textId,
			ref: I(a)
		}, {
			...t,
			...e.$attrs
		}), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
// node_modules/reka-ui/dist/Select/SelectPortal.js
Q();
var Qv = /* @__PURE__ */ B({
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
		return (e, n) => (U(), G(I(zm), s(Ni(t)), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
hu(), Wd(), wf(), Zf(), np(), vp(), Q();
var $v = /* @__PURE__ */ B({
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
		let t = e, n = jv(), { forwardRef: r, currentElement: i } = Ud(), a = Z(() => n.disabled?.value || t.disabled);
		n.contentId ||= Cf(void 0, "reka-select-content");
		let o = Yf(n);
		Ia(() => {
			n.onTriggerChange(i.value);
		});
		let s = Sv(null), c = Pr();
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
		Ia(() => {
			p = s?.registerControl({
				id: l,
				element: () => i.value,
				getValue: () => n.modelValue.value,
				required: () => !!n.required?.value
			});
		}), za(() => p?.());
		let { getItems: m } = nh(), { search: h, handleTypeaheadSearch: g, findTypeaheadMatch: _, resetTypeahead: v } = $f();
		function y(e) {
			let t = m(), r = t.find((e) => Ev(n.modelValue.value, (/* @__PURE__ */ bt(e.value)).value, n.by)), i = _(e.key, t, r);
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
			!(e.ctrlKey || e.altKey || e.metaKey) && e.key.length === 1 && (n.open.value ? g(e.key, m()) : y(e)), t && e.key === " " || wv.includes(e.key) && (b(), e.preventDefault());
		}
		return (i, s) => (U(), G(I(Uh), {
			scope: "select",
			"as-child": "",
			reference: e.reference
		}, {
			default: L(() => [X(I(_p), zi(u(), {
				ref: I(r),
				role: "combobox",
				type: e.as === "button" ? "button" : void 0,
				"aria-controls": I(n).open.value ? I(o) : void 0,
				"aria-expanded": I(n).open.value || !1,
				"aria-required": I(n).required?.value,
				"aria-autocomplete": "none",
				disabled: I(fu)(a.value, t.as, t.asChild),
				dir: I(n)?.dir.value,
				"data-state": I(n)?.open.value ? "open" : "closed",
				"data-disabled": a.value ? "" : void 0,
				"data-placeholder": I(Ov)(I(n).modelValue?.value) ? "" : void 0,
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
				default: L(() => [H(i.$slots, "default")]),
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
Wd(), vp(), Q();
var ey = /* @__PURE__ */ B({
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
		let t = e, { forwardRef: n, currentElement: r } = Ud(), i = jv();
		Ia(() => {
			i.valueElement = r;
		});
		let a = Z(() => {
			let e = [], t = Array.from(i.optionsSet.value), n = (e) => t.find((t) => Ev(e, t.value, i.by));
			return e = Array.isArray(i.modelValue.value) ? i.modelValue.value.map((e) => n(e)?.textContent ?? "") : [n(i.modelValue.value)?.textContent ?? ""], e.filter(Boolean);
		}), o = Z(() => a.value.length ? a.value.join(", ") : t.placeholder);
		return (r, s) => (U(), G(I(_p), {
			ref: I(n),
			as: e.as,
			"as-child": e.asChild,
			style: { pointerEvents: "none" },
			"data-placeholder": a.value.length ? void 0 : t.placeholder
		}, {
			default: L(() => [H(r.$slots, "default", {
				selectedLabel: a.value,
				modelValue: I(i).modelValue.value
			}, () => [q(P(o.value), 1)])]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-placeholder"
		]));
	}
});
Wd(), vp(), Q();
var ty = /* @__PURE__ */ B({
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
		let t = e, { nonce: n } = /* @__PURE__ */ kt(t), r = mv(n), i = Lv(), a = i.position === "item-aligned" ? Bv() : void 0, { forwardRef: o, currentElement: s } = Ud();
		Ia(() => {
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
		return (e, n) => (U(), W(Y, null, [X(I(_p), zi({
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
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16), X(I(_p), {
			as: "style",
			nonce: I(r)
		}, {
			default: L(() => [...n[0] ||= [q(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-select-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-select-viewport]::-webkit-scrollbar { display: none; } ", -1)]]),
			_: 1
		}, 8, ["nonce"])], 64));
	}
});
uu(), Md(), Wd(), uf(), wf(), vp(), Q(), ad();
var [ny, ry] = /*#__PURE__*/ cu("TabsRoot"), iy = /* @__PURE__ */ B({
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
		let n = e, r = t, { orientation: i, unmountOnHide: a, dir: o } = /* @__PURE__ */ kt(n), c = jd(o);
		Ud();
		let l = nd(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		}), u = /* @__PURE__ */ F(), d = /* @__PURE__ */ Ct(/* @__PURE__ */ new Set()), f = /* @__PURE__ */ F(/* @__PURE__ */ new Map()), p = /* @__PURE__ */ F(/* @__PURE__ */ new Map());
		of("tabs", ry({
			modelValue: l,
			selection: ah(() => l.value),
			changeModelValue: (e) => {
				l.value = e;
			},
			orientation: i,
			dir: c,
			unmountOnHide: a,
			activationMode: n.activationMode,
			baseId: Cf(void 0, "reka-tabs"),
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
		let m = Tp({ modelValue: () => l.value });
		return (t, n) => (U(), G(I(_p), {
			dir: I(c),
			"data-orientation": I(i),
			"as-child": e.asChild,
			as: e.as
		}, {
			default: L(() => [H(t.$slots, "default", s(Ni(I(m)())))]),
			_: 3
		}, 8, [
			"dir",
			"data-orientation",
			"as-child",
			"as"
		]));
	}
});
Zf(), Q();
function ay(e, t) {
	return `${e}-trigger-${t}`;
}
function oy(e, t) {
	return `${e}-content-${t}`;
}
function sy(e, t, n, r) {
	let i = Z(() => e.value.get(t.value) ?? r()), a;
	return Gf({
		get triggerId() {
			return i.value;
		},
		set triggerId(n) {
			a !== void 0 && a !== t.value && e.value.delete(a), a = t.value, e.value.set(t.value, n);
		}
	}, n), z(() => t.value, (t) => {
		if (a === void 0 || a === t) return;
		let n = e.value.get(a);
		e.value.delete(a), a = t, n && e.value.set(t, n);
	}, { flush: "sync" }), za(() => {
		a !== void 0 && e.value.delete(a);
	}), i;
}
function cy(e, t) {
	let n = ch(e.selection, t);
	return () => {
		let r = t(), i = n();
		return r == null ? r === e.modelValue.value : r === r && i;
	};
}
Wd(), vp(), Q();
var ly = /* @__PURE__ */ B({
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
		let t = e, { forwardRef: n, currentElement: r } = Ud(), a = ny(), o = Z(() => a.triggerIds.value.get(t.value) ?? ay(a.baseId, t.value)), s = sy(a.renderedContentIds, t, r, () => oy(a.baseId, t.value)), c = cy(a, () => t.value), l = /* @__PURE__ */ F(c());
		return Ia(() => {
			a.registerContent(t.value), requestAnimationFrame(() => {
				l.value = !1;
			});
		}), z(() => t.value, (e, t) => {
			a.unregisterContent(t), a.registerContent(e);
		}), za(() => {
			a.unregisterContent(t.value);
		}), (t, r) => (U(), G(I(ap), {
			present: e.forceMount || I(c)(),
			"force-mount": ""
		}, {
			default: L(({ present: r }) => [X(I(_p), {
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
				default: L(() => [!I(a).unmountOnHide.value || r ? H(t.$slots, "default", {}, void 0, void 0, 0) : J("v-if", !0)]),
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
Wd(), vp(), Q(), ad();
var uy = /* @__PURE__ */ B({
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
		let n = e, r = ny();
		t({ updateIndicatorStyle: s }), Ud();
		let i = Ju(), a = /* @__PURE__ */ F({
			size: null,
			thickness: null,
			position: null
		}), o = /* @__PURE__ */ F([]);
		z(() => [r.modelValue.value, r?.dir.value], () => {
			s();
		}, {
			immediate: !0,
			flush: "post"
		}), Zn(() => {
			o.value = Array.from(r.tabsList.value?.querySelectorAll("[role=\"tab\"]") || []);
		}), ed(Z(() => [r.tabsList.value, ...o.value]), s);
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
		return (e, t) => I(i) && typeof a.value.size == "number" ? (U(), G(I(_p), zi({ key: 0 }, n, { style: {
			"--reka-tabs-indicator-size": `${a.value.size}px`,
			"--reka-tabs-indicator-thickness": `${a.value.thickness}px`,
			"--reka-tabs-indicator-position": `${a.value.position}px`
		} }), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16, ["style"])) : J("v-if", !0);
	}
});
Wd(), vp(), Q();
var dy = /* @__PURE__ */ B({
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
		let { loop: t } = /* @__PURE__ */ kt(e), { forwardRef: n, currentElement: r } = Ud(), i = ny();
		return i.tabsList = r, vv(() => i.modelValue.value === void 0), (r, a) => (U(), G(I(yv), {
			"as-child": "",
			orientation: I(i).orientation.value,
			dir: I(i).dir.value,
			loop: I(t)
		}, {
			default: L(() => [X(I(_p), {
				ref: I(n),
				role: "tablist",
				"as-child": e.asChild,
				as: e.as,
				"aria-orientation": I(i).orientation.value
			}, {
				default: L(() => [H(r.$slots, "default")]),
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
hu(), Wd(), uf(), vp(), Q();
var fy = /* @__PURE__ */ B({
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
		let t = e, { forwardRef: n, currentElement: r } = Ud(), i = ny();
		sf(i, t, r);
		let a = sy(i.triggerIds, t, r, () => ay(i.baseId, t.value)), o = Z(() => i.contentIds.value.has(t.value) ? i.renderedContentIds.value.get(t.value) ?? oy(i.baseId, t.value) : void 0), s = cy(i, () => t.value), c = bv({
			element: r,
			focusable: () => !t.disabled,
			active: s
		});
		return (r, l) => (U(), G(I(_p), zi(zi(r.$attrs, I(c).attrs()), {
			id: I(a),
			ref: I(n),
			role: "tab",
			type: e.as === "button" ? "button" : void 0,
			as: e.as,
			"as-child": e.asChild,
			"aria-selected": I(s)() ? "true" : "false",
			"aria-controls": o.value,
			"data-state": I(s)() ? "active" : "inactive",
			disabled: I(fu)(e.disabled, t.as, t.asChild),
			"data-disabled": e.disabled ? "" : void 0,
			"data-orientation": I(i).orientation.value,
			onMousedown: l[0] ||= (t) => {
				t.defaultPrevented || (!e.disabled && t.button === 0 && t.ctrlKey === !1 ? I(i).changeModelValue(e.value) : t.preventDefault());
			},
			onKeydown: l[1] ||= xc((t) => {
				t.defaultPrevented || I(i).changeModelValue(e.value);
			}, ["enter", "space"]),
			onFocus: l[2] ||= () => {
				let t = I(i).activationMode !== "manual";
				!I(s)() && !e.disabled && t && I(i).changeModelValue(e.value);
			}
		}), {
			default: L(() => [H(r.$slots, "default")]),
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
uu(), Md(), Bd(), Wd(), uf(), vp(), Q();
var [py, my] = /*#__PURE__*/ cu("ToggleGroupRoot"), hy = /* @__PURE__ */ B({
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
		let n = e, r = t, { loop: i, rovingFocus: a, disabled: o, dir: s } = /* @__PURE__ */ kt(n), c = jd(s), { forwardRef: l, currentElement: u } = Ud(), { modelValue: d, changeModelValue: f, isSingle: p } = kp(n, r), m = zd(u);
		return of("toggle-group", my({
			isSingle: p,
			modelValue: d,
			changeModelValue: f,
			dir: c,
			orientation: n.orientation,
			loop: i,
			rovingFocus: a,
			disabled: o
		}), n, u), vv(() => a.value && (d.value == null || Array.isArray(d.value) && d.value.length === 0)), (t, n) => (U(), G(kr(I(a) ? I(yv) : I(_p)), {
			"as-child": "",
			orientation: I(a) ? e.orientation : void 0,
			dir: I(c),
			loop: I(a) ? I(i) : void 0
		}, {
			default: L(() => [X(I(_p), {
				ref: I(l),
				role: "group",
				"as-child": e.asChild,
				as: e.as
			}, {
				default: L(() => [H(t.$slots, "default", { modelValue: I(d) }), I(m) && e.name ? (U(), G(fh, {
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
				])) : J("v-if", !0)]),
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
hu(), Bd(), Wd(), Xd(), uf(), vp(), Q(), ad();
var gy = /* @__PURE__ */ B({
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
		let n = e, r = t, { forwardRef: i, currentElement: a } = Ud(), o = Yd(), s = py(null), c = nd(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		});
		function l() {
			c.value = !c.value;
		}
		s || of("toggle", c, n, a);
		let u = Z(() => c.value ? "on" : "off"), d = zd(a);
		return (t, r) => (U(), W(Y, null, [X(I(_p), zi({
			ref: I(i),
			type: e.as === "button" ? "button" : void 0,
			"as-child": n.asChild,
			as: e.as,
			"aria-pressed": I(c),
			"data-state": u.value,
			"data-disabled": e.disabled ? "" : void 0,
			disabled: I(fu)(e.disabled, n.as, n.asChild)
		}, {
			...I(o),
			...t.$attrs
		}, { onClick: l }), {
			default: L(() => [H(t.$slots, "default", {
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
		]), I(d) && e.name && !I(s) ? (U(), G(fh, zi({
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
		])) : J("v-if", !0)], 64));
	}
});
Cu(), Wd(), Xd(), uf(), vp(), Q();
var _y = /* @__PURE__ */ B({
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
		let t = e, n = py(), r = Z(() => n.disabled?.value || t.disabled), i = Z(() => Su(n.modelValue.value, t.value)), { forwardRef: a, currentElement: o } = Ud();
		sf(n, t, o);
		let c = Yd();
		return (o, l) => (U(), G(kr(I(n).rovingFocus.value ? I(xv) : I(_p)), zi({ "as-child": "" }, I(n).rovingFocus.value ? {
			focusable: !r.value,
			active: i.value
		} : {}), {
			default: L(() => [X(I(gy), zi({
				...I(c),
				...t
			}, {
				ref: I(a),
				disabled: r.value,
				"model-value": i.value,
				"onUpdate:modelValue": l[0] ||= (t) => I(n).changeModelValue(e.value)
			}), {
				default: L((e) => [H(o.$slots, "default", s(Ni(e)))]),
				_: 3
			}, 16, ["disabled", "model-value"])]),
			_: 3
		}, 16));
	}
});
Wd(), Q();
var vy = /* @__PURE__ */ B({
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
		return Ud(), (e, n) => (U(), G(I(Zh), s(Ni(t)), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16));
	}
}), yy, by, xy, Sy = t((() => {
	uu(), Wd(), Q(), Gu(), [yy, by] = /*#__PURE__*/ cu("TooltipProvider"), xy = /* @__PURE__ */ B({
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
			Ud();
			let c = /* @__PURE__ */ F(!0), l = /* @__PURE__ */ F(!1), { start: u, stop: d } = Lu(() => {
				c.value = !0;
			}, n, { immediate: !1 });
			return by({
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
			}), (e, t) => H(e.$slots, "default");
		}
	});
})), Cy, wy = t((() => {
	Cy = "tooltip.open";
})), Ty, Ey, Dy, Oy = t((() => {
	uu(), Wd(), Zf(), pv(), Sy(), wy(), Q(), ad(), [Ty, Ey] = /*#__PURE__*/ cu("TooltipRoot"), Dy = /* @__PURE__ */ B({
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
			Ud();
			let i = yy(), a = Z(() => n.disableHoverableContent ?? i.disableHoverableContent.value), o = Z(() => n.disableClosingTrigger ?? i.disableClosingTrigger.value), s = Z(() => n.disabled ?? i.disabled.value), c = Z(() => n.delayDuration ?? i.delayDuration.value), l = Z(() => n.ignoreNonKeyboardFocus ?? i.ignoreNonKeyboardFocus.value), u = nd(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			z(u, (e) => {
				i.onClose && (e ? (i.onOpen(), document.dispatchEvent(new CustomEvent(Cy))) : i.onClose());
			});
			let d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(), p = Z(() => u.value ? d.value ? "delayed-open" : "instant-open" : "closed"), { start: m, stop: h } = Lu(() => {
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
			return wr(h), Ey(Wf({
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
			}, ["contentId"])), (e, t) => (U(), G(I(fv), { scope: "tooltip" }, {
				default: L(() => [H(e.$slots, "default", { open: I(u) })]),
				_: 3
			}));
		}
	});
})), ky, Ay = t((() => {
	Hd(), Wd(), Zf(), mm(), uh(), dv(), Sy(), wy(), Oy(), Q(), ad(), Td(), ky = /* @__PURE__ */ B({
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
			let n = e, r = t, i = Ty(), a = yy(), { forwardRef: o, currentElement: s } = Ud(), c = Z(() => n.ariaLabel || s.value?.textContent), l = /* @__PURE__ */ F(), u = Z(() => Vd(l.value));
			qf(i, u), Jf(i, u);
			let d = Z(() => {
				let { ariaLabel: e, ...t } = n;
				return wd(t, a.content.value ?? {}, {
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
			return Ia(() => {
				qu(window, "scroll", (e) => {
					e.target?.contains(i.trigger.value) && i.onClose();
				}, { capture: !0 }), qu(document, Cy, i.onClose);
			}), (e, t) => (U(), G(I(pm), {
				"as-child": "",
				"disable-outside-pointer-events": !1,
				onEscapeKeyDown: t[0] ||= (e) => r("escapeKeyDown", e),
				onPointerDownOutside: t[1] ||= (e) => {
					I(i).disableClosingTrigger.value && I(i).trigger.value?.contains(e.target) && e.preventDefault(), r("pointerDownOutside", e);
				},
				onFocusOutside: t[2] ||= yc(() => {}, ["prevent"]),
				onDismiss: t[3] ||= (e) => I(i).onClose()
			}, {
				default: L(() => [X(I(uv), zi({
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
					default: L(() => [H(e.$slots, "default"), X(I(lh), {
						id: I(i).contentId,
						ref_key: "description",
						ref: l,
						role: "tooltip"
					}, {
						default: L(() => [q(P(c.value), 1)]),
						_: 1
					}, 8, ["id"])]),
					_: 3
				}, 16, ["data-state"])]),
				_: 3
			}));
		}
	});
})), jy = /* @__PURE__ */ n({ default: () => ky }), My = t((() => {
	Ay();
})), Ny, Py = t((() => {
	Wd(), Kd(), af(), Sy(), Oy(), Ay(), Q(), ad(), Ny = /* @__PURE__ */ B({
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
			let t = Gd(e), { forwardRef: n, currentElement: r } = Ud(), { trigger: i, onClose: a } = Ty(), o = yy(), { isPointerInTransit: s, onPointerExit: c } = Zd(i, r);
			return o.isPointerInTransitRef = s, c(() => {
				a();
			}), qu(r, "pointermove", (e) => {
				let t = r.value;
				t && e.pointerType !== "touch" && t.ownerDocument.elementsFromPoint?.(e.clientX, e.clientY).some((e) => {
					if (t.contains(e)) return !1;
					let n = e.closest("[data-grace-area-trigger]");
					return !!n && n !== i.value;
				}) && a();
			}), (e, r) => (U(), G(ky, zi({ ref: I(n) }, I(t)), {
				default: L(() => [H(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), Fy = /* @__PURE__ */ n({ default: () => Ny }), Iy = t((() => {
	Py();
}));
Wd(), Jd(), Oy(), Q();
var Ly = /* @__PURE__ */ xr({
	loader: () => Promise.resolve().then(() => (My(), jy)).then((e) => e.default),
	suspensible: !1
}), Ry = /* @__PURE__ */ xr({
	loader: () => Promise.resolve().then(() => (Iy(), Fy)).then((e) => e.default),
	suspensible: !1
}), zy = /* @__PURE__ */ B({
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
		let n = e, r = t, i = Ty(), a = qd(n, r), { forwardRef: o } = Ud();
		return (t, n) => (U(), G(I(ap), { present: e.forceMount || I(i).open.value }, {
			default: L(() => [(U(), G(kr(I(i).disableHoverableContent.value ? I(Ly) : I(Ry)), zi({ ref: I(o) }, I(a)), {
				default: L(() => [H(t.$slots, "default")]),
				_: 3
			}, 16))]),
			_: 3
		}, 8, ["present"]));
	}
});
// node_modules/reka-ui/dist/Tooltip/TooltipPortal.js
Q();
var By = /* @__PURE__ */ B({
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
		return (e, n) => (U(), G(I(zm), s(Ni(t)), {
			default: L(() => [H(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Wd(), wf(), Zf(), vp(), Sy(), Oy(), Q();
var Vy = /* @__PURE__ */ B({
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
		let t = e, n = Ty(), r = yy();
		n.contentId ||= Cf(void 0, "reka-tooltip-content");
		let i = Yf(n), { forwardRef: a, currentElement: o } = Ud(), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F(!1), l = Z(() => n.disabled.value ? {} : {
			click: _,
			focus: h,
			pointermove: p,
			pointerleave: m,
			pointerdown: f,
			blur: g
		});
		z(o, (e) => {
			n.onTriggerChange(e);
		}, { immediate: !0 });
		let u;
		function d() {
			u = setTimeout(() => {
				s.value = !1;
			}, 1);
		}
		za(() => {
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
		return (r, s) => (U(), G(I(Uh), {
			scope: "tooltip",
			"as-child": "",
			reference: e.reference ?? I(o)
		}, {
			default: L(() => [X(I(_p), zi({
				ref: I(a),
				"aria-describedby": I(n).open.value ? I(i) : void 0,
				"data-state": I(n).stateAttribute.value,
				as: e.as,
				"as-child": t.asChild,
				type: r.$attrs.type ?? (!t.asChild && e.as === "button" ? "button" : void 0),
				"data-grace-area-trigger": ""
			}, Nr(l.value)), {
				default: L(() => [H(r.$slots, "default")]),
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
Q(), ad(), Kd();
var Hy = "\n[data-input-otp] {\n  --nojs-bg: white !important;\n  --nojs-fg: black !important;\n\n  background-color: var(--nojs-bg) !important;\n  color: var(--nojs-fg) !important;\n  caret-color: var(--nojs-fg) !important;\n  letter-spacing: .25em !important;\n  text-align: center !important;\n  border: 1px solid var(--nojs-fg) !important;\n  border-radius: 4px !important;\n  width: 100% !important;\n}\n@media (prefers-color-scheme: dark) {\n  [data-input-otp] {\n    --nojs-bg: black !important;\n    --nojs-fg: white !important;\n  }\n}", Uy = /* @__PURE__ */ B({
	props: { fallback: {
		type: String,
		required: !0
	} },
	setup(e) {
		return () => Qi("noscript", { innerHTML: `<style>${e.fallback}</style>` });
	}
}), Wy = Symbol("vue-otp-context");
function Gy(e) {
	return [
		setTimeout(e, 0),
		setTimeout(e, 10),
		setTimeout(e, 50)
	];
}
var Ky = 18, qy = 40, Jy = `${qy}px`;
function Yy(e) {
	let t = e.getBoundingClientRect().right, n = e;
	for (; n;) {
		if (getComputedStyle(n).overflowX !== "visible") return n.getBoundingClientRect().left + n.clientLeft + n.clientWidth - t;
		n = n.parentElement;
	}
	return document.documentElement.clientWidth - t;
}
var Xy = "[data-lastpass-icon-root],com-1password-button,[data-dashlanecreated],[style$=\"2147483647 !important;\"]";
function Zy({ containerRef: e, inputRef: t, pushPasswordManagerStrategy: n, isFocused: r }) {
	let i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(!1), o = /* @__PURE__ */ F(!1), s = Z(() => n !== "none" && (n === "increase-width" || n === "experimental-no-flickering") && i.value && a.value), c = () => {
		let r = e.value, s = t.value;
		if (!r || !s || o.value || n === "none") return;
		let c = r, l = c.getBoundingClientRect().left + c.offsetWidth, u = c.getBoundingClientRect().top + c.offsetHeight / 2, d = l - Ky, f = u;
		(document.querySelectorAll(Xy).length !== 0 || document.elementFromPoint(d, f) !== r) && (a.value = Yy(r) >= qy, i.value = !0, o.value = !0);
	}, l = () => {
		let t = e.value;
		t && n !== "none" && (a.value = Yy(t) >= qy);
	}, u;
	return Ia(() => {
		l(), u = setInterval(l, 1e3);
	}), Ba(() => {
		clearInterval(u);
	}), z([r, t], (e, t, r) => {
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
		PWM_BADGE_SPACE_WIDTH: Jy
	};
}
var Qy = { style: {
	position: "absolute",
	inset: "0",
	"pointer-events": "none"
} }, $y = [
	"value",
	"data-input-otp-placeholder-shown",
	"data-input-otp-mss",
	"data-input-otp-mse",
	"aria-placeholder",
	"pattern",
	"spellcheck"
], eb = /* @__PURE__ */ B({
	name: "OTPInput",
	inheritAttrs: !1,
	__name: "OTPInput",
	props: /* @__PURE__ */ Rr({
		maxlength: {},
		textAlign: { default: "left" },
		inputmode: { default: "numeric" },
		containerClass: {},
		pushPasswordManagerStrategy: { default: "increase-width" },
		noScriptCssFallback: { default: Hy },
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
	emits: /* @__PURE__ */ Rr([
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
		let r = e, a = n, [s] = ei(e, "modelValue"), c = td(s), l = Z(() => r.pattern ? typeof r.pattern == "string" ? new RegExp(r.pattern) : r.pattern : null), u = /* @__PURE__ */ Ct(!1), d = /* @__PURE__ */ Ct(!1), f = /* @__PURE__ */ Ct(null), p = /* @__PURE__ */ Ct(null), m = /* @__PURE__ */ Ct(null), h = /* @__PURE__ */ Ct(null), g = rd?.CSS?.supports?.("-webkit-touch-callout", "none"), _ = { prev: [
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
		Ia(() => {
			let e = m.value, t = h.value;
			if (!e || !t) return;
			s.value !== e.value && (s.value = e.value), _.prev = [
				e.selectionStart,
				e.selectionEnd,
				e.selectionDirection ?? "none"
			];
			let n = qu(id, "selectionchange", i, { capture: !0 });
			function i() {
				if (!e) return;
				if (id?.activeElement !== e) {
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
			if (i(), id?.activeElement === e && (d.value = !0), !id?.getElementById("input-otp-style")) {
				let e = id?.createElement("style");
				if (e.id = "input-otp-style", r.nonce && e.setAttribute("nonce", r.nonce), id?.head.appendChild(e), e.sheet) {
					let t = "background: transparent !important; color: transparent !important; border-color: transparent !important; opacity: 0 !important; box-shadow: none !important; -webkit-box-shadow: none !important; -webkit-text-fill-color: transparent !important;";
					v(e.sheet, "[data-input-otp]::selection { background: transparent !important; color: transparent !important; }"), v(e.sheet, `[data-input-otp]:autofill { ${t} }`), v(e.sheet, `[data-input-otp]:-webkit-autofill { ${t} }`), v(e.sheet, "@supports (-webkit-touch-callout: none) { [data-input-otp] { letter-spacing: -.6em !important; font-weight: 100 !important; font-stretch: ultra-condensed; font-optical-sizing: none !important; left: -1px !important; right: 1px !important; } }"), v(e.sheet, "[data-input-otp] + * { pointer-events: all !important; }");
				}
			}
			let a = () => {
				t && t.style.setProperty("--root-height", `${t.clientHeight}px`);
			};
			a();
			let o = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
			o?.observe(t), Ba(() => {
				n(), o?.disconnect();
			});
		}), z([s], (e, t, n) => {
			let r = Gy(() => {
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
		}, { immediate: !0 }), Xn(() => {
			c.value !== void 0 && s.value !== c.value && c.value.length < r.maxlength && s.value.length === r.maxlength && a("complete", s.value);
		});
		let y = Zy({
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
			t.length > 0 && l.value && !l.value.test(t) ? e.preventDefault() : (typeof c.value == "string" && t.length < c.value.length && id?.dispatchEvent(new Event("selectionchange")), s.value = t, a("input", t));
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
		let w = Gd(Pu(r, "containerClass", "value", "pattern", "defaultValue", "pushPasswordManagerStrategy", "noScriptCssFallback", "nonce", "modelValue")), T = Z(() => ({
			position: "relative",
			cursor: r.disabled ? "default" : "text",
			userSelect: "none",
			WebkitUserSelect: "none",
			pointerEvents: "none"
		})), E = Z(() => ({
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
		})), D = Z(() => ({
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
		return Jn(Wy, D), t(Object.defineProperty({}, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => m
		})), (t, n) => (U(), W(Y, null, [e.noScriptCssFallback === null ? J("v-if", !0) : (U(), G(I(Uy), {
			key: 0,
			fallback: e.noScriptCssFallback
		}, null, 8, ["fallback"])), K("div", {
			ref_key: "containerRef",
			ref: h,
			"data-input-otp-container": "",
			translate: "no",
			style: i(T.value),
			class: o(e.containerClass)
		}, [H(t.$slots, "default", {
			slots: D.value.slots,
			isFocused: d.value,
			isHovering: !e.disabled && u.value
		}), K("div", Qy, [K("input", zi({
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
		}), null, 16, $y)])], 6)], 64));
	}
}), tb = "^\\d+$";
// node_modules/vue-sonner/lib/index.js
Q();
var nb = 1, rb = new class {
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
		let { message: t, ...n } = e, r = typeof e.id == "number" || e.id && e.id?.length > 0 ? e.id : nb++, i = this.toasts.find((e) => e.id === r), a = e.dismissible === void 0 || e.dismissible;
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
			if (a = ["resolve", e], Ai(e)) i = !1, this.create({
				id: n,
				type: "default",
				message: e
			});
			else if (ab(e) && !e.ok) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(`HTTP error! status: ${e.status}`) : t.error, a = typeof t.description == "function" ? await t.description(`HTTP error! status: ${e.status}`) : t.description, o = typeof r == "object" && !Ai(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ai(r) ? r : {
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
				let r = typeof t.success == "function" ? await t.success(e) : t.success, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ai(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !Ai(r) ? r : {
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
		let n = t?.id || nb++, r = this.toasts.find((e) => e.id === n), i = t?.dismissible === void 0 || t.dismissible;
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
function ib(e, t) {
	return rb.create({
		message: e,
		type: "default",
		...t
	});
}
var ab = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", ob = Object.assign(ib, {
	success: rb.success,
	info: rb.info,
	warning: rb.warning,
	error: rb.error,
	custom: rb.custom,
	message: rb.message,
	promise: rb.promise,
	dismiss: rb.dismiss,
	loading: rb.loading
}, {
	getHistory: () => rb.toasts,
	getToasts: () => rb.getActiveToasts()
});
function sb(e) {
	return e.label !== void 0;
}
var cb = 3, lb = "24px", ub = "16px", db = 4e3, fb = 356, pb = 14, mb = 45, hb = 200;
function gb() {
	let e = /* @__PURE__ */ F(!1);
	return Xn((t) => {
		let n = () => {
			e.value = document.hidden;
		};
		document.addEventListener("visibilitychange", n), t(() => {
			document.removeEventListener("visibilitychange", n);
		});
	}), { isDocumentHidden: e };
}
function _b(...e) {
	return e.filter(Boolean).join(" ");
}
function vb(e) {
	let [t, n] = e.split("-"), r = [];
	return t && r.push(t), n && r.push(n), r;
}
function yb(e, t) {
	let n = {};
	return [e, t].forEach((e, t) => {
		let r = t === 1, i = r ? "--mobile-offset" : "--offset", a = r ? ub : lb;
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
var bb = [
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
], xb = [
	"aria-label",
	"data-disabled",
	"data-close-button-position"
], Sb = /* @__PURE__ */ B({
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
		let n = e, r = t, a = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(null), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(0), h = /* @__PURE__ */ F(0), g = /* @__PURE__ */ F(n.toast.duration || n.duration || db), _ = /* @__PURE__ */ F(null), v = /* @__PURE__ */ F(null), y = Z(() => n.index === 0), b = Z(() => n.index + 1 <= n.visibleToasts), x = Z(() => n.toast.type), S = Z(() => n.toast.dismissible !== !1), C = Z(() => n.toast.class || ""), w = Z(() => n.descriptionClass || ""), T = Z(() => {
			let e = n.toast.position || n.position, t = n.heights.filter((t) => t.position === e).findIndex((e) => e.toastId === n.toast.id);
			return t >= 0 ? t : 0;
		}), E = Z(() => {
			let e = n.toast.position || n.position;
			return n.heights.filter((t) => t.position === e).reduce((e, t, n) => n >= T.value ? e : e + t.height, 0);
		}), D = Z(() => T.value * n.gap + E.value || 0), O = Z(() => n.toast.closeButton ?? n.closeButton), k = Z(() => n.toast.duration || n.duration || db), A = /* @__PURE__ */ F(0), j = /* @__PURE__ */ F(0), M = /* @__PURE__ */ F(null), N = Z(() => n.position.split("-")), ee = Z(() => N.value[0]), te = Z(() => N.value[1]), ne = Z(() => typeof n.toast.title != "string"), re = Z(() => typeof n.toast.description != "string"), { isDocumentHidden: ie } = gb(), ae = Z(() => x.value && x.value === "loading");
		Ia(() => {
			l.value = !0, g.value = k.value;
		}), Xn(async () => {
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
			}, hb);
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
			Math.abs(i) >= mb || o > .11 ? (m.value = D.value, n.toast.onDismiss?.(n.toast), a.value === "x" ? c.value = e > 0 ? "right" : "left" : c.value = t > 0 ? "down" : "up", oe(), f.value = !0) : (v.value?.style.setProperty("--swipe-amount-x", "0px"), v.value?.style.setProperty("--swipe-amount-y", "0px"), p.value = !1, d.value = !1, a.value = null);
		}
		function ue(e) {
			if (!M.value || !S.value || (window?.getSelection()?.toString()?.length ?? !1)) return;
			let t = e.clientY - M.value.y, r = e.clientX - M.value.x, i = n.swipeDirections ?? vb(n.position);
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
		Ia(() => {
			if (l.value = !0, !v.value) return;
			let e = v.value.getBoundingClientRect().height;
			h.value = e;
			let t = [{
				toastId: n.toast.id,
				height: e,
				position: n.toast.position
			}, ...n.heights];
			r("update:heights", t);
		}), za(() => {
			v.value && r("removeToast", n.toast);
		}), Xn((e) => {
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
		}), z(() => n.toast.delete, (e) => {
			e !== void 0 && e && (oe(), n.toast.onDismiss?.(n.toast));
		}, { deep: !0 });
		function de() {
			d.value = !1, a.value = null, M.value = null;
		}
		return (e, t) => (U(), W("li", {
			tabindex: "0",
			ref_key: "toastRef",
			ref: v,
			class: o(I(_b)(n.class, C.value, e.classes?.toast, e.toast.classes?.toast, e.classes?.[x.value], e.toast?.classes?.[x.value])),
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
		}, [O.value && !e.toast.component && x.value !== "loading" ? (U(), W("button", {
			key: 0,
			"aria-label": e.closeButtonAriaLabel || "Close toast",
			"data-disabled": ae.value,
			"data-close-button": "true",
			"data-close-button-position": e.closeButtonPosition,
			class: o(I(_b)(e.classes?.closeButton, e.toast?.classes?.closeButton)),
			onClick: se
		}, [e.icons?.close ? (U(), G(kr(e.icons?.close), { key: 0 })) : H(e.$slots, "close-icon", { key: 1 })], 10, xb)) : J("v-if", !0), e.toast.component ? (U(), G(kr(e.toast.component), zi({ key: 1 }, e.toast.componentProps, {
			onCloseToast: se,
			isPaused: e.$props.expanded || e.$props.interacting || I(ie)
		}), null, 16, ["isPaused"])) : (U(), W(Y, { key: 2 }, [
			x.value !== "default" || e.toast.icon || e.toast.promise ? (U(), W("div", {
				key: 0,
				"data-icon": "",
				class: o(I(_b)(e.classes?.icon, e.toast?.classes?.icon))
			}, [e.toast.icon ? (U(), G(kr(e.toast.icon), { key: 0 })) : (U(), W(Y, { key: 1 }, [x.value === "loading" ? H(e.$slots, "loading-icon", { key: 0 }) : x.value === "success" ? H(e.$slots, "success-icon", { key: 1 }) : x.value === "error" ? H(e.$slots, "error-icon", { key: 2 }) : x.value === "warning" ? H(e.$slots, "warning-icon", { key: 3 }) : x.value === "info" ? H(e.$slots, "info-icon", { key: 4 }) : J("v-if", !0)], 64))], 2)) : J("v-if", !0),
			K("div", {
				"data-content": "",
				class: o(I(_b)(e.classes?.content, e.toast?.classes?.content))
			}, [K("div", {
				"data-title": "",
				class: o(I(_b)(e.classes?.title, e.toast.classes?.title))
			}, [ne.value ? (U(), G(kr(e.toast.title), s(zi({ key: 0 }, e.toast.componentProps)), null, 16)) : (U(), W(Y, { key: 1 }, [q(P(e.toast.title), 1)], 64))], 2), e.toast.description ? (U(), W("div", {
				key: 0,
				"data-description": "",
				class: o(I(_b)(e.descriptionClass, w.value, e.classes?.description, e.toast.classes?.description))
			}, [re.value ? (U(), G(kr(e.toast.description), s(zi({ key: 0 }, e.toast.componentProps)), null, 16)) : (U(), W(Y, { key: 1 }, [q(P(e.toast.description), 1)], 64))], 2)) : J("v-if", !0)], 2),
			e.toast.cancel ? (U(), W("button", {
				key: 1,
				style: i(e.toast.cancelButtonStyle || e.cancelButtonStyle),
				class: o(I(_b)(e.classes?.cancelButton, e.toast.classes?.cancelButton)),
				"data-button": "",
				"data-cancel": "",
				onClick: t[0] ||= (t) => {
					I(sb)(e.toast.cancel) && S.value && (e.toast.cancel.onClick?.(t), oe());
				}
			}, P(I(sb)(e.toast.cancel) ? e.toast.cancel?.label : e.toast.cancel), 7)) : J("v-if", !0),
			e.toast.action ? (U(), W("button", {
				key: 2,
				style: i(e.toast.actionButtonStyle || e.actionButtonStyle),
				class: o(I(_b)(e.classes?.actionButton, e.toast.classes?.actionButton)),
				"data-button": "",
				"data-action": "",
				onClick: t[1] ||= (t) => {
					I(sb)(e.toast.action) && (e.toast.action.onClick?.(t), t.defaultPrevented || oe());
				}
			}, P(I(sb)(e.toast.action) ? e.toast.action?.label : e.toast.action), 7)) : J("v-if", !0)
		], 64))], 46, bb));
	}
}), Cb = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, wb = {}, Tb = {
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
function Eb(e, t) {
	return U(), W("svg", Tb, t[0] ||= [K("line", {
		x1: "18",
		y1: "6",
		x2: "6",
		y2: "18"
	}, null, -1), K("line", {
		x1: "6",
		y1: "6",
		x2: "18",
		y2: "18"
	}, null, -1)]);
}
var Db = /* @__PURE__ */ Cb(wb, [["render", Eb]]), Ob = ["data-visible"], kb = { class: "sonner-spinner" }, Ab = /* @__PURE__ */ B({
	__name: "Loader",
	props: { visible: { type: Boolean } },
	setup(e) {
		let t = Array(12).fill(0);
		return (e, n) => (U(), W("div", {
			class: "sonner-loading-wrapper",
			"data-visible": e.visible
		}, [K("div", kb, [(U(!0), W(Y, null, V(I(t), (e) => (U(), W("div", {
			key: `spinner-bar-${e}`,
			class: "sonner-loading-bar"
		}))), 128))])], 8, Ob));
	}
}), jb = {}, Mb = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Nb(e, t) {
	return U(), W("svg", Mb, t[0] ||= [K("path", {
		"fill-rule": "evenodd",
		d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Pb = /* @__PURE__ */ Cb(jb, [["render", Nb]]), Fb = {}, Ib = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Lb(e, t) {
	return U(), W("svg", Ib, t[0] ||= [K("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Rb = /* @__PURE__ */ Cb(Fb, [["render", Lb]]), zb = {}, Bb = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Vb(e, t) {
	return U(), W("svg", Bb, t[0] ||= [K("path", {
		"fill-rule": "evenodd",
		d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Hb = /* @__PURE__ */ Cb(zb, [["render", Vb]]), Ub = {}, Wb = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Gb(e, t) {
	return U(), W("svg", Wb, t[0] ||= [K("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Kb = /* @__PURE__ */ Cb(Ub, [["render", Gb]]), qb = ["aria-label"], Jb = [
	"data-sonner-theme",
	"dir",
	"data-theme",
	"data-rich-colors",
	"data-y-position",
	"data-x-position"
], Yb = typeof window < "u" && typeof document < "u";
function Xb() {
	if (typeof window > "u" || typeof document > "u") return "ltr";
	let e = document.documentElement.getAttribute("dir");
	return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var Zb = /* @__PURE__ */ B({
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
		gap: { default: pb },
		visibleToasts: { default: cb },
		closeButton: {
			type: Boolean,
			default: !1
		},
		toastOptions: { default: () => ({}) },
		class: { default: "" },
		style: {},
		offset: { default: lb },
		mobileOffset: { default: ub },
		dir: { default: "auto" },
		swipeDirections: {},
		icons: {},
		containerAriaLabel: { default: "Notifications" }
	},
	setup(e) {
		let t = e, n = Pr(), r = /* @__PURE__ */ F([]), a = Z(() => t.id ? r.value.filter((e) => e.toasterId === t.id) : r.value.filter((e) => !e.toasterId));
		function s(e, t) {
			return a.value.filter((n) => !n.position && t === 0 || n.position === e);
		}
		let c = Z(() => {
			let e = a.value.filter((e) => e.position).map((e) => e.position);
			return e.length > 0 ? Array.from(new Set([t.position].concat(e))) : [t.position];
		}), l = Z(() => {
			let e = {};
			return c.value.forEach((t) => {
				e[t] = r.value.filter((e) => e.position === t);
			}), e;
		}), u = /* @__PURE__ */ F([]), d = /* @__PURE__ */ F({}), f = /* @__PURE__ */ F(!1);
		Xn(() => {
			c.value.forEach((e) => {
				e in d.value || (d.value[e] = !1);
			});
		});
		let p = /* @__PURE__ */ F(t.theme === "system" ? typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t.theme), m = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(null), g = /* @__PURE__ */ F(!1), _ = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
		function v(e) {
			r.value.find((t) => t.id === e.id)?.delete || rb.dismiss(e.id), r.value = r.value.filter(({ id: t }) => t !== e.id), setTimeout(() => {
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
		Xn((e) => {
			e(rb.subscribe((e) => {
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
		}), Xn((e) => {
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
		}), Xn(() => {
			m.value && h.value && (h.value.focus({ preventScroll: !0 }), h.value = null, g.value = !1);
		}), Xn(() => {
			r.value.length <= 1 && Object.keys(d.value).forEach((e) => {
				d.value[e] = !1;
			});
		}), Xn((e) => {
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
			Yb && (document.addEventListener("keydown", n), e(() => {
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
		return (e, r) => (U(), W(Y, null, [J(" Remove item from normal navigation flow, only available via hotkey "), K("section", {
			"aria-label": `${e.containerAriaLabel} ${I(_)}`,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"aria-atomic": "false"
		}, [(U(!0), W(Y, null, V(c.value, (r, a) => (U(), W("ol", zi({
			key: r,
			ref_for: !0,
			ref_key: "listRef",
			ref: m,
			"data-sonner-toaster": "",
			"data-sonner-theme": p.value,
			class: t.class,
			dir: e.dir === "auto" ? Xb() : e.dir,
			tabIndex: -1,
			"data-theme": e.theme,
			"data-rich-colors": e.richColors,
			"data-y-position": r.split("-")[0],
			"data-x-position": r.split("-")[1],
			style: {
				"--front-toast-height": `${u.value[0]?.height || 0}px`,
				"--width": `${I(fb)}px`,
				"--gap": `${e.gap}px`,
				...e.style,
				...I(n).style,
				...I(yb)(e.offset, e.mobileOffset)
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
		}), [(U(!0), W(Y, null, V(s(r, a), (n, a) => (U(), G(Sb, {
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
			"close-icon": L(() => [H(e.$slots, "close-icon", {}, () => [X(Db)])]),
			"loading-icon": L(() => [H(e.$slots, "loading-icon", {}, () => [X(Ab, { visible: n.type === "loading" }, null, 8, ["visible"])])]),
			"success-icon": L(() => [H(e.$slots, "success-icon", {}, () => [X(Pb)])]),
			"error-icon": L(() => [H(e.$slots, "error-icon", {}, () => [X(Kb)])]),
			"warning-icon": L(() => [H(e.$slots, "warning-icon", {}, () => [X(Hb)])]),
			"info-icon": L(() => [H(e.$slots, "info-icon", {}, () => [X(Rb)])]),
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
		]))), 128))], 16, Jb))), 128))], 8, qb)], 2112));
	}
});
// src/request.js
function Qb() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function $b(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function ex(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function tx(e) {
	return e?.code === "body_read_error";
}
function nx(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(Qb());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(Qb());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function rx(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function ix(e) {
	if ($b(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function ax(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function ox(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = ix, onRetry: s = () => {}, wait: c = nx } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Qb();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || $b(e)) throw Qb();
			if (t >= n || !o(e, t)) throw e;
			let u = ax(t, e, {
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
function sx(e) {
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
async function cx(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = sx(t), a = !1, o = () => {
		a = !0, r.cancel(Qb()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Qb();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || $b(e) ? Qb() : ex(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Qb();
		i.end();
	} catch (e) {
		throw a || $b(e) ? Qb() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function lx() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(Qb()), r = new AbortController(), e ? r.abort(Qb()) : t.add(r);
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
				n++, r && r.abort(Qb()), r = null;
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
				for (let e of t) e.abort(Qb());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
Q();
var ux = /* @__PURE__ */ Ct({}), dx = /* @__PURE__ */ Ct([]), fx = Z(() => new Map(dx.value.map((e) => [e.id, e]))), px = (e) => fx.value.get(e)?.name || e, mx = (e) => ob(String(e), { id: "heartqa-notice:" + String(e) }), hx = (e) => ob.error(e.message || String(e), { id: "heartqa-notice:" + (e.message || String(e)) }), gx = "guest", _x = /* @__PURE__ */ Ct(null), vx = /* @__PURE__ */ F(""), yx = /* @__PURE__ */ Ct(null), bx = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
bx?.addEventListener("message", () => {
	_x.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function xx(e, t = !0) {
	t && bx?.postMessage("changed"), gx = e?.marker || "guest", _x.value = e?.account || null, vx.value = "", yx.value = null;
}
async function Sx() {
	try {
		xx(await Px("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		xx(null, !1);
	}
}
async function Cx() {
	await Px("/api/auth/logout", {}), xx(null), location.replace("/#login");
}
var wx = (e) => document.querySelector(e), Tx = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), Ex = {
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
}, Dx = (e, t = "") => `<span class="tag ${t}">${Tx(Ex[e] || e)}</span>`, Ox = {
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
function kx(e, t, n = gx, r) {
	e === 401 && n !== "guest" && n === gx && (xx(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : Ox[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = rx(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function Ax(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.cause = e, t;
}
async function jx(e, t) {
	try {
		return await t(e);
	} catch (e) {
		throw $b(e) ? e : Ax(e);
	}
}
function Mx(e) {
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
function Nx(e, t) {
	let n = Error("服务返回了无法识别的数据，请稍后重试。");
	return n.status = e, n.code = "invalid_response", n.cause = t, n;
}
async function Px(e, t, n, r = {}) {
	let i = {
		headers: {},
		cache: "no-store"
	}, a = gx;
	i.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : a, t === void 0 ? n && (i.method = n) : (i.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? i.body = t : (i.headers["Content-Type"] = "application/json", i.body = JSON.stringify(t))), r?.signal && (i.signal = r.signal);
	let o;
	try {
		o = await fetch(e, i);
	} catch (e) {
		throw $b(e) ? e : Ax(e);
	}
	if (r?.receive && o.ok) {
		let e = Symbol("stream-result"), t, n = !1;
		try {
			await cx(o.body, (i) => {
				if (i.data.trim() === "[DONE]") throw n = !0, e;
				let s;
				try {
					s = JSON.parse(i.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (s && typeof s == "object") {
					if (s.type === "result") throw t = s.data, n = !0, e;
					if (s.type === "error") throw kx(s.status || o.status || 500, s.detail, a, s.retry_after);
					if (s.type === "done") throw n = !0, e;
					r.receive(s);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) throw tx(t) ? Ax(t.cause ?? t) : t;
		}
		if (n && t !== void 0) return t;
		let i = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw i.code = "stream_incomplete", i;
	}
	let { parsed: s, data: c, cause: l } = Mx(await jx(o, (e) => e.text()));
	if (!o.ok) throw kx(o.status, s ? c?.detail : void 0, a, o.headers?.get?.("Retry-After"));
	if (o.status === 204 || o.status === 205) return {};
	if (!s) throw Nx(o.status, l);
	return c;
}
async function Fx(e, t) {
	let n = gx, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw $b(e) ? e : Ax(e);
	}
	if (!r.ok) {
		let { parsed: e, data: t } = Mx(await jx(r, (e) => e.text()));
		throw kx(r.status, (e ? t?.detail : void 0) || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await jx(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var Ix = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function Lx(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var Rx = 0, zx = null;
async function Bx() {
	let e = ++Rx;
	zx?.abort();
	let t = new AbortController();
	zx = t;
	try {
		let [n, r] = await Promise.all([Px("/health", void 0, void 0, { signal: t.signal }), Px("/api/wiki", void 0, void 0, { signal: t.signal })]);
		e === Rx && (ux.value = n, dx.value = r);
	} catch (t) {
		if ($b(t) && e !== Rx) return;
		throw t;
	} finally {
		zx === t && (zx = null);
	}
}
// \0plugin-vue:export-helper
var Vx = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
// src/Mark.vue
Q();
var Hx = {}, Ux = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function Wx(e, t) {
	return U(), W("svg", Ux, [...t[0] ||= [Fi("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var Gx = /*#__PURE__*/ Vx(Hx, [["render", Wx]]), Kx = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function qx(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function Jx(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function Yx(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function Xx(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function Zx(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !qx()) return n;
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
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), Yx(h, v ? g : p, v ? _ : m, n);
		try {
			if (!M()) return;
			Xx(T, {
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
				beat: Jx(b)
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
		let o = i.createShaderModule({ code: Kx });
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
Q();
var Qx = /*#__PURE__*/ Vx({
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
		return z(() => t.active, () => {
			p();
		}), Ia(async () => {
			let e = n.value;
			if (!e || !qx()) return;
			c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = f();
			let o = !1, v = await Zx(e, {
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
		}), Ba(() => {
			u = !0, _(), a?.destroy(), a = null;
		}), (t, a) => (U(), W("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: o(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]);
Q(), Oy();
var $x = {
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
		return (t, n) => (U(), G(I(Dy), null, {
			default: L(() => [X(I(Vy), { "as-child": "" }, {
				default: L(() => [H(t.$slots, "default")]),
				_: 3
			}), X(I(By), null, {
				default: L(() => [X(I(zy), {
					class: "qa-tip",
					side: e.side,
					"side-offset": 7,
					"collision-padding": 8
				}, {
					default: L(() => [H(t.$slots, "content", {}, () => [q(P(e.text), 1)]), X(I(vy), {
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
Q();
var eS = {
	class: "scene",
	"aria-label": "心知救助短片"
}, tS = { class: "rescue-logo" }, nS = {
	key: 2,
	class: "skip"
}, rS = { class: "scene-copy" }, iS = { class: "overline" }, aS = {
	key: 3,
	class: "timeline"
}, oS = ["disabled"], sS = {
	key: 0,
	class: "access"
}, cS = ["aria-label"], lS = { class: "entry-badge" }, uS = { for: "user" }, dS = { class: "login-field" }, fS = [
	"maxlength",
	"minlength",
	"placeholder"
], pS = { class: "login-field" }, mS = { class: "code-card-info" }, hS = ["disabled"], gS = { class: "code-bar" }, _S = { for: "pwd" }, vS = { class: "login-field" }, yS = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], bS = ["aria-label"], xS = { class: "login-field" }, SS = {
	key: 3,
	class: "issue",
	role: "alert"
}, CS = ["disabled"], wS = {
	class: "guest",
	href: "#ask"
}, TS = {
	key: 0,
	class: "auth-success",
	role: "status"
}, ES = "heartqa.rescue.seen", DS = /*#__PURE__*/ Vx({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ F(!t.quiet && !n.matches && !sessionStorage.getItem(ES)), a = /* @__PURE__ */ F(!1), s = /* @__PURE__ */ F(), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(0), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F("login"), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(""), m = /* @__PURE__ */ F(null), h = /* @__PURE__ */ F(!1), g = /* @__PURE__ */ F("idle"), _ = /* @__PURE__ */ F("通过邮箱获取 6 位验证码"), v = /* @__PURE__ */ F("10 分钟内有效，支持整段粘贴自动填充"), y = /* @__PURE__ */ F(0), b = /* @__PURE__ */ F(!1), x = /* @__PURE__ */ F("登录成功"), S = /* @__PURE__ */ new Map(), C = 0;
		function w() {
			let e = f.value.trim().toLowerCase() + ":" + (d.value === "reset" ? "reset" : "register"), t = S.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return y.value = n, n > 0;
		}
		function T(e) {
			N.value || (d.value = e, M.value = "", A.value = "", O.value = "", p.value = "", j.value = !1, w() || (g.value = "idle", _.value = "通过邮箱获取 6 位验证码", v.value = "10 分钟内有效，支持整段粘贴自动填充"));
		}
		function E() {
			M.value = "", w() || (g.value = "idle", _.value = "邮箱已更改，请重新获取验证码", v.value = "冷却时间按邮箱独立计算，新邮箱可立即发送");
		}
		async function D() {
			if (h.value || y.value > 0) return;
			let e = f.value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
				g.value = "failed", _.value = "邮箱格式有误", v.value = "请输入有效的电子邮箱地址（如 name@example.com）";
				return;
			}
			h.value = !0, g.value = "idle", _.value = "正在发送验证码…", v.value = "请稍候片刻", M.value = "";
			let t = d.value === "reset" ? "reset" : "register";
			try {
				let n = await Px("/api/auth/email-code", {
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
		let O = /* @__PURE__ */ F(""), k = /* @__PURE__ */ F(""), A = /* @__PURE__ */ F(""), j = /* @__PURE__ */ F(!1), M = /* @__PURE__ */ F(""), N = /* @__PURE__ */ F(!1), ee = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], te = Z(() => ee[l.value] || ee[0]), ne = !1, re, ie, ae = !1;
		function oe() {
			if (ae) return;
			ae = !0;
			let e = new Image();
			e.decoding = "async", e.src = "/ui/rescue.webp";
		}
		function se() {
			ie &&= (ie.cancel(), null);
		}
		function ce(e) {
			let t = c.value, n = s.value;
			if (!t || !n || !r.value) return;
			let i = ((Number.isFinite(n.duration) && n.duration > 0 ? n.duration : 7) || 7) * 1e3, a = Math.max(0, Math.min(i, (n.currentTime || 0) * 1e3));
			typeof t.animate == "function" ? (ie ? ie.effect?.getTiming().duration !== i && ie.effect.updateTiming({ duration: i }) : ie = t.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
				duration: i,
				easing: "linear",
				fill: "forwards"
			}), ie.playbackRate = n.playbackRate || 1, ie.currentTime = a, e && !n.paused && !n.ended ? ie.play() : ie.pause()) : t.style.transform = `scaleX(${a / i})`;
		}
		function le() {
			ce(!0), oe();
		}
		function ue() {
			ie?.pause();
		}
		function de(e) {
			let t = e.target, n = t.currentTime / (t.duration || 7), r = n < .41 ? 0 : n < .8 ? 1 : 2;
			r !== l.value && (l.value = r), !ie && c.value && ce(!t.paused && !t.ended);
		}
		function fe(e = !1) {
			r.value && (clearTimeout(re), se(), sessionStorage.setItem(ES, "1"), u.value = e, a.value = !e && !t.quiet && !n.matches, r.value = !1, s.value?.pause());
		}
		function pe() {
			if (!r.value || !s.value) return;
			let e = s.value;
			se(), re = setTimeout(() => fe(!0), 11e3), e.play().catch(() => {
				s.value === e && fe(!0);
			});
		}
		async function me() {
			j.value = !1, l.value = 0, a.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Ln(), pe();
		}
		function he(e) {
			e.key === "Escape" && r.value && fe();
		}
		function ge(e) {
			e.matches && fe();
		}
		Ia(() => {
			window.addEventListener("keydown", he), n.addEventListener("change", ge), pe();
		}), Ba(() => {
			ne = !0, clearTimeout(re), se(), clearInterval(C), window.removeEventListener("keydown", he), n.removeEventListener("change", ge);
		});
		async function _e() {
			if (N.value || r.value) return;
			if (M.value = "", j.value = !1, d.value !== "reset" && !k.value.trim()) {
				M.value = "请输入用户名";
				return;
			}
			if (d.value !== "login") {
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) {
					M.value = "请输入有效的绑定邮箱";
					return;
				}
				if (p.value.length !== 6) {
					M.value = "请输入完整的 6 位邮箱验证码";
					return;
				}
				if (A.value !== O.value) {
					M.value = "两次输入的密码不一致";
					return;
				}
			}
			let e = location.hash;
			N.value = !0;
			try {
				if (d.value === "reset") {
					if (await Px("/api/auth/reset-password", {
						email: f.value.trim(),
						email_code: p.value,
						new_password: A.value
					}), ne) return;
					x.value = "密码已重置，请使用新密码登录", b.value = !0, setTimeout(() => {
						ne || (b.value = !1, T("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = d.value === "register" ? {
					username: k.value.trim(),
					password: A.value,
					email: f.value.trim(),
					email_code: p.value
				} : {
					username: k.value.trim(),
					password: A.value
				}, i = await Px("/api/auth/" + (d.value === "register" ? "register" : "login") + "?web=true", r);
				if (ne || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				A.value = "", xx(i), x.value = d.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", b.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					ne || location.replace(a);
				}, t.quiet || n.matches ? 350 : 950);
			} catch (e) {
				M.value = e.status === 401 ? "用户名/邮箱或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				N.value = !1;
			}
		}
		return (t, n) => (U(), W("div", { class: o(["entrance", {
			playing: r.value,
			transitioned: a.value
		}]) }, [K("section", eS, [
			r.value ? (U(), W("video", {
				key: 0,
				ref_key: "film",
				ref: s,
				muted: "",
				playsinline: "",
				preload: "auto",
				disablepictureinpicture: "",
				"aria-label": "救护车穿过夜晚的街道，抵达亮着灯的医院",
				src: "/ui/rescue.webm",
				onLoadedmetadata: n[0] ||= (e) => ce(!1),
				onPlaying: le,
				onWaiting: ue,
				onPause: ue,
				onRatechange: n[1] ||= (e) => ce(!0),
				onTimeupdate: de,
				onEnded: n[2] ||= (e) => fe(),
				onError: n[3] ||= (e) => fe(!0)
			}, null, 544)) : (U(), W(Y, { key: 1 }, [n[17] ||= K("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), X(Qx, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			K("div", tS, [
				X(Gx),
				n[18] ||= q("心知 ", -1),
				n[19] ||= K("span", null, "HeartQA", -1)
			]),
			r.value ? (U(), W("div", nS, [K("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => fe()
			}, "访客进入"), K("button", { onClick: n[5] ||= (e) => fe() }, [n[20] ||= q("跳过短片 ", -1), X(I(Il), { size: 16 })])])) : J("", !0),
			K("div", rS, [K("div", iS, [X(I(Lc), { size: 21 }), q(P(r.value ? "急救途中" : "心电科普工作台"), 1)]), (U(), W("div", {
				class: "headline",
				key: r.value ? l.value : "end"
			}, P(r.value ? te.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (U(), W("div", aS, [K("span", {
				ref_key: "timelineBar",
				ref: c
			}, null, 512)])) : u.value ? J("", !0) : (U(), W("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: me,
				disabled: N.value
			}, [
				X(I(el), { size: 21 }),
				n[21] ||= q(" 重播短片 ", -1),
				n[22] ||= K("small", null, "00:07", -1)
			], 8, oS))
		]), r.value ? J("", !0) : (U(), W("main", sS, [
			X($x, { text: e.dark ? "浅色模式" : "深色模式" }, {
				default: L(() => [K("button", {
					class: "plain theme",
					onClick: n[6] ||= (e) => t.$emit("theme"),
					"aria-label": e.dark ? "浅色模式" : "深色模式"
				}, [(U(), G(kr(e.dark ? I(Bl) : I(xl)), { size: 20 }))], 8, cS)]),
				_: 1
			}, 8, ["text"]),
			X(I(iy), {
				class: "login-body",
				"model-value": d.value,
				"activation-mode": "manual",
				"onUpdate:modelValue": T
			}, {
				default: L(() => [
					K("div", lS, [X(I(Pl), { size: 17 }), n[23] ||= q("心知学习空间", -1)]),
					X(I(dy), {
						class: "auth-seg",
						"aria-label": "认证方式"
					}, {
						default: L(() => [
							X(I(uy), { class: "auth-seg-thumb" }),
							X(I(fy), {
								value: "login",
								disabled: N.value
							}, {
								default: L(() => [...n[24] ||= [q("登录", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							X(I(fy), {
								value: "register",
								disabled: N.value
							}, {
								default: L(() => [...n[25] ||= [q("邮箱注册", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							X(I(fy), {
								value: "reset",
								disabled: N.value
							}, {
								default: L(() => [...n[26] ||= [q("找回密码", -1)]]),
								_: 1
							}, 8, ["disabled"])
						]),
						_: 1
					}),
					(U(), G(I(ly), {
						key: d.value,
						value: d.value,
						tabindex: "-1"
					}, {
						default: L(() => [
							K("h1", null, P(d.value === "register" ? "创建学习账号" : d.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
							K("p", null, P(d.value === "register" ? "绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。" : d.value === "reset" ? "输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。" : "使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。"), 1),
							K("form", {
								id: "login",
								onSubmit: yc(_e, ["prevent"])
							}, [
								d.value === "reset" ? J("", !0) : (U(), W(Y, { key: 0 }, [K("label", uS, P(d.value === "login" ? "用户名或邮箱" : "用户名"), 1), K("div", dS, [X(I(Wl), { size: 19 }), R(K("input", {
									id: "user",
									"onUpdate:modelValue": n[7] ||= (e) => k.value = e,
									required: "",
									maxlength: d.value === "register" ? 32 : 160,
									minlength: d.value === "register" ? 2 : 1,
									autocomplete: "username",
									placeholder: d.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
									onInput: n[8] ||= (e) => M.value = ""
								}, null, 40, fS), [[fc, k.value]])])], 64)),
								d.value === "login" ? J("", !0) : (U(), W(Y, { key: 1 }, [
									n[27] ||= K("label", { for: "email" }, "绑定邮箱", -1),
									K("div", pS, [X(I(yl), { size: 19 }), R(K("input", {
										id: "email",
										"onUpdate:modelValue": n[9] ||= (e) => f.value = e,
										type: "email",
										required: "",
										maxlength: "160",
										autocomplete: "email",
										placeholder: "name@example.com",
										onInput: E
									}, null, 544), [[fc, f.value]])]),
									n[28] ||= K("label", { for: "email-otp" }, "邮箱验证码", -1),
									K("div", {
										class: o(["code-card", g.value]),
										role: "status",
										"aria-live": "polite"
									}, [
										K("div", mS, [K("strong", null, P(_.value), 1), K("span", null, P(v.value), 1)]),
										K("button", {
											type: "button",
											class: "code-send-btn",
											disabled: h.value || y.value > 0,
											onClick: D
										}, P(h.value ? "发送中…" : y.value > 0 ? y.value + "s 后重发" : "发送验证码"), 9, hS),
										K("div", gS, [K("i", { style: i({ width: y.value / 60 * 100 + "%" }) }, null, 4)])
									], 2),
									X(I(eb), {
										ref_key: "otpInput",
										ref: m,
										id: "email-otp",
										modelValue: p.value,
										"onUpdate:modelValue": n[10] ||= (e) => p.value = e,
										maxlength: 6,
										pattern: I(tb),
										"aria-label": "6 位邮箱验证码",
										"container-class": "otp-grid",
										onInput: n[11] ||= (e) => M.value = ""
									}, {
										default: L(({ slots: e }) => [(U(!0), W(Y, null, V(e, (e, t) => (U(), W("div", {
											key: t,
											class: o(["otp-box", {
												filled: !!e.char,
												active: e.isActive
											}])
										}, P(e.char || ""), 3))), 128))]),
										_: 1
									}, 8, ["modelValue", "pattern"])
								], 64)),
								K("label", _S, P(d.value === "reset" ? "新密码" : "密码"), 1),
								K("div", vS, [
									X(I(gl), { size: 19 }),
									R(K("input", {
										id: "pwd",
										"onUpdate:modelValue": n[12] ||= (e) => A.value = e,
										required: "",
										maxlength: "256",
										type: j.value ? "text" : "password",
										autocomplete: d.value === "login" ? "current-password" : "new-password",
										minlength: d.value === "login" ? 1 : 12,
										placeholder: d.value === "login" ? "请输入密码" : "至少 12 个字符",
										onInput: n[13] ||= (e) => M.value = ""
									}, null, 40, yS), [[gc, A.value]]),
									K("button", {
										type: "button",
										class: "plain",
										"aria-label": j.value ? "隐藏密码" : "显示密码",
										onClick: n[14] ||= (e) => j.value = !j.value
									}, [(U(), G(kr(j.value ? I(ol) : I(sl)), { size: 19 }))], 8, bS)
								]),
								d.value === "login" ? J("", !0) : (U(), W(Y, { key: 2 }, [n[29] ||= K("label", { for: "confirm-pwd" }, "确认密码", -1), K("div", xS, [X(I(gl), { size: 19 }), R(K("input", {
									id: "confirm-pwd",
									"onUpdate:modelValue": n[15] ||= (e) => O.value = e,
									type: "password",
									autocomplete: "new-password",
									required: "",
									maxlength: "256",
									placeholder: "请再次输入密码",
									onInput: n[16] ||= (e) => M.value = ""
								}, null, 544), [[fc, O.value]])])], 64)),
								M.value ? (U(), W("div", SS, P(M.value), 1)) : J("", !0),
								K("button", {
									class: "enter",
									type: "submit",
									disabled: N.value
								}, [q(P(N.value ? "请稍候…" : d.value === "register" ? "验证邮箱并注册" : d.value === "reset" ? "重置密码" : "登录") + " ", 1), X(I(zc), { size: 19 })], 8, CS)
							], 32)
						]),
						_: 1
					}, 8, ["value"])),
					n[32] ||= K("div", { class: "divider" }, "仅浏览学习内容", -1),
					K("a", wS, [n[30] ||= q("以访客身份进入问答 ", -1), X(I(zc), { size: 17 })]),
					b.value ? (U(), W("div", TS, [n[31] ||= K("svg", {
						class: "ok-mark",
						width: "58",
						height: "58",
						viewBox: "0 0 64 64",
						fill: "none"
					}, [K("circle", {
						cx: "32",
						cy: "32",
						r: "26",
						stroke: "#16a34a",
						"stroke-width": "3.5"
					}), K("path", {
						d: "M21 33 L29 41 L44 25",
						stroke: "#16a34a",
						"stroke-width": "3.8",
						"stroke-linecap": "round",
						"stroke-linejoin": "round"
					})], -1), K("strong", null, P(x.value), 1)])) : J("", !0)
				]),
				_: 1
			}, 8, ["model-value"]),
			n[33] ||= K("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-1cc2e6fa"]]), OS = 4, kS = [];
function AS(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	kS.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), kS.length > 8 && kS.shift();
}
function jS(e) {
	for (let t = kS.length - 1; t >= 0; t--) kS[t].age += e, kS[t].age > 3.5 && kS.splice(t, 1);
	return kS;
}
function MS(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var NS = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", PS = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", FS = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function IS(e, t = {}) {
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
		u || (o += n, jS(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: NS }), u = await t.createRenderPipelineAsync({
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
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = MS(n.mode), f[7] = n.bpm;
						let s = Math.max(0, kS.length - OS);
						for (let e = 0; e < OS; e++) {
							let t = 8 + e * 4, n = kS[s + e];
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
		t(_.VERTEX_SHADER, PS), t(_.FRAGMENT_SHADER, FS), _.linkProgram(a), _.useProgram(a);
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
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, MS(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, kS.length - OS);
			for (let e = 0; e < OS; e++) {
				let n = kS[t + e];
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
Q();
var LS = /*#__PURE__*/ Vx({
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
		return z(() => [
			n.dark,
			n.quiet,
			n.mode
		], ([e, t, n]) => {
			a?.setOptions({
				dark: e,
				quiet: t,
				mode: n
			});
		}), Ia(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await IS(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Ba(() => {
			o = !0, a?.destroy(), a = null;
		}), (e, t) => (U(), W("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-d5d14c9f"]]);
String.raw;
var RS = String.raw, zS = (() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), BS = typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), VS = typeof matchMedia < "u" ? matchMedia("(prefers-reduced-motion: reduce)") : null, HS = "--_number-flow-d-opacity", US = "--_number-flow-d-width", WS = "--_number-flow-dx", GS = "--_number-flow-d", KS = (() => {
	try {
		return CSS.registerProperty({
			name: HS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: WS,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: US,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: GS,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})(), qS = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", JS = `calc(${qS} * 2)`, YS = "var(--number-flow-mask-width, 0.5em)", XS = `calc(${YS} / var(--scale-x))`, ZS = "#000 0, transparent 71%", QS = RS`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${US}) / var(--width));transform:translateX(var(${WS})) scaleX(var(--scale-x));margin:0 calc(-1 * ${YS});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${XS},#000 calc(100% - ${XS}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${JS},#000 calc(100% - ${JS}),transparent 100% ),radial-gradient(at bottom right,${ZS}),radial-gradient(at bottom left,${ZS}),radial-gradient(at top left,${ZS}),radial-gradient(at top right,${ZS});-webkit-mask-size:100% calc(100% - ${JS} * 2),calc(100% - ${XS} * 2) 100%,${XS} ${JS},${XS} ${JS},${XS} ${JS},${XS} ${JS};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${qS} ${YS};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${WS})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${GS})}.digit__num,.number .section::after{padding:${qS} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${HS}))}`, $S = typeof HTMLElement < "u" ? HTMLElement : class {};
RS`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${qS} 0}.symbol{white-space:pre}`;
var eC = (e, t, n) => {
	let r = document.createElement(e), [i, a] = Array.isArray(t) ? [void 0, t] : [t, n];
	return i && Object.assign(r, i), a?.forEach((e) => r.appendChild(e)), r;
}, tC = (e, t) => t === "left" ? e.offsetLeft : ((e.offsetParent instanceof HTMLElement ? e.offsetParent : null)?.offsetWidth ?? 0) - e.offsetWidth - e.offsetLeft, nC = (e) => e.offsetWidth > 0 && e.offsetHeight > 0, rC = (e, t) => {
	typeof HTMLElement < "u" && typeof customElements < "u" && !customElements.get(e) && customElements.define(e, t);
};
function iC(e, t, { reverse: n = !1 } = {}) {
	let r = e.length;
	for (let i = n ? r - 1 : 0; n ? i >= 0 : i < r; n ? i-- : i++) t(e[i], i);
}
function aC(e, t, n, r) {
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
var oC = BS && zS && KS, sC = class extends $S {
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
			this._data = e, this.computedTrend = typeof this.trend == "function" ? this.trend(c.value, s) : this.trend, this.computedAnimated = oC && this._animated && (!this.respectMotionPreference || !((t = VS) != null && t.matches)) && nC(this) && this.ownerDocument.visibilityState === "visible", (n = this.plugins) == null || n.forEach((t) => t.onUpdate?.call(t, e, c, this)), this.batched || this.willUpdate(), this._pre.update(r), this._num.update({
				integer: i,
				fraction: a
			}), this._post.update(o), this.batched || this.didUpdate();
		} else {
			this._data = e, this.attachShadow({ mode: "open" });
			try {
				this._internals ??= this.attachInternals(), this._internals.role = "img";
			} catch {}
			let t = document.createElement("style");
			this.nonce && (t.nonce = this.nonce), t.textContent = QS, this.shadowRoot.appendChild(t), this._pre = new dC(this, r, {
				justify: "right",
				part: "left"
			}), this.shadowRoot.appendChild(this._pre.el), this._num = new cC(this, i, a), this.shadowRoot.appendChild(this._num.el), this._post = new dC(this, o, {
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
		this._preUpdated = oC && this._animated && (!this.respectMotionPreference || !((e = VS) != null && e.matches)) && this.ownerDocument.visibilityState === "visible", this._preUpdated && (this._pre.willUpdate(), this._num.willUpdate(), this._post.willUpdate());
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
sC.defaultProps = {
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
var cC = class {
	constructor(e, t, n, { className: r, ...i } = {}) {
		this.flow = e, this._integer = new uC(e, t, {
			justify: "right",
			part: "integer"
		}), this._fraction = new uC(e, n, {
			justify: "left",
			part: "fraction"
		}), this._inner = eC("span", { className: "number__inner" }, [this._integer.el, this._fraction.el]), this.el = eC("span", {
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
			[WS]: [`${t}px`, "0px"],
			[US]: [r, 0]
		}, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, lC = class {
	constructor(e, t, { justify: n, className: r, ...i }, a) {
		this.flow = e, this.children = /* @__PURE__ */ new Map(), this.onCharRemove = (e) => () => {
			this.children.delete(e);
		}, this.justify = n;
		let o = t.map((e) => this.addChar(e).el);
		this.el = eC("span", {
			...i,
			className: `section section--justify-${n} ${r ?? ""}`
		}, a ? a(o) : o);
	}
	addChar(e, { startDigitsAtZero: t = !1, ...n } = {}) {
		let r = e.type === "integer" || e.type === "fraction" ? new mC(this, e.type, t ? 0 : e.value, e.pos, {
			...n,
			onRemove: this.onCharRemove(e.key)
		}) : new hC(this, e.type, e.value, {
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
			e.el.style.top = `${e.el.offsetTop}px`, e.el.style[this.justify] = `${tC(e.el, this.justify)}px`;
		}), e.forEach((e) => {
			e.el.setAttribute("inert", ""), e.present = !1;
		});
	}
	addNewAndUpdateExisting(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = this.justify === "left", i = r ? "prepend" : "append";
		if (iC(e, (e) => {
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
}, uC = class extends lC {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n), this.unpop(n);
		}), this.addNewAndUpdateExisting(e), t.forEach((e) => {
			e instanceof mC && e.update(0);
		}), this.pop(t);
	}
}, dC = class extends lC {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n);
		}), this.pop(t), this.addNewAndUpdateExisting(e);
	}
}, fC = class {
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
			this.el.style.setProperty("--_number-flow-d-opacity", e ? "0" : "-.999"), this.el.animate({ [HS]: e ? [-.9999, 0] : [.999, 0] }, {
				...this.flow.opacityTiming,
				composite: "accumulate"
			}), e ? this.flow.removeEventListener("animationsfinish", this._remove) : this.flow.addEventListener("animationsfinish", this._remove, { once: !0 });
		}
	}
}, pC = class extends fC {
	constructor(e, t, n, r) {
		super(e.flow, n, r), this.section = e, this.value = t, this.el = n;
	}
}, mC = class extends pC {
	constructor(e, t, n, r, i) {
		let a = (e.flow.digits?.[r]?.max ?? 9) + 1, o = Array.from({ length: a }).map((e, t) => {
			let r = eC("span", { className: "digit__num" }, [document.createTextNode(String(t))]);
			return t !== n && r.setAttribute("inert", ""), r.style.setProperty("--n", String(t)), r;
		}), s = eC("span", {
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
}, hC = class extends pC {
	constructor(e, t, n, r) {
		let i = eC("span", {
			className: "symbol__value",
			textContent: n
		});
		super(e, n, eC("span", {
			part: `symbol ${t}`,
			className: "symbol"
		}, [i]), r), this.type = t, this._children = /* @__PURE__ */ new Map(), this._onChildRemove = (e) => () => {
			this._children.delete(e);
		}, this._children.set(n, new fC(this.flow, i, { onRemove: this._onChildRemove(n) }));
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
				let t = eC("span", {
					className: "symbol__value",
					textContent: e
				});
				this.el.appendChild(t), this._children.set(e, new fC(this.flow, t, {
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
Q();
var gC = String.raw;
(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)");
var _C = "--_number-flow-d-opacity", vC = "--_number-flow-d-width", yC = "--_number-flow-dx", bC = "--_number-flow-d";
(() => {
	try {
		return CSS.registerProperty({
			name: _C,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: yC,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: vC,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: bC,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})();
var xC = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", SC = `calc(${xC} * 2)`, CC = "var(--number-flow-mask-width, 0.5em)", wC = `calc(${CC} / var(--scale-x))`, TC = "#000 0, transparent 71%", EC = gC`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${vC}) / var(--width));transform:translateX(var(${yC})) scaleX(var(--scale-x));margin:0 calc(-1 * ${CC});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${wC},#000 calc(100% - ${wC}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${SC},#000 calc(100% - ${SC}),transparent 100% ),radial-gradient(at bottom right,${TC}),radial-gradient(at bottom left,${TC}),radial-gradient(at top left,${TC}),radial-gradient(at top right,${TC});-webkit-mask-size:100% calc(100% - ${SC} * 2),calc(100% - ${wC} * 2) 100%,${wC} ${SC},${wC} ${SC},${wC} ${SC},${wC} ${SC};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${xC} ${CC};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${yC})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${bC})}.digit__num,.number .section::after{padding:${xC} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${_C}))}`, DC = gC`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${xC} 0}.symbol{white-space:pre}`, OC = (e = "") => gC`:where(number-flow${e}){line-height:1}number-flow${e} > span{font-kerning:none;display:inline-block;padding:${SC} 0}`, kC = (e) => [
	DC,
	OC(e),
	EC
], AC = Symbol(), jC = [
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
], MC = /* @__PURE__ */ B({
	inheritAttrs: !1,
	__name: "index",
	props: {
		transformTiming: { default: () => sC.defaultProps.transformTiming },
		spinTiming: { default: () => sC.defaultProps.spinTiming },
		opacityTiming: { default: () => sC.defaultProps.opacityTiming },
		animated: {
			type: Boolean,
			default: () => sC.defaultProps.animated
		},
		respectMotionPreference: {
			type: Boolean,
			default: () => sC.defaultProps.respectMotionPreference
		},
		trend: {
			type: [Number, Function],
			default: () => sC.defaultProps.trend
		},
		plugins: { default: () => sC.defaultProps.plugins },
		digits: { default: () => sC.defaultProps.digits },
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
		let i = n, a = Z(() => new Intl.NumberFormat(e.locales, e.format)), o = Z(() => aC(e.value, a.value, e.prefix, e.suffix)), s = Yn(AC, void 0);
		return s?.(r, o), (e, t) => (U(), W("number-flow-vue", zi({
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
		}), null, 16, jC));
	}
});
kC("-vue"), rC("number-flow-vue", sC), Q(), ad();
var NC = { class: "palette-search" }, PC = {
	key: 0,
	role: "status"
}, FC = /*#__PURE__*/ Vx({
	__name: "PagePalette",
	props: {
		groups: Array,
		href: Function
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F("");
		z(n, () => {
			r.value = "";
		});
		let i = Z(() => t.groups.flatMap(([e, t]) => t.filter(([t, n]) => (n + " " + e + " " + t).includes(r.value.trim().toLowerCase())).map(([t, n, r]) => ({
			key: t,
			title: n,
			icon: r,
			group: e
		}))));
		Zu(["k", "K"], (e) => {
			!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.isComposing || e.defaultPrevented || document.querySelector("#details, [role=listbox][data-state=open]") || (e.preventDefault(), e.repeat || (n.value = !n.value));
		});
		function a(e) {
			n.value = !1, location.assign(t.href(e));
		}
		return (e, t) => (U(), G(I(Mp), {
			open: n.value,
			"onUpdate:open": t[1] ||= (e) => n.value = e
		}, {
			default: L(() => [X(I(Hm), {
				class: "plain",
				"aria-label": "搜索页面",
				title: "搜索页面 (Ctrl / ⌘ K)"
			}, {
				default: L(() => [X(I(Ml), { size: 19 })]),
				_: 1
			}), X(I(Bm), null, {
				default: L(() => [X(I(Rm), { class: "palette-overlay" }), X(I(Im), {
					class: "palette",
					"aria-describedby": void 0
				}, {
					default: L(() => [X(I(Vm), { class: "palette-title" }, {
						default: L(() => [...t[2] ||= [q("快速跳转", -1)]]),
						_: 1
					}), X(I(Ah), { "onUpdate:modelValue": a }, {
						default: L(() => [
							K("div", NC, [
								X(I(Ml), { size: 19 }),
								X(I(Mh), {
									modelValue: r.value,
									"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
									"auto-focus": "",
									"aria-label": "页面名称",
									placeholder: "搜索页面或分组…"
								}, null, 8, ["modelValue"]),
								X(I(Np), {
									class: "plain",
									"aria-label": "关闭搜索"
								}, {
									default: L(() => [X(I(Kl), { size: 18 })]),
									_: 1
								})
							]),
							X(I(jh), {
								class: "palette-list",
								"aria-label": "可访问页面"
							}, {
								default: L(() => [(U(!0), W(Y, null, V(i.value, (e) => (U(), G(I(Ih), {
									key: e.key,
									value: e.key,
									class: "palette-item"
								}, {
									default: L(() => [
										(U(), G(kr(e.icon), { size: 17 })),
										q(" " + P(e.title), 1),
										K("small", null, P(e.group), 1)
									]),
									_: 2
								}, 1032, ["value"]))), 128))]),
								_: 1
							}),
							i.value.length ? J("", !0) : (U(), W("p", PC, "没有匹配的页面"))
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
function IC() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function LC(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function RC(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || IC()) return;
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
function zC(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, IC()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (IC()) return;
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
var BC = /[\u0000-\u001f\u007f]/;
function VC(e) {
	if (typeof e != "string" || BC.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function HC(e) {
	if (typeof e != "string" || BC.test(e)) return "";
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
function UC(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function WC(e, t) {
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
function GC(e, t, n, r) {
	let { nodes: i, box: a } = WC(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(UC(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${Tx(px(e.from) + " · " + e.predicate + " → " + px(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(UC(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${Tx(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${Tx(e.name)}">
    <title>${Tx(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${Tx(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || IC()) {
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
					let e = LC(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = LC(r, 180, 520) * Math.exp(-t.age * .7);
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
		IC() || (AS(n, r, .92), y.push({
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
	wx("#zoomIn").onclick = () => T(.8), wx("#zoomOut").onclick = () => T(1.25), wx("#fitMap").onclick = () => GC(e, t, n, r), e.onkeydown = (e) => {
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
function KC(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(Tx);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + Tx(px(e.from)) + " → " + Tx(e.predicate) + " → " + Tx(px(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + Tx(px(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? Dx(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${Tx(e)}">${Tx(e.slice(0, 8))}…${Tx(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function qC(e) {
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
function JC(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + Tx(r.join("。")) + "</p>" : "";
}
function YC(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${Tx(t.trace.retrieval_ms ?? "—")}</td><td>${Tx(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${Dx("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
Q();
var XC = ["viewBox"], ZC = ["d", "stroke"], QC = ["x", "y"], $C = ["transform"], ew = ["d"], tw = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, nw = ["d"], rw = ["points"], iw = ["d"], aw = ["x", "height"], ow = {
	key: 2,
	"pointer-events": "none"
}, sw = ["d"], cw = ["cx", "cy"], lw = ["transform"], uw = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, dw = /*#__PURE__*/ Vx({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, a = t.mini ? 0 : 54, s = r - a - 10, c = t.mini ? 360 : 1e3, l = Z(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, c).map(Math.abs))))), u = Z(() => t.mini ? 23 / l.value : 42 / Math.ceil(l.value)), d = Z(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, c).map((e, t) => (a + s * t / c).toFixed(2) + "," + (-e * u.value).toFixed(2)).join(" ")
		}))), f = /* @__PURE__ */ F();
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
		return (t, c) => (U(), W("svg", {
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
			e.mini ? J("", !0) : (U(), W(Y, { key: 0 }, [(U(), W(Y, null, V(51, (t, r) => K("path", {
				key: r,
				d: "M" + (I(a) + s * r / 50) + " 1v" + I(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, ZC)), 64)), (U(), W(Y, null, V(11, (t, r) => K("text", {
				key: "tick" + r,
				x: I(a) + r * s / 10,
				y: I(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, P(r) + "s ", 9, QC)), 64))], 64)),
			(U(!0), W(Y, null, V(d.value, (t, r) => (U(), W("g", {
				key: t.name,
				transform: "translate(0," + I(n) * (r + .5) + ")"
			}, [e.mini ? J("", !0) : (U(), W(Y, { key: 0 }, [
				K("path", {
					d: "M" + I(a) + " 0h" + s,
					stroke: "var(--line)"
				}, null, 8, ew),
				K("text", tw, P(t.name), 1),
				c[1] ||= K("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				K("path", {
					d: "M38 2h5v-" + u.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, nw)
			], 64)), K("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, rw)], 8, $C))), 128)),
			!f.value && (e.playing || e.mini) ? (U(), W("g", {
				key: 1,
				class: "sweep",
				style: i({ "--distance": s + "px" })
			}, [K("path", {
				d: "M" + I(a) + " 0v" + I(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, iw), K("rect", {
				x: I(a) - 15,
				width: "15",
				height: I(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, aw)], 4)) : J("", !0),
			f.value ? (U(), W("g", ow, [
				K("path", {
					d: "M" + f.value.x + " 0v" + I(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, sw),
				K("circle", {
					cx: f.value.x,
					cy: (f.value.index + .5) * I(n) - f.value.v * u.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, cw),
				K("g", { transform: "translate(" + Math.min(f.value.x + 5, 622) + "," + (f.value.index * I(n) + 3) + ")" }, [c[2] ||= K("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), K("text", uw, P(f.value.lead) + "　" + P(f.value.t) + " s　" + P(f.value.v.toFixed(3)) + " mV ", 1)], 8, lw)
			])) : J("", !0)
		], 42, XC));
	}
}, [["__scopeId", "data-v-bb1e1932"]]);
// src/Heart.vue
Q();
var fw = {
	class: "art",
	"aria-hidden": "true"
}, pw = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, mw = { transform: "translate(43 0)" }, hw = { class: "heart" }, gw = { "clip-path": "url(#vent)" }, _w = ["d"], vw = {
	fill: "none",
	"stroke-linecap": "round"
}, yw = ["d", "stroke-width"], bw = ["d", "stroke-width"], xw = /*#__PURE__*/ Vx({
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
		return (e, n) => (U(), W("div", fw, [(U(), W("svg", pw, [n[5] ||= Fi("<defs data-v-1df0be43><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-1df0be43><stop stop-color=\"#f3f7ff\" data-v-1df0be43></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-1df0be43></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-1df0be43></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-1df0be43><stop stop-color=\"#514bcc\" data-v-1df0be43></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-1df0be43></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-1df0be43></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-1df0be43><stop stop-color=\"#f7fcff\" data-v-1df0be43></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-1df0be43></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-1df0be43></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-1df0be43><stop stop-color=\"#e5faff\" data-v-1df0be43></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-1df0be43></stop></radialGradient><linearGradient id=\"signal\" data-v-1df0be43><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-1df0be43></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-1df0be43></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-1df0be43></path><clipPath id=\"vent\" data-v-1df0be43><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-1df0be43></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-1df0be43><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-1df0be43></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-1df0be43></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-1df0be43></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-1df0be43><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-1df0be43></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-1df0be43></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-1df0be43></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-1df0be43><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-1df0be43></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-1df0be43></use></g>", 4), K("g", mw, [K("g", hw, [
			n[4] ||= Fi("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-1df0be43></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-1df0be43></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-1df0be43></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-1df0be43></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-1df0be43></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-1df0be43></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-1df0be43></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-1df0be43></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-1df0be43></path>", 9),
			K("g", gw, [
				n[0] ||= K("rect", {
					x: "52",
					y: "117",
					width: "210",
					height: "196",
					fill: "url(#muscle)"
				}, null, -1),
				n[1] ||= K("path", {
					d: "M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z",
					fill: "url(#atrium)"
				}, null, -1),
				n[2] ||= K("path", {
					d: "M146 159C184 170 225 151 241 180",
					stroke: "#5757cc",
					"stroke-width": "8",
					opacity: ".28",
					fill: "none"
				}, null, -1),
				(U(), W(Y, null, V(30, (e) => K("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, _w)), 64))
			]),
			K("g", vw, [
				(U(), W(Y, null, V(t, (e, t) => K("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, yw)), 64)),
				(U(), W(Y, null, V(t, (e, t) => K("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, bw)), 64)),
				n[3] ||= K("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-1df0be43"]]);
Q(), ad();
var Sw = { class: "ask-page" }, Cw = { class: "hero" }, ww = { class: "hero-content" }, Tw = {
	key: 0,
	class: "drop-hint",
	role: "status"
}, Ew = ["placeholder"], Dw = {
	key: 1,
	class: "attachments",
	"aria-label": "已选附件"
}, Ow = ["src", "alt"], kw = {
	key: 1,
	class: "attachment-icon"
}, Aw = { class: "attachment-copy" }, jw = ["title"], Mw = ["title"], Nw = [
	"aria-label",
	"disabled",
	"onClick"
], Pw = {
	key: 2,
	class: "attachment-error",
	role: "alert"
}, Fw = { class: "toolbar" }, Iw = ["disabled"], Lw = { class: "tool-select" }, Rw = ["disabled"], zw = ["value"], Bw = { class: "tool-select context" }, Vw = ["disabled"], Hw = ["value"], Uw = { id: "options" }, Ww = { "aria-label": "问答设置" }, Gw = { class: "settings" }, Kw = ["value"], qw = ["disabled"], Jw = { key: 0 }, Yw = ["disabled"], Xw = ["disabled"], Zw = {
	key: 0,
	class: "provider-hint"
}, Qw = {
	key: 1,
	class: "save-choice"
}, $w = ["disabled"], eT = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, tT = { class: "follow-top" }, nT = ["href", "title"], rT = ["disabled"], iT = { class: "follow-options" }, aT = [
	"disabled",
	"aria-pressed",
	"onClick"
], oT = { class: "ask-grid" }, sT = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, cT = {
	key: 0,
	class: "asked"
}, lT = { class: "question-title" }, uT = {
	key: 0,
	class: "topic"
}, dT = ["href"], fT = {
	key: 0,
	class: "asked-attachments"
}, pT = ["href", "title"], mT = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, hT = { class: "spread" }, gT = { class: "row" }, _T = {
	key: 0,
	class: "answer"
}, vT = {
	key: 1,
	class: "answer"
}, yT = {
	key: 2,
	class: "panel"
}, bT = {
	key: 0,
	class: "muted"
}, xT = {
	key: 3,
	class: "panel"
}, ST = ["innerHTML"], CT = { class: "spread" }, wT = { class: "row" }, TT = { class: "tile" }, ET = ["onClick"], DT = {
	key: 0,
	class: "observation"
}, OT = { class: "answer" }, kT = ["data-ref"], AT = {
	key: 1,
	class: "observation"
}, jT = { class: "answer" }, MT = {
	key: 2,
	class: "muted"
}, NT = {
	key: 3,
	class: "muted"
}, PT = { key: 0 }, FT = {
	key: 1,
	class: "route-summary"
}, IT = {
	key: 2,
	class: "answer"
}, LT = {
	key: 3,
	class: "muted"
}, RT = {
	key: 4,
	class: "row sources"
}, zT = ["href"], BT = ["data-ref"], VT = {
	key: 4,
	class: "read-links row"
}, HT = ["href"], UT = ["href"], WT = { class: "line trace" }, GT = ["innerHTML"], KT = {
	key: 0,
	class: "muted"
}, qT = { class: "muted" }, JT = ["innerHTML"], YT = ["href"], XT = ["href"], ZT = ["data-ref"], QT = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, $T = { class: "spread" }, eE = { class: "muted" }, tE = {
	key: 0,
	class: "attachment-gallery"
}, nE = ["href", "title"], rE = ["src", "alt"], iE = {
	key: 1,
	class: "attachment-texts"
}, aE = { class: "spread" }, oE = ["href", "title"], sE = { class: "muted" }, cE = {
	key: 2,
	class: "attachment-files"
}, lE = ["href", "title"], uE = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, dE = { class: "panel quick" }, fE = { class: "row" }, pE = ["href"], mE = { class: "stack aside-ask" }, hE = { class: "panel ideas" }, gE = { class: "spread" }, _E = [
	"disabled",
	"data-ask",
	"onClick"
], vE = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, yE = { class: "spread" }, bE = 5, xE = 52428800, SE = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", CE = /*#__PURE__*/ Vx({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = lx(), r = n.channel(), i = n.channel(), a = !1, s = [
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
		}, l = /* @__PURE__ */ new Set([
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
		]), u = {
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
		}, d = /* @__PURE__ */ Ct(null), f = Z(() => C.value?.conversation?.needs_choice);
		function p(e) {
			let t = e.target.value;
			d.value && t && !d.value.topics.some((e) => e.id === t) && (h(), y.value = t);
		}
		function m(e) {
			y.value = e, f.value && (C.value = null, S.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function h() {
			d.value = null, y.value = "", f.value && (C.value = null, S.value = "");
		}
		let g = /* @__PURE__ */ F(!0), _ = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F("auto"), y = /* @__PURE__ */ F(fx.value.has(t.route.id) ? t.route.id : ""), b = /* @__PURE__ */ F({
			generator: ux.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: ux.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), x = /* @__PURE__ */ F(!1), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ Ct(null), w = /* @__PURE__ */ F(""), T = /* @__PURE__ */ Ct(), E = /* @__PURE__ */ F(!0), D = /* @__PURE__ */ F(!1), O = /* @__PURE__ */ F(0), k = Z(() => v.value === "auto" || v.value === "hybrid"), A = /* @__PURE__ */ F({
			material: "",
			answer: ""
		}), j = /* @__PURE__ */ F("");
		function M(e) {
			e.type === "stage" && (j.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在阅读附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage]), e.type === "delta" && (A.value[e.section] += e.text), e.type === "reset" && (A.value[e.section] = "");
		}
		function N() {
			x.value && (r.cancel(), x.value = !1, j.value = "", w.value = "已停止生成，输入内容已保留。");
		}
		function ee() {
			return we(S.value, E.value, a);
		}
		let te = /* @__PURE__ */ F([]), ne = /* @__PURE__ */ F([]), re = /* @__PURE__ */ F(), ie = /* @__PURE__ */ F(""), ae = Z(() => te.value.some((e) => e.uploading)), oe = /* @__PURE__ */ F(null), { isOverDropZone: se } = $u(oe, {
			multiple: !0,
			checkValidity: (e) => Array.from(e).some((e) => e.kind === "file"),
			onDrop: (e) => {
				e?.length && be(e);
			}
		}), ce = Z(() => O.value ? [
			5,
			6,
			7,
			8
		] : [
			1,
			3,
			5,
			4
		]), le = Z(() => {
			let e = C.value;
			return !e || e.conversation?.needs_choice ? [] : (D.value ? [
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
		}), ue = Z(() => {
			let e = C.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = D.value ? [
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
		}), de = Z(() => ue.value.filter((e) => e.kind === "image")), fe = Z(() => ue.value.filter((e) => e.kind === "text")), pe = Z(() => ue.value.filter((e) => e.kind === "file"));
		function me(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].map((e) => ({
				...t.citations.find((t) => t.id === e),
				n: t.citations.findIndex((t) => t.id === e) + 1
			}));
		}
		function he(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(UC).join(",");
		}
		function ge(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function _e(e) {
			let t = e.name || "附件";
			if (l.has(ge(t))) return t;
			let n = u[e.type];
			return n ? `${t}.${n}` : null;
		}
		function ve(e) {
			return Number.isFinite(e) ? e < 1024 ? e + " B" : e < 1048576 ? Math.max(1, Math.round(e / 1024)) + " KB" : (e / 1024 / 1024).toFixed(1) + " MB" : "";
		}
		function ye() {
			re.value?.click();
		}
		async function be(e) {
			if (x.value || ae.value) return mx("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				ie.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (te.value.length >= bE) {
						ie.value = `最多添加 ${bE} 个附件。`;
						break;
					}
					if (e.size > xE) {
						ie.value = `单个附件不能超过 50 MB：${t}`;
						continue;
					}
					if (e.size === 0) {
						ie.value = `附件内容为空：${t}`;
						continue;
					}
					let n = _e(e);
					if (!n) {
						ie.value = `暂不支持该文件类型：${t}`;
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
					te.value = [...te.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await Px("/api/attachments" + (k.value ? "" : "?semantic=false"), t);
						te.value = te.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e);
					} catch (e) {
						te.value = te.value.filter((e) => e.key !== r.key), ie.value = `${t}：${e.message}`;
					}
				}
			}
		}
		async function xe(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await be(t);
		}
		function Se(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), be(t));
		}
		async function Ce(e) {
			if (!(x.value || e.uploading) && (ie.value = "", te.value = te.value.filter((t) => t.key !== e.key), e.id)) try {
				await Px("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function we(e, t = !1, n = !1) {
			if (x.value) return;
			if (ae.value) return mx("附件仍在上传，请稍候");
			if (!e.trim()) return mx("请先输入问题");
			n || AS(window.innerWidth * .5, window.innerHeight * .36, .72);
			let i = te.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size
			}));
			w.value = "", C.value = null, x.value = !0, S.value = e.trim(), ne.value = i, E.value = t, a = n;
			let o = v.value;
			D.value = o.startsWith("compare");
			let s = !n && !D.value && k.value && b.value.generator === "lingshu";
			A.value = {
				material: "",
				answer: ""
			}, j.value = "正在检索已发布资料";
			let c = r.start(), l = (e) => {
				c.current() && M(e);
			};
			try {
				let e = await Px("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: S.value,
					reply_to: d.value?.id && (!y.value || d.value.topics.some((e) => e.id === y.value)) ? d.value.id : null,
					save_history: !n && g.value && _x.value?.role === "user",
					mode: D.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: y.value || null,
					attachments: i.map((e) => e.id),
					...b.value,
					semantic: !n && k.value,
					rerank: !n && k.value && b.value.rerank,
					generator: n || !k.value && b.value.generator === "lingshu" ? "extract" : b.value.generator
				}, void 0, s ? {
					signal: c.signal,
					receive: l
				} : { signal: c.signal });
				if (!c.current()) return;
				C.value = e;
				let r = e.conversation;
				if (r?.needs_choice) {
					d.value = {
						...d.value,
						topics: r.topics
					}, _.value.trim() || (_.value = S.value);
					return;
				}
				(r || d.value) && (y.value = ""), d.value = r?.topics?.length ? {
					...r,
					question: S.value
				} : null, !t && _.value.trim() === S.value && (_.value = ""), te.value = [], ie.value = "";
			} catch (e) {
				if (!c.current()) return;
				w.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				c.current() && (x.value = !1), c.end();
			}
		}
		function Te(e) {
			h(), we(s[e]);
		}
		function Ee(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function De(e) {
			try {
				await navigator.clipboard.writeText(e), mx("已复制回答");
			} catch {
				mx("无法使用剪贴板，请选中文字复制");
			}
		}
		async function Oe() {
			let e = i.start();
			try {
				let t = await ox(() => Px("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
					attempts: 2,
					signal: e.signal,
					base: 250,
					max: 800
				});
				e.current() && (T.value = t.wave);
			} catch {} finally {
				e.end();
			}
		}
		return Ba(() => n.dispose()), Ia(() => {
			if (Oe(), yx.value || vx.value) {
				let e = yx.value;
				d.value = e?.parent || null, y.value = e?.topic || "", _.value = vx.value, vx.value = "", yx.value = null, E.value = !1, document.getElementById("question")?.focus();
			} else we(y.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(y.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : px(y.value) + "是什么意思？" : s[0], !y.value, !0);
		}), (e, t) => (U(), W("div", Sw, [
			K("section", Cw, [
				X(Qx, { variant: "hero" }),
				X(xw),
				K("div", ww, [
					t[33] ||= K("h1", null, "心电知识问答", -1),
					t[34] ||= K("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
					K("form", {
						ref_key: "composer",
						ref: oe,
						class: o(["composer", { "drop-active": I(se) }]),
						id: "qa",
						onSubmit: t[11] ||= yc((e) => we(_.value), ["prevent"])
					}, [
						I(se) ? (U(), W("div", Tw, [X(I(Cl), { size: 18 }), t[14] ||= q("松开鼠标，添加为附件 ", -1)])) : J("", !0),
						R(K("textarea", {
							id: "question",
							"onUpdate:modelValue": t[0] ||= (e) => _.value = e,
							onKeydown: Ee,
							onPaste: Se,
							maxlength: "500",
							"aria-label": "科普问题",
							placeholder: y.value ? "输入关于" + I(px)(y.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
						}, null, 40, Ew), [[fc, _.value]]),
						te.value.length ? (U(), W("div", Dw, [(U(!0), W(Y, null, V(te.value, (e) => (U(), W("div", {
							class: "attachment",
							key: e.key
						}, [
							e.kind === "image" && e.url ? (U(), W("img", {
								key: 0,
								src: e.url,
								alt: e.name,
								loading: "lazy"
							}, null, 8, Ow)) : (U(), W("span", kw, [e.uploading ? (U(), G(I(hl), {
								key: 0,
								size: 18,
								class: "spin"
							})) : e.kind === "image" ? (U(), G(I(dl), {
								key: 1,
								size: 19
							})) : (U(), G(I(cl), {
								key: 2,
								size: 19
							}))])),
							K("span", Aw, [K("b", { title: e.name }, P(e.name), 9, jw), K("small", { title: e.warning || "" }, P(e.uploading ? "上传中…" : e.warning || ve(e.size)), 9, Mw)]),
							X($x, { text: "移除 " + e.name }, {
								default: L(() => [K("button", {
									type: "button",
									class: "plain attachment-remove",
									"aria-label": "移除 " + e.name,
									disabled: x.value || e.uploading,
									onClick: (t) => Ce(e)
								}, [X(I(Kl), { size: 15 })], 8, Nw)]),
								_: 2
							}, 1032, ["text"])
						]))), 128))])) : J("", !0),
						ie.value ? (U(), W("p", Pw, P(ie.value), 1)) : J("", !0),
						K("div", Fw, [
							X($x, { text: "上传图片或文件，单个不超过 50 MB" }, {
								default: L(() => [K("button", {
									type: "button",
									class: "tool-select attach-btn",
									disabled: x.value || ae.value || te.value.length >= bE,
									"aria-label": "上传图片或文件，单个不超过 50 MB",
									onClick: ye
								}, [X(I(Cl), { size: 17 }), K("span", null, "附件" + P(te.value.length ? ` ${te.value.length}/${bE}` : ""), 1)], 8, Iw)]),
								_: 1
							}),
							K("input", {
								ref_key: "attachmentInput",
								ref: re,
								id: "attachment-input",
								type: "file",
								multiple: "",
								hidden: "",
								accept: SE,
								onChange: xe
							}, null, 544),
							K("label", Lw, [
								X(I(Kc), { size: 17 }),
								K("span", null, P(c[v.value]), 1),
								X(I(Zc), { size: 14 }),
								R(K("select", {
									id: "mode",
									disabled: x.value,
									"onUpdate:modelValue": t[1] ||= (e) => v.value = e,
									"aria-label": "检索方式"
								}, [(U(), W(Y, null, V(c, (e, t) => K("option", {
									value: t,
									key: t
								}, P(e), 9, zw)), 64))], 8, Rw), [[hc, v.value]])
							]),
							K("label", Bw, [
								y.value ? (U(), G(I(Wc), {
									key: 1,
									size: 16
								})) : (U(), G(I(El), {
									key: 0,
									size: 16
								})),
								K("span", null, P(y.value ? I(px)(y.value) : "关联术语"), 1),
								R(K("select", {
									id: "context",
									disabled: x.value,
									onChange: p,
									"aria-label": "上下文术语",
									"onUpdate:modelValue": t[2] ||= (e) => y.value = e
								}, [t[15] ||= K("option", { value: "" }, "无指定术语", -1), (U(!0), W(Y, null, V(I(dx), (e) => (U(), W("option", {
									value: e.id,
									key: e.id
								}, P(e.name), 9, Hw))), 128))], 40, Vw), [[hc, y.value]])
							]),
							K("details", Uw, [X($x, { text: "问答设置" }, {
								default: L(() => [K("summary", Ww, [X(I(Ll), { size: 17 })])]),
								_: 1
							}), K("div", Gw, [
								K("label", null, [t[19] ||= q("回答生成", -1), K("select", {
									id: "generator",
									value: !k.value && b.value.generator === "lingshu" ? "extract" : b.value.generator,
									onChange: t[3] ||= (e) => b.value.generator = e.target.value
								}, [
									K("option", {
										value: "lingshu",
										disabled: !k.value
									}, "Lingshu-32B · 流式", 8, qw),
									t[16] ||= K("option", { value: "extract" }, "资料摘要", -1),
									t[17] ||= K("option", { value: "ollama" }, "Ollama", -1),
									t[18] ||= K("option", { value: "lora" }, "LoRA", -1)
								], 40, Kw)]),
								K("label", null, [t[21] ||= q("SAG2 本地评分", -1), R(K("select", {
									id: "scorer",
									"onUpdate:modelValue": t[4] ||= (e) => b.value.scorer = e
								}, [...t[20] ||= [
									K("option", { value: "rules" }, "原规则", -1),
									K("option", { value: "seeds" }, "模型评分", -1),
									K("option", { value: "rule_rerank" }, "规则评分与重排", -1),
									K("option", { value: "trained" }, "模型评分与重排", -1)
								]], 512), [[hc, b.value.scorer]])]),
								K("label", null, [t[22] ||= q("候选上限", -1), R(K("input", {
									id: "budget",
									type: "number",
									required: "",
									min: "1",
									max: "48",
									"onUpdate:modelValue": t[5] ||= (e) => b.value.candidate_limit = e
								}, null, 512), [[
									fc,
									b.value.candidate_limit,
									void 0,
									{ number: !0 }
								]])]),
								K("label", null, [t[23] ||= q("引用上限", -1), R(K("input", {
									id: "limit",
									type: "number",
									required: "",
									min: "1",
									max: "12",
									"onUpdate:modelValue": t[6] ||= (e) => b.value.limit = e
								}, null, 512), [[
									fc,
									b.value.limit,
									void 0,
									{ number: !0 }
								]])]),
								K("label", null, [t[25] ||= q("复核方式", -1), R(K("select", {
									id: "reviewer",
									"onUpdate:modelValue": t[7] ||= (e) => b.value.reviewer = e
								}, [...t[24] ||= [K("option", { value: "none" }, "规则校验", -1), K("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[hc, b.value.reviewer]])]),
								I(ux).models?.reranker?.enabled && k.value ? (U(), W("label", Jw, [t[28] ||= q(" Qwen 重排 ", -1), R(K("select", {
									id: "rerank",
									"onUpdate:modelValue": t[8] ||= (e) => b.value.rerank = e
								}, [
									K("option", {
										value: "jev",
										disabled: !I(ux).models?.reranker?.adaptive
									}, "JEV 按需决定", 8, Yw),
									t[26] ||= K("option", { value: !0 }, "全量重排", -1),
									t[27] ||= K("option", { value: !1 }, "关闭重排", -1)
								], 512), [[hc, b.value.rerank]])])) : J("", !0),
								K("div", null, [K("label", null, [R(K("input", {
									type: "checkbox",
									id: "relation",
									"onUpdate:modelValue": t[9] ||= (e) => b.value.relation_lookup = e
								}, null, 512), [[pc, b.value.relation_lookup]]), t[29] ||= q("补查中间关系", -1)]), K("label", null, [R(K("input", {
									type: "checkbox",
									id: "endpoint",
									"onUpdate:modelValue": t[10] ||= (e) => b.value.endpoint_lookup = e
								}, null, 512), [[pc, b.value.endpoint_lookup]]), t[30] ||= q("补查终点定义", -1)])]),
								t[31] ||= K("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
							])]),
							K("button", {
								id: "go",
								class: "primary",
								disabled: x.value || ae.value
							}, [q(P(x.value ? "检索中" : "提问") + " ", 1), X(I(Hc), { size: 18 })], 8, Xw)
						])
					], 34),
					k.value ? (U(), W("p", Zw, " 云端模式会发送问题、候选段落和上传材料至 Moark，请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : J("", !0),
					I(_x)?.role === "user" ? (U(), W("label", Qw, [R(K("input", {
						type: "checkbox",
						"onUpdate:modelValue": t[12] ||= (e) => g.value = e,
						disabled: x.value
					}, null, 8, $w), [[pc, g.value]]), t[32] ||= q("保存到历史问答 · 不保存附件内容", -1)])) : J("", !0)
				])
			]),
			d.value ? (U(), W("section", eT, [K("div", tT, [
				K("strong", null, P(f.value ? "请选择指代对象" : y.value ? "正在追问" : "继续追问"), 1),
				K("a", {
					href: "#history/" + d.value.id,
					title: d.value.question
				}, P(d.value.question), 9, nT),
				K("button", {
					type: "button",
					class: "plain",
					disabled: x.value,
					onClick: h
				}, [X(I(Kl), { size: 14 }), t[35] ||= q("新话题 ", -1)], 8, rT)
			]), K("div", iT, [(U(!0), W(Y, null, V(d.value.topics, (e) => (U(), W("button", {
				key: e.id,
				disabled: x.value,
				"aria-pressed": y.value === e.id,
				onClick: (t) => m(e.id)
			}, [q(P(e.name) + " ", 1), X(I(Vc), { size: 14 })], 8, aT))), 128)), K("small", null, P(f.value ? "选中后确认上方问题，再点提问。" : y.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : J("", !0),
			K("div", oT, [K("section", sT, [
				S.value ? (U(), W("div", cT, [K("div", lT, [
					E.value ? (U(), W("span", uT, "示例")) : J("", !0),
					K("h2", null, P(S.value), 1),
					C.value?.conversation?.parent_id && !f.value ? (U(), W("a", {
						key: 1,
						class: "tag",
						href: "#history/" + C.value.conversation.parent_id
					}, "承接上一问 · " + P(C.value.conversation.context_entity ? I(px)(C.value.conversation.context_entity) : "多项追问"), 9, dT)) : J("", !0)
				]), ne.value.length ? (U(), W("div", fT, [(U(!0), W(Y, null, V(ne.value, (e) => (U(), W("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: e.name
				}, [e.kind === "image" ? (U(), G(I(dl), {
					key: 0,
					size: 13
				})) : (U(), G(I(cl), {
					key: 1,
					size: 13
				})), q(P(e.name), 1)], 8, pT))), 128))])) : J("", !0)])) : J("", !0),
				x.value ? (U(), W("div", mT, [
					K("div", hT, [K("div", gT, [
						X(I(Lc), { size: 20 }),
						q(P(j.value), 1),
						t[36] ||= K("span", { class: "dots" }, "…", -1)
					]), K("button", {
						type: "button",
						onClick: N
					}, "停止生成")]),
					A.value.material ? (U(), W("p", _T, P(A.value.material), 1)) : J("", !0),
					A.value.answer ? (U(), W("p", vT, P(A.value.answer), 1)) : J("", !0)
				])) : w.value ? (U(), W("div", yT, [
					t[37] ||= K("h3", null, "查询未完成", -1),
					K("p", null, P(w.value), 1),
					d.value ? J("", !0) : (U(), W("p", bT, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					K("button", { onClick: ee }, "重新查询")
				])) : J("", !0),
				f.value ? (U(), W("div", xT, [...t[38] ||= [K("h3", null, "需要补充", -1), K("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : J("", !0),
				C.value && D.value && !f.value ? (U(), W("div", {
					key: 4,
					innerHTML: I(YC)(C.value)
				}, null, 8, ST)) : J("", !0),
				(U(!0), W(Y, null, V(le.value, ({ a: e, title: n, parts: r, keywords: i }) => (U(), W("article", {
					class: "panel answer-card",
					key: n
				}, [
					K("div", CT, [K("div", wT, [
						K("span", TT, [X(I(Rl), { size: 18 })]),
						K("h2", null, P(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (U(), W("span", {
							key: 0,
							class: o(["verdict", e.status])
						}, [e.status === "answered" ? (U(), G(I(Yc), {
							key: 0,
							size: 15
						})) : J("", !0), q(P(I(Ex)[e.status] || e.status), 1)], 2)) : J("", !0)
					]), X($x, { text: "复制回答" }, {
						default: L(() => [K("button", {
							class: "plain",
							"aria-label": "复制回答",
							onClick: (t) => De([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
						}, [X(I(nl), { size: 17 })], 8, ET)]),
						_: 2
					}, 1024)]),
					e.lead && e.lead.text !== e.answer ? (U(), W("section", DT, [
						t[39] ||= K("h3", null, "Lingshu · 要点摘录", -1),
						K("p", OT, P(e.lead.text), 1),
						(U(!0), W(Y, null, V(e.lead.citations, (t) => (U(), W("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + P(e.citations.findIndex((e) => e.id === t) + 1), 9, kT))), 128))
					])) : J("", !0),
					e.material_answer ? (U(), W("section", AT, [
						t[40] ||= K("h3", null, "附件解读 · Lingshu-32B", -1),
						K("p", jT, P(e.material_answer), 1),
						t[41] ||= K("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : J("", !0),
					e.trace.lingshu?.material === "fallback" ? (U(), W("p", MT, " 附件解读未完成，可查看下方原始附件。 ")) : J("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (U(), W("p", NT, " 云端生成未完成或未通过出处核验，已使用本地资料摘要。 ")) : J("", !0),
					(U(!0), W(Y, null, V(r, (t, n) => (U(), W("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (U(), W("h3", PT, P(n + 1) + ". " + P(t.question), 1)) : J("", !0),
						t.trace.decision?.mode ? (U(), W("small", FT, P(I(qC)(t.trace)), 1)) : J("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (U(), W("p", IT, P(t.answer), 1)) : (U(), W("p", LT, "知识库未检索到直接依据。")),
						t.claims.length ? (U(), W("div", RT, [t.trace.paths?.length && t.trace.entities.length ? (U(), W("a", {
							key: 0,
							class: "proof-link",
							href: he(t.trace)
						}, "查看证据路径 →", 8, zT)) : J("", !0), (U(!0), W(Y, null, V(me(t, e), (e) => (U(), W("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							K("b", null, P(e.n), 1),
							q(P(I(Lx)(e)) + " · 第 " + P(e.id.split(".").pop()) + " 段 ", 1),
							X(I(Vc), { size: 14 })
						], 8, BT))), 128))])) : J("", !0)
					]))), 128)),
					e.status === "answered" && i.length && I(ux).textbooks?.books ? (U(), W("div", VT, [
						X(I(Wc), { size: 16 }),
						t[42] ||= q(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (U(), W("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(I(px)(i[0]))
						}, "语义查原文 ↗", 8, HT)) : J("", !0),
						(U(!0), W(Y, null, V(i, (e) => (U(), W("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(I(px)(e))
						}, P(I(px)(e)) + " ↗", 9, UT))), 128))
					])) : J("", !0),
					K("details", WT, [K("summary", null, [
						t[43] ||= K("span", { class: "trace-title" }, "检索过程", -1),
						K("span", null, P(e.trace.selected?.toUpperCase() || "分流") + "　·　" + P(e.trace.elapsed_ms) + " ms", 1),
						X(I(Zc), { size: 16 })
					]), (U(!0), W(Y, null, V(r, (e, t) => (U(), W("div", {
						key: t,
						class: "trace-inner"
					}, [
						K("b", null, P(t + 1) + "　" + P(e.trace.selected?.toUpperCase() || "未检索") + "　" + P(e.trace.generator) + "　" + P(e.trace.entities.map(I(px)).join("、")), 1),
						K("div", { innerHTML: I(JC)(e.trace) }, null, 8, GT),
						e.trace.candidates ? (U(), W("p", KT, " 召回 " + P(e.trace.candidates.retrieved) + " 段，候选 " + P(e.trace.candidates.eligible) + " 段。 ", 1)) : J("", !0),
						K("p", qT, P(e.trace.fallback ? "图服务不可用，已回退。" : "") + P(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + P(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						K("div", { innerHTML: I(KC)(e.trace) }, null, 8, JT),
						(U(!0), W(Y, null, V(e.trace.paths, (e, t) => (U(), W("div", {
							class: "edge",
							key: t
						}, [
							K("a", { href: "#wiki/" + e.from }, P(I(px)(e.from)), 9, YT),
							q(" → " + P(e.predicate) + " → ", 1),
							K("a", { href: "#wiki/" + e.to }, P(I(px)(e.to)), 9, XT),
							K("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, ZT)
						]))), 128))
					]))), 128))])
				]))), 128)),
				C.value && ue.value.length ? (U(), W("section", QT, [
					K("div", $T, [K("h3", null, [X(I(Cl), { size: 19 }), t[44] ||= q("附件参考", -1)]), K("small", eE, P(ue.value.length) + " 条", 1)]),
					t[45] ||= K("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					de.value.length ? (U(), W("div", tE, [(U(!0), W(Y, null, V(de.value, (e) => (U(), W("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [K("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, rE), K("span", null, P(e.name), 1)], 8, nE))), 128))])) : J("", !0),
					fe.value.length ? (U(), W("div", iE, [(U(!0), W(Y, null, V(fe.value, (e) => (U(), W("article", {
						class: "attachment-text",
						key: e.id
					}, [K("div", aE, [K("a", {
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [X(I(cl), { size: 15 }), q(P(e.name), 1)], 8, oE), K("small", sE, P(e.match === "preview" ? "正文预览" : e.section), 1)]), K("p", null, P(e.text), 1)]))), 128))])) : J("", !0),
					pe.value.length ? (U(), W("div", cE, [(U(!0), W(Y, null, V(pe.value, (e) => (U(), W("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: e.name,
						target: "_blank",
						rel: "noreferrer"
					}, [X(I(cl), { size: 15 }), q(P(e.name), 1)], 8, lE))), 128))])) : J("", !0)
				])) : C.value && ne.value.length ? (U(), W("section", uE, [K("h3", null, [X(I(Cl), { size: 19 }), t[46] ||= q("附件参考", -1)]), t[47] ||= K("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : J("", !0),
				K("section", dE, [t[48] ||= K("h3", null, "术语速查", -1), K("div", fE, [(U(!0), W(Y, null, V([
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
				].filter((e) => I(fx).has(e)), (e) => (U(), W("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, P(I(px)(e)), 9, pE))), 128))])])
			]), K("aside", mE, [K("section", hE, [K("div", gE, [K("h3", null, [X(I(ml), { size: 19 }), t[49] ||= q("推荐问题", -1)]), K("button", {
				class: "plain swap",
				onClick: t[13] ||= (e) => O.value = 1 - O.value
			}, [X(I(Al), { size: 14 }), t[50] ||= q("换一换", -1)])]), X(Hs, {
				name: "page",
				mode: "out-in"
			}, {
				default: L(() => [(U(), W("div", { key: O.value }, [(U(!0), W(Y, null, V(ce.value, (e) => (U(), W("button", {
					class: "example",
					disabled: x.value || ae.value,
					key: e,
					"data-ask": e,
					onClick: (t) => Te(e)
				}, [q(P(s[e]), 1), X(I(Vc), { size: 16 })], 8, _E))), 128))]))]),
				_: 1
			})]), K("a", vE, [
				K("div", yE, [t[51] ||= K("small", null, "PTB-XL　/　00009", -1), X(I(Vc), { size: 20 })]),
				t[52] ||= K("h3", null, "从一段心电波形开始", -1),
				T.value ? (U(), G(dw, {
					key: 0,
					wave: T.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : J("", !0),
				t[53] ||= K("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-1c04bff9"]]);
// src/Wiki.vue
Q();
var wE = { class: "heading" }, TE = { key: 0 }, EE = { class: "grid reverse" }, DE = { class: "panel directory" }, OE = { class: "search-field" }, kE = {
	class: "list",
	id: "terms"
}, AE = ["data-wiki", "onClick"], jE = { key: 0 }, ME = {
	id: "entry",
	class: "stack"
}, NE = {
	key: 0,
	class: "panel"
}, PE = { class: "panel" }, FE = { class: "spread" }, IE = { class: "tag" }, LE = ["href"], RE = {
	key: 0,
	class: "tag warn"
}, zE = { class: "muted" }, BE = ["data-ref"], VE = ["data-ref"], HE = { class: "panel" }, UE = { class: "spread" }, WE = { class: "tag" }, GE = ["href"], KE = {
	key: 0,
	class: "network"
}, qE = ["href"], JE = { class: "predicate" }, YE = ["data-ref"], XE = ["href"], ZE = {
	key: 1,
	class: "muted"
}, QE = { class: "row line" }, $E = ["href"], eD = {
	key: 2,
	class: "loading"
}, tD = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ Ct(null), a = /* @__PURE__ */ Ct([]), s = /* @__PURE__ */ F("本地发布记录"), c = /* @__PURE__ */ F(""), l = Z(() => [...new Set(dx.value.map((e) => e.kind))]), u = Z(() => {
			let e = Ix(r.value);
			return dx.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => Ix(t).includes(e))));
		}), d = Z(() => new Set(i.value.definitions.map((e) => e.citation))), f = Z(() => [...i.value.sections].sort((e, t) => Number(d.value.has(t.citation)) - Number(d.value.has(e.citation))));
		async function p() {
			c.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await Px(e), n = t.relations;
				if (ux.value.neo4j === "ready") try {
					let r = await Px("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, s.value = "Neo4j") : (t = await Px(e), n = t.relations);
				} catch (r) {
					[409, 404].includes(r.status) && (t = await Px(e), n = t.relations);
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
		return Ia(p), (e, h) => (U(), W("div", null, [K("div", wE, [h[2] ||= K("h1", null, "术语百科", -1), I(ux).inventory ? (U(), W("p", TE, P(I(dx).length.toLocaleString()) + " 个术语 · " + P(I(ux).published_sources.toLocaleString()) + " 条来源记录 · " + P(I(ux).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : J("", !0)]), K("div", EE, [K("aside", DE, [
			K("label", OE, [X(I(Ml), { size: 17 }), R(K("input", {
				id: "filter",
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[fc, r.value]])]),
			R(K("select", {
				id: "term-kind",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [h[3] ||= K("option", { value: "" }, "全部类别", -1), (U(!0), W(Y, null, V(l.value, (e) => (U(), W("option", { key: e }, P(e), 1))), 128))], 512), [[hc, n.value]]),
			K("div", kE, [(U(!0), W(Y, null, V(u.value, (e) => (U(), W("button", {
				class: o({ sel: e.id === I(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => m(e.id)
			}, [q(P(e.name) + " ", 1), K("small", null, P(e.id), 1)], 10, AE))), 128)), u.value.length ? J("", !0) : (U(), W("p", jE, "暂无匹配条目"))])
		]), K("div", ME, [c.value ? (U(), W("section", NE, [q(P(c.value) + " ", 1), K("button", { onClick: p }, "重试")])) : i.value ? (U(), W(Y, { key: 1 }, [K("section", PE, [
			K("div", FE, [K("h2", null, [q(P(i.value.name) + " ", 1), K("span", IE, P(i.value.kind), 1)]), K("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [h[4] ||= q("围绕此术语提问 ", -1), X(I(zc), { size: 16 })], 8, LE)]),
			i.value.kind === "HPO 关联索引" ? (U(), W("p", RE, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : J("", !0),
			K("p", zE, "名称与别名　" + P(i.value.aliases.join(" / ")), 1),
			(U(!0), W(Y, null, V(f.value, (e) => (U(), W("div", {
				class: "line",
				key: e.citation
			}, [
				K("small", null, P(d.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				K("p", null, P(e.text), 1),
				K("button", {
					class: "ref",
					"data-ref": e.citation
				}, P(I(Lx)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, BE)
			]))), 128)),
			(U(!0), W(Y, null, V(i.value.misconceptions, (e) => (U(), W("blockquote", { key: e.citation }, [q(" 易混点　" + P(e.text) + " ", 1), K("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, VE)]))), 128))
		]), K("section", HE, [
			K("div", UE, [
				K("h2", null, [X(I(Gl), { size: 21 }), h[5] ||= q("关系图谱", -1)]),
				K("span", WE, P(s.value), 1),
				K("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, GE)
			]),
			a.value.length ? (U(), W("div", KE, [(U(!0), W(Y, null, V(a.value, (e, n) => (U(), W("div", {
				class: "connection",
				key: n
			}, [
				K("a", {
					class: o(["concept", { selected: e.from === I(t) }]),
					href: "#wiki/" + e.from
				}, [K("small", null, P(I(fx).get(e.from)?.kind), 1), K("b", null, P(I(px)(e.from)), 1)], 10, qE),
				K("div", JE, [
					K("span", null, P(e.relation), 1),
					h[6] ||= K("div", { class: "arrow" }, null, -1),
					K("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, YE)
				]),
				K("a", {
					class: o(["concept", { selected: e.to === I(t) }]),
					href: "#wiki/" + e.to
				}, [K("small", null, P(I(fx).get(e.to)?.kind), 1), K("b", null, P(I(px)(e.to)), 1)], 10, XE)
			]))), 128))])) : (U(), W("p", ZE, "暂无已发布的关系。")),
			K("div", QE, [h[7] ||= q(" 同段出现 ", -1), (U(!0), W(Y, null, V(i.value.related, (e) => (U(), W("a", {
				key: e,
				href: "#wiki/" + e
			}, P(I(px)(e)), 9, $E))), 128))])
		])], 64)) : (U(), W("p", eD, "正在查找术语…"))])])]));
	}
};
// src/BookSelect.vue
Q();
var nD = {
	__name: "BookSelect",
	props: /*@__PURE__*/ Rr({
		id: String,
		label: String,
		all: String,
		options: Object,
		disabled: Boolean
	}, {
		modelValue: {
			type: String,
			required: !0
		},
		modelModifiers: {}
	}),
	emits: ["update:modelValue"],
	setup(e) {
		let t = ei(e, "modelValue");
		return (n, r) => (U(), W("label", null, [q(P(e.label) + " ", 1), X(I(Nv), {
			"model-value": t.value ? "key:" + t.value : "all",
			disabled: e.disabled,
			"onUpdate:modelValue": r[0] ||= (e) => t.value = e === "all" ? "" : e.slice(4)
		}, {
			default: L(() => [X(I($v), {
				id: e.id,
				"aria-label": e.label,
				class: "book-trigger"
			}, {
				default: L(() => [X(I(ey), { placeholder: e.all }, null, 8, ["placeholder"]), X(I(Kv), { "as-child": "" }, {
					default: L(() => [X(I(Zc), { size: 16 })]),
					_: 1
				})]),
				_: 1
			}, 8, ["id", "aria-label"]), X(I(Qv), null, {
				default: L(() => [X(I(Gv), {
					class: "book-menu",
					position: "popper",
					"side-offset": 5,
					"collision-padding": 10
				}, {
					default: L(() => [X(I(ty), null, {
						default: L(() => [X(I(Yv), {
							value: "all",
							class: "book-option"
						}, {
							default: L(() => [X(I(Zv), null, {
								default: L(() => [q(P(e.all), 1)]),
								_: 1
							}), X(I(Xv), null, {
								default: L(() => [X(I(Xc), { size: 16 })]),
								_: 1
							})]),
							_: 1
						}), (U(!0), W(Y, null, V(e.options, (e, t) => (U(), G(I(Yv), {
							key: t,
							value: "key:" + t,
							class: "book-option"
						}, {
							default: L(() => [X(I(Zv), null, {
								default: L(() => [H(n.$slots, "default", { item: e })]),
								_: 2
							}, 1024), X(I(Xv), null, {
								default: L(() => [X(I(Xc), { size: 16 })]),
								_: 1
							})]),
							_: 2
						}, 1032, ["value"]))), 128))]),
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
// src/Books.vue
Q();
var rD = { class: "books-page stack" }, iD = { class: "heading" }, aD = { key: 0 }, oD = { class: "picker" }, sD = { class: "primary" }, cD = { class: "row semantic-options" }, lD = { key: 0 }, uD = { key: 1 }, dD = {
	class: "row",
	id: "examples"
}, fD = ["onClick"], pD = {
	key: 0,
	role: "alert"
}, mD = { class: "spread" }, hD = { id: "total" }, gD = {
	key: 0,
	class: "muted"
}, _D = {
	key: 1,
	class: "muted"
}, vD = {
	class: "stack",
	id: "blocks"
}, yD = { class: "spread" }, bD = { class: "tag" }, xD = { key: 0 }, SD = { lang: "en" }, CD = { class: "spread line" }, wD = { class: "row" }, TD = ["href"], ED = ["href"], DD = ["href"], OD = { key: 0 }, kD = {
	key: 2,
	class: "row pager"
}, AD = ["disabled"], jD = ["disabled"], MD = {
	key: 2,
	id: "catalog"
}, ND = ["href"], PD = { class: "cover" }, FD = { class: "muted" }, ID = { class: "spread" }, LD = ["href"], RD = ["href"], zD = /*#__PURE__*/ Vx({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ F(t.get("book") || ""), r = /* @__PURE__ */ F(t.get("chapter") || ""), a = /* @__PURE__ */ F(t.get("q") || ""), o = /* @__PURE__ */ F(t.get("semantic") === "true"), s = Number(t.get("offset") || 0), c = /* @__PURE__ */ Ct({}), l = /* @__PURE__ */ Ct(), u = /* @__PURE__ */ Ct(), d = /* @__PURE__ */ F(""), f = Z(() => c.value[n.value]?.chapters || {}), p = [
			ul,
			zl,
			Gc,
			Lc,
			qc,
			Fl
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
		Ia(async () => {
			try {
				let e = await Px("/api/textbooks");
				if (l.value = e, c.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !c.value[n.value] || r.value && !f.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || a.value) && (t.set("limit", 8), u.value = await Px("/api/textbooks/search?" + t));
			} catch (e) {
				d.value = e.message;
			}
		});
		function _(e) {
			a.value = e, h();
		}
		return (e, t) => (U(), W("div", rD, [
			K("div", iD, [t[6] ||= K("h1", null, "开放教材库", -1), l.value ? (U(), W("p", aD, P(Object.keys(c.value).length) + " 本教材 · " + P(l.value.chapters) + " 章 · " + P(l.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : J("", !0)]),
			K("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: yc(h, ["prevent"])
			}, [
				K("div", oD, [
					X(nD, {
						id: "book",
						label: "教材",
						all: "全部教材",
						options: c.value,
						"model-value": n.value,
						"onUpdate:modelValue": t[0] ||= (e) => {
							n.value = e, r.value = "";
						}
					}, {
						default: L(({ item: e }) => [q(P(e.name), 1)]),
						_: 1
					}, 8, ["options", "model-value"]),
					X(nD, {
						id: "chapter",
						label: "章节",
						all: "全部章节",
						options: f.value,
						modelValue: r.value,
						"onUpdate:modelValue": t[1] ||= (e) => r.value = e,
						disabled: !n.value
					}, {
						default: L(({ item: e }) => [q("第 " + P(e.number) + " 章 · " + P(e.name), 1)]),
						_: 1
					}, 8, [
						"options",
						"modelValue",
						"disabled"
					]),
					K("label", null, [t[7] ||= q("正文检索", -1), R(K("input", {
						"onUpdate:modelValue": t[2] ||= (e) => a.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[fc, a.value]])]),
					K("button", sD, [X(I(Ml), { size: 16 }), t[8] ||= q("检索", -1)])
				]),
				K("div", cD, [
					K("label", null, [R(K("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[3] ||= (e) => o.value = e
					}, null, 512), [[pc, o.value]]), t[9] ||= q(" WeMM 语义检索", -1)]),
					l.value?.vectors ? (U(), W("small", lD, "已索引 " + P(l.value.vectors.indexed.toLocaleString()) + " / " + P(l.value.count.toLocaleString()) + " 段", 1)) : J("", !0),
					o.value ? (U(), W("small", uD, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : J("", !0)
				]),
				K("div", dD, [t[10] ||= K("small", null, "常用主题", -1), (U(), W(Y, null, V([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => K("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => _(e)
				}, P(e), 9, fD)), 64))])
			], 32),
			d.value ? (U(), W("p", pD, [q(P(d.value) + " ", 1), t[11] ||= K("a", { href: "/ui/books.html" }, "回到目录", -1)])) : u.value ? (U(), W(Y, { key: 1 }, [
				K("div", mD, [K("h2", hD, P(u.value.total ? (u.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + u.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[12] ||= K("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				u.value.vectors && !u.value.vectors.candidates ? (U(), W("p", gD, " 未取得可用的语义候选，已按关键词搜索。 ")) : J("", !0),
				u.value.vectors?.status === "partial" ? (U(), W("p", _D, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : J("", !0),
				K("div", vD, [(U(!0), W(Y, null, V(u.value.items, (e) => (U(), W("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					K("div", yD, [K("h3", null, P(c.value[e.book].name) + " · 第 " + P(c.value[e.book].chapters[e.chapter].number) + " 章 " + P(c.value[e.book].chapters[e.chapter].name), 1), K("span", bD, "本地段号 " + P(e.seq), 1)]),
					K("small", null, P(e.part) + "　" + P(e.heading), 1),
					e.summary ? (U(), W("blockquote", xD, "中文摘要　" + P(e.summary), 1)) : J("", !0),
					K("p", SD, P(e.body), 1),
					K("div", CD, [K("small", null, P(c.value[e.book].title) + " · Open RN · " + P(c.value[e.book].year) + " · CC BY 4.0", 1), K("div", wD, [
						K("a", { href: m({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, TD),
						K("a", { href: m({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, ED),
						K("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, DD)
					])])
				]))), 128)), u.value.items.length ? J("", !0) : (U(), W("p", OD, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				u.value.total > 8 || I(s) ? (U(), W("div", kD, [
					K("button", {
						id: "prev",
						disabled: I(s) < 8,
						onClick: t[4] ||= (e) => g(-8)
					}, [X(I(Qc), { size: 17 }), t[13] ||= q("上一页", -1)], 8, AD),
					q(P(1 + Math.floor(I(s) / 8)) + " / " + P(Math.ceil(u.value.total / 8)), 1),
					K("button", {
						id: "next",
						disabled: I(s) + 8 >= u.value.total,
						onClick: t[5] ||= (e) => g(8)
					}, [t[14] ||= q(" 下一页", -1), X(I($c), { size: 17 })], 8, jD)
				])) : J("", !0)
			], 64)) : l.value ? (U(), W("div", MD, [(U(!0), W(Y, null, V(Object.entries(c.value), ([e, t], n) => (U(), W("a", {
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
			}, [K("div", PD, [(U(), G(kr(p[n]), {
				size: 42,
				"stroke-width": 1.35
			})), K("span", null, "OPEN RN　/　0" + P(n + 1), 1)]), K("div", null, [
				K("small", null, P(t.year) + " · " + P(t.edition) + " edition", 1),
				K("h2", null, P(t.name), 1),
				K("div", FD, P(t.title), 1),
				K("div", ID, [q(P(Object.keys(t.chapters).length) + " 章 · " + P(t.count.toLocaleString()) + " 段 ", 1), X(I(zc), { size: 17 })])
			])], 12, ND))), 128))])) : J("", !0),
			t[17] ||= K("div", { class: "spread" }, [K("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), K("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			X(I(Sp), { class: "panel" }, {
				default: L(() => [X(I(wp), { class: "source-toggle" }, {
					default: L(() => [t[15] ||= q(" 来源、授权与加工说明 ", -1), X(I(Zc), { size: 17 })]),
					_: 1
				}), X(I(Cp), null, {
					default: L(() => [t[16] ||= K("p", null, [
						q(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
						K("a", {
							href: "https://creativecommons.org/licenses/by/4.0/",
							target: "_blank",
							rel: "noreferrer"
						}, "CC BY 4.0"),
						q("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
					], -1), (U(!0), W(Y, null, V(c.value, (e) => (U(), W("p", { key: e.url }, [
						K("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, P(e.title), 9, LD),
						q(" · " + P(e.year) + " · " + P(e.editors.join(" & ")) + " (eds.) · ", 1),
						K("a", {
							href: e.archive,
							target: "_blank",
							rel: "noreferrer"
						}, "原始档案", 8, RD)
					]))), 128))]),
					_: 1
				})]),
				_: 1
			})
		]));
	}
}, [["__scopeId", "data-v-bb1efc32"]]);
// src/Ecg.vue
Q();
var BD = {
	key: 0,
	class: "panel"
}, VD = {
	key: 1,
	class: "grid ecg-view"
}, HD = { class: "panel" }, UD = { class: "spread" }, WD = { class: "row" }, GD = ["disabled"], KD = ["value"], qD = {
	key: 0,
	value: "file",
	disabled: ""
}, JD = ["value"], YD = {
	id: "waveSource",
	class: "muted"
}, XD = {
	class: "wave",
	id: "plot"
}, ZD = { class: "spread line" }, QD = ["href"], $D = { class: "panel" }, eO = { id: "prediction" }, tO = { class: "muted" }, nO = { class: "spread" }, rO = { class: "meter" }, iO = { class: "spread" }, aO = ["href"], oO = { key: 1 }, sO = { key: 0 }, cO = {
	key: 1,
	class: "line"
}, lO = { class: "panel" }, uO = { class: "row" }, dO = ["disabled"], fO = {
	id: "importStatus",
	role: "status"
}, pO = {
	key: 2,
	class: "loading"
}, mO = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ F("0,1,2"), r = /* @__PURE__ */ F(t), a = /* @__PURE__ */ F([]), o = /* @__PURE__ */ F({}), s = /* @__PURE__ */ Ct(), c = /* @__PURE__ */ Ct(), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(null), h = [];
		function g() {
			h.forEach((e) => e()), h = m.value ? [...m.value.querySelectorAll(".panel")].map((e) => zC(e, 2.4)) : [];
		}
		let _ = Z(() => n.value === "all" ? c.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function v() {
			f.value = "";
			try {
				[a.value, o.value, s.value] = await Promise.all([
					Px("/api/samples"),
					Px("/api/ecg/model"),
					Px("/api/samples/" + encodeURIComponent(t))
				]), c.value = s.value, await Ln(), g();
			} catch (e) {
				f.value = e.message;
			}
		}
		function y() {
			r.value === t ? (c.value = s.value, d.value = "", n.value = "0,1,2", AS(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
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
					let e = JSON.parse(await t.text()), i = await Px("/api/ecg/analyze", e);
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
		return Ia(v), Ba(() => h.forEach((e) => e())), (e, h) => (U(), W("div", null, [h[16] ||= K("div", { class: "heading" }, [K("h1", null, "十二导联心电样例"), K("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), f.value ? (U(), W("section", BD, [q(P(f.value) + " ", 1), K("button", { onClick: v }, "重试")])) : c.value ? (U(), W("div", VD, [K("section", HD, [
			K("div", UD, [K("div", WD, [R(K("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: u.value,
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				onChange: y
			}, [(U(!0), W(Y, null, V(a.value, (e) => (U(), W("option", {
				value: e.id,
				key: e.id
			}, P(e.id.toUpperCase()), 9, KD))), 128)), r.value === "file" ? (U(), W("option", qD, "已导入教学波形")) : J("", !0)], 40, GD), [[hc, r.value]]), R(K("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e
			}, [
				h[4] ||= K("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				h[5] ||= K("option", { value: "3,4,5" }, "加压导联", -1),
				h[6] ||= K("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				h[7] ||= K("option", { value: "all" }, "全部 12 导联", -1),
				(U(!0), W(Y, null, V(c.value.wave.leads, (e, t) => (U(), W("option", {
					key: t,
					value: String(t)
				}, P(e), 9, JD))), 128))
			], 512), [[hc, n.value]])]), K("button", {
				class: "btn",
				onClick: h[2] ||= (e) => p.value = !p.value
			}, [(U(), G(kr(p.value ? I(wl) : I(Tl)), { size: 15 })), q(P(p.value ? "停止扫描" : "扫描波形"), 1)])]),
			K("p", YD, P(r.value === "file" ? "当前显示导入文件 " + c.value.filename : "当前显示公开样例 " + I(t).toUpperCase()), 1),
			K("div", XD, [(U(), G(dw, {
				key: n.value + r.value,
				wave: c.value.wave,
				indices: _.value,
				playing: p.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			K("div", ZD, [h[8] ||= K("small", null, "10 秒　/　100 Hz　/　mV", -1), R(K("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: s.value.source
			}, "PTB-XL 1.0.3 ↗", 8, QD), [[Js, r.value !== "file"]])])
		]), K("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: m
		}, [K("section", $D, [K("h2", null, [X(I(jl), { size: 20 }), h[9] ||= q("模型候选标签", -1)]), K("div", eO, [
			K("p", tO, P(c.value.inference.model_version || o.value.status) + " · 分数非诊断概率", 1),
			(U(!0), W(Y, null, V(c.value.inference.candidates, (e) => (U(), W("div", {
				class: "line",
				key: e.entity
			}, [
				K("div", nO, [K("b", null, P(e.label) + "　" + P(I(px)(e.entity)), 1), K("strong", null, P(e.score.toFixed(3)), 1)]),
				K("div", rO, [K("i", { style: i({ width: e.score * 100 + "%" }) }, null, 4)]),
				K("div", iO, [K("small", null, "阈值 " + P(e.threshold.toFixed(3)), 1), e.wiki_url ? (U(), W("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, aO)) : (U(), W("span", oO, "暂无词条"))])
			]))), 128)),
			c.value.inference.candidates.length ? J("", !0) : (U(), W("p", sO, P(c.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			c.value.dataset_annotations ? (U(), W("details", cO, [h[10] ||= K("summary", null, "数据集原始标注", -1), K("pre", null, P(JSON.stringify(c.value.dataset_annotations, null, 2)), 1)])) : J("", !0)
		])]), K("section", lO, [
			h[13] ||= K("h3", null, "导入教学波形", -1),
			h[14] ||= K("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			K("div", uO, [K("button", {
				id: "save",
				onClick: b
			}, [X(I(il), { size: 15 }), h[11] ||= q("导出示例", -1)]), K("button", {
				class: "primary",
				id: "open",
				onClick: h[3] ||= (e) => l.value.click(),
				disabled: u.value
			}, [X(I(Ul), { size: 15 }), h[12] ||= q("导入分析 ", -1)], 8, dO)]),
			K("input", {
				ref_key: "file",
				ref: l,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: x
			}, null, 544),
			K("p", fO, P(d.value), 1)
		])], 512)])) : (U(), W("div", pO, [X(I(Lc)), h[15] ||= q("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function hO() {
	let e = (e) => document.getElementById(e), t = lx(), n = t.channel(), r = {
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
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = VC(a?.url);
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
			let e = await ox(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw $b(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = rx(e.headers.get("Retry-After"));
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
			t.current() && !$b(e) && g(e);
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
Q();
var gO = { class: "stack evaluate" }, _O = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return Ia(() => {
			t = hO();
		}), Ba(() => t?.()), (e, t) => (U(), W("div", gO, [...t[0] ||= [K("div", { class: "spread" }, [K("div", null, [
			K("h1", null, "多跳问题完整回答率"),
			K("p", {
				id: "meta",
				class: "muted",
				role: "status"
			}, "读取本地评测记录…"),
			K("button", {
				type: "button",
				id: "retry",
				hidden: ""
			}, "重试读取")
		]), K("div", { class: "row" }, [
			K("a", {
				class: "btn",
				href: "/ui/book-study.html"
			}, "教材题验收 ↗"),
			K("select", {
				id: "dataset",
				"aria-label": "内置题集"
			}, [
				K("option", { value: "bridge" }, "新题 · 关系与终点补查"),
				K("option", { value: "bridge-terminal" }, "新题 · 仅补终点"),
				K("option", { value: "bridge-replay" }, "同题复测 · 问法修复后"),
				K("option", { value: "bridge-regression" }, "旧题 · 修复后回归"),
				K("option", { value: "mixed" }, "跨来源 · 48 题"),
				K("option", { value: "mixed-lookup" }, "跨来源 · 终点补查"),
				K("option", { value: "hpo" }, "独立首测 · HPO 60 题"),
				K("option", { value: "hpo-lookup" }, "补查复测 · 同一批 60 题"),
				K("option", { value: "hpo-confirm" }, "第二批首测 · 52 题"),
				K("option", { value: "hpo-repaired" }, "拆问修复复测 · 52 题"),
				K("option", { value: "passages" }, "原心电库 · 36 题")
			]),
			K("button", {
				type: "button",
				id: "import"
			}, "打开本地报告"),
			K("input", {
				type: "file",
				hidden: "",
				id: "file",
				accept: ".json"
			}),
			K("a", {
				id: "download",
				href: "/api/evaluation/bridge",
				download: "bridge.json"
			}, "下载内置报告 ↓")
		])], -1), Fi("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
};
// src/Network.vue
Q();
var vO = { class: "network-view" }, yO = {
	key: 0,
	class: "panel atlas"
}, bO = { class: "spread atlas-tools" }, xO = ["value"], SO = ["value"], CO = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, wO = {
	key: 0,
	class: "panel"
}, TO = {
	key: 1,
	id: "exploreArea"
}, EO = { class: "atlas-grid" }, DO = { class: "map-wrap" }, OO = { class: "map-key" }, kO = { key: 0 }, AO = { class: "spread" }, jO = { class: "tag" }, MO = { class: "row map-nav" }, NO = ["href"], PO = ["href"], FO = ["href"], IO = { key: 0 }, LO = ["data-index"], RO = ["data-select", "onClick"], zO = ["data-select", "onClick"], BO = ["data-ref"], VO = {
	key: 1,
	class: "muted"
}, HO = { class: "map-note" }, UO = { key: 1 }, WO = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || (fx.value.has("QT") ? "QT" : dx.value[0]?.id), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ F(2), i = /* @__PURE__ */ Ct(null), a = /* @__PURE__ */ Ct(null), s = /* @__PURE__ */ F(""), c = /* @__PURE__ */ F(), l = /* @__PURE__ */ F(), u = Z(() => i.value?.source === "sqlite"), d = 0, f = null;
		function p(e) {
			location.hash = "network/" + e.target.value;
		}
		function m(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(UC(e)) - [...n].indexOf(UC(t)));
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
				let r = await Px("/api/explore/" + encodeURIComponent(t) + "?depth=" + e);
				if (o !== d) return;
				i.value = r, await Ln(), o === d && c.value && (GC(c.value, r, n, m), f?.(), f = l.value ? zC(l.value, 2.2) : null);
			} catch (e) {
				d === o && (s.value = e.message);
			}
		}
		return Ia(() => {
			t && h(n.size > 2 ? 3 : 2);
		}), Ba(() => {
			d++, f?.();
		}), (e, d) => (U(), W("div", vO, [d[7] ||= K("div", { class: "heading" }, [K("h1", null, "心电知识图谱"), K("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1), I(t) ? (U(), W("section", yO, [K("div", bO, [
			K("label", null, [d[2] ||= q("中心术语 ", -1), K("select", {
				id: "origin",
				value: I(t),
				onChange: p
			}, [(U(!0), W(Y, null, V(I(dx), (e) => (U(), W("option", {
				key: e.id,
				value: e.id
			}, P(e.name) + " · " + P(e.id), 9, SO))), 128))], 40, xO)]),
			X(I(hy), {
				class: "levels",
				"aria-label": "展开层数",
				type: "single",
				orientation: "horizontal",
				"model-value": r.value,
				"onUpdate:modelValue": d[0] ||= (e) => h(e ?? r.value)
			}, {
				default: L(() => [(U(), W(Y, null, V([
					1,
					2,
					3
				], (e) => X(I(_y), {
					key: e,
					value: e,
					"data-depth": e
				}, {
					default: L(() => [q(P(e) + " 层 ", 1)]),
					_: 2
				}, 1032, ["value", "data-depth"])), 64))]),
				_: 1
			}, 8, ["model-value"]),
			K("span", CO, P(i.value ? (u.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : s.value ? "读取失败" : "正在查询…"), 1)
		]), s.value ? (U(), W("p", wO, [q(P(s.value) + " ", 1), K("button", {
			id: "reloadMap",
			onClick: d[1] ||= (e) => h(r.value)
		}, "重试")])) : i.value ? (U(), W("div", TO, [K("div", EO, [K("div", DO, [
			(U(), W("svg", {
				ref_key: "svg",
				ref: c,
				id: "atlasSVG",
				"aria-label": "术语关系图"
			}, null, 512)),
			K("div", OO, [
				d[3] ||= K("span", null, "中心", -1),
				d[4] ||= K("span", null, "直接关联", -1),
				d[5] ||= K("span", null, "间接关联", -1),
				I(n).size ? (U(), W("span", kO, "引用路径")) : J("", !0)
			]),
			d[6] ||= K("div", { class: "zoom" }, [
				K("button", {
					id: "zoomOut",
					"aria-label": "缩小"
				}, "−"),
				K("button", { id: "fitMap" }, "复位"),
				K("button", {
					id: "zoomIn",
					"aria-label": "放大"
				}, "＋")
			], -1)
		]), K("aside", {
			id: "inspector",
			ref_key: "pane",
			ref: l,
			"aria-live": "polite"
		}, [a.value ? (U(), W(Y, { key: 0 }, [
			K("div", AO, [K("h2", null, P(a.value.n.name), 1), K("span", jO, P(a.value.n.kind), 1)]),
			K("div", MO, [
				K("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, NO),
				K("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, PO),
				a.value.n.id === I(t) ? J("", !0) : (U(), W("a", {
					key: 0,
					href: "#network/" + a.value.n.id
				}, "设为中心 →", 8, FO))
			]),
			(U(!0), W(Y, null, V(a.value.groups, (e) => (U(), W("section", {
				key: a.value.n.id + e.path,
				class: o({ "route-proof": e.path })
			}, [
				K("h3", null, P(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
				e.path && I(n).size !== e.list.length ? (U(), W("small", IO, "当前层数或版本未覆盖全部引用，请重新核对。")) : J("", !0),
				(U(!0), W(Y, null, V(e.list, (e) => (U(), W("div", {
					key: I(UC)(e),
					"data-index": [...I(n)].indexOf(I(UC)(e)) + 1,
					class: o(["fact", { picked: e === a.value.focus }])
				}, [K("div", null, [
					K("button", {
						class: "textbtn",
						"data-select": e.from,
						onClick: (t) => a.value.select(e.from)
					}, P(I(px)(e.from)), 9, RO),
					K("span", null, P(e.predicate) + " → ", 1),
					K("button", {
						class: "textbtn",
						"data-select": e.to,
						onClick: (t) => a.value.select(e.to)
					}, P(I(px)(e.to)), 9, zO)
				]), K("button", {
					class: "ref",
					"data-ref": e.support
				}, " 关系依据 · 第 " + P(e.support.split(".").pop()) + " 段 ↗ ", 9, BO)], 10, LO))), 128)),
				!e.path && !e.list.length ? (U(), W("p", VO, "还没有已发布的关系。")) : J("", !0)
			], 2))), 128))
		], 64)) : J("", !0)], 512)]), K("div", HO, " 拖动节点可调整布局，拖动空白处可平移。" + P(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + P(u.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : J("", !0)])) : (U(), W("p", UO, "暂无已发布的术语。"))]));
	}
}, GO = {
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
}, KO = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, qO = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, JO = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function YO(e) {
	return GO[e] || `未识别原因（${e || "unknown"}）`;
}
function XO(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function ZO(e) {
	return e === "withdrawn" || e === "superseded";
}
function QO(e) {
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
function $O(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: XO(t).map((e) => ({
			code: e,
			label: YO(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: YO(t)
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
async function ek(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await ox(() => t(e, n), {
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
async function tk(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function nk(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = $O(t);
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
Q();
var rk = ["open"], ik = { class: "form-grid" }, ak = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], ok = { id: "entityKeys" }, sk = ["value"], ck = { class: "form-grid" }, lk = ["data-key", "onUpdate:modelValue"], uk = ["onUpdate:modelValue"], dk = ["onClick"], fk = { class: "form-grid" }, pk = ["onUpdate:modelValue"], mk = ["onUpdate:modelValue"], hk = ["value"], gk = ["data-key", "onUpdate:modelValue"], _k = { class: "form-grid" }, vk = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], yk = ["onClick"], bk = ["onClick"], xk = ["onClick"], Sk = {
	class: "edit-error",
	role: "status"
}, Ck = {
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
		return (t, n) => (U(), W("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= K("summary", null, "编辑资料并另存草稿", -1),
			K("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + P(i.value ? "表单" : " JSON"), 1),
			R(K("div", {
				class: "fields",
				onInput: v
			}, [
				K("div", ik, [(U(), W(Y, null, V(c, (t, n) => K("label", { key: n }, [q(P(t), 1), R(K("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, ak), [[gc, p.value[n]]])])), 64))]),
				n[6] ||= K("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				K("datalist", ok, [(U(!0), W(Y, null, V(p.value.entities, (e, t) => (U(), W("option", {
					value: e.id,
					key: t
				}, P(e.name), 9, sk))), 128))]),
				(U(!0), W(Y, null, V(p.value.entities, (e, t) => (U(), W("fieldset", {
					class: "entity",
					key: t
				}, [
					K("legend", null, "实体 " + P(t + 1), 1),
					K("div", ck, [(U(), W(Y, null, V(l, (t, n) => K("label", { key: n }, [q(P(t), 1), R(K("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, lk), [[fc, e[n]]])])), 64)), K("label", null, [n[3] ||= q("别名（每行一个，可选）", -1), R(K("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, uk), [[fc, e.aliases]])])]),
					K("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, dk)
				]))), 128)),
				K("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(U(!0), W(Y, null, V(p.value.passages, (e, t) => (U(), W("fieldset", {
					class: "passage",
					key: t
				}, [
					K("legend", null, "证据段落 " + P(t + 1), 1),
					K("div", fk, [K("label", null, [n[4] ||= q("章节或页码", -1), R(K("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, pk), [[fc, e.section]])]), K("label", null, [n[5] ||= q("段落类型", -1), R(K("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(U(), W(Y, null, V(s, (e, t) => K("option", {
						key: t,
						value: t
					}, P(e), 9, hk)), 64))], 40, mk), [[hc, e.kind]])])]),
					(U(), W(Y, null, V(u, (t, n) => K("label", { key: n }, [q(P(t), 1), R(K("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, gk), [[fc, e[n]]])])), 64)),
					(U(!0), W(Y, null, V(e.relations, (t, n) => (U(), W("fieldset", {
						class: "relation",
						key: n
					}, [
						K("legend", null, "关系 " + P(n + 1), 1),
						K("div", _k, [(U(), W(Y, null, V(d, (e, n) => K("label", { key: n }, [q(P(e), 1), R(K("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, vk), [[fc, t[n]]])])), 64))]),
						K("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, yk)
					]))), 128)),
					K("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, bk),
					K("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, xk)
				]))), 128)),
				K("button", {
					"data-add": "passage",
					onClick: n[1] ||= (e) => _(p.value.passages, null, {
						kind: "definition",
						entities: "",
						terms: "",
						relations: []
					})
				}, " ＋ 添加段落 ")
			], 544), [[Js, !i.value]]),
			R(K("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Js, i.value], [fc, a.value]]),
			K("p", Sk, P(o.value), 1),
			K("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, rk));
	}
};
// src/BatchOutcome.vue
Q();
var wk = { class: "batch-outcome" }, Tk = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, Ek = { "data-batch-count": "created" }, Dk = { "data-batch-count": "rejected" }, Ok = { "data-batch-count": "skipped" }, kk = {
	key: 0,
	class: "muted"
}, Ak = {
	key: 1,
	class: "batch-section"
}, jk = { class: "batch-items" }, Mk = { key: 0 }, Nk = { key: 1 }, Pk = ["title"], Fk = {
	key: 2,
	class: "batch-section"
}, Ik = { class: "batch-items" }, Lk = {
	key: 0,
	class: "reason"
}, Rk = {
	key: 3,
	class: "batch-section"
}, zk = { class: "batch-items" }, Bk = { class: "reason" }, Vk = /*#__PURE__*/ Vx({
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
		let t = e, n = Z(() => $O(t.result || {}));
		return (t, r) => (U(), W("div", wk, [
			K("div", Tk, [
				K("span", null, [K("b", Ek, P(n.value.createdCount), 1), q(" " + P(e.createdLabel), 1)]),
				K("span", null, [K("b", Dk, P(n.value.rejectedCount), 1), r[0] ||= q(" 已拒绝", -1)]),
				K("span", null, [K("b", Ok, P(n.value.skippedCount), 1), r[1] ||= q(" 已跳过", -1)])
			]),
			n.value.total ? J("", !0) : (U(), W("p", kk, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (U(), W("div", Ak, [r[2] ||= K("h4", null, "已创建", -1), K("ul", jk, [(U(!0), W(Y, null, V(n.value.ids, (t) => (U(), W("li", { key: t }, [e.createdMeta[t] ? (U(), W("span", Mk, [q(P(e.createdMeta[t].source) + " ", 1), K("small", null, "v" + P(e.createdMeta[t].version), 1)])) : (U(), W("span", Nk, "修订")), K("code", {
				class: "digest",
				title: t
			}, P(t), 9, Pk)]))), 128))])])) : J("", !0),
			n.value.rejectedCount ? (U(), W("div", Fk, [r[3] ||= K("h4", null, "已拒绝", -1), K("ul", Ik, [(U(!0), W(Y, null, V(n.value.rejected, (e) => (U(), W("li", { key: e.source }, [
				K("b", null, P(e.source), 1),
				(U(!0), W(Y, null, V(e.reasons, (e) => (U(), W("span", {
					key: e.code,
					class: "reason"
				}, [q(P(e.label) + " ", 1), K("code", null, P(e.code), 1)]))), 128)),
				e.reasons.length ? J("", !0) : (U(), W("span", Lk, "未提供原因"))
			]))), 128))])])) : J("", !0),
			n.value.skippedCount ? (U(), W("div", Rk, [r[4] ||= K("h4", null, "已跳过", -1), K("ul", zk, [(U(!0), W(Y, null, V(n.value.skipped, (e) => (U(), W("li", { key: e.source }, [K("b", null, P(e.source), 1), K("span", Bk, [q(P(e.label) + " ", 1), K("code", null, P(e.reason), 1)])]))), 128))])])) : J("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]);
// src/AdminJobs.vue
Q();
var Hk = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, Uk = { class: "row job-controls" }, Wk = ["disabled"], Gk = ["disabled"], Kk = ["disabled"], qk = ["disabled"], Jk = ["disabled"], Yk = ["disabled"], Xk = ["disabled"], Zk = {
	key: 0,
	class: "warn"
}, Qk = {
	key: 1,
	role: "alert",
	class: "warn"
}, $k = {
	key: 2,
	role: "alert",
	class: "line"
}, eA = {
	key: 3,
	class: "muted"
}, tA = {
	key: 4,
	id: "jobs-loaded"
}, nA = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, rA = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, iA = ["data-job-id"], aA = { class: "spread" }, oA = { class: "row" }, sA = { class: "tag" }, cA = {
	key: 0,
	class: "warn"
}, lA = { key: 0 }, uA = {
	key: 0,
	class: "warn"
}, dA = {
	key: 2,
	class: "muted"
}, fA = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, pA = ["disabled"], mA = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, hA = {
	key: 7,
	class: "muted"
}, gA = /*#__PURE__*/ Vx({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = lx(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ F([]), f = /* @__PURE__ */ F(!1), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F(""), _ = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(!1), y = /* @__PURE__ */ F(""), b = /* @__PURE__ */ F(0), x = /* @__PURE__ */ F(""), S = /* @__PURE__ */ F(), C = /* @__PURE__ */ F({}), w = /* @__PURE__ */ F([]), T = /* @__PURE__ */ F(!1), E = (e) => e.state === "queued" || e.state === "running", D = Z(() => d.value.filter(E).length), O = Z(() => d.value.map((e) => ({
			...e,
			summary: nk(e)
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
				let { meta: e, failed: r } = await ek(t, (e, t) => Px("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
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
				let r = await ox(() => Px("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? A(2e3) : k(), ee(r);
			} catch (e) {
				if ($b(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && A(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : ax(u, e, {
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
				t.drafts = QO(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await Px("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), mx(e === "import" ? "已提交导入任务" : "已提交维护任务"), A(600);
			} catch (e) {
				if ($b(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && re(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function ae(e) {
			try {
				let t = await tk(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return Ia(() => ne(!0)), Ba(() => {
			c && clearInterval(c), k(), r.dispose();
		}), (e, t) => (U(), W("details", Hk, [
			K("summary", null, "后台任务与维护反馈 · " + P(D.value) + " 项进行中", 1),
			t[8] ||= K("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			K("div", Uk, [
				K("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: ae
				}, null, 40, Wk),
				K("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => ie("import")
				}, " 提交导入任务 ", 8, Gk),
				K("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => ie("vectors")
				}, " 构建向量 ", 8, Kk),
				K("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => ie("graph")
				}, " 同步图谱任务 ", 8, qk),
				K("button", {
					type: "button",
					onClick: M,
					disabled: m.value
				}, "刷新任务", 8, Jk),
				_.value ? (U(), W("button", {
					key: 1,
					type: "button",
					onClick: M
				}, "继续刷新")) : (U(), W("button", {
					key: 0,
					type: "button",
					onClick: j,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, Yk))
			]),
			R(K("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, Xk), [[fc, x.value]]),
			b.value ? (U(), W("p", Zk, "维护队列已满，约 " + P(b.value) + " 秒后可重试。", 1)) : J("", !0),
			y.value ? (U(), W("p", Qk, P(y.value), 1)) : J("", !0),
			h.value ? (U(), W("div", $k, [K("p", null, P(h.value), 1), K("button", {
				type: "button",
				onClick: t[4] ||= (e) => ne(!0)
			}, "重试")])) : J("", !0),
			!f.value && !h.value && p.value ? (U(), W("p", eA, "正在读取后台任务…")) : J("", !0),
			f.value ? (U(), W("div", tA, [d.value.length ? (U(), W("div", rA, [(U(!0), W(Y, null, V(O.value, (e) => (U(), W("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [K("div", aA, [K("div", oA, [K("span", sA, P(I(KO)[e.state] || e.state), 1), K("b", null, P(I(qO)[e.kind] || e.kind), 1)]), K("small", null, P(new Date(e.created).toLocaleString()) + " · " + P(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (U(), W("p", cA, [q(" 失败：" + P(I(JO)[e.error] || e.error || "未知错误"), 1), e.error ? (U(), W("code", lA, P(e.error), 1)) : J("", !0)])) : e.summary?.import ? (U(), W(Y, { key: 1 }, [e.summary.empty ? (U(), W("p", uA, P(e.summary.text), 1)) : J("", !0), X(Vk, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (U(), W("p", dA, P(e.summary.text), 1)) : J("", !0)], 8, iA))), 128))])) : (U(), W("p", nA, "暂无后台任务。"))])) : J("", !0),
			w.value.length ? (U(), W("p", fA, [q(" 有 " + P(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), K("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: te
			}, P(T.value ? "正在重试…" : "重试读取来源信息"), 9, pA)])) : J("", !0),
			g.value && f.value ? (U(), W("div", mA, [
				t[5] ||= K("b", null, "任务刷新中断：", -1),
				q(P(g.value), 1),
				t[6] ||= K("br", null, null, -1),
				t[7] ||= K("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				K("button", {
					type: "button",
					onClick: M
				}, "立即刷新")
			])) : J("", !0),
			_.value ? (U(), W("p", hA, "已暂停自动刷新，后台任务仍在运行。")) : J("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]);
// src/AdminSourceApproval.vue
Q();
var _A = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, vA = { class: "spread" }, yA = ["disabled"], bA = {
	key: 0,
	class: "muted"
}, xA = {
	key: 1,
	role: "alert",
	class: "line"
}, SA = { class: "contract-top" }, CA = {
	id: "contract-list",
	class: "list contract-list"
}, wA = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], TA = { class: "tag" }, EA = { key: 0 }, DA = {
	key: 0,
	id: "contract-active"
}, OA = { class: "spread" }, kA = { class: "muted" }, AA = { class: "tag" }, jA = { key: 0 }, MA = {
	key: 0,
	role: "alert",
	class: "warn"
}, NA = {
	key: 1,
	class: "muted"
}, PA = { key: 2 }, FA = {
	id: "contract-review-log",
	class: "review-log"
}, IA = { class: "tag" }, LA = {
	key: 3,
	class: "muted"
}, RA = { id: "contract-review" }, zA = { class: "row" }, BA = ["disabled"], VA = ["disabled"], HA = {
	key: 1,
	class: "muted"
}, UA = { class: "spread" }, WA = { key: 0 }, GA = {
	key: 1,
	class: "tag"
}, KA = {
	key: 2,
	class: "tag"
}, qA = { class: "muted" }, JA = { id: "contract-digest" }, YA = {
	key: 0,
	class: "muted"
}, XA = { class: "contract-fields" }, ZA = { for: "contract-source-type" }, QA = ["disabled"], $A = { for: "contract-edition" }, ej = ["disabled"], tj = { for: "contract-responsible" }, nj = ["disabled"], rj = { class: "check-label" }, ij = ["disabled"], aj = { for: "contract-license" }, oj = ["disabled"], sj = ["for"], cj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], lj = ["for"], uj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], dj = ["for"], fj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], pj = {
	key: 0,
	class: "muted"
}, mj = { class: "row" }, hj = ["disabled"], gj = ["disabled"], _j = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, vj = { key: 0 }, yj = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, bj = {
	key: 1,
	class: "muted"
}, xj = { id: "contract-batch-import" }, Sj = ["disabled"], Cj = ["disabled"], wj = { class: "row" }, Tj = ["disabled"], Ej = {
	key: 0,
	role: "alert",
	class: "warn"
}, Dj = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, Oj = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, kj = ["disabled"], Aj = /*#__PURE__*/ Vx({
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
		let n = e, r = t, i = lx();
		Ba(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ F([]), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(!1), f = /* @__PURE__ */ F(""), p = /* @__PURE__ */ F(!1), m = /* @__PURE__ */ F(!1), h = /* @__PURE__ */ F(""), g = /* @__PURE__ */ F(null), _ = /* @__PURE__ */ F(""), v = /* @__PURE__ */ F(""), y = /* @__PURE__ */ F(null), b = /* @__PURE__ */ F(""), x = /* @__PURE__ */ F({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ F(""), C = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(""), T = /* @__PURE__ */ F(null), E = /* @__PURE__ */ F({}), D = /* @__PURE__ */ F([]), O = /* @__PURE__ */ F(!1), k = "", A = Z(() => l.value.find((e) => e.digest === n.digest)), j = Z(() => l.value.find((e) => e.digest === v.value) || A.value);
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
		z([() => n.digest, () => A.value?.digest], () => {
			s.cancel(), v.value = "", N();
		}, { immediate: !0 }), z(x, () => {
			k && JSON.stringify(ne()) !== k && (y.value = null);
		}, { deep: !0 });
		async function ee(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await ox(() => Px("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if ($b(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function te(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await Px("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!$b(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		z(j, (e) => {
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
				return await Px(t, n, void 0, { signal: r.signal });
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
				y.value = n, k = t, mx(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				$b(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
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
				v.value = r.digest, mx("来源契约已登记，等待审核"), await ee();
			} catch (e) {
				$b(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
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
				mx(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await ee();
			} catch (e) {
				$b(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function se(e) {
			try {
				let t = await tk(e);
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
			let { meta: n, failed: r } = await ek(e, (e, t) => Px("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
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
				let n = await Px("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await ce(n.created, t.signal), !t.current()))) return;
				mx("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!$b(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return Ia(() => ee(!0)), (e, t) => (U(), W("section", _A, [K("div", vA, [t[13] ||= K("div", null, [K("h3", { id: "source-approval-title" }, "来源审批与批次导入"), K("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), K("button", {
			type: "button",
			onClick: t[0] ||= (e) => ee(!0),
			disabled: d.value
		}, "刷新契约", 8, yA)]), d.value && !u.value ? (U(), W("p", bA, "正在读取来源契约…")) : f.value ? (U(), W("div", xA, [K("p", null, P(f.value), 1), K("button", {
			type: "button",
			onClick: t[1] ||= (e) => ee(!0)
		}, "重试")])) : (U(), W(Y, { key: 2 }, [
			K("div", SA, [K("div", null, [t[15] ||= K("h4", null, "契约列表", -1), K("div", CA, [(U(!0), W(Y, null, V(l.value, (e) => (U(), W("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": j.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [K("span", null, [
				K("b", null, P(e.source), 1),
				t[14] ||= q(),
				K("small", null, P(e.digest.slice(0, 12)) + "…", 1)
			]), K("span", TA, P(I(Ex)[e.review_status] || e.review_status), 1)], 8, wA))), 128)), l.value.length ? J("", !0) : (U(), W("small", EA, "暂无来源契约"))])]), K("div", null, [j.value ? (U(), W("div", DA, [
				K("div", OA, [K("h4", null, P(j.value.source) + " · " + P(j.value.digest.slice(0, 12)) + "…", 1), v.value ? (U(), W("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : J("", !0)]),
				K("p", kA, [
					t[16] ||= q(" 审核状态：", -1),
					K("span", AA, P(I(Ex)[j.value.review_status] || j.value.review_status), 1),
					j.value.reviewer ? (U(), W("span", jA, " · 审核人 " + P(j.value.reviewer), 1)) : J("", !0)
				]),
				_.value ? (U(), W("p", MA, P(_.value), 1)) : J("", !0),
				g.value?.declaration ? (U(), W("p", NA, [
					q(" 授权范围：" + P(g.value.declaration.license_scope), 1),
					t[17] ||= K("br", null, null, -1),
					q("版次：" + P(g.value.declaration.edition) + " · 责任人：" + P(g.value.declaration.responsible), 1)
				])) : J("", !0),
				g.value?.review_log?.length ? (U(), W("div", PA, [t[18] ||= K("h5", null, "审批记录", -1), K("ul", FA, [(U(!0), W(Y, null, V(g.value.review_log, (e) => (U(), W("li", { key: e.id }, [
					K("span", IA, P(I(Ex)[e.decision] || e.decision), 1),
					K("small", null, P(e.reviewer) + " · " + P(e.at), 1),
					K("p", null, P(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (U(), W("p", LA, "暂无审批记录")) : J("", !0),
				K("div", RA, [R(K("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[fc, b.value]]), K("div", zA, [K("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => oe("approved")
				}, " 审核通过 ", 8, BA), K("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => oe("rejected")
				}, " 退回契约 ", 8, VA)])])
			])) : (U(), W("p", HA, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= K("hr", null, null, -1),
			n.article?.source ? (U(), W(Y, { key: 0 }, [
				K("div", UA, [K("h4", null, [
					q(" 当前修订 · " + P(n.article.source) + " ", 1),
					n.version ? (U(), W("small", WA, "v" + P(n.version), 1)) : J("", !0),
					A.value ? (U(), W("span", GA, P(I(Ex)[A.value.review_status] || A.value.review_status), 1)) : (U(), W("span", KA, "未登记契约"))
				]), K("span", qA, [t[19] ||= q("摘要 ", -1), K("code", JA, P(n.digest || "（保存后生成）"), 1)])]),
				A.value ? (U(), W("p", YA, [t[20] ||= q(" 这一内容摘要已有契约。 ", -1), K("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = A.value.digest
				}, "查看或审核")])) : J("", !0),
				K("form", {
					id: "contract-form",
					onSubmit: yc(ie, ["prevent"])
				}, [
					K("div", XA, [
						K("label", ZA, [t[22] ||= q(" 来源类型 ", -1), R(K("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [Fi("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, QA), [[hc, x.value.source_type]])]),
						K("label", $A, [t[23] ||= q(" 版次 ", -1), R(K("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, ej), [[fc, x.value.edition]])]),
						K("label", tj, [t[24] ||= q(" 来源责任人 ", -1), R(K("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, nj), [[fc, x.value.responsible]])]),
						K("label", rj, [R(K("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, ij), [[pc, x.value.publication_allowed]]), t[25] ||= q(" 允许公开发布 ", -1)])
					]),
					K("label", aj, [t[26] ||= q(" 授权范围 ", -1), R(K("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, oj), [[fc, x.value.license_scope]])]),
					K("fieldset", null, [
						t[27] ||= K("legend", null, "逐段出处", -1),
						t[28] ||= K("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(U(!0), W(Y, null, V(x.value.locations, (e, t) => (U(), W("div", {
							key: t,
							class: "contract-location"
						}, [
							K("b", null, "第 " + P(t + 1) + " 段", 1),
							K("label", { for: "contract-chapter-" + t }, [q(" 第 " + P(t + 1) + " 段章节 ", 1), R(K("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, cj), [[fc, e.chapter]])], 8, sj),
							K("label", { for: "contract-page-" + t }, [q(" 第 " + P(t + 1) + " 段页码 ", 1), R(K("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, uj), [[fc, e.page]])], 8, lj),
							K("label", { for: "contract-locator-" + t }, [q(" 第 " + P(t + 1) + " 段原文定位 ", 1), R(K("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, fj), [[fc, e.locator]])], 8, dj)
						]))), 128)),
						x.value.locations.length ? J("", !0) : (U(), W("p", pj, "该修订没有段落，无法登记逐段出处。"))
					]),
					K("div", mj, [K("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, hj), K("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: ae
					}, " 登记来源契约 ", 8, gj)])
				], 32),
				y.value ? (U(), W("div", _j, [y.value.ready ? (U(), W("p", vj, [...t[29] ||= [K("b", null, "预检通过。", -1), q("可以登记来源契约；登记后仍需审核。", -1)]])) : (U(), W(Y, { key: 1 }, [K("p", null, [K("b", null, "预检未通过（" + P(y.value.reasons.length) + " 项）", 1)]), K("ul", null, [(U(!0), W(Y, null, V(y.value.reasons, (e) => (U(), W("li", { key: e }, [q(P(I(YO)(e)) + " ", 1), K("code", null, P(e), 1)]))), 128))])], 64))])) : J("", !0),
				h.value ? (U(), W("p", yj, P(h.value), 1)) : J("", !0)
			], 64)) : (U(), W("p", bj, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= K("hr", null, null, -1),
			K("section", xj, [
				t[30] ||= K("h4", null, "来源契约批次导入", -1),
				t[31] ||= K("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				K("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: se
				}, null, 40, Sj),
				R(K("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, Cj), [[fc, S.value]]),
				K("div", wj, [K("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: ue
				}, P(C.value ? "正在导入…" : "导入来源契约批次"), 9, Tj)]),
				w.value ? (U(), W("p", Ej, P(w.value), 1)) : J("", !0),
				T.value ? (U(), W("div", Dj, [X(Vk, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (U(), W("p", Oj, [q(" 有 " + P(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), K("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: O.value,
					onClick: le
				}, P(O.value ? "正在重试…" : "重试读取来源信息"), 9, kj)])) : J("", !0)])) : J("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]);
// src/Admin.vue
Q();
var jj = { class: "admin-view" }, Mj = { class: "row" }, Nj = ["disabled"], Pj = ["disabled"], Fj = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, Ij = ["disabled"], Lj = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Rj = { class: "stack" }, zj = { class: "panel" }, Bj = { class: "list" }, Vj = ["data-open", "onClick"], Hj = { class: "tag" }, Uj = { key: 0 }, Wj = { class: "panel" }, Gj = {
	id: "published-list",
	class: "list"
}, Kj = ["data-open", "onClick"], qj = { key: 0 }, Jj = {
	class: "panel",
	id: "archive"
}, Yj = { class: "list" }, Xj = ["data-open", "onClick"], Zj = { key: 0 }, Qj = { class: "stack" }, $j = {
	key: 0,
	class: "loading"
}, eM = { class: "spread" }, tM = { class: "tag" }, nM = { class: "row" }, rM = ["data-open", "onClick"], iM = { class: "twocol line" }, aM = { class: "muted" }, oM = { key: 1 }, sM = {
	key: 0,
	class: "muted"
}, cM = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, lM = {
	key: 2,
	class: "muted"
}, uM = {
	key: 3,
	class: "muted"
}, dM = { class: "row" }, fM = ["disabled"], pM = ["disabled"], mM = { key: 5 }, hM = { class: "tag" }, gM = ["disabled"], _M = ["disabled"], vM = ["disabled"], yM = {
	key: 9,
	class: "muted"
}, bM = { class: "panel" }, xM = { class: "list" }, SM = ["data-open", "onClick"], CM = { key: 1 }, wM = {
	key: 1,
	class: "panel line",
	role: "alert"
}, TM = ["disabled"], EM = {
	key: 2,
	class: "loading"
}, DM = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ F(!1), n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(!1), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ Ct(null), s = /* @__PURE__ */ Ct(null), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(), u = /* @__PURE__ */ F(!0), d = /* @__PURE__ */ F(""), f = lx(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = Z(() => o.value?.sources.map((e) => ({
			...e,
			match: Ix(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = Z(() => v.value.filter((e) => e.match.includes(Ix(r.value)))), b = Z(() => s.value?.current), x = Z(() => b.value?.state === "draft");
		Ba(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			$b(e) || (e.status === 401 && (o.value = null, s.value = null), hx(e));
		}
		async function C(e = !1) {
			let t = p.start();
			try {
				let [e, n, r, i] = await ox(() => Promise.all([
					Px("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					Px("/api/revisions?limit=200", void 0, void 0, { signal: t.signal }),
					Px("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					Px("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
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
				if ($b(e) || !t.current()) return !1;
				throw d.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (o.value = null, s.value = null), e;
			} finally {
				e && (u.value = !1), t.end();
			}
		}
		Ia(async () => {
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
				let n = (t) => Px(t, void 0, void 0, { signal: e.signal }), [r, o] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), c = o.find((e) => e.state === "published"), l = c?.id || null, u = l ? (await n("/api/revisions/" + l)).article : null;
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
			let t = lx();
			g.add(t);
			let r = t.channel().start(), o = ++_;
			c.value = !0, s.value = null, n.value = "", i.value = !1, a.value = "";
			try {
				let t = e ? await Px("/api/revisions/" + e, void 0, void 0, { signal: r.signal }) : null, n = t?.article || {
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
				}, i = e ? await Px("/api/sources/" + n.source + "/history", void 0, void 0, { signal: r.signal }) : [], a = i.find((e) => e.state === "published")?.id || null, u = a ? (await Px("/api/revisions/" + a, void 0, void 0, { signal: r.signal })).article : null;
				if (!r.current() || o !== _) return;
				s.value = {
					current: t,
					article: n,
					history: i,
					base: a,
					live: u,
					id: e,
					ticket: o
				}, c.value = !1, await Ln(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || $b(e)) return;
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
					if (await Px("/api/admin/graph/sync", {}, void 0, { signal: u.signal }), !u.current()) return;
					await Bx(), u.current() && mx("已同步图谱");
					return;
				}
				if (e === "logout") {
					await Cx(), _++;
					for (let e of g) e.dispose();
					g.clear(), p.cancel(), s.value = null, o.value = null, d.value = "", r.value = "", c.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && a.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await Px("/api/revisions", {
						base_revision: l.base,
						article: a
					}, void 0, { signal: u.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await Px("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				}, void 0, { signal: u.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (_x.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!ZO(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (Ex[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await Px("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && await Bx(), u.current() && mx("操作已记录");
			} catch (e) {
				u.current() && !$b(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (U(), W("div", jj, [o.value ? (U(), W(Y, { key: 0 }, [
			f[22] ||= K("div", { class: "heading" }, [K("h1", null, "资料维护"), K("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			K("div", Mj, [
				K("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [X(I(El), { size: 16 }), f[12] ||= q("新增资料", -1)]),
				K("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [X(I(Dl), { size: 15 }), f[13] ||= q("同步 Neo4j", -1)], 8, Nj),
				K("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [X(I(vl), { size: 15 }), f[14] ||= q("退出登录 ", -1)], 8, Pj)
			]),
			d.value ? (U(), W("div", Fj, [
				f[15] ||= K("b", null, "维护资料加载失败：", -1),
				q(P(d.value) + " ", 1),
				K("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, Ij)
			])) : J("", !0),
			X(gA, { onChanged: T }),
			K("div", Lj, [K("aside", Rj, [
				K("div", zj, [f[16] ||= K("h3", null, "修订队列", -1), K("div", Bj, [(U(!0), W(Y, null, V(o.value.drafts, (e) => (U(), W("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [q(P(e.source) + " v" + P(e.version) + " ", 1), K("span", Hj, P(I(Ex)[e.review] || e.review), 1)], 8, Vj))), 128)), o.value.drafts.length ? J("", !0) : (U(), W("small", Uj, "暂无草稿"))])]),
				K("div", Wj, [
					f[17] ||= K("h3", null, "发布中的来源", -1),
					R(K("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[fc, r.value]]),
					K("div", Gj, [(U(!0), W(Y, null, V(y.value, (e) => (U(), W("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [q(P(e.source) + " ", 1), K("small", null, "v" + P(e.version) + " →", 1)], 8, Kj))), 128)), y.value.length ? J("", !0) : (U(), W("small", qj, "暂无匹配来源"))])
				]),
				K("div", Jj, [f[18] ||= K("h3", null, "已下架的来源", -1), K("div", Yj, [(U(!0), W(Y, null, V(o.value.archive, (e) => (U(), W("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [q(P(e.source) + " ", 1), K("small", null, "v" + P(e.version) + " →", 1)], 8, Xj))), 128)), o.value.archive.length ? J("", !0) : (U(), W("small", Zj, "暂无下架资料"))])])
			]), K("div", Qj, [
				K("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (U(), W("p", $j, "正在读取所选版本…")) : s.value ? (U(), W(Y, { key: 1 }, [
					K("div", eM, [K("h2", null, P(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), K("span", tM, P(I(Ex)[b.value?.state] || "待录入"), 1)]),
					K("div", nM, [(U(!0), W(Y, null, V(s.value.history, (e) => (U(), W("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + P(e.version) + " " + P(I(Ex)[e.state]), 9, rM))), 128))]),
					K("div", iM, [(U(!0), W(Y, null, V([s.value.live, b.value?.article], (e, t) => (U(), W("div", { key: t }, [K("h3", null, P(t ? "选定版本" : "当前发布内容"), 1), e ? (U(), W(Y, { key: 0 }, [
						q(P(e.title) + " ", 1),
						K("p", aM, P(e.entities.length) + " 个实体，" + P(e.passages.length) + " 个段落，" + P(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(U(!0), W(Y, null, V(e.passages, (e) => (U(), W("p", { key: e.section }, P(e.summary), 1))), 128))
					], 64)) : (U(), W("p", oM, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (U(), W("p", sM, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : J("", !0),
					(U(), G(Ck, {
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
					a.value ? (U(), W("p", cM, P(a.value), 1)) : J("", !0),
					i.value ? (U(), W("p", lM, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (U(), W("p", uM, "审核与发布仅针对已保存的 v" + P(b.value.version) + "。", 1)) : J("", !0),
					x.value && !b.value.review ? (U(), W(Y, { key: 4 }, [R(K("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[fc, n.value]]), K("div", dM, [K("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, fM), K("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, pM)])], 64)) : J("", !0),
					b.value?.review ? (U(), W("p", mM, [K("span", hM, P(I(Ex)[b.value.review.decision]), 1), q("　" + P(b.value.review.note), 1)])) : J("", !0),
					x.value && b.value.review?.decision === "approved" ? (U(), W("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, gM)) : J("", !0),
					b.value?.state === "published" ? (U(), W("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, _M)) : J("", !0),
					I(_x)?.role === "admin" && I(ZO)(b.value?.state) ? (U(), W("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, vM)) : J("", !0),
					I(ZO)(b.value?.state) ? (U(), W("p", yM, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : J("", !0)
				], 64)) : (U(), W(Y, { key: 2 }, [f[19] ||= K("h2", null, "选择要维护的版本", -1), f[20] ||= K("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				X(Aj, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				K("section", bM, [f[21] ||= K("h3", null, "最近操作", -1), K("div", xM, [(U(!0), W(Y, null, V(o.value.log, (e, t) => (U(), W("div", {
					class: "spread",
					key: t
				}, [K("small", null, P(e.at) + " UTC　" + P(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (U(), W("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, P(e.action) + " · " + P(e.target.slice(0, 8)), 9, SM)) : (U(), W("span", CM, P(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (U(), W("div", wM, [
			f[23] ||= K("h2", null, "维护资料加载失败", -1),
			K("p", null, P(d.value), 1),
			K("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, P(u.value ? "正在重试…" : "重试"), 9, TM)
		])) : (U(), W("div", EM, "正在加载维护资料…"))]));
	}
};
// node_modules/@tanstack/table-core/build/lib/index.mjs
function OM(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function kM(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: OM(n, t[e])
		}));
	};
}
function AM(e) {
	return e instanceof Function;
}
function jM(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "number");
}
function MM(e, t) {
	let n = [], r = (e) => {
		e.forEach((e) => {
			n.push(e);
			let i = t(e);
			i != null && i.length && r(i);
		});
	};
	return r(e), n;
}
function NM(e, t, n) {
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
function PM(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
function FM(e, t, n, r) {
	let i = {
		id: `${t.id}_${n.id}`,
		row: t,
		column: n,
		getValue: () => t.getValue(r),
		renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
		getContext: NM(() => [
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
		}), PM(e.options, "debugCells", "cell.getContext"))
	};
	return e._features.forEach((r) => {
		r.createCell == null || r.createCell(i, n, t, e);
	}, {}), i;
}
function IM(e, t, n, r) {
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
		getFlatColumns: NM(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], PM(e.options, "debugColumns", "column.getFlatColumns")),
		getLeafColumns: NM(() => [e._getOrderColumnsFn()], (e) => {
			var t;
			return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
		}, PM(e.options, "debugColumns", "column.getLeafColumns"))
	};
	for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
	return c;
}
var LM = "debugHeaders";
function RM(e, t, n) {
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
var zM = { createTable: (e) => {
	e.getHeaderGroups = NM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return BM(t, [
			...a,
			...s,
			...o
		], e);
	}, PM(e.options, LM, "getHeaderGroups")), e.getCenterHeaderGroups = NM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), BM(t, n, e, "center")), PM(e.options, LM, "getCenterHeaderGroups")), e.getLeftHeaderGroups = NM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => BM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), PM(e.options, LM, "getLeftHeaderGroups")), e.getRightHeaderGroups = NM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => BM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), PM(e.options, LM, "getRightHeaderGroups")), e.getFooterGroups = NM(() => [e.getHeaderGroups()], (e) => [...e].reverse(), PM(e.options, LM, "getFooterGroups")), e.getLeftFooterGroups = NM(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), PM(e.options, LM, "getLeftFooterGroups")), e.getCenterFooterGroups = NM(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), PM(e.options, LM, "getCenterFooterGroups")), e.getRightFooterGroups = NM(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), PM(e.options, LM, "getRightFooterGroups")), e.getFlatHeaders = NM(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), PM(e.options, LM, "getFlatHeaders")), e.getLeftFlatHeaders = NM(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), PM(e.options, LM, "getLeftFlatHeaders")), e.getCenterFlatHeaders = NM(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), PM(e.options, LM, "getCenterFlatHeaders")), e.getRightFlatHeaders = NM(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), PM(e.options, LM, "getRightFlatHeaders")), e.getCenterLeafHeaders = NM(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), PM(e.options, LM, "getCenterLeafHeaders")), e.getLeftLeafHeaders = NM(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), PM(e.options, LM, "getLeftLeafHeaders")), e.getRightLeafHeaders = NM(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), PM(e.options, LM, "getRightLeafHeaders")), e.getLeafHeaders = NM(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), PM(e.options, LM, "getLeafHeaders"));
} };
function BM(e, t, n, r) {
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
				let i = RM(n, c, {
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
	s(t.map((e, t) => RM(n, e, {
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
var VM = (e, t, n, r, i, a, o) => {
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
		getLeafRows: () => MM(s.subRows, (e) => e.subRows),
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
		getAllCells: NM(() => [e.getAllLeafColumns()], (t) => t.map((t) => FM(e, s, t, t.id)), PM(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: NM(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), PM(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, HM = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, UM = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
UM.autoRemove = (e) => $M(e);
var WM = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
WM.autoRemove = (e) => $M(e);
var GM = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
GM.autoRemove = (e) => $M(e);
var KM = (e, t, n) => e.getValue(t)?.includes(n);
KM.autoRemove = (e) => $M(e);
var qM = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
qM.autoRemove = (e) => $M(e) || !(e != null && e.length);
var JM = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
JM.autoRemove = (e) => $M(e) || !(e != null && e.length);
var YM = (e, t, n) => e.getValue(t) === n;
YM.autoRemove = (e) => $M(e);
var XM = (e, t, n) => e.getValue(t) == n;
XM.autoRemove = (e) => $M(e);
var ZM = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
ZM.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -Infinity : r, o = n === null || Number.isNaN(i) ? Infinity : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, ZM.autoRemove = (e) => $M(e) || $M(e[0]) && $M(e[1]);
var QM = {
	includesString: UM,
	includesStringSensitive: WM,
	equalsString: GM,
	arrIncludes: KM,
	arrIncludesAll: qM,
	arrIncludesSome: JM,
	equals: YM,
	weakEquals: XM,
	inNumberRange: ZM
};
function $M(e) {
	return e == null || e === "";
}
var eN = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: kM("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? QM.includesString : typeof n == "number" ? QM.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? QM.equals : Array.isArray(n) ? QM.arrIncludes : QM.weakEquals;
		}, e.getFilterFn = () => AM(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? QM[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = OM(n, i ? i.value : void 0);
				if (tN(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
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
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => OM(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && tN(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function tN(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var nN = {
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
		if (!jM(n)) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, rN = {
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
		onGroupingChange: kM("grouping", e),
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
			if (typeof n == "number") return nN.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return nN.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return AM(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? nN[e.columnDef.aggregationFn];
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
function iN(e, t, n) {
	if (!(t != null && t.length) || !n) return e;
	let r = e.filter((e) => !t.includes(e.id));
	return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
}
var aN = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: kM("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = NM((e) => [gN(t, e)], (t) => t.findIndex((t) => t.id === e.id), PM(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => gN(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = gN(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = NM(() => [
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
			return iN(i, t, n);
		}, PM(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, oN = () => ({
	left: [],
	right: []
}), sN = {
	getInitialState: (e) => ({
		columnPinning: oN(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: kM("columnPinning", e) }),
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
		e.getCenterVisibleCells = NM(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, PM(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = NM(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), PM(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = NM(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), PM(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? oN() : e.initialState?.columnPinning ?? oN()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = NM(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), PM(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = NM(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), PM(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = NM(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, PM(e.options, "debugColumns", "getCenterLeafColumns"));
	}
};
function cN(e) {
	return e || (typeof document < "u" ? document : null);
}
var lN = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, uN = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), dN = {
	getDefaultColumnDef: () => lN,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: uN(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: kM("columnSizing", e),
		onColumnSizingInfoChange: kM("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? lN.minSize, n ?? e.columnDef.size ?? lN.size), e.columnDef.maxSize ?? lN.maxSize);
		}, e.getStart = NM((e) => [
			e,
			gN(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), PM(t.options, "debugColumns", "getStart")), e.getAfter = NM((e) => [
			e,
			gN(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), PM(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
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
				if (!r || !i || (a.persist == null || a.persist(), mN(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = mN(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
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
				}, p = cN(n), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = pN() ? { passive: !1 } : !1;
				mN(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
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
			e.setColumnSizingInfo(t ? uN() : e.initialState.columnSizingInfo ?? uN());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, fN = null;
function pN() {
	if (typeof fN == "boolean") return fN;
	let e = !1;
	try {
		let t = { get passive() {
			return e = !0, !1;
		} }, n = () => {};
		window.addEventListener("test", n, t), window.removeEventListener("test", n);
	} catch {
		e = !1;
	}
	return fN = e, fN;
}
function mN(e) {
	return e.type === "touchstart";
}
var hN = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: kM("columnVisibility", e) }),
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
		e._getAllVisibleCells = NM(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), PM(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = NM(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], PM(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => NM(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), PM(e.options, "debugColumns", t));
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
function gN(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var _N = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, vN = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: kM("globalFilter", e),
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
		e.getGlobalAutoFilterFn = () => QM.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return AM(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? QM[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, yN = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: kM("expanded", e),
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
}, bN = 0, xN = 10, SN = () => ({
	pageIndex: bN,
	pageSize: xN
}), CN = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...SN(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: kM("pagination", e) }),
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
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => OM(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? SN() : e.initialState.pagination ?? SN());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = OM(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? bN : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? bN);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? xN : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? xN);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, OM(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = OM(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = NM(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, PM(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, wN = () => ({
	top: [],
	bottom: []
}), TN = {
	getInitialState: (e) => ({
		rowPinning: wN(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: kM("rowPinning", e) }),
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
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? wN() : e.initialState?.rowPinning ?? wN()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = NM(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), PM(e.options, "debugRows", "getTopRows")), e.getBottomRows = NM(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), PM(e.options, "debugRows", "getBottomRows")), e.getCenterRows = NM(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, PM(e.options, "debugRows", "getCenterRows"));
	}
}, EN = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: kM("rowSelection", e),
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
				DN(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = NM(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? ON(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, PM(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = NM(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? ON(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, PM(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = NM(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? ON(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, PM(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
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
				return DN(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return kN(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return AN(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return AN(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, DN = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => DN(e, t.id, n, r, i));
};
function ON(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = kN(e, n);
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
function kN(e, t) {
	return t[e.id] ?? !1;
}
function AN(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (kN(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = AN(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var jN = /([0-9]+)/gm, MN = (e, t, n) => BN(zN(e.getValue(n)).toLowerCase(), zN(t.getValue(n)).toLowerCase()), NN = (e, t, n) => BN(zN(e.getValue(n)), zN(t.getValue(n))), PN = (e, t, n) => RN(zN(e.getValue(n)).toLowerCase(), zN(t.getValue(n)).toLowerCase()), FN = (e, t, n) => RN(zN(e.getValue(n)), zN(t.getValue(n))), IN = (e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n);
	return r > i ? 1 : r < i ? -1 : 0;
}, LN = (e, t, n) => RN(e.getValue(n), t.getValue(n));
function RN(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function zN(e) {
	return typeof e == "number" ? isNaN(e) || e === Infinity || e === -Infinity ? "" : String(e) : typeof e == "string" ? e : "";
}
function BN(e, t) {
	let n = e.split(jN).filter(Boolean), r = t.split(jN).filter(Boolean);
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
var VN = {
	alphanumeric: MN,
	alphanumericCaseSensitive: NN,
	text: PN,
	textCaseSensitive: FN,
	datetime: IN,
	basic: LN
}, HN = [
	zM,
	hN,
	aN,
	sN,
	HM,
	eN,
	_N,
	vN,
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
			onSortingChange: kM("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return VN.datetime;
					if (typeof n == "string" && (r = !0, n.split(jN).length > 1)) return VN.alphanumeric;
				}
				return r ? VN.text : VN.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return AM(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? VN[e.columnDef.sortingFn];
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
	rN,
	yN,
	CN,
	TN,
	EN,
	dN
];
function UN(e) {
	let t = [...HN, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = (e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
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
			let t = OM(e, n.options);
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
		_getDefaultColumnDef: NM(() => [n.options.defaultColumn], (e) => (e ??= {}, {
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
		}), PM(e, "debugColumns", "_getDefaultColumnDef")),
		_getColumnDefs: () => n.options.columns,
		getAllColumns: NM(() => [n._getColumnDefs()], (e) => {
			let t = function(e, r, i) {
				return i === void 0 && (i = 0), e.map((e) => {
					let a = IM(n, e, i, r), o = e;
					return a.columns = o.columns ? t(o.columns, a, i + 1) : [], a;
				});
			};
			return t(e);
		}, PM(e, "debugColumns", "getAllColumns")),
		getAllFlatColumns: NM(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), PM(e, "debugColumns", "getAllFlatColumns")),
		_getAllFlatColumnsById: NM(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), PM(e, "debugColumns", "getAllFlatColumnsById")),
		getAllLeafColumns: NM(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), PM(e, "debugColumns", "getAllLeafColumns")),
		getColumn: (e) => n._getAllFlatColumnsById()[e]
	};
	Object.assign(n, c);
	for (let e = 0; e < n._features.length; e++) {
		let t = n._features[e];
		t == null || t.createTable == null || t.createTable(n);
	}
	return n;
}
function WN() {
	return (e) => NM(() => [e.options.data], (t) => {
		let n = {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, r = function(t, i, a) {
			i === void 0 && (i = 0);
			let o = [];
			for (let c = 0; c < t.length; c++) {
				let l = VM(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
				if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
					var s;
					l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
				}
			}
			return o;
		};
		return n.rows = r(t), n;
	}, PM(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function GN() {
	return (e) => NM(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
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
	}, PM(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
// node_modules/@tanstack/vue-table/build/lib/index.mjs
Q();
function KN() {
	return !0;
}
var qN = Symbol("merge-proxy"), JN = {
	get(e, t, n) {
		return t === qN ? n : e.get(t);
	},
	has(e, t) {
		return e.has(t);
	},
	set: KN,
	deleteProperty: KN,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: KN,
			deleteProperty: KN
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function YN(e) {
	return "value" in e ? e.value : e;
}
function XN() {
	var e = [...arguments];
	return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = YN(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in YN(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(YN(e[n])));
			return [...Array.from(new Set(t))];
		}
	}, JN);
}
function ZN(e) {
	return XN(e, { data: I(e.data) });
}
function QN(e) {
	let t = /* @__PURE__ */ St(e.data), n = UN(XN({
		state: {},
		onStateChange: () => {},
		renderFallbackValue: null,
		mergeOptions(e, n) {
			return t ? {
				...e,
				...n
			} : XN(e, n);
		}
	}, t ? ZN(e) : e));
	if (t) {
		let t = /* @__PURE__ */ Ct(e.data);
		z(t, () => {
			n.setState((e) => ({
				...e,
				data: t.value
			}));
		}, { immediate: !0 });
	}
	let r = /* @__PURE__ */ F(n.initialState);
	return Xn(() => {
		n.setOptions((n) => {
			let i = new Proxy({}, { get: (e, t) => r.value[t] });
			return XN(n, t ? ZN(e) : e, {
				state: XN(i, e.state ?? {}),
				onStateChange: (t) => {
					t instanceof Function ? r.value = t(r.value) : r.value = t, e.onStateChange == null || e.onStateChange(t);
				}
			});
		});
	}), n;
}
// src/AdminEvaluation.vue
Q();
var $N = { class: "board stack" }, eP = { class: "heading spread" }, tP = { class: "row" }, nP = ["disabled"], rP = ["disabled"], iP = ["disabled"], aP = {
	key: 0,
	class: "panel error"
}, oP = {
	key: 1,
	class: "loading"
}, sP = {
	class: "cards",
	"aria-label": "核心指标"
}, cP = { class: "metric" }, lP = { key: 0 }, uP = { key: 1 }, dP = { class: "metric" }, fP = { class: "metric" }, pP = { class: "metric" }, mP = { class: "metric accent" }, hP = { class: "metric" }, gP = { class: "panel" }, _P = { class: "spread section-head" }, vP = { class: "muted" }, yP = { class: "split sections" }, bP = { class: "chips" }, xP = { key: 0 }, SP = { class: "chips" }, CP = { key: 0 }, wP = { class: "chips" }, TP = { class: "chips" }, EP = { key: 0 }, DP = { class: "chips" }, OP = { class: "chip" }, kP = { class: "table-wrap" }, AP = { class: "table" }, jP = ["aria-sort"], MP = ["onClick"], NP = { class: "num" }, PP = { class: "num" }, FP = { class: "num" }, IP = { class: "link-cell" }, LP = ["href"], RP = { key: 0 }, zP = { class: "chips" }, BP = {
	key: 1,
	class: "empty"
}, VP = { class: "panel" }, HP = { class: "spread section-head" }, UP = { class: "tag" }, WP = {
	key: 0,
	class: "table-wrap"
}, GP = { class: "table" }, KP = ["aria-sort"], qP = ["onClick"], JP = { class: "code" }, YP = { class: "num" }, XP = { class: "num" }, ZP = { class: "num" }, QP = {
	key: 1,
	class: "empty"
}, $P = {
	key: 2,
	class: "empty"
}, eF = { class: "panel" }, tF = { class: "spread section-head" }, nF = {
	key: 0,
	class: "tag"
}, rF = {
	key: 1,
	class: "tag warn"
}, iF = { class: "muted" }, aF = { class: "chips spec" }, oF = { class: "chip" }, sF = { class: "chip" }, cF = { class: "chip" }, lF = { class: "chip" }, uF = { class: "chip" }, dF = { class: "chip" }, fF = { class: "table-wrap" }, pF = { class: "table" }, mF = { class: "code" }, hF = { class: "bar-cell" }, gF = ["value", "aria-label"], _F = { class: "num" }, vF = { class: "num" }, yF = { class: "num" }, bF = { class: "num" }, xF = { class: "failures" }, SF = {
	key: 0,
	class: "muted"
}, CF = { key: 0 }, wF = { key: 1 }, TF = {
	key: 1,
	class: "empty"
}, EF = { class: "split sections" }, DF = { class: "panel" }, OF = { class: "spread section-head" }, kF = {
	key: 0,
	class: "table-wrap"
}, AF = { class: "table compact" }, jF = { class: "num" }, MF = { class: "num" }, NF = { class: "num" }, PF = {
	key: 1,
	class: "empty"
}, FF = { class: "panel" }, IF = {
	key: 0,
	class: "history"
}, LF = {
	key: 1,
	class: "empty"
}, RF = { class: "privacy" }, zF = /*#__PURE__*/ Vx({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ F(null), n = /* @__PURE__ */ F(!1), r = /* @__PURE__ */ F(""), i = Z(() => t.value?.online || {}), a = Z(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), s = Z(() => a.value.latest), c = Z(() => t.value?.offline?.scores?.scores || []), l = Z(() => t.value?.offline?.scores?.status || "disabled"), u = Z(() => {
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
		}), d = Z(() => u.value.find((e) => e.best) || u.value[0]), f = Z(() => {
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
		}, v = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", y = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), b = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", x = (e) => Ex[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未知", w = (e) => h[e] || e || "未使用", T = (e) => _[e] || e || "未记录", E = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, D = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", O = Z(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		}, A = Z(() => i.value.recent || []), j = /* @__PURE__ */ F([]), M = QN({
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
			getCoreRowModel: WN(),
			getSortedRowModel: GN(),
			state: { get sorting() {
				return j.value;
			} },
			onSortingChange: (e) => {
				j.value = typeof e == "function" ? e(j.value) : e;
			},
			getRowId: (e) => e.trace_id
		}), N = /* @__PURE__ */ F([]), ee = QN({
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
			getCoreRowModel: WN(),
			getSortedRowModel: GN(),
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
					t.value = await Px("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, hx(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function ne(e) {
			try {
				e === "csv" ? await Fx("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await Fx("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				hx(e);
			}
		}
		return Ia(te), (e, p) => (U(), W("div", $N, [
			K("div", eP, [K("div", null, [K("h1", null, [X(I(ll), { size: 28 }), p[2] ||= q("评测看板", -1)]), p[3] ||= K("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), K("div", tP, [
				K("button", {
					type: "button",
					disabled: n.value,
					onClick: te
				}, [X(I(Dl), {
					size: 15,
					class: o({ spin: n.value })
				}, null, 8, ["class"]), p[4] ||= q("刷新 ", -1)], 8, nP),
				K("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[0] ||= (e) => ne("json")
				}, [X(I(il), { size: 15 }), p[5] ||= q("导出 JSON ", -1)], 8, rP),
				K("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[1] ||= (e) => ne("csv")
				}, [X(I(il), { size: 15 }), p[6] ||= q("导出 CSV ", -1)], 8, iP)
			])]),
			r.value ? (U(), W("div", aP, [
				X(I(Hl), { size: 18 }),
				K("span", null, P(r.value), 1),
				K("button", {
					type: "button",
					onClick: te
				}, "重试")
			])) : J("", !0),
			n.value && !t.value ? (U(), W("div", oP, "正在汇总评测记录…")) : t.value ? (U(), W(Y, { key: 2 }, [
				K("section", sP, [
					K("div", cP, [
						p[7] ||= K("span", null, "在线问答", -1),
						K("b", null, P(i.value.available ? y(i.value.total) : "—"), 1),
						i.value.available ? (U(), W("small", lP, "已隔离 " + P(y(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (U(), W("small", uP, "Langfuse：" + P(i.value.status), 1))
					]),
					K("div", dP, [
						p[8] ||= K("span", null, "回答完成率", -1),
						K("b", null, P(i.value.available ? v(i.value.answer_rate) : "—"), 1),
						K("small", null, P(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					K("div", fP, [
						p[9] ||= K("span", null, "端到端 P95", -1),
						K("b", null, P(i.value.available ? b(i.value.latency?.p95) : "—"), 1),
						K("small", null, P(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					K("div", pP, [
						p[10] ||= K("span", null, "节点调用", -1),
						K("b", null, P(i.value.available ? y(i.value.nodes_total) : "—"), 1),
						K("small", null, P(i.value.available ? y(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					K("div", mP, [
						p[11] ||= K("span", null, "独立多跳最佳完整率", -1),
						K("b", null, P(s.value ? v(d.value?.summary?.complete_rate) : "—"), 1),
						K("small", null, P(s.value ? d.value?.label : "尚未生成正式报告"), 1)
					]),
					K("div", hP, [
						p[12] ||= K("span", null, "独立题集", -1),
						K("b", null, P(s.value ? y(s.value.dataset.question_count) : "—"), 1),
						K("small", null, P(s.value ? s.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				K("section", gP, [K("div", _P, [p[13] ||= K("div", null, [K("h2", null, "在线运行"), K("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), K("span", { class: o(["tag", { warn: !i.value.available }]) }, P(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (U(), W(Y, { key: 0 }, [
					K("p", vP, " 抽样 " + P(y(i.value.sampled)) + " 条根记录，排除合成评测 " + P(y(i.value.synthetic_excluded)) + " 条；当前统计 " + P(y(i.value.total)) + " 条，其中升级前或无来源标记 " + P(y(i.value.unmarked)) + " 条。" + P(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					K("div", yP, [
						K("div", null, [p[14] ||= K("h3", null, "回答状态", -1), K("div", bP, [(U(!0), W(Y, null, V(i.value.status_counts, (e, t) => (U(), W("span", {
							key: t,
							class: "chip"
						}, [q(P(x(t)) + " ", 1), K("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? J("", !0) : (U(), W("small", xP, "暂无问答"))])]),
						K("div", null, [p[15] ||= K("h3", null, "检索路径", -1), K("div", SP, [(U(!0), W(Y, null, V(i.value.routes, (e, t) => (U(), W("span", {
							key: t,
							class: "chip"
						}, [q(P(S(t)) + " ", 1), K("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? J("", !0) : (U(), W("small", CP, "暂无路径"))])]),
						K("div", null, [p[16] ||= K("h3", null, "选路来源", -1), K("div", wP, [(U(!0), W(Y, null, V(i.value.decisions, (e, t) => (U(), W("span", {
							key: t,
							class: "chip"
						}, [q(P(C(t)) + " ", 1), K("b", null, P(y(e)), 1)]))), 128))])]),
						K("div", null, [p[17] ||= K("h3", null, "生成器", -1), K("div", TP, [(U(!0), W(Y, null, V(i.value.generators, (e, t) => (U(), W("span", {
							key: t,
							class: "chip"
						}, [q(P(T(t)) + " ", 1), K("b", null, P(y(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? J("", !0) : (U(), W("small", EP, "暂无记录"))])]),
						K("div", null, [p[19] ||= K("h3", null, "降级与回退", -1), K("div", DP, [
							(U(!0), W(Y, null, V(i.value.vectors, (e, t) => (U(), W("span", {
								key: t,
								class: "chip"
							}, [q(P(w(t)) + " ", 1), K("b", null, P(y(e)), 1)]))), 128)),
							K("span", OP, [p[18] ||= q("换路/回退 ", -1), K("b", null, P(y(i.value.fallback)), 1)]),
							(U(!0), W(Y, null, V(O.value, (e) => (U(), W("span", {
								key: e.key,
								class: "chip"
							}, [q(P(e.title) + " ", 1), K("b", null, P(y(e.count)), 1)]))), 128))
						])])
					]),
					p[22] ||= K("div", { class: "subhead" }, [K("h3", null, "最近问答"), K("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					K("div", kP, [K("table", AP, [K("thead", null, [K("tr", null, [(U(!0), W(Y, null, V(I(M).getHeaderGroups()[0].headers, (e) => (U(), W("th", {
						key: e.id,
						class: o(e.column.columnDef.meta?.num ? "num" : void 0),
						"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
					}, [e.column.getCanSort() ? (U(), W("button", {
						key: 0,
						type: "button",
						class: "sort-button",
						onClick: (t) => e.column.toggleSorting()
					}, [q(P(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (U(), G(I(Hc), {
						key: 0,
						size: 12
					})) : e.column.getIsSorted() === "desc" ? (U(), G(I(Rc), {
						key: 1,
						size: 12
					})) : (U(), G(I(Bc), {
						key: 2,
						size: 12
					}))], 8, MP)) : (U(), W(Y, { key: 1 }, [q(P(e.column.columnDef.header), 1)], 64))], 10, jP))), 128))])]), K("tbody", null, [(U(!0), W(Y, null, V(I(M).getRowModel().rows, (e) => (U(), W("tr", { key: e.id }, [
						K("td", null, P(E(e.original.started_at)), 1),
						K("td", null, [K("code", null, P(e.original.trace_id.slice(0, 8)), 1)]),
						K("td", null, P(x(e.original.status)), 1),
						K("td", null, P((e.original.selected || []).map(S).join(" · ") || "—"), 1),
						K("td", NP, P(b(e.original.elapsed_ms)), 1),
						K("td", PP, P(y(e.original.citations)), 1),
						K("td", FP, P(y(e.original.nodes)), 1),
						K("td", IP, [D(e.original.trace_id) ? (U(), W("a", {
							key: 0,
							href: D(e.original.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [X(I(al), { size: 14 })], 8, LP)) : J("", !0)])
					]))), 128)), I(M).getRowModel().rows.length ? J("", !0) : (U(), W("tr", RP, [...p[20] ||= [K("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (U(), W(Y, { key: 0 }, [p[21] ||= K("div", { class: "subhead" }, [K("h3", null, "最近未完成"), K("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), K("div", zP, [(U(!0), W(Y, null, V(i.value.failed, (e) => (U(), W("span", {
						key: e.trace_id,
						class: "chip"
					}, [K("code", null, P(e.trace_id.slice(0, 8)), 1), q(" · " + P(x(e.status)), 1)]))), 128))])], 64)) : J("", !0)
				], 64)) : (U(), W("p", BP, " 未连接到本机 Langfuse（" + P(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				K("section", VP, [K("div", HP, [p[23] ||= K("div", null, [K("h2", null, "LangGraph 节点耗时"), K("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), K("span", UP, P(y(f.value.length)) + " 类节点", 1)]), f.value.length ? (U(), W("div", WP, [K("table", GP, [K("thead", null, [K("tr", null, [(U(!0), W(Y, null, V(I(ee).getHeaderGroups()[0].headers, (e) => (U(), W("th", {
					key: e.id,
					class: o(e.column.columnDef.meta?.num ? "num" : void 0),
					"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
				}, [e.column.getCanSort() ? (U(), W("button", {
					key: 0,
					type: "button",
					class: "sort-button",
					onClick: (t) => e.column.toggleSorting()
				}, [q(P(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (U(), G(I(Hc), {
					key: 0,
					size: 12
				})) : e.column.getIsSorted() === "desc" ? (U(), G(I(Rc), {
					key: 1,
					size: 12
				})) : (U(), G(I(Bc), {
					key: 2,
					size: 12
				}))], 8, qP)) : (U(), W(Y, { key: 1 }, [q(P(e.column.columnDef.header), 1)], 64))], 10, KP))), 128))])]), K("tbody", null, [(U(!0), W(Y, null, V(I(ee).getRowModel().rows, (e) => (U(), W("tr", { key: e.id }, [
					K("td", null, [K("b", null, P(e.original.label), 1), K("small", JP, P(e.original.name), 1)]),
					K("td", YP, P(y(e.original.count)), 1),
					K("td", XP, P(b(e.original.avg)), 1),
					K("td", ZP, P(b(e.original.p95)), 1),
					K("td", null, [(U(!0), W(Y, null, V(e.original.status, (e, t) => (U(), W("span", {
						key: t,
						class: o(["chip", { warn: t === "error" }])
					}, [q(P(g[t] || x(t)) + " ", 1), K("b", null, P(y(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (U(), W("p", QP, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (U(), W("p", $P, "Langfuse 未连接，节点统计暂不可用。"))]),
				K("section", eF, [K("div", tF, [p[24] ||= K("div", null, [K("h2", null, "独立多跳对照"), K("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), s.value ? (U(), W("span", nF, P(s.value.dataset.label), 1)) : (U(), W("span", rF, "暂无报告"))]), s.value ? (U(), W(Y, { key: 0 }, [
					K("p", iF, [
						p[25] ||= q(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						K("code", null, P(s.value.dataset.digest.slice(0, 16)) + "…", 1),
						p[26] ||= q("。 ", -1)
					]),
					K("div", aF, [
						K("span", oF, [p[27] ||= q("题目 ", -1), K("b", null, P(s.value.dataset.question_count), 1)]),
						K("span", sF, [p[28] ||= q("轮次 ", -1), K("b", null, P(s.value.rounds), 1)]),
						K("span", cF, [p[29] ||= q("候选上限 ", -1), K("b", null, P(s.value.settings.candidate_limit), 1)]),
						K("span", lF, [p[30] ||= q("引用上限 ", -1), K("b", null, P(s.value.settings.limit), 1)]),
						K("span", uF, [p[31] ||= q("生成器 ", -1), K("b", null, P(s.value.settings.generator), 1)]),
						K("span", dF, [p[32] ||= q("重排 ", -1), K("b", null, P(s.value.settings.scorer === "rules" ? "未启用" : s.value.settings.scorer), 1)])
					]),
					K("div", fF, [K("table", pF, [p[33] ||= K("thead", null, [K("tr", null, [
						K("th", null, "检索方案"),
						K("th", null, "两跳完整"),
						K("th", null, "三跳完整"),
						K("th", null, "整体完整率"),
						K("th", { class: "num" }, "证据覆盖"),
						K("th", { class: "num" }, "引用精确"),
						K("th", { class: "num" }, "P50"),
						K("th", { class: "num" }, "P95")
					])], -1), K("tbody", null, [(U(!0), W(Y, null, V(u.value, (e) => (U(), W("tr", {
						key: e.key,
						class: o({ best: e.best })
					}, [
						K("td", null, [K("b", null, P(e.label), 1), K("small", mF, P(e.mode) + P(e.semantic ? " + vector" : ""), 1)]),
						K("td", null, P(e.summary.by_hops[2].complete) + "/" + P(e.summary.by_hops[2].total), 1),
						K("td", null, P(e.summary.by_hops[3].complete) + "/" + P(e.summary.by_hops[3].total), 1),
						K("td", hF, [K("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, gF), K("b", null, P(v(e.summary.complete_rate)), 1)]),
						K("td", _F, P(v(e.summary.evidence_recall)), 1),
						K("td", vF, P(v(e.summary.citation_precision)), 1),
						K("td", yF, P(b(e.summary.request_ms?.p50)), 1),
						K("td", bF, P(b(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					p[34] ||= K("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					K("details", xF, [K("summary", null, "未答全明细（" + P(s.value.missing.length) + " 条）", 1), (U(!0), W(Y, null, V(u.value, (e) => (U(), W("div", {
						key: e.key,
						class: "failure-group"
					}, [
						K("h4", null, [q(P(e.label) + " ", 1), K("small", null, P(e.failed.length) + " / " + P(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? J("", !0) : (U(), W("p", SF, "全部答全。")),
						(U(!0), W(Y, null, V(e.failed, (e) => (U(), W("p", {
							key: e.id,
							class: "failure"
						}, [
							K("b", null, P(e.id), 1),
							q(" · " + P(x(e.status)) + " · " + P(e.question) + " ", 1),
							e.missing.length ? (U(), W("small", CF, "缺失：" + P(e.missing.join("、")), 1)) : J("", !0),
							e.extra.length ? (U(), W("small", wF, "额外：" + P(e.extra.join("、")), 1)) : J("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (U(), W("p", TF, [...p[35] ||= [
					q(" 尚未生成独立多跳评测报告。运行 ", -1),
					K("code", null, "python -m benchmarks.independent_eval", -1),
					q(" 后刷新。 ", -1)
				]]))]),
				K("div", EF, [K("section", DF, [K("div", OF, [p[36] ||= K("div", null, [K("h2", null, "Langfuse 离线评分"), K("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), K("span", { class: o(["tag", { warn: l.value !== "configured" }]) }, P(l.value), 3)]), c.value.length ? (U(), W("div", kF, [K("table", AF, [p[37] ||= K("thead", null, [K("tr", null, [
					K("th", null, "评分"),
					K("th", null, "组"),
					K("th", { class: "num" }, "数量"),
					K("th", { class: "num" }, "均值"),
					K("th", { class: "num" }, "P95")
				])], -1), K("tbody", null, [(U(!0), W(Y, null, V(c.value, (e) => (U(), W("tr", { key: e.name }, [
					K("td", null, [K("code", null, P(e.name), 1)]),
					K("td", null, P(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					K("td", jF, P(y(e.n)), 1),
					K("td", MF, P(y(e.avg)), 1),
					K("td", NF, P(y(e.p95)), 1)
				]))), 128))])])])) : (U(), W("p", PF, "暂无离线评分，或 Langfuse 未连接。"))]), K("section", FF, [p[38] ||= K("div", { class: "spread section-head" }, [K("div", null, [K("h2", null, "评测历史"), K("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (U(), W("div", IF, [(U(!0), W(Y, null, V(a.value.history, (e) => (U(), W("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					K("time", null, P(E(e.generated_at)), 1),
					K("strong", null, P(e.dataset.label), 1),
					K("small", null, P(e.rounds) + " 轮 · 最佳 " + P(v(k(e))), 1)
				]))), 128))])) : (U(), W("p", LF, "暂无历史记录。"))])]),
				K("p", RF, P(t.value.privacy), 1)
			], 64)) : J("", !0)
		]));
	}
}, [["__scopeId", "data-v-ae0d50f4"]]);
// src/Profile.vue
Q();
var BF = {
	key: 0,
	class: "personal stack"
}, VF = { class: "profile-head" }, HF = { class: "avatar" }, UF = { class: "who" }, WF = { class: "row" }, GF = ["disabled"], KF = { class: "personal-grid" }, qF = { class: "stack" }, JF = { class: "spread" }, YF = { class: "muted" }, XF = ["disabled"], ZF = {
	key: 0,
	class: "panel"
}, QF = { class: "spread" }, $F = { href: "#history" }, eI = ["href"], tI = {
	key: 0,
	class: "muted"
}, nI = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, rI = {
	key: 0,
	role: "alert"
}, iI = ["disabled"], aI = {
	__name: "Profile",
	setup(e) {
		let t = _x.value, n = /* @__PURE__ */ F(t.nickname), r = /* @__PURE__ */ F(""), i = /* @__PURE__ */ F(""), a = /* @__PURE__ */ F(""), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(!1), c = /* @__PURE__ */ F("");
		Ia(async () => {
			if (t.role === "user") try {
				o.value = await Px("/api/history?limit=3");
			} catch (e) {
				hx(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await Cx();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await Px("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						_x.value?.username === t.username && (_x.value = e, n.value = e.nickname, mx("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await Px("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), xx(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, hx(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => I(_x) ? (U(), W("div", BF, [K("div", VF, [
			K("div", HF, P(Array.from(I(_x).nickname)[0]), 1),
			K("div", UF, [K("h1", null, P(I(_x).nickname), 1), K("div", WF, [K("span", null, [X(I(Pl), { size: 14 }), q(" " + P(I(_x).role === "user" ? "普通用户" : "管理员"), 1)]), K("small", null, "@" + P(I(_x).username), 1)])]),
			K("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [X(I(vl), { size: 16 }), t[7] ||= q("退出登录", -1)], 8, GF)
		]), K("div", KF, [K("div", qF, [K("form", {
			class: "panel",
			onSubmit: t[2] ||= yc((e) => l("nickname"), ["prevent"])
		}, [
			K("h2", null, [X(I(Wl)), t[8] ||= q("个人资料", -1)]),
			K("label", null, [t[9] ||= q("昵称", -1), R(K("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[fc, n.value]])]),
			K("div", JF, [K("small", YF, P(I(_x).created_at ? "加入于 " + (/* @__PURE__ */ new Date(I(_x).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), K("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === I(_x).nickname
			}, "保存昵称", 8, XF)])
		], 32), I(_x).role === "user" ? (U(), W("section", ZF, [K("div", QF, [K("h2", null, [X(I(Ol)), t[10] ||= q("最近问答", -1)]), K("a", $F, "全部记录 " + P(o.value?.total) + " →", 1)]), o.value ? (U(), W(Y, { key: 0 }, [(U(!0), W(Y, null, V(o.value.items, (e) => (U(), W("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [K("span", null, P(e.question), 1), X(I(zc), { size: 16 })], 8, eI))), 128)), o.value.total ? J("", !0) : (U(), W("p", tI, [...t[11] ||= [q("还没有保存过问答。", -1), K("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : J("", !0)])) : (U(), W("a", nI, [t[12] ||= q("进入资料维护", -1), X(I(zc))]))]), K("form", {
			class: "panel",
			onSubmit: t[6] ||= yc((e) => l("password"), ["prevent"])
		}, [
			K("h2", null, [X(I(fl)), t[13] ||= q("修改密码", -1)]),
			K("label", null, [t[14] ||= q("当前密码", -1), R(K("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[fc, r.value]])]),
			K("label", null, [t[15] ||= q("新密码", -1), R(K("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[fc, i.value]])]),
			K("label", null, [t[16] ||= q("确认新密码", -1), R(K("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[fc, a.value]])]),
			t[17] ||= K("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (U(), W("p", rI, P(c.value), 1)) : J("", !0),
			K("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, iI)
		], 32)])])) : J("", !0);
	}
};
// src/Records.vue
Q();
var oI = {
	key: 0,
	class: "personal stack"
}, sI = { class: "spread" }, cI = ["disabled"], lI = { class: "records-grid" }, uI = { class: "panel" }, dI = {
	"aria-label": "搜索",
	class: "primary"
}, fI = { class: "spread record-count" }, pI = { class: "record-list" }, mI = [
	"aria-pressed",
	"disabled",
	"onClick"
], hI = {
	key: 0,
	class: "spread pager"
}, gI = ["disabled"], _I = ["disabled"], vI = {
	class: "panel record-detail",
	"aria-live": "polite"
}, yI = {
	key: 0,
	role: "alert"
}, bI = { class: "spread" }, xI = { class: "tag" }, SI = { key: 0 }, CI = {
	key: 1,
	class: "turn-links"
}, wI = ["href"], TI = ["onClick", "href"], EI = {
	key: 2,
	class: "follow-options"
}, DI = ["onClick", "disabled"], OI = { class: "tag" }, kI = { key: 0 }, AI = ["disabled", "data-ref"], jI = { key: 0 }, MI = { class: "spread" }, NI = ["disabled"], PI = ["disabled"], FI = {
	key: 2,
	class: "muted"
}, II = {
	key: 3,
	class: "empty"
}, LI = 8, RI = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ F(""), r = /* @__PURE__ */ F([]), i = /* @__PURE__ */ F(0), a = /* @__PURE__ */ F(0), o = /* @__PURE__ */ F(null), s = /* @__PURE__ */ F(null), c = /* @__PURE__ */ F(!1), l = /* @__PURE__ */ F(!1), u = /* @__PURE__ */ F(!1), d = /* @__PURE__ */ F(""), f = lx(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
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
				let n = await ox(() => Px("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !$b(e) && (d.value = e.message);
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
				let o = await ox(() => Px("/api/history?" + new URLSearchParams({
					offset: e,
					limit: LI,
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
				n.current() && !$b(e) && (d.value = e.message);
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
				if (await Px("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: r.signal }), !r.current() || !v()) return;
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && mx(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !$b(e) && hx(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function A(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			yx.value = {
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
			let t = e.context_entity, n = t && fx.value.has(t) ? {
				parent: null,
				topic: t
			} : null, r = g.start();
			u.value = !0;
			try {
				if (!t && e.parent) {
					let { id: t, question: i, topics: a } = await Px("/api/history/" + e.parent.id, void 0, void 0, { signal: r.signal });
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
				yx.value = n, vx.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !$b(e) && hx(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return Ia(() => E(0, t.route.id)), Ba(() => f.dispose()), (e, t) => I(_x)?.role === "user" ? (U(), W("div", oI, [K("div", sI, [t[7] ||= K("div", null, [K("h1", null, "历史问答"), K("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), K("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => k(!0)
		}, [X(I(Vl), { size: 16 }), t[6] ||= q("清空全部 ", -1)], 8, cI)]), K("div", lI, [K("section", uI, [
			K("form", {
				class: "record-search",
				onSubmit: yc(O, ["prevent"])
			}, [R(K("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: O
			}, null, 544), [[fc, n.value]]), K("button", dI, [X(I(Ml), { size: 18 })])], 32),
			K("div", fI, [K("h3", null, [X(I(Ol), { size: 16 }), t[8] ||= q("我的提问", -1)]), K("small", null, "共 " + P(i.value) + " 条", 1)]),
			K("div", pI, [(U(!0), W(Y, null, V(r.value, (e) => (U(), W("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [K("span", null, P(e.parent_id ? "↳ " : "") + P(e.question), 1), K("small", null, P(S(e.created_at)) + " · " + P(x(e.mode)), 1)], 8, mI))), 128))]),
			i.value > LI ? (U(), W("div", hI, [
				K("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - LI)
				}, "上一页", 8, gI),
				K("small", null, P(1 + a.value / LI) + " / " + P(Math.ceil(i.value / LI)), 1),
				K("button", {
					disabled: a.value + LI >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + LI)
				}, " 下一页 ", 8, _I)
			])) : J("", !0)
		]), K("section", vI, [d.value ? (U(), W("div", yI, [K("p", null, P(d.value), 1), K("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (U(), W(Y, { key: 1 }, [
			K("div", bI, [K("span", xI, P(x(s.value.mode)), 1), K("small", null, P(S(s.value.created_at)), 1)]),
			K("h2", null, P(s.value.question), 1),
			s.value.context_entity ? (U(), W("small", SI, "关联术语 · " + P(I(px)(s.value.context_entity)), 1)) : J("", !0),
			s.value.parent || s.value.children.length ? (U(), W("div", CI, [s.value.parent ? (U(), W("a", {
				key: 0,
				onClick: t[4] ||= yc((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + P(s.value.parent.question), 9, wI)) : J("", !0), (U(!0), W(Y, null, V(s.value.children, (e) => (U(), W("a", {
				onClick: yc((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + P(e.question), 9, TI))), 128))])) : J("", !0),
			s.value.topics.length ? (U(), W("div", EI, [t[9] ||= K("small", null, "接着问", -1), (U(!0), W(Y, null, V(s.value.topics, (e) => (U(), W("button", {
				key: e.id,
				onClick: (t) => A(e.id),
				disabled: l.value
			}, [q(P(e.name) + " ", 1), X(I(Vc), { size: 14 })], 8, DI))), 128))])) : J("", !0),
			(U(!0), W(Y, null, V(s.value.responses, (e, t) => (U(), W("article", { key: t }, [K("h3", null, [
				X(I(bl), { size: 17 }),
				q(P(x(e.method)), 1),
				K("span", OI, P(I(Ex)[e.status] || e.status), 1)
			]), (U(!0), W(Y, null, V(e.parts, (t, n) => (U(), W("div", { key: n }, [
				e.parts.length > 1 ? (U(), W("strong", kI, P(n + 1) + ". " + P(t.question), 1)) : J("", !0),
				K("p", null, P(t.answer), 1),
				(U(!0), W(Y, null, V(t.sources, (e) => (U(), W("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [q(P(e.title) + " · 第 " + P(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (U(), G(I(Vc), {
					key: 1,
					size: 13
				})) : (U(), W("span", jI, " · 原版本已失效"))], 8, AI))), 128))
			]))), 128))]))), 128)),
			K("div", MI, [K("button", {
				class: "primary",
				onClick: j,
				disabled: l.value || u.value
			}, [X(I(kl), { size: 15 }), t[10] ||= q("重新提问", -1)], 8, NI), K("button", {
				onClick: t[5] ||= (e) => k(!1),
				disabled: l.value
			}, [X(I(Vl), { size: 15 }), t[11] ||= q("删除记录", -1)], 8, PI)])
		], 64)) : c.value || o.value ? (U(), W("p", FI, "正在读取记录…")) : (U(), W("div", II, [
			X(I(Ol), { size: 42 }),
			K("h2", null, P(I(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= K("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : J("", !0);
	}
};
Q(), Sy();
var zI = {
	key: 0,
	class: "loading"
}, BI = ["inert"], VI = ["href"], HI = { "aria-label": "主导航" }, UI = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], WI = { class: "side-bottom" }, GI = {
	key: 0,
	class: "db-widget"
}, KI = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, qI = { class: "surface" }, JI = { class: "bar" }, YI = ["aria-expanded"], XI = { class: "crumb" }, ZI = { class: "bar-actions" }, QI = ["href", "title"], $I = ["title"], eL = ["aria-label"], tL = { id: "main" }, nL = {
	key: 0,
	class: "panel"
}, rL = {
	key: 1,
	class: "loading"
}, iL = { class: "disclaimer" }, aL = { id: "inside" }, oL = { class: "muted" }, sL = { class: "tag" }, cL = { class: "muted" }, lL = {
	key: 0,
	class: "muted"
}, uL = { class: "muted" }, dL = { class: "row" }, fL = ["href"], pL = ["href"], mL = {
	key: 2,
	class: "muted"
}, hL = { role: "status" }, gL = /*#__PURE__*/ Vx({
	__name: "App",
	setup(e) {
		let t = Z(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					bl
				],
				[
					"wiki",
					"术语百科",
					Wc
				],
				[
					"books",
					"教材库",
					pl
				],
				[
					"network",
					"知识图谱",
					Gl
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
			], ..._x.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				ll
			], [
				"admin",
				"资料维护",
				Nl
			]] : []]],
			["我的空间", _x.value ? [..._x.value.role === "user" ? [[
				"history",
				"历史问答",
				Ol
			]] : [], [
				"profile",
				"个人中心",
				Wl
			]] : [[
				"login",
				"登录 / 注册",
				_l
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ F(location.hash), i = Z(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = _x.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: _x.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !_x.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: CE,
			wiki: tD,
			books: zD,
			ecg: mO,
			network: WO,
			admin: DM,
			"admin-eval": zF,
			profile: aI,
			history: RI,
			eval: _O
		};
		function s(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let c = Z(() => i.value.page === "login"), l = Z(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), u = /* @__PURE__ */ F(""), d = null, f = Z(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), p = Z(() => f.value[1].find(([e]) => e === i.value.page)[1]), m = /* @__PURE__ */ F(!1), h = window.matchMedia("(max-width: 860px)"), g = /* @__PURE__ */ F(h.matches), _ = /* @__PURE__ */ F(!1), v = /* @__PURE__ */ F(!1), y = Z(() => g.value ? v.value ? "关闭导航" : "打开导航" : _.value ? "展开侧栏" : "收起侧栏");
		function b() {
			g.value = h.matches, v.value = !1;
		}
		let x = /* @__PURE__ */ F(localStorage.getItem("heartqa.motion") === "off");
		z(x, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let S = /* @__PURE__ */ F(localStorage.getItem("heartqa.theme") === "night");
		z(S, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let C = /* @__PURE__ */ F(!1), w = /* @__PURE__ */ F(""), T = /* @__PURE__ */ F(!1), E = /* @__PURE__ */ Ct(null), D = /* @__PURE__ */ F(""), O = /* @__PURE__ */ F(!1), k = Z(() => VC(E.value?.url)), A = Z(() => HC(E.value?.reading_url)), j = Z(() => !!E.value?.url && !k.value || !!E.value?.reading_url && !A.value), M = lx(), N = M.channel(), ee = 0;
		async function te(e) {
			let t = N.start(), n = ++ee;
			if (E.value = null, D.value = "", O.value = !e, T.value = !0, !e) t.end();
			else try {
				let r = await Px("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === ee && T.value && (E.value = r);
			} catch (e) {
				t.current() && n === ee && T.value && !$b(e) && (D.value = e.message);
			}
		}
		function ne() {
			T.value = !1, ee++, N.cancel();
		}
		function re(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && te(t);
		}
		async function ie() {
			w.value = "";
			try {
				await Bx(), C.value = !0;
			} catch (e) {
				w.value = e.message;
			}
		}
		function ae() {
			v.value = !1, ne(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), C.value && Bx().catch(hx);
		}
		function oe(e) {
			e.key === "Escape" && (v.value = !1);
		}
		return z(p, (e) => document.title = e + " · 心知", { immediate: !0 }), Ia(() => {
			window.addEventListener("hashchange", ae), window.addEventListener("keydown", oe), h.addEventListener("change", b), d = RC(), Sx().catch(hx).finally(() => {
				m.value = !0, ie();
			});
		}), Ba(() => {
			M.dispose(), window.removeEventListener("hashchange", ae), window.removeEventListener("keydown", oe), h.removeEventListener("change", b), d?.();
		}), (e, d) => (U(), G(I(xy), {
			"delay-duration": 350,
			"skip-delay-duration": 600
		}, {
			default: L(() => [
				X(LS, {
					dark: S.value,
					quiet: x.value,
					mode: l.value,
					onRenderer: d[0] ||= (e) => u.value = e
				}, null, 8, [
					"dark",
					"quiet",
					"mode"
				]),
				m.value ? c.value ? (U(), G(DS, {
					key: 1,
					quiet: x.value,
					dark: S.value,
					onTheme: d[1] ||= (e) => S.value = !S.value
				}, null, 8, ["quiet", "dark"])) : (U(), W("div", {
					key: 2,
					class: o(["shell", {
						collapsed: _.value && !g.value,
						drawer: v.value
					}]),
					onClick: re
				}, [
					v.value ? (U(), W("div", {
						key: 0,
						class: "veil",
						onClick: d[2] ||= (e) => v.value = !1
					})) : J("", !0),
					K("aside", {
						class: "side",
						id: "sidebar",
						inert: g.value && !v.value
					}, [
						K("a", {
							class: "wordmark",
							href: s("ask"),
							onClick: d[3] ||= (e) => v.value = !1
						}, [X(Gx), d[10] ||= K("span", null, [q("心知 "), K("em", null, "HeartQA")], -1)], 8, VI),
						K("nav", HI, [(U(!0), W(Y, null, V(t.value, ([e, t]) => (U(), W("section", { key: e }, [K("h3", null, P(e), 1), (U(!0), W(Y, null, V(t, ([e, t, n]) => (U(), W("a", {
							key: e,
							href: s(e),
							onClick: d[4] ||= (e) => v.value = !1,
							title: t,
							"aria-label": t,
							"aria-current": i.value.page === e ? "page" : void 0
						}, [(U(), G(kr(n), { size: 20 })), K("span", null, P(t), 1)], 8, UI))), 128))]))), 128))]),
						K("div", WI, [I(ux).inventory ? (U(), W("section", GI, [K("h3", null, [X(I(rl), { size: 16 }), d[11] ||= q("本地知识库", -1)]), (U(!0), W(Y, null, V([
							["知识实体", I(ux).inventory.entities],
							["图谱关系", I(ux).inventory.relations],
							["证据段落", I(ux).inventory.passages]
						], ([e, t]) => (U(), W("p", { key: e }, [K("span", null, P(e), 1), K("b", null, [X(I(MC), {
							value: t,
							locales: "en-US",
							animated: !x.value,
							"aria-label": t.toLocaleString("en-US")
						}, null, 8, [
							"value",
							"animated",
							"aria-label"
						])])]))), 128))])) : J("", !0), K("a", KI, [
							X(I(Uc), { size: 18 }),
							d[12] ||= K("span", null, "接口文档", -1),
							X(I(Vc), { size: 15 })
						])])
					], 8, BI),
					K("div", qI, [
						K("header", JI, [
							X($x, { text: y.value }, {
								default: L(() => [K("button", {
									class: "plain",
									"aria-label": "切换侧栏",
									"aria-controls": "sidebar",
									"aria-expanded": g.value ? v.value : !_.value,
									onClick: d[5] ||= (e) => g.value ? v.value = !v.value : _.value = !_.value
								}, [X(I(Sl), { size: 19 })], 8, YI)]),
								_: 1
							}, 8, ["text"]),
							K("div", XI, [
								K("span", null, P(f.value[0]), 1),
								X(I($c), { size: 15 }),
								K("strong", null, P(p.value), 1)
							]),
							K("div", ZI, [
								X(FC, {
									groups: t.value,
									href: s
								}, null, 8, ["groups"]),
								K("a", {
									class: "account-link",
									href: s(I(_x) ? "profile" : "login"),
									title: I(_x)?.username || "登录 / 注册"
								}, [X(I(Wl), { size: 16 }), K("span", null, P(I(_x)?.nickname || "登录"), 1)], 8, QI),
								u.value && u.value !== "css" ? (U(), W("span", {
									key: 0,
									class: "gpu-pill",
									title: "液态玻璃着色器后端：" + u.value.toUpperCase()
								}, [d[13] ||= K("i", null, null, -1), q(P(x.value ? "静谧" : u.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, $I)) : J("", !0),
								K("span", { class: o(["online", { offline: I(ux).neo4j !== "ready" }]) }, [d[14] ||= K("i", null, null, -1), q(P(I(ux).neo4j === "ready" ? "图谱在线" : C.value ? "文档模式" : "连接中"), 1)], 2),
								X($x, { text: S.value ? "浅色模式" : "深色模式" }, {
									default: L(() => [K("button", {
										class: "plain",
										onClick: d[6] ||= (e) => S.value = !S.value,
										"aria-label": S.value ? "浅色模式" : "深色模式"
									}, [(U(), G(kr(S.value ? I(Bl) : I(xl)), { size: 19 }))], 8, eL)]),
									_: 1
								}, 8, ["text"]),
								X($x, { text: "使用说明" }, {
									default: L(() => [K("button", {
										class: "plain",
										"aria-label": "使用说明",
										onClick: d[7] ||= (e) => te()
									}, [X(I(tl), { size: 20 })])]),
									_: 1
								})
							])
						]),
						K("main", tL, [!C.value && w.value ? (U(), W("section", nL, [K("p", null, P(w.value), 1), K("button", { onClick: ie }, "重新连接")])) : C.value ? J("", !0) : (U(), W("div", rL, [X(I(Lc), { class: "breath" }), d[15] ||= q(" 正在连接本地知识库…", -1)])), X(Hs, {
							name: "page",
							mode: "out-in"
						}, {
							default: L(() => [C.value ? (U(), G(kr(a[i.value.page]), {
								key: I(n) || r.value,
								route: i.value
							}, null, 8, ["route"])) : J("", !0)]),
							_: 1
						})]),
						K("footer", iL, [
							X(I(Pl), { size: 15 }),
							d[16] ||= q("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
							d[17] ||= K("a", {
								href: "https://obophenotype.github.io/human-phenotype-ontology/",
								target: "_blank",
								rel: "noopener"
							}, "HPO 2026-12-09 ↗", -1)
						])
					]),
					X(I(Mp), {
						open: T.value,
						"onUpdate:open": d[9] ||= (e) => !e && ne()
					}, {
						default: L(() => [X(I(Bm), null, {
							default: L(() => [X(I(Rm), { class: "reference-overlay" }), X(I(Im), {
								id: "details",
								class: "reference-modal",
								"aria-describedby": void 0
							}, {
								default: L(() => [K("div", aL, [X(I(Np), {
									class: "plain close",
									"aria-label": "关闭"
								}, {
									default: L(() => [X(I(Kl), { size: 20 })]),
									_: 1
								}), O.value ? (U(), W(Y, { key: 0 }, [
									X(I(Vm), null, {
										default: L(() => [...d[18] ||= [q("使用心知", -1)]]),
										_: 1
									}),
									K("label", null, [R(K("input", {
										type: "checkbox",
										"onUpdate:modelValue": d[8] ||= (e) => x.value = e
									}, null, 512), [[pc, x.value]]), d[19] ||= q(" 减少动画效果", -1)]),
									d[20] ||= K("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
									d[21] ||= K("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
									d[22] ||= K("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
									K("p", oL, " 本机已发布 " + P(I(ux).published_sources) + " 条来源记录，包含 " + P(I(ux).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
								], 64)) : E.value ? (U(), W(Y, { key: 1 }, [
									K("span", sL, P(E.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
									X(I(Vm), null, {
										default: L(() => [q(P(E.value.title), 1)]),
										_: 1
									}),
									K("p", cL, P(E.value.publisher) + " / " + P(E.value.section), 1),
									d[25] ||= K("h3", { class: "line" }, "知识摘要", -1),
									K("p", null, P(E.value.summary), 1),
									d[26] ||= K("h3", null, "原文短摘", -1),
									K("blockquote", null, P(E.value.excerpt), 1),
									E.value.source.startsWith("hpo_") ? (U(), W("p", lL, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : J("", !0),
									K("p", uL, [
										q(" 资料版本 v" + P(E.value.version) + " · 第 " + P(E.value.id.split(".").pop()) + " 段", 1),
										d[23] ||= K("br", null, null, -1),
										q("版本编号　" + P(E.value.revision), 1)
									]),
									K("div", dL, [
										A.value ? (U(), W("a", {
											key: 0,
											class: "btn",
											href: A.value
										}, "对照教材原段", 8, fL)) : J("", !0),
										k.value ? (U(), W("a", {
											key: 1,
											class: "primary btn",
											target: "_blank",
											rel: "noreferrer",
											href: k.value
										}, [d[24] ||= q("访问来源网站 ", -1), X(I(al), { size: 15 })], 8, pL)) : J("", !0),
										j.value ? (U(), W("span", mL, "来源链接不符合 HTTPS 安全规则，未显示。")) : J("", !0)
									])
								], 64)) : (U(), W(Y, { key: 2 }, [X(I(Vm), null, {
									default: L(() => [...d[27] ||= [q("引用详情", -1)]]),
									_: 1
								}), K("p", hL, P(D.value || "正在回读当前发布版本…"), 1)], 64))])]),
								_: 1
							})]),
							_: 1
						})]),
						_: 1
					}, 8, ["open"])
				], 2)) : (U(), W("div", zI, "正在连接心知…")),
				X(I(Zb), {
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
}, [["__scopeId", "data-v-3841137c"]]);
Q(), wc(gL).mount("#app");
