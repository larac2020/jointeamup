import * as React from 'react'
import { Body, Button, Container, Head, Heading, Hr, Html, Img, Link, Preview, Section, Text } from '@react-email/components'
import type { TemplateEntry } from './registry'

interface Props {
  senderName?: string
  preview?: string
  conversationUrl?: string
  settingsUrl?: string
}

const NewMessageEmail = ({ senderName, preview, conversationUrl, settingsUrl }: Props) => {
  const name = senderName || 'An athlete'
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <style>{`
          :root { color-scheme: light dark; supported-color-schemes: light dark; }
          [data-ogsc] .tu-header, [data-ogsb] .tu-header { background-color: #111111 !important; }
          [data-ogsc] .tu-brand { color: #b6f23a !important; }
          [data-ogsb] .tu-button { background-color: #b6f23a !important; }
          [data-ogsc] .tu-button { color: #111111 !important; }
          @media (prefers-color-scheme: dark) {
            .tu-header { background-color: #111111 !important; }
            .tu-brand { color: #b6f23a !important; }
            .tu-button { background-color: #b6f23a !important; color: #111111 !important; }
          }
        `}</style>
      </Head>
      <Preview>{`${name} messaged you on TeamUp`}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header} className="tu-header">
            <Img src="https://teamupsport.com/email-logo.png" width="36" height="36" alt="" style={{ display: "inline-block", verticalAlign: "middle", marginRight: "10px", borderRadius: "8px" }} />
            <Text style={{ ...brand, display: "inline-block", verticalAlign: "middle", margin: 0 }} className="tu-brand">TEAMUP</Text>
          </Section>
          <Section style={content}>
            <Heading style={h1}>{`${name} sent you a message`}</Heading>
            {preview ? <Text style={quote}>{`“${preview}”`}</Text> : null}
            <Button href={conversationUrl || 'https://teamupsport.com/messages'} style={button} className="tu-button">
              Reply on TeamUp
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            You're getting this because someone messaged you on TeamUp. Turn off message emails in{' '}
            <Link href={settingsUrl || 'https://teamupsport.com/settings'} style={footerLink}>Settings</Link>.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: NewMessageEmail,
  subject: (d: Record<string, any>) => `${d['senderName'] || 'An athlete'} messaged you on TeamUp`,
  displayName: 'New message alert',
  previewData: {
    senderName: 'Lara',
    preview: 'Hey! Still looking for a teammate for Winter TurfGames?',
    conversationUrl: 'https://teamupsport.com/messages',
    settingsUrl: 'https://teamupsport.com/settings',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Barlow, Arial, sans-serif', margin: 0, padding: '24px 0' }
const container = { maxWidth: '520px', margin: '0 auto', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e5e7eb' }
const header = { backgroundColor: '#111111', backgroundImage: 'linear-gradient(#111111, #111111)', padding: '18px 28px' }
const brand = { color: '#b6f23a', fontSize: '24px', fontWeight: 800, letterSpacing: '3px', margin: 0 }
const content = { padding: '28px' }
const h1 = { fontSize: '22px', color: '#111827', margin: '0 0 16px' }
const quote = { fontSize: '15px', color: '#374151', backgroundColor: '#f3f4f6', borderLeft: '4px solid #b6f23a', padding: '12px 16px', borderRadius: '8px', margin: '0 0 24px' }
const button = { backgroundColor: '#b6f23a', backgroundImage: 'linear-gradient(#b6f23a, #b6f23a)', display: 'inline-block', color: '#111827', fontWeight: 700, fontSize: '15px', padding: '12px 22px', borderRadius: '12px', textDecoration: 'none' }
const hr = { borderColor: '#e5e7eb', margin: 0 }
const footer = { fontSize: '12px', color: '#6b7280', padding: '16px 28px', margin: 0 }
const footerLink = { color: '#111827', textDecoration: 'underline' }
