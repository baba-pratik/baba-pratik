import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// ==========================================
//                 TYPES
// ==========================================

export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  images: string[];
  description?: string;
}

export interface CartItem extends Product {
  qty: number;
}

export type OrderStatus = 'Processing' | 'Packed' | 'Shipped' | 'Delivered';

export interface Order {
  id: string;
  date: string;
  total: number;
  items: CartItem[];
  status: OrderStatus;
  customerName?: string;
  paymentMethod: string;
  address: string;
}

export type PageView = 'home' | 'track' | 'admin' | 'contact';

// ==========================================
//               CONSTANTS
// ==========================================

export const INITIAL_PRODUCTS: Product[] = [
  { 
    id: 1, 
    name: "Royal Navy Suit", 
    price: 8999, 
    category: "Men", 
    images: [
      "https://images.unsplash.com/photo-1594938298603-c8148c47e356?w=500", 
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500"
    ],
    description: "A premium Italian wool suit tailored for the modern gentleman."
  },
  { 
    id: 2, 
    name: "Gold Sherwani", 
    price: 12500, 
    category: "Wedding", 
    images: [
      "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=500", 
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=500"
    ],
    description: "Hand-embroidered gold sherwani perfect for your special day."
  },
  { 
    id: 3, 
    name: "Designer Saree", 
    price: 5500, 
    category: "Women", 
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500", 
      "https://images.unsplash.com/photo-1583391726247-12b52ce799f4?w=500"
    ],
    description: "Elegant silk saree with intricate border work."
  },
];

// ==========================================
//              COMPONENTS
// ==========================================

// --- NAVBAR ---
interface NavbarProps {
  setPage: (page: PageView) => void;
  cartCount: number;
  toggleCart: () => void;
  activePage: PageView;
}

