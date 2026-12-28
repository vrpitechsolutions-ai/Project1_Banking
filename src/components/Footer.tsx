function Footerpage() {
  return (
    <footer className="w-full bg-[#111827] px-6 py-10 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <h2 className="mb-3 text-xl font-bold">Bharat Commerce & Pay</h2>
          <p className="text-sm text-gray-300">
            Your trusted platform for shopping and digital payments.
          </p>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Quick Links</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>Home</li>
            <li>About Us</li>
            <li>Services</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Services</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>Mobile Recharge</li>
            <li>Bill Payments</li>
            <li>Online Shopping</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 font-semibold">Contact</h3>
          <p className="text-sm text-gray-300">
            Email: support@example.com
          </p>
        </div>
      </div>

      <div className="mx-auto mt-8 max-w-7xl border-t border-gray-700 pt-5 text-center text-sm text-gray-400">
        © 2026 Bharat Commerce & Pay. All rights reserved.
      </div>
    </footer>
  );
}

export default Footerpage;