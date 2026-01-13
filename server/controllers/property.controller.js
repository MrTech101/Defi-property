const path = require('path');
const PropertyType = require('../models/propertyTypes');
const Property = require('../models/property');
const helpers = require('../providers/helper');

// =====================
// CONTROLLERS
// =====================

module.exports = {
  // List active property types
  propertyTypeList: async (req, res) => {
    try {
      const types = await PropertyType.find({ is_active: true });
      res.status(200).json(types);
    } catch (err) {
      res.status(500).json({ message: 'Failed to fetch property types' });
    }
  },

  // Add property type
  addPropertyType: async (req, res) => {
    try {
      const { title, type } = req.body;
      if (!title || !type) {
        return res.status(400).json({ message: 'Missing fields' });
      }

      const newType = new PropertyType({
        title,
        type,
        createdOn: Date.now()
      });

      await newType.save();
      res.status(201).json({ message: 'Property type added successfully' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Add new property
  addNewProperty: async (req, res) => {
    try {
      const images = req.files?.map(file => file.filename) || [];
      const slug = await helpers.slugGenerator(req.body.title, 'title', 'property');

      const property = new Property({
        ...req.body,
        slug,
        images,
        imgPath: 'properties',
        cornerPlot: Boolean(req.body.cornerPlot),
        flatNo: req.body.isSociety ? req.body.flatNo : '',
        societyName: req.body.isSociety ? req.body.societyName : ''
      });

      const result = await property.save();
      res.status(201).json({ message: 'Property created', result });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Get properties for a user
  getUserList: async (req, res) => {
    try {
      const props = await Property.find({
        isActive: true,
        userId: req.params.userId
      })
        .populate('city', 'name')
        .populate('state', 'name')
        .populate('type', 'title');

      res.status(200).json(props);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Get single property
  getSingleProperty: async (req, res) => {
    try {
      const property = await Property.findOne({ slug: req.params.propertySlug })
        .populate('city', 'name')
        .populate('state', 'name')
        .populate('type', 'title');

      if (!property) {
        return res.status(404).json({ message: 'Property not found' });
      }

      res.status(200).json(property);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Get all properties
  getFullList: async (req, res) => {
    try {
      const props = await Property.find({ isActive: true })
        .populate('city', 'name')
        .populate('state', 'name')
        .populate('type', 'title')
        .populate('userId', 'fname lname');

      res.status(200).json(props);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Mark property as sold
  markAsSold: async (req, res) => {
    try {
      const result = await Property.updateOne(
        { slug: req.params.propertySlug },
        { status: req.body.status }
      );

      if (!result.modifiedCount) {
        return res.status(404).json({ message: 'Property not found' });
      }

      res.status(200).json({ message: 'Property updated' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Filter properties
  filterProperties: async (req, res) => {
    try {
      const query = {};

      if (req.query.propertyFor)
        query.propertyFor = { $in: req.query.propertyFor.split(',') };

      if (req.query.type)
        query.type = { $in: req.query.type.split(',') };

      if (req.query.city)
        query.city = { $in: req.query.city.split(',') };

      if (req.query.userId && req.query.notUserId)
        return res.status(400).json({ message: 'Conflicting filters' });

      if (req.query.userId)
        query.userId = req.query.userId;

      if (req.query.notUserId)
        query.userId = { $ne: req.query.notUserId };

      if (req.query.status)
        query.status = { $in: req.query.status.split(',') };

      const results = await Property.find(query)
        .populate('city', 'name')
        .populate('state', 'name')
        .populate('type', 'title');

      res.status(200).json(results);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Serve property image
  showGFSImage: (req, res) => {
    const filePath = path.join(
      __dirname,
      '../uploads/properties',
      req.params.filename
    );

    res.sendFile(filePath, err => {
      if (err) {
        res.status(404).json({ message: 'Image not found' });
      }
    });
  }
};
