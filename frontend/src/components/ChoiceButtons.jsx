/**
 * ChoiceButtons — large tap-target buttons for boolean and choice-type questions.
 * options: array of { value, label } objects
 * onSelect: callback(value)
 */
export default function ChoiceButtons({ options, onSelect, selected }) {
  return (
    <div className="choice-buttons">
      {options.map(({ value, label }) => (
        <button
          key={value}
          className={`choice-btn${selected === value ? " choice-btn--selected" : ""}`}
          onClick={() => onSelect(value)}
          aria-pressed={selected === value}
          style={{ minHeight: 56, minWidth: 120 }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
