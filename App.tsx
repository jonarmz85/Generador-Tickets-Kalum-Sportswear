
import React, { useState, useMemo } from 'react';
import { Product, TicketData, ClientInfo, BusinessInfo, PaymentType } from './types';
import { getNextFolio, saveLastFolio, getCurrentDate, formatCurrency } from './utils';
import { TicketPreview } from './components/TicketPreview';

const App: React.FC = () => {
  // Hardcoded Business Info
  const business: BusinessInfo = { 
    name: 'KALUM SPORTSWEAR', 
    logo: null 
  };

  const [client, setClient] = useState<ClientInfo>({ name: '', email: '', whatsapp: '' });
  const [products, setProducts] = useState<Product[]>([
    { id: '1', name: '', quantity: 1, price: 0 }
  ]);
  const [paymentType, setPaymentType] = useState<PaymentType>('TOTAL');
  const [anticipo, setAnticipo] = useState<number>(0);
  
  const [folio, setFolio] = useState<string>(() => getNextFolio());
  const [date, setDate] = useState<string>(getCurrentDate());
  const [isPreviewOpen, setIsPreviewOpen] = useState<boolean>(false);

  const taxRate = 0.16;

  const totals = useMemo(() => {
    const subtotal = products.reduce((acc, p) => acc + (p.price * p.quantity), 0);
    const tax = subtotal * taxRate;
    const totalGeneral = subtotal + tax;
    const saldoPendiente = totalGeneral - anticipo;
    return { subtotal, tax, totalGeneral, saldoPendiente };
  }, [products, anticipo]);

  const addProduct = () => {
    setProducts([...products, { id: Date.now().toString(), name: '', quantity: 1, price: 0 }]);
  };

  const removeProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const updateProduct = (id: string, field: keyof Product, value: any) => {
    let finalValue = value;
    if (field === 'name' && typeof value === 'string') {
      finalValue = value.toUpperCase();
    }
    setProducts(products.map(p => p.id === id ? { ...p, [field]: finalValue } : p));
  };

  const handleClientChange = (field: keyof ClientInfo, value: string) => {
    let finalValue = value;
    if (field === 'email') {
      finalValue = value.toLowerCase();
    } else {
      finalValue = value.toUpperCase();
    }
    setClient({ ...client, [field]: finalValue });
  };

  const handlePrint = () => {
    saveLastFolio(folio);
    window.print();
  };

  const shareWhatsApp = () => {
    saveLastFolio(folio);
    const typeLabel = paymentType === 'ANTICIPO' ? 'ANTICIPO' : 'PAGO TOTAL';
    const totalMsg = paymentType === 'ANTICIPO' 
      ? `Total: ${formatCurrency(totals.totalGeneral)}\nAnticipo: ${formatCurrency(anticipo)}\n*Saldo Pendiente: ${formatCurrency(totals.saldoPendiente)}*`
      : `*Total Pagado: ${formatCurrency(totals.totalGeneral)}*`;
      
    const message = `Hola ${client.name || 'cliente'},\n\nGracias por tu compra en *KALUM SPORTSWEAR*.\n\n*Operación:* ${typeLabel}\n*Folio:* ${folio}\n${totalMsg}\n\n*IMPORTANTE:* NO SE ACEPTAN DEVOLUCIONES, REVISE SU MERCANCIA AL RECOGER.`;
    const encoded = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${client.whatsapp.replace(/\D/g, '')}?text=${encoded}`;
    window.open(whatsappUrl, '_blank');
  };

  const shareEmail = () => {
    saveLastFolio(folio);
    const typeLabel = paymentType === 'ANTICIPO' ? 'ANTICIPO' : 'TOTAL';
    const bodyText = paymentType === 'ANTICIPO'
      ? `Total del trabajo: ${formatCurrency(totals.totalGeneral)}\nAnticipo dejado: ${formatCurrency(anticipo)}\nSaldo pendiente: ${formatCurrency(totals.saldoPendiente)}`
      : `Total pagado: ${formatCurrency(totals.totalGeneral)}`;

    const subject = `Ticket ${typeLabel} KALUM SPORTSWEAR - ${folio}`;
    const body = `Hola ${client.name || 'cliente'},\n\nAquí tienes los detalles de tu compra:\n\nFolio: ${folio}\nFecha: ${date}\n${bodyText}\n\nRECUERDA: NO SE ACEPTAN DEVOLUCIONES, REVISE SU MERCANCIA AL RECOGER.\n\nGracias por elegirnos.`;
    window.location.href = `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const finalizeAndNew = () => {
    if (confirm('¿Generar un nuevo ticket? El folio actual avanzará.')) {
      saveLastFolio(folio);
      setClient({ name: '', email: '', whatsapp: '' });
      setProducts([{ id: '1', name: '', quantity: 1, price: 0 }]);
      setFolio(getNextFolio());
      setDate(getCurrentDate());
      setPaymentType('TOTAL');
      setAnticipo(0);
      setIsPreviewOpen(false);
    }
  };

  const ticketData: TicketData = {
    folio,
    date,
    business,
    client,
    products,
    taxRate,
    paymentType,
    anticipo
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-[#003087] text-white border-b border-blue-800 sticky top-0 z-30 no-print shadow-xl">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center leading-none">
              <span className="text-3xl font-black italic tracking-tighter text-white">KS</span>
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tighter uppercase leading-none">KALUM</h1>
              <span className="text-[10px] font-bold text-blue-200 tracking-[0.3em] uppercase">Sportswear</span>
            </div>
          </div>
          <button
            onClick={finalizeAndNew}
            className="px-4 py-2 bg-white text-[#003087] text-[10px] font-black rounded hover:bg-blue-50 transition-all uppercase tracking-widest shadow-lg active:scale-95"
          >
            Nuevo Ticket
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 no-print">
        <div className="space-y-6">
          
          {/* Folio & Payment Type Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border-2 border-[#003087] gap-6">
            <div>
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Folio de Venta</h2>
              <p className="text-3xl font-black text-[#003087] tracking-tighter">{folio}</p>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase">{date}</p>
            </div>
            
            <div className="w-full md:w-auto">
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tipo de Operación</h2>
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setPaymentType('ANTICIPO')}
                  className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-black transition-all ${paymentType === 'ANTICIPO' ? 'bg-[#003087] text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  ANTICIPO
                </button>
                <button
                  onClick={() => setPaymentType('TOTAL')}
                  className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-xs font-black transition-all ${paymentType === 'TOTAL' ? 'bg-[#003087] text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  PAGO TOTAL
                </button>
              </div>
            </div>
          </div>

          {/* Client Form */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
              <span className="w-8 h-1 bg-[#003087]"></span>
              Información del Cliente
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="group">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 group-focus-within:text-[#003087] transition-colors">Nombre (Mayúsculas)</label>
                <input
                  type="text"
                  value={client.name}
                  onChange={(e) => handleClientChange('name', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-[#003087] outline-none transition-all font-bold uppercase"
                  placeholder="JUAN PÉREZ"
                />
              </div>
              <div className="group">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 group-focus-within:text-[#003087] transition-colors">WhatsApp</label>
                <input
                  type="tel"
                  value={client.whatsapp}
                  onChange={(e) => handleClientChange('whatsapp', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-[#003087] outline-none transition-all font-bold uppercase"
                  placeholder="521222..."
                />
              </div>
              <div className="group">
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2 group-focus-within:text-[#003087] transition-colors">Email (Minúsculas)</label>
                <input
                  type="email"
                  value={client.email}
                  onChange={(e) => handleClientChange('email', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-[#003087] outline-none transition-all font-bold lowercase"
                  placeholder="correo@ejemplo.com"
                />
              </div>
            </div>
          </section>

          {/* Products List */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-3">
                <span className="w-8 h-1 bg-[#003087]"></span>
                Lista de Artículos
              </h3>
              <button
                onClick={addProduct}
                className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black rounded-lg hover:bg-black transition-all uppercase tracking-widest shadow-md active:scale-95"
              >
                + Añadir Producto
              </button>
            </div>
            
            <div className="space-y-4">
              {products.map((p) => (
                <div key={p.id} className="flex flex-wrap md:flex-nowrap gap-4 items-end p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-colors">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[9px] text-slate-400 mb-2 uppercase font-black tracking-widest">Descripción (Mayúsculas)</label>
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => updateProduct(p.id, 'name', e.target.value)}
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl font-black uppercase text-sm"
                      placeholder="JERSEY PERSONALIZADO"
                    />
                  </div>
                  <div className="w-20">
                    <label className="block text-[9px] text-slate-400 mb-2 uppercase font-black tracking-widest">Cant.</label>
                    <input
                      type="number"
                      value={p.quantity}
                      onChange={(e) => updateProduct(p.id, 'quantity', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-sm text-center"
                    />
                  </div>
                  <div className="w-28">
                    <label className="block text-[9px] text-slate-400 mb-2 uppercase font-black tracking-widest">Precio</label>
                    <input
                      type="number"
                      value={p.price}
                      onChange={(e) => updateProduct(p.id, 'price', parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl font-black text-sm"
                    />
                  </div>
                  <div className="w-32 bg-white px-4 py-2 rounded-xl border border-slate-200">
                    <label className="block text-[9px] text-slate-400 mb-1 uppercase font-black tracking-widest">Importe</label>
                    <span className="text-sm font-black text-[#003087] block">{formatCurrency(p.price * p.quantity)}</span>
                  </div>
                  <button
                    onClick={() => removeProduct(p.id)}
                    className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-10 border-t-2 border-slate-100 flex flex-col items-end gap-3">
              <div className="flex justify-between w-full md:w-80 text-sm font-black text-slate-400">
                <span>SUBTOTAL</span>
                <span className="text-slate-900">{formatCurrency(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between w-full md:w-80 text-sm font-black text-slate-400">
                <span>IVA (16%)</span>
                <span className="text-slate-900">{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between w-full md:w-80 text-xl font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>TOTAL GENERAL</span>
                <span>{formatCurrency(totals.totalGeneral)}</span>
              </div>

              {paymentType === 'ANTICIPO' && (
                <div className="w-full md:w-80 space-y-3 mt-4">
                  <div className="group">
                    <label className="block text-[10px] font-black text-[#003087] uppercase mb-1 tracking-widest">Monto de Anticipo</label>
                    <input
                      type="number"
                      value={anticipo}
                      onChange={(e) => setAnticipo(parseFloat(e.target.value) || 0)}
                      className="w-full px-4 py-2 bg-blue-50 border-2 border-[#003087] rounded-xl font-black text-blue-900 text-lg shadow-inner outline-none"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex justify-between w-full text-3xl font-black text-[#003087] border-t-4 border-slate-900 pt-4">
                    <span>SALDO</span>
                    <span>{formatCurrency(totals.saldoPendiente)}</span>
                  </div>
                </div>
              )}
              
              {paymentType === 'TOTAL' && (
                <div className="flex justify-between w-full md:w-80 text-3xl font-black text-[#003087] border-t-4 border-slate-900 pt-4 mt-2">
                  <span>PAGADO</span>
                  <span>{formatCurrency(totals.totalGeneral)}</span>
                </div>
              )}
            </div>
          </section>
          
          <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-center">
             <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">
                Aviso: No se aceptan devoluciones, revise su mercancía al recoger.
             </p>
          </div>
        </div>
      </main>

      {/* Floating Action Buttons Area */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40 no-print flex gap-4">
        <button
          onClick={() => setIsPreviewOpen(true)}
          className="flex items-center gap-3 px-10 py-5 bg-[#003087] text-white rounded-full shadow-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-800 transition-all active:scale-95 border-4 border-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
          </svg>
          Generar Ticket
        </button>
      </div>

      {/* Modal Preview */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto no-print">
          <div className="flex items-center justify-center min-h-screen px-4 py-12">
            <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setIsPreviewOpen(false)}></div>
            <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-w-5xl w-full animate-in zoom-in-95 duration-200">
              
              <div className="bg-slate-200 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-300">
                <TicketPreview data={ticketData} />
              </div>

              <div className="p-10 flex-1 flex flex-col gap-6 justify-center bg-white">
                <div className="mb-4">
                  <div className="inline-block bg-blue-100 text-[#003087] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3">
                    Vista Final
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-2">Completar Operación</h2>
                  <p className="text-slate-500 text-sm font-medium">Confirma los datos antes de imprimir o compartir. La impresión saldrá en alta calidad a color.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <button
                    onClick={handlePrint}
                    className="flex items-center justify-center gap-3 px-6 py-4 bg-[#003087] text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-800 transition shadow-xl"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
                    </svg>
                    Imprimir Ticket Color
                  </button>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={shareWhatsApp}
                      disabled={!client.whatsapp}
                      className="flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition disabled:opacity-40 shadow-lg"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.025 3.107l-.696 2.54 2.597-.681c.812.441 1.812.793 2.843.793 3.181 0 5.767-2.585 5.768-5.766 0-3.18-2.587-5.766-5.769-5.759zm3.387 8.192c-.146.415-.852.79-1.163.841-.31.05-.623.089-1.503-.257-1.16-.456-1.928-1.556-2.023-1.683-.096-.126-.774-1.03-.774-1.966 0-.936.48-1.396.65-1.595.17-.199.37-.249.493-.249.123 0 .247.001.353.006.113.005.263-.043.412.316.149.358.51 1.241.554 1.332.044.09.073.196.014.314-.059.118-.088.191-.176.293-.088.103-.185.229-.264.307-.087.087-.179.182-.077.357.102.175.454.748.974 1.211.671.597 1.235.782 1.41.87.175.088.278.073.381-.044.103-.117.441-.511.558-.687.117-.176.234-.147.395-.088.162.059 1.027.484 1.203.573.176.088.293.132.337.206.044.073.044.43-.102.845z"/>
                      </svg>
                      WhatsApp
                    </button>
                    <button
                      onClick={shareEmail}
                      disabled={!client.email}
                      className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition disabled:opacity-40 shadow-lg"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                      Email
                    </button>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 mt-4">
                  <button
                    onClick={() => setIsPreviewOpen(false)}
                    className="w-full text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] hover:text-[#003087] transition"
                  >
                    REGRESAR A EDICIÓN
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden print area */}
      <div className="print-only hidden">
         <TicketPreview data={ticketData} />
      </div>
    </div>
  );
};

export default App;
