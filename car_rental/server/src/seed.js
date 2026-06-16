const { sequelize } = require('./config/db');
const Car = require('./models/Car');
const Dealer = require('./models/Dealer');
const Inquiry = require('./models/Inquiry');
const User = require('./models/User');
const bcrypt = require('bcrypt');

const seedData = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced for seeding.');

    // Users
    const passwordHash = await bcrypt.hash('password123', 10);
    await User.bulkCreate([
      { name: 'Admin Account', email: 'admin@mb.com', password: passwordHash, role: 'dealer', dealerPartnerId: 'd1' },
      { name: 'John Customer', email: 'john@example.com', password: passwordHash, role: 'customer' },
    ]);
    console.log('Users seeded.');

    // Cars (dealerId matches dealers.id — same value as admin user dealerPartnerId)
    await Car.bulkCreate([
      {
        id: 'eqs',
        dealerId: 'd1',
        category: 'Electric',
        name: 'EQS Sedan',
        tagline: 'The pinnacle of electric luxury.',
        price: '$104,400',
        range: '350 mi',
        power: '516 hp',
        acc: '4.1s',
        quantity: 8,
        status: 'in_stock',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkudQMJRRBnW9DZurLLEoXDOi27kx1fwPiK-NWn2irwxrKBEzuSXrEStFDINUfiVzHqbZcbuIwGM3QB4xfKflB-8CmlSgLnB5pOKJKROV_FlLClwDLQaEF4OlF8eCrUubUP0mwTc5jIsc5cLynTx9SjA_CPj0WC6eAbj7vhlE_SCQ7lWI-oe8EjmWU1_poEGVRc4Jod2VmHOP04tbhenYd-cVNhVXLjwupEej9O-TTaWLHJ786zHZ_NdQ_ItuzeCJyPuweacBPUC8',
        isFeatured: true,
      },
      {
        id: 'sclass',
        dealerId: 'd1',
        category: 'Sedan',
        name: 'S-Class',
        tagline: 'The benchmark of modern luxury.',
        price: '$114,500',
        range: '—',
        power: '429 hp',
        acc: '4.9s',
        quantity: 5,
        status: 'in_stock',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDIGGrnTGzaODIr_tkjZ0aeEYyD9kyP7XX2THKoGVwtfYNYwNkV39jaxEgDZIPd9jlXfjHMNkJkqa6IZ79PILaeSk3BD5U9gqZNteDqgfrrIE7tLjMI9yD7JSY5u6E9aGJkcSj80daam12izIdl-xKLATGHPAio9SXxWiiS9K-uBnCJqJTc6f0du-yjlKA-FKdSeoiI1wN9xEnirhAcR4DI1VirG1joUtGXi1nV-2P_OkJRcmEA3FzTsgxHPOisRY2AX2j7EnPgrow',
        isFeatured: true,
      },
      {
        id: 'gclass',
        dealerId: 'd1',
        category: 'SUV',
        name: 'G-Class',
        tagline: 'An icon reborn for the modern era.',
        price: '$139,900',
        range: '—',
        power: '577 hp',
        acc: '4.5s',
        quantity: 3,
        status: 'in_transit',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAhuduihLXhYagwHfSQV0VDnSMMnH6CY-3KSAjLsTcly1EHR0fr7NCw1RDjgFnBb1UBdZf-atg4VwD6Ea58B6McT1NYzEWp5Yl6REssPXqaGhdEDlcIN53cz46TAUd9cEPC0xxj78rsw_BsU9JdRIoFnDmKDL4hoHpRZN8PrMNSpbLcQOwn83uz9OoGGmNGtJoq8xCI7do-oRRPPjxGu-qLhqiK-5FOZmycqF4CMIwWbj24fpjRriyIx5xtwZmkvnpk7dWByO1lCfs',
        isFeatured: true,
      },
      {
        id: 'amggt',
        dealerId: 'd1',
        category: 'AMG',
        name: 'AMG GT 63',
        tagline: 'Motorsport DNA. Street dominance.',
        price: '$165,000',
        range: '—',
        power: '630 hp',
        acc: '3.2s',
        quantity: 2,
        status: 'pre_order',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuChEiV_wJl6RZ5lNEJZrvuV0OR65bRzRevb75pJVPnFsOPo3Y_7Pw8Fhujri57BKCLxR7kxhFTEq5q_mNsab5hlspxjTdzs827yp-p_1KYg_njN9hfRcPyuUcoxlbp2h5rtC2iq99l7tfZx0dyvMryqrafD9Xr5O0Psk94VanSaE31AcqQAu7cJfN-U-U4ikwbo_U8WprsWcXmltKwXws7kSwoPqifPjTLv5yYVnc2mxHLM3AZ7f8493H8oLsMEW9WqMOLOvcNc9K0',
        isFeatured: false,
      },
      {
        id: 'maybach',
        dealerId: 'd1',
        category: 'Sedan',
        name: 'Mercedes-Maybach S 680',
        tagline: 'The ultimate expression of prestige.',
        price: '$193,400',
        range: '—',
        power: '621 hp',
        acc: '4.4s',
        quantity: 1,
        status: 'in_stock',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDIGGrnTGzaODIr_tkjZ0aeEYyD9kyP7XX2THKoGVwtfYNYwNkV39jaxEgDZIPd9jlXfjHMNkJkqa6IZ79PILaeSk3BD5U9gqZNteDqgfrrIE7tLjMI9yD7JSY5u6E9aGJkcSj80daam12izIdl-xKLATGHPAio9SXxWiiS9K-uBnCJqJTc6f0du-yjlKA-FKdSeoiI1wN9xEnirhAcR4DI1VirG1joUtGXi1nV-2P_OkJRcmEA3FzTsgxHPOisRY2AX2j7EnPgrow',
        isFeatured: false,
      },
      {
        id: 'eqe',
        dealerId: 'd1',
        category: 'Electric',
        name: 'EQE Sedan',
        tagline: 'Business class. Zero emissions.',
        price: '$74,900',
        range: '305 mi',
        power: '288 hp',
        acc: '6.2s',
        quantity: 12,
        status: 'in_stock',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCkudQMJRRBnW9DZurLLEoXDOi27kx1fwPiK-NWn2irwxrKBEzuSXrEStFDINUfiVzHqbZcbuIwGM3QB4xfKflB-8CmlSgLnB5pOKJKROV_FlLClwDLQaEF4OlF8eCrUubUP0mwTc5jIsc5cLynTx9SjA_CPj0WC6eAbj7vhlE_SCQ7lWI-oe8EjmWU1_poEGVRc4Jod2VmHOP04tbhenYd-cVNhVXLjwupEej9O-TTaWLHJ786zHZ_NdQ_ItuzeCJyPuweacBPUC8',
        isFeatured: false,
      },
    ]);
    console.log('Cars seeded.');

    // Dealers
    await Dealer.bulkCreate([
      { id: 'd1', name: 'Mercedes-Benz of Manhattan', address: '770 11th Ave, New York, NY 10019' },
      { id: 'd2', name: 'Mercedes-Benz of Brooklyn', address: '1800 Shore Pkwy, Brooklyn, NY 11214' },
      { id: 'd3', name: 'Contemporary Motor Cars', address: '100 Oceanport Ave, Little Silver, NJ 07739' },
    ]);
    console.log('Dealers seeded.');

    // Inquiries
    await Inquiry.bulkCreate([
      { name: 'Julianna Vane', note: 'Interested in EQS Sedan · Silver Magno', status: 'New', avatar: 'J' },
      { name: 'Marcus Sterling', note: 'G-Wagon Bespoke Configuration Review', status: 'Follow Up', avatar: 'M' },
      { name: 'Sarah Connor', note: 'Looking to trade in for a G-Class', status: 'New', avatar: 'S' },
      { name: 'James Doe', note: 'Maybach test drive inquiry', status: 'Resolved', avatar: 'J' },
    ]);
    console.log('Inquiries seeded.');

    console.log('Seeding complete! You can now start the server normally.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
