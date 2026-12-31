import type { Core } from '@strapi/strapi';
import { DEFAULT_TERMS } from './terms';

/** Read-only API access the public site needs. Orders are created server-side with an API token. */
const PUBLIC_ACTIONS = [
  'api::product.product.find',
  'api::product.product.findOne',
  'api::store-setting.store-setting.find',
];

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    // 1. Give the Public role read access to products and store settings (idempotent).
    const role = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });
    if (role) {
      for (const action of PUBLIC_ACTIONS) {
        const exists = await strapi.db
          .query('plugin::users-permissions.permission')
          .findOne({ where: { action, role: role.id } });
        if (!exists) {
          await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
        }
      }
    }

    // 2. Create the Store Settings entry with the shop's defaults if it doesn't exist yet.
    const settings = await strapi.documents('api::store-setting.store-setting').findFirst();
    if (!settings) {
      await strapi.documents('api::store-setting.store-setting').create({
        data: {
          address: '10-A Ground Floor, Marhaba Tower, Karim Block Market, Lahore, Pakistan.',
          mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Marhaba%20Tower%2C%20Karim%20Block%20Market%2C%20Lahore',
          deliveryPhone: 1000,
          deliveryAccessory: 500,
          terms: DEFAULT_TERMS,
        },
      });
    } else if (!(settings as any).terms || String((settings as any).terms).startsWith('1. Orders placed on this website are requests')) {
      // Replace the old placeholder terms with the shop's full Terms (never overwrites text staff wrote).
      await strapi.documents('api::store-setting.store-setting').update({
        documentId: settings.documentId,
        // Cast: generated content-type typings don't exist on a fresh build server.
        data: { terms: DEFAULT_TERMS } as any,
      });
    }
  },
};