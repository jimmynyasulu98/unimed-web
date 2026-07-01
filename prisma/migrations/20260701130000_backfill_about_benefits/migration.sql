INSERT INTO "about_benefits" (
    "id",
    "title",
    "text",
    "icon",
    "sort_order",
    "published",
    "updated_at"
)
SELECT *
FROM (
    VALUES
      (
        'about-benefit-no-drug-brand-restrictions',
        'No Drug Brand Restrictions',
        'All drug brands are covered. Please refer to the UNIMED exclusions for details on excluded treatments.',
        'Stethoscope',
        1,
        true,
        CURRENT_TIMESTAMP
      ),
      (
        'about-benefit-flexibility',
        'Flexibility',
        'The in-house arrangement provides a flexible environment for the scheme''s operations and ease of interaction between the scheme and its members. Special consideration is given to members with special needs.',
        'Activity',
        2,
        true,
        CURRENT_TIMESTAMP
      ),
      (
        'about-benefit-customer-service',
        'Commitment to Customer Service',
        'The Scheme is dedicated to customer service and is accessible 24/7 using various means of communication to ensure uninterrupted service delivery to members. Please see our contacts page.',
        'ShieldCheck',
        3,
        true,
        CURRENT_TIMESTAMP
      ),
      (
        'about-benefit-service-improvement',
        'Commitment to Service Improvement',
        'The Scheme has a comprehensive data management system that informs continuous quality improvement.',
        'TrendingUp',
        4,
        true,
        CURRENT_TIMESTAMP
      ),
      (
        'about-benefit-core-responsibility',
        'Your healthcare is our core responsibility',
        'UNIMED solely exists to provide healthcare services to its members.',
        'Stethoscope',
        5,
        true,
        CURRENT_TIMESTAMP
      ),
      (
        'about-benefit-lower-cost',
        'Lower Cost of Healthcare',
        'Being in-house and not-for-profit, UNIMED provides high-quality healthcare services at lower premiums.',
        'Banknote',
        6,
        true,
        CURRENT_TIMESTAMP
      )
) AS defaults("id", "title", "text", "icon", "sort_order", "published", "updated_at")
WHERE NOT EXISTS (
    SELECT 1
    FROM "about_benefits"
);
