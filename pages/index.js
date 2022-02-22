import Head from 'next/head'
import styles from '../styles/Home.module.css'
import { KOKPlayer } from "../components/KOKPlayer"

export default function Home() {
  return (
    <div className={styles.container}>
      <Head>
        <title>KOK Player</title>
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <KOKPlayer />
      </main>
    </div>
  )
}
