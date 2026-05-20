import { useResume } from '../context/ResumeContext'

export default function TemplateSwitcher() {
  const { template, setTemplate } = useResume()
  const options = ['classic', 'modern', 'creative']
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium">Template:</span>
      {options.map(t => (
        <button key={t} onClick={() => setTemplate(t)}
          className={`px-3 py-1 rounded-full text-sm capitalize ${template === t ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}>
          {t}
        </button>
      ))}
    </div>
  )
}
