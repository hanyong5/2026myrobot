import { Button, Card, Input, Jumbotron } from "@/components";
import { ContactFormDemo } from "@/components/demo/ContactFormDemo";
import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div>
      <Jumbotron
        subtitle="Robot Technology"
        title="로봇 시뮬레이션의 미래"
        description="로봇 경로 설계와 제어를 위한 시뮬레이션 솔루션을 제공합니다. 2D/3D 도면 기반으로 로봇의 이동 경로를 시각화하고, 장애물 회피 최적화를 지원합니다."
        primaryButton={{ label: "솔루션 알아보기", href: "#solutions" }}
        secondaryButton={{ label: "문의하기", href: "#contact" }}
      />

      <div className={styles.heroDivider} />

      <div id="solutions" className={styles.container}>
        <section className={styles.section}>
          <p className={styles.sectionLabel}>Solutions</p>
          <h2 className={styles.sectionTitle}>
            로봇 시뮬레이션을 위한<br />
            핵심 솔루션
          </h2>
          <p className={styles.sectionDesc}>
            도면 편집, 경로 시뮬레이션, 장애물 회피까지. 로봇 경로 설계를 위한 통합 시뮬레이터를 경험하세요.
          </p>

          <div className={styles.solutionsGrid}>
            <Link href="/solutions/aceTrader" style={{ textDecoration: "none" }}>
              <div className={styles.solutionCard}>
                <h3 className={styles.solutionCardTitle}>Robot Trader</h3>
                <p className={styles.solutionCardDesc}>
                  2D/3D 도면 위에서 로봇을 배치하고 이동 경로를 시각화합니다. 실시간 시뮬레이션으로 동작을 검증할 수 있습니다.
                </p>
              </div>
            </Link>
            <Link href="/solutions/aceExchange" style={{ textDecoration: "none" }}>
              <div className={styles.solutionCard}>
                <h3 className={styles.solutionCardTitle}>Robot eXchange</h3>
                <p className={styles.solutionCardDesc}>
                  가구·장애물을 배치하고 로봇이 이를 회피하며 이동하는 경로를 설계합니다. A* 경로 탐색을 지원합니다.
                </p>
              </div>
            </Link>
            <Link href="/solutions/adlib" style={{ textDecoration: "none" }}>
              <div className={styles.solutionCard}>
                <h3 className={styles.solutionCardTitle}>Robot ADLIB</h3>
                <p className={styles.solutionCardDesc}>
                  의자, 테이블, 화분 등 오브젝트를 자유롭게 배치하고, 로봇의 장애물 회피 이동을 확인하세요.
                </p>
              </div>
            </Link>
          </div>
        </section>

        <section className={styles.quoteSection}>
          <div className={styles.container}>
            <span className={styles.quoteMark}>"</span>
            <p className={styles.quoteText}>
              로봇 시뮬레이션은 실제 배포 전 경로를 검증하고, 효율적인 동작을 설계할 수 있게 하는 핵심 도구입니다.
            </p>
            <p className={styles.quoteAuthor}>— Robot Solutions Vision</p>
          </div>
        </section>

        <section className={styles.ctaSection}>
          <div className={styles.ctaInner}>
            <h2 className={styles.ctaTitle}>함께 만들어갈 로봇 시뮬레이션</h2>
            <p className={styles.ctaDesc}>
              로봇 경로 설계 솔루션을 지금 바로 체험해 보세요. 도면 기반 시뮬레이션으로 효율적인 경로를 설계할 수 있습니다.
            </p>
            <div className={styles.ctaButtons}>
              <Link href="/solutions/aceTrader">
                <Button variant="primary">솔루션 둘러보기</Button>
              </Link>
              <Link href="#contact">
                <Button variant="cta">상담 요청하기</Button>
              </Link>
            </div>
          </div>
        </section>

        <section id="contact" className={styles.contactSection}>
          <div className={styles.contactInner}>
            <p className={styles.contactLabel}>Contact</p>
            <h2 className={styles.contactTitle}>문의하기</h2>
            <p className={styles.contactSub}>
              궁금한 점이 있으시면 언제든 연락 주세요.
            </p>
            <div className={styles.contactForm}>
              <ContactFormDemo />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
