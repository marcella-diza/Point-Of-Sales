const translations = {
  EN: {
    general: {
      of: "of"
    },
    language: "Language",
    theme: "Theme",
    logout: "Logout",
    dashboard: {
      v1_enterprise: "v1.0 Enterprise",
      dashboard: "Dashboard",
      overview: "OVERVIEW",
      total_revenue: "TOTAL REVENUE",
      average: "Average",
      total_transactions: "TOTAL TRANSACTIONS",
      transactions_this_month: "Transactions this month",
      total_products: "TOTAL PRODUCTS",
      active_in_inventory: "Active in inventory",
      low_stock: "LOW STOCK",
      items_running_low: "Items running low / sold out",
      need_action: "Need Action",
      annual_sales_trend: "Annual Sales Trend",
      revenue_distribution: "Revenue distribution for",
      revenue: "REVENUE",
      months: {
        january: "January",
        february: "February",
        march: "March",
        april: "April",
        may: "May",
        june: "June",
        july: "July",
        august: "August",
        september: "September",
        october: "October",
        november: "November",
        december: "December"
      },
      months_short: {
        jan: "JAN",
        feb: "FEB",
        mar: "MAR",
        apr: "APR",
        may: "MAY",
        jun: "JUN",
        jul: "JUL",
        aug: "AUG",
        sep: "SEP",
        oct: "OCT",
        nov: "NOV",
        dec: "DEC"
      }
    },
    transaction: {
      transaction: "Transaction",
      new_order: "NEW ORDER",
      search_products: "Search products",
      categories: {
        all: "All",
        foods: "Foods",
        drinks: "Drinks",
        snacks: "Snacks",
        desserts: "Desserts",
        stock: "Stock"
      },
      subtotal: "Subtotal",
      tax: "Tax",
      proceed_to_payment: "Proceed to Payment",
      payment_order: "Payment Order",
      order_summary: "ORDER SUMMARY",
      payment_details: "PAYMENT DETAILS",
      payment_method: "Payment Method",
      methods: {
        cash: "Cash",
        qris: "QRIS"
      },
      amount_paid: "Amount Paid",
      change: "Change",
      customer_name: "Customer Name",
      input_customer_name: "Input Customer Name",
      close: "Close",
      confirm_payment: "Confirm Payment",
      scan_qris: "Scan QRIS to complete payment",
      print_receipt: "Print Receipt",
      done: "Done",
      no_items: "No items in cart",
      click_to_add: "Click a product to add it"
    },
    report: {
      report: "Report",
      sales_report: "Sales Report",
      export: "Export",
      transactions: "Transactions",
      total_revenue: "TOTAL REVENUE",
      average: "Average",
      products_sold: "PRODUCTS SOLD",
      items: "Items",
      average_per_order: "Average Per Order",
      top_payment_method: "TOP PAYMENT METHOD",
      methods: {
        cash: "CASH",
        qris: "QRIS"
      },
      search_placeholder: "Search by customer or order code",
      table: {
        order_code: "ORDER CODE",
        customer_name: "CUSTOMER NAME",
        total_price: "TOTAL PRICE",
        payment_method: "PAYMENT METHOD",
        created_by: "CREATED BY",
        date_time: "DATE & TIME",
        action: "ACTION"
      },
      showing: "Showing"
    },
    inventory: {
      inventory: "Inventory",
      inventory_stock_list: "Inventory & Stock List",
      stock_control: "STOCK CONTROL",
      search_placeholder: "Search by product name",
      categories: {
        all: "All Categories",
        foods: "Foods",
        drinks: "Drinks",
        snacks: "Snacks",
        desserts: "Desserts",
        stock: "Stock"
      },
      add_new_product: "Add New Product",
      product_image: "Product Image",
      click_to_upload: "Click to upload image",
      product_name_label: "Product Name",
      category_label: "Category",
      stock_label: "Stock",
      price_label: "Price (Rp)",
      edit_product: "Edit Product",
      table: {
        product_name: "PRODUCT NAME",
        category: "CATEGORY",
        current_stock: "CURRENT STOCK",
        price: "PRICE",
        last_updated: "LAST UPDATED",
        actions: "ACTIONS"
      },
      portion: "portion",
      low_stock: "LOW STOCK",
      out_of_stock: "OUT OF STOCK",
      unlimited: "Unlimited",
    },
    user_mgmt: {
      user_management: "User Management",
      user_control: "USER CONTROL",
      search_placeholder: "Search by name or email",
      roles: {
        all: "All Roles",
        admin: "Admin",
        cashier: "Cashier"
      },
      add_new_user: "Add New User",
      edit_user: "Edit User",
      username_label: "Username",
      email_label: "Email Address",
      role_label: "Role",
      table: {
        username: "USERNAME",
        email: "EMAIL",
        role: "ROLE",
        created_at: "CREATED AT",
        actions: "ACTIONS"
      }
    },
    auth: {
      login: {
        title: "POS Professional & Inventory Management",
        welcome: "Welcome Back",
        subtitle: "Please enter your credentials to continue.",
        username: "Username",
        username_placeholder: "username",
        password: "Password",
        forgot_password: "Forgot Password?",
        sign_in: "Sign In"
      },
      forgot: {
        title: "Forgot Password?",
        subtitle: "Enter your email and we'll send you a 6-digit OTP to reset your password.",
        email_label: "Email Address",
        send_otp: "Send OTP",
        back_to_login: "Back to Sign In"
      },
      verify: {
        title: "Verify OTP",
        subtitle_pre: "Enter the 6-digit code we sent to",
        verify_code: "Verify Code",
        resend_prompt: "Didn't receive code?",
        resend_action: "Resend",
        back_to_login: "Back to Sign In"
      },
      reset: {
        title: "Reset Password",
        subtitle: "Please enter your new password below.",
        new_password: "New Password",
        new_password_placeholder: "Enter new password",
        confirm_password: "Confirm Password",
        confirm_password_placeholder: "Confirm new password",
        update_password: "Update Password",
        back_to_login: "Back to Halaman Masuk",
        success_title: "Password Reset!",
        success_subtitle: "Your password has been successfully reset. You can now log in with your new password.",
        continue_to_login: "Continue to Login"
      }
    },
    alerts: {
      success: "Success!",
      error: "Oops...",
      warning: "Warning!",
      confirm: "Are you sure?",
      ok: "OK",
      cancel: "Cancel",
      delete: "Delete",
      save: "Save",
      validation: {
        username_required: "Username is required",
        email_required: "Email address is required",
        product_name_required: "Product name is required",
        category_required: "Category is required",
        price_required: "Price must be greater than 0",
        stock_required: "Stock is required",
        image_required: "Product image is required"
      },
      duplicate: {
        username: "Username already exists",
        email: "Email address already exists",
        product_name: "Product name already exists"
      }
    }
  },
  ID: {
    general: {
      of: "dari"
    },
    language: "Bahasa",
    theme: "Tema",
    logout: "Keluar",
    dashboard: {
      v1_enterprise: "v1.0 Perusahaan",
      dashboard: "Dasbor",
      overview: "TINJAUAN UMUM",
      total_revenue: "PENDAPATAN TOTAL",
      average: "Rata-rata",
      total_transactions: "JUMLAH TRANSAKSI",
      transactions_this_month: "Transaksi bulan ini",
      total_products: "TOTAL PRODUK",
      active_in_inventory: "Aktif dalam inventaris",
      low_stock: "STOK TERBATAS",
      items_running_low: "Barang menipis / terjual habis",
      need_action: "Perlu Tindakan",
      annual_sales_trend: "Tren Penjualan Tahunan",
      revenue_distribution: "Pembagian pendapatan untuk tahun",
      revenue: "PENDAPATAN",
      months: {
        january: "Januari",
        february: "Februari",
        march: "Maret",
        april: "April",
        may: "Mei",
        june: "Juni",
        july: "Juli",
        august: "Agustus",
        september: "September",
        october: "Oktober",
        november: "November",
        december: "Desember"
      },
      months_short: {
        jan: "JAN",
        feb: "FEB",
        mar: "MAR",
        apr: "APR",
        may: "MEI",
        jun: "JUN",
        jul: "JUL",
        aug: "AGU",
        sep: "SEP",
        oct: "OKT",
        nov: "NOV",
        dec: "DES"
      }
    },
    transaction: {
      transaction: "Transaksi",
      new_order: "PESANAN BARU",
      search_products: "Cari produk",
      categories: {
        all: "Semua",
        foods: "Makanan",
        drinks: "Minuman",
        snacks: "Camilan",
        desserts: "Hidangan Penutup",
        stock: "Stok"
      },
      subtotal: "Subtotal",
      tax: "Pajak",
      proceed_to_payment: "Lanjutkan ke Pembayaran",
      payment_order: "Pesanan Pembayaran",
      order_summary: "RINGKASAN PESANAN",
      payment_details: "RINCIAN PEMBAYARAN",
      payment_method: "Metode Pembayaran",
      methods: {
        cash: "Tunai",
        qris: "QRIS"
      },
      amount_paid: "Jumlah yang Dibayarkan",
      change: "Kembalian",
      customer_name: "Nama Pelanggan",
      input_customer_name: "Masukkan Nama Pelanggan",
      close: "Tutup",
      confirm_payment: "Konfirmasi Pembayaran",
      scan_qris: "Pindai QRIS untuk menyelesaikan pembayaran",
      print_receipt: "Cetak Struk",
      done: "Selesai",
      no_items: "Tidak ada barang di keranjang",
      click_to_add: "Klik produk untuk menambahkannya"
    },
    report: {
      report: "Laporan",
      sales_report: "Laporan Penjualan",
      export: "Ekspor",
      transactions: "Transaksi",
      total_revenue: "PENDAPATAN TOTAL",
      average: "Rata-rata",
      products_sold: "PRODUK YANG TERJUAL",
      items: "Barang",
      average_per_order: "Rata-rata Per Pesanan",
      top_payment_method: "METODE PEMBAYARAN TERBANYAK",
      methods: {
        cash: "TUNAI",
        qris: "QRIS"
      },
      search_placeholder: "Cari berdasarkan pelanggan atau kode pesanan",
      table: {
        order_code: "KODE PESANAN",
        customer_name: "NAMA PELANGGAN",
        total_price: "HARGA TOTAL",
        payment_method: "METODE PEMBAYARAN",
        created_by: "DIBUAT OLEH",
        date_time: "TANGGAL & WAKTU",
        action: "TINDAKAN"
      },
      showing: "Menampilkan"
    },
    inventory: {
      inventory: "Inventaris",
      inventory_stock_list: "Inventaris & Daftar Stok",
      stock_control: "KONTROL STOK",
      search_placeholder: "Cari berdasarkan nama produk",
      categories: {
        all: "Semua Kategori",
        foods: "Makanan",
        drinks: "Minuman",
        snacks: "Camilan",
        desserts: "Hidangan Penutup",
        stock: "Stok"
      },
      add_new_product: "Tambahkan Produk Baru",
      product_image: "Gambar Produk",
      click_to_upload: "Klik untuk mengunggah gambar",
      product_name_label: "Nama Produk",
      category_label: "Kategori",
      stock_label: "Stok",
      price_label: "Harga (Rp)",
      edit_product: "Edit Produk",
      table: {
        product_name: "NAMA PRODUK",
        category: "KATEGORI",
        current_stock: "STOK SAAT INI",
        price: "HARGA",
        last_updated: "TERAKHIR DIPERBARUI",
        actions: "TINDAKAN"
      },
      portion: "porsi",
      low_stock: "STOK TERBATAS",
      out_of_stock: "STOK HABIS",
      unlimited: "Tidak Terbatas",
    },
    user_mgmt: {
      user_management: "Manajemen Pengguna",
      user_control: "KONTROL PENGGUNA",
      search_placeholder: "Cari berdasarkan nama atau email",
      roles: {
        all: "Semua Peran",
        admin: "Admin",
        cashier: "Kasir"
      },
      add_new_user: "Tambahkan Pengguna Baru",
      edit_user: "Edit Pengguna",
      username_label: "Nama Pengguna",
      email_label: "Alamat Email",
      role_label: "Peran",
      table: {
        username: "NAMA PENGGUNA",
        email: "EMAIL",
        role: "PERAN",
        created_at: "DIBUAT PADA",
        actions: "TINDAKAN"
      }
    },
    auth: {
      login: {
        title: "POS Profesional & Manajemen Inventaris",
        welcome: "Selamat Datang Kembali",
        subtitle: "Silakan masukkan kredensial Anda untuk melanjutkan.",
        username: "Nama Pengguna",
        username_placeholder: "nama pengguna",
        password: "Kata Sandi",
        forgot_password: "Lupa Kata Sandi?",
        sign_in: "Masuk"
      },
      forgot: {
        title: "Lupa Kata Sandi?",
        subtitle: "Masukkan email Anda dan kami akan mengirimkan OTP 6 digit untuk mengatur ulang kata candi Anda.",
        email_label: "Alamat Email",
        send_otp: "Kirim OTP",
        back_to_login: "Kembali ke Halaman Masuk"
      },
      verify: {
        title: "Verifikasi OTP",
        subtitle_pre: "Masukkan kode 6 digit yang kami kirimkan ke",
        verify_code: "Verifikasi Kode",
        resend_prompt: "Tidak menerima kode?",
        resend_action: "Kirim ulang",
        back_to_login: "Kembali ke Masuk"
      },
      reset: {
        title: "Atur Ulang Kata Sandi",
        subtitle: "Silakan masukkan kata sandi baru Anda di bawah ini.",
        new_password: "Kata Sandi Baru",
        new_password_placeholder: "Masukkan kata sandi baru",
        confirm_password: "Konfirmasi Kata Sandi",
        confirm_password_placeholder: "Konfirmasikan kata sandi baru",
        update_password: "Perbarui Kata Sandi",
        back_to_login: "Kembali ke Halaman Masuk",
        success_title: "Reset Kata Sandi!",
        success_subtitle: "Kata sandi Anda telah berhasil direset. Anda sekarang dapat masuk dengan kata sandi baru Anda.",
        continue_to_login: "Lanjutkan ke Login"
      }
    },
    alerts: {
      success: "Berhasil!",
      error: "Oops...",
      warning: "Peringatan!",
      confirm: "Apakah Anda yakin?",
      ok: "OK",
      cancel: "Batal",
      delete: "Hapus",
      save: "Simpan",
      validation: {
        username_required: "Nama pengguna wajib diisi",
        email_required: "Alamat email wajib diisi",
        product_name_required: "Nama produk wajib diisi",
        category_required: "Kategori wajib diisi",
        price_required: "Harga harus lebih besar dari 0",
        stock_required: "Stok wajib diisi",
        image_required: "Gambar produk wajib diunggah"
      },
      duplicate: {
        username: "Nama pengguna sudah ada",
        email: "Alamat email sudah ada",
        product_name: "Nama produk sudah ada"
      }
    }
  }
};

export const getLanguage = () => {
  return localStorage.getItem('app_lang') || 'EN';
};

export const setLanguage = (lang) => {
  localStorage.setItem('app_lang', lang);
  window.dispatchEvent(new Event('languageChange'));
};

const t = (section, key, subKey = null) => {
  const lang = getLanguage();
  if (!translations[lang][section]) return key;
  if (subKey) {
    return translations[lang][section][key]?.[subKey] || key;
  }
  return translations[lang][section][key] || key;
};

export default translations;
