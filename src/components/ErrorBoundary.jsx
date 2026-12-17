import { Component } from 'react';
import styles from './ErrorBoundary.module.css';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Unhandled error:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className={styles.page}>
        <div className={styles.card}>
          <p className={styles.icon} aria-hidden="true">&#10022;</p>
          <h1 className={styles.title}>Something went wrong</h1>
          <p className={styles.text}>
            Sorry about that. Your letters are safe. Try reloading the page, or head back to the start.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <a className={styles.ghost} href="/">Back to the start</a>
          </div>
        </div>
      </main>
    );
  }
}