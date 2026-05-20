import { useResume } from '../context/ResumeContext'

export default function ResumeEditor() {
  const { resume, updateResume } = useResume()

  const handlePersonal = (field, value) => {
    updateResume({ ...resume, personalInfo: { ...resume.personalInfo, [field]: value } })
  }

  const addExperience = () => {
    const newExp = { id: Date.now(), company: '', position: '', start: '', end: '', bullets: [''] }
    updateResume({ ...resume, experience: [...resume.experience, newExp] })
  }

  const updateExperience = (id, field, value, bulletIdx = null) => {
    const updated = resume.experience.map(exp => {
      if (exp.id !== id) return exp
      if (bulletIdx !== null) {
        const bullets = [...exp.bullets]
        bullets[bulletIdx] = value
        return { ...exp, bullets }
      }
      return { ...exp, [field]: value }
    })
    updateResume({ ...resume, experience: updated })
  }

  const handleSkillInput = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      updateResume({ ...resume, skills: [...resume.skills, e.target.value.trim()] })
      e.target.value = ''
    }
  }

  const handleAiBullet = async (expId, bulletIdx, bulletText) => {
    try {
      const res = await fetch('/api/improve-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bullet: bulletText, jobDescription: '' }),
      })
      const data = await res.json()
      updateExperience(expId, null, data.improved, bulletIdx)
    } catch (e) { alert('Error improving bullet') }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow space-y-6">
      <h2 className="text-xl font-semibold">Edit Resume</h2>
      <div className="grid grid-cols-2 gap-4">
        {['name','email','phone','location','linkedin'].map(field => (
          <div key={field}>
            <label className="block text-sm capitalize">{field}</label>
            <input className="w-full border rounded p-2" value={resume.personalInfo[field]}
              onChange={e => handlePersonal(field, e.target.value)} />
          </div>
        ))}
      </div>
      <div>
        <label className="block text-sm font-medium">Professional Summary</label>
        <textarea className="w-full border rounded p-2" rows={3}
          value={resume.summary} onChange={e => updateResume({...resume, summary: e.target.value})} />
      </div>
      <div>
        <div className="flex justify-between items-center">
          <h3 className="font-medium">Experience</h3>
          <button onClick={addExperience} className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded">+ Add</button>
        </div>
        {resume.experience.map((exp, i) => (
          <div key={exp.id} className="border p-3 mt-3 rounded">
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Company" value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)} className="border p-1 rounded"/>
              <input placeholder="Position" value={exp.position} onChange={e => updateExperience(exp.id, 'position', e.target.value)} className="border p-1 rounded"/>
              <input placeholder="Start" value={exp.start} onChange={e => updateExperience(exp.id, 'start', e.target.value)} className="border p-1 rounded"/>
              <input placeholder="End" value={exp.end} onChange={e => updateExperience(exp.id, 'end', e.target.value)} className="border p-1 rounded"/>
            </div>
            <div className="mt-2">
              <label className="text-xs">Bullet points</label>
              {exp.bullets.map((b, bi) => (
                <div key={bi} className="flex gap-2 mt-1">
                  <input className="flex-1 border p-1 rounded" value={b}
                    onChange={e => updateExperience(exp.id, null, e.target.value, bi)} />
                  <button onClick={() => handleAiBullet(exp.id, bi, b)}
                    className="bg-purple-500 text-white px-2 rounded text-xs" title="AI Improve">✨</button>
                </div>
              ))}
              <button onClick={() => updateExperience(exp.id, 'bullets', [...exp.bullets, ''])}
                className="text-sm text-indigo-600 mt-1">+ bullet</button>
            </div>
          </div>
        ))}
      </div>
      <div>
        <label className="block text-sm font-medium">Skills (press Enter)</label>
        <input className="w-full border rounded p-2" placeholder="Add skill..." onKeyDown={handleSkillInput} />
        <div className="flex flex-wrap gap-2 mt-2">
          {resume.skills.map((s, i) => (
            <span key={i} className="bg-gray-200 px-2 py-1 rounded-full text-sm flex items-center gap-1">
              {s} <button onClick={() => updateResume({...resume, skills: resume.skills.filter((_, idx) => idx !== i)})}>&times;</button>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
