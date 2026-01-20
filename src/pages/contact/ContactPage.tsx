const ContactPage = () => {
  return (
    <div className="bg-[#0f172a] text-white py-16 px-4">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Thông tin liên hệ */}
        <div>
          <h2 className="text-3xl font-bold mb-6 text-blue-500 text-uppercase">Liên hệ với chúng tôi</h2>
          <p className="text-slate-400 mb-8">Chúng tôi luôn sẵn sàng hỗ trợ bạn 24/7 về các vấn đề kỹ thuật và đơn hàng.</p>
          <div className="space-y-4">
            <p>📍 Địa chỉ: 123 Đường Công Nghệ, TP. Hà Nội</p>
            <p>📞 Hotline: 1900 xxxx</p>
            <p>✉️ Email: support@techmarket.com</p>
          </div>
        </div>

        {/* Form liên hệ */}
        <form className="bg-[#1e293b] p-8 rounded-xl border border-slate-700">
          <div className="mb-4">
            <label className="block text-sm mb-2 text-slate-400">Họ và tên</label>
            <input type="text" className="w-full bg-[#0f172a] border border-slate-600 p-2 rounded focus:border-blue-500 outline-none" />
          </div>
          <div className="mb-4">
            <label className="block text-sm mb-2 text-slate-400">Email</label>
            <input type="email" className="w-full bg-[#0f172a] border border-slate-600 p-2 rounded focus:border-blue-500 outline-none" />
          </div>
          <div className="mb-6">
            <label className="block text-sm mb-2 text-slate-400">Nội dung</label>
            <textarea rows={4} className="w-full bg-[#0f172a] border border-slate-600 p-2 rounded focus:border-blue-500 outline-none"></textarea>
          </div>
          <button className="w-full bg-red-600 hover:bg-red-700 py-3 rounded font-bold transition">Gửi tin nhắn</button>
        </form>
      </div>
    </div>
  );
};