(function () {
  var CART_KEY = 'whiskerworks_cart';

  function money(n) { return '$' + n.toFixed(2); }

  // ---------- Cart (localStorage only, nothing is sent anywhere) ----------
  var Cart = {
    get: function () {
      try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
    },
    save: function (items) {
      try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) {}
      updateCartCount();
    },
    add: function (id, qty) {
      var items = Cart.get();
      var line = items.find(function (i) { return i.id === id; });
      if (line) line.qty += qty; else items.push({ id: id, qty: qty });
      Cart.save(items);
    },
    setQty: function (id, qty) {
      var items = Cart.get().map(function (i) { return i.id === id ? { id: id, qty: qty } : i; })
        .filter(function (i) { return i.qty > 0; });
      Cart.save(items);
    },
    remove: function (id) {
      Cart.save(Cart.get().filter(function (i) { return i.id !== id; }));
    },
    lines: function () {
      return Cart.get().map(function (i) {
        var p = window.findProduct(i.id);
        return p ? { product: p, qty: i.qty, total: p.price * i.qty } : null;
      }).filter(Boolean);
    },
    count: function () {
      return Cart.get().reduce(function (n, i) { return n + i.qty; }, 0);
    }
  };
  window.Cart = Cart;

  function addToCart(p, qty) {
    Cart.add(p.id, qty);
    track('add_to_cart', { product_id: p.id, product_name: p.name, category: p.category, price: p.price, quantity: qty, value: p.price * qty });
    toast(p.name + ' added to cart');
  }

  // ---------- Layout ----------
  function header() {
    var page = document.body.dataset.page;
    var links = [
      ['index.html', 'Home', 'home'],
      ['shop.html', 'Shop', 'shop'],
      ['about.html', 'About', 'about', 'hide-sm'],
      ['contact.html', 'Contact', 'contact', 'hide-sm']
    ];
    var nav = links.map(function (l) {
      return '<a href="' + l[0] + '" class="' + (l[3] || '') + (page === l[2] ? ' active' : '') +
        '" data-track="nav_click" data-track-label="' + l[1] + '">' + l[1] + '</a>';
    }).join('');

    var promo = getFlag('promo_bar', false)
      ? '<div class="promo-bar" data-flag="promo_bar">Free shipping on orders over $50 🐾</div>'
      : '';

    return promo +
      '<header class="site-header"><div class="container">' +
      '<a href="index.html" class="logo">Whisker<span>Works</span></a>' +
      '<nav class="nav">' + nav +
      '<a href="cart.html" class="cart-link' + (page === 'cart' ? ' active' : '') + '" data-track="nav_click" data-track-label="Cart">Cart<span class="cart-count" id="cart-count">0</span></a>' +
      '</nav></div></header>';
  }

  function footer() {
    return '<footer class="site-footer"><div class="container">' +
      '<span>© 2026 WhiskerWorks. A demo store, no real orders.</span>' +
      '<span><a href="shop.html">Shop</a><a href="about.html">About</a><a href="contact.html">Contact</a></span>' +
      '</div></footer>';
  }

  function updateCartCount() {
    var el = document.getElementById('cart-count');
    if (el) el.textContent = Cart.count();
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  function productCard(p, list) {
    return '<article class="card">' +
      '<a class="card-img" style="background:' + p.color + '" href="product.html?id=' + p.id + '" ' +
        'data-track="select_item" data-track-product-id="' + p.id + '" data-track-list="' + list + '">' + p.emoji + '</a>' +
      '<div class="card-body">' +
        '<span class="card-meta">' + p.category + '</span>' +
        '<h3><a href="product.html?id=' + p.id + '" data-track="select_item" data-track-product-id="' + p.id + '" data-track-list="' + list + '">' + p.name + '</a></h3>' +
        '<div class="card-foot"><span class="price">' + money(p.price) + '</span>' +
        '<button class="btn btn-sm" data-add="' + p.id + '">Add</button></div>' +
      '</div></article>';
  }

  function bindAddButtons(root) {
    root.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        addToCart(window.findProduct(btn.dataset.add), 1);
      });
    });
  }

  // ---------- Pages ----------
  var pages = {
    home: function () {
      if (getFlag('hero_variant', 'a') === 'b') {
        document.getElementById('hero-title').textContent = 'Everything your cat secretly wants.';
        document.getElementById('hero-sub').textContent = 'Toys, treats and nap spots, picked by cats and approved by their humans.';
      }
      document.getElementById('hero').dataset.variant = getFlag('hero_variant', 'a');

      var featured = ['feather-wand', 'window-perch', 'salmon-kibble', 'scratch-pad'].map(window.findProduct);
      var grid = document.getElementById('featured');
      grid.innerHTML = featured.map(function (p) { return productCard(p, 'featured'); }).join('');
      bindAddButtons(grid);

      document.getElementById('newsletter-form').addEventListener('submit', function (e) {
        e.preventDefault();
        track('newsletter_signup', { location: 'home' });
        e.target.reset();
        toast('Thanks! (Demo only, no email was stored.)');
      });
    },

    shop: function () {
      var grid = document.getElementById('product-grid');
      var filters = document.getElementById('filters');
      var categories = ['All'].concat(Array.from(new Set(window.PRODUCTS.map(function (p) { return p.category; }))));
      var current = new URLSearchParams(location.search).get('category') || 'All';

      function render() {
        filters.innerHTML = categories.map(function (c) {
          return '<button class="chip' + (c === current ? ' active' : '') + '" data-cat="' + c + '">' + c + '</button>';
        }).join('');
        var list = window.PRODUCTS.filter(function (p) { return current === 'All' || p.category === current; });
        grid.innerHTML = list.map(function (p) { return productCard(p, 'shop_' + current.toLowerCase()); }).join('');
        bindAddButtons(grid);
        track('view_item_list', { list: current, item_count: list.length });
      }

      filters.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-cat]');
        if (!chip) return;
        current = chip.dataset.cat;
        track('filter_category', { category: current });
        history.replaceState(null, '', current === 'All' ? 'shop.html' : 'shop.html?category=' + encodeURIComponent(current));
        render();
      });

      render();
    },

    product: function () {
      var p = window.findProduct(new URLSearchParams(location.search).get('id'));
      var root = document.getElementById('product');
      if (!p) {
        root.innerHTML = '<div class="empty"><h2>Product not found</h2><a class="btn" href="shop.html">Back to shop</a></div>';
        return;
      }
      document.title = p.name + ' | WhiskerWorks';
      track('view_item', { product_id: p.id, product_name: p.name, category: p.category, price: p.price });

      var reviews = getFlag('show_reviews', false)
        ? '<div data-flag="show_reviews" style="margin-top:32px"><h3>Reviews</h3>' +
          '<p>★★★★★ "My cat ignored it for a week and now won\'t share." Jamie R.</p>' +
          '<p>★★★★☆ "Solid. Would buy again." Priya K.</p></div>'
        : '';

      root.innerHTML =
        '<div class="breadcrumb"><a href="shop.html">Shop</a> / <a href="shop.html?category=' + p.category + '">' + p.category + '</a> / ' + p.name + '</div>' +
        '<div class="product">' +
          '<div class="product-img" style="background:' + p.color + '">' + p.emoji + '</div>' +
          '<div>' +
            '<span class="card-meta">' + p.category + '</span>' +
            '<h1>' + p.name + '</h1>' +
            '<div class="price">' + money(p.price) + '</div>' +
            '<p>' + p.description + '</p>' +
            '<div class="qty"><label for="qty">Qty</label><input id="qty" type="number" min="1" value="1">' +
            '<button class="btn" id="add-btn">Add to cart</button></div>' +
            '<a href="shop.html" class="btn btn-ghost btn-sm" data-track="continue_shopping" data-track-from="product">← Continue shopping</a>' +
            reviews +
          '</div>' +
        '</div>';

      document.getElementById('add-btn').addEventListener('click', function () {
        var qty = Math.max(1, parseInt(document.getElementById('qty').value, 10) || 1);
        addToCart(p, qty);
      });
    },

    cart: function () {
      var root = document.getElementById('cart');

      function render() {
        var lines = Cart.lines();
        if (!lines.length) {
          root.innerHTML = '<div class="empty"><h2>Your cart is empty</h2><p>Your cat is judging you.</p>' +
            '<a class="btn" href="shop.html" data-track="continue_shopping" data-track-from="empty_cart">Start shopping</a></div>';
          return;
        }
        var subtotal = lines.reduce(function (n, l) { return n + l.total; }, 0);
        var shipping = subtotal >= 50 ? 0 : 6;

        root.innerHTML = '<div class="cart-layout"><div>' +
          lines.map(function (l) {
            return '<div class="cart-item">' +
              '<div class="cart-thumb" style="background:' + l.product.color + '">' + l.product.emoji + '</div>' +
              '<div><strong><a href="product.html?id=' + l.product.id + '">' + l.product.name + '</a></strong>' +
                '<div class="card-meta">' + money(l.product.price) + ' each</div>' +
                '<button class="link-btn" data-remove="' + l.product.id + '">Remove</button></div>' +
              '<input type="number" min="0" value="' + l.qty + '" data-qty="' + l.product.id + '" aria-label="Quantity">' +
              '<div class="line-total price">' + money(l.total) + '</div>' +
            '</div>';
          }).join('') +
          '</div><aside class="summary"><h2>Order summary</h2>' +
            '<div class="summary-row"><span>Subtotal</span><span>' + money(subtotal) + '</span></div>' +
            '<div class="summary-row"><span>Shipping</span><span>' + (shipping ? money(shipping) : 'Free') + '</span></div>' +
            '<div class="summary-row total"><span>Total</span><span>' + money(subtotal + shipping) + '</span></div>' +
            '<button class="btn" id="checkout-btn">Checkout</button>' +
            '<div class="notice" id="checkout-notice" hidden>This is a demo store. Checkout isn\'t connected, so no order was placed.</div>' +
          '</aside></div>';

        root.querySelectorAll('[data-remove]').forEach(function (b) {
          b.addEventListener('click', function () {
            track('remove_from_cart', { product_id: b.dataset.remove });
            Cart.remove(b.dataset.remove);
            render();
          });
        });
        root.querySelectorAll('[data-qty]').forEach(function (input) {
          input.addEventListener('change', function () {
            var qty = Math.max(0, parseInt(input.value, 10) || 0);
            track('update_cart_quantity', { product_id: input.dataset.qty, quantity: qty });
            Cart.setQty(input.dataset.qty, qty);
            render();
          });
        });
        document.getElementById('checkout-btn').addEventListener('click', function () {
          track('begin_checkout', {
            value: subtotal + shipping,
            item_count: Cart.count(),
            items: lines.map(function (l) { return { product_id: l.product.id, quantity: l.qty, price: l.product.price }; })
          });
          document.getElementById('checkout-notice').hidden = false;
        });
      }

      track('view_cart', { item_count: Cart.count() });
      render();
    },

    contact: function () {
      document.getElementById('contact-form').addEventListener('submit', function (e) {
        e.preventDefault();
        track('contact_submit', { topic: e.target.topic.value });
        e.target.reset();
        toast('Message received! (Demo only, nothing was sent.)');
      });
    }
  };

  // ---------- Boot ----------
  document.getElementById('site-header').outerHTML = header();
  document.getElementById('site-footer').outerHTML = footer();
  if (getFlag('cta_color', 'orange') === 'green') {
    document.documentElement.style.setProperty('--accent', '#2f8f5b');
  }
  updateCartCount();
  var init = pages[document.body.dataset.page];
  if (init) init();
})();
