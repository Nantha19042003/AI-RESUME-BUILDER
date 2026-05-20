import { useResume } from '../context/ResumeContext'
import Classic from '../templates/Classic.module.css'
import Modern from '../templates/Modern.module.css'
import Creative from '../templates/Creative.module.css'
import { useRef } from 'react'

const styleMap = { classic: Classic, modern: Modern, creative: Creative }

export default function ResumePreview() {
  const { resume, template } = useResume()
  const styles = styleMap[template]
  const ref = useRef()

  return (
    <div id="resume-preview" ref={ref} className={`${styles.resume} bg-white shadow-lg p-8 min-h-[800px]`}>
      <div className={styles.header}>
        <h1 className="text-3xl font-bold">{resume.personalInfo.name || 'Your Name'}</h1>
        <p>{resume.personalInfo.email} | {resume.personalInfo.phone} | {resume.personalInfo.location}</p>
      </div>
      {resume.summary && <p className={`${styles.summary} mt-4`}>{resume.summary}</p>}
      <h2 className="text-xl font-semibold mt-6 border-b pb-1">Experience</h2>
      {resume.experience.map(exp => (
        <div key={exp.id} className="mt-3">
          <div className="flex justify-between font-medium">
            <span>{exp.position} at {exp.company}</span>
            <span>{exp.start} - {exp.end}</span>
          </div>
          <ul className="list-disc pl-5 mt-1">
            {exp.bullets.filter(b => b).map((b, i) => <li key={i}>{b}</li>)}
          </ul>
        </div>
      ))}
      <h2 className="text-xl font-semibold mt-6 border-b pb-1">Skills</h2>
      <div className="flex flex-wrap gap-2 mt-2">
        {resume.skills.map((s, i) => <span key={i} className="bg-gray-100 px-2 py-1 rounded">{s}</span>)}
      </div>
    </div>
  )
}
