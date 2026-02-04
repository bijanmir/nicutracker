import useStore from '../../store/useStore'

export default function BabySwitcher() {
  const { babies, activeBabyId, setActiveBaby } = useStore()
  
  if (babies.length <= 1) return null
  
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-hide py-1">
      {babies.map((baby) => (
        <button
          key={baby.id}
          onClick={() => setActiveBaby(baby.id)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all whitespace-nowrap ${
            activeBabyId === baby.id 
              ? 'bg-gray-100 ring-2 ring-offset-1' 
              : 'bg-gray-50 hover:bg-gray-100'
          }`}
          style={{ 
            '--tw-ring-color': activeBabyId === baby.id ? baby.color : 'transparent' 
          }}
        >
          <div 
            className="w-5 h-5 rounded-full"
            style={{ backgroundColor: baby.color }}
          />
          <span className={`text-sm font-medium ${
            activeBabyId === baby.id ? 'text-gray-800' : 'text-gray-500'
          }`}>
            {baby.name}
          </span>
        </button>
      ))}
    </div>
  )
}
