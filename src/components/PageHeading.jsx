function PageHeading({ eyebrow, title, description, action, titleClassName }) {
    return <section className="welcome-row page-heading"><div><p className="eyebrow">{eyebrow}</p><h1 className={titleClassName}>{title}</h1><p className="welcome-copy">{description}</p></div>{action}</section>;
}

export default PageHeading;