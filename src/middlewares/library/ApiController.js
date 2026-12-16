const path = require("path");
const twilio = require("twilio");
const { Op } = require("sequelize");
const nodemailer = require("nodemailer");

const ApiController = {};

ApiController.readBy = "id";

ApiController.searchBy = "id";

ApiController.include = "";

ApiController.createInclude = "";

ApiController.readInclude = "";

ApiController.listInclude = "";

ApiController.sendEmail = async function (to, html, subject) {
  // Without SMTP settings (e.g. local development) the email is printed to the
  // server log instead, so PINs and links can still be read.
  if (!process.env.MAIL_HOST) {
    console.log(`[email not sent: MAIL_HOST is not set] to=${to} subject=${subject}\n${html}`);
    return;
  }

  const mailObject = {
    from: process.env.MAIL_FROM || process.env.MAIL_USERNAME,
    to,
    subject,
    html,
  };

  const port = Number(process.env.MAIL_PORT || 587);

  const transport = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: process.env.MAIL_TLS_REJECT_UNAUTHORIZED !== "false",
    },
  });

  transport.sendMail(mailObject, (error, info) => {
    if (error) {
      console.log("failed to send email to", to, error.message);
    }
  });
};

ApiController.sendSms = async function (to, body) {
  const from = process.env.TWILIO_NUMBER;
  const accountSid = process.env.TWILIO_SID;
  const authToken = process.env.TWILIO_TOKEN;

  // Without Twilio credentials the SMS is printed to the server log instead.
  if (!accountSid || !authToken || !from) {
    console.log(`[sms not sent: TWILIO_* is not set] to=${to}\n${body}`);
    return;
  }

  console.log("sending sms to ", to);

  try {
    const client = twilio(accountSid, authToken);
    const message = await client.messages.create({ body, to, from });
    console.log("sms sent ", message.sid);
  } catch (error) {
    console.log("failed to send sms to", to, error.message);
  }
};

ApiController.uploadImage = (file) => {
  // Keep only a safe base name: the client controls file.name, and "../" in it
  // would otherwise write outside the uploads folder.
  const safeName = path
    .basename(file.name)
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^a-z0-9._-]/g, "");
  const name = `${Date.now()}${safeName}`;
  const imagePath = `../../../public_html/uploads/images/${name}`;
  const fullPath = path.resolve(__dirname, imagePath);
  file.mv(fullPath, function (error) {
    if (error) {
      console.log("failed to upload image", error);
      return false;
    }
  });
  return name;
};

ApiController.getList = async function (page, baseUrl, path, where = {}) {
  const limit = 12;

  const current_page = parseInt(page) || 1;

  let offset = 0;

  if (current_page > 1) {
    offset = (current_page - 1) * limit;
  }

  const { count, rows } = await this.model.findAndCountAll({
    where,
    limit,
    offset,
    include: this.include,
    order: [["createdAt", "DESC"]],
  });

  const divide = count / limit;

  const modulu = divide % 1;

  let last_page = Math.floor(divide);

  if (modulu != 0) {
    last_page = last_page + 1;
  }

  let next_page_url = baseUrl + path + "?page=" + (current_page + 1);

  if (current_page + 1 > last_page) {
    next_page_url = null;
  }

  const parsed = JSON.parse(JSON.stringify(rows));

  let object = {};
  parsed.forEach((row) => {
    object[row[this.readBy]] = row;
  });

  return {
    current_page,
    next_page_url,
    last_page,
    total: count,
    per_page: limit,
    array: rows,
    object: object,
    search_object: {},
  };
};

ApiController.create = async function (request, response) {
  const { body } = request;
  const newBody = await this.createBody(body, request);
  const data = await this.model.create(newBody);
  return response.json({ data, errors: [], message: "Created Successfully" });
};

ApiController.list = async function (request, response) {
  const { baseUrl, path, query } = request;
  const data = await this.getList(query.page, baseUrl, path);
  return response.json({ errors: [], message: "", data });
};

ApiController.read = async function (request, response) {
  const key = this.readBy;
  const value = request.params.attr;

  try {
    const data = await this.model.findOne({
      order: this.readOrder,
      where: { [key]: value },
      include: this.readInclude,
    });
    if (data) {
      return response.json({ data, errors: [], message: "" });
    }
    return response.json({ data, errors: ["not found"], message: "" });
  } catch (error) {
    return response.json({
      data: {},
      errors: ["unknown error"],
      message: "",
      error,
    });
  }
};

ApiController.search = async function (request, response) {
  const search = request.params.attr;

  const where = {
    [this.searchBy]: {
      [Op.substring]: search,
    },
  };

  const { baseUrl, path, query } = request;

  const data = await this.getList(query.page, baseUrl, path, where);

  return response.json({ errors: [], message: "", data });
};

ApiController.update = async function (request, response) {
  const { body } = request;
  const { id } = body;

  if (id === undefined) {
    return response.json({
      errors: ["id is required"],
      message: "",
      data: {},
    });
  }

  let data = await this.model.update(body, { where: { id } });

  if (data == 1) {
    data = await this.model.findOne({ where: { id } });
    return response.json({ data, message: "update successful", errors: [] });
  }

  return response.json({ errors: ["not found"], message: [], data: {} });
};

ApiController.delete = async function (request, response) {
  const { id } = request.body;

  if (id === undefined) {
    return response.json({
      errors: ["id is required"],
      message: "",
      data: {},
    });
  }

  let deleted = await this.model.destroy({ where: { id } });

  if (deleted == 1) {
    const { baseUrl, path, query } = request;
    const data = await this.getList(query.page, baseUrl, path);
    return response.json({ errors: [], message: "", data });
  }

  return response.json({
    errors: ["failed to delete"],
    mesage: "",
    data: {},
  });
};

module.exports = ApiController;
