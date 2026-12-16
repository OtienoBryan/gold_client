import { Link } from "react-router-dom";
import { Phone, MapPin, Mail } from "lucide-react";

const Footer = () => {
  return (
    <footer
      className="bg-gray-950 text-white border-t border-white/5"
      aria-label="Site footer"
      itemScope
      itemType="https://schema.org/WPFooter"
    >
      <div
        itemScope
        itemType="https://schema.org/LocalBusiness"
      >
        <meta itemProp="name" content="Gold Standard Cars" />
        <meta itemProp="telephone" content="+254725069988" />
        <meta itemProp="email" content="goldstandardcars2000@gmail.com" />
        <meta itemProp="url" content="https://www.goldstandardcars.co.ke/" />
        <div itemProp="address" itemScope itemType="https://schema.org/PostalAddress" className="hidden">
          <meta itemProp="addressLocality" content="Nairobi" />
          <meta itemProp="addressCountry" content="KE" />
          <meta itemProp="addressRegion" content="Nairobi County" />
        </div>

        {/* Main footer content */}
        <div className="container mx-auto px-4 sm:px-6 py-5 sm:py-6">
          {/* Mobile: stacked compact layout | Desktop: 3-col */}
          <div className="flex flex-col sm:grid sm:grid-cols-12 gap-5 sm:gap-8">

            {/* Brand */}
            <div className="sm:col-span-5 flex flex-col gap-3">
              <div>
                <h3 className="font-playfair text-xl font-bold text-white tracking-tight">
                  Gold Standard <span className="text-yellow-500">Cars</span>
                </h3>
                <div className="mt-1.5 w-8 h-0.5 bg-yellow-500 rounded-full" />
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">
                Redefine luxury driving. Premium vehicles for discerning buyers in Nairobi and across Kenya.
              </p>
              {/* Social + contact row on mobile */}
              <div className="flex items-center justify-between sm:justify-start sm:gap-3">
                <div className="flex items-center gap-2">
                  {[
                    { label: "Facebook", href: "https://www.facebook.com/share/19ouznyVDy/", d: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" },
                    { label: "Instagram", href: "https://www.instagram.com/goldstandardcars.ke?bqrl=MTZobnlzeHIwbTI3eA==", d: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" },
                    { label: "X", href: "https://x.com/goldstandardcars", d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" },
                  ].map(({ label, href, d }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-gray-400 hover:border-yellow-500/50 hover:text-yellow-400 transition-all touch-manipulation">
                      <span className="sr-only">{label}</span>
                      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d={d} /></svg>
                    </a>
                  ))}
                </div>
                {/* Quick phone tap on mobile */}
                <a href="tel:+254725069988"
                  className="sm:hidden flex items-center gap-1.5 text-xs font-semibold text-yellow-400 border border-yellow-500/30 rounded-full px-3 py-1.5 touch-manipulation">
                  <Phone className="h-3 w-3" /> Call Us
                </a>
              </div>
            </div>

            {/* Links + Contact — side by side on mobile */}
            <div className="sm:col-span-7 grid grid-cols-2 gap-4 sm:gap-6">

              {/* Quick links */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-yellow-500 mb-2.5">Links</h4>
                <ul className="space-y-1.5 text-xs">
                  {[
                    { label: "Home", to: "/" },
                    { label: "All Vehicles", to: "/vehicles" },
                    { label: "Blog", to: "/blog" },
                    { label: "Contact Us", to: "/contact" },
                    { label: "FAQ & Help", to: "/contact" },
                    { label: "Sitemap", to: "/sitemap" },
                  ].map(({ label, to }) => (
                    <li key={label}>
                      <Link to={to} className="text-gray-400 hover:text-white transition-colors flex items-center gap-1.5 group touch-manipulation">
                        <span className="w-1 h-1 rounded-full bg-yellow-500/40 group-hover:bg-yellow-500 transition-colors shrink-0" />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-yellow-500 mb-2.5">Contact</h4>
                <div className="space-y-2 text-xs">
                  <a href="tel:+254725069988" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors touch-manipulation">
                    <Phone className="h-3 w-3 text-yellow-500 shrink-0" />
                    0725 069988
                  </a>
                  <a href="tel:+254727309518" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors touch-manipulation">
                    <Phone className="h-3 w-3 text-yellow-500 shrink-0" />
                    0727 309518
                  </a>
                  <a href="mailto:goldstandardcars2000@gmail.com" className="flex items-start gap-2 text-gray-300 hover:text-white transition-colors break-all touch-manipulation">
                    <Mail className="h-3 w-3 text-yellow-500 shrink-0 mt-0.5" />
                    <span>goldstandardcars2000@gmail.com</span>
                  </a>
                  <div className="flex items-center gap-2 text-gray-400">
                    <MapPin className="h-3 w-3 text-yellow-500 shrink-0" />
                    Ngong Rd, Nairobi
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5">
          <div className="container mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-gray-600">
            <p>© {new Date().getFullYear()} Gold Standard Cars. All rights reserved.</p>
            <div className="flex gap-4">
              <Link to="/contact#privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to="/contact#terms" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
