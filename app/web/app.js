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
	let t = ca || sa;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function zn(e) {
	let t = ra + 1, n = na.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = na[r], a = ua(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function Bn(e) {
	if (!(e.flags & 1)) {
		let t = ua(e), n = na[na.length - 1];
		!n || !(e.flags & 2) && t >= ua(n) ? na.push(e) : na.splice(zn(t), 0, e), e.flags |= 1, Vn();
	}
}
function Vn() {
	ca ||= sa.then(Kn);
}
function Hn(e) {
	if (!E(e)) aa && e.id === -1 ? aa.splice(oa + 1, 0, e) : e.flags & 1 || (ia.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) ia.push(e[t]);
	Vn();
}
function Un(e, t, n, r = ra + 1) {
	for (; r < na.length; r++) {
		let n = na[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			na.splice(r, 1), r = e ? r - 1 : ra, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function Wn(e, t, n = 0) {
	if (ia.length) {
		let e = ia, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < ia.length; i++) {
				let a = ia[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? ia[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => ua(e) - ua(t));
		if (ia.length = r, aa) {
			for (let e = 0; e < i.length; e++) aa.push(i[e]);
			return;
		}
		for (aa = i, oa = 0; oa < aa.length; oa++) {
			let e = aa[oa];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		aa = null, oa = 0;
	}
}
function Gn(e, t) {
	if (la) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(ia);
	e(), la = !0;
	try {
		Un(void 0, t), Wn(void 0, n, t);
	} finally {
		la = !1;
	}
}
function Kn(e) {
	try {
		for (ra = 0; ra < na.length; ra++) {
			let e = na[ra];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), Pn(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; ra < na.length; ra++) {
			let e = na[ra];
			e && (e.flags &= -2);
		}
		ra = -1, na.length = 0, Wn(e), ca = null, (na.length || ia.length) && Kn(e);
	}
}
function qn(e) {
	let t = da;
	return da = e, fa = e && e.type.__scopeId || null, t;
}
function I(e, t = da, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && ki(-1);
		let i = qn(t), a = wo.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = wo.length; e > a; e--) Oi();
			qn(i), r._d && ki(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function L(e, t) {
	if (da === null) return e;
	let n = Xi(da), r = e.dirs ||= [];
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
	if (jo) {
		let n = jo.provides, r = jo.parent && jo.parent.provides;
		r === n && (n = jo.provides = Object.create(r)), n[e] = t;
	}
}
function Xn(e, t, n = !1) {
	let r = Mo();
	if (r || eo) {
		let i = eo ? eo._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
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
	if (Lo) {
		if (a === "sync") {
			let e = ma();
			l = e.__watcherHandles ||= [];
		} else if (!c) {
			let e = () => {};
			return e.stop = v, e.resume = v, e.pause = v, e;
		}
	}
	let u = jo;
	s.call = (e, t, n) => Fn(e, u, t, n);
	let d = !1;
	a === "post" ? s.scheduler = (e) => {
		e.i = u, vo(e, u && u.suspense);
	} : a !== "sync" && (d = !0, s.scheduler = (e, t) => {
		t ? e() : Bn(e);
	}), s.augmentJob = (e) => {
		t && (e.flags |= 4), d && (e.flags |= 2, u && (e.id = u.uid, e.i = u));
	};
	let f = Ft(e, t, s);
	return Lo && (l ? l.push(f) : c && f()), f;
}
function tr(e, t, n) {
	let r = this.proxy, i = A(e) ? e.includes(".") ? nr(r, e) : () => r[e] : e.bind(r, r), a;
	k(t) ? a = t : (a = t.handler, n = t);
	let o = Fo(this), s = er(i, a.bind(r), n);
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
	if (d && r(o, t, n), !ha.has(e) && (!d || va(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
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
	let m = t.target = Sa(t.props, c), h = va(t.props);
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
	return a[ga] = o, e && (r(a, e, i), r(o, e, i)), o;
}
function sr() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return La(() => {
		e.isMounted = !0;
	}), Ba(() => {
		e.isUnmounting = !0;
	}), e;
}
function cr(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== So) {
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
			t[Ta] && t[Ta](!0);
			let a = b[y];
			if (a && Mi(e, a)) {
				let e = a.el[Ta];
				if (!e) {
					let t = hr(a);
					e = t && t.el[Ta];
				}
				e && e();
			}
			x(r, [t]);
		},
		enter(e) {
			if (e[Ta]) {
				C.delayedLeave && C.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = g || c, r = _ || l, a = v || u;
				else return;
			}
			let o = !1;
			e[Ea] = (t) => {
				o || (o = !0, x(t ? a : r, [e]), C.delayedLeave && C.delayedLeave(), e[Ea] = void 0);
			};
			let s = e[Ea].bind(null, !1);
			t ? S(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[Ea] && t[Ea](!0), n.isUnmounting) return r();
			x(d, [t]);
			let a = !1;
			t[Ta] = (n) => {
				a || (a = !0, r(), x(n ? m : p, [t]), t[Ta] = void 0, b[i] === e && delete b[i]);
			};
			let o = t[Ta].bind(null, !1);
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
	if (Pa(e)) return e = Fi(e), e.children = null, e;
}
function fr(e) {
	if (!Pa(e)) return _a(e.type) && e.children ? cr(e.children) : e;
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
		pr(_a(n.type) && fr(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && pr(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === J && E(e.children)) {
		let n = oi(e.children, !1);
		n && pr(n, t);
	}
}
function mr(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === J ? (o.patchFlag & 128 && i++, r = r.concat(mr(o.children, t, s))) : (t || o.type !== So) && r.push(s == null ? o : Fi(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function hr(e) {
	if (e.component) return hr(e.component.subTree);
	if (e.type === J) {
		let t = E(e.children) && oi(e.children, !1);
		return t ? hr(t) : void 0;
	}
	if (e.type !== So) return e;
}
// @__NO_SIDE_EFFECTS__
function z(e, t) {
	return k(e) ? /* @__PURE__ */ S({ name: e.name }, t, { setup: e }) : e;
}
function gr() {
	let e = Mo();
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
	if (Na(r) && !i) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && yr(e, t, n, r.component.subTree);
		return;
	}
	let a = r.shapeFlag & 4 ? Xi(r.component) : r.el, o = i ? null : a, { i: s, r: c } = e, l = t && t.r, u = s.refs === g ? s.refs = {} : s.refs, d = s.setupState, f = /* @__PURE__ */ xt(d), p = d === g ? y : (e) => !vr(u, e) && T(f, e), m = (e, t) => !(t && vr(u, t));
	if (l != null && l !== c) {
		if (br(t), A(l)) u[l] = null, p(l) && (d[l] = null);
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
					s(), ja.delete(e);
				};
				t.id = -1, ja.set(e, t), vo(t, n);
			} else br(e), s();
		}
	}
}
function br(e) {
	let t = ja.get(e);
	t && (t.flags |= 8, ja.delete(e));
}
function xr(e, t) {
	if (Ma(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Ma(r)) {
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
				let n = a(o, (t) => xr(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = jo;
			if (_r(e), u) return () => Cr(u, e);
			let t = (t) => {
				l = null, In(t, e, 13, !r, !0);
			};
			if (s && e.suspense || Lo) return p().then((t) => () => Cr(t, e)).catch((e) => (t(e), () => r ? Y(r, { error: e }) : null));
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
				e.isUnmounted || (a.value = !0, e.parent && Pa(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return Cr(u, e);
				if (c.value && r) return Y(r, { error: c.value });
				if (n && !d.value) return Cr(n, e);
			};
		}
	});
}
function Cr(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = Y(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
function wr(e, t) {
	Er(e, "a", t);
}
function Tr(e, t) {
	Er(e, "da", t);
}
function Er(e, t, n = jo) {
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
		for (; e && e.parent;) Pa(e.parent.vnode) && Dr(r, t, n, e), e = e.parent;
	}
}
function Dr(e, t, n, r) {
	let i = Or(t, e, r, !0), a = Or("um", () => C(r[t], i), n);
	a.flags = 16;
}
function Or(e, t, n = jo, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			We();
			let i = Fo(n), a = Fn(t, n, e, r);
			return i(), Ge(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
function kr(e, t = jo) {
	Or("ec", e, t);
}
function Ar(e) {
	return A(e) ? jr(Ga, e, !1) || e : e || Ka;
}
function jr(e, t, n = !0, r = !1) {
	let i = da || jo;
	if (i) {
		let n = i.type;
		if (e === Ga) {
			let e = Zi(n, !1);
			if (e && (e === t || e === de(t) || e === me(de(t)))) return n;
		}
		let a = Mr(i[e] || n[e], t) || Mr(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function Mr(e, t) {
	return e && (e[t] || e[de(t)] || e[me(de(t))]);
}
function B(e, t, n, r) {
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
function V(e, t, n, r, i, a) {
	if (n ??= {}, da.ce || da.parent && Na(da.parent) && da.parent.ce) {
		let e = a != null && n.key == null ? S({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), H(), W(J, null, [Y("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = wo.length;
	H();
	let c;
	try {
		let i = o && Nr(o(n)), s = n.key || a || i && i.key;
		c = W(J, { key: (s && !j(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = wo.length; e > s; e--) Oi();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Nr(e) {
	return e.some((e) => !ji(e) || !(e.type === So || e.type === J && !Nr(e.children))) ? e : null;
}
function Pr(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : he(r)] = e[r];
	return n;
}
function Fr() {
	return Ir("useAttrs").attrs;
}
function Ir(e) {
	let t = Mo();
	return t.setupContext ||= Yi(t);
}
function Lr(e) {
	return E(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Rr(e, t) {
	let n = Lr(e);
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
function zr(e, t) {
	return !e || !t ? e || t : E(e) && E(t) ? e.concat(t) : S({}, Lr(e), Lr(t));
}
function Br(e) {
	let t = Wr(e), n = e.proxy, r = e.ctx;
	Za = !1, t.beforeCreate && Hr(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: o, watch: s, provide: c, inject: l, created: u, beforeMount: d, mounted: f, beforeUpdate: p, updated: m, activated: h, deactivated: g, beforeDestroy: _, beforeUnmount: y, destroyed: b, unmounted: x, render: S, renderTracked: C, renderTriggered: w, errorCaptured: T, serverPrefetch: D, expose: ee, inheritAttrs: O, components: A, directives: j, filters: te } = t;
	if (l && Vr(l, r, null), o) for (let e in o) {
		let t = o[e];
		k(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		M(t) && (e.data = /* @__PURE__ */ ft(t));
	}
	if (Za = !0, a) for (let e in a) {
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
	if (s) for (let e in s) Ur(s[e], r, n, e);
	if (c) {
		let e = k(c) ? c.call(n) : c;
		Reflect.ownKeys(e).forEach((t) => {
			Yn(t, e[t]);
		});
	}
	u && Hr(u, e, "c");
	function ne(e, t) {
		E(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (ne(Ia, d), ne(La, f), ne(Ra, p), ne(za, m), ne(wr, h), ne(Tr, g), ne(kr, T), ne(Wa, C), ne(Ua, w), ne(Ba, y), ne(Va, x), ne(Ha, D), E(ee)) {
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
	S && e.render === v && (e.render = S), O != null && (e.inheritAttrs = O), A && (e.components = A), j && (e.directives = j), D && _r(e);
}
function Vr(e, t, n = v) {
	E(e) && (e = Jr(e));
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
function Hr(e, t, n) {
	Fn(E(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function Ur(e, t, n, r) {
	let i = r.includes(".") ? nr(n, r) : () => n[r];
	if (A(e)) {
		let n = t[e];
		k(n) && R(i, n);
	} else if (k(e)) R(i, e.bind(n));
	else if (M(e)) {
		if (E(e)) e.forEach((e) => Ur(e, t, n, r));
		else {
			let r = k(e.handler) ? e.handler.bind(n) : t[e.handler];
			k(r) && R(i, r, e);
		}
	}
}
function Wr(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => Gr(c, e, o, !0)), Gr(c, t, o)), M(t) && a.set(t, c), c;
}
function Gr(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && Gr(e, a, n, !0), i && i.forEach((t) => Gr(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = Qa[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
function Kr(e, t) {
	return t ? e ? function() {
		return S(k(e) ? e.call(this, this) : e, k(t) ? t.call(this, this) : t);
	} : t : e;
}
function qr(e, t) {
	return Xr(Jr(e), Jr(t));
}
function Jr(e) {
	if (E(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function Yr(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function Xr(e, t) {
	return e ? S(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function Zr(e, t) {
	return e ? E(e) && E(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : S(/* @__PURE__ */ Object.create(null), Lr(e), Lr(t ?? {})) : t;
}
function Qr(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = S(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = Yr(e[r], t[r]);
	return n;
}
function $r() {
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
function ei(e, t) {
	return function(n, r = null) {
		k(n) || (n = S({}, n)), r != null && !M(r) && (r = null);
		let i = $r(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: $a++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Ho,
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
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, Xi(u.component);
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
				let t = eo;
				eo = c;
				try {
					return e();
				} finally {
					eo = t;
				}
			}
		};
		return c;
	};
}
function ti(e, t, n = g) {
	let r = Mo(), i = de(t), a = pe(t), o = to(e, i), s = kt((o, s) => {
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
function ni(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || g, i = n, a = t.startsWith("update:"), o = a && to(r, t.slice(7));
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
function ri(e, t, n = !1) {
	let r = n ? no : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!k(e)) {
		let r = (e) => {
			let n = ri(e, t, !0);
			n && (s = !0, S(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (M(e) && r.set(e, null), null) : (E(a) ? a.forEach((e) => o[e] = null) : S(o, a), M(e) && r.set(e, o), o);
}
function ii(e, t) {
	return !e || !b(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), T(e, t[0].toLowerCase() + t.slice(1)) || T(e, pe(t)) || T(e, t));
}
function ai(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: l, renderCache: u, props: d, data: f, setupState: p, ctx: m, inheritAttrs: h } = e, g = qn(e), _, v;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			_ = Li(l.call(t, e, u, d, p, f, m)), v = s;
		} else {
			let e = t;
			_ = Li(e.length > 1 ? e(d, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(d, null)), v = t.props ? s : ro(s);
		}
	} catch (t) {
		wo.length = 0, In(t, e, 1), _ = Y(So);
	}
	let y = _;
	if (v && h !== !1) {
		let e = Object.keys(v), { shapeFlag: t } = y;
		e.length && t & 7 && (a && e.some(x) && (v = io(v, a)), y = Fi(y, v, !1, !0));
	}
	return n.dirs && (y = Fi(y, null, !1, !0), y.dirs = y.dirs ? y.dirs.concat(n.dirs) : n.dirs), n.transition && pr(_a(y.type) && fr(y) || y, n.transition), _ = y, qn(g), _;
}
function oi(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (ji(r)) {
			if (r.type !== So || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
function si(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? ci(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (li(o, r, n) && !ii(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || ci(r, o, l) : !!o;
	return !1;
}
function ci(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!T(e, a) || li(t, e, a) && !ii(n, a)) return !0;
	}
	return !1;
}
function li(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && M(r) && M(i) ? !p(r, i) : r !== i;
}
function ui({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
function di(e, t, n, r = !1) {
	let i = {}, a = oo();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), pi(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ pt(i) : e.type.props ? i : a, e.attrs = a;
}
function fi(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ xt(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (ii(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (T(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = de(o);
						i[t] = mi(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		pi(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (T(t, a) || (r = pe(a)) !== a && T(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = mi(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && T(t, e) || (delete a[e], l = !0);
	}
	l && Ye(e.attrs, "set", "");
}
function pi(e, t, n, r) {
	let [i, a] = e.propsOptions, o = !1, s;
	if (t) for (let c in t) {
		if (se(c)) continue;
		let l = t[c], u;
		i && T(i, u = de(c)) ? !a || !a.includes(u) ? n[u] = l : (s ||= {})[u] = l : ii(e.emitsOptions, c) || c in r && l === r[c] || (r[c] = l, o = !0);
	}
	if (a) {
		let t = /* @__PURE__ */ xt(n), r = s || g;
		for (let o = 0; o < a.length; o++) {
			let s = a[o];
			n[s] = mi(i, t, s, r[s], e, !T(r, s));
		}
	}
	return o;
}
function mi(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = T(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && k(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = Fo(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === pe(n)) && (r = !0));
	}
	return r;
}
function hi(e, t, n = !1) {
	let r = n ? co : t.propsCache, i = r.get(e);
	if (i) return i;
	let a = e.props, o = {}, s = [], c = !1;
	if (!k(e)) {
		let r = (e) => {
			c = !0;
			let [n, r] = hi(e, t, !0);
			S(o, n), r && s.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!a && !c) return M(e) && r.set(e, _), _;
	if (E(a)) for (let e = 0; e < a.length; e++) {
		let t = de(a[e]);
		gi(t) && (o[t] = g);
	}
	else if (a) for (let e in a) {
		let t = de(e);
		if (gi(t)) {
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
function gi(e) {
	return e[0] !== "$" && !se(e);
}
function _i(e) {
	return vi(e);
}
function vi(e, t) {
	let n = Se();
	n.__VUE__ = !0;
	let { insert: r, remove: i, patchProp: a, createElement: o, createText: s, createComment: c, setText: l, setElementText: u, parentNode: d, nextSibling: f, setScopeId: p = v, insertStaticContent: m } = e, h = (e, t, n, r = null, i = null, a = null, o = void 0, s = null, c = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Mi(e, t) && (r = me(e), le(e, i, a, !0), e = null), t.patchFlag === -2 && (c = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === _ && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: l, ref: u, shapeFlag: d } = t;
		switch (l) {
			case xo:
				y(e, t, n, r);
				break;
			case So:
				b(e, t, n, r);
				break;
			case Co:
				e ?? x(t, n, r, o);
				break;
			case J:
				A(e, t, n, r, i, a, o, s, c);
				break;
			default: d & 1 ? w(e, t, n, r, i, a, o, s, c) : d & 6 ? j(e, t, n, r, i, a, o, s, c) : (d & 64 || d & 128) && l.process(e, t, n, r, i, a, o, s, c, ge);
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
				n && n._beginPatch(), ee(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, i, s, c, l, d) => {
		let f, p, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (f = e.el = o(e.type, c, m && m.is, m), h & 8 ? u(f, e.children) : h & 16 && D(e.children, f, null, i, s, yi(e, c), l, d), _ && Jn(e, null, i, "created"), E(f, e, e.scopeId, l, i), m) {
			for (let e in m) e !== "value" && !se(e) && a(f, e, null, m[e], c, i);
			"value" in m && a(f, "value", null, m.value, c), (p = m.onVnodeBeforeMount) && Vi(p, i, e);
		}
		_ && Jn(e, null, i, "beforeMount");
		let v = xi(s, g);
		v ? g.beforeEnter(f) : g && !g.persisted && (f[bo] = !0), r(f, t, n), ((p = m && m.onVnodeMounted) || v || _) && vo(() => {
			try {
				p && Vi(p, i, e), v && g.enter(f), _ && Jn(e, null, i, "mounted");
			} finally {}
		}, s);
	}, E = (e, t, n, r, i) => {
		if (n && p(e, n), r) for (let t = 0; t < r.length; t++) p(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || yo(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Ri(e[l]) : Li(e[l]);
			h(null, c, t, n, r, i, a, o, s);
		}
	}, ee = (e, t, n, r, i, o, s) => {
		let c = t.el = e.el, { patchFlag: l, dynamicChildren: d, dirs: f } = t;
		l |= e.patchFlag & 16;
		let p = e.props || g, m = t.props || g, h;
		if (n && bi(n, !1), (h = m.onVnodeBeforeUpdate) && Vi(h, n, t, e), f && Jn(t, e, n, "beforeUpdate"), n && bi(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (l = 0, s = !1, d = null), (p.innerHTML && m.innerHTML == null || p.textContent && m.textContent == null) && u(c, ""), d ? O(e.dynamicChildren, d, c, n, r, yi(t, i), o) : s || ie(e, t, c, null, n, r, yi(t, i), o, !1), l > 0) {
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
		((h = m.onVnodeUpdated) || f) && vo(() => {
			h && Vi(h, n, t, e), f && Jn(t, e, n, "updated");
		}, r);
	}, O = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || Ei(c), f = u && (c.type === J || !Mi(c, l) || c.shapeFlag & 198) ? d(u) : n;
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
		h && (l = l ? l.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, c, l, u)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (O(e.dynamicChildren, m, n, a, o, c, l), (t.key != null || a && t === a.subTree) && Si(e, t, !0)) : ie(e, t, n, f, a, o, c, l, u);
	}, j = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : M(t, n, r, i, a, o, c) : te(e, t, c);
	}, M = (e, t, n, r, i, a, o) => {
		let s = e.component = Ui(e, r, i);
		if (Pa(e) && (s.ctx.renderer = ge), Gi(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ne, o, a), !e.el) {
				let r = s.subTree = Y(So);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ne(s, e, t, n, i, a, o);
	}, te = (e, t, n) => {
		let r = t.component = e.component;
		if (si(e, t, n)) {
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
					let n = wi(e);
					if (n) {
						t && (t.el = c.el, re(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? vo(t, i) : l());
							};
							t.flags = 48, vo(t, i);
						});
						return;
					}
				}
				let u = t, f;
				bi(e, !1), t ? (t.el = c.el, re(e, t, o)) : t = c, n && _e(n), (f = t.props && t.props.onVnodeBeforeUpdate) && Vi(f, s, t, c), bi(e, !0);
				let p = ai(e), m = e.subTree;
				e.subTree = p, h(m, p, d(m.el || Ei(m)), me(m), e, i, a), t.el = p.el, u === null && ui(e, p.el), r && vo(r, i), (f = t.props && t.props.onVnodeUpdated) && vo(() => Vi(f, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Na(t);
				if (bi(e, !1), l && _e(l), !m && (o = c && c.onVnodeBeforeMount) && Vi(o, d, t), bi(e, !0), s && ye) {
					let t = () => {
						e.subTree = ai(e), ye(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = ai(e);
					h(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && vo(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					vo(() => Vi(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Na(d.vnode) && d.vnode.shapeFlag & 256) && e.a && vo(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Vt(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => Bn(u), bi(e, !0), l();
	}, re = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, fi(e, t.props, r, n), _o(e, t.children, n), We(), Un(e), Ge();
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
			let r = t[f] = c ? Ri(t[f]) : Li(t[f]);
			h(e[f], r, n, null, i, a, o, s, c);
		}
		l > u ? pe(e, i, a, !0, !1, d) : D(t, n, r, i, a, o, s, c, d);
	}, oe = (e, t, n, r, i, a, o, s, c) => {
		let l = 0, u = t.length, d = e.length - 1, f = u - 1;
		for (; l <= d && l <= f;) {
			let r = e[l], u = t[l] = c ? Ri(t[l]) : Li(t[l]);
			if (Mi(r, u)) h(r, u, n, null, i, a, o, s, c);
			else break;
			l++;
		}
		for (; l <= d && l <= f;) {
			let r = e[d], l = t[f] = c ? Ri(t[f]) : Li(t[f]);
			if (Mi(r, l)) h(r, l, n, null, i, a, o, s, c);
			else break;
			d--, f--;
		}
		if (l > d) {
			if (l <= f) {
				let e = f + 1, d = e < u ? t[e].el : r;
				for (; l <= f;) h(null, t[l] = c ? Ri(t[l]) : Li(t[l]), n, d, i, a, o, s, c), l++;
			}
		} else if (l > f) for (; l <= d;) le(e[l], i, a, !0), l++;
		else {
			let p = l, m = l, g = /* @__PURE__ */ new Map();
			for (l = m; l <= f; l++) {
				let e = t[l] = c ? Ri(t[l]) : Li(t[l]);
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
				else for (v = m; v <= f; v++) if (C[v - m] === 0 && Mi(r, t[v])) {
					u = v;
					break;
				}
				u === void 0 ? le(r, i, a, !0) : (C[u - m] = l + 1, u >= S ? S = u : x = !0, h(r, t[u], n, null, i, a, o, s, c), y++);
			}
			let w = x ? Ci(C) : _;
			for (v = w.length - 1, l = b - 1; l >= 0; l--) {
				let e = m + l, d = t[e], f = t[e + 1], p = e + 1 < u ? f.el || Ei(f) : r;
				C[l] === 0 ? h(null, d, n, p, i, a, o, s, c) : x && (v < 0 || l !== w[v] ? ce(d, n, p, 2) : v--);
			}
		}
	}, ce = (e, t, n, a, o = null) => {
		let { el: s, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ce(e.component.subTree, t, n, a);
		else if (d & 128) e.suspense.move(t, n, a);
		else if (d & 64) c.move(e, t, n, ge);
		else if (c === J) {
			r(s, t, n);
			for (let e = 0; e < u.length; e++) ce(u[e], t, n, a);
			r(e.anchor, t, n);
		} else if (c === Co) S(e, t, n);
		else if (a !== 2 && d & 1 && l) {
			if (a === 0) l.persisted && !s[Ta] ? r(s, t, n) : (l.beforeEnter(s), r(s, t, n), vo(() => l.enter(s), o));
			else {
				let { leave: a, delayLeave: o, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? i(s) : r(s, t, n);
				}, d = () => {
					let e = s._isLeaving || !!s[Ta];
					s._isLeaving && s[Ta](!0), l.persisted && !e ? u() : a(s, () => {
						u(), c && c();
					});
				};
				o ? o(s, u, d) : d();
			}
		} else r(s, t, n);
	}, le = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (We(), yr(s, null, n, e, !0), Ge()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Na(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && Vi(_, t, e), u & 6) fe(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Jn(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ge, r) : l && !l.hasOnce && (a !== J || d > 0 && d & 64) ? pe(l, t, n, !1, !0) : (a === J && d & 384 || !i && u & 16) && pe(c, t, n), r && ue(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && vo(() => {
			_ && Vi(_, t, e), h && Jn(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, ue = (e) => {
		let { type: t, el: n, anchor: r, transition: a } = e, o = t === J;
		if (o && !a) {
			de(n, r);
			return;
		}
		if (t === Co) {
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
		Ti(c), Ti(l), r && _e(r), i.stop(), a ? (a.flags |= 8, le(o, e, t, n)) : o && (o.transition = e.vnode.transition, le(o, e, t, n)), s && vo(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, vo(u, t);
	}, pe = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) le(e[o], t, n, r, i);
	}, me = (e) => {
		if (e.shapeFlag & 6) return me(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = f(e.anchor || e.el), n = t && t[ga];
		return n ? f(n) : t;
	}, he = (e, t, n) => {
		Gn(() => {
			e == null ? t._vnode && le(t._vnode, null, null, !0) : h(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : Hi());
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
		createApp: ei(he, ve)
	};
}
function yi({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function bi({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function xi(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function Si(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (E(r) && E(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Ri(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && Si(t, a)), a.type === xo && (a.patchFlag === -1 && (a = i[e] = Ri(a)), a.el = t.el), a.type === So && !a.el && (a.el = t.el);
	}
}
function Ci(e) {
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
function wi(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : wi(t);
}
function Ti(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function Ei(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return Ei(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? Ei(n.activeBranch) : null;
}
function Di(e, t) {
	t && t.pendingBranch ? E(e) ? t.effects.push(...e) : t.effects.push(e) : Hn(e);
}
function H(e = !1) {
	wo.push(To = e ? null : []);
}
function Oi() {
	wo.pop(), To = wo[wo.length - 1] || null;
}
function ki(e, t = !1) {
	Eo += e, e < 0 && To && t && (To.hasOnce = !0);
}
function Ai(e) {
	return e.dynamicChildren = Eo > 0 ? To || _ : null, Oi(), Eo > 0 && To && To.push(e), e;
}
function U(e, t, n, r, i, a) {
	return Ai(G(e, t, n, r, i, a, !0));
}
function W(e, t, n, r, i) {
	return Ai(Y(e, t, n, r, i, !0));
}
function ji(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Mi(e, t) {
	return e.type === t.type && e.key === t.key;
}
function G(e, t = null, n = null, r = 0, i = null, a = e === J ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Do(t),
		ref: t && Oo(t),
		scopeId: fa,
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
		ctx: da
	};
	return s ? (zi(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= A(n) ? 8 : 16), Eo > 0 && !o && To && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && To.push(c), c;
}
function Ni(e, t = null, n = null, r = 0, a = null, s = !1) {
	if (e && e !== Ka || (e = So), ji(e)) {
		let r = Fi(e, t, !0);
		return n && zi(r, n), Eo > 0 && !s && To && (r.shapeFlag & 6 ? To[To.indexOf(e)] = r : To.push(r)), r.patchFlag = -2, r;
	}
	if (Qi(e) && (e = e.__vccOpts), t) {
		t = Pi(t);
		let { class: e, style: n } = t;
		e && !A(e) && (t.class = o(e)), M(n) && (/* @__PURE__ */ bt(n) && !E(n) && (n = S({}, n)), t.style = i(n));
	}
	let c = A(e) ? 1 : yo(e) ? 128 : _a(e) ? 64 : M(e) ? 4 : k(e) ? 2 : 0;
	return G(e, t, n, r, a, c, s, !0);
}
function Pi(e) {
	return e ? /* @__PURE__ */ bt(e) ? S({}, e) : so(e) ? S({}, e[Bo] || e) : e : null;
}
function Fi(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? Bi(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Do(l),
		ref: t && t.ref ? n && a ? E(a) ? a.concat(Oo(t)) : [a, Oo(t)] : Oo(t) : a,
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
		ssContent: e.ssContent && Fi(e.ssContent),
		ssFallback: e.ssFallback && Fi(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && pr(u, c.clone(u)), u;
}
function K(e = " ", t = 0) {
	return Y(xo, null, e, t);
}
function Ii(e, t) {
	let n = Y(Co, null, e);
	return n.staticCount = t, n;
}
function q(e = "", t = !1) {
	return t ? (H(), W(So, null, e)) : Y(So, null, e);
}
function Li(e) {
	return e == null || typeof e == "boolean" ? Y(So) : E(e) ? Y(J, null, e.slice()) : ji(e) ? Ri(e) : Y(xo, null, String(e));
}
function Ri(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Fi(e);
}
function zi(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (E(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), zi(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !so(t) ? t._ctx = da : r === 3 && da && (da.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (k(t)) {
		if (r & 65) {
			zi(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: da
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [K(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function Bi(...e) {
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
function Vi(e, t, n, r = null) {
	Fn(e, t, 7, [n, r]);
}
function Hi() {
	return Ao;
}
function Ui(e, t, n) {
	let r = e.type, i = (t ? t.appContext : e.appContext) || ko, a = {
		uid: Ao++,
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
		propsOptions: hi(r, i),
		emitsOptions: ri(r, i),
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
	return a.ctx = { _: a }, a.root = t ? t.root : a, a.emit = ni.bind(null, a), e.ce && e.ce(a), a;
}
function Wi(e) {
	return e.vnode.shapeFlag & 4;
}
function Gi(e, t = !1, n = !1) {
	t && Po(t);
	let { props: r, children: i } = e.vnode, a = Wi(e);
	di(e, r, a, t), go(e, i, n || t);
	let o = a ? Ki(e, t) : void 0;
	return t && Po(!1), o;
}
function Ki(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Xa);
	let { setup: r } = n;
	if (r) {
		We();
		let n = e.setupContext = r.length > 1 ? Yi(e) : null, i = Fo(e), a = Pn(r, e, 0, [e.props, n]), o = te(a);
		if (Ge(), i(), (o || e.sp) && !Na(e) && _r(e), o) {
			if (a.then(Io, Io), t) return a.then((n) => {
				Po(!0);
				try {
					qi(e, n, t);
				} finally {
					Po(!1);
				}
			}).catch((t) => {
				In(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else qi(e, a, t);
	} else Ji(e, t);
}
function qi(e, t, n) {
	k(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : M(t) && (e.setupState = Ot(t)), Ji(e, n);
}
function Ji(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && Ro && !r.render) {
			let t = r.template || Wr(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r;
				r.render = Ro(t, S(S({
					isCustomElement: n,
					delimiters: a
				}, i), o));
			}
		}
		e.render = r.render || v, zo && zo(e);
	}
	{
		let t = Fo(e);
		We();
		try {
			Br(e);
		} finally {
			Ge(), t();
		}
	}
}
function Yi(e) {
	return {
		attrs: new Proxy(e.attrs, Vo),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function Xi(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(Ot(St(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ja) return Ja[n](e);
		},
		has(e, t) {
			return t in e || t in Ja;
		}
	}) : e.proxy;
}
function Zi(e, t = !0) {
	return k(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Qi(e) {
	return k(e) && "__vccOpts" in e;
}
function $i(e, t, n) {
	try {
		ki(-1);
		let r = arguments.length;
		return r === 2 ? M(t) && !E(t) ? ji(t) ? Y(e, null, [t]) : Y(e, t) : Y(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && ji(n) && (n = [n]), Y(e, t, n));
	} finally {
		ki(1);
	}
}
function ea(e, t, n, r) {
	let i = n[r];
	if (i && ta(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function ta(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (ge(n[e], t[e])) return !1;
	return Eo > 0 && To && To.push(e), !0;
}
var na, ra, ia, aa, oa, sa, ca, la, ua, da, fa, pa, ma, ha, ga, _a, va, ya, ba, xa, Sa, Ca, wa, Ta, Ea, Da, Oa, ka, Aa, ja, Ma, Na, Pa, Fa, Ia, La, Ra, za, Ba, Va, Ha, Ua, Wa, Ga, Ka, qa, Ja, Ya, Xa, Za, Qa, $a, eo, to, no, ro, io, ao, oo, so, co, lo, uo, fo, po, mo, ho, go, _o, vo, yo, bo, J, xo, So, Co, wo, To, Eo, Do, Oo, Y, ko, Ao, jo, Mo, No, Po, Fo, Io, Lo, Ro, zo, Bo, Vo, X, Ho, Uo = t((() => {
	Nn(), je(), na = [], ra = -1, ia = [], aa = null, oa = 0, sa = /* @__PURE__ */ Promise.resolve(), ca = null, la = !1, ua = (e) => e.id == null ? e.flags & 2 ? -1 : Infinity : e.id, da = null, fa = null, pa = /* @__PURE__ */ Symbol.for("v-scx"), ma = () => Xn(pa), ha = /* @__PURE__ */ new WeakMap(), ga = /* @__PURE__ */ Symbol("_vte"), _a = (e) => e.__isTeleport, va = (e) => e && (e.disabled || e.disabled === ""), ya = (e) => e && (e.defer || e.defer === ""), ba = (e) => typeof SVGElement < "u" && e instanceof SVGElement, xa = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Sa = (e, t) => {
		let n = e && e.to;
		return A(n) ? t ? t(n) : null : n;
	}, Ca = {
		name: "Teleport",
		__isTeleport: !0,
		process(e, t, n, r, i, a, o, s, c, l) {
			let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = va(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
				e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
			}, x = (e = t) => {
				let n = va(e.props), r = e.target = Sa(e.props, m), a = or(r, e, h, p);
				r && (o !== "svg" && ba(r) ? o = "svg" : o !== "mathml" && xa(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ar(e, !1)));
			}, S = (e) => {
				let t = () => {
					if (ha.get(e) === t) {
						if (ha.delete(e), va(e.props)) {
							let t = _(e.el) || n;
							b(e, t, e.anchor), ar(e, !0);
						}
						x(e);
					}
				};
				ha.set(e, t), vo(t, a);
			};
			if (e == null) {
				let e = t.el = h(""), i = t.anchor = h("");
				if (p(e, n, r), p(i, n, r), ya(t.props) || a && a.pendingBranch) {
					S(t);
					return;
				}
				v && (b(t, n, i), ar(t, !0)), x();
			} else {
				t.el = e.el;
				let r = t.anchor = e.anchor, u = ha.get(e);
				if (u) {
					u.flags |= 8, ha.delete(e), S(t);
					return;
				}
				t.targetStart = e.targetStart;
				let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = va(e.props), _ = g ? n : p, b = g ? r : h;
				if (o === "svg" || ba(p) ? o = "svg" : (o === "mathml" || xa(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), Si(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : rr(t, n, r, l, 1);
				else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
					let e = Sa(t.props, m);
					e && (t.target = e, rr(t, e, null, l, 0));
				} else g && rr(t, p, h, l, 1);
				ar(t, v);
			}
		},
		remove(e, t, n, { um: r, o: { remove: i } }, a) {
			let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = va(f), m = a || !p, h = ha.get(e);
			if (h && (h.flags |= 8, ha.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
				let i = s[e];
				r(i, t, n, m, !!i.dynamicChildren);
			}
		},
		move: rr,
		hydrate: ir
	}, wa = Ca, Ta = /* @__PURE__ */ Symbol("_leaveCb"), Ea = /* @__PURE__ */ Symbol("_enterCb"), Da = [Function, Array], Oa = {
		mode: String,
		appear: Boolean,
		persisted: Boolean,
		onBeforeEnter: Da,
		onEnter: Da,
		onAfterEnter: Da,
		onEnterCancelled: Da,
		onBeforeLeave: Da,
		onLeave: Da,
		onAfterLeave: Da,
		onLeaveCancelled: Da,
		onBeforeAppear: Da,
		onAppear: Da,
		onAfterAppear: Da,
		onAppearCancelled: Da
	}, ka = {
		name: "BaseTransition",
		props: Oa,
		setup(e, { slots: t }) {
			let n = Mo(), r = sr();
			return () => {
				let i = t.default && mr(t.default(), !0), a = i && i.length ? cr(i) : n.subTree ? q() : void 0;
				if (!a) return;
				let o = /* @__PURE__ */ xt(e), { mode: s } = o;
				if (r.isLeaving) return dr(a);
				let c = fr(a);
				if (!c) return dr(a);
				let l = ur(c, o, r, n);
				c.type !== So && pr(c, l);
				let u = n.subTree && fr(n.subTree);
				if (u && u.type !== So && !Mi(u, c) && hr(n.subTree)) {
					let e = ur(u, o, r, n);
					if (pr(u, e), s === "out-in" && c.type !== So) return r.isLeaving = !0, e.afterLeave = () => {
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
					s === "in-out" && c.type !== So ? e.delayLeave = (e, t, n) => {
						let i = lr(r, u);
						i[String(u.key)] = u, e[Ta] = () => {
							t(), e[Ta] = void 0, delete l.delayedLeave, u = void 0;
						}, l.delayedLeave = () => {
							n(), delete l.delayedLeave, u = void 0;
						};
					} : u = void 0;
				} else u &&= void 0;
				return a;
			};
		}
	}, Aa = ka, ja = /* @__PURE__ */ new WeakMap(), Ma = (e) => e.nodeType === 8, Se().requestIdleCallback, Se().cancelIdleCallback, Na = (e) => !!e.type.__asyncLoader, Pa = (e) => e.type.__isKeepAlive, Fa = (e) => (t, n = jo) => {
		Lo && e !== "sp" || Or(e, (...e) => t(...e), n);
	}, Ia = Fa("bm"), La = Fa("m"), Ra = Fa("bu"), za = Fa("u"), Ba = Fa("bum"), Va = Fa("um"), Ha = Fa("sp"), Ua = Fa("rtg"), Wa = Fa("rtc"), Ga = "components", Ka = /* @__PURE__ */ Symbol.for("v-ndc"), qa = (e) => e ? Wi(e) ? Xi(e) : qa(e.parent) : null, Ja = /* @__PURE__ */ S(/* @__PURE__ */ Object.create(null), {
		$: (e) => e,
		$el: (e) => e.vnode.el,
		$data: (e) => e.data,
		$props: (e) => e.props,
		$attrs: (e) => e.attrs,
		$slots: (e) => e.slots,
		$refs: (e) => e.refs,
		$parent: (e) => qa(e.parent),
		$root: (e) => qa(e.root),
		$host: (e) => e.ce,
		$emit: (e) => e.emit,
		$options: (e) => Wr(e),
		$forceUpdate: (e) => e.f ||= () => {
			Bn(e.update);
		},
		$nextTick: (e) => e.n ||= Rn.bind(e.proxy),
		$watch: (e) => tr.bind(e)
	}), Ya = (e, t) => e !== g && !e.__isScriptSetup && T(e, t), Xa = {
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
				else if (Ya(r, t)) return o[t] = 1, r[t];
				else if (i !== g && T(i, t)) return o[t] = 2, i[t];
				else if (T(a, t)) return o[t] = 3, a[t];
				else if (n !== g && T(n, t)) return o[t] = 4, n[t];
				else Za && (o[t] = 0);
			}
			let l = Ja[t], u, d;
			if (l) return t === "$attrs" && Je(e.attrs, "get", ""), l(e);
			if ((u = s.__cssModules) && (u = u[t])) return u;
			if (n !== g && T(n, t)) return o[t] = 4, n[t];
			if (d = c.config.globalProperties, T(d, t)) return d[t];
		},
		set({ _: e }, t, n) {
			let { data: r, setupState: i, ctx: a } = e;
			return Ya(i, t) ? (i[t] = n, !0) : r !== g && T(r, t) ? (r[t] = n, !0) : T(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (a[t] = n, !0);
		},
		has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: i, props: a, type: o } }, s) {
			let c;
			return !!(n[s] || e !== g && s[0] !== "$" && T(e, s) || Ya(t, s) || T(a, s) || T(r, s) || T(Ja, s) || T(i.config.globalProperties, s) || (c = o.__cssModules) && c[s]);
		},
		defineProperty(e, t, n) {
			return n.get == null ? T(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
		}
	}, Za = !0, Qa = {
		data: Kr,
		props: Zr,
		emits: Zr,
		methods: Xr,
		computed: Xr,
		beforeCreate: Yr,
		created: Yr,
		beforeMount: Yr,
		mounted: Yr,
		beforeUpdate: Yr,
		updated: Yr,
		beforeDestroy: Yr,
		beforeUnmount: Yr,
		destroyed: Yr,
		unmounted: Yr,
		activated: Yr,
		deactivated: Yr,
		errorCaptured: Yr,
		serverPrefetch: Yr,
		components: Xr,
		directives: Xr,
		watch: Qr,
		provide: Kr,
		inject: qr
	}, $a = 0, eo = null, to = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${de(t)}Modifiers`] || e[`${pe(t)}Modifiers`], no = /* @__PURE__ */ new WeakMap(), ro = (e) => {
		let t;
		for (let n in e) (n === "class" || n === "style" || b(n)) && ((t ||= {})[n] = e[n]);
		return t;
	}, io = (e, t) => {
		let n = {};
		for (let r in e) x(r) && r.slice(9) in t || (n[r] = e[r]);
		return n;
	}, ao = {}, oo = () => Object.create(ao), so = (e) => Object.getPrototypeOf(e) === ao, co = /* @__PURE__ */ new WeakMap(), lo = (e) => e === "_" || e === "_ctx" || e === "$stable", uo = (e) => E(e) ? e.map(Li) : [Li(e)], fo = (e, t, n) => {
		if (t._n) return t;
		let r = I((...e) => uo(t(...e)), n);
		return r._c = !1, r;
	}, po = (e, t, n) => {
		let r = e._ctx;
		for (let n in e) {
			if (lo(n)) continue;
			let i = e[n];
			if (k(i)) t[n] = fo(n, i, r);
			else if (i != null) {
				let e = uo(i);
				t[n] = () => e;
			}
		}
	}, mo = (e, t) => {
		let n = uo(t);
		e.slots.default = () => n;
	}, ho = (e, t, n) => {
		for (let r in t) (n || !lo(r)) && (e[r] = t[r]);
	}, go = (e, t, n) => {
		let r = e.slots = oo();
		if (e.vnode.shapeFlag & 32) {
			let e = t._;
			e ? (ho(r, t, n), n && ve(r, "_", e, !0)) : po(t, r);
		} else t && mo(e, t);
	}, _o = (e, t, n) => {
		let { vnode: r, slots: i } = e, a = !0, o = g;
		if (r.shapeFlag & 32) {
			let e = t._;
			e ? n && e === 1 ? a = !1 : ho(i, t, n) : (a = !t.$stable, po(t, i)), o = t;
		} else t && (mo(e, t), o = { default: 1 });
		if (a) for (let e in i) !lo(e) && o[e] == null && delete i[e];
	}, vo = Di, yo = (e) => e.__isSuspense, bo = /* @__PURE__ */ Symbol("_deferredEnter"), J = /* @__PURE__ */ Symbol.for("v-fgt"), xo = /* @__PURE__ */ Symbol.for("v-txt"), So = /* @__PURE__ */ Symbol.for("v-cmt"), Co = /* @__PURE__ */ Symbol.for("v-stc"), wo = [], To = null, Eo = 1, Do = ({ key: e }) => e ?? null, Oo = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : A(e) || /* @__PURE__ */ Ct(e) || k(e) ? {
		i: da,
		r: e,
		k: t,
		f: !!n
	} : e), Y = Ni, ko = /* @__PURE__ */ $r(), Ao = 0, jo = null, Mo = () => jo || da;
	{
		let e = Se(), t = (t, n) => {
			let r;
			return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
				r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
			};
		};
		No = t("__VUE_INSTANCE_SETTERS__", (e) => jo = e), Po = t("__VUE_SSR_SETTERS__", (e) => Lo = e);
	}
	Fo = (e) => {
		let t = jo;
		return No(e), e.scope.on(), () => {
			e.scope.off(), No(t);
		};
	}, Io = () => {
		jo && jo.scope.off(), No(null);
	}, Lo = !1, Bo = /* @__PURE__ */ Symbol(), Vo = { get(e, t) {
		return Je(e, "get", ""), t === Bo ? e : e[t];
	} }, X = (e, t) => /* @__PURE__ */ Nt(e, t, Lo), Ho = "3.5.46";
}));
// node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
function Wo(e) {
	let t = {};
	for (let n in e) n in Bs || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: u = s, leaveFromClass: d = `${n}-leave-from`, leaveActiveClass: f = `${n}-leave-active`, leaveToClass: p = `${n}-leave-to` } = e, m = Go(i), h = m && m[0], g = m && m[1], { onBeforeEnter: _, onEnter: v, onEnterCancelled: y, onLeave: b, onLeaveCancelled: x, onBeforeAppear: C = _, onAppear: w = v, onAppearCancelled: T = y } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, Jo(e, t ? u : s), Jo(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, Jo(e, d), Jo(e, p), Jo(e, f), t && t();
	}, ee = (e) => (t, n) => {
		let i = e ? w : v, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, Ws(i, [t, o]), Yo(() => {
			Jo(t, e ? c : a), t._enterResolve === o && (qo(t, e ? u : s), Gs(i) || Xo(t, r, h, o));
		});
	};
	return S(t, {
		onBeforeEnter(e) {
			Ws(_, [e]), qo(e, a), qo(e, o);
		},
		onBeforeAppear(e) {
			Ws(C, [e]), qo(e, c), qo(e, l);
		},
		onEnter: ee(!1),
		onAppear: ee(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, qo(e, d), e._enterCancelled ? (qo(e, f), es(e)) : (es(e), qo(e, f)), Yo(() => {
				e._leaveResolve === n && (Jo(e, d), qo(e, p), Gs(b) || Xo(e, r, g, n));
			}), Ws(b, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Ws(y, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Ws(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Ws(x, [e]);
		}
	});
}
function Go(e) {
	if (e == null) return null;
	if (M(e)) return [Ko(e.enter), Ko(e.leave)];
	{
		let t = Ko(e);
		return [t, t];
	}
}
function Ko(e) {
	return be(e);
}
function qo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[zs] || (e[zs] = /* @__PURE__ */ new Set())).add(t);
}
function Jo(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[zs];
	n && (n.delete(t), n.size || (e[zs] = void 0));
}
function Yo(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
function Xo(e, t, n, r) {
	let i = e._endId = ++Ks, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = Zo(e, t);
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
function Zo(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Ls}Delay`), a = r(`${Ls}Duration`), o = Qo(i, a), s = r(`${Rs}Delay`), c = r(`${Rs}Duration`), l = Qo(s, c), u = null, d = 0, f = 0;
	t === Ls ? o > 0 && (u = Ls, d = o, f = a.length) : t === Rs ? l > 0 && (u = Rs, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Ls : Rs : null, f = u ? u === Ls ? a.length : c.length : 0);
	let p = u === Ls && /\b(?:transform|all)(?:,|$)/.test(r(`${Ls}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function Qo(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => $o(t) + $o(e[n])));
}
function $o(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function es(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function ts(e, t, n) {
	let r = e[zs];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
function ns(e, t) {
	e.style.display = t ? e[qs] : "none", e[Js] = !t;
}
function rs(e, t, n) {
	let r = e.style, i = A(n), a = !1;
	if (n && !i) {
		if (t) {
			if (A(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? is(r, t, "");
			}
			else for (let e in t) n[e] ?? is(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? is(r, i, "") : os(e, i, !A(t) && t ? t[i] : void 0, o) || is(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[Xs];
			e && (n += ";" + e), r.cssText = n, a = Zs.test(n);
		}
	} else t && e.removeAttribute("style");
	qs in e && (i && t === n || (e[qs] = a ? r.display : ""), e[Js] && (r.display = "none"));
}
function is(e, t, n) {
	if (E(n)) n.forEach((n) => is(e, t, n));
	else if (n ??= "", t.startsWith("--")) Qs.test(n) ? e.setProperty(t, n.replace(Qs, ""), "important") : e.setProperty(t, n);
	else {
		let r = as(e, t);
		Qs.test(n) ? e.setProperty(pe(r), n.replace(Qs, ""), "important") : e[r] = n;
	}
}
function as(e, t) {
	let n = ec[t];
	if (n) return n;
	let r = de(t);
	if (r !== "filter" && r in e) return ec[t] = r;
	r = me(r);
	for (let n = 0; n < $s.length; n++) {
		let i = $s[n] + r;
		if (i in e) return ec[t] = i;
	}
	return t;
}
function os(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && A(r) && n === r;
}
function ss(e, t, n, r, i, a = De(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(tc, t.slice(6, t.length)) : e.setAttributeNS(tc, t, n) : n == null || a && !c(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : j(n) ? String(n) : n);
}
function cs(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? js(n) : n);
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
function ls(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function us(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function ds(e, t, n, r, i = null) {
	let a = e[nc] || (e[nc] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = fs(t);
		r ? ls(e, n, a[t] = ps(r, i), s) : o && (us(e, n, o, s), a[t] = void 0);
	}
}
function fs(e) {
	let t, n;
	for (; (n = e.match(rc)) && !ic.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : pe(e.slice(2)), t];
}
function ps(e, t) {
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
	return n.value = e, n.attached = sc(), n;
}
function ms(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && cc(t) && k(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return cc(t) && A(n) ? !1 : t in e;
}
function hs(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = de(t);
	return Array.isArray(n) ? n.some((e) => de(e) === r) : Object.keys(n).some((e) => de(e) === r);
}
function gs(e) {
	e.target.composing = !0;
}
function _s(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
function vs(e, t, n) {
	return t && (e = e.trim()), n && (e = ye(e)), e;
}
function ys(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (E(t)) i = m(t, r.props.value) > -1;
	else if (ee(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = p(t, Cs(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
function bs(e, t, n) {
	if (!n || E(e)) return p(e, t);
	if (ee(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function xs(e, t, n = !1) {
	let r = e.multiple, i = E(t);
	if (!r || i || ee(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = Ss(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : m(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ye(s));
			} else if (p(Ss(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Ss(e) {
	return "_value" in e ? e._value : e.value;
}
function Cs(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
function ws(e, t) {
	switch (e) {
		case "SELECT": return gc;
		case "TEXTAREA": return pc;
		default: switch (t) {
			case "checkbox": return mc;
			case "radio": return hc;
			default: return pc;
		}
	}
}
function Ts(e, t, n, r, i) {
	let a = ws(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Es() {
	return wc ||= _i(Cc);
}
function Ds(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function Os(e) {
	return A(e) ? document.querySelector(e) : e;
}
var ks, As, js, Ms, Ns, Ps, Fs, Is, Ls, Rs, zs, Bs, Vs, Hs, Us, Ws, Gs, Ks, qs, Js, Ys, Xs, Zs, Qs, $s, ec, tc, nc, rc, ic, ac, oc, sc, cc, lc, uc, dc, fc, pc, mc, hc, gc, _c, vc, yc, bc, xc, Sc, Cc, wc, Tc, Ec = t((() => {
	if (Uo(), Uo(), je(), ks = void 0, As = typeof window < "u" && window.trustedTypes, As) try {
		ks = /* @__PURE__ */ As.createPolicy("vue", { createHTML: (e) => e });
	} catch {}
	js = ks ? (e) => ks.createHTML(e) : (e) => e, Ms = "http://www.w3.org/2000/svg", Ns = "http://www.w3.org/1998/Math/MathML", Ps = typeof document < "u" ? document : null, Fs = Ps && /* @__PURE__ */ Ps.createElement("template"), Is = {
		insert: (e, t, n) => {
			t.insertBefore(e, n || null);
		},
		remove: (e) => {
			let t = e.parentNode;
			t && t.removeChild(e);
		},
		createElement: (e, t, n, r) => {
			let i = t === "svg" ? Ps.createElementNS(Ms, e) : t === "mathml" ? Ps.createElementNS(Ns, e) : n ? Ps.createElement(e, { is: n }) : Ps.createElement(e);
			return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
		},
		createText: (e) => Ps.createTextNode(e),
		createComment: (e) => Ps.createComment(e),
		setText: (e, t) => {
			e.nodeValue = t;
		},
		setElementText: (e, t) => {
			e.textContent = t;
		},
		parentNode: (e) => e.parentNode,
		nextSibling: (e) => e.nextSibling,
		querySelector: (e) => Ps.querySelector(e),
		setScopeId(e, t) {
			e.setAttribute(t, "");
		},
		insertStaticContent(e, t, n, r, i, a) {
			let o = n ? n.previousSibling : t.lastChild;
			if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
			else {
				Fs.innerHTML = js(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
				let i = Fs.content;
				if (r === "svg" || r === "mathml") {
					let e = i.firstChild;
					for (; e.firstChild;) i.appendChild(e.firstChild);
					i.removeChild(e);
				}
				t.insertBefore(i, n);
			}
			return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
		}
	}, Ls = "transition", Rs = "animation", zs = /* @__PURE__ */ Symbol("_vtc"), Bs = {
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
	}, Vs = /* @__PURE__ */ S({}, Oa, Bs), Hs = (e) => (e.displayName = "Transition", e.props = Vs, e), Us = /* @__PURE__ */ Hs((e, { slots: t }) => $i(Aa, Wo(e), t)), Ws = (e, t = []) => {
		E(e) ? e.forEach((e) => e(...t)) : e && e(...t);
	}, Gs = (e) => e ? E(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1, Ks = 0, qs = /* @__PURE__ */ Symbol("_vod"), Js = /* @__PURE__ */ Symbol("_vsh"), Ys = {
		name: "show",
		beforeMount(e, { value: t }, { transition: n }) {
			e[qs] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : ns(e, t);
		},
		mounted(e, { value: t }, { transition: n }) {
			n && t && n.enter(e);
		},
		updated(e, { value: t, oldValue: n }, { transition: r }) {
			!t != !n && (r ? t ? (r.beforeEnter(e), ns(e, !0), r.enter(e)) : r.leave(e, () => {
				ns(e, !1);
			}) : ns(e, t));
		},
		beforeUnmount(e, { value: t }) {
			ns(e, t);
		}
	}, Xs = /* @__PURE__ */ Symbol(""), Zs = /(?:^|;)\s*display\s*:/, Qs = /\s*!important$/, $s = [
		"Webkit",
		"Moz",
		"ms"
	], ec = {}, tc = "http://www.w3.org/1999/xlink", nc = /* @__PURE__ */ Symbol("_vei"), rc = /(Once|Passive|Capture)$/, ic = /^on:?(?:Once|Passive|Capture)$/, ac = 0, oc = /* @__PURE__ */ Promise.resolve(), sc = () => ac ||= (oc.then(() => ac = 0), Date.now()), cc = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, lc = (e, t, n, r, i, a) => {
		let o = i === "svg";
		t === "class" ? ts(e, r, o) : t === "style" ? rs(e, n, r) : b(t) ? x(t) || ds(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : ms(e, t, r, o)) ? (cs(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || ss(e, t, r, o, a, t !== "value")) : e._isVueCE && (hs(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !A(r))) ? cs(e, de(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), ss(e, t, r, o));
	}, uc = (e) => {
		let t = e.props["onUpdate:modelValue"] || !1;
		return E(t) ? (e) => _e(t, e) : t;
	}, dc = /* @__PURE__ */ Symbol("_assign"), fc = /* @__PURE__ */ Symbol("_initialValue"), pc = {
		created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
			e.parentNode && (e.type === "text" ? e[fc] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[fc] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[dc] = uc(i);
			let a = r || i.props && i.props.type === "number";
			ls(e, t ? "change" : "input", (t) => {
				t.target.composing || e[dc](vs(e.value, n, a));
			}), (n || a) && ls(e, "change", () => {
				e.value = vs(e.value, n, a);
			}), t || (ls(e, "compositionstart", gs), ls(e, "compositionend", _s), ls(e, "change", _s));
		},
		mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
			let i = t ?? "", a = e[fc];
			delete e[fc], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[dc](vs(e.value, n, r)) : e.value = i;
		},
		beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
			if (e[dc] = uc(o), e.composing) return;
			let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ye(e.value) : e.value, c = t ?? "";
			if (s === c) return;
			let l = e.getRootNode();
			(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
		}
	}, mc = {
		deep: !0,
		created(e, t, n) {
			e[dc] = uc(n), ls(e, "change", () => {
				let t = e._modelValue, n = Ss(e), r = e.checked, i = e[dc];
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
				} else i(Cs(e, r));
			});
		},
		mounted: ys,
		beforeUpdate(e, t, n) {
			e[dc] = uc(n), ys(e, t, n);
		}
	}, hc = {
		created(e, { value: t }, n) {
			e.checked = p(t, n.props.value), e[dc] = uc(n), ls(e, "change", () => {
				e[dc](Ss(e));
			});
		},
		beforeUpdate(e, { value: t, oldValue: n }, r) {
			e[dc] = uc(r), t !== n && (e.checked = p(t, r.props.value));
		}
	}, gc = {
		deep: !0,
		created(e, { value: t, modifiers: { number: n } }, r) {
			e._modelValue = t, ls(e, "change", () => {
				let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ye(Ss(e)) : Ss(e)), r = e.multiple, i = r ? ee(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? E(i) ? t.slice() : t : i];
				try {
					e[dc](i);
				} finally {
					Rn(() => {
						e._pendingValue === a && (e._pendingValue = void 0);
					});
				}
			}), e[dc] = uc(r);
		},
		mounted(e, { value: t, modifiers: { number: n } }) {
			xs(e, t, n);
		},
		beforeUpdate(e, { value: t }, n) {
			e._modelValue = t, e[dc] = uc(n);
		},
		updated(e, { value: t, modifiers: { number: n } }) {
			let r = e._pendingValue;
			e._pendingValue = void 0, r && r[0] === e.multiple && bs(t, r[1], r[0]) || xs(e, t, n);
		}
	}, _c = {
		created(e, t, n) {
			Ts(e, t, n, null, "created");
		},
		mounted(e, t, n) {
			Ts(e, t, n, null, "mounted");
		},
		beforeUpdate(e, t, n, r) {
			Ts(e, t, n, r, "beforeUpdate");
		},
		updated(e, t, n, r) {
			Ts(e, t, n, r, "updated");
		}
	}, vc = [
		"ctrl",
		"shift",
		"alt",
		"meta"
	], yc = {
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
		exact: (e, t) => vc.some((n) => e[`${n}Key`] && !t.includes(n))
	}, bc = (e, t) => {
		if (!e) return e;
		let n = e._withMods ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n, ...r) => {
			for (let e = 0; e < t.length; e++) {
				let r = yc[t[e]];
				if (r && r(n, t)) return;
			}
			return e(n, ...r);
		}));
	}, xc = {
		esc: "escape",
		space: " ",
		up: "arrow-up",
		left: "arrow-left",
		right: "arrow-right",
		down: "arrow-down",
		delete: "backspace"
	}, Sc = (e, t) => {
		let n = e._withKeys ||= {}, r = t.join(".");
		return n[r] || (n[r] = ((n) => {
			if (!("key" in n)) return;
			let r = pe(n.key);
			if (t.some((e) => e === r || xc[e] === r)) return e(n);
		}));
	}, Cc = /* @__PURE__ */ S({ patchProp: lc }, Is), Tc = ((...e) => {
		let t = Es().createApp(...e), { mount: n } = t;
		return t.mount = (e) => {
			let r = Os(e);
			if (!r) return;
			let i = t._component;
			k(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
			let a = n(r, !1, Ds(r));
			return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
		}, t;
	});
})), Z = t((() => {
	Ec();
}));
// node_modules/vue-sonner/lib/index.css
Z();
// node_modules/@lucide/vue/dist/esm/shared/src/build/defaultAttributes.mjs
var Dc = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
}, Oc = (...e) => {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) if (typeof n == "string") for (let e of n.split(/\s+/)) e && t.add(e);
	return [...t].join(" ");
};
// node_modules/@lucide/vue/dist/esm/shared/src/build/buildLucideIconNode.mjs
function kc(e) {
	return e != null;
}
function Ac(e, t = {}) {
	let n = t.attributeNames ?? {}, r = (e) => n[e] ?? e, i = e.size ?? e.width ?? Dc.width, a = e.size ?? e.height ?? Dc.height, o = e.aliases?.filter((e) => typeof e == "string" && e.trim() !== "").map((e) => `lucide-${e}`) ?? [], s = [...e.name ? [`lucide-${e.name}`] : [], ...o], c = t.className?.split(" ").filter(Boolean) ?? [], l = t.includeDefaultClasses === !1 ? Oc(...c) : Oc("lucide", ...s, ...c), u = t.strokeWidth ?? Dc["stroke-width"];
	if (t.absoluteStrokeWidth) {
		let n = Number(u) * Number(e.size ?? e.width ?? Dc.width) / Number(t.size ?? t.width ?? Dc.width);
		Number.isFinite(n) && (u = n);
	}
	return [
		"svg",
		{
			...Object.entries(Dc).reduce((e, [t, n]) => (e[r(t)] = n, e), {}),
			..."color" in t && t.color && { [r("stroke")]: t.color },
			..."size" in t && kc(t.size) && {
				[r("width")]: t.size,
				[r("height")]: t.size
			},
			..."width" in t && kc(t.width) && { [r("width")]: t.width },
			..."height" in t && kc(t.height) && { [r("height")]: t.height },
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
var jc = (e) => {
	if (typeof e != "object" || !e) return !1;
	for (let t in e) if (Object.prototype.hasOwnProperty.call(e, t) && (t.startsWith("aria-") || t === "role" || t === "title") && e[t] != null) return !0;
	return !1;
}, Mc = (e) => e === "", Nc = (e) => (e.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase(), Pc = /* @__PURE__ */ Symbol("lucide-icons");
function Fc() {
	return Xn(Pc, {});
}
// node_modules/@lucide/vue/dist/esm/Icon.mjs
Z();
var Ic = (...e) => {
	let t = e.find((e) => e != null);
	return Mc(t) || t === !0;
}, Lc = ({ name: e, iconNode: t, "icon-node": n, icon: r = {
	name: e && Nc(e),
	node: t ?? n ?? [],
	size: 24,
	aliases: []
}, absoluteStrokeWidth: i, "absolute-stroke-width": a, nonScalingStroke: o, "non-scaling-stroke": s, strokeWidth: c, "stroke-width": l, size: u, width: d = u, height: f = u, color: p, ...m }, { slots: h }) => {
	let { size: g, color: _, strokeWidth: v = 2, absoluteStrokeWidth: y = !1, nonScalingStroke: b = !1, class: x = "" } = Fc(), S = Ic(i, a, y), C = Ic(o, s, b);
	delete m.class;
	let w = h.default?.(), [, T, E = []] = Ac(r, {
		color: p ?? _,
		width: d ?? u ?? g,
		height: f ?? u ?? g,
		strokeWidth: c ?? l ?? v,
		absoluteStrokeWidth: S,
		nonScalingStroke: C,
		className: x,
		hasA11yProp: jc(m),
		attributes: m
	});
	return $i("svg", T, [...E.map(([e, t]) => $i(e, t)), ...w ?? []]);
};
// node_modules/@lucide/vue/dist/esm/createLucideIcon.mjs
Z();
function Q(e, t = []) {
	let n = typeof e == "string" ? {
		name: e,
		node: t
	} : e;
	return (e, { slots: t }) => $i(Lc, {
		...e,
		icon: n
	}, t.default ? { default: t.default } : void 0);
}
var Rc = Q({
	name: "activity",
	size: 24,
	node: [["path", {
		d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
		key: "169zse"
	}]]
}), zc = Q({
	name: "arrow-down",
	size: 24,
	node: [["path", {
		d: "M12 5v14",
		key: "s699le"
	}], ["path", {
		d: "m19 12-7 7-7-7",
		key: "1idqje"
	}]]
}), Bc = Q({
	name: "arrow-right",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "m12 5 7 7-7 7",
		key: "xquz4c"
	}]]
}), Vc = Q({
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
}), Hc = Q({
	name: "arrow-up-right",
	size: 24,
	node: [["path", {
		d: "M7 7h10v10",
		key: "1tivn9"
	}], ["path", {
		d: "M7 17 17 7",
		key: "1vkiza"
	}]]
}), Uc = Q({
	name: "arrow-up",
	size: 24,
	node: [["path", {
		d: "m5 12 7-7 7 7",
		key: "hav0vg"
	}], ["path", {
		d: "M12 19V5",
		key: "x0mq9r"
	}]]
}), Wc = Q({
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
}), Gc = Q({
	name: "book-open",
	size: 24,
	node: [["path", {
		d: "M12 5v16",
		key: "1f6ucr"
	}], ["path", {
		d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
		key: "1hjely"
	}]]
}), Kc = Q({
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
}), qc = Q({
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
}), Jc = Q({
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
}), Yc = Q({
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
}), Xc = Q({
	name: "check-check",
	size: 24,
	node: [["path", {
		d: "M18 6 7 17l-5-5",
		key: "116fxf"
	}], ["path", {
		d: "m22 10-7.5 7.5L13 16",
		key: "ke71qq"
	}]]
}), Zc = Q({
	name: "chevron-down",
	size: 24,
	node: [["path", {
		d: "m6 9 6 6 6-6",
		key: "qrunsl"
	}]]
}), Qc = Q({
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
}), $c = Q({
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
}), el = Q({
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
}), tl = Q({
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
}), nl = Q({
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
}), rl = Q({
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
}), il = Q({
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
}), al = Q({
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
}), ol = Q({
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
}), sl = Q({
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
}), cl = Q({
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
}), ll = Q({
	name: "gauge",
	size: 24,
	node: [["path", {
		d: "m12 14 4-4",
		key: "9kzdfg"
	}], ["path", {
		d: "M3.34 19a10 10 0 1 1 17.32 0",
		key: "19p75a"
	}]]
}), ul = Q({
	name: "heart-pulse",
	size: 24,
	node: [["path", {
		d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",
		key: "mvr1a0"
	}], ["path", {
		d: "M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",
		key: "auskq0"
	}]]
}), dl = Q({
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
}), fl = Q({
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
}), pl = Q({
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
}), ml = Q({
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
}), hl = Q({
	name: "loader-circle",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-6.219-8.56",
		key: "13zald"
	}]],
	aliases: ["loader-2"]
}), gl = Q({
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
}), _l = Q({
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
}), vl = Q({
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
}), yl = Q({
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
}), bl = Q({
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
}), xl = Q({
	name: "moon",
	size: 24,
	node: [["path", {
		d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		key: "kfwtm"
	}]]
}), Sl = Q({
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
}), Cl = Q({
	name: "paperclip",
	size: 24,
	node: [["path", {
		d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
		key: "1miecu"
	}]]
}), wl = Q({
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
}), Tl = Q({
	name: "play",
	size: 24,
	node: [["path", {
		d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
		key: "10ikf1"
	}]]
}), El = Q({
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
}), Dl = Q({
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
}), Ol = Q({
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
}), kl = Q({
	name: "rotate-ccw",
	size: 24,
	node: [["path", {
		d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
		key: "1357e3"
	}], ["path", {
		d: "M3 3v5h5",
		key: "1xhq8a"
	}]]
}), Al = Q({
	name: "rotate-cw",
	size: 24,
	node: [["path", {
		d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
		key: "1p45f6"
	}], ["path", {
		d: "M21 3v5h-5",
		key: "1q7to0"
	}]]
}), jl = Q({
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
}), Ml = Q({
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
}), Nl = Q({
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
}), Pl = Q({
	name: "shield-check",
	size: 24,
	node: [["path", {
		d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
		key: "oel41y"
	}], ["path", {
		d: "m9 12 2 2 4-4",
		key: "dzmm74"
	}]]
}), Fl = Q({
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
}), Il = Q({
	name: "skip-forward",
	size: 24,
	node: [["path", {
		d: "M21 4v16",
		key: "7j8fe9"
	}], ["path", {
		d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
		key: "zs4d6"
	}]]
}), Ll = Q({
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
}), Rl = Q({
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
}), zl = Q({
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
}), Bl = Q({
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
}), Vl = Q({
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
}), Hl = Q({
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
}), Ul = Q({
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
}), Wl = Q({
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
}), Gl = Q({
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
}), Kl = Q({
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
// node_modules/reka-ui/dist/shared/createContext.js
function ru(e, t) {
	return t ?? (typeof e == "string" ? `${e}Context` : e.join("/"));
}
function iu(e, t) {
	return [(n) => {
		let r = Xn(t, n);
		if (r || r === null) return r;
		throw Error(`Injection \`${t.toString()}\` not found. Component must be used within ${Array.isArray(e) ? `one of the following components: ${e.join(", ")}` : `\`${e}\``}`);
	}, (e) => (Yn(t, e), e)];
}
function au(e, t, n) {
	return iu(t, Symbol.for(`reka-ui@${e}:${ru(t, n)}`));
}
function ou(e, t) {
	return au(su, e, t);
}
var su, cu = t((() => {
	Z(), su = "2.12.0";
}));
// node_modules/reka-ui/dist/shared/disabledAttr.js
function lu(e) {
	return typeof e == "string" && !e.includes("-");
}
function uu(e, t, n) {
	return !n && t !== "template" && lu(t) ? e || void 0 : e;
}
function du(e, t) {
	let n = t.disabled;
	return n != null && n !== !1 && t["aria-disabled"] === void 0 && t.ariaDisabled === void 0 && lu(e) && e !== "template" && !fu.includes(e) ? "true" : void 0;
}
var fu, pu = t((() => {
	fu = [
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
function mu() {
	let e = document.activeElement;
	if (e == null) return null;
	for (; e != null && e.shadowRoot != null && e.shadowRoot.activeElement != null;) e = e.shadowRoot.activeElement;
	return e;
}
var hu = t((() => {}));
// node_modules/reka-ui/dist/shared/handleAndDispatchCustomEvent.js
function gu(e, t, n) {
	let r = n.originalEvent.target, i = new CustomEvent(e, {
		bubbles: !1,
		cancelable: !0,
		detail: n
	});
	t && r.addEventListener(e, t, { once: !0 }), r.dispatchEvent(i);
}
var _u = t((() => {}));
// node_modules/reka-ui/dist/shared/nullish.js
function vu(e) {
	return e == null;
}
var yu = t((() => {}));
// node_modules/reka-ui/dist/shared/isValueEqualOrExist.js
function bu(e, t) {
	return vu(e) ? !1 : Array.isArray(e) ? e.some((e) => Yl(e, t)) : Yl(e, t);
}
var xu = t((() => {
	yu(), eu();
}));
// node_modules/@vueuse/shared/dist/index.js
function Su(e, t) {
	return Ne() ? (Pe(e, t), !0) : !1;
}
function Cu() {
	let e = /* @__PURE__ */ new Set(), t = (t) => {
		e.delete(t);
	};
	return {
		on: (n) => {
			e.add(n);
			let r = () => t(n);
			return Su(r), { off: r };
		},
		off: t,
		trigger: (...t) => Promise.all(Array.from(e).map((e) => e(...t))),
		clear: () => {
			e.clear();
		}
	};
}
function wu(e) {
	let t = !1, n, r = Me(!0);
	return ((...i) => (t ||= (n = r.run(() => e(...i)), !0), n));
}
function Tu() {
	var e, t;
	return Lu && !!((e = window) != null && (e = e.navigator) != null && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) == null || (t = t.navigator) == null ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
}
function Eu(...e) {
	if (e.length !== 1) return /* @__PURE__ */ jt(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ mt(kt(() => ({
		get: t,
		set: Vu
	}))) : /* @__PURE__ */ P(t);
}
function Du(e) {
	return Array.isArray(e) ? e : [e];
}
function Ou(e) {
	return e || Mo();
}
function ku(e) {
	if (!Lu) return e;
	let t = 0, n, r, i = () => {
		--t, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
	};
	return ((...a) => (t += 1, r || (r = Me(!0), n = r.run(() => e(...a))), Su(i), n));
}
function Au(e) {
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
function ju(e) {
	return Au(X(e));
}
function Mu(e, ...t) {
	let n = t.flat(), r = n[0];
	return ju(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ At(e)).filter(([e, t]) => !r(Dt(t), e)) : Object.entries(/* @__PURE__ */ At(e)).filter((e) => !n.includes(e[0]))));
}
function Nu(e, t = 1e4) {
	return kt((n, r) => {
		let i = Dt(e), a, o = () => setTimeout(() => {
			i = Dt(e), r();
		}, Dt(t));
		return Su(() => {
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
function Pu(e, t) {
	Ou(t) && Ba(e, t);
}
function Fu(e, t, n = {}) {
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
	return r && (a.value = !0, Lu && l()), Su(c), {
		isPending: /* @__PURE__ */ ht(a),
		start: l,
		stop: c
	};
}
function Iu(e, t, n) {
	return R(e, t, {
		...n,
		immediate: !0
	});
}
var Lu, Ru, zu, Bu, Vu, Hu, Uu = t((() => {
	Z(), Lu = typeof window < "u" && typeof document < "u", typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope, Ru = (e) => e !== void 0, zu = Object.prototype.toString, Bu = (e) => zu.call(e) === "[object Object]", Vu = () => {}, Hu = /* #__PURE__ */ Tu();
}));
// node_modules/@vueuse/core/dist/index.js
function Wu(e) {
	let t = Dt(e);
	return t?.$el ?? t;
}
function Gu(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = X(() => {
		let t = Du(Dt(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return Iu(() => [
		n.value?.map((e) => Wu(e)) ?? [td].filter((e) => e != null),
		Du(Dt(n.value ? e[1] : e[0])),
		Du(F(n.value ? e[2] : e[1])),
		Dt(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = Bu(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
function Ku() {
	let e = /* @__PURE__ */ wt(!1), t = Mo();
	return t && La(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function qu(e) {
	let t = Ku();
	return X(() => (t.value, !!e()));
}
function Ju(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function Yu(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = td, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = Ju(t);
	return Gu(i, a, (e) => {
		e.repeat && Dt(s) || c(e) && n(e);
	}, o);
}
function Xu(e) {
	return JSON.parse(JSON.stringify(e));
}
function Zu(e, t = {}) {
	let n = /* @__PURE__ */ wt(!1), r = /* @__PURE__ */ wt(null), i = 0, a = !0;
	if (Lu) {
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
		Gu(e, "dragenter", (e) => p(e, "enter")), Gu(e, "dragover", (e) => p(e, "over")), Gu(e, "dragleave", (e) => p(e, "leave")), Gu(e, "drop", (e) => p(e, "drop"));
	}
	return {
		files: r,
		isOverDropZone: n
	};
}
function Qu(e, t, n = {}) {
	let { window: r = td, ...i } = n, a, o = /* @__PURE__ */ qu(() => r && "ResizeObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = R(X(() => {
		let t = Dt(e);
		return Array.isArray(t) ? t.map((e) => Wu(e)) : [Wu(t)];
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
	return Su(l), {
		isSupported: o,
		stop: l
	};
}
function $u(e, t) {
	let n = /* @__PURE__ */ wt(t);
	return R(Eu(e), (e, t) => {
		n.value = t;
	}, { flush: "sync" }), /* @__PURE__ */ mt(n);
}
function ed(e, t, n, r = {}) {
	var i, a;
	let { clone: o = !1, passive: s = !1, eventName: c, deep: l = !1, defaultValue: u, shouldEmit: d } = r, f = Mo(), p = n || f?.emit || (f == null || (i = f.$emit) == null ? void 0 : i.bind(f)) || (f == null || (a = f.proxy) == null || (a = a.$emit) == null ? void 0 : a.bind(f?.proxy)), m = c;
	t ||= "modelValue", m ||= `update:${t.toString()}`;
	let h = (e) => o ? typeof o == "function" ? o(e) : Xu(e) : e, g = () => Ru(e[t]) ? h(e[t]) : u, _ = (e) => {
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
	return X({
		get() {
			return g();
		},
		set(e) {
			_(e);
		}
	});
}
var td, nd, rd = t((() => {
	Uu(), Z(), Uu(), td = Lu ? window : void 0, nd = Lu ? window.document : void 0, Lu && window.navigator, Lu && window.location;
}));
// node_modules/reka-ui/dist/shared/renderSlotFragments.js
function id(e) {
	return e ? e.flatMap((e) => e.type === J ? id(e.children) : [e]) : [];
}
var ad = t((() => {
	Z();
})), od, sd, cd = t((() => {
	cu(), Z(), [od, sd] = /*#__PURE__*/ ou("ConfigProvider");
}));
// node_modules/reka-ui/dist/shared/bodyPointerEvents.js
function ld(e, t) {
	let n = dd.get(e);
	n || (n = {
		owners: /* @__PURE__ */ new Set(),
		original: e.body.style.pointerEvents
	}, dd.set(e, n)), n.owners.add(t), e.body.style.pointerEvents = "none";
}
function ud(e, t) {
	let n = dd.get(e);
	n?.owners.delete(t) && n.owners.size === 0 && (dd.delete(e), e.body.style.pointerEvents = n.original);
}
var dd, fd = t((() => {
	dd = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useBodyScrollLock.js
function pd(e) {
	let t = Math.random().toString(36).substring(2, 7), n = _d();
	n.value.set(t, e ?? !1);
	let r = X({
		get: () => n.value.get(t) ?? !1,
		set: (e) => n.value.set(t, e)
	});
	return Pu(() => {
		n.value.delete(t);
	}), r;
}
function md(e) {
	let t = window.getComputedStyle(e);
	if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
	{
		let t = e.parentNode;
		return !(t instanceof Element) || t.tagName === "BODY" ? !1 : md(t);
	}
}
function hd(e) {
	let t = e || window.event, n = t.target;
	return n instanceof Element && md(n) ? !1 : t.touches.length > 1 || (t.preventDefault && t.cancelable && t.preventDefault(), !1);
}
var gd, _d, vd = t((() => {
	cd(), fd(), Z(), rd(), Uu(), gd = Symbol("useBodyScrollLock"), _d = ku(() => {
		let e = /* @__PURE__ */ P(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ P(), n, r = X(() => {
			for (let t of e.value.values()) if (t) return !0;
			return !1;
		}), i = od({ scrollBody: /* @__PURE__ */ P(!0) }), a = null, o = () => {
			n &&= (document.body.style.paddingRight = n.paddingRight, document.body.style.marginRight = n.marginRight, void 0), ud(document, gd), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = t.value ?? "", Hu && a?.(), t.value = void 0;
		};
		return R(r, (e, s) => {
			if (!Lu) return;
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
			if (Hu) {
				let e, t = Gu(document, [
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
				}, { passive: !0 }), n = Gu(document, "touchmove", (t) => {
					let n = t.touches[0];
					e && t.touches.length === 1 && n.identifier === e.identifier && Math.hypot(n.clientX - e.x, n.clientY - e.y) <= .01 || (e = void 0, hd(t));
				}, { passive: !1 });
				a = () => {
					t(), n();
				};
			}
			Rn(() => {
				r.value && (ld(document, gd), document.body.style.overflow = "hidden");
			});
		}, {
			immediate: !0,
			flush: "sync"
		}), e;
	});
}));
// node_modules/defu/dist/defu.mjs
function yd(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return t !== null && t !== Object.prototype && Object.getPrototypeOf(t) !== null || Symbol.iterator in e ? !1 : Symbol.toStringTag in e ? Object.prototype.toString.call(e) === "[object Module]" : !0;
}
function bd(e, t, n = ".", r) {
	if (!yd(t)) return bd(e, {}, n, r);
	let i = { ...t };
	for (let t of Object.keys(e)) {
		if (t === "__proto__" || t === "constructor") continue;
		let a = e[t];
		a != null && (r && r(i, t, a, n) || (i[t] = Array.isArray(a) && Array.isArray(i[t]) ? [...a, ...i[t]] : yd(a) && yd(i[t]) ? bd(a, i[t], (n ? `${n}.` : "") + t.toString(), r) : a));
	}
	return i;
}
function xd(e) {
	return (...t) => t.reduce((t, n) => bd(t, n, "", e), {});
}
var Sd, Cd = t((() => {
	Sd = xd();
}));
// node_modules/reka-ui/dist/shared/useComposing.js
function wd() {
	return typeof navigator < "u" && Dd.test(navigator.userAgent);
}
function Td(e) {
	let t = /* @__PURE__ */ P(!1), n = /* @__PURE__ */ P(!0), r = /* @__PURE__ */ P(!1), i = X(() => t.value && n.value);
	function a() {
		t.value = !0, n.value = !0, r.value = !1;
	}
	function o(e) {
		e.data && (Ed.test(e.data) ? (n.value = !0, r.value = !0) : wd() && !r.value && (n.value = !1));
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
var Ed, Dd, Od = t((() => {
	Z(), Ed = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u, Dd = /android/i;
}));
// node_modules/reka-ui/dist/shared/useDirection.js
function kd(e) {
	let t = od({ dir: /* @__PURE__ */ P("ltr") });
	return X(() => e?.value || t.dir?.value || "ltr");
}
var Ad = t((() => {
	cd(), Z();
}));
// node_modules/reka-ui/dist/shared/useEmitAsProps.js
function jd(e) {
	let t = Mo(), n = t?.type.emits, r = {};
	return n?.length || console.warn(`No emitted event found. Please check component: ${t?.type.__name}`), n?.forEach((t) => {
		r[he(de(t))] = (...n) => e(t, ...n);
	}), r;
}
var Md = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useFormControl.js
function Nd(e) {
	return X(() => !Dt(e) || !!Wu(e)?.closest("form"));
}
var Pd = t((() => {
	Z(), rd();
}));
// node_modules/reka-ui/dist/shared/resolveElement.js
function Fd(e) {
	if (e && "$el" in e && ["#text", "#comment"].includes(e.$el?.nodeName)) {
		let t = e.$.subTree;
		for (; t.component;) t = t.component.subTree;
		let n = e.$el.nextElementSibling;
		return t.anchor && n && n.compareDocumentPosition(t.anchor) & 4 ? n : void 0;
	}
	return Wu(e);
}
var Id = t((() => {
	rd();
}));
// node_modules/reka-ui/dist/shared/useForwardExpose.js
function Ld() {
	let e = Mo(), t = /* @__PURE__ */ P(), n = X(() => r());
	za(() => {
		n.value !== r() && Et(t);
	});
	function r() {
		return Fd(t.value);
	}
	if (!Lu) return {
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
var Rd = t((() => {
	Id(), Z(), Uu();
}));
// node_modules/reka-ui/dist/shared/useForwardProps.js
function zd(e) {
	let t = Mo(), n = Object.keys(t?.type.props ?? {}).reduce((e, n) => {
		let r = (t?.type.props[n]).default;
		return r !== void 0 && (e[n] = r), e;
	}, {}), r = /* @__PURE__ */ jt(e);
	return X(() => {
		let e = {}, i = t?.vnode.props ?? {};
		return Object.keys(i).forEach((t) => {
			e[de(t)] = i[t];
		}), Object.keys({
			...n,
			...e
		}).reduce((e, t) => (r.value[t] !== void 0 && (e[t] = r.value[t]), e), {});
	});
}
var Bd = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useForwardPropsEmits.js
function Vd(e, t) {
	let n = zd(e), r = t ? jd(t) : {};
	return X(() => ({
		...n.value,
		...r
	}));
}
var Hd = t((() => {
	Md(), Bd(), Z();
}));
// node_modules/reka-ui/dist/shared/useForwardScopeId.js
function Ud() {
	let e = Mo()?.vnode?.scopeId;
	return e ? { [e]: "" } : {};
}
var Wd = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useGraceArea.js
function Gd(e, t) {
	let n = Nu(!1, 300);
	Su(() => {
		n.value = !1;
	});
	let r = /* @__PURE__ */ P(null), i = Cu();
	function a() {
		r.value = null, n.value = !1;
	}
	function o(e, t) {
		if (!t) return;
		let i = e.currentTarget, a = {
			x: e.clientX,
			y: e.clientY
		}, o = qd(a, Kd(a, i.getBoundingClientRect()), 1), s = Jd(t.getBoundingClientRect()), c = Xd([...o, ...s]);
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
				}, c = e.value?.contains(o) || t.value?.contains(o), l = !Yd(s, r.value), u = !!o.closest("[data-grace-area-trigger]");
				c ? a() : (l || u) && (a(), i.trigger());
			}, s = e.value?.ownerDocument;
			s?.addEventListener("pointermove", o), n(() => s?.removeEventListener("pointermove", o));
		}
	}), {
		isPointerInTransit: n,
		onPointerExit: i.on
	};
}
function Kd(e, t) {
	let n = Math.abs(t.top - e.y), r = Math.abs(t.bottom - e.y), i = Math.abs(t.right - e.x), a = Math.abs(t.left - e.x);
	switch (Math.min(n, r, i, a)) {
		case a: return "left";
		case i: return "right";
		case n: return "top";
		case r: return "bottom";
		default: throw Error("unreachable");
	}
}
function qd(e, t, n = 5) {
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
function Jd(e) {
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
function Yd(e, t) {
	let { x: n, y: r } = e, i = !1;
	for (let e = 0, a = t.length - 1; e < t.length; a = e++) {
		let o = t[e].x, s = t[e].y, c = t[a].x, l = t[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
function Xd(e) {
	let t = e.slice();
	return t.sort((e, t) => e.x < t.x ? -1 : e.x > t.x ? 1 : e.y < t.y ? -1 : +(e.y > t.y)), Zd(t);
}
function Zd(e) {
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
var Qd = t((() => {
	Z(), Uu();
}));
// node_modules/reka-ui/dist/shared/useAgentRegistration.js
function $d(e, t, n, r, i) {
	nf.root?.(e, t, n, r, i);
}
function ef(e, t, n, r) {
	nf.item?.(e, t, n, r);
}
var tf, nf, rf = t((() => {
	tf = Symbol.for("reka-ui:agent"), nf = globalThis[tf] ||= {};
})), af, of, sf, cf, lf, uf, df, ff, pf, mf = t((() => {
	af = function(e) {
		return typeof document > "u" ? null : (Array.isArray(e) ? e[0] : e).ownerDocument.body;
	}, of = /* @__PURE__ */ new WeakMap(), sf = /* @__PURE__ */ new WeakMap(), cf = {}, lf = 0, uf = function(e) {
		return e && (e.host || uf(e.parentNode));
	}, df = function(e, t) {
		return t.map(function(t) {
			if (e.contains(t)) return t;
			var n = uf(t);
			return n && e.contains(n) ? n : (console.error("aria-hidden", t, "in not contained inside", e, ". Doing nothing"), null);
		}).filter(function(e) {
			return !!e;
		});
	}, ff = function(e, t, n, r) {
		var i = df(t, Array.isArray(e) ? e : [e]);
		cf[n] || (cf[n] = /* @__PURE__ */ new WeakMap());
		var a = cf[n], o = [], s = /* @__PURE__ */ new Set(), c = new Set(i), l = function(e) {
			e && !s.has(e) && (s.add(e), l(e.parentNode));
		};
		i.forEach(l);
		var u = function(e) {
			e && !c.has(e) && Array.prototype.forEach.call(e.children, function(e) {
				if (s.has(e)) u(e);
				else try {
					var t = e.getAttribute(r), i = t !== null && t !== "false", c = (of.get(e) || 0) + 1, l = (a.get(e) || 0) + 1;
					of.set(e, c), a.set(e, l), o.push(e), c === 1 && i && sf.set(e, !0), l === 1 && e.setAttribute(n, "true"), i || e.setAttribute(r, "true");
				} catch (t) {
					console.error("aria-hidden: cannot operate on ", e, t);
				}
			});
		};
		return u(t), s.clear(), lf++, function() {
			o.forEach(function(e) {
				var t = of.get(e) - 1, i = a.get(e) - 1;
				of.set(e, t), a.set(e, i), t || (sf.has(e) || e.removeAttribute(r), sf.delete(e)), i || e.removeAttribute(n);
			}), lf--, lf || (of = /* @__PURE__ */ new WeakMap(), of = /* @__PURE__ */ new WeakMap(), sf = /* @__PURE__ */ new WeakMap(), cf = {});
		};
	}, pf = function(e, t, n) {
		n === void 0 && (n = "data-aria-hidden");
		var r = Array.from(Array.isArray(e) ? e : [e]), i = t || af(e);
		return i ? (r.push.apply(r, Array.from(i.querySelectorAll("[aria-live], script"))), ff(r, i, n, "aria-hidden")) : function() {
			return null;
		};
	};
}));
// node_modules/reka-ui/dist/shared/useHideOthers.js
function hf(e) {
	let t;
	function n() {
		t?.(), t = void 0;
	}
	R(() => Wu(e), async (e, r, i) => {
		if (n(), !e) return;
		let a = !1;
		if (i(() => {
			a = !0;
		}), await Rn(), await Rn(), a) return;
		let o = !1;
		try {
			o = !!e?.closest("[popover]:not(:popover-open)");
		} catch {}
		o || (nf.hiding?.(), t = pf(e));
	}, { flush: "sync" }), Ba(n);
}
var gf = t((() => {
	rf(), Z(), rd(), mf();
}));
// node_modules/reka-ui/dist/shared/useId.js
function _f(e, t = "reka") {
	if (e) return e;
	let n = od({ useId: void 0 }), r = n.useId ? n.useId() : gr();
	return t ? `${t}-${r}` : r;
}
var vf = t((() => {
	cd(), Z();
}));
// node_modules/reka-ui/dist/shared/useKbd.js
function yf() {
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
var bf = t((() => {}));
// node_modules/reka-ui/dist/shared/useReferencedId.js
function xf(e, t, n) {
	let r = jf.get(e);
	r || jf.set(e, r = {});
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
				let e = Mo(), t = a();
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
function Sf(e) {
	let t = e.claims.values().next().value;
	e.id.value !== t && (e.id.value = t);
}
function Cf(e) {
	let t = e.attrs.id;
	return typeof t == "string" && t ? t : void 0;
}
function wf(e) {
	return e.provides;
}
function Tf(e, t) {
	for (let n = e.parent; n; n = n.parent) {
		let e = wf(n);
		if (!(n.parent && e === wf(n.parent)) && Object.getOwnPropertySymbols(e).some((n) => e[n] === t)) return n;
	}
}
function Ef(e, t) {
	if (e) {
		if (e.component) t(e.component), Ef(e.component.subTree, t);
		else if (e.suspense) Ef(e.suspense.activeBranch, t), Ef(e.suspense.pendingBranch, t);
		else if (Array.isArray(e.children)) for (let n of e.children) Ef(n, t);
	}
}
function Df(e, t) {
	let n = Tf(e, t);
	n && n.update && (n.proxy?.$forceUpdate(), Ef(n.subTree, (t) => {
		t !== e && !t.isUnmounted && t.update && t.proxy?.$forceUpdate();
	}));
}
function Of(e) {
	let t = e.subTree?.el?.id;
	return t && t !== e.subTree.props?.id ? t : void 0;
}
function kf(e, t, n, r, i, a) {
	let o = !jf.get(t)?.[n], s = xf(t, n, r);
	s.types.add(e.type);
	let c = () => {
		let t = i && Of(e) || Cf(e);
		t ? s.claims.set(e, t) : s.claims.delete(e), Sf(s);
	};
	c(), o && r && Df(e, t);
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
		a ? La(t, e) : t(), za(t, e);
	} else Ra(c, e);
	Ba(() => {
		l?.disconnect(), s.claims.delete(e), Sf(s);
	}, e);
}
function Af(e, t, n = !0) {
	let r = Mo();
	if (!r) return;
	let i = !!r.props.asChild;
	Cf(r) ? kf(r, e, t, n, i, !0) : i && La(() => {
		Of(r) && kf(r, e, t, n, !0, !1);
	});
}
var jf, Mf = t((() => {
	Z(), jf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useSize.js
function Nf(e) {
	let t = /* @__PURE__ */ P(), n = X(() => t.value?.width ?? 0), r = X(() => t.value?.height ?? 0), i;
	return La(() => {
		let n = Wu(e);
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
	}), Va(() => {
		i?.disconnect(), i = void 0;
	}), {
		width: n,
		height: r
	};
}
var Pf = t((() => {
	Z(), rd();
}));
// node_modules/reka-ui/dist/shared/useStateMachine.js
function Ff(e, t) {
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
var If = t((() => {
	Z();
}));
// node_modules/reka-ui/dist/shared/useTriggerId.js
function Lf(e) {
	let t = Wf.get(e);
	return t || (t = /* @__PURE__ */ P(0), Wf.set(e, t)), t;
}
function Rf(e, t) {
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
function zf(e, t, n) {
	let r = Fr(), i = r.id;
	typeof i == "string" && i ? e.triggerId = i : !e.triggerId && n && (e.triggerId = n()), Ra(() => {
		r.id !== i && (i = r.id, typeof i == "string" && i && (e.triggerId = i));
	});
	let a = () => {
		let n = t.value?.id;
		n && n !== e.triggerId && (e.triggerId = n);
	};
	La(a), za(a);
}
function Bf(e, t) {
	zf({
		get triggerId() {
			return e.contentId;
		},
		set triggerId(t) {
			e.contentId = t;
		}
	}, t), Vf(e, t);
}
function Vf(e, t) {
	R(t, (t) => {
		t?.id && t.id !== e.contentId && (e.contentId = t.id);
	}, { flush: "post" });
}
function Hf(e, t) {
	let n = Lf(e), r = Mo(), i = !1, a = (e) => {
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
	Ia(() => {
		for (let e = r.parent; e && !o; e = e.parent) o = !!e.isDeactivated;
		a(!o);
	}), La(d), R(t, d, { flush: "post" }), wr(() => {
		o = !1, d();
	}), Tr(() => {
		o = !0, d();
	}), Ba(() => {
		c?.disconnect(), a(!1);
	});
}
function Uf(e, t = e) {
	let n = Lf(t);
	return X(() => n.value > 0 && e.contentId || void 0);
}
var Wf, Gf = t((() => {
	Z(), Wf = /* @__PURE__ */ new WeakMap();
}));
// node_modules/reka-ui/dist/shared/useTypeahead.js
function Kf(e) {
	return e.value?.textValue || e.ref.textContent?.trim() || "";
}
function qf(e) {
	let t = Nu("", 1e3), n = (e, n, r) => (t.value += e, Yf(n, t.value, r, Kf));
	return {
		search: t,
		handleTypeaheadSearch: (r, i) => {
			if (e) {
				t.value += r, e(r);
				return;
			}
			let a = n(r, i, i.find((e) => e.ref === mu()));
			return a && a.ref.focus(), a?.ref;
		},
		findTypeaheadMatch: n,
		resetTypeahead: () => {
			t.value = "";
		}
	};
}
function Jf(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
function Yf(e, t, n, r = String) {
	let i = t.length > 1 && Array.from(t).every((e) => e === t[0]) ? t[0] : t, a = n ? e.indexOf(n) : -1, o = Jf(e, Math.max(a, 0));
	i.length === 1 && (o = o.filter((e) => e !== n));
	let s = o.find((e) => r(e).toLowerCase().startsWith(i.toLowerCase()));
	return s === n ? void 0 : s;
}
var Xf = t((() => {
	hu(), Uu();
}));
If(), Z(), rd(), Uu();
function Zf(e, t) {
	let n = /* @__PURE__ */ P(), r = /* @__PURE__ */ P("none"), i = /* @__PURE__ */ P(e), a = e.value ? "mounted" : "unmounted", o, s = t.value?.ownerDocument.defaultView ?? td, { state: c, dispatch: l } = Ff(a, {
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
		if (Lu) {
			let n = new CustomEvent(e, {
				bubbles: !1,
				cancelable: !1
			});
			t.value?.dispatchEvent(n);
		}
	}, d = !1, f = () => {
		u("enter"), Qf(t.value) === "none" && u("after-enter");
	};
	R(e, async (e, i) => {
		let a = i !== e;
		if (await Rn(), a) {
			d = !1;
			let a = r.value, o = Qf(t.value);
			e ? (l("MOUNT"), t.value ? f() : d = !0) : o === "none" || o === "undefined" || n.value?.display === "none" ? (l("UNMOUNT"), u("leave"), u("after-leave")) : i && a !== o ? (l("ANIMATION_OUT"), u("leave")) : (l("UNMOUNT"), u("after-leave"));
		}
	}, { immediate: !0 });
	let p = (e) => {
		if (e.target !== t.value) return;
		let n = Qf(t.value), r = n.includes(CSS.escape(e.animationName)), a = c.value === "mounted" ? "enter" : "leave";
		if (r && (u(`after-${a}`), l("ANIMATION_END"), !i.value)) {
			let e = t.value.style.animationFillMode;
			t.value.style.animationFillMode = "forwards", o = s?.setTimeout(() => {
				t.value?.style.animationFillMode === "forwards" && (t.value.style.animationFillMode = e);
			});
		}
		n === "none" && l("ANIMATION_END");
	}, m = (e) => {
		e.target === t.value && (r.value = Qf(t.value));
	}, h = R(t, (e, t, r) => {
		e ? (n.value = getComputedStyle(e), e.addEventListener("animationstart", m), e.addEventListener("animationcancel", p), e.addEventListener("animationend", p), r(() => {
			n.value = void 0, o !== void 0 && s?.clearTimeout(o), e.removeEventListener("animationstart", m), e.removeEventListener("animationcancel", p), e.removeEventListener("animationend", p);
		}), d && (d = !1, f())) : l("ANIMATION_END");
	}, { immediate: !0 }), g = R(c, (e) => {
		r.value = e === "mounted" ? Qf(t.value) : "none";
	});
	return Va(() => {
		h(), g(), o !== void 0 && s?.clearTimeout(o);
	}), { isPresent: X(() => ["mounted", "unmountSuspended"].includes(c.value)) };
}
function Qf(e) {
	return e && getComputedStyle(e).animationName || "none";
}
ad(), Z(), rd();
var $f = /*#__PURE__*/ z({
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
		let { present: r, forceMount: i } = /* @__PURE__ */ At(e), a = /* @__PURE__ */ P(), { isPresent: o } = Zf(r, a);
		n({ present: o });
		let s = t.default({ present: o.value });
		s = id(s || []);
		let c = Mo();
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
		return () => i.value || r.value || o.value ? $i(t.default({ present: o.value })[0], { ref: (e) => {
			let t = Wu(e);
			return t ? (t?.hasAttribute === void 0 || (t?.hasAttribute("data-reka-popper-content-wrapper") ? a.value = t.firstElementChild : a.value = t), t) : (a.value = void 0, t);
		} }) : null;
	}
});
// node_modules/reka-ui/dist/Primitive/Slot.js
function ep(e, t) {
	if (!t.default) return null;
	let n = id(t.default()), r = n.findIndex((e) => e.type !== So);
	if (r === -1) return n;
	let i = n[r], a = i.props ? Bi(e, i.props) : e;
	a !== e && delete a.ref;
	let o = Fi({
		...i,
		props: {}
	}, a);
	o.props.disabled === !1 && lu(o.type) && (o.props.disabled = void 0);
	let s = du(o.type, o.props);
	return s && (o.props["aria-disabled"] = s), n.length === 1 ? o : (n[r] = o, n);
}
var tp, np = t((() => {
	pu(), ad(), Z(), tp = /*#__PURE__*/ z({
		name: "PrimitiveSlot",
		inheritAttrs: !1,
		setup() {
			let { attrs: e, slots: t } = Mo();
			return () => ep(e, t);
		}
	});
}));
// node_modules/reka-ui/dist/Primitive/Primitive.js
function rp(e) {
	return !!e && typeof e == "object" && (!!e.template || rp(e.extends) || Array.isArray(e.mixins) && e.mixins.some(rp));
}
function ip(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.render == "function" || typeof t.ssrRender == "function" || typeof t.setup == "function" ? !1 : (t.__v_isVNode || t.__isTeleport || t.__isSuspense || t.__isKeepAlive || Object.hasOwn(t, "__v_raw")) && !Object.values(t).some((e) => typeof e == "function") ? !0 : rp(t);
}
function ap(e) {
	return !cp.test(e) || lp.test(e) ? !1 : e.includes("-") || !up.test(e);
}
function op(e) {
	return typeof e == "string" ? !ap(e) : ip(e);
}
var sp, cp, lp, up, dp, fp = t((() => {
	pu(), np(), Z(), sp = [
		"area",
		"img",
		"input"
	], cp = /^[a-z][\w.-]*$/i, lp = /^(?:script|iframe|frame|frameset|object|embed|applet|base|link|meta|noscript)$/i, up = /[_.]/, dp = /*#__PURE__*/ z({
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
			let { attrs: t, slots: n } = Mo(), r = /* @__PURE__ */ xt(e), i = r.asChild ? "template" : r.as;
			return typeof i == "string" && sp.includes(i) ? () => $i(i, t) : i === "template" ? () => ep(t, n) : () => {
				let e = op(r.as) ? "div" : r.as, i = du(e, t);
				return $i(e, i ? {
					...t,
					"aria-disabled": i
				} : t, { default: n.default });
			};
		}
	});
}));
Id(), Z();
function pp() {
	let e = /* @__PURE__ */ P();
	return {
		primitiveElement: e,
		currentElement: X(() => Fd(e.value))
	};
}
Z(), Uu();
function mp(e) {
	let t = Object.keys(e), n = Ne(), r = /* @__PURE__ */ wt(0), i = !1;
	function a() {
		if (i = !0, !Lu || n && !n.active) return;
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
xu(), Z(), eu(), rd();
function hp({ type: e, defaultValue: t, modelValue: n }) {
	let r = n || t;
	return n !== void 0 || t !== void 0 ? Array.isArray(r) ? "multiple" : "single" : e ?? "single";
}
function gp({ type: e, defaultValue: t, modelValue: n }) {
	return e || hp({
		type: e,
		defaultValue: t,
		modelValue: n
	});
}
function _p({ type: e, defaultValue: t }) {
	return t === void 0 ? e === "single" ? void 0 : [] : t;
}
function vp(e, t) {
	let n = X(() => gp(e)), r = ed(e, "modelValue", t, {
		defaultValue: _p(e),
		passive: e.modelValue === void 0,
		deep: !0
	});
	function i(e) {
		if (n.value === "single") r.value = Yl(e, r.value) ? void 0 : e;
		else {
			let t = Array.isArray(r.value) ? [...r.value || []] : [r.value].filter(Boolean);
			if (bu(t, e)) {
				let n = t.findIndex((t) => Yl(t, e));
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
cu(), rf(), Gf(), Z(), rd();
var [yp, bp] = /*#__PURE__*/ ou("DialogRoot"), xp = /* @__PURE__ */ z({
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
		let n = e, r = ed(n, "open", t, {
			defaultValue: n.defaultOpen,
			passive: n.open === void 0
		}), i = /* @__PURE__ */ P(), a = /* @__PURE__ */ P(), o = /* @__PURE__ */ P(!1), { modal: s, unmountOnHide: c } = /* @__PURE__ */ At(n), l = yp(null), u = /* @__PURE__ */ P(0), d;
		if (l) {
			let e = Symbol("nestedDialog");
			R([r, u], ([t, n]) => l.onNestedOpenChange(e, n + +!!t), { immediate: !0 }), Ba(() => l.onNestedOpenChange(e, 0));
		}
		return $d("dialog", bp(Rf({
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
			open: F(r),
			close: () => r.value = !1
		});
	}
});
Rd(), fp(), Z();
var Sp = /* @__PURE__ */ z({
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
		Ld();
		let n = yp();
		return (r, i) => (H(), W(F(dp), Bi(t, {
			type: e.as === "button" ? "button" : void 0,
			onClick: i[0] ||= (e) => F(n).onOpenChange(!1)
		}), {
			default: I(() => [V(r.$slots, "default")]),
			_: 3
		}, 16, ["type"]));
	}
});
// node_modules/reka-ui/dist/shared/vShowWhenKept.js
Z();
var Cp = "kept", wp = (e) => e.arg === Cp, Tp = (e) => ({
	...e,
	transition: null
}), Ep = (e) => e.transition?.persisted ? e : Tp(e), Dp = {
	name: "show",
	beforeMount(e, t, n, r) {
		wp(t) && Ys.beforeMount(e, t, Ep(n), r);
	},
	mounted(e, t, n, r) {
		wp(t) && Ys.mounted(e, t, Ep(n), r);
	},
	updated(e, t, n, r) {
		let i = r.dirs?.some((e) => e.dir === Dp && wp(e)) ?? !1;
		wp(t) ? i ? Ys.updated(e, t, n, r) : Ys.beforeMount(e, t, Tp(n), null) : i && Ys.updated(e, {
			...t,
			value: !0
		}, n, r);
	},
	beforeUnmount(e, t, n, r) {
		wp(t) && Ys.beforeUnmount(e, t, n, r);
	},
	getSSRProps(e) {
		return wp(e) && !e.value ? { style: { display: "none" } } : {};
	}
};
// node_modules/reka-ui/dist/FocusScope/utils.js
function Op(e) {
	let t = e?.ownerDocument;
	if (!t) return !1;
	let n = Gp.get(e);
	for (let e = n?.parent; e; e = e.parent) if (e.focusLeftAtUnmount !== void 0) return e.focusLeftAtUnmount;
	let r = t.activeElement;
	for (; r?.shadowRoot?.activeElement;) r = r.shadowRoot.activeElement;
	if (!r || r === t.body || r === t.documentElement) return !1;
	for (let t = r; t; t = t.parentElement ?? t.getRootNode().host ?? null) {
		if (t === e) return !1;
		for (let e = Gp.get(t); e; e = e.parent) if (e === n) return !1;
	}
	return !0;
}
function kp(e, t) {
	let n = t;
	for (; n;) {
		if (e.contains(n)) return !0;
		n = n.getRootNode().host ?? null;
	}
	return !1;
}
function Ap(e, { select: t = !1 } = {}) {
	let n = mu();
	for (let r of e) if (Vp(r, { select: t }), mu() !== n) return !0;
}
function jp(e, t = Mp(e)) {
	return [Rp(t, e), Rp([...t].reverse(), e)];
}
function Mp(e) {
	let t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => {
		let t = e.tagName === "INPUT" && e.type === "hidden";
		return Np(e) || e.hidden || t ? NodeFilter.FILTER_SKIP : e.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	for (; n.nextNode();) t.push(n.currentNode);
	return Ip(t, e).sort((e, t) => e.tabIndex === t.tabIndex ? 0 : e.tabIndex === 0 ? 1 : t.tabIndex === 0 ? -1 : e.tabIndex - t.tabIndex);
}
function Np(e) {
	return !!e.disabled || e.matches(":disabled");
}
function Pp(e) {
	return e?.tagName === "INPUT" && e.type === "radio";
}
function Fp(e, t) {
	return Pp(e) && Pp(t) && e.name !== "" && e.name === t.name && e.form === t.form && e.getRootNode() === t.getRootNode();
}
function Ip(e, t) {
	let n = e.filter((e) => Pp(e) && e.checked && e.name !== "" && !zp(e, { upTo: t }));
	if (!n.length) return e;
	let r = mu();
	return e.filter((e) => !Pp(e) || e === r || n.includes(e) || !n.some((t) => Fp(t, e)));
}
function Lp(e, t) {
	let n = e.indexOf(t);
	n === -1 && (n = e.findIndex((e) => Fp(e, t)));
	let r = Pp(t) ? [t] : [];
	return e.filter((e, t) => !Pp(e) || e.name === "" ? t > n : zp(e, {}) || !e.checked && r.some((t) => Fp(t, e)) ? !1 : (r.push(e), t > n));
}
function Rp(e, t) {
	for (let n of e) if (!zp(n, { upTo: t })) return n;
}
function zp(e, { upTo: t }) {
	if (getComputedStyle(e).visibility === "hidden") return !0;
	for (; e;) {
		if (t !== void 0 && e === t) return !1;
		if (getComputedStyle(e).display === "none") return !0;
		e = e.parentElement;
	}
	return !1;
}
function Bp(e) {
	return e instanceof HTMLInputElement && "select" in e;
}
function Vp(e, { select: t = !1 } = {}) {
	if (e && e.focus) {
		let n = mu();
		e.focus({ preventScroll: !0 }), e !== n && Bp(e) && t && e.select();
	}
}
var Hp, Up, Wp, Gp, Kp = t((() => {
	hu(), Hp = "focusScope.autoFocusOnMount", Up = "focusScope.autoFocusOnUnmount", Wp = {
		bubbles: !1,
		cancelable: !0
	}, Gp = /* @__PURE__ */ new WeakMap();
})), qp, Jp = t((() => {
	Z(), qp = /*#__PURE__*/ ft({
		layersRoot: /* @__PURE__ */ new Set(),
		layersWithOutsidePointerEventsDisabled: /* @__PURE__ */ new Set(),
		branches: /* @__PURE__ */ new Set()
	});
}));
// node_modules/reka-ui/dist/DismissableLayer/utils.js
function Yp(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e.ownerDocument?.defaultView;
	return typeof Element < "u" && e instanceof Element || !!t && e instanceof t.Element;
}
function Xp(e, t) {
	if (!Yp(t)) return !1;
	if (e.contains(t)) return !0;
	let n = t.closest("[data-dismissable-layer]"), r = e.dataset.dismissableLayer === "" ? e : e.querySelector("[data-dismissable-layer]");
	if (r?.hasAttribute("data-editable-root") && n?.hasAttribute("data-editable-root") && ![...qp.layersRoot].some((n) => n.contains(t) && !n.contains(e))) return !1;
	let i = Array.from(e.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
	return !!(n && (r === n || i.indexOf(r) < i.indexOf(n)));
}
function Zp(e, t, n = !0, r = () => !0) {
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
		if (!Lu || !Dt(n)) return;
		let f = t?.value?.ownerDocument ?? globalThis.document, p = () => u(), m = (e) => {
			s && u(), o.set(e, r());
		}, h = async (n) => {
			let c = n.target;
			if (t?.value && c) {
				if (!(o.get(n) ?? r())) f.removeEventListener("click", a.value), i.value = !1;
				else if (Xp(t.value, c)) f.removeEventListener("click", a.value), i.value = !1;
				else {
					if (n.target && !i.value) {
						let t = { originalEvent: n };
						function r() {
							gu($p, e, t);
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
function Qp(e, t, n = !0) {
	let r = /* @__PURE__ */ P(!1);
	return Zn((i) => {
		if (!Lu || !Dt(n)) return;
		let a = t?.value?.ownerDocument ?? globalThis.document, o = async (n) => {
			if (!t?.value) return;
			await Rn(), await Rn();
			let i = n.target;
			t.value && i && !Xp(t.value, i) && n.target && !r.value && gu(em, e, { originalEvent: n });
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
var $p, em, tm = t((() => {
	_u(), Jp(), Z(), Uu(), $p = "dismissableLayer.pointerDownOutside", em = "dismissableLayer.focusOutside";
})), nm, rm = t((() => {
	fd(), Rd(), fp(), Jp(), tm(), Z(), rd(), nm = /* @__PURE__ */ z({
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
			let n = e, r = t, a = X(() => n.present && !n.exiting), { forwardRef: o, currentElement: s } = Ld(), c = X(() => s.value?.ownerDocument ?? globalThis.document), l = X(() => qp.layersRoot), u = X(() => s.value ? Array.from(l.value).indexOf(s.value) : -1), d = X(() => qp.layersWithOutsidePointerEventsDisabled.size > 0), f = X(() => {
				let e = Array.from(l.value), [t] = e.filter((e) => qp.layersWithOutsidePointerEventsDisabled.has(e)).slice(-1), n = e.indexOf(t);
				return u.value >= n;
			}), p = Zp(async (e) => {
				let t = [...qp.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("pointerDownOutside", e), r("interactOutside", e), await Rn(), e.defaultPrevented || r("dismiss"));
			}, s, () => a.value, () => f.value), m = Qp((e) => p.runAfterTouchPress(() => {
				let t = [...qp.branches].some((t) => t?.contains(e.target));
				a.value && !t && (r("focusOutside", e), r("interactOutside", e), e.defaultPrevented || r("dismiss"));
			}), s);
			return Yu("Escape", (e) => {
				a.value && u.value === l.value.size - 1 && (r("escapeKeyDown", e), e.defaultPrevented || r("dismiss"));
			}, { target: () => c.value?.defaultView ?? globalThis.window }), R([
				s,
				() => n.disableOutsidePointerEvents,
				() => n.present
			], ([e, t, n], r, i) => {
				if (e && n && t) {
					let t = e.ownerDocument;
					ld(t, e), qp.layersWithOutsidePointerEventsDisabled.add(e), i(() => {
						qp.layersWithOutsidePointerEventsDisabled.delete(e), ud(t, e);
					});
				}
			}, { immediate: !0 }), R([s, a], ([e, t], n, r) => {
				e && t && (l.value.add(e), r(() => {
					l.value.delete(e);
				}));
			}, { immediate: !0 }), Zn((e) => {
				e(() => {
					s.value && (l.value.delete(s.value), qp.layersWithOutsidePointerEventsDisabled.delete(s.value));
				});
			}), (t, n) => (H(), W(F(dp), {
				ref: F(o),
				"as-child": e.asChild,
				as: e.as,
				"data-dismissable-layer": "",
				style: i({ pointerEvents: d.value ? f.value ? "auto" : "none" : void 0 }),
				onFocusCapture: F(m).onFocusCapture,
				onBlurCapture: F(m).onBlurCapture,
				onPointerdownCapture: F(p).onPointerDownCapture
			}, {
				default: I(() => [V(t.$slots, "default")]),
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
function im() {
	let e = om();
	return {
		add(t) {
			let n = e.value[0];
			t !== n && n?.pause(), e.value = am(e.value, t), e.value.unshift(t), t.resume();
		},
		remove(t) {
			e.value = am(e.value, t), e.value[0]?.resume();
		}
	};
}
function am(e, t) {
	let n = [...e], r = n.indexOf(t);
	return r !== -1 && n.splice(r, 1), n;
}
var om, sm = t((() => {
	Z(), rd(), om = wu(() => /* @__PURE__ */ P([]));
})), cm, lm, um = t((() => {
	hu(), Rd(), fp(), Kp(), sm(), Z(), Uu(), cm = Symbol("FocusScopeNode"), lm = /* @__PURE__ */ z({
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
			let n = e, r = t, { currentRef: i, currentElement: a } = Ld(), o = /* @__PURE__ */ P(null), s = im(), c = { parent: Xn(cm, void 0) };
			Yn(cm, c), R(a, (e) => {
				e && Gp.set(e, c);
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
				let r = mu();
				r && kp(e, r) ? o.value = r : e.contains(t) || Vp(e);
			}
			Zn((e) => {
				if (!Lu) return;
				let t = a.value;
				if (!n.trapped) return;
				let r = t?.ownerDocument ?? document, i = t ? t.getRootNode() : r;
				function s(e) {
					if (l.paused || !t) return;
					let n = e.target;
					t.contains(n) ? o.value = n : Vp(o.value, { select: !0 });
				}
				function c(e) {
					if (l.paused || !t) return;
					let n = e.relatedTarget;
					n !== null && (t.contains(n) || Vp(o.value, { select: !0 }));
				}
				function d(e) {
					e.some((e) => e.removedNodes.length > 0) && u();
				}
				function f(e) {
					if (l.paused || !t) return;
					let n = e.composedPath()[0];
					kp(t, n) || Vp(o.value, { select: !0 });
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
				let n = new CustomEvent(Hp, Wp), i = (e) => r("mountAutoFocus", e);
				e.addEventListener(Hp, i), e.dispatchEvent(n), e.removeEventListener(Hp, i), n.defaultPrevented || (Ap(Mp(e), { select: !0 }), mu() === t && Vp(e));
			}
			Zn(async (e) => {
				let t = a.value, i = !1;
				if (e(() => {
					i = !0;
				}), await Rn(), !t || i) return;
				n.present !== !1 && s.add(l);
				let o = mu();
				!t.contains(o) && n.present !== !1 && d(t, o), e(() => {
					let e = new CustomEvent(Up, Wp), n = (e) => {
						r("unmountAutoFocus", e);
					};
					t.addEventListener(Up, n), c.focusLeftAtUnmount = Op(t), t.dispatchEvent(e), t.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
						!e.defaultPrevented && !Op(t) && Vp(o ?? document.body, { select: !0 }), t.removeEventListener(Up, n), s.remove(l), t.removeAttribute("data-focus-scope-unmounting"), c.focusLeftAtUnmount = void 0;
					}, 0);
				});
			}), R(() => n.present, async (e, t) => {
				if (!Lu) return;
				if (e === !1 && t === !0) {
					s.remove(l);
					return;
				}
				if (e !== !0 || t !== !1) return;
				s.add(l), await Rn();
				let n = a.value;
				if (!n) return;
				let r = mu();
				n.contains(r) || d(n, r);
			});
			function f(e) {
				if (!n.loop && !n.trapped || l.paused) return;
				let t = e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey, r = mu();
				if (t && r) {
					let t = e.currentTarget, i = Mp(t), [a, o] = jp(t, i);
					a && o ? Rp(Lp(e.shiftKey ? [...i].reverse() : i, r), t) || (e.preventDefault(), n.loop && Vp(e.shiftKey ? o : a, { select: !0 })) : r === t && e.preventDefault();
				}
			}
			return (t, n) => (H(), W(F(dp), {
				ref_key: "currentRef",
				ref: i,
				tabindex: "-1",
				"as-child": e.asChild,
				as: e.as,
				onKeydown: f
			}, {
				default: I(() => [V(t.$slots, "default")]),
				_: 3
			}, 8, ["as-child", "as"]));
		}
	});
})), dm = ["Enter", " "], fm = [
	"ArrowDown",
	"PageUp",
	"Home"
], pm = [
	"ArrowUp",
	"PageDown",
	"End"
];
[...fm, ...pm], [...dm], [...dm];
function mm(e) {
	return e ? "open" : "closed";
}
hu(), Kp(), Z();
var hm = /* @__PURE__ */ new WeakMap(), gm = /* @__PURE__ */ new WeakSet();
function _m(e, t) {
	hm.set(e, t), gm.add(e), setTimeout(() => gm.delete(e));
}
function vm(e, t) {
	if (gm.delete(e)) return;
	let n = mu();
	n && t && kp(t, n) || hm.set(e, n && n !== n.ownerDocument.body ? n : null);
}
function ym(e) {
	return hm.get(e) ?? void 0;
}
function bm(e) {
	return [ym(e), e.triggerElement.value].find((e) => e?.isConnected);
}
Rd(), vf(), Gf(), rm(), um(), Z(), Uu();
var xm = /* @__PURE__ */ z({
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
		let n = e, r = t, i = yp(), { forwardRef: a, currentElement: o } = Ld();
		return Bf(i, o), Hf(i, o), i.titleId ||= _f(void 0, "reka-dialog-title"), i.descriptionId ||= _f(void 0, "reka-dialog-description"), La(() => {
			i.contentElement = o;
		}), R(i.open, (e) => {
			e && Lu && vm(i, o.value);
		}, {
			immediate: !0,
			flush: "sync"
		}), Va(() => {
			i.contentElement === o && (i.contentElement = /* @__PURE__ */ wt());
		}), (t, o) => (H(), W(F(lm), {
			"as-child": "",
			loop: "",
			trapped: n.trapFocus,
			present: n.present,
			onMountAutoFocus: o[5] ||= (e) => r("openAutoFocus", e),
			onUnmountAutoFocus: o[6] ||= (e) => r("closeAutoFocus", e)
		}, {
			default: I(() => [Y(F(nm), Bi({
				id: F(i).contentId,
				ref: F(a),
				as: e.as,
				"as-child": e.asChild,
				present: F(i).open.value && n.present,
				"disable-outside-pointer-events": e.disableOutsidePointerEvents,
				role: "dialog",
				"aria-describedby": F(i).descriptionId,
				"aria-labelledby": F(i).titleId,
				"data-state": F(mm)(F(i).open.value),
				"data-nested-dialog-open": F(i).nestedOpenDialogCount.value > 0 ? "" : void 0,
				style: { "--nested-dialogs": F(i).nestedOpenDialogCount.value }
			}, t.$attrs, {
				onDismiss: o[0] ||= (e) => F(i).onOpenChange(!1),
				onEscapeKeyDown: o[1] ||= (e) => r("escapeKeyDown", e),
				onFocusOutside: o[2] ||= (e) => r("focusOutside", e),
				onInteractOutside: o[3] ||= (e) => r("interactOutside", e),
				onPointerDownOutside: o[4] ||= (e) => r("pointerDownOutside", e)
			}), {
				default: I(() => [V(t.$slots, "default")]),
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
vd(), Md(), Rd(), gf(), Kp(), Z();
var Sm = /* @__PURE__ */ z({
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
		let n = e, r = t, i = yp(), a = pd(!1);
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
		let o = jd(r), { forwardRef: s, currentElement: c } = Ld();
		hf(X(() => i.open.value && n.present ? c.value : void 0));
		let l = X(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && !Op(i.contentElement.value ?? null) && bm(i)?.focus();
		}), (t, r) => (H(), W(xm, Bi({
			...l.value,
			...F(o)
		}, {
			ref: F(s),
			present: e.present,
			"trap-focus": F(i).open.value,
			"disable-outside-pointer-events": n.disableOutsidePointerEvents,
			onCloseAutoFocus: r[0] ||= (e) => {
				e.defaultPrevented || (e.preventDefault(), F(Op)(e.target) || F(bm)(F(i))?.focus());
			},
			onPointerDownOutside: r[1] ||= (e) => {
				let t = e.detail.originalEvent, n = t.button === 0 && t.ctrlKey === !0;
				(t.button === 2 || n) && e.preventDefault();
			},
			onFocusOutside: r[2] ||= (e) => {
				e.preventDefault();
			}
		}), {
			default: I(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, [
			"present",
			"trap-focus",
			"disable-outside-pointer-events"
		]));
	}
});
Md(), Rd(), Kp(), Z();
var Cm = /* @__PURE__ */ z({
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
		let n = e, r = jd(t);
		Ld();
		let i = yp(), a = /* @__PURE__ */ P(!1), o = /* @__PURE__ */ P(!1), s = X(() => {
			let { present: e, ...t } = n;
			return t;
		});
		return R(() => n.present, (e, t) => {
			!e && t && (!a.value && !Op(i.contentElement.value ?? null) && bm(i)?.focus(), a.value = !1, o.value = !1);
		}), (t, n) => (H(), W(xm, Bi({
			...s.value,
			...F(r)
		}, {
			present: e.present,
			"trap-focus": !1,
			"disable-outside-pointer-events": !1,
			onCloseAutoFocus: n[0] ||= (e) => {
				e.defaultPrevented || (!a.value && !F(Op)(e.target) && F(bm)(F(i))?.focus(), e.preventDefault()), a.value = !1, o.value = !1;
			},
			onInteractOutside: n[1] ||= (e) => {
				e.defaultPrevented || (a.value = !0, e.detail.originalEvent.type === "pointerdown" && (o.value = !0));
				let t = e.target;
				[F(i).triggerElement.value, F(ym)(F(i))].some((e) => e?.contains(t)) && e.preventDefault(), e.detail.originalEvent.type === "focusin" && o.value && e.preventDefault();
			}
		}), {
			default: I(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, ["present"]));
	}
});
Md(), Rd(), Z();
var wm = /* @__PURE__ */ z({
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
		let n = e, r = t, i = yp(), a = jd(r), { forwardRef: o } = Ld(), s = X(() => n.forceMount || !i.unmountOnHide.value), c = X(() => !n.forceMount && !i.unmountOnHide.value), l = X(() => c.value ? "kept" : null), u = X(() => i.modal.value ? Sm : Cm);
		return (e, t) => (H(), W(F($f), {
			present: F(i).open.value,
			"force-mount": s.value
		}, {
			default: I(({ present: t }) => [L((H(), W(Ar(u.value), Bi({
				ref: F(o),
				present: !s.value || t
			}, {
				...n,
				...F(a),
				...e.$attrs
			}), {
				default: I(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, ["present"])), [[
				F(Dp),
				!c.value || t,
				l.value
			]])]),
			_: 3
		}, 8, ["present", "force-mount"]));
	}
});
vd(), Rd(), fp(), Z();
var Tm = /* @__PURE__ */ z({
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
		let t = e, n = yp(), r = pd(t.present);
		return R(() => t.present, (e) => r.value = e), R(() => t.present || n.open.value, (e) => n.overlayPresent.value = e, { immediate: !0 }), Ba(() => n.overlayPresent.value = !1), Ld(), (t, r) => (H(), W(F(dp), {
			as: e.as,
			"as-child": e.asChild,
			"data-state": F(n).open.value ? "open" : "closed",
			style: { "pointer-events": "auto" },
			onPointerdown: r[0] ||= bc(() => {}, [
				"left",
				"self",
				"prevent"
			])
		}, {
			default: I(() => [V(t.$slots, "default")]),
			_: 3
		}, 8, [
			"as",
			"as-child",
			"data-state"
		]));
	}
});
Rd(), Z();
var Em = /* @__PURE__ */ z({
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
		let t = e, n = yp(), { forwardRef: r } = Ld(), i = X(() => t.forceMount || !n.unmountOnHide.value);
		return (t, a) => F(n)?.modal.value ? (H(), W(F($f), {
			key: 0,
			present: F(n).open.value,
			"force-mount": i.value
		}, {
			default: I(({ present: a }) => [L(Y(Tm, Bi(t.$attrs, {
				ref: F(r),
				as: e.as,
				"as-child": e.asChild,
				present: !i.value || a
			}), {
				default: I(() => [V(t.$slots, "default")]),
				_: 3
			}, 16, [
				"as",
				"as-child",
				"present"
			]), [[Ys, e.forceMount || F(n).unmountOnHide.value || a]])]),
			_: 3
		}, 8, ["present", "force-mount"])) : q("v-if", !0);
	}
});
cd(), rf(), Z(), rd();
var Dm = /* @__PURE__ */ z({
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
		let t = e, n = od({}), r = X(() => t.to ?? n.teleportTo?.value ?? "body"), i = Ku();
		return $d("portal", t, t), (t, n) => F(i) || e.forceMount ? (H(), W(wa, {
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
var Om = /* @__PURE__ */ z({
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
		return (e, n) => (H(), W(F(Dm), s(Pi(t)), {
			default: I(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Rd(), Mf(), fp(), Z();
var km = /* @__PURE__ */ z({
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
		let t = e, n = yp();
		return Af(n, "titleId"), Ld(), (e, r) => (H(), W(F(dp), Bi(t, { id: F(n).titleId }), {
			default: I(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, ["id"]));
	}
});
Rd(), vf(), Gf(), fp(), Z();
var Am = /* @__PURE__ */ z({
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
		let t = e, n = yp(), { forwardRef: r, currentElement: i } = Ld();
		n.contentId ||= _f(void 0, "reka-dialog-content");
		let a = Uf(n);
		La(() => {
			n.triggerElement.value = i.value;
		});
		function o(e) {
			n.open.value || _m(n, e.currentTarget), n.onOpenToggle();
		}
		return (i, s) => (H(), W(F(dp), Bi(t, {
			ref: F(r),
			type: e.as === "button" ? "button" : void 0,
			"aria-haspopup": "dialog",
			"aria-expanded": F(n).open.value || !1,
			"aria-controls": F(n).open.value ? F(a) : void 0,
			"data-state": F(n).open.value ? "open" : "closed",
			onClick: o
		}), {
			default: I(() => [V(i.$slots, "default")]),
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
var jm = "data-reka-collection-item", Mm = `[${jm}]`, Nm = "data-disabled";
function Pm(e) {
	return e.getAttribute(Nm) !== "";
}
function Fm(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		if (n.nodeType === 1 && (n.hasAttribute("data-reka-collection-item") || n.querySelector(Mm))) return !0;
	}
	return !1;
}
function Im(e) {
	for (let t = 0; t < e.length; t++) if (e[t].nodeType === 1) return !0;
	return !1;
}
var Lm, Rm = !1;
function zm(e) {
	let t = typeof MutationObserver > "u" ? void 0 : MutationObserver;
	if (t !== Lm && (Lm = t, Rm = !1, t)) try {
		let n = e.ownerDocument, r = n.createElement("div"), i = new t(() => {});
		i.observe(r, { childList: !0 }), r.appendChild(n.createElement("div"));
		let a = i.takeRecords();
		i.disconnect(), Rm = a.length === 1 && a[0].addedNodes.length === 1;
	} catch {
		Rm = !1;
	}
	return Rm ? t : void 0;
}
function Bm(e, t) {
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
				if (n.attributeName === Nm) {
					i = null;
					continue;
				}
			} else if (!Fm(n.addedNodes) && !Im(n.removedNodes)) continue;
			l();
			return;
		}
	}
	function f(t) {
		let o = /* @__PURE__ */ xt(e.value), s = t.querySelectorAll(Mm), c = [];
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
		for (let t = 0; t < r.length; t++) Pm(r[t]) && e.push(n[t]);
		return e;
	}
	function m(r = !1) {
		let m = t.value;
		if (!m) return c && u(), [];
		let h = e.value.size, g = zm(m);
		if (!g) {
			c && u(), f(m);
			let e = r ? n : p();
			return l(), e;
		}
		if (c !== m || s !== g) u(), s !== g && (o = new g(d), s = g), o.observe(m, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [jm, Nm]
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
np(), Z();
function Vm() {
	let e = /* @__PURE__ */ P(/* @__PURE__ */ new Map()), t = /* @__PURE__ */ P(), n = Bm(e, t), r = (n, r = !1) => {
		if (!t.value) return;
		let i = e.value.get(n);
		return i && (r || i.ref.dataset.disabled !== "") ? i : void 0;
	}, i = /*#__PURE__*/ z({
		name: "CollectionSlot",
		inheritAttrs: !1,
		setup(e, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = pp();
			return R(o, () => {
				t.value = o.value, n.reset();
			}), Ba(() => {
				t.value === o.value && (t.value = void 0, n.reset());
			}), () => $i(tp, {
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
		La(o), za(o), Ba(a);
	}
	let o = /*#__PURE__*/ z({
		name: "CollectionItem",
		inheritAttrs: !1,
		props: { value: { validator: () => !0 } },
		setup(t, { slots: r, attrs: i }) {
			let { primitiveElement: a, currentElement: o } = pp();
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
			}), () => $i(tp, {
				...i,
				[jm]: "",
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
function Hm(e) {
	return Xn(`${e}CollectionProvider`) ?? Vm();
}
function Um(e, t = () => void 0, n = {}) {
	Hm(n.key ?? "").registerItem(e, t);
}
function Wm(e = {}) {
	let { key: t = "", isProvider: n = !1 } = e, r = `${t}CollectionProvider`, i;
	if (n) {
		i = Vm(), Yn(r, i);
		let { order: e } = i;
		Pe(e.reset);
	} else i = Hm(t);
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
var Gm = /* @__PURE__ */ new Set(), Km = class {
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
			let n = t ?? Gm, r = e ?? Gm;
			for (let e of n) r.has(e) || this.flip(e, !1);
			for (let e of r) n.has(e) || this.flip(e, !0);
		} else t !== e && (this.flip(t, !1), this.flip(e, this.matches(e, e)));
		this.currentRef.value = e, this.activeRef.value = this.isActive(e);
	}
};
function qm(e) {
	return Jm(new Km(!1), e);
}
function Jm(e, t, n) {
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
var Ym = class {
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
function Xm(e, t) {
	let n = new Ym(e);
	return Ne() && Pe(() => n.release()), () => n.key == null && !e.active ? !1 : n.read(t() ?? null);
}
// node_modules/reka-ui/dist/VisuallyHidden/VisuallyHidden.js
var Zm, Qm = t((() => {
	fp(), Z(), Zm = /* @__PURE__ */ z({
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
			return (t, r) => (H(), W(F(dp), {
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
				default: I(() => [V(t.$slots, "default")]),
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
Qm(), Z();
var $m = /* @__PURE__ */ z({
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
		let t = e, { primitiveElement: n, currentElement: r } = pp();
		return R(X(() => t.checked ?? t.value), (e, n) => {
			if (!r.value) return;
			let i = r.value, a = window.HTMLInputElement.prototype, o = t.checked === void 0 ? "value" : "checked", s = Object.getOwnPropertyDescriptor(a, o).set;
			if (s && e !== n) {
				let t = new Event("input", { bubbles: !0 }), n = new Event("change", { bubbles: !0 });
				s.call(i, e ?? ""), i.dispatchEvent(t), i.dispatchEvent(n);
			}
		}, { flush: "post" }), (e, r) => (H(), W(Zm, Bi({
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
var eh = /* @__PURE__ */ z({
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
		return (i, a) => (H(), U(J, null, [q(" We render single input if it's required "), n.value ? (H(), W($m, Bi({ key: e.name }, {
			...t,
			...i.$attrs
		}, {
			name: e.name,
			value: e.value
		}), null, 16, ["name", "value"])) : (H(!0), U(J, { key: 1 }, B(r.value, (e) => (H(), W($m, Bi({ key: e.name }, { ref_for: !0 }, {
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
function th(e, t, n) {
	return e === void 0 ? !1 : Array.isArray(e) ? e.some((e) => nh(e, t, n)) : nh(e, t, n);
}
function nh(e, t, n) {
	return e === void 0 || t === void 0 ? !1 : typeof e == "string" ? e === t : typeof n == "function" ? n(e, t) : typeof n == "string" ? e?.[n] === t?.[n] : Yl(e, t);
}
Z(), eu(), Uu();
var rh = /* @__PURE__ */ new Set([
	"[object Object]",
	"[object Array]",
	"[object Map]",
	"[object Set]"
]);
function ih(e, t, n) {
	if (typeof e != "object" || !e || t.has(e)) return !0;
	let r = Object.prototype.toString.call(e);
	if (!rh.has(r) || n && !/* @__PURE__ */ _t(e)) return !1;
	if (t.add(e), r === "[object Map]") {
		for (let [r, i] of e) if (!ih(r, t, n) || !ih(i, t, n)) return !1;
		return !0;
	}
	let i = r === "[object Object]" ? Object.values(e) : e;
	for (let e of i) if (!ih(e, t, n)) return !1;
	return !0;
}
function ah(e, t, n) {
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
			return ih(e, /* @__PURE__ */ new Set(), n) ? `h:${ql(e)}` : void 0;
		} catch {
			return;
		}
	}
}
var oh = class {
	selector = void 0;
	keyed = void 0;
	constructor(e, t) {
		if (this.model = e, this.by = t, typeof t == "function" || !Lu) return;
		let n = this.selector = new Km(!0);
		Jm(n, () => this.modelKeys(), (e) => {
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
			let e = ah(n, this.by, !0);
			if (e === void 0) return null;
			e !== null && t.add(e);
		}
		return t;
	}
	createHold() {
		return this.selector && new Ym(this.selector);
	}
	isSelected(e, t) {
		let n = this.selector;
		if (!n) return th(this.model(), e, this.by);
		if (n.init(), !this.keyed.value) return t?.release(), th(this.model(), e, this.by);
		if (t?.key == null && !n.active) return !1;
		let r = ah(e, this.by, !1);
		return r === null ? (t?.release(), !1) : r === void 0 ? (t?.release(), th(this.model(), e, this.by)) : t ? t.read(r) : n.is(r);
	}
};
// node_modules/reka-ui/dist/RovingFocus/utils.js
hu();
var sh = "rovingFocusGroup.onEntryFocus", ch = {
	bubbles: !1,
	cancelable: !0
}, lh = {
	ArrowLeft: "prev",
	ArrowUp: "prev",
	ArrowRight: "next",
	ArrowDown: "next",
	PageUp: "first",
	Home: "first",
	PageDown: "last",
	End: "last"
};
function uh(e, t) {
	return t === "rtl" ? e === "ArrowLeft" ? "ArrowRight" : e === "ArrowRight" ? "ArrowLeft" : e : e;
}
function dh(e, t, n) {
	let r = uh(e.key, n);
	if (!(t === "vertical" && ["ArrowLeft", "ArrowRight"].includes(r)) && !(t === "horizontal" && ["ArrowUp", "ArrowDown"].includes(r))) return lh[r];
}
function fh(e, t = !1) {
	let n = mu();
	for (let r of e) if (r === n || (r.focus({ preventScroll: t }), mu() !== n)) return;
}
function ph(e, t) {
	return e.map((n, r) => e[(t + r) % e.length]);
}
nu(), cu(), hu(), Ad(), Pd(), rf(), bf(), Xf(), fp(), Z(), rd(), Uu();
var [mh, hh] = /*#__PURE__*/ ou("ListboxRoot"), [gh, _h] = /*#__PURE__*/ ou("ListboxHighlightScroll"), vh = /* @__PURE__ */ z({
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
		let r = e, i = n, { multiple: a, max: o, highlightOnHover: c, loop: l, orientation: u, disabled: d, selectionBehavior: f, dir: p } = /* @__PURE__ */ At(r), { getItems: m, getItem: h } = Wm({ isProvider: !0 }), { handleTypeaheadSearch: g } = qf(), { primitiveElement: _, currentElement: v } = pp(), y = yf(), b = kd(p), x = gh(null);
		_h({
			suppressHighlightScroll: /* @__PURE__ */ P(!1),
			onHighlightScrollRequest: () => {}
		});
		let S = Nd(v), C = /* @__PURE__ */ P(), w = /* @__PURE__ */ P(!1), T = /* @__PURE__ */ P(!0), E = ed(r, "modelValue", i, {
			defaultValue: r.defaultValue ?? (a.value ? [] : void 0),
			passive: r.modelValue === void 0,
			deep: !0
		}), D = new oh(() => E.value, r.by), ee = mp({ modelValue: () => E.value });
		function O(e) {
			return !a.value || !o.value || e.length <= o.value ? !1 : (i("invalid", e[o.value]), !0);
		}
		function k(e) {
			if (r.multiple) {
				let t = Array.isArray(E.value) ? [...E.value] : [], n = t.findIndex((t) => nh(t, e, r.by));
				if (r.selectionBehavior === "toggle" && n === -1 && O([...t, e])) return !1;
				w.value = !0, r.selectionBehavior === "toggle" ? (n === -1 ? t.push(e) : t.splice(n, 1), E.value = t) : (E.value = [e], C.value = e);
			} else w.value = !0, r.selectionBehavior === "toggle" && nh(E.value, e, r.by) ? E.value = void 0 : E.value = e;
			return setTimeout(() => {
				w.value = !1;
			}, 1), !0;
		}
		let A = /* @__PURE__ */ P(null), j = qm(() => A.value), M = /* @__PURE__ */ P(null), te = /* @__PURE__ */ P(!1), ne = /* @__PURE__ */ P(!1), re = 0, ie, ae = Cu(), oe = Cu(), se = Cu();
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
			let n = v.value, i = mu(), a = !i || i === document.body || i === document.documentElement, o = !!t.activeElement && t.selectedElement.contains(t.activeElement);
			if (te.value || d.value || !T.value || !n?.isConnected || !a || !o || t.selectedElement.isConnected || A.value && A.value !== t.selectedElement) return;
			let s = m(), c = t.candidates.findIndex((e) => e.ref === t.selectedElement);
			if (c === -1) return;
			M.value !== t.selectedElement && M.value?.isConnected || (M.value = null);
			let l = (e) => {
				let t = s.find((t) => nh(t.value, e.value, r.by));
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
			let r = mu(), i = !!r && e.contains(r), a = i && !te.value && !d.value && T.value && e?.isConnected ? m(!0) : [], o = i && a.some((t) => t.ref === e) ? {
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
			let s = mu() !== r;
			s || le(e), o && !s && re === n && (ie = o, Rn(() => de(n)));
		}
		function pe(e, t = {}) {
			let n = t.focus !== !1 && void 0;
			if (te.value) se.trigger({
				value: e,
				focus: n
			});
			else {
				let t = m().find((t) => nh(t.value, e, r.by));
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
			A.value && n && !n.contains(t) && !n.contains(mu()) && ye(e);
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
			let t = dh(e, u.value, b.value);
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
				let i = tu(n.map((e) => e.value), C.value, r);
				O(i) || (E.value = i);
			}
		}
		function Te(e, t = !0) {
			return Ee(e, t, !1);
		}
		async function Ee(e, t, n, r) {
			if (Lu && (await Rn(), !r?.())) {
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
				let t = e && !!r.keepFocusOnValueChange && !v.value?.contains(mu()), n = r.keepFocusOnValueChange ? ++Oe : void 0, i = n === void 0 ? void 0 : () => n !== Oe;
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
		}), $d("listbox", hh({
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
		}), r, v), (t, n) => (H(), W(F(dp), {
			ref_key: "primitiveElement",
			ref: _,
			as: e.as,
			"as-child": e.asChild,
			dir: F(b),
			"data-disabled": F(d) ? "" : void 0,
			onPointerleave: ye,
			onFocusout: be
		}, {
			default: I(() => [V(t.$slots, "default", s(Pi(F(ee)()))), F(S) && e.name ? (H(), W(F(eh), {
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
fp(), Z(), Uu();
var yh = /* @__PURE__ */ z({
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
		let { CollectionSlot: t } = Wm(), n = mh(), r = Nu(!1, 10), i = X(() => n.focusable.value && !n.highlightedElement.value ? "0" : "-1");
		return (a, o) => (H(), W(F(t), null, {
			default: I(() => [Y(F(dp), {
				role: "listbox",
				as: e.as,
				"as-child": e.asChild,
				tabindex: i.value,
				"aria-orientation": F(n).orientation.value,
				"aria-multiselectable": !!F(n).multiple.value,
				"data-orientation": F(n).orientation.value,
				onMousedown: o[0] ||= bc((e) => r.value = !0, ["left"]),
				onFocus: o[1] ||= (e) => {
					F(r) || F(n).onEnter(e);
				},
				onKeydown: [
					o[2] ||= Sc((e) => {
						(F(n).orientation.value !== "vertical" || e.key !== "ArrowLeft" && e.key !== "ArrowRight") && (F(n).orientation.value !== "horizontal" || e.key !== "ArrowUp" && e.key !== "ArrowDown") && (e.preventDefault(), F(n).focusable.value && F(n).onKeydownNavigation(e));
					}, [
						"down",
						"up",
						"left",
						"right",
						"home",
						"end"
					]),
					Sc(F(n).onKeydownEnter, ["enter"]),
					F(n).onKeydownTypeAhead
				]
			}, {
				default: I(() => [V(a.$slots, "default")]),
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
Od(), fp(), Z(), rd();
var bh = /* @__PURE__ */ z({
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
		let n = e, r = ed(n, "modelValue", t, {
			defaultValue: "",
			passive: n.modelValue === void 0
		}), i = mh(), { primitiveElement: a, currentElement: o } = pp(), s = X(() => n.disabled || i.disabled.value || !1), c = /* @__PURE__ */ P();
		$n(() => c.value = i.highlightedElement.value?.id), La(() => {
			i.focusable.value = !1, setTimeout(() => {
				n.autoFocus && o.value?.focus();
			}, 1);
		}), Va(() => {
			i.focusable.value = !0;
		});
		let { isComposing: l, shouldDeferInput: u, handleCompositionStart: d, handleCompositionUpdate: f, handleCompositionEnd: p } = Td((e) => {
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
		return (t, n) => (H(), W(F(dp), {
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
			onKeydown: [Sc(g, [
				"down",
				"up",
				"home",
				"end"
			]), Sc(_, ["enter"])],
			onInput: h,
			onCompositionstart: m,
			onCompositionupdate: F(f),
			onCompositionend: F(p)
		}, {
			default: I(() => [V(t.$slots, "default", { modelValue: F(r) })]),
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
cu(), _u(), Rd(), rf(), vf(), fp(), Z();
var xh = "listbox.select", [Sh, Ch] = /*#__PURE__*/ ou("ListboxItem"), wh = /* @__PURE__ */ z({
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
		let n = e, r = t, i = _f(void 0, "reka-listbox-item"), { CollectionItem: a } = Wm(), { forwardRef: o, currentElement: s } = Ld(), c = mh();
		ef(c, n, s);
		let l = X(c.highlight ? Xm(c.highlight, () => s.value) : () => s.value != null && s.value === c.highlightedElement.value), u = c.selection, d = u?.createHold();
		d && Pe(() => d.release());
		let f = X(() => u ? u.isSelected(n.value, d) : th(c.modelValue.value, n.value, c.by)), p = X(() => c.disabled.value || n.disabled);
		Ba(() => {
			!c.isVirtual.value && c.highlightedElement.value === s.value && (c.highlightedElement.value = null);
		});
		async function m(e) {
			r("select", e), e?.defaultPrevented || !p.value && e && c.onSelection(s.value, () => c.onValueChange(n.value));
		}
		function h(e) {
			gu(xh, m, {
				originalEvent: e,
				value: n.value
			});
		}
		return Ch({ isSelected: f }), (t, n) => (H(), W(F(a), { value: e.value }, {
			default: I(() => [ea([
				l.value,
				f.value,
				p.value,
				F(c).focusable.value,
				...Object.entries(t.$attrs).flat()
			], () => Y(F(dp), Bi({ id: F(i) }, t.$attrs, {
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
				onKeydown: Sc(bc(h, ["prevent"]), ["space"]),
				onPointermove: n[0] ||= () => {
					F(c).highlightedElement.value !== F(s) && F(c).highlightOnHover.value && F(c).changeHighlight(F(s), !1, !1);
				}
			}), {
				default: I(() => [V(t.$slots, "default", { selected: f.value })]),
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
function Th(e) {
	let t = kh.get(e);
	return t || (t = /*#__PURE__*/ ou(`PopperRoot (${e})`), kh.set(e, t)), t;
}
function Eh(e) {
	return (e ? Th(e) : Oh)[0]();
}
function Dh(e, t) {
	Oh[1](e), t && Th(t)[1](e);
}
var Oh, kh, Ah = t((() => {
	cu(), Oh = /*#__PURE__*/ ou("PopperRoot"), kh = /* @__PURE__ */ new Map();
}));
Rd(), fp(), Ah(), Z();
var jh = /* @__PURE__ */ z({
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
		let t = e, { forwardRef: n, currentElement: r } = Ld(), i = Eh(t.scope);
		return Qn(() => {
			i.onAnchorChange(t.reference ?? r.value);
		}), (t, r) => (H(), W(F(dp), {
			ref: F(n),
			as: e.as,
			"as-child": e.asChild
		}, {
			default: I(() => [V(t.$slots, "default")]),
			_: 3
		}, 8, ["as", "as-child"]));
	}
});
Rd(), fp(), Z();
var Mh = {
	key: 0,
	d: "M0 0L6 6L12 0"
}, Nh = {
	key: 1,
	d: "M0 0L4.58579 4.58579C5.36683 5.36683 6.63316 5.36684 7.41421 4.58579L12 0"
}, Ph = /* @__PURE__ */ z({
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
		return Ld(), (n, r) => (H(), W(F(dp), Bi(t, {
			width: e.width,
			height: e.height,
			viewBox: e.asChild ? void 0 : "0 0 12 6",
			preserveAspectRatio: e.asChild ? void 0 : "none"
		}), {
			default: I(() => [V(n.$slots, "default", {}, () => [e.rounded ? (H(), U("path", Nh)) : (H(), U("path", Mh))])]),
			_: 3
		}, 16, [
			"width",
			"height",
			"viewBox",
			"preserveAspectRatio"
		]));
	}
}), Fh, Ih, Lh = t((() => {
	cu(), [Fh, Ih] = /*#__PURE__*/ ou("PopperContent");
}));
Rd(), Lh(), Z();
var Rh = {
	top: "bottom",
	right: "left",
	bottom: "top",
	left: "right"
}, zh = /* @__PURE__ */ z({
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
		let { forwardRef: t } = Ld(), n = Fh(), r = X(() => Rh[n.placedSide.value]);
		return (a, o) => (H(), U("span", {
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
		}, [Y(Ph, Bi(a.$attrs, {
			ref: F(t),
			style: { display: "block" },
			as: e.as,
			"as-child": e.asChild,
			rounded: e.rounded,
			width: e.width,
			height: e.height
		}), {
			default: I(() => [V(a.$slots, "default")]),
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
function Bh(e) {
	return e !== null;
}
function Vh(e) {
	return {
		name: "transformOrigin",
		options: e,
		fn(t) {
			let { placement: n, rects: r, middlewareData: i } = t, a = i.arrow?.centerOffset !== 0, o = a ? 0 : e.arrowWidth, s = a ? 0 : e.arrowHeight, [c, l] = Hh(n), u = {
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
function Hh(e) {
	let [t, n = "center"] = e.split("-");
	return [t, n];
}
var Uh = t((() => {}));
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
function Wh(e, t, n) {
	return lg(e, cg(t, n));
}
function Gh(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Kh(e) {
	return e.split("-")[0];
}
function qh(e) {
	return e.split("-")[1];
}
function Jh(e) {
	return e === "x" ? "y" : "x";
}
function Yh(e) {
	return e === "y" ? "height" : "width";
}
function Xh(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function Zh(e) {
	return Jh(Xh(e));
}
function Qh(e, t, n) {
	n === void 0 && (n = !1);
	let r = qh(e), i = Zh(e), a = Yh(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = rg(o)), [o, rg(o)];
}
function $h(e) {
	let t = rg(e);
	return [
		eg(e),
		t,
		eg(t)
	];
}
function eg(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
function tg(e, t, n) {
	return Xh(e) === "y" ? t === !!n ? ["right", "left"] : ["left", "right"] : t ? ["top", "bottom"] : ["bottom", "top"];
}
function ng(e, t, n, r) {
	let i = qh(e), a = tg(e, n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(eg)))), a;
}
function rg(e) {
	let t = Kh(e);
	return pg[t] + e.slice(t.length);
}
function ig(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function ag(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : ig(e);
}
function og(e) {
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
var sg, cg, lg, ug, dg, fg, pg, mg = t((() => {
	sg = [
		"top",
		"right",
		"bottom",
		"left"
	], cg = Math.min, lg = Math.max, ug = Math.round, dg = Math.floor, fg = (e) => ({
		x: e,
		y: e
	}), pg = {
		left: "right",
		right: "left",
		bottom: "top",
		top: "bottom"
	};
}));
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function hg(e, t, n) {
	let { reference: r, floating: i } = e, a = Xh(t), o = Zh(t), s = Yh(a), c = Yh(o), l = Kh(t), u = qh(t), d = r[c] / 2 - i[c] / 2;
	return {
		[a]: l === "top" || l === "left" ? r[a] - i[s] : r[a] + r[s],
		[o]: r[o] + r[c] / 2 - i[c] / 2 + (u ? d * (u === "end" ? 1 : -1) * (n && a === "y" ? -1 : 1) : 0)
	};
}
async function gg(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = Gh(t, e), p = ag(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = og(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = og(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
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
function _g(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function vg(e) {
	return sg.some((t) => e[t] >= 0);
}
async function yg(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = Kh(n), s = qh(n), c = Xh(n) === "y", l = Tg.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = Gh(t, e), f, p = 0, m;
	return typeof d == "number" ? f = d : (f = d.mainAxis || 0, p = d.crossAxis || 0, m = d.alignmentAxis), s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var bg, xg, Sg, Cg, wg, Tg, Eg, Dg, Og, kg, Ag = t((() => {
	mg(), bg = 50, xg = async (e, t, n) => {
		let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
			...o,
			detectOverflow: gg
		}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}), { x: u, y: d } = hg(l, r, c), f = r, p = 0, m = {};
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
			}, x && p < bg && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
				reference: e,
				floating: t,
				strategy: i
			}) : x.rects), {x: u, y: d} = hg(l, f, c)), n = -1);
		}
		return {
			x: u,
			y: d,
			placement: f,
			strategy: i,
			middlewareData: m
		};
	}, Sg = (e) => ({
		name: "arrow",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a, middlewareData: o } = t, { element: s, padding: c = 0 } = Gh(e, t) || {};
			if (s == null) return {};
			let l = ag(c), u = Zh(n), d = Yh(u), f = await i.getDimensions(s), p = u === "y", m = p ? "top" : "left", h = p ? "bottom" : "right", g = p ? "clientHeight" : "clientWidth", _ = r.reference[d] + r.reference[u] - t[u] - r.floating[d], v = t[u] - r.reference[u], y = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(s)), b = y ? y[g] : 0;
			b && await (i.isElement == null ? void 0 : i.isElement(y)) || (b = a.floating[g] || r.floating[d]);
			let x = _ / 2 - v / 2, S = b / 2 - f[d] / 2 - 1, C = cg(l[m], S), w = cg(l[h], S), T = b - f[d] - w, E = b / 2 - f[d] / 2 + x, D = Wh(C, E, T), ee = !o.arrow && qh(n) != null && E !== D && r.reference[d] / 2 - (E < C ? C : w) - f[d] / 2 < 0, O = ee ? E < C ? E - C : E - T : 0;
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
	}), Cg = function(e) {
		return e === void 0 && (e = {}), {
			name: "flip",
			options: e,
			async fn(t) {
				var n;
				let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = Gh(e, t);
				if ((n = i.arrow) != null && n.alignmentOffset) return {};
				let g = Kh(r), _ = Xh(o), v = Kh(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [rg(o)] : $h(o)), x = p !== "none";
				!d && x && b.push(...ng(o, m, p, y));
				let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
				if (l && w.push(C[g]), u) {
					let e = Qh(r, a, y);
					w.push(C[e[0]], C[e[1]]);
				}
				if (T = [...T, {
					placement: r,
					overflows: w
				}], !w.every((e) => e <= 0)) {
					let e = (i.flip?.index || 0) + 1, t = S[e];
					if (t && (u !== "alignment" || _ === Xh(t) || T.every((e) => Xh(e.placement) !== _ || e.overflows[0] > 0))) return {
						data: {
							index: e,
							overflows: T
						},
						reset: { placement: t }
					};
					let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
					if (n || (f === "bestFit" ? n = T.filter((e) => {
						let t = Xh(e.placement);
						return !x || t === _ || t === "y";
					}).map((e) => [e.placement, e.overflows.reduce((e, t) => e + (t > 0 ? t : 0), 0)]).sort((e, t) => e[1] - t[1])[0]?.[0] : f === "initialPlacement" && (n = o)), r !== n) return { reset: { placement: n } };
				}
				return {};
			}
		};
	}, wg = function(e) {
		return e === void 0 && (e = {}), {
			name: "hide",
			options: e,
			async fn(t) {
				let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = Gh(e, t), o = i === "escaped", s = _g(await r.detectOverflow(t, {
					...a,
					...o ? { altBoundary: !0 } : { elementContext: "reference" }
				}), o ? n.floating : n.reference);
				return { data: {
					[i + "Offsets"]: s,
					[i]: vg(s)
				} };
			}
		};
	}, Tg = /*#__PURE__*/ new Set(["left", "top"]), Eg = function(e) {
		return e === void 0 && (e = 0), {
			name: "offset",
			options: e,
			async fn(t) {
				var n;
				let { x: r, y: i, placement: a, middlewareData: o } = t, s = await yg(t, e);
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
	}, Dg = function(e) {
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
				} }, ...l } = Gh(e, t), u = await a.detectOverflow(t, l), d = Xh(i), f = Jh(d), p = t[f], m = t[d], h = (e, t) => Wh(t + u[e === "y" ? "top" : "left"], t, t - u[e === "y" ? "bottom" : "right"]);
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
	}, Og = function(e) {
		return e === void 0 && (e = {}), {
			options: e,
			fn(t) {
				let { placement: n, rects: r, middlewareData: i } = t, { offset: a = 0, mainAxis: o = !0, crossAxis: s = !0 } = Gh(e, t), c = Xh(n), l = Jh(c), u = t[l], d = t[c], f = Gh(a, t), { mainAxis: p = 0, crossAxis: m = 0 } = typeof f == "number" ? { mainAxis: f } : f;
				if (o) {
					let e = l === "y" ? "height" : "width", t = r.reference[l] - r.floating[e] + p, n = r.reference[l] + r.reference[e] - p;
					u < t ? u = t : u > n && (u = n);
				}
				if (s) {
					let e = l === "y" ? "width" : "height", t = Tg.has(Kh(n)), a = i.offset?.[c] || 0, o = r.reference[c] - r.floating[e] + (t ? a : m), s = r.reference[c] + r.reference[e] + (t ? -m : a);
					d < o ? d = o : d > s && (d = s);
				}
				return {
					[l]: u,
					[c]: d
				};
			}
		};
	}, kg = function(e) {
		return e === void 0 && (e = {}), {
			name: "size",
			options: e,
			async fn(t) {
				let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = Gh(e, t), c = await i.detectOverflow(t, s), l = Kh(n), u = qh(n), d = Xh(n) === "y", { width: f, height: p } = r.floating, m, h;
				d ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
				let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = cg(p - c[m], g), y = cg(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
				b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * lg(c.left, c.right) : S = p - 2 * lg(c.top, c.bottom)), await o({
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
function jg() {
	return typeof window < "u";
}
function Mg(e) {
	return Fg(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function Ng(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Pg(e) {
	return ((Fg(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function Fg(e) {
	return jg() ? e instanceof Node || e instanceof Ng(e).Node : !1;
}
function Ig(e) {
	return jg() ? e instanceof Element || e instanceof Ng(e).Element : !1;
}
function Lg(e) {
	return jg() ? e instanceof HTMLElement || e instanceof Ng(e).HTMLElement : !1;
}
function Rg(e) {
	return !jg() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof Ng(e).ShadowRoot;
}
function zg(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = Kg(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function Bg(e) {
	return /^(table|td|th)$/.test(Mg(e));
}
function Vg(e) {
	if (typeof e.matches != "function") return !1;
	for (let t = 0; t < Qg.length;) try {
		if (e.matches(Qg[t])) return !0;
		t++;
	} catch {
		Qg.splice(t, 1);
	}
	return !1;
}
function Hg(e) {
	let t = Ig(e) ? Kg(e) : e;
	return t_(t.transform) || t_(t.translate) || t_(t.scale) || t_(t.rotate) || t_(t.perspective) || !Wg() && (t_(t.backdropFilter) || t_(t.filter)) || $g.test(t.willChange || "") || e_.test(t.contain || "");
}
function Ug(e) {
	let t = Jg(e);
	for (; Lg(t) && !Gg(t);) {
		if (Hg(t)) return t;
		if (Vg(t)) return null;
		t = Jg(t);
	}
	return null;
}
function Wg() {
	return n_ ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), n_;
}
function Gg(e) {
	return /^(html|body|#document)$/.test(Mg(e));
}
function Kg(e) {
	return Ng(e).getComputedStyle(e);
}
function qg(e) {
	return Ig(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function Jg(e) {
	if (Mg(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || Rg(e) && e.host || Pg(e);
	return Rg(t) ? t.host : t;
}
function Yg(e) {
	let t = Jg(e);
	return Gg(t) ? (e.ownerDocument || e).body || Pg(e) : Lg(t) && zg(t) ? t : Yg(t);
}
function Xg(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = Yg(e), i = r === e.ownerDocument?.body || r === Pg(e), a = Ng(r);
	if (i) {
		let e = Zg(a);
		return t.concat(a, a.visualViewport || [], r && zg(r) ? r : [], e && n ? Xg(e) : []);
	}
	return t.concat(r, Xg(r, [], n));
}
function Zg(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
var Qg, $g, e_, t_, n_, r_ = t((() => {
	Qg = [":popover-open", ":modal"], $g = /transform|translate|scale|rotate|perspective|filter/, e_ = /paint|layout|strict|content/, t_ = (e) => !!e && e !== "none";
}));
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function i_(e) {
	let t = Kg(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = Lg(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = ug(n) !== a || ug(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function a_(e) {
	return Ig(e) ? e : e.contextElement;
}
function o_(e) {
	let t = a_(e);
	if (!Lg(t)) return fg(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = i_(t), o = (a ? ug(n.width) : n.width) / r, s = (a ? ug(n.height) : n.height) / i;
	return {
		x: o && Number.isFinite(o) ? o : 1,
		y: s && Number.isFinite(s) ? s : 1
	};
}
function s_(e) {
	let t = Ng(e);
	return !Wg() || !t.visualViewport ? A_ : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function c_(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === Ng(e);
}
function l_(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = a_(e), o = t && (!r || Ig(r)) ? o_(r || e) : fg(1), s = c_(a, n, r) ? s_(a) : fg(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = Ng(a), t = Ig(r) ? Ng(r) : r, n = e, i = Zg(n);
		for (; i && t !== n;) {
			let e = o_(i), t = i.getBoundingClientRect(), r = Kg(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = Ng(i), i = Zg(n);
		}
	}
	return og({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function u_(e) {
	return e.currentCSSZoom || 1;
}
function d_(e, t) {
	return t === void 0 && (t = e.getBoundingClientRect()), t.left + e.scrollLeft;
}
function f_(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - d_(e, n),
		y: n.top + t.scrollTop
	};
}
function p_(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Pg(r);
	if (r === o) return n;
	let s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = fg(1), l = 0, u = 0, d = Lg(r);
	if ((d || !a) && ((Mg(r) !== "body" || zg(o)) && (s = qg(r)), d)) {
		let e = l_(r);
		c = o_(r), l = e.x + r.clientLeft * c.x, u = e.y + r.clientTop * c.y;
	}
	let f = !d && !a ? f_(o, s) : fg(0);
	return !Ig(r) && t && (c = fg(u_(t.floating))), {
		width: n.width * c.x,
		height: n.height * c.y,
		x: n.x * c.x - s.scrollLeft * (d ? c.x : 1) + l + f.x,
		y: n.y * c.y - s.scrollTop * (d ? c.y : 1) + u + f.y
	};
}
function m_(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function h_(e) {
	let t = qg(e), n = e.ownerDocument.body || e, r = lg(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = lg(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + d_(e), o = -t.scrollTop;
	return Kg(n).direction === "rtl" && (a += lg(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
function g_(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = Ng(e), a = Pg(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !Wg() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	let d = d_(a, a.getBoundingClientRect()), f = i.document.compatMode === "BackCompat" ? s - a.clientWidth : a.clientWidth - a.offsetWidth * u_(a);
	if (d <= 0 && f > 0 && f / u_(a.ownerDocument.body || a) <= j_) {
		let e = Kg(a).scrollbarGutter;
		e && e !== "auto" && (s -= f);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function __(e, t) {
	let n = l_(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = o_(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function v_(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = g_(e, n, t);
	else if (t === "document") r = h_(Pg(e));
	else if (Ig(t)) r = __(t, n);
	else {
		let n = s_(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return og(r);
}
function y_(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = Xg(e, [], !1).filter((e) => Ig(e) && !Gg(e)), i = null, a = Kg(e).position === "fixed", o = a ? Jg(e) : e;
	for (; Ig(o) && !Gg(o);) {
		let e = Kg(o), t = Hg(o), n = i ? i.position : a ? "fixed" : "";
		if (!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, Vg(o)) {
			let e = Xg(o, [], !1);
			r = r.filter((t) => !e.includes(t));
			break;
		}
		o = Jg(o);
	}
	return t.set(e, r), r;
}
function b_(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? Vg(t) ? [] : y_(t, this._c) : [].concat(n), r], o = v_(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = v_(t, a[e], i);
		s = lg(n.top, s), c = cg(n.right, c), l = cg(n.bottom, l), u = lg(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function x_(e) {
	let { width: t, height: n } = i_(e);
	return {
		width: t,
		height: n
	};
}
function S_(e, t, n, r) {
	let i = Lg(t), a = Pg(t), o = n === "fixed", s = l_(e, !0, o, t), c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = 0, u = 0;
	if ((i || !o) && ((Mg(t) !== "body" || zg(a)) && (c = qg(t)), i)) {
		let e = l_(t, !0, o, t);
		l = e.x + t.clientLeft, u = e.y + t.clientTop;
	}
	i || (l = d_(a));
	let d = !i && !o ? f_(a, c) : fg(0), f = Ig(t) ? 1 : u_(r);
	return {
		x: (s.left + c.scrollLeft - l - d.x) / f,
		y: (s.top + c.scrollTop - u - d.y) / f,
		width: s.width / f,
		height: s.height / f
	};
}
function C_(e) {
	return Kg(e).position === "static";
}
function w_(e, t) {
	if (!Lg(e) || Kg(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Pg(e) === n && (n = n.ownerDocument.body), n;
}
function T_(e, t) {
	let n = Ng(e);
	if (Vg(e)) return n;
	if (!Lg(e)) {
		let t = Jg(e);
		for (; t && !Gg(t);) {
			if (Ig(t) && !C_(t)) return t;
			t = Jg(t);
		}
		return n;
	}
	let r = w_(e, t);
	for (; r && Bg(r) && C_(r);) r = w_(r, t);
	return r && Gg(r) && C_(r) && !Hg(r) ? n : r || Ug(e) || n;
}
function E_(e) {
	return Kg(e).direction === "rtl";
}
function D_(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function O_(e, t, n) {
	let r = null, i, a = Pg(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = dg(d), h = dg(a.clientWidth - (u + f)), g = dg(a.clientHeight - (d + p)), _ = dg(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: Wh(0, c, 1) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!D_(l, e.getBoundingClientRect())) return s();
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
	let c = Ng(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function k_(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = a_(e), u = i || a ? [...l ? Xg(l) : [], ...t ? Xg(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? O_(l, n, a) : null, f = -1, p = null, m = -1, h = -1, g = !1;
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
		let t = l_(e);
		v && !D_(v, t) && n(), v = t, y || (_ = requestAnimationFrame(b));
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && (y = !0, cancelAnimationFrame(_));
	};
}
var A_, j_, M_, N_, P_, F_, I_, L_, R_, z_, B_, V_, H_ = t((() => {
	Ag(), mg(), r_(), A_ = /*#__PURE__*/ fg(0), j_ = 25, M_ = async function(e) {
		let t = this.getOffsetParent || T_, n = this.getDimensions, r = await n(e.floating);
		return {
			reference: S_(e.reference, await t(e.floating), e.strategy, e.floating),
			floating: {
				x: 0,
				y: 0,
				width: r.width,
				height: r.height
			}
		};
	}, N_ = {
		convertOffsetParentRelativeRectToViewportRelativeRect: p_,
		getDocumentElement: Pg,
		getClippingRect: b_,
		getOffsetParent: T_,
		getElementRects: M_,
		getClientRects: m_,
		getDimensions: x_,
		getScale: o_,
		isElement: Ig,
		isRTL: E_
	}, P_ = Eg, F_ = Dg, I_ = Cg, L_ = kg, R_ = wg, z_ = Sg, B_ = Og, V_ = (e, t, n) => {
		let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
			...N_,
			...i.platform,
			_c: r
		};
		return xg(e, t, {
			...i,
			platform: a
		});
	};
}));
// node_modules/@floating-ui/vue/dist/floating-ui.vue.mjs
function U_(e) {
	return typeof e == "object" && !!e && "$el" in e;
}
function W_(e) {
	if (U_(e)) {
		let t = e.$el;
		return Fg(t) && Mg(t) === "#comment" ? null : t;
	}
	return e;
}
function G_(e) {
	return {
		name: "arrow",
		options: e,
		fn(t) {
			let n = W_(Dt(e.element));
			return n == null ? {} : z_({
				element: n,
				padding: e.padding
			}).fn(t);
		}
	};
}
function K_(e) {
	return typeof window > "u" ? 1 : (e.ownerDocument.defaultView || window).devicePixelRatio || 1;
}
function q_(e, t) {
	let n = K_(e);
	return Math.round(t * n) / n;
}
function J_(e, t, n) {
	n === void 0 && (n = {});
	let r = n.whileElementsMounted, i = X(() => Dt(n.open) ?? !0), a = X(() => Dt(n.middleware)), o = X(() => Dt(n.placement) ?? "bottom"), s = X(() => Dt(n.strategy) ?? "absolute"), c = X(() => Dt(n.transform) ?? !0), l = X(() => W_(e.value)), u = X(() => W_(t.value)), d = /* @__PURE__ */ P(0), f = /* @__PURE__ */ P(0), p = /* @__PURE__ */ P(s.value), m = /* @__PURE__ */ P(o.value), h = /* @__PURE__ */ wt({}), g = /* @__PURE__ */ P(!1), _ = X(() => {
		let e = {
			position: p.value,
			left: "0",
			top: "0"
		};
		if (!u.value) return e;
		let t = q_(u.value, d.value), n = q_(u.value, f.value);
		return c.value ? {
			...e,
			transform: "translate(" + t + "px, " + n + "px)",
			...K_(u.value) >= 1.5 && { willChange: "transform" }
		} : {
			position: p.value,
			left: t + "px",
			top: n + "px"
		};
	}), v;
	function y() {
		if (l.value == null || u.value == null) return;
		let e = i.value;
		V_(l.value, u.value, {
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
var Y_ = t((() => {
	H_(), r_(), Z();
})), X_, Z_, Q_, $_ = t((() => {
	Ad(), Rd(), Pf(), fp(), Ah(), Lh(), Uh(), Z(), Y_(), X_ = ["dir"], Z_ = {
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
	}, Q_ = /* @__PURE__ */ z({
		inheritAttrs: !1,
		__name: "PopperContent",
		props: /* @__PURE__ */ Rr({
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
			...Z_
		}),
		emits: ["placed"],
		setup(e, { emit: t }) {
			let n = e, r = t, a = Eh(n.scope), { forwardRef: o, currentElement: s } = Ld(), c = kd(X(() => n.dir)), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(), { width: d, height: f } = Nf(u), p = X(() => n.side + (n.align === "center" ? "" : `-${n.align}`)), m = X(() => typeof n.collisionPadding == "number" ? n.collisionPadding : {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0,
				...n.collisionPadding
			}), h = X(() => Array.isArray(n.collisionBoundary) ? n.collisionBoundary : [n.collisionBoundary]), g = X(() => ({
				padding: m.value,
				boundary: h.value.filter(Bh),
				altBoundary: h.value.length > 0
			})), _ = X(() => ({
				mainAxis: n.sideFlip,
				crossAxis: n.alignFlip,
				fallbackAxisSideDirection: n.sideFlip ? n.fallbackAxisSideDirection : "none"
			})), v = X(() => [
				P_({
					mainAxis: n.sideOffset + f.value,
					alignmentAxis: n.alignOffset
				}),
				n.prioritizePosition && n.avoidCollisions && I_({
					...g.value,
					..._.value
				}),
				n.avoidCollisions && F_({
					mainAxis: !0,
					crossAxis: !!n.prioritizePosition,
					limiter: n.sticky === "partial" ? B_() : void 0,
					...g.value
				}),
				!n.prioritizePosition && n.avoidCollisions && I_({
					...g.value,
					..._.value
				}),
				L_({
					...g.value,
					apply: ({ elements: e, rects: t, availableWidth: n, availableHeight: r }) => {
						let { width: i, height: a } = t.reference, o = e.floating.style;
						o.setProperty("--reka-popper-available-width", `${n}px`), o.setProperty("--reka-popper-available-height", `${r}px`), o.setProperty("--reka-popper-anchor-width", `${i}px`), o.setProperty("--reka-popper-anchor-height", `${a}px`);
					}
				}),
				u.value && G_({
					element: u.value,
					padding: n.arrowPadding
				}),
				Vh({
					arrowWidth: d.value,
					arrowHeight: f.value,
					dir: c.value
				}),
				n.hideWhenDetached && R_({
					strategy: "referenceHidden",
					...g.value
				})
			]), y = /* @__PURE__ */ P(!1);
			Tr(() => y.value = !0), wr(() => y.value = !1);
			let { floatingStyles: b, placement: x, isPositioned: S, middlewareData: C, update: w } = J_(X(() => n.present && !y.value ? n.reference ?? a.anchor.value : void 0), l, {
				strategy: n.positionStrategy,
				placement: p,
				whileElementsMounted: (...e) => k_(...e, {
					layoutShift: !n.disableUpdateOnLayoutShift,
					animationFrame: n.updatePositionStrategy === "always"
				}),
				middleware: v
			}), T = X(() => Hh(x.value)[0]), E = X(() => Hh(x.value)[1]);
			Qn(() => {
				S.value && r("placed");
			});
			let D = X(() => {
				let e = C.value.arrow?.centerOffset !== 0;
				return n.hideShiftedArrow && e;
			});
			Zn(() => {
				s.value && l.value && (l.value.style.zIndex = window.getComputedStyle(s.value).zIndex);
			});
			let ee = X(() => b.value.position), O = X(() => b.value.left), k = X(() => b.value.top), A = X(() => S.value ? b.value.transform : "translate(0, -200%)"), j = X(() => b.value.willChange), M = X(() => [C.value.transformOrigin?.x, C.value.transformOrigin?.y].join(" ")), te = X(() => !!C.value.hide?.referenceHidden), ne = X(() => C.value.arrow?.x ?? 0), re = X(() => C.value.arrow?.y ?? 0);
			return Ih({
				placedSide: T,
				onArrowChange: (e) => u.value = e,
				arrowX: ne,
				arrowY: re,
				shouldHideArrow: D
			}), (e, t) => (H(), U("div", {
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
			}, [n.memoDependencies ? ea([
				n.asChild,
				n.as,
				T.value,
				E.value,
				F(c),
				F(S),
				...Object.values(e.$attrs),
				...n.memoDependencies
			], () => (H(), W(F(dp), Bi({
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
				default: I(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			])), t, 0) : (H(), W(F(dp), Bi({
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
				default: I(() => [V(e.$slots, "default")]),
				_: 3
			}, 16, [
				"as-child",
				"as",
				"data-side",
				"data-align",
				"dir",
				"style"
			]))], 12, X_));
		}
	});
})), ev, tv = t((() => {
	Ah(), Z(), ev = /* @__PURE__ */ z({
		inheritAttrs: !1,
		__name: "PopperRoot",
		props: { scope: {
			type: String,
			required: !1
		} },
		setup(e) {
			let t = e, n = /* @__PURE__ */ P();
			return Dh({
				anchor: n,
				onAnchorChange: (e) => n.value = e
			}, t.scope), (e, t) => V(e.$slots, "default");
		}
	});
}));
cu(), Ad(), fp(), Z(), rd();
var [nv, rv] = /*#__PURE__*/ ou("RovingFocusGroup"), iv = Symbol("RovingFocusGroupNoActiveItem");
function av(e) {
	Yn(iv, e);
}
var ov = /* @__PURE__ */ z({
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
		let r = e, i = n, { loop: a, orientation: o, dir: s } = /* @__PURE__ */ At(r), c = kd(s), l = ed(r, "currentTabStopId", i, {
			defaultValue: r.defaultCurrentTabStopId,
			passive: r.currentTabStopId === void 0
		}), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(0), { getItems: p, CollectionSlot: m } = Wm({ isProvider: !0 });
		function h(e) {
			let t = !d.value;
			if (e.currentTarget && e.target === e.currentTarget && t && !u.value) {
				let t = new CustomEvent(sh, ch);
				if (e.currentTarget.dispatchEvent(t), i("entryFocus", t), !t.defaultPrevented) {
					let e = p().map((e) => e.ref).filter((e) => e.dataset.disabled !== "");
					fh([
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
		let _ = Xn(iv, void 0);
		Yn(iv, void 0);
		let v;
		return rv({
			loop: a,
			dir: c,
			orientation: o,
			currentTabStopId: l,
			tabStop: qm(() => l.value),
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
		}), (t, n) => (H(), W(F(m), null, {
			default: I(() => [Y(F(dp), {
				tabindex: u.value || f.value === 0 ? -1 : 0,
				"data-orientation": F(o),
				as: e.as,
				"as-child": e.asChild,
				dir: F(c),
				style: { outline: "none" },
				onMousedown: n[0] ||= (e) => d.value = !0,
				onMouseup: g,
				onFocus: h,
				onBlur: n[1] ||= (e) => u.value = !1
			}, {
				default: I(() => [V(t.$slots, "default")]),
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
vf(), Z();
function sv(e) {
	let t = nv(), n = _f(), r = () => e.tabStopId?.() || n, i = () => e.focusable?.() ?? !0, a = /* @__PURE__ */ wt(!1), o = i() && t.claimPreMountTabStop(r(), !!e.active?.()), s = new Ym(t.tabStop);
	Pe(() => s.release());
	let c = () => s.read(r()) || o && !t.tabStop.active && !a.value, l = !1, u = (e) => {
		e !== l && (l = e, e ? t.onFocusableItemAdd() : t.onFocusableItemRemove());
	};
	La(() => {
		a.value = !0, u(i());
	}), R(i, (e) => {
		a.value && u(e);
	}), Va(() => u(!1));
	function d(n) {
		if (n.defaultPrevented) return;
		if (n.key === "Tab" && n.shiftKey) {
			t.onItemShiftTab();
			return;
		}
		if (n.target !== n.currentTarget) return;
		let r = dh(n, t.orientation.value, t.dir.value);
		if (r !== void 0) {
			if (n.metaKey || n.ctrlKey || n.altKey || !e.allowShiftKey?.() && n.shiftKey) return;
			n.preventDefault();
			let i = t.getItems().map((e) => e.ref);
			if (r === "last") i.reverse();
			else if (r === "prev" || r === "next") {
				r === "prev" && i.reverse();
				let e = i.indexOf(n.currentTarget);
				i = t.loop.value ? ph(i, e + 1) : i.slice(e + 1);
			}
			Rn(() => fh(i));
		}
	}
	let f, p = (e) => {
		e !== f && (f?.removeEventListener("keydown", d), f = e, e?.addEventListener("keydown", d));
	};
	Ba(() => p(void 0));
	let m = () => p(e.element.value ?? void 0);
	La(m), za(m), Um(e.element, () => e.value?.());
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
		[jm]: "",
		tabindex: c() ? 0 : -1,
		"data-orientation": t.orientation.value,
		"data-active": e.active?.() ? "" : void 0,
		"data-disabled": i() ? void 0 : "",
		onMousedown: h,
		onFocus: g,
		onFocusin: _
	}) };
}
Rd(), fp(), Z();
var cv = /* @__PURE__ */ z({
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
		let t = e, n = Fr(), { forwardRef: r, currentElement: i } = Ld(), a = sv({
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
			return Bi(e, a.attrs());
		}
		return (t, n) => (H(), W(F(dp), Bi(o(), {
			ref: F(r),
			as: e.as,
			"as-child": e.asChild
		}), {
			default: I(() => [V(t.$slots, "default")]),
			_: 3
		}, 16, ["as", "as-child"]));
	}
});
cu(), Ad(), Rd(), rf(), vf(), fp(), Z(), rd();
var [lv, uv] = /*#__PURE__*/ ou("TabsRoot"), dv = /* @__PURE__ */ z({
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
		let n = e, r = t, { orientation: i, unmountOnHide: a, dir: o } = /* @__PURE__ */ At(n), c = kd(o);
		Ld();
		let l = ed(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		}), u = /* @__PURE__ */ P(), d = /* @__PURE__ */ wt(/* @__PURE__ */ new Set()), f = /* @__PURE__ */ P(/* @__PURE__ */ new Map()), p = /* @__PURE__ */ P(/* @__PURE__ */ new Map());
		$d("tabs", uv({
			modelValue: l,
			selection: qm(() => l.value),
			changeModelValue: (e) => {
				l.value = e;
			},
			orientation: i,
			dir: c,
			unmountOnHide: a,
			activationMode: n.activationMode,
			baseId: _f(void 0, "reka-tabs"),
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
		let m = mp({ modelValue: () => l.value });
		return (t, n) => (H(), W(F(dp), {
			dir: F(c),
			"data-orientation": F(i),
			"as-child": e.asChild,
			as: e.as
		}, {
			default: I(() => [V(t.$slots, "default", s(Pi(F(m)())))]),
			_: 3
		}, 8, [
			"dir",
			"data-orientation",
			"as-child",
			"as"
		]));
	}
});
Gf(), Z();
function fv(e, t) {
	return `${e}-trigger-${t}`;
}
function pv(e, t) {
	return `${e}-content-${t}`;
}
function mv(e, t, n, r) {
	let i = X(() => e.value.get(t.value) ?? r()), a;
	return zf({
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
	}, { flush: "sync" }), Ba(() => {
		a !== void 0 && e.value.delete(a);
	}), i;
}
function hv(e, t) {
	let n = Xm(e.selection, t);
	return () => {
		let r = t(), i = n();
		return r == null ? r === e.modelValue.value : r === r && i;
	};
}
Rd(), fp(), Z();
var gv = /* @__PURE__ */ z({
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
		let t = e, { forwardRef: n, currentElement: r } = Ld(), a = lv(), o = X(() => a.triggerIds.value.get(t.value) ?? fv(a.baseId, t.value)), s = mv(a.renderedContentIds, t, r, () => pv(a.baseId, t.value)), c = hv(a, () => t.value), l = /* @__PURE__ */ P(c());
		return La(() => {
			a.registerContent(t.value), requestAnimationFrame(() => {
				l.value = !1;
			});
		}), R(() => t.value, (e, t) => {
			a.unregisterContent(t), a.registerContent(e);
		}), Ba(() => {
			a.unregisterContent(t.value);
		}), (t, r) => (H(), W(F($f), {
			present: e.forceMount || F(c)(),
			"force-mount": ""
		}, {
			default: I(({ present: r }) => [Y(F(dp), {
				id: F(s),
				ref: F(n),
				"as-child": e.asChild,
				as: e.as,
				role: "tabpanel",
				"data-state": F(c)() ? "active" : "inactive",
				"data-orientation": F(a).orientation.value,
				"aria-labelledby": o.value,
				hidden: !r,
				tabindex: "0",
				style: i({ animationDuration: l.value ? "0s" : void 0 })
			}, {
				default: I(() => [!F(a).unmountOnHide.value || r ? V(t.$slots, "default", {}, void 0, void 0, 0) : q("v-if", !0)]),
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
Rd(), fp(), Z(), rd();
var _v = /* @__PURE__ */ z({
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
		let n = e, r = lv();
		t({ updateIndicatorStyle: s }), Ld();
		let i = Ku(), a = /* @__PURE__ */ P({
			size: null,
			thickness: null,
			position: null
		}), o = /* @__PURE__ */ P([]);
		R(() => [r.modelValue.value, r?.dir.value], () => {
			s();
		}, {
			immediate: !0,
			flush: "post"
		}), Qn(() => {
			o.value = Array.from(r.tabsList.value?.querySelectorAll("[role=\"tab\"]") || []);
		}), Qu(X(() => [r.tabsList.value, ...o.value]), s);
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
		return (e, t) => F(i) && typeof a.value.size == "number" ? (H(), W(F(dp), Bi({ key: 0 }, n, { style: {
			"--reka-tabs-indicator-size": `${a.value.size}px`,
			"--reka-tabs-indicator-thickness": `${a.value.thickness}px`,
			"--reka-tabs-indicator-position": `${a.value.position}px`
		} }), {
			default: I(() => [V(e.$slots, "default")]),
			_: 3
		}, 16, ["style"])) : q("v-if", !0);
	}
});
Rd(), fp(), Z();
var vv = /* @__PURE__ */ z({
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
		let { loop: t } = /* @__PURE__ */ At(e), { forwardRef: n, currentElement: r } = Ld(), i = lv();
		return i.tabsList = r, av(() => i.modelValue.value === void 0), (r, a) => (H(), W(F(ov), {
			"as-child": "",
			orientation: F(i).orientation.value,
			dir: F(i).dir.value,
			loop: F(t)
		}, {
			default: I(() => [Y(F(dp), {
				ref: F(n),
				role: "tablist",
				"as-child": e.asChild,
				as: e.as,
				"aria-orientation": F(i).orientation.value
			}, {
				default: I(() => [V(r.$slots, "default")]),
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
pu(), Rd(), rf(), fp(), Z();
var yv = /* @__PURE__ */ z({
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
		let t = e, { forwardRef: n, currentElement: r } = Ld(), i = lv();
		ef(i, t, r);
		let a = mv(i.triggerIds, t, r, () => fv(i.baseId, t.value)), o = X(() => i.contentIds.value.has(t.value) ? i.renderedContentIds.value.get(t.value) ?? pv(i.baseId, t.value) : void 0), s = hv(i, () => t.value), c = sv({
			element: r,
			focusable: () => !t.disabled,
			active: s
		});
		return (r, l) => (H(), W(F(dp), Bi(Bi(r.$attrs, F(c).attrs()), {
			id: F(a),
			ref: F(n),
			role: "tab",
			type: e.as === "button" ? "button" : void 0,
			as: e.as,
			"as-child": e.asChild,
			"aria-selected": F(s)() ? "true" : "false",
			"aria-controls": o.value,
			"data-state": F(s)() ? "active" : "inactive",
			disabled: F(uu)(e.disabled, t.as, t.asChild),
			"data-disabled": e.disabled ? "" : void 0,
			"data-orientation": F(i).orientation.value,
			onMousedown: l[0] ||= (t) => {
				t.defaultPrevented || (!e.disabled && t.button === 0 && t.ctrlKey === !1 ? F(i).changeModelValue(e.value) : t.preventDefault());
			},
			onKeydown: l[1] ||= Sc((t) => {
				t.defaultPrevented || F(i).changeModelValue(e.value);
			}, ["enter", "space"]),
			onFocus: l[2] ||= () => {
				let t = F(i).activationMode !== "manual";
				!F(s)() && !e.disabled && t && F(i).changeModelValue(e.value);
			}
		}), {
			default: I(() => [V(r.$slots, "default")]),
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
cu(), Ad(), Pd(), Rd(), rf(), fp(), Z();
var [bv, xv] = /*#__PURE__*/ ou("ToggleGroupRoot"), Sv = /* @__PURE__ */ z({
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
		let n = e, r = t, { loop: i, rovingFocus: a, disabled: o, dir: s } = /* @__PURE__ */ At(n), c = kd(s), { forwardRef: l, currentElement: u } = Ld(), { modelValue: d, changeModelValue: f, isSingle: p } = vp(n, r), m = Nd(u);
		return $d("toggle-group", xv({
			isSingle: p,
			modelValue: d,
			changeModelValue: f,
			dir: c,
			orientation: n.orientation,
			loop: i,
			rovingFocus: a,
			disabled: o
		}), n, u), av(() => a.value && (d.value == null || Array.isArray(d.value) && d.value.length === 0)), (t, n) => (H(), W(Ar(F(a) ? F(ov) : F(dp)), {
			"as-child": "",
			orientation: F(a) ? e.orientation : void 0,
			dir: F(c),
			loop: F(a) ? F(i) : void 0
		}, {
			default: I(() => [Y(F(dp), {
				ref: F(l),
				role: "group",
				"as-child": e.asChild,
				as: e.as
			}, {
				default: I(() => [V(t.$slots, "default", { modelValue: F(d) }), F(m) && e.name ? (H(), W(eh, {
					key: 0,
					name: e.name,
					required: e.required,
					disabled: F(o),
					value: F(d)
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
pu(), Pd(), Rd(), Wd(), rf(), fp(), Z(), rd();
var Cv = /* @__PURE__ */ z({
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
		let n = e, r = t, { forwardRef: i, currentElement: a } = Ld(), o = Ud(), s = bv(null), c = ed(n, "modelValue", r, {
			defaultValue: n.defaultValue,
			passive: n.modelValue === void 0
		});
		function l() {
			c.value = !c.value;
		}
		s || $d("toggle", c, n, a);
		let u = X(() => c.value ? "on" : "off"), d = Nd(a);
		return (t, r) => (H(), U(J, null, [Y(F(dp), Bi({
			ref: F(i),
			type: e.as === "button" ? "button" : void 0,
			"as-child": n.asChild,
			as: e.as,
			"aria-pressed": F(c),
			"data-state": u.value,
			"data-disabled": e.disabled ? "" : void 0,
			disabled: F(uu)(e.disabled, n.as, n.asChild)
		}, {
			...F(o),
			...t.$attrs
		}, { onClick: l }), {
			default: I(() => [V(t.$slots, "default", {
				modelValue: F(c),
				disabled: e.disabled,
				pressed: F(c),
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
		]), F(d) && e.name && !F(s) ? (H(), W(eh, Bi({
			key: 0,
			type: "checkbox",
			name: e.name,
			value: F(c),
			checked: !!F(c),
			disabled: e.disabled,
			required: e.required
		}, F(o)), null, 16, [
			"name",
			"value",
			"checked",
			"disabled",
			"required"
		])) : q("v-if", !0)], 64));
	}
});
xu(), Rd(), Wd(), rf(), fp(), Z();
var wv = /* @__PURE__ */ z({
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
		let t = e, n = bv(), r = X(() => n.disabled?.value || t.disabled), i = X(() => bu(n.modelValue.value, t.value)), { forwardRef: a, currentElement: o } = Ld();
		ef(n, t, o);
		let c = Ud();
		return (o, l) => (H(), W(Ar(F(n).rovingFocus.value ? F(cv) : F(dp)), Bi({ "as-child": "" }, F(n).rovingFocus.value ? {
			focusable: !r.value,
			active: i.value
		} : {}), {
			default: I(() => [Y(F(Cv), Bi({
				...F(c),
				...t
			}, {
				ref: F(a),
				disabled: r.value,
				"model-value": i.value,
				"onUpdate:modelValue": l[0] ||= (t) => F(n).changeModelValue(e.value)
			}), {
				default: I((e) => [V(o.$slots, "default", s(Pi(e)))]),
				_: 3
			}, 16, ["disabled", "model-value"])]),
			_: 3
		}, 16));
	}
});
Rd(), Z();
var Tv = /* @__PURE__ */ z({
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
		return Ld(), (e, n) => (H(), W(F(zh), s(Pi(t)), {
			default: I(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
}), Ev, Dv, Ov, kv = t((() => {
	cu(), Rd(), Z(), Uu(), [Ev, Dv] = /*#__PURE__*/ ou("TooltipProvider"), Ov = /* @__PURE__ */ z({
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
			Ld();
			let c = /* @__PURE__ */ P(!0), l = /* @__PURE__ */ P(!1), { start: u, stop: d } = Fu(() => {
				c.value = !0;
			}, n, { immediate: !1 });
			return Dv({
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
})), Av, jv = t((() => {
	Av = "tooltip.open";
})), Mv, Nv, Pv, Fv = t((() => {
	cu(), Rd(), Gf(), tv(), kv(), jv(), Z(), rd(), [Mv, Nv] = /*#__PURE__*/ ou("TooltipRoot"), Pv = /* @__PURE__ */ z({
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
			Ld();
			let i = Ev(), a = X(() => n.disableHoverableContent ?? i.disableHoverableContent.value), o = X(() => n.disableClosingTrigger ?? i.disableClosingTrigger.value), s = X(() => n.disabled ?? i.disabled.value), c = X(() => n.delayDuration ?? i.delayDuration.value), l = X(() => n.ignoreNonKeyboardFocus ?? i.ignoreNonKeyboardFocus.value), u = ed(n, "open", r, {
				defaultValue: n.defaultOpen,
				passive: n.open === void 0
			});
			R(u, (e) => {
				i.onClose && (e ? (i.onOpen(), document.dispatchEvent(new CustomEvent(Av))) : i.onClose());
			});
			let d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(), p = X(() => u.value ? d.value ? "delayed-open" : "instant-open" : "closed"), { start: m, stop: h } = Fu(() => {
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
			return Tr(h), Nv(Rf({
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
			}, ["contentId"])), (e, t) => (H(), W(F(ev), { scope: "tooltip" }, {
				default: I(() => [V(e.$slots, "default", { open: F(u) })]),
				_: 3
			}));
		}
	});
})), Iv, Lv = t((() => {
	Id(), Rd(), Gf(), rm(), Qm(), $_(), kv(), jv(), Fv(), Z(), rd(), Cd(), Iv = /* @__PURE__ */ z({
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
			let n = e, r = t, i = Mv(), a = Ev(), { forwardRef: o, currentElement: s } = Ld(), c = X(() => n.ariaLabel || s.value?.textContent), l = /* @__PURE__ */ P(), u = X(() => Fd(l.value));
			Vf(i, u), Hf(i, u);
			let d = X(() => {
				let { ariaLabel: e, ...t } = n;
				return Sd(t, a.content.value ?? {}, {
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
			return La(() => {
				Gu(window, "scroll", (e) => {
					e.target?.contains(i.trigger.value) && i.onClose();
				}, { capture: !0 }), Gu(document, Av, i.onClose);
			}), (e, t) => (H(), W(F(nm), {
				"as-child": "",
				"disable-outside-pointer-events": !1,
				onEscapeKeyDown: t[0] ||= (e) => r("escapeKeyDown", e),
				onPointerDownOutside: t[1] ||= (e) => {
					F(i).disableClosingTrigger.value && F(i).trigger.value?.contains(e.target) && e.preventDefault(), r("pointerDownOutside", e);
				},
				onFocusOutside: t[2] ||= bc(() => {}, ["prevent"]),
				onDismiss: t[3] ||= (e) => F(i).onClose()
			}, {
				default: I(() => [Y(F(Q_), Bi({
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
					default: I(() => [V(e.$slots, "default"), Y(F(Zm), {
						id: F(i).contentId,
						ref_key: "description",
						ref: l,
						role: "tooltip"
					}, {
						default: I(() => [K(N(c.value), 1)]),
						_: 1
					}, 8, ["id"])]),
					_: 3
				}, 16, ["data-state"])]),
				_: 3
			}));
		}
	});
})), Rv = /* @__PURE__ */ n({ default: () => Iv }), zv = t((() => {
	Lv();
})), Bv, Vv = t((() => {
	Rd(), Bd(), Qd(), kv(), Fv(), Lv(), Z(), rd(), Bv = /* @__PURE__ */ z({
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
			let t = zd(e), { forwardRef: n, currentElement: r } = Ld(), { trigger: i, onClose: a } = Mv(), o = Ev(), { isPointerInTransit: s, onPointerExit: c } = Gd(i, r);
			return o.isPointerInTransitRef = s, c(() => {
				a();
			}), Gu(r, "pointermove", (e) => {
				let t = r.value;
				t && e.pointerType !== "touch" && t.ownerDocument.elementsFromPoint?.(e.clientX, e.clientY).some((e) => {
					if (t.contains(e)) return !1;
					let n = e.closest("[data-grace-area-trigger]");
					return !!n && n !== i.value;
				}) && a();
			}), (e, r) => (H(), W(Iv, Bi({ ref: F(n) }, F(t)), {
				default: I(() => [V(e.$slots, "default")]),
				_: 3
			}, 16));
		}
	});
})), Hv = /* @__PURE__ */ n({ default: () => Bv }), Uv = t((() => {
	Vv();
}));
Rd(), Hd(), Fv(), Z();
var Wv = /* @__PURE__ */ Sr({
	loader: () => Promise.resolve().then(() => (zv(), Rv)).then((e) => e.default),
	suspensible: !1
}), Gv = /* @__PURE__ */ Sr({
	loader: () => Promise.resolve().then(() => (Uv(), Hv)).then((e) => e.default),
	suspensible: !1
}), Kv = /* @__PURE__ */ z({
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
		let n = e, r = t, i = Mv(), a = Vd(n, r), { forwardRef: o } = Ld();
		return (t, n) => (H(), W(F($f), { present: e.forceMount || F(i).open.value }, {
			default: I(() => [(H(), W(Ar(F(i).disableHoverableContent.value ? F(Wv) : F(Gv)), Bi({ ref: F(o) }, F(a)), {
				default: I(() => [V(t.$slots, "default")]),
				_: 3
			}, 16))]),
			_: 3
		}, 8, ["present"]));
	}
});
// node_modules/reka-ui/dist/Tooltip/TooltipPortal.js
Z();
var qv = /* @__PURE__ */ z({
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
		return (e, n) => (H(), W(F(Dm), s(Pi(t)), {
			default: I(() => [V(e.$slots, "default")]),
			_: 3
		}, 16));
	}
});
Rd(), vf(), Gf(), fp(), kv(), Fv(), Z();
var Jv = /* @__PURE__ */ z({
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
		let t = e, n = Mv(), r = Ev();
		n.contentId ||= _f(void 0, "reka-tooltip-content");
		let i = Uf(n), { forwardRef: a, currentElement: o } = Ld(), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P(!1), l = X(() => n.disabled.value ? {} : {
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
		Ba(() => {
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
		return (r, s) => (H(), W(F(jh), {
			scope: "tooltip",
			"as-child": "",
			reference: e.reference ?? F(o)
		}, {
			default: I(() => [Y(F(dp), Bi({
				ref: F(a),
				"aria-describedby": F(n).open.value ? F(i) : void 0,
				"data-state": F(n).stateAttribute.value,
				as: e.as,
				"as-child": t.asChild,
				type: r.$attrs.type ?? (!t.asChild && e.as === "button" ? "button" : void 0),
				"data-grace-area-trigger": ""
			}, Pr(l.value)), {
				default: I(() => [V(r.$slots, "default")]),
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
Z(), rd(), Bd();
var Yv = "\n[data-input-otp] {\n  --nojs-bg: white !important;\n  --nojs-fg: black !important;\n\n  background-color: var(--nojs-bg) !important;\n  color: var(--nojs-fg) !important;\n  caret-color: var(--nojs-fg) !important;\n  letter-spacing: .25em !important;\n  text-align: center !important;\n  border: 1px solid var(--nojs-fg) !important;\n  border-radius: 4px !important;\n  width: 100% !important;\n}\n@media (prefers-color-scheme: dark) {\n  [data-input-otp] {\n    --nojs-bg: black !important;\n    --nojs-fg: white !important;\n  }\n}", Xv = /* @__PURE__ */ z({
	props: { fallback: {
		type: String,
		required: !0
	} },
	setup(e) {
		return () => $i("noscript", { innerHTML: `<style>${e.fallback}</style>` });
	}
}), Zv = Symbol("vue-otp-context");
function Qv(e) {
	return [
		setTimeout(e, 0),
		setTimeout(e, 10),
		setTimeout(e, 50)
	];
}
var $v = 18, ey = 40, ty = `${ey}px`;
function ny(e) {
	let t = e.getBoundingClientRect().right, n = e;
	for (; n;) {
		if (getComputedStyle(n).overflowX !== "visible") return n.getBoundingClientRect().left + n.clientLeft + n.clientWidth - t;
		n = n.parentElement;
	}
	return document.documentElement.clientWidth - t;
}
var ry = "[data-lastpass-icon-root],com-1password-button,[data-dashlanecreated],[style$=\"2147483647 !important;\"]";
function iy({ containerRef: e, inputRef: t, pushPasswordManagerStrategy: n, isFocused: r }) {
	let i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(!1), o = /* @__PURE__ */ P(!1), s = X(() => n !== "none" && (n === "increase-width" || n === "experimental-no-flickering") && i.value && a.value), c = () => {
		let r = e.value, s = t.value;
		if (!r || !s || o.value || n === "none") return;
		let c = r, l = c.getBoundingClientRect().left + c.offsetWidth, u = c.getBoundingClientRect().top + c.offsetHeight / 2, d = l - $v, f = u;
		(document.querySelectorAll(ry).length !== 0 || document.elementFromPoint(d, f) !== r) && (a.value = ny(r) >= ey, i.value = !0, o.value = !0);
	}, l = () => {
		let t = e.value;
		t && n !== "none" && (a.value = ny(t) >= ey);
	}, u;
	return La(() => {
		l(), u = setInterval(l, 1e3);
	}), Va(() => {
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
		PWM_BADGE_SPACE_WIDTH: ty
	};
}
var ay = { style: {
	position: "absolute",
	inset: "0",
	"pointer-events": "none"
} }, oy = [
	"value",
	"data-input-otp-placeholder-shown",
	"data-input-otp-mss",
	"data-input-otp-mse",
	"aria-placeholder",
	"pattern",
	"spellcheck"
], sy = /* @__PURE__ */ z({
	name: "OTPInput",
	inheritAttrs: !1,
	__name: "OTPInput",
	props: /* @__PURE__ */ zr({
		maxlength: {},
		textAlign: { default: "left" },
		inputmode: { default: "numeric" },
		containerClass: {},
		pushPasswordManagerStrategy: { default: "increase-width" },
		noScriptCssFallback: { default: Yv },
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
	emits: /* @__PURE__ */ zr([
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
		let r = e, a = n, [s] = ti(e, "modelValue"), c = $u(s), l = X(() => r.pattern ? typeof r.pattern == "string" ? new RegExp(r.pattern) : r.pattern : null), u = /* @__PURE__ */ wt(!1), d = /* @__PURE__ */ wt(!1), f = /* @__PURE__ */ wt(null), p = /* @__PURE__ */ wt(null), m = /* @__PURE__ */ wt(null), h = /* @__PURE__ */ wt(null), g = td?.CSS?.supports?.("-webkit-touch-callout", "none"), _ = { prev: [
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
		La(() => {
			let e = m.value, t = h.value;
			if (!e || !t) return;
			s.value !== e.value && (s.value = e.value), _.prev = [
				e.selectionStart,
				e.selectionEnd,
				e.selectionDirection ?? "none"
			];
			let n = Gu(nd, "selectionchange", i, { capture: !0 });
			function i() {
				if (!e) return;
				if (nd?.activeElement !== e) {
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
			if (i(), nd?.activeElement === e && (d.value = !0), !nd?.getElementById("input-otp-style")) {
				let e = nd?.createElement("style");
				if (e.id = "input-otp-style", r.nonce && e.setAttribute("nonce", r.nonce), nd?.head.appendChild(e), e.sheet) {
					let t = "background: transparent !important; color: transparent !important; border-color: transparent !important; opacity: 0 !important; box-shadow: none !important; -webkit-box-shadow: none !important; -webkit-text-fill-color: transparent !important;";
					v(e.sheet, "[data-input-otp]::selection { background: transparent !important; color: transparent !important; }"), v(e.sheet, `[data-input-otp]:autofill { ${t} }`), v(e.sheet, `[data-input-otp]:-webkit-autofill { ${t} }`), v(e.sheet, "@supports (-webkit-touch-callout: none) { [data-input-otp] { letter-spacing: -.6em !important; font-weight: 100 !important; font-stretch: ultra-condensed; font-optical-sizing: none !important; left: -1px !important; right: 1px !important; } }"), v(e.sheet, "[data-input-otp] + * { pointer-events: all !important; }");
				}
			}
			let a = () => {
				t && t.style.setProperty("--root-height", `${t.clientHeight}px`);
			};
			a();
			let o = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
			o?.observe(t), Va(() => {
				n(), o?.disconnect();
			});
		}), R([s], (e, t, n) => {
			let r = Qv(() => {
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
		let y = iy({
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
			t.length > 0 && l.value && !l.value.test(t) ? e.preventDefault() : (typeof c.value == "string" && t.length < c.value.length && nd?.dispatchEvent(new Event("selectionchange")), s.value = t, a("input", t));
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
		let w = zd(Mu(r, "containerClass", "value", "pattern", "defaultValue", "pushPasswordManagerStrategy", "noScriptCssFallback", "nonce", "modelValue")), T = X(() => ({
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
		return Yn(Zv, D), t(Object.defineProperty({}, "$el", {
			enumerable: !0,
			configurable: !0,
			get: () => m
		})), (t, n) => (H(), U(J, null, [e.noScriptCssFallback === null ? q("v-if", !0) : (H(), W(F(Xv), {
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
		}), G("div", ay, [G("input", Bi({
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
		}), null, 16, oy)])], 6)], 64));
	}
}), cy = "^\\d+$", ly = "无法识别服务返回的数据格式，请稍后重试。", uy = "响应传输中断，请检查网络后重试。", dy = "该请求已受理，请勿重复提交。", fy = "请求失败，请检查服务及输入格式";
function py(e, t) {
	if (e >= 200 && e < 300) try {
		return {
			kind: "json",
			data: JSON.parse(t)
		};
	} catch {
		return {
			kind: "invalid-json",
			message: ly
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
function my(e) {
	let t = /* @__PURE__ */ Error(ly);
	return t.status = e, t.reconnect = !1, t;
}
function hy(e, t) {
	if (e >= 200 && e < 300) {
		let e = /* @__PURE__ */ Error(uy);
		return e.status = 0, e.reconnect = !0, e.cause = t, e;
	}
	let n = /* @__PURE__ */ Error(e === 409 ? dy : fy);
	return n.status = e, n.reconnect = !1, n.cause = t, n;
}
// src/idempotency.js
var gy = /^[A-Za-z0-9_.:-]{1,128}$/;
function _y() {
	let e = globalThis.crypto;
	return e?.randomUUID ? e.randomUUID() : e?.getRandomValues ? [...e.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((e) => e.toString(16).padStart(2, "0")).join("") : Date.now().toString(36) + Math.random().toString(36).slice(2);
}
var vy = null, yy = (e) => typeof e == "string" && gy.test(e);
function by() {
	return "q-" + _y();
}
function xy() {
	return vy = by(), vy;
}
function Sy() {
	vy = null;
}
function Cy(e, t) {
	return yy(t) && (e["Idempotency-Key"] = t), e;
}
function wy(e) {
	return !e || e.name === "AbortError" ? !1 : e.reconnect === !0 ? !0 : e.reconnect === !1 ? !1 : e.name === "TypeError" || e.name === "TimeoutError";
}
async function Ty(e, { key: t, attempts: n = 1 } = {}) {
	for (let r = 0;; r++) try {
		return await e(r);
	} catch (e) {
		if (r >= n || !yy(t) || !wy(e)) throw e;
	}
}
// node_modules/vue-sonner/lib/index.js
Z();
var Ey = 1, Dy = new class {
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
		let { message: t, ...n } = e, r = typeof e.id == "number" || e.id && e.id?.length > 0 ? e.id : Ey++, i = this.toasts.find((e) => e.id === r), a = e.dismissible === void 0 || e.dismissible;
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
			if (a = ["resolve", e], ji(e)) i = !1, this.create({
				id: n,
				type: "default",
				message: e
			});
			else if (ky(e) && !e.ok) {
				i = !1;
				let r = typeof t.error == "function" ? await t.error(`HTTP error! status: ${e.status}`) : t.error, a = typeof t.description == "function" ? await t.description(`HTTP error! status: ${e.status}`) : t.description, o = typeof r == "object" && !ji(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !ji(r) ? r : {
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
				let r = typeof t.success == "function" ? await t.success(e) : t.success, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !ji(r) ? r : {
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
				let r = typeof t.error == "function" ? await t.error(e) : t.error, a = typeof t.description == "function" ? await t.description(e) : t.description, o = typeof r == "object" && !ji(r) ? r : {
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
		let n = t?.id || Ey++, r = this.toasts.find((e) => e.id === n), i = t?.dismissible === void 0 || t.dismissible;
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
function Oy(e, t) {
	return Dy.create({
		message: e,
		type: "default",
		...t
	});
}
var ky = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", Ay = Object.assign(Oy, {
	success: Dy.success,
	info: Dy.info,
	warning: Dy.warning,
	error: Dy.error,
	custom: Dy.custom,
	message: Dy.message,
	promise: Dy.promise,
	dismiss: Dy.dismiss,
	loading: Dy.loading
}, {
	getHistory: () => Dy.toasts,
	getToasts: () => Dy.getActiveToasts()
});
function jy(e) {
	return e.label !== void 0;
}
var My = 3, Ny = "24px", Py = "16px", Fy = 4e3, Iy = 356, Ly = 14, Ry = 45, zy = 200;
function By() {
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
function Vy(...e) {
	return e.filter(Boolean).join(" ");
}
function Hy(e) {
	let [t, n] = e.split("-"), r = [];
	return t && r.push(t), n && r.push(n), r;
}
function Uy(e, t) {
	let n = {};
	return [e, t].forEach((e, t) => {
		let r = t === 1, i = r ? "--mobile-offset" : "--offset", a = r ? Py : Ny;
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
var Wy = [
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
], Gy = [
	"aria-label",
	"data-disabled",
	"data-close-button-position"
], Ky = /* @__PURE__ */ z({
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
		let n = e, r = t, a = /* @__PURE__ */ P(null), c = /* @__PURE__ */ P(null), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(0), h = /* @__PURE__ */ P(0), g = /* @__PURE__ */ P(n.toast.duration || n.duration || Fy), _ = /* @__PURE__ */ P(null), v = /* @__PURE__ */ P(null), y = X(() => n.index === 0), b = X(() => n.index + 1 <= n.visibleToasts), x = X(() => n.toast.type), S = X(() => n.toast.dismissible !== !1), C = X(() => n.toast.class || ""), w = X(() => n.descriptionClass || ""), T = X(() => {
			let e = n.toast.position || n.position, t = n.heights.filter((t) => t.position === e).findIndex((e) => e.toastId === n.toast.id);
			return t >= 0 ? t : 0;
		}), E = X(() => {
			let e = n.toast.position || n.position;
			return n.heights.filter((t) => t.position === e).reduce((e, t, n) => n >= T.value ? e : e + t.height, 0);
		}), D = X(() => T.value * n.gap + E.value || 0), ee = X(() => n.toast.closeButton ?? n.closeButton), O = X(() => n.toast.duration || n.duration || Fy), k = /* @__PURE__ */ P(0), A = /* @__PURE__ */ P(0), j = /* @__PURE__ */ P(null), M = X(() => n.position.split("-")), te = X(() => M.value[0]), ne = X(() => M.value[1]), re = X(() => typeof n.toast.title != "string"), ie = X(() => typeof n.toast.description != "string"), { isDocumentHidden: ae } = By(), oe = X(() => x.value && x.value === "loading");
		La(() => {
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
			}, zy);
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
			Math.abs(i) >= Ry || o > .11 ? (m.value = D.value, n.toast.onDismiss?.(n.toast), a.value === "x" ? c.value = e > 0 ? "right" : "left" : c.value = t > 0 ? "down" : "up", se(), f.value = !0) : (v.value?.style.setProperty("--swipe-amount-x", "0px"), v.value?.style.setProperty("--swipe-amount-y", "0px"), p.value = !1, d.value = !1, a.value = null);
		}
		function de(e) {
			if (!j.value || !S.value || (window?.getSelection()?.toString()?.length ?? !1)) return;
			let t = e.clientY - j.value.y, r = e.clientX - j.value.x, i = n.swipeDirections ?? Hy(n.position);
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
		La(() => {
			if (l.value = !0, !v.value) return;
			let e = v.value.getBoundingClientRect().height;
			h.value = e;
			let t = [{
				toastId: n.toast.id,
				height: e,
				position: n.toast.position
			}, ...n.heights];
			r("update:heights", t);
		}), Ba(() => {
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
		return (e, t) => (H(), U("li", {
			tabindex: "0",
			ref_key: "toastRef",
			ref: v,
			class: o(F(Vy)(n.class, C.value, e.classes?.toast, e.toast.classes?.toast, e.classes?.[x.value], e.toast?.classes?.[x.value])),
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
		}, [ee.value && !e.toast.component && x.value !== "loading" ? (H(), U("button", {
			key: 0,
			"aria-label": e.closeButtonAriaLabel || "Close toast",
			"data-disabled": oe.value,
			"data-close-button": "true",
			"data-close-button-position": e.closeButtonPosition,
			class: o(F(Vy)(e.classes?.closeButton, e.toast?.classes?.closeButton)),
			onClick: ce
		}, [e.icons?.close ? (H(), W(Ar(e.icons?.close), { key: 0 })) : V(e.$slots, "close-icon", { key: 1 })], 10, Gy)) : q("v-if", !0), e.toast.component ? (H(), W(Ar(e.toast.component), Bi({ key: 1 }, e.toast.componentProps, {
			onCloseToast: ce,
			isPaused: e.$props.expanded || e.$props.interacting || F(ae)
		}), null, 16, ["isPaused"])) : (H(), U(J, { key: 2 }, [
			x.value !== "default" || e.toast.icon || e.toast.promise ? (H(), U("div", {
				key: 0,
				"data-icon": "",
				class: o(F(Vy)(e.classes?.icon, e.toast?.classes?.icon))
			}, [e.toast.icon ? (H(), W(Ar(e.toast.icon), { key: 0 })) : (H(), U(J, { key: 1 }, [x.value === "loading" ? V(e.$slots, "loading-icon", { key: 0 }) : x.value === "success" ? V(e.$slots, "success-icon", { key: 1 }) : x.value === "error" ? V(e.$slots, "error-icon", { key: 2 }) : x.value === "warning" ? V(e.$slots, "warning-icon", { key: 3 }) : x.value === "info" ? V(e.$slots, "info-icon", { key: 4 }) : q("v-if", !0)], 64))], 2)) : q("v-if", !0),
			G("div", {
				"data-content": "",
				class: o(F(Vy)(e.classes?.content, e.toast?.classes?.content))
			}, [G("div", {
				"data-title": "",
				class: o(F(Vy)(e.classes?.title, e.toast.classes?.title))
			}, [re.value ? (H(), W(Ar(e.toast.title), s(Bi({ key: 0 }, e.toast.componentProps)), null, 16)) : (H(), U(J, { key: 1 }, [K(N(e.toast.title), 1)], 64))], 2), e.toast.description ? (H(), U("div", {
				key: 0,
				"data-description": "",
				class: o(F(Vy)(e.descriptionClass, w.value, e.classes?.description, e.toast.classes?.description))
			}, [ie.value ? (H(), W(Ar(e.toast.description), s(Bi({ key: 0 }, e.toast.componentProps)), null, 16)) : (H(), U(J, { key: 1 }, [K(N(e.toast.description), 1)], 64))], 2)) : q("v-if", !0)], 2),
			e.toast.cancel ? (H(), U("button", {
				key: 1,
				style: i(e.toast.cancelButtonStyle || e.cancelButtonStyle),
				class: o(F(Vy)(e.classes?.cancelButton, e.toast.classes?.cancelButton)),
				"data-button": "",
				"data-cancel": "",
				onClick: t[0] ||= (t) => {
					F(jy)(e.toast.cancel) && S.value && (e.toast.cancel.onClick?.(t), se());
				}
			}, N(F(jy)(e.toast.cancel) ? e.toast.cancel?.label : e.toast.cancel), 7)) : q("v-if", !0),
			e.toast.action ? (H(), U("button", {
				key: 2,
				style: i(e.toast.actionButtonStyle || e.actionButtonStyle),
				class: o(F(Vy)(e.classes?.actionButton, e.toast.classes?.actionButton)),
				"data-button": "",
				"data-action": "",
				onClick: t[1] ||= (t) => {
					F(jy)(e.toast.action) && (e.toast.action.onClick?.(t), t.defaultPrevented || se());
				}
			}, N(F(jy)(e.toast.action) ? e.toast.action?.label : e.toast.action), 7)) : q("v-if", !0)
		], 64))], 46, Wy));
	}
}), qy = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, Jy = {}, Yy = {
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
function Xy(e, t) {
	return H(), U("svg", Yy, t[0] ||= [G("line", {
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
var Zy = /* @__PURE__ */ qy(Jy, [["render", Xy]]), Qy = ["data-visible"], $y = { class: "sonner-spinner" }, eb = /* @__PURE__ */ z({
	__name: "Loader",
	props: { visible: { type: Boolean } },
	setup(e) {
		let t = Array(12).fill(0);
		return (e, n) => (H(), U("div", {
			class: "sonner-loading-wrapper",
			"data-visible": e.visible
		}, [G("div", $y, [(H(!0), U(J, null, B(F(t), (e) => (H(), U("div", {
			key: `spinner-bar-${e}`,
			class: "sonner-loading-bar"
		}))), 128))])], 8, Qy));
	}
}), tb = {}, nb = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function rb(e, t) {
	return H(), U("svg", nb, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var ib = /* @__PURE__ */ qy(tb, [["render", rb]]), ab = {}, ob = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function sb(e, t) {
	return H(), U("svg", ob, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var cb = /* @__PURE__ */ qy(ab, [["render", sb]]), lb = {}, ub = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 24 24",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function db(e, t) {
	return H(), U("svg", ub, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var fb = /* @__PURE__ */ qy(lb, [["render", db]]), pb = {}, mb = {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	height: "20",
	width: "20"
};
function hb(e, t) {
	return H(), U("svg", mb, t[0] ||= [G("path", {
		"fill-rule": "evenodd",
		d: "M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z",
		"clip-rule": "evenodd"
	}, null, -1)]);
}
var gb = /* @__PURE__ */ qy(pb, [["render", hb]]), _b = ["aria-label"], vb = [
	"data-sonner-theme",
	"dir",
	"data-theme",
	"data-rich-colors",
	"data-y-position",
	"data-x-position"
], yb = typeof window < "u" && typeof document < "u";
function bb() {
	if (typeof window > "u" || typeof document > "u") return "ltr";
	let e = document.documentElement.getAttribute("dir");
	return e === "auto" || !e ? window.getComputedStyle(document.documentElement).direction : e;
}
var xb = /* @__PURE__ */ z({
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
		gap: { default: Ly },
		visibleToasts: { default: My },
		closeButton: {
			type: Boolean,
			default: !1
		},
		toastOptions: { default: () => ({}) },
		class: { default: "" },
		style: {},
		offset: { default: Ny },
		mobileOffset: { default: Py },
		dir: { default: "auto" },
		swipeDirections: {},
		icons: {},
		containerAriaLabel: { default: "Notifications" }
	},
	setup(e) {
		let t = e, n = Fr(), r = /* @__PURE__ */ P([]), a = X(() => t.id ? r.value.filter((e) => e.toasterId === t.id) : r.value.filter((e) => !e.toasterId));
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
		}), u = /* @__PURE__ */ P([]), d = /* @__PURE__ */ P({}), f = /* @__PURE__ */ P(!1);
		Zn(() => {
			c.value.forEach((e) => {
				e in d.value || (d.value[e] = !1);
			});
		});
		let p = /* @__PURE__ */ P(t.theme === "system" ? typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" : t.theme), m = /* @__PURE__ */ P(null), h = /* @__PURE__ */ P(null), g = /* @__PURE__ */ P(!1), _ = t.hotkey.join("+").replace(/Key/g, "").replace(/Digit/g, "");
		function v(e) {
			r.value.find((t) => t.id === e.id)?.delete || Dy.dismiss(e.id), r.value = r.value.filter(({ id: t }) => t !== e.id), setTimeout(() => {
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
			e(Dy.subscribe((e) => {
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
			yb && (document.addEventListener("keydown", n), e(() => {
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
			"aria-label": `${e.containerAriaLabel} ${F(_)}`,
			tabIndex: -1,
			"aria-live": "polite",
			"aria-relevant": "additions text",
			"aria-atomic": "false"
		}, [(H(!0), U(J, null, B(c.value, (r, a) => (H(), U("ol", Bi({
			key: r,
			ref_for: !0,
			ref_key: "listRef",
			ref: m,
			"data-sonner-toaster": "",
			"data-sonner-theme": p.value,
			class: t.class,
			dir: e.dir === "auto" ? bb() : e.dir,
			tabIndex: -1,
			"data-theme": e.theme,
			"data-rich-colors": e.richColors,
			"data-y-position": r.split("-")[0],
			"data-x-position": r.split("-")[1],
			style: {
				"--front-toast-height": `${u.value[0]?.height || 0}px`,
				"--width": `${F(Iy)}px`,
				"--gap": `${e.gap}px`,
				...e.style,
				...F(n).style,
				...F(Uy)(e.offset, e.mobileOffset)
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
		}), [(H(!0), U(J, null, B(s(r, a), (n, a) => (H(), W(Ky, {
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
			"close-icon": I(() => [V(e.$slots, "close-icon", {}, () => [Y(Zy)])]),
			"loading-icon": I(() => [V(e.$slots, "loading-icon", {}, () => [Y(eb, { visible: n.type === "loading" }, null, 8, ["visible"])])]),
			"success-icon": I(() => [V(e.$slots, "success-icon", {}, () => [Y(ib)])]),
			"error-icon": I(() => [V(e.$slots, "error-icon", {}, () => [Y(gb)])]),
			"warning-icon": I(() => [V(e.$slots, "warning-icon", {}, () => [Y(fb)])]),
			"info-icon": I(() => [V(e.$slots, "info-icon", {}, () => [Y(cb)])]),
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
		]))), 128))], 16, vb))), 128))], 8, _b)], 2112));
	}
});
// src/request.js
function Sb() {
	let e = /* @__PURE__ */ Error("已取消请求");
	return e.name = "AbortError", e;
}
function Cb(e) {
	return e?.name === "AbortError" || e?.name === "TimeoutError";
}
function wb(e) {
	let t = Error("响应体读取中断", { cause: e });
	return t.name = "BodyReadError", t.code = "body_read_error", t;
}
function Tb(e) {
	return e?.code === "body_read_error";
}
function Eb(e, t) {
	return new Promise((n, r) => {
		if (t?.aborted) {
			r(Sb());
			return;
		}
		let i, a = () => {
			clearTimeout(i), t?.removeEventListener("abort", a), r(Sb());
		};
		i = setTimeout(() => {
			t?.removeEventListener("abort", a), n();
		}, Math.max(0, Number(e) || 0)), t?.addEventListener("abort", a, { once: !0 });
	});
}
function Db(e, t = Date.now()) {
	if (e == null || e === "") return null;
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.round(e * 1e3) : null;
	let n = String(e).trim();
	if (/^\d+(?:\.\d+)?$/.test(n)) return Math.round(Number(n) * 1e3);
	let r = Date.parse(n);
	return Number.isFinite(r) ? Math.max(0, r - t) : null;
}
function Ob(e) {
	if (Cb(e)) return !1;
	if (e?.network) return !0;
	let t = Number(e?.status);
	return t === 0 || t === 408 || t === 429 || t >= 500 && t <= 599;
}
function kb(e, t, { base: n = 400, max: r = 1e4 } = {}) {
	return Number.isFinite(t?.retryAfterMs) ? Math.max(0, t.retryAfterMs) : Math.min(r, n * 2 ** Math.max(0, e - 1));
}
async function Ab(e, t = {}) {
	let { attempts: n = 1, signal: r, base: i = 400, max: a = 1e4, shouldRetry: o = Ob, onRetry: s = () => {}, wait: c = Eb } = t, l;
	for (let t = 1; t <= n; t++) {
		if (r?.aborted) throw Sb();
		try {
			return await e(t);
		} catch (e) {
			if (l = e, r?.aborted || Cb(e)) throw Sb();
			if (t >= n || !o(e, t)) throw e;
			let u = kb(t, e, {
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
function jb(e) {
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
async function Mb(e, t, { signal: n } = {}) {
	if (!e) throw Error("服务没有返回可读的流式内容");
	let r = e.pipeThrough(new TextDecoderStream()).getReader(), i = jb(t), a = !1, o = () => {
		a = !0, r.cancel(Sb()).catch(() => {});
	};
	if (n) {
		if (n.aborted) throw await r.cancel().catch(() => {}), Sb();
		n.addEventListener("abort", o, { once: !0 });
	}
	try {
		for (;;) {
			let e;
			try {
				e = await r.read();
			} catch (e) {
				throw a || Cb(e) ? Sb() : wb(e);
			}
			if (e.done) break;
			i.push(e.value);
		}
		if (a) throw Sb();
		i.end();
	} catch (e) {
		throw a || Cb(e) ? Sb() : e;
	} finally {
		n?.removeEventListener("abort", o), await r.cancel().catch(() => {});
	}
}
function Nb() {
	let e = !1, t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set();
	function a() {
		let n = 0, r = null, a = {
			start() {
				r && r.abort(Sb()), r = new AbortController(), e ? r.abort(Sb()) : t.add(r);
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
				n++, r && r.abort(Sb()), r = null;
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
				for (let e of t) e.abort(Sb());
				t.clear();
				for (let e of i) e.cancel();
			}
		}
	};
}
// src/service.js
Z();
var Pb = /* @__PURE__ */ wt({}), Fb = /* @__PURE__ */ wt([]), Ib = /* @__PURE__ */ P(""), Lb = /* @__PURE__ */ P(!1), Rb = /* @__PURE__ */ P(!1), zb = X(() => new Map(Fb.value.map((e) => [e.id, e]))), Bb = (e) => zb.value.get(e)?.name || e, Vb = (e) => Ay(String(e), { id: "heartqa-notice:" + String(e) }), Hb = (e) => Ay.error(e.message || String(e), { id: "heartqa-notice:" + (e.message || String(e)) }), Ub = "guest", Wb = /* @__PURE__ */ wt(null), Gb = /* @__PURE__ */ P(""), Kb = /* @__PURE__ */ wt(null), qb = typeof BroadcastChannel > "u" ? null : new BroadcastChannel("heartqa-login");
qb?.addEventListener("message", () => {
	Wb.value && location.reload();
}), window.addEventListener("pageshow", (e) => {
	e.persisted && location.reload();
});
function Jb(e, t = !0) {
	t && qb?.postMessage("changed"), Ub = e?.marker || "guest", Wb.value = e?.account || null, Gb.value = "", Kb.value = null;
}
async function Yb() {
	try {
		Jb(await $("/api/auth/me"), !1);
	} catch (e) {
		if (e.status !== 401) throw e;
		Jb(null, !1);
	}
}
async function Xb() {
	await $("/api/auth/logout", {}), Jb(null), location.replace("/#login");
}
var Zb = (e) => document.querySelector(e), Qb = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]), $b = {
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
}, ex = (e, t = "") => `<span class="tag ${t}">${Qb($b[e] || e)}</span>`, tx = {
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
function nx(e, t, n = Ub, r) {
	e === 401 && n !== "guest" && n === Ub && (Jb(null), location.replace("/#login"));
	let i = Array.isArray(t) ? t[0] : null, a = i?.loc?.slice(1).filter((e) => e !== "article").map((e) => typeof e == "number" ? String(e + 1) : tx[e] || e).join(" · "), o = i?.type === "value_error" ? i.msg.replace("Value error, ", "") : a ? "请检查" + a + "的格式或必填内容" : i?.msg, s = Error((typeof t == "string" ? t : t?.message || o) || "请求失败，请检查服务及输入格式");
	s.status = e, Array.isArray(t?.entities) && (s.entities = t.entities);
	let c = Db(r);
	if (c != null && (s.retryAfterMs = c, e === 429)) {
		let e = Math.max(1, Math.ceil(c / 1e3));
		s.message = `${s.message}（约 ${e} 秒后重试）`;
	}
	return s;
}
function rx(e) {
	let t = Error("无法连接本地服务，请检查网络或稍后重试。");
	return t.status = 0, t.network = !0, t.reconnect = !0, t.cause = e, t;
}
async function ix(e, t) {
	try {
		return await t(e);
	} catch (t) {
		if (Cb(t)) throw t;
		let n = hy(e.status, t);
		throw n.network = e.ok, n;
	}
}
async function $(e, t, n, r = {}, i) {
	let a = {
		headers: {},
		cache: "no-store"
	}, o = Ub;
	return a.headers["X-HeartQA"] = e === "/api/auth/me" && !t ? "restore" : o, t === void 0 ? n && (a.method = n) : (a.method = n || "POST", typeof FormData < "u" && t instanceof FormData ? a.body = t : (a.headers["Content-Type"] = "application/json", a.body = JSON.stringify(t))), r?.signal && (a.signal = r.signal), Cy(a.headers, i), Ty(() => ax(e, a, o, r), { key: i });
}
async function ax(e, t, n, r) {
	let i;
	try {
		i = await fetch(e, t);
	} catch (e) {
		throw Cb(e) ? e : rx(e);
	}
	if (r?.receive && i.ok) {
		let e = Symbol("stream-result"), t, a = !1, o = !1;
		try {
			await Mb(i.body, (s) => {
				if (o = !0, s.data.trim() === "[DONE]") throw a = !0, e;
				let c;
				try {
					c = JSON.parse(s.data);
				} catch {
					throw Error("服务返回了无法识别的流式消息。");
				}
				if (c && typeof c == "object") {
					if (c.type === "result") throw t = c.data, a = !0, e;
					if (c.type === "error") throw nx(c.status || i.status || 500, c.detail, n, c.retry_after);
					if (c.type === "done") throw a = !0, e;
					r.receive(c);
				}
			}, { signal: r.signal });
		} catch (t) {
			if (t !== e) {
				if (Tb(t)) {
					let e = rx(t.cause ?? t);
					throw e.reconnect = !o, e;
				}
				throw t;
			}
		}
		if (a && t !== void 0) return t;
		let s = Error("回答流在结束事件前中断，本次回答未完成，请重试。");
		throw s.code = "stream_incomplete", s.reconnect = !o, s;
	}
	let a = await ix(i, (e) => e.text()), { kind: o, data: s } = py(i.status, a);
	if (!i.ok) {
		let e = nx(i.status, s?.detail, n, i.headers?.get?.("Retry-After"));
		throw e.retryable = i.headers?.get?.("X-HeartQA-Retryable") === "true", e.code = i.headers?.get?.("X-HeartQA-Error-Code") || "", e;
	}
	if (i.status === 204 || i.status === 205) return {};
	if (o === "invalid-json") {
		let e = my(i.status);
		throw e.code = "invalid_response", e;
	}
	return s;
}
async function ox(e, t) {
	let n = Ub, r;
	try {
		r = await fetch(e, {
			headers: { "X-HeartQA": n },
			cache: "no-store"
		});
	} catch (e) {
		throw Cb(e) ? e : rx(e);
	}
	if (!r.ok) {
		let e = await ix(r, (e) => e.text()), { data: t } = py(r.status, e);
		throw nx(r.status, t?.detail || "导出失败，请稍后重试", n, r.headers?.get?.("Retry-After"));
	}
	let i = URL.createObjectURL(await ix(r, (e) => e.blob())), a = document.createElement("a");
	a.href = i, a.download = t, a.click(), URL.revokeObjectURL(i);
}
var sx = (e) => e.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
function cx(e) {
	return /^(?:hpo_\d{7}|zh_\w+|book_\w+)$/.test(e?.source) ? e.title : e?.publisher;
}
var lx = 0, ux = null;
async function dx() {
	let e = ++lx;
	ux?.abort();
	let t = new AbortController();
	ux = t;
	try {
		let n = await $("/health", void 0, void 0, { signal: t.signal });
		e === lx && (Pb.value = n);
	} catch (t) {
		if (Cb(t) && e !== lx) return;
		throw t;
	} finally {
		ux === t && (ux = null);
	}
}
var fx = 0, px = null, mx = null;
function hx({ force: e = !1 } = {}) {
	if (!e) {
		if (Rb.value) return Promise.resolve(Fb.value);
		if (mx) return mx;
	}
	let t = ++fx;
	px?.abort();
	let n = new AbortController();
	px = n, Lb.value = !0, Ib.value = "";
	let r = (async () => {
		try {
			let e = await $("/api/wiki", void 0, void 0, { signal: n.signal });
			return t === fx && (Fb.value = e, Rb.value = !0), Fb.value;
		} catch (e) {
			if (t === fx) {
				if (Cb(e)) return Fb.value;
				Fb.value = [], Rb.value = !1, Ib.value = e.message || String(e);
			}
			throw e;
		} finally {
			t === fx && (Lb.value = !1, px === n && (px = null), mx === r && (mx = null));
		}
	})();
	return mx = r, r;
}
// \0plugin-vue:export-helper
var gx = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
};
// src/Mark.vue
Z();
var _x = {}, vx = {
	width: "40",
	height: "40",
	viewBox: "0 0 42 42",
	"aria-hidden": "true"
};
function yx(e, t) {
	return H(), U("svg", vx, [...t[0] ||= [Ii("<defs><linearGradient id=\"logo\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#1d8cf8\"></stop><stop offset=\"1\" stop-color=\"#0d9488\"></stop></linearGradient></defs><rect width=\"42\" height=\"42\" rx=\"14\" fill=\"url(#logo)\"></rect><path d=\"M21 33C6 24 5 17 9 12Q14 6 21 13Q28 6 33 12C37 17 36 24 21 33Z\" fill=\"white\" opacity=\".24\"></path><path d=\"M5 22H13L17 15L22 29L26 19L29 22H37\" fill=\"none\" stroke=\"white\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2.6\"></path>", 4)]]);
}
var bx = /*#__PURE__*/ gx(_x, [["render", yx]]), xx = "struct Uniforms {\r\n  resolution: vec2<f32>,\r\n  pointer: vec2<f32>,\r\n  velocity: vec2<f32>,\r\n  time: f32,\r\n  hover: f32,\r\n  dark: f32,\r\n  variant: f32,\r\n  beat: f32,\r\n  _pad: f32,\r\n};\r\n\r\n@group(0) @binding(0) var<uniform> u: Uniforms;\r\n\r\nstruct VertexOut {\r\n  @builtin(position) position: vec4<f32>,\r\n  @location(0) uv: vec2<f32>,\r\n};\r\n\r\n@vertex\r\nfn vs_main(@builtin(vertex_index) idx: u32) -> VertexOut {\r\n  var pos = array<vec2<f32>, 3>(\r\n    vec2<f32>(-1.0, -3.0),\r\n    vec2<f32>(-1.0, 1.0),\r\n    vec2<f32>(3.0, 1.0),\r\n  );\r\n  let p = pos[idx];\r\n  var out: VertexOut;\r\n  out.position = vec4<f32>(p, 0.0, 1.0);\r\n  out.uv = vec2<f32>(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);\r\n  return out;\r\n}\r\n\r\nfn smin(a: f32, b: f32, k: f32) -> f32 {\r\n  let h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\r\n  return mix(b, a, h) - k * h * (1.0 - h);\r\n}\r\n\r\nfn sdRoundedBox(p: vec2<f32>, b: vec2<f32>, r: f32) -> f32 {\r\n  let q = abs(p) - b + vec2<f32>(r);\r\n  return length(max(q, vec2<f32>(0.0))) + min(max(q.x, q.y), 0.0) - r;\r\n}\r\n\r\nfn square(x: f32) -> f32 {\r\n  return x * x;\r\n}\r\n\r\nfn ecgWave(x: f32) -> f32 {\r\n  let p = fract(x);\r\n  let pWave = 0.14 * exp(-square((p - 0.18) * 18.0));\r\n  let qWave = -0.18 * exp(-square((p - 0.34) * 52.0));\r\n  let rWave = 0.95 * exp(-square((p - 0.38) * 58.0));\r\n  let sWave = -0.30 * exp(-square((p - 0.425) * 48.0));\r\n  let tWave = 0.28 * exp(-square((p - 0.62) * 12.0));\r\n  return pWave + qWave + rWave + sWave + tWave;\r\n}\r\n\r\nfn sceneSdf(p: vec2<f32>, aspect: f32) -> f32 {\r\n  let isLogin = u.variant > 0.5;\r\n  let idleCenter = select(\r\n    vec2<f32>(0.78, 0.52),\r\n    vec2<f32>(0.56, 0.54),\r\n    isLogin,\r\n  );\r\n  let drift = vec2<f32>(\r\n    sin(u.time * 0.55) * 0.032,\r\n    cos(u.time * 0.43) * 0.036,\r\n  );\r\n  let lensUv = mix(idleCenter + drift, u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let center = vec2<f32>((lensUv.x - 0.5) * aspect, lensUv.y - 0.5);\r\n\r\n  let speed = clamp(length(u.velocity), 0.0, 0.35);\r\n  let dir = select(vec2<f32>(1.0, 0.0), normalize(u.velocity + vec2<f32>(1e-6, 0.0)), speed > 0.001);\r\n  let rel = p - center;\r\n  let proj = dot(rel, dir);\r\n  let perp = rel - dir * proj;\r\n  let stretch = 1.0 + speed * 0.72;\r\n  let squash = 1.0 / sqrt(stretch);\r\n  let warped = dir * (proj / stretch) + perp / squash;\r\n\r\n  let pulse = 1.0 + u.beat * 0.055;\r\n  let mainSize = select(vec2<f32>(0.18, 0.145), vec2<f32>(0.155, 0.13), isLogin) * pulse;\r\n  let dMain = sdRoundedBox(warped, mainSize, min(mainSize.x, mainSize.y) * 0.78);\r\n\r\n  let orbitA = center + vec2<f32>(\r\n    cos(u.time * 0.72) * 0.155,\r\n    sin(u.time * 0.91) * 0.105,\r\n  );\r\n  let dDropA = length(p - orbitA) - (0.068 + u.beat * 0.008);\r\n\r\n  let anchor = vec2<f32>(\r\n    (select(0.84, 0.24, isLogin) - 0.5) * aspect,\r\n    select(0.46, 0.64, isLogin) - 0.5,\r\n  );\r\n  let orbitB = anchor + vec2<f32>(\r\n    sin(u.time * 0.48 + 1.4) * 0.06,\r\n    cos(u.time * 0.61 + 0.6) * 0.05,\r\n  );\r\n  let dDropB = length(p - orbitB) - (0.088 + u.beat * 0.01);\r\n\r\n  let merged = smin(dMain, dDropA, 0.11);\r\n  return smin(merged, dDropB, 0.13);\r\n}\r\n\r\nfn sampleOpticalField(uv: vec2<f32>, aspect: f32) -> vec3<f32> {\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let baseLight = mix(\r\n    vec3<f32>(0.935, 0.942, 0.996),\r\n    vec3<f32>(0.855, 0.875, 0.992),\r\n    smoothstep(0.0, 1.0, uv.x * 0.75 + uv.y * 0.35),\r\n  );\r\n  let baseDark = mix(\r\n    vec3<f32>(0.115, 0.135, 0.245),\r\n    vec3<f32>(0.195, 0.205, 0.395),\r\n    smoothstep(0.0, 1.0, uv.x * 0.8 + uv.y * 0.3),\r\n  );\r\n  let baseLogin = mix(\r\n    vec3<f32>(0.075, 0.105, 0.235),\r\n    vec3<f32>(0.135, 0.215, 0.365),\r\n    smoothstep(0.0, 1.0, uv.x * 0.7 + (1.0 - uv.y) * 0.4),\r\n  );\r\n  var col = select(select(baseLight, baseDark, isDark), baseLogin, isLogin);\r\n\r\n  // Flowing indigo & teal caustics\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let c1 = vec2<f32>(0.32 * aspect + sin(u.time * 0.35) * 0.08, -0.06 + cos(u.time * 0.28) * 0.06);\r\n  let c2 = vec2<f32>(-0.18 * aspect + cos(u.time * 0.31) * 0.10, 0.14 + sin(u.time * 0.37) * 0.07);\r\n  let glowPrimary = exp(-dot(p - c1, p - c1) * 4.2);\r\n  let glowTeal = exp(-dot(p - c2, p - c2) * 5.0);\r\n\r\n  let accentViolet = select(vec3<f32>(0.39, 0.36, 0.91), vec3<f32>(0.64, 0.61, 1.0), isDark || isLogin);\r\n  let accentTeal = select(vec3<f32>(0.08, 0.64, 0.56), vec3<f32>(0.42, 0.88, 0.82), isDark || isLogin);\r\n  col += accentViolet * glowPrimary * select(0.24, 0.32, isDark || isLogin);\r\n  col += accentTeal * glowTeal * select(0.16, 0.24, isDark || isLogin);\r\n\r\n  // Fine refractive grid\r\n  let gridScale = 18.0;\r\n  let gridCoord = vec2<f32>(uv.x * aspect, uv.y) * gridScale;\r\n  let g = abs(fract(gridCoord - 0.5) - 0.5) / max(fwidth(gridCoord), vec2<f32>(0.0001));\r\n  let gridLine = 1.0 - min(min(g.x, g.y), 1.0);\r\n  let gridMask = smoothstep(0.18, 0.92, uv.x);\r\n  col += mix(accentViolet, vec3<f32>(1.0), 0.45) * gridLine * gridMask * select(0.14, 0.18, isDark || isLogin);\r\n\r\n  // Live procedural ECG pulse line\r\n  let traceY = select(0.56, 0.62, isLogin);\r\n  let wave = ecgWave(uv.x * 1.45 - u.time * 0.22);\r\n  let distWave = abs((uv.y - traceY) + wave * 0.135);\r\n  let coreLine = exp(-distWave * 95.0);\r\n  let haloLine = exp(-distWave * 18.0) * (0.35 + u.beat * 0.45);\r\n  let sweep = smoothstep(0.05, 0.85, uv.x);\r\n  col += accentTeal * (coreLine * 0.72 + haloLine * 0.28) * sweep;\r\n\r\n  // Expanding cardiac ripple ring from glass focus\r\n  let focusUv = mix(select(vec2<f32>(0.78, 0.52), vec2<f32>(0.56, 0.54), isLogin), u.pointer, clamp(u.hover, 0.0, 1.0));\r\n  let fp = p - vec2<f32>((focusUv.x - 0.5) * aspect, focusUv.y - 0.5);\r\n  let rDist = length(fp);\r\n  let ringPhase = fract(u.time * 0.55);\r\n  let ringRadius = ringPhase * 0.46;\r\n  let ring = exp(-square((rDist - ringRadius) * 26.0)) * (1.0 - ringPhase);\r\n  col += mix(accentTeal, accentViolet, 0.45) * ring * (0.28 + u.beat * 0.25);\r\n\r\n  return col;\r\n}\r\n\r\n@fragment\r\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\r\n  let aspect = u.resolution.x / max(u.resolution.y, 1.0);\r\n  let uv = in.uv;\r\n  let p = vec2<f32>((uv.x - 0.5) * aspect, uv.y - 0.5);\r\n  let isDark = u.dark > 0.5;\r\n  let isLogin = u.variant > 0.5;\r\n\r\n  let d = sceneSdf(p, aspect);\r\n\r\n  // Analytical finite-difference normal for the curved glass surface\r\n  let eps = 0.0025;\r\n  let gx = sceneSdf(p + vec2<f32>(eps, 0.0), aspect) - sceneSdf(p - vec2<f32>(eps, 0.0), aspect);\r\n  let gy = sceneSdf(p + vec2<f32>(0.0, eps), aspect) - sceneSdf(p - vec2<f32>(0.0, eps), aspect);\r\n  let grad = vec2<f32>(gx, gy) / (2.0 * eps);\r\n\r\n  // Smooth liquid meniscus height profile: thick dome inside, steep bevel near rim\r\n  let bevel = 0.065;\r\n  let edgeT = clamp(-d / bevel, 0.0, 1.0);\r\n  let dome = sqrt(max(0.0, 1.0 - square(1.0 - edgeT)));\r\n  let slope = (1.0 - edgeT) / max(dome, 0.16);\r\n  let normal = normalize(vec3<f32>(grad * slope * 0.72, 1.0));\r\n\r\n  // Glass interior mask with anti-aliased edge\r\n  let aa = max(fwidth(d), 0.0025);\r\n  let inside = 1.0 - smoothstep(-aa, aa, d);\r\n\r\n  // Snell-inspired refraction with RGB chromatic dispersion\r\n  let refractStrength = select(0.042, 0.052, isLogin) * (0.45 + 0.55 * (1.0 - dome));\r\n  let baseOffset = normal.xy * refractStrength;\r\n  let dispersion = select(0.011, 0.016, isLogin) * (1.0 - edgeT * 0.65);\r\n\r\n  let uvR = clamp(uv + baseOffset * (1.0 + dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvG = clamp(uv + baseOffset, vec2<f32>(0.0), vec2<f32>(1.0));\r\n  let uvB = clamp(uv + baseOffset * (1.0 - dispersion * 18.0), vec2<f32>(0.0), vec2<f32>(1.0));\r\n\r\n  let refracted = vec3<f32>(\r\n    sampleOpticalField(uvR, aspect).r,\r\n    sampleOpticalField(uvG, aspect).g,\r\n    sampleOpticalField(uvB, aspect).b,\r\n  );\r\n\r\n  // Soft 4-tap frosted micro-blur inside glass body\r\n  let blurStep = 0.0055 * (0.6 + 0.4 * dome);\r\n  let blurSample = (\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(blurStep, 0.0), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG + vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect) +\r\n    sampleOpticalField(clamp(uvG - vec2<f32>(0.0, blurStep), vec2<f32>(0.0), vec2<f32>(1.0)), aspect)\r\n  ) * 0.25;\r\n  var glassColor = mix(refracted, blurSample, 0.36);\r\n\r\n  // Fresnel rim reflection + top-left specular glare\r\n  let fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 2.8);\r\n  let lightDir = normalize(vec3<f32>(-0.55, -0.68, 0.48));\r\n  let halfVec = normalize(lightDir + vec3<f32>(0.0, 0.0, 1.0));\r\n  let spec = pow(max(dot(normal, halfVec), 0.0), 34.0);\r\n\r\n  let rimTint = select(\r\n    vec3<f32>(0.98, 0.99, 1.0),\r\n    vec3<f32>(0.76, 0.88, 1.0),\r\n    isDark || isLogin,\r\n  );\r\n  let caustic = exp(-square((edgeT - 0.16) * 10.0)) * 0.28;\r\n  glassColor = mix(glassColor, rimTint, fresnel * 0.48);\r\n  glassColor += rimTint * (spec * 0.65 + caustic);\r\n\r\n  // Crisp 1px-style optical rim band\r\n  let rimBand = exp(-square(d * 88.0)) * select(0.55, 0.72, isDark || isLogin);\r\n\r\n  // Soft drop shadow outside the glass lens\r\n  let shadowD = sceneSdf(p - vec2<f32>(0.008, 0.014), aspect);\r\n  let shadow = exp(-max(shadowD, 0.0) * 18.0) * (1.0 - inside) * select(0.14, 0.24, isDark || isLogin);\r\n\r\n  // Ambient field outside glass\r\n  let bgField = sampleOpticalField(uv, aspect);\r\n\r\n  // Keep left text area in Ask Hero calm and crisp; emphasize glass + right heart zone\r\n  let heroFade = smoothstep(0.14, 0.56, uv.x);\r\n  let ambientAlpha = select(\r\n    mix(0.10, 0.58, heroFade) * select(0.88, 0.95, isDark),\r\n    0.0,\r\n    isLogin,\r\n  );\r\n\r\n  // In Login mode, also show subtle ECG ripple glow outside the lens\r\n  let loginWave = select(\r\n    0.0,\r\n    exp(-abs((uv.y - 0.62) + ecgWave(uv.x * 1.45 - u.time * 0.22) * 0.135) * 42.0) * 0.24,\r\n    isLogin,\r\n  );\r\n\r\n  let glassAlpha = inside * select(\r\n    mix(0.58, 0.92, clamp(heroFade + u.hover * 0.45, 0.0, 1.0)),\r\n    0.58 + fresnel * 0.34,\r\n    isLogin,\r\n  );\r\n\r\n  let outAlpha = clamp(max(ambientAlpha, glassAlpha) + rimBand * 0.42 + shadow + loginWave, 0.0, 0.96);\r\n  var outColor = mix(bgField, glassColor, inside);\r\n  outColor += rimTint * rimBand * 0.52;\r\n  outColor += vec3<f32>(0.42, 0.92, 0.88) * loginWave * 0.85;\r\n  outColor = mix(outColor, vec3<f32>(0.10, 0.11, 0.28), shadow * 0.55);\r\n\r\n  // Premultiplied alpha output for clean CSS compositing\r\n  return vec4<f32>(clamp(outColor, vec3<f32>(0.0), vec3<f32>(1.0)) * outAlpha, outAlpha);\r\n}\r\n";
function Sx(e = globalThis.navigator) {
	return !!(e && e.gpu && typeof e.gpu.requestAdapter == "function");
}
function Cx(e) {
	let t = (e * 1.16 % 1 + 1) % 1, n = Math.exp(-(((t - .16) * 14) ** 2)), r = .42 * Math.exp(-(((t - .38) * 7.5) ** 2));
	return Math.min(1, n + r);
}
function wx(e, t, n, r) {
	let i = Math.min(Math.max(r, .001), .05), a = (t - e.x) * 68 - e.vx * 15, o = (n - e.y) * 68 - e.vy * 15;
	return e.vx += a * i, e.vy += o * i, e.x += e.vx * i, e.y += e.vy * i, e;
}
function Tx(e, t) {
	return e[0] = t.width, e[1] = t.height, e[2] = t.pointerX, e[3] = t.pointerY, e[4] = Math.max(-.35, Math.min(.35, t.vx)), e[5] = Math.max(-.35, Math.min(.35, t.vy)), e[6] = t.time, e[7] = t.hover, e[8] = +!!t.dark, e[9] = +(t.variant === "login"), e[10] = t.beat, e[11] = 0, e;
}
async function Ex(e, t = {}) {
	let n = {
		active: !1,
		setPointer() {},
		setTheme() {},
		setPaused() {},
		destroy() {}
	};
	if (!e || !Sx()) return n;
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
		x = e, b += n, y += (+!!v - y) * Math.min(1, n * 6.5), wx(h, v ? g : p, v ? _ : m, n);
		try {
			if (!j()) return;
			Tx(T, {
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
				beat: Cx(b)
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
		let o = i.createShaderModule({ code: xx });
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
Z();
var Dx = /*#__PURE__*/ gx({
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
		}), La(async () => {
			let e = n.value;
			if (!e || !Sx()) return;
			c = window.matchMedia("(prefers-reduced-motion: reduce)"), i.value = f();
			let o = !1, v = await Ex(e, {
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
		}), Va(() => {
			u = !0, _(), a?.destroy(), a = null;
		}), (t, a) => (H(), U("canvas", {
			ref_key: "canvasRef",
			ref: n,
			class: o(["liquid-glass-layer", [e.variant, { ready: r.value && e.active && !i.value }]]),
			"aria-hidden": "true"
		}, null, 2));
	}
}, [["__scopeId", "data-v-8d783c81"]]);
Z(), Fv();
var Ox = {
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
		return (t, n) => (H(), W(F(Pv), null, {
			default: I(() => [Y(F(Jv), { "as-child": "" }, {
				default: I(() => [V(t.$slots, "default")]),
				_: 3
			}), Y(F(qv), null, {
				default: I(() => [Y(F(Kv), {
					class: "qa-tip",
					side: e.side,
					"side-offset": 7,
					"collision-padding": 8
				}, {
					default: I(() => [V(t.$slots, "content", {}, () => [K(N(e.text), 1)]), Y(F(Tv), {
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
var kx = {
	class: "scene",
	"aria-label": "心知救助短片"
}, Ax = { class: "rescue-logo" }, jx = {
	key: 2,
	class: "skip"
}, Mx = { class: "scene-copy" }, Nx = { class: "overline" }, Px = {
	key: 3,
	class: "timeline"
}, Fx = ["disabled"], Ix = {
	key: 0,
	class: "access"
}, Lx = ["aria-label"], Rx = { class: "entry-badge" }, zx = { for: "user" }, Bx = { class: "login-field" }, Vx = [
	"maxlength",
	"minlength",
	"placeholder"
], Hx = { class: "login-field" }, Ux = { class: "code-card-info" }, Wx = ["disabled"], Gx = { class: "code-bar" }, Kx = { for: "pwd" }, qx = { class: "login-field" }, Jx = [
	"type",
	"autocomplete",
	"minlength",
	"placeholder"
], Yx = ["aria-label"], Xx = { class: "login-field" }, Zx = {
	key: 3,
	class: "issue",
	role: "alert"
}, Qx = ["disabled"], $x = {
	class: "guest",
	href: "#ask"
}, eS = {
	key: 0,
	class: "auth-success",
	role: "status"
}, tS = "heartqa.rescue.seen", nS = /*#__PURE__*/ gx({
	__name: "Login",
	props: {
		quiet: Boolean,
		dark: Boolean
	},
	emits: ["theme"],
	setup(e) {
		let t = e, n = window.matchMedia("(prefers-reduced-motion: reduce)"), r = /* @__PURE__ */ P(!t.quiet && !n.matches && !sessionStorage.getItem(tS)), a = /* @__PURE__ */ P(!1), s = /* @__PURE__ */ P(), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(0), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P("login"), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(""), m = /* @__PURE__ */ P(null), h = /* @__PURE__ */ P(!1), g = /* @__PURE__ */ P("idle"), _ = /* @__PURE__ */ P("通过邮箱获取 6 位验证码"), v = /* @__PURE__ */ P("10 分钟内有效，支持整段粘贴自动填充"), y = /* @__PURE__ */ P(0), b = /* @__PURE__ */ P(!1), x = /* @__PURE__ */ P("登录成功"), S = /* @__PURE__ */ new Map(), C = 0;
		function w() {
			let e = f.value.trim().toLowerCase() + ":" + (d.value === "reset" ? "reset" : "register"), t = S.get(e) || 0, n = Math.max(0, Math.ceil((t - Date.now()) / 1e3));
			return y.value = n, n > 0;
		}
		function T(e) {
			M.value || (d.value = e, j.value = "", k.value = "", ee.value = "", p.value = "", A.value = !1, w() || (g.value = "idle", _.value = "通过邮箱获取 6 位验证码", v.value = "10 分钟内有效，支持整段粘贴自动填充"));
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
				}, 500), await Rn(), m.value?.$el?.focus();
			} catch (e) {
				g.value = "failed", _.value = "验证码发送失败", v.value = e.message || "请稍后重试";
			} finally {
				h.value = !1;
			}
		}
		let ee = /* @__PURE__ */ P(""), O = /* @__PURE__ */ P(""), k = /* @__PURE__ */ P(""), A = /* @__PURE__ */ P(!1), j = /* @__PURE__ */ P(""), M = /* @__PURE__ */ P(!1), te = [
			"夜色里，急救车出发了。",
			"灯光在前方亮起。",
			"抵达医院，接力继续。"
		], ne = X(() => te[l.value] || te[0]), re = !1, ie, ae, oe = !1;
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
			r.value && (clearTimeout(ie), ce(), sessionStorage.setItem(tS, "1"), u.value = e, a.value = !e && !t.quiet && !n.matches, r.value = !1, s.value?.pause());
		}
		function me() {
			if (!r.value || !s.value) return;
			let e = s.value;
			ce(), ie = setTimeout(() => pe(!0), 11e3), e.play().catch(() => {
				s.value === e && pe(!0);
			});
		}
		async function he() {
			A.value = !1, l.value = 0, a.value = !1, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), r.value = !0, await Rn(), me();
		}
		function ge(e) {
			e.key === "Escape" && r.value && pe();
		}
		function _e(e) {
			e.matches && pe();
		}
		La(() => {
			window.addEventListener("keydown", ge), n.addEventListener("change", _e), me();
		}), Va(() => {
			re = !0, clearTimeout(ie), ce(), clearInterval(C), window.removeEventListener("keydown", ge), n.removeEventListener("change", _e);
		});
		async function ve() {
			if (M.value || r.value) return;
			if (j.value = "", A.value = !1, d.value !== "reset" && !O.value.trim()) {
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
				if (k.value !== ee.value) {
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
					}), re) return;
					x.value = "密码已重置，请使用新密码登录", b.value = !0, setTimeout(() => {
						re || (b.value = !1, T("login"));
					}, t.quiet || n.matches ? 400 : 1200);
					return;
				}
				let r = d.value === "register" ? {
					username: O.value.trim(),
					password: k.value,
					email: f.value.trim(),
					email_code: p.value
				} : {
					username: O.value.trim(),
					password: k.value
				}, i = await $("/api/auth/" + (d.value === "register" ? "register" : "login") + "?web=true", r);
				if (re || location.hash !== e) return;
				if (!i.account || !i.marker) throw Error("登录未完成，请重试。");
				k.value = "", Jb(i), x.value = d.value === "register" ? "邮箱验证通过，注册成功" : "登录成功", b.value = !0;
				let a = i.account.role === "admin" ? "#admin" : "#ask";
				setTimeout(() => {
					re || location.replace(a);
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
		}]) }, [G("section", kx, [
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
				onLoadedmetadata: n[0] ||= (e) => le(!1),
				onPlaying: ue,
				onWaiting: de,
				onPause: de,
				onRatechange: n[1] ||= (e) => le(!0),
				onTimeupdate: fe,
				onEnded: n[2] ||= (e) => pe(),
				onError: n[3] ||= (e) => pe(!0)
			}, null, 544)) : (H(), U(J, { key: 1 }, [n[17] ||= G("img", {
				class: "scene-poster",
				src: "/ui/rescue.webp",
				alt: "",
				decoding: "async"
			}, null, -1), Y(Dx, {
				variant: "login",
				active: !e.quiet
			}, null, 8, ["active"])], 64)),
			G("div", Ax, [
				Y(bx),
				n[18] ||= K("心知 ", -1),
				n[19] ||= G("span", null, "HeartQA", -1)
			]),
			r.value ? (H(), U("div", jx, [G("a", {
				href: "#ask",
				onClick: n[4] ||= (e) => pe()
			}, "访客进入"), G("button", { onClick: n[5] ||= (e) => pe() }, [n[20] ||= K("跳过短片 ", -1), Y(F(Il), { size: 16 })])])) : q("", !0),
			G("div", Mx, [G("div", Nx, [Y(F(Rc), { size: 21 }), K(N(r.value ? "急救途中" : "心电科普工作台"), 1)]), (H(), U("div", {
				class: "headline",
				key: r.value ? l.value : "end"
			}, N(r.value ? ne.value : "守护，从读懂心跳开始。"), 1))]),
			r.value ? (H(), U("div", Px, [G("span", {
				ref_key: "timelineBar",
				ref: c
			}, null, 512)])) : u.value ? q("", !0) : (H(), U("button", {
				key: 4,
				class: "replay",
				type: "button",
				onClick: he,
				disabled: M.value
			}, [
				Y(F(el), { size: 21 }),
				n[21] ||= K(" 重播短片 ", -1),
				n[22] ||= G("small", null, "00:07", -1)
			], 8, Fx))
		]), r.value ? q("", !0) : (H(), U("main", Ix, [
			Y(Ox, { text: e.dark ? "浅色模式" : "深色模式" }, {
				default: I(() => [G("button", {
					class: "plain theme",
					onClick: n[6] ||= (e) => t.$emit("theme"),
					"aria-label": e.dark ? "浅色模式" : "深色模式"
				}, [(H(), W(Ar(e.dark ? F(Bl) : F(xl)), { size: 20 }))], 8, Lx)]),
				_: 1
			}, 8, ["text"]),
			Y(F(dv), {
				class: "login-body",
				"model-value": d.value,
				"activation-mode": "manual",
				"onUpdate:modelValue": T
			}, {
				default: I(() => [
					G("div", Rx, [Y(F(Pl), { size: 17 }), n[23] ||= K("心知学习空间", -1)]),
					Y(F(vv), {
						class: "auth-seg",
						"aria-label": "认证方式"
					}, {
						default: I(() => [
							Y(F(_v), { class: "auth-seg-thumb" }),
							Y(F(yv), {
								value: "login",
								disabled: M.value
							}, {
								default: I(() => [...n[24] ||= [K("登录", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							Y(F(yv), {
								value: "register",
								disabled: M.value
							}, {
								default: I(() => [...n[25] ||= [K("邮箱注册", -1)]]),
								_: 1
							}, 8, ["disabled"]),
							Y(F(yv), {
								value: "reset",
								disabled: M.value
							}, {
								default: I(() => [...n[26] ||= [K("找回密码", -1)]]),
								_: 1
							}, 8, ["disabled"])
						]),
						_: 1
					}),
					(H(), W(F(gv), {
						key: d.value,
						value: d.value,
						tabindex: "-1"
					}, {
						default: I(() => [
							G("h1", null, N(d.value === "register" ? "创建学习账号" : d.value === "reset" ? "通过邮箱重置密码" : "欢迎回来"), 1),
							G("p", null, N(d.value === "register" ? "绑定邮箱并通过 6 位验证码校验后，可在个人中心管理问答记录。" : d.value === "reset" ? "输入注册时绑定的邮箱并完成 6 位验证码校验后设置新密码。" : "使用用户名或已绑定邮箱登录，或使用管理员账号维护资料。"), 1),
							G("form", {
								id: "login",
								onSubmit: bc(ve, ["prevent"])
							}, [
								d.value === "reset" ? q("", !0) : (H(), U(J, { key: 0 }, [G("label", zx, N(d.value === "login" ? "用户名或邮箱" : "用户名"), 1), G("div", Bx, [Y(F(Wl), { size: 19 }), L(G("input", {
									id: "user",
									"onUpdate:modelValue": n[7] ||= (e) => O.value = e,
									required: "",
									maxlength: d.value === "register" ? 32 : 160,
									minlength: d.value === "register" ? 2 : 1,
									autocomplete: "username",
									placeholder: d.value === "register" ? "2–32 位中文、字母、数字、_ 或 -" : "请输入用户名或绑定邮箱",
									onInput: n[8] ||= (e) => j.value = ""
								}, null, 40, Vx), [[pc, O.value]])])], 64)),
								d.value === "login" ? q("", !0) : (H(), U(J, { key: 1 }, [
									n[27] ||= G("label", { for: "email" }, "绑定邮箱", -1),
									G("div", Hx, [Y(F(yl), { size: 19 }), L(G("input", {
										id: "email",
										"onUpdate:modelValue": n[9] ||= (e) => f.value = e,
										type: "email",
										required: "",
										maxlength: "160",
										autocomplete: "email",
										placeholder: "name@example.com",
										onInput: E
									}, null, 544), [[pc, f.value]])]),
									n[28] ||= G("label", { for: "email-otp" }, "邮箱验证码", -1),
									G("div", {
										class: o(["code-card", g.value]),
										role: "status",
										"aria-live": "polite"
									}, [
										G("div", Ux, [G("strong", null, N(_.value), 1), G("span", null, N(v.value), 1)]),
										G("button", {
											type: "button",
											class: "code-send-btn",
											disabled: h.value || y.value > 0,
											onClick: D
										}, N(h.value ? "发送中…" : y.value > 0 ? y.value + "s 后重发" : "发送验证码"), 9, Wx),
										G("div", Gx, [G("i", { style: i({ width: y.value / 60 * 100 + "%" }) }, null, 4)])
									], 2),
									Y(F(sy), {
										ref_key: "otpInput",
										ref: m,
										id: "email-otp",
										modelValue: p.value,
										"onUpdate:modelValue": n[10] ||= (e) => p.value = e,
										maxlength: 6,
										pattern: F(cy),
										"aria-label": "6 位邮箱验证码",
										"container-class": "otp-grid",
										onInput: n[11] ||= (e) => j.value = ""
									}, {
										default: I(({ slots: e }) => [(H(!0), U(J, null, B(e, (e, t) => (H(), U("div", {
											key: t,
											class: o(["otp-box", {
												filled: !!e.char,
												active: e.isActive
											}])
										}, N(e.char || ""), 3))), 128))]),
										_: 1
									}, 8, ["modelValue", "pattern"])
								], 64)),
								G("label", Kx, N(d.value === "reset" ? "新密码" : "密码"), 1),
								G("div", qx, [
									Y(F(gl), { size: 19 }),
									L(G("input", {
										id: "pwd",
										"onUpdate:modelValue": n[12] ||= (e) => k.value = e,
										required: "",
										maxlength: "256",
										type: A.value ? "text" : "password",
										autocomplete: d.value === "login" ? "current-password" : "new-password",
										minlength: d.value === "login" ? 1 : 12,
										placeholder: d.value === "login" ? "请输入密码" : "至少 12 个字符",
										onInput: n[13] ||= (e) => j.value = ""
									}, null, 40, Jx), [[_c, k.value]]),
									G("button", {
										type: "button",
										class: "plain",
										"aria-label": A.value ? "隐藏密码" : "显示密码",
										onClick: n[14] ||= (e) => A.value = !A.value
									}, [(H(), W(Ar(A.value ? F(ol) : F(sl)), { size: 19 }))], 8, Yx)
								]),
								d.value === "login" ? q("", !0) : (H(), U(J, { key: 2 }, [n[29] ||= G("label", { for: "confirm-pwd" }, "确认密码", -1), G("div", Xx, [Y(F(gl), { size: 19 }), L(G("input", {
									id: "confirm-pwd",
									"onUpdate:modelValue": n[15] ||= (e) => ee.value = e,
									type: "password",
									autocomplete: "new-password",
									required: "",
									maxlength: "256",
									placeholder: "请再次输入密码",
									onInput: n[16] ||= (e) => j.value = ""
								}, null, 544), [[pc, ee.value]])])], 64)),
								j.value ? (H(), U("div", Zx, N(j.value), 1)) : q("", !0),
								G("button", {
									class: "enter",
									type: "submit",
									disabled: M.value
								}, [K(N(M.value ? "请稍候…" : d.value === "register" ? "验证邮箱并注册" : d.value === "reset" ? "重置密码" : "登录") + " ", 1), Y(F(Bc), { size: 19 })], 8, Qx)
							], 32)
						]),
						_: 1
					}, 8, ["value"])),
					n[32] ||= G("div", { class: "divider" }, "仅浏览学习内容", -1),
					G("a", $x, [n[30] ||= K("以访客身份进入问答 ", -1), Y(F(Bc), { size: 17 })]),
					b.value ? (H(), U("div", eS, [n[31] ||= G("svg", {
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
					})], -1), G("strong", null, N(x.value), 1)])) : q("", !0)
				]),
				_: 1
			}, 8, ["model-value"]),
			n[33] ||= G("small", { class: "login-foot" }, "仅供医学科普与教学使用", -1)
		]))], 2));
	}
}, [["__scopeId", "data-v-1cc2e6fa"]]), rS = 4, iS = [];
function aS(e, t, n = .9) {
	if (typeof window > "u") return;
	let r = Math.max(1, window.innerWidth), i = Math.max(1, window.innerHeight), a = Number.isFinite(e) ? e : r * .5, o = Number.isFinite(t) ? t : i * .45;
	iS.push({
		sx: a,
		sy: o,
		ux: Math.max(0, Math.min(1, a / r)),
		uy: Math.max(0, Math.min(1, 1 - o / i)),
		age: 0,
		strength: Math.max(.1, Math.min(1.3, n))
	}), iS.length > 8 && iS.shift();
}
function oS(e) {
	for (let t = iS.length - 1; t >= 0; t--) iS[t].age += e, iS[t].age > 3.5 && iS.splice(t, 1);
	return iS;
}
function sS(e) {
	return e === "biopulse" ? 1 : e === "prism" ? 2 : 0;
}
var cS = "\nstruct Uniforms {\n  res: vec2f,\n  mouse: vec2f,\n  time: f32,\n  dayMode: f32,\n  mode: f32,\n  bpm: f32,\n  ripples: array<vec4f, 4>,\n};\n@group(0) @binding(0) var<uniform> u: Uniforms;\n\nstruct VSOut {\n  @builtin(position) pos: vec4f,\n  @location(0) uv: vec2f,\n};\n\n@vertex\nfn vs_main(@builtin(vertex_index) idx: u32) -> VSOut {\n  var pts = array<vec2f, 3>(\n    vec2f(-1.0, -1.0),\n    vec2f(3.0, -1.0),\n    vec2f(-1.0, 3.0)\n  );\n  var out: VSOut;\n  out.pos = vec4f(pts[idx], 0.0, 1.0);\n  out.uv = pts[idx] * 0.5 + 0.5;\n  return out;\n}\n\nfn smin(a: f32, b: f32, k: f32) -> f32 {\n  let h = clamp(0.5 + 0.5 * (b - a) / max(0.001, k), 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfn square(x: f32) -> f32 { return x * x; }\n\nfn clinicalField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Serene medical porcelain + sky-cyan wash (Day) / calm obsidian sapphire (Night)\n  let l1 = vec2f(-0.46 + sin(t * 0.14) * 0.08, 0.34 + cos(t * 0.12) * 0.05);\n  let l2 = vec2f(0.48 + cos(t * 0.11) * 0.09, -0.28 + sin(t * 0.13) * 0.06);\n  let g1 = exp(-dot(p - l1, p - l1) * 1.35);\n  let g2 = exp(-dot(p - l2, p - l2) * 1.25);\n\n  let dayCol = vec3f(0.968, 0.980, 0.994)\n    + vec3f(-0.085, -0.020, 0.012) * g1\n    + vec3f(-0.040, -0.008, 0.010) * g2;\n\n  let nightCol = vec3f(0.026, 0.036, 0.072)\n    + vec3f(0.025, 0.095, 0.195) * g1\n    + vec3f(0.045, 0.065, 0.170) * g2;\n\n  return mix(nightCol, dayCol, day);\n}\n\nfn silkField(p: vec2f, t: f32, day: f32) -> vec3f {\n  // Sculpted studio glass-silk ribbons for Spatial Knowledge Graph\n  let s1 = sin(p.x * 1.75 + p.y * 0.90 + t * 0.18);\n  let s2 = cos(p.x * 1.20 - p.y * 1.55 - t * 0.14);\n  let fold1 = exp(-square((p.y + 0.16 * s1 - 0.10 * p.x) * 2.1));\n  let fold2 = exp(-square((p.y - 0.20 * s2 + 0.24 * p.x - 0.06) * 1.85));\n  let sheen = pow(clamp(0.5 + 0.5 * sin(p.x * 2.4 - p.y * 1.8 + s1 * 1.2 + t * 0.12), 0.0, 1.0), 3.0);\n\n  let dBg = vec3f(0.958, 0.974, 0.994);\n  var dCol = mix(dBg, vec3f(0.76, 0.89, 0.995), fold1 * 0.48);\n  dCol = mix(dCol, vec3f(0.68, 0.84, 0.99), fold2 * 0.26);\n  dCol = mix(dCol, vec3f(0.95, 0.97, 1.0), sheen * 0.22);\n\n  let nBg = vec3f(0.020, 0.028, 0.060);\n  var nCol = nBg + vec3f(0.06, 0.22, 0.50) * fold1 * 0.72 + vec3f(0.16, 0.18, 0.50) * fold2 * 0.46;\n  nCol += vec3f(0.10, 0.44, 0.72) * pow(fold1, 2.5) * 0.34;\n\n  return mix(nCol, dCol, day);\n}\n\nfn biopulseField(p: vec2f, m: vec2f, t: f32, day: f32) -> vec3f {\n  // SDF smooth-min liquid glass metaballs refracting a clean clinical telemetry field\n  let bp = fract(t * (u.bpm / 60.0));\n  let beat = exp(-square((bp - 0.15) * 10.0));\n\n  let c1 = vec2f(sin(t * 0.34) * 0.48, cos(t * 0.29) * 0.25);\n  let c2 = vec2f(cos(t * 0.26 + 1.5) * 0.58, sin(t * 0.31 + 0.7) * 0.28);\n  var d = length(p - m) - (0.16 + beat * 0.018);\n  d = smin(d, length(p - c1) - 0.21, 0.34);\n  d = smin(d, length(p - c2) - 0.18, 0.34);\n\n  let inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  let edge = exp(-abs(d) * 50.0);\n\n  let base = clinicalField(p, t, day);\n  let grid = abs(fract(p * 7.0 - 0.5) - 0.5);\n  let gridLine = 1.0 - smoothstep(0.0, 0.028, min(grid.x, grid.y));\n\n  // Subtle flowing cardiac wave ribbon\n  let x = fract(p.x * 0.55 - t * (u.bpm / 125.0));\n  let wv = exp(-square((x - 0.48) * 30.0)) * 0.18\n         - exp(-square((x - 0.52) * 34.0)) * 0.07\n         + exp(-square((x - 0.35) * 14.0)) * 0.035\n         + exp(-square((x - 0.67) * 11.0)) * 0.055;\n  let ecgGlow = exp(-abs(p.y + 0.06 - wv) * 36.0);\n\n  var col = base;\n  let gridTint = mix(vec3f(0.14, 0.85, 0.75), vec3f(0.00, 0.45, 0.85), day);\n  col += gridTint * gridLine * mix(0.065, 0.032, day);\n  col += mix(vec3f(0.18, 0.96, 0.78), vec3f(0.04, 0.55, 0.88), day) * ecgGlow * mix(0.24, 0.10, day);\n  col += mix(vec3f(0.35, 0.90, 0.92), vec3f(0.85, 0.95, 1.0), day) * edge * mix(0.28, 0.18, day);\n  col += mix(vec3f(0.05, 0.14, 0.24), vec3f(-0.02, 0.01, 0.03), day) * inside * 0.35;\n  return col;\n}\n\n@fragment\nfn fs_main(in: VSOut) -> @location(0) vec4f {\n  let asp = u.res.x / max(1.0, u.res.y);\n  let p0 = (in.uv - 0.5) * vec2f(asp, 1.0);\n  let m = (u.mouse - 0.5) * vec2f(asp, 1.0);\n\n  // Packed ripples have no gaps. Without displacement all three channels\n  // sample the same point, so evaluate the field just once.\n  if (u.ripples[0].w == 0.0) {\n    var base = vec3f(0.0);\n    if (u.mode > 1.5) {\n      base = silkField(p0, u.time, u.dayMode);\n    } else if (u.mode > 0.5) {\n      base = biopulseField(p0, m, u.time, u.dayMode);\n    } else {\n      base = clinicalField(p0, u.time, u.dayMode);\n    }\n    return vec4f(clamp(base, vec3f(0.0), vec3f(1.0)), 1.0);\n  }\n\n  // 4-source concentric water ripples with distance attenuation\n  var waveDisp = vec2f(0.0, 0.0);\n  var specSum = 0.0;\n  let lightDir = normalize(vec2f(-0.58, 0.81));\n\n  for (var i = 0; i < 4; i++) {\n    let rp = u.ripples[i];\n    if (rp.w > 0.001 && rp.z < 3.4) {\n      let c = (rp.xy - 0.5) * vec2f(asp, 1.0);\n      let diff = p0 - c;\n      let dist = length(diff);\n      let front = rp.z * 0.50;\n      let delta = dist - front;\n      let distAtten = exp(-dist * 2.2) / (1.0 + dist * dist * 5.2);\n      let timeAtten = exp(-rp.z * 0.78);\n      let env = exp(-delta * delta * 34.0) * distAtten * timeAtten * rp.w;\n      let dir = diff / max(0.001, dist);\n      let slope = cos(delta * 40.0) * env;\n      waveDisp += dir * slope * 0.095;\n      specSum += dot(dir, lightDir) * slope;\n    }\n  }\n\n  let p = p0 + waveDisp;\n  let ca = waveDisp * 0.36;\n  var col = vec3f(0.0);\n\n  if (u.mode > 1.5) {\n    let r = silkField(p + ca, u.time, u.dayMode).r;\n    let g = silkField(p, u.time, u.dayMode).g;\n    let b = silkField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  } else if (u.mode > 0.5) {\n    col = biopulseField(p, m, u.time, u.dayMode);\n  } else {\n    let r = clinicalField(p + ca, u.time, u.dayMode).r;\n    let g = clinicalField(p, u.time, u.dayMode).g;\n    let b = clinicalField(p - ca, u.time, u.dayMode).b;\n    col = vec3f(r, g, b);\n  }\n\n  col += vec3f(0.86, 0.94, 1.0) * max(0.0, specSum) * mix(0.32, 0.16, u.dayMode);\n  col -= vec3f(0.14, 0.24, 0.40) * max(0.0, -specSum) * mix(0.09, 0.055, u.dayMode);\n\n  return vec4f(clamp(col, vec3f(0.0), vec3f(1.0)), 1.0);\n}\n", lS = "#version 300 es\nout vec2 vUv;\nvoid main(){\n  vec2 pts[3] = vec2[3](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));\n  gl_Position = vec4(pts[gl_VertexID], 0.0, 1.0);\n  vUv = pts[gl_VertexID] * 0.5 + 0.5;\n}", uS = "#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 fragColor;\nuniform vec2 uRes, uMouse;\nuniform float uTime, uDay, uMode, uBpm;\nuniform vec4 uRipples[4];\n\nfloat smin(float a, float b, float k){\n  float h = clamp(0.5 + 0.5*(b-a)/max(0.001,k), 0.0, 1.0);\n  return mix(b, a, h) - k*h*(1.0-h);\n}\nfloat square(float x) { return x * x; }\n\nvec3 clinicalField(vec2 p, float t, float day){\n  vec2 l1 = vec2(-0.46 + sin(t*0.14)*0.08, 0.34 + cos(t*0.12)*0.05);\n  vec2 l2 = vec2(0.48 + cos(t*0.11)*0.09, -0.28 + sin(t*0.13)*0.06);\n  float g1 = exp(-dot(p-l1,p-l1)*1.35), g2 = exp(-dot(p-l2,p-l2)*1.25);\n  vec3 dayCol = vec3(0.968,0.980,0.994) + vec3(-0.085,-0.020,0.012)*g1 + vec3(-0.040,-0.008,0.010)*g2;\n  vec3 nightCol = vec3(0.026,0.036,0.072) + vec3(0.025,0.095,0.195)*g1 + vec3(0.045,0.065,0.170)*g2;\n  return mix(nightCol, dayCol, day);\n}\nvec3 silkField(vec2 p, float t, float day){\n  float s1 = sin(p.x*1.75 + p.y*0.90 + t*0.18);\n  float s2 = cos(p.x*1.20 - p.y*1.55 - t*0.14);\n  float f1 = exp(-square((p.y + 0.16*s1 - 0.10*p.x)*2.1));\n  float f2 = exp(-square((p.y - 0.20*s2 + 0.24*p.x - 0.06)*1.85));\n  float sh = pow(clamp(0.5 + 0.5*sin(p.x*2.4 - p.y*1.8 + s1*1.2 + t*0.12), 0.0, 1.0), 3.0);\n  vec3 dCol = mix(vec3(0.958,0.974,0.994), vec3(0.76,0.89,0.995), f1*0.48);\n  dCol = mix(dCol, vec3(0.68,0.84,0.99), f2*0.26);\n  dCol = mix(dCol, vec3(0.95,0.97,1.0), sh*0.22);\n  vec3 nCol = vec3(0.020,0.028,0.060) + vec3(0.06,0.22,0.50)*f1*0.72 + vec3(0.16,0.18,0.50)*f2*0.46 + vec3(0.10,0.44,0.72)*pow(f1,2.5)*0.34;\n  return mix(nCol, dCol, day);\n}\nvec3 biopulseField(vec2 p, vec2 m, float t, float day){\n  float bp = fract(t*(uBpm/60.0));\n  float beat = exp(-square((bp-0.15)*10.0));\n  float d = length(p-m) - (0.16 + beat*0.018);\n  d = smin(d, length(p - vec2(sin(t*0.34)*0.48, cos(t*0.29)*0.25)) - 0.21, 0.34);\n  d = smin(d, length(p - vec2(cos(t*0.26+1.5)*0.58, sin(t*0.31+0.7)*0.28)) - 0.18, 0.34);\n  float inside = 1.0 - smoothstep(-0.025, 0.015, d);\n  float edge = exp(-abs(d)*50.0);\n  vec3 col = clinicalField(p, t, day);\n  vec2 grid = abs(fract(p*7.0 - 0.5) - 0.5);\n  col += mix(vec3(0.14,0.85,0.75), vec3(0.00,0.45,0.85), day) * (1.0 - smoothstep(0.0,0.028,min(grid.x,grid.y))) * mix(0.065,0.032,day);\n  float x = fract(p.x*0.55 - t*(uBpm/125.0));\n  float wv = exp(-square((x-0.48)*30.0))*0.18 - exp(-square((x-0.52)*34.0))*0.07 + exp(-square((x-0.35)*14.0))*0.035 + exp(-square((x-0.67)*11.0))*0.055;\n  col += mix(vec3(0.18,0.96,0.78), vec3(0.04,0.55,0.88), day) * exp(-abs(p.y+0.06-wv)*36.0) * mix(0.24,0.10,day);\n  col += mix(vec3(0.35,0.90,0.92), vec3(0.85,0.95,1.0), day) * edge * mix(0.28,0.18,day);\n  col += mix(vec3(0.05,0.14,0.24), vec3(-0.02,0.01,0.03), day) * inside * 0.35;\n  return col;\n}\nvoid main(){\n  float asp = uRes.x / max(1.0, uRes.y);\n  vec2 p0 = (vUv - 0.5)*vec2(asp, 1.0);\n  vec2 m = (uMouse - 0.5)*vec2(asp, 1.0);\n  if (uRipples[0].w == 0.0) {\n    vec3 base;\n    if (uMode > 1.5) base = silkField(p0,uTime,uDay);\n    else if (uMode > 0.5) base = biopulseField(p0,m,uTime,uDay);\n    else base = clinicalField(p0,uTime,uDay);\n    fragColor = vec4(clamp(base, 0.0, 1.0), 1.0);\n    return;\n  }\n  vec2 waveDisp = vec2(0.0); float specSum = 0.0;\n  vec2 ld = normalize(vec2(-0.58, 0.81));\n  for(int i=0;i<4;i++){\n    vec4 rp = uRipples[i];\n    if(rp.w > 0.001 && rp.z < 3.4){\n      vec2 c = (rp.xy - 0.5)*vec2(asp, 1.0);\n      vec2 diff = p0 - c; float dist = length(diff);\n      float delta = dist - rp.z*0.50;\n      float env = exp(-delta*delta*34.0)*(exp(-dist*2.2)/(1.0+dist*dist*5.2))*exp(-rp.z*0.78)*rp.w;\n      vec2 dir = diff / max(0.001, dist);\n      float slope = cos(delta*40.0)*env;\n      waveDisp += dir*slope*0.095; specSum += dot(dir, ld)*slope;\n    }\n  }\n  vec2 p = p0 + waveDisp; vec2 ca = waveDisp*0.36;\n  vec3 col;\n  if(uMode > 1.5){\n    col = vec3(silkField(p+ca,uTime,uDay).r, silkField(p,uTime,uDay).g, silkField(p-ca,uTime,uDay).b);\n  } else if(uMode > 0.5){\n    col = biopulseField(p, m, uTime, uDay);\n  } else {\n    col = vec3(clinicalField(p+ca,uTime,uDay).r, clinicalField(p,uTime,uDay).g, clinicalField(p-ca,uTime,uDay).b);\n  }\n  col += vec3(0.86,0.94,1.0)*max(0.0,specSum)*mix(0.32,0.16,uDay);\n  col -= vec3(0.14,0.24,0.40)*max(0.0,-specSum)*mix(0.09,0.055,uDay);\n  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);\n}";
async function dS(e, t = {}) {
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
		u || (o += n, oS(n));
		let d = 1 - .92 ** (n * 60);
		r.mx += (r.tx - r.mx) * d, r.my += (r.ty - r.my) * d, l(), u || (a = requestAnimationFrame(g));
	}
	if (typeof navigator < "u" && navigator.gpu) {
		let t;
		try {
			let a = await navigator.gpu.requestAdapter();
			if (a && !i) {
				t = await a.requestDevice();
				let s = navigator.gpu.getPreferredCanvasFormat(), c = t.createShaderModule({ code: cS }), u = await t.createRenderPipelineAsync({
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
						f[0] = e.width, f[1] = e.height, f[2] = r.mx, f[3] = r.my, f[4] = o, f[5] = +!n.dark, f[6] = sS(n.mode), f[7] = n.bpm;
						let s = Math.max(0, iS.length - rS);
						for (let e = 0; e < rS; e++) {
							let t = 8 + e * 4, n = iS[s + e];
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
		t(_.VERTEX_SHADER, lS), t(_.FRAGMENT_SHADER, uS), _.linkProgram(a), _.useProgram(a);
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
			_.uniform2f(s.res, e.width, e.height), _.uniform2f(s.mouse, r.mx, r.my), _.uniform1f(s.time, o), _.uniform1f(s.day, +!n.dark), _.uniform1f(s.mode, sS(n.mode)), _.uniform1f(s.bpm, n.bpm);
			let t = Math.max(0, iS.length - rS);
			for (let e = 0; e < rS; e++) {
				let n = iS[t + e];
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
var fS = /*#__PURE__*/ gx({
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
		}), La(async () => {
			if (!i.value) return;
			let e = { ...n }, t = await dS(i.value, e);
			o ? t.destroy() : (a = t, Object.keys(e).some((t) => e[t] !== n[t]) && a.setOptions(n), r("renderer", a.renderer));
		}), Va(() => {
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
var pS = String.raw, mS = (() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), hS = typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), gS = typeof matchMedia < "u" ? matchMedia("(prefers-reduced-motion: reduce)") : null, _S = "--_number-flow-d-opacity", vS = "--_number-flow-d-width", yS = "--_number-flow-dx", bS = "--_number-flow-d", xS = (() => {
	try {
		return CSS.registerProperty({
			name: _S,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: yS,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: vS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: bS,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})(), SS = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", CS = `calc(${SS} * 2)`, wS = "var(--number-flow-mask-width, 0.5em)", TS = `calc(${wS} / var(--scale-x))`, ES = "#000 0, transparent 71%", DS = pS`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${vS}) / var(--width));transform:translateX(var(${yS})) scaleX(var(--scale-x));margin:0 calc(-1 * ${wS});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${TS},#000 calc(100% - ${TS}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${CS},#000 calc(100% - ${CS}),transparent 100% ),radial-gradient(at bottom right,${ES}),radial-gradient(at bottom left,${ES}),radial-gradient(at top left,${ES}),radial-gradient(at top right,${ES});-webkit-mask-size:100% calc(100% - ${CS} * 2),calc(100% - ${TS} * 2) 100%,${TS} ${CS},${TS} ${CS},${TS} ${CS},${TS} ${CS};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${SS} ${wS};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${yS})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${bS})}.digit__num,.number .section::after{padding:${SS} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${_S}))}`, OS = typeof HTMLElement < "u" ? HTMLElement : class {};
pS`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${SS} 0}.symbol{white-space:pre}`;
var kS = (e, t, n) => {
	let r = document.createElement(e), [i, a] = Array.isArray(t) ? [void 0, t] : [t, n];
	return i && Object.assign(r, i), a?.forEach((e) => r.appendChild(e)), r;
}, AS = (e, t) => t === "left" ? e.offsetLeft : ((e.offsetParent instanceof HTMLElement ? e.offsetParent : null)?.offsetWidth ?? 0) - e.offsetWidth - e.offsetLeft, jS = (e) => e.offsetWidth > 0 && e.offsetHeight > 0, MS = (e, t) => {
	typeof HTMLElement < "u" && typeof customElements < "u" && !customElements.get(e) && customElements.define(e, t);
};
function NS(e, t, { reverse: n = !1 } = {}) {
	let r = e.length;
	for (let i = n ? r - 1 : 0; n ? i >= 0 : i < r; n ? i-- : i++) t(e[i], i);
}
function PS(e, t, n, r) {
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
var FS = hS && mS && xS, IS = class extends OS {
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
			this._data = e, this.computedTrend = typeof this.trend == "function" ? this.trend(c.value, s) : this.trend, this.computedAnimated = FS && this._animated && (!this.respectMotionPreference || !((t = gS) != null && t.matches)) && jS(this) && this.ownerDocument.visibilityState === "visible", (n = this.plugins) == null || n.forEach((t) => t.onUpdate?.call(t, e, c, this)), this.batched || this.willUpdate(), this._pre.update(r), this._num.update({
				integer: i,
				fraction: a
			}), this._post.update(o), this.batched || this.didUpdate();
		} else {
			this._data = e, this.attachShadow({ mode: "open" });
			try {
				this._internals ??= this.attachInternals(), this._internals.role = "img";
			} catch {}
			let t = document.createElement("style");
			this.nonce && (t.nonce = this.nonce), t.textContent = DS, this.shadowRoot.appendChild(t), this._pre = new BS(this, r, {
				justify: "right",
				part: "left"
			}), this.shadowRoot.appendChild(this._pre.el), this._num = new LS(this, i, a), this.shadowRoot.appendChild(this._num.el), this._post = new BS(this, o, {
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
		this._preUpdated = FS && this._animated && (!this.respectMotionPreference || !((e = gS) != null && e.matches)) && this.ownerDocument.visibilityState === "visible", this._preUpdated && (this._pre.willUpdate(), this._num.willUpdate(), this._post.willUpdate());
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
IS.defaultProps = {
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
var LS = class {
	constructor(e, t, n, { className: r, ...i } = {}) {
		this.flow = e, this._integer = new zS(e, t, {
			justify: "right",
			part: "integer"
		}), this._fraction = new zS(e, n, {
			justify: "left",
			part: "fraction"
		}), this._inner = kS("span", { className: "number__inner" }, [this._integer.el, this._fraction.el]), this.el = kS("span", {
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
			[yS]: [`${t}px`, "0px"],
			[vS]: [r, 0]
		}, {
			...this.flow.transformTiming,
			composite: "accumulate"
		});
	}
}, RS = class {
	constructor(e, t, { justify: n, className: r, ...i }, a) {
		this.flow = e, this.children = /* @__PURE__ */ new Map(), this.onCharRemove = (e) => () => {
			this.children.delete(e);
		}, this.justify = n;
		let o = t.map((e) => this.addChar(e).el);
		this.el = kS("span", {
			...i,
			className: `section section--justify-${n} ${r ?? ""}`
		}, a ? a(o) : o);
	}
	addChar(e, { startDigitsAtZero: t = !1, ...n } = {}) {
		let r = e.type === "integer" || e.type === "fraction" ? new US(this, e.type, t ? 0 : e.value, e.pos, {
			...n,
			onRemove: this.onCharRemove(e.key)
		}) : new WS(this, e.type, e.value, {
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
			e.el.style.top = `${e.el.offsetTop}px`, e.el.style[this.justify] = `${AS(e.el, this.justify)}px`;
		}), e.forEach((e) => {
			e.el.setAttribute("inert", ""), e.present = !1;
		});
	}
	addNewAndUpdateExisting(e) {
		let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = this.justify === "left", i = r ? "prepend" : "append";
		if (NS(e, (e) => {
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
}, zS = class extends RS {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n), this.unpop(n);
		}), this.addNewAndUpdateExisting(e), t.forEach((e) => {
			e instanceof US && e.update(0);
		}), this.pop(t);
	}
}, BS = class extends RS {
	update(e) {
		let t = /* @__PURE__ */ new Map();
		this.children.forEach((n, r) => {
			e.find((e) => e.key === r) || t.set(r, n);
		}), this.pop(t), this.addNewAndUpdateExisting(e);
	}
}, VS = class {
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
			this.el.style.setProperty("--_number-flow-d-opacity", e ? "0" : "-.999"), this.el.animate({ [_S]: e ? [-.9999, 0] : [.999, 0] }, {
				...this.flow.opacityTiming,
				composite: "accumulate"
			}), e ? this.flow.removeEventListener("animationsfinish", this._remove) : this.flow.addEventListener("animationsfinish", this._remove, { once: !0 });
		}
	}
}, HS = class extends VS {
	constructor(e, t, n, r) {
		super(e.flow, n, r), this.section = e, this.value = t, this.el = n;
	}
}, US = class extends HS {
	constructor(e, t, n, r, i) {
		let a = (e.flow.digits?.[r]?.max ?? 9) + 1, o = Array.from({ length: a }).map((e, t) => {
			let r = kS("span", { className: "digit__num" }, [document.createTextNode(String(t))]);
			return t !== n && r.setAttribute("inert", ""), r.style.setProperty("--n", String(t)), r;
		}), s = kS("span", {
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
}, WS = class extends HS {
	constructor(e, t, n, r) {
		let i = kS("span", {
			className: "symbol__value",
			textContent: n
		});
		super(e, n, kS("span", {
			part: `symbol ${t}`,
			className: "symbol"
		}, [i]), r), this.type = t, this._children = /* @__PURE__ */ new Map(), this._onChildRemove = (e) => () => {
			this._children.delete(e);
		}, this._children.set(n, new VS(this.flow, i, { onRemove: this._onChildRemove(n) }));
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
				let t = kS("span", {
					className: "symbol__value",
					textContent: e
				});
				this.el.appendChild(t), this._children.set(e, new VS(this.flow, t, {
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
var GS = String.raw;
(() => {
	try {
		document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
	} catch {
		return !1;
	}
	return !0;
})(), typeof CSS < "u" && CSS.supports && CSS.supports("line-height", "mod(1,1)"), typeof matchMedia < "u" && matchMedia("(prefers-reduced-motion: reduce)");
var KS = "--_number-flow-d-opacity", qS = "--_number-flow-d-width", JS = "--_number-flow-dx", YS = "--_number-flow-d";
(() => {
	try {
		return CSS.registerProperty({
			name: KS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: JS,
			syntax: "<length>",
			inherits: !0,
			initialValue: "0px"
		}), CSS.registerProperty({
			name: qS,
			syntax: "<number>",
			inherits: !1,
			initialValue: "0"
		}), CSS.registerProperty({
			name: YS,
			syntax: "<number>",
			inherits: !0,
			initialValue: "0"
		}), !0;
	} catch {
		return !1;
	}
})();
var XS = "round(nearest, calc(var(--number-flow-mask-height, 0.25em) / 2), 1px)", ZS = `calc(${XS} * 2)`, QS = "var(--number-flow-mask-width, 0.5em)", $S = `calc(${QS} / var(--scale-x))`, eC = "#000 0, transparent 71%", tC = GS`:host{display:inline-block;direction:ltr;white-space:nowrap;isolation:isolate;line-height:1}.number,.number__inner{display:inline-block;transform-origin:left top}:host([data-will-change]) :is(.number,.number__inner,.section,.digit,.digit__num,.symbol){will-change:transform}.number{--scale-x:calc(1 + var(${qS}) / var(--width));transform:translateX(var(${JS})) scaleX(var(--scale-x));margin:0 calc(-1 * ${QS});position:relative;-webkit-mask-image:linear-gradient(to right,transparent 0,#000 ${$S},#000 calc(100% - ${$S}),transparent ),linear-gradient(to bottom,transparent 0,#000 ${ZS},#000 calc(100% - ${ZS}),transparent 100% ),radial-gradient(at bottom right,${eC}),radial-gradient(at bottom left,${eC}),radial-gradient(at top left,${eC}),radial-gradient(at top right,${eC});-webkit-mask-size:100% calc(100% - ${ZS} * 2),calc(100% - ${$S} * 2) 100%,${$S} ${ZS},${$S} ${ZS},${$S} ${ZS},${$S} ${ZS};-webkit-mask-position:center,center,top left,top right,bottom right,bottom left;-webkit-mask-repeat:no-repeat}.number__inner{padding:${XS} ${QS};transform:scaleX(calc(1 / var(--scale-x))) translateX(calc(-1 * var(${JS})))}:host > :not(.number){z-index:5}.section,.symbol{display:inline-block;position:relative;isolation:isolate}.section::after{content:'\200b';display:inline-block}.section--justify-left{transform-origin:center left}.section--justify-right{transform-origin:center right}.section > [inert],.symbol > [inert]{margin:0 !important;position:absolute !important;z-index:-1}.digit{display:inline-block;position:relative;--c:var(--current) + var(${YS})}.digit__num,.number .section::after{padding:${XS} 0}.digit__num{display:inline-block;--offset-raw:mod(var(--length) + var(--n) - mod(var(--c),var(--length)),var(--length));--offset:calc( var(--offset-raw) - var(--length) * round(down,var(--offset-raw) / (var(--length) / 2),1) );--y:clamp(-100%,var(--offset) * 100%,100%);transform:translateY(var(--y))}.digit__num[inert]{position:absolute;top:0;left:50%;transform:translateX(-50%) translateY(var(--y))}.digit:not(.is-spinning) .digit__num[inert]{display:none}.symbol__value{display:inline-block;mix-blend-mode:plus-lighter;white-space:pre}.section--justify-left .symbol > [inert]{left:0}.section--justify-right .symbol > [inert]{right:0}.animate-presence{opacity:calc(1 + var(${KS}))}`, nC = GS`:host{display:inline-block;direction:ltr;white-space:nowrap;line-height:1}span{display:inline-block}:host([data-will-change]) span{will-change:transform}.number,.digit{padding:${XS} 0}.symbol{white-space:pre}`, rC = (e = "") => GS`:where(number-flow${e}){line-height:1}number-flow${e} > span{font-kerning:none;display:inline-block;padding:${ZS} 0}`, iC = (e) => [
	nC,
	rC(e),
	tC
], aC = Symbol(), oC = [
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
], sC = /* @__PURE__ */ z({
	inheritAttrs: !1,
	__name: "index",
	props: {
		transformTiming: { default: () => IS.defaultProps.transformTiming },
		spinTiming: { default: () => IS.defaultProps.spinTiming },
		opacityTiming: { default: () => IS.defaultProps.opacityTiming },
		animated: {
			type: Boolean,
			default: () => IS.defaultProps.animated
		},
		respectMotionPreference: {
			type: Boolean,
			default: () => IS.defaultProps.respectMotionPreference
		},
		trend: {
			type: [Number, Function],
			default: () => IS.defaultProps.trend
		},
		plugins: { default: () => IS.defaultProps.plugins },
		digits: { default: () => IS.defaultProps.digits },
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
		let i = n, a = X(() => new Intl.NumberFormat(e.locales, e.format)), o = X(() => PS(e.value, a.value, e.prefix, e.suffix)), s = Xn(aC, void 0);
		return s?.(r, o), (e, t) => (H(), U("number-flow-vue", Bi({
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
		}), null, 16, oC));
	}
});
iC("-vue"), MS("number-flow-vue", IS), Z(), rd();
var cC = { class: "palette-search" }, lC = {
	key: 0,
	role: "status"
}, uC = /*#__PURE__*/ gx({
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
		let i = X(() => t.groups.flatMap(([e, t]) => t.filter(([t, n]) => (n + " " + e + " " + t).includes(r.value.trim().toLowerCase())).map(([t, n, r]) => ({
			key: t,
			title: n,
			icon: r,
			group: e
		}))));
		Yu(["k", "K"], (e) => {
			!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.isComposing || e.defaultPrevented || document.querySelector("dialog[open]") || (e.preventDefault(), e.repeat || (n.value = !n.value));
		});
		function a(e) {
			n.value = !1, location.assign(t.href(e));
		}
		return (e, t) => (H(), W(F(xp), {
			open: n.value,
			"onUpdate:open": t[1] ||= (e) => n.value = e
		}, {
			default: I(() => [Y(F(Am), {
				class: "plain",
				"aria-label": "搜索页面",
				title: "搜索页面 (Ctrl / ⌘ K)"
			}, {
				default: I(() => [Y(F(Ml), { size: 19 })]),
				_: 1
			}), Y(F(Om), null, {
				default: I(() => [Y(F(Em), { class: "palette-overlay" }), Y(F(wm), {
					class: "palette",
					"aria-describedby": void 0
				}, {
					default: I(() => [Y(F(km), { class: "palette-title" }, {
						default: I(() => [...t[2] ||= [K("快速跳转", -1)]]),
						_: 1
					}), Y(F(vh), { "onUpdate:modelValue": a }, {
						default: I(() => [
							G("div", cC, [
								Y(F(Ml), { size: 19 }),
								Y(F(bh), {
									modelValue: r.value,
									"onUpdate:modelValue": t[0] ||= (e) => r.value = e,
									"auto-focus": "",
									"aria-label": "页面名称",
									placeholder: "搜索页面或分组…"
								}, null, 8, ["modelValue"]),
								Y(F(Sp), {
									class: "plain",
									"aria-label": "关闭搜索"
								}, {
									default: I(() => [Y(F(Kl), { size: 18 })]),
									_: 1
								})
							]),
							Y(F(yh), {
								class: "palette-list",
								"aria-label": "可访问页面"
							}, {
								default: I(() => [(H(!0), U(J, null, B(i.value, (e) => (H(), W(F(wh), {
									key: e.key,
									value: e.key,
									class: "palette-item"
								}, {
									default: I(() => [
										(H(), W(Ar(e.icon), { size: 17 })),
										K(" " + N(e.title), 1),
										G("small", null, N(e.group), 1)
									]),
									_: 2
								}, 1032, ["value"]))), 128))]),
								_: 1
							}),
							i.value.length ? q("", !0) : (H(), U("p", lC, "没有匹配的页面"))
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
function dC() {
	return typeof document < "u" && document.documentElement.classList.contains("still") ? !0 : typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : !1;
}
function fC(e, t = 175, n = 520) {
	let r = Math.max(0, Number(e) || 0);
	return 1 / (1 + (r / t) ** 1.85) * Math.exp(-r / n);
}
function pC(e = ".panel, .db-widget") {
	if (typeof window > "u") return () => {};
	let t = 0, n = null, r = /* @__PURE__ */ new WeakSet(), i = () => {
		if (t = 0, !n || dC()) return;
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
function mC(e, t = 2.8) {
	if (!e || typeof window > "u") return () => {};
	let n = 0, r = 0, i = 0, a = 0, o = 0, s = 0, c = 0, l = 0, u = !1;
	function d(t) {
		let f = Math.min(.032, Math.max(.001, (t - l) / 1e3));
		if (l = t, dC()) {
			e.style.transform = "", c = 0;
			return;
		}
		i += (-190 * (n - o) - 17 * i) * f, a += (-190 * (r - s) - 17 * a) * f, n += i * f, r += a * f;
		let p = Math.abs(n - o) < .015 && Math.abs(r - s) < .015 && Math.abs(i) < .05 && Math.abs(a) < .05;
		p && (n = o, r = s, i = a = 0), p && !u ? (e.style.transform = "", c = 0) : (e.style.transform = `perspective(1050px) rotateX(${n.toFixed(2)}deg) rotateY(${r.toFixed(2)}deg) translateZ(0)`, c = p ? 0 : requestAnimationFrame(d));
	}
	let f = (n) => {
		if (dC()) return;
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
var hC = /[\u0000-\u001f\u007f]/;
function gC(e) {
	if (typeof e != "string" || hC.test(e)) return "";
	let t = e.trim();
	if (!t) return "";
	try {
		let e = new URL(t);
		return e.protocol !== "https:" || !e.hostname || e.username || e.password ? "" : e.href;
	} catch {
		return "";
	}
}
function _C(e) {
	if (typeof e != "string" || hC.test(e)) return "";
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
function vC(e) {
	return encodeURIComponent(JSON.stringify([
		e.from,
		e.predicate,
		e.to,
		e.support
	]));
}
function yC(e, t) {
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
function bC(e, t, n, r) {
	let { nodes: i, box: a } = yC(t, e.clientWidth < 520), o = [...i.values()], s = a.slice(), c = t.root, l = null, u = () => e.setAttribute("viewBox", s.join(" "));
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
			proof: n.has(vC(e))
		};
	});
	e.innerHTML = `<defs>${d.map((e, t) => `<marker id="tip${t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10Z" fill="${e}"/></marker>`).join("")}</defs>
    <g class="water-ripples"></g>
    ${f.map((e) => `<g class="map-edge${e.proof ? " proof" : ""}" data-line="${e.i}"><title>${Qb(Bb(e.from) + " · " + e.predicate + " → " + Bb(e.to))}</title><path/><path class="hit"/>${e.proof ? "<g class=\"step\"><circle r=\"11\" fill=\"#bc630d\"/><text y=\"5\" text-anchor=\"middle\" fill=\"white\">" + ([...n].indexOf(vC(e)) + 1) + "</text></g>" : ""}</g>`).join("")}
    ${o.map((e) => `<g data-node="${Qb(e.id)}" class="map-node level-${e.depth}" tabindex="0" role="button" aria-label="${Qb(e.name)}">
    <title>${Qb(e.kind + " · " + e.name)}</title><rect x="${-e.w / 2}" y="-21" width="${e.w}" height="42" rx="14"/><text text-anchor="middle" y="5">${Qb(e.name.length > 9 ? e.name.slice(0, 8) + "…" : e.name)}</text></g>`).join("")}`;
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
		if (_ = 0, !e.isConnected || dC()) {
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
					let e = fC(s, 165, 480), t = Math.exp(-(c * c) / 6272), r = 920 * e * t * Math.cos(c / 56 * 1.8);
					g[i].vx += a / s * r * n, g[i].vy += o / s * r * n;
				}
			}), h) {
				let e = fC(r, 180, 520) * Math.exp(-t.age * .7);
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
		dC() || (aS(n, r, .92), y.push({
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
	Zb("#zoomIn").onclick = () => T(.8), Zb("#zoomOut").onclick = () => T(1.25), Zb("#fitMap").onclick = () => bC(e, t, n, r), e.onkeydown = (e) => {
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
function xC(e) {
	let t = e.expansion;
	if (!t) return "";
	let n = t.rounds.map((e, t) => {
		let n = [...new Set(e.added.map((e) => e.term))].map(Qb);
		return `<li>第 ${t + 1} 轮　${n.length ? "通过 " + n.join("、") + " 补入 " + e.added.length + " 段" : "未发现新段落"} · 备选 ${e.offered?.length || 0} 段</li>`;
	}).join("");
	return `<div class="line"><small>${e.fusion ? "文档与图谱合并 · " : ""}SAG2 词项扩展 · ${{
		local_rules: "本地规则评分",
		seeds: "模型评分",
		rule_rerank: "规则评分与重排",
		trained: "模型评分与重排"
	}[t.judge]}${t.reason === "model_unavailable" ? "（模型不可用）" : t.reason === "outside_training_scope" ? "（非关系题）" : ""}</small><ol><li>首轮选取 ${t.initial.length} 段</li>${n}${(t.joins || []).map((e) => "<li>关系补查 · " + Qb(Bb(e.from)) + " → " + Qb(e.predicate) + " → " + Qb(Bb(e.to)) + "</li>").join("")}${t.endpoint ? "<li>终点补查 · " + Qb(Bb(t.endpoint.entity)) + " · " + (t.endpoint.added ? "已补入直接证据" : "没有符合条件的段落") + "</li>" : ""}</ol>${e.chain ? ex(e.chain.complete ? "关系与解释均有出处" : "证据链不完整") : ""}${t.scores ? `<details><summary>段落排序与得分</summary><p class="muted">分数只用于排序。点击编号可回看本次检索的段落。</p><ol>${t.final.map((e) => `<li><button type="button" class="textbtn" data-ref="${Qb(e)}">${Qb(e.slice(0, 8))}…${Qb(e.slice(e.lastIndexOf(".")))}</button>　${t.scores[e].toFixed(4)}</li>`).join("")}</ol></details>` : ""}</div>`;
}
function SC(e) {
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
function CC(e) {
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
	return e.decision?.mode && r.push((n[e.decision.reason] || "检索决策") + " · " + (t[e.decision.mode] || e.decision.mode)), e.decision?.model_choice && r.push("JEV 建议 " + e.decision.model_choice.toUpperCase() + "，置信度 " + (100 * e.decision.confidence).toFixed(1) + "%"), e.vectors && r.push("WeMM 已索引 " + e.vectors.indexed + " / " + e.vectors.total + " 段，召回 " + (e.vectors.candidates || 0) + " 段"), Number.isFinite(e.decision_ms) && r.push("决策耗时 " + e.decision_ms + " ms"), e.decision?.scores && r.push("各路径选路得分（已扣除检索成本权重） " + Object.entries(e.decision.scores).map(([e, n]) => t[e] + " " + n.toFixed(3)).join(" / ")), e.reused?.length && r.push("复用首轮" + e.reused.map((e) => e === "graph" ? "图谱" : "文档").join("、") + "候选"), e.gap === "unsupported_aspect" && r.push("已发布摘要缺少该属性，停止换路"), r.length ? "<p class=\"muted\">" + Qb(r.join("。")) + "</p>" : "";
}
function wC(e) {
	let t = (e) => new Set(e.claims.flatMap((e) => e.citations)), n = t(e.rag), r = t(e.sag), i = e.hybrid && t(e.hybrid), a = [...n].filter((e) => r.has(e) && (!i || i.has(e))).length, o = (e, t, n) => {
		let r = t.subanswers || [t];
		return `<tr><th scope="row">${e}</th><td>${r.filter((e) => e.status === "answered").length}/${r.length}</td><td>${n.size}</td><td>${Qb(t.trace.retrieval_ms ?? "—")}</td><td>${Qb(t.trace.elapsed_ms)}</td></tr>`;
	};
	return `<section class="panel compare-panel"><div class="spread"><h2>同题对照</h2>${ex("共同引用 " + a + " 段")}</div>
 <div class="table-scroll"><table><thead><tr><th>方式</th><th>已答 / 总项</th><th>直接引用</th><th>检索 ms</th><th>总计 ms</th></tr></thead>
 <tbody>${o("文档 RAG", e.rag, n)}${o("图谱 SAG", e.sag, r)}${i ? o("组合检索", e.hybrid, i) : ""}</tbody></table></div>
 <small>同一批已发布资料，引用按原文段落去重。各路共享相同的首轮候选，表中耗时包含复用效果。独立测速请分开运行。</small></section>`;
}
// src/Wave.vue
Z();
var TC = ["viewBox"], EC = ["d", "stroke"], DC = ["x", "y"], OC = ["transform"], kC = ["d"], AC = {
	x: "4",
	y: "-13",
	"font-weight": "600",
	fill: "currentColor"
}, jC = ["d"], MC = ["points"], NC = ["d"], PC = ["x", "height"], FC = {
	key: 2,
	"pointer-events": "none"
}, IC = ["d"], LC = ["cx", "cy"], RC = ["transform"], zC = {
	x: "10",
	y: "19",
	"font-size": "14",
	fill: "var(--paper)"
}, BC = /*#__PURE__*/ gx({
	__name: "Wave",
	props: {
		wave: Object,
		indices: Array,
		mini: Boolean,
		playing: Boolean
	},
	setup(e) {
		let t = e, n = t.mini ? 62 : 112, r = t.mini ? 320 : 820, a = t.mini ? 0 : 54, s = r - a - 10, c = t.mini ? 360 : 1e3, l = X(() => Math.max(.6, ...t.indices.map((e) => Math.max(...t.wave.values[e].slice(0, c).map(Math.abs))))), u = X(() => t.mini ? 23 / l.value : 42 / Math.ceil(l.value)), d = X(() => t.indices.map((e) => ({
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
		return (t, c) => (H(), U("svg", {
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
			e.mini ? q("", !0) : (H(), U(J, { key: 0 }, [(H(), U(J, null, B(51, (t, r) => G("path", {
				key: r,
				d: "M" + (F(a) + s * r / 50) + " 1v" + F(n) * e.indices.length,
				stroke: r % 5 ? "var(--shade)" : "var(--line)"
			}, null, 8, EC)), 64)), (H(), U(J, null, B(11, (t, r) => G("text", {
				key: "tick" + r,
				x: F(a) + r * s / 10,
				y: F(n) * e.indices.length + 17,
				"font-size": "12",
				"text-anchor": "middle",
				fill: "var(--muted)"
			}, N(r) + "s ", 9, DC)), 64))], 64)),
			(H(!0), U(J, null, B(d.value, (t, r) => (H(), U("g", {
				key: t.name,
				transform: "translate(0," + F(n) * (r + .5) + ")"
			}, [e.mini ? q("", !0) : (H(), U(J, { key: 0 }, [
				G("path", {
					d: "M" + F(a) + " 0h" + s,
					stroke: "var(--line)"
				}, null, 8, kC),
				G("text", AC, N(t.name), 1),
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
				}, null, 8, jC)
			], 64)), G("polyline", {
				pathLength: "1",
				points: t.points,
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.75",
				"stroke-linejoin": "round"
			}, null, 8, MC)], 8, OC))), 128)),
			!f.value && (e.playing || e.mini) ? (H(), U("g", {
				key: 1,
				class: "sweep",
				style: i({ "--distance": s + "px" })
			}, [G("path", {
				d: "M" + F(a) + " 0v" + F(n) * e.indices.length,
				opacity: ".68",
				stroke: "currentColor",
				"stroke-width": "2"
			}, null, 8, NC), G("rect", {
				x: F(a) - 15,
				width: "15",
				height: F(n) * e.indices.length,
				fill: "currentColor",
				opacity: ".08"
			}, null, 8, PC)], 4)) : q("", !0),
			f.value ? (H(), U("g", FC, [
				G("path", {
					d: "M" + f.value.x + " 0v" + F(n) * e.indices.length,
					stroke: "currentColor",
					"stroke-dasharray": "4 3"
				}, null, 8, IC),
				G("circle", {
					cx: f.value.x,
					cy: (f.value.index + .5) * F(n) - f.value.v * u.value,
					r: "4",
					fill: "currentColor"
				}, null, 8, LC),
				G("g", { transform: "translate(" + Math.min(f.value.x + 5, 622) + "," + (f.value.index * F(n) + 3) + ")" }, [c[2] ||= G("rect", {
					width: "194",
					height: "28",
					rx: "7",
					fill: "var(--ink)"
				}, null, -1), G("text", zC, N(f.value.lead) + "　" + N(f.value.t) + " s　" + N(f.value.v.toFixed(3)) + " mV ", 1)], 8, RC)
			])) : q("", !0)
		], 42, TC));
	}
}, [["__scopeId", "data-v-bb1e1932"]]);
// src/Heart.vue
Z();
var VC = {
	class: "art",
	"aria-hidden": "true"
}, HC = {
	viewBox: "0 0 420 340",
	role: "presentation"
}, UC = { transform: "translate(43 0)" }, WC = { class: "heart" }, GC = { "clip-path": "url(#vent)" }, KC = ["d"], qC = {
	fill: "none",
	"stroke-linecap": "round"
}, JC = ["d", "stroke-width"], YC = ["d", "stroke-width"], XC = /*#__PURE__*/ gx({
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
		return (e, n) => (H(), U("div", VC, [(H(), U("svg", HC, [n[5] ||= Ii("<defs data-v-1df0be43><linearGradient id=\"muscle\" x2=\".85\" y2=\".8\" data-v-1df0be43><stop stop-color=\"#f3f7ff\" data-v-1df0be43></stop><stop offset=\".28\" stop-color=\"#a6b9ff\" data-v-1df0be43></stop><stop offset=\".55\" stop-color=\"#8481f5\" data-v-1df0be43></stop><stop offset=\".84\" stop-color=\"#5249d6\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#9297fd\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"aorta\" x1=\".1\" x2=\"1\" y1=\".3\" y2=\".6\" data-v-1df0be43><stop stop-color=\"#514bcc\" data-v-1df0be43></stop><stop offset=\".25\" stop-color=\"#acb6ff\" data-v-1df0be43></stop><stop offset=\".44\" stop-color=\"#e0edff\" data-v-1df0be43></stop><stop offset=\".75\" stop-color=\"#9b93ff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#655edc\" data-v-1df0be43></stop></linearGradient><linearGradient id=\"tube\" x1=\".5\" x2=\".67\" y1=\"0\" y2=\"1\" data-v-1df0be43><stop stop-color=\"#f7fcff\" data-v-1df0be43></stop><stop offset=\".33\" stop-color=\"#b3c9ff\" data-v-1df0be43></stop><stop offset=\".68\" stop-color=\"#7675ef\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#4449c8\" data-v-1df0be43></stop></linearGradient><radialGradient id=\"atrium\" cx=\".35\" cy=\".25\" r=\".8\" data-v-1df0be43><stop stop-color=\"#e5faff\" data-v-1df0be43></stop><stop offset=\".5\" stop-color=\"#9cabff\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#5451d8\" data-v-1df0be43></stop></radialGradient><linearGradient id=\"signal\" data-v-1df0be43><stop stop-color=\"#b2b8f9\" stop-opacity=\"0\" data-v-1df0be43></stop><stop offset=\".3\" stop-color=\"#9795fa\" data-v-1df0be43></stop><stop offset=\"1\" stop-color=\"#7976ec\" data-v-1df0be43></stop></linearGradient><path id=\"ecgpath\" d=\"M-60 185H26L33 178L41 185H59L67 196L76 130L84 220L92 185H110Q120 160 131 185H257L274 181L281 185H309L317 196L328 136L336 214L344 185H356Q365 160 378 185H463\" data-v-1df0be43></path><clipPath id=\"vent\" data-v-1df0be43><path d=\"M86 163C118 144 140 130 185 128C235 123 259 173 245 235C237 278 230 300 202 306C169 308 119 269 93 238C64 205 69 177 86 163Z\" data-v-1df0be43></path></clipPath></defs><g fill=\"none\" stroke=\"#fff\" opacity=\".67\" data-v-1df0be43><circle cx=\"215\" cy=\"172\" r=\"140\" data-v-1df0be43></circle><circle cx=\"215\" cy=\"172\" r=\"153\" stroke-dasharray=\"2 6\" data-v-1df0be43></circle><ellipse cx=\"215\" cy=\"172\" rx=\"184\" ry=\"103\" transform=\"rotate(-28 215 172)\" data-v-1df0be43></ellipse></g><g class=\"orbit\" fill=\"#fff\" stroke=\"#b8b8fa\" stroke-width=\"2\" data-v-1df0be43><circle cx=\"103\" cy=\"87\" r=\"5\" data-v-1df0be43></circle><circle cx=\"346\" cy=\"123\" r=\"6\" data-v-1df0be43></circle><circle cx=\"306\" cy=\"279\" r=\"4\" data-v-1df0be43></circle></g><g fill=\"none\" stroke-width=\"2.2\" stroke-linejoin=\"round\" data-v-1df0be43><use href=\"#ecgpath\" stroke=\"url(#signal)\" data-v-1df0be43></use><use href=\"#ecgpath\" stroke=\"white\" stroke-dasharray=\"70 690\" class=\"electron\" data-v-1df0be43></use></g>", 4), G("g", UC, [G("g", WC, [
			n[4] ||= Ii("<path d=\"M103 145L87 62L116 56L132 146Z\" fill=\"url(#aorta)\" data-v-1df0be43></path><path d=\"M100 135L61 121L67 100L127 116M188 136L252 107L260 129L191 159M197 155L263 135L266 151L218 166\" fill=\"url(#tube)\" data-v-1df0be43></path><path d=\"M120 127Q113 92 130 72L117 40L135 35L146 59L155 56L151 26L168 24L172 55L184 56L192 32L208 38L202 63C243 81 230 125 212 142L189 134C209 110 204 86 180 88C156 88 150 105 159 132Z\" fill=\"url(#aorta)\" stroke=\"#d5dfff\" stroke-width=\"1.4\" data-v-1df0be43></path><path d=\"M206 124Q232 117 242 145L230 172L179 161Z\" fill=\"url(#muscle)\" data-v-1df0be43></path><path d=\"M92 185C60 174 62 129 88 117C106 107 119 126 134 132L141 173Z\" fill=\"url(#atrium)\" data-v-1df0be43></path><path d=\"M113 175C134 152 149 147 152 127C157 86 202 77 252 78L251 99C204 104 198 122 189 150L166 178Z\" fill=\"url(#tube)\" stroke=\"#cad8ff\" data-v-1df0be43></path><ellipse cx=\"251\" cy=\"88\" rx=\"5\" ry=\"10.8\" fill=\"#6c6cd8\" stroke=\"#dee7ff\" data-v-1df0be43></ellipse><ellipse cx=\"101\" cy=\"59\" rx=\"15\" ry=\"4\" transform=\"rotate(-10 101 59)\" fill=\"#767ae0\" stroke=\"#e5eaff\" data-v-1df0be43></ellipse><path d=\"M189 140C198 112 222 114 231 126C239 141 222 141 218 158Z\" fill=\"url(#atrium)\" data-v-1df0be43></path>", 9),
			G("g", GC, [
				n[0] ||= G("rect", {
					x: "52",
					y: "117",
					width: "210",
					height: "196",
					fill: "url(#muscle)"
				}, null, -1),
				n[1] ||= G("path", {
					d: "M166 134Q109 157 155 209C185 246 149 275 208 317L51 302L44 170Z",
					fill: "url(#atrium)"
				}, null, -1),
				n[2] ||= G("path", {
					d: "M146 159C184 170 225 151 241 180",
					stroke: "#5757cc",
					"stroke-width": "8",
					opacity: ".28",
					fill: "none"
				}, null, -1),
				(H(), U(J, null, B(30, (e) => G("path", {
					key: e,
					d: "M64 " + (144 + e * 3.4) + " Q124 " + (90 + e * 7) + " 175 " + (157 + e * 5) + " T254 " + (153 + e * 4.5),
					stroke: "#faf9ff",
					"stroke-width": ".7",
					opacity: ".27",
					fill: "none"
				}, null, 8, KC)), 64))
			]),
			G("g", qC, [
				(H(), U(J, null, B(t, (e, t) => G("path", {
					key: "s" + t,
					d: e,
					transform: "translate(1 2)",
					stroke: "#393499",
					opacity: ".4",
					"stroke-width": t === 0 ? 6 : t < 10 ? 3.7 : 1.8
				}, null, 8, JC)), 64)),
				(H(), U(J, null, B(t, (e, t) => G("path", {
					key: t,
					d: e,
					stroke: "#e3efff",
					"stroke-width": t === 0 ? 4 : t < 10 ? 2.5 : 1.1
				}, null, 8, YC)), 64)),
				n[3] ||= G("path", {
					d: "M101 120Q86 126 83 143 M158 116Q169 85 233 84M131 95Q140 68 173 65",
					stroke: "white",
					"stroke-width": "3",
					opacity: ".6"
				}, null, -1)
			])
		])])]))]));
	}
}, [["__scopeId", "data-v-1df0be43"]]);
Z(), rd();
var ZC = { class: "ask-page" }, QC = { class: "hero" }, $C = { class: "hero-content" }, ew = {
	key: 0,
	class: "drop-hint",
	role: "status"
}, tw = ["placeholder"], nw = {
	key: 1,
	class: "attachments",
	"aria-label": "已选附件"
}, rw = ["src", "alt"], iw = {
	key: 1,
	class: "attachment-icon"
}, aw = { class: "attachment-copy" }, ow = ["title"], sw = ["title"], cw = ["title"], lw = [
	"aria-label",
	"disabled",
	"onClick"
], uw = {
	key: 2,
	class: "attachment-consent",
	"aria-label": "附件处理与外部授权"
}, dw = { class: "consent-head" }, fw = { class: "consent-status" }, pw = { class: "consent-actions" }, mw = ["aria-expanded"], hw = ["disabled"], gw = ["disabled"], _w = {
	key: 0,
	class: "consent-scope",
	id: "attachment-consent-scope"
}, vw = { class: "consent-options" }, yw = { class: "consent-item-head" }, bw = ["checked", "disabled"], xw = { key: 0 }, Sw = { class: "consent-meta" }, Cw = { class: "consent-item-head" }, ww = ["checked", "disabled"], Tw = { key: 0 }, Ew = { class: "consent-meta" }, Dw = {
	key: 3,
	class: "attachment-error",
	role: "alert"
}, Ow = { class: "toolbar" }, kw = ["disabled", "aria-label"], Aw = { class: "tool-select" }, jw = ["disabled"], Mw = ["value"], Nw = { class: "tool-select context" }, Pw = ["disabled"], Fw = ["value"], Iw = { id: "options" }, Lw = { "aria-label": "问答设置" }, Rw = { class: "settings" }, zw = ["value"], Bw = ["disabled"], Vw = { key: 0 }, Hw = ["disabled"], Uw = ["disabled"], Ww = {
	key: 0,
	id: "catalog-warning",
	class: "muted",
	role: "status"
}, Gw = { class: "attachment-limits-bar" }, Kw = {
	key: 1,
	class: "provider-hint"
}, qw = {
	key: 2,
	class: "save-choice"
}, Jw = ["disabled"], Yw = {
	key: 0,
	class: "follow",
	"aria-label": "连续追问"
}, Xw = { class: "follow-top" }, Zw = ["href", "title"], Qw = ["disabled"], $w = { class: "follow-options" }, eT = [
	"disabled",
	"aria-pressed",
	"onClick"
], tT = { class: "ask-grid" }, nT = {
	class: "stack",
	id: "answer",
	"aria-live": "polite"
}, rT = {
	key: 0,
	class: "asked"
}, iT = { class: "question-title" }, aT = {
	key: 0,
	class: "topic"
}, oT = ["href"], sT = {
	key: 0,
	class: "asked-attachments"
}, cT = ["href", "title"], lT = {
	key: 1,
	class: "panel",
	"aria-live": "polite"
}, uT = { class: "spread" }, dT = { class: "row" }, fT = {
	key: 0,
	class: "answer"
}, pT = {
	key: 1,
	class: "answer"
}, mT = {
	key: 2,
	class: "panel"
}, hT = {
	key: 0,
	class: "muted"
}, gT = {
	key: 3,
	class: "panel"
}, _T = ["innerHTML"], vT = { class: "spread" }, yT = { class: "row" }, bT = { class: "tile" }, xT = ["onClick"], ST = {
	key: 0,
	class: "observation"
}, CT = { class: "answer" }, wT = ["data-ref"], TT = {
	key: 1,
	class: "observation"
}, ET = { class: "answer" }, DT = {
	key: 2,
	class: "muted"
}, OT = {
	key: 3,
	class: "muted"
}, kT = {
	key: 4,
	class: "muted"
}, AT = {
	key: 5,
	class: "muted"
}, jT = { key: 0 }, MT = {
	key: 1,
	class: "route-summary"
}, NT = {
	key: 2,
	class: "answer"
}, PT = {
	key: 3,
	class: "muted"
}, FT = {
	key: 4,
	class: "row sources"
}, IT = ["href"], LT = ["data-ref"], RT = {
	key: 6,
	class: "read-links row"
}, zT = ["href"], BT = ["href"], VT = { class: "line trace" }, HT = ["innerHTML"], UT = {
	key: 0,
	class: "muted"
}, WT = { class: "muted" }, GT = ["innerHTML"], KT = ["href"], qT = ["href"], JT = ["data-ref"], YT = {
	key: 5,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, XT = { class: "spread" }, ZT = { class: "muted" }, QT = {
	key: 0,
	class: "attachment-gallery"
}, $T = ["href", "title"], eE = ["src", "alt"], tE = {
	key: 1,
	class: "attachment-texts"
}, nE = { class: "spread" }, rE = ["href", "title"], iE = { class: "muted" }, aE = {
	key: 2,
	class: "attachment-files"
}, oE = ["href", "title"], sE = {
	key: 6,
	class: "panel attachment-panel",
	"aria-label": "附件参考"
}, cE = { class: "panel quick" }, lE = { class: "row" }, uE = ["href"], dE = { class: "stack aside-ask" }, fE = { class: "panel ideas" }, pE = { class: "spread" }, mE = [
	"disabled",
	"data-ask",
	"onClick"
], hE = {
	class: "sample",
	href: "#ecg/ptbxl-00009"
}, gE = { class: "spread" }, _E = ".png,.jpg,.jpeg,.webp,.gif,.pdf,.docx,.txt,.md,.markdown,.csv,.json,image/png,image/jpeg,image/webp,image/gif", vE = /*#__PURE__*/ gx({
	__name: "Ask",
	props: { route: Object },
	setup(e) {
		let t = e, n = Nb(), r = n.channel(), i = n.channel(), a = !1, s = [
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
		}, u = /* @__PURE__ */ wt(l), d = 0, f = X(() => Number(u.value?.max_files_per_question) || 5), p = X(() => Number(u.value?.max_bytes) || 52428800), m = X(() => {
			let e = u.value, t = Wb.value ? "user" : "guest";
			return e?.effective?.role === t ? e.effective : null;
		}), h = X(() => {
			let e = u.value || l;
			return m.value?.ttl_seconds ? Number(m.value.ttl_seconds) : Wb.value ? Number(e.ttl_seconds) || 86400 : Number(e.guest_ttl_seconds) || 7200;
		}), g = X(() => {
			let e = u.value || l;
			return m.value?.max_account_files ? Number(m.value.max_account_files) : Wb.value ? Number(e.max_user_files) || 40 : Number(e.max_guest_files) || 20;
		}), _ = X(() => {
			let e = u.value || l;
			return m.value?.max_account_bytes ? Number(m.value.max_account_bytes) : Wb.value ? Number(e.max_user_bytes) || 209715200 : Number(e.max_guest_bytes) || 104857600;
		}), v = X(() => {
			let e = u.value || l;
			return m.value?.upload_per_minute ? Number(m.value.upload_per_minute) : Wb.value ? Number(e.upload_per_minute_user) || 30 : Number(e.upload_per_minute_guest) || 15;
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
		}, x = /* @__PURE__ */ wt(null), S = X(() => M.value?.conversation?.needs_choice);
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
		let E = /* @__PURE__ */ P(!0), D = /* @__PURE__ */ P(""), ee = /* @__PURE__ */ P("auto"), O = /* @__PURE__ */ P(zb.value.has(t.route.id) ? t.route.id : ""), k = /* @__PURE__ */ P({
			generator: Pb.value.models?.lingshu ? "lingshu" : "extract",
			scorer: "rules",
			rerank: Pb.value.models?.reranker?.adaptive ? "jev" : !1,
			relation_lookup: !0,
			endpoint_lookup: !0,
			candidate_limit: 16,
			reviewer: "none",
			limit: 4
		}), A = /* @__PURE__ */ P(!1), j = /* @__PURE__ */ P(""), M = /* @__PURE__ */ wt(null), te = /* @__PURE__ */ P(""), ne = /* @__PURE__ */ wt(), re = /* @__PURE__ */ P(!0), ie = /* @__PURE__ */ P(!1), ae = /* @__PURE__ */ P(0), oe = X(() => ee.value === "auto" || ee.value === "hybrid"), se = /* @__PURE__ */ P({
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
		}), ve = /* @__PURE__ */ P(!1), ye = X(() => {
			let e = Pb.value?.attachment_processing?.purposes || {};
			return {
				embedding: {
					label: e.embedding?.label || "附件向量化（语义检索排序）",
					enabled: !!(e.embedding?.enabled ?? Pb.value?.models?.wemm),
					target_service: e.embedding?.target_service || "Moark (api.moark.com)",
					model: e.embedding?.model || "WeMM-Embedding-9B",
					purpose: e.embedding?.purpose || "为上传附件生成语义向量并按问题相关性排序，仅用于本次附件参考排序。",
					data_scope: e.embedding?.data_scope || "文档提取文字片段或压缩后的图片数据，以及本次问题文本（不写入公开知识库）。"
				},
				multimodal: {
					label: e.multimodal?.label || "附件多模态教学解读",
					enabled: !!(e.multimodal?.enabled ?? Pb.value?.models?.lingshu),
					target_service: e.multimodal?.target_service || "Moark (api.moark.com)",
					model: e.multimodal?.model || "Lingshu-32B",
					purpose: e.multimodal?.purpose || "读取附件中的图片或匹配文字节选，经内容校验后生成教学说明。",
					data_scope: e.multimodal?.data_scope || "本次问题文本、压缩后的图片数据及最多 4 段匹配附件节选（每段不超过 700 字）。"
				}
			};
		}), be = X(() => oe.value && ye.value.embedding.enabled), xe = X(() => oe.value && k.value.generator === "lingshu" && ye.value.multimodal.enabled), Se = X(() => {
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
			Ce("local"), ve.value = !1, Vb("已设为本地附件处理，不会发送附件至云端");
		}
		async function Ee() {
			ue();
			let e = fe.value.filter((e) => e.id);
			Ce("cancelled");
			for (let t of e) try {
				let e = await $("/api/attachments/" + t.id + "/revoke", {});
				fe.value = fe.value.map((n) => n.id === t.id ? {
					...n,
					...e
				} : n);
			} catch {}
			Vb("已取消并撤销附件外部处理授权，停止新请求");
		}
		R(oe, (e) => {
			!e && ge.value === "granted" && Ce("local");
		}), R(() => k.value.generator, (e) => {
			e !== "lingshu" && _e.value.multimodal && we("multimodal", !1);
		});
		let De = X(() => fe.value.some((e) => e.uploading)), Oe = /* @__PURE__ */ P(null), { isOverDropZone: ke } = Zu(Oe, {
			multiple: !0,
			checkValidity: (e) => Array.from(e).some((e) => e.kind === "file"),
			onDrop: (e) => {
				e?.length && Ze(e);
			}
		}), Ae = X(() => ae.value ? [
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
		let Fe = X(() => {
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
		}), Ie = X(() => {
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
		}), Le = X(() => Ie.value.filter((e) => e.kind === "image")), Re = X(() => Ie.value.filter((e) => e.kind === "text")), ze = X(() => Ie.value.filter((e) => e.kind === "file"));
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
			return "#network/" + e.entities[0] + "/" + e.paths.map(vC).join(",");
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
				let t = await $("/api/attachments/limits");
				if (e !== d) return;
				u.value = {
					...l,
					...t
				};
			} catch {}
		}
		R(() => Wb.value?.username || "", () => {
			Ye();
		});
		function Xe() {
			me.value?.click();
		}
		async function Ze(e) {
			if (A.value || De.value) return Vb("请等待当前操作完成后再添加附件");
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
						let i = await $("/api/attachments", t);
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
				await $("/api/attachments/" + e.id, void 0, "DELETE");
			} catch {}
		}
		async function tt(e, t = !1, n = !1) {
			if (A.value) return;
			if (De.value) return Vb("附件仍在上传，请稍候");
			if (!e.trim()) return Vb("请先输入问题");
			n || aS(window.innerWidth * .5, window.innerHeight * .36, .72);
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
			}, p = xy();
			try {
				let e = await $("/api/qa" + (o === "compare3" ? "/compare?expanded=true" : o === "compare" ? "/compare" : s ? "/stream" : ""), {
					question: j.value,
					reply_to: x.value?.id && (!O.value || x.value.topics.some((e) => e.id === O.value)) ? x.value.id : null,
					save_history: !n && E.value && Wb.value?.role === "user",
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
				d.current() && Sy(), d.current() && (A.value = !1), d.end();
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
				await navigator.clipboard.writeText(e), Vb("已复制回答");
			} catch {
				Vb("无法使用剪贴板，请选中文字复制");
			}
		}
		async function at() {
			let e = i.start();
			try {
				let t = await Ab(() => $("/api/samples/ptbxl-00009", void 0, void 0, { signal: e.signal }), {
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
			hx({ force: !0 }).catch(() => {});
		}
		return Va(() => n.dispose()), La(async () => {
			let e = hx().catch(() => {});
			if (at(), Ye(), Kb.value || Gb.value) {
				let e = Kb.value;
				x.value = e?.parent || null, O.value = e?.topic || "", D.value = Gb.value, Gb.value = "", Kb.value = null, re.value = !1, document.getElementById("question")?.focus();
			} else await e, n.disposed || (!O.value && zb.value.has(t.route.id) && (O.value = t.route.id), tt(O.value ? [
				"SR",
				"NORM",
				"LVOLT"
			].includes(O.value) ? "这个标签的中文含义是什么？心电图记录的是什么信号？" : Bb(O.value) + "是什么意思？" : s[0], !O.value, !0));
		}), (e, t) => (H(), U("div", ZC, [
			G("section", QC, [
				Y(Dx, { variant: "hero" }),
				Y(XC),
				G("div", $C, [
					t[44] ||= G("h1", null, "心电知识问答", -1),
					t[45] ||= G("p", { class: "subtitle" }, "结合本地知识图谱与医学资料，逐条追溯回答依据。", -1),
					G("form", {
						ref_key: "composer",
						ref: Oe,
						class: o(["composer", { "drop-active": F(ke) }]),
						id: "qa",
						onSubmit: t[14] ||= bc((e) => tt(D.value), ["prevent"])
					}, [
						F(ke) ? (H(), U("div", ew, [Y(F(Cl), { size: 18 }), t[17] ||= K("松开鼠标，添加为附件 ", -1)])) : q("", !0),
						L(G("textarea", {
							id: "question",
							"onUpdate:modelValue": t[0] ||= (e) => D.value = e,
							onKeydown: rt,
							onPaste: $e,
							maxlength: "500",
							"aria-label": "科普问题",
							placeholder: O.value ? "输入关于" + F(Bb)(O.value) + "的问题…" : "输入你的问题，例如「心电图上的 P 波代表什么？」"
						}, null, 40, tw), [[pc, D.value]]),
						fe.value.length ? (H(), U("div", nw, [(H(!0), U(J, null, B(fe.value, (e) => (H(), U("div", {
							class: "attachment",
							key: e.key
						}, [
							e.kind === "image" && e.url ? (H(), U("img", {
								key: 0,
								src: e.url,
								alt: e.name,
								loading: "lazy"
							}, null, 8, rw)) : (H(), U("span", iw, [e.uploading ? (H(), W(F(hl), {
								key: 0,
								size: 18,
								class: "spin"
							})) : e.kind === "image" ? (H(), W(F(dl), {
								key: 1,
								size: 19
							})) : (H(), W(F(cl), {
								key: 2,
								size: 19
							}))])),
							G("span", aw, [
								G("b", { title: e.name }, N(e.name), 9, ow),
								G("small", {
									class: "attachment-meta",
									title: qe(e.expires_at)
								}, N(Je(e)), 9, sw),
								!e.uploading && e.warning ? (H(), U("small", {
									key: 0,
									class: "attachment-warning",
									title: e.warning
								}, N(e.warning), 9, cw)) : q("", !0)
							]),
							Y(Ox, { text: "移除 " + e.name }, {
								default: I(() => [G("button", {
									type: "button",
									class: "plain attachment-remove",
									"aria-label": "移除 " + e.name,
									disabled: A.value || e.uploading,
									onClick: (t) => et(e)
								}, [Y(F(Kl), { size: 15 })], 8, lw)]),
								_: 2
							}, 1032, ["text"])
						]))), 128))])) : q("", !0),
						fe.value.length ? (H(), U("section", uw, [G("div", dw, [G("div", fw, [t[18] ||= G("strong", null, "附件处理", -1), G("span", { class: o(["consent-pill", ge.value === "granted" ? "granted" : ge.value === "cancelled" || ge.value === "revoked" ? "cancelled" : "local"]) }, N(Se.value), 3)]), G("div", pw, [
							G("button", {
								type: "button",
								id: "attachment-scope-toggle",
								class: "consent-btn",
								"aria-expanded": String(ve.value),
								onClick: t[1] ||= (e) => ve.value = !ve.value
							}, N(ve.value ? "收起授权范围" : "查看授权范围"), 9, mw),
							G("button", {
								type: "button",
								id: "attachment-keep-local",
								class: "consent-btn",
								disabled: A.value,
								onClick: Te
							}, " 继续本地处理 ", 8, hw),
							G("button", {
								type: "button",
								id: "attachment-cancel-consent",
								class: "consent-btn danger",
								disabled: De.value,
								onClick: Ee
							}, " 取消授权 ", 8, gw)
						])]), ve.value ? (H(), U("div", _w, [t[25] ||= G("p", { class: "consent-lead" }, " 默认仅在本地提取与检索附件，不向外部模型发送附件内容。如需启用云端处理，请逐次核对以下用途、数据范围与目标服务并单独勾选授权；本次提交后自动恢复为本地处理。 ", -1), G("div", vw, [G("label", { class: o(["consent-item", { disabled: !be.value }]) }, [G("div", yw, [
							G("input", {
								type: "checkbox",
								id: "consent-embedding",
								checked: _e.value.embedding,
								disabled: !be.value || A.value,
								onChange: t[2] ||= (e) => we("embedding", e.target.checked)
							}, null, 40, bw),
							G("span", null, N(ye.value.embedding.label), 1),
							be.value ? q("", !0) : (H(), U("small", xw, "未启用（保持本地排序）"))
						]), G("dl", Sw, [
							G("div", null, [t[19] ||= G("dt", null, "目标服务", -1), G("dd", null, N(ye.value.embedding.target_service) + " · " + N(ye.value.embedding.model), 1)]),
							G("div", null, [t[20] ||= G("dt", null, "处理用途", -1), G("dd", null, N(ye.value.embedding.purpose), 1)]),
							G("div", null, [t[21] ||= G("dt", null, "数据范围", -1), G("dd", null, N(ye.value.embedding.data_scope), 1)])
						])], 2), G("label", { class: o(["consent-item", { disabled: !xe.value }]) }, [G("div", Cw, [
							G("input", {
								type: "checkbox",
								id: "consent-multimodal",
								checked: _e.value.multimodal,
								disabled: !xe.value || A.value,
								onChange: t[3] ||= (e) => we("multimodal", e.target.checked)
							}, null, 40, ww),
							G("span", null, N(ye.value.multimodal.label), 1),
							xe.value ? q("", !0) : (H(), U("small", Tw, "未启用（保持本地参考）"))
						]), G("dl", Ew, [
							G("div", null, [t[22] ||= G("dt", null, "目标服务", -1), G("dd", null, N(ye.value.multimodal.target_service) + " · " + N(ye.value.multimodal.model), 1)]),
							G("div", null, [t[23] ||= G("dt", null, "处理用途", -1), G("dd", null, N(ye.value.multimodal.purpose), 1)]),
							G("div", null, [t[24] ||= G("dt", null, "数据范围", -1), G("dd", null, N(ye.value.multimodal.data_scope), 1)])
						])], 2)])])) : q("", !0)])) : q("", !0),
						he.value ? (H(), U("p", Dw, N(he.value), 1)) : q("", !0),
						G("div", Ow, [
							Y(Ox, { text: `上传图片或文件，单个不超过 ${We(p.value)}，单次最多 ${f.value} 个` }, {
								default: I(() => [G("button", {
									type: "button",
									class: "tool-select attach-btn",
									disabled: A.value || De.value || fe.value.length >= f.value,
									"aria-label": `上传图片或文件，单个不超过 ${We(p.value)}，单次最多 ${f.value} 个`,
									onClick: Xe
								}, [Y(F(Cl), { size: 17 }), G("span", null, "附件" + N(fe.value.length ? ` ${fe.value.length}/${f.value}` : ""), 1)], 8, kw)]),
								_: 1
							}, 8, ["text"]),
							G("input", {
								ref_key: "attachmentInput",
								ref: me,
								id: "attachment-input",
								type: "file",
								multiple: "",
								hidden: "",
								accept: _E,
								onChange: Qe
							}, null, 544),
							G("label", Aw, [
								Y(F(qc), { size: 17 }),
								G("span", null, N(c[ee.value]), 1),
								Y(F(Zc), { size: 14 }),
								L(G("select", {
									id: "mode",
									disabled: A.value,
									"onUpdate:modelValue": t[4] ||= (e) => ee.value = e,
									"aria-label": "检索方式"
								}, [(H(), U(J, null, B(c, (e, t) => G("option", {
									value: t,
									key: t
								}, N(e), 9, Mw)), 64))], 8, jw), [[gc, ee.value]])
							]),
							G("label", Nw, [
								O.value ? (H(), W(F(Gc), {
									key: 1,
									size: 16
								})) : (H(), W(F(El), {
									key: 0,
									size: 16
								})),
								G("span", null, N(O.value ? F(Bb)(O.value) : "关联术语"), 1),
								L(G("select", {
									id: "context",
									disabled: A.value,
									onChange: C,
									"aria-label": "上下文术语",
									"onUpdate:modelValue": t[5] ||= (e) => O.value = e
								}, [t[26] ||= G("option", { value: "" }, "无指定术语", -1), (H(!0), U(J, null, B(F(Fb), (e) => (H(), U("option", {
									value: e.id,
									key: e.id
								}, N(e.name), 9, Fw))), 128))], 40, Pw), [[gc, O.value]])
							]),
							G("details", Iw, [Y(Ox, { text: "问答设置" }, {
								default: I(() => [G("summary", Lw, [Y(F(Ll), { size: 17 })])]),
								_: 1
							}), G("div", Rw, [
								G("label", null, [t[30] ||= K("回答生成", -1), G("select", {
									id: "generator",
									value: !oe.value && k.value.generator === "lingshu" ? "extract" : k.value.generator,
									onChange: t[6] ||= (e) => k.value.generator = e.target.value
								}, [
									G("option", {
										value: "lingshu",
										disabled: !oe.value
									}, "Lingshu-32B · 流式", 8, Bw),
									t[27] ||= G("option", { value: "extract" }, "资料摘要", -1),
									t[28] ||= G("option", { value: "ollama" }, "Ollama", -1),
									t[29] ||= G("option", { value: "lora" }, "LoRA", -1)
								], 40, zw)]),
								G("label", null, [t[32] ||= K("SAG2 本地评分", -1), L(G("select", {
									id: "scorer",
									"onUpdate:modelValue": t[7] ||= (e) => k.value.scorer = e
								}, [...t[31] ||= [
									G("option", { value: "rules" }, "原规则", -1),
									G("option", { value: "seeds" }, "模型评分", -1),
									G("option", { value: "rule_rerank" }, "规则评分与重排", -1),
									G("option", { value: "trained" }, "模型评分与重排", -1)
								]], 512), [[gc, k.value.scorer]])]),
								G("label", null, [t[33] ||= K("候选上限", -1), L(G("input", {
									id: "budget",
									type: "number",
									required: "",
									min: "1",
									max: "48",
									"onUpdate:modelValue": t[8] ||= (e) => k.value.candidate_limit = e
								}, null, 512), [[
									pc,
									k.value.candidate_limit,
									void 0,
									{ number: !0 }
								]])]),
								G("label", null, [t[34] ||= K("引用上限", -1), L(G("input", {
									id: "limit",
									type: "number",
									required: "",
									min: "1",
									max: "12",
									"onUpdate:modelValue": t[9] ||= (e) => k.value.limit = e
								}, null, 512), [[
									pc,
									k.value.limit,
									void 0,
									{ number: !0 }
								]])]),
								G("label", null, [t[36] ||= K("复核方式", -1), L(G("select", {
									id: "reviewer",
									"onUpdate:modelValue": t[10] ||= (e) => k.value.reviewer = e
								}, [...t[35] ||= [G("option", { value: "none" }, "规则校验", -1), G("option", { value: "dsh" }, "规则 + DSH（实验）", -1)]], 512), [[gc, k.value.reviewer]])]),
								F(Pb).models?.reranker?.enabled && oe.value ? (H(), U("label", Vw, [t[39] ||= K(" Qwen 重排 ", -1), L(G("select", {
									id: "rerank",
									"onUpdate:modelValue": t[11] ||= (e) => k.value.rerank = e
								}, [
									G("option", {
										value: "jev",
										disabled: !F(Pb).models?.reranker?.adaptive
									}, "JEV 按需决定", 8, Hw),
									t[37] ||= G("option", { value: !0 }, "全量重排", -1),
									t[38] ||= G("option", { value: !1 }, "关闭重排", -1)
								], 512), [[gc, k.value.rerank]])])) : q("", !0),
								G("div", null, [G("label", null, [L(G("input", {
									type: "checkbox",
									id: "relation",
									"onUpdate:modelValue": t[12] ||= (e) => k.value.relation_lookup = e
								}, null, 512), [[mc, k.value.relation_lookup]]), t[40] ||= K("补查中间关系", -1)]), G("label", null, [L(G("input", {
									type: "checkbox",
									id: "endpoint",
									"onUpdate:modelValue": t[13] ||= (e) => k.value.endpoint_lookup = e
								}, null, 512), [[mc, k.value.endpoint_lookup]]), t[41] ||= K("补查终点定义", -1)])]),
								t[42] ||= G("small", null, "按需模式会把当前子问和候选排名信息发给 JEV。启用 Qwen 时还会发送候选段落文本。SAG2 在本地扩展关系。", -1)
							])]),
							G("button", {
								id: "go",
								class: "primary",
								disabled: A.value || De.value
							}, [K(N(A.value ? "检索中" : "提问") + " ", 1), Y(F(Uc), { size: 18 })], 8, Uw)
						])
					], 34),
					F(Ib) ? (H(), U("p", Ww, [K(" 术语目录加载失败：" + N(F(Ib)) + "。仍可直接提问， ", 1), G("button", {
						type: "button",
						class: "plain",
						onClick: ot
					}, "重试加载目录")])) : q("", !0),
					G("details", Gw, [G("summary", null, " 附件限制：单文件 ≤ " + N(We(p.value)) + "，单问最多 " + N(f.value) + " 个，" + N(F(Wb) ? "登录用户" : "访客") + "保留 " + N(Ge(h.value)), 1), G("p", null, " 支持 PNG/JPG/WEBP/GIF 图片（单边 ≤ " + N(u.value.max_image_edge) + " px，总像素 ≤ " + N(Math.round((u.value.max_image_pixels || 25e6) / 1e4)) + " 万）及 PDF（最多 " + N(u.value.max_pdf_pages) + " 页）、DOCX（正文展开 ≤ " + N(We(u.value.max_docx_xml_bytes)) + "）、TXT/MD/CSV/JSON（读取前 " + N(We(u.value.max_text_read_bytes)) + "）。当前配额：最多保留 " + N(g.value) + " 个 / " + N(We(_.value)) + "，每分钟最多上传 " + N(v.value) + " 次；超期自动分批清理。 ", 1)]),
					oe.value ? (H(), U("p", Kw, " 云端模式会发送问题与候选段落至 Moark；上传附件默认仅在本地读取，需逐次明确授权后才发送必要内容。请勿提交真实病历或身份信息。选「本地规则」可离线使用。 ")) : q("", !0),
					F(Wb)?.role === "user" ? (H(), U("label", qw, [L(G("input", {
						type: "checkbox",
						"onUpdate:modelValue": t[15] ||= (e) => E.value = e,
						disabled: A.value
					}, null, 8, Jw), [[mc, E.value]]), t[43] ||= K("保存到历史问答 · 不保存附件内容", -1)])) : q("", !0)
				])
			]),
			x.value ? (H(), U("section", Yw, [G("div", Xw, [
				G("strong", null, N(S.value ? "请选择指代对象" : O.value ? "正在追问" : "继续追问"), 1),
				G("a", {
					href: "#history/" + x.value.id,
					title: x.value.question
				}, N(x.value.question), 9, Zw),
				G("button", {
					type: "button",
					class: "plain",
					disabled: A.value,
					onClick: T
				}, [Y(F(Kl), { size: 14 }), t[46] ||= K("新话题 ", -1)], 8, Qw)
			]), G("div", $w, [(H(!0), U(J, null, B(x.value.topics, (e) => (H(), U("button", {
				key: e.id,
				disabled: A.value,
				"aria-pressed": O.value === e.id,
				onClick: (t) => w(e.id)
			}, [K(N(e.name) + " ", 1), Y(F(Hc), { size: 14 })], 8, eT))), 128)), G("small", null, N(S.value ? "选中后确认上方问题，再点提问。" : O.value ? "本次提问会关联选中的术语。" : "可直接用“它”追问，也可选择术语。"), 1)])])) : q("", !0),
			G("div", tT, [G("section", nT, [
				j.value ? (H(), U("div", rT, [G("div", iT, [
					re.value ? (H(), U("span", aT, "示例")) : q("", !0),
					G("h2", null, N(j.value), 1),
					M.value?.conversation?.parent_id && !S.value ? (H(), U("a", {
						key: 1,
						class: "tag",
						href: "#history/" + M.value.conversation.parent_id
					}, "承接上一问 · " + N(M.value.conversation.context_entity ? F(Bb)(M.value.conversation.context_entity) : "多项追问"), 9, oT)) : q("", !0)
				]), pe.value.length ? (H(), U("div", sT, [(H(!0), U(J, null, B(pe.value, (e) => (H(), U("a", {
					key: e.id,
					href: e.url,
					target: "_blank",
					rel: "noreferrer",
					title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · ")
				}, [e.kind === "image" ? (H(), W(F(dl), {
					key: 0,
					size: 13
				})) : (H(), W(F(cl), {
					key: 1,
					size: 13
				})), K(N(e.name), 1)], 8, cT))), 128))])) : q("", !0)])) : q("", !0),
				A.value ? (H(), U("div", lT, [
					G("div", uT, [G("div", dT, [
						Y(F(Rc), { size: 20 }),
						K(N(ce.value), 1),
						t[47] ||= G("span", { class: "dots" }, "…", -1)
					]), G("button", {
						type: "button",
						onClick: ue
					}, "停止生成")]),
					se.value.material ? (H(), U("p", fT, N(se.value.material), 1)) : q("", !0),
					se.value.answer ? (H(), U("p", pT, N(se.value.answer), 1)) : q("", !0)
				])) : te.value ? (H(), U("div", mT, [
					t[48] ||= G("h3", null, "查询未完成", -1),
					G("p", null, N(te.value), 1),
					x.value ? q("", !0) : (H(), U("p", hT, " 图谱、组合检索和同题对照需要 Neo4j。可以切换到智能检索或本地词项扩展。 ")),
					G("button", { onClick: de }, "重新查询")
				])) : q("", !0),
				S.value ? (H(), U("div", gT, [...t[49] ||= [G("h3", null, "需要补充", -1), G("p", null, "请从上方选择要追问的术语。问题内容已保留，选择后可以修改再提交。", -1)]])) : q("", !0),
				M.value && ie.value && !S.value ? (H(), U("div", {
					key: 4,
					innerHTML: F(wC)(M.value)
				}, null, 8, _T)) : q("", !0),
				(H(!0), U(J, null, B(Fe.value, ({ a: e, title: n, parts: r, keywords: i }) => (H(), U("article", {
					class: "panel answer-card",
					key: n
				}, [
					G("div", vT, [G("div", yT, [
						G("span", bT, [Y(F(Rl), { size: 18 })]),
						G("h2", null, N(e.material_answer && !e.claims.length ? "附件问答" : n), 1),
						!e.material_answer || e.claims.length ? (H(), U("span", {
							key: 0,
							class: o(["verdict", e.status])
						}, [e.status === "answered" ? (H(), W(F(Xc), {
							key: 0,
							size: 15
						})) : q("", !0), K(N(F($b)[e.status] || e.status), 1)], 2)) : q("", !0)
					]), Y(Ox, { text: "复制回答" }, {
						default: I(() => [G("button", {
							class: "plain",
							"aria-label": "复制回答",
							onClick: (t) => it([e.material_answer, e.claims.length || !e.material_answer ? e.answer : ""].filter(Boolean).join("\n"))
						}, [Y(F(nl), { size: 17 })], 8, xT)]),
						_: 2
					}, 1024)]),
					e.lead && e.lead.text !== e.answer ? (H(), U("section", ST, [
						t[50] ||= G("h3", null, "Lingshu · 要点摘录", -1),
						G("p", CT, N(e.lead.text), 1),
						(H(!0), U(J, null, B(e.lead.citations, (t) => (H(), U("button", {
							class: "ref",
							"data-ref": t,
							key: t
						}, " 依据 " + N(e.citations.findIndex((e) => e.id === t) + 1), 9, wT))), 128))
					])) : q("", !0),
					e.material_answer ? (H(), U("section", TT, [
						t[51] ||= G("h3", null, "附件解读 · Lingshu-32B", -1),
						G("p", ET, N(e.material_answer), 1),
						t[52] ||= G("small", null, "仅供核对上传材料，未列入医学证据和历史回答。", -1)
					])) : q("", !0),
					e.trace.lingshu?.material_notice && [
						"fallback",
						"local_only",
						"cancelled",
						"revoked"
					].includes(e.trace.lingshu?.material) ? (H(), U("p", DT, N(e.trace.lingshu.material_notice), 1)) : e.trace.lingshu?.material === "fallback" ? (H(), U("p", OT, " 附件解读未完成，可查看下方原始附件。 ")) : q("", !0),
					e.trace.lingshu?.fallback || e.trace.lingshu?.answer === "fallback" ? (H(), U("p", kT, N(e.trace.lingshu?.answer_notice || "云端生成未完成或未通过出处核验，已使用本地资料摘要。"), 1)) : q("", !0),
					e.trace.attachments?.embedding?.notice ? (H(), U("p", AT, N(e.trace.attachments.embedding.notice), 1)) : q("", !0),
					(H(!0), U(J, null, B(r, (t, n) => (H(), U("div", {
						class: "part",
						key: n
					}, [
						r.length > 1 ? (H(), U("h3", jT, N(n + 1) + ". " + N(t.question), 1)) : q("", !0),
						t.trace.decision?.mode ? (H(), U("small", MT, N(F(SC)(t.trace)), 1)) : q("", !0),
						!e.material_answer || t.claims.length || r.length > 1 ? (H(), U("p", NT, N(t.answer), 1)) : (H(), U("p", PT, "知识库未检索到直接依据。")),
						t.claims.length ? (H(), U("div", FT, [t.trace.paths?.length && t.trace.entities.length ? (H(), U("a", {
							key: 0,
							class: "proof-link",
							href: Ve(t.trace)
						}, "查看证据路径 →", 8, IT)) : q("", !0), (H(!0), U(J, null, B(Be(t, e), (e) => (H(), U("button", {
							class: "ref",
							key: e.id,
							"data-ref": e.id
						}, [
							G("b", null, N(e.n), 1),
							K(N(F(cx)(e)) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1),
							Y(F(Hc), { size: 14 })
						], 8, LT))), 128))])) : q("", !0)
					]))), 128)),
					e.status === "answered" && i.length && F(Pb).textbooks?.books ? (H(), U("div", RT, [
						Y(F(Gc), { size: 16 }),
						t[53] ||= K(" 教材延伸阅读 ", -1),
						e.trace.vectors?.status === "ready" && i.length ? (H(), U("a", {
							key: 0,
							href: "/ui/books.html?semantic=true&q=" + encodeURIComponent(F(Bb)(i[0]))
						}, "语义查原文 ↗", 8, zT)) : q("", !0),
						(H(!0), U(J, null, B(i, (e) => (H(), U("a", {
							key: e,
							href: "/ui/books.html?q=" + encodeURIComponent(F(Bb)(e))
						}, N(F(Bb)(e)) + " ↗", 9, BT))), 128))
					])) : q("", !0),
					G("details", VT, [G("summary", null, [
						t[54] ||= G("span", { class: "trace-title" }, "检索过程", -1),
						G("span", null, N(e.trace.selected?.toUpperCase() || "分流") + "　·　" + N(e.trace.elapsed_ms) + " ms", 1),
						Y(F(Zc), { size: 16 })
					]), (H(!0), U(J, null, B(r, (e, t) => (H(), U("div", {
						key: t,
						class: "trace-inner"
					}, [
						G("b", null, N(t + 1) + "　" + N(e.trace.selected?.toUpperCase() || "未检索") + "　" + N(e.trace.generator) + "　" + N(e.trace.entities.map(F(Bb)).join("、")), 1),
						G("div", { innerHTML: F(CC)(e.trace) }, null, 8, HT),
						e.trace.candidates ? (H(), U("p", UT, " 召回 " + N(e.trace.candidates.retrieved) + " 段，候选 " + N(e.trace.candidates.eligible) + " 段。 ", 1)) : q("", !0),
						G("p", WT, N(e.trace.fallback ? "图服务不可用，已回退。" : "") + N(e.trace.review ? "复核 " + e.trace.review.decision + "，" + e.trace.review.elapsed_ms + " ms。" : "") + N(e.trace.attempts?.map((e) => e.mode + " " + e.status).join(" → ")), 1),
						G("div", { innerHTML: F(xC)(e.trace) }, null, 8, GT),
						(H(!0), U(J, null, B(e.trace.paths, (e, t) => (H(), U("div", {
							class: "edge",
							key: t
						}, [
							G("a", { href: "#wiki/" + e.from }, N(F(Bb)(e.from)), 9, KT),
							K(" → " + N(e.predicate) + " → ", 1),
							G("a", { href: "#wiki/" + e.to }, N(F(Bb)(e.to)), 9, qT),
							G("button", {
								class: "ref",
								"data-ref": e.support
							}, "关系依据 ↗", 8, JT)
						]))), 128))
					]))), 128))])
				]))), 128)),
				M.value && Ie.value.length ? (H(), U("section", YT, [
					G("div", XT, [G("h3", null, [Y(F(Cl), { size: 19 }), t[55] ||= K("附件参考", -1)]), G("small", ZT, N(M.value?.trace?.attachments?.ranking === "wemm-embedding" ? "已授权云端向量排序" : "本地读取") + " · " + N(Ie.value.length) + " 条", 1)]),
					t[56] ||= G("p", { class: "muted" }, " 以下是从上传附件中检索到的参考内容，点击可核对原文件；附件仅作本次检索参考，不替代已发布资料。 ", -1),
					Le.value.length ? (H(), U("div", QT, [(H(!0), U(J, null, B(Le.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-image",
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [G("img", {
						src: e.url,
						alt: e.name,
						loading: "lazy"
					}, null, 8, eE), G("span", null, N(e.name), 1)], 8, $T))), 128))])) : q("", !0),
					Re.value.length ? (H(), U("div", tE, [(H(!0), U(J, null, B(Re.value, (e) => (H(), U("article", {
						class: "attachment-text",
						key: e.id
					}, [G("div", nE, [G("a", {
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [Y(F(cl), { size: 15 }), K(N(e.name), 1)], 8, rE), G("small", iE, N(e.match === "preview" ? "正文预览" : e.section), 1)]), G("p", null, N(e.text), 1)]))), 128))])) : q("", !0),
					ze.value.length ? (H(), U("div", aE, [(H(!0), U(J, null, B(ze.value, (e) => (H(), U("a", {
						key: e.id,
						class: "attachment-file",
						href: e.url,
						title: [e.name, qe(e.expires_at)].filter(Boolean).join(" · "),
						target: "_blank",
						rel: "noreferrer"
					}, [Y(F(cl), { size: 15 }), K(N(e.name), 1)], 8, oE))), 128))])) : q("", !0)
				])) : M.value && pe.value.length ? (H(), U("section", sE, [G("h3", null, [Y(F(Cl), { size: 19 }), t[57] ||= K("附件参考", -1)]), t[58] ||= G("p", { class: "muted" }, "本次没有检索到可展示的附件内容，请确认文件是否包含可读文字或图片。", -1)])) : q("", !0),
				G("section", cE, [t[59] ||= G("h3", null, "术语速查", -1), G("div", lE, [(H(!0), U(J, null, B([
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
				].filter((e) => F(zb).has(e)), (e) => (H(), U("a", {
					class: "tag",
					key: e,
					href: "#wiki/" + e
				}, N(F(Bb)(e)), 9, uE))), 128))])])
			]), G("aside", dE, [G("section", fE, [G("div", pE, [G("h3", null, [Y(F(ml), { size: 19 }), t[60] ||= K("推荐问题", -1)]), G("button", {
				class: "plain swap",
				onClick: t[16] ||= (e) => ae.value = 1 - ae.value
			}, [Y(F(Al), { size: 14 }), t[61] ||= K("换一换", -1)])]), Y(Us, {
				name: "page",
				mode: "out-in"
			}, {
				default: I(() => [(H(), U("div", { key: ae.value }, [(H(!0), U(J, null, B(Ae.value, (e) => (H(), U("button", {
					class: "example",
					disabled: A.value || De.value,
					key: e,
					"data-ask": e,
					onClick: (t) => nt(e)
				}, [K(N(s[e]), 1), Y(F(Hc), { size: 16 })], 8, mE))), 128))]))]),
				_: 1
			})]), G("a", hE, [
				G("div", gE, [t[62] ||= G("small", null, "PTB-XL　/　00009", -1), Y(F(Hc), { size: 20 })]),
				t[63] ||= G("h3", null, "从一段心电波形开始", -1),
				ne.value ? (H(), W(BC, {
					key: 0,
					wave: ne.value,
					indices: [1],
					mini: ""
				}, null, 8, ["wave"])) : q("", !0),
				t[64] ||= G("span", null, "12 导联　·　100 Hz", -1)
			])])])
		]));
	}
}, [["__scopeId", "data-v-be0be4a8"]]);
// src/Wiki.vue
Z();
var yE = { class: "heading" }, bE = { key: 0 }, xE = {
	key: 1,
	class: "muted"
}, SE = { class: "grid reverse" }, CE = { class: "panel directory" }, wE = { class: "search-field" }, TE = {
	key: 0,
	id: "catalog-error",
	class: "muted",
	role: "alert"
}, EE = {
	key: 1,
	class: "list",
	id: "terms"
}, DE = ["data-wiki", "onClick"], OE = { key: 0 }, kE = { key: 1 }, AE = {
	id: "entry",
	class: "stack"
}, jE = {
	key: 0,
	class: "panel"
}, ME = { class: "panel" }, NE = { class: "spread" }, PE = { class: "tag" }, FE = ["href"], IE = {
	key: 0,
	class: "tag warn"
}, LE = { class: "muted" }, RE = ["data-ref"], zE = ["data-ref"], BE = { class: "panel" }, VE = { class: "spread" }, HE = { class: "tag" }, UE = ["href"], WE = {
	key: 0,
	class: "network"
}, GE = ["href"], KE = { class: "predicate" }, qE = ["data-ref"], JE = ["href"], YE = {
	key: 1,
	class: "muted"
}, XE = { class: "row line" }, ZE = ["href"], QE = {
	key: 2,
	class: "loading"
}, $E = {
	__name: "Wiki",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ECG", n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ wt(null), a = /* @__PURE__ */ wt([]), s = /* @__PURE__ */ P("本地发布记录"), c = /* @__PURE__ */ P(""), l = X(() => [...new Set(Fb.value.map((e) => e.kind))]), u = X(() => {
			let e = sx(r.value);
			return Fb.value.filter((t) => (!n.value || t.kind === n.value) && (!e || [
				t.id,
				t.name,
				...t.aliases
			].some((t) => sx(t).includes(e))));
		}), d = X(() => new Set(i.value.definitions.map((e) => e.citation))), f = X(() => [...i.value.sections].sort((e, t) => Number(d.value.has(t.citation)) - Number(d.value.has(e.citation))));
		async function p() {
			c.value = "";
			let e = "/api/wiki/" + encodeURIComponent(t);
			try {
				let t = await $(e), n = t.relations;
				if (Pb.value.neo4j === "ready") try {
					let r = await $("/api/graph/" + t.id);
					r.versions.join() === t.versions.join() ? (n = r.edges, s.value = "Neo4j") : (t = await $(e), n = t.relations);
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
				c.value = e.message;
			}
		}
		function m(e) {
			location.hash = "wiki/" + e;
		}
		function h() {
			hx({ force: !0 }).catch(() => {});
		}
		return La(() => {
			hx().catch(() => {}), p();
		}), (e, g) => (H(), U("div", null, [G("div", yE, [g[2] ||= G("h1", null, "术语百科", -1), F(Pb).inventory && F(Rb) ? (H(), U("p", bE, N(F(Fb).length.toLocaleString()) + " 个术语 · " + N(F(Pb).published_sources.toLocaleString()) + " 条来源记录 · " + N(F(Pb).inventory.passages.toLocaleString()) + " 段问答证据 ", 1)) : F(Pb).inventory && F(Ib) ? (H(), U("p", xE, " 术语目录暂不可用；下方词条详情仍可读取。 ")) : q("", !0)]), G("div", SE, [G("aside", CE, [
			G("label", wE, [Y(F(Ml), { size: 17 }), L(G("input", {
				id: "filter",
				"onUpdate:modelValue": g[0] ||= (e) => r.value = e,
				"aria-label": "搜索术语",
				placeholder: "搜索名称、别名或编号"
			}, null, 512), [[pc, r.value]])]),
			L(G("select", {
				id: "term-kind",
				"onUpdate:modelValue": g[1] ||= (e) => n.value = e,
				"aria-label": "术语分类"
			}, [g[3] ||= G("option", { value: "" }, "全部类别", -1), (H(!0), U(J, null, B(l.value, (e) => (H(), U("option", { key: e }, N(e), 1))), 128))], 512), [[gc, n.value]]),
			F(Ib) ? (H(), U("p", TE, [K(" 术语目录加载失败：" + N(F(Ib)) + " ", 1), G("button", {
				id: "retry-catalog",
				type: "button",
				onClick: h
			}, "重试目录")])) : (H(), U("div", EE, [(H(!0), U(J, null, B(u.value, (e) => (H(), U("button", {
				class: o({ sel: e.id === F(t) }),
				"data-wiki": e.id,
				key: e.id,
				onClick: (t) => m(e.id)
			}, [K(N(e.name) + " ", 1), G("small", null, N(e.id), 1)], 10, DE))), 128)), F(Lb) && !F(Rb) ? (H(), U("p", OE, "正在加载术语目录…")) : u.value.length ? q("", !0) : (H(), U("p", kE, "暂无匹配条目"))]))
		]), G("div", AE, [c.value ? (H(), U("section", jE, [K(N(c.value) + " ", 1), G("button", { onClick: p }, "重试")])) : i.value ? (H(), U(J, { key: 1 }, [G("section", ME, [
			G("div", NE, [G("h2", null, [K(N(i.value.name) + " ", 1), G("span", PE, N(i.value.kind), 1)]), G("a", {
				href: "#ask/" + i.value.id,
				class: "btn primary"
			}, [g[4] ||= K("围绕此术语提问 ", -1), Y(F(Bc), { size: 16 })], 8, FE)]),
			i.value.kind === "HPO 关联索引" ? (H(), U("p", IE, " 当前资料仅提供关联索引，暂未收录独立定义。 ")) : q("", !0),
			G("p", LE, "名称与别名　" + N(i.value.aliases.join(" / ")), 1),
			(H(!0), U(J, null, B(f.value, (e) => (H(), U("div", {
				class: "line",
				key: e.citation
			}, [
				G("small", null, N(d.value.has(e.citation) ? "术语释义" : "关联资料"), 1),
				G("p", null, N(e.text), 1),
				G("button", {
					class: "ref",
					"data-ref": e.citation
				}, N(F(cx)(i.value.citations.find((t) => t.id === e.citation))) + " ↗ ", 9, RE)
			]))), 128)),
			(H(!0), U(J, null, B(i.value.misconceptions, (e) => (H(), U("blockquote", { key: e.citation }, [K(" 易混点　" + N(e.text) + " ", 1), G("button", {
				class: "ref",
				"data-ref": e.citation
			}, "查看出处 ↗", 8, zE)]))), 128))
		]), G("section", BE, [
			G("div", VE, [
				G("h2", null, [Y(F(Gl), { size: 21 }), g[5] ||= K("关系图谱", -1)]),
				G("span", HE, N(s.value), 1),
				G("a", { href: "#network/" + i.value.id }, "展开多层关系 →", 8, UE)
			]),
			a.value.length ? (H(), U("div", WE, [(H(!0), U(J, null, B(a.value, (e, n) => (H(), U("div", {
				class: "connection",
				key: n
			}, [
				G("a", {
					class: o(["concept", { selected: e.from === F(t) }]),
					href: "#wiki/" + e.from
				}, [G("small", null, N(F(zb).get(e.from)?.kind), 1), G("b", null, N(F(Bb)(e.from)), 1)], 10, GE),
				G("div", KE, [
					G("span", null, N(e.relation), 1),
					g[6] ||= G("div", { class: "arrow" }, null, -1),
					G("button", {
						class: "ref",
						"data-ref": e.pid
					}, "关系依据 ↗", 8, qE)
				]),
				G("a", {
					class: o(["concept", { selected: e.to === F(t) }]),
					href: "#wiki/" + e.to
				}, [G("small", null, N(F(zb).get(e.to)?.kind), 1), G("b", null, N(F(Bb)(e.to)), 1)], 10, JE)
			]))), 128))])) : (H(), U("p", YE, "暂无已发布的关系。")),
			G("div", XE, [g[7] ||= K(" 同段出现 ", -1), (H(!0), U(J, null, B(i.value.related, (e) => (H(), U("a", {
				key: e,
				href: "#wiki/" + e
			}, N(F(Bb)(e)), 9, ZE))), 128))])
		])], 64)) : (H(), U("p", QE, "正在查找术语…"))])])]));
	}
};
// src/Books.vue
Z();
var eD = { class: "books-page stack" }, tD = { class: "heading" }, nD = { key: 0 }, rD = { class: "picker" }, iD = ["value"], aD = ["disabled"], oD = ["value"], sD = { class: "primary" }, cD = { class: "row semantic-options" }, lD = { key: 0 }, uD = { key: 1 }, dD = {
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
}, ND = ["href"], PD = { class: "cover" }, FD = { class: "muted" }, ID = { class: "spread" }, LD = { class: "panel" }, RD = ["href"], zD = ["href"], BD = /*#__PURE__*/ gx({
	__name: "Books",
	setup(e) {
		let t = new URLSearchParams(location.search), n = /* @__PURE__ */ P(t.get("book") || ""), r = /* @__PURE__ */ P(t.get("chapter") || ""), a = /* @__PURE__ */ P(t.get("q") || ""), o = /* @__PURE__ */ P(t.get("semantic") === "true"), s = Number(t.get("offset") || 0), c = /* @__PURE__ */ wt({}), l = /* @__PURE__ */ wt(), u = /* @__PURE__ */ wt(), d = /* @__PURE__ */ P(""), f = X(() => c.value[n.value]?.chapters || {}), p = [
			ul,
			zl,
			Kc,
			Rc,
			Jc,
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
		La(async () => {
			try {
				let e = await $("/api/textbooks");
				if (l.value = e, c.value = e.books, !e.count) throw Error("当前资料库暂无已发布的开放教材。");
				if (n.value && !c.value[n.value] || r.value && !f.value[r.value]) throw Error("教材已下架或章节不存在。");
				(n.value || r.value || a.value) && (t.set("limit", 8), u.value = await $("/api/textbooks/search?" + t));
			} catch (e) {
				d.value = e.message;
			}
		});
		function _(e) {
			a.value = e, h();
		}
		return (e, t) => (H(), U("div", eD, [
			G("div", tD, [t[7] ||= G("h1", null, "开放教材库", -1), l.value ? (H(), U("p", nD, N(Object.keys(c.value).length) + " 本教材 · " + N(l.value.chapters) + " 章 · " + N(l.value.count.toLocaleString()) + " 段原文　支持中英文医学术语检索 ", 1)) : q("", !0)]),
			G("form", {
				id: "lookup",
				class: "panel stack",
				onSubmit: bc(h, ["prevent"])
			}, [
				G("div", rD, [
					G("label", null, [t[9] ||= K("教材", -1), L(G("select", {
						id: "book",
						"onUpdate:modelValue": t[0] ||= (e) => n.value = e,
						onChange: t[1] ||= (e) => r.value = ""
					}, [t[8] ||= G("option", { value: "" }, "全部教材", -1), (H(!0), U(J, null, B(c.value, (e, t) => (H(), U("option", {
						value: t,
						key: t
					}, N(e.name), 9, iD))), 128))], 544), [[gc, n.value]])]),
					G("label", null, [t[11] ||= K("章节", -1), L(G("select", {
						id: "chapter",
						"onUpdate:modelValue": t[2] ||= (e) => r.value = e,
						disabled: !n.value
					}, [t[10] ||= G("option", { value: "" }, "全部章节", -1), (H(!0), U(J, null, B(f.value, (e, t) => (H(), U("option", {
						key: t,
						value: t
					}, " 第 " + N(e.number) + " 章 · " + N(e.name), 9, oD))), 128))], 8, aD), [[gc, r.value]])]),
					G("label", null, [t[12] ||= K("正文检索", -1), L(G("input", {
						"onUpdate:modelValue": t[3] ||= (e) => a.value = e,
						id: "q",
						type: "search",
						maxlength: "100",
						placeholder: "输入中文或英文关键词"
					}, null, 512), [[pc, a.value]])]),
					G("button", sD, [Y(F(Ml), { size: 16 }), t[13] ||= K("检索", -1)])
				]),
				G("div", cD, [
					G("label", null, [L(G("input", {
						id: "semantic-books",
						type: "checkbox",
						"onUpdate:modelValue": t[4] ||= (e) => o.value = e
					}, null, 512), [[mc, o.value]]), t[14] ||= K(" WeMM 语义检索", -1)]),
					l.value?.vectors ? (H(), U("small", lD, "已索引 " + N(l.value.vectors.indexed.toLocaleString()) + " / " + N(l.value.count.toLocaleString()) + " 段", 1)) : q("", !0),
					o.value ? (H(), U("small", uD, "仅将检索词发送至 Moark，返回最相近的 40 段。请勿输入个人信息。")) : q("", !0)
				]),
				G("div", dD, [t[15] ||= G("small", null, "常用主题", -1), (H(), U(J, null, B([
					"心电图",
					"心输出量",
					"血压",
					"气体交换",
					"胎儿循环"
				], (e) => G("button", {
					type: "button",
					class: "tag",
					key: e,
					onClick: (t) => _(e)
				}, N(e), 9, fD)), 64))])
			], 32),
			d.value ? (H(), U("p", pD, [K(N(d.value) + " ", 1), t[16] ||= G("a", { href: "/ui/books.html" }, "回到目录", -1)])) : u.value ? (H(), U(J, { key: 1 }, [
				G("div", mD, [G("h2", hD, N(u.value.total ? (u.value.vectors?.candidates ? "语义匹配 · 前 " : "共 ") + u.value.total.toLocaleString() + " 段" : "未找到匹配的正文"), 1), t[17] ||= G("a", { href: "/ui/books.html" }, "回到目录", -1)]),
				u.value.vectors && !u.value.vectors.candidates ? (H(), U("p", gD, " 未取得可用的语义候选，已按关键词搜索。 ")) : q("", !0),
				u.value.vectors?.status === "partial" ? (H(), U("p", _D, " 索引仍在构建，以下结果只覆盖已完成的段落。 ")) : q("", !0),
				G("div", vD, [(H(!0), U(J, null, B(u.value.items, (e) => (H(), U("article", {
					key: [
						e.book,
						e.chapter,
						e.seq
					].join("/"),
					class: "panel"
				}, [
					G("div", yD, [G("h3", null, N(c.value[e.book].name) + " · 第 " + N(c.value[e.book].chapters[e.chapter].number) + " 章 " + N(c.value[e.book].chapters[e.chapter].name), 1), G("span", bD, "本地段号 " + N(e.seq), 1)]),
					G("small", null, N(e.part) + "　" + N(e.heading), 1),
					e.summary ? (H(), U("blockquote", xD, "中文摘要　" + N(e.summary), 1)) : q("", !0),
					G("p", SD, N(e.body), 1),
					G("div", CD, [G("small", null, N(c.value[e.book].title) + " · Open RN · " + N(c.value[e.book].year) + " · CC BY 4.0", 1), G("div", wD, [
						G("a", { href: m({
							book: e.book,
							chapter: e.chapter,
							seq: e.seq
						}) }, "本地原段", 8, TD),
						G("a", { href: m({
							book: e.book,
							chapter: e.chapter
						}) }, "阅读本章", 8, ED),
						G("a", {
							href: e.url,
							target: "_blank",
							rel: "noreferrer"
						}, "在线原文 ↗", 8, DD)
					])])
				]))), 128)), u.value.items.length ? q("", !0) : (H(), U("p", OD, "可清空章节筛选，或换用英文术语。中文检索覆盖部分常用词。"))]),
				u.value.total > 8 || F(s) ? (H(), U("div", kD, [
					G("button", {
						id: "prev",
						disabled: F(s) < 8,
						onClick: t[5] ||= (e) => g(-8)
					}, [Y(F(Qc), { size: 17 }), t[18] ||= K("上一页", -1)], 8, AD),
					K(N(1 + Math.floor(F(s) / 8)) + " / " + N(Math.ceil(u.value.total / 8)), 1),
					G("button", {
						id: "next",
						disabled: F(s) + 8 >= u.value.total,
						onClick: t[6] ||= (e) => g(8)
					}, [t[19] ||= K(" 下一页", -1), Y(F($c), { size: 17 })], 8, jD)
				])) : q("", !0)
			], 64)) : l.value ? (H(), U("div", MD, [(H(!0), U(J, null, B(Object.entries(c.value), ([e, t], n) => (H(), U("a", {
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
			}, [G("div", PD, [(H(), W(Ar(p[n]), {
				size: 42,
				"stroke-width": 1.35
			})), G("span", null, "OPEN RN　/　0" + N(n + 1), 1)]), G("div", null, [
				G("small", null, N(t.year) + " · " + N(t.edition) + " edition", 1),
				G("h2", null, N(t.name), 1),
				G("div", FD, N(t.title), 1),
				G("div", ID, [K(N(Object.keys(t.chapters).length) + " 章 · " + N(t.count.toLocaleString()) + " 段 ", 1), Y(F(Bc), { size: 17 })])
			])], 12, ND))), 128))])) : q("", !0),
			t[22] ||= G("div", { class: "spread" }, [G("a", { href: "/ui/book-study.html" }, "教材多跳题验收 ↗"), G("small", null, "教材节选仅供学习，未逐段临床审校。")], -1),
			G("details", LD, [
				t[20] ||= G("summary", null, "来源、授权与加工说明", -1),
				t[21] ||= G("p", null, [
					K(" 教材由 Open RN 编写，Chippewa Valley Technical College 出版，采用 "),
					G("a", {
						href: "https://creativecommons.org/licenses/by/4.0/",
						target: "_blank",
						rel: "noreferrer"
					}, "CC BY 4.0"),
					K("。本站从美国国家医学图书馆开放档案节选正文，统一空白、筛选、去重，补充中文标题、术语和部分科普摘要。本地段号与原书页码无关，图表与部分练习未收录。 ")
				], -1),
				(H(!0), U(J, null, B(c.value, (e) => (H(), U("p", { key: e.url }, [
					G("a", {
						href: e.url,
						target: "_blank",
						rel: "noreferrer"
					}, N(e.title), 9, RD),
					K(" · " + N(e.year) + " · " + N(e.editors.join(" & ")) + " (eds.) · ", 1),
					G("a", {
						href: e.archive,
						target: "_blank",
						rel: "noreferrer"
					}, "原始档案", 8, zD)
				]))), 128))
			])
		]));
	}
}, [["__scopeId", "data-v-f4ceb725"]]);
// src/Ecg.vue
Z();
var VD = {
	key: 0,
	class: "panel"
}, HD = {
	key: 1,
	class: "grid ecg-view"
}, UD = { class: "panel" }, WD = { class: "spread" }, GD = { class: "row" }, KD = ["disabled"], qD = ["value"], JD = {
	key: 0,
	value: "file",
	disabled: ""
}, YD = ["value"], XD = {
	id: "waveSource",
	class: "muted"
}, ZD = {
	class: "wave",
	id: "plot"
}, QD = { class: "spread line" }, $D = ["href"], eO = { class: "panel" }, tO = { id: "prediction" }, nO = { class: "muted" }, rO = { class: "spread" }, iO = { class: "meter" }, aO = { class: "spread" }, oO = ["href"], sO = { key: 1 }, cO = { key: 0 }, lO = {
	key: 1,
	class: "line"
}, uO = { class: "panel" }, dO = { class: "row" }, fO = ["disabled"], pO = {
	id: "importStatus",
	role: "status"
}, mO = {
	key: 2,
	class: "loading"
}, hO = {
	__name: "Ecg",
	props: { route: Object },
	setup(e) {
		let t = e.route.id || "ptbxl-00009", n = /* @__PURE__ */ P("0,1,2"), r = /* @__PURE__ */ P(t), a = /* @__PURE__ */ P([]), o = /* @__PURE__ */ P({}), s = /* @__PURE__ */ wt(), c = /* @__PURE__ */ wt(), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(""), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(null), h = [];
		function g() {
			h.forEach((e) => e()), h = m.value ? [...m.value.querySelectorAll(".panel")].map((e) => mC(e, 2.4)) : [];
		}
		let _ = X(() => n.value === "all" ? c.value.wave.leads.map((e, t) => t) : n.value.split(",").map(Number));
		async function v() {
			f.value = "";
			try {
				[a.value, o.value, s.value] = await Promise.all([
					$("/api/samples"),
					$("/api/ecg/model"),
					$("/api/samples/" + encodeURIComponent(t))
				]), c.value = s.value, await Rn(), g();
			} catch (e) {
				f.value = e.message;
			}
		}
		function y() {
			r.value === t ? (c.value = s.value, d.value = "", n.value = "0,1,2", aS(window.innerWidth * .45, window.innerHeight * .42, .8)) : location.hash = "ecg/" + r.value;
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
					let e = JSON.parse(await t.text()), i = await $("/api/ecg/analyze", e);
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
		return La(() => {
			hx().catch(() => {}), v();
		}), Va(() => h.forEach((e) => e())), (e, h) => (H(), U("div", null, [h[16] ||= G("div", { class: "heading" }, [G("h1", null, "十二导联心电样例"), G("p", null, "查看公开记录的电信号。移动指针读取时间与电压，点击候选标签查看相关知识。")], -1), f.value ? (H(), U("section", VD, [K(N(f.value) + " ", 1), G("button", { onClick: v }, "重试")])) : c.value ? (H(), U("div", HD, [G("section", UD, [
			G("div", WD, [G("div", GD, [L(G("select", {
				id: "record",
				"aria-label": "样例编号",
				disabled: u.value,
				"onUpdate:modelValue": h[0] ||= (e) => r.value = e,
				onChange: y
			}, [(H(!0), U(J, null, B(a.value, (e) => (H(), U("option", {
				value: e.id,
				key: e.id
			}, N(e.id.toUpperCase()), 9, qD))), 128)), r.value === "file" ? (H(), U("option", JD, "已导入教学波形")) : q("", !0)], 40, KD), [[gc, r.value]]), L(G("select", {
				id: "lead",
				"aria-label": "选择导联",
				"onUpdate:modelValue": h[1] ||= (e) => n.value = e
			}, [
				h[4] ||= G("option", { value: "0,1,2" }, "肢体导联 I、II、III", -1),
				h[5] ||= G("option", { value: "3,4,5" }, "加压导联", -1),
				h[6] ||= G("option", { value: "6,7,8,9,10,11" }, "胸前导联", -1),
				h[7] ||= G("option", { value: "all" }, "全部 12 导联", -1),
				(H(!0), U(J, null, B(c.value.wave.leads, (e, t) => (H(), U("option", {
					key: t,
					value: String(t)
				}, N(e), 9, YD))), 128))
			], 512), [[gc, n.value]])]), G("button", {
				class: "btn",
				onClick: h[2] ||= (e) => p.value = !p.value
			}, [(H(), W(Ar(p.value ? F(wl) : F(Tl)), { size: 15 })), K(N(p.value ? "停止扫描" : "扫描波形"), 1)])]),
			G("p", XD, N(r.value === "file" ? "当前显示导入文件 " + c.value.filename : "当前显示公开样例 " + F(t).toUpperCase()), 1),
			G("div", ZD, [(H(), W(BC, {
				key: n.value + r.value,
				wave: c.value.wave,
				indices: _.value,
				playing: p.value
			}, null, 8, [
				"wave",
				"indices",
				"playing"
			]))]),
			G("div", QD, [h[8] ||= G("small", null, "10 秒　/　100 Hz　/　mV", -1), L(G("a", {
				target: "_blank",
				rel: "noreferrer",
				id: "publicData",
				href: s.value.source
			}, "PTB-XL 1.0.3 ↗", 8, $D), [[Ys, r.value !== "file"]])])
		]), G("aside", {
			class: "stack",
			ref_key: "sidePanels",
			ref: m
		}, [G("section", eO, [G("h2", null, [Y(F(jl), { size: 20 }), h[9] ||= K("模型候选标签", -1)]), G("div", tO, [
			G("p", nO, N(c.value.inference.model_version || o.value.status) + " · 分数非诊断概率", 1),
			(H(!0), U(J, null, B(c.value.inference.candidates, (e) => (H(), U("div", {
				class: "line",
				key: e.entity
			}, [
				G("div", rO, [G("b", null, N(e.label) + "　" + N(F(Bb)(e.entity)), 1), G("strong", null, N(e.score.toFixed(3)), 1)]),
				G("div", iO, [G("i", { style: i({ width: e.score * 100 + "%" }) }, null, 4)]),
				G("div", aO, [G("small", null, "阈值 " + N(e.threshold.toFixed(3)), 1), e.wiki_url ? (H(), U("a", {
					key: 0,
					href: "#wiki/" + e.entity
				}, "查看词条 →", 8, oO)) : (H(), U("span", sO, "暂无词条"))])
			]))), 128)),
			c.value.inference.candidates.length ? q("", !0) : (H(), U("p", cO, N(c.value.inference.status === "model_unavailable" ? "模型未加载，当前只展示波形。" : "证据不足，暂无达到阈值的标签。"), 1)),
			c.value.dataset_annotations ? (H(), U("details", lO, [h[10] ||= G("summary", null, "数据集原始标注", -1), G("pre", null, N(JSON.stringify(c.value.dataset_annotations, null, 2)), 1)])) : q("", !0)
		])]), G("section", uO, [
			h[13] ||= G("h3", null, "导入教学波形", -1),
			h[14] ||= G("p", { class: "muted" }, "仅导入去标识的公开教学 JSON。12 导联，每导联 1,000 点。分析后不写入数据库。", -1),
			G("div", dO, [G("button", {
				id: "save",
				onClick: b
			}, [Y(F(il), { size: 15 }), h[11] ||= K("导出示例", -1)]), G("button", {
				class: "primary",
				id: "open",
				onClick: h[3] ||= (e) => l.value.click(),
				disabled: u.value
			}, [Y(F(Ul), { size: 15 }), h[12] ||= K("导入分析 ", -1)], 8, fO)]),
			G("input", {
				ref_key: "file",
				ref: l,
				hidden: "",
				type: "file",
				accept: ".json",
				id: "upload",
				onChange: x
			}, null, 544),
			G("p", pO, N(d.value), 1)
		])], 512)])) : (H(), U("div", mO, [Y(F(Rc)), h[15] ||= K("加载心电波形…", -1)]))]));
	}
};
// src/evaluation.js
function gO() {
	let e = (e) => document.getElementById(e), t = Nb(), n = t.channel(), r = {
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
			let n = s("li", t + "　" + i.summaries[t]), r = c.path?.[e], a = i.references?.[t], o = gC(a?.url);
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
			let e = await Ab(async () => {
				let e;
				try {
					e = await fetch(i, { signal: t.signal });
				} catch (e) {
					throw Cb(e) || (e.network = !0), e;
				}
				if (!e.ok) {
					let t = "";
					try {
						t = (await e.json())?.detail || "";
					} catch {}
					let n = Error(typeof t == "string" && t ? t : "HTTP " + e.status);
					n.status = e.status;
					let r = Db(e.headers.get("Retry-After"));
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
			t.current() && !Cb(e) && g(e);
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
Z();
var _O = { class: "stack evaluate" }, vO = {
	__name: "Evaluation",
	setup(e) {
		let t = null;
		return La(() => {
			t = gO();
		}), Va(() => t?.()), (e, t) => (H(), U("div", _O, [...t[0] ||= [G("div", { class: "spread" }, [G("div", null, [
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
		]), G("div", { class: "row" }, [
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
		])], -1), Ii("<section class=\"panel\" id=\"overview\" hidden><div class=\"spread\"><h2>评分方法对照</h2><div class=\"row\"><span id=\"lookup-controls\" hidden><label>终点补查 <select id=\"lookup\"><option value=\"off\">关闭</option><option value=\"on\">开启</option></select></label></span><label>检索路径 <select id=\"mode\"><option value=\"hybrid\">RAG + 图谱 + SAG2</option><option value=\"sag2\">SAG2</option></select></label><label>候选上限 <select id=\"budget\"><option>8</option><option>4</option><option>16</option></select></label></div></div><p id=\"study\" class=\"muted\"></p><div id=\"summary\" aria-live=\"polite\"></div><div class=\"tablewrap\"><table><thead><tr><th>评分方法</th><th>完整回答率</th><th>两跳</th><th>三跳</th><th>MAP</th><th>P50</th><th>P95</th></tr></thead><tbody id=\"scores\"></tbody></table></div><details><summary>判分、耗时与数据来源</summary><p id=\"scope\"></p><p> 同一批公开教学题，先核对起始实体、每条关系和出处，再核对回答中每段摘要、原文与引用顺序。缺一环即记为未答全。两跳与三跳按有方向的关系数区分。 </p><p> 两种重排都在每轮补入前对备选打分。候选上限约束最终保留的唯一段落数量。MAP 是候选排序的平均精度均值，遗漏的相关段落按零分计。P50、P95 为重复请求的端到端毫秒数。每题只计一次完整率。 </p><p> 本系统使用 Human Phenotype Ontology Consortium 的 HPO 2026-12-09 版本。<a href=\"https://obophenotype.github.io/human-phenotype-ontology/\" target=\"_blank\" rel=\"noopener\">查看项目说明 ↗</a></p><p id=\"source\"></p><p>这是固定题集的本地记录，未采集访客问题。模型得分只用于排序，不代表诊断可信度。</p></details></section><section id=\"inspect\" hidden><div class=\"spread\"><h2>逐题核对</h2><div class=\"row\"><label>对照基准 <select id=\"baseline\"><option value=\"rules\">原规则</option><option value=\"rule_rerank\">规则重排</option><option value=\"seeds\">仅模型评分</option></select></label><label>筛选 <select id=\"filter\"><option value=\"all\">全部题目</option><option value=\"win\">模型重排补齐</option><option value=\"loss\">模型重排退步</option><option value=\"miss\">模型仍未答全</option><option value=\"three\">仅三跳题</option></select></label></div></div><div class=\"workspace\"><div class=\"panel\" id=\"questions\"></div><article class=\"panel\" id=\"detail\" aria-live=\"polite\"></article></div></section>", 2)]]));
	}
};
// src/Network.vue
Z();
var yO = { class: "network-view" }, bO = {
	key: 0,
	id: "catalog-warning",
	class: "panel",
	role: "alert"
}, xO = {
	key: 1,
	class: "panel atlas"
}, SO = { class: "spread atlas-tools" }, CO = ["value"], wO = ["value"], TO = {
	class: "muted",
	role: "status",
	id: "networkStats"
}, EO = {
	key: 0,
	class: "panel"
}, DO = {
	key: 1,
	id: "exploreArea"
}, OO = { class: "atlas-grid" }, kO = { class: "map-wrap" }, AO = { class: "map-key" }, jO = { key: 0 }, MO = { class: "spread" }, NO = { class: "tag" }, PO = { class: "row map-nav" }, FO = ["href"], IO = ["href"], LO = ["href"], RO = { key: 0 }, zO = ["data-index"], BO = ["data-select", "onClick"], VO = ["data-select", "onClick"], HO = ["data-ref"], UO = {
	key: 1,
	class: "muted"
}, WO = { class: "map-note" }, GO = { key: 2 }, KO = {
	__name: "Network",
	props: { route: Object },
	setup(e) {
		let t = X(() => e.route.id || (zb.value.has("QT") ? "QT" : Fb.value[0]?.id)), n = new Set(e.route.path ? e.route.path.split(",") : []), r = /* @__PURE__ */ P(2), i = /* @__PURE__ */ wt(null), a = /* @__PURE__ */ wt(null), s = /* @__PURE__ */ P(""), c = /* @__PURE__ */ P(), l = /* @__PURE__ */ P(), u = X(() => i.value?.source === "sqlite"), d = 0, f = null;
		function p(e) {
			location.hash = "network/" + e.target.value;
		}
		function m(e, t, r, i) {
			let o = t.filter((t) => t.from === e.id || t.to === e.id).sort((e, t) => Number(t === r) - Number(e === r)), s = t.filter((e) => e.proof).sort((e, t) => [...n].indexOf(vC(e)) - [...n].indexOf(vC(t)));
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
				let r = await $("/api/explore/" + encodeURIComponent(t.value) + "?depth=" + e);
				if (o !== d) return;
				i.value = r, await Rn(), o === d && c.value && (bC(c.value, r, n, m), f?.(), f = l.value ? mC(l.value, 2.2) : null);
			} catch (e) {
				d === o && (s.value = e.message);
			}
		}
		function g() {
			hx({ force: !0 }).catch(() => {});
		}
		return La(() => {
			hx().catch(() => {}), t.value && h(n.size > 2 ? 3 : 2);
		}), R(t, (e) => {
			e && h(n.size > 2 ? 3 : 2);
		}), Va(() => {
			d++, f?.();
		}), (e, d) => (H(), U("div", yO, [
			d[7] ||= G("div", { class: "heading" }, [G("h1", null, "心电知识图谱"), G("p", null, "从一个术语出发，沿箭头查看关系。选择节点或连线可核对出处。")], -1),
			F(Ib) ? (H(), U("p", bO, [K(" 术语目录加载失败：" + N(F(Ib)) + " ", 1), G("button", {
				type: "button",
				onClick: g
			}, "重试加载目录")])) : q("", !0),
			t.value ? (H(), U("section", xO, [G("div", SO, [
				G("label", null, [d[2] ||= K("中心术语 ", -1), G("select", {
					id: "origin",
					value: t.value,
					onChange: p
				}, [(H(!0), U(J, null, B(F(Fb), (e) => (H(), U("option", {
					key: e.id,
					value: e.id
				}, N(e.name) + " · " + N(e.id), 9, wO))), 128))], 40, CO)]),
				Y(F(Sv), {
					class: "levels",
					"aria-label": "展开层数",
					type: "single",
					orientation: "horizontal",
					"model-value": r.value,
					"onUpdate:modelValue": d[0] ||= (e) => h(e ?? r.value)
				}, {
					default: I(() => [(H(), U(J, null, B([
						1,
						2,
						3
					], (e) => Y(F(wv), {
						key: e,
						value: e,
						"data-depth": e
					}, {
						default: I(() => [K(N(e) + " 层 ", 1)]),
						_: 2
					}, 1032, ["value", "data-depth"])), 64))]),
					_: 1
				}, 8, ["model-value"]),
				G("span", TO, N(i.value ? (u.value ? "本地发布记录" : "Neo4j") + " · " + i.value.nodes.length + " 个术语 · " + i.value.edges.length + " 条关系" : s.value ? "读取失败" : "正在查询…"), 1)
			]), s.value ? (H(), U("p", EO, [K(N(s.value) + " ", 1), G("button", {
				id: "reloadMap",
				onClick: d[1] ||= (e) => h(r.value)
			}, "重试")])) : i.value ? (H(), U("div", DO, [G("div", OO, [G("div", kO, [
				(H(), U("svg", {
					ref_key: "svg",
					ref: c,
					id: "atlasSVG",
					"aria-label": "术语关系图"
				}, null, 512)),
				G("div", AO, [
					d[3] ||= G("span", null, "中心", -1),
					d[4] ||= G("span", null, "直接关联", -1),
					d[5] ||= G("span", null, "间接关联", -1),
					F(n).size ? (H(), U("span", jO, "引用路径")) : q("", !0)
				]),
				d[6] ||= G("div", { class: "zoom" }, [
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
				G("div", MO, [G("h2", null, N(a.value.n.name), 1), G("span", NO, N(a.value.n.kind), 1)]),
				G("div", PO, [
					G("a", { href: "#wiki/" + a.value.n.id }, "百科", 8, FO),
					G("a", { href: "#ask/" + a.value.n.id }, "去提问", 8, IO),
					a.value.n.id === t.value ? q("", !0) : (H(), U("a", {
						key: 0,
						href: "#network/" + a.value.n.id
					}, "设为中心 →", 8, LO))
				]),
				(H(!0), U(J, null, B(a.value.groups, (e) => (H(), U("section", {
					key: a.value.n.id + e.path,
					class: o({ "route-proof": e.path })
				}, [
					G("h3", null, N(e.path ? "引用路径" : "关联关系 · " + e.list.length), 1),
					e.path && F(n).size !== e.list.length ? (H(), U("small", RO, "当前层数或版本未覆盖全部引用，请重新核对。")) : q("", !0),
					(H(!0), U(J, null, B(e.list, (e) => (H(), U("div", {
						key: F(vC)(e),
						"data-index": [...F(n)].indexOf(F(vC)(e)) + 1,
						class: o(["fact", { picked: e === a.value.focus }])
					}, [G("div", null, [
						G("button", {
							class: "textbtn",
							"data-select": e.from,
							onClick: (t) => a.value.select(e.from)
						}, N(F(Bb)(e.from)), 9, BO),
						G("span", null, N(e.predicate) + " → ", 1),
						G("button", {
							class: "textbtn",
							"data-select": e.to,
							onClick: (t) => a.value.select(e.to)
						}, N(F(Bb)(e.to)), 9, VO)
					]), G("button", {
						class: "ref",
						"data-ref": e.support
					}, " 关系依据 · 第 " + N(e.support.split(".").pop()) + " 段 ↗ ", 9, HO)], 10, zO))), 128)),
					!e.path && !e.list.length ? (H(), U("p", UO, "还没有已发布的关系。")) : q("", !0)
				], 2))), 128))
			], 64)) : q("", !0)], 512)]), G("div", WO, " 拖动节点可调整布局，拖动空白处可平移。" + N(i.value.truncated ? "已限制显示范围，可切换中心查看更多关系。" : "") + N(u.value ? "图服务不可用，当前按资料库中已发布的关系绘制。" : ""), 1)])) : q("", !0)])) : (H(), U("p", GO, "暂无已发布的术语。"))
		]));
	}
}, qO = {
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
}, JO = {
	queued: "排队中",
	running: "执行中",
	succeeded: "已完成",
	failed: "失败"
}, YO = {
	graph: "同步 Neo4j",
	vectors: "构建向量",
	import: "导入草稿"
}, XO = {
	internal: "任务异常，请检查服务日志",
	revision_conflict: "来源版本冲突，整批未导入",
	graph_unavailable: "图谱连接失败",
	embedding_failed: "向量模型不可用"
};
function ZO(e) {
	return qO[e] || `未识别原因（${e || "unknown"}）`;
}
function QO(e) {
	return Array.isArray(e) ? e.filter(Boolean) : typeof e == "string" && e ? [e] : [];
}
function $O(e) {
	return e === "withdrawn" || e === "superseded";
}
function ek(e) {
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
function tk(e = {}) {
	let t = Array.isArray(e.drafts) ? e.drafts : Array.isArray(e.created) ? e.created : [], n = Object.entries(e.rejected || {}).map(([e, t]) => ({
		source: e,
		reasons: QO(t).map((e) => ({
			code: e,
			label: ZO(e)
		}))
	})), r = Object.entries(e.skipped || {}).map(([e, t]) => ({
		source: e,
		reason: t,
		label: ZO(t)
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
async function nk(e, t, { signal: n, attempts: r = 2, base: i = 150 } = {}) {
	let a = await Promise.all(e.map(async (e) => {
		try {
			let a = await Ab(() => t(e, n), {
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
async function rk(e) {
	let t = e.target.files?.[0];
	if (!t) return null;
	try {
		return await t.text();
	} finally {
		e.target.value = "";
	}
}
function ik(e) {
	if (!e || e.state !== "succeeded") return null;
	let t = e.result;
	if (!t || typeof t != "object" || !Object.keys(t).length) return {
		empty: !0,
		text: "任务已完成，但返回结果为空。"
	};
	if (Array.isArray(t.drafts)) {
		let e = tk(t);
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
var ak = ["open"], ok = { class: "form-grid" }, sk = [
	"type",
	"readonly",
	"data-key",
	"onUpdate:modelValue"
], ck = { id: "entityKeys" }, lk = ["value"], uk = { class: "form-grid" }, dk = ["data-key", "onUpdate:modelValue"], fk = ["onUpdate:modelValue"], pk = ["onClick"], mk = { class: "form-grid" }, hk = ["onUpdate:modelValue"], gk = ["onUpdate:modelValue"], _k = ["value"], vk = ["data-key", "onUpdate:modelValue"], yk = { class: "form-grid" }, bk = [
	"data-key",
	"list",
	"onUpdate:modelValue"
], xk = ["onClick"], Sk = ["onClick"], Ck = ["onClick"], wk = {
	class: "edit-error",
	role: "status"
}, Tk = {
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
		return (t, n) => (H(), U("details", {
			class: "line revision-form",
			open: !e.existing
		}, [
			n[7] ||= G("summary", null, "编辑资料并另存草稿", -1),
			G("button", {
				type: "button",
				"data-view": "",
				onClick: g
			}, "切换到" + N(i.value ? "表单" : " JSON"), 1),
			L(G("div", {
				class: "fields",
				onInput: v
			}, [
				G("div", ok, [(H(), U(J, null, B(c, (t, n) => G("label", { key: n }, [K(N(t), 1), L(G("input", {
					type: n === "url" ? "url" : "text",
					readonly: e.existing && n === "source",
					"data-key": n,
					"onUpdate:modelValue": (e) => p.value[n] = e
				}, null, 8, sk), [[_c, p.value[n]]])])), 64))]),
				n[6] ||= G("p", { class: "muted" }, "编号用字母、数字、下划线或短横线。关联已有概念时沿用原编号、名称和类别。", -1),
				G("datalist", ck, [(H(!0), U(J, null, B(p.value.entities, (e, t) => (H(), U("option", {
					value: e.id,
					key: t
				}, N(e.name), 9, lk))), 128))]),
				(H(!0), U(J, null, B(p.value.entities, (e, t) => (H(), U("fieldset", {
					class: "entity",
					key: t
				}, [
					G("legend", null, "实体 " + N(t + 1), 1),
					G("div", uk, [(H(), U(J, null, B(l, (t, n) => G("label", { key: n }, [K(N(t), 1), L(G("input", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t
					}, null, 8, dk), [[pc, e[n]]])])), 64)), G("label", null, [n[3] ||= K("别名（每行一个，可选）", -1), L(G("textarea", {
						"data-key": "aliases",
						"onUpdate:modelValue": (t) => e.aliases = t
					}, null, 8, fk), [[pc, e.aliases]])])]),
					G("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.entities, t)
					}, "移除实体", 8, pk)
				]))), 128)),
				G("button", {
					"data-add": "entity",
					onClick: n[0] ||= (e) => _(p.value.entities, null, { aliases: "" })
				}, "＋ 添加实体"),
				(H(!0), U(J, null, B(p.value.passages, (e, t) => (H(), U("fieldset", {
					class: "passage",
					key: t
				}, [
					G("legend", null, "证据段落 " + N(t + 1), 1),
					G("div", mk, [G("label", null, [n[4] ||= K("章节或页码", -1), L(G("input", {
						"data-key": "section",
						"onUpdate:modelValue": (t) => e.section = t
					}, null, 8, hk), [[pc, e.section]])]), G("label", null, [n[5] ||= K("段落类型", -1), L(G("select", {
						"data-key": "kind",
						"onUpdate:modelValue": (t) => e.kind = t,
						onChange: v
					}, [(H(), U(J, null, B(s, (e, t) => G("option", {
						key: t,
						value: t
					}, N(e), 9, _k)), 64))], 40, gk), [[gc, e.kind]])])]),
					(H(), U(J, null, B(u, (t, n) => G("label", { key: n }, [K(N(t), 1), L(G("textarea", {
						"data-key": n,
						"onUpdate:modelValue": (t) => e[n] = t,
						rows: "3"
					}, null, 8, vk), [[pc, e[n]]])])), 64)),
					(H(!0), U(J, null, B(e.relations, (t, n) => (H(), U("fieldset", {
						class: "relation",
						key: n
					}, [
						G("legend", null, "关系 " + N(n + 1), 1),
						G("div", yk, [(H(), U(J, null, B(d, (e, n) => G("label", { key: n }, [K(N(e), 1), L(G("input", {
							"data-key": n,
							list: n === "predicate" ? void 0 : "entityKeys",
							"onUpdate:modelValue": (e) => t[n] = e
						}, null, 8, bk), [[pc, t[n]]])])), 64))]),
						G("button", {
							"data-remove": "",
							class: "textbtn danger",
							onClick: (t) => _(e.relations, n)
						}, "移除关系", 8, xk)
					]))), 128)),
					G("button", {
						"data-add": "relation",
						onClick: (t) => _(e.relations)
					}, "＋ 添加关系", 8, Sk),
					G("button", {
						"data-remove": "",
						class: "textbtn danger",
						onClick: (e) => _(p.value.passages, t)
					}, "移除段落", 8, Ck)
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
			], 544), [[Ys, !i.value]]),
			L(G("textarea", {
				"onUpdate:modelValue": n[2] ||= (e) => a.value = e,
				id: "json",
				class: "mono",
				rows: "16",
				"aria-label": "来源 JSON",
				onInput: v
			}, null, 544), [[Ys, i.value], [pc, a.value]]),
			G("p", wk, N(o.value), 1),
			G("button", {
				class: "primary",
				"data-action": "save",
				onClick: y
			}, "提交新草稿")
		], 8, ak));
	}
};
// src/BatchOutcome.vue
Z();
var Ek = { class: "batch-outcome" }, Dk = {
	class: "row batch-counts",
	"aria-label": "批次计数"
}, Ok = { "data-batch-count": "created" }, kk = { "data-batch-count": "rejected" }, Ak = { "data-batch-count": "skipped" }, jk = {
	key: 0,
	class: "muted"
}, Mk = {
	key: 1,
	class: "batch-section"
}, Nk = { class: "batch-items" }, Pk = { key: 0 }, Fk = { key: 1 }, Ik = ["title"], Lk = {
	key: 2,
	class: "batch-section"
}, Rk = { class: "batch-items" }, zk = {
	key: 0,
	class: "reason"
}, Bk = {
	key: 3,
	class: "batch-section"
}, Vk = { class: "batch-items" }, Hk = { class: "reason" }, Uk = /*#__PURE__*/ gx({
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
		let t = e, n = X(() => tk(t.result || {}));
		return (t, r) => (H(), U("div", Ek, [
			G("div", Dk, [
				G("span", null, [G("b", Ok, N(n.value.createdCount), 1), K(" " + N(e.createdLabel), 1)]),
				G("span", null, [G("b", kk, N(n.value.rejectedCount), 1), r[0] ||= K(" 已拒绝", -1)]),
				G("span", null, [G("b", Ak, N(n.value.skippedCount), 1), r[1] ||= K(" 已跳过", -1)])
			]),
			n.value.total ? q("", !0) : (H(), U("p", jk, "批次结果为空（没有创建、拒绝或跳过项）。")),
			n.value.createdCount ? (H(), U("div", Mk, [r[2] ||= G("h4", null, "已创建", -1), G("ul", Nk, [(H(!0), U(J, null, B(n.value.ids, (t) => (H(), U("li", { key: t }, [e.createdMeta[t] ? (H(), U("span", Pk, [K(N(e.createdMeta[t].source) + " ", 1), G("small", null, "v" + N(e.createdMeta[t].version), 1)])) : (H(), U("span", Fk, "修订")), G("code", {
				class: "digest",
				title: t
			}, N(t), 9, Ik)]))), 128))])])) : q("", !0),
			n.value.rejectedCount ? (H(), U("div", Lk, [r[3] ||= G("h4", null, "已拒绝", -1), G("ul", Rk, [(H(!0), U(J, null, B(n.value.rejected, (e) => (H(), U("li", { key: e.source }, [
				G("b", null, N(e.source), 1),
				(H(!0), U(J, null, B(e.reasons, (e) => (H(), U("span", {
					key: e.code,
					class: "reason"
				}, [K(N(e.label) + " ", 1), G("code", null, N(e.code), 1)]))), 128)),
				e.reasons.length ? q("", !0) : (H(), U("span", zk, "未提供原因"))
			]))), 128))])])) : q("", !0),
			n.value.skippedCount ? (H(), U("div", Bk, [r[4] ||= G("h4", null, "已跳过", -1), G("ul", Vk, [(H(!0), U(J, null, B(n.value.skipped, (e) => (H(), U("li", { key: e.source }, [G("b", null, N(e.source), 1), G("span", Hk, [K(N(e.label) + " ", 1), G("code", null, N(e.reason), 1)])]))), 128))])])) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-14a65371"]]);
// src/AdminJobs.vue
Z();
var Wk = {
	class: "panel maintenance",
	id: "admin-jobs",
	open: ""
}, Gk = { class: "row job-controls" }, Kk = ["disabled"], qk = ["disabled"], Jk = ["disabled"], Yk = ["disabled"], Xk = ["disabled"], Zk = ["disabled"], Qk = ["disabled"], $k = {
	key: 0,
	class: "warn"
}, eA = {
	key: 1,
	role: "alert",
	class: "warn"
}, tA = {
	key: 2,
	role: "alert",
	class: "line"
}, nA = {
	key: 3,
	class: "muted"
}, rA = {
	key: 4,
	id: "jobs-loaded"
}, iA = {
	key: 0,
	id: "jobs-empty",
	class: "muted"
}, aA = {
	key: 1,
	id: "job-list",
	class: "list job-list"
}, oA = ["data-job-id"], sA = { class: "spread" }, cA = { class: "row" }, lA = { class: "tag" }, uA = {
	key: 0,
	class: "warn"
}, dA = { key: 0 }, fA = {
	key: 0,
	class: "warn"
}, pA = {
	key: 2,
	class: "muted"
}, mA = {
	key: 5,
	id: "jobs-meta-failed",
	class: "warn"
}, hA = ["disabled"], gA = {
	key: 6,
	id: "jobs-refresh-error",
	class: "line warn",
	role: "status"
}, _A = {
	key: 7,
	class: "muted"
}, vA = /*#__PURE__*/ gx({
	__name: "AdminJobs",
	emits: ["changed"],
	setup(e, { emit: t }) {
		let n = t, r = Nb(), i = r.channel(), a = r.channel(), o = r.channel(), s = null, c = null, l = 0, u = 0, d = /* @__PURE__ */ P([]), f = /* @__PURE__ */ P(!1), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(!1), h = /* @__PURE__ */ P(""), g = /* @__PURE__ */ P(""), _ = /* @__PURE__ */ P(!1), v = /* @__PURE__ */ P(!1), y = /* @__PURE__ */ P(""), b = /* @__PURE__ */ P(0), x = /* @__PURE__ */ P(""), S = /* @__PURE__ */ P(), C = /* @__PURE__ */ P({}), w = /* @__PURE__ */ P([]), T = /* @__PURE__ */ P(!1), E = (e) => e.state === "queued" || e.state === "running", D = X(() => d.value.filter(E).length), ee = X(() => d.value.map((e) => ({
			...e,
			summary: ik(e)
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
				let { meta: e, failed: r } = await nk(t, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: n.signal });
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
				let r = await Ab(() => $("/api/admin/jobs", void 0, void 0, { signal: t.signal }), {
					attempts: e ? 2 : 1,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				let i = new Map(d.value.map((e) => [e.id, e.state]));
				d.value = r, f.value = !0, h.value = "", g.value = "", u = 0, r.some((e) => e.state === "succeeded" && i.has(e.id) && i.get(e.id) !== "succeeded") && n("changed"), r.some(E) && !_.value ? k(2e3) : O(), te(r);
			} catch (e) {
				if (Cb(e) || !t.current()) return;
				f.value ? (u += 1, g.value = e.message, d.value.some(E) && k(Number.isFinite(e.retryAfterMs) ? e.retryAfterMs : kb(u, e, {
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
				t.drafts = ek(x.value);
			} catch (e) {
				y.value = e.message;
				return;
			}
			v.value = !0;
			let n = a.start();
			try {
				let r = await $("/api/admin/jobs", t, void 0, { signal: n.signal });
				if (!n.current()) return;
				i.cancel(), p.value = m.value = !1, d.value = [r, ...d.value.filter((e) => e.id !== r.id)], f.value = !0, h.value = "", g.value = "", _.value = !1, u = 0, e === "import" && (x.value = "", S.value && (S.value.value = "")), Vb(e === "import" ? "已提交导入任务" : "已提交维护任务"), k(600);
			} catch (e) {
				if (Cb(e) || !n.current()) return;
				e.status === 404 ? y.value = "当前后端暂不支持后台任务接口。" : y.value = e.message, e.status === 429 && Number.isFinite(e.retryAfterMs) && ie(e.retryAfterMs);
			} finally {
				v.value = !1, n.end();
			}
		}
		async function oe(e) {
			try {
				let t = await rk(e);
				if (t == null) return;
				x.value = t, y.value = "";
			} catch {
				y.value = "无法读取这个 JSON 文件。";
			}
		}
		return La(() => re(!0)), Va(() => {
			c && clearInterval(c), O(), r.dispose();
		}), (e, t) => (H(), U("details", Wk, [
			G("summary", null, "后台任务与维护反馈 · " + N(D.value) + " 项进行中", 1),
			t[8] ||= G("p", { class: "muted" }, " 导入草稿、构建向量或同步图谱会进入单一后台队列。任务失败与刷新中断分开显示；空结果不会当作成功导入。 ", -1),
			G("div", Gk, [
				G("input", {
					ref_key: "fileInput",
					ref: S,
					id: "job-import-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "草稿 JSON 文件",
					disabled: v.value || b.value > 0,
					onChange: oe
				}, null, 40, Kk),
				G("button", {
					type: "button",
					"data-action": "job-import",
					disabled: v.value || b.value > 0,
					onClick: t[0] ||= (e) => ae("import")
				}, " 提交导入任务 ", 8, qk),
				G("button", {
					type: "button",
					"data-action": "job-vectors",
					disabled: v.value || b.value > 0,
					onClick: t[1] ||= (e) => ae("vectors")
				}, " 构建向量 ", 8, Jk),
				G("button", {
					type: "button",
					"data-action": "job-graph",
					disabled: v.value || b.value > 0,
					onClick: t[2] ||= (e) => ae("graph")
				}, " 同步图谱任务 ", 8, Yk),
				G("button", {
					type: "button",
					onClick: j,
					disabled: m.value
				}, "刷新任务", 8, Xk),
				_.value ? (H(), U("button", {
					key: 1,
					type: "button",
					onClick: j
				}, "继续刷新")) : (H(), U("button", {
					key: 0,
					type: "button",
					onClick: A,
					disabled: !D.value && !m.value
				}, "暂停自动刷新", 8, Zk))
			]),
			L(G("textarea", {
				id: "job-import-json",
				"onUpdate:modelValue": t[3] ||= (e) => x.value = e,
				rows: "3",
				"aria-label": "草稿批次 JSON",
				placeholder: "草稿 JSON 数组：每项含 article（可选 base_revision）",
				disabled: v.value
			}, null, 8, Qk), [[pc, x.value]]),
			b.value ? (H(), U("p", $k, "维护队列已满，约 " + N(b.value) + " 秒后可重试。", 1)) : q("", !0),
			y.value ? (H(), U("p", eA, N(y.value), 1)) : q("", !0),
			h.value ? (H(), U("div", tA, [G("p", null, N(h.value), 1), G("button", {
				type: "button",
				onClick: t[4] ||= (e) => re(!0)
			}, "重试")])) : q("", !0),
			!f.value && !h.value && p.value ? (H(), U("p", nA, "正在读取后台任务…")) : q("", !0),
			f.value ? (H(), U("div", rA, [d.value.length ? (H(), U("div", aA, [(H(!0), U(J, null, B(ee.value, (e) => (H(), U("article", {
				key: e.id,
				class: "job-row",
				"data-job-id": e.id
			}, [G("div", sA, [G("div", cA, [G("span", lA, N(F(JO)[e.state] || e.state), 1), G("b", null, N(F(YO)[e.kind] || e.kind), 1)]), G("small", null, N(new Date(e.created).toLocaleString()) + " · " + N(e.id.slice(0, 8)), 1)]), e.state === "failed" ? (H(), U("p", uA, [K(" 失败：" + N(F(XO)[e.error] || e.error || "未知错误"), 1), e.error ? (H(), U("code", dA, N(e.error), 1)) : q("", !0)])) : e.summary?.import ? (H(), U(J, { key: 1 }, [e.summary.empty ? (H(), U("p", fA, N(e.summary.text), 1)) : q("", !0), Y(Uk, {
				result: e.result,
				"created-meta": C.value,
				"created-label": "已创建草稿"
			}, null, 8, ["result", "created-meta"])], 64)) : e.summary ? (H(), U("p", pA, N(e.summary.text), 1)) : q("", !0)], 8, oA))), 128))])) : (H(), U("p", iA, "暂无后台任务。"))])) : q("", !0),
			w.value.length ? (H(), U("p", mA, [K(" 有 " + N(w.value.length) + " 条已创建草稿的来源信息未读取成功。 ", 1), G("button", {
				type: "button",
				"data-action": "retry-jobs-meta",
				disabled: T.value,
				onClick: ne
			}, N(T.value ? "正在重试…" : "重试读取来源信息"), 9, hA)])) : q("", !0),
			g.value && f.value ? (H(), U("div", gA, [
				t[5] ||= G("b", null, "任务刷新中断：", -1),
				K(N(g.value), 1),
				t[6] ||= G("br", null, null, -1),
				t[7] ||= G("small", null, "后台任务可能仍在运行；将自动重试，不会把列表当作空结果。", -1),
				G("button", {
					type: "button",
					onClick: j
				}, "立即刷新")
			])) : q("", !0),
			_.value ? (H(), U("p", _A, "已暂停自动刷新，后台任务仍在运行。")) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-aa9dd069"]]);
// src/AdminSourceApproval.vue
Z();
var yA = {
	class: "panel source-approval",
	id: "source-approval",
	"aria-labelledby": "source-approval-title"
}, bA = { class: "spread" }, xA = ["disabled"], SA = {
	key: 0,
	class: "muted"
}, CA = {
	key: 1,
	role: "alert",
	class: "line"
}, wA = { class: "contract-top" }, TA = {
	id: "contract-list",
	class: "list contract-list"
}, EA = [
	"aria-pressed",
	"data-contract-digest",
	"onClick"
], DA = { class: "tag" }, OA = { key: 0 }, kA = {
	key: 0,
	id: "contract-active"
}, AA = { class: "spread" }, jA = { class: "muted" }, MA = { class: "tag" }, NA = { key: 0 }, PA = {
	key: 0,
	role: "alert",
	class: "warn"
}, FA = {
	key: 1,
	class: "muted"
}, IA = { key: 2 }, LA = {
	id: "contract-review-log",
	class: "review-log"
}, RA = { class: "tag" }, zA = {
	key: 3,
	class: "muted"
}, BA = { id: "contract-review" }, VA = { class: "row" }, HA = ["disabled"], UA = ["disabled"], WA = {
	key: 1,
	class: "muted"
}, GA = { class: "spread" }, KA = { key: 0 }, qA = {
	key: 1,
	class: "tag"
}, JA = {
	key: 2,
	class: "tag"
}, YA = { class: "muted" }, XA = { id: "contract-digest" }, ZA = {
	key: 0,
	class: "muted"
}, QA = { class: "contract-fields" }, $A = { for: "contract-source-type" }, ej = ["disabled"], tj = { for: "contract-edition" }, nj = ["disabled"], rj = { for: "contract-responsible" }, ij = ["disabled"], aj = { class: "check-label" }, oj = ["disabled"], sj = { for: "contract-license" }, cj = ["disabled"], lj = ["for"], uj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], dj = ["for"], fj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], pj = ["for"], mj = [
	"id",
	"onUpdate:modelValue",
	"disabled",
	"aria-label"
], hj = {
	key: 0,
	class: "muted"
}, gj = { class: "row" }, _j = ["disabled"], vj = ["disabled"], yj = {
	key: 1,
	id: "contract-preflight",
	"aria-live": "polite",
	class: "line"
}, bj = { key: 0 }, xj = {
	key: 2,
	id: "contract-error",
	role: "alert",
	class: "warn"
}, Sj = {
	key: 1,
	class: "muted"
}, Cj = { id: "contract-batch-import" }, wj = ["disabled"], Tj = ["disabled"], Ej = { class: "row" }, Dj = ["disabled"], Oj = {
	key: 0,
	role: "alert",
	class: "warn"
}, kj = {
	key: 1,
	id: "contract-batch-result",
	"aria-live": "polite"
}, Aj = {
	key: 0,
	id: "batch-meta-failed",
	class: "warn"
}, jj = ["disabled"], Mj = /*#__PURE__*/ gx({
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
		let n = e, r = t, i = Nb();
		Va(() => i.dispose());
		let a = i.channel(), o = i.channel(), s = i.channel(), c = i.channel(), l = /* @__PURE__ */ P([]), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(!1), f = /* @__PURE__ */ P(""), p = /* @__PURE__ */ P(!1), m = /* @__PURE__ */ P(!1), h = /* @__PURE__ */ P(""), g = /* @__PURE__ */ P(null), _ = /* @__PURE__ */ P(""), v = /* @__PURE__ */ P(""), y = /* @__PURE__ */ P(null), b = /* @__PURE__ */ P(""), x = /* @__PURE__ */ P({
			source_type: "textbook",
			license_scope: "",
			publication_allowed: !0,
			edition: "",
			responsible: "",
			locations: []
		}), S = /* @__PURE__ */ P(""), C = /* @__PURE__ */ P(!1), w = /* @__PURE__ */ P(""), T = /* @__PURE__ */ P(null), E = /* @__PURE__ */ P({}), D = /* @__PURE__ */ P([]), ee = /* @__PURE__ */ P(!1), O = "", k = X(() => l.value.find((e) => e.digest === n.digest)), A = X(() => l.value.find((e) => e.digest === v.value) || k.value);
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
				let e = await Ab(() => $("/api/admin/source-contracts", void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				l.value = e, u.value = !0, f.value = "", p.value = !1, v.value && !e.some((e) => e.digest === v.value) && (v.value = "");
			} catch (e) {
				if (Cb(e) || !t.current()) return;
				p.value = e.status === 404, f.value = p.value ? "当前后端暂不支持来源契约接口，请升级到包含来源审批的版本。" : e.message;
			} finally {
				t.current() && (d.value = !1), t.end();
			}
		}
		async function ne(e) {
			let t = o.start();
			_.value = "", g.value = null;
			try {
				let n = await $("/api/admin/source-contracts/" + encodeURIComponent(e.source) + "/" + encodeURIComponent(e.digest), void 0, void 0, { signal: t.signal });
				t.current() && (g.value = n);
			} catch (e) {
				!Cb(e) && t.current() && (_.value = e.message);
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
				return await $(t, n, void 0, { signal: r.signal });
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
				y.value = n, O = t, Vb(n.ready ? "来源契约预检通过" : "预检发现需要修正的来源信息");
			} catch (e) {
				Cb(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约预检。" : e.message, e.status === 404 && (p.value = !0));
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
				v.value = r.digest, Vb("来源契约已登记，等待审核"), await te();
			} catch (e) {
				Cb(e) || (h.value = e.status === 404 ? "当前后端暂不支持来源契约登记。" : e.message);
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
				Vb(e === "approved" ? "来源契约已审核通过" : "来源契约已退回"), await te();
			} catch (e) {
				Cb(e) || (h.value = e.status === 404 ? "来源契约不存在，请刷新列表。" : e.message);
			} finally {
				m.value = !1;
			}
		}
		async function ce(e) {
			try {
				let t = await rk(e);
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
			let { meta: n, failed: r } = await nk(e, (e, t) => $("/api/revisions/" + encodeURIComponent(e), void 0, void 0, { signal: t }), { signal: t });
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
				let n = await $("/api/admin/source-contracts/import", { articles: e }, void 0, { signal: t.signal });
				if (!t.current() || (T.value = n, Array.isArray(n.created) && n.created.length && (await le(n.created, t.signal), !t.current()))) return;
				Vb("来源契约批次导入已完成"), r("changed");
			} catch (e) {
				!Cb(e) && t.current() && (w.value = e.message);
			} finally {
				C.value = !1, t.end();
			}
		}
		return La(() => te(!0)), (e, t) => (H(), U("section", yA, [G("div", bA, [t[13] ||= G("div", null, [G("h3", { id: "source-approval-title" }, "来源审批与批次导入"), G("p", { class: "muted" }, "对当前修订预检来源契约，登记后再审核。契约只对完全相同的内容摘要生效。")], -1), G("button", {
			type: "button",
			onClick: t[0] ||= (e) => te(!0),
			disabled: d.value
		}, "刷新契约", 8, xA)]), d.value && !u.value ? (H(), U("p", SA, "正在读取来源契约…")) : f.value ? (H(), U("div", CA, [G("p", null, N(f.value), 1), G("button", {
			type: "button",
			onClick: t[1] ||= (e) => te(!0)
		}, "重试")])) : (H(), U(J, { key: 2 }, [
			G("div", wA, [G("div", null, [t[15] ||= G("h4", null, "契约列表", -1), G("div", TA, [(H(!0), U(J, null, B(l.value, (e) => (H(), U("button", {
				key: e.digest,
				type: "button",
				"aria-pressed": A.value?.digest === e.digest,
				"data-contract-digest": e.digest,
				onClick: (t) => v.value = e.digest
			}, [G("span", null, [
				G("b", null, N(e.source), 1),
				t[14] ||= K(),
				G("small", null, N(e.digest.slice(0, 12)) + "…", 1)
			]), G("span", DA, N(F($b)[e.review_status] || e.review_status), 1)], 8, EA))), 128)), l.value.length ? q("", !0) : (H(), U("small", OA, "暂无来源契约"))])]), G("div", null, [A.value ? (H(), U("div", kA, [
				G("div", AA, [G("h4", null, N(A.value.source) + " · " + N(A.value.digest.slice(0, 12)) + "…", 1), v.value ? (H(), U("button", {
					key: 0,
					type: "button",
					class: "plain",
					onClick: t[2] ||= (e) => v.value = ""
				}, "跟随当前修订")) : q("", !0)]),
				G("p", jA, [
					t[16] ||= K(" 审核状态：", -1),
					G("span", MA, N(F($b)[A.value.review_status] || A.value.review_status), 1),
					A.value.reviewer ? (H(), U("span", NA, " · 审核人 " + N(A.value.reviewer), 1)) : q("", !0)
				]),
				_.value ? (H(), U("p", PA, N(_.value), 1)) : q("", !0),
				g.value?.declaration ? (H(), U("p", FA, [
					K(" 授权范围：" + N(g.value.declaration.license_scope), 1),
					t[17] ||= G("br", null, null, -1),
					K("版次：" + N(g.value.declaration.edition) + " · 责任人：" + N(g.value.declaration.responsible), 1)
				])) : q("", !0),
				g.value?.review_log?.length ? (H(), U("div", IA, [t[18] ||= G("h5", null, "审批记录", -1), G("ul", LA, [(H(!0), U(J, null, B(g.value.review_log, (e) => (H(), U("li", { key: e.id }, [
					G("span", RA, N(F($b)[e.decision] || e.decision), 1),
					G("small", null, N(e.reviewer) + " · " + N(e.at), 1),
					G("p", null, N(e.note || "（无备注）"), 1)
				]))), 128))])])) : g.value ? (H(), U("p", zA, "暂无审批记录")) : q("", !0),
				G("div", BA, [L(G("textarea", {
					id: "contract-review-note",
					"onUpdate:modelValue": t[3] ||= (e) => b.value = e,
					placeholder: "填写来源审批意见",
					"aria-label": "来源审批意见"
				}, null, 512), [[pc, b.value]]), G("div", VA, [G("button", {
					type: "button",
					"data-action": "contract-approved",
					disabled: m.value,
					onClick: t[4] ||= (e) => se("approved")
				}, " 审核通过 ", 8, HA), G("button", {
					type: "button",
					"data-action": "contract-rejected",
					disabled: m.value,
					onClick: t[5] ||= (e) => se("rejected")
				}, " 退回契约 ", 8, UA)])])
			])) : (H(), U("p", WA, "从契约列表选择一项查看审批记录与审核入口。"))])]),
			t[32] ||= G("hr", null, null, -1),
			n.article?.source ? (H(), U(J, { key: 0 }, [
				G("div", GA, [G("h4", null, [
					K(" 当前修订 · " + N(n.article.source) + " ", 1),
					n.version ? (H(), U("small", KA, "v" + N(n.version), 1)) : q("", !0),
					k.value ? (H(), U("span", qA, N(F($b)[k.value.review_status] || k.value.review_status), 1)) : (H(), U("span", JA, "未登记契约"))
				]), G("span", YA, [t[19] ||= K("摘要 ", -1), G("code", XA, N(n.digest || "（保存后生成）"), 1)])]),
				k.value ? (H(), U("p", ZA, [t[20] ||= K(" 这一内容摘要已有契约。 ", -1), G("button", {
					type: "button",
					class: "plain",
					onClick: t[6] ||= (e) => v.value = k.value.digest
				}, "查看或审核")])) : q("", !0),
				G("form", {
					id: "contract-form",
					onSubmit: bc(ae, ["prevent"])
				}, [
					G("div", QA, [
						G("label", $A, [t[22] ||= K(" 来源类型 ", -1), L(G("select", {
							id: "contract-source-type",
							"onUpdate:modelValue": t[7] ||= (e) => x.value.source_type = e,
							disabled: m.value
						}, [...t[21] ||= [Ii("<option value=\"textbook\" data-v-b6ceff77>教材</option><option value=\"professional_society\" data-v-b6ceff77>专业学会</option><option value=\"hospital_teaching\" data-v-b6ceff77>医院教学</option><option value=\"guideline\" data-v-b6ceff77>指南</option><option value=\"other\" data-v-b6ceff77>其他</option>", 5)]], 8, ej), [[gc, x.value.source_type]])]),
						G("label", tj, [t[23] ||= K(" 版次 ", -1), L(G("input", {
							id: "contract-edition",
							"onUpdate:modelValue": t[8] ||= (e) => x.value.edition = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "例如：2024 第 1 版"
						}, null, 8, nj), [[pc, x.value.edition]])]),
						G("label", rj, [t[24] ||= K(" 来源责任人 ", -1), L(G("input", {
							id: "contract-responsible",
							"onUpdate:modelValue": t[9] ||= (e) => x.value.responsible = e,
							maxlength: "160",
							disabled: m.value,
							placeholder: "维护来源的负责人"
						}, null, 8, ij), [[pc, x.value.responsible]])]),
						G("label", aj, [L(G("input", {
							id: "contract-allowed",
							type: "checkbox",
							"onUpdate:modelValue": t[10] ||= (e) => x.value.publication_allowed = e,
							disabled: m.value
						}, null, 8, oj), [[mc, x.value.publication_allowed]]), t[25] ||= K(" 允许公开发布 ", -1)])
					]),
					G("label", sj, [t[26] ||= K(" 授权范围 ", -1), L(G("textarea", {
						id: "contract-license",
						"onUpdate:modelValue": t[11] ||= (e) => x.value.license_scope = e,
						rows: "2",
						maxlength: "1600",
						disabled: m.value,
						placeholder: "写明许可和可发布的摘要/短摘范围"
					}, null, 8, cj), [[pc, x.value.license_scope]])]),
					G("fieldset", null, [
						t[27] ||= G("legend", null, "逐段出处", -1),
						t[28] ||= G("p", { class: "muted" }, "每个段落都要能回到原文的具体位置；改动内容后摘要会变化，需要重新登记并审核。", -1),
						(H(!0), U(J, null, B(x.value.locations, (e, t) => (H(), U("div", {
							key: t,
							class: "contract-location"
						}, [
							G("b", null, "第 " + N(t + 1) + " 段", 1),
							G("label", { for: "contract-chapter-" + t }, [K(" 第 " + N(t + 1) + " 段章节 ", 1), L(G("input", {
								id: "contract-chapter-" + t,
								"onUpdate:modelValue": (t) => e.chapter = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段章节"
							}, null, 8, uj), [[pc, e.chapter]])], 8, lj),
							G("label", { for: "contract-page-" + t }, [K(" 第 " + N(t + 1) + " 段页码 ", 1), L(G("input", {
								id: "contract-page-" + t,
								"onUpdate:modelValue": (t) => e.page = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段页码"
							}, null, 8, fj), [[pc, e.page]])], 8, dj),
							G("label", { for: "contract-locator-" + t }, [K(" 第 " + N(t + 1) + " 段原文定位 ", 1), L(G("input", {
								id: "contract-locator-" + t,
								"onUpdate:modelValue": (t) => e.locator = t,
								disabled: m.value,
								"aria-label": "第 " + (t + 1) + " 段原文定位"
							}, null, 8, mj), [[pc, e.locator]])], 8, pj)
						]))), 128)),
						x.value.locations.length ? q("", !0) : (H(), U("p", hj, "该修订没有段落，无法登记逐段出处。"))
					]),
					G("div", gj, [G("button", {
						type: "submit",
						"data-action": "preflight",
						disabled: m.value
					}, "预检", 8, _j), G("button", {
						type: "button",
						"data-action": "register-contract",
						disabled: m.value,
						onClick: oe
					}, " 登记来源契约 ", 8, vj)])
				], 32),
				y.value ? (H(), U("div", yj, [y.value.ready ? (H(), U("p", bj, [...t[29] ||= [G("b", null, "预检通过。", -1), K("可以登记来源契约；登记后仍需审核。", -1)]])) : (H(), U(J, { key: 1 }, [G("p", null, [G("b", null, "预检未通过（" + N(y.value.reasons.length) + " 项）", 1)]), G("ul", null, [(H(!0), U(J, null, B(y.value.reasons, (e) => (H(), U("li", { key: e }, [K(N(F(ZO)(e)) + " ", 1), G("code", null, N(e), 1)]))), 128))])], 64))])) : q("", !0),
				h.value ? (H(), U("p", xj, N(h.value), 1)) : q("", !0)
			], 64)) : (H(), U("p", Sj, "先在左侧选择一个版本或新建资料，再填写来源契约。")),
			t[33] ||= G("hr", null, null, -1),
			G("section", Cj, [
				t[30] ||= G("h4", null, "来源契约批次导入", -1),
				t[31] ||= G("p", { class: "muted" }, " 粘贴 1 至 20 份文章组成的 JSON 数组（或 {\"articles\": [...] }）。已审核的契约内容会创建并发布版本； 被拒绝和跳过的来源会逐项返回原因。 ", -1),
				G("input", {
					id: "contract-batch-file",
					type: "file",
					accept: ".json,application/json",
					"aria-label": "来源契约批次 JSON 文件",
					disabled: C.value,
					onChange: ce
				}, null, 40, wj),
				L(G("textarea", {
					id: "contract-batch",
					"onUpdate:modelValue": t[12] ||= (e) => S.value = e,
					rows: "4",
					"aria-label": "来源契约批次 JSON",
					placeholder: "[{\"source\": \"…\", \"title\": \"…\", …}]",
					disabled: C.value
				}, null, 8, Tj), [[pc, S.value]]),
				G("div", Ej, [G("button", {
					type: "button",
					"data-action": "contract-import",
					disabled: C.value,
					onClick: de
				}, N(C.value ? "正在导入…" : "导入来源契约批次"), 9, Dj)]),
				w.value ? (H(), U("p", Oj, N(w.value), 1)) : q("", !0),
				T.value ? (H(), U("div", kj, [Y(Uk, {
					result: T.value,
					"created-meta": E.value
				}, null, 8, ["result", "created-meta"]), D.value.length ? (H(), U("p", Aj, [K(" 有 " + N(D.value.length) + " 条已创建修订的来源信息未读取成功。 ", 1), G("button", {
					type: "button",
					"data-action": "retry-batch-meta",
					disabled: ee.value,
					onClick: ue
				}, N(ee.value ? "正在重试…" : "重试读取来源信息"), 9, jj)])) : q("", !0)])) : q("", !0)
			])
		], 64))]));
	}
}, [["__scopeId", "data-v-b6ceff77"]]);
// src/Admin.vue
Z();
var Nj = { class: "admin-view" }, Pj = { class: "row" }, Fj = ["disabled"], Ij = ["disabled"], Lj = {
	key: 0,
	role: "alert",
	class: "panel line danger"
}, Rj = ["disabled"], zj = {
	class: "grid reverse",
	style: { "margin-top": "18px" }
}, Bj = { class: "stack" }, Vj = { class: "panel" }, Hj = { class: "list" }, Uj = ["data-open", "onClick"], Wj = { class: "tag" }, Gj = { key: 0 }, Kj = { class: "panel" }, qj = {
	id: "published-list",
	class: "list"
}, Jj = ["data-open", "onClick"], Yj = { key: 0 }, Xj = {
	class: "panel",
	id: "archive"
}, Zj = { class: "list" }, Qj = ["data-open", "onClick"], $j = { key: 0 }, eM = { class: "stack" }, tM = {
	key: 0,
	class: "loading"
}, nM = { class: "spread" }, rM = { class: "tag" }, iM = { class: "row" }, aM = ["data-open", "onClick"], oM = { class: "twocol line" }, sM = { class: "muted" }, cM = { key: 1 }, lM = {
	key: 0,
	class: "muted"
}, uM = {
	key: 1,
	id: "draft-rebased",
	class: "line warn",
	role: "status"
}, dM = {
	key: 2,
	class: "muted"
}, fM = {
	key: 3,
	class: "muted"
}, pM = { class: "row" }, mM = ["disabled"], hM = ["disabled"], gM = { key: 5 }, _M = { class: "tag" }, vM = ["disabled"], yM = ["disabled"], bM = ["disabled"], xM = {
	key: 9,
	class: "muted"
}, SM = { class: "panel" }, CM = { class: "list" }, wM = ["data-open", "onClick"], TM = { key: 1 }, EM = {
	key: 1,
	class: "panel line",
	role: "alert"
}, DM = ["disabled"], OM = {
	key: 2,
	class: "loading"
}, kM = {
	__name: "Admin",
	setup(e) {
		let t = /* @__PURE__ */ P(!1), n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(!1), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ wt(null), s = /* @__PURE__ */ wt(null), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(), u = /* @__PURE__ */ P(!0), d = /* @__PURE__ */ P(""), f = Nb(), p = f.channel(), m = f.channel(), h = f.channel(), g = /* @__PURE__ */ new Set(), _ = 0, v = X(() => o.value?.sources.map((e) => ({
			...e,
			match: sx(e.source + " " + (e.title || "") + " " + e.source.replace(/^hpo_/, "HP:"))
		})) || []), y = X(() => v.value.filter((e) => e.match.includes(sx(r.value)))), b = X(() => s.value?.current), x = X(() => b.value?.state === "draft");
		Va(() => {
			for (let e of g) e.dispose();
			g.clear(), f.dispose();
		});
		function S(e) {
			Cb(e) || (e.status === 401 && (o.value = null, s.value = null), Hb(e));
		}
		async function C(e = !1) {
			let t = p.start();
			try {
				let [e, n, r, i] = await Ab(() => Promise.all([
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
				if (Cb(e) || !t.current()) return !1;
				throw d.value = e.status === 404 ? "当前后端暂不支持管理接口，请刷新或升级后端后重试。" : e.message || "维护资料加载失败。", e.status === 401 && (o.value = null, s.value = null), e;
			} finally {
				e && (u.value = !1), t.end();
			}
		}
		La(async () => {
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
			let t = Nb();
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
				}, c.value = !1, await Rn(), r.current() && o === _ && l.value?.scrollIntoView({ block: "nearest" });
			} catch (e) {
				if (!r.current() || o !== _ || Cb(e)) return;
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
					await dx(), u.current() && Vb("已同步图谱");
					return;
				}
				if (e === "logout") {
					await Xb(), _++;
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
						if (Wb.value?.role !== "admin") throw Error("只有管理员可以回滚历史版本");
						if (!$O(l.current?.state)) throw Error("只有已下架或已被替代的历史版本可以回滚");
						if (!confirm("确认将 " + l.article.source + " 回滚到 v" + l.current.version + "（" + ($b[l.current.state] || l.current.state) + "）？\n回滚后当前发布内容会保留为历史版本。")) return;
					} else if (!confirm("确认" + (e === "publish" ? "发布" : "下架") + " " + l.article.source + " v" + l.current.version + "？")) return;
					await $("/api/revisions/" + t + "/" + e, {}, void 0, { signal: u.signal });
				} else return;
				if (!u.current() || (await C(), !u.current())) return;
				l === s.value && await E(t), [
					"publish",
					"withdraw",
					"rollback"
				].includes(e) && (await dx(), await hx({ force: !0 }).catch(() => {})), u.current() && Vb("操作已记录");
			} catch (e) {
				u.current() && !Cb(e) && S(e);
			} finally {
				t.value = !1, u.end();
			}
		}
		return (e, f) => (H(), U("div", Nj, [o.value ? (H(), U(J, { key: 0 }, [
			f[22] ||= G("div", { class: "heading" }, [G("h1", null, "资料维护"), G("p", null, "从发布版本创建修订，审核前核对出处和实体关系。")], -1),
			G("div", Pj, [
				G("button", {
					"data-action": "new",
					class: "primary",
					onClick: f[0] ||= (e) => E()
				}, [Y(F(El), { size: 16 }), f[12] ||= K("新增资料", -1)]),
				G("button", {
					"data-action": "sync",
					onClick: f[1] ||= (e) => D("sync"),
					disabled: t.value
				}, [Y(F(Dl), { size: 15 }), f[13] ||= K("同步 Neo4j", -1)], 8, Fj),
				G("button", {
					"data-action": "logout",
					onClick: f[2] ||= (e) => D("logout"),
					disabled: t.value
				}, [Y(F(vl), { size: 15 }), f[14] ||= K("退出登录 ", -1)], 8, Ij)
			]),
			d.value ? (H(), U("div", Lj, [
				f[15] ||= G("b", null, "维护资料加载失败：", -1),
				K(N(d.value) + " ", 1),
				G("button", {
					type: "button",
					onClick: w,
					disabled: u.value
				}, "重试", 8, Rj)
			])) : q("", !0),
			Y(vA, { onChanged: T }),
			G("div", zj, [G("aside", Bj, [
				G("div", Vj, [f[16] ||= G("h3", null, "修订队列", -1), G("div", Hj, [(H(!0), U(J, null, B(o.value.drafts, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(N(e.source) + " v" + N(e.version) + " ", 1), G("span", Wj, N(F($b)[e.review] || e.review), 1)], 8, Uj))), 128)), o.value.drafts.length ? q("", !0) : (H(), U("small", Gj, "暂无草稿"))])]),
				G("div", Kj, [
					f[17] ||= G("h3", null, "发布中的来源", -1),
					L(G("input", {
						id: "find-source",
						class: "listbox",
						"aria-label": "筛选发布来源",
						placeholder: "输入标题、来源编号或 HP 编号",
						"onUpdate:modelValue": f[3] ||= (e) => r.value = e
					}, null, 512), [[pc, r.value]]),
					G("div", qj, [(H(!0), U(J, null, B(y.value, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, [K(N(e.source) + " ", 1), G("small", null, "v" + N(e.version) + " →", 1)], 8, Jj))), 128)), y.value.length ? q("", !0) : (H(), U("small", Yj, "暂无匹配来源"))])
				]),
				G("div", Xj, [f[18] ||= G("h3", null, "已下架的来源", -1), G("div", Zj, [(H(!0), U(J, null, B(o.value.archive, (e) => (H(), U("button", {
					key: e.id,
					"data-open": e.id,
					onClick: (t) => E(e.id)
				}, [K(N(e.source) + " ", 1), G("small", null, "v" + N(e.version) + " →", 1)], 8, Qj))), 128)), o.value.archive.length ? q("", !0) : (H(), U("small", $j, "暂无下架资料"))])])
			]), G("div", eM, [
				G("section", {
					class: "panel",
					id: "editor",
					ref_key: "editor",
					ref: l
				}, [c.value ? (H(), U("p", tM, "正在读取所选版本…")) : s.value ? (H(), U(J, { key: 1 }, [
					G("div", nM, [G("h2", null, N(b.value ? s.value.article.source + "　v" + b.value.version : "新建来源"), 1), G("span", rM, N(F($b)[b.value?.state] || "待录入"), 1)]),
					G("div", iM, [(H(!0), U(J, null, B(s.value.history, (e) => (H(), U("button", {
						key: e.id,
						"data-open": e.id,
						onClick: (t) => E(e.id)
					}, " v" + N(e.version) + " " + N(F($b)[e.state]), 9, aM))), 128))]),
					G("div", oM, [(H(!0), U(J, null, B([s.value.live, b.value?.article], (e, t) => (H(), U("div", { key: t }, [G("h3", null, N(t ? "选定版本" : "当前发布内容"), 1), e ? (H(), U(J, { key: 0 }, [
						K(N(e.title) + " ", 1),
						G("p", sM, N(e.entities.length) + " 个实体，" + N(e.passages.length) + " 个段落，" + N(e.passages.reduce((e, t) => e + t.relations.length, 0)) + " 条关系 ", 1),
						(H(!0), U(J, null, B(e.passages, (e) => (H(), U("p", { key: e.section }, N(e.summary), 1))), 128))
					], 64)) : (H(), U("p", cM, "无现行版本"))]))), 128))]),
					/^hpo_\d{7}$/.test(s.value.article.source) ? (H(), U("p", lM, " HPO 条目保留原文和分类关系。补充说明请另建来源。已下架的条目可按原文重新提交审核。 ")) : q("", !0),
					(H(), W(Tk, {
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
					a.value ? (H(), U("p", uM, N(a.value), 1)) : q("", !0),
					i.value ? (H(), U("p", dM, "编辑内容尚未保存。请先提交新草稿，或重新选择已保存版本。")) : x.value ? (H(), U("p", fM, "审核与发布仅针对已保存的 v" + N(b.value.version) + "。", 1)) : q("", !0),
					x.value && !b.value.review ? (H(), U(J, { key: 4 }, [L(G("textarea", {
						class: "line",
						id: "note",
						placeholder: "填写审核意见",
						"onUpdate:modelValue": f[6] ||= (e) => n.value = e
					}, null, 512), [[pc, n.value]]), G("div", pM, [G("button", {
						"data-action": "approved",
						disabled: t.value || i.value,
						onClick: f[7] ||= (e) => D("approved")
					}, " 审核通过", 8, mM), G("button", {
						"data-action": "rejected",
						disabled: t.value || i.value,
						onClick: f[8] ||= (e) => D("rejected")
					}, " 退回 ", 8, hM)])], 64)) : q("", !0),
					b.value?.review ? (H(), U("p", gM, [G("span", _M, N(F($b)[b.value.review.decision]), 1), K("　" + N(b.value.review.note), 1)])) : q("", !0),
					x.value && b.value.review?.decision === "approved" ? (H(), U("button", {
						key: 6,
						class: "primary",
						"data-action": "publish",
						disabled: t.value || i.value,
						onClick: f[9] ||= (e) => D("publish")
					}, " 发布此版本 ", 8, vM)) : q("", !0),
					b.value?.state === "published" ? (H(), U("button", {
						key: 7,
						class: "danger line",
						"data-action": "withdraw",
						disabled: t.value || i.value,
						onClick: f[10] ||= (e) => D("withdraw")
					}, " 下架此版本 ", 8, yM)) : q("", !0),
					F(Wb)?.role === "admin" && F($O)(b.value?.state) ? (H(), U("button", {
						key: 8,
						class: "line",
						"data-action": "rollback",
						disabled: t.value || i.value,
						onClick: f[11] ||= (e) => D("rollback")
					}, " 回滚到此历史版本 ", 8, bM)) : q("", !0),
					F($O)(b.value?.state) ? (H(), U("p", xM, " 回滚会以这个已下架或被替代的历史版本替换当前发布内容，并保留当前版本为历史。需要确认后才会执行。 ")) : q("", !0)
				], 64)) : (H(), U(J, { key: 2 }, [f[19] ||= G("h2", null, "选择要维护的版本", -1), f[20] ||= G("p", null, "新建资料或选择来源。可通过下方审计记录查看已下架资料。", -1)], 64))], 512),
				Y(Mj, {
					article: s.value?.article || null,
					digest: b.value?.digest || "",
					version: b.value?.version || 0,
					onChanged: T
				}, null, 8, [
					"article",
					"digest",
					"version"
				]),
				G("section", SM, [f[21] ||= G("h3", null, "最近操作", -1), G("div", CM, [(H(!0), U(J, null, B(o.value.log, (e, t) => (H(), U("div", {
					class: "spread",
					key: t
				}, [G("small", null, N(e.at) + " UTC　" + N(e.actor), 1), /^[0-9a-f]{32}$/.test(e.target) ? (H(), U("button", {
					key: 0,
					style: { width: "auto" },
					"data-open": e.target,
					onClick: (t) => E(e.target)
				}, N(e.action) + " · " + N(e.target.slice(0, 8)), 9, wM)) : (H(), U("span", TM, N(e.action), 1))]))), 128))])])
			])])
		], 64)) : d.value ? (H(), U("div", EM, [
			f[23] ||= G("h2", null, "维护资料加载失败", -1),
			G("p", null, N(d.value), 1),
			G("button", {
				type: "button",
				onClick: w,
				disabled: u.value
			}, N(u.value ? "正在重试…" : "重试"), 9, DM)
		])) : (H(), U("div", OM, "正在加载维护资料…"))]));
	}
};
// node_modules/@tanstack/table-core/build/lib/index.mjs
function AM(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function jM(e, t) {
	return (n) => {
		t.setState((t) => ({
			...t,
			[e]: AM(n, t[e])
		}));
	};
}
function MM(e) {
	return e instanceof Function;
}
function NM(e) {
	return Array.isArray(e) && e.every((e) => typeof e == "number");
}
function PM(e, t) {
	let n = [], r = (e) => {
		e.forEach((e) => {
			n.push(e);
			let i = t(e);
			i != null && i.length && r(i);
		});
	};
	return r(e), n;
}
function FM(e, t, n) {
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
function IM(e, t, n, r) {
	return {
		debug: () => e?.debugAll ?? e[t],
		key: !1,
		onChange: r
	};
}
function LM(e, t, n, r) {
	let i = {
		id: `${t.id}_${n.id}`,
		row: t,
		column: n,
		getValue: () => t.getValue(r),
		renderValue: () => i.getValue() ?? e.options.renderFallbackValue,
		getContext: FM(() => [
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
		}), IM(e.options, "debugCells", "cell.getContext"))
	};
	return e._features.forEach((r) => {
		r.createCell == null || r.createCell(i, n, t, e);
	}, {}), i;
}
function RM(e, t, n, r) {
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
		getFlatColumns: FM(() => [!0], () => [c, ...c.columns?.flatMap((e) => e.getFlatColumns())], IM(e.options, "debugColumns", "column.getFlatColumns")),
		getLeafColumns: FM(() => [e._getOrderColumnsFn()], (e) => {
			var t;
			return (t = c.columns) != null && t.length ? e(c.columns.flatMap((e) => e.getLeafColumns())) : [c];
		}, IM(e.options, "debugColumns", "column.getLeafColumns"))
	};
	for (let t of e._features) t.createColumn == null || t.createColumn(c, e);
	return c;
}
var zM = "debugHeaders";
function BM(e, t, n) {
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
var VM = { createTable: (e) => {
	e.getHeaderGroups = FM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => {
		let a = r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], o = i?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], s = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id)));
		return HM(t, [
			...a,
			...s,
			...o
		], e);
	}, IM(e.options, zM, "getHeaderGroups")), e.getCenterHeaderGroups = FM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left,
		e.getState().columnPinning.right
	], (t, n, r, i) => (n = n.filter((e) => !(r != null && r.includes(e.id)) && !(i != null && i.includes(e.id))), HM(t, n, e, "center")), IM(e.options, zM, "getCenterHeaderGroups")), e.getLeftHeaderGroups = FM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.left
	], (t, n, r) => HM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "left"), IM(e.options, zM, "getLeftHeaderGroups")), e.getRightHeaderGroups = FM(() => [
		e.getAllColumns(),
		e.getVisibleLeafColumns(),
		e.getState().columnPinning.right
	], (t, n, r) => HM(t, r?.map((e) => n.find((t) => t.id === e)).filter(Boolean) ?? [], e, "right"), IM(e.options, zM, "getRightHeaderGroups")), e.getFooterGroups = FM(() => [e.getHeaderGroups()], (e) => [...e].reverse(), IM(e.options, zM, "getFooterGroups")), e.getLeftFooterGroups = FM(() => [e.getLeftHeaderGroups()], (e) => [...e].reverse(), IM(e.options, zM, "getLeftFooterGroups")), e.getCenterFooterGroups = FM(() => [e.getCenterHeaderGroups()], (e) => [...e].reverse(), IM(e.options, zM, "getCenterFooterGroups")), e.getRightFooterGroups = FM(() => [e.getRightHeaderGroups()], (e) => [...e].reverse(), IM(e.options, zM, "getRightFooterGroups")), e.getFlatHeaders = FM(() => [e.getHeaderGroups()], (e) => e.map((e) => e.headers).flat(), IM(e.options, zM, "getFlatHeaders")), e.getLeftFlatHeaders = FM(() => [e.getLeftHeaderGroups()], (e) => e.map((e) => e.headers).flat(), IM(e.options, zM, "getLeftFlatHeaders")), e.getCenterFlatHeaders = FM(() => [e.getCenterHeaderGroups()], (e) => e.map((e) => e.headers).flat(), IM(e.options, zM, "getCenterFlatHeaders")), e.getRightFlatHeaders = FM(() => [e.getRightHeaderGroups()], (e) => e.map((e) => e.headers).flat(), IM(e.options, zM, "getRightFlatHeaders")), e.getCenterLeafHeaders = FM(() => [e.getCenterFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), IM(e.options, zM, "getCenterLeafHeaders")), e.getLeftLeafHeaders = FM(() => [e.getLeftFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), IM(e.options, zM, "getLeftLeafHeaders")), e.getRightLeafHeaders = FM(() => [e.getRightFlatHeaders()], (e) => e.filter((e) => {
		var t;
		return !((t = e.subHeaders) != null && t.length);
	}), IM(e.options, zM, "getRightLeafHeaders")), e.getLeafHeaders = FM(() => [
		e.getLeftHeaderGroups(),
		e.getCenterHeaderGroups(),
		e.getRightHeaderGroups()
	], (e, t, n) => [
		...e[0]?.headers ?? [],
		...t[0]?.headers ?? [],
		...n[0]?.headers ?? []
	].map((e) => e.getLeafHeaders()).flat(), IM(e.options, zM, "getLeafHeaders"));
} };
function HM(e, t, n, r) {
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
				let i = BM(n, c, {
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
	s(t.map((e, t) => BM(n, e, {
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
var UM = (e, t, n, r, i, a, o) => {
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
		getLeafRows: () => PM(s.subRows, (e) => e.subRows),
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
		getAllCells: FM(() => [e.getAllLeafColumns()], (t) => t.map((t) => LM(e, s, t, t.id)), IM(e.options, "debugRows", "getAllCells")),
		_getAllCellsByColumnId: FM(() => [s.getAllCells()], (e) => e.reduce((e, t) => (e[t.column.id] = t, e), {}), IM(e.options, "debugRows", "getAllCellsByColumnId"))
	};
	for (let t = 0; t < e._features.length; t++) {
		let n = e._features[t];
		n == null || n.createRow == null || n.createRow(s, e);
	}
	return s;
}, WM = { createColumn: (e, t) => {
	e._getFacetedRowModel = t.options.getFacetedRowModel && t.options.getFacetedRowModel(t, e.id), e.getFacetedRowModel = () => e._getFacetedRowModel ? e._getFacetedRowModel() : t.getPreFilteredRowModel(), e._getFacetedUniqueValues = t.options.getFacetedUniqueValues && t.options.getFacetedUniqueValues(t, e.id), e.getFacetedUniqueValues = () => e._getFacetedUniqueValues ? e._getFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getFacetedMinMaxValues = t.options.getFacetedMinMaxValues && t.options.getFacetedMinMaxValues(t, e.id), e.getFacetedMinMaxValues = () => {
		if (e._getFacetedMinMaxValues) return e._getFacetedMinMaxValues();
	};
} }, GM = (e, t, n) => {
	var r, i;
	let a = n == null || (r = n.toString()) == null ? void 0 : r.toLowerCase();
	return !!((i = e.getValue(t)) != null && (i = i.toString()) != null && (i = i.toLowerCase()) != null && i.includes(a));
};
GM.autoRemove = (e) => tN(e);
var KM = (e, t, n) => {
	var r;
	return !!((r = e.getValue(t)) != null && (r = r.toString()) != null && r.includes(n));
};
KM.autoRemove = (e) => tN(e);
var qM = (e, t, n) => {
	var r;
	return ((r = e.getValue(t)) == null || (r = r.toString()) == null ? void 0 : r.toLowerCase()) === n?.toLowerCase();
};
qM.autoRemove = (e) => tN(e);
var JM = (e, t, n) => e.getValue(t)?.includes(n);
JM.autoRemove = (e) => tN(e);
var YM = (e, t, n) => !n.some((n) => {
	var r;
	return !((r = e.getValue(t)) != null && r.includes(n));
});
YM.autoRemove = (e) => tN(e) || !(e != null && e.length);
var XM = (e, t, n) => n.some((n) => e.getValue(t)?.includes(n));
XM.autoRemove = (e) => tN(e) || !(e != null && e.length);
var ZM = (e, t, n) => e.getValue(t) === n;
ZM.autoRemove = (e) => tN(e);
var QM = (e, t, n) => e.getValue(t) == n;
QM.autoRemove = (e) => tN(e);
var $M = (e, t, n) => {
	let [r, i] = n, a = e.getValue(t);
	return a >= r && a <= i;
};
$M.resolveFilterValue = (e) => {
	let [t, n] = e, r = typeof t == "number" ? t : parseFloat(t), i = typeof n == "number" ? n : parseFloat(n), a = t === null || Number.isNaN(r) ? -Infinity : r, o = n === null || Number.isNaN(i) ? Infinity : i;
	if (a > o) {
		let e = a;
		a = o, o = e;
	}
	return [a, o];
}, $M.autoRemove = (e) => tN(e) || tN(e[0]) && tN(e[1]);
var eN = {
	includesString: GM,
	includesStringSensitive: KM,
	equalsString: qM,
	arrIncludes: JM,
	arrIncludesAll: YM,
	arrIncludesSome: XM,
	equals: ZM,
	weakEquals: QM,
	inNumberRange: $M
};
function tN(e) {
	return e == null || e === "";
}
var nN = {
	getDefaultColumnDef: () => ({ filterFn: "auto" }),
	getInitialState: (e) => ({
		columnFilters: [],
		...e
	}),
	getDefaultOptions: (e) => ({
		onColumnFiltersChange: jM("columnFilters", e),
		filterFromLeafRows: !1,
		maxLeafRowFilterDepth: 100
	}),
	createColumn: (e, t) => {
		e.getAutoFilterFn = () => {
			let n = t.getCoreRowModel().flatRows[0]?.getValue(e.id);
			return typeof n == "string" ? eN.includesString : typeof n == "number" ? eN.inNumberRange : typeof n == "boolean" || typeof n == "object" && n ? eN.equals : Array.isArray(n) ? eN.arrIncludes : eN.weakEquals;
		}, e.getFilterFn = () => MM(e.columnDef.filterFn) ? e.columnDef.filterFn : e.columnDef.filterFn === "auto" ? e.getAutoFilterFn() : t.options.filterFns?.[e.columnDef.filterFn] ?? eN[e.columnDef.filterFn], e.getCanFilter = () => (e.columnDef.enableColumnFilter ?? !0) && (t.options.enableColumnFilters ?? !0) && (t.options.enableFilters ?? !0) && !!e.accessorFn, e.getIsFiltered = () => e.getFilterIndex() > -1, e.getFilterValue = () => {
			var n;
			return (n = t.getState().columnFilters) == null || (n = n.find((t) => t.id === e.id)) == null ? void 0 : n.value;
		}, e.getFilterIndex = () => t.getState().columnFilters?.findIndex((t) => t.id === e.id) ?? -1, e.setFilterValue = (n) => {
			t.setColumnFilters((t) => {
				let r = e.getFilterFn(), i = t?.find((t) => t.id === e.id), a = AM(n, i ? i.value : void 0);
				if (rN(r, a, e)) return t?.filter((t) => t.id !== e.id) ?? [];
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
			e.options.onColumnFiltersChange == null || e.options.onColumnFiltersChange((e) => AM(t, e)?.filter((e) => {
				let t = n.find((t) => t.id === e.id);
				return !(t && rN(t.getFilterFn(), e.value, t));
			}));
		}, e.resetColumnFilters = (t) => {
			e.setColumnFilters(t ? [] : e.initialState?.columnFilters ?? []);
		}, e.getPreFilteredRowModel = () => e.getCoreRowModel(), e.getFilteredRowModel = () => (!e._getFilteredRowModel && e.options.getFilteredRowModel && (e._getFilteredRowModel = e.options.getFilteredRowModel(e)), e.options.manualFiltering || !e._getFilteredRowModel ? e.getPreFilteredRowModel() : e._getFilteredRowModel());
	}
};
function rN(e, t, n) {
	return (e && e.autoRemove ? e.autoRemove(t, n) : !1) || t === void 0 || typeof t == "string" && !t;
}
var iN = {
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
		if (!NM(n)) return;
		if (n.length === 1) return n[0];
		let r = Math.floor(n.length / 2), i = n.sort((e, t) => e - t);
		return n.length % 2 == 0 ? (i[r - 1] + i[r]) / 2 : i[r];
	},
	unique: (e, t) => Array.from(new Set(t.map((t) => t.getValue(e))).values()),
	uniqueCount: (e, t) => new Set(t.map((t) => t.getValue(e))).size,
	count: (e, t) => t.length
}, aN = {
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
		onGroupingChange: jM("grouping", e),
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
			if (typeof n == "number") return iN.sum;
			if (Object.prototype.toString.call(n) === "[object Date]") return iN.extent;
		}, e.getAggregationFn = () => {
			if (!e) throw Error();
			return MM(e.columnDef.aggregationFn) ? e.columnDef.aggregationFn : e.columnDef.aggregationFn === "auto" ? e.getAutoAggregationFn() : t.options.aggregationFns?.[e.columnDef.aggregationFn] ?? iN[e.columnDef.aggregationFn];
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
function oN(e, t, n) {
	if (!(t != null && t.length) || !n) return e;
	let r = e.filter((e) => !t.includes(e.id));
	return n === "remove" ? r : [...t.map((t) => e.find((e) => e.id === t)).filter(Boolean), ...r];
}
var sN = {
	getInitialState: (e) => ({
		columnOrder: [],
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnOrderChange: jM("columnOrder", e) }),
	createColumn: (e, t) => {
		e.getIndex = FM((e) => [vN(t, e)], (t) => t.findIndex((t) => t.id === e.id), IM(t.options, "debugColumns", "getIndex")), e.getIsFirstColumn = (n) => vN(t, n)[0]?.id === e.id, e.getIsLastColumn = (n) => {
			let r = vN(t, n);
			return r[r.length - 1]?.id === e.id;
		};
	},
	createTable: (e) => {
		e.setColumnOrder = (t) => e.options.onColumnOrderChange == null ? void 0 : e.options.onColumnOrderChange(t), e.resetColumnOrder = (t) => {
			e.setColumnOrder(t ? [] : e.initialState.columnOrder ?? []);
		}, e._getOrderColumnsFn = FM(() => [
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
			return oN(i, t, n);
		}, IM(e.options, "debugTable", "_getOrderColumnsFn"));
	}
}, cN = () => ({
	left: [],
	right: []
}), lN = {
	getInitialState: (e) => ({
		columnPinning: cN(),
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnPinningChange: jM("columnPinning", e) }),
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
		e.getCenterVisibleCells = FM(() => [
			e._getAllVisibleCells(),
			t.getState().columnPinning.left,
			t.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.column.id));
		}, IM(t.options, "debugRows", "getCenterVisibleCells")), e.getLeftVisibleCells = FM(() => [e._getAllVisibleCells(), t.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "left"
		})), IM(t.options, "debugRows", "getLeftVisibleCells")), e.getRightVisibleCells = FM(() => [e._getAllVisibleCells(), t.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.column.id === t)).filter(Boolean).map((e) => ({
			...e,
			position: "right"
		})), IM(t.options, "debugRows", "getRightVisibleCells"));
	},
	createTable: (e) => {
		e.setColumnPinning = (t) => e.options.onColumnPinningChange == null ? void 0 : e.options.onColumnPinningChange(t), e.resetColumnPinning = (t) => e.setColumnPinning(t ? cN() : e.initialState?.columnPinning ?? cN()), e.getIsSomeColumnsPinned = (t) => {
			let n = e.getState().columnPinning;
			return t ? !!n[t]?.length : !!(n.left?.length || n.right?.length);
		}, e.getLeftLeafColumns = FM(() => [e.getAllLeafColumns(), e.getState().columnPinning.left], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), IM(e.options, "debugColumns", "getLeftLeafColumns")), e.getRightLeafColumns = FM(() => [e.getAllLeafColumns(), e.getState().columnPinning.right], (e, t) => (t ?? []).map((t) => e.find((e) => e.id === t)).filter(Boolean), IM(e.options, "debugColumns", "getRightLeafColumns")), e.getCenterLeafColumns = FM(() => [
			e.getAllLeafColumns(),
			e.getState().columnPinning.left,
			e.getState().columnPinning.right
		], (e, t, n) => {
			let r = [...t ?? [], ...n ?? []];
			return e.filter((e) => !r.includes(e.id));
		}, IM(e.options, "debugColumns", "getCenterLeafColumns"));
	}
};
function uN(e) {
	return e || (typeof document < "u" ? document : null);
}
var dN = {
	size: 150,
	minSize: 20,
	maxSize: 2 ** 53 - 1
}, fN = () => ({
	startOffset: null,
	startSize: null,
	deltaOffset: null,
	deltaPercentage: null,
	isResizingColumn: !1,
	columnSizingStart: []
}), pN = {
	getDefaultColumnDef: () => dN,
	getInitialState: (e) => ({
		columnSizing: {},
		columnSizingInfo: fN(),
		...e
	}),
	getDefaultOptions: (e) => ({
		columnResizeMode: "onEnd",
		columnResizeDirection: "ltr",
		onColumnSizingChange: jM("columnSizing", e),
		onColumnSizingInfoChange: jM("columnSizingInfo", e)
	}),
	createColumn: (e, t) => {
		e.getSize = () => {
			let n = t.getState().columnSizing[e.id];
			return Math.min(Math.max(e.columnDef.minSize ?? dN.minSize, n ?? e.columnDef.size ?? dN.size), e.columnDef.maxSize ?? dN.maxSize);
		}, e.getStart = FM((e) => [
			e,
			vN(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(0, e.getIndex(t)).reduce((e, t) => e + t.getSize(), 0), IM(t.options, "debugColumns", "getStart")), e.getAfter = FM((e) => [
			e,
			vN(t, e),
			t.getState().columnSizing
		], (t, n) => n.slice(e.getIndex(t) + 1).reduce((e, t) => e + t.getSize(), 0), IM(t.options, "debugColumns", "getAfter")), e.resetSize = () => {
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
				if (!r || !i || (a.persist == null || a.persist(), gN(a) && a.touches && a.touches.length > 1)) return;
				let o = e.getSize(), s = e ? e.getLeafHeaders().map((e) => [e.column.id, e.column.getSize()]) : [[r.id, r.getSize()]], c = gN(a) ? Math.round(a.touches[0].clientX) : a.clientX, l = {}, u = (e, n) => {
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
				}, p = uN(n), m = {
					moveHandler: (e) => d(e.clientX),
					upHandler: (e) => {
						p?.removeEventListener("mousemove", m.moveHandler), p?.removeEventListener("mouseup", m.upHandler), f(e.clientX);
					}
				}, h = {
					moveHandler: (e) => (e.cancelable && (e.preventDefault(), e.stopPropagation()), d(e.touches[0].clientX), !1),
					upHandler: (e) => {
						p?.removeEventListener("touchmove", h.moveHandler), p?.removeEventListener("touchend", h.upHandler), e.cancelable && (e.preventDefault(), e.stopPropagation()), f(e.touches[0]?.clientX);
					}
				}, g = hN() ? { passive: !1 } : !1;
				gN(a) ? (p?.addEventListener("touchmove", h.moveHandler, g), p?.addEventListener("touchend", h.upHandler, g)) : (p?.addEventListener("mousemove", m.moveHandler, g), p?.addEventListener("mouseup", m.upHandler, g)), t.setColumnSizingInfo((e) => ({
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
			e.setColumnSizingInfo(t ? fN() : e.initialState.columnSizingInfo ?? fN());
		}, e.getTotalSize = () => e.getHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getLeftTotalSize = () => e.getLeftHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getCenterTotalSize = () => e.getCenterHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0, e.getRightTotalSize = () => e.getRightHeaderGroups()[0]?.headers.reduce((e, t) => e + t.getSize(), 0) ?? 0;
	}
}, mN = null;
function hN() {
	if (typeof mN == "boolean") return mN;
	let e = !1;
	try {
		let t = { get passive() {
			return e = !0, !1;
		} }, n = () => {};
		window.addEventListener("test", n, t), window.removeEventListener("test", n);
	} catch {
		e = !1;
	}
	return mN = e, mN;
}
function gN(e) {
	return e.type === "touchstart";
}
var _N = {
	getInitialState: (e) => ({
		columnVisibility: {},
		...e
	}),
	getDefaultOptions: (e) => ({ onColumnVisibilityChange: jM("columnVisibility", e) }),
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
		e._getAllVisibleCells = FM(() => [e.getAllCells(), t.getState().columnVisibility], (e) => e.filter((e) => e.column.getIsVisible()), IM(t.options, "debugRows", "_getAllVisibleCells")), e.getVisibleCells = FM(() => [
			e.getLeftVisibleCells(),
			e.getCenterVisibleCells(),
			e.getRightVisibleCells()
		], (e, t, n) => [
			...e,
			...t,
			...n
		], IM(t.options, "debugRows", "getVisibleCells"));
	},
	createTable: (e) => {
		let t = (t, n) => FM(() => [n(), n().filter((e) => e.getIsVisible()).map((e) => e.id).join("_")], (e) => e.filter((e) => e.getIsVisible == null ? void 0 : e.getIsVisible()), IM(e.options, "debugColumns", t));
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
function vN(e, t) {
	return t ? t === "center" ? e.getCenterVisibleLeafColumns() : t === "left" ? e.getLeftVisibleLeafColumns() : e.getRightVisibleLeafColumns() : e.getVisibleLeafColumns();
}
var yN = { createTable: (e) => {
	e._getGlobalFacetedRowModel = e.options.getFacetedRowModel && e.options.getFacetedRowModel(e, "__global__"), e.getGlobalFacetedRowModel = () => e.options.manualFiltering || !e._getGlobalFacetedRowModel ? e.getPreFilteredRowModel() : e._getGlobalFacetedRowModel(), e._getGlobalFacetedUniqueValues = e.options.getFacetedUniqueValues && e.options.getFacetedUniqueValues(e, "__global__"), e.getGlobalFacetedUniqueValues = () => e._getGlobalFacetedUniqueValues ? e._getGlobalFacetedUniqueValues() : /* @__PURE__ */ new Map(), e._getGlobalFacetedMinMaxValues = e.options.getFacetedMinMaxValues && e.options.getFacetedMinMaxValues(e, "__global__"), e.getGlobalFacetedMinMaxValues = () => {
		if (e._getGlobalFacetedMinMaxValues) return e._getGlobalFacetedMinMaxValues();
	};
} }, bN = {
	getInitialState: (e) => ({
		globalFilter: void 0,
		...e
	}),
	getDefaultOptions: (e) => ({
		onGlobalFilterChange: jM("globalFilter", e),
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
		e.getGlobalAutoFilterFn = () => eN.includesString, e.getGlobalFilterFn = () => {
			let { globalFilterFn: t } = e.options;
			return MM(t) ? t : t === "auto" ? e.getGlobalAutoFilterFn() : e.options.filterFns?.[t] ?? eN[t];
		}, e.setGlobalFilter = (t) => {
			e.options.onGlobalFilterChange == null || e.options.onGlobalFilterChange(t);
		}, e.resetGlobalFilter = (t) => {
			e.setGlobalFilter(t ? void 0 : e.initialState.globalFilter);
		};
	}
}, xN = {
	getInitialState: (e) => ({
		expanded: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onExpandedChange: jM("expanded", e),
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
}, SN = 0, CN = 10, wN = () => ({
	pageIndex: SN,
	pageSize: CN
}), TN = {
	getInitialState: (e) => ({
		...e,
		pagination: {
			...wN(),
			...e?.pagination
		}
	}),
	getDefaultOptions: (e) => ({ onPaginationChange: jM("pagination", e) }),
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
		}, e.setPagination = (t) => e.options.onPaginationChange == null ? void 0 : e.options.onPaginationChange((e) => AM(t, e)), e.resetPagination = (t) => {
			e.setPagination(t ? wN() : e.initialState.pagination ?? wN());
		}, e.setPageIndex = (t) => {
			e.setPagination((n) => {
				let r = AM(t, n.pageIndex), i = e.options.pageCount === void 0 || e.options.pageCount === -1 ? 2 ** 53 - 1 : e.options.pageCount - 1;
				return r = Math.max(0, Math.min(r, i)), {
					...n,
					pageIndex: r
				};
			});
		}, e.resetPageIndex = (t) => {
			var n;
			e.setPageIndex(t ? SN : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageIndex) ?? SN);
		}, e.resetPageSize = (t) => {
			var n;
			e.setPageSize(t ? CN : ((n = e.initialState) == null || (n = n.pagination) == null ? void 0 : n.pageSize) ?? CN);
		}, e.setPageSize = (t) => {
			e.setPagination((e) => {
				let n = Math.max(1, AM(t, e.pageSize)), r = e.pageSize * e.pageIndex, i = Math.floor(r / n);
				return {
					...e,
					pageIndex: i,
					pageSize: n
				};
			});
		}, e.setPageCount = (t) => e.setPagination((n) => {
			let r = AM(t, e.options.pageCount ?? -1);
			return typeof r == "number" && (r = Math.max(-1, r)), {
				...n,
				pageCount: r
			};
		}), e.getPageOptions = FM(() => [e.getPageCount()], (e) => {
			let t = [];
			return e && e > 0 && (t = [...Array(e)].fill(null).map((e, t) => t)), t;
		}, IM(e.options, "debugTable", "getPageOptions")), e.getCanPreviousPage = () => e.getState().pagination.pageIndex > 0, e.getCanNextPage = () => {
			let { pageIndex: t } = e.getState().pagination, n = e.getPageCount();
			return n === -1 || n !== 0 && t < n - 1;
		}, e.previousPage = () => e.setPageIndex((e) => e - 1), e.nextPage = () => e.setPageIndex((e) => e + 1), e.firstPage = () => e.setPageIndex(0), e.lastPage = () => e.setPageIndex(e.getPageCount() - 1), e.getPrePaginationRowModel = () => e.getExpandedRowModel(), e.getPaginationRowModel = () => (!e._getPaginationRowModel && e.options.getPaginationRowModel && (e._getPaginationRowModel = e.options.getPaginationRowModel(e)), e.options.manualPagination || !e._getPaginationRowModel ? e.getPrePaginationRowModel() : e._getPaginationRowModel()), e.getPageCount = () => e.options.pageCount ?? Math.ceil(e.getRowCount() / e.getState().pagination.pageSize), e.getRowCount = () => e.options.rowCount ?? e.getPrePaginationRowModel().rows.length;
	}
}, EN = () => ({
	top: [],
	bottom: []
}), DN = {
	getInitialState: (e) => ({
		rowPinning: EN(),
		...e
	}),
	getDefaultOptions: (e) => ({ onRowPinningChange: jM("rowPinning", e) }),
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
		e.setRowPinning = (t) => e.options.onRowPinningChange == null ? void 0 : e.options.onRowPinningChange(t), e.resetRowPinning = (t) => e.setRowPinning(t ? EN() : e.initialState?.rowPinning ?? EN()), e.getIsSomeRowsPinned = (t) => {
			let n = e.getState().rowPinning;
			return t ? !!n[t]?.length : !!(n.top?.length || n.bottom?.length);
		}, e._getPinnedRows = (t, n, r) => (e.options.keepPinnedRows ?? !0 ? (n ?? []).map((t) => {
			let n = e.getRow(t, !0);
			return n.getIsAllParentsExpanded() ? n : null;
		}) : (n ?? []).map((e) => t.find((t) => t.id === e))).filter(Boolean).map((e) => ({
			...e,
			position: r
		})), e.getTopRows = FM(() => [e.getRowModel().rows, e.getState().rowPinning.top], (t, n) => e._getPinnedRows(t, n, "top"), IM(e.options, "debugRows", "getTopRows")), e.getBottomRows = FM(() => [e.getRowModel().rows, e.getState().rowPinning.bottom], (t, n) => e._getPinnedRows(t, n, "bottom"), IM(e.options, "debugRows", "getBottomRows")), e.getCenterRows = FM(() => [
			e.getRowModel().rows,
			e.getState().rowPinning.top,
			e.getState().rowPinning.bottom
		], (e, t, n) => {
			let r = /* @__PURE__ */ new Set([...t ?? [], ...n ?? []]);
			return e.filter((e) => !r.has(e.id));
		}, IM(e.options, "debugRows", "getCenterRows"));
	}
}, ON = {
	getInitialState: (e) => ({
		rowSelection: {},
		...e
	}),
	getDefaultOptions: (e) => ({
		onRowSelectionChange: jM("rowSelection", e),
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
				kN(i, t.id, r, !0, e);
			}), i;
		}), e.getPreSelectedRowModel = () => e.getCoreRowModel(), e.getSelectedRowModel = FM(() => [e.getState().rowSelection, e.getCoreRowModel()], (t, n) => Object.keys(t).length ? AN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, IM(e.options, "debugTable", "getSelectedRowModel")), e.getFilteredSelectedRowModel = FM(() => [e.getState().rowSelection, e.getFilteredRowModel()], (t, n) => Object.keys(t).length ? AN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, IM(e.options, "debugTable", "getFilteredSelectedRowModel")), e.getGroupedSelectedRowModel = FM(() => [e.getState().rowSelection, e.getSortedRowModel()], (t, n) => Object.keys(t).length ? AN(e, n) : {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, IM(e.options, "debugTable", "getGroupedSelectedRowModel")), e.getIsAllRowsSelected = () => {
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
				return kN(o, e.id, n, r?.selectChildren ?? !0, t), o;
			});
		}, e.getIsSelected = () => {
			let { rowSelection: n } = t.getState();
			return jN(e, n);
		}, e.getIsSomeSelected = () => {
			let { rowSelection: n } = t.getState();
			return MN(e, n) === "some";
		}, e.getIsAllSubRowsSelected = () => {
			let { rowSelection: n } = t.getState();
			return MN(e, n) === "all";
		}, e.getCanSelect = () => typeof t.options.enableRowSelection == "function" ? t.options.enableRowSelection(e) : t.options.enableRowSelection ?? !0, e.getCanSelectSubRows = () => typeof t.options.enableSubRowSelection == "function" ? t.options.enableSubRowSelection(e) : t.options.enableSubRowSelection ?? !0, e.getCanMultiSelect = () => typeof t.options.enableMultiRowSelection == "function" ? t.options.enableMultiRowSelection(e) : t.options.enableMultiRowSelection ?? !0, e.getToggleSelectedHandler = () => {
			let t = e.getCanSelect();
			return (n) => {
				t && e.toggleSelected(n.target?.checked);
			};
		};
	}
}, kN = (e, t, n, r, i) => {
	var a;
	let o = i.getRow(t, !0);
	n ? (o.getCanMultiSelect() || Object.keys(e).forEach((t) => delete e[t]), o.getCanSelect() && (e[t] = !0)) : delete e[t], r && (a = o.subRows) != null && a.length && o.getCanSelectSubRows() && o.subRows.forEach((t) => kN(e, t.id, n, r, i));
};
function AN(e, t) {
	let n = e.getState().rowSelection, r = [], i = {}, a = function(e, t) {
		return e.map((e) => {
			var t;
			let o = jN(e, n);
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
function jN(e, t) {
	return t[e.id] ?? !1;
}
function MN(e, t, n) {
	var r;
	if (!((r = e.subRows) != null && r.length)) return !1;
	let i = !0, a = !1;
	return e.subRows.forEach((e) => {
		if ((!a || i) && (e.getCanSelect() && (jN(e, t) ? a = !0 : i = !1), e.subRows && e.subRows.length)) {
			let n = MN(e, t);
			n === "all" ? a = !0 : (n === "some" && (a = !0), i = !1);
		}
	}), i ? "all" : a ? "some" : !1;
}
var NN = /([0-9]+)/gm, PN = (e, t, n) => HN(VN(e.getValue(n)).toLowerCase(), VN(t.getValue(n)).toLowerCase()), FN = (e, t, n) => HN(VN(e.getValue(n)), VN(t.getValue(n))), IN = (e, t, n) => BN(VN(e.getValue(n)).toLowerCase(), VN(t.getValue(n)).toLowerCase()), LN = (e, t, n) => BN(VN(e.getValue(n)), VN(t.getValue(n))), RN = (e, t, n) => {
	let r = e.getValue(n), i = t.getValue(n);
	return r > i ? 1 : r < i ? -1 : 0;
}, zN = (e, t, n) => BN(e.getValue(n), t.getValue(n));
function BN(e, t) {
	return e === t ? 0 : e > t ? 1 : -1;
}
function VN(e) {
	return typeof e == "number" ? isNaN(e) || e === Infinity || e === -Infinity ? "" : String(e) : typeof e == "string" ? e : "";
}
function HN(e, t) {
	let n = e.split(NN).filter(Boolean), r = t.split(NN).filter(Boolean);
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
var UN = {
	alphanumeric: PN,
	alphanumericCaseSensitive: FN,
	text: IN,
	textCaseSensitive: LN,
	datetime: RN,
	basic: zN
}, WN = [
	VM,
	_N,
	sN,
	lN,
	WM,
	nN,
	yN,
	bN,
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
			onSortingChange: jM("sorting", e),
			isMultiSortEvent: (e) => e.shiftKey
		}),
		createColumn: (e, t) => {
			e.getAutoSortingFn = () => {
				let n = t.getFilteredRowModel().flatRows.slice(10), r = !1;
				for (let t of n) {
					let n = t?.getValue(e.id);
					if (Object.prototype.toString.call(n) === "[object Date]") return UN.datetime;
					if (typeof n == "string" && (r = !0, n.split(NN).length > 1)) return UN.alphanumeric;
				}
				return r ? UN.text : UN.basic;
			}, e.getAutoSortDir = () => typeof t.getFilteredRowModel().flatRows[0]?.getValue(e.id) == "string" ? "asc" : "desc", e.getSortingFn = () => {
				if (!e) throw Error();
				return MM(e.columnDef.sortingFn) ? e.columnDef.sortingFn : e.columnDef.sortingFn === "auto" ? e.getAutoSortingFn() : t.options.sortingFns?.[e.columnDef.sortingFn] ?? UN[e.columnDef.sortingFn];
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
	aN,
	xN,
	TN,
	DN,
	ON,
	pN
];
function GN(e) {
	let t = [...WN, ...e._features ?? []], n = { _features: t }, r = n._features.reduce((e, t) => Object.assign(e, t.getDefaultOptions == null ? void 0 : t.getDefaultOptions(n)), {}), i = (e) => n.options.mergeOptions ? n.options.mergeOptions(r, e) : {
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
			let t = AM(e, n.options);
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
		_getDefaultColumnDef: FM(() => [n.options.defaultColumn], (e) => (e ??= {}, {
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
		}), IM(e, "debugColumns", "_getDefaultColumnDef")),
		_getColumnDefs: () => n.options.columns,
		getAllColumns: FM(() => [n._getColumnDefs()], (e) => {
			let t = function(e, r, i) {
				return i === void 0 && (i = 0), e.map((e) => {
					let a = RM(n, e, i, r), o = e;
					return a.columns = o.columns ? t(o.columns, a, i + 1) : [], a;
				});
			};
			return t(e);
		}, IM(e, "debugColumns", "getAllColumns")),
		getAllFlatColumns: FM(() => [n.getAllColumns()], (e) => e.flatMap((e) => e.getFlatColumns()), IM(e, "debugColumns", "getAllFlatColumns")),
		_getAllFlatColumnsById: FM(() => [n.getAllFlatColumns()], (e) => e.reduce((e, t) => (e[t.id] = t, e), {}), IM(e, "debugColumns", "getAllFlatColumnsById")),
		getAllLeafColumns: FM(() => [n.getAllColumns(), n._getOrderColumnsFn()], (e, t) => t(e.flatMap((e) => e.getLeafColumns())), IM(e, "debugColumns", "getAllLeafColumns")),
		getColumn: (e) => n._getAllFlatColumnsById()[e]
	};
	Object.assign(n, c);
	for (let e = 0; e < n._features.length; e++) {
		let t = n._features[e];
		t == null || t.createTable == null || t.createTable(n);
	}
	return n;
}
function KN() {
	return (e) => FM(() => [e.options.data], (t) => {
		let n = {
			rows: [],
			flatRows: [],
			rowsById: {}
		}, r = function(t, i, a) {
			i === void 0 && (i = 0);
			let o = [];
			for (let c = 0; c < t.length; c++) {
				let l = UM(e, e._getRowId(t[c], c, a), t[c], c, i, void 0, a?.id);
				if (n.flatRows.push(l), n.rowsById[l.id] = l, o.push(l), e.options.getSubRows) {
					var s;
					l.originalSubRows = e.options.getSubRows(t[c], c), (s = l.originalSubRows) != null && s.length && (l.subRows = r(l.originalSubRows, i + 1, l));
				}
			}
			return o;
		};
		return n.rows = r(t), n;
	}, IM(e.options, "debugTable", "getRowModel", () => e._autoResetPageIndex()));
}
function qN() {
	return (e) => FM(() => [e.getState().sorting, e.getPreSortedRowModel()], (t, n) => {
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
	}, IM(e.options, "debugTable", "getSortedRowModel", () => e._autoResetPageIndex()));
}
// node_modules/@tanstack/vue-table/build/lib/index.mjs
Z();
function JN() {
	return !0;
}
var YN = Symbol("merge-proxy"), XN = {
	get(e, t, n) {
		return t === YN ? n : e.get(t);
	},
	has(e, t) {
		return e.has(t);
	},
	set: JN,
	deleteProperty: JN,
	getOwnPropertyDescriptor(e, t) {
		return {
			configurable: !0,
			enumerable: !0,
			get() {
				return e.get(t);
			},
			set: JN,
			deleteProperty: JN
		};
	},
	ownKeys(e) {
		return e.keys();
	}
};
function ZN(e) {
	return "value" in e ? e.value : e;
}
function QN() {
	var e = [...arguments];
	return new Proxy({
		get(t) {
			for (let n = e.length - 1; n >= 0; n--) {
				let r = ZN(e[n])[t];
				if (r !== void 0) return r;
			}
		},
		has(t) {
			for (let n = e.length - 1; n >= 0; n--) if (t in ZN(e[n])) return !0;
			return !1;
		},
		keys() {
			let t = [];
			for (let n = 0; n < e.length; n++) t.push(...Object.keys(ZN(e[n])));
			return [...Array.from(new Set(t))];
		}
	}, XN);
}
function $N(e) {
	return QN(e, { data: F(e.data) });
}
function eP(e) {
	let t = /* @__PURE__ */ Ct(e.data), n = GN(QN({
		state: {},
		onStateChange: () => {},
		renderFallbackValue: null,
		mergeOptions(e, n) {
			return t ? {
				...e,
				...n
			} : QN(e, n);
		}
	}, t ? $N(e) : e));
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
			return QN(n, t ? $N(e) : e, {
				state: QN(i, e.state ?? {}),
				onStateChange: (t) => {
					t instanceof Function ? r.value = t(r.value) : r.value = t, e.onStateChange == null || e.onStateChange(t);
				}
			});
		});
	}), n;
}
// src/AdminEvaluation.vue
Z();
var tP = { class: "board stack" }, nP = { class: "heading spread" }, rP = { class: "row" }, iP = ["disabled"], aP = ["disabled"], oP = ["disabled"], sP = {
	key: 0,
	class: "panel error"
}, cP = {
	key: 1,
	class: "loading"
}, lP = {
	class: "cards",
	"aria-label": "核心指标"
}, uP = { class: "metric" }, dP = { key: 0 }, fP = { key: 1 }, pP = { class: "metric" }, mP = { class: "metric" }, hP = { class: "metric" }, gP = { class: "metric accent" }, _P = { class: "metric" }, vP = { class: "panel" }, yP = { class: "spread section-head" }, bP = { class: "muted" }, xP = { class: "split sections" }, SP = { class: "chips" }, CP = { key: 0 }, wP = { class: "chips" }, TP = { key: 0 }, EP = { class: "chips" }, DP = { class: "chips" }, OP = { key: 0 }, kP = { class: "chips" }, AP = { class: "chip" }, jP = { class: "table-wrap" }, MP = { class: "table" }, NP = ["aria-sort"], PP = ["onClick"], FP = { class: "num" }, IP = { class: "num" }, LP = { class: "num" }, RP = { class: "link-cell" }, zP = ["href"], BP = { key: 0 }, VP = { class: "chips" }, HP = {
	key: 1,
	class: "empty"
}, UP = { class: "panel" }, WP = { class: "spread section-head" }, GP = { class: "tag" }, KP = {
	key: 0,
	class: "table-wrap"
}, qP = { class: "table" }, JP = ["aria-sort"], YP = ["onClick"], XP = { class: "code" }, ZP = { class: "num" }, QP = { class: "num" }, $P = { class: "num" }, eF = {
	key: 1,
	class: "empty"
}, tF = {
	key: 2,
	class: "empty"
}, nF = { class: "panel" }, rF = { class: "spread section-head" }, iF = {
	key: 0,
	class: "tag"
}, aF = {
	key: 1,
	class: "tag warn"
}, oF = { class: "muted" }, sF = { class: "chips spec" }, cF = { class: "chip" }, lF = { class: "chip" }, uF = { class: "chip" }, dF = { class: "chip" }, fF = { class: "chip" }, pF = { class: "chip" }, mF = { class: "table-wrap" }, hF = { class: "table" }, gF = { class: "code" }, _F = { class: "bar-cell" }, vF = ["value", "aria-label"], yF = { class: "num" }, bF = { class: "num" }, xF = { class: "num" }, SF = { class: "num" }, CF = { class: "failures" }, wF = {
	key: 0,
	class: "muted"
}, TF = { key: 0 }, EF = { key: 1 }, DF = {
	key: 1,
	class: "empty"
}, OF = { class: "split sections" }, kF = { class: "panel" }, AF = { class: "spread section-head" }, jF = {
	key: 0,
	class: "table-wrap"
}, MF = { class: "table compact" }, NF = { class: "num" }, PF = { class: "num" }, FF = { class: "num" }, IF = {
	key: 1,
	class: "empty"
}, LF = { class: "panel" }, RF = {
	key: 0,
	class: "history"
}, zF = {
	key: 1,
	class: "empty"
}, BF = { class: "privacy" }, VF = /*#__PURE__*/ gx({
	__name: "AdminEvaluation",
	setup(e) {
		let t = /* @__PURE__ */ P(null), n = /* @__PURE__ */ P(!1), r = /* @__PURE__ */ P(""), i = X(() => t.value?.online || {}), a = X(() => t.value?.offline?.report || {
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
		}, v = (e) => e == null ? "—" : (e * 100).toFixed(1) + "%", y = (e) => e == null ? "—" : Number(e).toLocaleString("zh-CN"), b = (e) => e == null ? "—" : Number(e).toFixed(1) + " ms", x = (e) => $b[e] || e || "未知", S = (e) => p[e] || e || "未知", C = (e) => m[e] || e || "未知", w = (e) => h[e] || e || "未使用", T = (e) => _[e] || e || "未记录", E = (e) => {
			if (!e) return "—";
			let t = new Date(e);
			return Number.isNaN(t.getTime()) ? e : new Intl.DateTimeFormat("zh-CN", {
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit"
			}).format(t);
		}, D = (e) => i.value.langfuse_url ? i.value.langfuse_url + "/project/" + (i.value.project || "heartqa") + "/traces/" + e : "", ee = X(() => Object.entries(i.value.generations || {}).map(([e, t]) => {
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
		}, k = X(() => i.value.recent || []), A = /* @__PURE__ */ P([]), j = eP({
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
			getCoreRowModel: KN(),
			getSortedRowModel: qN(),
			state: { get sorting() {
				return A.value;
			} },
			onSortingChange: (e) => {
				A.value = typeof e == "function" ? e(A.value) : e;
			},
			getRowId: (e) => e.trace_id
		}), M = /* @__PURE__ */ P([]), te = eP({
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
			getCoreRowModel: KN(),
			getSortedRowModel: qN(),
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
					t.value = await $("/api/admin/evaluation/dashboard");
				} catch (e) {
					r.value = e.message, Hb(e);
				} finally {
					n.value = !1;
				}
			}
		}
		async function re(e) {
			try {
				e === "csv" ? await ox("/api/admin/evaluation/export.csv", "heartqa-independent-cases.csv") : await ox("/api/admin/evaluation/report", "heartqa-independent-report.json");
			} catch (e) {
				Hb(e);
			}
		}
		return La(ne), (e, p) => (H(), U("div", tP, [
			G("div", nP, [G("div", null, [G("h1", null, [Y(F(ll), { size: 28 }), p[2] ||= K("评测看板", -1)]), p[3] ||= G("p", null, "在线问答、LangGraph 节点与独立多跳对照。仅管理员可见。", -1)]), G("div", rP, [
				G("button", {
					type: "button",
					disabled: n.value,
					onClick: ne
				}, [Y(F(Dl), {
					size: 15,
					class: o({ spin: n.value })
				}, null, 8, ["class"]), p[4] ||= K("刷新 ", -1)], 8, iP),
				G("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[0] ||= (e) => re("json")
				}, [Y(F(il), { size: 15 }), p[5] ||= K("导出 JSON ", -1)], 8, aP),
				G("button", {
					type: "button",
					disabled: !s.value,
					onClick: p[1] ||= (e) => re("csv")
				}, [Y(F(il), { size: 15 }), p[6] ||= K("导出 CSV ", -1)], 8, oP)
			])]),
			r.value ? (H(), U("div", sP, [
				Y(F(Hl), { size: 18 }),
				G("span", null, N(r.value), 1),
				G("button", {
					type: "button",
					onClick: ne
				}, "重试")
			])) : q("", !0),
			n.value && !t.value ? (H(), U("div", cP, "正在汇总评测记录…")) : t.value ? (H(), U(J, { key: 2 }, [
				G("section", lP, [
					G("div", uP, [
						p[7] ||= G("span", null, "在线问答", -1),
						G("b", null, N(i.value.available ? y(i.value.total) : "—"), 1),
						i.value.available ? (H(), U("small", dP, "已隔离 " + N(y(i.value.synthetic_excluded)) + " 条合成评测", 1)) : (H(), U("small", fP, "Langfuse：" + N(i.value.status), 1))
					]),
					G("div", pP, [
						p[8] ||= G("span", null, "回答完成率", -1),
						G("b", null, N(i.value.available ? v(i.value.answer_rate) : "—"), 1),
						G("small", null, N(i.value.available ? "answered / 在线问答" : "需要本机 Langfuse"), 1)
					]),
					G("div", mP, [
						p[9] ||= G("span", null, "端到端 P95", -1),
						G("b", null, N(i.value.available ? b(i.value.latency?.p95) : "—"), 1),
						G("small", null, N(i.value.available ? "全部在线路由" : "按根节点耗时"), 1)
					]),
					G("div", hP, [
						p[10] ||= G("span", null, "节点调用", -1),
						G("b", null, N(i.value.available ? y(i.value.nodes_total) : "—"), 1),
						G("small", null, N(i.value.available ? y(i.value.traces_with_nodes) : "—") + " 条问答含真实子 span", 1)
					]),
					G("div", gP, [
						p[11] ||= G("span", null, "独立多跳最佳完整率", -1),
						G("b", null, N(s.value ? v(d.value?.summary?.complete_rate) : "—"), 1),
						G("small", null, N(s.value ? d.value?.label : "尚未生成正式报告"), 1)
					]),
					G("div", _P, [
						p[12] ||= G("span", null, "独立题集", -1),
						G("b", null, N(s.value ? y(s.value.dataset.question_count) : "—"), 1),
						G("small", null, N(s.value ? s.value.dataset.label : "等待运行评测"), 1)
					])
				]),
				G("section", vP, [G("div", yP, [p[13] ||= G("div", null, [G("h2", null, "在线运行"), G("p", { class: "muted" }, "来自本机 Langfuse 的根追踪元数据，不读取问题与回答正文。")], -1), G("span", { class: o(["tag", { warn: !i.value.available }]) }, N(i.value.available ? "Langfuse 已连接" : "Langfuse 未连接"), 3)]), i.value.available ? (H(), U(J, { key: 0 }, [
					G("p", bP, " 抽样 " + N(y(i.value.sampled)) + " 条根记录，排除合成评测 " + N(y(i.value.synthetic_excluded)) + " 条；当前统计 " + N(y(i.value.total)) + " 条，其中升级前或无来源标记 " + N(y(i.value.unmarked)) + " 条。" + N(i.value.truncated ? "已达到单次读取上限，请优先查看最近记录。" : "未达到读取上限。"), 1),
					G("div", xP, [
						G("div", null, [p[14] ||= G("h3", null, "回答状态", -1), G("div", SP, [(H(!0), U(J, null, B(i.value.status_counts, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(N(x(t)) + " ", 1), G("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.status_counts || {}).length ? q("", !0) : (H(), U("small", CP, "暂无问答"))])]),
						G("div", null, [p[15] ||= G("h3", null, "检索路径", -1), G("div", wP, [(H(!0), U(J, null, B(i.value.routes, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(N(S(t)) + " ", 1), G("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.routes || {}).length ? q("", !0) : (H(), U("small", TP, "暂无路径"))])]),
						G("div", null, [p[16] ||= G("h3", null, "选路来源", -1), G("div", EP, [(H(!0), U(J, null, B(i.value.decisions, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(N(C(t)) + " ", 1), G("b", null, N(y(e)), 1)]))), 128))])]),
						G("div", null, [p[17] ||= G("h3", null, "生成器", -1), G("div", DP, [(H(!0), U(J, null, B(i.value.generators, (e, t) => (H(), U("span", {
							key: t,
							class: "chip"
						}, [K(N(T(t)) + " ", 1), G("b", null, N(y(e)), 1)]))), 128)), Object.keys(i.value.generators || {}).length ? q("", !0) : (H(), U("small", OP, "暂无记录"))])]),
						G("div", null, [p[19] ||= G("h3", null, "降级与回退", -1), G("div", kP, [
							(H(!0), U(J, null, B(i.value.vectors, (e, t) => (H(), U("span", {
								key: t,
								class: "chip"
							}, [K(N(w(t)) + " ", 1), G("b", null, N(y(e)), 1)]))), 128)),
							G("span", AP, [p[18] ||= K("换路/回退 ", -1), G("b", null, N(y(i.value.fallback)), 1)]),
							(H(!0), U(J, null, B(ee.value, (e) => (H(), U("span", {
								key: e.key,
								class: "chip"
							}, [K(N(e.title) + " ", 1), G("b", null, N(y(e.count)), 1)]))), 128))
						])])
					]),
					p[22] ||= G("div", { class: "subhead" }, [G("h3", null, "最近问答"), G("small", null, "只显示结果和耗时；可跳转到本机 Langfuse 查看追踪。")], -1),
					G("div", jP, [G("table", MP, [G("thead", null, [G("tr", null, [(H(!0), U(J, null, B(F(j).getHeaderGroups()[0].headers, (e) => (H(), U("th", {
						key: e.id,
						class: o(e.column.columnDef.meta?.num ? "num" : void 0),
						"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
					}, [e.column.getCanSort() ? (H(), U("button", {
						key: 0,
						type: "button",
						class: "sort-button",
						onClick: (t) => e.column.toggleSorting()
					}, [K(N(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (H(), W(F(Uc), {
						key: 0,
						size: 12
					})) : e.column.getIsSorted() === "desc" ? (H(), W(F(zc), {
						key: 1,
						size: 12
					})) : (H(), W(F(Vc), {
						key: 2,
						size: 12
					}))], 8, PP)) : (H(), U(J, { key: 1 }, [K(N(e.column.columnDef.header), 1)], 64))], 10, NP))), 128))])]), G("tbody", null, [(H(!0), U(J, null, B(F(j).getRowModel().rows, (e) => (H(), U("tr", { key: e.id }, [
						G("td", null, N(E(e.original.started_at)), 1),
						G("td", null, [G("code", null, N(e.original.trace_id.slice(0, 8)), 1)]),
						G("td", null, N(x(e.original.status)), 1),
						G("td", null, N((e.original.selected || []).map(S).join(" · ") || "—"), 1),
						G("td", FP, N(b(e.original.elapsed_ms)), 1),
						G("td", IP, N(y(e.original.citations)), 1),
						G("td", LP, N(y(e.original.nodes)), 1),
						G("td", RP, [D(e.original.trace_id) ? (H(), U("a", {
							key: 0,
							href: D(e.original.trace_id),
							target: "_blank",
							rel: "noopener",
							title: "在本机 Langfuse 打开追踪"
						}, [Y(F(al), { size: 14 })], 8, zP)) : q("", !0)])
					]))), 128)), F(j).getRowModel().rows.length ? q("", !0) : (H(), U("tr", BP, [...p[20] ||= [G("td", {
						colspan: "8",
						class: "empty"
					}, "暂无在线问答记录", -1)]]))])])]),
					i.value.failed.length ? (H(), U(J, { key: 0 }, [p[21] ||= G("div", { class: "subhead" }, [G("h3", null, "最近未完成"), G("small", null, "降级或证据不足的在线请求，仅显示编号与状态。")], -1), G("div", VP, [(H(!0), U(J, null, B(i.value.failed, (e) => (H(), U("span", {
						key: e.trace_id,
						class: "chip"
					}, [G("code", null, N(e.trace_id.slice(0, 8)), 1), K(" · " + N(x(e.status)), 1)]))), 128))])], 64)) : q("", !0)
				], 64)) : (H(), U("p", HP, " 未连接到本机 Langfuse（" + N(i.value.status) + "）。在线问答统计暂不可用，本地独立评测仍可查看。 ", 1))]),
				G("section", UP, [G("div", WP, [p[23] ||= G("div", null, [G("h2", null, "LangGraph 节点耗时"), G("p", { class: "muted" }, "节点作为真实父子 span 写入 Langfuse；汇总读取根元数据中的安全指标。")], -1), G("span", GP, N(y(f.value.length)) + " 类节点", 1)]), f.value.length ? (H(), U("div", KP, [G("table", qP, [G("thead", null, [G("tr", null, [(H(!0), U(J, null, B(F(te).getHeaderGroups()[0].headers, (e) => (H(), U("th", {
					key: e.id,
					class: o(e.column.columnDef.meta?.num ? "num" : void 0),
					"aria-sort": e.column.getIsSorted() === "asc" ? "ascending" : e.column.getIsSorted() === "desc" ? "descending" : void 0
				}, [e.column.getCanSort() ? (H(), U("button", {
					key: 0,
					type: "button",
					class: "sort-button",
					onClick: (t) => e.column.toggleSorting()
				}, [K(N(e.column.columnDef.header) + " ", 1), e.column.getIsSorted() === "asc" ? (H(), W(F(Uc), {
					key: 0,
					size: 12
				})) : e.column.getIsSorted() === "desc" ? (H(), W(F(zc), {
					key: 1,
					size: 12
				})) : (H(), W(F(Vc), {
					key: 2,
					size: 12
				}))], 8, YP)) : (H(), U(J, { key: 1 }, [K(N(e.column.columnDef.header), 1)], 64))], 10, JP))), 128))])]), G("tbody", null, [(H(!0), U(J, null, B(F(te).getRowModel().rows, (e) => (H(), U("tr", { key: e.id }, [
					G("td", null, [G("b", null, N(e.original.label), 1), G("small", XP, N(e.original.name), 1)]),
					G("td", ZP, N(y(e.original.count)), 1),
					G("td", QP, N(b(e.original.avg)), 1),
					G("td", $P, N(b(e.original.p95)), 1),
					G("td", null, [(H(!0), U(J, null, B(e.original.status, (e, t) => (H(), U("span", {
						key: t,
						class: o(["chip", { warn: t === "error" }])
					}, [K(N(g[t] || x(t)) + " ", 1), G("b", null, N(y(e)), 1)], 2))), 128))])
				]))), 128))])])])) : i.value.available ? (H(), U("p", eF, " 在线记录中尚无节点子 span。升级后新产生的问答会逐节点记录耗时。 ")) : (H(), U("p", tF, "Langfuse 未连接，节点统计暂不可用。"))]),
				G("section", nF, [G("div", rF, [p[24] ||= G("div", null, [G("h2", null, "独立多跳对照"), G("p", { class: "muted" }, " 同一批新题，固定题目与参考段落，比较四个检索方案。未启用任何重排。 ")], -1), s.value ? (H(), U("span", iF, N(s.value.dataset.label), 1)) : (H(), U("span", aF, "暂无报告"))]), s.value ? (H(), U(J, { key: 0 }, [
					G("p", oF, [
						p[25] ||= K(" 题面、参考答案段落与来源在冻结后不再修改。题目由工程人员依据当前教学资料编写， 未经过独立医学审稿；题集 SHA256 ", -1),
						G("code", null, N(s.value.dataset.digest.slice(0, 16)) + "…", 1),
						p[26] ||= K("。 ", -1)
					]),
					G("div", sF, [
						G("span", cF, [p[27] ||= K("题目 ", -1), G("b", null, N(s.value.dataset.question_count), 1)]),
						G("span", lF, [p[28] ||= K("轮次 ", -1), G("b", null, N(s.value.rounds), 1)]),
						G("span", uF, [p[29] ||= K("候选上限 ", -1), G("b", null, N(s.value.settings.candidate_limit), 1)]),
						G("span", dF, [p[30] ||= K("引用上限 ", -1), G("b", null, N(s.value.settings.limit), 1)]),
						G("span", fF, [p[31] ||= K("生成器 ", -1), G("b", null, N(s.value.settings.generator), 1)]),
						G("span", pF, [p[32] ||= K("重排 ", -1), G("b", null, N(s.value.settings.scorer === "rules" ? "未启用" : s.value.settings.scorer), 1)])
					]),
					G("div", mF, [G("table", hF, [p[33] ||= G("thead", null, [G("tr", null, [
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
						G("td", null, [G("b", null, N(e.label), 1), G("small", gF, N(e.mode) + N(e.semantic ? " + vector" : ""), 1)]),
						G("td", null, N(e.summary.by_hops[2].complete) + "/" + N(e.summary.by_hops[2].total), 1),
						G("td", null, N(e.summary.by_hops[3].complete) + "/" + N(e.summary.by_hops[3].total), 1),
						G("td", _F, [G("progress", {
							value: e.summary.complete_rate,
							max: "1",
							"aria-label": e.label + "完整率"
						}, null, 8, vF), G("b", null, N(v(e.summary.complete_rate)), 1)]),
						G("td", yF, N(v(e.summary.evidence_recall)), 1),
						G("td", bF, N(v(e.summary.citation_precision)), 1),
						G("td", xF, N(b(e.summary.request_ms?.p50)), 1),
						G("td", SF, N(b(e.summary.request_ms?.p95)), 1)
					], 2))), 128))])])]),
					p[34] ||= G("p", { class: "muted footnote" }, " 完整回答要求状态为 answered、引用摘要与原文版本校验通过、且覆盖全部预期支持段落。 参考集合按冻结 JSON 严格匹配，同义终点替代段落按缺失计。证据覆盖与引用精确率按题 平均；无引用记零。请求耗时含 HTTP 往返。 ", -1),
					G("details", CF, [G("summary", null, "未答全明细（" + N(s.value.missing.length) + " 条）", 1), (H(!0), U(J, null, B(u.value, (e) => (H(), U("div", {
						key: e.key,
						class: "failure-group"
					}, [
						G("h4", null, [K(N(e.label) + " ", 1), G("small", null, N(e.failed.length) + " / " + N(e.summary.total) + " 未答全", 1)]),
						e.failed.length ? q("", !0) : (H(), U("p", wF, "全部答全。")),
						(H(!0), U(J, null, B(e.failed, (e) => (H(), U("p", {
							key: e.id,
							class: "failure"
						}, [
							G("b", null, N(e.id), 1),
							K(" · " + N(x(e.status)) + " · " + N(e.question) + " ", 1),
							e.missing.length ? (H(), U("small", TF, "缺失：" + N(e.missing.join("、")), 1)) : q("", !0),
							e.extra.length ? (H(), U("small", EF, "额外：" + N(e.extra.join("、")), 1)) : q("", !0)
						]))), 128))
					]))), 128))])
				], 64)) : (H(), U("p", DF, [...p[35] ||= [
					K(" 尚未生成独立多跳评测报告。运行 ", -1),
					G("code", null, "python -m benchmarks.independent_eval", -1),
					K(" 后刷新。 ", -1)
				]]))]),
				G("div", OF, [G("section", kF, [G("div", AF, [p[36] ||= G("div", null, [G("h2", null, "Langfuse 离线评分"), G("p", { class: "muted" }, "本机 offline-eval 环境的 Scores 汇总。")], -1), G("span", { class: o(["tag", { warn: l.value !== "configured" }]) }, N(l.value), 3)]), c.value.length ? (H(), U("div", jF, [G("table", MF, [p[37] ||= G("thead", null, [G("tr", null, [
					G("th", null, "评分"),
					G("th", null, "组"),
					G("th", { class: "num" }, "数量"),
					G("th", { class: "num" }, "均值"),
					G("th", { class: "num" }, "P95")
				])], -1), G("tbody", null, [(H(!0), U(J, null, B(c.value, (e) => (H(), U("tr", { key: e.name }, [
					G("td", null, [G("code", null, N(e.name), 1)]),
					G("td", null, N(e.group === "independent" ? "独立多跳" : "历史实验"), 1),
					G("td", NF, N(y(e.n)), 1),
					G("td", PF, N(y(e.avg)), 1),
					G("td", FF, N(y(e.p95)), 1)
				]))), 128))])])])) : (H(), U("p", IF, "暂无离线评分，或 Langfuse 未连接。"))]), G("section", LF, [p[38] ||= G("div", { class: "spread section-head" }, [G("div", null, [G("h2", null, "评测历史"), G("p", { class: "muted" }, "本地保留最近 30 次独立评测摘要。")])], -1), a.value.history.length ? (H(), U("div", RF, [(H(!0), U(J, null, B(a.value.history, (e) => (H(), U("div", {
					key: e.generated_at,
					class: "history-row"
				}, [
					G("time", null, N(E(e.generated_at)), 1),
					G("strong", null, N(e.dataset.label), 1),
					G("small", null, N(e.rounds) + " 轮 · 最佳 " + N(v(O(e))), 1)
				]))), 128))])) : (H(), U("p", zF, "暂无历史记录。"))])]),
				G("p", BF, N(t.value.privacy), 1)
			], 64)) : q("", !0)
		]));
	}
}, [["__scopeId", "data-v-ae0d50f4"]]);
// src/Profile.vue
Z();
var HF = {
	key: 0,
	class: "personal stack"
}, UF = { class: "profile-head" }, WF = { class: "avatar" }, GF = { class: "who" }, KF = { class: "row" }, qF = ["disabled"], JF = { class: "personal-grid" }, YF = { class: "stack" }, XF = { class: "spread" }, ZF = { class: "muted" }, QF = ["disabled"], $F = {
	key: 0,
	class: "panel"
}, eI = { class: "spread" }, tI = { href: "#history" }, nI = ["href"], rI = {
	key: 0,
	class: "muted"
}, iI = {
	key: 1,
	class: "panel spread",
	href: "#admin"
}, aI = {
	key: 0,
	role: "alert"
}, oI = ["disabled"], sI = {
	__name: "Profile",
	setup(e) {
		let t = Wb.value, n = /* @__PURE__ */ P(t.nickname), r = /* @__PURE__ */ P(""), i = /* @__PURE__ */ P(""), a = /* @__PURE__ */ P(""), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(!1), c = /* @__PURE__ */ P("");
		La(async () => {
			if (t.role === "user") try {
				o.value = await $("/api/history?limit=3");
			} catch (e) {
				Hb(e);
			}
		});
		async function l(e) {
			if (!s.value) {
				s.value = !0, c.value = "";
				try {
					if (e === "logout") {
						await Xb();
						return;
					}
					if (e === "nickname") {
						if (!n.value.trim()) throw Error("请填写昵称");
						let e = await $("/api/auth/me", { nickname: n.value.trim() }, "PATCH");
						Wb.value?.username === t.username && (Wb.value = e, n.value = e.nickname, Vb("昵称已更新"));
						return;
					}
					if (i.value !== a.value) throw Error("两次输入的新密码不一致");
					await $("/api/auth/password", {
						current_password: r.value,
						new_password: i.value
					}), Jb(null), location.replace("/#login");
				} catch (e) {
					c.value = e.message, Hb(e);
				} finally {
					s.value = !1;
				}
			}
		}
		return (e, t) => F(Wb) ? (H(), U("div", HF, [G("div", UF, [
			G("div", WF, N(Array.from(F(Wb).nickname)[0]), 1),
			G("div", GF, [G("h1", null, N(F(Wb).nickname), 1), G("div", KF, [G("span", null, [Y(F(Pl), { size: 14 }), K(" " + N(F(Wb).role === "user" ? "普通用户" : "管理员"), 1)]), G("small", null, "@" + N(F(Wb).username), 1)])]),
			G("button", {
				disabled: s.value,
				onClick: t[0] ||= (e) => l("logout")
			}, [Y(F(vl), { size: 16 }), t[7] ||= K("退出登录", -1)], 8, qF)
		]), G("div", JF, [G("div", YF, [G("form", {
			class: "panel",
			onSubmit: t[2] ||= bc((e) => l("nickname"), ["prevent"])
		}, [
			G("h2", null, [Y(F(Wl)), t[8] ||= K("个人资料", -1)]),
			G("label", null, [t[9] ||= K("昵称", -1), L(G("input", {
				id: "nickname",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				autocomplete: "nickname",
				required: "",
				maxlength: "32"
			}, null, 512), [[pc, n.value]])]),
			G("div", XF, [G("small", ZF, N(F(Wb).created_at ? "加入于 " + (/* @__PURE__ */ new Date(F(Wb).created_at * 1e3)).toLocaleDateString("zh-CN") : "本机维护账号"), 1), G("button", {
				class: "primary",
				disabled: s.value || n.value.trim() === F(Wb).nickname
			}, "保存昵称", 8, QF)])
		], 32), F(Wb).role === "user" ? (H(), U("section", $F, [G("div", eI, [G("h2", null, [Y(F(Ol)), t[10] ||= K("最近问答", -1)]), G("a", tI, "全部记录 " + N(o.value?.total) + " →", 1)]), o.value ? (H(), U(J, { key: 0 }, [(H(!0), U(J, null, B(o.value.items, (e) => (H(), U("a", {
			class: "recent",
			key: e.id,
			href: "#history/" + e.id
		}, [G("span", null, N(e.question), 1), Y(F(Bc), { size: 16 })], 8, nI))), 128)), o.value.total ? q("", !0) : (H(), U("p", rI, [...t[11] ||= [K("还没有保存过问答。", -1), G("a", { href: "#ask" }, "开始提问 →", -1)]]))], 64)) : q("", !0)])) : (H(), U("a", iI, [t[12] ||= K("进入资料维护", -1), Y(F(Bc))]))]), G("form", {
			class: "panel",
			onSubmit: t[6] ||= bc((e) => l("password"), ["prevent"])
		}, [
			G("h2", null, [Y(F(fl)), t[13] ||= K("修改密码", -1)]),
			G("label", null, [t[14] ||= K("当前密码", -1), L(G("input", {
				type: "password",
				id: "old-password",
				autocomplete: "current-password",
				"onUpdate:modelValue": t[3] ||= (e) => r.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[pc, r.value]])]),
			G("label", null, [t[15] ||= K("新密码", -1), L(G("input", {
				type: "password",
				id: "new-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[4] ||= (e) => i.value = e,
				placeholder: "至少 12 个字符",
				minlength: "12",
				maxlength: "256",
				required: ""
			}, null, 512), [[pc, i.value]])]),
			G("label", null, [t[16] ||= K("确认新密码", -1), L(G("input", {
				type: "password",
				id: "repeat-password",
				autocomplete: "new-password",
				"onUpdate:modelValue": t[5] ||= (e) => a.value = e,
				maxlength: "256",
				required: ""
			}, null, 512), [[pc, a.value]])]),
			t[17] ||= G("p", { class: "muted" }, "修改成功后，所有设备都需要重新登录。", -1),
			c.value ? (H(), U("p", aI, N(c.value), 1)) : q("", !0),
			G("button", {
				class: "primary",
				disabled: s.value
			}, "更新密码并退出", 8, oI)
		], 32)])])) : q("", !0);
	}
};
// src/Records.vue
Z();
var cI = {
	key: 0,
	class: "personal stack"
}, lI = { class: "spread" }, uI = ["disabled"], dI = { class: "records-grid" }, fI = { class: "panel" }, pI = {
	"aria-label": "搜索",
	class: "primary"
}, mI = { class: "spread record-count" }, hI = { class: "record-list" }, gI = [
	"aria-pressed",
	"disabled",
	"onClick"
], _I = {
	key: 0,
	class: "spread pager"
}, vI = ["disabled"], yI = ["disabled"], bI = {
	class: "panel record-detail",
	"aria-live": "polite"
}, xI = {
	key: 0,
	role: "alert"
}, SI = { class: "spread" }, CI = { class: "tag" }, wI = { key: 0 }, TI = {
	key: 1,
	class: "turn-links"
}, EI = ["href"], DI = ["onClick", "href"], OI = {
	key: 2,
	class: "follow-options"
}, kI = ["onClick", "disabled"], AI = { class: "tag" }, jI = { key: 0 }, MI = ["disabled", "data-ref"], NI = { key: 0 }, PI = { class: "spread" }, FI = ["disabled"], II = ["disabled"], LI = {
	key: 2,
	class: "muted"
}, RI = {
	key: 3,
	class: "empty"
}, zI = 8, BI = {
	__name: "Records",
	props: { route: Object },
	setup(e) {
		let t = e, n = /* @__PURE__ */ P(""), r = /* @__PURE__ */ P([]), i = /* @__PURE__ */ P(0), a = /* @__PURE__ */ P(0), o = /* @__PURE__ */ P(null), s = /* @__PURE__ */ P(null), c = /* @__PURE__ */ P(!1), l = /* @__PURE__ */ P(!1), u = /* @__PURE__ */ P(!1), d = /* @__PURE__ */ P(""), f = Nb(), p = f.channel(), m = f.channel(), h = f.channel(), g = f.channel(), _ = "";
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
				let n = await Ab(() => $("/api/history/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal }), {
					attempts: 2,
					signal: t.signal,
					base: 300
				});
				if (!t.current()) return;
				s.value = n, y("#history/" + n.id);
			} catch (e) {
				t.current() && !Cb(e) && (d.value = e.message);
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
				let o = await Ab(() => $("/api/history?" + new URLSearchParams({
					offset: e,
					limit: zI,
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
				n.current() && !Cb(e) && (d.value = e.message);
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
				if (await $("/api/history" + (e ? "" : "/" + t), void 0, "DELETE", { signal: r.signal }), !r.current() || !v()) return;
				e && (n.value = "", _ = ""), y("#history"), await E(e ? 0 : a.value), r.current() && Vb(e ? "已清空我的问答记录" : "记录已删除");
			} catch (e) {
				r.current() && !Cb(e) && Hb(e);
			} finally {
				r.current() && (l.value = !1), r.end();
			}
		}
		function k(e) {
			b();
			let { id: t, question: n, topics: r } = s.value;
			Kb.value = {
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
			if (t && !zb.value.has(t)) {
				u.value = !0;
				try {
					await hx().catch(() => {});
				} finally {
					u.value = !1;
				}
				if (s.value !== e) return;
			}
			let n = t && zb.value.has(t) ? {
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
				Kb.value = n, Gb.value = e.question, location.hash = "ask";
			} catch (e) {
				r.current() && !Cb(e) && Hb(e);
			} finally {
				r.current() && (u.value = !1), r.end();
			}
		}
		return La(() => {
			hx().catch(() => {}), E(0, t.route.id);
		}), Va(() => f.dispose()), (e, t) => F(Wb)?.role === "user" ? (H(), U("div", cI, [G("div", lI, [t[7] ||= G("div", null, [G("h1", null, "历史问答"), G("p", { class: "muted" }, "查看提问时的回答与出处。重新提问会使用当前知识库。")], -1), G("button", {
			disabled: l.value || c.value || !i.value,
			onClick: t[0] ||= (e) => O(!0)
		}, [Y(F(Vl), { size: 16 }), t[6] ||= K("清空全部 ", -1)], 8, uI)]), G("div", dI, [G("section", fI, [
			G("form", {
				class: "record-search",
				onSubmit: bc(ee, ["prevent"])
			}, [L(G("input", {
				type: "search",
				"aria-label": "搜索历史问题",
				"onUpdate:modelValue": t[1] ||= (e) => n.value = e,
				placeholder: "搜索历史问题",
				maxlength: "500",
				onSearch: ee
			}, null, 544), [[pc, n.value]]), G("button", pI, [Y(F(Ml), { size: 18 })])], 32),
			G("div", mI, [G("h3", null, [Y(F(Ol), { size: 16 }), t[8] ||= K("我的提问", -1)]), G("small", null, "共 " + N(i.value) + " 条", 1)]),
			G("div", hI, [(H(!0), U(J, null, B(r.value, (e) => (H(), U("button", {
				class: "record-row",
				key: e.id,
				"aria-pressed": o.value === e.id,
				disabled: l.value,
				onClick: (t) => C(e.id)
			}, [G("span", null, N(e.parent_id ? "↳ " : "") + N(e.question), 1), G("small", null, N(S(e.created_at)) + " · " + N(x(e.mode)), 1)], 8, gI))), 128))]),
			i.value > zI ? (H(), U("div", _I, [
				G("button", {
					disabled: !a.value || l.value || c.value,
					onClick: t[2] ||= (e) => E(a.value - zI)
				}, "上一页", 8, vI),
				G("small", null, N(1 + a.value / zI) + " / " + N(Math.ceil(i.value / zI)), 1),
				G("button", {
					disabled: a.value + zI >= i.value || l.value || c.value,
					onClick: t[3] ||= (e) => E(a.value + zI)
				}, " 下一页 ", 8, yI)
			])) : q("", !0)
		]), G("section", bI, [d.value ? (H(), U("div", xI, [G("p", null, N(d.value), 1), G("button", {
			type: "button",
			onClick: D
		}, "重试加载")])) : s.value ? (H(), U(J, { key: 1 }, [
			G("div", SI, [G("span", CI, N(x(s.value.mode)), 1), G("small", null, N(S(s.value.created_at)), 1)]),
			G("h2", null, N(s.value.question), 1),
			s.value.context_entity ? (H(), U("small", wI, "关联术语 · " + N(F(Bb)(s.value.context_entity)), 1)) : q("", !0),
			s.value.parent || s.value.children.length ? (H(), U("div", TI, [s.value.parent ? (H(), U("a", {
				key: 0,
				onClick: t[4] ||= bc((e) => C(s.value.parent.id), ["prevent"]),
				href: "#history/" + s.value.parent.id
			}, "↑ 上一问 · " + N(s.value.parent.question), 9, EI)) : q("", !0), (H(!0), U(J, null, B(s.value.children, (e) => (H(), U("a", {
				onClick: bc((t) => C(e.id), ["prevent"]),
				href: "#history/" + e.id,
				key: e.id
			}, "↳ 追问 · " + N(e.question), 9, DI))), 128))])) : q("", !0),
			s.value.topics.length ? (H(), U("div", OI, [t[9] ||= G("small", null, "接着问", -1), (H(!0), U(J, null, B(s.value.topics, (e) => (H(), U("button", {
				key: e.id,
				onClick: (t) => k(e.id),
				disabled: l.value
			}, [K(N(e.name) + " ", 1), Y(F(Hc), { size: 14 })], 8, kI))), 128))])) : q("", !0),
			(H(!0), U(J, null, B(s.value.responses, (e, t) => (H(), U("article", { key: t }, [G("h3", null, [
				Y(F(bl), { size: 17 }),
				K(N(x(e.method)), 1),
				G("span", AI, N(F($b)[e.status] || e.status), 1)
			]), (H(!0), U(J, null, B(e.parts, (t, n) => (H(), U("div", { key: n }, [
				e.parts.length > 1 ? (H(), U("strong", jI, N(n + 1) + ". " + N(t.question), 1)) : q("", !0),
				G("p", null, N(t.answer), 1),
				(H(!0), U(J, null, B(t.sources, (e) => (H(), U("button", {
					class: "ref",
					disabled: e.state !== "published",
					"data-ref": e.state === "published" ? e.id : null,
					key: e.id
				}, [K(N(e.title) + " · 第 " + N(e.id.split(".").pop()) + " 段 ", 1), e.state === "published" ? (H(), W(F(Hc), {
					key: 1,
					size: 13
				})) : (H(), U("span", NI, " · 原版本已失效"))], 8, MI))), 128))
			]))), 128))]))), 128)),
			G("div", PI, [G("button", {
				class: "primary",
				onClick: A,
				disabled: l.value || u.value
			}, [Y(F(kl), { size: 15 }), t[10] ||= K("重新提问", -1)], 8, FI), G("button", {
				onClick: t[5] ||= (e) => O(!1),
				disabled: l.value
			}, [Y(F(Vl), { size: 15 }), t[11] ||= K("删除记录", -1)], 8, II)])
		], 64)) : c.value || o.value ? (H(), U("p", LI, "正在读取记录…")) : (H(), U("div", RI, [
			Y(F(Ol), { size: 42 }),
			G("h2", null, N(F(_) ? "没有匹配的问题" : "还没有问答记录"), 1),
			t[12] ||= G("a", { href: "#ask" }, "去提问 →", -1)
		]))])])])) : q("", !0);
	}
};
Z(), kv();
var VI = {
	key: 0,
	class: "loading"
}, HI = ["inert"], UI = ["href"], WI = { "aria-label": "主导航" }, GI = [
	"href",
	"title",
	"aria-label",
	"aria-current"
], KI = { class: "side-bottom" }, qI = {
	key: 0,
	class: "db-widget"
}, JI = {
	href: "/docs",
	class: "doclink",
	title: "接口文档",
	target: "_blank",
	rel: "noopener"
}, YI = { class: "surface" }, XI = { class: "bar" }, ZI = ["aria-expanded"], QI = { class: "crumb" }, $I = { class: "bar-actions" }, eL = ["href", "title"], tL = ["title"], nL = ["aria-label"], rL = { id: "main" }, iL = {
	key: 0,
	class: "panel"
}, aL = {
	key: 1,
	class: "loading"
}, oL = { class: "disclaimer" }, sL = { id: "inside" }, cL = { class: "muted" }, lL = { class: "tag" }, uL = { class: "muted" }, dL = {
	key: 0,
	class: "muted"
}, fL = { class: "muted" }, pL = { class: "row" }, mL = ["href"], hL = ["href"], gL = {
	key: 2,
	class: "muted"
}, _L = { key: 2 }, vL = /*#__PURE__*/ gx({
	__name: "App",
	setup(e) {
		let t = X(() => [
			["学习空间", [
				[
					"ask",
					"知识问答",
					bl
				],
				[
					"wiki",
					"术语百科",
					Gc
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
					Rc
				]
			]],
			["数据与分析", [[
				"eval",
				"检索评测",
				Yc
			], ...Wb.value?.role === "admin" ? [[
				"admin-eval",
				"评测看板",
				ll
			], [
				"admin",
				"资料维护",
				Nl
			]] : []]],
			["我的空间", Wb.value ? [...Wb.value.role === "user" ? [[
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
		]), n = location.pathname.match(/(books|eval)\.html$/)?.[1], r = /* @__PURE__ */ P(location.hash), i = X(() => {
			let [e, i, a] = r.value.slice(1).split("/");
			if (n) return { page: n };
			let o = Wb.value?.role === "admin" ? "admin" : "ask";
			if (!e || e === "login") return { page: Wb.value ? o : "login" };
			if ([
				"admin",
				"admin-eval",
				"profile",
				"history"
			].includes(e) && !Wb.value) return { page: "login" };
			let s = t.value.some(([, t]) => t.some(([t]) => t === e));
			return {
				page: s ? e : o,
				id: s ? i : null,
				path: s ? a : null
			};
		}), a = {
			ask: vE,
			wiki: $E,
			books: BD,
			ecg: hO,
			network: KO,
			admin: kM,
			"admin-eval": VF,
			profile: sI,
			history: BI,
			eval: vO
		};
		function s(e) {
			return ["books", "eval"].includes(e) ? "/ui/" + e + ".html" : (n ? "/" : "") + "#" + e;
		}
		let c = X(() => i.value.page === "login"), l = X(() => i.value.page === "ecg" ? "biopulse" : i.value.page === "network" ? "prism" : "clinical"), u = /* @__PURE__ */ P(""), d = null, f = X(() => t.value.find(([, e]) => e.some(([e]) => e === i.value.page))), p = X(() => f.value[1].find(([e]) => e === i.value.page)[1]), m = /* @__PURE__ */ P(!1), h = window.matchMedia("(max-width: 860px)"), g = /* @__PURE__ */ P(h.matches), _ = /* @__PURE__ */ P(!1), v = /* @__PURE__ */ P(!1), y = X(() => g.value ? v.value ? "关闭导航" : "打开导航" : _.value ? "展开侧栏" : "收起侧栏");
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
		let C = /* @__PURE__ */ P(!1), w = /* @__PURE__ */ P(""), T = /* @__PURE__ */ P(), E = /* @__PURE__ */ wt(null), D = /* @__PURE__ */ P(""), ee = /* @__PURE__ */ P(!1), O = X(() => gC(E.value?.url)), k = X(() => _C(E.value?.reading_url)), A = X(() => !!E.value?.url && !O.value || !!E.value?.reading_url && !k.value), j = Nb(), M = j.channel(), te = 0;
		async function ne(e) {
			let t = M.start(), n = ++te;
			if (E.value = null, D.value = "", ee.value = !e, T.value.open || T.value.showModal(), !e) t.end();
			else try {
				let r = await $("/api/evidence/" + encodeURIComponent(e), void 0, void 0, { signal: t.signal });
				t.current() && n === te && T.value?.open && (E.value = r);
			} catch (e) {
				t.current() && n === te && T.value?.open && !Cb(e) && (D.value = e.message);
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
				await dx(), C.value = !0;
			} catch (e) {
				w.value = e.message;
			}
		}
		function oe() {
			v.value = !1, te++, T.value?.close(), r.value = location.hash, window.scrollTo({
				top: 0,
				behavior: "instant"
			}), C.value && dx().catch(Hb);
		}
		function se(e) {
			e.key === "Escape" && (v.value = !1);
		}
		return R(p, (e) => document.title = e + " · 心知", { immediate: !0 }), La(() => {
			window.addEventListener("hashchange", oe), window.addEventListener("keydown", se), h.addEventListener("change", b), d = pC(), Yb().catch(Hb).finally(() => {
				m.value = !0, ae();
			});
		}), Va(() => {
			j.dispose(), window.removeEventListener("hashchange", oe), window.removeEventListener("keydown", se), h.removeEventListener("change", b), d?.();
		}), (e, d) => (H(), W(F(Ov), {
			"delay-duration": 350,
			"skip-delay-duration": 600
		}, {
			default: I(() => [
				Y(fS, {
					dark: S.value,
					quiet: x.value,
					mode: l.value,
					onRenderer: d[0] ||= (e) => u.value = e
				}, null, 8, [
					"dark",
					"quiet",
					"mode"
				]),
				m.value ? c.value ? (H(), W(nS, {
					key: 1,
					quiet: x.value,
					dark: S.value,
					onTheme: d[1] ||= (e) => S.value = !S.value
				}, null, 8, ["quiet", "dark"])) : (H(), U("div", {
					key: 2,
					class: o(["shell", {
						collapsed: _.value && !g.value,
						drawer: v.value
					}]),
					onClick: ie
				}, [
					v.value ? (H(), U("div", {
						key: 0,
						class: "veil",
						onClick: d[2] ||= (e) => v.value = !1
					})) : q("", !0),
					G("aside", {
						class: "side",
						id: "sidebar",
						inert: g.value && !v.value
					}, [
						G("a", {
							class: "wordmark",
							href: s("ask"),
							onClick: d[3] ||= (e) => v.value = !1
						}, [Y(bx), d[11] ||= G("span", null, [K("心知 "), G("em", null, "HeartQA")], -1)], 8, UI),
						G("nav", WI, [(H(!0), U(J, null, B(t.value, ([e, t]) => (H(), U("section", { key: e }, [G("h3", null, N(e), 1), (H(!0), U(J, null, B(t, ([e, t, n]) => (H(), U("a", {
							key: e,
							href: s(e),
							onClick: d[4] ||= (e) => v.value = !1,
							title: t,
							"aria-label": t,
							"aria-current": i.value.page === e ? "page" : void 0
						}, [(H(), W(Ar(n), { size: 20 })), G("span", null, N(t), 1)], 8, GI))), 128))]))), 128))]),
						G("div", KI, [F(Pb).inventory ? (H(), U("section", qI, [G("h3", null, [Y(F(rl), { size: 16 }), d[12] ||= K("本地知识库", -1)]), (H(!0), U(J, null, B([
							["知识实体", F(Pb).inventory.entities],
							["图谱关系", F(Pb).inventory.relations],
							["证据段落", F(Pb).inventory.passages]
						], ([e, t]) => (H(), U("p", { key: e }, [G("span", null, N(e), 1), G("b", null, [Y(F(sC), {
							value: t,
							locales: "en-US",
							animated: !x.value,
							"aria-label": t.toLocaleString("en-US")
						}, null, 8, [
							"value",
							"animated",
							"aria-label"
						])])]))), 128))])) : q("", !0), G("a", JI, [
							Y(F(Wc), { size: 18 }),
							d[13] ||= G("span", null, "接口文档", -1),
							Y(F(Hc), { size: 15 })
						])])
					], 8, HI),
					G("div", YI, [
						G("header", XI, [
							Y(Ox, { text: y.value }, {
								default: I(() => [G("button", {
									class: "plain",
									"aria-label": "切换侧栏",
									"aria-controls": "sidebar",
									"aria-expanded": g.value ? v.value : !_.value,
									onClick: d[5] ||= (e) => g.value ? v.value = !v.value : _.value = !_.value
								}, [Y(F(Sl), { size: 19 })], 8, ZI)]),
								_: 1
							}, 8, ["text"]),
							G("div", QI, [
								G("span", null, N(f.value[0]), 1),
								Y(F($c), { size: 15 }),
								G("strong", null, N(p.value), 1)
							]),
							G("div", $I, [
								Y(uC, {
									groups: t.value,
									href: s
								}, null, 8, ["groups"]),
								G("a", {
									class: "account-link",
									href: s(F(Wb) ? "profile" : "login"),
									title: F(Wb)?.username || "登录 / 注册"
								}, [Y(F(Wl), { size: 16 }), G("span", null, N(F(Wb)?.nickname || "登录"), 1)], 8, eL),
								u.value && u.value !== "css" ? (H(), U("span", {
									key: 0,
									class: "gpu-pill",
									title: "液态玻璃着色器后端：" + u.value.toUpperCase()
								}, [d[14] ||= G("i", null, null, -1), K(N(x.value ? "静谧" : u.value === "webgpu" ? "WebGPU" : "WebGL2"), 1)], 8, tL)) : q("", !0),
								G("span", { class: o(["online", { offline: F(Pb).neo4j !== "ready" }]) }, [d[15] ||= G("i", null, null, -1), K(N(F(Pb).neo4j === "ready" ? "图谱在线" : C.value ? "文档模式" : "连接中"), 1)], 2),
								Y(Ox, { text: S.value ? "浅色模式" : "深色模式" }, {
									default: I(() => [G("button", {
										class: "plain",
										onClick: d[6] ||= (e) => S.value = !S.value,
										"aria-label": S.value ? "浅色模式" : "深色模式"
									}, [(H(), W(Ar(S.value ? F(Bl) : F(xl)), { size: 19 }))], 8, nL)]),
									_: 1
								}, 8, ["text"]),
								Y(Ox, { text: "使用说明" }, {
									default: I(() => [G("button", {
										class: "plain",
										"aria-label": "使用说明",
										onClick: d[7] ||= (e) => ne()
									}, [Y(F(tl), { size: 20 })])]),
									_: 1
								})
							])
						]),
						G("main", rL, [!C.value && w.value ? (H(), U("section", iL, [G("p", null, N(w.value), 1), G("button", { onClick: ae }, "重新连接")])) : C.value ? q("", !0) : (H(), U("div", aL, [Y(F(Rc), { class: "breath" }), d[16] ||= K(" 正在连接本地知识库…", -1)])), Y(Us, {
							name: "page",
							mode: "out-in"
						}, {
							default: I(() => [C.value ? (H(), W(Ar(a[i.value.page]), {
								key: F(n) || r.value,
								route: i.value
							}, null, 8, ["route"])) : q("", !0)]),
							_: 1
						})]),
						G("footer", oL, [
							Y(F(Pl), { size: 15 }),
							d[17] ||= K("仅供医学科普与教学，不提供个人诊断或用药建议。", -1),
							d[18] ||= G("a", {
								href: "https://obophenotype.github.io/human-phenotype-ontology/",
								target: "_blank",
								rel: "noopener"
							}, "HPO 2026-12-09 ↗", -1)
						])
					]),
					G("dialog", {
						id: "details",
						ref_key: "dialog",
						ref: T,
						onClose: re,
						onClick: d[10] ||= bc((e) => T.value.close(), ["self"])
					}, [G("div", sL, [G("button", {
						class: "plain close",
						"aria-label": "关闭",
						onClick: d[8] ||= (e) => T.value.close()
					}, [Y(F(Kl), { size: 20 })]), ee.value ? (H(), U(J, { key: 0 }, [
						d[20] ||= G("h2", null, "使用心知", -1),
						G("label", null, [L(G("input", {
							type: "checkbox",
							"onUpdate:modelValue": d[9] ||= (e) => x.value = e
						}, null, 512), [[mc, x.value]]), d[19] ||= K(" 减少动画效果", -1)]),
						d[21] ||= G("p", null, "在问答页输入医学术语，按 Enter 提问，Shift + Enter 换行。选择带编号的来源可查看原文和版本。", -1),
						d[22] ||= G("p", null, "切换检索方式可以比较文档与图谱的结果。在知识图谱中拖拽节点或选择连线，核对对应的出处。", -1),
						d[23] ||= G("p", null, "心电样例仅用于教学，请勿导入个人病历或含身份信息的记录。", -1),
						G("p", cL, " 本机已发布 " + N(F(Pb).published_sources) + " 条来源记录，包含 " + N(F(Pb).textbooks?.paragraphs || 0) + " 个可检索教材原段。 ", 1)
					], 64)) : E.value ? (H(), U(J, { key: 1 }, [
						G("span", lL, N(E.value.review_status === "teaching_seed" ? "教学资料" : "已发布"), 1),
						G("h2", null, N(E.value.title), 1),
						G("p", uL, N(E.value.publisher) + " / " + N(E.value.section), 1),
						d[26] ||= G("h3", { class: "line" }, "知识摘要", -1),
						G("p", null, N(E.value.summary), 1),
						d[27] ||= G("h3", null, "原文短摘", -1),
						G("blockquote", null, N(E.value.excerpt), 1),
						E.value.source.startsWith("hpo_") ? (H(), U("p", dL, " HPO 原始定义与分类，未经临床复核，在线版本可能更新。 ")) : q("", !0),
						G("p", fL, [
							K(" 资料版本 v" + N(E.value.version) + " · 第 " + N(E.value.id.split(".").pop()) + " 段", 1),
							d[24] ||= G("br", null, null, -1),
							K("版本编号　" + N(E.value.revision), 1)
						]),
						G("div", pL, [
							k.value ? (H(), U("a", {
								key: 0,
								class: "btn",
								href: k.value
							}, "对照教材原段", 8, mL)) : q("", !0),
							O.value ? (H(), U("a", {
								key: 1,
								class: "primary btn",
								target: "_blank",
								rel: "noreferrer",
								href: O.value
							}, [d[25] ||= K("访问来源网站 ", -1), Y(F(al), { size: 15 })], 8, hL)) : q("", !0),
							A.value ? (H(), U("span", gL, "来源链接不符合 HTTPS 安全规则，未显示。")) : q("", !0)
						])
					], 64)) : (H(), U("p", _L, N(D.value || "正在回读当前发布版本…"), 1))])], 544)
				], 2)) : (H(), U("div", VI, "正在连接心知…")),
				Y(F(xb), {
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
Z(), Tc(vL).mount("#app");
