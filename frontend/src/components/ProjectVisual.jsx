import DeviceFrame from './DeviceFrame.jsx'
import DisplayTable from './DisplayTable.jsx'
import IntroVideo from './IntroVideo.jsx'
import MediaSlot from './MediaSlot.jsx'
import PipelineDiagram from './PipelineDiagram.jsx'
import StatTag from './StatTag.jsx'
import StreetModel from './StreetModel.jsx'
import ThreeGate from './ThreeGate.jsx'
import NetworkStars from '../three/NetworkStars.jsx'
import ENoseExploded from '../three/ENoseExploded.jsx'
import { t } from '../lib/i18n.js'

// The hands-on part of a project page: its 3D model, pipeline or demo clip.
export default function ProjectVisual({ project, reduced, lang, film, onOpen }) {
  const m = project.media || {}
  switch (project.id) {
    case 'smartbilliard':
      return (
        <div className="plat__visual plat__visual--stack">
          {m.table && <DisplayTable table={m.table} lang={lang} onOpen={onOpen} />}
          <DeviceFrame kind="laptop"><IntroVideo id={m.video} ref={film} /></DeviceFrame>
          <PipelineDiagram steps={['Camera', 'YOLO · ONNX', 'Tracking', 'Pose', 'FSM', 'FastAPI · WS', 'Dashboard']} />
        </div>
      )
    case 'estatesmart':
      return (
        <div className="plat__visual plat__visual--stack">
          <DeviceFrame kind="laptop"><IntroVideo id={m.video} ref={film} /></DeviceFrame>
          <StreetModel reduced={reduced} lang={lang} />
        </div>
      )
    case 'enose':
      return (
        <div className="plat__visual plat__visual--stack">
          <DeviceFrame kind="laptop"><IntroVideo id={m.video} ref={film} /></DeviceFrame>
          <ThreeGate fallbackSlot={m.model || 'B2.enose'} className="plat__three" camera={{ position: [0, 1.6, 5.6], fov: 42 }}>
            <ENoseExploded reduced={reduced} />
          </ThreeGate>
          <div className="plat__gauges">
            {project.metrics.map((x) => <StatTag key={x.value} value={x.value} decimals={x.decimals} suffix={x.suffix} label={t(x.label, lang)} />)}
          </div>
        </div>
      )
    case 'mas-lab':
      return (
        <div className="plat__visual plat__visual--stack">
          <ThreeGate fallbackSlot={m.poster || 'P5.mas-lab.shot-1'} className="plat__three" camera={{ position: [0, 0, 7.5], fov: 50 }}>
            <NetworkStars reduced={reduced} />
          </ThreeGate>
          <div className="plat__gauges">
            <StatTag value={2100} prefix="" suffix="+ tok/s" label="Batch throughput" />
            <StatTag value="58–65" suffix=" tok/s" label="Per stream" />
          </div>
        </div>
      )
    default:
      return <div className="plat__visual"><MediaSlot id={m.video || m.poster} /></div>
  }
}
