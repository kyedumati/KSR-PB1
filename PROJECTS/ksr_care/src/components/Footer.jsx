
function Footer() {
    const year = new Date().getFullYear()
    return (
        <footer className="site-footer">
            <p>@ {year} KSR Care : Owned by KSR Datavizon</p>
        </footer>
    )
}

export default Footer;