import { t } from '../lib/i18n.js'

const C = {
  hello: { en: 'Welcome aboard', vi: 'Chào mừng bạn lên tàu', ja: 'ご乗車ありがとうございます' },
  name: { en: 'I am Thành Đạt', vi: 'Mình là Thành Đạt', ja: 'Thành Đạtです' },
  line: { en: 'I teach computers to see and think, then build the product around them.', vi: 'Mình dạy máy tính biết nhìn, biết nghĩ, rồi tự tay làm thành sản phẩm.', ja: 'コンピュータに見る力と考える力を教え、製品になるまで自分の手で作っています。' },
}

// The wooden board over the middle window: who the visitor rides with. It never changes.
export default function CarriageSign({ lang }) {
  return (
    <div className="sign">
      <img src="/media/img/P1/sign.webp" alt="" />
      <div className="sign__face">
        <p className="sign__hello">{t(C.hello, lang)}</p>
        <h2 className="sign__title title-display">{t(C.name, lang)}</h2>
        <p>{t(C.line, lang)}</p>
      </div>
    </div>
  )
}
