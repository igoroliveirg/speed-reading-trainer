import { splitWordAtFocal } from '../utils/focalPoint'
import { useSettings } from '../context/SettingsContext'

interface RSVPDisplayProps {
  word: string
}

export function RSVPDisplay({ word }: RSVPDisplayProps) {
  const { settings } = useSettings()
  const [before, focal, after] = splitWordAtFocal(word)

  return (
    <div
      className="flex items-center justify-center min-h-[200px] w-full select-none"
      style={{
        backgroundColor: settings.backgroundColor,
        fontFamily: settings.fontFamily
      }}
    >
      <div className="relative flex items-center justify-center">
        {/* Center guide line */}
        {settings.showFocalPoint && (
          <div
            className="absolute top-0 bottom-0 w-px left-1/2 -translate-x-1/2"
            style={{ backgroundColor: settings.focalPointColor, opacity: 0.3 }}
          />
        )}
        {/* Word display with focal point centered */}
        <div
          className="flex whitespace-nowrap"
          style={{ fontSize: `${settings.fontSize}px`, color: settings.textColor }}
        >
          <span className="text-right" style={{ width: '5ch' }}>
            {before}
          </span>
          <span
            className="text-center"
            style={{
              color: settings.showFocalPoint ? settings.focalPointColor : settings.textColor,
              fontWeight: settings.showFocalPoint ? 'bold' : 'normal',
              width: '1ch'
            }}
          >
            {focal}
          </span>
          <span className="text-left" style={{ width: '5ch' }}>
            {after}
          </span>
        </div>
      </div>
    </div>
  )
}
