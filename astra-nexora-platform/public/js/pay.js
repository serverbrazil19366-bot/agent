/* Razorpay Checkout for the "Pay online" button on /orders. Server verifies the signature before anything unlocks. */
(function () {
  function load(cb) { if (window.Razorpay) return cb(); var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = cb; s.onerror = function () { alert("Could not load the payment window. Check your connection and try again."); }; document.head.appendChild(s); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".pay-now"); if (!b) return;
    b.disabled = true;
    fetch("/api/pay/create", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b.dataset.service ? { serviceOrderId: b.dataset.service } : { orderId: b.dataset.order }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "Payment failed to start"); return j; }); })
      .then(function (o) {
        load(function () {
          var rz = new window.Razorpay({ key: o.key, amount: o.amount, currency: o.currency, name: o.name, image: o.image, description: o.description, order_id: o.orderId, prefill: o.prefill, theme: { color: "#075BFF" },
            handler: function (res) {
              fetch("/api/pay/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(res) })
                .then(function (r) { if (!r.ok) throw new Error(); location.href = (b.dataset.service ? "/service-orders" : "/orders") + "?ok=" + encodeURIComponent("Payment received. Your download is ready."); })
                .catch(function () { location.href = (b.dataset.service ? "/service-orders" : "/orders") + "?error=" + encodeURIComponent("We could not confirm the payment yet. If money was deducted it will be confirmed shortly."); });
            }, modal: { ondismiss: function () { b.disabled = false; } } });
          rz.open();
        });
      }).catch(function (err) { alert(err.message); b.disabled = false; });
  });
})();
