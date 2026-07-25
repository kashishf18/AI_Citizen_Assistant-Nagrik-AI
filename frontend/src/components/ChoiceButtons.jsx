/**
 * ChoiceButtons — large tap-target buttons for boolean and choice-type questions.
 * options: array of { value, label } objects
 * onSelect: callback(value)
 */
export default function ChoiceButtons({ options, onSelect, selected }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map(({ value, label }) => (
        <button
          key={value}
          className={`flex-1 sm:flex-none min-h-[56px] min-w-[120px] px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition-all focus:outline-none focus:ring-4 focus:ring-offset-2 shadow-sm ${
            selected === value
              ? "bg-blue-600 text-white border-transparent focus:ring-blue-500/50 shadow-md transform scale-[1.02]"
              : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 focus:ring-blue-500/30"
          }`}
          onClick={() => onSelect(value)}
          aria-pressed={selected === value}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
