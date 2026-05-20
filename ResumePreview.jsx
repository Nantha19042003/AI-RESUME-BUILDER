import ResumeEditor from './components/ResumeEditor'
import ResumePreview from './components/ResumePreview'
import JobOptimizer from './components/JobOptimizer'
import AtsScore from './components/AtsScore'
import TemplateSwitcher from './components/TemplateSwitcher'
import PdfExport from './components/PdfExport'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow p-4 flex flex-wrap justify-between items-center">
        <h1 className="text-2xl font-bold text-indigo-600">✨ AI Resume Builder</h1>
        <div className="flex gap-4">
          <TemplateSwitcher />
          <PdfExport />
        </div>
      </header>
      <main className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
        <div className="space-y-6">
          <ResumeEditor />
        </div>
        <div className="space-y-6">
          <ResumePreview />
          <JobOptimizer />
          <AtsScore />
        </div>
      </main>
    </div>
  )
}
