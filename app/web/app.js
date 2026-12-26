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
	return e.replace(Te, (e) => e.startsWith("/*") ? "" : e).split(Ce).forEach((e) => {
		if (e) {
			let n = e.split(we);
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
	if (r || i || (r = ee(e), i = ee(t), r || i)) return r && i ? u(e, t, n) : !1;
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
	let r = O(e), i = O(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = j(e), i = j(t), r || i ? e === t : (r = E(e), i = E(t), r || i ? r && i ? f(e, t, n, l) : !1 : (r = M(e), i = M(t), r || i ? !r || !i ? !1 : f(e, t, n, d) : String(e) === String(t))));
}
function m(e, t) {
	return e.findIndex((e) => p(e, t));
}
function h(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? re(e) : String(e);
}
var g, _, v, y, b, x, S, C, w, T, E, D, ee, O, k, A, j, M, te, ne, re, ie, ae, oe, se, ce, le, ue, de, fe, pe, me, he, ge, _e, ve, ye, be, xe, Se, Ce, we, Te, Ee, De, Oe, N, ke, Ae, je = t((() => {
	g = {}, _ = [], v = () => {}, y = () => !1, b = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), x = (e) => e.startsWith("onUpdate:"), S = Object.assign, C = (e, t) => {
		let n = e.indexOf(t);
		n > -1 && e.splice(n, 1);
	}, w = Object.prototype.hasOwnProperty, T = (e, t) => w.call(e, t), E = Array.isArray, D = (e) => re(e) === "[object Map]", ee = (e) => re(e) === "[object Set]", O = (e) => re(e) === "[object Date]", k = (e) => typeof e == "function", A = (e) => typeof e == "string", j = (e) => typeof e == "symbol", M = (e) => typeof e == "object" && !!e, te = (e) => (M(e) || k(e)) && k(e.then) && k(e.catch), ne = Object.prototype.toString, re = (e) => ne.call(e), ie = (e) => re(e).slice(8, -1), ae = (e) => re(e) === "[object Object]", oe = (e) => A(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, se = /* @__PURE__ */ r(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), ce = 1e4, le = (e) => {
		let t = /* @__PURE__ */ Object.create(null), n = 0;
		return ((r) => {
			let i = t[r];
			return i === void 0 ? (++n > ce && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
		});
	}, ue = /-\w/g, de = /* @__PURE__ */ le((e) => e.replace(ue, (e) => e.slice(1).toUpperCase())), fe = /\B([A-Z])/g, pe = /* @__PURE__ */ le((e) => e.replace(fe, "-$1").toLowerCase()), me = /* @__PURE__ */ le((e) => e.charAt(0).toUpperCase() + e.slice(1)), he = /* @__PURE__ */ le((e) => e ? `on${me(e)}` : ""), ge = (e, t) => !Object.is(e, t), _e = (e, ...t) => {
		for (let n = 0; n < e.length; n++) e[n](...t);
	}, ve = (e, t, n, r = !1) => {
		Object.defineProperty(e, t, {
			configurable: !0,
			enumerable: !1,
			writable: r,
			value: n
		});
	}, ye = (e) => {
		let t = parseFloat(e);
		return isNaN(t) ? e : t;
	}, be = (e) => {
		let t = A(e) ? Number(e) : NaN;
		return isNaN(t) ? e : t;
	}, Se = () => xe ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {}, Ce = /;(?![^(]*\))/g, we = /:([^]+)/, Te = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g, Ee = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", De = /* @__PURE__ */ r(Ee), Oe = (e) => !!(e && e.__v_isRef === !0), N = (e) => A(e) ? e : e == null ? "" : E(e) || M(e) && (e.toString === ne || !k(e.toString)) ? Oe(e) ? N(e.value) : JSON.stringify(e, ke, 2) : String(e), ke = (e, t) => Oe(t) ? ke(e, t.value) : D(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[Ae(t, r) + " =>"] = n, e), {}) } : ee(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => Ae(e)) } : j(t) ? Ae(t) : M(t) && !E(t) && !ae(t) ? String(t) : t, Ae = (e, t = "") => j(e) ? `Symbol(${e.description ?? t})` : e;
}));
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
function Me(e) {
	return new Rt(e);
}
function Ne() {
	return Lt;
}
function Pe(e, t = !1) {
	Lt && (Lt.active ? Lt.cleanups.push(e) : e());
}
function Fe(e, t = !1) {
	e.flags |= 8, t ? (e.next = Wt, Wt = e) : (e.next = Ut, Ut = e);
}
function Ie() {
	Ht++;
}
function Le() {
	if (--Ht > 0) return;
	if (Wt) {
		let e = Wt;
		for (Wt = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Ut;) {
		let t = Ut;
		for (Ut = void 0; t;) {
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
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === qt) || (e.globalVersion = qt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !Be(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = zt, r = Gt;
	zt = e, Gt = !0;
	try {
		Re(e);
		let n = e.fn(e._value);
		(t.version === 0 || ge(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		zt = n, Gt = r, ze(e), e.flags &= -3;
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
function We() {
	Kt.push(Gt), Gt = !1;
}
function Ge() {
	let e = Kt.pop();
	Gt = e === void 0 || e;
}
function Ke(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = zt;
		zt = void 0;
		try {
			t();
		} finally {
			zt = e;
		}
	}
}
function qe(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) qe(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
function Je(e, t, n) {
	if (Gt && zt) {
		let t = Xt.get(e);
		t || Xt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new Yt()), r.map = t, r.key = n), r.track();
	}
}
function Ye(e, t, n, r, i, a) {
	let o = Xt.get(e);
	if (!o) {
		qt++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (Ie(), t === "clear") o.forEach(s);
	else {
		let i = E(e), a = i && oe(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === $t || !j(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get($t)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(Zt)), D(e) && s(o.get(Qt)));
				break;
			case "delete":
				i || (s(o.get(Zt)), D(e) && s(o.get(Qt)));
				break;
			case "set": D(e) && s(o.get(Zt));
		}
	}
	Le();
}
function Xe(e, t) {
	let n = Xt.get(e);
	return n && n.get(t);
}
function Ze(e) {
	let t = /* @__PURE__ */ xt(e);
	return t === e || (Je(t, "iterate", $t), /* @__PURE__ */ yt(e)) ? t : /* @__PURE__ */ vt(e) ? /* @__PURE__ */ _t(e) ? t.map((e) => Cn(Sn(e))) : t.map(Cn) : t.map(Sn);
}
function Qe(e) {
	return Je(e = /* @__PURE__ */ xt(e), "iterate", $t), e;
}
function $e(e, t) {
	return /* @__PURE__ */ vt(e) ? Cn(/* @__PURE__ */ _t(e) ? Sn(t) : t) : Sn(t);
}
function et(e, t, n) {
	let r = Qe(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ yt(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => tt(a.next(), n), i !== tn[t] && Object.defineProperties(e, {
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
		a._next = a.next, a.next = () => tt(a._next(), n);
	}
	return a;
}
function tt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
function nt(e, t, n, r, i, a) {
	let o = Qe(e), s = o !== e && !/* @__PURE__ */ yt(e), c = o[t];
	if (c !== tn[t]) {
		let t = c.apply(e, a);
		return s ? Sn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, $e(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function rt(e, t, n, r) {
	let i = Qe(e), a = i !== e && !/* @__PURE__ */ yt(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = $e(e, t)), n.call(this, t, $e(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? $e(e, c) : c;
}
function it(e, t, n) {
	let r = /* @__PURE__ */ xt(e);
	Je(r, "iterate", $t);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ bt(n[0]) ? (n[0] = /* @__PURE__ */ xt(n[0]), r[t](...n)) : i;
}
function at(e, t, n = []) {
	We(), Ie();
	let r = (/* @__PURE__ */ xt(e))[t].apply(e, n);
	return Le(), Ge(), r;
}
function ot(e) {
	j(e) || (e = String(e));
	let t = /* @__PURE__ */ xt(this);
	return Je(t, "has", e), t.hasOwnProperty(e);
}
function st(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ xt(i), o = D(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), u = n ? fn : t ? Cn : Sn;
		return !t && Je(a, "iterate", c ? Qt : Zt), S(Object.create(l), { next() {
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
function ct(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function lt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ xt(r), a = /* @__PURE__ */ xt(n);
			e || (ge(n, a) && Je(i, "get", n), Je(i, "get", a));
			let { has: o } = pn(i), s = t ? fn : e ? Cn : Sn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && Je(/* @__PURE__ */ xt(t), "iterate", Zt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ xt(n), i = /* @__PURE__ */ xt(t);
			return e || (ge(t, i) && Je(r, "has", t), Je(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ xt(a), s = t ? fn : e ? Cn : Sn;
			return !e && Je(o, "iterate", Zt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return S(n, e ? {
		add: ct("add"),
		set: ct("set"),
		delete: ct("delete"),
		clear: ct("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ xt(this), r = pn(n), i = /* @__PURE__ */ xt(e), a = !t && !/* @__PURE__ */ yt(e) && !/* @__PURE__ */ vt(e) ? i : e;
			return r.has.call(n, a) || ge(e, a) && r.has.call(n, e) || ge(i, a) && r.has.call(n, i) || (n.add(a), Ye(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ yt(n) || /* @__PURE__ */ vt(n) || (n = /* @__PURE__ */ xt(n));
			let r = /* @__PURE__ */ xt(this), { has: i, get: a } = pn(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ xt(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? ge(n, s) && Ye(r, "set", e, n, s) : Ye(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ xt(this), { has: n, get: r } = pn(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ xt(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Ye(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ xt(this), t = e.size !== 0, n = e.clear();
			return t && Ye(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = st(r, e, t);
	}), n;
}
function ut(e, t) {
	let n = lt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(T(n, i) && i in r ? n : r, i, a);
}
function dt(e) {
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
function ft(e) {
	return /* @__PURE__ */ vt(e) ? e : gt(e, !1, cn, mn, vn);
}
// @__NO_SIDE_EFFECTS__
function pt(e) {
	return gt(e, !1, un, hn, yn);
}
// @__NO_SIDE_EFFECTS__
function mt(e) {
	return gt(e, !0, ln, gn, bn);
}
// @__NO_SIDE_EFFECTS__
function ht(e) {
	return gt(e, !0, dn, _n, xn);
}
function gt(e, t, n, r, i) {
	if (!M(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = dt(ie(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function _t(e) {
	return /* @__PURE__ */ vt(e) ? /* @__PURE__ */ _t(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function vt(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function yt(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function bt(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function xt(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ xt(t) : e;
}
function St(e) {
	return !T(e, "__v_skip") && Object.isExtensible(e) && ve(e, "__v_skip", !0), e;
}
// @__NO_SIDE_EFFECTS__
function Ct(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function P(e) {
	return Tt(e, !1);
}
// @__NO_SIDE_EFFECTS__
function wt(e) {
	return Tt(e, !0);
}
function Tt(e, t) {
	return /* @__PURE__ */ Ct(e) ? e : new wn(e, t);
}
function Et(e) {
	e.dep && e.dep.trigger();
}
function F(e) {
	return /* @__PURE__ */ Ct(e) ? e.value : e;
}
function Dt(e) {
	return k(e) ? e() : F(e);
}
function Ot(e) {
	return /* @__PURE__ */ _t(e) ? e : new Proxy(e, Tn);
}
function kt(e) {
	return new En(e);
}
// @__NO_SIDE_EFFECTS__
function At(e) {
	let t = E(e) ? Array(e.length) : {};
	for (let n in e) t[n] = Mt(e, n);
	return t;
}
// @__NO_SIDE_EFFECTS__
function jt(e, t, n) {
	return /* @__PURE__ */ Ct(e) ? e : k(e) ? new On(e) : M(e) && arguments.length > 1 ? Mt(e, t, n) : /* @__PURE__ */ P(e);
}
function Mt(e, t, n) {
	return new Dn(e, t, n);
}
// @__NO_SIDE_EFFECTS__
function Nt(e, t, n = !1) {
	let r, i;
	return k(e) ? r = e : (r = e.get, i = e.set), new kn(r, i, n);
}
function Pt(e, t = !1, n = Mn) {
	if (n) {
		let t = jn.get(n);
		t || jn.set(n, t = []), t.push(e);
	}
}
function Ft(e, t, n = g) {
	let { immediate: r, deep: i, once: a, scheduler: o, augmentJob: s, call: c } = n, l = (e) => i ? e : /* @__PURE__ */ yt(e) || i === !1 || i === 0 ? It(e, 1) : It(e), u, d, f, p, m = !1, h = !1;
	if (/* @__PURE__ */ Ct(e) ? (d = () => e.value, m = /* @__PURE__ */ yt(e)) : /* @__PURE__ */ _t(e) ? (d = () => l(e), m = !0) : E(e) ? (h = !0, m = e.some((e) => /* @__PURE__ */ _t(e) || /* @__PURE__ */ yt(e)), d = () => e.map((e) => {
		if (/* @__PURE__ */ Ct(e)) return e.value;
		if (/* @__PURE__ */ _t(e)) return l(e);
		if (k(e)) return c ? c(e, 2) : e();
	})) : d = k(e) ? t ? c ? () => c(e, 2) : e : () => {
		if (f) {
			We();
			try {
				f();
			} finally {
				Ge();
			}
		}
		let t = Mn;
		Mn = u;
		try {
			return c ? c(e, 3, [p]) : e(p);
		} finally {
			Mn = t;
		}
	} : v, t && i) {
		let e = d, t = i === !0 ? Infinity : i;
		d = () => It(e(), t);
	}
	let _ = Ne(), y = () => {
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
	let b = h ? Array(e.length).fill(An) : An, x = (e) => {
		if (u.flags & 1 && (u.dirty || e)) {
			if (t) {
				let n = u.run();
				if (e || i || m || (h ? n.some((e, t) => ge(e, b[t])) : ge(n, b))) {
					let e = Mn;
					We();
					try {
						f && f(), Mn = u;
						let e = [
							n,
							b === An ? void 0 : h && b[0] === An ? [] : b,
							p
						];
						b = n, c ? c(t, 3, e) : t(...e);
					} finally {
						Mn = e, Ge();
					}
				}
			} else u.run();
		}
	};
	return s && s(x), u = new Vt(d), u.scheduler = o ? () => o(x, !1) : x, p = (e) => Pt(e, !1, u), f = u.onStop = () => {
		let e = jn.get(u);
		if (e) {
			if (c) c(e, 4);
			else for (let t of e) t();
			jn.delete(u);
		}
	}, t ? r ? x(!0) : b = u.run() : o ? o(x.bind(null, !0), !0) : u.run(), y.pause = u.pause.bind(u), y.resume = u.resume.bind(u), y.stop = y, y;
}
function It(e, t = Infinity, n) {
	if (t <= 0 || !M(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ Ct(e)) It(e.value, t, n);
	else if (E(e)) for (let r = 0; r < e.length; r++) It(e[r], t, n);
	else if (ee(e) || D(e)) e.forEach((e) => {
		It(e, t, n);
	});
	else if (ae(e)) {
		for (let r in e) It(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && It(e[r], t, n);
	}
	return e;
}
var Lt, Rt, zt, Bt, Vt, Ht, Ut, Wt, Gt, Kt, qt, Jt, Yt, Xt, Zt, Qt, $t, en, tn, nn, rn, an, on, sn, cn, ln, un, dn, fn, pn, mn, hn, gn, _n, vn, yn, bn, xn, Sn, Cn, wn, Tn, En, Dn, On, kn, An, jn, Mn, Nn = t((() => {
	je(), Rt = class {
		constructor(e = !1) {
			this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && Lt && (Lt.active ? (this.parent = Lt, this.index = (Lt.scopes || (Lt.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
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
				let t = Lt;
				try {
					return Lt = this, e();
				} finally {
					Lt = t;
				}
			}
		}
		on() {
			++this._on === 1 && (this.prevScope = Lt, Lt = this);
		}
		off() {
			if (this._on > 0 && --this._on === 0) {
				if (Lt === this) Lt = this.prevScope;
				else {
					let e = Lt;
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
	}, Bt = /* @__PURE__ */ new WeakSet(), Vt = class {
		constructor(e) {
			this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, Lt && (Lt.active ? Lt.effects.push(this) : this.flags &= -2);
		}
		pause() {
			this.flags |= 64;
		}
		resume() {
			this.flags & 64 && (this.flags &= -65, Bt.has(this) && (Bt.delete(this), this.trigger()));
		}
		notify() {
			this.flags & 2 && !(this.flags & 32) || this.flags & 8 || Fe(this);
		}
		run() {
			if (!(this.flags & 1)) return this.fn();
			this.flags |= 2, Ke(this), Re(this);
			let e = zt, t = Gt;
			zt = this, Gt = !0;
			try {
				return this.fn();
			} finally {
				ze(this), zt = e, Gt = t, this.flags &= -3;
			}
		}
		stop() {
			if (this.flags & 1) {
				for (let e = this.deps; e; e = e.nextDep) He(e);
				this.deps = this.depsTail = void 0, Ke(this), this.onStop && this.onStop(), this.flags &= -2;
			}
		}
		trigger() {
			this.flags & 64 ? Bt.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
		}
		runIfDirty() {
			Be(this) && this.run();
		}
		get dirty() {
			return Be(this);
		}
	}, Ht = 0, Gt = !0, Kt = [], qt = 0, Jt = class {
		constructor(e, t) {
			this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
		}
	}, Yt = class {
		constructor(e) {
			this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
		}
		track(e) {
			if (!zt || !Gt || zt === this.computed) return;
			let t = this.activeLink;
			if (t === void 0 || t.sub !== zt) t = this.activeLink = new Jt(zt, this), zt.deps ? (t.prevDep = zt.depsTail, zt.depsTail.nextDep = t, zt.depsTail = t) : zt.deps = zt.depsTail = t, qe(t);
			else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
				let e = t.nextDep;
				e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = zt.depsTail, t.nextDep = void 0, zt.depsTail.nextDep = t, zt.depsTail = t, zt.deps === t && (zt.deps = e);
			}
			return t;
		}
		trigger(e) {
			this.version++, qt++, this.notify(e);
		}
		notify(e) {
			Ie();
			try {
				for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
			} finally {
				Le();
			}
		}
	}, Xt = /* @__PURE__ */ new WeakMap(), Zt = /* @__PURE__ */ Symbol(""), Qt = /* @__PURE__ */ Symbol(""), $t = /* @__PURE__ */ Symbol(""), en = {
		__proto__: null,
		[Symbol.iterator]() {
			return et(this, Symbol.iterator, (e) => $e(this, e));
		},
		concat(...e) {
			return Ze(this).concat(...e.map((e) => E(e) ? Ze(e) : e));
		},
		entries() {
			return et(this, "entries", (e) => (e[1] = $e(this, e[1]), e));
		},
		every(e, t) {
			return nt(this, "every", e, t, void 0, arguments);
		},
		filter(e, t) {
			return nt(this, "filter", e, t, (e) => e.map((e) => $e(this, e)), arguments);
		},
		find(e, t) {
			return nt(this, "find", e, t, (e) => $e(this, e), arguments);
		},
		findIndex(e, t) {
			return nt(this, "findIndex", e, t, void 0, arguments);
		},
		findLast(e, t) {
			return nt(this, "findLast", e, t, (e) => $e(this, e), arguments);
		},
		findLastIndex(e, t) {
			return nt(this, "findLastIndex", e, t, void 0, arguments);
		},
		forEach(e, t) {
			return nt(this, "forEach", e, t, void 0, arguments);
		},
		includes(...e) {
			return it(this, "includes", e);
		},
		indexOf(...e) {
			return it(this, "indexOf", e);
		},
		join(e) {
			return Ze(this).join(e);
		},
		lastIndexOf(...e) {
			return it(this, "lastIndexOf", e);
		},
		map(e, t) {
			return nt(this, "map", e, t, void 0, arguments);
		},
		pop() {
			return at(this, "pop");
		},
		push(...e) {
			return at(this, "push", e);
		},
		reduce(e, ...t) {
			return rt(this, "reduce", e, t);
		},
		reduceRight(e, ...t) {
			return rt(this, "reduceRight", e, t);
		},
		shift() {
			return at(this, "shift");
		},
		some(e, t) {
			return nt(this, "some", e, t, void 0, arguments);
		},
		splice(...e) {
			return at(this, "splice", e);
		},
		toReversed() {
			return Ze(this).toReversed();
		},
		toSorted(e) {
			return Ze(this).toSorted(e);
		},
		toSpliced(...e) {
			return Ze(this).toSpliced(...e);
		},
		unshift(...e) {
			return at(this, "unshift", e);
		},
		values() {
			return et(this, "values", (e) => $e(this, e));
		}
	}, tn = Array.prototype, nn = /* @__PURE__ */ r("__proto__,__v_isRef,__isVue"), rn = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(j)), an = class {
		constructor(e = !1, t = !1) {
			this._isReadonly = e, this._isShallow = t;
		}
		get(e, t, n) {
			if (t === "__v_skip") return e.__v_skip;
			let r = this._isReadonly, i = this._isShallow;
			if (t === "__v_isReactive") return !r;
			if (t === "__v_isReadonly") return r;
			if (t === "__v_isShallow") return i;
			if (t === "__v_raw") return n === (r ? i ? xn : bn : i ? yn : vn).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
			let a = E(e);
			if (!r) {
				let e;
				if (a && (e = en[t])) return e;
				if (t === "hasOwnProperty") return ot;
			}
			let o = Reflect.get(e, t, /* @__PURE__ */ Ct(e) ? e : n);
			if ((j(t) ? rn.has(t) : nn(t)) || (r || Je(e, "get", t), i)) return o;
			if (/* @__PURE__ */ Ct(o)) {
				let e = a && oe(t) ? o : o.value;
				return r && M(e) ? /* @__PURE__ */ mt(e) : e;
			}
			return M(o) ? r ? /* @__PURE__ */ mt(o) : /* @__PURE__ */ ft(o) : o;
		}
	}, on = class extends an {
		constructor(e = !1) {
			super(!1, e);
		}
		set(e, t, n, r) {
			let i = e[t], a = E(e) && oe(t);
			if (!this._isShallow) {
				let e = /* @__PURE__ */ vt(i);
				if (!/* @__PURE__ */ yt(n) && !/* @__PURE__ */ vt(n) && (i = /* @__PURE__ */ xt(i), n = /* @__PURE__ */ xt(n)), !a && /* @__PURE__ */ Ct(i) && !/* @__PURE__ */ Ct(n)) return e || (i.value = n), !0;
			}
			let o = a ? Number(t) < e.length : T(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ Ct(e) ? e : r);
			return e === /* @__PURE__ */ xt(r) && s && (o ? ge(n, i) && Ye(e, "set", t, n, i) : Ye(e, "add", t, n)), s;
		}
		deleteProperty(e, t) {
			let n = T(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
			return i && n && Ye(e, "delete", t, void 0, r), i;
		}
		has(e, t) {
			let n = Reflect.has(e, t);
			return j(t) && rn.has(t) || Je(e, "has", t), n;
		}
		ownKeys(e) {
			return Je(e, "iterate", E(e) ? "length" : Zt), Reflect.ownKeys(e);
		}
	}, sn = class extends an {
		constructor(e = !1) {
			super(!0, e);
		}
		set(e, t) {
			return !0;
		}
		deleteProperty(e, t) {
			return !0;
		}
	}, cn = /* @__PURE__ */ new on(), ln = /* @__PURE__ */ new sn(), un = /* @__PURE__ */ new on(!0), dn = /* @__PURE__ */ new sn(!0), fn = (e) => e, pn = (e) => Reflect.getPrototypeOf(e), mn = { get: /* @__PURE__ */ ut(!1, !1) }, hn = { get: /* @__PURE__ */ ut(!1, !0) }, gn = { get: /* @__PURE__ */ ut(!0, !1) }, _n = { get: /* @__PURE__ */ ut(!0, !0) }, vn = /* @__PURE__ */ new WeakMap(), yn = /* @__PURE__ */ new WeakMap(), bn = /* @__PURE__ */ new WeakMap(), xn = /* @__PURE__ */ new WeakMap(), Sn = (e) => M(e) ? /* @__PURE__ */ ft(e) : e, Cn = (e) => M(e) ? /* @__PURE__ */ mt(e) : e, wn = class {
		constructor(e, t) {
			this.dep = new Yt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ xt(e), this._value = t ? e : Sn(e), this.__v_isShallow = t;
		}
		get value() {
			return this.dep.track(), this._value;
		}
		set value(e) {
			let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ yt(e) || /* @__PURE__ */ vt(e);
			e = n ? e : /* @__PURE__ */ xt(e), ge(e, t) && (this._rawValue = e, this._value = n ? e : Sn(e), this.dep.trigger());
		}
	}, Tn = {
		get: (e, t, n) => t === "__v_raw" ? e : F(Reflect.get(e, t, n)),
		set: (e, t, n, r) => {
			let i = e[t];
			return /* @__PURE__ */ Ct(i) && !/* @__PURE__ */ Ct(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
		}
	}, En = class {
		constructor(e) {
			this.__v_isRef = !0, this._value = void 0;
			let t = this.dep = new Yt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
			this._get = n, this._set = r;
		}
		get value() {
			return this._value = this._get();
		}
		set value(e) {
			this._set(e);
		}
	}, Dn = class {
		constructor(e, t, n) {
			this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = j(t) ? t : String(t), this._raw = /* @__PURE__ */ xt(e);
			let r = !0, i = e;
			if (!E(e) || j(this._key) || !oe(this._key)) do
				r = !/* @__PURE__ */ bt(i) || /* @__PURE__ */ yt(i);
			while (r && (i = i.__v_raw));
			this._shallow = r;
		}
		get value() {
			let e = this._object[this._key];
			return this._shallow && (e = F(e)), this._value = e === void 0 ? this._defaultValue : e;
		}
		set value(e) {
			if (this._shallow && /* @__PURE__ */ Ct(this._raw[this._key])) {
				let t = this._object[this._key];
				if (/* @__PURE__ */ Ct(t)) {
					t.value = e;
					return;
				}
			}
			this._object[this._key] = e;
		}
		get dep() {
			return Xe(this._raw, this._key);
		}
	}, On = class {
		constructor(e) {
			this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
		}
		get value() {
			return this._value = this._getter();
		}
	}, kn = class {
		constructor(e, t, n) {
			this.fn = e, this.setter = t, this._value = void 0, this.dep = new Yt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = qt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
		}
		notify() {
			if (this.flags |= 16, !(this.flags & 8) && zt !== this) return Fe(this, !0), !0;
		}
		get value() {
			let e = this.dep.track();
			return Ve(this), e && (e.version = this.dep.version), this._value;
		}
		set value(e) {
			this.setter && this.setter(e);
		}
	}, An = {}, jn = /* @__PURE__ */ new WeakMap(), Mn = void 0;
}));
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
function Pn(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		In(e, t, n);
	}
}
function Fn(e, t, n, r) {
	if (k(e)) {
		let i = Pn(e, t, n, r);
		return i && te(i) && i.catch((e) => {
			In(e, t, n, void 0, !0);
		}), i;
	}
	if (E(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(Fn(e[a], t, n, r));
		return i;
	}
}
function In(e, t, n, r = !0, i = !1) {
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
			We(), Pn(o, null, 10, [
				e,
				a,
				s
			]), Ge();
			return;
		}
	}
	Ln(e, n, a, r, s);
}
function Ln(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
function Rn(e) {
	let t = la || ca;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function zn(e) {
	let t = ia + 1, n = ra.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = ra[r], a = da(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Bn(e) {
	if (!(e.flags & 1)) {
		let t = da(e), n = ra[ra.length - 1];
		!n || !(e.flags & 2) && t >= da(n) ? ra.push(e) : ra.splice(zn(t), 0, e), e.flags |= 1, Vn();
	}
}
function Vn() {
	la ||= ca.then(Kn);
}
function Hn(e) {
	if (!E(e)) oa && e.id === -1 ? oa.splice(sa + 1, 0, e) : e.flags & 1 || (aa.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) aa.push(e[t]);
	Vn();
}
function Un(e, t, n, r = ia + 1) {
	for (; r < ra.length; r++) {
		let n = ra[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			ra.splice(r, 1), r = e ? r - 1 : ia, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Wn(e, t, n = 0) {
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
function Gn(e, t) {
	if (ua) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(aa);
	e(), ua = !0;
	try {
		Un(void 0, t), Wn(void 0, n, t);
	} finally {
		ua = !1;
	}
}
function Kn(e) {
	try {
		for (ia = 0; ia < ra.length; ia++) {
			let e = ra[ia];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Pn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; ia < ra.length; ia++) {
			let e = ra[ia];
			e && (e.flags &= -2);
		}
		ia = -1, ra.length = 0, Wn(e), la = null, (ra.length || aa.length) && Kn(e);
	}
}
function qn(e) {
	let t = fa;
	return fa = e, pa = e && e.type.__scopeId || null, t;
}
function I(e, t = fa, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Ai(-1);
		let i = qn(t), a = To.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = To.length; e > a; e--) ki();
			qn(i), r._d && Ai(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function L(e, t) {
	if (fa === null) return e;
	let n = Zi(fa), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [i, a, o, s = g] = t[e];
		i && (k(i) && (i = {
			mounted: i,
			updated: i
		}), i.deep && It(a), r.push({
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
		l && (We(), Fn(l, n, 8, [
			e.el,
			c,
			i,
			t
		]), Ge());
	}
}
function Yn(e, t) {
	if (Mo) {
		let n = Mo.provides, r = Mo.parent && Mo.parent.provides;
		r === n && (n = Mo.provides = Object.create(r)), n[e] = t;
	}
}
function Xn(e, t, n = !1) {
	let r = No();
	if (r || to) {
		let i = to ? to._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && k(t) ? t.call(r && r.proxy) : t;
	}
}
function Zn(e, t) {
	return er(e, null, t);
}
function Qn(e, t) {
	return er(e, null, { flush: "post" });
}
function $n(e, t) {
	return er(e, null, { flush: "sync" });
}
function R(e, t, n) {
	return er(e, t, n);
}
function er(e, t, n = g) {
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
	s.call = (e, t, n) => Fn(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, yo(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : Bn(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Ft(e, t, s);
	return Ro && (l ? l.push(f) : c && f()), f;
}
function tr(e, t, n) {
	let r = this.proxy, i = A(e) ? e.includes(".") ? nr(r, e) : () => r[e] : e.bind(r, r), a;
	k(t) ? a = t : (a = t.handler, n = t);
	let o = Io(this), s = er(i, a.bind(r), n);
	return o(), s;
}
function nr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
function rr(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !ga.has(e) && (!d || ya(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function ir(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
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
		t.shapeFlag & 16 && (h ? (f(m, c), p(e, t), t.targetAnchor || or(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || or(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ar(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
function ar(e, t) {
	let n = e.ctx;
	n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function or(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[_a] = o, e && (r(a, e, i), r(o, e, i)), o;
}
function sr() {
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
function cr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== Co) {
			t = n;
			break;
		}
	}
	return t;
}
function lr(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function ur(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: d, onLeave: f, onAfterLeave: p, onLeaveCancelled: m, onBeforeAppear: h, onAppear: g, onAfterAppear: _, onAppearCancelled: v } = t, y = String(e.key), b = lr(n, e), x = (e, t) => {
		e && Fn(e, r, 9, t);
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
					let t = hr(a);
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
			let i = ur(e, t, n, r);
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
function dr(e) {
	if (Fa(e)) return e = Ii(e), e.children = null, e;
}
function fr(e) {
	if (!Fa(e)) return va(e.type) && e.children ? cr(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && k(n.default)) return n.default();
	}
}
function pr(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		pr(va(n.type) && fr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && pr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === q && E(e.children)) {
		let n = si(e.children, !1);
		n && pr(n, t);
	}
}
function mr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === q ? (o.patchFlag & 128 && i++, r = r.concat(mr(o.children, t, s))) : (t || o.type !== Co) && r.push(s == null ? o : Ii(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function hr(e) {
	if (e.component) return hr(e.component.subTree);
	if (e.type === q) {
		let t = E(e.children) && si(e.children, !1);
		return t ? hr(t) : void 0;
	}
	if (e.type !== Co) return e;
}
// @__NO_SIDE_EFFECTS__
function gr(e, t) {
	return k(e) ? /* @__PURE__ */ S({ name: e.name }, t, { setup: e }) : e;
}
function _r() {
	let e = No();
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
	if (Pa(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && br(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Zi(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === g ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ xt(d), p = d === g ? y : (e) => !yr(u, e) && T(f, e), m = (e, t) => !(t && yr(u, t));
	if (l != null && l !== c) {
		if (xr(t), A(l)) u[l] = null, p(l) && (d[l] = null);
		else if (/* @__PURE__ */ Ct(l)) {
			let e = t;
			m(l, e.k) && (l.value = null), e.k && (u[e.k] = null);
		}
	}
	if (k(c)) Pn(c, s, 12, [o, u]);
	else {
		let t = A(c), r = /* @__PURE__ */ Ct(c);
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
			} else xr(e), s();
		}
	}
}
function xr(e) {
	let t = Ma.get(e);
	t && (t.flags |= 8, Ma.delete(e));
}
function Sr(e, t) {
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
	return /* @__PURE__ */ gr({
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
			let e = Mo;
			if (vr(e), u) return () => wr(u, e);
			let t = (t) => {
				l = null, In(t, e, 13, !r, !0);
			};
			if (s && e.suspense || Ro) return p().then((t) => () => wr(t, e)).catch((e) => (t(e), () => r ? J(r, { error: e }) : null));
			let a = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P(), d = /* @__PURE__ */ P(!!i), f, m;
			return Pe(() => {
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
				if (a.value && u) return wr(u, e);
				if (c.value && r) return J(r, { error: c.value });
				if (n && !d.value) return wr(n, e);
			};
		}
	});
}
function wr(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = J(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
function Tr(e, t) {
	Dr(e, "a", t);
}
function Er(e, t) {
	Dr(e, "da", t);
}
function Dr(e, t, n = Mo) {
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
		for (; e && e.parent;) Fa(e.parent.vnode) && Or(r, t, n, e), e = e.parent;
	}
}
function Or(e, t, n, r) {
	let i = kr(t, e, r, !0), a = kr("um", () => C(r[t], i), n);
	a.flags = 16;
}
function kr(e, t, n = Mo, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			We();
			let i = Io(n), a = Fn(t, n, e, r);
			return i(), Ge(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
function Ar(e, t = Mo) {
	kr("ec", e, t);
}
function jr(e) {
	return A(e) ? Mr(Ka, e, !1) || e : e || qa;
}
function Mr(e, t, n = !0, r = !1) {
	let i = fa || Mo;
	if (i) {
		let n = i.type;
		if (e === Ka) {
			let e = Qi(n, !1);
			if (e && (e === t || e === de(t) || e === me(de(t)))) return n;
		}
		let a = Nr(i[e] || n[e], t) || Nr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Nr(e, t) {
	return e && (e[t] || e[de(t)] || e[me(de(t))]);
}
function z(e, t, n, r) {
	let i, a = n && n[r], o = E(e);
	if (o || A(e)) {
		let n = o && /* @__PURE__ */ _t(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ yt(e), s = /* @__PURE__ */ vt(e), e = Qe(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? Cn(Sn(e[n])) : Sn(e[n]) : e[n], n, void 0, a && a[n]);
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
function B(e, t, n, r, i, a) {
	if (n ??= {}, fa.ce || fa.parent && Pa(fa.parent) && fa.parent.ce) {
		let e = a != null && n.key == null ? S({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), V(), U(q, null, [J("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = To.length;
	V();
	let c;
	try {
		let i = o && Pr(o(n)), s = n.key || a || i && i.key;
		c = U(q, { key: (s && !j(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = To.length; e > s; e--) ki();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Pr(e) {
	return e.some((e) => !Mi(e) || !(e.type === Co || e.type === q && !Pr(e.children))) ? e : null;
}
function Fr(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : he(r)] = e[r];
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
		r ? E(r) || k(r) ? r = n[e] = {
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
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: y, destroyed: b, unmounted: x, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: D, expose: ee, inheritAttrs: O, components: A, directives: j, filters: te } = t;
	if (l && Hr(l, r, null), o) for (let e in o) {
		let t = o[e];
		k(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		M(t) && (e.data = /* @__PURE__ */ ft(t));
	}
	if (Qa = !0, a) for (let e in a) {
		let t = a[e], i = k(t) ? t.bind(n, n) : k(t.get) ? t.get.bind(n, n) : v, o = !k(t) && k(t.set) ? t.set.bind(n) : v, s = Y({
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
		let e = k(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Yn(t, e[t]);
		});
	}
	u && Ur(u, e, "c");
	function ne(e, t) {
		E(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (ne(La, d), ne(Ra, f), ne(za, p), ne(Ba, m), ne(Tr, h), ne(Er, g), ne(Ar, T), ne(Ga, C), ne(Wa, w), ne(Va, y), ne(Ha, x), ne(Ua, D), E(ee)) {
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
	S && e.render === v && (e.render = S), O != null && (e.inheritAttrs = O), A && (e.components = A), j && (e.directives = j), D && vr(e);
}
function Hr(e, t, n = v) {
	E(e) && (e = Yr(e));
	for (let n in e) {
		let r = e[n], i;
		i = M(r) ? "default" in r ? Xn(r.from || n, r.default, !0) : Xn(r.from || n) : Xn(r), /* @__PURE__ */ Ct(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function Ur(e, t, n) {
	Fn(E(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Wr(e, t, n, r) {
	let i = r.includes(".") ? nr(n, r) : () => n[r];
	if (A(e)) {
		let n = t[e];
		k(n) && R(i, n);
	} else if (k(e)) R(i, e.bind(n));
	else if (M(e)) {
		if (E(e)) e.forEach((e) => Wr(e, t, n, r));
		else {
			let r = k(e.handler) ? e.handler.bind(n) : t[e.handler];
			k(r) && R(i, r, e);
		}
	}
}
function Gr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Kr(c, e, o, !0)), Kr(c, t, o)), M(t) && a.set(t, c), c;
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
		return S(k(e) ? e.call(this, this) : e, k(t) ? t.call(this, this) : t);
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
		k(n) || (n = S({}, n)), r != null && !M(r) && (r = null);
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
					let u = c._ceVNode || J(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Zi(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (Fn(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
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
	let r = No(), i = de(t), a = pe(t), o = no(e, i), s = kt((o, s) => {
		let c, l = g, u;
		return $n(() => {
			let t = e[i];
			ge(c, t) && (c = t, s());
		}), {
			get() {
				return o(), n.get ? n.get(c) : c;
			},
			set(e) {
				let o = n.set ? n.set(e) : e;
				if (!ge(o, c) && !(l !== g && ge(e, l))) return;
				let d = r.vnode.props, f = !!(d && (t in d || i in d || a in d) && (`onUpdate:${t}` in d || `onUpdate:${i}` in d || `onUpdate:${a}` in d));
				f || (c = e, s()), r.emit(`update:${t}`, o), ge(e, l) && (ge(e, o) && !ge(o, u) || f && l !== g && !ge(o, c)) && s(), l = e, u = o;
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
	o && (o.trim && (i = n.map((e) => A(e) ? e.trim() : e)), o.number && (i = i.map(ye)));
	let s, c = r[s = he(t)] || r[s = he(de(t))];
	!c && a && (c = r[s = he(pe(t))]), c && Fn(c, e, 6, i);
	let l = r[s + "Once"];
	if (l) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[s]) return;
		e.emitted[s] = !0, Fn(l, e, 6, i);
	}
}
function ii(e, t, n = !1) {
	let r = n ? ro : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!k(e)) {
		let r = (e) => {
			let n = ii(e, t, !0);
			n && (s = !0, S(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (M(e) && r.set(e, null), null) : (E(a) ? a.forEach((e) => o[e] = null) : S(o, a), M(e) && r.set(e, o), o);
}
function ai(e, t) {
	return !e || !b(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), T(e, t[0].toLowerCase() + t.slice(1)) || T(e, pe(t)) || T(e, t));
}
function oi(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = qn(e), _, v;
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
		To.length = 0, In(t, e, 1), _ = J(Co);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(x) && (v = ao(v, a)), y = Ii(y, v, !1, !0));
	}
	return n.dirs && (y = Ii(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && pr(va(y.type) && fr(y) || y, n.transition), _ = y, qn(g), _;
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
	return n === "style" && M(r) && M(i) ? !p(r, i) : r !== i;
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
	e.props = n ? r ? i : /* @__PURE__ */ pt(i) : e.type.props ? i : a, e.attrs = a;
}
function pi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ xt(i), [c] = e.propsOptions, l = !1;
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
						let t = de(o);
						i[t] = hi(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		mi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (T(t, a) || (r = pe(a)) !== a && T(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = hi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && T(t, e) || (delete a[e], l = !0);
	}
	l && Ye(e.attrs, "set", "");
}
function mi(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (se(c)) continue;
		let l = t[c], u;
		i && T(i, u = de(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : ai(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ xt(n), r = s || g;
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
			if (o.type !== Function && !o.skipFactory && k(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Io(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === pe(n)) && (r = !0));
	}
	return r;
}
function gi(e, t, n = !1) {
	let r = n ? lo : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!k(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = gi(e, t, !0);
			S(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return M(e) && r.set(e, _), _;
	if (E(a)) for (let e = 0; e < a.length; e++) {
		let t = de(a[e]);
		_i(t) && (o[t] = g);
	}
	else if (a) for (let e in a) {
		let t = de(e);
		if (_i(t)) {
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
function _i(e) {
	return e[0] !== "$" && !se(e);
}
function vi(e) {
	return yi(e);
}
function yi(e, t) {
	let n = Se();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = v, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Ni(e, t) && (r = me(e), le(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === _ && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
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
			case q:
				A(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? j(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, ge);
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
				n && n._beginPatch(), ee(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, bi(e, c), l, d), _ && Jn(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !se(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Hi(p, i, e);
		}
		_ && Jn(e, null, i, "beforeMount");
		let v = Si(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[xo] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && yo(() => {
			try {
				p && Hi(p, i, e), v && g.enter(f), _ && Jn(e, null, i, "mounted");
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
	}, ee = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || g, m = t.props || g, h;
		if (n && xi(n, !1), (h = m.onVnodeBeforeUpdate) && Hi(h, n, t, e), f && Jn(t, e, n, "beforeUpdate"), n && xi(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? O(e.dynamicChildren, d, c, n, r, bi(t, i), o) : s || ie(e, t, c, null, n, r, bi(t, i), o, !1), l > 0) {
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
		((h = m.onVnodeUpdated) || f) && yo(() => {
			h && Hi(h, n, t, e), f && Jn(t, e, n, "updated");
		}, r);
	}, O = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Di(c), f = u && (c.type === q || !Ni(c, l) || c.shapeFlag & 198) ? d(u) : n;
			h(c, l, f, null, r, i, a, o, !0);
		}
	}, k = (e, t, n, r, i) => {
		if (t !== n) {
			if (t !== g) for (let o in t) !se(o) && !(o in n) && a(e, o, t[o], null, i, r);
			for (let o in n) {
				if (se(o)) continue;
				let s = n[o], c = t[o];
				s !== c && o !== "value" && a(e, o, c, s, i, r);
			}
			"value" in n && a(e, "value", t.value, n.value, i);
		}
	}, A = (e, t, n, i, a, o, c, l, u) => {
		let d = t.el = e ? e.el : s(""), f = t.anchor = e ? e.anchor : s(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (O(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && Ci(e, t, !0)) : ie(e, t, n, f, a, o, c, l, u);
	}, j = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : M(t, n, r, i, a, o, c) : te(e, t, c);
	}, M = (e, t, n, r, i, a, o) => {
		let s = e.component = Wi(e, r, i);
		if (Fa(e) && (s.ctx.renderer = ge), Ki(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ne, o, a), !e.el) {
				let r = s.subTree = J(Co);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ne(s, e, t, n, i, a, o);
	}, te = (e, t, n) => {
		let r = t.component = e.component;
		if (ci(e, t, n)) {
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
					let n = Ti(e);
					if (n) {
						t && (t.el = c.el, re(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? yo(t, i) : l());
							};
							t.flags = 48, yo(t, i);
						});
						return;
					}
				}
				let u = t, f;
				xi(e, !1), t ? (t.el = c.el, re(e, t, o)) : t = c, n && _e(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Hi(f, s, t, c), xi(e, !0);
				let p = oi(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || Di(m)), me(m), e, i, a), t.el = p.el, u === null && di(e, p.el), r && yo(r, i), (f = t.props && t.props.onVnodeUpdated) && yo(() => Hi(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Pa(t);
				if (xi(e, !1), l && _e(l), !m && (o = c && c.onVnodeBeforeMount) && Hi(o, d, t), xi(e, !0), s && ye) {
					let t = () => {
						e.subTree = oi(e), ye(s, e.subTree, e, i, null);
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
		let c = e.effect = new Vt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Bn(u), xi(e, !0), l();
	}, re = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, pi(e, t.props, r, n), vo(e, t.children, n), We(), Un(e), Ge();
	}, ie = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, d = e ? e.shapeFlag : 0, f = t.children, { patchFlag: p, shapeFlag: m } = t;
		if (p > 0) {
			if (p & 128) {
				oe(l, f, n, r, i, a, o, s, c);
				return;
			}
			if (p & 256) {
				ae(l, f, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (d & 16 && pe(l, i, a), f !== l && u(n, f)) : d & 16 ? m & 16 ? oe(l, f, n, r, i, a, o, s, c) : pe(l, i, a, !0) : (d & 8 && u(n, ""), m & 16 && D(f, n, r, i, a, o, s, c));
	}, ae = (e, t, n, r, i, a, o, s, c) => {
		e ||= _, t ||= _;
		let l = e.length, u = t.length, d = Math.min(l, u), f = 0;
		for (; f < d; f++) {
			let r = t[f] = c ? zi(t[f]) : Ri(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? pe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, oe = (e, t, n, r, i, a, o, s, c) => {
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
		} else if (l > f) for (; l <= d;) le(e[l], i, a, !0), l++;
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
					le(r, i, a, !0);
					continue;
				}
				let u;
				if (r.key != null) u = g.get(r.key);
				else for (v = m; v <= f; v++) if (C[v - m] === 0 && Ni(r, t[v])) {
					u = v;
					break;
				}
				u === void 0 ? le(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? wi(C) : _;
			for (v = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Di(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (v < 0 || l !== w[v] ? ce(d, n, p, 2) : v--);
			}
		}
	}, ce = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ce(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, ge);
		else if (c === q) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) ce(u[e], t, n, a);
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
	}, le = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (We(), br(s, null, n, e, !0), Ge()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Pa(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Hi(_, t, e), u & 6) fe(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Jn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ge, r) : l && !l.hasOnce && (a !== q || d > 0 && d & 64) ? pe(l, t, n, !1, !0) : (a === q && d & 384 || !i && u & 16) && pe(c, t, n), r && ue(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && yo(() => {
			_ && Hi(_, t, e), h && Jn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ue = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === q;
		if (o && !a) {
			de(n, r);
			return;
		}
		if (t === wo) {
			C(e), a && !a.persisted && a.afterLeave && a.afterLeave();
			return;
		}
		let s = o ? hr(e) : e, c = () => {
			o ? d(n) && de(n, r) : i(n), a && !a.persisted && a.afterLeave && a.afterLeave();
		};
		if (s && s.shapeFlag & 1 && a && !a.persisted) {
			let { leave: e, delayLeave: t } = a, n = s.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, de = (e, t) => {
		let n;
		for (; e !== t;) n = f(e), i(e), e = n;
		i(t);
	}, fe = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		Ei(c), Ei(l), r && _e(r), i.stop(), a ? (a.flags |= 8, le(o, e, t, n)) : o && (o.transition = e.vnode.transition, le(o, e, t, n)), s && yo(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, yo(u, t);
	}, pe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) le(e[o], t, n, r, i);
	}, me = (e) => {
		if (e.shapeFlag & 6) return me(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[_a];
		return n ? f(n) : t;
	}, he = (e, t, n) => {
		Gn(() => {
			e == null ? t._vnode && le(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Ui());
	}, ge = {
		p: h,
		um: le,
		m: ce,
		r: ue,
		mt: M,
		mc: D,
		pc: ie,
		pbc: O,
		n: me,
		o: e
	}, ve, ye;
	return t && ([ve, ye] = t(ge)), {
		render: he,
		hydrate: ve,
		createApp: ti(he, ve)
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
	t && t.pendingBranch ? E(e) ? t.effects.push(...e) : t.effects.push(e) : Hn(e);
}
function V(e = !1) {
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
function H(e, t, n, r, i, a) {
	return ji(W(e, t, n, r, i, a, !0));
}
function U(e, t, n, r, i) {
	return ji(J(e, t, n, r, i, !0));
}
function Mi(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Ni(e, t) {
	return e.type === t.type && e.key === t.key;
}
function W(e, t = null, n = null, r = 0, i = null, a = e === q ? 0 : 1, o = !1, s = !1) {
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
	return s ? (Bi(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= A(n) ? 8 : 16), Do > 0 && !o && Eo && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Eo.push(c), c;
}
function Pi(e, t = null, n = null, r = 0, a = null, s = !1) {
	if (e && e !== qa || (e = Co), Mi(e)) {
		let r = Ii(e, t, !0);
		return n && Bi(r, n), Do > 0 && !s && Eo && (r.shapeFlag & 6 ? Eo[Eo.indexOf(e)] = r : Eo.push(r)), r.patchFlag = -2, r;
	}
	if ($i(e) && (e = e.__vccOpts), t) {
		t = Fi(t);
		let { class: e, style: n } = t;
		e && !A(e) && (t.class = o(e)), M(n) && (/* @__PURE__ */ bt(n) && !E(n) && (n = S({}, n)), t.style = i(n));
	}
	let c = A(e) ? 1 : bo(e) ? 128 : va(e) ? 64 : M(e) ? 4 : k(e) ? 2 : 0;
	return W(e, t, n, r, a, c, s, !0);
}
function Fi(e) {
	return e ? /* @__PURE__ */ bt(e) ? S({}, e) : co(e) ? S({}, e[Vo] || e) : e : null;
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
		patchFlag: t && e.type !== q ? o === -1 ? 16 : o | 16 : o,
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
	return c && r && pr(u, c.clone(u)), u;
}
function G(e = " ", t = 0) {
	return J(So, null, e, t);
}
function Li(e, t) {
	let n = J(wo, null, e);
	return n.staticCount = t, n;
}
function K(e = "", t = !1) {
	return t ? (V(), U(Co, null, e)) : J(Co, null, e);
}
function Ri(e) {
	return e == null || typeof e == "boolean" ? J(Co) : E(e) ? J(q, null, e.slice()) : Mi(e) ? zi(e) : J(So, null, String(e));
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
	} else if (k(t)) {
		if (r & 65) {
			Bi(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: fa
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [G(t)]) : n = 8;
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
	Fn(e, t, 7, [n, r]);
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
		scope: new Rt(!0),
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
		We();
		let n = e.setupContext = r.length > 1 ? Xi(e) : null, i = Io(e), a = Pn(r, e, 0, [e.props, n]), o = te(a);
		if (Ge(), i(), (o || e.sp) && !Pa(e) && vr(e), o) {
			if (a.then(Lo, Lo), t) return a.then((n) => {
				Fo(!0);
				try {
					Ji(e, n, t);
				} finally {
					Fo(!1);
				}
			}).catch((t) => {
				In(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else Ji(e, a, t);
	} else Yi(e, t);
}
function Ji(e, t, n) {
	k(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : M(t) && (e.setupState = Ot(t)), Yi(e, n);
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
		We();
		try {
			Vr(e);
		} finally {
			Ge(), t();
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
	return e.exposed ? e.exposeProxy ||= new Proxy(Ot(St(e.exposed)), {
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
	return k(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function $i(e) {
	return k(e) && "__vccOpts" in e;
}
function ea(e, t, n) {
	try {
		Ai(-1);
		let r = arguments.length;
		return r === 2 ? M(t) && !E(t) ? Mi(t) ? J(e, null, [t]) : J(e, t) : J(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && Mi(n) && (n = [n]), J(e, t, n));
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
	for (let e = 0; e < n.length; e++) if (ge(n[e], t[e])) return !1;
	return Do > 0 && Eo && Eo.push(e), !0;
}
var ra, ia, aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, bo, xo, q, So, Co, wo, To, Eo, Do, Oo, ko, J, Ao, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo, Bo, Vo, Ho, Y, Uo, Wo = t((() => {
	Nn(), je(), ra = [], ia = -1, aa = [], oa = null, sa = 0, ca = /* @__PURE__ */ Promise.resolve(), la = null, ua = !1, da = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id, fa = null, pa = null, ma = /* @__PURE__ */ Symbol.for("v-scx"), ha = () => Xn(ma), ga = /* @__PURE__ */ new WeakMap(), _a = /* @__PURE__ */ Symbol("_vte"), va = (e) => e.__isTeleport, ya = (e) => e && (e.disabled || e.disabled === ""), ba = (e) => e && (e.defer || e.defer === ""), xa = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Sa = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Ca = (e, t) => {
		let n = e && e.to;
		return A(n) ? t ? t(n) : null : n;
	}, wa = {
		name: "Teleport",
		__isTeleport: !0,
		process(e, t, n, r, i, a, o, s, c, l) {
			let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = ya(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
				e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
			}, x = (e = t) => {
				let n = ya(e.props), r = e.target = Ca(e.props, m), a = or(r, e, h, p);
				r && (o !== "svg" && xa(r) ? o = "svg" : o !== "mathml" && Sa(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ar(e, !1)));
			}, S = (e) => {
				let t = () => {
					if (ga.get(e) === t) {
						if (ga.delete(e), ya(e.props)) {
							let t = _(e.el) || n;
							b(e, t, e.anchor), ar(e, !0);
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
				v && (b(t, n, i), ar(t, !0)), x();
			} else {
				t.el = e.el;
				let r = t.anchor = e.anchor, u = ga.get(e);
				if (u) {
					u.flags |= 8, ga.delete(e), S(t);
					return;
				}
				t.targetStart = e.targetStart;
				let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = ya(e.props), _ = g ? n : p, b = g ? r : h;
				if (o === "svg" || xa(p) ? o = "svg" : (o === "mathml" || Sa(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), Ci(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : rr(t, n, r, l, 1);
				else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
					let e = Ca(t.props, m);
					e && (t.target = e, rr(t, e, null, l, 0));
				} else g && rr(t, p, h, l, 1);
				ar(t, v);
			}
		},
		remove(e, t, n, { um: r, o: { remove: i } }, a) {
			let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = ya(f), m = a || !p, h = ga.get(e);
			if (h && (h.flags |= 8, ga.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
				let i = s[e];
				r(i, t, n, m, !!i.dynamicChildren);
			}
		},
		move: rr,
		hydrate: ir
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
			let n = No(), r = sr();
			return () => {
				let i = t.default && mr(t.default(), !0), a = i && i.length ? cr(i) : n.subTree ? K() : void 0;
				if (!a) return;
				let o = /* @__PURE__ */ xt(e), { mode: s } = o;
				if (r.isLeaving) return dr(a);
				let c = fr(a);
				if (!c) return dr(a);
				let l = ur(c, o, r, n);
				c.type !== Co && pr(c, l);
				let u = n.subTree && fr(n.subTree);
				if (u && u.type !== Co && !Ni(u, c) && hr(n.subTree)) {
					let e = ur(u, o, r, n);
					if (pr(u, e), s === "out-in" && c.type !== Co) return r.isLeaving = !0, e.afterLeave = () => {
						if (r.isLeaving = !1, !(n.job.flags & 8)) {
							if (n.effect.flags & 2) {
								let e = () => {
									n.job.flags & 8 || n.update();
								};
								e.i = n, Bn(e);
							} else n.update();
						}
						delete e.afterLeave, u = void 0;
					}, dr(a);
					s === "in-out" && c.type !== Co ? e.delayLeave = (e, t, n) => {
						let i = lr(r, u);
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
	}, ja = Aa, Ma = /* @__PURE__ */ new WeakMap(), Na = (e) => e.nodeType === 8, Se().requestIdleCallback, Se().cancelIdleCallback, Pa = (e) => !!e.type.__asyncLoader, Fa = (e) => e.type.__isKeepAlive, Ia = (e) => (t, n = Mo) => {
		Ro && e !== "sp" || kr(e, (...e) => t(...e), n);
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
			Bn(e.update);
		},
		$nextTick: (e) => e.n ||= Rn.bind(e.proxy),
		$watch: (e) => tr.bind(e)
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
			if (l) return t === "$attrs" && Je(e.attrs, "get", ""), l(e);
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
	}, eo = 0, to = null, no = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${de(t)}Modifiers`] || e[`${pe(t)}Modifiers`], ro = /* @__PURE__ */ new WeakMap(), io = (e) => {
		let t;
		for (let n in e) (n === "class" || n === "style" || b(n)) && ((t ||= {})[n] = e[n]);
		return t;
	}, ao = (e, t) => {
		let n = {};
		for (let r in e) x(r) && r.slice(9) in t || (n[r] = e[r]);
		return n;
	}, oo = {}, so = () => Object.create(oo), co = (e) => Object.getPrototypeOf(e) === oo, lo = /* @__PURE__ */ new WeakMap(), uo = (e) => e === "_" || e === "_ctx" || e === "$stable", fo = (e) => E(e) ? e.map(Ri) : [Ri(e)], po = (e, t, n) => {
		if (t._n) return t;
		let r = I((...e) => fo(t(...e)), n);
		return r._c = !1, r;
	}, mo = (e, t, n) => {
		let r = e._ctx;
		for (let n in e) {
			if (uo(n)) continue;
			let i = e[n];
			if (k(i)) t[n] = po(n, i, r);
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
			e ? (go(r, t, n), n && ve(r, "_", e, !0)) : mo(t, r);
		} else t && ho(e, t);
	}, vo = (e, t, n) => {
		let { vnode: r, slots: i } = e, a = !0, o = g;
		if (r.shapeFlag & 32) {
			let e = t._;
			e ? n && e === 1 ? a = !1 : go(i, t, n) : (a = !t.$stable, mo(t, i)), o = t;
		} else t && (ho(e, t), o = { default: 1 });
		if (a) for (let e in i) !uo(e) && o[e] == null && delete i[e];
	}, yo = Oi, bo = (e) => e.__isSuspense, xo = /* @__PURE__ */ Symbol("_deferredEnter"), q = /* @__PURE__ */ Symbol.for("v-fgt"), So = /* @__PURE__ */ Symbol.for("v-txt"), Co = /* @__PURE__ */ Symbol.for("v-cmt"), wo = /* @__PURE__ */ Symbol.for("v-stc"), To = [], Eo = null, Do = 1, Oo = ({ key: e }) => e ?? null, ko = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : A(e) || /* @__PURE__ */ Ct(e) || k(e) ? {
		i: fa,
		r: e,
		k: t,
		f: !!n
	} : e), J = Pi, Ao = /* @__PURE__ */ ei(), jo = 0, Mo = null, No = () => Mo || fa;
	{
		let e = Se(), t = (t, n) => {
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
		return Je(e, "get", ""), t === Vo ? e : e[t];
	} }, Y = (e, t) => /* @__PURE__ */ Nt(e, t, Ro), Uo = "3.5.46";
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
	}, ee = (e) => (t, n) => {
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
		onEnter: ee(!1),
		onAppear: ee(!0),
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
	if (M(e)) return [qo(e.enter), qo(e.leave)];
	{
		let t = qo(e);
		return [t, t];
	}
}
function qo(e) {
	return be(e);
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
	let r = e.style, i = A(n), a = !1;
	if (n && !i) {
		if (t) {
			if (A(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? as(r, t, "");
			}
			else for (let e in t) n[e] ?? as(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? as(r, i, "") : ss(e, i, !A(t) && t ? t[i] : void 0, o) || as(r, i, o);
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
		$s.test(n) ? e.setProperty(pe(r), n.replace($s, ""), "important") : e[r] = n;
	}
}
function os(e, t) {
	let n = tc[t];
	if (n) return n;
	let r = de(t);
	if (r !== "filter" && r in e) return tc[t] = r;
	r = me(r);
	for (let n = 0; n < ec.length; n++) {
		let i = ec[n] + r;
		if (i in e) return tc[t] = i;
	}
	return t;
}
function ss(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && A(r) && n === r;
}
function cs(e, t, n, r, i, a = De(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(nc, t.slice(6, t.length)) : e.setAttributeNS(nc, t, n) : n == null || a && !c(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : j(n) ? String(n) : n);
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
	return [e[2] === ":" ? e.slice(3) : pe(e.slice(2)), t];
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
				e && Fn(e, t, 5, a);
			}
		} else Fn(r, t, 5, [e]);
	};
	return n.value = e, n.attached = cc(), n;
}
function hs(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && lc(t) && k(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return lc(t) && A(n) ? !1 : t in e;
}
function gs(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = de(t);
	return Array.isArray(n) ? n.some((e) => de(e) === r) : Object.keys(n).some((e) => de(e) === r);
}
function _s(e) {
	e.target.composing = !0;
}
function vs(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
function ys(e, t, n) {
	return t && (e = e.trim()), n && (e = ye(e)), e;
}
function bs(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (E(t)) i = m(t, r.props.value) > -1;
	else if (ee(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = p(t, ws(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function xs(e, t, n) {
	if (!n || E(e)) return p(e, t);
	if (ee(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Ss(e, t, n = !1) {
	let r = e.multiple, i = E(t);
	if (!r || i || ee(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = Cs(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : m(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ye(s));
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
	return Tc ||= vi(wc);
}
function Os(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ks(e) {
	return A(e) ? document.querySelector(e) : e;
}
var As, js, Ms, Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, wc, Tc, Ec, Dc = t((() => {
	if (Wo(), Wo(), je(), As = void 0, js = typeof window < "u" && window.trustedTypes, js) try {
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
		t === "class" ? ns(e, r, o) : t === "style" ? is(e, n, r) : b(t) ? x(t) || fs(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : hs(e, t, r, o)) ? (ls(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || cs(e, t, r, o, a, t !== "value")) : e._isVueCE && (gs(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !A(r))) ? ls(e, de(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), cs(e, t, r, o));
	}, dc = (e) => {
		let t = e.props["onUpdate:modelValue"] || !1;
		return E(t) ? (e) => _e(t, e) : t;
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
			let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ye(e.value) : e.value, c = t ?? "";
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
				} else if (ee(t)) {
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
				let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ye(Cs(e)) : Cs(e)), r = e.multiple, i = r ? ee(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? E(i) ? t.slice() : t : i];
				try {
					e[fc](i);
				} finally {
					Rn(() => {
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
	}, Sc = {
		esc: "escape",
		space: " ",
		up: "arrow-up",
		left: "arrow-left",
		right: "arrow-right",
		down: "arrow-down",
		delete: "backspace"
	}, Cc = (e, t) => {
		let n = e._withKeys ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n) => {
			if (!("key" in n)) return;
			let r = pe(n.key);
			if (t.some((e) => e === r || Sc[e] === r)) return e(n);
		}));
	}, wc = /* @__PURE__ */ S({ patchProp: uc }, Ls), Ec = ((...e) => {
		let t = Ds().createApp(...e), { mount: n } = t;
		return t.mount = (e) => {
			let r = ks(e);
			if (!r) return;
			let i = t._component;
			k(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
			let a = n(r, !1, Os(r));
			return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
		}, t;
	});
})), X = t((() => {
	Dc();
}));
// node_modules/vue-sonner/lib/index.css
X();
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var Oc = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, kc = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function Ac(e) {
	return e != null;
}
function jc(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Oc.width, a = e.size ?? e.height ?? Oc.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? kc(...c) : kc("lucide", ...s, ...c), u = t.strokeWidth ?? Oc["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Oc.width) / Number(t.size ?? t.width ?? Oc.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Oc).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && Ac(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && Ac(t.width) && { [r("width")]: t.width },
			..."height" in t && Ac(t.height) && { [r("height")]: t.height },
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
var Mc = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Nc = (e) => e === "", Pc = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), Fc = /* @__PURE__ */ Symbol("lucide-icons");
function Ic() {
	return Xn(Fc, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
X();
var Lc = (...e) => {
	let t = e.find((e) => e != null);
	return Nc(t) || t === !0;
}, Rc = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && Pc(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = Ic(), S = Lc(i, a, y), C = Lc(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = jc(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: Mc(m),
		attributes: m
	});
	return ea("svg", T, [...E.map(([e, t]) => ea(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
X();
function Z(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => ea(Rc, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var zc = Z({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), Bc = Z({
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
}), Vc = Z({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Hc = Z({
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
}), Uc = Z({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Wc = Z({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Gc = Z({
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
}), Kc = Z({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), qc = Z({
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
}), Jc = Z({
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
}), Yc = Z({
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
}), Xc = Z({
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
}), Zc = Z({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Qc = Z({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), $c = Z({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), el = Z({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), tl = Z({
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
}), nl = Z({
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
}), rl = Z({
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
}), il = Z({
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
}), al = Z({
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
}), ol = Z({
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
}), sl = Z({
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
}), cl = Z({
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
}), ll = Z({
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
}), ul = Z({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), dl = Z({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), fl = Z({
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
}), pl = Z({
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
}), ml = Z({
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
}), hl = Z({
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
}), gl = Z({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), _l = Z({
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
}), vl = Z({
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
}), yl = Z({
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
}), bl = Z({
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
}), xl = Z({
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
}), Sl = Z({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), Cl = Z({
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
}), wl = Z({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), Tl = Z({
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
}), El = Z({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), Dl = Z({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), Ol = Z({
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
}), kl = Z({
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
}), Al = Z({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), jl = Z({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), Ml = Z({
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
}), Nl = Z({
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
}), Pl = Z({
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
}), Fl = Z({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Il = Z({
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
}), Ll = Z({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Rl = Z({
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
}), zl = Z({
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
}), Bl = Z({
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
}), Vl = Z({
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
}), Hl = Z({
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
}), Ul = Z({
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
}), Wl = Z({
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
}), Gl = Z({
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
}), Kl = Z({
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
}), ql = Z({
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
function Jl(e, t) {
	return Ne() ? (Pe(e, t), !0) : !1;
}
function Yl() {
	let e = /* @__PURE__ */ new Set(), t = (t) => {
		e.delete(t);
	};
	return {
		on: (n) => {
			e.add(n);
			let r = () => t(n);
			return Jl(r), { off: r };
		},
		off: t,
		trigger: (...t) => Promise.all(Array.from(e).map((e) => e(...t))),
		clear: () => {
			e.clear();
		}
	};
}
function Xl(e) {
	let t = !1, n, r = Me(!0);
	return ((...i) => (t ||= (n = r.run(() => e(...i)), !0), n));
}
function Zl() {
	var e, t;
	return lu && !!((e = window) != null && (e = e.navigator) != null && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) == null || (t = t.navigator) == null ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
}
function Ql(...e) {
	if (e.length !== 1) return /* @__PURE__ */ jt(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ mt(kt(() => ({
		get: t,
		set: pu
	}))) : /* @__PURE__ */ P(t);
}
function $l(e) {
	return Array.isArray(e) ? e : [e];
}
function eu(e) {
	return e || No();
}
function tu(e) {
	if (!lu) return e;
	let t = 0, n, r, i = () => {
		--t, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
	};
	return ((...a) => (t += 1, r || (r = Me(!0), n = r.run(() => e(...a))), Jl(i), n));
}
function nu(e) {
	return /* @__PURE__ */ ft(/* @__PURE__ */ Ct(e) ? new Proxy({}, {
		get(t, n, r) {
			return F(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return /* @__PURE__ */ Ct(e.value[n]) && !/* @__PURE__ */ Ct(r) ? e.value[n].value = r : e.value[n] = r, !0;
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
function ru(e) {
	return nu(Y(e));
}
function iu(e, ...t) {
	let n = t.flat(), r = n[0];
	return ru(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ At(e)).filter(([e, t]) => !r(Dt(t), e)) : Object.entries(/* @__PURE__ */ At(e)).filter((e) => !n.includes(e[0]))));
}
function au(e, t = 1e4) {
	return kt((n, r) => {
		let i = Dt(e), a, o = () => setTimeout(() => {
			i = Dt(e), r();
		}, Dt(t));
		return Jl(() => {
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
function ou(e, t) {
	eu(t) && Va(e, t);
}
function su(e, t, n = {}) {
	let { immediate: r = !0, immediateCallback: i = !1 } = n, a = /* @__PURE__ */ wt(!1), o;
	function s() {
		o &&= (clearTimeout(o), void 0);
	}
	function c() {
		a.value = !1, s();
	}
	function l(...n) {
		i && e(), s(), a.value = !0, o = setTimeout(() => {
			a.value = !1, o = void 0, e(...n);
		}, Dt(t));
	}
	return r && (a.value = !0, lu && l()), Jl(c), {
		isPending: /* @__PURE__ */ ht(a),
		start: l,
		stop: c
	};
}
function cu(e, t, n) {
	return R(e, t, {
		...n,
		immediate: !0
	});
}
var lu, uu, du, fu, pu, mu, hu = t((() => {
	X(), lu = typeof window < "u" && typeof document < "u", typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, uu = (e) => e !== void 0, du = Object.prototype.toString, fu = (e) => du.call(e) === "[object Object]", pu = () => {}, mu = /* #__PURE__ */ Zl();
}));
// node_modules/@vueuse/core/dist/index.js
function gu(e) {
	let t = Dt(e);
	return t?.$el ?? t;
}
function _u(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = Y(() => {
		let t = $l(Dt(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return cu(() => [
		n.value?.map((e) => gu(e)) ?? [Tu].filter((e) => e != null),
		$l(Dt(n.value ? e[1] : e[0])),
		$l(F(n.value ? e[2] : e[1])),
		Dt(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = fu(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
function vu() {
	let e = /* @__PURE__ */ wt(!1), t = No();
	return t && Ra(() => {
		e.value = !0;
	}, t), e;
}
function yu(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function bu(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = Tu, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = yu(t);
	return _u(i, a, (e) => {
		e.repeat && Dt(s) || c(e) && n(e);
	}, o);
}
function xu(e) {
	return JSON.parse(JSON.stringify(e));
}
function Su(e, t = {}) {
	let n = /* @__PURE__ */ wt(!1), r = /* @__PURE__ */ wt(null), i = 0, a = !0;
	if (lu) {
		let o = typeof t == "function" ? { onDrop: t } : t, s = o.multiple ?? !0, c = o.preventDefaultForUnhandled ?? !1, l = (e) => {
			let t = Array.from(e.dataTransfer?.files ?? []);
			return t.length === 0 ? null : s ? t : [t[0]];
		}, u = (e) => {
			let t = F(o.dataTypes);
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
		_u(e, "dragenter", (e) => p(e, "enter")), _u(e, "dragover", (e) => p(e, "over")), _u(e, "dragleave", (e) => p(e, "leave")), _u(e, "drop", (e) => p(e, "drop"));
	}
	return {
		files: r,
		isOverDropZone: n
	};
}
function Cu(e, t) {
	let n = /* @__PURE__ */ wt(t);
	return R(Ql(e), (e, t) => {
		n.value = t;
	}, { flush: "sync" }), /* @__PURE__ */ mt(n);
}
function wu(e, t, n, r = {}) {
	var i, a;
	let { clone: o = !1, passive: s = !1, eventName: c, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = No(), p = n || f?.emit || (f == null || (i = f.$emit) == null ? void 0 : i.bind(f)) || (f == null || (a = f.proxy) == null || (a = a.$emit) == null ? void 0 : a.bind(f?.proxy)), m = c;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => o ? typeof o == "function" ? o(e) : xu(e) : e, g = () => uu(e[t]) ? h(e[t]) : u, _ = (e) => {
		d ? d(e) && p(m, e) : p(m, e);
	};
	if (s) {
		let n = /* @__PURE__ */ P(g()), r = !1;
		return R(() => e[t], (e) => {
			r || (r = !0, n.value = h(e), Rn(() => r = !1));
		}), R(n, (n) => {
			!r && (n !== e[t] || l) && _(n);
		}, { deep: l }), n;
	}
	return Y({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var Tu, Eu, Du = t((() => {
	hu(), X(), hu(), Tu = lu ? window : void 0, Eu = lu ? window.document : void 0, lu && window.navigator, lu && window.location;
}));
// node_modules/ohash/dist/_chunks/is-equal.mjs
function Ou(e) {
	return typeof e == "string" ? `'${e}'` : new Nu().serialize(e);
}
function ku(e, t) {
	if (e === t) return 0;
	let n = Math.min(e.length, t.length), r = 0;
	for (let i = 0; i < n; i++) {
		let n = e.charCodeAt(i), a = t.charCodeAt(i);
		if (n === a) continue;
		let o = n < 128 && Mu[n] ? Mu[n] : n + 128, s = a < 128 && Mu[a] ? Mu[a] : a + 128;
		if (o !== s) return o < s ? -1 : 1;
		r === 0 && (r = n > a ? -1 : 1);
	}
	return e.length === t.length ? r : e.length < t.length ? -1 : 1;
}
function Au(e, t) {
	return e === t || Ou(e) === Ou(t);
}
var ju, Mu, Nu, Pu = t((() => {
	ju = " _-,;:!?.'\"()[]{}@*/\\&#%`^+<=>|~$0123456789abcdefghijklmnopqrstuvwxyz", Mu = /*@__PURE__*/ (function() {
		let e = /* @__PURE__ */ new Uint8Array(128);
		for (let t = 0; t < 69; t++) e[ju.charCodeAt(t)] = t + 1;
		for (let t = 65; t <= 90; t++) e[t] = e[t + 32];
		return e;
	})(), Nu = /*@__PURE__*/ (function() {
		class e {
			#e = /* @__PURE__ */ new Map();
			compare(e, t) {
				let n = typeof e, r = typeof t;
				return n === "string" && r === "string" ? ku(e, t) : n === "number" && r === "number" ? e - t : ku(this.serialize(e, !0), this.serialize(t, !0));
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
				let i = Object.keys(e).sort(ku), a = `${r}{`;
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
})), Fu = t((() => {
	Pu();
}));
// node_modules/reka-ui/dist/shared/arrays.js
function Iu(e, t, n) {
	let r = e.findIndex((e) => Au(e, t)), i = e.findIndex((e) => Au(e, n));
	if (r === -1 || i === -1) return [];
	let [a, o] = [r, i].sort((e, t) => e - t);
	return e.slice(a, o + 1);
}
var Lu = t((() => {
	Fu();
}));
// node_modules/reka-ui/dist/shared/createContext.js
function Ru(e, t) {
	return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function zu(e, t) {
	return [(n) => {
		let r = Xn(t, n);
		if (r || r === null) return r;
		throw Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
	}, (e) => (Yn(t, e), e)];
}
function Bu(e, t, n) {
	return zu(t, Symbol.for(`reka-ui@${e}:${Ru(t, n)}`));
}
function Vu(e, t) {
	return Bu(Hu, e, t);
}
var Hu, Uu = t((() => {
	X(), Hu = "2.12.0";
}));
// node_modules/reka-ui/dist/shared/disabledAttr.js
function Wu(e) {
	return typeof e == "string" && !e.includes("-");
}
function Gu(e, t) {
	let n = t.disabled;
	return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && Wu(e) && e !== "template" && !Ku.includes(e) ? "true" : void 0;
}
var Ku, qu = t((() => {
	Ku = [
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
function Ju() {
	let e = document.activeElement;
	if (e == null) return null;
	for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null;) e = e.shadowRoot.activeElement;
	return e;
}
var Yu = t((() => {}));
// node_modules/reka-ui/dist/shared/handleAndDispatchCustomEvent.js
function Xu(e, t, n) {
	let r = n.originalEvent.target, i = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(i);
}
var Zu = t((() => {}));
// node_modules/reka-ui/dist/shared/renderSlotFragments.js
function Qu(e) {
	return e ? e.flatMap((e) => e.type === q ? Qu(e.children) : [e]) : [];
}
var $u = t((() => {
	X();
})), ed, td, nd = t((() => {
	Uu(), X(), [ed, td] = /*#__PURE__*/ Vu("ConfigProvider");
}));
// node_modules/reka-ui/dist/shared/bodyPointerEvents.js
function rd(e, t) {
	let n = ad.get(e);
	n || (n = {
		owners: /* @__PURE__ */ new Set(),
		original: e.body.style.pointerEvents
	}, ad.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function id(e, t) {
	let n = ad.get(e);
	n?.owners.delete(t) && n.owners.size === 0 && (ad.delete(e), e.body.style.pointerEvents = n.original);
}
var ad, od = t((() => {
	ad = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useBodyScrollLock.js
function sd(e) {
	let t = Math.random().toString(36).substring(2, 7), n = dd();
	n.value.set(t, e ?? !1);
	let r = Y({
		get: () => n.value.get(t) ?? !1,
		set: (e) => n.value.set(t, e)
	});
	return ou(() => {
		n.value.delete(t);
	}), r;
}
function cd(e) {
	let t = window.getComputedStyle(e);
	if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
	{
		let t = e.parentNode;
		return !(t instanceof Element) || t.tagName === "BODY" ? !1 : cd(t);
	}
}
function ld(e) {
	let t = e || window.event, n = t.target;
	return n instanceof Element && cd(n) ? !1 : t.touches.length > 1 || (t.preventDefault && t.cancelable && t.preventDefault(), !1);
}
var ud, dd, fd = t((() => {
	nd(), od(), X(), Du(), hu(), ud = Symbol("useBodyScrollLock"), dd = tu(() => {
		let e = /* @__PURE__ */ P(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ P(), n, r = Y(() => {
			for (let t of e.value.values()) if (t) return !0;
			return !1;
		}), i = ed({ scrollBody: /* @__PURE__ */ P(!0) }), a = null, o = () => {
			n &&= (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, void 0), id(document, ud), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", mu && a?.(), t.value = void 0;
		};
		return R(r, (e, s) => {
			if (!lu) return;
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
			if (mu) {
				let e, t = _u(document, [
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
				}, { passive: !0 }), n = _u(document, "touchmove", (t) => {
					let n = t.touches[0];
					e && t.touches.length === 1 && n.identifier === e.identifier && Math.hypot(n.clientX - e.x, n.clientY - e.y) <= .01 || (e = void 0, ld(t));
				}, { passive: !1 });
				a = () => {
					t(), n();
				};
			}
			Rn(() => {
				r.value && (rd(document, ud), document.body.style.overflow = "hidden");
			});
		}, {
			immediate: !0,
			flush: "sync"
		}), e;
	});
}));
// node_modules/defu/dist/defu.mjs
function pd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null || Symbol.iterator in e ? !1 : Symbol.toStringTag in e ? Object.prototype.toString.call(e) === "[object Module]" : !0;
}
function md(e, t, n = ".", r) {
	if (!pd(t)) return md(e, {}, n, r);
	let i = { ...t };
	for (let t of Object.keys(e)) {
		if (t === "__proto__" || t === "constructor") continue;
		let a = e[t];
		a != null && (r && r(i, t, a, n) || (i[t] = Array.isArray(a) && Array.isArray(i[t]) ? [...a, ...i[t]] : pd(a) && pd(i[t]) ? md(a, i[t], (n ? `${n}.` : "") + t.toString(), r) : a));
	}
	return i;
}
function hd(e) {
	return (...t) => t.reduce((t, n) => md(t, n, "", e), {});
}
var gd, _d = t((() => {
	gd = hd();
}));
// node_modules/reka-ui/dist/shared/useComposing.js
function vd() {
	return typeof navigator < "u" && xd.test(navigator.userAgent);
}
function yd(e) {
	let t = /* @__PURE__ */ P(!1), n = /* @__PURE__ */ P(!0), r = /* @__PURE__ */ P(!1), i = Y(() => t.value && n.value);
	function a() {
		t.value = !0, n.value = !0, r.value = !1;
	}
	function o(e) {
		e.data && (bd.test(e.data) ? (n.value = !0, r.value = !0) : vd() && !r.value && (n.value = !1));
	}
	function s(n) {
		Rn(() => {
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
var bd, xd, Sd = t((() => {
	X(), bd = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, xd = /android/i;
}));
// node_modules/reka-ui/dist/shared/useDirection.js
function Cd(e) {
	let t = ed({ dir: /* @__PURE__ */ P("ltr") });
	return Y(() => e?.value || t.dir?.value || "ltr");
}
var wd = t((() => {
	nd(), X();
}));
// node_modules/reka-ui/dist/shared/useEmitAsProps.js
function Td(e) {
	let t = No(), n = t?.type.emits, r = {};
	return n?.length || console.warn(`No emitted event found. Please check component: ${t?.type.__name}`), n?.forEach((t) => {
		r[he(de(t))] = (...n) => e(t, ...n);
	}), r;
}
var Ed = t((() => {
	X();
}));
// node_modules/reka-ui/dist/shared/useFormControl.js
function Dd(e) {
	return Y(() => !Dt(e) || !!gu(e)?.closest("form"));
}
var Od = t((() => {
	X(), Du();
}));
// node_modules/reka-ui/dist/shared/resolveElement.js
function kd(e) {
	if (e && "$el" in e && ["#text", "#comment"].includes(e.$el?.nodeName)) {
		let t = e.$.subTree;
		for (; t.component;) t = t.component.subTree;
		let n = e.$el.nextElementSibling;
		return t.anchor && n && n.compareDocumentPosition(t.anchor) & 4 ? n : void 0;
	}
	return gu(e);
}
var Ad = t((() => {
	Du();
}));
// node_modules/reka-ui/dist/shared/useForwardExpose.js
function jd() {
	let e = No(), t = /* @__PURE__ */ P(), n = Y(() => r());
	Ba(() => {
		n.value !== r() && Et(t);
	});
	function r() {
		return kd(t.value);
	}
	if (!lu) return {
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
var Md = t((() => {
	Ad(), X(), hu();
}));
// node_modules/reka-ui/dist/shared/useForwardProps.js
function Nd(e) {
	let t = No(), n = Object.keys(t?.type.props ?? {}).reduce((e, n) => {
		let r = (t?.type.props[n]).default;
		return r !== void 0 && (e[n] = r), e;
	}, {}), r = /* @__PURE__ */ jt(e);
	return Y(() => {
		let e = {}, i = t?.vnode.props ?? {};
		return Object.keys(i).forEach((t) => {
			e[de(t)] = i[t];
		}), Object.keys({
			...n,
			...e
		}).reduce((e, t) => (r.value[t] !== void 0 && (e[t] = r.value[t]), e), {});
	});
}
var Pd = t((() => {
	X();
}));
// node_modules/reka-ui/dist/shared/useForwardPropsEmits.js
function Fd(e, t) {
	let n = Nd(e), r = t ? Td(t) : {};
	return Y(() => ({
		...n.value,
		...r
	}));
}
var Id = t((() => {
	Ed(), Pd(), X();
}));
// node_modules/reka-ui/dist/shared/useGraceArea.js
function Ld(e, t) {
	let n = au(!1, 300);
	Jl(() => {
		n.value = !1;
	});
	let r = /* @__PURE__ */ P(null), i = Yl();
	function a() {
		r.value = null, n.value = !1;
	}
	function o(e, t) {
		if (!t) return;
		let i = e.currentTarget, a = {
			x: e.clientX,
			y: e.clientY
		}, o = zd(a, Rd(a, i.getBoundingClientRect()), 1), s = Bd(t.getBoundingClientRect()), c = Hd([...o, ...s]);
		r.value = c, n.value = !0;
	}
	return Zn((n) => {
		if (e.value && t.value) {
			let r = e.value, i = t.value, a = (e) => o(e, i), s = (e) => o(e, r);
			r.addEventListener("pointerleave", a), i.addEventListener("pointerleave", s), n(() => {
				r.removeEventListener("pointerleave", a), i.removeEventListener("pointerleave", s);
			});
		}
	}), Zn((n) => {
		if (r.value) {
			let o = (n) => {
				if (!r.value || !(n.target instanceof Element)) return;
				let o = n.target, s = {
					x: n.clientX,
					y: n.clientY
				}, c = e.value?.contains(o) || t.value?.contains(o), l = !Vd(s, r.value), u = !!o.closest("[data-grace-area-trigger]");
				c ? a() : (l || u) && (a(), i.trigger());
			}, s = e.value?.ownerDocument;
			s?.addEventListener("pointermove", o), n(() => s?.removeEventListener("pointermove", o));
		}
	}), {
		isPointerInTransit: n,
		onPointerExit: i.on
	};
}
function Rd(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function zd(e, t, n = 5) {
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
function Bd(e) {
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
function Vd(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e].x, s = t[e].y, c = t[a].x, l = t[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
function Hd(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), Ud(t);
}
function Ud(e) {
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
var Wd = t((() => {
	X(), hu();
}));
// node_modules/reka-ui/dist/shared/useAgentRegistration.js
function Gd(e, t, n, r, i) {
	Jd.root?.(e, t, n, r, i);
}
function Kd(e, t, n, r) {
	Jd.item?.(e, t, n, r);
}
var qd, Jd, Yd = t((() => {
	qd = Symbol.for("reka-ui:agent"), Jd = globalThis[qd] ||= {};
})), Xd, Zd, Qd, $d, ef, tf, nf, rf, af, of = t((() => {
	Xd = function(e) {
		return typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body;
	}, Zd = /* @__PURE__ */ new WeakMap(), Qd = /* @__PURE__ */ new WeakMap(), $d = {}, ef = 0, tf = function(e) {
		return e && (e.host || tf(e.parentNode));
	}, nf = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = tf(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}, rf = function(e, t, n, r) {
		var i = nf(t, Array.isArray(e) ? e : [e]);
		$d[n] || ($d[n] = /* @__PURE__ */ new WeakMap());
		var a = $d[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
			e && !s.has(e) && (s.add(e), l(e.parentNode));
		};
		i.forEach(l);
		var u = function(e) {
			e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
				if (s.has(e)) u(e);
				else try {
					var t = e.getAttribute(r), i = t !== null && t !== "false", c = (Zd.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
					Zd.set(e, c), a.set(e, l), o.push(e), c === 1 && i && Qd.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
				} catch (t) {
					console.error("aria-hidden: cannot operate on ", e, t);
				}
			});
		};
		return u(t), s.clear(), ef++, function() {
			o.forEach(function(e) {
				var t = Zd.get(e) - 1, i = a.get(e) - 1;
				Zd.set(e, t), a.set(e, i), t || (Qd.has(e) || e.removeAttribute(r), Qd.delete(e)), i || e.removeAttribute(n);
			}), ef--, ef || (Zd = /* @__PURE__ */ new WeakMap(), Zd = /* @__PURE__ */ new WeakMap(), Qd = /* @__PURE__ */ new WeakMap(), $d = {});
		};
	}, af = function(e, t, n) {
		n === void 0 && (n = "data-aria-hidden");
		var r = Array.from(Array.isArray(e) ? e : [e]), i = t || Xd(e);
		return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), rf(r, i, n, "aria-hidden")) : function() {
			return null;
		};
	};
}));
// node_modules/reka-ui/dist/shared/useHideOthers.js
function sf(e) {
	let t;
	function n() {
		t?.(), t = void 0;
	}
	R(() => gu(e), async (e, r, i) => {
		if (n(), !e) return;
		let a = !1;
		if (i(() => {
			a = !0;
		}), await Rn(), await Rn(), a) return;
		let o = !1;
		try {
			o = !!e?.closest("[popover]:not(:popover-open)");
		} catch {}
		o || (Jd.hiding?.(), t = af(e));
	}, { flush: "sync" }), Va(n);
}
var cf = t((() => {
	Yd(), X(), Du(), of();
}));
// node_modules/reka-ui/dist/shared/useId.js
function lf(e, t = "reka") {
	if (e) return e;
	let n = ed({ useId: void 0 }), r = n.useId ? n.useId() : _r();
	return t ? `${t}-${r}` : r;
}
var uf = t((() => {
	nd(), X();
}));
// node_modules/reka-ui/dist/shared/useKbd.js
function df() {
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
var ff = t((() => {}));
// node_modules/reka-ui/dist/shared/useReferencedId.js
function pf(e, t, n) {
	let r = Cf.get(e);
	r || Cf.set(e, r = {});
	let i = r[t];
	if (i) return i;
	if (i = r[t] = {
		claims: /* @__PURE__ */ new Map(),
		types: /* @__PURE__ */ new Set(),
		id: /* @__PURE__ */ wt()
	}, n) {
		let n = Object.getOwnPropertyDescriptor(e, t), r = n?.value, a = n?.get ? () => n.get.call(e) : () => r, { types: o, id: s } = i;
		Object.defineProperty(e, t, {
			configurable: !0,
			enumerable: !0,
			get() {
				let e = No(), t = a();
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
function mf(e) {
	let t = e.claims.values().next().value;
	e.id.value !== t && (e.id.value = t);
}
function hf(e) {
	let t = e.attrs.id;
	return typeof t == "string" && t ? t : void 0;
}
function gf(e) {
	return e.provides;
}
function _f(e, t) {
	for (let n = e.parent; n; n = n.parent) {
		let e = gf(n);
		if (!(n.parent && e === gf(n.parent)) && Object.getOwnPropertySymbols(e).some((n) => e[n] === t)) return n;
	}
}
function vf(e, t) {
	if (e) {
		if (e.component) t(e.component), vf(e.component.subTree, t);
		else if (e.suspense) vf(e.suspense.activeBranch, t), vf(e.suspense.pendingBranch, t);
		else if (Array.isArray(e.children)) for (let n of e.children) vf(n, t);
	}
}
function yf(e, t) {
	let n = _f(e, t);
	n && n.update && (n.proxy?.$forceUpdate(), vf(n.subTree, (t) => {
		t !== e && !t.isUnmounted && t.update && t.proxy?.$forceUpdate();
	}));
}
function bf(e) {
	let t = e.subTree?.el?.id;
	return t && t !== e.subTree.props?.id ? t : void 0;
}
function xf(e, t, n, r, i, a) {
	let o = !Cf.get(t)?.[n], s = pf(t, n, r);
	s.types.add(e.type);
	let c = () => {
		let t = i && bf(e) || hf(e);
		t ? s.claims.set(e, t) : s.claims.delete(e), mf(s);
	};
	c(), o && r && yf(e, t);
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
		a ? Ra(t, e) : t(), Ba(t, e);
	} else za(c, e);
	Va(() => {
		l?.disconnect(), s.claims.delete(e), mf(s);
	}, e);
}
function Sf(e, t, n = !0) {
	let r = No();
	if (!r) return;
	let i = !!r.props.asChild;
	hf(r) ? xf(r, e, t, n, i, !0) : i && Ra(() => {
		bf(r) && xf(r, e, t, n, !0, !1);
	});
}
var Cf, wf = t((() => {
	X(), Cf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useSize.js
function Tf(e) {
	let t = /* @__PURE__ */ P(), n = Y(() => t.value?.width ?? 0), r = Y(() => t.value?.height ?? 0), i;
	return Ra(() => {
		let n = gu(e);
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
var Ef = t((() => {
	X(), Du();
}));
// node_modules/reka-ui/dist/shared/useStateMachine.js
function Df(e, t) {
	let n = /* @__PURE__ */ P(e);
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
var Of = t((() => {
	X();
}));
// node_modules/reka-ui/dist/shared/useTriggerId.js
function kf(e) {
	let t = If.get(e);
	return t || (t = /* @__PURE__ */ P(0), If.set(e, t)), t;
}
function Af(e, t) {
	for (let n of t) {
		let t = /* @__PURE__ */ P(e[n]);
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
function jf(e, t, n) {
	let r = Ir(), i = r.id;
	typeof i == "string" && i ? e.triggerId = i : !e.triggerId && n && (e.triggerId = n()), za(() => {
		r.id !== i && (i = r.id, typeof i == "string" && i && (e.triggerId = i));
	});
	let a = () => {
		let n = t.value?.id;
		n && n !== e.triggerId && (e.triggerId = n);
	};
	Ra(a), Ba(a);
}
function Mf(e, t) {
	jf({
		get triggerId() {
			return e.contentId;
		},
		set triggerId(t) {
			e.contentId = t;
		}
	}, t), Nf(e, t);
}
function Nf(e, t) {
	R(t, (t) => {
		t?.id && t.id !== e.contentId && (e.contentId = t.id);
	}, { flush: "post" });
}
function Pf(e, t) {
	let n = kf(e), r = No(), i = !1, a = (e) => {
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
	}), Ra(d), R(t, d, { flush: "post" }), Tr(() => {
		o = !1, d();
	}), Er(() => {
		o = !0, d();
	}), Va(() => {
		c?.disconnect(), a(!1);
	});
}
function Ff(e, t = e) {
	let n = kf(t);
	return Y(() => n.value > 0 && e.contentId || void 0);
}
var If, Lf = t((() => {
	X(), If = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useTypeahead.js
function Rf(e) {
	return e.value?.textValue || e.ref.textContent?.trim() || "";
}
function zf(e) {
	let t = au("", 1e3), n = (e, n, r) => (t.value += e, Vf(n, t.value, r, Rf));
	return {
		search: t,
		handleTypeaheadSearch: (r, i) => {
			if (e) {
				t.value += r, e(r);
				return;
			}
			let a = n(r, i, i.find((e) => e.ref === Ju()));
			return a && a.ref.focus(), a?.ref;
		},
		findTypeaheadMatch: n,
		resetTypeahead: () => {
			t.value = "";
		}
	};
}
function Bf(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
function Vf(e, t, n, r = String) {
	let i = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, a = n ? e.indexOf(n) : -1, o = Bf(e, Math.max(a, 0));
	i.length === 1 && (o = o.filter((e) => e !== n));
	let s = o.find((e) => r(e).toLowerCase().startsWith(i.toLowerCase()));
	return s === n ? void 0 : s;
}
var Hf = t((() => {
	Yu(), hu();
}));
Of(), X(), Du(), hu();
function Uf(e, t) {
	let n = /* @__PURE__ */ P(), r = /* @__PURE__ */ P("none"), i = /* @__PURE__ */ P(e), a = e.value ? "mounted" : "unmounted", o, s = t.value?.ownerDocument.defaultView ?? Tu, { state: c, dispatch: l } = Df(a, {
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
		if (lu) {
			let n = new CustomEvent(e, {
				bubbles: !1,
				cancelable: !1
			});
			t.value?.dispatchEvent(n);
		}
	}, d = !1, f = () => {
		u("enter"), Wf(t.value) === "none" && u("after-enter");
	};
	R(e, async (e, i) => {
		let a = i !== e;
		if (await Rn(), a) {
			d = !1;
			let a = r.value, o = Wf(t.value);
			e ? (l("MOUNT"), t.value ? f() : d = !0) : o === "none" || o === "undefined" || n.value?.display === "none" ? (l("UNMOUNT"), u("leave"), u("after-leave")) : i && a !== o ? (l("ANIMATION_OUT"), u("leave")) : (l("UNMOUNT"), u("after-leave"));
		}
	}, { immediate: !0 });
	let p = (e) => {
		if (e.target !== t.value) return;
		let n = Wf(t.value), r = n.includes(CSS.escape(e.animationName)), a = c.value === "mounted" ? "enter" : "leave";
		if (r && (u(`after-${a}`), l("ANIMATION_END"), !i.value)) {
			let e = t.value.style.animationFillMode;
			t.value.style.animationFillMode = "forwards", o = s?.setTimeout(() => {
				t.value?.style.animationFillMode === "forwards" && (t.value.style.animationFillMode = e);
			});
		}
		n === "none" && l("ANIMATION_END");
	}, m = (e) => {
		e.target === t.value && (r.value = Wf(t.value));
	}, h = R(t, (e, t, r) => {
		e ? (n.value = getComputedStyle(e), e.addEventListener("animationstart", m), e.addEventListener("animationcancel", p), e.addEventListener("animationend", p), r(() => {
			n.value = void 0, o !== void 0 && s?.clearTimeout(o), e.removeEventListener("animationstart", m), e.removeEventListener("animationcancel", p), e.removeEventListener("animationend", p);
		}), d && (d = !1, f())) : l("ANIMATION_END");
	}, { immediate: !0 }), g = R(c, (e) => {
		r.value = e === "mounted" ? Wf(t.value) : "none";
	});
	return Ha(() => {
		h(), g(), o !== void 0 && s?.clearTimeout(o);
	}), { isPresent: Y(() => ["mounted", "unmountSuspended"].includes(c.value)) };
}
function Wf(e) {
	return e && getComputedStyle(e).animationName || "none";
}
$u(), X(), Du();
var Gf = /*#__PURE__*/ gr({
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
		let { present: r, forceMount: i } = /* @__PURE__ */ At(e), a = /* @__PURE__ */ P(), { isPresent: o } = Uf(r, a);
		n({ present: o });
		let s = t.default({ present: o.value });
		s = Qu(s || []);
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
			let t = gu(e);
			return t ? (t?.hasAttribute === void 0 || (t?.hasAttribute("data-reka-popper-content-wrapper") ? a.value = t.firstElementChild : a.value = t), t) : (a.value = void 0, t);
		} }) : null;
	}
});
// node_modules/reka-ui/dist/Primitive/Slot.js
function Kf(e, t) {
	if (!t.default) return null;
	let n = Qu(t.default()), r = n.findIndex((e) => e.type !== Co);
	if (r === -1) return n;
	let i = n[r], a = i.props ? Vi(e, i.props) : e;
	a !== e && delete a.ref;
	let o = Ii({
		...i,
		props: {}
	}, a);
	o.props.disabled === !1 && Wu(o.type) && (o.props.disabled = void 0);
	let s = Gu(o.type, o.props);
	return s && (o.props["aria-disabled"] = s), n.length === 1 ? o : (n[r] = o, n);
}
var qf, Jf = t((() => {
	qu(), $u(), X(), qf = /*#__PURE__*/ gr({
		name: "PrimitiveSlot",
		inheritAttrs: !1,
		setup() {
			let { attrs: e, slots: t } = No();
			return () => Kf(e, t);
		}
	});
}));
// node_modules/reka-ui/dist/Primitive/Primitive.js
function Yf(e) {
	return !!e && typeof e == "object" && (!!e.template || Yf(e.extends) || Array.isArray(e.mixins) && e.mixins.some(Yf));
}
function Xf(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((e) => typeof e == "function") ? !0 : Yf(t);
}
function Zf(e) {
	return !ep.test(e) || tp.test(e) ? !1 : e.includes("-") || !np.test(e);
}
function Qf(e) {
	return typeof e == "string" ? !Zf(e) : Xf(e);
}
var $f, ep, tp, np, rp, ip = t((() => {
	qu(), Jf(), X(), $f = [
		"area",
		"img",
		"input"
	], ep = /^[a-z][\w.-]*$/i, tp = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, np = /[_.]/, rp = /*#__PURE__*/ gr({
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
			let { attrs: t, slots: n } = No(), r = /* @__PURE__ */ xt(e), i = r.asChild ? "template" : r.as;
			return typeof i == "string" && $f.includes(i) ? () => ea(i, t) : i === "template" ? () => Kf(t, n) : () => {
				let e = Qf(r.as) ? "div" : r.as, i = Gu(e, t);
				return ea(e, i ? {
					...t,
					"aria-disabled": i
				} : t, { default: n.default });
			};
		}
	});
}));
Ad(), X();
function ap() {
	let e = /* @__PURE__ */ P();
	return {
		primitiveElement: e,
		currentElement: Y(() => kd(e.value))
	};
}
X(), hu();
function op(e) {
	let t = Object.keys(e), n = Ne(), r = /* @__PURE__ */ wt(0), i = !1;
	function a() {
		if (i = !0, !lu || n && !n.active) return;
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
Uu(), Yd(), Lf(), X(), Du();
var [sp, cp] = /*#__PURE__*/ Vu("DialogRoot"), lp = /* @__PURE__ */ gr({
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
		let n = e, r = wu(n, "open", t, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), i = /* @__PURE__ */ P(), a = /* @__PURE__ */ P(), o = /* @__PURE__ */ P(!1), { modal: s, unmountOnHide: c } = /* @__PURE__ */ At(n), l = sp(null), u = /* @__PURE__ */ P(0), d;
		if (l) {
			let e = Symbol("nestedDialog");
			R([r, u], ([t, n]) => l.onNestedOpenChange(e, n + +!!t), { immediate: !0 }), Va(() => l.onNestedOpenChange(e, 0));
		}
		return Gd("dialog", cp(Af({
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
		}, ["contentId"])), n), (e, t) => B(e.$slots, "default", {
			open: F(r),
			close: () => r.value = !1
		});
	}
});
Md(), ip(), X();
var up = /* @__PURE__ */ gr({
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
		jd();
		let n = sp();
		return (r, i) => (V(), U(F(rp), Vi(t, {
			type: e.as === "button" ? "button" : void 0,
			onClick: i[0] ||= (e) => F(n).onOpenChange(!1)
		}), {
			default: I(() => [B(r.$slots, "default")]),
			_: 3
		}, 16, ["type"]));
	}
});
// node_modules/reka-ui/dist/shared/vShowWhenKept.js
X();
var dp = "kept", fp = (e) => e.arg === dp, pp = (e) => ({
	...e,
	transition: null
}), mp = (e) => e.transition?.persisted ? e : pp(e), hp = {
	name: "show",
	beforeMount(e, t, n, r) {
		fp(t) && Xs.beforeMount(e, t, mp(n), r);
	},
	mounted(e, t, n, r) {
		fp(t) && Xs.mounted(e, t, mp(n), r);
	},
	updated(e, t, n, r) {
		let i = r.dirs?.some((e) => e.dir === hp && fp(e)) ?? !1;
		fp(t) ? i ? Xs.updated(e, t, n, r) : Xs.beforeMount(e, t, pp(n), null) : i && Xs.updated(e, {
			...t,
			value: !0
		}, n, r);
	},
	beforeUnmount(e, t, n, r) {
		fp(t) && Xs.beforeUnmount(e, t, n, r);
	},
	getSSRProps(e) {
		return fp(e) && !e.value ? { style: { display: "none" } } : {};
	}
};
// node_modules/reka-ui/dist/FocusScope/utils.js
function gp(e) {
	let t = e?.ownerDocument;
	if (!t) return !1;
	let n = Np.get(e);
	for (let e = n?.parent; e; e = e.parent) if (e.focusLeftAtUnmount !== void 0) return e.focusLeftAtUnmount;
	let r = t.activeElement;
	for (; r?.shadowRoot?.activeElement;) r = r.shadowRoot.activeElement;
	if (!r || r === t.body || r === t.documentElement) return !1;
	for (let t = r; t; t = t.parentElement ?? t.getRootNode().host ?? null) {
		if (t === e) return !1;
		for (let e = Np.get(t); e; e = e.parent) if (e === n) return !1;
	}
	return !0;
}
function _p(e, t) {
	let n = t;
	for (; n;) {
		if (e.contains(n)) return !0;
		n = n.getRootNode().host ?? null;
	}
	return !1;
}
function vp(e, { select: t = !1 } = {}) {
	let n = Ju();
	for (let r of e) if (kp(r, { select: t }), Ju() !== n) return !0;
}
function yp(e, t = bp(e)) {
	return [Ep(t, e), Ep([...t].reverse(), e)];
}
function bp(e) {
	let t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return xp(e) || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (; n.nextNode();) t.push(n.currentNode);
	return wp(t, e).sort((e, t) => e.tabIndex === t.tabIndex ? 0 : e.tabIndex === 0 ? 1 : t.tabIndex === 0 ? -1 : e.tabIndex - t.tabIndex);
}
function xp(e) {
	return !!e.disabled || e.matches(":disabled");
}
function Sp(e) {
	return e?.tagName === "INPUT" && e.type === "radio";
}
function Cp(e, t) {
	return Sp(e) && Sp(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function wp(e, t) {
	let n = e.filter((e) => Sp(e) && e.checked && e.name !== "" && !Dp(e, { upTo: t }));
	if (!n.length) return e;
	let r = Ju();
	return e.filter((e) => !Sp(e) || e === r || n.includes(e) || !n.some((t) => Cp(t, e)));
}
function Tp(e, t) {
	let n = e.indexOf(t);
	n === -1 && (n = e.findIndex((e) => Cp(e, t)));
	let r = Sp(t) ? [t] : [];
	return e.filter((e, t) => !Sp(e) || e.name === "" ? t > n : Dp(e, {}) || !e.checked && r.some((t) => Cp(t, e)) ? !1 : (r.push(e), t > n));
}
function Ep(e, t) {
	for (let n of e) if (!Dp(n, { upTo: t })) return n;
}
function Dp(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function Op(e) {
	return e instanceof HTMLInputElement && "select" in e;
}
function kp(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = Ju();
		e.focus({ preventScroll: !0 }), e !== n && Op(e) && t && e.select();
	}
}
var Ap, jp, Mp, Np, Pp = t((() => {
	Yu(), Ap = "focusScope.autoFocusOnMount", jp = "focusScope.autoFocusOnUnmount", Mp = {
		bubbles: !1,
		cancelable: !0
	}, Np = /* @__PURE__ */ new WeakMap();
})), Fp, Ip = t((() => {
	X(), Fp = /*#__PURE__*/ ft({
		layersRoot: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set()
	});
}));
// node_modules/reka-ui/dist/DismissableLayer/utils.js
function Lp(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e.ownerDocument?.defaultView;
	return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function Rp(e, t) {
	if (!Lp(t)) return !1;
	if (e.contains(t)) return !0;
	let n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
	if (r?.hasAttribute("data-editable-root") && n?.hasAttribute("data-editable-root") && ![...Fp.layersRoot].some((n) => n.contains(t) && !n.contains(e))) return !1;
	let i = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
	return !!(n && (r === n || i.indexOf(r) < i.indexOf(n)));
}
function zp(e, t, n = !0, r = () => !0) {
	let i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(() => {}), o = /* @__PURE__ */ new WeakMap(), s = !1, c = [], l = () => {};
	function u() {
		s = !1, l();
		let e = c;
		c = [], e.forEach((e) => e());
	}
	function d(e) {
		s ? c.push(e) : e();
	}
	return Zn((d) => {
		if (!lu || !Dt(n)) return;
		let f = t?.value?.ownerDocument ?? globalThis.document, p = () => u(), m = (e) => {
			s && u(), o.set(e, r());
		}, h = async (n) => {
			let c = n.target;
			if (t?.value && c) {
				if (!(o.get(n) ?? r())) f.removeEventListener("click", a.value), i.value = !1;
				else if (Rp(t.value, c)) f.removeEventListener("click", a.value), i.value = !1;
				else {
					if (n.target && !i.value) {
						let t = { originalEvent: n };
						function r() {
							Xu(Vp, e, t);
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
			Dt(n) && (i.value = !0);
		},
		runAfterTouchPress: d
	};
}
function Bp(e, t, n = !0) {
	let r = /* @__PURE__ */ P(!1);
	return Zn((i) => {
		if (!lu || !Dt(n)) return;
		let a = t?.value?.ownerDocument ?? globalThis.document, o = async (n) => {
			if (!t?.value) return;
			await Rn(), await Rn();
			let i = n.target;
			t.value && i && !Rp(t.value, i) && n.target && !r.value && Xu(Hp, e, { originalEvent: n });
		};
		a.addEventListener("focusin", o), i(() => a.removeEventListener("focusin", o));
	}), {
		onFocusCapture: () => {
			Dt(n) && (r.value = !0);
		},
		onBlurCapture: () => {
			Dt(n) && (r.value = !1);
		}
	};
}
var Vp, Hp, Up = t((() => {
	Zu(), Ip(), X(), hu(), Vp = "dismissableLayer.pointerDownOutside", Hp = "dismissableLayer.focusOutside";
})), Wp, Gp = t((() => {
	od(), Md(), ip(), Ip(), Up(), X(), Du(), Wp = /* @__PURE__ */ gr({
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
			let n = e, r = t, a = Y(() => n.present && !n.exiting), { forwardRef: o, currentElement: s } = jd(), c = Y(() => s.value?.ownerDocument ?? globalThis.document), l = Y(() => Fp.layersRoot), u = Y(() => s.value ? Array.from(l.value).indexOf(s.value) : -1), d = Y(() => Fp.layersWithOutsidePointerEventsDisabled.size > 0), f = Y(() => {
				let e = Array.from(l.value), [t] = e.filter((e) => Fp.layersWithOutsidePointerEventsDisabled.has(e)).slice(-1), n = e.indexOf(t);
				return u.value >= n;
			}), p = zp(async (e) => {
				let t = [...Fp.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("pointerDownOutside", e), r("interactOutside", e), await Rn(), e.defaultPrevented || r("dismiss"));
			}, s, () => a.value, () => f.value), m = Bp((e) => p.runAfterTouchPress(() => {
				let t = [...Fp.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("focusOutside", e), r("interactOutside", e), e.defaultPrevented || r("dismiss"));
			}), s);
			return bu("Escape", (e) => {
				a.value && u.value === l.value.size - 1 && (r("escapeKeyDown", e), e.defaultPrevented || r("dismiss"));
			}, { target: () => c.value?.defaultView ?? globalThis.window }), R([
				s,
				() => n.disableOutsidePointerEvents,
				() => n.present
			], ([e, t, n], r, i) => {
				if (e && n && t) {
					let t = e.ownerDocument;
					rd(t, e), Fp.layersWithOutsidePointerEventsDisabled.add(e), i(() => {
						Fp.layersWithOutsidePointerEventsDisabled.delete(e), id(t, e);
					});
				}
			}, { immediate: !0 }), R([s, a], ([e, t], n, r) => {
				e && t && (l.value.add(e), r(() => {
					l.value.delete(e);
				}));
			}, { immediate: !0 }), Zn((e) => {
				e(() => {
					s.value && (l.value.delete(s.value), Fp.layersWithOutsidePointerEventsDisabled.delete(s.value));
				});
			}), (t, n) => (V(), U(F(rp), {
				ref: F(o),
				"as-child": e.asChild,
				as: e.as,
				"data-dismissable-layer": "",
				style: i({ pointerEvents: d.value ? f.value ? "auto" : "none" : void 0 }),
				onFocusCapture: F(m).onFocusCapture,
				onBlurCapture: F(m).onBlurCapture,
				onPointerdownCapture: F(p).onPointerDownCapture
			}, {
				default: I(() => [B(t.$slots, "default")]),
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
function Kp() {
	let e = Jp();
	return {
		add(t) {
			let n = e.value[0];
			t !== n && n?.pause(), e.value = qp(e.value, t), e.value.unshift(t), t.resume();
		},
		remove(t) {
			e.value = qp(e.value, t), e.value[0]?.resume();
		}
	};
}
function qp(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
var Jp, Yp = t((() => {
	X(), Du(), Jp = Xl(() => /* @__PURE__ */ P([]));
})), Xp, Zp, Qp = t((() => {
	Yu(), Md(), ip(), Pp(), Yp(), X(), hu(), Xp = Symbol("FocusScopeNode"), Zp = /* @__PURE__ */ gr({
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
			let n = e, r = t, { currentRef: i, currentElement: a } = jd(), o = /* @__PURE__ */ P(null), s = Kp(), c = { parent: Xn(Xp, void 0) };
			Yn(Xp, c), R(a, (e) => {
				e && Np.set(e, c);
			}, { immediate: !0 });
			let l = /*#__PURE__*/ ft({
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
				let r = Ju();
				r && _p(e, r) ? o.value = r : e.contains(t) || kp(e);
			}
			Zn((e) => {
				if (!lu) return;
				let t = a.value;
				if (!n.trapped) return;
				let r = t?.ownerDocument ?? document, i = t ? t.getRootNode() : r;
				function s(e) {
					if (l.paused || !t) return;
					let n = e.target;
					t.contains(n) ? o.value = n : kp(o.value, { select: !0 });
				}
				function c(e) {
					if (l.paused || !t) return;
					let n = e.relatedTarget;
					n !== null && (t.contains(n) || kp(o.value, { select: !0 }));
				}
				function d(e) {
					e.some((e) => e.removedNodes.length > 0) && u();
				}
				function f(e) {
					if (l.paused || !t) return;
					let n = e.composedPath()[0];
					_p(t, n) || kp(o.value, { select: !0 });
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
				let n = new CustomEvent(Ap, Mp), i = (e) => r("mountAutoFocus", e);
				e.addEventListener(Ap, i), e.dispatchEvent(n), e.removeEventListener(Ap, i), n.defaultPrevented || (vp(bp(e), { select: !0 }), Ju() === t && kp(e));
			}
			Zn(async (e) => {
				let t = a.value, i = !1;
				if (e(() => {
					i = !0;
				}), await Rn(), !t || i) return;
				n.present !== !1 && s.add(l);
				let o = Ju();
				!t.contains(o) && n.present !== !1 && d(t, o), e(() => {
					let e = new CustomEvent(jp, Mp), n = (e) => {
						r("unmountAutoFocus", e);
					};
					t.addEventListener(jp, n), c.focusLeftAtUnmount = gp(t), t.dispatchEvent(e), t.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
						!e.defaultPrevented && !gp(t) && kp(o ?? document.body, { select: !0 }), t.removeEventListener(jp, n), s.remove(l), t.removeAttribute("data-focus-scope-unmounting"), c.focusLeftAtUnmount = void 0;
					}, 0);
				});
			}), R(() => n.present, async (e, t) => {
				if (!lu) return;
				if (e === !1 && t === !0) {
					s.remove(l);
					return;
				}
				if (e !== !0 || t !== !1) return;
				s.add(l), await Rn();
				let n = a.value;
				if (!n) return;
				let r = Ju();
				n.contains(r) || d(n, r);
			});
			function f(e) {
				if (!n.loop && !n.trapped || l.paused) return;
				let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, r = Ju();
				if (t && r) {
					let t = e.currentTarget, i = bp(t), [a, o] = yp(t, i);
					a && o ? Ep(Tp(e.shiftKey ? [...i].reverse() : i, r), t) || (e.preventDefault(), n.loop && kp(e.shiftKey ? o : a, { select: !0 })) : r === t && e.preventDefault();
				}
			}
			return (t, n) => (V(), U(F(rp), {
				ref_key: "currentRef",
				ref: i,
				tabindex: "-1",
				"as-child": e.asChild,
				as: e.as,
				onKeydown: f
			}, {
				default: I(() => [B(t.$slots, "default")]),
				_: 3
			}, 8, ["as-child", "as"]));
		}
	});
})), $p = ["Enter", " "], em = [
	"ArrowDown",
	"PageUp",
	"Home"
], tm = [
	"ArrowUp",
	"PageDown",
	"End"
];
[...em, ...tm], [...$p], [...$p];
function nm(e) {
	return e ? "open" : "closed";
}
Yu(), Pp(), X();
var rm = /* @__PURE__ */ new WeakMap(), im = /* @__PURE__ */ new WeakSet();
function am(e, t) {
	rm.set(e, t), im.add(e), setTimeout(() => im.delete(e));
}
function om(e, t) {
	if (im.delete(e)) return;
	let n = Ju();
	n && t && _p(t, n) || rm.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function sm(e) {
	return rm.get(e) ?? void 0;
}
function cm(e) {
	return [sm(e), e.triggerElement.value].find((e) => e?.isConnected);
}
Md(), uf(), Lf(), Gp(), Qp(), X(), hu();
var lm = /* @__PURE__ */ gr({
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
		let n = e, r = t, i = sp(), { forwardRef: a, currentElement: o } = jd();
		return Mf(i, o), Pf(i, o), i.titleId ||= lf(void 0, "reka-dialog-title"), i.descriptionId ||= lf(void 0, "reka-dialog-description"), Ra(() => {
			i.contentElement = o;
		}), R(i.open, (e) => {
			e && lu && om(i, o.value);
		}, {
			immediate: !0,
			flush: "sync"
		}), Ha(() => {
			i.contentElement === o && (i.contentElement = /* @__PURE__ */ wt());
		}), (t, o) => (V(), U(F(Zp), {
			"as-child": "",
			loop: "",
			trapped: n.trapFocus,
			present: n.present,
			onMountAutoFocus: o[5] ||= (e) => r("openAutoFocus", e),
			onUnmountAutoFocus: o[6] ||= (e) => r("closeAutoFocus", e)
		}, {
			default: I(() => [J(F(Wp), Vi({
				id: F(i).contentId,
				ref: F(a),
				as: e.as,
				"as-child": e.asChild,
				present: F(i).open.value && n.present,
				"disable-outside-pointer-events": e.disableOutsidePointerEvents,
				role: "dialog",
				"aria-describedby": F(i).descriptionId,
				"aria-labelledby": F(i).titleId,
				"data-state": F(nm)(F(i).open.value),
				"data-nested-dialog-open": F(i).nestedOpenDialogCount.value > 0 ? "" : void 0,
				style: { "--nested-dialogs": F(i).nestedOpenDialogCount.value }
			}, t.$attrs, {
				onDismiss: o[0] ||= (e) => F(i).onOpenChange(!1),
				onEscapeKeyDown: o[1] ||= (e) => r("escapeKeyDown", e),
				onFocusOutside: o[2] ||= (e) => r("focusOutside", e),
				onInteractOutside: o[3] ||= (e) => r("interactOutside", e),
				onPointerDownOutside: o[4] ||= (e) => r("pointerDownOutside", e)
			}), {
				default: I(() => [B(t.$slots, "default")]),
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
fd(), Ed(), Md(), cf(), Pp(), X();
var um = /* @__PURE__ */ gr({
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
		let n = e, r = t, i = sp(), a = sd(!1);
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
		let o = Td(r), { forwardRef: s, currentElement: c } = jd();
		sf(Y(() => i.open.value && n.present ? c.value : void 0));
		let l = Y(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && !gp(i.contentElement.value ?? null) && cm(i)?.focus();
		}), (t, r) => (V(), U(lm, Vi({
			...l.value,
			...F(o)
		}, {
			ref: F(s),
			present: e.present,
			"trap-focus": F(i).open.value,
			"disable-outside-pointer-events": n.disableOutsidePointerEvents,
			onCloseAutoFocus: r[0] ||= (e) => {
				e.defaultPrevented || (e.preventDefault(), F(gp)(e.target) || F(cm)(F(i))?.focus());
			},
			onPointerDownOutside: r[1] ||= (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			},
			onFocusOutside: r[2] ||= (e) => {
				e.preventDefault();
			}
		}), {
			default: I(() => [B(t.$slots, "default")]),
			_: 3
		}, 16, [
			"present",
			"trap-focus",
			"disable-outside-pointer-events"
		]));
	}
});
Ed(), Md(), Pp(), X();
var dm = /* @__PURE__ */ gr({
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
		let n = e, r = Td(t);
		jd();
		let i = sp(), a = /* @__PURE__ */ P(!1), o = /* @__PURE__ */ P(!1), s = Y(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && (!a.value && !gp(i.contentElement.value ?? null) && cm(i)?.focus(), a.value = !1, o.value = !1);
		}), (t, n) => (V(), U(lm, Vi({
			...s.value,
			...F(r)
		}, {
			present: e.present,
			"trap-focus": !1,
			"disable-outside-pointer-events": !1,
			onCloseAutoFocus: n[0] ||= (e) => {
				e.defaultPrevented || (!a.value && !F(gp)(e.target) && F(cm)(F(i))?.focus(), e.preventDefault()), a.value = !1, o.value = !1;
			},
			onInteractOutside: n[1] ||= (e) => {
				e.defaultPrevented || (a.value = !0, e.detail.originalEvent.type === "pointerdown" && (o.value = !0));
				let t = e.target;
				[F(i).triggerElement.value, F(sm)(F(i))].some((e) => e?.contains(t)) && e.preventDefault(), e.detail.originalEvent.type === "focusin" && o.value && e.preventDefault();
			}
		}), {
			default: I(() => [B(t.$slots, "default")]),
			_: 3
		}, 16, ["present"]));
	}
});
Ed(), Md(), X();
var fm = /* @__PURE__ */ gr({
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
		let n = e, r = t, i = sp(), a = Td(r), { forwardRef: o } = jd(), s = Y(() => n.forceMount || !i.unmountOnHide.value), c = Y(() => !n.forceMount && !i.unmountOnHide.value), l = Y(() => c.value ? "kept" : null), u = Y(() => i.modal.value ? um : dm);
		return (e, t) => (V(), U(F(Gf), {
			present: F(i).open.value,
			"force-mount": s.value
		}, {
			default: I(({ present: t }) => [L((V(), U(jr(u.value), Vi({
				ref: F(o),
				present: !s.value || t
			}, {
				...n,
				...F(a),
				...e.$attrs
			}), {
				default: I(() => [B(e.$slots, "default")]),
				_: 3
			}, 16, ["present"])), [[
				F(hp),
				!c.value || t,
				l.value
			]])]),
			_: 3
		}, 8, ["present", "force-mount"]));
	}
});
fd(), Md(), ip(), X();
var pm = /* @__PURE__ */ gr({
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
		let t = e, n = sp(), r = sd(t.present);
		return R(() => t.present, (e) => r.value = e), R(() => t.present || n.open.value, (e) => n.overlayPresent.value = e, { immediate: !0 }), Va(() => n.overlayPresent.value = !1), jd(), (t, r) => (V(), U(F(rp), {
			as: e.as,
			"as-child": e.asChild,
			"data-state": F(n).open.value ? "open" : "closed",
			style: { "pointer-events": "auto" },
			onPointerdown: r[0] ||= xc(() => {}, [
				"left",
				"self",
				"prevent"
			])
		}, {
			default: I(() => [B(t.$slots, "default")]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state"
		]));
	}
});
Md(), X();
var mm = /* @__PURE__ */ gr({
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
		let t = e, n = sp(), { forwardRef: r } = jd(), i = Y(() => t.forceMount || !n.unmountOnHide.value);
		return (t, a) => F(n)?.modal.value ? (V(), U(F(Gf), {
			key: 0,
			present: F(n).open.value,
			"force-mount": i.value
		}, {
			default: I(({ present: a }) => [L(J(pm, Vi(t.$attrs, {
				ref: F(r),
				as: e.as,
				"as-child": e.asChild,
				present: !i.value || a
			}), {
				default: I(() => [B(t.$slots, "default")]),
				_: 3
			}, 16, [
				"as",
				"as-child",
				"present"
			]), [[Xs, e.forceMount || F(n).unmountOnHide.value || a]])]),
			_: 3
		}, 8, ["present", "force-mount"])) : K("v-if", !0);
	}
});
nd(), Yd(), X(), Du();
var hm = /* @__PURE__ */ gr({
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
		let t = e, n = ed({}), r = Y(() => t.to ?? n.teleportTo?.value ?? "body"), i = vu();
		return Gd("portal", t, t), (t, n) => F(i) || e.forceMount ? (V(), U(Ta, {
			key: 0,
			to: r.value,
			disabled: e.disabled,
			defer: e.defer
		}, [B(t.$slots, "default")], 8, [
			"to",
			"disabled",
			"defer"
		])) : K("v-if", !0);
	}
});
// node_modules/reka-ui/dist/Dialog/DialogPortal.js
X();
var gm = /* @__PURE__ */ gr({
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
		return (e, n) => (V(), U(F(hm), s(Fi(t)), {
			default: I(() => [B(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Md(), wf(), ip(), X();
var _m = /* @__PURE__ */ gr({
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
		let t = e, n = sp();
		return Sf(n, "titleId"), jd(), (e, r) => (V(), U(F(rp), Vi(t, { id: F(n).titleId }), {
			default: I(() => [B(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
Md(), uf(), Lf(), ip(), X();
var vm = /* @__PURE__ */ gr({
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
		let t = e, n = sp(), { forwardRef: r, currentElement: i } = jd();
		n.contentId ||= lf(void 0, "reka-dialog-content");
		let a = Ff(n);
		Ra(() => {
			n.triggerElement.value = i.value;
		});
		function o(e) {
			n.open.value || am(n, e.currentTarget), n.onOpenToggle();
		}
		return (i, s) => (V(), U(F(rp), Vi(t, {
			ref: F(r),
			type: e.as === "button" ? "button" : void 0,
			"aria-haspopup": "dialog",
			"aria-expanded": F(n).open.value || !1,
			"aria-controls": F(n).open.value ? F(a) : void 0,
			"data-state": F(n).open.value ? "open" : "closed",
			onClick: o
		}), {
			default: I(() => [B(i.$slots, "default")]),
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
X();
var ym = "data-reka-collection-item", bm = `[${ym}]`, xm = "data-disabled";
function Sm(e) {
	return e.getAttribute(xm) !== "";
}
function Cm(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n.nodeType === 1 && (n.hasAttribute("data-reka-collection-item") || n.querySelector(bm))) return !0;
	}
	return !1;
}
function wm(e) {
	for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
	return !1;
}
var Tm, Em = !1;
function Dm(e) {
	let t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
	if (t !== Tm && (Tm = t, Em = !1, t)) try {
		let n = e.ownerDocument, r = n.createElement("div"), i = new t(() => {});
		i.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
		let a = i.takeRecords();
		i.disconnect(), Em = a.length === 1 && a[0].addedNodes.length === 1;
	} catch {
		Em = !1;
	}
	return Em ? t : void 0;
}
function Om(e, t) {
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
				if (n.attributeName === xm) {
					i = null;
					continue;
				}
			} else if (!Cm(n.addedNodes) && !wm(n.removedNodes)) continue;
			l();
			return;
		}
	}
	function f(t) {
		let o = /* @__PURE__ */ xt(e.value), s = t.querySelectorAll(bm), c = [];
		for (let e = 0; e < s.length; e++) o.has(s[e]) && c.push(s[e]);
		if (a = c.length === o.size, a) r = c;
		else {
			let e = new Set(c);
			r = [];
			for (let t of o.keys()) e.has(t) || r.push(t);
			for (let e = 0; e < c.length; e++) r.push(c[e]);
		}
		n = r.map((e) => /*#__PURE__*/ ft(o.get(e))), i = null;
	}
	function p() {
		let e = [];
		for (let t = 0; t < r.length; t++) Sm(r[t]) && e.push(n[t]);
		return e;
	}
	function m(r = !1) {
		let m = t.value;
		if (!m) return c && u(), [];
		let h = e.value.size, g = Dm(m);
		if (!g) {
			c && u(), f(m);
			let e = r ? n : p();
			return l(), e;
		}
		if (c !== m || s !== g) u(), s !== g && (o = new g(d), s = g), o.observe(m, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [ym, xm]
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
Jf(), X();
function km() {
	let e = /* @__PURE__ */ P(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ P(), n = Om(e, t), r = (n, r = !1) => {
		if (!t.value) return;
		let i = e.value.get(n);
		return i && (r || i.ref.dataset.disabled !== "") ? i : void 0;
	}, i = /*#__PURE__*/ gr({
		name: "CollectionSlot",
		inheritAttrs: !1,
		setup(e, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = ap();
			return R(o, () => {
				t.value = o.value, n.reset();
			}), Va(() => {
				t.value === o.value && (t.value = void 0, n.reset());
			}), () => ea(qf, {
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
			o !== i && (a(), o && (i = St(o), e.value.set(i, {
				ref: o,
				get value() {
					return r();
				}
			}), n.invalidate()));
		}
		Ra(o), Ba(o), Va(a);
	}
	let o = /*#__PURE__*/ gr({
		name: "CollectionItem",
		inheritAttrs: !1,
		props: { value: { validator: () => !0 } },
		setup(t, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = ap();
			return Zn((r) => {
				if (o.value) {
					let i = St(o.value);
					e.value.set(i, {
						ref: o.value,
						value: t.value
					}), n.invalidate(), r(() => {
						e.value.delete(i), n.invalidate();
					});
				}
			}), () => ea(qf, {
				...i,
				[ym]: "",
				ref: a
			}, r);
		}
	}), s = Y(() => Array.from(e.value.values())), c = Y(() => e.value.size);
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
function Am(e) {
	return Xn(`${e}CollectionProvider`) ?? km();
}
function jm(e = {}) {
	let { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`, i;
	if (n) {
		i = km(), Yn(r, i);
		let { order: e } = i;
		Pe(e.reset);
	} else i = Am(t);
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
X();
var Mm = /* @__PURE__ */ new Set(), Nm = class {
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
		this.current = e, this.currentRef = /* @__PURE__ */ wt(e), this.activeRef = /* @__PURE__ */ wt(this.isActive(e));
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
			ref: /* @__PURE__ */ wt(this.matches(this.current, e)),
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
			let n = t ?? Mm, r = e ?? Mm;
			for (let e of n) r.has(e) || this.flip(e, !1);
			for (let e of r) n.has(e) || this.flip(e, !0);
		} else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
		this.currentRef.value = e, this.activeRef.value = this.isActive(e);
	}
};
function Pm(e) {
	return Fm(new Nm(!1), e);
}
function Fm(e, t, n) {
	let r = Ne();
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
var Im = class {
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
function Lm(e, t) {
	let n = new Im(e);
	return Ne() && Pe(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHidden.js
var Rm, zm = t((() => {
	ip(), X(), Rm = /* @__PURE__ */ gr({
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
			return (t, r) => (V(), U(F(rp), {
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
				default: I(() => [B(t.$slots, "default")]),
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
zm(), X();
var Bm = /* @__PURE__ */ gr({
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
		let t = e, { primitiveElement: n, currentElement: r } = ap();
		return R(Y(() => t.checked ?? t.value), (e, n) => {
			if (!r.value) return;
			let i = r.value, a = window.HTMLInputElement.prototype, o = t.checked === void 0 ? "value" : "checked", s = Object.getOwnPropertyDescriptor(a, o).set;
			if (s && e !== n) {
				let t = new Event("input", { bubbles: !0 }), n = new Event("change", { bubbles: !0 });
				s.call(i, e ?? ""), i.dispatchEvent(t), i.dispatchEvent(n);
			}
		}, { flush: "post" }), (e, r) => (V(), U(Rm, Vi({
			ref_key: "primitiveElement",
			ref: n
		}, {
			...t,
			...e.$attrs
		}, { as: "input" }), null, 16));
	}
});
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHiddenInput.js
X();
var Vm = /* @__PURE__ */ gr({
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
		let t = e, n = Y(() => typeof t.value == "object" && Array.isArray(t.value) && t.value.length === 0 && t.required), r = Y(() => typeof t.value == "string" || typeof t.value == "number" || typeof t.value == "boolean" || t.value === null || t.value === void 0 ? [{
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
		return (i, a) => (V(), H(q, null, [K(" We render single input if it's required "), n.value ? (V(), U(Bm, Vi({ key: e.name }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"])) : (V(!0), H(q, { key: 1 }, z(r.value, (e) => (V(), U(Bm, Vi({ key: e.name }, { ref_for: !0 }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"]))), 128))], 2112));
	}
});
// node_modules/reka-ui/dist/Listbox/utils.js
Fu();
function Hm(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => Um(e, t, n)) : Um(e, t, n);
}
function Um(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Au(e, t);
}
X(), Fu(), hu();
var Wm = /* @__PURE__ */ new Set([
	"[object Object]",
	"[object Array]",
	"[object Map]",
	"[object Set]"
]);
function Gm(e, t, n) {
	if (typeof e != "object" || !e || t.has(e)) return !0;
	let r = Object.prototype.toString.call(e);
	if (!Wm.has(r) || n && !/* @__PURE__ */ _t(e)) return !1;
	if (t.add(e), r === "[object Map]") {
		for (let [r, i] of e) if (!Gm(r, t, n) || !Gm(i, t, n)) return !1;
		return !0;
	}
	let i = r === "[object Object]" ? Object.values(e) : e;
	for (let e of i) if (!Gm(e, t, n)) return !1;
	return !0;
}
function Km(e, t, n) {
	if (e === void 0) return null;
	if (typeof t != "function") {
		if (typeof t == "string") {
			if (typeof e == "string") return n ? `s:${e}` : void 0;
			if (n && typeof e == "object" && e && !/* @__PURE__ */ _t(e)) return;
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
			return Gm(e, /* @__PURE__ */ new Set(), n) ? `h:${Ou(e)}` : void 0;
		} catch {
			return;
		}
	}
}
var qm = class {
	selector = void 0;
	keyed = void 0;
	constructor(e, t) {
		if (this.model = e, this.by = t, typeof t == "function" || !lu) return;
		let n = this.selector = new Nm(!0);
		Fm(n, () => this.modelKeys(), (e) => {
			this.keyed.value = e !== null;
		});
		let r = n.pending;
		n.pending = () => {
			r(), this.keyed = /* @__PURE__ */ wt(n.current !== null);
		};
	}
	modelKeys() {
		let e = this.model(), t = /* @__PURE__ */ new Set();
		for (let n of Array.isArray(e) ? e : [e]) {
			let e = Km(n, this.by, !0);
			if (e === void 0) return null;
			e !== null && t.add(e);
		}
		return t;
	}
	createHold() {
		return this.selector && new Im(this.selector);
	}
	isSelected(e, t) {
		let n = this.selector;
		if (!n) return Hm(this.model(), e, this.by);
		if (n.init(), !this.keyed.value) return t?.release(), Hm(this.model(), e, this.by);
		if (t?.key == null && !n.active) return !1;
		let r = Km(e, this.by, !1);
		return r === null ? (t?.release(), !1) : r === void 0 ? (t?.release(), Hm(this.model(), e, this.by)) : t ? t.read(r) : n.is(r);
	}
}, Jm = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function Ym(e, t) {
	return t === "rtl" ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function Xm(e, t, n) {
	let r = Ym(e.key, n);
	if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r))) return Jm[r];
}
Lu(), Uu(), Yu(), wd(), Od(), Yd(), ff(), Hf(), ip(), X(), Du(), hu();
var [Zm, Qm] = /*#__PURE__*/ Vu("ListboxRoot"), [$m, eh] = /*#__PURE__*/ Vu("ListboxHighlightScroll"), th = /* @__PURE__ */ gr({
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
		let r = e, i = n, { multiple: a, max: o, highlightOnHover: c, loop: l, orientation: u, disabled: d, selectionBehavior: f, dir: p } = /* @__PURE__ */ At(r), { getItems: m, getItem: h } = jm({ isProvider: !0 }), { handleTypeaheadSearch: g } = zf(), { primitiveElement: _, currentElement: v } = ap(), y = df(), b = Cd(p), x = $m(null);
		eh({
			suppressHighlightScroll: /* @__PURE__ */ P(!1),
			onHighlightScrollRequest: () => {}
		});
		let S = Dd(v), C = /* @__PURE__ */ P(), w = /* @__PURE__ */ P(!1), T = /* @__PURE__ */ P(!0), E = wu(r, "modelValue", i, {
			defaultValue: r.defaultValue ?? (a.value ? [] : void 0),
			passive: r.modelValue === void 0,
			deep: !0
		}), D = new qm(() => E.value, r.by), ee = op({ modelValue: () => E.value });
		function O(e) {
			return !a.value || !o.value || e.length <= o.value ? !1 : (i("invalid", e[o.value]), !0);
		}
		function k(e) {
			if (r.multiple) {
				let t = Array.isArray(E.value) ? [...E.value] : [], n = t.findIndex((t) => Um(t, e, r.by));
				if (r.selectionBehavior === "toggle" && n === -1 && O([...t, e])) return !1;
				w.value = !0, r.selectionBehavior === "toggle" ? (n === -1 ? t.push(e) : t.splice(n, 1), E.value = t) : (E.value = [e], C.value = e);
			} else w.value = !0, r.selectionBehavior === "toggle" && Um(E.value, e, r.by) ? E.value = void 0 : E.value = e;
			return setTimeout(() => {
				w.value = !1;
			}, 1), !0;
		}
		let A = /* @__PURE__ */ P(null), j = Pm(() => A.value), M = /* @__PURE__ */ P(null), te = /* @__PURE__ */ P(!1), ne = /* @__PURE__ */ P(!1), re = 0, ie, ae = Yl(), oe = Yl(), se = Yl();
		function ce() {
			return m().map((e) => e.ref);
		}
		function le(e, t = !0, n) {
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
		function ue() {
			re++, ie = void 0;
		}
		function de(e) {
			if (re !== e) return;
			let t = ie;
			if (!t || t.token !== e) return;
			ie = void 0;
			let n = v.value, i = Ju(), a = !i || i === document.body || i === document.documentElement, o = !!t.activeElement && t.selectedElement.contains(t.activeElement);
			if (te.value || d.value || !T.value || !n?.isConnected || !a || !o || t.selectedElement.isConnected || A.value && A.value !== t.selectedElement) return;
			let s = m(), c = t.candidates.findIndex((e) => e.ref === t.selectedElement);
			if (c === -1) return;
			M.value !== t.selectedElement && M.value?.isConnected || (M.value = null);
			let l = (e) => {
				let t = s.find((t) => Um(t.value, e.value, r.by));
				return t?.ref.isConnected ? t : void 0;
			}, u = [...t.candidates.slice(c + 1), ...t.candidates.slice(0, c).reverse()], f;
			for (let e of u) {
				let t = l(e);
				if (t) {
					f = t;
					break;
				}
			}
			f && le(f.ref);
		}
		function fe(e, t) {
			let n = ++re;
			ie = void 0;
			let r = Ju(), i = !!r && e.contains(r), a = i && !te.value && !d.value && T.value && e?.isConnected ? m(!0) : [], o = i && a.some((t) => t.ref === e) ? {
				token: n,
				selectedElement: e,
				candidates: a.map((e) => ({
					ref: e.ref,
					value: e.value
				})),
				activeElement: r
			} : void 0;
			if (!t()) {
				re === n && (ie = void 0, le(e));
				return;
			}
			if (re !== n) return;
			let s = Ju() !== r;
			s || le(e), o && !s && re === n && (ie = o, Rn(() => de(n)));
		}
		function pe(e, t = {}) {
			let n = t.focus !== !1 && void 0;
			if (te.value) se.trigger({
				value: e,
				focus: n
			});
			else {
				let t = m().find((t) => Um(t.value, e, r.by));
				t && le(t.ref, !0, n);
			}
		}
		function me(e) {
			if (A.value && A.value.isConnected) {
				if (e.ctrlKey || e.metaKey || e.altKey) return;
				e.preventDefault(), e.stopPropagation(), ne.value || A.value.click();
			}
		}
		function he(e) {
			if (T.value) {
				if (w.value = !0, te.value) oe.trigger(e);
				else {
					let t = e.altKey || e.ctrlKey || e.metaKey;
					if (t && e.key === "a" && a.value) {
						let t = m(), n = t.map((e) => e.value);
						e.preventDefault(), O(n) || (E.value = [...n]);
						let r = t.at(-1);
						r && le(r.ref);
					} else if (!t && e.key.length === 1) {
						let t = g(e.key, m());
						t && le(t);
					}
				}
				setTimeout(() => {
					w.value = !1;
				}, 1);
			}
		}
		function ge() {
			ne.value = !0;
		}
		function _e() {
			Rn(() => {
				ne.value = !1;
			});
		}
		function ve() {
			Rn(() => {
				Ce(new KeyboardEvent("keydown", { key: "PageUp" }));
			});
		}
		function ye(e) {
			ue();
			let t = A.value;
			t?.isConnected && (M.value = t), A.value = null, i("leave", e);
		}
		async function be(e) {
			let t = e.relatedTarget || e.target;
			await Rn();
			let n = v.value;
			A.value && n && !n.contains(t) && !n.contains(Ju()) && ye(e);
		}
		function xe(e) {
			ue();
			let t = new CustomEvent("listbox.entryFocus", {
				bubbles: !1,
				cancelable: !0
			});
			if (e.currentTarget?.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
				if (M.value) le(M.value);
				else {
					let e = ce()?.[0];
					le(e);
				}
			}
		}
		function Se(e) {
			let t = m(!0).map((e) => e.ref), n = e === "next" ? t.at(-1) : t[0];
			if (!n) return !1;
			let r = Number(n.getAttribute("aria-posinset")), i = Number(n.getAttribute("aria-setsize"));
			return e === "next" ? r === i : r === 1;
		}
		function Ce(e) {
			let t = Xm(e, u.value, b.value);
			if (!t) return;
			let n = ce();
			if (A.value) {
				if (t === "last") n.reverse();
				else if (t === "prev" || t === "next") {
					t === "prev" && n.reverse();
					let r = n.indexOf(A.value), i = l.value && r === n.length - 1;
					if (i && te.value) {
						if (Se(t)) {
							let n = t === "next" ? y.HOME : y.END;
							return oe.trigger(new KeyboardEvent("keydown", {
								key: n,
								shiftKey: e.shiftKey
							}));
						}
						n = [];
					} else n = i ? n.slice(0, 1) : n.slice(r + 1);
				}
				we(e, n[0]);
			}
			if (n.length) {
				let e = !A.value && t === "prev" ? n.length - 1 : 0;
				le(n[e]);
			}
			if (te.value) return oe.trigger(e);
		}
		function we(e, t) {
			if (!te.value && r.selectionBehavior === "replace" && a.value && Array.isArray(E.value) && (!e.altKey && !e.ctrlKey && !e.metaKey || e.shiftKey) && e.shiftKey) {
				let n = m().filter((e) => e.ref.dataset.disabled !== ""), r = n.find((e) => e.ref === t)?.value;
				if (e.key === y.END ? r = n.at(-1)?.value : e.key === y.HOME && (r = n[0]?.value), !r || !C.value) return;
				let i = Iu(n.map((e) => e.value), C.value, r);
				O(i) || (E.value = i);
			}
		}
		function Te(e, t = !0) {
			return Ee(e, t, !1);
		}
		async function Ee(e, t, n, r) {
			if (lu && (await Rn(), !r?.())) {
				if (te.value) ae.trigger({
					event: e,
					scroll: t,
					keepFocus: n,
					isStale: r
				});
				else {
					let e = ce(), n = e.find((e) => e.dataset.state === "checked"), r = t ? void 0 : !1;
					n ? le(n, t, r) : e.length && le(e[0], t, r);
				}
			}
		}
		let De = !1, Oe = 0;
		return R(E, () => {
			if (!w.value) {
				let e = De;
				De = !0;
				let t = e && !!r.keepFocusOnValueChange && !v.value?.contains(Ju()), n = r.keepFocusOnValueChange ? ++Oe : void 0, i = n === void 0 ? void 0 : () => n !== Oe;
				Rn(() => {
					i?.() || Ee(void 0, e && !t, t, i);
				});
			}
		}, {
			immediate: !0,
			deep: !0
		}), t({
			highlightedElement: A,
			highlightItem: pe,
			highlightFirstItem: ve,
			highlightSelected: Te,
			getItems: m
		}), Gd("listbox", Qm({
			modelValue: E,
			onValueChange: k,
			onSelection: fe,
			multiple: a,
			max: o,
			exceedsMax: O,
			orientation: u,
			dir: b,
			disabled: d,
			highlightOnHover: c,
			loop: l,
			highlightedElement: A,
			highlight: j,
			selection: D,
			isVirtual: te,
			virtualFocusHook: ae,
			virtualKeydownHook: oe,
			virtualHighlightHook: se,
			by: r.by,
			firstValue: C,
			selectionBehavior: f,
			focusable: T,
			onLeave: ye,
			onEnter: xe,
			changeHighlight: le,
			onKeydownEnter: me,
			onKeydownNavigation: Ce,
			onKeydownTypeAhead: he,
			onCompositionStart: ge,
			onCompositionEnd: _e,
			highlightFirstItem: ve
		}), r, v), (t, n) => (V(), U(F(rp), {
			ref_key: "primitiveElement",
			ref: _,
			as: e.as,
			"as-child": e.asChild,
			dir: F(b),
			"data-disabled": F(d) ? "" : void 0,
			onPointerleave: ye,
			onFocusout: be
		}, {
			default: I(() => [B(t.$slots, "default", s(Fi(F(ee)()))), F(S) && e.name ? (V(), U(F(Vm), {
				key: 0,
				name: e.name,
				value: F(E),
				disabled: F(d),
				required: e.required
			}, null, 8, [
				"name",
				"value",
				"disabled",
				"required"
			])) : K("v-if", !0)]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"dir",
			"data-disabled"
		]));
	}
});
ip(), X(), hu();
var nh = /* @__PURE__ */ gr({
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
		let { CollectionSlot: t } = jm(), n = Zm(), r = au(!1, 10), i = Y(() => n.focusable.value && !n.highlightedElement.value ? "0" : "-1");
		return (a, o) => (V(), U(F(t), null, {
			default: I(() => [J(F(rp), {
				role: "listbox",
				as: e.as,
				"as-child": e.asChild,
				tabindex: i.value,
				"aria-orientation": F(n).orientation.value,
				"aria-multiselectable": !!F(n).multiple.value,
				"data-orientation": F(n).orientation.value,
				onMousedown: o[0] ||= xc((e) => r.value = !0, ["left"]),
				onFocus: o[1] ||= (e) => {
					F(r) || F(n).onEnter(e);
				},
				onKeydown: [
					o[2] ||= Cc((e) => {
						(F(n).orientation.value !== "vertical" || e.key !== "ArrowLeft" && e.key !== "ArrowRight") && (F(n).orientation.value !== "horizontal" || e.key !== "ArrowUp" && e.key !== "ArrowDown") && (e.preventDefault(), F(n).focusable.value && F(n).onKeydownNavigation(e));
					}, [
						"down",
						"up",
						"left",
						"right",
						"home",
						"end"
					]),
					Cc(F(n).onKeydownEnter, ["enter"]),
					F(n).onKeydownTypeAhead
				]
			}, {
				default: I(() => [B(a.$slots, "default")]),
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
Sd(), ip(), X(), Du();
var rh = /* @__PURE__ */ gr({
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
		let n = e, r = wu(n, "modelValue", t, {
			defaultValue: "",
			passive: n.modelValue === void 0
		}), i = Zm(), { primitiveElement: a, currentElement: o } = ap(), s = Y(() => n.disabled || i.disabled.value || !1), c = /* @__PURE__ */ P();
		$n(() => c.value = i.highlightedElement.value?.id), Ra(() => {
			i.focusable.value = !1, setTimeout(() => {
				n.autoFocus && o.value?.focus();
			}, 1);
		}), Ha(() => {
			i.focusable.value = !0;
		});
		let { isComposing: l, shouldDeferInput: u, handleCompositionStart: d, handleCompositionUpdate: f, handleCompositionEnd: p } = yd((e) => {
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
		return (t, n) => (V(), U(F(rp), {
			ref_key: "primitiveElement",
			ref: a,
			as: e.as,
			"as-child": e.asChild,
			value: F(r),
			disabled: s.value ? "" : void 0,
			"data-disabled": s.value ? "" : void 0,
			"aria-disabled": s.value ?? void 0,
			"aria-activedescendant": c.value,
			type: "text",
			onKeydown: [Cc(g, [
				"down",
				"up",
				"home",
				"end"
			]), Cc(_, ["enter"])],
			onInput: h,
			onCompositionstart: m,
			onCompositionupdate: F(f),
			onCompositionend: F(p)
		}, {
			default: I(() => [B(t.$slots, "default", { modelValue: F(r) })]),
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
Uu(), Zu(), Md(), Yd(), uf(), ip(), X();
var ih = "listbox.select", [ah, oh] = /*#__PURE__*/ Vu("ListboxItem"), sh = /* @__PURE__ */ gr({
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
		let n = e, r = t, i = lf(void 0, "reka-listbox-item"), { CollectionItem: a } = jm(), { forwardRef: o, currentElement: s } = jd(), c = Zm();
		Kd(c, n, s);
		let l = Y(c.highlight ? Lm(c.highlight, () => s.value) : () => s.value != null && s.value === c.highlightedElement.value), u = c.selection, d = u?.createHold();
		d && Pe(() => d.release());
		let f = Y(() => u ? u.isSelected(n.value, d) : Hm(c.modelValue.value, n.value, c.by)), p = Y(() => c.disabled.value || n.disabled);
		Va(() => {
			!c.isVirtual.value && c.highlightedElement.value === s.value && (c.highlightedElement.value = null);
		});
		async function m(e) {
			r("select", e), e?.defaultPrevented || !p.value && e && c.onSelection(s.value, () => c.onValueChange(n.value));
		}
		function h(e) {
			Xu(ih, m, {
				originalEvent: e,
				value: n.value
			});
		}
		return oh({ isSelected: f }), (t, n) => (V(), U(F(a), { value: e.value }, {
			default: I(() => [ta([
				l.value,
				f.value,
				p.value,
				F(c).focusable.value,
				...Object.entries(t.$attrs).flat()
			], () => J(F(rp), Vi({ id: F(i) }, t.$attrs, {
				ref: F(o),
				role: "option",
				tabindex: F(c).focusable.value ? l.value ? "0" : "-1" : -1,
				"aria-selected": f.value,
				"aria-disabled": p.value || void 0,
				as: e.as,
				"as-child": e.asChild,
				disabled: p.value ? "" : void 0,
				"data-disabled": p.value ? "" : void 0,
				"data-highlighted": l.value ? "" : void 0,
				"data-state": f.value ? "checked" : "unchecked",
				onClick: h,
				onKeydown: Cc(xc(h, ["prevent"]), ["space"]),
				onPointermove: n[0] ||= () => {
					F(c).highlightedElement.value !== F(s) && F(c).highlightOnHover.value && F(c).changeHighlight(F(s), !1, !1);
				}
			}), {
				default: I(() => [B(t.$slots, "default", { selected: f.value })]),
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
function ch(e) {
	let t = fh.get(e);
	return t || (t = /*#__PURE__*/ Vu(`PopperRoot (${e})`), fh.set(e, t)), t;
}
function lh(e) {
	return (e ? ch(e) : dh)[0]();
}
function uh(e, t) {
	dh[1](e), t && ch(t)[1](e);
}
var dh, fh, ph = t((() => {
	Uu(), dh = /*#__PURE__*/ Vu("PopperRoot"), fh = /* @__PURE__ */ new Map();
}));
Md(), ip(), ph(), X();
var mh = /* @__PURE__ */ gr({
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
		let t = e, { forwardRef: n, currentElement: r } = jd(), i = lh(t.scope);
		return Qn(() => {
			i.onAnchorChange(t.reference ?? r.value);
		}), (t, r) => (V(), U(F(rp), {
			ref: F(n),
			as: e.as,
			"as-child": e.asChild
		}, {
			default: I(() => [B(t.$slots, "default")]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
Md(), ip(), X();
var hh = {
	key: 0,
	d: "M0 0L6 6L12 0"
}, gh = {
	key: 1,
	d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
}, _h = /* @__PURE__ */ gr({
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
		return jd(), (n, r) => (V(), U(F(rp), Vi(t, {
			width: e.width,
			height: e.height,
			viewBox: e.asChild ? void 0 : "0 0 12 6",
			preserveAspectRatio: e.asChild ? void 0 : "none"
		}), {
			default: I(() => [B(n.$slots, "default", {}, () => [e.rounded ? (V(), H("path", gh)) : (V(), H("path", hh))])]),
			_: 3
		}, 16, [
			"width",
			"height",
			"viewBox",
			"preserveAspectRatio"
		]));
	}
}), vh, yh, bh = t((() => {
	Uu(), [vh, yh] = /*#__PURE__*/ Vu("PopperContent");
}));
Md(), bh(), X();
var xh = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, Sh = /* @__PURE__ */ gr({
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
		let { forwardRef: t } = jd(), n = vh(), r = Y(() => xh[n.placedSide.value]);
		return (a, o) => (V(), H("span", {
			ref: (e) => {
				F(n).onArrowChange(e ?? void 0);
			},
			style: i({
				position: "absolute",
				left: F(n).arrowX?.value ? `${F(n).arrowX?.value}px` : void 0,
				top: F(n).arrowY?.value ? `${F(n).arrowY?.value}px` : void 0,
				[r.value]: 0,
				transformOrigin: {
					top: "",
					right: "0 0",
					bottom: "center 0",
					left: "100% 0"
				}[F(n).placedSide.value],
				transform: {
					top: "translateY(100%)",
					right: "translateY(50%) rotate(90deg) translateX(-50%)",
					bottom: "rotate(180deg)",
					left: "translateY(50%) rotate(-90deg) translateX(50%)"
				}[F(n).placedSide.value],
				visibility: F(n).shouldHideArrow.value ? "hidden" : void 0
			})
		}, [J(_h, Vi(a.$attrs, {
			ref: F(t),
			style: { display: "block" },
			as: e.as,
			"as-child": e.asChild,
			rounded: e.rounded,
			width: e.width,
			height: e.height
		}), {
			default: I(() => [B(a.$slots, "default")]),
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
function Ch(e) {
	return e !== null;
}
function wh(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = Th(n), u = {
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
function Th(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var Eh = t((() => {}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function Dh(e, t, n) {
	return Kh(e, Gh(t, n));
}
function Oh(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function kh(e) {
	return e.split("-")[0];
}
function Ah(e) {
	return e.split("-")[1];
}
function jh(e) {
	return e === "x" ? "y" : "x";
}
function Mh(e) {
	return e === "y" ? "height" : "width";
}
function Nh(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function Ph(e) {
	return jh(Nh(e));
}
function Fh(e, t, n) {
	n === void 0 && (n = !1);
	let r = Ah(e), i = Ph(e), a = Mh(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = Bh(o)), [o, Bh(o)];
}
function Ih(e) {
	let t = Bh(e);
	return [
		Lh(e),
		t,
		Lh(t)
	];
}
function Lh(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function Rh(e, t, n) {
	return Nh(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
}
function zh(e, t, n, r) {
	let i = Ah(e), a = Rh(e, n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Lh)))), a;
}
function Bh(e) {
	let t = kh(e);
	return Xh[t] + e.slice(t.length);
}
function Vh(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function Hh(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : Vh(e);
}
function Uh(e) {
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
var Wh, Gh, Kh, qh, Jh, Yh, Xh, Zh = t((() => {
	Wh = [
		"top",
		"right",
		"bottom",
		"left"
	], Gh = Math.min, Kh = Math.max, qh = Math.round, Jh = Math.floor, Yh = (e) => ({
		x: e,
		y: e
	}), Xh = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	};
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function Qh(e, t, n) {
	let { reference: r, floating: i } = e, a = Nh(t), o = Ph(t), s = Mh(a), c = Mh(o), l = kh(t), u = Ah(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function $h(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = Oh(t, e), p = Hh(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = Uh(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = Uh(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
function eg(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function tg(e) {
	return Wh.some((t) => e[t] >= 0);
}
async function ng(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = kh(n), s = Ah(n), c = Nh(n) === "y", l = cg.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = Oh(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var rg, ig, ag, og, sg, cg, lg, ug, dg, fg, pg = t((() => {
	Zh(), rg = 50, ig = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: $h
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = Qh(l, r, c), f = r, p = 0, m = {};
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
			}, x && p < rg && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = Qh(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, ag = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = Oh(e, t) || {};
			if (s == null) return {};
			let l = Hh(c), u = Ph(n), d = Mh(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
			b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
			let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = Gh(l[m], S), w = Gh(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = Dh(C, E, T), ee = !o.arrow && Ah(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, O = ee ? E < C ? E - C : E - T : 0;
			return {
				[u]: t[u] + O,
				data: {
					[u]: D,
					centerOffset: E - D - O,
					...ee && { alignmentOffset: O }
				},
				reset: ee
			};
		}
	}), og = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = Oh(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = kh(r), _ = Nh(o), v = kh(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [Bh(o)] : Ih(o)), x = p !== "none";
				!d && x && b.push(...zh(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = Fh(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === Nh(t) || T.every((e) => Nh(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (n || (f === "bestFit" ? n = T.filter((e) => {
						let t = Nh(e.placement);
						return !x || t === _ || t === "y";
					}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : f === "initialPlacement" && (n = o)), r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, sg = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = Oh(e, t), o = i === "escaped", s = eg(await r.detectOverflow(t, {
					...a,
					...o ? { altBoundary: !0 } : { elementContext: "reference" }
				}), o ? n.floating : n.reference);
				return { data: {
					[i + "Offsets"]: s,
					[i]: tg(s)
				} };
			}
		};
	}, cg = /*#__PURE__*/ new Set(["left", "top"]), lg = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await ng(t, e);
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
	}, ug = function(e) {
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
				} }, ...l } = Oh(e, t), u = await a.detectOverflow(t, l), d = Nh(i), f = jh(d), p = t[f], m = t[d], h = (e, t) => Dh(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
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
	}, dg = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = Oh(e, t), c = Nh(n), l = jh(c), u = t[l], d = t[c], f = Oh(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
				if (o) {
					let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
					u < t ? u = t : u > n && (u = n);
				}
				if (s) {
					let e = l === "y" ? "width" : "height", t = cg.has(kh(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
					d < o ? d = o : d > s && (d = s);
				}
				return {
					[l]: u,
					[c]: d
				};
			}
		};
	}, fg = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = Oh(e, t), c = await i.detectOverflow(t, s), l = kh(n), u = Ah(n), d = Nh(n) === "y", { width: f, height: p } = r.floating, m, h;
				d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Gh(p - c[m], g), y = Gh(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Kh(c.left, c.right) : S = p - 2 * Kh(c.top, c.bottom)), await o({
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
function mg() {
	return typeof window < "u";
}
function hg(e) {
	return vg(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function gg(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function _g(e) {
	return ((vg(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function vg(e) {
	return mg() ? e instanceof Node || e instanceof gg(e).Node : !1;
}
function yg(e) {
	return mg() ? e instanceof Element || e instanceof gg(e).Element : !1;
}
function bg(e) {
	return mg() ? e instanceof HTMLElement || e instanceof gg(e).HTMLElement : !1;
}
function xg(e) {
	return !mg() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof gg(e).ShadowRoot;
}
function Sg(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = kg(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Cg(e) {
	return /^(table|td|th)$/.test(hg(e));
}
function wg(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < Fg.length;) try {
		if (e.matches(Fg[t])) return !0;
		t++;
	} catch {
		Fg.splice(t, 1);
	}
	return !1;
}
function Tg(e) {
	let t = yg(e) ? kg(e) : e;
	return Rg(t.transform) || Rg(t.translate) || Rg(t.scale) || Rg(t.rotate) || Rg(t.perspective) || !Dg() && (Rg(t.backdropFilter) || Rg(t.filter)) || Ig.test(t.willChange || "") || Lg.test(t.contain || "");
}
function Eg(e) {
	let t = jg(e);
	for (; bg(t) && !Og(t);) {
		if (Tg(t)) return t;
		if (wg(t)) return null;
		t = jg(t);
	}
	return null;
}
function Dg() {
	return zg ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), zg;
}
function Og(e) {
	return /^(html|body|#document)$/.test(hg(e));
}
function kg(e) {
	return gg(e).getComputedStyle(e);
}
function Ag(e) {
	return yg(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function jg(e) {
	if (hg(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || xg(e) && e.host || _g(e);
	return xg(t) ? t.host : t;
}
function Mg(e) {
	let t = jg(e);
	return Og(t) ? (e.ownerDocument || e).body || _g(e) : bg(t) && Sg(t) ? t : Mg(t);
}
function Ng(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = Mg(e), i = r === e.ownerDocument?.body || r === _g(e), a = gg(r);
	if (i) {
		let e = Pg(a);
		return t.concat(a, a.visualViewport || [], r && Sg(r) ? r : [], e && n ? Ng(e) : []);
	}
	return t.concat(r, Ng(r, [], n));
}
function Pg(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var Fg, Ig, Lg, Rg, zg, Bg = t((() => {
	Fg = [":popover-open", ":modal"], Ig = /transform|translate|scale|rotate|perspective|filter/, Lg = /paint|layout|strict|content/, Rg = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function Vg(e) {
	let t = kg(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = bg(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = qh(n) !== a || qh(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function Hg(e) {
	return yg(e) ? e : e.contextElement;
}
function Ug(e) {
	let t = Hg(e);
	if (!bg(t)) return Yh(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = Vg(t), o = (a ? qh(n.width) : n.width) / r, s = (a ? qh(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
function Wg(e) {
	let t = gg(e);
	return !Dg() || !t.visualViewport ? p_ : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Gg(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === gg(e);
}
function Kg(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = Hg(e), o = t && (!r || yg(r)) ? Ug(r || e) : Yh(1), s = Gg(a, n, r) ? Wg(a) : Yh(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = gg(a), t = yg(r) ? gg(r) : r, n = e, i = Pg(n);
		for (; i && t !== n;) {
			let e = Ug(i), t = i.getBoundingClientRect(), r = kg(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = gg(i), i = Pg(n);
		}
	}
	return Uh({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function qg(e) {
	return e.currentCSSZoom || 1;
}
function Jg(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function Yg(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - Jg(e, n),
		y: n.top + t.scrollTop
	};
}
function Xg(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = _g(r);
	if (r === o) return n;
	let s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = Yh(1), l = 0, u = 0, d = bg(r);
	if ((d || !a) && ((hg(r) !== "body" || Sg(o)) && (s = Ag(r)), d)) {
		let e = Kg(r);
		c = Ug(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
	}
	let f = !d && !a ? Yg(o, s) : Yh(0);
	return !yg(r) && t && (c = Yh(qg(t.floating))), {
		width: n.width * c.x,
		height: n.height * c.y,
		x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
		y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
	};
}
function Zg(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function Qg(e) {
	let t = Ag(e), n = e.ownerDocument.body || e, r = Kh(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Kh(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + Jg(e), o = -t.scrollTop;
	return kg(n).direction === "rtl" && (a += Kh(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function $g(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = gg(e), a = _g(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Dg() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	let d = Jg(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * qg(a);
	if (d <= 0 && f > 0 && f / qg(a.ownerDocument.body || a) <= m_) {
		let e = kg(a).scrollbarGutter;
		e && e !== "auto" && (s -= f);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function e_(e, t) {
	let n = Kg(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = Ug(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function t_(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = $g(e, n, t);
	else if (t === "document") r = Qg(_g(e));
	else if (yg(t)) r = e_(t, n);
	else {
		let n = Wg(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return Uh(r);
}
function n_(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Ng(e, [], !1).filter((e) => yg(e) && !Og(e)), i = null, a = kg(e).position === "fixed", o = a ? jg(e) : e;
	for (; yg(o) && !Og(o);) {
		let e = kg(o), t = Tg(o), n = i ? i.position : a ? "fixed" : "";
		if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, wg(o)) {
			let e = Ng(o, [], !1);
			r = r.filter((t) => !e.includes(t));
			break;
		}
		o = jg(o);
	}
	return t.set(e, r), r;
}
function r_(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? wg(t) ? [] : n_(t, this._c) : [].concat(n), r], o = t_(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = t_(t, a[e], i);
		s = Kh(n.top, s), c = Gh(n.right, c), l = Gh(n.bottom, l), u = Kh(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function i_(e) {
	let { width: t, height: n } = Vg(e);
	return {
		width: t,
		height: n
	};
}
function a_(e, t, n, r) {
	let i = bg(t), a = _g(t), o = n === "fixed", s = Kg(e, !0, o, t), c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = 0, u = 0;
	if ((i || !o) && ((hg(t) !== "body" || Sg(a)) && (c = Ag(t)), i)) {
		let e = Kg(t, !0, o, t);
		l = e.x + t.clientLeft, u = e.y + t.clientTop;
	}
	i || (l = Jg(a));
	let d = !i && !o ? Yg(a, c) : Yh(0), f = yg(t) ? 1 : qg(r);
	return {
		x: (s.left + c.scrollLeft - l - d.x) / f,
		y: (s.top + c.scrollTop - u - d.y) / f,
		width: s.width / f,
		height: s.height / f
	};
}
function o_(e) {
	return kg(e).position === "static";
}
function s_(e, t) {
	if (!bg(e) || kg(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return _g(e) === n && (n = n.ownerDocument.body), n;
}
function c_(e, t) {
	let n = gg(e);
	if (wg(e)) return n;
	if (!bg(e)) {
		let t = jg(e);
		for (; t && !Og(t);) {
			if (yg(t) && !o_(t)) return t;
			t = jg(t);
		}
		return n;
	}
	let r = s_(e, t);
	for (; r && Cg(r) && o_(r);) r = s_(r, t);
	return r && Og(r) && o_(r) && !Tg(r) ? n : r || Eg(e) || n;
}
function l_(e) {
	return kg(e).direction === "rtl";
}
function u_(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function d_(e, t, n) {
	let r = null, i, a = _g(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Jh(d), h = Jh(a.clientWidth - (u + f)), g = Jh(a.clientHeight - (d + p)), _ = Jh(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: Dh(0, c, 1) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!u_(l, e.getBoundingClientRect())) return s();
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
	let c = gg(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function f_(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = Hg(e), u = i || a ? [...l ? Ng(l) : [], ...t ? Ng(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? d_(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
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
		let t = Kg(e);
		v && !u_(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var p_, m_, h_, g_, __, v_, y_, b_, x_, S_, C_, w_, T_ = t((() => {
	pg(), Zh(), Bg(), p_ = /*#__PURE__*/ Yh(0), m_ = 25, h_ = async function(e) {
		let t = this.getOffsetParent || c_, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: a_(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, g_ = {
		convertOffsetParentRelativeRectToViewportRelativeRect: Xg,
		getDocumentElement: _g,
		getClippingRect: r_,
		getOffsetParent: c_,
		getElementRects: h_,
		getClientRects: Zg,
		getDimensions: i_,
		getScale: Ug,
		isElement: yg,
		isRTL: l_
	}, __ = lg, v_ = ug, y_ = og, b_ = fg, x_ = sg, S_ = ag, C_ = dg, w_ = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...g_,
			...i.platform,
			_c: r
		};
		return ig(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function E_(e) {
	return typeof e == "object" && !!e && "$el" in e;
}
function D_(e) {
	if (E_(e)) {
		let t = e.$el;
		return vg(t) && hg(t) === "#comment" ? null : t;
	}
	return e;
}
function O_(e) {
	return {
		name: "arrow",
		options: e,
		fn(t) {
			let n = D_(Dt(e.element));
			return n == null ? {} : S_({
				element: n,
				padding: e.padding
			}).fn(t);
		}
	};
}
function k_(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function A_(e, t) {
	let n = k_(e);
	return Math.round(t * n) / n;
}
function j_(e, t, n) {
	n === void 0 && (n = {});
	let r = n.whileElementsMounted, i = Y(() => Dt(n.open) ?? !0), a = Y(() => Dt(n.middleware)), o = Y(() => Dt(n.placement) ?? "bottom"), s = Y(() => Dt(n.strategy) ?? "absolute"), c = Y(() => Dt(n.transform) ?? !0), l = Y(() => D_(e.value)), u = Y(() => D_(t.value)), d = /* @__PURE__ */ P(0), f = /* @__PURE__ */ P(0), p = /* @__PURE__ */ P(s.value), m = /* @__PURE__ */ P(o.value), h = /* @__PURE__ */ wt({}), g = /* @__PURE__ */ P(!1), _ = Y(() => {
		let e = {
			position: p.value,
			left: "0",
			top: "0"
		};
		if (!u.value) return e;
		let t = A_(u.value, d.value), n = A_(u.value, f.value);
		return c.value ? {
			...e,
			transform: "translate(" + t + "px, " + n + "px)",
			...k_(u.value) >= 1.5 && { willChange: "transform" }
		} : {
			position: p.value,
			left: t + "px",
			top: n + "px"
		};
	}), v;
	function y() {
		if (l.value == null || u.value == null) return;
		let e = i.value;
		w_(l.value, u.value, {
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
	], y, { flush: "sync" }), R([l, u], x, { flush: "sync" }), R(i, S, { flush: "sync" }), Ne() && Pe(b), {
		x: /* @__PURE__ */ ht(d),
		y: /* @__PURE__ */ ht(f),
		strategy: /* @__PURE__ */ ht(p),
		placement: /* @__PURE__ */ ht(m),
		middlewareData: /* @__PURE__ */ ht(h),
		isPositioned: /* @__PURE__ */ ht(g),
		floatingStyles: _,
		update: y
	};
}
var M_ = t((() => {
	T_(), Bg(), X();
})), N_, P_, F_, I_ = t((() => {
	wd(), Md(), Ef(), ip(), ph(), bh(), Eh(), X(), M_(), N_ = ["dir"], P_ = {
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
	}, F_ = /* @__PURE__ */ gr({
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
			...P_
		}),
		emits: ["placed"],
		setup(e, { emit: t }) {
			let n = e, r = t, a = lh(n.scope), { forwardRef: o, currentElement: s } = jd(), c = Cd(Y(() => n.dir)), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(), { width: d, height: f } = Tf(u), p = Y(() => n.side + (n.align === "center" ? "" : `-${n.align}`)), m = Y(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				...n.collisionPadding
			}), h = Y(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = Y(() => ({
				padding: m.value,
				boundary: h.value.filter(Ch),
				altBoundary: h.value.length > 0
			})), _ = Y(() => ({
				mainAxis: n.sideFlip,
				crossAxis: n.alignFlip,
				fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
			})), v = Y(() => [
				__({
					mainAxis: n.sideOffset + f.value,
					alignmentAxis: n.alignOffset
				}),
				n.prioritizePosition && n.avoidCollisions && y_({
					...g.value,
					..._.value
				}),
				n.avoidCollisions && v_({
					mainAxis: !0,
					crossAxis: !!n.prioritizePosition,
					limiter: n.sticky === "partial" ? C_() : void 0,
					...g.value
				}),
				!n.prioritizePosition && n.avoidCollisions && y_({
					...g.value,
					..._.value
				}),
				b_({
					...g.value,
					apply: ({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--reka-popper-available-width", `${n}px`), o.setProperty("--reka-popper-available-height", `${r}px`), o.setProperty("--reka-popper-anchor-width", `${i}px`), o.setProperty("--reka-popper-anchor-height", `${a}px`);
					}
				}),
				u.value && O_({
					element: u.value,
					padding: n.arrowPadding
				}),
				wh({
					arrowWidth: d.value,
					arrowHeight: f.value,
					dir: c.value
				}),
				n.hideWhenDetached && x_({
					strategy: "referenceHidden",
					...g.value
				})
			]), y = /* @__PURE__ */ P(!1);
			Er(() => y.value = !0), Tr(() => y.value = !1);
			let { floatingStyles: b, placement: x, isPositioned: S, middlewareData: C, update: w } = j_(Y(() => n.present && !y.value ? n.reference ?? a.anchor.value : void 0), l, {
				strategy: n.positionStrategy,
				placement: p,
				whileElementsMounted: (...e) => f_(...e, {
					layoutShift: !n.disableUpdateOnLayoutShift,
					animationFrame: n.updatePositionStrategy === "always"
				}),
				middleware: v
			}), T = Y(() => Th(x.value)[0]), E = Y(() => Th(x.value)[1]);
			Qn(() => {
				S.value && r("placed");
			});
			let D = Y(() => {
				let e = C.value.arrow?.centerOffset !== 0;
				return n.hideShiftedArrow && e;
			});
			Zn(() => {
				s.value && l.value && (l.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
			});
			let ee = Y(() => b.value.position), O = Y(() => b.value.left), k = Y(() => b.value.top), A = Y(() => S.value ? b.value.transform : "translate(0, -200%)"), j = Y(() => b.value.willChange), M = Y(() => [C.value.transformOrigin?.x, C.value.transformOrigin?.y].join(" ")), te = Y(() => !!C.value.hide?.referenceHidden), ne = Y(() => C.value.arrow?.x ?? 0), re = Y(() => C.value.arrow?.y ?? 0);
			return yh({
				placedSide: T,
				onArrowChange: (e) => u.value = e,
				arrowX: ne,
				arrowY: re,
				shouldHideArrow: D
			}), (e, t) => (V(), H("div", {
				ref_key: "floatingRef",
				ref: l,
				"data-reka-popper-content-wrapper": "",
				dir: F(c),
				style: i({
					position: ee.value,
					left: O.value,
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
			}, [n.memoDependencies ? ta([
				n.asChild,
				n.as,
				T.value,
				E.value,
				F(c),
				F(S),
				...Object.values(e.$attrs),
				...n.memoDependencies
			], () => (V(), U(F(rp), Vi({
				key: 0,
				ref: F(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: F(c),
				style: { animation: F(S) ? void 0 : "none" }
			}), {
				default: I(() => [B(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			])), t, 0) : (V(), U(F(rp), Vi({
				key: 1,
				ref: F(o)
			}, e.$attrs, {
				"as-child": n.asChild,
				as: n.as,
				"data-side": T.value,
				"data-align": E.value,
				dir: F(c),
				style: { animation: F(S) ? void 0 : "none" }
			}), {
				default: I(() => [B(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			]))], 12, N_));
		}
	});
})), L_, R_ = t((() => {
	ph(), X(), L_ = /* @__PURE__ */ gr({
		inheritAttrs: !1,
		__name: "PopperRoot",
		props: { scope: {
			type: String,
			required: !1
		} },
		setup(e) {
			let t = e, n = /* @__PURE__ */ P();
			return uh({
				anchor: n,
				onAnchorChange: (e) => n.value = e
			}, t.scope), (e, t) => B(e.$slots, "default");
		}
	});
}));
Md(), X();
var z_ = /* @__PURE__ */ gr({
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
		return jd(), (e, n) => (V(), U(F(Sh), s(Fi(t)), {
			default: I(() => [B(e.$slots, "default")]),
			_: 3
		}, 16));
	}
}), B_, V_, H_, U_ = t((() => {
	Uu(), Md(), X(), hu(), [B_, V_] = /*#__PURE__*/ Vu("TooltipProvider"), H_ = /* @__PURE__ */ gr({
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
			let { delayDuration: t, skipDelayDuration: n, disableHoverableContent: r, disableClosingTrigger: i, ignoreNonKeyboardFocus: a, disabled: o, content: s } = /* @__PURE__ */ At(e);
			jd();
			let c = /* @__PURE__ */ P(!0), l = /* @__PURE__ */ P(!1), { start: u, stop: d } = su(() => {
				c.value = !0;
			}, n, { immediate: !1 });
			return V_({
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
			}), (e, t) => B(e.$slots, "default");
		}
	});
})), W_, G_ = t((() => {
	W_ = "tooltip.open";
})), K_, q_, J_, Y_ = t((() => {
	Uu(), Md(), Lf(), R_(), U_(), G_(), X(), Du(), [K_, q_] = /*#__PURE__*/ Vu("TooltipRoot"), J_ = /* @__PURE__ */ gr({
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
			jd();
			let i = B_(), a = Y(() => n.disableHoverableContent ?? i.disableHoverableContent.value), o = Y(() => n.disableClosingTrigger ?? i.disableClosingTrigger.value), s = Y(() => n.disabled ?? i.disabled.value), c = Y(() => n.delayDuration ?? i.delayDuration.value), l = Y(() => n.ignoreNonKeyboardFocus ?? i.ignoreNonKeyboardFocus.value), u = wu(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			R(u, (e) => {
				i.onClose && (e ? (i.onOpen(), document.dispatchEvent(new CustomEvent(W_))) : i.onClose());
			});
			let d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(), p = Y(() => u.value ? d.value ? "delayed-open" : "instant-open" : "closed"), { start: m, stop: h } = su(() => {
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
			return Er(h), q_(Af({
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
			}, ["contentId"])), (e, t) => (V(), U(F(L_), { scope: "tooltip" }, {
				default: I(() => [B(e.$slots, "default", { open: F(u) })]),
				_: 3
			}));
		}
	});
})), X_, Z_ = t((() => {
	Ad(), Md(), Lf(), Gp(), zm(), I_(), U_(), G_(), Y_(), X(), Du(), _d(), X_ = /* @__PURE__ */ gr({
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
			let n = e, r = t, i = K_(), a = B_(), { forwardRef: o, currentElement: s } = jd(), c = Y(() => n.ariaLabel || s.value?.textContent), l = /* @__PURE__ */ P(), u = Y(() => kd(l.value));
			Nf(i, u), Pf(i, u);
			let d = Y(() => {
				let { ariaLabel: e, ...t } = n;
				return gd(t, a.content.value ?? {}, {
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
				_u(window, "scroll", (e) => {
					e.target?.contains(i.trigger.value) && i.onClose();
				}, { capture: !0 }), _u(document, W_, i.onClose);
			}), (e, t) => (V(), U(F(Wp), {
				"as-child": "",
				"disable-outside-pointer-events": !1,
				onEscapeKeyDown: t[0] ||= (e) => r("escapeKeyDown", e),
				onPointerDownOutside: t[1] ||= (e) => {
					F(i).disableClosingTrigger.value && F(i).trigger.value?.contains(e.target) && e.preventDefault(), r("pointerDownOutside", e);
				},
				onFocusOutside: t[2] ||= xc(() => {}, ["prevent"]),
				onDismiss: t[3] ||= (e) => F(i).onClose()
			}, {
				default: I(() => [J(F(F_), Vi({
					ref: F(o),
					scope: "tooltip",
					"data-state": F(i).stateAttribute.value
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
					default: I(() => [B(e.$slots, "default"), J(F(Rm), {
						id: F(i).contentId,
						ref_key: "description",
						ref: l,
						role: "tooltip"
					}, {
						default: I(() => [G(N(c.value), 1)]),
						_: 1
					}, 8, ["id"])]),
					_: 3
				}, 16, ["data-state"])]),
				_: 3
			}));
		}
	});
})), Q_ = /* @__PURE__ */ n({ default: () => X_ }), $_ = t((() => {
	Z_();
})), ev, tv = t((() => {
	Md(), Pd(), Wd(), U_(), Y_(), Z_(), X(), Du(), ev = /* @__PURE__ */ gr({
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
			let t = Nd(e), { forwardRef: n, currentElement: r } = jd(), { trigger: i, onClose: a } = K_(), o = B_(), { isPointerInTransit: s, onPointerExit: c } = Ld(i, r);
			return o.isPointerInTransitRef = s, c(() => {
				a();
			}), _u(r, "pointermove", (e) => {
				let t = r.value;
				t && e.pointerType !== "touch" && t.ownerDocument.elementsFromPoint?.(e.clientX, e.clientY).some((e) => {
					if (t.contains(e)) return !1;
					let n = e.closest("[data-grace-area-trigger]");
					return !!n && n !== i.value;
				}) && a();
			}), (e, r) => (V(), U(X_, Vi({ ref: F(n) }, F(t)), {
				default: I(() => [B(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), nv = /* @__PURE__ */ n({ default: () => ev }), rv = t((() => {
	tv();
}));
Md(), Id(), Y_(), X();
var iv = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => ($_(), Q_)).then((e) => e.default),
	suspensible: !1
}), av = /* @__PURE__ */ Cr({
	loader: () => Promise.resolve().then(() => (rv(), nv)).then((e) => e.default),
	suspensible: !1
}), ov = /* @__PURE__ */ gr({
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
		let n = e, r = t, i = K_(), a = Fd(n, r), { forwardRef: o } = jd();
		return (t, n) => (V(), U(F(Gf), { present: e.forceMount || F(i).open.value }, {
			default: I(() => [(V(), U(jr(F(i).disableHoverableContent.value ? F(iv) : F(av)), Vi({ ref: F(o) }, F(a)), {
				default: I(() => [B(t.$slots, "default")]),
				_: 3
			}, 16))]),
			_: 3
		}, 8, ["present"]));
	}
});
// node_modules/reka-ui/dist/Tooltip/TooltipPortal.js
X();
var sv = /* @__PURE__ */ gr({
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
		return (e, n) => (V(), U(F(hm), s(Fi(t)), {
			default: I(() => [B(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Md(), uf(), Lf(), ip(), U_(), Y_(), X();
var cv = /* @__PURE__ */ gr({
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
		let t = e, n = K_(), r = B_();
		n.contentId ||= lf(void 0, "reka-tooltip-content");
		let i = Ff(n), { forwardRef: a, currentElement: o } = jd(), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P(!1), l = Y(() => n.disabled.value ? {} : {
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
		return (r, s) => (V(), U(F(mh), {
			scope: "tooltip",
			"as-child": "",
			reference: e.reference ?? F(o)
		}, {
			default: I(() => [J(F(rp), Vi({
				ref: F(a),
				"aria-describedby": F(n).open.value ? F(i) : void 0,
				"data-state": F(n).stateAttribute.value,
				as: e.as,
				"as-child": t.asChild,
				type: r.$attrs.type ?? (!t.asChild && e.as === "button" ? "button" : void 0),
				"data-grace-area-trigger": ""
			}, Fr(l.value)), {
				default: I(() => [B(r.$slots, "default")]),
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
X(), Du(), Pd();
var lv = "\n[data-input-otp] {\n  --nojs-bg: white !important;\n  --nojs-fg: black !important;\n\n  background-color: var(--nojs-bg) !important;\n  color: var(--nojs-fg) !important;\n  caret-color: var(--nojs-fg) !important;\n  letter-spacing: .25em !important;\n  text-align: center !important;\n  border: 1px solid var(--nojs-fg) !important;\n  border-radius: 4px !important;\n  width: 100% !important;\n}\n@media (prefers-color-scheme: dark) {\n  [data-input-otp] {\n    --nojs-bg: black !important;\n    --nojs-fg: white !important;\n  }\n}", uv = /* @__PURE__ */ gr({
	props: { fallback: {
		type: String,
		required: !0
	} },
	setup(e) {
		return () => ea("noscript", { innerHTML: `<style>${e.fallback}</style>` });
	}
}), dv = Symbol("vue-otp-context");
function fv(e) {
	return [
		setTimeout(e, 0),
		setTimeout(e, 10),
		setTimeout(e, 50)
	];
}
var pv = 18, mv = 40, hv = `${mv}px`;
function gv(e) {
	let t = e.getBoundingClientRect().right, n = e;
	for (; n;) {
		if (getComputedStyle(n).overflowX !== "visible") return n.getBoundingClientRect().left + n.clientLeft + n.clientWidth - t;
		n = n.parentElement;
	}
	return document.documentElement.clientWidth - t;
}
var _v = "[data-lastpass-icon-root],com-1password-button,[data-dashlanecreated],[style$=\"2147483647 !important;\"]";
function vv({ containerRef: e, inputRef: t, pushPasswordManagerStrategy: n, isFocused: r }) {
	let i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(!1), o = /* @__PURE__ */ P(!1), s = Y(() => n !== "none" && (n === "increase-width" || n === "experimental-no-flickering") && i.value && a.value), c = () => {
		let r = e.value, s = t.value;
		if (!r || !s || o.value || n === "none") return;
		let c = r, l = c.getBoundingClientRect().left + c.offsetWidth, u = c.getBoundingClientRect().top + c.offsetHeight / 2, d = l - pv, f = u;
		(document.querySelectorAll(_v).length !== 0 || document.elementFromPoint(d, f) !== r) && (a.value = gv(r) >= mv, i.value = !0, o.value = !0);
	}, l = () => {
		let t = e.value;
		t && n !== "none" && (a.value = gv(t) >= mv);
	}, u;
	return Ra(() => {
		l(), u = setInterval(l, 1e3);
	}), Ha(() => {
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
		PWM_BADGE_SPACE_WIDTH: hv
	};
}
var yv = { style: {
	position: "absolute",
	inset: "0",
	"pointer-events": "none"
} }, bv = [
	"value",
	"data-input-otp-placeholder-shown",
	"data-input-otp-mss",
	"data-input-otp-mse",
	"aria-placeholder",
	"pattern",
	"spellcheck"
], xv = /* @__PURE__ */ gr({
	name: "OTPInput",
	inheritAttrs: !1,
	__name: "OTPInput",
	props: /* @__PURE__ */ Br({
		maxlength: {},
		textAlign: { default: "left" },
		inputmode: { default: "numeric" },
		containerClass: {},
		pushPasswordManagerStrategy: { default: "increase-width" },
		noScriptCssFallback: { default: lv },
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
		let r = e, a = n, [s] = ni(e, "modelValue"), c = Cu(s), l = Y(() => r.pattern ? typeof r.pattern == "string" ? new RegExp(r.pattern) : r.pattern : null), u = /* @__PURE__ */ wt(!1), d = /* @__PURE__ */ wt(!1), f = /* @__PURE__ */ wt(null), p = /* @__PURE__ */ wt(null), m = /* @__PURE__ */ wt(null), h = /* @__PURE__ */ wt(null), g = Tu?.CSS?.supports?.("-webkit-touch-callout", "none"), _ = { prev: [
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
			let n = _u(Eu, "selectionchange", i, { capture: !0 });
			function i() {
				if (!e) return;
				if (Eu?.activeElement !== e) {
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
			if (i(), Eu?.activeElement === e && (d.value = !0), !Eu?.getElementById("input-otp-style")) {
				let e = Eu?.createElement("style");
				if (e.id = "input-otp-style", r.nonce && e.setAttribute("nonce", r.nonce), Eu?.head.appendChild(e), e.sheet) {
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
		}), R([s], (e, t, n) => {
			let r = fv(() => {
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
		}, { immediate: !0 }), Zn(() => {
			c.value !== void 0 && s.value !== c.value && c.value.length < r.maxlength && s.value.length === r.maxlength && a("complete", s.value);
		});
		let y = vv({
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
			t.length > 0 && l.value && !l.value.test(t) ? e.preventDefault() : (typeof c.value == "string" && t.length < c.value.length && Eu?.dispatchEvent(new Event("selectionchange")), s.value = t, a("input", t));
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
		let w = Nd(iu(r, "containerClass", "value", "pattern", "defaultValue", "pushPasswordManagerStrategy", "noScriptCssFallback", "nonce", "modelValue")), T = Y(() => ({
			position: "relative",
			cursor: r.disabled ? "default" : "text",
			userSelect: "none",
			WebkitUserSelect: "none",
			pointerEvents: "none"
		})), E = Y(() => ({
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
		})), D = Y(() => ({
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
		return Yn(dv, D), t(Object.defineProperty({}, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => m
		})), (t, n) => (V(), H(q, null, [e.noScriptCssFallback === null ? K("v-if", !0) : (V(), U(F(uv), {
			key: 0,
			fallback: e.noScriptCssFallback
		}, null, 8, ["fallback"])), W("div", {
			ref_key: "containerRef",
			ref: h,
			"data-input-otp-container": "",
			translate: "no",
			style: i(T.value),
			class: o(e.containerClass)
		}, [B(t.$slots, "default", {
			slots: D.value.slots,
			isFocused: d.value,
			isHovering: !e.disabled && u.value
		}), W("div", yv, [W("input", Vi({
			ref_key: "inputRef",
			ref: m,
			value: F(s),
			"data-input-otp": "",
			"data-input-otp-placeholder-shown": F(s).length === 0 || void 0,
			"data-input-otp-mss": f.value,
			"data-input-otp-mse": p.value,
			"aria-placeholder": e.placeholder,
			style: E.value,
			pattern: l.value?.source
		}, {
			...t.$attrs,
			...F(w)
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
		}), null, 16, bv)])], 6)], 64));
	}
}), Sv = "^\\d+$", Cv = "无法识别服务返回的数据格式，请稍后重试。", wv = "响应传输中断，请检查网络后重试。", Tv = "该请求已受理，请勿重复提交。", Ev = "请求失败，请检查服务及输入格式";
function Dv(e, t) {
	if (e >= 200 && e < 300) try {
		return {
			kind: "json",
			data: JSON.parse(t)
		};
	} catch {
		return {
			kind: "invalid-json",
			message: Cv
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
function Ov(e) {
	let t = /* @__PURE__ */ Error(Cv);
	return t.status = e, t.reconnect = !1, t;
}
function kv(e, t) {
	if (e >= 200 && e < 300) {
		let e = /* @__PURE__ */ Error(wv);
		return e.status = 0, e.reconnect = !0, e.cause = t, e;
	}
	let n = /* @__PURE__ */ Error(e === 409 ? Tv : Ev);
	return n.status = e, n.reconnect = !1, n.cause = t, n;
}
// src/idempotency.js
var Av = /^[A-Za-z0-9_.:-]{1,128}$/;
function jv() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : e?.getRandomValues ? [...e.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((e) => e.toString(16).padStart(2, "0")).join("") : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
var Mv = null, Nv = (e) => typeof e == "string" && Av.test(e);
function Pv() {
	return "q-" + jv();
}
function Fv() {
	return Mv = Pv(), Mv;
}
function Iv() {
	Mv = null;
}
function Lv(e, t) {
	return Nv(t) && (e["Idempotency-Key"] = t), e;
}
function Rv(e) {
	return !e || e.name === "AbortError" ? !1 : e.reconnect === !0 ? !0 : e.reconnect === !1 ? !1 : e.name === "TypeError" || e.name === "TimeoutError";
}
async function zv(e, { key: t, attempts: n = 1 } = {}) {
	for (let r = 0;; r++) try {
		return await e(r);
	} catch (e) {
		if (r >= n || !Nv(t) || !Rv(e)) throw e;
	}
}
// node_modules/vue-sonner/lib/index.js
X();
var Bv = 1, Vv = new class {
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
		let { message: t, ...n } = e, r = typeof e.id == "number" || e.id && e.id?.length > 0 ? e.id : Bv++, i = this.toasts.find((e) => e.id === r), a = e.dismissible === void 0 || e.dismissible;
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
			else if (Uv(e) && !e.ok) {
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
		let n = t?.id || Bv++, r = this.toasts.find((e) => e.id === n), i = t?.dismissible === void 0 || t.dismissible;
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
function Hv(e, t) {
	return Vv.create({
		message: e,
		type: "default",
		...t
	});
}
var Uv = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", Wv = Object.assign(Hv, {
	success: Vv.success,
	info: Vv.info,
	warning: Vv.warning,
	error: Vv.error,
	custom: Vv.custom,
	message: Vv.message,
	promise: Vv.promise,
	dismiss: Vv.dismiss,
	loading: Vv.loading
}, {
	getHistory: () => Vv.toasts,
	getToasts: () => Vv.getActiveToasts()
});
function Gv(e) {
	return e.label !== void 0;
}
var Kv = 3, qv = "24px", Jv = "16px", Yv = 4e3, Xv = 356, Zv = 14, Qv = 45, $v = 200;
function ey() {
	let e = /* @__PURE__ */ P(!1);
	return Zn((t) => {
		let n = () => {
			e.value = document.hidden;
		};
		document.addEventListener("visibilitychange", n), t(() => {
			document.removeEventListener("visibilitychange", n);
		});
	}), { isDocumentHidden: e };
}
function ty(...e) {
	return e.filter(Boolean).join(" ");
}
function ny(e) {
	let [t, n] = e.split("-"), r = [];
	return t && r.push(t), n && r.push(n), r;
}
function ry(e, t) {
	let n = {};
	return [e, t].forEach((e, t) => {
		let r = t === 1, i = r ? "--mobile-offset" : "--offset", a = r ? Jv : qv;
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
var iy = [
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
], ay = [
	"aria-label",
	"data-disabled",
	"data-close-button-position"
], oy = /* @__PURE__ */ gr({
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
		let n = e, r = t, a = /* @__PURE__ */ P(null), c = /* @__PURE__ */ P(null), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(0), h = /* @__PURE__ */ P(0), g = /* @__PURE__ */ P(n.toast.duration || n.duration || Yv), _ = /* @__PURE__ */ P(null), v = /* @__PURE__ */ P(null), y = Y(() => n.index === 0), b = Y(() => n.index + 1 <= n.visibleToasts), x = Y(() => n.toast.type), S = Y(() => n.toast.dismissible !== !1), C = Y(() => n.toast.class || ""), w = Y(() => n.descriptionClass || ""), T = Y(() => {
			let e = n.toast.position || n.position, t = n.heights.filter((t) => t.position === e).findIndex((e) => e.toastId === n.toast.id);
			return t >= 0 ? t : 0;
		}), E = Y(() => {
			let e = n.toast.position || n.position;
			return n.heights.filter((t) => t.position === e).reduce((e, t, n) => n >= T.value ? e : e + t.height, 0);
		}), D = Y(() => T.value * n.gap + E.value || 0), ee = Y(() => n.toast.closeButton ?? n.closeButton), O = Y(() => n.toast.duration || n.duration || Yv), k = /* @__PURE__ */ P(0), A = /* @__PURE__ */ P(0), j = /* @__PURE__ */ P(null), M = Y(() => n.position.split("-")), te = Y(() => M.value[0]), ne = Y(() => M.value[1]), re = Y(() => typeof n.toast.title != "string"), ie = Y(() => typeof n.toast.description != "string"), { isDocumentHidden: ae } = ey(), oe = Y(() => x.value && x.value === "loading");
		Ra(() => {
			l.value = !0, g.value = O.value;
		}), Zn(async () => {
			if (!l.value || !v.value) return;
			await Rn();
			let e = v.value, t = e.style.height;
			e.style.height = "auto";
			let i = e.getBoundingClientRect().height;
			e.style.height = t, h.value = i, r("update:height", {
				toastId: n.toast.id,
				height: i,
				position: n.toast.position || n.position
			});
		});
		function se() {
			u.value = !0, m.value = D.value, setTimeout(() => {
				r("removeToast", n.toast);
			}, $v);
		}
		function ce() {
			if (oe.value || !S.value) return {};
			se(), n.toast.onDismiss?.(n.toast);
		}
		function le(e) {
			e.button !== 2 && !oe.value && S.value && (_.value = /* @__PURE__ */ new Date(), m.value = D.value, e.target.setPointerCapture(e.pointerId), e.target.tagName !== "BUTTON" && (d.value = !0, j.value = {
				x: e.clientX,
				y: e.clientY
			}));
		}
		function ue() {
			if (f.value || !S.value) return;
			j.value = null;
			let e = Number(v.value?.style.getPropertyValue("--swipe-amount-x").replace("px", "") || 0), t = Number(v.value?.style.getPropertyValue("--swipe-amount-y").replace("px", "") || 0), r = (/* @__PURE__ */ new Date()).getTime() - (_.value?.getTime() || 0), i = a.value === "x" ? e : t, o = Math.abs(i) / r;
			Math.abs(i) >= Qv || o > .11 ? (m.value = D.value, n.toast.onDismiss?.(n.toast), a.value === "x" ? c.value = e > 0 ? "right" : "left" : c.value = t > 0 ? "down" : "up", se(), f.value = !0) : (v.value?.style.setProperty("--swipe-amount-x", "0px"), v.value?.style.setProperty("--swipe-amount-y", "0px"), p.value = !1, d.value = !1, a.value = null);
		}
		function de(e) {
			if (!j.value || !S.value || (window?.getSelection()?.toString()?.length ?? !1)) return;
			let t = e.clientY - j.value.y, r = e.clientX - j.value.x, i = n.swipeDirections ?? ny(n.position);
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
		}), Zn((e) => {
			if (n.toast.promise && x.value === "loading" || n.toast.duration === Infinity || n.toast.type === "loading") return;
			let t;
			n.expanded || n.interacting || ae.value ? (() => {
				if (A.value < k.value) {
					let e = (/* @__PURE__ */ new Date()).getTime() - k.value;
					g.value -= e;
				}
				A.value = (/* @__PURE__ */ new Date()).getTime();
			})() : g.value !== Infinity && (k.value = (/* @__PURE__ */ new Date()).getTime(), t = setTimeout(() => {
				n.toast.onAutoClose?.(n.toast), se();
			}, g.value)), e(() => {
				clearTimeout(t);
			});
		}), R(() => n.toast.delete, (e) => {
			e !== void 0 && e && (se(), n.toast.onDismiss?.(n.toast));
		}, { deep: !0 });
		function fe() {
			d.value = !1, a.value = null, j.value = null;
		}
		return (e, t) => (V(), H("li", {
			tabindex: "0",
			ref_key: "toastRef",
			ref: v,
			class: o(F(ty)(n.class, C.value, e.classes?.toast, e.toast.classes?.toast, e.classes?.[x.value], e.toast?.classes?.[x.value])),
			"data-sonner-toast": "",
			"data-rich-colors": e.toast.richColors ?? e.defaultRichColors,
			"data-styled": !(e.toast.component || e.toast?.unstyled || e.unstyled),
			"data-mounted": l.value,
			"data-promise": !!e.toast.promise,
			"data-swiped": p.value,
			"data-removed": u.value,
			"data-visible": b.value,
			"data-y-position": te.value,
			"data-x-position": ne.value,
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
			onDragend: fe,
			onPointerdown: le,
			onPointerup: ue,
			onPointermove: de
		}, [ee.value && !e.toast.component && x.value !== "loading" ? (V(), H("button", {
			key: 0,
			"aria-label": e.closeButtonAriaLabel || "Close toast",
			"data-disabled": oe.value,
			"data-close-button": "true",
			"data-close-button-position": e.closeButtonPosition,
			class: o(F(ty)(e.classes?.closeButton, e.toast?.classes?.closeButton)),
			onClick: ce
		}, [e.icons?.close ? (V(), U(jr(e.icons?.close), { key: 0 })) : B(e.$slots, "close-icon", { key: 1 })], 10, ay)) : K("v-if", !0), e.toast.component ? (V(), U(jr(e.toast.component), Vi({ key: 1 }, e.toast.componentProps, {
			onCloseToast: ce,
			isPaused: e.$props.expanded || e.$props.interacting || F(ae)
		}), null, 16, ["isPaused"])) : (V(), H(q, { key: 2 }, [
			x.value !== "default" || e.toast.icon || e.toast.promise ? (V(), H("div", {
				key: 0,
				"data-icon": "",
				class: o(F(ty)(e.classes?.icon, e.toast?.classes?.icon))
			}, [e.toast.icon ? (V(), U(jr(e.toast.icon), { key: 0 })) : (V(), H(q, { key: 1 }, [x.value === "loading" ? B(e.$slots, "loading-icon", { key: 0 }) : x.value === "success" ? B(e.$slots, "success-icon", { key: 1 }) : x.value === "error" ? B(e.$slots, "error-icon", { key: 2 }) : x.value === "warning" ? B(e.$slots, "warning-icon", { key: 3 }) : x.value === "info" ? B(e.$slots, "info-icon", { key: 4 }) : K("v-if", !0)], 64))], 2)) : K("v-if", !0),
			W("div", {
				"data-content": "",
				class: o(F(ty)(e.classes?.content, e.toast?.classes?.content))
			}, [W("div", {
				"data-title": "",
				class: o(F(ty)(e.classes?.title, e.toast.classes?.title))
			}, [re.value ? (V(), U(jr(e.toast.title), s(Vi({ key: 0 }, e.toast.componentProps)), null, 16)) : (V(), H(q, { key: 1 }, [G(N(e.toast.title), 1)], 64))], 2), e.toast.description ? (V(), H("div", {
				key: 0,
				"data-description": "",
				class: o(F(ty)(e.descriptionClass, w.value, e.classes?.description, e.toast.classes?.description))
			}, [ie.value ? (V(), U(jr(e.toast.description), s(Vi({ key: 0 }, e.toast.componentProps)), null, 16)) : (V(), H(q, { key: 1 }, [G(N(e.toast.description), 1)], 64))], 2)) : K("v-if", !0)], 2),
			e.toast.cancel ? (V(), H("button", {
				key: 1,
				style: i(e.toast.cancelButtonStyle || e.cancelButtonStyle),
				class: o(F(ty)(e.classes?.cancelButton, e.toast.classes?.cancelButton)),
				"data-button": "",
				"data-cancel": "",
				onClick: t[0] ||= (t) => {
					F(Gv)(e.toast.cancel) && S.value && (e.toast.cancel.onClick?.(t), se());
				}
			}, N(F(Gv)(e.toast.cancel) ? e.toast.cancel?.label : e.toast.cancel), 7)) : K("v-if", !0),
			e.toast.action ? (V(), H("button", {
				key: 2,
				style: i(e.toast.actionButtonStyle || e.actionButtonStyle),
				class: o(F(ty)(e.classes?.actionButton, e.toast.classes?.actionButton)),
				"data-button": "",
				"data-action": "",
				onClick: t[1] ||= (t) => {
					F(Gv)(e.toast.action) && (e.toast.action.onClick?.(t), t.defaultPrevented || se());
				}
			}, N(F(Gv)(e.toast.action) ? e.toast.action?.label : e.toast.action), 7)) : K("v-if", !0)
		], 64))], 46, iy));
	}
}), sy = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, cy = {}, ly = {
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
function uy(e, t) {
	return V(), H("svg", ly, t[0] ||= [W("line", {
		x1: "18",
		y1: "6",
		x2: "6",
		y2: "18"
	}, null, -1), W("line", {
		x1: "6",
		y1: "6",
		x2: "18",
		y2: "18"
	}, null, -1)]);
}
var dy = /* @__PURE__ */ sy(cy, [["render", uy]]), fy = ["data-visible"], py = { class: "sonner-spinner" }, my = /* @__PURE__ */ gr({
	__name: "Loader",
	props: { visible: { type: Boolean } },
	setup(e) {
		let t = Array(12).fill(0);
		return (e, n) => (V(), H("div", {
			class: "sonner-loading-wrapper",
			"data-visible": e.visible
		}, [W("div", py, [(V(!0), H(q, null, z(F(t), (e) => (V(), H("div", {
			key: `spinner-bar-${e}`,
			class: "sonner-loading-bar"
		}))), 128))])], 8, fy));
	}
}), hy = {}, gy = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function _y(e, t) {
	return V(), H("svg", gy, t[0] ||= [W("path", {
		"fill-rule": "evenodd",
		d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var vy = /* @__PURE__ */ sy(hy, [["render", _y]]), yy = {}, by = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function xy(e, t) {
	return V(), H("svg", by, t[0] ||= [W("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Sy = /* @__PURE__ */ sy(yy, [["render", xy]]), Cy = {}, wy = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function Ty(e, t) {
	return V(), H("svg", wy, t[0] ||= [W("path", {
		"fill-rule": "evenodd",
		d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Ey = /* @__PURE__ */ sy(Cy, [["render", Ty]]), Dy = {}, Oy = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function ky(e, t) {
	return V(), H("svg", Oy, t[0] ||= [W("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var Ay = /* @__PURE__ */ sy(Dy, [["render", ky]]), jy = ["aria-label"], My = [
	"data-sonner-theme",
	"dir",
	"data-theme",
	"data-rich-colors",
	"data-y-position",
	"data-x-position"
], Ny = typeof window < "u" && typeof document < "u";
function Py() {
	if (typeof window > "u" || typeof document > "u") return "ltr";
	let e = document.documentElement.getAttribute("dir");
	return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var Fy = /* @__PURE__ */ gr({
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
		gap: { default: Zv },
		visibleToasts: { default: Kv },
		closeButton: {
			type: Boolean,
			default: !1
		},
		toastOptions: { default: () => ({}) },
		class: { default: "" },
		style: {},
		offset: { default: qv },
		mobileOffset: { default: Jv },
		dir: { default: "auto" },
		swipeDirections: {},
		icons: {},
		containerAriaLabel: { default: "Notifications" }
	},
	setup(e) {
		let t = e, n = Ir(), r = /* @__PURE__ */ P([]), a = Y(() => t.id ? r.value.filter((e) => e.toasterId === t.id) : r.value.filter((e) => !e.toasterId));
		function s(e, t) {
			return a.value.filter((n) => !n.position && t === 0 || n.position === e);
		}
		let c = Y(() => {
			let e = a.value.filter((e) => e.position).map((e) => e.position);
			return e.length > 0 ? Array.from(new Set([t.position].concat(e))) : [t.position];
		}), l = Y(() => {
			let e = {};
			return c.value.forEach((t) => {
				e[t] = r.value.filter((e) => e.position === t);
			}), e;
		}), u = /* @__PURE__ */ P([]), d = /* @__PURE__ */ P({}), f = /* @__PURE__ */ P(!1);
		Zn(() => {
			c.value.forEach((e) => {
				e in d.value || (d.value[e] = !1);
			});
		});
		let p = /* @__PURE__ */ P(t.theme === "system" ? typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t.theme), m = /* @__PURE__ */ P(null), h = /* @__PURE__ */ P(null), g = /* @__PURE__ */ P(!1), _ = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
		function v(e) {
			r.value.find((t) => t.id === e.id)?.delete || Vv.dismiss(e.id), r.value = r.value.filter(({ id: t }) => t !== e.id), setTimeout(() => {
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
		Zn((e) => {
			e(Vv.subscribe((e) => {
				e.dismiss ? requestAnimationFrame(() => {
					r.value = r.value.map((t) => t.id === e.id ? {
						...t,
						delete: !0
					} : t);
				}) : Rn(() => {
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
		}), Zn((e) => {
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
		}), Zn(() => {
			m.value && h.value && (h.value.focus({ preventScroll: !0 }), h.value = null, g.value = !1);
		}), Zn(() => {
			r.value.length <= 1 && Object.keys(d.value).forEach((e) => {
				d.value[e] = !1;
			});
		}), Zn((e) => {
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
			Ny && (document.addEventListener("keydown", n), e(() => {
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
		return (e, r) => (V(), H(q, null, [K(" Remove item from normal navigation flow, only available via hotkey "), W("section", {
			"aria-label": `${e.containerAriaLabel} ${F(_)}`,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"aria-atomic": "false"
		}, [(V(!0), H(q, null, z(c.value, (r, a) => (V(), H("ol", Vi({
			key: r,
			ref_for: !0,
			ref_key: "listRef",
			ref: m,
			"data-sonner-toaster": "",
			"data-sonner-theme": p.value,
			class: t.class,
			dir: e.dir === "auto" ? Py() : e.dir,
			tabIndex: -1,
			"data-theme": e.theme,
			"data-rich-colors": e.richColors,
			"data-y-position": r.split("-")[0],
			"data-x-position": r.split("-")[1],
			style: {
				"--front-toast-height": `${u.value[0]?.height || 0}px`,
				"--width": `${F(Xv)}px`,
				"--gap": `${e.gap}px`,
				...e.style,
				...F(n).style,
				...F(ry)(e.offset, e.mobileOffset)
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
		}), [(V(!0), H(q, null, z(s(r, a), (n, a) => (V(), U(oy, {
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
			"close-icon": I(() => [B(e.$slots, "close-icon", {}, () => [J(dy)])]),
			"loading-icon": I(() => [B(e.$slots, "loading-icon", {}, () => [J(my, { visible: n.type === "loading" }, null, 8, ["visible"])])]),
			"success-icon": I(() => [B(e.$slots, "success-icon", {}, () => [J(vy)])]),
			"error-icon": I(() => [B(e.$slots, "error-icon", {}, () => [J(Ay)])]),
			"warning-icon": I(() => [B(e.$slots, "warning-icon", {}, () => [J(Ey)])]),
			"info-icon": I(() => [B(e.$slots, "info-icon", {}, () => [J(Sy)])]),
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
		]))), 128))], 16, My))), 128))], 8, jy)], 2112));
	}
});
// src/request.js
function Iy() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Ly(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function Ry(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function zy(e) {
	return e?.code === "body_read_error";
}
function By(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(Iy());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(Iy());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function Vy(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function Hy(e) {
	if (Ly(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function Uy(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function Wy(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = Hy, onRetry: s = () => {}, wait: c = By } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Iy();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || Ly(e)) throw Iy();
			if (t >= n || !o(e, t)) throw e;
			let u = Uy(t, e, {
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
function Gy(e) {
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
async function Ky(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = Gy(t), a = !1, o = () => {
		a = !0, r.cancel(Iy()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Iy();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || Ly(e) ? Iy() : Ry(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Iy();
		i.end();
	} catch (e) {
		throw a || Ly(e) ? Iy() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function qy() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(Iy()), r = new AbortController(), e ? r.abort(Iy()) : t.add(r);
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
				n++, r && r.abort(Iy()), r = null;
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
				for (let e of t) e.abort(Iy());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
X();
var Jy = /* @__PURE__ */ wt({}), Yy = /* @__PURE__ */ wt([]), Xy = /* @__PURE__ */ P(""), Zy = /* @__PURE__ */ P(!1), Qy = /* @__PURE__ */ P(!1), $y = Y(() => new Map(Yy.value.map((e) => [e.id, e]))), eb = (e) => $y.value.get(e)?.name || e, tb = (e) => Wv(String(e), { id: "heartqa-notice:" + String(e) }), nb = (e) => Wv.error(e.message || String(e), { id: "heartqa-notice:" + (e.message || String(e)) }), rb = "guest", ib = /* @__PURE__ */ wt(null), ab = /* @__PURE__ */ P(""), ob = /* @__PURE__ */ wt(null), sb = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
sb?.addEventListener("message", () => {
	ib.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function cb(e, t = !0) {
	t && sb?.postMessage("changed"), rb = e?.marker || "guest", ib.value = e?.account || null, ab.value = "", ob.value = null;
}
async function lb() {
	try {
		cb(await Q("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		cb(null, !1);
	}
}
async function ub() {
	await Q("/api/auth/logout", {}), cb(null), location.replace("/#login");
}
var db = (e) => document.querySelector(e), fb = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), pb = {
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
}, mb = (e, t = "") => `<span class="tag ${t}">${fb(pb[e] || e)}</span>`, hb = {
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
function gb(e, t, n = rb, r) {
	e === 401 && n !== "guest" && n === rb && (cb(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : hb[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = Vy(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function _b(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.reconnect = !0, t.cause = e, t;
}
async function vb(e, t) {
	try {
		return await t(e);
	} catch (t) {
		if (Ly(t)) throw t;
		let n = kv(e.status, t);
		throw n.network = e.ok, n;
	}
}
async function Q(e, t, n, r = {}, i) {
	let a = {
		headers: {},
		cache: "no-store"
	}, o = rb;
	return a.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : o, t === void 0 ? n && (a.method = n) : (a.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? a.body = t : (a.headers["Content-Type"] = "application/json", a.body = JSON.stringify(t))), r?.signal && (a.signal = r.signal), Lv(a.headers, i), zv(() => yb(e, a, o, r), { key: i });
}
async function yb(e, t, n, r) {
	let i;
	try {
		i = await fetch(e, t);
	} catch (e) {
		throw Ly(e) ? e : _b(e);
	}
	if (r?.receive && i.ok) {
		let e = Symbol("stream-result"), t, a = !1, o = !1;
		try {
			await Ky(i.body, (s) => {
				if (o = !0, s.data.trim() === "[DONE]") throw a = !0, e;
				let c;
				try {
					c = JSON.parse(s.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (c && typeof c == "object") {
					if (c.type === "result") throw t = c.data, a = !0, e;
					if (c.type === "error") throw gb(c.status || i.status || 500, c.detail, n, c.retry_after);
					if (c.type === "done") throw a = !0, e;
					r.receive(c);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) {
				if (zy(t)) {
					let e = _b(t.cause ?? t);
					throw e.reconnect = !o, e;
				}
				throw t;
			}
		}
		if (a && t !== void 0) return t;
		let s = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw s.code = "stream_incomplete", s.reconnect = !o, s;
	}
	let a = await vb(i, (e) => e.text()), { kind: o, data: s } = Dv(i.status, a);
	if (!i.ok) {
		let e = gb(i.status, s?.detail, n, i.headers?.get?.("Retry-After"));
		throw e.retryable = i.headers?.get?.("X-HeartQA-Retryable") === "true", e.code = i.headers?.get?.("X-HeartQA-Error-Code") || "", e;
	}
	if (i.status === 204 || i.status === 205) return {};
	if (o === "invalid-json") {
		let e = Ov(i.status);
		throw e.code = "invalid_response", e;
	}
	return s;
}
async function bb(e, t) {
	let n = rb, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw Ly(e) ? e : _b(e);
	}
	if (!r.ok) {
		let e = await vb(r, (e) => e.text()), { data: t } = Dv(r.status, e);
		throw gb(r.status, t?.detail || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await vb(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var xb = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function Sb(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var Cb = 0, wb = null;
async function Tb() {
	let e = ++Cb;
	wb?.abort();
	let t = new AbortController();
	wb = t;
	try {
		let n = await Q("/health", void 0, void 0, { signal: t.signal });
		e === Cb && (Jy.value = n);
	} catch (t) {
		if (Ly(t) && e !== Cb) return;
		throw t;
	} finally {
		wb === t && (wb = null);
	}
}
var Eb = 0, Db = null, Ob = null;
function kb({ force: e = !1 } = {}) {
	if (!e) {
		if (Qy.value) return Promise.resolve(Yy.value);
		if (Ob) return Ob;
	}
	let t = ++Eb;
	Db?.abort();
	let n = new AbortController();
	Db = n, Zy.value = !0, Xy.value = "";
	let r = (async () => {
		try {
			let e = await Q("/api/wiki", void 0, void 0, { signal: n.signal });
			return t === Eb && (Yy.value = e, Qy.value = !0), Yy.value;
		} catch (e) {
			if (t === Eb) {
				if (Ly(e)) return Yy.value;
				Yy.value = [], Qy.value = !1, Xy.value = e.message || String(e);
			}
			throw e;
		} finally {
			t === Eb && (Zy.value = !1, Db === n && (Db = null), Ob === r && (Ob = null));
		}
	})();
	return Ob = r, r;
}
// \0plugin-vue:export-helper
var Ab = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
// src/Mark.vue
X();
var jb = {}, Mb = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function Nb(e, t) {
	return V(), H("svg", Mb, [...t[0] ||= [Li("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var Pb = /*#__PURE__*/ Ab(jb, [["render", Nb]]), Fb = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function Ib(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function Lb(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function Rb(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function zb(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function Bb(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !Ib()) return n;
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
			r = !0, E(), document.removeEventListener("visibilitychange", ne), s?.disconnect(), c?.disconnect();
			try {
				a?.destroy();
			} catch {}
			try {
				i?.destroy();
			} catch {}
			a = null, i = null, e && t.onFallback?.();
		}
	}
	let ee = null, O = null, k = null, A = null;
	function j() {
		if (r || !i || !ee) return !1;
		let t = e.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, 2), a = Math.max(1, Math.round(t.width * n)), o = Math.max(1, Math.round(t.height * n));
		return a === C && o === w && e.width === a && e.height === o || (C = a, w = o, e.width = a, e.height = o, ee.configure({
			device: i,
			format: A,
			alphaMode: "premultiplied"
		})), !0;
	}
	function M(e) {
		if (o = 0, r || u || !l || document.hidden || !i || !ee || !O) return;
		let n = x ? Math.min(.05, Math.max(.001, (e - x) / 1e3)) : 1 / 60;
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), Rb(h, v ? g : p, v ? _ : m, n);
		try {
			if (!j()) return;
			zb(T, {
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
				beat: Lb(b)
			}), i.queue.writeBuffer(a, 0, T);
			let e = ee.getCurrentTexture(), n = i.createCommandEncoder(), r = n.beginRenderPass({ colorAttachments: [{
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
			r.setPipeline(O), r.setBindGroup(0, k), r.draw(3, 1, 0, 0), r.end(), i.queue.submit([n.finish()]), S || (S = !0, t.onReady?.());
		} catch {
			D(!0);
			return;
		}
		o = requestAnimationFrame(M);
	}
	function te() {
		r || u || !l || document.hidden || o || (o = requestAnimationFrame(M));
	}
	function ne() {
		document.hidden ? E() : te();
	}
	try {
		let t = await navigator.gpu.requestAdapter({ powerPreference: "low-power" });
		if (!t || r) return n;
		if (i = await t.requestDevice(), r) return i.destroy(), n;
		if (i.lost.then(() => D(!0)), ee = e.getContext("webgpu"), !ee) return D(!1), n;
		A = navigator.gpu.getPreferredCanvasFormat();
		let o = i.createShaderModule({ code: Fb });
		if (typeof o.getCompilationInfo == "function") {
			let e = await o.getCompilationInfo();
			if (r || e.messages.some((e) => e.type === "error")) return D(!1), n;
		}
		let f = !1, p = !1;
		try {
			typeof i.pushErrorScope == "function" && typeof i.popErrorScope == "function" && (i.pushErrorScope("validation"), p = !0), a = i.createBuffer({
				size: 64,
				usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
			}), O = i.createRenderPipeline({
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
				layout: O.getBindGroupLayout(0),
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
		return r || f || !a || !O || !k ? (D(!1), n) : (j(), typeof ResizeObserver < "u" && (s = new ResizeObserver(() => {
			if (!r) try {
				j();
			} catch {
				D(!0);
			}
		}), s.observe(e)), typeof IntersectionObserver < "u" && (c = new IntersectionObserver((e) => {
			l = e.some((e) => e.isIntersecting), l ? te() : E();
		}, { threshold: .01 }), c.observe(e)), document.addEventListener("visibilitychange", ne), te(), {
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
X();
var Vb = /*#__PURE__*/ Ab({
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
		let t = e, n = /* @__PURE__ */ P(null), r = /* @__PURE__ */ P(!1), i = /* @__PURE__ */ P(!1), a = null, s = null, c = null, l = null, u = !1;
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
		}), Ra(async () => {
			let e = n.value;
			if (!e || !Ib()) return;
			c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = f();
			let o = !1, v = await Bb(e, {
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
		}), (t, a) => (V(), H("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: o(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]);
X(), Y_();
var Hb = {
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
		return (t, n) => (V(), U(F(J_), null, {
			default: I(() => [J(F(cv), { "as-child": "" }, {
				default: I(() => [B(t.$slots, "default")]),
				_: 3
			}), J(F(sv), null, {
				default: I(() => [J(F(ov), {
					class: "qa-tip",
					side: e.side,
					"side-offset": 7,
					"collision-padding": 8
				}, {
					default: I(() => [B(t.$slots, "content", {}, () => [G(N(e.text), 1)]), J(F(z_), {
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
X();
var Ub = {
	class: "scene",
	"aria-label": "心知救助短片"
}, Wb = { class: "rescue-logo" }, Gb = {
	key: 2,
	class: "skip"
}, Kb = { class: "scene-copy" }, qb = { class: "overline" }, Jb = {
	key: 3,
	class: "timeline"
}, Yb = ["disabled"], Xb = {
	key: 0,
	class: "access"
}, Zb = ["aria-label"], Qb = { class: "login-body" }, $b = { class: "entry-badge" }, ex = {
	class: "auth-seg",
	role: "tablist",
	"aria-label": "认证方式"
}, tx = ["aria-selected"], nx = ["aria-selected"], rx = ["aria-selected"], ix = { for: "user" }, ax = { class: "login-field" }, ox = [
	"maxlength",
	"minlength",
	"placeholder"
], sx = { class: "login-field" }, cx = { class: "code-card-info" }, lx = ["disabled"], ux = { class: "code-bar" }, dx = { for: "pwd" }, fx = { class: "login-field" }, px = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], mx = ["aria-label"], hx = { class: "login-field" }, gx = {
	key: 3,
	class: "issue",
	role: "alert"
}, _x = ["disabled"], vx = {
	class: "guest",
	href: "#ask"
}, yx = {
	key: 0,
	class: "auth-success",
	role: "status"
}, bx = "heartqa.rescue.seen", xx = /*#__PURE__*/ Ab({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ P(!t.quiet && !n.matches && !sessionStorage.getItem(bx)), a = /* @__PURE__ */ P(!1), s = /* @__PURE__ */ P(), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(0), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P("login"), f = Y(() => d.value === "login" ? 0 : d.value === "register" ? 1 : 2), p = /* @__PURE__ */ P(""), m = /* @__PURE__ */ P(""), h = /* @__PURE__ */ P(null), g = /* @__PURE__ */ P(!1), _ = /* @__PURE__ */ P("idle"), v = /* @__PURE__ */ P("通过邮箱获取 6 位验证码"), y = /* @__PURE__ */ P("10 分钟内有效，支持整段粘贴自动填充"), b = /* @__PURE__ */ P(0), x = /* @__PURE__ */ P(!1), S = /* @__PURE__ */ P("登录成功"), C = /* @__PURE__ */ new Map(), w = 0;
		function T() {
			let e = p.value.trim().toLowerCase() + ":" + (d.value === "reset" ? "reset" : "register"), t = C.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return b.value = n, n > 0;
		}
		function E(e) {
			te.value || (d.value = e, M.value = "", A.value = "", O.value = "", m.value = "", j.value = !1, T() || (_.value = "idle", v.value = "通过邮箱获取 6 位验证码", y.value = "10 分钟内有效，支持整段粘贴自动填充"));
		}
		function D() {
			M.value = "", T() || (_.value = "idle", v.value = "邮箱已更改，请重新获取验证码", y.value = "冷却时间按邮箱独立计算，新邮箱可立即发送");
		}
		async function ee() {
			if (g.value || b.value > 0) return;
			let e = p.value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
				_.value = "failed", v.value = "邮箱格式有误", y.value = "请输入有效的电子邮箱地址（如 name@example.com）";
				return;
			}
			g.value = !0, _.value = "idle", v.value = "正在发送验证码…", y.value = "请稍候片刻", M.value = "";
			let t = d.value === "reset" ? "reset" : "register";
			try {
				let n = await Q("/api/auth/email-code", {
					email: e,
					purpose: t
				}), r = Number(n.cooldown_seconds) || 60;
				C.set(e.toLowerCase() + ":" + t, Date.now() + r * 1e3), _.value = "sent", v.value = n.message || `验证码已发送至 ${e}`, y.value = n.preview_code ? `本地教学模式 · 测试验证码：${n.preview_code}（10 分钟内有效，可直接输入或粘贴）` : "10 分钟内有效，没收到请查看垃圾邮件", T(), clearInterval(w), w = setInterval(() => {
					T() || clearInterval(w);
				}, 500), await Rn(), h.value?.$el?.focus();
			} catch (e) {
				_.value = "failed", v.value = "验证码发送失败", y.value = e.message || "请稍后重试";
			} finally {
				g.value = !1;
			}
		}
		let O = /* @__PURE__ */ P(""), k = /* @__PURE__ */ P(""), A = /* @__PURE__ */ P(""), j = /* @__PURE__ */ P(!1), M = /* @__PURE__ */ P(""), te = /* @__PURE__ */ P(!1), ne = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], re = Y(() => ne[l.value] || ne[0]), ie = !1, ae, oe, se = !1;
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
			let t = e.target, n = t.currentTime / (t.duration || 7), r = n < .41 ? 0 : n < .8 ? 1 : 2;
			r !== l.value && (l.value = r), !oe && c.value && ue(!t.paused && !t.ended);
		}
		function me(e = !1) {
			r.value && (clearTimeout(ae), le(), sessionStorage.setItem(bx, "1"), u.value = e, a.value = !e && !t.quiet && !n.matches, r.value = !1, s.value?.pause());
		}
		function he() {
			if (!r.value || !s.value) return;
			let e = s.value;
			le(), ae = setTimeout(() => me(!0), 11e3), e.play().catch(() => {
				s.value === e && me(!0);
			});
		}
		async function ge() {
			j.value = !1, l.value = 0, a.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Rn(), he();
		}
		function _e(e) {
			e.key === "Escape" && r.value && me();
		}
		function ve(e) {
			e.matches && me();
		}
		Ra(() => {
			window.addEventListener("keydown", _e), n.addEventListener("change", ve), he();
		}), Ha(() => {
			ie = !0, clearTimeout(ae), le(), clearInterval(w), window.removeEventListener("keydown", _e), n.removeEventListener("change", ve);
		});
		async function ye() {
			if (te.value || r.value) return;
			if (M.value = "", j.value = !1, d.value !== "reset" && !k.value.trim()) {
				M.value = "请输入用户名";
				return;
			}
			if (d.value !== "login") {
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.value.trim())) {
					M.value = "请输入有效的绑定邮箱";
					return;
				}
				if (m.value.length !== 6) {
					M.value = "请输入完整的 6 位邮箱验证码";
					return;
				}
				if (A.value !== O.value) {
					M.value = "两次输入的密码不一致";
					return;
				}
			}
			let e = location.hash;
			te.value = !0;
			try {
				if (d.value === "reset") {
					if (await Q("/api/auth/reset-password", {
						email: p.value.trim(),
						email_code: m.value,
						new_password: A.value
					}), ie) return;
					S.value = "密码已重置，请使用新密码登录", x.value = !0, setTimeout(() => {
						ie || (x.value = !1, E("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = d.value === "register" ? {
					username: k.value.trim(),
					password: A.value,
					email: p.value.trim(),
					email_code: m.value
				} : {
					username: k.value.trim(),
					password: A.value
				}, i = await Q("/api/auth/" + (d.value === "register" ? "register" : "login") + "?web=true", r);
				if (ie || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				A.value = "", cb(i), S.value = d.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", x.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					ie || location.replace(a);
				}, t.quiet || n.matches ? 350 : 950);
			} catch (e) {
				M.value = e.status === 401 ? "用户名/邮箱或密码有误，请重新输入。" : e.status ? e.message : "无法连接本地服务，请稍后重试。";
			} finally {
				te.value = !1;
			}
		}
		return (t, n) => (V(), H("div", { class: o(["entrance", {
			playing: r.value,
			transitioned: a.value
		}]) }, [W("section", Ub, [
			r.value ? (V(), H("video", {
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
				onTimeupdate: pe,
				onEnded: n[2] ||= (e) => me(),
				onError: n[3] ||= (e) => me(!0)
			}, null, 544)) : (V(), H(q, { key: 1 }, [n[20] ||= W("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), J(Vb, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			W("div", Wb, [
				J(Pb),
				n[21] ||= G("心知 ", -1),
				n[22] ||= W("span", null, "HeartQA", -1)
			]),
			r.value ? (V(), H("div", Gb, [W("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => me()
			}, "访客进入"), W("button", { onClick: n[5] ||= (e) => me() }, [n[23] ||= G("跳过短片 ", -1), J(F(Ll), { size: 16 })])])) : K("", !0),
			W("div", Kb, [W("div", qb, [J(F(zc), { size: 21 }), G(N(r.value ? "急救途中" : "心电科普工作台"), 1)]), (V(), H("div", {
				class: "headline",
				key: r.value ? l.value : "end"
			}, N(r.value ? re.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (V(), H("div", Jb, [W("span", {
				ref_key: "timelineBar",
				ref: c
			}, null, 512)])) : u.value ? K("", !0) : (V(), H("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: ge,
				disabled: te.value
			}, [
				J(F(tl), { size: 21 }),
				n[24] ||= G(" 重播短片 ", -1),
				n[25] ||= W("small", null, "00:07", -1)
			], 8, Yb))
		]), r.value ? K("", !0) : (V(), H("main", Xb, [
			J(Hb, { text: e.dark ? "浅色模式" : "深色模式" }, {
				default: I(() => [W("button", {
					class: "plain theme",
					onClick: n[6] ||= (e) => t.$emit("theme"),
					"aria-label": e.dark ? "浅色模式" : "深色模式"
				}, [(V(), U(jr(e.dark ? F(Vl) : F(Sl)), { size: 20 }))], 8, Zb)]),
				_: 1
			}, 8, ["text"]),
			W("div", Qb, [
				W("div", $b, [J(F(Fl), { size: 17 }), n[26] ||= G("心知学习空间", -1)]),
				W("div", ex, [
					W("div", {
						class: "auth-seg-thumb",
						style: i({ transform: "translateX(" + f.value * 100 + "%)" })
					}, null, 4),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "login",
						class: o({ on: d.value === "login" }),
						onClick: n[7] ||= (e) => E("login")
					}, "登录", 10, tx),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "register",
						class: o({ on: d.value === "register" }),
						onClick: n[8] ||= (e) => E("register")
					}, "邮箱注册", 10, nx),
					W("button", {
						type: "button",
						role: "tab",
						"aria-selected": d.value === "reset",
						class: o({ on: d.value === "reset" }),
						onClick: n[9] ||= (e) => E("reset")
					}, "找回密码", 10, rx)
				]),
				W("h1", null, N(d.value === "register" ? "创建学习账号" : d.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
				W("p", null, N(d.value === "register" ? "绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。" : d.value === "reset" ? "输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。" : "使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。"), 1),
				W("form", {
					id: "login",
					onSubmit: xc(ye, ["prevent"])
				}, [
					d.value === "reset" ? K("", !0) : (V(), H(q, { key: 0 }, [W("label", ix, N(d.value === "login" ? "用户名或邮箱" : "用户名"), 1), W("div", ax, [J(F(Gl), { size: 19 }), L(W("input", {
						id: "user",
						"onUpdate:modelValue": n[10] ||= (e) => k.value = e,
						required: "",
						maxlength: d.value === "register" ? 32 : 160,
						minlength: d.value === "register" ? 2 : 1,
						autocomplete: "username",
						placeholder: d.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
						onInput: n[11] ||= (e) => M.value = ""
					}, null, 40, ox), [[mc, k.value]])])], 64)),
					d.value === "login" ? K("", !0) : (V(), H(q, { key: 1 }, [
						n[27] ||= W("label", { for: "email" }, "绑定邮箱", -1),
						W("div", sx, [J(F(bl), { size: 19 }), L(W("input", {
							id: "email",
							"onUpdate:modelValue": n[12] ||= (e) => p.value = e,
							type: "email",
							required: "",
							maxlength: "160",
							autocomplete: "email",
							placeholder: "name@example.com",
							onInput: D
						}, null, 544), [[mc, p.value]])]),
						n[28] ||= W("label", { for: "email-otp" }, "邮箱验证码", -1),
						W("div", {
							class: o(["code-card", _.value]),
							role: "status",
							"aria-live": "polite"
						}, [
							W("div", cx, [W("strong", null, N(v.value), 1), W("span", null, N(y.value), 1)]),
							W("button", {
								type: "button",
								class: "code-send-btn",
								disabled: g.value || b.value > 0,
								onClick: ee
							}, N(g.value ? "发送中…" : b.value > 0 ? b.value + "s 后重发" : "发送验证码"), 9, lx),
							W("div", ux, [W("i", { style: i({ width: b.value / 60 * 100 + "%" }) }, null, 4)])
						], 2),
						J(F(xv), {
							ref_key: "otpInput",
							ref: h,
							id: "email-otp",
							modelValue: m.value,
							"onUpdate:modelValue": n[13] ||= (e) => m.value = e,
							maxlength: 6,
							pattern: F(Sv),
							"aria-label": "6 位邮箱验证码",
							"container-class": "otp-grid",
							onInput: n[14] ||= (e) => M.value = ""
						}, {
							default: I(({ slots: e }) => [(V(!0), H(q, null, z(e, (e, t) => (V(), H("div", {
								key: t,
								class: o(["otp-box", {
									filled: !!e.char,
									active: e.isActive
								}])
							}, N(e.char || ""), 3))), 128))]),
							_: 1
						}, 8, ["modelValue", "pattern"])
					], 64)),
					W("label", dx, N(d.value === "reset" ? "新密码" : "密码"), 1),
					W("div", fx, [
						J(F(_l), { size: 19 }),
						L(W("input", {
							id: "pwd",
							"onUpdate:modelValue": n[15] ||= (e) => A.value = e,
							required: "",
							maxlength: "256",
							type: j.value ? "text" : "password",
							autocomplete: d.value === "login" ? "current-password" : "new-password",
							minlength: d.value === "login" ? 1 : 12,
							placeholder: d.value === "login" ? "请输入密码" : "至少 12 个字符",
							onInput: n[16] ||= (e) => M.value = ""
						}, null, 40, px), [[vc, A.value]]),
						W("button", {
							type: "button",
							class: "plain",
							"aria-label": j.value ? "隐藏密码" : "显示密码",
							onClick: n[17] ||= (e) => j.value = !j.value
						}, [(V(), U(jr(j.value ? F(sl) : F(cl)), { size: 19 }))], 8, mx)
					]),
					d.value === "login" ? K("", !0) : (V(), H(q, { key: 2 }, [n[29] ||= W("label", { for: "confirm-pwd" }, "确认密码", -1), W("div", hx, [J(F(_l), { size: 19 }), L(W("input", {
						id: "confirm-pwd",
						"onUpdate:modelValue": n[18] ||= (e) => O.value = e,
						type: "password",
						autocomplete: "new-password",
						required: "",
						maxlength: "256",
						placeholder: "请再次输入密码",
						onInput: n[19] ||= (e) => M.value = ""
					}, null, 544), [[mc, O.value]])])], 64)),
					M.value ? (V(), H("div", gx, N(M.value), 1)) : K("", !0),
					W("button", {
						class: "enter",
						type: "submit",
						disabled: te.value
					}, [G(N(te.value ? "请稍候…" : d.value === "register" ? "验证邮箱并注册" : d.value === "reset" ? "重置密码" : "登录") + " ", 1), J(F(Vc), { size: 19 })], 8, _x)
				], 32),
				n[32] ||= W("div", { class: "divider" }, "仅浏览学习内容", -1),
				W("a", vx, [n[30] ||= G("以访客身份进入问答 ", -1), J(F(Vc), { size: 17 })]),
				x.value ? (V(), H("div", yx, [n[31] ||= W("svg", {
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
				})], -1), W("strong", null, N(S.value), 1)])) : K("", !0)
			]),
			n[33] ||= W("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-58a877dc"]]), Sx = 4, Cx = [];
function wx(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	Cx.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), Cx.length > 8 && Cx.shift();
}
function Tx(e) {
	for (let t = Cx.length - 1; t >= 0; t--) Cx[t].age += e, Cx[t].age > 3.5 && Cx.splice(t, 1);
	return Cx;
}
function Ex(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var Dx = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", Ox = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", kx = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function Ax(e, t = {}) {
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
		u || (o += n, Tx(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: Dx }), u = await t.createRenderPipelineAsync({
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
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = Ex(n.mode), f[7] = n.bpm;
						let s = Math.max(0, Cx.length - Sx);
						for (let e = 0; e < Sx; e++) {
							let t = 8 + e * 4, n = Cx[s + e];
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
		t(_.VERTEX_SHADER, Ox), t(_.FRAGMENT_SHADER, kx), _.linkProgram(a), _.useProgram(a);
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
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, Ex(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, Cx.length - Sx);
			for (let e = 0; e < Sx; e++) {
				let n = Cx[t + e];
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
X();
var jx = /*#__PURE__*/ Ab({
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
		let n = e, r = t, i = /* @__PURE__ */ P(null), a = null, o = !1;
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
		}), Ra(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await Ax(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Ha(() => {
			o = !0, a?.destroy(), a = null;
		}), (e, t) => (V(), H("canvas", {
			ref_key: "canvas",
			ref: i,
			class: "liquid-gpu-canvas",
			"aria-hidden": "true"
		}, null, 512));
	}
}, [["__scopeId", "data-v-d5d14c9f"]]);
String.raw;
var Mx = String.raw, Nx = (() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), Px = typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), Fx = typeof matchMedia < "u" ? matchMedia("(prefers-reduced-motion: reduce)") : null, Ix = "--_number-flow-d-opacity", Lx = "--_number-flow-d-width", Rx = "--_number-flow-dx", zx = "--_number-flow-d", Bx = (() => {
	try {
		return CSS.registerProperty({
			name: Ix,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: Rx,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: Lx,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: zx,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})(), Vx = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", Hx = `calc(${Vx} * 2)`, Ux = "var(--number-flow-mask-width, 0.5em)", Wx = `calc(${Ux} / var(--scale-x))`, Gx = "#000 0, transparent 71%", Kx = Mx`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${Lx}) / var(--width));transform:translateX(var(${Rx})) scaleX(var(--scale-x));margin:0 calc(-1 * ${Ux});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${Wx},#000 calc(100% - ${Wx}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${Hx},#000 calc(100% - ${Hx}),transparent 100% ),radial-gradient(at bottom right,${Gx}),radial-gradient(at bottom left,${Gx}),radial-gradient(at top left,${Gx}),radial-gradient(at top right,${Gx});-webkit-mask-size:100% calc(100% - ${Hx} * 2),calc(100% - ${Wx} * 2) 100%,${Wx} ${Hx},${Wx} ${Hx},${Wx} ${Hx},${Wx} ${Hx};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${Vx} ${Ux};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${Rx})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${zx})}.digit__num,.number .section::after{padding:${Vx} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${Ix}))}`, qx = typeof HTMLElement < "u" ? HTMLElement : class {};
Mx`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${Vx} 0}.symbol{white-space:pre}`;
var Jx = (e, t, n) => {
	let r = document.createElement(e), [i, a] = Array.isArray(t) ? [void 0, t] : [t, n];
	return i && Object.assign(r, i), a?.forEach((e) => r.appendChild(e)), r;
}, Yx = (e, t) => t === "left" ? e.offsetLeft : ((e.offsetParent instanceof HTMLElement ? e.offsetParent : null)?.offsetWidth ?? 0) - e.offsetWidth - e.offsetLeft, Xx = (e) => e.offsetWidth > 0 && e.offsetHeight > 0, Zx = (e, t) => {
	typeof HTMLElement < "u" && typeof customElements < "u" && !customElements.get(e) && customElements.define(e, t);
};
function Qx(e, t, { reverse: n = !1 } = {}) {
	let r = e.length;
	for (let i = n ? r - 1 : 0; n ? i >= 0 : i < r; n ? i-- : i++) t(e[i], i);
}
function $x(e, t, n, r) {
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
var eS = Px && Nx && Bx, tS = class extends qx {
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
			this._data = e, this.computedTrend = typeof this.trend == "function" ? this.trend(c.value, s) : this.trend, this.computedAnimated = eS && this._animated && (!this.respectMotionPreference || !((t = Fx) != null && t.matches)) && Xx(this) && this.ownerDocument.visibilityState === "visible", (n = this.plugins) == null || n.forEach((t) => t.onUpdate?.call(t, e, c, this)), this.batched || this.willUpdate(), this._pre.update(r), this._num.update({
				integer: i,
				fraction: a
			}), this._post.update(o), this.batched || this.didUpdate();
		} else {
			this._data = e, this.attachShadow({ mode: "open" });
			try {
				this._internals ??= this.attachInternals(), this._internals.role = "img";
			} catch {}
			let t = document.createElement("style");
			this.nonce && (t.nonce = this.nonce), t.textContent = Kx, this.shadowRoot.appendChild(t), this._pre = new aS(this, r, {
				justify: "right",
				part: "left"
			}), this.shadowRoot.appendChild(this._pre.el), this._num = new nS(this, i, a), this.shadowRoot.appendChild(this._num.el), this._post = new aS(this, o, {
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
		this._preUpdated = eS && this._animated && (!this.respectMotionPreference || !((e = Fx) != null && e.matches)) && this.ownerDocument.visibilityState === "visible", this._preUpdated && (this._pre.willUpdate(), this._num.willUpdate(), this._post.willUpdate());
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
tS.defaultProps = {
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
var nS = class {
	constructor(e, t, n, { className: r, ...i } = {}) {
		this.flow = e, this._integer = new iS(e, t, {
			justify: "right",
			part: "integer"
		}), this._fraction = new iS(e, n, {
			justify: "left",
			part: "fraction"
		}), this._inner = Jx("span", { className: "number__inner" }, [this._integer.el, this._fraction.el]), this.el = Jx("span", {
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
			[Rx]: [`${t}px`, "0px"],
			[Lx]: [r, 0]
		}, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, rS = class {
	constructor(e, t, { justify: n, className: r, ...i }, a) {
		this.flow = e, this.children = /* @__PURE__ */ new Map(), this.onCharRemove = (e) => () => {
			this.children.delete(e);
		}, this.justify = n;
		let o = t.map((e) => this.addChar(e).el);
		this.el = Jx("span", {
			...i,
			className: `section section--justify-${n} ${r ?? ""}`
		}, a ? a(o) : o);
	}
	addChar(e, { startDigitsAtZero: t = !1, ...n } = {}) {
		let r = e.type === "integer" || e.type === "fraction" ? new cS(this, e.type, t ? 0 : e.value, e.pos, {
			...n,
			onRemove: this.onCharRemove(e.key)
		}) : new lS(this, e.type, e.value, {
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
			e.el.style.top = `${e.el.offsetTop}px`, e.el.style[this.justify] = `${Yx(e.el, this.justify)}px`;
		}), e.forEach((e) => {
			e.el.setAttribute("inert", ""), e.present = !1;
		});
	}
	addNewAndUpdateExisting(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = this.justify === "left", i = r ? "prepend" : "append";
		if (Qx(e, (e) => {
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
}, iS = class extends rS {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n), this.unpop(n);
		}), this.addNewAndUpdateExisting(e), t.forEach((e) => {
			e instanceof cS && e.update(0);
		}), this.pop(t);
	}
}, aS = class extends rS {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n);
		}), this.pop(t), this.addNewAndUpdateExisting(e);
	}
}, oS = class {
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
			this.el.style.setProperty("--_number-flow-d-opacity", e ? "0" : "-.999"), this.el.animate({ [Ix]: e ? [-.9999, 0] : [.999, 0] }, {
				...this.flow.opacityTiming,
				composite: "accumulate"
			}), e ? this.flow.removeEventListener("animationsfinish", this._remove) : this.flow.addEventListener("animationsfinish", this._remove, { once: !0 });
		}
	}
}, sS = class extends oS {
	constructor(e, t, n, r) {
		super(e.flow, n, r), this.section = e, this.value = t, this.el = n;
	}
}, cS = class extends sS {
	constructor(e, t, n, r, i) {
		let a = (e.flow.digits?.[r]?.max ?? 9) + 1, o = Array.from({ length: a }).map((e, t) => {
			let r = Jx("span", { className: "digit__num" }, [document.createTextNode(String(t))]);
			return t !== n && r.setAttribute("inert", ""), r.style.setProperty("--n", String(t)), r;
		}), s = Jx("span", {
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
}, lS = class extends sS {
	constructor(e, t, n, r) {
		let i = Jx("span", {
			className: "symbol__value",
			textContent: n
		});
		super(e, n, Jx("span", {
			part: `symbol ${t}`,
			className: "symbol"
		}, [i]), r), this.type = t, this._children = /* @__PURE__ */ new Map(), this._onChildRemove = (e) => () => {
			this._children.delete(e);
		}, this._children.set(n, new oS(this.flow, i, { onRemove: this._onChildRemove(n) }));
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
				let t = Jx("span", {
					className: "symbol__value",
					textContent: e
				});
				this.el.appendChild(t), this._children.set(e, new oS(this.flow, t, {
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
X();
var uS = String.raw;
(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)");
var dS = "--_number-flow-d-opacity", fS = "--_number-flow-d-width", pS = "--_number-flow-dx", mS = "--_number-flow-d";
(() => {
	try {
		return CSS.registerProperty({
			name: dS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: pS,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: fS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: mS,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})();
var hS = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", gS = `calc(${hS} * 2)`, _S = "var(--number-flow-mask-width, 0.5em)", vS = `calc(${_S} / var(--scale-x))`, yS = "#000 0, transparent 71%", bS = uS`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${fS}) / var(--width));transform:translateX(var(${pS})) scaleX(var(--scale-x));margin:0 calc(-1 * ${_S});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${vS},#000 calc(100% - ${vS}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${gS},#000 calc(100% - ${gS}),transparent 100% ),radial-gradient(at bottom right,${yS}),radial-gradient(at bottom left,${yS}),radial-gradient(at top left,${yS}),radial-gradient(at top right,${yS});-webkit-mask-size:100% calc(100% - ${gS} * 2),calc(100% - ${vS} * 2) 100%,${vS} ${gS},${vS} ${gS},${vS} ${gS},${vS} ${gS};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${hS} ${_S};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${pS})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${mS})}.digit__num,.number .section::after{padding:${hS} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${dS}))}`, xS = uS`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${hS} 0}.symbol{white-space:pre}`, SS = (e = "") => uS`:where(number-flow${e}){line-height:1}number-flow${e} > span{font-kerning:none;display:inline-block;padding:${gS} 0}`, CS = (e) => [
	xS,
	SS(e),
	bS
], wS = Symbol(), TS = [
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
], ES = /* @__PURE__ */ gr({
	inheritAttrs: !1,
	__name: "index",
	props: {
		transformTiming: { default: () => tS.defaultProps.transformTiming },
		spinTiming: { default: () => tS.defaultProps.spinTiming },
		opacityTiming: { default: () => tS.defaultProps.opacityTiming },
		animated: {
			type: Boolean,
			default: () => tS.defaultProps.animated
		},
		respectMotionPreference: {
			type: Boolean,
			default: () => tS.defaultProps.respectMotionPreference
		},
		trend: {
			type: [Number, Function],
			default: () => tS.defaultProps.trend
		},
		plugins: { default: () => tS.defaultProps.plugins },
		digits: { default: () => tS.defaultProps.digits },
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
		let r = /* @__PURE__ */ P();
		t({ el: r });
		let i = n, a = Y(() => new Intl.NumberFormat(e.locales, e.format)), o = Y(() => $x(e.value, a.value, e.prefix, e.suffix)), s = Xn(wS, void 0);
		return s?.(r, o), (e, t) => (V(), H("number-flow-vue", Vi({
			ref_key: "el",
			ref: r
		}, e.$attrs, {
			batched: !!F(s),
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
			innerHTML: F(void 0),
			"data-allow-mismatch": "",
			onAnimationsstart: t[0] ||= (e) => i("animationsstart"),
			onAnimationsfinish: t[1] ||= (e) => i("animationsfinish"),
			data: o.value
		}), null, 16, TS));
	}
});
CS("-vue"), Zx("number-flow-vue", tS), X(), Du();
var DS = { class: "palette-search" }, OS = {
	key: 0,
	role: "status"
}, kS = /*#__PURE__*/ Ab({
	__name: "PagePalette",
	props: {
		groups: Array,
		href: Function
	},
	setup(e) {
		let t = e, n = /* @__PURE__ */ P(!1), r = /* @__PURE__ */ P("");
		R(n, () => {
			r.value = "";
		});
		let i = Y(() => t.groups.flatMap(([e, t]) => t.filter(([t, n]) => (n + " " + e + " " + t).includes(r.value.trim().toLowerCase())).map(([t, n, r]) => ({
			key: t,
			title: n,
			icon: r,
			group: e
		}))));
		bu(["k", "K"], (e) => {
			!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.isComposing || e.defaultPrevented || document.querySelector("dialog[open]") || (e.preventDefault(), e.repeat || (n.value = !n.value));
		});
		function a(e) {
			n.value = !1, location.assign(t.href(e));
		}
		return (e, t) => (V(), U(F(lp), {
			open: n.value,
			"onUpdate:open": t[1] ||= (e) => n.value = e
		}, {
			default: I(() => [J(F(vm), {
				class: "plain",
				"aria-label": "搜索页面",
				title: "搜索页面 (Ctrl / ⌘ K)"
			}, {
				default: I(() => [J(F(Nl), { size: 19 })]),
				_: 1
			}), J(F(gm), null, {
				default: I(() => [J(F(mm), { class: "palette-overlay" }), J(F(fm), {
					class: "palette",
					"aria-describedby": void 0
				}, {
					default: I(() => [J(F(_m), { class: "palette-title" }, {
						default: I(() => [...t[2] ||= [G("快速跳转", -1)]]),
						_: 1
					}), J(F(th), { "onUpdate:modelValue": a }, {
						default: I(() => [
							W("div", DS, [
								J(F(Nl), { size: 19 }),
								J(F(rh), {
									modelValue: r.value,
									"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
									"auto-focus": "",
									"aria-label": "页面名称",
									placeholder: "搜索页面或分组…"
								}, null, 8, ["modelValue"]),
								J(F(up), {
									class: "plain",
									"aria-label": "关闭搜索"
								}, {
									default: I(() => [J(F(ql), { size: 18 })]),
									_: 1
								})
							]),
							J(F(nh), {
								class: "palette-list",
								"aria-label": "可访问页面"
							}, {
								default: I(() => [(V(!0), H(q, null, z(i.value, (e) => (V(), U(F(sh), {
									key: e.key,
									value: e.key,
									class: "palette-item"
								}, {
									default: I(() => [
										(V(), U(jr(e.icon), { size: 17 })),
										G(" " + N(e.title), 1),
										W("small", null, N(e.group), 1)
									]),
									_: 2
								}, 1032, ["value"]))), 128))]),
								_: 1
							}),
							i.value.length ? K("", !0) : (V(), H("p", OS, "没有匹配的页面"))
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
}, [["__scopeId", "data-v-fba8105d"]]);
// src/motion.js
function AS() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function jS(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function MS(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || AS()) return;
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
function NS(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, AS()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (AS()) return;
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
var PS = /[\u0000-\u001f\u007f]/;
function FS(e) {
	if (typeof e != "string" || PS.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function IS(e) {
	if (typeof e != "string" || PS.test(e)) return "";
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
function LS(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function RS(e, t) {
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
function zS(e, t, n, r) {
	let { nodes: i, box: a } = RS(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(LS(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${fb(eb(e.from) + " · " + e.predicate + " → " + eb(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(LS(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${fb(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${fb(e.name)}">
    <title>${fb(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${fb(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || AS()) {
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
					let e = jS(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = jS(r, 180, 520) * Math.exp(-t.age * .7);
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
		AS() || (wx(n, r, .92), y.push({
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
	db("#zoomIn").onclick = () => T(.8), db("#zoomOut").onclick = () => T(1.25), db("#fitMap").onclick = () => zS(e, t, n, r), e.onkeydown = (e) => {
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
function BS(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(fb);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + fb(eb(e.from)) + " → " + fb(e.predicate) + " → " + fb(eb(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + fb(eb(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? mb(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${fb(e)}">${fb(e.slice(0, 8))}…${fb(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function VS(e) {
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
function HS(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + fb(r.join("。")) + "</p>" : "";
}
function US(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${fb(t.trace.retrieval_ms ?? "—")}</td><td>${fb(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${mb("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
X();
var WS = ["viewBox"], GS = ["d", "stroke"], KS = ["x", "y"], qS = ["transform"], JS = ["d"], YS = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, XS = ["d"], ZS = ["points"], QS = ["d"], $S = ["x", "height"], eC = {
	key: 2,
	"pointer-events": "none"
}, tC = ["d"], nC = ["cx", "cy"], rC = ["transform"], iC = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, aC = /*#__PURE__*/ Ab({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, a = t.mini ? 0 : 54, s = r - a - 10, c = t.mini ? 360 : 1e3, l = Y(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, c).map(Math.abs))))), u = Y(() => t.mini ? 23 / l.value : 42 / Math.ceil(l.value)), d = Y(() => t.indices.map((e) => ({
			name: t.wave.leads[e],
			points: t.wave.values[e].slice(0, c).map((e, t) => (a + s * t / c).toFixed(2) + "," + (-e * u.value).toFixed(2)).join(" ")
		}))), f = /* @__PURE__ */ P();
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
		return (t, c) => (V(), H("svg", {
			class: o(["signal", { mini: e.mini }]),
			viewBox: [
				0,
				0,
				F(r),
				F(n) * e.indices.length + (e.mini ? 0 : 26)
			].join(" "),
			role: "img",
			"aria-label": "按时间绘制的心电导联波形",
			onPointermove: p,
			onPointerleave: c[0] ||= (e) => f.value = null
		}, [
			e.mini ? K("", !0) : (V(), H(q, { key: 0 }, [(V(), H(q, null, z(51, (t, r) => W("path", {
				key: r,
				d: "M" + (F(a) + s * r / 50) + " 1v" + F(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, GS)), 64)), (V(), H(q, null, z(11, (t, r) => W("text", {
				key: "tick" + r,
				x: F(a) + r * s / 10,
				y: F(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, N(r) + "s ", 9, KS)), 64))], 64)),
			(V(!0), H(q, null, z(d.value, (t, r) => (V(), H("g", {
				key: t.name,
				transform: "translate(0," + F(n) * (r + .5) + ")"
			}, [e.mini ? K("", !0) : (V(), H(q, { key: 0 }, [
				W("path", {
					d: "M" + F(a) + " 0h" + s,
					stroke: "var(--line)"
				}, null, 8, JS),
				W("text", YS, N(t.name), 1),
				c[1] ||= W("text", {
					x: "4",
					y: "10",
					"font-size": "11",
					fill: "var(--muted)"
				}, "1 mV", -1),
				W("path", {
					d: "M38 2h5v-" + u.value + "h-5",
					stroke: "currentColor",
					fill: "none"
				}, null, 8, XS)
			], 64)), W("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, ZS)], 8, qS))), 128)),
			!f.value && (e.playing || e.mini) ? (V(), H("g", {
				key: 1,
				class: "sweep",
				style: i({ "--distance": s + "px" })
			}, [W("path", {
				d: "M" + F(a) + " 0v" + F(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, QS), W("rect", {
				x: F(a) - 15,
				width: "15",
				height: F(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, $S)], 4)) : K("", !0),
			f.value ? (V(), H("g", eC, [
				W("path", {
					d: "M" + f.value.x + " 0v" + F(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, tC),
				W("circle", {
					cx: f.value.x,
					cy: (f.value.index + .5) * F(n) - f.value.v * u.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, nC),
				W("g", { transform: "translate(" + Math.min(f.value.x + 5, 622) + "," + (f.value.index * F(n) + 3) + ")" }, [c[2] ||= W("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), W("text", iC, N(f.value.lead) + "　" + N(f.value.t) + " s　" + N(f.value.v.toFixed(3)) + " mV ", 1)], 8, rC)
			])) : K("", !0)
		], 42, WS));
	}
}, [["__scopeId", "data-v-bb1e1932"]]);
// src/Heart.vue
X();
var oC = {
	class: "art",
	"aria-hidden": "true"
}, sC = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, cC = { transform: "translate(43 0)" }, lC = { class: "heart" }, uC = { "clip-path": "url(#vent)" }, dC = ["d"], fC = {
	fill: "none",
	"stroke-linecap": "round"
}, pC = ["d", "stroke-width"], mC = ["d", "stroke-width"], hC = /*#__PURE__*/ Ab({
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
		return (e, n) => (V(), H("div", oC, [(V(), H("svg", sC, [n[5] ||= Li("<defs data-v-1df0be43><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-1df0be43><stop stop-color=\"#f3f7ff\" data-v-1df0be43></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-1df0be43></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-1df0be43></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-1df0be43><stop stop-color=\"#514bcc\" data-v-1df0be43></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-1df0be43></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-1df0be43></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-1df0be43><stop stop-color=\"#f7fcff\" data-v-1df0be43></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-1df0be43></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-1df0be43></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-1df0be43><stop stop-color=\"#e5faff\" data-v-1df0be43></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-1df0be43></stop></radialGradient><linearGradient id=\"signal\" data-v-1df0be43><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-1df0be43></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-1df0be43></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-1df0be43></path><clipPath id=\"vent\" data-v-1df0be43><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-1df0be43></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-1df0be43><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-1df0be43></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-1df0be43></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-1df0be43></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-1df0be43><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-1df0be43></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-1df0be43></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-1df0be43></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-1df0be43><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-1df0be43></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-1df0be43></use></g>", 4), W("g", cC, [W("g", lC, [
			n[4] ||= Li("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-1df0be43></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-1df0be43></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-1df0be43></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-1df0be43></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-1df0be43></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-1df0be43></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-1df0be43></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-1df0be43></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-1df0be43></path>", 9),
			W("g", uC, [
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
				(V(), H(q, null, z(30, (e) => W("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, dC)), 64))
			]),
			W("g", fC, [
				(V(), H(q, null, z(t, (e, t) => W("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, pC)), 64)),
				(V(), H(q, null, z(t, (e, t) => W("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, mC)), 64)),
				n[3] ||= W("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-1df0be43"]]);
X(), Du();
var gC = { class: "ask-page" }, _C = { class: "hero" }, vC = { class: "hero-content" }, yC = {
	key: 0,
	class: "drop-hint",
	role: "status"
}, bC = ["placeholder"], xC = {
	key: 1,
	class: "attachments",
	"aria-label": "已选附件"
}, SC = ["src", "alt"], CC = {
	key: 1,
	class: "attachment-icon"
}, wC = { class: "attachment-copy" }, TC = ["title"], EC = ["title"], DC = ["title"], OC = [
	"aria-label",
	"disabled",
	"onClick"
], kC = {
	key: 2,
	class: "attachment-consent",
	"aria-label": "附件处理与外部授权"
}, AC = { class: "consent-head" }, jC = { class: "consent-status" }, MC = { class: "consent-actions" }, NC = ["aria-expanded"], PC = ["disabled"], FC = ["disabled"], IC = {
	key: 0,
	class: "consent-scope",
	id: "attachment-consent-scope"
}, LC = { class: "consent-options" }, RC = { class: "consent-item-head" }, zC = ["checked", "disabled"], BC = { key: 0 }, VC = { class: "consent-meta" }, HC = { class: "consent-item-head" }, UC = ["checked", "disabled"], WC = { key: 0 }, GC = { class: "consent-meta" }, KC = {
	key: 3,
	class: "attachment-error",
	role: "alert"
}, qC = { class: "toolbar" }, JC = ["disabled", "aria-label"], YC = { class: "tool-select" }, XC = ["disabled"], ZC = ["value"], QC = { class: "tool-select context" }, $C = ["disabled"], ew = ["value"], tw = { id: "options" }, nw = { "aria-label": "问答设置" }, rw = { class: "settings" }, iw = ["value"], aw = ["disabled"], ow = { key: 0 }, sw = ["disabled"], cw = ["disabled"], lw = {
	key: 0,
	id: "catalog-warning",
	class: "muted",
	role: "status"
}, uw = { class: "attachment-limits-bar" }, dw = {
	key: 1,
	class: "provider-hint"
}, fw = {
	key: 2,
	class: "save-choice"
}, pw = ["disabled"], mw = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, hw = { class: "follow-top" }, gw = ["href", "title"], _w = ["disabled"], vw = { class: "follow-options" }, yw = [
	"disabled",
	"aria-pressed",
	"onClick"
], bw = { class: "ask-grid" }, xw = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, Sw = {
	key: 0,
	class: "asked"
}, Cw = { class: "question-title" }, ww = {
	key: 0,
	class: "topic"
}, Tw = ["href"], Ew = {
	key: 0,
	class: "asked-attachments"
}, Dw = ["href", "title"], Ow = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, kw = { class: "spread" }, Aw = { class: "row" }, jw = {
	key: 0,
	class: "answer"
}, Mw = {
	key: 1,
	class: "answer"
}, Nw = {
	key: 2,
	class: "panel"
}, Pw = {
	key: 0,
	class: "muted"
}, Fw = {
	key: 3,
	class: "panel"
}, Iw = ["innerHTML"], Lw = { class: "spread" }, Rw = { class: "row" }, zw = { class: "tile" }, Bw = ["onClick"], Vw = {
	key: 0,
	class: "observation"
}, Hw = { class: "answer" }, Uw = ["data-ref"], Ww = {
	key: 1,
	class: "observation"
}, Gw = { class: "answer" }, Kw = {
	key: 2,
	class: "muted"
}, qw = {
	key: 3,
	class: "muted"
}, Jw = {
	key: 4,
	class: "muted"
}, Yw = {
	key: 5,
	class: "muted"
}, Xw = { key: 0 }, Zw = {
	key: 1,
	class: "route-summary"
}, Qw = {
	key: 2,
	class: "answer"
}, $w = {
	key: 3,
	class: "muted"
}, eT = {
	key: 4,
	class: "row sources"
}, tT = ["href"], nT = ["data-ref"], rT = {
	key: 6,
	class: "read-links row"
}, iT = ["href"], aT = ["href"], oT = { class: "line trace" }, sT = ["innerHTML"], cT = {
	key: 0,
	class: "muted"
}, lT = { class: "muted" }, uT = ["innerHTML"], dT = ["href"], fT = ["href"], pT = ["data-ref"], mT = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, hT = { class: "spread" }, gT = { class: "muted" }, _T = {
	key: 0,
	class: "attachment-gallery"
}, vT = ["href", "title"], yT = ["src", "alt"], bT = {
	key: 1,
	class: "attachment-texts"
}, xT = { class: "spread" }, ST = ["href", "title"], CT = { class: "muted" }, wT = {
	key: 2,
	class: "attachment-files"
}, TT = ["href", "title"], ET = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, DT = { class: "panel quick" }, OT = { class: "row" }, kT = ["href"], AT = { class: "stack aside-ask" }, jT = { class: "panel ideas" }, MT = { class: "spread" }, NT = [
	"disabled",
	"data-ask",
	"onClick"
], PT = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, FT = { class: "spread" }, IT = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", LT = /*#__PURE__*/ Ab({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = qy(), r = n.channel(), i = n.channel(), a = !1, s = [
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
		}, u = /* @__PURE__ */ wt(l), d = 0, f = Y(() => Number(u.value?.max_files_per_question) || 5), p = Y(() => Number(u.value?.max_bytes) || 52428800), m = Y(() => {
			let e = u.value, t = ib.value ? "user" : "guest";
			return e?.effective?.role === t ? e.effective : null;
		}), h = Y(() => {
			let e = u.value || l;
			return m.value?.ttl_seconds ? Number(m.value.ttl_seconds) : ib.value ? Number(e.ttl_seconds) || 86400 : Number(e.guest_ttl_seconds) || 7200;
		}), g = Y(() => {
			let e = u.value || l;
			return m.value?.max_account_files ? Number(m.value.max_account_files) : ib.value ? Number(e.max_user_files) || 40 : Number(e.max_guest_files) || 20;
		}), _ = Y(() => {
			let e = u.value || l;
			return m.value?.max_account_bytes ? Number(m.value.max_account_bytes) : ib.value ? Number(e.max_user_bytes) || 209715200 : Number(e.max_guest_bytes) || 104857600;
		}), v = Y(() => {
			let e = u.value || l;
			return m.value?.upload_per_minute ? Number(m.value.upload_per_minute) : ib.value ? Number(e.upload_per_minute_user) || 30 : Number(e.upload_per_minute_guest) || 15;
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
		}, x = /* @__PURE__ */ wt(null), S = Y(() => M.value?.conversation?.needs_choice);
		function C(e) {
			let t = e.target.value;
			x.value && t && !x.value.topics.some((e) => e.id === t) && (T(), O.value = t);
		}
		function w(e) {
			O.value = e, S.value && (M.value = null, j.value = "");
			let t = document.getElementById("question");
			t?.focus({ preventScroll: !0 }), t?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
		function T() {
			x.value = null, O.value = "", S.value && (M.value = null, j.value = "");
		}
		let E = /* @__PURE__ */ P(!0), D = /* @__PURE__ */ P(""), ee = /* @__PURE__ */ P("auto"), O = /* @__PURE__ */ P($y.value.has(t.route.id) ? t.route.id : ""), k = /* @__PURE__ */ P({
			generator: Jy.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Jy.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), A = /* @__PURE__ */ P(!1), j = /* @__PURE__ */ P(""), M = /* @__PURE__ */ wt(null), te = /* @__PURE__ */ P(""), ne = /* @__PURE__ */ wt(), re = /* @__PURE__ */ P(!0), ie = /* @__PURE__ */ P(!1), ae = /* @__PURE__ */ P(0), oe = Y(() => ee.value === "auto" || ee.value === "hybrid"), se = /* @__PURE__ */ P({
			material: "",
			answer: ""
		}), ce = /* @__PURE__ */ P("");
		function le(e) {
			e.type === "stage" && (ce.value = {
				retrieval: "正在选路并检索已发布资料",
				material: "Lingshu 正在读取已授权附件",
				answer: "Lingshu 正在生成并核对引用"
			}[e.stage] || ce.value), e.type === "progress" && (ce.value = e.section === "material" ? e.status === "validating" ? "正在校验附件教学内容" : "正在缓冲附件解读输出（通过校验前不展示正文）" : e.status === "validating" ? "正在校验回答出处与内容" : "正在缓冲回答输出（通过校验前不展示正文）"), e.type === "delta" && (se.value[e.section] += e.text), e.type === "reset" && (se.value[e.section] = "", e.notice && (ce.value = e.notice));
		}
		function ue() {
			A.value && (r.cancel(), A.value = !1, ce.value = "", te.value = "已停止生成，输入内容已保留。");
		}
		function de() {
			return tt(j.value, re.value, a);
		}
		let fe = /* @__PURE__ */ P([]), pe = /* @__PURE__ */ P([]), me = /* @__PURE__ */ P(), he = /* @__PURE__ */ P(""), ge = /* @__PURE__ */ P("local"), _e = /* @__PURE__ */ P({
			embedding: !1,
			multimodal: !1
		}), ve = /* @__PURE__ */ P(!1), ye = Y(() => {
			let e = Jy.value?.attachment_processing?.purposes || {};
			return {
				embedding: {
					label: e.embedding?.label || "附件向量化（语义检索排序）",
					enabled: !!(e.embedding?.enabled ?? Jy.value?.models?.wemm),
					target_service: e.embedding?.target_service || "Moark (api.moark.com)",
					model: e.embedding?.model || "WeMM-Embedding-9B",
					purpose: e.embedding?.purpose || "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
					data_scope: e.embedding?.data_scope || "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。"
				},
				multimodal: {
					label: e.multimodal?.label || "附件多模态教学解读",
					enabled: !!(e.multimodal?.enabled ?? Jy.value?.models?.lingshu),
					target_service: e.multimodal?.target_service || "Moark (api.moark.com)",
					model: e.multimodal?.model || "Lingshu-32B",
					purpose: e.multimodal?.purpose || "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
					data_scope: e.multimodal?.data_scope || "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。"
				}
			};
		}), be = Y(() => oe.value && ye.value.embedding.enabled), xe = Y(() => oe.value && k.value.generator === "lingshu" && ye.value.multimodal.enabled), Se = Y(() => {
			if (ge.value === "cancelled" || ge.value === "revoked") return "已取消/撤销云端授权 · 保持本地处理";
			let e = [];
			return ge.value === "granted" && _e.value.embedding && be.value && e.push("向量化"), ge.value === "granted" && _e.value.multimodal && xe.value && e.push("多模态解读"), e.length ? `已授权本次云端处理：${e.join(" + ")}` : "当前为本地附件处理（不发送至云端）";
		});
		function Ce(e = "local") {
			ge.value = e, _e.value = {
				embedding: !1,
				multimodal: !1
			};
		}
		function we(e, t) {
			let n = {
				..._e.value,
				[e]: !!t
			};
			_e.value = n, n.embedding || n.multimodal ? (ge.value = "granted", ve.value = !0) : ge.value = "local";
		}
		function Te() {
			Ce("local"), ve.value = !1, tb("已设为本地附件处理，不会发送附件至云端");
		}
		async function Ee() {
			ue();
			let e = fe.value.filter((e) => e.id);
			Ce("cancelled");
			for (let t of e) try {
				let e = await Q("/api/attachments/" + t.id + "/revoke", {});
				fe.value = fe.value.map((n) => n.id === t.id ? {
					...n,
					...e
				} : n);
			} catch {}
			tb("已取消并撤销附件外部处理授权，停止新请求");
		}
		R(oe, (e) => {
			!e && ge.value === "granted" && Ce("local");
		}), R(() => k.value.generator, (e) => {
			e !== "lingshu" && _e.value.multimodal && we("multimodal", !1);
		});
		let De = Y(() => fe.value.some((e) => e.uploading)), Oe = /* @__PURE__ */ P(null), { isOverDropZone: ke } = Su(Oe, {
			multiple: !0,
			checkValidity: (e) => Array.from(e).some((e) => e.kind === "file"),
			onDrop: (e) => {
				e?.length && Ze(e);
			}
		}), Ae = Y(() => ae.value ? [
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
		function je(e) {
			let t = e && typeof e == "object" ? e : {};
			return {
				...t,
				entities: Array.isArray(t.entities) ? t.entities : [],
				paths: Array.isArray(t.paths) ? t.paths : [],
				attempts: Array.isArray(t.attempts) ? t.attempts : []
			};
		}
		function Me(e) {
			return (Array.isArray(e) ? e : []).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				citations: Array.isArray(e.citations) ? e.citations : []
			}));
		}
		function Ne(e) {
			return Array.isArray(e) ? e.filter((e) => e && typeof e == "object") : [];
		}
		function Pe(e) {
			let t = e && typeof e == "object" ? e : {}, n = (Array.isArray(t.subanswers) && t.subanswers.length ? t.subanswers : [t]).filter((e) => e && typeof e == "object").map((e) => ({
				...e,
				claims: Me(e.claims),
				citations: Ne(e.citations),
				trace: je(e.trace)
			}));
			return {
				...t,
				claims: Me(t.claims),
				citations: Ne(t.citations),
				trace: je(t.trace),
				parts: n
			};
		}
		let Fe = Y(() => {
			let e = M.value;
			return !e || e.conversation?.needs_choice ? [] : (ie.value ? [
				[e.rag, "RAG 文档检索"],
				[e.sag, "SAG 图谱检索"],
				[e.hybrid, "RAG + 图谱 + SAG2"]
			] : [[e, "回答与依据"]]).filter(([e]) => e && typeof e == "object").map(([e, t]) => {
				let n = Pe(e);
				return {
					a: n,
					title: t,
					parts: n.parts,
					keywords: [...new Set(n.parts.flatMap((e) => e.trace.entities || []))].slice(0, 3)
				};
			});
		}), Ie = Y(() => {
			let e = M.value;
			if (!e || e.conversation?.needs_choice) return [];
			let t = ie.value ? [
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
		}), Le = Y(() => Ie.value.filter((e) => e.kind === "image")), Re = Y(() => Ie.value.filter((e) => e.kind === "text")), ze = Y(() => Ie.value.filter((e) => e.kind === "file"));
		function Be(e, t) {
			return [...new Set(e.claims.flatMap((e) => e.citations))].filter((e) => typeof e == "string").map((e) => {
				let n = t.citations.findIndex((t) => t.id === e);
				return {
					...n >= 0 ? t.citations[n] : { id: e },
					n: n + 1
				};
			});
		}
		function Ve(e) {
			return "#network/" + e.entities[0] + "/" + e.paths.map(LS).join(",");
		}
		function He(e) {
			let t = e.lastIndexOf(".");
			return t >= 0 ? e.slice(t + 1).toLowerCase() : "";
		}
		function Ue(e) {
			let t = e.name || "附件";
			if (y.has(He(t))) return t;
			let n = b[e.type];
			return n ? `${t}.${n}` : null;
		}
		function We(e) {
			if (!Number.isFinite(e)) return "";
			if (e < 1024) return e + " B";
			if (e < 1048576) return Math.max(1, Math.round(e / 1024)) + " KB";
			let t = e / 1024 / 1024;
			return (Number.isInteger(t) ? String(t) : t.toFixed(1)) + " MB";
		}
		function Ge(e) {
			let t = Math.max(1, Math.round(Number(e) || 0));
			if (t < 60) return `${t} 秒`;
			if (t < 3600) return `${Math.round(t / 60)} 分钟`;
			let n = t / 3600;
			return `${Number.isInteger(n) ? n : n.toFixed(1)} 小时`;
		}
		function Ke(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			if (t * 1e3 <= Date.now()) return "已过期";
			let n = /* @__PURE__ */ new Date(t * 1e3), r = (e) => String(e).padStart(2, "0"), i = /* @__PURE__ */ new Date();
			return n.getFullYear() === i.getFullYear() && n.getMonth() === i.getMonth() && n.getDate() === i.getDate() ? `${r(n.getHours())}:${r(n.getMinutes())} 到期` : `${r(n.getMonth() + 1)}-${r(n.getDate())} ${r(n.getHours())}:${r(n.getMinutes())} 到期`;
		}
		function qe(e) {
			let t = Number(e);
			if (!Number.isFinite(t) || t <= 0) return "";
			let n = (/* @__PURE__ */ new Date(t * 1e3)).toLocaleString("zh-CN", { hour12: !1 });
			return t * 1e3 <= Date.now() ? "已过期（原到期时间：" + n + "）" : "预计到期时间：" + n;
		}
		function Je(e) {
			if (e.uploading) return "上传中…";
			let t = [], n = We(e.size);
			n && t.push(n);
			let r = Ke(e.expires_at);
			return r && t.push(r), t.join(" · ");
		}
		async function Ye() {
			let e = ++d;
			try {
				let t = await Q("/api/attachments/limits");
				if (e !== d) return;
				u.value = {
					...l,
					...t
				};
			} catch {}
		}
		R(() => ib.value?.username || "", () => {
			Ye();
		});
		function Xe() {
			me.value?.click();
		}
		async function Ze(e) {
			if (A.value || De.value) return tb("请等待当前操作完成后再添加附件");
			let t = [...e || []];
			if (t.length) {
				he.value = "";
				for (let e of t) {
					let t = e.name || "附件";
					if (fe.value.length >= f.value) {
						he.value = `最多添加 ${f.value} 个附件，请移除已有附件后再试。`;
						break;
					}
					if (e.size > p.value) {
						he.value = `单个附件不能超过 ${We(p.value)}：${t}，请压缩或拆分后重新上传。`;
						continue;
					}
					if (e.size === 0) {
						he.value = `附件内容为空：${t}，请选择非空文件。`;
						continue;
					}
					let n = Ue(e);
					if (!n) {
						he.value = `暂不支持该文件类型：${t}。可上传 PNG、JPG、WEBP、GIF、PDF、DOCX、TXT、MD、CSV 或 JSON。`;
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
						].includes(He(n)) ? "image" : "document",
						uploading: !0
					};
					fe.value = [...fe.value, r];
					try {
						let t = new FormData();
						t.append("file", e, n);
						let i = await Q("/api/attachments", t);
						fe.value = fe.value.map((e) => e.key === r.key ? {
							...i,
							key: r.key,
							uploading: !1
						} : e), Ce("local");
					} catch (e) {
						fe.value = fe.value.filter((e) => e.key !== r.key);
						let n = e.retryable ? e.retryAfterMs ? `（可重试，建议约 ${Math.ceil(e.retryAfterMs / 1e3)} 秒后重试）` : "（可稍后重试）" : "";
						he.value = `${t}：${e.message}${n}`;
					}
				}
			}
		}
		async function Qe(e) {
			let t = [...e.target.files || []];
			e.target.value = "", await Ze(t);
		}
		function $e(e) {
			let t = [...e.clipboardData?.files || []];
			t.length && (e.preventDefault(), Ze(t));
		}
		async function et(e) {
			if (!(A.value || e.uploading) && (he.value = "", fe.value = fe.value.filter((t) => t.key !== e.key), Ce("local"), fe.value.length || (ve.value = !1), e.id)) try {
				await Q("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function tt(e, t = !1, n = !1) {
			if (A.value) return;
			if (De.value) return tb("附件仍在上传，请稍候");
			if (!e.trim()) return tb("请先输入问题");
			n || wx(window.innerWidth * .5, window.innerHeight * .36, .72);
			let i = fe.value.map((e) => ({
				id: e.id,
				name: e.name,
				kind: e.kind,
				url: e.url,
				size: e.size,
				expires_at: e.expires_at
			}));
			te.value = "", M.value = null, A.value = !0, j.value = e.trim(), pe.value = i, re.value = t, a = n;
			let o = ee.value;
			ie.value = o.startsWith("compare");
			let s = !n && !ie.value && oe.value && k.value.generator === "lingshu", c = !n && i.length > 0 && ge.value === "granted" && _e.value.embedding && be.value, l = !n && i.length > 0 && ge.value === "granted" && _e.value.multimodal && xe.value, u = i.length ? {
				status: ge.value === "cancelled" || ge.value === "revoked" ? ge.value : c || l ? "granted" : "local",
				embedding: c,
				multimodal: l,
				attachment_ids: i.map((e) => e.id)
			} : null;
			se.value = {
				material: "",
				answer: ""
			}, ce.value = "正在检索已发布资料";
			let d = r.start(), f = (e) => {
				d.current() && le(e);
			}, p = Fv();
			try {
				let e = await Q("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: j.value,
					reply_to: x.value?.id && (!O.value || x.value.topics.some((e) => e.id === O.value)) ? x.value.id : null,
					save_history: !n && E.value && ib.value?.role === "user",
					mode: ie.value || ["trained", "local"].includes(o) ? "auto" : o,
					decision: n ? "local" : o === "trained" ? "trained" : o === "auto" ? "jev" : "local",
					context_entity: O.value || null,
					attachments: i.map((e) => e.id),
					...u ? { attachment_consent: u } : {},
					...k.value,
					semantic: !n && oe.value,
					rerank: !n && oe.value && k.value.rerank,
					generator: n || !oe.value && k.value.generator === "lingshu" ? "extract" : k.value.generator
				}, void 0, s ? {
					signal: d.signal,
					receive: f
				} : { signal: d.signal }, p);
				if (!d.current()) return;
				M.value = e;
				let r = e.conversation;
				if (r?.needs_choice) {
					x.value = {
						...x.value,
						topics: r.topics
					}, D.value.trim() || (D.value = j.value);
					return;
				}
				(r || x.value) && (O.value = ""), x.value = r?.topics?.length ? {
					...r,
					question: j.value
				} : null, !t && D.value.trim() === j.value && (D.value = ""), fe.value = [], he.value = "", Ce("local"), ve.value = !1;
			} catch (e) {
				if (!d.current()) return;
				te.value = e.name === "AbortError" ? "已停止生成，输入内容已保留。" : e.message;
			} finally {
				d.current() && Iv(), d.current() && (A.value = !1), d.end();
			}
		}
		function nt(e) {
			T(), tt(s[e]);
		}
		function rt(e) {
			e.key === "Enter" && !e.shiftKey && !e.isComposing && (e.preventDefault(), e.target.form.requestSubmit());
		}
		async function it(e) {
			try {
				await navigator.clipboard.writeText(e), tb("已复制回答");
			} catch {
				tb("无法使用剪贴板，请选中文字复制");
			}
		}
		async function at() {
			let e = i.start();
			try {
				let t = await Wy(() => Q("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
					attempts: 2,
					signal: e.signal,
					base: 250,
					max: 800
				});
				e.current() && (ne.value = t.wave);
			} catch {} finally {
				e.end();
			}
		}
		function ot() {
			kb({ force: !0 }).catch(() => {});
		}
		return Ha(() => n.dispose()), Ra(async () => {
			let e = kb().catch(() => {});
			if (at(), Ye(), ob.value || ab.value) {
				let e = ob.value;
				x.value = e?.parent || null, O.value = e?.topic || "", D.value = ab.value, ab.value = "", ob.value = null, re.value = !1, document.getElementById("question")?.focus();
			} else await e, n.disposed || (!O.value && $y.value.has(t.route.id) && (O.value = t.route.id), tt(O.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(O.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : eb(O.value) + "是什么意思？" : s[0], !O.value, !0));
		}), (e, t) => (V(), H("div", gC, [
			W("section", _C, [
				J(Vb, { variant: "hero" }),
				J(hC),
				W("div", vC, [
					t[44] ||= W("h1", null, "心电知识问答", -1),
					t[45] ||= W("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
					W("form", {
						ref_key: "composer",
						ref: Oe,
						class: o(["composer", { "drop-active": F(ke) }]),
						id: "qa",
						onSubmit: t[14] ||= xc((e) => tt(D.value), ["prevent"])
					}, [
						F(ke) ? (V(), H("div", yC, [J(F(wl), { size: 18 }), t[17] ||= G("松开鼠标，添加为附件 ", -1)])) : K("", !0),
						L(W("textarea", {
							id: "question",
							"onUpdate:modelValue": t[0] ||= (e) => D.value = e,
							onKeydown: rt,
							onPaste: $e,
							maxlength: "500",
							"aria-label": "科普问题",
							placeholder: O.value ? "输入关于" + F(eb)(O.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
						}, null, 40, bC), [[mc, D.value]]),
						fe.value.length ? (V(), H("div", xC, [(V(!0), H(q, null, z(fe.value, (e) => (V(), H("div", {
							class: "attachment",
							key: e.key
						}, [
							e.kind === "image" && e.url ? (V(), H("img", {
								key: 0,
								src: e.url,
								alt: e.name,
								loading: "lazy"
							}, null, 8, SC)) : (V(), H("span", CC, [e.uploading ? (V(), U(F(gl), {
								key: 0,
								size: 18,
								class: "spin"
							})) : e.kind === "image" ? (V(), U(F(fl), {
								key: 1,
								size: 19
							})) : (V(), U(F(ll), {
								key: 2,
								size: 19
							}))])),
							W("span", wC, [
								W("b", { title: e.name }, N(e.name), 9, TC),
								W("small", {
									class: "attachment-meta",
									title: qe(e.expires_at)
								}, N(Je(e)), 9, EC),
								!e.uploading && e.warning ? (V(), H("small", {
									key: 0,
									class: "attachment-warning",
									title: e.warning
								}, N(e.warning), 9, DC)) : K("", !0)
							]),
							J(Hb, { text: "移除 " + e.name }, {
								default: I(() => [W("button", {
									type: "button",
									class: "plain attachment-remove",
									"aria-label": "移除 " + e.name,
									disabled: A.value || e.uploading,
									onClick: (t) => et(e)
								}, [J(F(ql), { size: 15 })], 8, OC)]),
								_: 2
							}, 1032, ["text"])
						]))), 128))])) : K("", !0),
						fe.value.length ? (V(), H("section", kC, [W("div", AC, [W("div", jC, [t[18] ||= W("strong", null, "附件处理", -1), W("span", { class: o(["consent-pill", ge.value === "granted" ? "granted" : ge.value === "cancelled" || ge.value === "revoked" ? "cancelled" : "local"]) }, N(Se.value), 3)]), W("div", MC, [
							W("button", {
								type: "button",
								id: "attachment-scope-toggle",
								class: "consent-btn",
								"aria-expanded": String(ve.value),
								onClick: t[1] ||= (e) => ve.value = !ve.value
							}, N(ve.value ? "收起授权范围" : "查看授权范围"), 9, NC),
							W("button", {
								type: "button",
								id: "attachment-keep-local",
								class: "consent-btn",
								disabled: A.value,
								onClick: Te
							}, " 继续本地处理 ", 8, PC),
							W("button", {
								type: "button",
								id: "attachment-cancel-consent",
								class: "consent-btn danger",
								disabled: De.value,
								onClick: Ee
							}, " 取消授权 ", 8, FC)
						])]), ve.value ? (V(), H("div", IC, [t[25] ||= W("p", { class: "consent-lead" }, " 默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。 ", -1), W("div", LC, [W("label", { class: o(["consent-item", { disabled: !be.value }]) }, [W("div", RC, [
							W("input", {
								type: "checkbox",
								id: "consent-embedding",
								checked: _e.value.embedding,
								disabled: !be.value || A.value,
								onChange: t[2] ||= (e) => we("embedding", e.target.checked)
							}, null, 40, zC),
							W("span", null, N(ye.value.embedding.label), 1),
							be.value ? K("", !0) : (V(), H("small", BC, "未启用（保持本地排序）"))
						]), W("dl", VC, [
							W("div", null, [t[19] ||= W("dt", null, "目标服务", -1), W("dd", null, N(ye.value.embedding.target_service) + " · " + N(ye.value.embedding.model), 1)]),
							W("div", null, [t[20] ||= W("dt", null, "处理用途", -1), W("dd", null, N(ye.value.embedding.purpose), 1)]),
							W("div", null, [t[21] ||= W("dt", null, "数据范围", -1), W("dd", null, N(ye.value.embedding.data_scope), 1)])
						])], 2), W("label", { class: o(["consent-item", { disabled: !xe.value }]) }, [W("div", HC, [
							W("input", {
								type: "checkbox",
								id: "consent-multimodal",
								checked: _e.value.multimodal,
								disabled: !xe.value || A.value,
								onChange: t[3] ||= (e) => we("multimodal", e.target.checked)
							}, null, 40, UC),
							W("span", null, N(ye.value.multimodal.label), 1),
							xe.value ? K("", !0) : (V(), H("small", WC, "未启用（保持本地参考）"))
						]), W("dl", GC, [
							W("div", null, [t[22] ||= W("dt", null, "目标服务", -1), W("dd", null, N(ye.value.multimodal.target_service) + " · " + N(ye.value.multimodal.model), 1)]),
							W("div", null, [t[23] ||= W("dt", null, "处理用途", -1), W("dd", null, N(ye.value.multimodal.purpose), 1)]),
							W("div", null, [t[24] ||= W("dt", null, "数据范围", -1), W("dd", null, N(ye.value.multimodal.data_scope), 1)])
						])], 2)])])) : K("", !0)])) : K("", !0),
						he.value ? (V(), H("p", KC, N(he.value), 1)) : K("", !0),
						W("div", qC, [
							J(Hb, { text: `上传图片或文件，单个不超过 ${We(p.value)}，单次最多 ${f.value} 个` }, {
								default: I(() => [W("button", {
									type: "button",
									class: "tool-select attach-btn",
									disabled: A.value || De.value || fe.value.length >= f.value,
									"aria-label": `上传图片或文件，单个不超过 ${We(p.value)}，单次最多 ${f.value} 个`,
									onClick: Xe
								}, [J(F(wl), { size: 17 }), W("span", null, "附件" + N(fe.value.length ? ` ${fe.value.length}/${f.value}` : ""), 1)], 8, JC)]),
								_: 1
							}, 8, ["text"]),
							W("input", {
								ref_key: "attachmentInput",
								ref: me,
								id: "attachment-input",
								type: "file",
								multiple: "",
								hidden: "",
								accept: IT,
								onChange: Qe
							}, null, 544),
							W("label", YC, [
								J(F(Jc), { size: 17 }),
								W("span", null, N(c[ee.value]), 1),
								J(F(Qc), { size: 14 }),
								L(W("select", {
									id: "mode",
									disabled: A.value,
									"onUpdate:modelValue": t[4] ||= (e) => ee.value = e,
									"aria-label": "检索方式"
								}, [(V(), H(q, null, z(c, (e, t) => W("option", {
									value: t,
									key: t
								}, N(e), 9, ZC)), 64))], 8, XC), [[_c, ee.value]])
							]),
							W("label", QC, [
								O.value ? (V(), U(F(Kc), {
									key: 1,
									size: 16
								})) : (V(), U(F(Dl), {
									key: 0,
									size: 16
								})),
								W("span", null, N(O.value ? F(eb)(O.value) : "关联术语"), 1),
								L(W("select", {
									id: "context",
									disabled: A.value,
									onChange: C,
									"aria-label": "上下文术语",
									"onUpdate:modelValue": t[5] ||= (e) => O.value = e
								}, [t[26] ||= W("option", { value: "" }, "无指定术语", -1), (V(!0), H(q, null, z(F(Yy), (e) => (V(), H("option", {
									value: e.id,
									key: e.id
								}, N(e.name), 9, ew))), 128))], 40, $C), [[_c, O.value]])
							]),
							W("details", tw, [J(Hb, { text: "问答设置" }, {
								default: I(() => [W("summary", nw, [J(F(Rl), { size: 17 })])]),
								_: 1
							}), W("div", rw, [
								W("label", null, [t[30] ||= G("回答生成", -1), W("select", {
									id: "generator",
									value: !oe.value && k.value.generator === "lingshu" ? "extract" : k.value.generator,
									onChange: t[6] ||= (e) => k.value.generator = e.target.value
								}, [
									W("option", {
										value: "lingshu",
										disabled: !oe.value
									}, "Lingshu-32B · 流式", 8, aw),
									t[27] ||= W("option", { value: "extract" }, "资料摘要", -1),
									t[28] ||= W("option", { value: "ollama" }, "Ollama", -1),
									t[29] ||= W("option", { value: "lora" }, "LoRA", -1)
								], 40, iw)]),
								W("label", null, [t[32] ||= G("SAG2 本地评分", -1), L(W("select", {
									id: "scorer",
									"onUpdate:modelValue": t[7] ||= (e) => k.value.scorer = e
								}, [...t[31] ||= [
									W("option", { value: "rules" }, "原规则", -1),
									W("option", { value: "seeds" }, "模型评分", -1),
									W("option", { value: "rule_rerank" }, "规则评分与重排", -1),
									W("option", { value: "trained" }, "模型评分与重排", -1)
								]], 512), [[_c, k.value.scorer]])]),
								W("label", null, [t[33] ||= G("候选上限", -1), L(W("input", {
									id: "budget",
									type: "number",
									required: "",
									min: "1",
									max: "48",
									"onUpdate:modelValue": t[8] ||= (e) => k.value.candidate_limit = e
								}, null, 512), [[
									mc,
									k.value.candidate_limit,
									void 0,
									{ number: !0 }
								]])]),
								W("label", null, [t[34] ||= G("引用上限", -1), L(W("input", {
									id: "limit",
									type: "number",
									required: "",
									min: "1",
									max: "12",
									"onUpdate:modelValue": t[9] ||= (e) => k.value.limit = e
								}, null, 512), [[
									mc,
									k.value.limit,
									void 0,
									{ number: !0 }
								]])]),
								W("label", null, [t[36] ||= G("复核方式", -1), L(W("select", {
									id: "reviewer",
									"onUpdate:modelValue": t[10] ||= (e) => k.value.reviewer = e
								}, [...t[35] ||= [W("option", { value: "none" }, "规则校验", -1), W("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[_c, k.value.reviewer]])]),
								F(Jy).models?.reranker?.enabled && oe.value ? (V(), H("label", ow, [t[39] ||= G(" Qwen 重排 ", -1), L(W("select", {
									id: "rerank",
									"onUpdate:modelValue": t[11] ||= (e) => k.value.rerank = e
								}, [
									W("option", {
										value: "jev",
										disabled: !F(Jy).models?.reranker?.adaptive
									}, "JEV 按需决定", 8, sw),
									t[37] ||= W("option", { value: !0 }, "全量重排", -1),
									t[38] ||= W("option", { value: !1 }, "关闭重排", -1)
								], 512), [[_c, k.value.rerank]])])) : K("", !0),
								W("div", null, [W("label", null, [L(W("input", {
									type: "checkbox",
									id: "relation",
									"onUpdate:modelValue": t[12] ||= (e) => k.value.relation_lookup = e
								}, null, 512), [[hc, k.value.relation_lookup]]), t[40] ||= G("补查中间关系", -1)]), W("label", null, [L(W("input", {
									type: "checkbox",
									id: "endpoint",
									"onUpdate:modelValue": t[13] ||= (e) => k.value.endpoint_lookup = e
								}, null, 512), [[hc, k.value.endpoint_lookup]]), t[41] ||= G("补查终点定义", -1)])]),
								t[42] ||= W("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
							])]),
							W("button", {
								id: "go",
								class: "primary",
								disabled: A.value || De.value
							}, [G(N(A.value ? "检索中" : "提问") + " ", 1), J(F(Wc), { size: 18 })], 8, cw)
						])
					], 34),
					F(Xy) ? (V(), H("p", lw, [G(" 术语目录加载失败：" + N(F(Xy)) + "。仍可直接提问， ", 1), W("button", {
						type: "button",
						class: "plain",
						onClick: ot
					}, "重试加载目录")])) : K("", !0),
					W("details", uw, [W("summary", null, " 附件限制：单文件 ≤ " + N(We(p.value)) + "，单问最多 " + N(f.value) + " 个，" + N(F(ib) ? "登录用户" : "访客") + "保留 " + N(Ge(h.value)), 1), W("p", null, " 支持 PNG/JPG/WEBP/GIF 图片（单边 ≤ " + N(u.value.max_image_edge) + " px，总像素 ≤ " + N(Math.round((u.value.max_image_pixels || 25e6) / 1e4)) + " 万）及 PDF（最多 " + N(u.value.max_pdf_pages) + " 页）、DOCX（正文展开 ≤ " + N(We(u.value.max_docx_xml_bytes)) + "）、TXT/MD/CSV/JSON（读取前 " + N(We(u.value.max_text_read_bytes)) + "）。当前配额：最多保留 " + N(g.value) + " 个 / " + N(We(_.value)) + "，每分钟最多上传 " + N(v.value) + " 次；超期自动分批清理。 ", 1)]),
					oe.value ? (V(), H("p", dw, " 云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : K("", !0),
					F(ib)?.role === "user" ? (V(), H("label", fw, [L(W("input", {
						type: "checkbox",
						"onUpdate:modelValue": t[15] ||= (e) => E.value = e,
						disabled: A.value
					}, null, 8, pw), [[hc, E.value]]), t[43] ||= G("保存到历史问答 · 不保存附件内容", -1)])) : K("", !0)
				])
			]),
			x.value ? (V(), H("section", mw, [W("div", hw, [
				W("strong", null, N(S.value ? "请选择指代对象" : O.value ? "正在追问" : "继续追问"), 1),
				W("a", {
					href: "#history/" + x.value.id,
					title: x.value.question
				}, N(x.value.question), 9, gw),
				W("button", {
					type: "button",
					class: "plain",
					disabled: A.value,
					onClick: T
				}, [J(F(ql), { size: 14 }), t[46] ||= G("新话题 ", -1)], 8, _w)
			]), W("div", vw, [(V(!0), H(q, null, z(x.value.topics, (e) => (V(), H("button", {
				key: e.id,
				disabled: A.value,
				"aria-pressed": O.value === e.id,
				onClick: (t) => w(e.id)
			}, [G(N(e.name) + " ", 1), J(F(Uc), { size: 14 })], 8, yw))), 128)), W("small", null, N(S.value ? "选中后确认上方问题，再点提问。" : O.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : K("", !0),
			W("div", bw, [W("section", xw, [
				j.value ? (V(), H("div", Sw, [W("div", Cw, [
					re.value ? (V(), H("span", ww, "示例")) : K("", !0),
					W("h2", null, N(j.value), 1),
					M.value?.conversation?.parent_id && !S.value ? (V(), H("a", {
						key: 1,
						class: "tag",
						href: "#history/" + M.value.conversation.parent_id
					}, "承接上一问 · " + N(M.value.conversation.context_entity ? F(eb)(M.value.conversation.context_entity) : "多项追问"), 9, Tw)) : K("", !0)
				]), pe.value.length ? (V(), H("div", Ew, [(V(!0), H(q, null, z(pe.value, (e) => (V(), H("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · ")
				}, [e.kind === "image" ? (V(), U(F(fl), {
					key: 0,
					size: 13
				})) : (V(), U(F(ll), {
					key: 1,
					size: 13
				})), G(N(e.name), 1)], 8, Dw))), 128))])) : K("", !0)])) : K("", !0),
				A.value ? (V(), H("div", Ow, [
					W("div", kw, [W("div", Aw, [
						J(F(zc), { size: 20 }),
						G(N(ce.value), 1),
						t[47] ||= W("span", { class: "dots" }, "…", -1)
					]), W("button", {
						type: "button",
						onClick: ue
					}, "停止生成")]),
					se.value.material ? (V(), H("p", jw, N(se.value.material), 1)) : K("", !0),
					se.value.answer ? (V(), H("p", Mw, N(se.value.answer), 1)) : K("", !0)
				])) : te.value ? (V(), H("div", Nw, [
					t[48] ||= W("h3", null, "查询未完成", -1),
					W("p", null, N(te.value), 1),
					x.value ? K("", !0) : (V(), H("p", Pw, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					W("button", { onClick: de }, "重新查询")
				])) : K("", !0),
				S.value ? (V(), H("div", Fw, [...t[49] ||= [W("h3", null, "需要补充", -1), W("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : K("", !0),
				M.value && ie.value && !S.value ? (V(), H("div", {
					key: 4,
					innerHTML: F(US)(M.value)
				}, null, 8, Iw)) : K("", !0),
				(V(!0), H(q, null, z(Fe.value, ({ a: e, title: n, parts: r, keywords: i }) => (V(), H("article", {
					class: "panel answer-card",
					key: n
				}, [
					W("div", Lw, [W("div", Rw, [
						W("span", zw, [J(F(zl), { size: 18 })]),
						W("h2", null, N(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (V(), H("span", {
							key: 0,
							class: o(["verdict", e.status])
						}, [e.status === "answered" ? (V(), U(F(Zc), {
							key: 0,
							size: 15
						})) : K("", !0), G(N(F(pb)[e.status] || e.status), 1)], 2)) : K("", !0)
					]), J(Hb, { text: "复制回答" }, {
						default: I(() => [W("button", {
							class: "plain",
							"aria-label": "复制回答",
							onClick: (t) => it([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
						}, [J(F(rl), { size: 17 })], 8, Bw)]),
						_: 2
					}, 1024)]),
					e.lead && e.lead.text !== e.answer ? (V(), H("section", Vw, [
						t[50] ||= W("h3", null, "Lingshu · 要点摘录", -1),
						W("p", Hw, N(e.lead.text), 1),
						(V(!0), H(q, null, z(e.lead.citations, (t) => (V(), H("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + N(e.citations.findIndex((e) => e.id === t) + 1), 9, Uw))), 128))
					])) : K("", !0),
					e.material_answer ? (V(), H("section", Ww, [
						t[51] ||= W("h3", null, "附件解读 · Lingshu-32B", -1),
						W("p", Gw, N(e.material_answer), 1),
						t[52] ||= W("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : K("", !0),
					e.trace.lingshu?.material_notice && [
						"fallback",
						"local_only",
						"cancelled",
						"revoked"
					].includes(e.trace.lingshu?.material) ? (V(), H("p", Kw, N(e.trace.lingshu.material_notice), 1)) : e.trace.lingshu?.material === "fallback" ? (V(), H("p", qw, " 附件解读未完成，可查看下方原始附件。 ")) : K("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (V(), H("p", Jw, N(e.trace.lingshu?.answer_notice || "云端生成未完成或未通过出处核验，已使用本地资料摘要。"), 1)) : K("", !0),
					e.trace.attachments?.embedding?.notice ? (V(), H("p", Yw, N(e.trace.attachments.embedding.notice), 1)) : K("", !0),
					(V(!0), H(q, null, z(r, (t, n) => (V(), H("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (V(), H("h3", Xw, N(n + 1) + ". " + N(t.question), 1)) : K("", !0),
						t.trace.decision?.mode ? (V(), H("small", Zw, N(F(VS)(t.trace)), 1)) : K("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (V(), H("p", Qw, N(t.answer), 1)) : (V(), H("p", $w, "知识库未检索到直接依据。")),
						t.claims.length ? (V(), H("div", eT, [t.trace.paths?.length && t.trace.entities.length ? (V(), H("a", {
							key: 0,
							class: "proof-link",
							href: Ve(t.trace)
						}, "查看证据路径 →", 8, tT)) : K("", !0), (V(!0), H(q, null, z(Be(t, e), (e) => (V(), H("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							W("b", null, N(e.n), 1),
							G(N(F(Sb)(e)) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1),
							J(F(Uc), { size: 14 })
						], 8, nT))), 128))])) : K("", !0)
					]))), 128)),
					e.status === "answered" && i.length && F(Jy).textbooks?.books ? (V(), H("div", rT, [
						J(F(Kc), { size: 16 }),
						t[53] ||= G(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (V(), H("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(F(eb)(i[0]))
						}, "语义查原文 ↗", 8, iT)) : K("", !0),
						(V(!0), H(q, null, z(i, (e) => (V(), H("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(F(eb)(e))
						}, N(F(eb)(e)) + " ↗", 9, aT))), 128))
					])) : K("", !0),
					W("details", oT, [W("summary", null, [
						t[54] ||= W("span", { class: "trace-title" }, "检索过程", -1),
						W("span", null, N(e.trace.selected?.toUpperCase() || "分流") + "　·　" + N(e.trace.elapsed_ms) + " ms", 1),
						J(F(Qc), { size: 16 })
					]), (V(!0), H(q, null, z(r, (e, t) => (V(), H("div", {
						key: t,
						class: "trace-inner"
					}, [
						W("b", null, N(t + 1) + "　" + N(e.trace.selected?.toUpperCase() || "未检索") + "　" + N(e.trace.generator) + "　" + N(e.trace.entities.map(F(eb)).join("、")), 1),
						W("div", { innerHTML: F(HS)(e.trace) }, null, 8, sT),
						e.trace.candidates ? (V(), H("p", cT, " 召回 " + N(e.trace.candidates.retrieved) + " 段，候选 " + N(e.trace.candidates.eligible) + " 段。 ", 1)) : K("", !0),
						W("p", lT, N(e.trace.fallback ? "图服务不可用，已回退。" : "") + N(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + N(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						W("div", { innerHTML: F(BS)(e.trace) }, null, 8, uT),
						(V(!0), H(q, null, z(e.trace.paths, (e, t) => (V(), H("div", {
							class: "edge",
							key: t
						}, [
							W("a", { href: "#wiki/" + e.from }, N(F(eb)(e.from)), 9, dT),
							G(" → " + N(e.predicate) + " → ", 1),
							W("a", { href: "#wiki/" + e.to }, N(F(eb)(e.to)), 9, fT),
							W("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, pT)
						]))), 128))
					]))), 128))])
				]))), 128)),
				M.value && Ie.value.length ? (V(), H("section", mT, [
					W("div", hT, [W("h3", null, [J(F(wl), { size: 19 }), t[55] ||= G("附件参考", -1)]), W("small", gT, N(M.value?.trace?.attachments?.ranking === "wemm-embedding" ? "已授权云端向量排序" : "本地读取") + " · " + N(Ie.value.length) + " 条", 1)]),
					t[56] ||= W("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					Le.value.length ? (V(), H("div", _T, [(V(!0), H(q, null, z(Le.value, (e) => (V(), H("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [W("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, yT), W("span", null, N(e.name), 1)], 8, vT))), 128))])) : K("", !0),
					Re.value.length ? (V(), H("div", bT, [(V(!0), H(q, null, z(Re.value, (e) => (V(), H("article", {
						class: "attachment-text",
						key: e.id
					}, [W("div", xT, [W("a", {
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [J(F(ll), { size: 15 }), G(N(e.name), 1)], 8, ST), W("small", CT, N(e.match === "preview" ? "正文预览" : e.section), 1)]), W("p", null, N(e.text), 1)]))), 128))])) : K("", !0),
					ze.value.length ? (V(), H("div", wT, [(V(!0), H(q, null, z(ze.value, (e) => (V(), H("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [J(F(ll), { size: 15 }), G(N(e.name), 1)], 8, TT))), 128))])) : K("", !0)
				])) : M.value && pe.value.length ? (V(), H("section", ET, [W("h3", null, [J(F(wl), { size: 19 }), t[57] ||= G("附件参考", -1)]), t[58] ||= W("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : K("", !0),
				W("section", DT, [t[59] ||= W("h3", null, "术语速查", -1), W("div", OT, [(V(!0), H(q, null, z([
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
				].filter((e) => F($y).has(e)), (e) => (V(), H("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, N(F(eb)(e)), 9, kT))), 128))])])
			]), W("aside", AT, [W("section", jT, [W("div", MT, [W("h3", null, [J(F(hl), { size: 19 }), t[60] ||= G("推荐问题", -1)]), W("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => ae.value = 1 - ae.value
			}, [J(F(jl), { size: 14 }), t[61] ||= G("换一换", -1)])]), J(Ws, {
				name: "page",
				mode: "out-in"
			}, {
				default: I(() => [(V(), H("div", { key: ae.value }, [(V(!0), H(q, null, z(Ae.value, (e) => (V(), H("button", {
					class: "example",
					disabled: A.value || De.value,
					key: e,
					"data-ask": e,
					onClick: (t) => nt(e)
				}, [G(N(s[e]), 1), J(F(Uc), { size: 16 })], 8, NT))), 128))]))]),
				_: 1
			})]), W("a", PT, [
				W("div", FT, [t[62] ||= W("small", null, "PTB-XL　/　00009", -1), J(F(Uc), { size: 20 })]),
				t[63] ||= W("h3", null, "从一段心电波形开始", -1),
				ne.value ? (V(), U(aC, {
					key: 0,
					wave: ne.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : K("", !0),
				t[64] ||= W("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-be0be4a8"]]);
// src/Wiki.vue
X();
var RT = { class: "heading" }, zT = { key: 0 }, BT = {
	key: 1,
	class: "muted"
}, VT = { class: "grid reverse" }, HT = { class: "panel directory" }, UT = { class: "search-field" }, WT = {
	key: 0,
	id: "catalog-error",
	class: "muted",
	role: "alert"
}, GT = {
	key: 1,
	class: "list",
	id: "terms"
}, KT = ["data-wiki", "onClick"], qT = { key: 0 }, JT = { key: 1 }, YT = {
	id: "entry",
	class: "stack"
}, XT = {
	key: 0,
	class: "panel"
}, ZT = { class: "panel" }, QT = { class: "spread" }, $T = { class: "tag" }, eE = ["href"], tE = {
	key: 0,
	class: "tag warn"
}, nE = { class: "muted" }, rE = ["data-ref"], iE = ["data-ref"], aE = { class: "panel" }, oE = { class: "spread" }, sE = { class: "tag" }, cE = ["href"], lE = {
	key: 0,
	class: "network"
}, uE = ["href"], dE = { class: "predicate" }, fE = ["data-ref"], pE = ["href"], mE = {
	key: 1,
	class: "muted"
}, hE = { class: "row line" }, gE = ["href"], _E = {
	key: 2,
	class: "loading"
}, vE = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ wt(null), a = /* @__PURE__ */ wt([]), s = /* @__PURE__ */ P("本地发布记录"), c = /* @__PURE__ */ P(""), l = Y(() => [...new Set(Yy.value.map((e) => e.kind))]), u = Y(() => {
			let e = xb(r.value);
			return Yy.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => xb(t).includes(e))));
		}), d = Y(() => new Set(i.value.definitions.map((e) => e.citation))), f = Y(() => [...i.value.sections].sort((e, t) => Number(d.value.has(t.citation)) - Number(d.value.has(e.citation))));
		async function p() {
			c.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await Q(e), n = t.relations;
				if (Jy.value.neo4j === "ready") try {
					let r = await Q("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, s.value = "Neo4j") : (t = await Q(e), n = t.relations);
				} catch (r) {
					[409, 404].includes(r.status) && (t = await Q(e), n = t.relations);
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
			kb({ force: !0 }).catch(() => {});
		}
		return Ra(() => {
			kb().catch(() => {}), p();
		}), (e, g) => (V(), H("div", null, [W("div", RT, [g[2] ||= W("h1", null, "术语百科", -1), F(Jy).inventory && F(Qy) ? (V(), H("p", zT, N(F(Yy).length.toLocaleString()) + " 个术语 · " + N(F(Jy).published_sources.toLocaleString()) + " 条来源记录 · " + N(F(Jy).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : F(Jy).inventory && F(Xy) ? (V(), H("p", BT, " 术语目录暂不可用；下方词条详情仍可读取。 ")) : K("", !0)]), W("div", VT, [W("aside", HT, [
			W("label", UT, [J(F(Nl), { size: 17 }), L(W("input", {
				id: "filter",
				"onUpdate:modelValue": g[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[mc, r.value]])]),
			L(W("select", {
				id: "term-kind",
				"onUpdate:modelValue": g[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [g[3] ||= W("option", { value: "" }, "全部类别", -1), (V(!0), H(q, null, z(l.value, (e) => (V(), H("option", { key: e }, N(e), 1))), 128))], 512), [[_c, n.value]]),
			F(Xy) ? (V(), H("p", WT, [G(" 术语目录加载失败：" + N(F(Xy)) + " ", 1), W("button", {
				id: "retry-catalog",
				type: "button",
				onClick: h
			}, "重试目录")])) : (V(), H("div", GT, [(V(!0), H(q, null, z(u.value, (e) => (V(), H("button", {
				class: o({ sel: e.id === F(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => m(e.id)
			}, [G(N(e.name) + " ", 1), W("small", null, N(e.id), 1)], 10, KT))), 128)), F(Zy) && !F(Qy) ? (V(), H("p", qT, "正在加载术语目录…")) : u.value.length ? K("", !0) : (V(), H("p", JT, "暂无匹配条目"))]))
		]), W("div", YT, [c.value ? (V(), H("section", XT, [G(N(c.value) + " ", 1), W("button", { onClick: p }, "重试")])) : i.value ? (V(), H(q, { key: 1 }, [W("section", ZT, [
			W("div", QT, [W("h2", null, [G(N(i.value.name) + " ", 1), W("span", $T, N(i.value.kind), 1)]), W("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [g[4] ||= G("围绕此术语提问 ", -1), J(F(Vc), { size: 16 })], 8, eE)]),
			i.value.kind === "HPO 关联索引" ? (V(), H("p", tE, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : K("", !0),
			W("p", nE, "名称与别名　" + N(i.value.aliases.join(" / ")), 1),
			(V(!0), H(q, null, z(f.value, (e) => (V(), H("div", {
				class: "line",
				key: e.citation
			}, [
				W("small", null, N(d.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				W("p", null, N(e.text), 1),
				W("button", {
					class: "ref",
					"data-ref": e.citation
				}, N(F(Sb)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, rE)
			]))), 128)),
			(V(!0), H(q, null, z(i.value.misconceptions, (e) => (V(), H("blockquote", { key: e.citation }, [G(" 易混点　" + N(e.text) + " ", 1), W("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, iE)]))), 128))
		]), W("section", aE, [
			W("div", oE, [
				W("h2", null, [J(F(Kl), { size: 21 }), g[5] ||= G("关系图谱", -1)]),
				W("span", sE, N(s.value), 1),
				W("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, cE)
			]),
			a.value.length ? (V(), H("div", lE, [(V(!0), H(q, null, z(a.value, (e, n) => (V(), H("div", {
				class: "connection",
				key: n
			}, [
				W("a", {
					class: o(["concept", { selected: e.from === F(t) }]),
					href: "#wiki/" + e.from
				}, [W("small", null, N(F($y).get(e.from)?.kind), 1), W("b", null, N(F(eb)(e.from)), 1)], 10, uE),
				W("div", dE, [
					W("span", null, N(e.relation), 1),
					g[6] ||= W("div", { class: "arrow" }, null, -1),
					W("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, fE)
				]),
				W("a", {
					class: o(["concept", { selected: e.to === F(t) }]),
					href: "#wiki/" + e.to
				}, [W("small", null, N(F($y).get(e.to)?.kind), 1), W("b", null, N(F(eb)(e.to)), 1)], 10, pE)
			]))), 128))])) : (V(), H("p", mE, "暂无已发布的关系。")),
			W("div", hE, [g[7] ||= G(" 同段出现 ", -1), (V(!0), H(q, null, z(i.value.related, (e) => (V(), H("a", {
				key: e,
				href: "#wiki/" + e
			}, N(F(eb)(e)), 9, gE))), 128))])
		])], 64)) : (V(), H("p", _E, "正在查找术语…"))])])]));
	}
};
// src/Books.vue
X();
var yE = { class: "books-page stack" }, bE = { class: "heading" }, xE = { key: 0 }, SE = { class: "picker" }, CE = ["value"], wE = ["disabled"], TE = ["value"], EE = { class: "primary" }, DE = { class: "row semantic-options" }, OE = { key: 0 }, kE = { key: 1 }, AE = {
	class: "row",
	id: "examples"
}, jE = ["onClick"], ME = {
	key: 0,
	role: "alert"
}, NE = { class: "spread" }, PE = { id: "total" }, FE = {
	key: 0,
	class: "muted"
}, IE = {
	key: 1,
	class: "muted"
}, LE = {
	class: "stack",
	id: "blocks"
}, RE = { class: "spread" }, zE = { class: "tag" }, BE = { key: 0 }, VE = { lang: "en" }, HE = { class: "spread line" }, UE = { class: "row" }, WE = ["href"], GE = ["href"], KE = ["href"], qE = { key: 0 }, JE = {
	key: 2,
	class: "row pager"
}, YE = ["disabled"], XE = ["disabled"], ZE = {
	key: 2,
	id: "catalog"
}, QE = ["href"], $E = { class: "cover" }, eD = { class: "muted" }, tD = { class: "spread" }, nD = { class: "panel" }, rD = ["href"], iD = ["href"], aD = /*#__PURE__*/ Ab({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ P(t.get("book") || ""), r = /* @__PURE__ */ P(t.get("chapter") || ""), a = /* @__PURE__ */ P(t.get("q") || ""), o = /* @__PURE__ */ P(t.get("semantic") === "true"), s = Number(t.get("offset") || 0), c = /* @__PURE__ */ wt({}), l = /* @__PURE__ */ wt(), u = /* @__PURE__ */ wt(), d = /* @__PURE__ */ P(""), f = Y(() => c.value[n.value]?.chapters || {}), p = [
			dl,
			Bl,
			qc,
			zc,
			Yc,
			Il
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
				let e = await Q("/api/textbooks");
				if (l.value = e, c.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !c.value[n.value] || r.value && !f.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || a.value) && (t.set("limit", 8), u.value = await Q("/api/textbooks/search?" + t));
			} catch (e) {
				d.value = e.message;
			}
		});
		function _(e) {
			a.value = e, h();
		}
		return (e, t) => (V(), H("div", yE, [
			W("div", bE, [t[7] ||= W("h1", null, "开放教材库", -1), l.value ? (V(), H("p", xE, N(Object.keys(c.value).length) + " 本教材 · " + N(l.value.chapters) + " 章 · " + N(l.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : K("", !0)]),
			W("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: xc(h, ["prevent"])
			}, [
				W("div", SE, [
					W("label", null, [t[9] ||= G("教材", -1), L(W("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= W("option", { value: "" }, "全部教材", -1), (V(!0), H(q, null, z(c.value, (e, t) => (V(), H("option", {
						value: t,
						key: t
					}, N(e.name), 9, CE))), 128))], 544), [[_c, n.value]])]),
					W("label", null, [t[11] ||= G("章节", -1), L(W("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= W("option", { value: "" }, "全部章节", -1), (V(!0), H(q, null, z(f.value, (e, t) => (V(), H("option", {
						key: t,
						value: t
					}, " 第 " + N(e.number) + " 章 · " + N(e.name), 9, TE))), 128))], 8, wE), [[_c, r.value]])]),
					W("label", null, [t[12] ||= G("正文检索", -1), L(W("input", {
						"onUpdate:modelValue": t[3] ||= (e) => a.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[mc, a.value]])]),
					W("button", EE, [J(F(Nl), { size: 16 }), t[13] ||= G("检索", -1)])
				]),
				W("div", DE, [
					W("label", null, [L(W("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => o.value = e
					}, null, 512), [[hc, o.value]]), t[14] ||= G(" WeMM 语义检索", -1)]),
					l.value?.vectors ? (V(), H("small", OE, "已索引 " + N(l.value.vectors.indexed.toLocaleString()) + " / " + N(l.value.count.toLocaleString()) + " 段", 1)) : K("", !0),
					o.value ? (V(), H("small", kE, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : K("", !0)
				]),
				W("div", AE, [t[15] ||= W("small", null, "常用主题", -1), (V(), H(q, null, z([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => W("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => _(e)
				}, N(e), 9, jE)), 64))])
			], 32),
			d.value ? (V(), H("p", ME, [G(N(d.value) + " ", 1), t[16] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)])) : u.value ? (V(), H(q, { key: 1 }, [
				W("div", NE, [W("h2", PE, N(u.value.total ? (u.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + u.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= W("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				u.value.vectors && !u.value.vectors.candidates ? (V(), H("p", FE, " 未取得可用的语义候选，已按关键词搜索。 ")) : K("", !0),
				u.value.vectors?.status === "partial" ? (V(), H("p", IE, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : K("", !0),
				W("div", LE, [(V(!0), H(q, null, z(u.value.items, (e) => (V(), H("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					W("div", RE, [W("h3", null, N(c.value[e.book].name) + " · 第 " + N(c.value[e.book].chapters[e.chapter].number) + " 章 " + N(c.value[e.book].chapters[e.chapter].name), 1), W("span", zE, "本地段号 " + N(e.seq), 1)]),
					W("small", null, N(e.part) + "　" + N(e.heading), 1),
					e.summary ? (V(), H("blockquote", BE, "中文摘要　" + N(e.summary), 1)) : K("", !0),
					W("p", VE, N(e.body), 1),
					W("div", HE, [W("small", null, N(c.value[e.book].title) + " · Open RN · " + N(c.value[e.book].year) + " · CC BY 4.0", 1), W("div", UE, [
						W("a", { href: m({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, WE),
						W("a", { href: m({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, GE),
						W("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, KE)
					])])
				]))), 128)), u.value.items.length ? K("", !0) : (V(), H("p", qE, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				u.value.total > 8 || F(s) ? (V(), H("div", JE, [
					W("button", {
						id: "prev",
						disabled: F(s) < 8,
						onClick: t[5] ||= (e) => g(-8)
					}, [J(F($c), { size: 17 }), t[18] ||= G("上一页", -1)], 8, YE),
					G(N(1 + Math.floor(F(s) / 8)) + " / " + N(Math.ceil(u.value.total / 8)), 1),
					W("button", {
						id: "next",
						disabled: F(s) + 8 >= u.value.total,
						onClick: t[6] ||= (e) => g(8)
					}, [t[19] ||= G(" 下一页", -1), J(F(el), { size: 17 })], 8, XE)
				])) : K("", !0)
			], 64)) : l.value ? (V(), H("div", ZE, [(V(!0), H(q, null, z(Object.entries(c.value), ([e, t], n) => (V(), H("a", {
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
			}, [W("div", $E, [(V(), U(jr(p[n]), {
				size: 42,
				"stroke-width": 1.35
			})), W("span", null, "OPEN RN　/　0" + N(n + 1), 1)]), W("div", null, [
				W("small", null, N(t.year) + " · " + N(t.edition) + " edition", 1),
				W("h2", null, N(t.name), 1),
				W("div", eD, N(t.title), 1),
				W("div", tD, [G(N(Object.keys(t.chapters).length) + " 章 · " + N(t.count.toLocaleString()) + " 段 ", 1), J(F(Vc), { size: 17 })])
			])], 12, QE))), 128))])) : K("", !0),
			t[22] ||= W("div", { class: "spread" }, [W("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), W("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			W("details", nD, [
				t[20] ||= W("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= W("p", null, [
					G(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					W("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					G("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(V(!0), H(q, null, z(c.value, (e) => (V(), H("p", { key: e.url }, [
					W("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, N(e.title), 9, rD),
					G(" · " + N(e.year) + " · " + N(e.editors.join(" & ")) + " (eds.) · ", 1),
					W("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, iD)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]);
// src/Ecg.vue
X();
var oD = {
	key: 0,
	class: "panel"
}, sD = {
	key: 1,
	class: "grid ecg-view"
}, cD = { class: "panel" }, lD = { class: "spread" }, uD = { class: "row" }, dD = ["disabled"], fD = ["value"], pD = {
	key: 0,
	value: "file",
	disabled: ""
}, mD = ["value"], hD = {
	id: "waveSource",
	class: "muted"
}, gD = {
	class: "wave",
	id: "plot"
}, _D = { class: "spread line" }, vD = ["href"], yD = { class: "panel" }, bD = { id: "prediction" }, xD = { class: "muted" }, SD = { class: "spread" }, CD = { class: "meter" }, wD = { class: "spread" }, TD = ["href"], ED = { key: 1 }, DD = { key: 0 }, OD = {
	key: 1,
	class: "line"
}, kD = { class: "panel" }, AD = { class: "row" }, jD = ["disabled"], MD = {
	id: "importStatus",
	role: "status"
}, ND = {
	key: 2,
	class: "loading"
}, PD = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ P("0,1,2"), r = /* @__PURE__ */ P(t), a = /* @__PURE__ */ P([]), o = /* @__PURE__ */ P({}), s = /* @__PURE__ */ wt(), c = /* @__PURE__ */ wt(), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(""), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(null), h = [];
		function g() {
			h.forEach((e) => e()), h = m.value ? [...m.value.querySelectorAll(".panel")].map((e) => NS(e, 2.4)) : [];
		}
		let _ = Y(() => n.value === "all" ? c.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function v() {
			f.value = "";
			try {
				[a.value, o.value, s.value] = await Promise.all([
					Q("/api/samples"),
					Q("/api/ecg/model"),
					Q("/api/samples/" + encodeURIComponent(t))
				]), c.value = s.value, await Rn(), g();
			} catch (e) {
				f.value = e.message;
			}
		}
		function y() {
			r.value === t ? (c.value = s.value, d.value = "", n.value = "0,1,2", wx(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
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
					let e = JSON.parse(await t.text()), i = await Q("/api/ecg/analyze", e);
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
			kb().catch(() => {}), v();
		}), Ha(() => h.forEach((e) => e())), (e, h) => (V(), H("div", null, [h[16] ||= W("div", { class: "heading" }, [W("h1", null, "十二导联心电样例"), W("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), f.value ? (V(), H("section", oD, [G(N(f.value) + " ", 1), W("button", { onClick: v }, "重试")])) : c.value ? (V(), H("div", sD, [W("section", cD, [
			W("div", lD, [W("div", uD, [L(W("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: u.value,
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				onChange: y
			}, [(V(!0), H(q, null, z(a.value, (e) => (V(), H("option", {
				value: e.id,
				key: e.id
			}, N(e.id.toUpperCase()), 9, fD))), 128)), r.value === "file" ? (V(), H("option", pD, "已导入教学波形")) : K("", !0)], 40, dD), [[_c, r.value]]), L(W("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e
			}, [
				h[4] ||= W("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				h[5] ||= W("option", { value: "3,4,5" }, "加压导联", -1),
				h[6] ||= W("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				h[7] ||= W("option", { value: "all" }, "全部 12 导联", -1),
				(V(!0), H(q, null, z(c.value.wave.leads, (e, t) => (V(), H("option", {
					key: t,
					value: String(t)
				}, N(e), 9, mD))), 128))
			], 512), [[_c, n.value]])]), W("button", {
				class: "btn",
				onClick: h[2] ||= (e) => p.value = !p.value
			}, [(V(), U(jr(p.value ? F(Tl) : F(El)), { size: 15 })), G(N(p.value ? "停止扫描" : "扫描波形"), 1)])]),
			W("p", hD, N(r.value === "file" ? "当前显示导入文件 " + c.value.filename : "当前显示公开样例 " + F(t).toUpperCase()), 1),
			W("div", gD, [(V(), U(aC, {
				key: n.value + r.value,
				wave: c.value.wave,
				indices: _.value,
				playing: p.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			W("div", _D, [h[8] ||= W("small", null, "10 秒　/　100 Hz　/　mV", -1), L(W("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: s.value.source
			}, "PTB-XL 1.0.3 ↗", 8, vD), [[Xs, r.value !== "file"]])])
		]), W("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: m
		}, [W("section", yD, [W("h2", null, [J(F(Ml), { size: 20 }), h[9] ||= G("模型候选标签", -1)]), W("div", bD, [
			W("p", xD, N(c.value.inference.model_version || o.value.status) + " · 分数非诊断概率", 1),
			(V(!0), H(q, null, z(c.value.inference.candidates, (e) => (V(), H("div", {
				class: "line",
				key: e.entity
			}, [
				W("div", SD, [W("b", null, N(e.label) + "　" + N(F(eb)(e.entity)), 1), W("strong", null, N(e.score.toFixed(3)), 1)]),
				W("div", CD, [W("i", { style: i({ width: e.score * 100 + "%" }) }, null, 4)]),
				W("div", wD, [W("small", null, "阈值 " + N(e.threshold.toFixed(3)), 1), e.wiki_url ? (V(), H("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, TD)) : (V(), H("span", ED, "暂无词条"))])
			]))), 128)),
			c.value.inference.candidates.length ? K("", !0) : (V(), H("p", DD, N(c.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			c.value.dataset_annotations ? (V(), H("details", OD, [h[10] ||= W("summary", null, "数据集原始标注", -1), W("pre", null, N(JSON.stringify(c.value.dataset_annotations, null, 2)), 1)])) : K("", !0)
		])]), W("section", kD, [
			h[13] ||= W("h3", null, "导入教学波形", -1),
			h[14] ||= W("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			W("div", AD, [W("button", {
				id: "save",
				onClick: b
			}, [J(F(al), { size: 15 }), h[11] ||= G("导出示例", -1)]), W("button", {
				class: "primary",
				id: "open",
				onClick: h[3] ||= (e) => l.value.click(),
				disabled: u.value
			}, [J(F(Wl), { size: 15 }), h[12] ||= G("导入分析 ", -1)], 8, jD)]),
			W("input", {
				ref_key: "file",
				ref: l,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: x
			}, null, 544),
			W("p", MD, N(d.value), 1)
		])], 512)])) : (V(), H("div", ND, [J(F(zc)), h[15] ||= G("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function FD() {
	let e = (e) => document.getElementById(e), t = qy(), n = t.channel(), r = {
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
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = FS(a?.url);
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
			let e = await Wy(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw Ly(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = Vy(e.headers.get("Retry-After"));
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
			t.current() && !Ly(e) && g(e);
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
X();
var ID = { class: "stack evaluate" }, LD = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return Ra(() => {
			t = FD();
		}), Ha(() => t?.()), (e, t) => (V(), H("div", ID, [...t[0] ||= [W("div", { class: "spread" }, [W("div", null, [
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
		])], -1), Li("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
};
// src/Network.vue
X();
var RD = { class: "network-view" }, zD = {
	key: 0,
	id: "catalog-warning",
	class: "panel",
	role: "alert"
}, BD = {
	key: 1,
	class: "panel atlas"
}, VD = { class: "spread atlas-tools" }, HD = ["value"], UD = ["value"], WD = {
	class: "levels",
	"aria-label": "展开层数"
}, GD = [
	"data-depth",
	"aria-pressed",
	"onClick"
], KD = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, qD = {
	key: 0,
	class: "panel"
}, JD = {
	key: 1,
	id: "exploreArea"
}, YD = { class: "atlas-grid" }, XD = { class: "map-wrap" }, ZD = { class: "map-key" }, QD = { key: 0 }, $D = { class: "spread" }, eO = { class: "tag" }, tO = { class: "row map-nav" }, nO = ["href"], rO = ["href"], iO = ["href"], aO = { key: 0 }, oO = ["data-index"], sO = ["data-select", "onClick"], cO = ["data-select", "onClick"], lO = ["data-ref"], uO = {
	key: 1,
	class: "muted"
}, dO = { class: "map-note" }, fO = { key: 2 }, pO = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = Y(() => e.route.id || ($y.value.has("QT") ? "QT" : Yy.value[0]?.id)), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ P(2), i = /* @__PURE__ */ wt(null), a = /* @__PURE__ */ wt(null), s = /* @__PURE__ */ P(""), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(), u = Y(() => i.value?.source === "sqlite"), d = 0, f = null;
		function p(e) {
			location.hash = "network/" + e.target.value;
		}
		function m(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(LS(e)) - [...n].indexOf(LS(t)));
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
				let r = await Q("/api/explore/" + encodeURIComponent(t.value) + "?depth=" + e);
				if (o !== d) return;
				i.value = r, await Rn(), o === d && c.value && (zS(c.value, r, n, m), f?.(), f = l.value ? NS(l.value, 2.2) : null);
			} catch (e) {
				d === o && (s.value = e.message);
			}
		}
		function g() {
			kb({ force: !0 }).catch(() => {});
		}
		return Ra(() => {
			kb().catch(() => {}), t.value && h(n.size > 2 ? 3 : 2);
		}), R(t, (e) => {
			e && h(n.size > 2 ? 3 : 2);
		}), Ha(() => {
			d++, f?.();
		}), (e, d) => (V(), H("div", RD, [
			d[6] ||= W("div", { class: "heading" }, [W("h1", null, "心电知识图谱"), W("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1),
			F(Xy) ? (V(), H("p", zD, [G(" 术语目录加载失败：" + N(F(Xy)) + " ", 1), W("button", {
				type: "button",
				onClick: g
			}, "重试加载目录")])) : K("", !0),
			t.value ? (V(), H("section", BD, [W("div", VD, [
				W("label", null, [d[1] ||= G("中心术语 ", -1), W("select", {
					id: "origin",
					value: t.value,
					onChange: p
				}, [(V(!0), H(q, null, z(F(Yy), (e) => (V(), H("option", {
					key: e.id,
					value: e.id
				}, N(e.name) + " · " + N(e.id), 9, UD))), 128))], 40, HD)]),
				W("div", WD, [(V(), H(q, null, z([
					1,
					2,
					3
				], (e) => W("button", {
					key: e,
					"data-depth": e,
					"aria-pressed": r.value === e,
					onClick: (t) => h(e)
				}, N(e) + " 层 ", 9, GD)), 64))]),
				W("span", KD, N(i.value ? (u.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : s.value ? "读取失败" : "正在查询…"), 1)
			]), s.value ? (V(), H("p", qD, [G(N(s.value) + " ", 1), W("button", {
				id: "reloadMap",
				onClick: d[0] ||= (e) => h(r.value)
			}, "重试")])) : i.value ? (V(), H("div", JD, [W("div", YD, [W("div", XD, [
				(V(), H("svg", {
					ref_key: "svg",
					ref: c,
					id: "atlasSVG",
					"aria-label": "术语关系图"
				}, null, 512)),
				W("div", ZD, [
					d[2] ||= W("span", null, "中心", -1),
					d[3] ||= W("span", null, "直接关联", -1),
					d[4] ||= W("span", null, "间接关联", -1),
					F(n).size ? (V(), H("span", QD, "引用路径")) : K("", !0)
				]),
				d[5] ||= W("div", { class: "zoom" }, [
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
				ref: l,
				"aria-live": "polite"
			}, [a.value ? (V(), H(q, { key: 0 }, [
				W("div", $D, [W("h2", null, N(a.value.n.name), 1), W("span", eO, N(a.value.n.kind), 1)]),
				W("div", tO, [
					W("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, nO),
					W("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, rO),
					a.value.n.id === t.value ? K("", !0) : (V(), H("a", {
						key: 0,
						href: "#network/" + a.value.n.id
					}, "设为中心 →", 8, iO))
				]),
				(V(!0), H(q, null, z(a.value.groups, (e) => (V(), H("section", {
					key: a.value.n.id + e.path,
					class: o({ "route-proof": e.path })
				}, [
					W("h3", null, N(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
					e.path && F(n).size !== e.list.length ? (V(), H("small", aO, "当前层数或版本未覆盖全部引用，请重新核对。")) : K("", !0),
					(V(!0), H(q, null, z(e.list, (e) => (V(), H("div", {
						key: F(LS)(e),
						"data-index": [...F(n)].indexOf(F(LS)(e)) + 1,
						class: o(["fact", { picked: e === a.value.focus }])
					}, [W("div", null, [
						W("button", {
							class: "textbtn",
							"data-select": e.from,
							onClick: (t) => a.value.select(e.from)
						}, N(F(eb)(e.from)), 9, sO),
						W("span", null, N(e.predicate) + " → ", 1),
						W("button", {
							class: "textbtn",
							"data-select": e.to,
							onClick: (t) => a.value.select(e.to)
						}, N(F(eb)(e.to)), 9, cO)
					]), W("button", {
						class: "ref",
						"data-ref": e.support
					}, " 关系依据 · 第 " + N(e.support.split(".").pop()) + " 段 ↗ ", 9, lO)], 10, oO))), 128)),
					!e.path && !e.list.length ? (V(), H("p", uO, "还没有已发布的关系。")) : K("", !0)
				], 2))), 128))
			], 64)) : K("", !0)], 512)]), W("div", dO, " 拖动节点可调整布局，拖动空白处可平移。" + N(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + N(u.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : K("", !0)])) : (V(), H("p", fO, "暂无已发布的术语。"))
		]));
	}
}, mO = {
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
}, hO = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, gO = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, _O = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function vO(e) {
	return mO[e] || `未识别原因（${e || "unknown"}）`;
}
function yO(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function bO(e) {
	return e === "withdrawn" || e === "superseded";
}
function xO(e) {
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
function SO(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: yO(t).map((e) => ({
			code: e,
			label: vO(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: vO(t)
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
async function CO(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await Wy(() => t(e, n), {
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
async function wO(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function TO(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = SO(t);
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
X();
var EO = ["open"], DO = { class: "form-grid" }, OO = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], kO = { id: "entityKeys" }, AO = ["value"], jO = { class: "form-grid" }, MO = ["data-key", "onUpdate:modelValue"], NO = ["onUpdate:modelValue"], PO = ["onClick"], FO = { class: "form-grid" }, IO = ["onUpdate:modelValue"], LO = ["onUpdate:modelValue"], RO = ["value"], zO = ["data-key", "onUpdate:modelValue"], BO = { class: "form-grid" }, VO = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], HO = ["onClick"], UO = ["onClick"], WO = ["onClick"], GO = {
	class: "edit-error",
	role: "status"
}, KO = {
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
			L(W("div", {
				class: "fields",
				onInput: v
			}, [
				W("div", DO, [(V(), H(q, null, z(c, (t, n) => W("label", { key: n }, [G(N(t), 1), L(W("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, OO), [[vc, p.value[n]]])])), 64))]),
				n[6] ||= W("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				W("datalist", kO, [(V(!0), H(q, null, z(p.value.entities, (e, t) => (V(), H("option", {
					value: e.id,
					key: t
				}, N(e.name), 9, AO))), 128))]),
				(V(!0), H(q, null, z(p.value.entities, (e, t) => (V(), H("fieldset", {
					class: "entity",
					key: t
				}, [
					W("legend", null, "实体 " + N(t + 1), 1),
					W("div", jO, [(V(), H(q, null, z(l, (t, n) => W("label", { key: n }, [G(N(t), 1), L(W("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, MO), [[mc, e[n]]])])), 64)), W("label", null, [n[3] ||= G("别名（每行一个，可选）", -1), L(W("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, NO), [[mc, e.aliases]])])]),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, PO)
				]))), 128)),
				W("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(V(!0), H(q, null, z(p.value.passages, (e, t) => (V(), H("fieldset", {
					class: "passage",
					key: t
				}, [
					W("legend", null, "证据段落 " + N(t + 1), 1),
					W("div", FO, [W("label", null, [n[4] ||= G("章节或页码", -1), L(W("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, IO), [[mc, e.section]])]), W("label", null, [n[5] ||= G("段落类型", -1), L(W("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(V(), H(q, null, z(s, (e, t) => W("option", {
						key: t,
						value: t
					}, N(e), 9, RO)), 64))], 40, LO), [[_c, e.kind]])])]),
					(V(), H(q, null, z(u, (t, n) => W("label", { key: n }, [G(N(t), 1), L(W("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, zO), [[mc, e[n]]])])), 64)),
					(V(!0), H(q, null, z(e.relations, (t, n) => (V(), H("fieldset", {
						class: "relation",
						key: n
					}, [
						W("legend", null, "关系 " + N(n + 1), 1),
						W("div", BO, [(V(), H(q, null, z(d, (e, n) => W("label", { key: n }, [G(N(e), 1), L(W("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, VO), [[mc, t[n]]])])), 64))]),
						W("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, HO)
					]))), 128)),
					W("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, UO),
					W("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, WO)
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
			], 544), [[Xs, !i.value]]),
			L(W("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Xs, i.value], [mc, a.value]]),
			W("p", GO, N(o.value), 1),
			W("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, EO));
	}
};
// src/BatchOutcome.vue
X();
var qO = { class: "batch-outcome" }, JO = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, YO = { "data-batch-count": "created" }, XO = { "data-batch-count": "rejected" }, ZO = { "data-batch-count": "skipped" }, QO = {
	key: 0,
	class: "muted"
}, $O = {
	key: 1,
	class: "batch-section"
}, ek = { class: "batch-items" }, tk = { key: 0 }, nk = { key: 1 }, rk = ["title"], ik = {
	key: 2,
	class: "batch-section"
}, ak = { class: "batch-items" }, ok = {
	key: 0,
	class: "reason"
}, sk = {
	key: 3,
	class: "batch-section"
}, ck = { class: "batch-items" }, lk = { class: "reason" }, uk = /*#__PURE__*/ Ab({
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
		let t = e, n = Y(() => SO(t.result || {}));
		return (t, r) => (V(), H("div", qO, [
			W("div", JO, [
				W("span", null, [W("b", YO, N(n.value.createdCount), 1), G(" " + N(e.createdLabel), 1)]),
				W("span", null, [W("b", XO, N(n.value.rejectedCount), 1), r[0] ||= G(" 已拒绝", -1)]),
				W("span", null, [W("b", ZO, N(n.value.skippedCount), 1), r[1] ||= G(" 已跳过", -1)])
			]),
			n.value.total ? K("", !0) : (V(), H("p", QO, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (V(), H("div", $O, [r[2] ||= W("h4", null, "已创建", -1), W("ul", ek, [(V(!0), H(q, null, z(n.value.ids, (t) => (V(), H("li", { key: t }, [e.createdMeta[t] ? (V(), H("span", tk, [G(N(e.createdMeta[t].source) + " ", 1), W("small", null, "v" + N(e.createdMeta[t].version), 1)])) : (V(), H("span", nk, "修订")), W("code", {
				class: "digest",
				title: t
			}, N(t), 9, rk)]))), 128))])])) : K("", !0),
			n.value.rejectedCount ? (V(), H("div", ik, [r[3] ||= W("h4", null, "已拒绝", -1), W("ul", ak, [(V(!0), H(q, null, z(n.value.rejected, (e) => (V(), H("li", { key: e.source }, [
				W("b", null, N(e.source), 1),
				(V(!0), H(q, null, z(e.reasons, (e) => (V(), H("span", {
					key: e.code,
					class: "reason"
				}, [G(N(e.label) + " ", 1), W("code", null, N(e.code), 1)]))), 128)),
				e.reasons.length ? K("", !0) : (V(), H("span", ok, "未提供原因"))
			]))), 128))])])) : K("", !0),
			n.value.skippedCount ? (V(), H("div", sk, [r[4] ||= W("h4", null, "已跳过", -1), W("ul", ck, [(V(!0), H(q, null, z(n.value.skipped, (e) => (V(), H("li", { key: e.source }, [W("b", null, N(e.source), 1), W("span", lk, [G(N(e.label) + " ", 1), W("code", null, N(e.reason), 1)])]))), 128))])])) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]);
// src/AdminJobs.vue
X();
var dk = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, fk = { class: "row job-controls" }, pk = ["disabled"], mk = ["disabled"], hk = ["disabled"], gk = ["disabled"], _k = ["disabled"], vk = ["disabled"], yk = ["disabled"], bk = {
	key: 0,
	class: "warn"
}, xk = {
	key: 1,
	role: "alert",
	class: "warn"
}, Sk = {
	key: 2,
	role: "alert",
	class: "line"
}, Ck = {
	key: 3,
	class: "muted"
}, wk = {
	key: 4,
	id: "jobs-loaded"
}, Tk = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, Ek = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, Dk = ["data-job-id"], Ok = { class: "spread" }, kk = { class: "row" }, Ak = { class: "tag" }, jk = {
	key: 0,
	class: "warn"
}, Mk = { key: 0 }, Nk = {
	key: 0,
	class: "warn"
}, Pk = {
	key: 2,
	class: "muted"
}, Fk = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, Ik = ["disabled"], Lk = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, Rk = {
	key: 7,
	class: "muted"
}, zk = /*#__PURE__*/ Ab({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = qy(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ P([]), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(!1), h = /* @__PURE__ */ P(""), g = /* @__PURE__ */ P(""), _ = /* @__PURE__ */ P(!1), v = /* @__PURE__ */ P(!1), y = /* @__PURE__ */ P(""), b = /* @__PURE__ */ P(0), x = /* @__PURE__ */ P(""), S = /* @__PURE__ */ P(), C = /* @__PURE__ */ P({}), w = /* @__PURE__ */ P([]), T = /* @__PURE__ */ P(!1), E = (e) => e.state === "queued" || e.state === "running", D = Y(() => d.value.filter(E).length), ee = Y(() => d.value.map((e) => ({
			...e,
			summary: TO(e)
		})));
		function O() {
			s && clearTimeout(s), s = null;
		}
		function k(e = 2e3) {
			r.disposed || _.value || (O(), s = r.timeout(() => {
				s = null, re();
			}, e));
		}
		function A() {
			_.value = !0, O(), i.cancel(), p.value = !1, m.value = !1;
		}
		function j() {
			_.value = !1, re();
		}
		async function M(e) {
			let t = e.filter((e) => !C.value[e]);
			if (!t.length) {
				w.value = [];
				return;
			}
			let n = o.start();
			T.value = !0;
			try {
				let { meta: e, failed: r } = await CO(t, (e, t) => Q("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
				if (!n.current()) return;
				C.value = {
					...C.value,
					...e
				}, w.value = r;
			} finally {
				n.current() && (T.value = !1), n.end();
			}
		}
		async function te(e) {
			let t = e.flatMap((e) => e.state === "succeeded" && Array.isArray(e.result?.drafts) ? e.result.drafts : []).filter((e) => !C.value[e]);
			t.length ? await M(t) : w.value = [];
		}
		function ne() {
			!T.value && w.value.length && M([...w.value]);
		}
		async function re(e = !1) {
			e || O();
			let t = i.start();
			f.value ? m.value = !0 : p.value = !0;
			try {
				let r = await Wy(() => Q("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? k(2e3) : O(), te(r);
			} catch (e) {
				if (Ly(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && k(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : Uy(u, e, {
					base: 2e3,
					max: 8e3
				}))) : h.value = e.status === 404 ? "当前后端暂不支持后台任务接口，请升级到包含后台任务的版本。" : e.message;
			} finally {
				t.current() && (p.value = !1, m.value = !1), t.end();
			}
		}
		function ie(e) {
			l = Date.now() + e, b.value = Math.max(1, Math.ceil(e / 1e3)), c && clearInterval(c), c = setInterval(() => {
				b.value = Math.max(0, Math.ceil((l - Date.now()) / 1e3)), b.value || (clearInterval(c), c = null);
			}, 250);
		}
		async function ae(e) {
			if (v.value) return;
			if (b.value > 0) {
				y.value = `维护队列已满，约 ${b.value} 秒后再试。`;
				return;
			}
			y.value = "";
			let t = { kind: e };
			if (e === "import") try {
				t.drafts = xO(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await Q("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), tb(e === "import" ? "已提交导入任务" : "已提交维护任务"), k(600);
			} catch (e) {
				if (Ly(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && ie(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function oe(e) {
			try {
				let t = await wO(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return Ra(() => re(!0)), Ha(() => {
			c && clearInterval(c), O(), r.dispose();
		}), (e, t) => (V(), H("details", dk, [
			W("summary", null, "后台任务与维护反馈 · " + N(D.value) + " 项进行中", 1),
			t[8] ||= W("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			W("div", fk, [
				W("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: oe
				}, null, 40, pk),
				W("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => ae("import")
				}, " 提交导入任务 ", 8, mk),
				W("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => ae("vectors")
				}, " 构建向量 ", 8, hk),
				W("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => ae("graph")
				}, " 同步图谱任务 ", 8, gk),
				W("button", {
					type: "button",
					onClick: j,
					disabled: m.value
				}, "刷新任务", 8, _k),
				_.value ? (V(), H("button", {
					key: 1,
					type: "button",
					onClick: j
				}, "继续刷新")) : (V(), H("button", {
					key: 0,
					type: "button",
					onClick: A,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, vk))
			]),
			L(W("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, yk), [[mc, x.value]]),
			b.value ? (V(), H("p", bk, "维护队列已满，约 " + N(b.value) + " 秒后可重试。", 1)) : K("", !0),
			y.value ? (V(), H("p", xk, N(y.value), 1)) : K("", !0),
			h.value ? (V(), H("div", Sk, [W("p", null, N(h.value), 1), W("button", {
				type: "button",
				onClick: t[4] ||= (e) => re(!0)
			}, "重试")])) : K("", !0),
			!f.value && !h.value && p.value ? (V(), H("p", Ck, "正在读取后台任务…")) : K("", !0),
			f.value ? (V(), H("div", wk, [d.value.length ? (V(), H("div", Ek, [(V(!0), H(q, null, z(ee.value, (e) => (V(), H("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [W("div", Ok, [W("div", kk, [W("span", Ak, N(F(hO)[e.state] || e.state), 1), W("b", null, N(F(gO)[e.kind] || e.kind), 1)]), W("small", null, N(new Date(e.created).toLocaleString()) + " · " + N(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (V(), H("p", jk, [G(" 失败：" + N(F(_O)[e.error] || e.error || "未知错误"), 1), e.error ? (V(), H("code", Mk, N(e.error), 1)) : K("", !0)])) : e.summary?.import ? (V(), H(q, { key: 1 }, [e.summary.empty ? (V(), H("p", Nk, N(e.summary.text), 1)) : K("", !0), J(uk, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (V(), H("p", Pk, N(e.summary.text), 1)) : K("", !0)], 8, Dk))), 128))])) : (V(), H("p", Tk, "暂无后台任务。"))])) : K("", !0),
			w.value.length ? (V(), H("p", Fk, [G(" 有 " + N(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), W("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: ne
			}, N(T.value ? "正在重试…" : "重试读取来源信息"), 9, Ik)])) : K("", !0),
			g.value && f.value ? (V(), H("div", Lk, [
				t[5] ||= W("b", null, "任务刷新中断：", -1),
				G(N(g.value), 1),
				t[6] ||= W("br", null, null, -1),
				t[7] ||= W("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				W("button", {
					type: "button",
					onClick: j
				}, "立即刷新")
			])) : K("", !0),
			_.value ? (V(), H("p", Rk, "已暂停自动刷新，后台任务仍在运行。")) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]);
// src/AdminSourceApproval.vue
X();
var Bk = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, Vk = { class: "spread" }, Hk = ["disabled"], Uk = {
	key: 0,
	class: "muted"
}, Wk = {
	key: 1,
	role: "alert",
	class: "line"
}, Gk = { class: "contract-top" }, Kk = {
	id: "contract-list",
	class: "list contract-list"
}, qk = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], Jk = { class: "tag" }, Yk = { key: 0 }, Xk = {
	key: 0,
	id: "contract-active"
}, Zk = { class: "spread" }, Qk = { class: "muted" }, $k = { class: "tag" }, eA = { key: 0 }, tA = {
	key: 0,
	role: "alert",
	class: "warn"
}, nA = {
	key: 1,
	class: "muted"
}, rA = { key: 2 }, iA = {
	id: "contract-review-log",
	class: "review-log"
}, aA = { class: "tag" }, oA = {
	key: 3,
	class: "muted"
}, sA = { id: "contract-review" }, cA = { class: "row" }, lA = ["disabled"], uA = ["disabled"], dA = {
	key: 1,
	class: "muted"
}, fA = { class: "spread" }, pA = { key: 0 }, mA = {
	key: 1,
	class: "tag"
}, hA = {
	key: 2,
	class: "tag"
}, gA = { class: "muted" }, _A = { id: "contract-digest" }, vA = {
	key: 0,
	class: "muted"
}, yA = { class: "contract-fields" }, bA = { for: "contract-source-type" }, xA = ["disabled"], SA = { for: "contract-edition" }, CA = ["disabled"], wA = { for: "contract-responsible" }, TA = ["disabled"], EA = { class: "check-label" }, DA = ["disabled"], OA = { for: "contract-license" }, kA = ["disabled"], AA = ["for"], jA = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], MA = ["for"], NA = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], PA = ["for"], FA = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], IA = {
	key: 0,
	class: "muted"
}, LA = { class: "row" }, RA = ["disabled"], zA = ["disabled"], BA = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, VA = { key: 0 }, HA = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, UA = {
	key: 1,
	class: "muted"
}, WA = { id: "contract-batch-import" }, GA = ["disabled"], KA = ["disabled"], qA = { class: "row" }, JA = ["disabled"], YA = {
	key: 0,
	role: "alert",
	class: "warn"
}, XA = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, ZA = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, QA = ["disabled"], $A = /*#__PURE__*/ Ab({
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
		let n = e, r = t, i = qy();
		Ha(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ P([]), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(!1), h = /* @__PURE__ */ P(""), g = /* @__PURE__ */ P(null), _ = /* @__PURE__ */ P(""), v = /* @__PURE__ */ P(""), y = /* @__PURE__ */ P(null), b = /* @__PURE__ */ P(""), x = /* @__PURE__ */ P({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ P(""), C = /* @__PURE__ */ P(!1), w = /* @__PURE__ */ P(""), T = /* @__PURE__ */ P(null), E = /* @__PURE__ */ P({}), D = /* @__PURE__ */ P([]), ee = /* @__PURE__ */ P(!1), O = "", k = Y(() => l.value.find((e) => e.digest === n.digest)), A = Y(() => l.value.find((e) => e.digest === v.value) || k.value);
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
			y.value = null, h.value = "", b.value = "", O = "";
		}
		R([() => n.digest, () => k.value?.digest], () => {
			s.cancel(), v.value = "", M();
		}, { immediate: !0 }), R(x, () => {
			O && JSON.stringify(re()) !== O && (y.value = null);
		}, { deep: !0 });
		async function te(e = !1) {
			e && (d.value = !0);
			let t = a.start();
			try {
				let e = await Wy(() => Q("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (Ly(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function ne(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await Q("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!Ly(e) && t.current() && (_.value = e.message);
			} finally {
				t.end();
			}
		}
		R(A, (e) => {
			e ? ne(e) : g.value = null;
		}, { immediate: !0 });
		function re() {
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
		async function ie(e, t, n) {
			let r = s.start();
			try {
				return await Q(t, n, void 0, { signal: r.signal });
			} finally {
				r.end();
			}
		}
		async function ae() {
			if (m.value || !n.article?.source) return;
			m.value = !0, h.value = "";
			let e = re(), t = JSON.stringify(e);
			try {
				let n = await ie("preflight", "/api/admin/source-contracts/preflight", e);
				if (JSON.stringify(re()) !== t) {
					h.value = "表单已更改，请重新预检。";
					return;
				}
				y.value = n, O = t, tb(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				Ly(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
			} finally {
				m.value = !1;
			}
		}
		async function oe() {
			if (m.value || !n.article?.source) return;
			let e = n.article, t = n.digest;
			m.value = !0, h.value = "";
			try {
				let r = await ie("register", "/api/admin/source-contracts", re());
				if (n.article !== e || n.digest !== t) return;
				v.value = r.digest, tb("来源契约已登记，等待审核"), await te();
			} catch (e) {
				Ly(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function se(e) {
			let t = A.value;
			if (m.value || !t) return;
			let n = t.source, r = t.digest;
			m.value = !0, h.value = "";
			try {
				if (await ie("review", "/api/admin/source-contracts/" + encodeURIComponent(n) + "/" + encodeURIComponent(r) + "/review", {
					decision: e,
					note: b.value
				}), A.value?.source !== n || A.value?.digest !== r) return;
				tb(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await te();
			} catch (e) {
				Ly(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function ce(e) {
			try {
				let t = await wO(e);
				if (t == null) return;
				S.value = t, w.value = "";
			} catch {
				w.value = "无法读取这个 JSON 文件。";
			}
		}
		async function le(e, t) {
			if (!e.length) {
				D.value = [];
				return;
			}
			let { meta: n, failed: r } = await CO(e, (e, t) => Q("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
			t?.aborted || (E.value = {
				...E.value,
				...n
			}, D.value = r);
		}
		async function ue() {
			if (ee.value || !D.value.length) return;
			ee.value = !0;
			let e = c.start();
			try {
				await le([...D.value], e.signal);
			} finally {
				ee.value = !1, e.end();
			}
		}
		async function de() {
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
				let n = await Q("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await le(n.created, t.signal), !t.current()))) return;
				tb("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!Ly(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return Ra(() => te(!0)), (e, t) => (V(), H("section", Bk, [W("div", Vk, [t[13] ||= W("div", null, [W("h3", { id: "source-approval-title" }, "来源审批与批次导入"), W("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), W("button", {
			type: "button",
			onClick: t[0] ||= (e) => te(!0),
			disabled: d.value
		}, "刷新契约", 8, Hk)]), d.value && !u.value ? (V(), H("p", Uk, "正在读取来源契约…")) : f.value ? (V(), H("div", Wk, [W("p", null, N(f.value), 1), W("button", {
			type: "button",
			onClick: t[1] ||= (e) => te(!0)
		}, "重试")])) : (V(), H(q, { key: 2 }, [
			W("div", Gk, [W("div", null, [t[15] ||= W("h4", null, "契约列表", -1), W("div", Kk, [(V(!0), H(q, null, z(l.value, (e) => (V(), H("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": A.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [W("span", null, [
				W("b", null, N(e.source), 1),
				t[14] ||= G(),
				W("small", null, N(e.digest.slice(0, 12)) + "…", 1)
			]), W("span", Jk, N(F(pb)[e.review_status] || e.review_status), 1)], 8, qk))), 128)), l.value.length ? K("", !0) : (V(), H("small", Yk, "暂无来源契约"))])]), W("div", null, [A.value ? (V(), H("div", Xk, [
				W("div", Zk, [W("h4", null, N(A.value.source) + " · " + N(A.value.digest.slice(0, 12)) + "…", 1), v.value ? (V(), H("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : K("", !0)]),
				W("p", Qk, [
					t[16] ||= G(" 审核状态：", -1),
					W("span", $k, N(F(pb)[A.value.review_status] || A.value.review_status), 1),
					A.value.reviewer ? (V(), H("span", eA, " · 审核人 " + N(A.value.reviewer), 1)) : K("", !0)
				]),
				_.value ? (V(), H("p", tA, N(_.value), 1)) : K("", !0),
				g.value?.declaration ? (V(), H("p", nA, [
					G(" 授权范围：" + N(g.value.declaration.license_scope), 1),
					t[17] ||= W("br", null, null, -1),
					G("版次：" + N(g.value.declaration.edition) + " · 责任人：" + N(g.value.declaration.responsible), 1)
				])) : K("", !0),
				g.value?.review_log?.length ? (V(), H("div", rA, [t[18] ||= W("h5", null, "审批记录", -1), W("ul", iA, [(V(!0), H(q, null, z(g.value.review_log, (e) => (V(), H("li", { key: e.id }, [
					W("span", aA, N(F(pb)[e.decision] || e.decision), 1),
					W("small", null, N(e.reviewer) + " · " + N(e.at), 1),
					W("p", null, N(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (V(), H("p", oA, "暂无审批记录")) : K("", !0),
				W("div", sA, [L(W("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[mc, b.value]]), W("div", cA, [W("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => se("approved")
				}, " 审核通过 ", 8, lA), W("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => se("rejected")
				}, " 退回契约 ", 8, uA)])])
			])) : (V(), H("p", dA, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= W("hr", null, null, -1),
			n.article?.source ? (V(), H(q, { key: 0 }, [
				W("div", fA, [W("h4", null, [
					G(" 当前修订 · " + N(n.article.source) + " ", 1),
					n.version ? (V(), H("small", pA, "v" + N(n.version), 1)) : K("", !0),
					k.value ? (V(), H("span", mA, N(F(pb)[k.value.review_status] || k.value.review_status), 1)) : (V(), H("span", hA, "未登记契约"))
				]), W("span", gA, [t[19] ||= G("摘要 ", -1), W("code", _A, N(n.digest || "（保存后生成）"), 1)])]),
				k.value ? (V(), H("p", vA, [t[20] ||= G(" 这一内容摘要已有契约。 ", -1), W("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = k.value.digest
				}, "查看或审核")])) : K("", !0),
				W("form", {
					id: "contract-form",
					onSubmit: xc(ae, ["prevent"])
				}, [
					W("div", yA, [
						W("label", bA, [t[22] ||= G(" 来源类型 ", -1), L(W("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [Li("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, xA), [[_c, x.value.source_type]])]),
						W("label", SA, [t[23] ||= G(" 版次 ", -1), L(W("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, CA), [[mc, x.value.edition]])]),
						W("label", wA, [t[24] ||= G(" 来源责任人 ", -1), L(W("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, TA), [[mc, x.value.responsible]])]),
						W("label", EA, [L(W("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, DA), [[hc, x.value.publication_allowed]]), t[25] ||= G(" 允许公开发布 ", -1)])
					]),
					W("label", OA, [t[26] ||= G(" 授权范围 ", -1), L(W("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, kA), [[mc, x.value.license_scope]])]),
					W("fieldset", null, [
						t[27] ||= W("legend", null, "逐段出处", -1),
						t[28] ||= W("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(V(!0), H(q, null, z(x.value.locations, (e, t) => (V(), H("div", {
							key: t,
							class: "contract-location"
						}, [
							W("b", null, "第 " + N(t + 1) + " 段", 1),
							W("label", { for: "contract-chapter-" + t }, [G(" 第 " + N(t + 1) + " 段章节 ", 1), L(W("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, jA), [[mc, e.chapter]])], 8, AA),
							W("label", { for: "contract-page-" + t }, [G(" 第 " + N(t + 1) + " 段页码 ", 1), L(W("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, NA), [[mc, e.page]])], 8, MA),
							W("label", { for: "contract-locator-" + t }, [G(" 第 " + N(t + 1) + " 段原文定位 ", 1), L(W("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, FA), [[mc, e.locator]])], 8, PA)
						]))), 128)),
						x.value.locations.length ? K("", !0) : (V(), H("p", IA, "该修订没有段落，无法登记逐段出处。"))
					]),
					W("div", LA, [W("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, RA), W("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: oe
					}, " 登记来源契约 ", 8, zA)])
				], 32),
				y.value ? (V(), H("div", BA, [y.value.ready ? (V(), H("p", VA, [...t[29] ||= [W("b", null, "预检通过。", -1), G("可以登记来源契约；登记后仍需审核。", -1)]])) : (V(), H(q, { key: 1 }, [W("p", null, [W("b", null, "预检未通过（" + N(y.value.reasons.length) + " 项）", 1)]), W("ul", null, [(V(!0), H(q, null, z(y.value.reasons, (e) => (V(), H("li", { key: e }, [G(N(F(vO)(e)) + " ", 1), W("code", null, N(e), 1)]))), 128))])], 64))])) : K("", !0),
				h.value ? (V(), H("p", HA, N(h.value), 1)) : K("", !0)
			], 64)) : (V(), H("p", UA, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= W("hr", null, null, -1),
			W("section", WA, [
				t[30] ||= W("h4", null, "来源契约批次导入", -1),
				t[31] ||= W("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				W("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: ce
				}, null, 40, GA),
				L(W("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, KA), [[mc, S.value]]),
				W("div", qA, [W("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: de
				}, N(C.value ? "正在导入…" : "导入来源契约批次"), 9, JA)]),
				w.value ? (V(), H("p", YA, N(w.value), 1)) : K("", !0),
				T.value ? (V(), H("div", XA, [J(uk, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (V(), H("p", ZA, [G(" 有 " + N(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), W("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: ee.value,
					onClick: ue
				}, N(ee.value ? "正在重试…" : "重试读取来源信息"), 9, QA)])) : K("", !0)])) : K("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]);
// src/Admin.vue
X();
var ej = { class: "admin-view" }, tj = { class: "row" }, nj = ["disabled"], rj = ["disabled"], ij = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, aj = ["disabled"], oj = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, sj = { class: "stack" }, cj = { class: "panel" }, lj = { class: "list" }, uj = ["data-open", "onClick"], dj = { class: "tag" }, fj = { key: 0 }, pj = { class: "panel" }, mj = {
	id: "published-list",
	class: "list"
}, hj = ["data-open", "onClick"], gj = { key: 0 }, _j = {
	class: "panel",
	id: "archive"
}, vj = { class: "list" }, yj = ["data-open", "onClick"], bj = { key: 0 }, xj = { class: "stack" }, Sj = {
	key: 0,
	class: "loading"
}, Cj = { class: "spread" }, wj = { class: "tag" }, Tj = { class: "row" }, Ej = ["data-open", "onClick"], Dj = { class: "twocol line" }, Oj = { class: "muted" }, kj = { key: 1 }, Aj = {
	key: 0,
	class: "muted"
}, jj = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, Mj = {
	key: 2,
	class: "muted"
}, Nj = {
	key: 3,
	class: "muted"
}, Pj = { class: "row" }, Fj = ["disabled"], Ij = ["disabled"], Lj = { key: 5 }, Rj = { class: "tag" }, zj = ["disabled"], Bj = ["disabled"], Vj = ["disabled"], Hj = {
	key: 9,
	class: "muted"
}, Uj = { class: "panel" }, Wj = { class: "list" }, Gj = ["data-open", "onClick"], Kj = { key: 1 }, qj = {
	key: 1,
	class: "panel line",
	role: "alert"
}, Jj = ["disabled"], Yj = {
	key: 2,
	class: "loading"
}, Xj = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ P(!1), n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ wt(null), s = /* @__PURE__ */ wt(null), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(!0), d = /* @__PURE__ */ P(""), f = qy(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = Y(() => o.value?.sources.map((e) => ({
			...e,
			match: xb(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = Y(() => v.value.filter((e) => e.match.includes(xb(r.value)))), b = Y(() => s.value?.current), x = Y(() => b.value?.state === "draft");
		Ha(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			Ly(e) || (e.status === 401 && (o.value = null, s.value = null), nb(e));
		}
		async function C(e = !1) {
			let t = p.start();
			try {
				let [e, n, r, i] = await Wy(() => Promise.all([
					Q("/api/admin/sources", void 0, void 0, { signal: t.signal }),
					Q("/api/revisions?limit=200", void 0, void 0, { signal: t.signal }),
					Q("/api/admin/audit", void 0, void 0, { signal: t.signal }),
					Q("/api/admin/sources?withdrawn=true", void 0, void 0, { signal: t.signal })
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
				if (Ly(e) || !t.current()) return !1;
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
				let n = (t) => Q(t, void 0, void 0, { signal: e.signal }), [r, o] = await Promise.all([n("/api/revisions/" + t.id), n("/api/sources/" + t.article.source + "/history")]), c = o.find((e) => e.state === "published"), l = c?.id || null, u = l ? (await n("/api/revisions/" + l)).article : null;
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
			let t = qy();
			g.add(t);
			let r = t.channel().start(), o = ++_;
			c.value = !0, s.value = null, n.value = "", i.value = !1, a.value = "";
			try {
				let t = e ? await Q("/api/revisions/" + e, void 0, void 0, { signal: r.signal }) : null, n = t?.article || {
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
				}, i = e ? await Q("/api/sources/" + n.source + "/history", void 0, void 0, { signal: r.signal }) : [], a = i.find((e) => e.state === "published")?.id || null, u = a ? (await Q("/api/revisions/" + a, void 0, void 0, { signal: r.signal })).article : null;
				if (!r.current() || o !== _) return;
				s.value = {
					current: t,
					article: n,
					history: i,
					base: a,
					live: u,
					id: e,
					ticket: o
				}, c.value = !1, await Rn(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || Ly(e)) return;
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
					if (await Q("/api/admin/graph/sync", {}, void 0, { signal: u.signal }), !u.current()) return;
					await Tb(), u.current() && tb("已同步图谱");
					return;
				}
				if (e === "logout") {
					await ub(), _++;
					for (let e of g) e.dispose();
					g.clear(), p.cancel(), s.value = null, o.value = null, d.value = "", r.value = "", c.value = !1;
					return;
				}
				if (!l || i.value && e !== "save") return;
				let t = l.id;
				if (e === "save") {
					if (l.id && a.source !== l.article.source) throw Error("修订不能改变来源编号，请用新增资料");
					t = (await Q("/api/revisions", {
						base_revision: l.base,
						article: a
					}, void 0, { signal: u.signal })).revision;
				} else if (["approved", "rejected"].includes(e)) await Q("/api/revisions/" + t + "/review", {
					decision: e,
					note: n.value
				}, void 0, { signal: u.signal });
				else if ([
					"publish",
					"withdraw",
					"rollback"
				].includes(e)) {
					if (e === "rollback") {
						if (ib.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!bO(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + (pb[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await Q("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && (await Tb(), await kb({ force: !0 }).catch(() => {})), u.current() && tb("操作已记录");
			} catch (e) {
				u.current() && !Ly(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (V(), H("div", ej, [o.value ? (V(), H(q, { key: 0 }, [
			f[22] ||= W("div", { class: "heading" }, [W("h1", null, "资料维护"), W("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			W("div", tj, [
				W("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [J(F(Dl), { size: 16 }), f[12] ||= G("新增资料", -1)]),
				W("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [J(F(Ol), { size: 15 }), f[13] ||= G("同步 Neo4j", -1)], 8, nj),
				W("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [J(F(yl), { size: 15 }), f[14] ||= G("退出登录 ", -1)], 8, rj)
			]),
			d.value ? (V(), H("div", ij, [
				f[15] ||= W("b", null, "维护资料加载失败：", -1),
				G(N(d.value) + " ", 1),
				W("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, aj)
			])) : K("", !0),
			J(zk, { onChanged: T }),
			W("div", oj, [W("aside", sj, [
				W("div", cj, [f[16] ||= W("h3", null, "修订队列", -1), W("div", lj, [(V(!0), H(q, null, z(o.value.drafts, (e) => (V(), H("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [G(N(e.source) + " v" + N(e.version) + " ", 1), W("span", dj, N(F(pb)[e.review] || e.review), 1)], 8, uj))), 128)), o.value.drafts.length ? K("", !0) : (V(), H("small", fj, "暂无草稿"))])]),
				W("div", pj, [
					f[17] ||= W("h3", null, "发布中的来源", -1),
					L(W("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[mc, r.value]]),
					W("div", mj, [(V(!0), H(q, null, z(y.value, (e) => (V(), H("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [G(N(e.source) + " ", 1), W("small", null, "v" + N(e.version) + " →", 1)], 8, hj))), 128)), y.value.length ? K("", !0) : (V(), H("small", gj, "暂无匹配来源"))])
				]),
				W("div", _j, [f[18] ||= W("h3", null, "已下架的来源", -1), W("div", vj, [(V(!0), H(q, null, z(o.value.archive, (e) => (V(), H("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [G(N(e.source) + " ", 1), W("small", null, "v" + N(e.version) + " →", 1)], 8, yj))), 128)), o.value.archive.length ? K("", !0) : (V(), H("small", bj, "暂无下架资料"))])])
			]), W("div", xj, [
				W("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (V(), H("p", Sj, "正在读取所选版本…")) : s.value ? (V(), H(q, { key: 1 }, [
					W("div", Cj, [W("h2", null, N(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), W("span", wj, N(F(pb)[b.value?.state] || "待录入"), 1)]),
					W("div", Tj, [(V(!0), H(q, null, z(s.value.history, (e) => (V(), H("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + N(e.version) + " " + N(F(pb)[e.state]), 9, Ej))), 128))]),
					W("div", Dj, [(V(!0), H(q, null, z([s.value.live, b.value?.article], (e, t) => (V(), H("div", { key: t }, [W("h3", null, N(t ? "选定版本" : "当前发布内容"), 1), e ? (V(), H(q, { key: 0 }, [
						G(N(e.title) + " ", 1),
						W("p", Oj, N(e.entities.length) + " 个实体，" + N(e.passages.length) + " 个段落，" + N(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(V(!0), H(q, null, z(e.passages, (e) => (V(), H("p", { key: e.section }, N(e.summary), 1))), 128))
					], 64)) : (V(), H("p", kj, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (V(), H("p", Aj, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : K("", !0),
					(V(), U(KO, {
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
					a.value ? (V(), H("p", jj, N(a.value), 1)) : K("", !0),
					i.value ? (V(), H("p", Mj, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (V(), H("p", Nj, "审核与发布仅针对已保存的 v" + N(b.value.version) + "。", 1)) : K("", !0),
					x.value && !b.value.review ? (V(), H(q, { key: 4 }, [L(W("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[mc, n.value]]), W("div", Pj, [W("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, Fj), W("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, Ij)])], 64)) : K("", !0),
					b.value?.review ? (V(), H("p", Lj, [W("span", Rj, N(F(pb)[b.value.review.decision]), 1), G("　" + N(b.value.review.note), 1)])) : K("", !0),
					x.value && b.value.review?.decision === "approved" ? (V(), H("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, zj)) : K("", !0),
					b.value?.state === "published" ? (V(), H("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, Bj)) : K("", !0),
					F(ib)?.role === "admin" && F(bO)(b.value?.state) ? (V(), H("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, Vj)) : K("", !0),
					F(bO)(b.value?.state) ? (V(), H("p", Hj, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : K("", !0)
				], 64)) : (V(), H(q, { key: 2 }, [f[19] ||= W("h2", null, "选择要维护的版本", -1), f[20] ||= W("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				J($A, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				W("section", Uj, [f[21] ||= W("h3", null, "最近操作", -1), W("div", Wj, [(V(!0), H(q, null, z(o.value.log, (e, t) => (V(), H("div", {
					class: "spread",
					key: t
				}, [W("small", null, N(e.at) + " UTC　" + N(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (V(), H("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, N(e.action) + " · " + N(e.target.slice(0, 8)), 9, Gj)) : (V(), H("span", Kj, N(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (V(), H("div", qj, [
			f[23] ||= W("h2", null, "维护资料加载失败", -1),
			W("p", null, N(d.value), 1),
			W("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, N(u.value ? "正在重试…" : "重试"), 9, Jj)
		])) : (V(), H("div", Yj, "正在加载维护资料…"))]));
	}
};
// node_modules/@tanstack/table-core/build/lib/index.mjs
function Zj(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Qj(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: Zj(n, t[e])
		}));
	};
}
function $j(e) {
	return e instanceof Function;
}
function eM(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "number");
}
function tM(e, t) {
	let n = [], r = (e) => {
		e.forEach((e) => {
			n.push(e);
			let i = t(e);
			i != null && i.length && r(i);
		});
	};
	return r(e), n;
}
function $(e, t, n) {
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
function nM(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
function rM(e, t, n, r) {
	let i = {
		id: `${t.id}_${n.id}`,
		row: t,
		column: n,
		getValue: () => t.getValue(r),
		renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
		getContext: $(() => [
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
		}), nM(e.options, "debugCells", "cell.getContext"))
	};
	return e._features.forEach((r) => {
		r.createCell == null || r.createCell(i, n, t, e);
	}, {}), i;
}
function iM(e, t, n, r) {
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
		getFlatColumns: $(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], nM(e.options, "debugColumns", "column.getFlatColumns")),
		getLeafColumns: $(() => [e._getOrderColumnsFn()], (e) => {
			var t;
			return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
		}, nM(e.options, "debugColumns", "column.getLeafColumns"))
	};
	for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
	return c;
}
var aM = "debugHeaders";
function oM(e, t, n) {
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
var sM = { createTable: (e) => {
	e.getHeaderGroups = $(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return cM(t, [
			...a,
			...s,
			...o
		], e);
	}, nM(e.options, aM, "getHeaderGroups")), e.getCenterHeaderGroups = $(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), cM(t, n, e, "center")), nM(e.options, aM, "getCenterHeaderGroups")), e.getLeftHeaderGroups = $(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => cM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), nM(e.options, aM, "getLeftHeaderGroups")), e.getRightHeaderGroups = $(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => cM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), nM(e.options, aM, "getRightHeaderGroups")), e.getFooterGroups = $(() => [e.getHeaderGroups()], (e) => [...e].reverse(), nM(e.options, aM, "getFooterGroups")), e.getLeftFooterGroups = $(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), nM(e.options, aM, "getLeftFooterGroups")), e.getCenterFooterGroups = $(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), nM(e.options, aM, "getCenterFooterGroups")), e.getRightFooterGroups = $(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), nM(e.options, aM, "getRightFooterGroups")), e.getFlatHeaders = $(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), nM(e.options, aM, "getFlatHeaders")), e.getLeftFlatHeaders = $(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), nM(e.options, aM, "getLeftFlatHeaders")), e.getCenterFlatHeaders = $(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), nM(e.options, aM, "getCenterFlatHeaders")), e.getRightFlatHeaders = $(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), nM(e.options, aM, "getRightFlatHeaders")), e.getCenterLeafHeaders = $(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), nM(e.options, aM, "getCenterLeafHeaders")), e.getLeftLeafHeaders = $(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), nM(e.options, aM, "getLeftLeafHeaders")), e.getRightLeafHeaders = $(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), nM(e.options, aM, "getRightLeafHeaders")), e.getLeafHeaders = $(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), nM(e.options, aM, "getLeafHeaders"));
} };
function cM(e, t, n, r) {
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
				let i = oM(n, c, {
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
	s(t.map((e, t) => oM(n, e, {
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
var lM = (e, t, n, r, i, a, o) => {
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
		getLeafRows: () => tM(s.subRows, (e) => e.subRows),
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
		getAllCells: $(() => [e.getAllLeafColumns()], (t) => t.map((t) => rM(e, s, t, t.id)), nM(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: $(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), nM(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, uM = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, dM = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
dM.autoRemove = (e) => xM(e);
var fM = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
fM.autoRemove = (e) => xM(e);
var pM = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
pM.autoRemove = (e) => xM(e);
var mM = (e, t, n) => e.getValue(t)?.includes(n);
mM.autoRemove = (e) => xM(e);
var hM = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
hM.autoRemove = (e) => xM(e) || !(e != null && e.length);
var gM = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
gM.autoRemove = (e) => xM(e) || !(e != null && e.length);
var _M = (e, t, n) => e.getValue(t) === n;
_M.autoRemove = (e) => xM(e);
var vM = (e, t, n) => e.getValue(t) == n;
vM.autoRemove = (e) => xM(e);
var yM = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
yM.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -Infinity : r, o = n === null || Number.isNaN(i) ? Infinity : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, yM.autoRemove = (e) => xM(e) || xM(e[0]) && xM(e[1]);
var bM = {
	includesString: dM,
	includesStringSensitive: fM,
	equalsString: pM,
	arrIncludes: mM,
	arrIncludesAll: hM,
	arrIncludesSome: gM,
	equals: _M,
	weakEquals: vM,
	inNumberRange: yM
};
function xM(e) {
	return e == null || e === "";
}
var SM = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: Qj("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? bM.includesString : typeof n == "number" ? bM.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? bM.equals : Array.isArray(n) ? bM.arrIncludes : bM.weakEquals;
		}, e.getFilterFn = () => $j(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? bM[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = Zj(n, i ? i.value : void 0);
				if (CM(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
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
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => Zj(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && CM(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function CM(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var wM = {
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
		if (!eM(n)) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, TM = {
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
		onGroupingChange: Qj("grouping", e),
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
			if (typeof n == "number") return wM.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return wM.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return $j(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? wM[e.columnDef.aggregationFn];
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
function EM(e, t, n) {
	if (!(t != null && t.length) || !n) return e;
	let r = e.filter((e) => !t.includes(e.id));
	return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
}
var DM = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: Qj("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = $((e) => [RM(t, e)], (t) => t.findIndex((t) => t.id === e.id), nM(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => RM(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = RM(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = $(() => [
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
			return EM(i, t, n);
		}, nM(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, OM = () => ({
	left: [],
	right: []
}), kM = {
	getInitialState: (e) => ({
		columnPinning: OM(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: Qj("columnPinning", e) }),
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
		e.getCenterVisibleCells = $(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, nM(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = $(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), nM(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = $(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), nM(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? OM() : e.initialState?.columnPinning ?? OM()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = $(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), nM(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = $(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), nM(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = $(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, nM(e.options, "debugColumns", "getCenterLeafColumns"));
	}
};
function AM(e) {
	return e || (typeof document < "u" ? document : null);
}
var jM = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, MM = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), NM = {
	getDefaultColumnDef: () => jM,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: MM(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: Qj("columnSizing", e),
		onColumnSizingInfoChange: Qj("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? jM.minSize, n ?? e.columnDef.size ?? jM.size), e.columnDef.maxSize ?? jM.maxSize);
		}, e.getStart = $((e) => [
			e,
			RM(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), nM(t.options, "debugColumns", "getStart")), e.getAfter = $((e) => [
			e,
			RM(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), nM(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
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
				if (!r || !i || (a.persist == null || a.persist(), IM(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = IM(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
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
				}, p = AM(n), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = FM() ? { passive: !1 } : !1;
				IM(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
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
			e.setColumnSizingInfo(t ? MM() : e.initialState.columnSizingInfo ?? MM());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, PM = null;
function FM() {
	if (typeof PM == "boolean") return PM;
	let e = !1;
	try {
		let t = { get passive() {
			return e = !0, !1;
		} }, n = () => {};
		window.addEventListener("test", n, t), window.removeEventListener("test", n);
	} catch {
		e = !1;
	}
	return PM = e, PM;
}
function IM(e) {
	return e.type === "touchstart";
}
var LM = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: Qj("columnVisibility", e) }),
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
		e._getAllVisibleCells = $(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), nM(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = $(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], nM(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => $(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), nM(e.options, "debugColumns", t));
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
function RM(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var zM = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, BM = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: Qj("globalFilter", e),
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
		e.getGlobalAutoFilterFn = () => bM.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return $j(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? bM[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, VM = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: Qj("expanded", e),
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
}, HM = 0, UM = 10, WM = () => ({
	pageIndex: HM,
	pageSize: UM
}), GM = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...WM(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: Qj("pagination", e) }),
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
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => Zj(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? WM() : e.initialState.pagination ?? WM());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = Zj(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? HM : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? HM);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? UM : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? UM);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, Zj(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = Zj(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = $(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, nM(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, KM = () => ({
	top: [],
	bottom: []
}), qM = {
	getInitialState: (e) => ({
		rowPinning: KM(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: Qj("rowPinning", e) }),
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
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? KM() : e.initialState?.rowPinning ?? KM()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = $(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), nM(e.options, "debugRows", "getTopRows")), e.getBottomRows = $(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), nM(e.options, "debugRows", "getBottomRows")), e.getCenterRows = $(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, nM(e.options, "debugRows", "getCenterRows"));
	}
}, JM = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: Qj("rowSelection", e),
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
				YM(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = $(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? XM(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, nM(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = $(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? XM(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, nM(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = $(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? XM(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, nM(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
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
				return YM(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return ZM(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return QM(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return QM(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, YM = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => YM(e, t.id, n, r, i));
};
function XM(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = ZM(e, n);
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
function ZM(e, t) {
	return t[e.id] ?? !1;
}
function QM(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (ZM(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = QM(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var $M = /([0-9]+)/gm, eN = (e, t, n) => cN(sN(e.getValue(n)).toLowerCase(), sN(t.getValue(n)).toLowerCase()), tN = (e, t, n) => cN(sN(e.getValue(n)), sN(t.getValue(n))), nN = (e, t, n) => oN(sN(e.getValue(n)).toLowerCase(), sN(t.getValue(n)).toLowerCase()), rN = (e, t, n) => oN(sN(e.getValue(n)), sN(t.getValue(n))), iN = (e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n);
	return r > i ? 1 : r < i ? -1 : 0;
}, aN = (e, t, n) => oN(e.getValue(n), t.getValue(n));
function oN(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function sN(e) {
	return typeof e == "number" ? isNaN(e) || e === Infinity || e === -Infinity ? "" : String(e) : typeof e == "string" ? e : "";
}
function cN(e, t) {
	let n = e.split($M).filter(Boolean), r = t.split($M).filter(Boolean);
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
var lN = {
	alphanumeric: eN,
	alphanumericCaseSensitive: tN,
	text: nN,
	textCaseSensitive: rN,
	datetime: iN,
	basic: aN
}, uN = [
	sM,
	LM,
	DM,
	kM,
	uM,
	SM,
	zM,
	BM,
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
			onSortingChange: Qj("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return lN.datetime;
					if (typeof n == "string" && (r = !0, n.split($M).length > 1)) return lN.alphanumeric;
				}
				return r ? lN.text : lN.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return $j(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? lN[e.columnDef.sortingFn];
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
	TM,
	VM,
	GM,
	qM,
	JM,
	NM
];
function dN(e) {
	let t = [...uN, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = (e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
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
			let t = Zj(e, n.options);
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
		_getDefaultColumnDef: $(() => [n.options.defaultColumn], (e) => (e ??= {}, {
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
		}), nM(e, "debugColumns", "_getDefaultColumnDef")),
		_getColumnDefs: () => n.options.columns,
		getAllColumns: $(() => [n._getColumnDefs()], (e) => {
			let t = function(e, r, i) {
				return i === void 0 && (i = 0), e.map((e) => {
					let a = iM(n, e, i, r), o = e;
					return a.columns = o.columns ? t(o.columns, a, i + 1) : [], a;
				});
			};
			return t(e);
		}, nM(e, "debugColumns", "getAllColumns")),
		getAllFlatColumns: $(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), nM(e, "debugColumns", "getAllFlatColumns")),
		_getAllFlatColumnsById: $(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), nM(e, "debugColumns", "getAllFlatColumnsById")),
		getAllLeafColumns: $(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), nM(e, "debugColumns", "getAllLeafColumns")),
		getColumn: (e) => n._getAllFlatColumnsById()[e]
	};
	Object.assign(n, c);
	for (let e = 0; e < n._features.length; e++) {
		let t = n._features[e];
		t == null || t.createTable == null || t.createTable(n);
	}
	return n;
}
function fN() {
	return (e) => $(() => [e.options.data], (t) => {
		let n = {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, r = function(t, i, a) {
			i === void 0 && (i = 0);
			let o = [];
			for (let c = 0; c < t.length; c++) {
				let l = lM(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
				if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
					var s;
					l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
				}
			}
			return o;
		};
		return n.rows = r(t), n;
	}, nM(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function pN() {
	return (e) => $(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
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
	}, nM(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
// node_modules/@tanstack/vue-table/build/lib/index.mjs
X();
function mN() {
	return !0;
}
var hN = Symbol("merge-proxy"), gN = {
	get(e, t, n) {
		return t === hN ? n : e.get(t);
	},
	has(e, t) {
		return e.has(t);
	},
	set: mN,
	deleteProperty: mN,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: mN,
			deleteProperty: mN
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function _N(e) {
	return "value" in e ? e.value : e;
}
function vN() {
	var e = [...arguments];
	return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = _N(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in _N(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(_N(e[n])));
			return [...Array.from(new Set(t))];
		}
	}, gN);
}
function yN(e) {
	return vN(e, { data: F(e.data) });
}
function bN(e) {
	let t = /* @__PURE__ */ Ct(e.data), n = dN(vN({
		state: {},
		onStateChange: () => {},
		renderFallbackValue: null,
		mergeOptions(e, n) {
			return t ? {
				...e,
				...n
			} : vN(e, n);
		}
	}, t ? yN(e) : e));
	if (t) {
		let t = /* @__PURE__ */ wt(e.data);
		R(t, () => {
			n.setState((e) => ({
				...e,
				data: t.value
			}));
		}, { immediate: !0 });
	}
	let r = /* @__PURE__ */ P(n.initialState);
	return Zn(() => {
		n.setOptions((n) => {
			let i = new Proxy({}, { get: (e, t) => r.value[t] });
			return vN(n, t ? yN(e) : e, {
				state: vN(i, e.state ?? {}),
				onStateChange: (t) => {
					t instanceof Function ? r.value = t(r.value) : r.value = t, e.onStateChange == null || e.onStateChange(t);
				}
			});
		});
	}), n;
}
// src/AdminEvaluation.vue
X();
var xN = { class: "board stack" }, SN = { class: "heading spread" }, CN = { class: "row" }, wN = ["disabled"], TN = ["disabled"], EN = ["disabled"], DN = {
	key: 0,
	class: "panel error"
}, ON = {
	key: 1,
	class: "loading"
}, kN = {
	class: "cards",
	"aria-label": "核心指标"
}, AN = { class: "metric" }, jN = { key: 0 }, MN = { key: 1 }, NN = { class: "metric" }, PN = { class: "metric" }, FN = { class: "metric" }, IN = { class: "metric accent" }, LN = { class: "metric" }, RN = { class: "panel" }, zN = { class: "spread section-head" }, BN = { class: "muted" }, VN = { class: "split sections" }, HN = { class: "chips" }, UN = { key: 0 }, WN = { class: "chips" }, GN = { key: 0 }, KN = { class: "chips" }, qN = { class: "chips" }, JN = { key: 0 }, YN = { class: "chips" }, XN = { class: "chip" }, ZN = { class: "table-wrap" }, QN = { class: "table" }, $N = ["aria-sort"], eP = ["onClick"], tP = { class: "num" }, nP = { class: "num" }, rP = { class: "num" }, iP = { class: "link-cell" }, aP = ["href"], oP = { key: 0 }, sP = { class: "chips" }, cP = {
	key: 1,
	class: "empty"
}, lP = { class: "panel" }, uP = { class: "spread section-head" }, dP = { class: "tag" }, fP = {
	key: 0,
	class: "table-wrap"
}, pP = { class: "table" }, mP = ["aria-sort"], hP = ["onClick"], gP = { class: "code" }, _P = { class: "num" }, vP = { class: "num" }, yP = { class: "num" }, bP = {
	key: 1,
	class: "empty"
}, xP = {
	key: 2,
	class: "empty"
}, SP = { class: "panel" }, CP = { class: "spread section-head" }, wP = {
	key: 0,
	class: "tag"
}, TP = {
	key: 1,
	class: "tag warn"
}, EP = { class: "muted" }, DP = { class: "chips spec" }, OP = { class: "chip" }, kP = { class: "chip" }, AP = { class: "chip" }, jP = { class: "chip" }, MP = { class: "chip" }, NP = { class: "chip" }, PP = { class: "table-wrap" }, FP = { class: "table" }, IP = { class: "code" }, LP = { class: "bar-cell" }, RP = ["value", "aria-label"], zP = { class: "num" }, BP = { class: "num" }, VP = { class: "num" }, HP = { class: "num" }, UP = { class: "failures" }, WP = {
	key: 0,
	class: "muted"
}, GP = { key: 0 }, KP = { key: 1 }, qP = {
	key: 1,
	class: "empty"
}, JP = { class: "split sections" }, YP = { class: "panel" }, XP = { class: "spread section-head" }, ZP = {
	key: 0,
	class: "table-wrap"
}, QP = { class: "table compact" }, $P = { class: "num" }, eF = { class: "num" }, tF = { class: "num" }, nF = {
	key: 1,
	class: "empty"
}, rF = { class: "panel" }, iF = {
	key: 0,
	class: "history"
}, aF = {
	key: 1,
	class: "empty"
}, oF = { class: "privacy" }, sF = /*#__PURE__*/ Ab({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ P(null), n = /* @__PURE__ */ P(!1), r = /* @__PURE__ */ P(""), i = Y(() => t.value?.online || {}), a = Y(() => t.value?.offline?.report || {
			available: !1,
			latest: null,
			history: []
		}), s = Y(() => a.value.latest), c = Y(() => t.value?.offline?.scores?.scores || []), l = Y(() => t.value?.offline?.scores?.status || "disabled"), u = Y(() => {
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
		}), d = Y(() => u.value.find((e) => e.best) || u.value[0]), f = Y(() => {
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
		}, v = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", y = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), b = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", x = (e) => pb[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未知", w = (e) => h[e] || e || "未使用", T = (e) => _[e] || e || "未记录", E = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, D = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", ee = Y(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		}, k = Y(() => i.value.recent || []), A = /* @__PURE__ */ P([]), j = bN({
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
			getCoreRowModel: fN(),
			getSortedRowModel: pN(),
			state: { get sorting() {
				return A.value;
			} },
			onSortingChange: (e) => {
				A.value = typeof e == "function" ? e(A.value) : e;
			},
			getRowId: (e) => e.trace_id
		}), M = /* @__PURE__ */ P([]), te = bN({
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
			getCoreRowModel: fN(),
			getSortedRowModel: pN(),
			state: { get sorting() {
				return M.value;
			} },
			onSortingChange: (e) => {
				M.value = typeof e == "function" ? e(M.value) : e;
			},
			getRowId: (e) => e.name
		});
		async function ne() {
			if (!n.value) {
				n.value = !0, r.value = "";
				try {
					t.value = await Q("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, nb(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function re(e) {
			try {
				e === "csv" ? await bb("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await bb("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				nb(e);
			}
		}
		return Ra(ne), (e, p) => (V(), H("div", xN, [
			W("div", SN, [W("div", null, [W("h1", null, [J(F(ul), { size: 28 }), p[2] ||= G("评测看板", -1)]), p[3] ||= W("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), W("div", CN, [
				W("button", {
					type: "button",
					disabled: n.value,
					onClick: ne
				}, [J(F(Ol), {
					size: 15,
					class: o({ spin: n.value })
				}, null, 8, ["class"]), p[4] ||= G("刷新 ", -1)], 8, wN),
				W("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[0] ||= (e) => re("json")
				}, [J(F(al), { size: 15 }), p[5] ||= G("导出 JSON ", -1)], 8, TN),
				W("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[1] ||= (e) => re("csv")
				}, [J(F(al), { size: 15 }), p[6] ||= G("导出 CSV ", -1)], 8, EN)
			])]),
			r.value ? (V(), H("div", DN, [
				J(F(Ul), { size: 18 }),
				W("span", null, N(r.value), 1),
				W("button", {
					type: "button",
					onClick: ne
				}, "重试")
			])) : K("", !0),
			n.value && !t.value ? (V(), H("div", ON, "正在汇总评测记录…")) : t.value ? (V(), H(q, { key: 2 }, [
				W("section", kN, [
					W("div", AN, [
						p[7] ||= W("span", null, "在线问答", -1),
						W("b", null, N(i.value.available ? y(i.value.total) : "—"), 1),
						i.value.available ? (V(), H("small", jN, "已隔离 " + N(y(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (V(), H("small", MN, "Langfuse：" + N(i.value.status), 1))
					]),
					W("div", NN, [
						p[8] ||= W("span", null, "回答完成率", -1),
						W("b", null, N(i.value.available ? v(i.value.answer_rate) : "—"), 1),
						W("small", null, N(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					W("div", PN, [
						p[9] ||= W("span", null, "端到端 P95", -1),
						W("b", null, N(i.value.available ? b(i.value.latency?.p95) : "—"), 1),
						W("small", null, N(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					W("div", FN, [
						p[10] ||= W("span", null, "节点调用", -1),
						W("b", null, N(i.value.available ? y(i.value.nodes_total) : "—"), 1),
						W("small", null, N(i.value.available ? y(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					W("div", IN, [
						p[11] ||= W("span", null, "独立多跳最佳完整率", -1),
						W("b", null, N(s.value ? v(d.value?.summary?.complete_rate) : "—"), 1),
						W("small", null, N(s.value ? d.value?.label : "尚未生成正式报告"), 1)
					]),
					W("div", LN, [
						p[12] ||= W("span", null, "独立题集", -1),
						W("b", null, N(s.value ? y(s.value.dataset.question_count) : "—"), 1),
						W("small", null, N(s.value ? s.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				W("section", RN, [W("div", zN, [p[13] ||= W("div", null, [W("h2", null, "在线运行"), W("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), W("span", { class: o(["tag", { warn: !i.value.available }]) }, N(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (V(), H(q, { key: 0 }, [
					W("p", BN, " 抽样 " + N(y(i.value.sampled)) + " 条根记录，排除合成评测 " + N(y(i.value.synthetic_excluded)) + " 条；当前统计 " + N(y(i.value.total)) + " 条，其中升级前或无来源标记 " + N(y(i.value.unmarked)) + " 条。" + N(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					W("div", VN, [
						W("div", null, [p[14] ||= W("h3", null, "回答状态", -1), W("div", HN, [(V(!0), H(q, null, z(i.value.status_counts, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [G(N(x(t)) + " ", 1), W("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? K("", !0) : (V(), H("small", UN, "暂无问答"))])]),
						W("div", null, [p[15] ||= W("h3", null, "检索路径", -1), W("div", WN, [(V(!0), H(q, null, z(i.value.routes, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [G(N(S(t)) + " ", 1), W("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? K("", !0) : (V(), H("small", GN, "暂无路径"))])]),
						W("div", null, [p[16] ||= W("h3", null, "选路来源", -1), W("div", KN, [(V(!0), H(q, null, z(i.value.decisions, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [G(N(C(t)) + " ", 1), W("b", null, N(y(e)), 1)]))), 128))])]),
						W("div", null, [p[17] ||= W("h3", null, "生成器", -1), W("div", qN, [(V(!0), H(q, null, z(i.value.generators, (e, t) => (V(), H("span", {
							key: t,
							class: "chip"
						}, [G(N(T(t)) + " ", 1), W("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? K("", !0) : (V(), H("small", JN, "暂无记录"))])]),
						W("div", null, [p[19] ||= W("h3", null, "降级与回退", -1), W("div", YN, [
							(V(!0), H(q, null, z(i.value.vectors, (e, t) => (V(), H("span", {
								key: t,
								class: "chip"
							}, [G(N(w(t)) + " ", 1), W("b", null, N(y(e)), 1)]))), 128)),
							W("span", XN, [p[18] ||= G("换路/回退 ", -1), W("b", null, N(y(i.value.fallback)), 1)]),
							(V(!0), H(q, null, z(ee.value, (e) => (V(), H("span", {
								key: e.key,
								class: "chip"
							}, [G(N(e.title) + " ", 1), W("b", null, N(y(e.count)), 1)]))), 128))
						])])
					]),
					p[22] ||= W("div", { class: "subhead" }, [W("h3", null, "最近问答"), W("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					W("div", ZN, [W("table", QN, [W("thead", null, [W("tr", null, [(V(!0), H(q, null, z(F(j).getHeaderGroups()[0].headers, (e) => (V(), H("th", {
						key: e.id,
						class: o(e.column.columnDef.meta?.num ? "num" : void 0),
						"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
					}, [e.column.getCanSort() ? (V(), H("button", {
						key: 0,
						type: "button",
						class: "sort-button",
						onClick: (t) => e.column.toggleSorting()
					}, [G(N(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (V(), U(F(Wc), {
						key: 0,
						size: 12
					})) : e.column.getIsSorted() === "desc" ? (V(), U(F(Bc), {
						key: 1,
						size: 12
					})) : (V(), U(F(Hc), {
						key: 2,
						size: 12
					}))], 8, eP)) : (V(), H(q, { key: 1 }, [G(N(e.column.columnDef.header), 1)], 64))], 10, $N))), 128))])]), W("tbody", null, [(V(!0), H(q, null, z(F(j).getRowModel().rows, (e) => (V(), H("tr", { key: e.id }, [
						W("td", null, N(E(e.original.started_at)), 1),
						W("td", null, [W("code", null, N(e.original.trace_id.slice(0, 8)), 1)]),
						W("td", null, N(x(e.original.status)), 1),
						W("td", null, N((e.original.selected || []).map(S).join(" · ") || "—"), 1),
						W("td", tP, N(b(e.original.elapsed_ms)), 1),
						W("td", nP, N(y(e.original.citations)), 1),
						W("td", rP, N(y(e.original.nodes)), 1),
						W("td", iP, [D(e.original.trace_id) ? (V(), H("a", {
							key: 0,
							href: D(e.original.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [J(F(ol), { size: 14 })], 8, aP)) : K("", !0)])
					]))), 128)), F(j).getRowModel().rows.length ? K("", !0) : (V(), H("tr", oP, [...p[20] ||= [W("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (V(), H(q, { key: 0 }, [p[21] ||= W("div", { class: "subhead" }, [W("h3", null, "最近未完成"), W("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), W("div", sP, [(V(!0), H(q, null, z(i.value.failed, (e) => (V(), H("span", {
						key: e.trace_id,
						class: "chip"
					}, [W("code", null, N(e.trace_id.slice(0, 8)), 1), G(" · " + N(x(e.status)), 1)]))), 128))])], 64)) : K("", !0)
				], 64)) : (V(), H("p", cP, " 未连接到本机 Langfuse（" + N(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				W("section", lP, [W("div", uP, [p[23] ||= W("div", null, [W("h2", null, "LangGraph 节点耗时"), W("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), W("span", dP, N(y(f.value.length)) + " 类节点", 1)]), f.value.length ? (V(), H("div", fP, [W("table", pP, [W("thead", null, [W("tr", null, [(V(!0), H(q, null, z(F(te).getHeaderGroups()[0].headers, (e) => (V(), H("th", {
					key: e.id,
					class: o(e.column.columnDef.meta?.num ? "num" : void 0),
					"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
				}, [e.column.getCanSort() ? (V(), H("button", {
					key: 0,
					type: "button",
					class: "sort-button",
					onClick: (t) => e.column.toggleSorting()
				}, [G(N(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (V(), U(F(Wc), {
					key: 0,
					size: 12
				})) : e.column.getIsSorted() === "desc" ? (V(), U(F(Bc), {
					key: 1,
					size: 12
				})) : (V(), U(F(Hc), {
					key: 2,
					size: 12
				}))], 8, hP)) : (V(), H(q, { key: 1 }, [G(N(e.column.columnDef.header), 1)], 64))], 10, mP))), 128))])]), W("tbody", null, [(V(!0), H(q, null, z(F(te).getRowModel().rows, (e) => (V(), H("tr", { key: e.id }, [
					W("td", null, [W("b", null, N(e.original.label), 1), W("small", gP, N(e.original.name), 1)]),
					W("td", _P, N(y(e.original.count)), 1),
					W("td", vP, N(b(e.original.avg)), 1),
					W("td", yP, N(b(e.original.p95)), 1),
					W("td", null, [(V(!0), H(q, null, z(e.original.status, (e, t) => (V(), H("span", {
						key: t,
						class: o(["chip", { warn: t === "error" }])
					}, [G(N(g[t] || x(t)) + " ", 1), W("b", null, N(y(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (V(), H("p", bP, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (V(), H("p", xP, "Langfuse 未连接，节点统计暂不可用。"))]),
				W("section", SP, [W("div", CP, [p[24] ||= W("div", null, [W("h2", null, "独立多跳对照"), W("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), s.value ? (V(), H("span", wP, N(s.value.dataset.label), 1)) : (V(), H("span", TP, "暂无报告"))]), s.value ? (V(), H(q, { key: 0 }, [
					W("p", EP, [
						p[25] ||= G(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						W("code", null, N(s.value.dataset.digest.slice(0, 16)) + "…", 1),
						p[26] ||= G("。 ", -1)
					]),
					W("div", DP, [
						W("span", OP, [p[27] ||= G("题目 ", -1), W("b", null, N(s.value.dataset.question_count), 1)]),
						W("span", kP, [p[28] ||= G("轮次 ", -1), W("b", null, N(s.value.rounds), 1)]),
						W("span", AP, [p[29] ||= G("候选上限 ", -1), W("b", null, N(s.value.settings.candidate_limit), 1)]),
						W("span", jP, [p[30] ||= G("引用上限 ", -1), W("b", null, N(s.value.settings.limit), 1)]),
						W("span", MP, [p[31] ||= G("生成器 ", -1), W("b", null, N(s.value.settings.generator), 1)]),
						W("span", NP, [p[32] ||= G("重排 ", -1), W("b", null, N(s.value.settings.scorer === "rules" ? "未启用" : s.value.settings.scorer), 1)])
					]),
					W("div", PP, [W("table", FP, [p[33] ||= W("thead", null, [W("tr", null, [
						W("th", null, "检索方案"),
						W("th", null, "两跳完整"),
						W("th", null, "三跳完整"),
						W("th", null, "整体完整率"),
						W("th", { class: "num" }, "证据覆盖"),
						W("th", { class: "num" }, "引用精确"),
						W("th", { class: "num" }, "P50"),
						W("th", { class: "num" }, "P95")
					])], -1), W("tbody", null, [(V(!0), H(q, null, z(u.value, (e) => (V(), H("tr", {
						key: e.key,
						class: o({ best: e.best })
					}, [
						W("td", null, [W("b", null, N(e.label), 1), W("small", IP, N(e.mode) + N(e.semantic ? " + vector" : ""), 1)]),
						W("td", null, N(e.summary.by_hops[2].complete) + "/" + N(e.summary.by_hops[2].total), 1),
						W("td", null, N(e.summary.by_hops[3].complete) + "/" + N(e.summary.by_hops[3].total), 1),
						W("td", LP, [W("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, RP), W("b", null, N(v(e.summary.complete_rate)), 1)]),
						W("td", zP, N(v(e.summary.evidence_recall)), 1),
						W("td", BP, N(v(e.summary.citation_precision)), 1),
						W("td", VP, N(b(e.summary.request_ms?.p50)), 1),
						W("td", HP, N(b(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					p[34] ||= W("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					W("details", UP, [W("summary", null, "未答全明细（" + N(s.value.missing.length) + " 条）", 1), (V(!0), H(q, null, z(u.value, (e) => (V(), H("div", {
						key: e.key,
						class: "failure-group"
					}, [
						W("h4", null, [G(N(e.label) + " ", 1), W("small", null, N(e.failed.length) + " / " + N(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? K("", !0) : (V(), H("p", WP, "全部答全。")),
						(V(!0), H(q, null, z(e.failed, (e) => (V(), H("p", {
							key: e.id,
							class: "failure"
						}, [
							W("b", null, N(e.id), 1),
							G(" · " + N(x(e.status)) + " · " + N(e.question) + " ", 1),
							e.missing.length ? (V(), H("small", GP, "缺失：" + N(e.missing.join("、")), 1)) : K("", !0),
							e.extra.length ? (V(), H("small", KP, "额外：" + N(e.extra.join("、")), 1)) : K("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (V(), H("p", qP, [...p[35] ||= [
					G(" 尚未生成独立多跳评测报告。运行 ", -1),
					W("code", null, "python -m benchmarks.independent_eval", -1),
					G(" 后刷新。 ", -1)
				]]))]),
				W("div", JP, [W("section", YP, [W("div", XP, [p[36] ||= W("div", null, [W("h2", null, "Langfuse 离线评分"), W("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), W("span", { class: o(["tag", { warn: l.value !== "configured" }]) }, N(l.value), 3)]), c.value.length ? (V(), H("div", ZP, [W("table", QP, [p[37] ||= W("thead", null, [W("tr", null, [
					W("th", null, "评分"),
					W("th", null, "组"),
					W("th", { class: "num" }, "数量"),
					W("th", { class: "num" }, "均值"),
					W("th", { class: "num" }, "P95")
				])], -1), W("tbody", null, [(V(!0), H(q, null, z(c.value, (e) => (V(), H("tr", { key: e.name }, [
					W("td", null, [W("code", null, N(e.name), 1)]),
					W("td", null, N(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					W("td", $P, N(y(e.n)), 1),
					W("td", eF, N(y(e.avg)), 1),
					W("td", tF, N(y(e.p95)), 1)
				]))), 128))])])])) : (V(), H("p", nF, "暂无离线评分，或 Langfuse 未连接。"))]), W("section", rF, [p[38] ||= W("div", { class: "spread section-head" }, [W("div", null, [W("h2", null, "评测历史"), W("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (V(), H("div", iF, [(V(!0), H(q, null, z(a.value.history, (e) => (V(), H("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					W("time", null, N(E(e.generated_at)), 1),
					W("strong", null, N(e.dataset.label), 1),
					W("small", null, N(e.rounds) + " 轮 · 最佳 " + N(v(O(e))), 1)
				]))), 128))])) : (V(), H("p", aF, "暂无历史记录。"))])]),
				W("p", oF, N(t.value.privacy), 1)
			], 64)) : K("", !0)
		]));
	}
}, [["__scopeId", "data-v-ae0d50f4"]]);
// src/Profile.vue
X();
var cF = {
	key: 0,
	class: "personal stack"
}, lF = { class: "profile-head" }, uF = { class: "avatar" }, dF = { class: "who" }, fF = { class: "row" }, pF = ["disabled"], mF = { class: "personal-grid" }, hF = { class: "stack" }, gF = { class: "spread" }, _F = { class: "muted" }, vF = ["disabled"], yF = {
	key: 0,
	class: "panel"
}, bF = { class: "spread" }, xF = { href: "#history" }, SF = ["href"], CF = {
	key: 0,
	class: "muted"
}, wF = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, TF = {
	key: 0,
	role: "alert"
}, EF = ["disabled"], DF = {
	__name: "Profile",
	setup(e) {
		let t = ib.value, n = /* @__PURE__ */ P(t.nickname), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(""), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P("");
		Ra(async () => {
			if (t.role === "user") try {
				o.value = await Q("/api/history?limit=3");
			} catch (e) {
				nb(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await ub();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await Q("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						ib.value?.username === t.username && (ib.value = e, n.value = e.nickname, tb("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await Q("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), cb(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, nb(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => F(ib) ? (V(), H("div", cF, [W("div", lF, [
			W("div", uF, N(Array.from(F(ib).nickname)[0]), 1),
			W("div", dF, [W("h1", null, N(F(ib).nickname), 1), W("div", fF, [W("span", null, [J(F(Fl), { size: 14 }), G(" " + N(F(ib).role === "user" ? "普通用户" : "管理员"), 1)]), W("small", null, "@" + N(F(ib).username), 1)])]),
			W("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [J(F(yl), { size: 16 }), t[7] ||= G("退出登录", -1)], 8, pF)
		]), W("div", mF, [W("div", hF, [W("form", {
			class: "panel",
			onSubmit: t[2] ||= xc((e) => l("nickname"), ["prevent"])
		}, [
			W("h2", null, [J(F(Gl)), t[8] ||= G("个人资料", -1)]),
			W("label", null, [t[9] ||= G("昵称", -1), L(W("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[mc, n.value]])]),
			W("div", gF, [W("small", _F, N(F(ib).created_at ? "加入于 " + (/* @__PURE__ */ new Date(F(ib).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), W("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === F(ib).nickname
			}, "保存昵称", 8, vF)])
		], 32), F(ib).role === "user" ? (V(), H("section", yF, [W("div", bF, [W("h2", null, [J(F(kl)), t[10] ||= G("最近问答", -1)]), W("a", xF, "全部记录 " + N(o.value?.total) + " →", 1)]), o.value ? (V(), H(q, { key: 0 }, [(V(!0), H(q, null, z(o.value.items, (e) => (V(), H("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [W("span", null, N(e.question), 1), J(F(Vc), { size: 16 })], 8, SF))), 128)), o.value.total ? K("", !0) : (V(), H("p", CF, [...t[11] ||= [G("还没有保存过问答。", -1), W("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : K("", !0)])) : (V(), H("a", wF, [t[12] ||= G("进入资料维护", -1), J(F(Vc))]))]), W("form", {
			class: "panel",
			onSubmit: t[6] ||= xc((e) => l("password"), ["prevent"])
		}, [
			W("h2", null, [J(F(pl)), t[13] ||= G("修改密码", -1)]),
			W("label", null, [t[14] ||= G("当前密码", -1), L(W("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, r.value]])]),
			W("label", null, [t[15] ||= G("新密码", -1), L(W("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, i.value]])]),
			W("label", null, [t[16] ||= G("确认新密码", -1), L(W("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[mc, a.value]])]),
			t[17] ||= W("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (V(), H("p", TF, N(c.value), 1)) : K("", !0),
			W("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, EF)
		], 32)])])) : K("", !0);
	}
};
// src/Records.vue
X();
var OF = {
	key: 0,
	class: "personal stack"
}, kF = { class: "spread" }, AF = ["disabled"], jF = { class: "records-grid" }, MF = { class: "panel" }, NF = {
	"aria-label": "搜索",
	class: "primary"
}, PF = { class: "spread record-count" }, FF = { class: "record-list" }, IF = [
	"aria-pressed",
	"disabled",
	"onClick"
], LF = {
	key: 0,
	class: "spread pager"
}, RF = ["disabled"], zF = ["disabled"], BF = {
	class: "panel record-detail",
	"aria-live": "polite"
}, VF = {
	key: 0,
	role: "alert"
}, HF = { class: "spread" }, UF = { class: "tag" }, WF = { key: 0 }, GF = {
	key: 1,
	class: "turn-links"
}, KF = ["href"], qF = ["onClick", "href"], JF = {
	key: 2,
	class: "follow-options"
}, YF = ["onClick", "disabled"], XF = { class: "tag" }, ZF = { key: 0 }, QF = ["disabled", "data-ref"], $F = { key: 0 }, eI = { class: "spread" }, tI = ["disabled"], nI = ["disabled"], rI = {
	key: 2,
	class: "muted"
}, iI = {
	key: 3,
	class: "empty"
}, aI = 8, oI = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P([]), i = /* @__PURE__ */ P(0), a = /* @__PURE__ */ P(0), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(null), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(""), f = qy(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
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
				let n = await Wy(() => Q("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !Ly(e) && (d.value = e.message);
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
				let o = await Wy(() => Q("/api/history?" + new URLSearchParams({
					offset: e,
					limit: aI,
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
				n.current() && !Ly(e) && (d.value = e.message);
			} finally {
				n.current() && (c.value = !1), n.end();
			}
		}
		function D() {
			return E(w, T);
		}
		function ee() {
			_ = n.value.trim(), E();
		}
		async function O(e) {
			let t = s.value?.id;
			if (l.value || !t && !e || !confirm(e ? "清空此账号的所有问答记录？包括未显示的记录，操作无法撤销。" : "删除当前问答记录？操作无法撤销。")) return;
			l.value = !0, b();
			let r = h.start();
			try {
				if (await Q("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: r.signal }), !r.current() || !v()) return;
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && tb(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !Ly(e) && nb(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function k(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			ob.value = {
				parent: {
					id: t,
					question: n,
					topics: r
				},
				topic: e
			}, location.hash = "ask";
		}
		async function A() {
			if (l.value || u.value) return;
			let e = s.value;
			if (!e) return;
			let t = e.context_entity;
			if (t && !$y.value.has(t)) {
				u.value = !0;
				try {
					await kb().catch(() => {});
				} finally {
					u.value = !1;
				}
				if (s.value !== e) return;
			}
			let n = t && $y.value.has(t) ? {
				parent: null,
				topic: t
			} : null, r = g.start();
			u.value = !0;
			try {
				if (!t && e.parent) {
					let { id: t, question: i, topics: a } = await Q("/api/history/" + e.parent.id, void 0, void 0, { signal: r.signal });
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
				ob.value = n, ab.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !Ly(e) && nb(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return Ra(() => {
			kb().catch(() => {}), E(0, t.route.id);
		}), Ha(() => f.dispose()), (e, t) => F(ib)?.role === "user" ? (V(), H("div", OF, [W("div", kF, [t[7] ||= W("div", null, [W("h1", null, "历史问答"), W("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), W("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => O(!0)
		}, [J(F(Hl), { size: 16 }), t[6] ||= G("清空全部 ", -1)], 8, AF)]), W("div", jF, [W("section", MF, [
			W("form", {
				class: "record-search",
				onSubmit: xc(ee, ["prevent"])
			}, [L(W("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: ee
			}, null, 544), [[mc, n.value]]), W("button", NF, [J(F(Nl), { size: 18 })])], 32),
			W("div", PF, [W("h3", null, [J(F(kl), { size: 16 }), t[8] ||= G("我的提问", -1)]), W("small", null, "共 " + N(i.value) + " 条", 1)]),
			W("div", FF, [(V(!0), H(q, null, z(r.value, (e) => (V(), H("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [W("span", null, N(e.parent_id ? "↳ " : "") + N(e.question), 1), W("small", null, N(S(e.created_at)) + " · " + N(x(e.mode)), 1)], 8, IF))), 128))]),
			i.value > aI ? (V(), H("div", LF, [
				W("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - aI)
				}, "上一页", 8, RF),
				W("small", null, N(1 + a.value / aI) + " / " + N(Math.ceil(i.value / aI)), 1),
				W("button", {
					disabled: a.value + aI >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + aI)
				}, " 下一页 ", 8, zF)
			])) : K("", !0)
		]), W("section", BF, [d.value ? (V(), H("div", VF, [W("p", null, N(d.value), 1), W("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (V(), H(q, { key: 1 }, [
			W("div", HF, [W("span", UF, N(x(s.value.mode)), 1), W("small", null, N(S(s.value.created_at)), 1)]),
			W("h2", null, N(s.value.question), 1),
			s.value.context_entity ? (V(), H("small", WF, "关联术语 · " + N(F(eb)(s.value.context_entity)), 1)) : K("", !0),
			s.value.parent || s.value.children.length ? (V(), H("div", GF, [s.value.parent ? (V(), H("a", {
				key: 0,
				onClick: t[4] ||= xc((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + N(s.value.parent.question), 9, KF)) : K("", !0), (V(!0), H(q, null, z(s.value.children, (e) => (V(), H("a", {
				onClick: xc((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + N(e.question), 9, qF))), 128))])) : K("", !0),
			s.value.topics.length ? (V(), H("div", JF, [t[9] ||= W("small", null, "接着问", -1), (V(!0), H(q, null, z(s.value.topics, (e) => (V(), H("button", {
				key: e.id,
				onClick: (t) => k(e.id),
				disabled: l.value
			}, [G(N(e.name) + " ", 1), J(F(Uc), { size: 14 })], 8, YF))), 128))])) : K("", !0),
			(V(!0), H(q, null, z(s.value.responses, (e, t) => (V(), H("article", { key: t }, [W("h3", null, [
				J(F(xl), { size: 17 }),
				G(N(x(e.method)), 1),
				W("span", XF, N(F(pb)[e.status] || e.status), 1)
			]), (V(!0), H(q, null, z(e.parts, (t, n) => (V(), H("div", { key: n }, [
				e.parts.length > 1 ? (V(), H("strong", ZF, N(n + 1) + ". " + N(t.question), 1)) : K("", !0),
				W("p", null, N(t.answer), 1),
				(V(!0), H(q, null, z(t.sources, (e) => (V(), H("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [G(N(e.title) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (V(), U(F(Uc), {
					key: 1,
					size: 13
				})) : (V(), H("span", $F, " · 原版本已失效"))], 8, QF))), 128))
			]))), 128))]))), 128)),
			W("div", eI, [W("button", {
				class: "primary",
				onClick: A,
				disabled: l.value || u.value
			}, [J(F(Al), { size: 15 }), t[10] ||= G("重新提问", -1)], 8, tI), W("button", {
				onClick: t[5] ||= (e) => O(!1),
				disabled: l.value
			}, [J(F(Hl), { size: 15 }), t[11] ||= G("删除记录", -1)], 8, nI)])
		], 64)) : c.value || o.value ? (V(), H("p", rI, "正在读取记录…")) : (V(), H("div", iI, [
			J(F(kl), { size: 42 }),
			W("h2", null, N(F(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= W("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : K("", !0);
	}
};
X(), U_();
var sI = {
	key: 0,
	class: "loading"
}, cI = ["inert"], lI = ["href"], uI = { "aria-label": "主导航" }, dI = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], fI = { class: "side-bottom" }, pI = {
	key: 0,
	class: "db-widget"
}, mI = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, hI = { class: "surface" }, gI = { class: "bar" }, _I = ["aria-expanded"], vI = { class: "crumb" }, yI = { class: "bar-actions" }, bI = ["href", "title"], xI = ["title"], SI = ["aria-label"], CI = { id: "main" }, wI = {
	key: 0,
	class: "panel"
}, TI = {
	key: 1,
	class: "loading"
}, EI = { class: "disclaimer" }, DI = { id: "inside" }, OI = { class: "muted" }, kI = { class: "tag" }, AI = { class: "muted" }, jI = {
	key: 0,
	class: "muted"
}, MI = { class: "muted" }, NI = { class: "row" }, PI = ["href"], FI = ["href"], II = {
	key: 2,
	class: "muted"
}, LI = { key: 2 }, RI = /*#__PURE__*/ Ab({
	__name: "App",
	setup(e) {
		let t = Y(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					xl
				],
				[
					"wiki",
					"术语百科",
					Kc
				],
				[
					"books",
					"教材库",
					ml
				],
				[
					"network",
					"知识图谱",
					Kl
				],
				[
					"ecg",
					"心电样例",
					zc
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Xc
			], ...ib.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				ul
			], [
				"admin",
				"资料维护",
				Pl
			]] : []]],
			["我的空间", ib.value ? [...ib.value.role === "user" ? [[
				"history",
				"历史问答",
				kl
			]] : [], [
				"profile",
				"个人中心",
				Gl
			]] : [[
				"login",
				"登录 / 注册",
				vl
			]]]
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ P(location.hash), i = Y(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = ib.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: ib.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !ib.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: LT,
			wiki: vE,
			books: aD,
			ecg: PD,
			network: pO,
			admin: Xj,
			"admin-eval": sF,
			profile: DF,
			history: oI,
			eval: LD
		};
		function s(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let c = Y(() => i.value.page === "login"), l = Y(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), u = /* @__PURE__ */ P(""), d = null, f = Y(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), p = Y(() => f.value[1].find(([e]) => e === i.value.page)[1]), m = /* @__PURE__ */ P(!1), h = window.matchMedia("(max-width: 860px)"), g = /* @__PURE__ */ P(h.matches), _ = /* @__PURE__ */ P(!1), v = /* @__PURE__ */ P(!1), y = Y(() => g.value ? v.value ? "关闭导航" : "打开导航" : _.value ? "展开侧栏" : "收起侧栏");
		function b() {
			g.value = h.matches, v.value = !1;
		}
		let x = /* @__PURE__ */ P(localStorage.getItem("heartqa.motion") === "off");
		R(x, (e) => {
			document.documentElement.classList.toggle("still", e), localStorage.setItem("heartqa.motion", e ? "off" : "on");
		}, { immediate: !0 });
		let S = /* @__PURE__ */ P(localStorage.getItem("heartqa.theme") === "night");
		R(S, (e) => {
			document.documentElement.dataset.theme = e ? "night" : "day", localStorage.setItem("heartqa.theme", e ? "night" : "day");
		}, { immediate: !0 });
		let C = /* @__PURE__ */ P(!1), w = /* @__PURE__ */ P(""), T = /* @__PURE__ */ P(), E = /* @__PURE__ */ wt(null), D = /* @__PURE__ */ P(""), ee = /* @__PURE__ */ P(!1), O = Y(() => FS(E.value?.url)), k = Y(() => IS(E.value?.reading_url)), A = Y(() => !!E.value?.url && !O.value || !!E.value?.reading_url && !k.value), j = qy(), M = j.channel(), te = 0;
		async function ne(e) {
			let t = M.start(), n = ++te;
			if (E.value = null, D.value = "", ee.value = !e, T.value.open || T.value.showModal(), !e) t.end();
			else try {
				let r = await Q("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === te && T.value?.open && (E.value = r);
			} catch (e) {
				t.current() && n === te && T.value?.open && !Ly(e) && (D.value = e.message);
			}
		}
		function re() {
			te++, M.cancel();
		}
		function ie(e) {
			let t = e.target.closest("[data-ref]")?.dataset.ref;
			t && ne(t);
		}
		async function ae() {
			w.value = "";
			try {
				await Tb(), C.value = !0;
			} catch (e) {
				w.value = e.message;
			}
		}
		function oe() {
			v.value = !1, te++, T.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), C.value && Tb().catch(nb);
		}
		function se(e) {
			e.key === "Escape" && (v.value = !1);
		}
		return R(p, (e) => document.title = e + " · 心知", { immediate: !0 }), Ra(() => {
			window.addEventListener("hashchange", oe), window.addEventListener("keydown", se), h.addEventListener("change", b), d = MS(), lb().catch(nb).finally(() => {
				m.value = !0, ae();
			});
		}), Ha(() => {
			j.dispose(), window.removeEventListener("hashchange", oe), window.removeEventListener("keydown", se), h.removeEventListener("change", b), d?.();
		}), (e, d) => (V(), U(F(H_), {
			"delay-duration": 350,
			"skip-delay-duration": 600
		}, {
			default: I(() => [
				J(jx, {
					dark: S.value,
					quiet: x.value,
					mode: l.value,
					onRenderer: d[0] ||= (e) => u.value = e
				}, null, 8, [
					"dark",
					"quiet",
					"mode"
				]),
				m.value ? c.value ? (V(), U(xx, {
					key: 1,
					quiet: x.value,
					dark: S.value,
					onTheme: d[1] ||= (e) => S.value = !S.value
				}, null, 8, ["quiet", "dark"])) : (V(), H("div", {
					key: 2,
					class: o(["shell", {
						collapsed: _.value && !g.value,
						drawer: v.value
					}]),
					onClick: ie
				}, [
					v.value ? (V(), H("div", {
						key: 0,
						class: "veil",
						onClick: d[2] ||= (e) => v.value = !1
					})) : K("", !0),
					W("aside", {
						class: "side",
						id: "sidebar",
						inert: g.value && !v.value
					}, [
						W("a", {
							class: "wordmark",
							href: s("ask"),
							onClick: d[3] ||= (e) => v.value = !1
						}, [J(Pb), d[11] ||= W("span", null, [G("心知 "), W("em", null, "HeartQA")], -1)], 8, lI),
						W("nav", uI, [(V(!0), H(q, null, z(t.value, ([e, t]) => (V(), H("section", { key: e }, [W("h3", null, N(e), 1), (V(!0), H(q, null, z(t, ([e, t, n]) => (V(), H("a", {
							key: e,
							href: s(e),
							onClick: d[4] ||= (e) => v.value = !1,
							title: t,
							"aria-label": t,
							"aria-current": i.value.page === e ? "page" : void 0
						}, [(V(), U(jr(n), { size: 20 })), W("span", null, N(t), 1)], 8, dI))), 128))]))), 128))]),
						W("div", fI, [F(Jy).inventory ? (V(), H("section", pI, [W("h3", null, [J(F(il), { size: 16 }), d[12] ||= G("本地知识库", -1)]), (V(!0), H(q, null, z([
							["知识实体", F(Jy).inventory.entities],
							["图谱关系", F(Jy).inventory.relations],
							["证据段落", F(Jy).inventory.passages]
						], ([e, t]) => (V(), H("p", { key: e }, [W("span", null, N(e), 1), W("b", null, [J(F(ES), {
							value: t,
							locales: "en-US",
							animated: !x.value,
							"aria-label": t.toLocaleString("en-US")
						}, null, 8, [
							"value",
							"animated",
							"aria-label"
						])])]))), 128))])) : K("", !0), W("a", mI, [
							J(F(Gc), { size: 18 }),
							d[13] ||= W("span", null, "接口文档", -1),
							J(F(Uc), { size: 15 })
						])])
					], 8, cI),
					W("div", hI, [
						W("header", gI, [
							J(Hb, { text: y.value }, {
								default: I(() => [W("button", {
									class: "plain",
									"aria-label": "切换侧栏",
									"aria-controls": "sidebar",
									"aria-expanded": g.value ? v.value : !_.value,
									onClick: d[5] ||= (e) => g.value ? v.value = !v.value : _.value = !_.value
								}, [J(F(Cl), { size: 19 })], 8, _I)]),
								_: 1
							}, 8, ["text"]),
							W("div", vI, [
								W("span", null, N(f.value[0]), 1),
								J(F(el), { size: 15 }),
								W("strong", null, N(p.value), 1)
							]),
							W("div", yI, [
								J(kS, {
									groups: t.value,
									href: s
								}, null, 8, ["groups"]),
								W("a", {
									class: "account-link",
									href: s(F(ib) ? "profile" : "login"),
									title: F(ib)?.username || "登录 / 注册"
								}, [J(F(Gl), { size: 16 }), W("span", null, N(F(ib)?.nickname || "登录"), 1)], 8, bI),
								u.value && u.value !== "css" ? (V(), H("span", {
									key: 0,
									class: "gpu-pill",
									title: "液态玻璃着色器后端：" + u.value.toUpperCase()
								}, [d[14] ||= W("i", null, null, -1), G(N(x.value ? "静谧" : u.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, xI)) : K("", !0),
								W("span", { class: o(["online", { offline: F(Jy).neo4j !== "ready" }]) }, [d[15] ||= W("i", null, null, -1), G(N(F(Jy).neo4j === "ready" ? "图谱在线" : C.value ? "文档模式" : "连接中"), 1)], 2),
								J(Hb, { text: S.value ? "浅色模式" : "深色模式" }, {
									default: I(() => [W("button", {
										class: "plain",
										onClick: d[6] ||= (e) => S.value = !S.value,
										"aria-label": S.value ? "浅色模式" : "深色模式"
									}, [(V(), U(jr(S.value ? F(Vl) : F(Sl)), { size: 19 }))], 8, SI)]),
									_: 1
								}, 8, ["text"]),
								J(Hb, { text: "使用说明" }, {
									default: I(() => [W("button", {
										class: "plain",
										"aria-label": "使用说明",
										onClick: d[7] ||= (e) => ne()
									}, [J(F(nl), { size: 20 })])]),
									_: 1
								})
							])
						]),
						W("main", CI, [!C.value && w.value ? (V(), H("section", wI, [W("p", null, N(w.value), 1), W("button", { onClick: ae }, "重新连接")])) : C.value ? K("", !0) : (V(), H("div", TI, [J(F(zc), { class: "breath" }), d[16] ||= G(" 正在连接本地知识库…", -1)])), J(Ws, {
							name: "page",
							mode: "out-in"
						}, {
							default: I(() => [C.value ? (V(), U(jr(a[i.value.page]), {
								key: F(n) || r.value,
								route: i.value
							}, null, 8, ["route"])) : K("", !0)]),
							_: 1
						})]),
						W("footer", EI, [
							J(F(Fl), { size: 15 }),
							d[17] ||= G("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
							d[18] ||= W("a", {
								href: "https://obophenotype.github.io/human-phenotype-ontology/",
								target: "_blank",
								rel: "noopener"
							}, "HPO 2026-12-09 ↗", -1)
						])
					]),
					W("dialog", {
						id: "details",
						ref_key: "dialog",
						ref: T,
						onClose: re,
						onClick: d[10] ||= xc((e) => T.value.close(), ["self"])
					}, [W("div", DI, [W("button", {
						class: "plain close",
						"aria-label": "关闭",
						onClick: d[8] ||= (e) => T.value.close()
					}, [J(F(ql), { size: 20 })]), ee.value ? (V(), H(q, { key: 0 }, [
						d[20] ||= W("h2", null, "使用心知", -1),
						W("label", null, [L(W("input", {
							type: "checkbox",
							"onUpdate:modelValue": d[9] ||= (e) => x.value = e
						}, null, 512), [[hc, x.value]]), d[19] ||= G(" 减少动画效果", -1)]),
						d[21] ||= W("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
						d[22] ||= W("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
						d[23] ||= W("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
						W("p", OI, " 本机已发布 " + N(F(Jy).published_sources) + " 条来源记录，包含 " + N(F(Jy).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
					], 64)) : E.value ? (V(), H(q, { key: 1 }, [
						W("span", kI, N(E.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
						W("h2", null, N(E.value.title), 1),
						W("p", AI, N(E.value.publisher) + " / " + N(E.value.section), 1),
						d[26] ||= W("h3", { class: "line" }, "知识摘要", -1),
						W("p", null, N(E.value.summary), 1),
						d[27] ||= W("h3", null, "原文短摘", -1),
						W("blockquote", null, N(E.value.excerpt), 1),
						E.value.source.startsWith("hpo_") ? (V(), H("p", jI, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : K("", !0),
						W("p", MI, [
							G(" 资料版本 v" + N(E.value.version) + " · 第 " + N(E.value.id.split(".").pop()) + " 段", 1),
							d[24] ||= W("br", null, null, -1),
							G("版本编号　" + N(E.value.revision), 1)
						]),
						W("div", NI, [
							k.value ? (V(), H("a", {
								key: 0,
								class: "btn",
								href: k.value
							}, "对照教材原段", 8, PI)) : K("", !0),
							O.value ? (V(), H("a", {
								key: 1,
								class: "primary btn",
								target: "_blank",
								rel: "noreferrer",
								href: O.value
							}, [d[25] ||= G("访问来源网站 ", -1), J(F(ol), { size: 15 })], 8, FI)) : K("", !0),
							A.value ? (V(), H("span", II, "来源链接不符合 HTTPS 安全规则，未显示。")) : K("", !0)
						])
					], 64)) : (V(), H("p", LI, N(D.value || "正在回读当前发布版本…"), 1))])], 544)
				], 2)) : (V(), H("div", sI, "正在连接心知…")),
				J(F(Fy), {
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
}, [["__scopeId", "data-v-ebf180d5"]]);
X(), Ec(RI).mount("#app");
