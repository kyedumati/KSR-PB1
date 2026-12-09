
function Header() {

    return (

        <header className="site-header">
            <div className="container header-inner">
                <a className="brand" href="/">
                    KSR Care
                </a>
                <nav className="site-nav">
                    <ul>
                    <li><a href="/">Find Doctors</a></li>
                    <li><a href="/">My Appointments</a></li>
                    <li><a href="/">Log In</a></li>
                    </ul>
                </nav>
            </div>
        </header>

    )
}

export default Header;