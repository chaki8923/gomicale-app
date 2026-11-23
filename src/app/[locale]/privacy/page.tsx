import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: locale === 'en' ? 'Privacy Policy' : 'プライバシーポリシー',
    alternates: {
      canonical: `/${locale}/privacy`,
      languages: {
        ja: '/ja/privacy',
        en: '/en/privacy',
      },
    },
  }
}

export default async function PrivacyPage() {
  const locale = await getLocale()
  const isEn = locale === 'en'

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/servise_logo.webp" alt={isEn ? 'GomiCale' : 'ゴミカレ'} width={300} height={80} className="h-16 w-auto object-contain" priority />
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          {isEn ? 'Privacy Policy' : 'プライバシーポリシー'}
        </h1>

        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
          {isEn ? <PrivacyEn /> : <PrivacyJa />}
        </div>

        <div className="mt-8 text-center">
          <Link href="/" className="text-teal-600 hover:underline">
            {isEn ? 'Back to Home' : 'トップページに戻る'}
          </Link>
        </div>
      </div>
    </div>
  )
}

function PrivacyJa() {
  return (
    <>
      <section>
        <p className="text-gray-700">
          茶木 涼（以下「当社」といいます）は、ゴミカレ（以下「本サービス」といいます）の提供にあたり、ユーザーの個人情報の取扱いについて、以下のとおりプライバシーポリシー（以下「本ポリシー」といいます）を定めます。
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第1条（収集する情報）</h2>
        <div className="text-gray-700 space-y-3">
          <p>当社は、本サービスの提供にあたり、以下の情報を取得します。</p>
          <ul className="list-decimal list-inside space-y-2 ml-4">
            <li><strong>Googleアカウント情報</strong>：メールアドレス、アクセストークン・リフレッシュトークン</li>
            <li><strong>LINE連携情報</strong>：LINEのユーザー識別子、およびLINE経由で送信されたテキストメッセージ・画像データ</li>
            <li><strong>入力・アップロードデータ</strong>：PDFや画像、手入力した収集ルールや分別の質問、およびそれらから抽出した予定情報</li>
            <li><strong>お問い合わせ・フィードバック</strong>：お問い合わせフォームに入力した氏名、メールアドレス、本文、およびフィードバックの投稿・返信</li>
            <li><strong>利用情報</strong>：ジョブの処理履歴、サービス利用ログ</li>
            <li><strong>アクセス情報</strong>：IPアドレス、アクセス日時、ブラウザ情報</li>
          </ul>
          <p>フィードバックの投稿と返信は、ログインした他の利用者にも表示されます。公開したくない内容はお問い合わせフォームをご利用ください。</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第2条（利用目的）</h2>
        <div className="text-gray-700 space-y-3">
          <p>当社は、取得した個人情報を以下の目的で利用します。</p>
          <ul className="list-decimal list-inside space-y-2 ml-4">
            <li>本サービスの提供（資料や手入力の解析、分別の判定、Googleカレンダーへの予定登録）のため</li>
            <li>ユーザー認証および本人確認のため</li>
            <li>本サービスの維持・改善のため</li>
            <li>お問い合わせへの対応のため</li>
            <li>本サービスに関する重要なお知らせや規約変更等の通知のため</li>
            <li>利用規約違反行為の調査および対応のため</li>
          </ul>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第3条（Googleユーザーデータの利用）</h2>
        <div className="text-gray-700 space-y-3">
          <p>本サービスがGoogleアカウントから取得する情報の利用は、以下の目的に限定されます。</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Googleカレンダーへの予定の登録・確認（<code>calendar.events</code>）と、登録先候補の取得（<code>calendar.calendarlist.readonly</code>）</li>
            <li>ユーザーの認証・識別（<code>email</code>, <code>profile</code>, <code>openid</code>）</li>
            <li>メールアドレスの利用（通知の配信と、開発支援時の決済に必要な連絡先の入力）</li>
          </ul>
          <p className="mt-3">メールアドレスの外部サービスへの送信は、第5条に記載する配信と決済に必要な範囲に限定します。OAuthトークンは暗号化して保存し、サーバーからのみアクセスできるように管理します。</p>
          <p>本サービスのGoogleAPIの利用は、
            <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">
              Googleのユーザーデータポリシー
            </a>
            に準拠しています。
          </p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第4条（第三者提供）</h2>
        <div className="text-gray-700 space-y-3">
          <p>当社は、法令に基づく場合、人の生命・財産保護のために必要な場合、または国の機関等への協力が必要な場合を除き、ユーザーの同意なく個人情報を第三者に提供することはありません。</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第5条（外部サービスへのデータ送信と利用制限）</h2>
        <div className="text-gray-700 space-y-3">
          <p>本サービスでは、機能提供の目的で以下の外部サービスを利用しており、必要な範囲でデータを送信します。</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>インフラストラクチャ</strong>：Supabase（認証・データベース）、Cloudflare R2（元ファイルの一時保存）、AWS Lambda（処理）、Vercel（ホスティング）</li>
            <li><strong>AI解析・判定</strong>：Google Gemini API
              <p className="ml-5 mt-1 text-sm text-gray-600">アップロードされたPDFや画像、手入力した収集ルール、WebやLINEで送信した分別の質問や画像を、解析・判定のためGoogleに送ります。Googleによる取扱いは適用される利用規約に従います。有料サービスでは入力と応答はGoogleの製品改善に使われず、安全性の確保などのため一定期間記録される場合があります。無料サービスでは製品改善に使われる場合があります。個人情報や機密情報は送信前に取り除いてください。 <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Gemini APIの利用規約</a></p>
            </li>
            <li><strong>API連携</strong>：Google Calendar API（カレンダー登録）、LINE Messaging API（LINE Bot）</li>
            <li><strong>メール配信</strong>：Resend。お問い合わせの氏名、メールアドレス、本文を運営窓口に届けます。解析完了やフィードバック返信などの通知では、宛先メールアドレスと通知本文（資料名や確認先のリンクを含む場合があります）を送信します。</li>
            <li><strong>開発支援の決済</strong>：Stripe Checkout。決済手続きに必要な金額や、ログイン中の場合はメールアドレスとアカウント識別子をStripeに送信します。カード情報はStripeの決済画面で入力します。</li>
            <li><strong>アクセス解析</strong>：Vercel Web Analytics。ページの閲覧や参照元などの利用状況を集計します。</li>
          </ul>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第6条（個人情報の開示・訂正・削除）</h2>
        <div className="text-gray-700 space-y-3">
          <p>ユーザーは、自己の個人情報について、開示、訂正、削除を求めることができます。ご希望の場合は、下記お問い合わせ窓口までご連絡ください。</p>
          <p>アップロードされた元ファイルは通常、解析処理の完了後に削除します。残っている元ファイルは、アップロードから7日で削除対象になります。抽出した予定や確認・編集中の内容は、予定の確認、登録、通知に必要な範囲で保存します。</p>
          <p>アカウントの削除は、ログイン後のダッシュボードにある「アカウント」欄の「退会する」から行えます。アップロード・解析・カレンダー登録が進行中の場合は、処理完了後にお手続きください。</p>
          <p>退会すると、アカウント情報、アップロード資料、登録履歴、編集中の内容、お問い合わせ履歴、Google・LINEの連携情報を削除し、LINEの収集日通知を停止します。Googleカレンダーに登録済みの予定とGoogleアカウント自体は削除されません。退会前のデータは復元できません。</p>
          <p>開発支援の決済記録はアカウントとの紐付けを外して保持します。他の利用者も使用している同一資料の共有解析結果は保持し、退会者の編集内容は共有しません。削除処理が中断された場合は再試行し、処理完了後に復旧用の最小限の記録も削除します。</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第7条（セキュリティ）</h2>
        <div className="text-gray-700 space-y-3">
          <p>当社は、SSL/TLS通信の暗号化、アクセストークンの安全な管理、アクセス制御およびログ管理により、個人情報の保護に努めます。</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第8条（広告配信とCookie）</h2>
        <div className="text-gray-700 space-y-3">
          <p>本サービスでは、第三者配信事業者（Googleを含む）がCookieを使用して、ユーザーが当サイトおよび他のウェブサイトにアクセスした際の履歴情報に基づいて広告を配信しています。</p>
          <p>ユーザーは、パーソナライズ広告に使用されるCookieを無効にすることができます。以下の方法で設定いただけます。</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Googleの<a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">広告設定ページ</a>にアクセスし、パーソナライズ広告を無効にする</li>
            <li><a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">www.aboutads.info</a> などの業界標準のオプトアウトページにアクセスし、第三者配信事業者のCookieを無効にする</li>
          </ul>
          <p>広告配信の過程では、デバイス情報（OS、ブラウザの種類など）や位置情報が収集される場合があります。Googleが当社のサービスを使用するサイトから収集した情報の取扱いについては、<a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Googleのポリシーページ</a>をご参照ください。</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">第9条（お問い合わせ窓口）</h2>
        <div className="text-gray-700 space-y-3">
          <p>本ポリシーに関するお問い合わせは、以下の窓口までお願いいたします。</p>
          <div className="bg-gray-50 p-4 rounded-lg mt-4">
            <p className="font-semibold">ゴミカレ 運営事務局</p>
            <p className="mt-2">
              <Link href="/contact" className="text-teal-600 hover:underline">
                お問い合わせフォーム
              </Link>
            </p>
          </div>
        </div>
      </section>
      <div className="pt-8 mt-8 border-t border-gray-200">
        <p className="text-sm text-gray-600">制定日：2026年2月23日</p>
        <p className="text-sm text-gray-600 mt-1">改定日：2026年11月23日</p>
        <p className="text-sm text-gray-600 mt-2">運営者：茶木 涼</p>
      </div>
    </>
  )
}