const Navbar: React.FC<NavbarProps> = ({ setPage, cartCount, toggleCart, activePage }) => {
  const getLinkClass = (page: PageView) => 
    `cursor-pointer transition hover:text-gold ${activePage === page ? 'text-gold border-b border-gold' : 'text-gray-300'}`;

  return (
    <nav className="bg-brand/95 backdrop-blur-md text-white sticky top-0 z-40 border-b border-gold/30 shadow-xl">
      <div className="container mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div 
          className="text-3xl font-bold font-serif italic tracking-wide text-gold cursor-pointer"
          onClick={() => setPage('home')}
        >
          Vikram's <span className="text-white not-italic text-xl font-sans">Shopping Hub</span>
        </div>
        <div className="flex gap-6 text-sm uppercase tracking-widest font-bold">
          <button onClick={() => setPage('home')} className={getLinkClass('home')}>Home</button>
          <button onClick={() => setPage('track')} className={getLinkClass('track')}>Track Order</button>
          <button onClick={() => setPage('contact')} className={getLinkClass('contact')}>Contact</button>
        </div>
        <div className="flex gap-5 items-center">
          <button 
            onClick={() => setPage('admin')} 
            className={`text-xs border px-3 py-1 rounded-full transition ${activePage === 'admin' ? 'bg-gold text-brand border-gold' : 'border-gray-600 text-gray-400 hover:text-white hover:border-white'}`}
          >
            ADMIN
          </button>
          <button onClick={toggleCart} className="relative hover:text-gold transition">
            <i className="fas fa-shopping-bag fa-xl"></i>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-gold text-brand text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};

// --- PRODUCT MODAL ---
interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, onClose, onAddToCart }) => {
  const [currentImgIdx, setCurrentImgIdx] = useState(0);

  if (!product) return null;

  const nextSlide = () => setCurrentImgIdx((prev) => (prev + 1) % product.images.length);
  const prevSlide = () => setCurrentImgIdx((prev) => (prev - 1 + product.images.length) % product.images.length);

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-lg overflow-hidden flex flex-col md:flex-row shadow-2xl relative">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 z-10 text-brand bg-white/80 rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-500 hover:text-white transition shadow-lg"
        >
          <i className="fas fa-times"></i>
        </button>
        <div className="md:w-1/2 bg-gray-100 relative h-64 md:h-auto group">
          <img 
            src={product.images[currentImgIdx]} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-500"
          />
          {product.images.length > 1 && (
            <>
              <button onClick={prevSlide} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/50 w-8 h-8 rounded-full hover:bg-white transition flex items-center justify-center">
                <i className="fas fa-chevron-left"></i>
              </button>
              <button onClick={nextSlide} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/50 w-8 h-8 rounded-full hover:bg-white transition flex items-center justify-center">
                <i className="fas fa-chevron-right"></i>
              </button>
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                {product.images.map((_, idx) => (
                  <div 
                    key={idx} 
                    onClick={() => setCurrentImgIdx(idx)}
                    className={`h-2 w-2 rounded-full cursor-pointer transition-all ${idx === currentImgIdx ? 'bg-gold w-4' : 'bg-gray-400'}`}
                  ></div>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="md:w-1/2 p-8 flex flex-col bg-white overflow-y-auto">
          <span className="text-gold tracking-widest text-xs font-bold uppercase mb-2">{product.category}</span>
          <h2 className="text-3xl font-bold mb-4 font-serif text-brand">{product.name}</h2>
          <p className="text-2xl text-brand font-bold mb-6">₹{product.price.toLocaleString()}</p>
          <p className="text-gray-600 mb-8 leading-relaxed text-sm md:text-base">
            {product.description || "Experience the finest quality fabric crafted with perfection. Suitable for all occasions. This premium item is designed to offer both style and comfort."}
          </p>
          <div className="mt-auto space-y-3">
            <button 
              onClick={() => { onAddToCart(product); onClose(); }} 
              className="w-full bg-brand text-white py-4 font-bold tracking-widest hover:bg-gold hover:text-brand transition duration-300 shadow-lg"
            >
              ADD TO BAG
            </button>
            <button onClick={onClose} className="w-full border border-gray-300 py-3 text-gray-500 hover:text-black transition">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- CHECKOUT/PAYMENT MODAL ---
interface CheckoutModalProps {
  total: number;
  onClose: () => void;
  onConfirm: (details: { name: string; address: string; paymentMethod: string }) => void;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ total, onClose, onConfirm }) => {
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) {
      alert("Please fill in shipping details");
      return;
    }
    setStep('processing');
    
    // Simulate payment processing delay
    setTimeout(() => {
      onConfirm({ name, address, paymentMethod });
      setStep('success');
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-[70] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
      <div className="bg-white w-full max-w-md rounded-xl overflow-hidden shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
          <i className="fas fa-times fa-lg"></i>
        </button>

        <div className="bg-brand p-6 text-white text-center">
          <h2 className="text-2xl font-serif font-bold italic">Secure Checkout</h2>
          <p className="text-gold text-sm mt-1">Vikram's Shopping Hub</p>
        </div>

        <div className="p-6">
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-500">Shipping Details</label>
                <input required value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" className="w-full border p-3 rounded bg-gray-50 focus:border-gold outline-none" />
                <textarea required value={address} onChange={e => setAddress(e.target.value)} placeholder="Full Address" className="w-full border p-3 rounded bg-gray-50 focus:border-gold outline-none h-20"></textarea>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-gray-500">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button type="button" onClick={() => setPaymentMethod('card')} className={`p-2 border rounded text-sm flex flex-col items-center gap-1 ${paymentMethod === 'card' ? 'border-gold bg-gold/10 text-brand font-bold' : 'text-gray-500'}`}>
                    <i className="fas fa-credit-card"></i> Card
                  </button>
                  <button type="button" onClick={() => setPaymentMethod('upi')} className={`p-2 border rounded text-sm flex flex-col items-center gap-1 ${paymentMethod === 'upi' ? 'border-gold bg-gold/10 text-brand font-bold' : 'text-gray-500'}`}>
                    <i className="fas fa-mobile-alt"></i> UPI
                  </button>
                  <button type="button" onClick={() => setPaymentMethod('cod')} className={`p-2 border rounded text-sm flex flex-col items-center gap-1 ${paymentMethod === 'cod' ? 'border-gold bg-gold/10 text-brand font-bold' : 'text-gray-500'}`}>
                    <i className="fas fa-money-bill-wave"></i> COD
                  </button>
                </div>
              </div>

              {paymentMethod === 'card' && (
                <div className="space-y-2 animate-fade-in">
                  <input placeholder="Card Number (XXXX-XXXX-XXXX-XXXX)" className="w-full border p-3 rounded bg-gray-50 focus:border-gold outline-none" />
                  <div className="flex gap-2">
                    <input placeholder="MM/YY" className="w-1/2 border p-3 rounded bg-gray-50 focus:border-gold outline-none" />
                    <input placeholder="CVV" className="w-1/2 border p-3 rounded bg-gray-50 focus:border-gold outline-none" />
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="animate-fade-in">
                   <input placeholder="Enter UPI ID (e.g. name@okhdfc)" className="w-full border p-3 rounded bg-gray-50 focus:border-gold outline-none" />
                </div>
              )}

              <div className="border-t pt-4 flex justify-between items-center">
                <span className="font-bold text-gray-500">Total Amount</span>
                <span className="text-2xl font-bold text-brand">₹{total.toLocaleString()}</span>
              </div>

              <button type="submit" className="w-full bg-green-600 text-white py-4 rounded font-bold hover:bg-green-700 transition shadow-lg flex justify-center items-center gap-2">
                <i className="fas fa-lock"></i> PAY NOW
              </button>
            </form>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="w-16 h-16 border-4 border-gray-200 border-t-gold rounded-full animate-spin"></div>
              <p className="text-brand font-bold animate-pulse">Processing Payment...</p>
              <p className="text-xs text-gray-400">Please do not close this window</p>
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-4 animate-scale-in">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-4xl shadow-lg">
                <i className="fas fa-check"></i>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-brand">Payment Successful!</h3>
                <p className="text-gray-500">Your order has been placed successfully.</p>
              </div>
              <button onClick={onClose} className="bg-brand text-gold px-8 py-3 rounded font-bold hover:bg-black transition">
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


// --- ADMIN PANEL ---
interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onAddProduct: (p: Product) => void;
  onEditProduct: (p: Product) => void;
  onDeleteProduct: (id: number) => void;
  onDeleteOrder: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetData: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  products, 
  orders, 
  onAddProduct, 
  onEditProduct,
  onDeleteProduct, 
  onDeleteOrder,
  onUpdateOrderStatus,
  onResetData
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'orders'>('dashboard');

  // New Product State
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCat, setNewProdCat] = useState('');
  const [newProdImg, setNewProdImg] = useState('');

  // Editing State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') setIsAuthenticated(true);
    else alert('Invalid Password');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewProdImg(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice || !newProdImg) {
      alert("Please fill all fields and upload/enter an image.");
      return;
    }
    
    const newProduct: Product = {
      id: Date.now(),
      name: newProdName,
      price: Number(newProdPrice),
      category: newProdCat || 'Uncategorized',
      images: [newProdImg],
      description: 'New Arrival'
    };
    onAddProduct(newProduct);
    setNewProdName(''); setNewProdPrice(''); setNewProdImg('');
    alert('Product Added Successfully!');
  };

  const startEditing = (product: Product) => {
    setEditingId(product.id);
    setEditForm(product);
  };

  const saveEdit = () => {
    if (editingId && editForm.name && editForm.price) {
      onEditProduct(editForm as Product);
      setEditingId(null);
      setEditForm({});
    }
  };

  const downloadCSV = () => {
    const headers = ['Order ID,Date,Customer,Address,Payment,Items,Total,Status'];
    const rows = orders.map(o => {
      const itemsStr = o.items.map(i => `${i.qty}x ${i.name}`).join('; ').replace(/,/g, '');
      return `${o.id},${o.date},"${o.customerName || 'Guest'}","${o.address || ''}",${o.paymentMethod},"${itemsStr}",${o.total},${o.status}`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "vikram_orders_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (confirm("WARNING: This will delete ALL products and orders. Are you sure?")) {
      onResetData();
      alert("System Reset Successfully.");
    }
  };

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <form onSubmit={handleLogin} className="bg-white p-8 rounded-xl shadow-xl border border-gold/20 w-full max-w-md">
          <h2 className="text-2xl font-serif font-bold text-brand mb-6 text-center">Admin Access</h2>
          <input 
            type="password" 
            placeholder="Enter Password" 
            className="w-full p-3 border rounded mb-4 outline-none focus:border-gold"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="w-full bg-brand text-gold py-3 rounded font-bold hover:bg-gray-800 transition">
            LOGIN
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <h2 className="text-3xl font-serif font-bold text-brand">Admin Dashboard</h2>
        <div className="flex gap-4">
          <button onClick={() => setIsAuthenticated(false)} className="text-red-500 text-sm underline hover:text-red-700">Logout</button>
        </div>
      </div>

      <div className="flex gap-4 mb-8 border-b border-gray-200 pb-1 overflow-x-auto">
        {(['dashboard', 'orders', 'products'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2 uppercase tracking-wider text-sm font-bold transition ${activeTab === tab ? 'text-brand border-b-2 border-brand' : 'text-gray-400 hover:text-gold'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-8 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-gold">
              <h3 className="text-gray-500 text-sm uppercase tracking-widest font-bold">Total Revenue</h3>
              <p className="text-3xl font-bold text-brand mt-2">₹{totalRevenue.toLocaleString()}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <h3 className="text-gray-500 text-sm uppercase tracking-widest font-bold">Total Orders</h3>
              <p className="text-3xl font-bold text-brand mt-2">{orders.length}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
              <h3 className="text-gray-500 text-sm uppercase tracking-widest font-bold">Products Listed</h3>
              <p className="text-3xl font-bold text-brand mt-2">{products.length}</p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
            <h4 className="text-red-700 font-bold mb-2">Danger Zone</h4>
            <p className="text-sm text-red-600 mb-4">Resetting the system will delete all transaction history and added products. Use with caution.</p>
            <button onClick={handleReset} className="bg-red-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-red-700">
              <i className="fas fa-trash-alt mr-2"></i> Factory Reset System
            </button>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow-lg overflow-hidden animate-fade-in">
          <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
             <h3 className="font-bold text-brand">Recent Orders</h3>
             <button 
               onClick={downloadCSV}
               className="bg-green-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-green-700 transition flex items-center gap-2"
             >
               <i className="fas fa-download"></i> Download CSV
             </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-600 text-sm uppercase">
                  <th className="p-4 border-b">Order ID</th>
                  <th className="p-4 border-b">Customer</th>
                  <th className="p-4 border-b">Items</th>
                  <th className="p-4 border-b">Total</th>
                  <th className="p-4 border-b">Status</th>
                  <th className="p-4 border-b">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {orders.length === 0 ? (
                  <tr><td colSpan={6} className="p-8 text-center text-gray-500">No orders found.</td></tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50 border-b last:border-0">
                      <td className="p-4 font-mono font-bold text-brand">{order.id}</td>
                      <td className="p-4">
                        <div className="font-bold">{order.customerName || 'Guest'}</div>
                        <div className="text-xs text-gray-500 truncate max-w-[150px]">{order.address}</div>
                        <div className="text-xs text-gray-400 mt-1 uppercase">{order.paymentMethod}</div>
                      </td>
                      <td className="p-4 text-gray-500">
                        {order.items.map(i => `${i.qty}x ${i.name}`).join(', ')}
                      </td>
                      <td className="p-4 font-bold">₹{order.total.toLocaleString()}</td>
                      <td className="p-4">
                        <select 
                          value={order.status} 
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                          className={`border p-1 rounded text-xs cursor-pointer outline-none font-bold
                            ${order.status === 'Delivered' ? 'text-green-700 bg-green-100 border-green-200' : 
                              order.status === 'Processing' ? 'text-yellow-700 bg-yellow-100 border-yellow-200' : 'text-blue-700 bg-blue-100 border-blue-200'}`}
                        >
                          <option value="Processing">Processing</option>
                          <option value="Packed">Packed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                      <td className="p-4">
                         <button 
                           onClick={() => onDeleteOrder(order.id)} 
                           className="text-red-500 hover:bg-red-100 p-2 rounded transition"
                           title="Delete Order"
                         >
                           <i className="fas fa-trash"></i>
                         </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="animate-fade-in space-y-8">
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h4 className="font-bold text-lg mb-4 text-brand">Add New Product</h4>
            <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input required value={newProdName} onChange={e=>setNewProdName(e.target.value)} placeholder="Product Name" className="border p-3 rounded" />
              <input required value={newProdPrice} onChange={e=>setNewProdPrice(e.target.value)} type="number" placeholder="Price (₹)" className="border p-3 rounded" />
              <input required value={newProdCat} onChange={e=>setNewProdCat(e.target.value)} placeholder="Category (e.g. Men, Women)" className="border p-3 rounded" />
              
              <div className="md:col-span-1">
                <div className="flex gap-2 items-center">
                    <input 
                      type="text" 
                      value={newProdImg} 
                      onChange={(e) => setNewProdImg(e.target.value)} 
                      placeholder="Image URL" 
                      className="border p-3 rounded flex-1" 
                    />
                    <div className="relative overflow-hidden group">
                      <button type="button" className="bg-gold text-brand px-4 py-3 rounded font-bold hover:bg-white border border-gold transition">
                        <i className="fas fa-upload"></i>
                      </button>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        title="Upload Image File"
                      />
                    </div>
                </div>
                {newProdImg && (
                  <div className="mt-2 text-xs text-green-600 font-bold flex items-center gap-2">
                    <i className="fas fa-check-circle"></i> Image Loaded
                    <img src={newProdImg} className="h-8 w-8 rounded object-cover border" alt="preview" />
                  </div>
                )}
              </div>

              <button className="md:col-span-2 bg-brand text-white py-3 rounded hover:bg-gold hover:text-brand font-bold transition">ADD PRODUCT</button>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map(p => (
              <div key={p.id} className="bg-white p-4 rounded shadow flex flex-col gap-4">
                {editingId === p.id ? (
                  <div className="flex flex-col gap-2">
                    <input 
                      value={editForm.name} 
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      className="border p-2 rounded text-sm"
                      placeholder="Name"
                    />
                    <input 
                      type="number"
                      value={editForm.price} 
                      onChange={(e) => setEditForm({...editForm, price: Number(e.target.value)})}
                      className="border p-2 rounded text-sm"
                      placeholder="Price"
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={saveEdit} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Save</button>
                      <button onClick={() => setEditingId(null)} className="bg-gray-300 px-3 py-1 rounded text-sm hover:bg-gray-400">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-4 items-center">
                      <img src={p.images[0]} className="w-16 h-16 object-cover rounded" alt={p.name}/>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm">{p.name}</h4>
                        <p className="text-gray-500 text-xs">₹{p.price.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end border-t pt-3">
                      <button onClick={() => startEditing(p)} className="text-blue-500 hover:bg-blue-50 px-3 py-1 rounded transition text-sm">
                        <i className="fas fa-edit"></i> Edit
                      </button>
                      <button onClick={() => onDeleteProduct(p.id)} className="text-red-500 hover:bg-red-50 px-3 py-1 rounded transition text-sm">
                        <i className="fas fa-trash"></i> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
//               MAIN APP
// ==========================================

const App = () => {
  // --- STATE ---
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // UI State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [trackId, setTrackId] = useState('');
  const [trackResult, setTrackResult] = useState<Order | null>(null);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', message: '' });

  // --- PERSISTENCE ---
  useEffect(() => {
    // Load from LocalStorage
    const savedProds = localStorage.getItem('vikram_products');
    const savedOrders = localStorage.getItem('vikram_orders');
    const savedCart = localStorage.getItem('vikram_cart');

    if (savedProds) setProducts(JSON.parse(savedProds));
    else setProducts(INITIAL_PRODUCTS);

    if (savedOrders) setOrders(JSON.parse(savedOrders));
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    // Save on change
    if (products.length > 0) localStorage.setItem('vikram_products', JSON.stringify(products));
    localStorage.setItem('vikram_orders', JSON.stringify(orders));
    localStorage.setItem('vikram_cart', JSON.stringify(cart));
  }, [products, orders, cart]);

  // --- ACTIONS ---

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(p => p.id !== id));
  };

  const openCheckout = () => {
    if (cart.length === 0) return alert('Bag is empty!');
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handlePlaceOrder = (details: { name: string; address: string; paymentMethod: string }) => {
    const orderId = `#ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString(),
      total,
      items: [...cart],
      status: 'Processing',
      customerName: details.name,
      address: details.address,
      paymentMethod: details.paymentMethod
    };

    setOrders(prev => [newOrder, ...prev]);
    setCart([]);
    // CheckoutModal will handle closing itself via success step delay, but we ensure state consistency here if needed
    // But modal handles its own "Success" view, so we just clear data.
  };

  const handleTrackOrder = () => {
    const order = orders.find(o => o.id === trackId);
    if (order) setTrackResult(order);
    else {
      setTrackResult(null);
      alert('Order ID not found.');
    }
  };

  const printInvoice = (order: Order) => {
    const invoiceWindow = window.open('', '_blank');
    if (invoiceWindow) {
      invoiceWindow.document.write(`
        <html>
          <head>
            <title>Invoice ${order.id}</title>
            <style>
              body { font-family: 'Helvetica', sans-serif; padding: 40px; }
              .header { text-align: center; margin-bottom: 40px; }
              .header h1 { margin: 0; color: #0F172A; }
              .meta { display: flex; justify-content: space-between; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              th { background-color: #f4f4f4; }
              .total { text-align: right; margin-top: 20px; font-size: 1.2em; font-weight: bold; }
              .footer { margin-top: 50px; text-align: center; font-size: 0.8em; color: #777; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Vikram's Shopping Hub</h1>
              <p>Invoice / Receipt</p>
            </div>
            <div class="meta">
              <div>
                <strong>Billed To:</strong><br>
                ${order.customerName}<br>
                ${order.address}
              </div>
              <div style="text-align: right;">
                <strong>Order ID:</strong> ${order.id}<br>
                <strong>Date:</strong> ${order.date}<br>
                <strong>Payment:</strong> ${order.paymentMethod.toUpperCase()}
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${order.items.map(item => `
                  <tr>
                    <td>${item.name}</td>
                    <td>${item.qty}</td>
                    <td>₹${item.price}</td>
                    <td>₹${item.price * item.qty}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="total">
              Grand Total: ₹${order.total.toLocaleString()}
            </div>
            <div class="footer">
              Thank you for shopping with us!<br>
              This is a computer generated invoice.
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      invoiceWindow.document.close();
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Thank you ${contactForm.name}! We have received your message.`);
    setContactForm({ name: '', message: '' });
  };

  // --- ADMIN ACTIONS ---
  const addProduct = (p: Product) => setProducts(prev => [...prev, p]);
  const deleteProduct = (id: number) => setProducts(prev => prev.filter(p => p.id !== id));
  const editProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };
  const updateOrderStatus = (id: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };
  
  // New Admin Features
  const deleteOrder = (id: string) => {
    if (confirm('Are you sure you want to delete this order?')) {
      setOrders(prev => prev.filter(o => o.id !== id));
    }
  };
  
  const resetSystem = () => {
    localStorage.clear();
    setProducts(INITIAL_PRODUCTS);
    setOrders([]);
    setCart([]);
    window.location.reload();
  };

  // --- HELPERS ---
  const getFilteredProducts = () => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  };

  const getUniqueCategories = () => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ['All', ...cats];
  };

  // --- RENDER HELPERS ---
  const renderHome = () => (
    <>
      {/* Hero */}
      <header className="relative h-[60vh] bg-brand overflow-hidden flex items-center justify-center text-center">
        <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071')] bg-cover bg-center"></div>
        <div className="relative z-10 p-6 animate-fade-in">
          <p className="text-gold tracking-[0.3em] uppercase text-sm mb-4 font-bold">New Collection 2024</p>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white font-serif">Redefining Luxury</h1>
          <button 
            onClick={() => document.getElementById('products')?.scrollIntoView({behavior:'smooth'})}
            className="bg-gold text-brand px-10 py-4 font-bold hover:bg-white hover:text-brand transition uppercase tracking-wider"
          >
            Explore Collection
          </button>
        </div>
      </header>

      {/* Search & Filter Bar */}
      <div id="products" className="container mx-auto px-6 pt-16 pb-8">
        <h3 className="text-4xl text-center mb-8 font-bold text-brand font-serif">Featured Products</h3>
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-white p-4 rounded shadow-sm border border-gray-100">
           {/* Categories */}
           <div className="flex flex-wrap gap-2">
             {getUniqueCategories().map(cat => (
               <button 
                 key={cat}
                 onClick={() => setSelectedCategory(cat)}
                 className={`px-4 py-2 rounded-full text-sm font-bold transition ${selectedCategory === cat ? 'bg-brand text-gold' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
               >
                 {cat}
               </button>
             ))}
           </div>
           
           {/* Search */}
           <div className="relative w-full md:w-64">
             <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
             <input 
               type="text" 
               placeholder="Search products..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-10 pr-4 py-2 border rounded-full focus:outline-none focus:border-brand"
             />
           </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {getFilteredProducts().length === 0 ? (
             <div className="col-span-full text-center py-10 text-gray-500">
               No products found for your search.
             </div>
          ) : (
            getFilteredProducts().map(p => (
              <div key={p.id} onClick={() => setSelectedProduct(p)} className="group cursor-pointer bg-white pb-4 shadow-sm hover:shadow-xl transition duration-500 rounded-lg overflow-hidden">
                <div className="relative h-96 overflow-hidden mb-4">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-700" />
                  <span className="absolute top-4 left-4 bg-white text-brand text-xs font-bold px-3 py-1 uppercase tracking-widest shadow">{p.category}</span>
                </div>
                <div className="text-center px-4">
                  <h3 className="text-lg font-bold font-serif mb-1 group-hover:text-gold transition">{p.name}</h3>
                  <p className="text-gray-500 font-bold">₹{p.price.toLocaleString()}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );

  const renderTrack = () => (
    <div className="container mx-auto px-6 py-16 max-w-2xl min-h-[70vh] flex flex-col items-center">
      <h2 className="text-4xl font-bold mb-8 text-center font-serif text-brand">Track Your Order</h2>
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 w-full">
        <div className="flex gap-2 mb-8">
          <input 
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
            placeholder="#ORD-12345" 
            className="flex-1 border p-3 rounded outline-none focus:border-gold font-mono"
          />
          <button onClick={handleTrackOrder} className="bg-brand text-white px-6 py-3 rounded hover:bg-gold hover:text-brand font-bold transition">
            TRACK
          </button>
        </div>

        {trackResult && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
              <div>
                <h4 className="font-bold text-xl text-brand">Status: <span className="text-gold">{trackResult.status}</span></h4>
                <span className="text-sm text-gray-500">{trackResult.date}</span>
              </div>
              <button 
                onClick={() => printInvoice(trackResult)}
                className="text-brand hover:text-gold border border-brand hover:border-gold px-3 py-1 rounded text-sm transition"
              >
                <i className="fas fa-print mr-1"></i> Invoice
              </button>
            </div>
            
            {/* Simple Progress Bar */}
            <div className="relative h-2 bg-gray-200 rounded-full mb-8">
              <div 
                className="absolute h-full bg-gold rounded-full transition-all duration-1000" 
                style={{ 
                  width: trackResult.status === 'Processing' ? '25%' : 
                         trackResult.status === 'Packed' ? '50%' : 
                         trackResult.status === 'Shipped' ? '75%' : '100%' 
                }}
              ></div>
            </div>

            <h5 className="font-bold mb-2">Order Details</h5>
            <div className="bg-gray-50 p-4 rounded text-sm space-y-2">
              <div className="mb-2 pb-2 border-b text-gray-500 text-xs">
                 <p className="font-bold">Shipping To:</p>
                 <p>{trackResult.customerName}</p>
                 <p>{trackResult.address}</p>
                 <p className="mt-1">Payment: <span className="uppercase">{trackResult.paymentMethod}</span></p>
              </div>
              {trackResult.items.map((i, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>{i.qty}x {i.name}</span>
                  <span>₹{i.price * i.qty}</span>
                </div>
              ))}
              <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{trackResult.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen text-brand">
      <Navbar 
        setPage={setCurrentPage} 
        cartCount={cart.reduce((a,b)=>a+b.qty,0)} 
        toggleCart={() => setIsCartOpen(true)} 
        activePage={currentPage}
      />

      <main className="flex-1">
        {currentPage === 'home' && renderHome()}
        {currentPage === 'track' && renderTrack()}
        {currentPage === 'admin' && (
          <AdminPanel 
            products={products} 
            orders={orders} 
            onAddProduct={addProduct}
            onEditProduct={editProduct}
            onDeleteProduct={deleteProduct}
            onUpdateOrderStatus={updateOrderStatus}
            onDeleteOrder={deleteOrder}
            onResetData={resetSystem}
          />
        )}
        {currentPage === 'contact' && (
          <div className="container mx-auto px-6 py-20 max-w-lg">
            <h2 className="text-4xl font-serif font-bold mb-6 text-center">Contact Us</h2>
            <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
              <p className="text-center text-gray-500 mb-6">Have questions? We are here to help 24/7.</p>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <input required value={contactForm.name} onChange={e => setContactForm({...contactForm, name: e.target.value})} placeholder="Your Name" className="w-full border p-3 rounded" />
                <textarea required value={contactForm.message} onChange={e => setContactForm({...contactForm, message: e.target.value})} placeholder="Your Message" className="w-full border p-3 rounded h-32"></textarea>
                <button className="w-full bg-brand text-gold py-3 rounded font-bold hover:bg-black transition">SEND MESSAGE</button>
              </form>
              <p className="mt-6 text-center text-xs text-gray-400">Email: help@vikramhub.com</p>
            </div>
          </div>
        )}
      </main>

      {/* Cart Sidebar */}
      {isCartOpen && (
        <>
          <div onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black/50 z-[50]"></div>
          <div className="fixed inset-y-0 right-0 w-full md:w-[400px] bg-white shadow-2xl z-[55] flex flex-col animate-slide-in-right">
            <div className="bg-brand text-white p-6 flex justify-between items-center">
              <h2 className="text-xl font-bold font-serif italic">Your Bag</h2>
              <button onClick={() => setIsCartOpen(false)} className="text-2xl hover:text-gold">&times;</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? <p className="text-center text-gray-500">Your bag is empty.</p> : 
                cart.map(item => (
                  <div key={item.id} className="flex gap-4 border-b border-gray-100 pb-4">
                    <img src={item.images[0]} className="w-16 h-20 object-cover rounded" alt={item.name} />
                    <div className="flex-1">
                      <div className="font-bold text-brand font-serif">{item.name}</div>
                      <div className="text-sm text-gray-500 mb-2">₹{item.price} x {item.qty}</div>
                      <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-500 underline hover:text-red-700">REMOVE</button>
                    </div>
                  </div>
                ))
              }
            </div>

            <div className="p-6 border-t bg-gray-50">
              <div className="flex justify-between text-xl font-bold mb-4">
                <span>Total</span> 
                <span>₹{cart.reduce((a,b)=>a+(b.price*b.qty),0).toLocaleString()}</span>
              </div>
              <button onClick={openCheckout} className="w-full bg-gold text-brand py-4 font-bold tracking-wider hover:bg-yellow-500 transition">
                CHECKOUT SECURELY
              </button>
            </div>
          </div>
        </>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal 
          total={cart.reduce((a,b)=>a+(b.price*b.qty),0)}
          onClose={() => setIsCheckoutOpen(false)}
          onConfirm={handlePlaceOrder}
        />
      )}

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal 
          product={selectedProduct} 
          onClose={() => setSelectedProduct(null)} 
          onAddToCart={addToCart} 
        />
      )}

      {/* Footer */}
      <footer className="bg-brand text-white py-8 text-center border-t border-gold/20">
        <p className="text-gold font-serif italic mb-2">Vikram's Shopping Hub</p>
        <p className="text-gray-500 text-sm">© 2024 All Rights Reserved.</p>
      </footer>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);