import { Bell, ExternalLink } from "lucide-react";
import { useContext } from "react";
import { AppContext } from "../../context/AppContext";

const UPDATES = [
  {
    date: "Jul 2024",
    title: "PM-KISAN 17th Installment Released",
    body: "₹2,000 transferred to 9.26 crore beneficiary farmer families under PM-KISAN. Check your payment status at pmkisan.gov.in.",
    href: "https://pmkisan.gov.in",
    tag: "Agriculture",
    tagColor: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  },
  {
    date: "Jun 2024",
    title: "Ayushman Bharat Coverage Extended to 70+",
    body: "Senior citizens aged 70 years and above can now avail ₹5 lakh health cover under AB PM-JAY, regardless of income.",
    href: "https://pmjay.gov.in",
    tag: "Health",
    tagColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  },
  {
    date: "May 2024",
    title: "Post-Matric Scholarship Portal Open",
    body: "NSP portal for Post-Matric Scholarship 2024-25 is now accepting fresh and renewal applications. Deadline: October 31, 2024.",
    href: "https://scholarships.gov.in",
    tag: "Education",
    tagColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  },
];

export default function GovernmentUpdates() {
  const { t } = useContext(AppContext);

  return (
    <section className="w-full mb-12">
      <div className="flex items-center gap-2 mb-6">
        <Bell size={20} className="text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("government_updates") || "Government Updates"}
        </h2>
      </div>
      <div className="space-y-4">
        {UPDATES.map((update, i) => (
          <div
            key={i}
            className="flex gap-4 p-5 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="text-xs text-gray-400 dark:text-gray-500 shrink-0 pt-0.5 w-16">{update.date}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${update.tagColor}`}>
                  {update.tag}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{update.title}</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{update.body}</p>
              <a
                href={update.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 font-medium mt-2 hover:underline"
              >
                Official source <ExternalLink size={11} />
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