function PrivacyEn() {
  return (
    <>
      <section>
        <p className="text-gray-700">
          Ryo Chaki (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) has established the following Privacy Policy (&quot;Policy&quot;) regarding the handling of user personal information in providing GomiCale (&quot;Service&quot;).
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 1 (Information Collected)</h2>
        <div className="text-gray-700 space-y-3">
          <p>We collect the following information in providing the Service:</p>
          <ul className="list-decimal list-inside space-y-2 ml-4">
            <li><strong>Google Account Information</strong>: Email address, access tokens, and refresh tokens</li>
            <li><strong>LINE Integration Information</strong>: LINE user identifiers, and text messages/images sent via LINE</li>
            <li><strong>Input and uploads</strong> include PDFs, images, manually entered collection rules, sorting questions, and event information extracted from them.</li>
            <li><strong>Contact and feedback</strong> include the name, email address, and message entered in the contact form, and feedback posts and replies.</li>
            <li><strong>Usage Information</strong>: Job processing history, service usage logs</li>
            <li><strong>Access Information</strong>: IP address, access date/time, browser information</li>
          </ul>
          <p>Feedback posts and replies are visible to other signed-in users. Use the contact form for information you wish to keep private.</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 2 (Purpose of Use)</h2>
        <div className="text-gray-700 space-y-3">
          <p>We use collected personal information for the following purposes:</p>
          <ul className="list-decimal list-inside space-y-2 ml-4">
            <li>Providing the Service (analyzing documents and manual entries, classifying items, and adding events to Google Calendar)</li>
            <li>User authentication and identity verification</li>
            <li>Maintaining and improving the Service</li>
            <li>Responding to inquiries</li>
            <li>Notifying users of important announcements and policy changes</li>
            <li>Investigating and responding to terms of service violations</li>
          </ul>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 3 (Google User Data)</h2>
        <div className="text-gray-700 space-y-3">
          <p>Use of information obtained from Google accounts is strictly limited to the following purposes:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Adding and reviewing events in Google Calendar (<code>calendar.events</code>) and listing calendars to select a destination (<code>calendar.calendarlist.readonly</code>)</li>
            <li>User authentication and identity verification (<code>email</code>, <code>profile</code>, <code>openid</code>)</li>
            <li>Using the email address to deliver notifications and prefill contact information for development support payments</li>
          </ul>
          <p className="mt-3">We share email addresses with the services in Article 5 as needed for email delivery and payments. OAuth tokens are stored in encrypted form and access is limited to our servers.</p>
          <p>Our use of Google APIs complies with the <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Google API Services User Data Policy</a>.</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 4 (Third-Party Disclosure)</h2>
        <p className="text-gray-700">We will not provide personal information to third parties without user consent, except as required by law, to protect life or property, or to cooperate with government agencies.</p>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 5 (Third-Party Services and Data Handling)</h2>
        <div className="text-gray-700 space-y-3">
          <p>The Service uses the following third-party services to provide its functionality and transmit data only to the necessary extent:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li><strong>Infrastructure</strong> includes Supabase for authentication and the database, Cloudflare R2 for temporary storage of original uploads, AWS Lambda for processing, and Vercel for hosting.</li>
            <li><strong>AI analysis and classification</strong> use the Google Gemini API.
              <p className="ml-5 mt-1 text-sm text-gray-600">We send Google uploaded PDFs and images, manually entered collection rules, and sorting questions and images submitted through the website or LINE. Google handles data under its applicable terms. For paid services, Google does not use inputs or responses to improve its products and may log them for a limited period for safety and security. For unpaid services, Google may use this data to improve its products. Remove personal or confidential information before submitting content. <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Gemini API terms</a></p>
            </li>
            <li><strong>API integrations</strong> use Google Calendar API to add events and LINE Messaging API to operate the LINE Bot.</li>
            <li><strong>Email delivery</strong> uses Resend to forward your name, email address, and contact form message to GomiCale support. Resend also receives recipients&apos; email addresses and the contents of service notifications, which may include a document title or a review link.</li>
            <li><strong>Payments</strong> use Stripe Checkout. We send Stripe the amount and, for signed-in users, their email address and account identifier as needed for checkout. Payment card details are entered on Stripe&apos;s checkout page.</li>
            <li><strong>Traffic analytics</strong> use Vercel Web Analytics to measure page views, referrers, and other usage information in aggregate.</li>
          </ul>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 6 (Disclosure, Correction, Deletion)</h2>
        <p className="text-gray-700">Users may request disclosure, correction, or deletion of their personal information. Please contact us via the inquiry form below.</p>
        <div className="mt-3 space-y-3 text-gray-700">
          <p>We normally delete original uploads after processing. Files that remain become eligible for automatic deletion seven days after upload. We retain extracted events and drafts as needed for review, calendar registration, and notifications.</p>
          <p>You can delete your account from the Account section of your dashboard. If an upload, analysis, or calendar import is in progress, please wait until it finishes.</p>
          <p>Deleting your account removes your account details, uploaded documents, import history, drafts, inquiry history, and Google and LINE connections, and stops LINE collection reminders. Events already added to Google Calendar and your Google account itself remain available. Deleted account data cannot be restored.</p>
          <p>Development support payment records are retained without a link to your account. Shared analysis results for documents also used by other users are retained; your edits are never shared. Interrupted deletion steps are retried, and the minimal recovery record is removed after cleanup finishes.</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 7 (Security)</h2>
        <p className="text-gray-700">We protect personal information through SSL/TLS encryption, secure token management, and access control and logging.</p>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 8 (Advertising and Cookies)</h2>
        <div className="text-gray-700 space-y-3">
          <p>This Service uses cookies by third-party ad networks (including Google) to serve ads based on users&apos; browsing history on this site and other websites.</p>
          <p>Users may disable cookies used for personalized advertising through the following methods:</p>
          <ul className="list-disc list-inside space-y-2 ml-4">
            <li>Visit Google&apos;s <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Ad Settings page</a> to disable personalized ads</li>
            <li>Visit industry-standard opt-out pages such as <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">www.aboutads.info</a> to disable third-party ad network cookies</li>
          </ul>
          <p>Device information (OS, browser type, etc.) and location data may be collected during ad delivery. For how Google uses information collected from sites and apps that use our services, please see <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">Google&apos;s policy page</a>.</p>
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Article 9 (Contact)</h2>
        <div className="text-gray-700 space-y-3">
          <div className="bg-gray-50 p-4 rounded-lg mt-4">
            <p className="font-semibold">GomiCale Support</p>
            <p className="mt-2">
              <Link href="/contact" className="text-teal-600 hover:underline">
                Contact Form
              </Link>
            </p>
          </div>
        </div>
      </section>
      <div className="pt-8 mt-8 border-t border-gray-200">
        <p className="text-sm text-gray-600">Established: February 23, 2026</p>
        <p className="text-sm text-gray-600 mt-1">Revised: November 23, 2026</p>
        <p className="text-sm text-gray-600 mt-2">Operator: Ryo Chaki</p>
      </div>
    </>
  )
}
