import { useAppStore } from '../../store/useAppStore';

function SceneOverlay() {
  const activeProjection = useAppStore((s) => s.activeProjection);
  const setActiveProjection = useAppStore((s) => s.setActiveProjection);
  const cameraMode = useAppStore((s) => s.cameraMode);
  const setCameraMode = useAppStore((s) => s.setCameraMode);

  const handleReset = () => {
    // 使用 R3F store 获取 camera（标准 API）
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    setCameraMode('highlight');

    // 使用 OrbitControls 的 reset 方法（drei 的 OrbitControls 暴露了 ref）
    // 由于我们无法直接获取 ref，通过自定义事件通知
    window.dispatchEvent(new CustomEvent('reset-camera'));
  };

  const buttons: Array<{ key: 'xy' | 'yz' | 'xz'; label: string }> = [
    { key: 'xy', label: 'xy' },
    { key: 'yz', label: 'yz' },
    { key: 'xz', label: 'xz' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* 左下角按钮组 */}
      <div className="absolute bottom-4 left-4 pointer-events-auto flex gap-1.5">
        <button
          onClick={handleReset}
          className="px-3 py-1.5 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50 hover:text-gray-800 transition-all duration-200 shadow-sm"
        >
          复位
        </button>
        <button
          onClick={() => setCameraMode(cameraMode === 'rotate' ? 'highlight' : 'rotate')}
          className={
            'px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 shadow-sm ' +
            (cameraMode === 'rotate'
              ? 'bg-blue-500 text-white'
              : 'bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-600 hover:bg-gray-50')
          }
        >
          {cameraMode === 'rotate' ? '停止旋转' : '自动旋转'}
        </button>
      </div>

      {/* 右下角投影面按钮 */}
      <div className="absolute bottom-4 right-4 pointer-events-auto flex gap-1.5">
        {buttons.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveProjection(activeProjection === key ? null : key)}
            className={
              'w-10 h-8 rounded text-xs font-mono font-medium transition-all duration-200 ' +
              (activeProjection === key
                ? 'bg-blue-500 text-white shadow-sm'
                : 'bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-600 hover:bg-gray-50')
            }
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SceneOverlay;
