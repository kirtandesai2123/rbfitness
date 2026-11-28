import { FaWhatsapp, FaCheck } from 'react-icons/fa';
import useReveal from '../hooks/useReveal';

export default function PlanCard({ plan, isPopular }) {
  const ref = useReveal();
  const features = plan.features || [];
  const whatsappMsg = encodeURIComponent(
    `Hello RB Fitness Gandevi, I am interested in joining with the "${plan.name}" (₹${plan.price}). Please share registration details.`
  );

  return (
    <div
      ref={ref}
      className={`reveal relative rounded-3xl p-5 sm:p-7 flex flex-col transition-all duration-300 ${
        isPopular
          ? 'bg-white border-2 border-glacier-deep shadow-xl sm:scale-[1.03] scale-100 ring-2 sm:ring-4 ring-glacier-ice'
          : 'bg-white border border-glacier-border shadow-sm hover:shadow-xl hover:border-glacier'
      }`}
    >
      {isPopular && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-lemon text-navy text-[11px] font-heading font-extrabold uppercase tracking-wider shadow-sm">
          Most Popular
        </span>
      )}

      {/* Plan Header */}
      <div className="mb-4">
        <h3 className="font-heading font-black text-2xl text-navy">{plan.name}</h3>
        <span className="inline-block mt-1 text-xs font-heading font-bold text-glacier-deep bg-glacier-light px-2.5 py-0.5 rounded-full">
          {plan.duration_days} Days Access
        </span>
      </div>

      {/* Price */}
      <div className="mb-6 pb-4 border-b border-glacier-ice">
        <div className="flex items-baseline gap-1">
          <span className="font-heading font-black text-4xl text-navy">₹{plan.price}</span>
          <span className="text-xs text-navy/60 font-bold uppercase">
            / {plan.duration_days <= 30 ? 'month' : `${plan.duration_days} days`}
          </span>
        </div>
        {plan.duration_days === 90 && (
          <span className="text-[11px] font-bold text-green-700 mt-1 block">
            Save ₹600 on 3-month cycle
          </span>
        )}
        {plan.duration_days === 180 && (
          <span className="text-[11px] font-bold text-green-700 mt-1 block">
            Save ₹1,500 on 6-month cycle
          </span>
        )}
        {plan.duration_days === 365 && (
          <span className="text-[11px] font-bold text-green-700 mt-1 block">
            Just ₹750 / month — Best Value
          </span>
        )}
      </div>

      {/* Features List */}
      <ul className="space-y-3 mb-8 flex-1 text-xs text-navy/80">
        {features.map((feat, idx) => (
          <li key={idx} className="flex items-start gap-2.5">
            <span className="w-4 h-4 rounded-full bg-lemon flex items-center justify-center shrink-0 mt-0.5 text-navy text-[9px] font-black shadow-sm">
              <FaCheck size={8} />
            </span>
            <span className="leading-tight font-medium">{feat}</span>
          </li>
        ))}
      </ul>

      {/* Button using signature reference pill shape */}
      <a
        href={`https://wa.me/919173082488?text=${whatsappMsg}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-lemon-pill w-full text-xs py-3 justify-center shadow-md"
        aria-label={`Enquire about ${plan.name} on WhatsApp`}
      >
        <FaWhatsapp size={16} />
        Enquire on WhatsApp →
      </a>
    </div>
  );
}
