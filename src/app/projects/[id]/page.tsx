import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/lib/projects';
import ImageCarousel from '@/components/ImageCarousel';
import Breadcrumb from '@/components/Breadcrumb';
import ProjectMeta from '@/components/ProjectMeta';
import Tx from '@/components/Tx';
import StorySection from '@/components/StorySection';
import NextProjectNav from '@/components/NextProjectNav';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faExternalLinkAlt,
    faInfoCircle,
} from '@fortawesome/free-solid-svg-icons';

export async function generateStaticParams() {
    return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id } = await params;
    const project = projects.find((p) => p.id === id);

    if (!project) {
        return {
            title: 'Project Not Found',
        };
    }

    return {
        title: `${project.title} | Projects`,
        description: project.cardDesc,
        keywords: project.tags,
    };
}

export default async function DetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const project = projects.find((p) => p.id === id);
    if (!project) notFound();

    const currentIndex = projects.findIndex((p) => p.id === id);
    const nextProject = projects[(currentIndex + 1) % projects.length];
    const prevProject =
        projects[(currentIndex - 1 + projects.length) % projects.length];

    const isDemoLink = project.demo && project.demo !== '#';
    const isGithubLink = project.github && project.github !== '#';

    return (
        <div className="route-content">
            <section id="detail-header">
                <div className="container">
                    <Breadcrumb
                        items={[
                            { label: <Tx k="navbar.portfolio" />, href: '/projects' },
                            { label: project.title },
                        ]}
                    />

                    <h1 className="detail-title">{project.title}</h1>

                    <p className="detail-intro">
                        <Tx
                            k={`portfolio.cardDescriptions.${project.id}`}
                            fallback={project.cardDesc}
                        />
                    </p>

                    <ProjectMeta project={project} />

                    <ImageCarousel
                        images={project.gallery}
                        title={project.title}
                    />

                    <div className="detail-content-grid">
                        <div className="detail-main">
                            <StorySection
                                labelKey="portfolio.detail.sections.overview"
                            >
                                <Tx
                                    k={`portfolio.detail.descriptions.${project.id}`}
                                    fallback={project.desc}
                                />
                            </StorySection>

                            {project.problem && (
                                <StorySection
                                    labelKey="portfolio.detail.sections.problem"
                                >
                                    <Tx
                                        k={`portfolio.detail.problems.${project.id}`}
                                        fallback={project.problem}
                                    />
                                </StorySection>
                            )}

                            {project.solution && (
                                <StorySection
                                    labelKey="portfolio.detail.sections.solution"
                                >
                                    <Tx
                                        k={`portfolio.detail.solutions.${project.id}`}
                                        fallback={project.solution}
                                    />
                                </StorySection>
                            )}

                            {project.outcome && (
                                <StorySection
                                    labelKey="portfolio.detail.sections.outcome"
                                >
                                    <Tx
                                        k={`portfolio.detail.outcomes.${project.id}`}
                                        fallback={project.outcome}
                                    />
                                </StorySection>
                            )}

                            <aside className="detail-sidebar-card">
                                <h3 className="detail-sidebar-title">
                                    <Tx k="portfolio.detail.technologies" />
                                </h3>
                                <div className="tech-stack-list">
                                    {project.tags.map((t) => (
                                        <span className="tech-tag" key={t}>
                                            {t}
                                        </span>
                                    ))}
                                </div>

                                <div className="project-actions">
                                    {isDemoLink ? (
                                        <a
                                            href={project.demo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn-action primary"
                                        >
                                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                                            <Tx k="portfolio.detail.liveDemo" />
                                        </a>
                                    ) : (
                                        <span className="btn-action primary disabled">
                                            <FontAwesomeIcon icon={faExternalLinkAlt} />
                                            <Tx k="portfolio.detail.liveDemo" />
                                        </span>
                                    )}
                                    {isGithubLink &&
                                        project.privacy !== 'Private' && (
                                            <a
                                                href={project.github}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn-action secondary"
                                            >
                                                <svg
                                                    width="16"
                                                    height="16"
                                                    viewBox="2 2 20 20"
                                                    fill="currentColor"
                                                    aria-hidden="true"
                                                >
                                                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.749 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                                                </svg>
                                                <Tx k="portfolio.detail.sourceCode" />
                                            </a>
                                        )}
                                </div>

                                {project.privacy === 'Private' && (
                                    <div className="project-alert">
                                        <FontAwesomeIcon icon={faInfoCircle} />
                                        <span>
                                            <Tx k="portfolio.detail.privateNotice" />
                                        </span>
                                    </div>
                                )}
                            </aside>
                        </div>
                    </div>
                </div>
            </section>

            <section className="next-project-section">
                <div className="container">
                    <NextProjectNav
                        prev={{ id: prevProject.id, title: prevProject.title }}
                        next={{ id: nextProject.id, title: nextProject.title }}
                    />
                </div>
            </section>
        </div>
    );
}