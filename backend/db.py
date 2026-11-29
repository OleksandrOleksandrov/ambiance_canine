import json
import os
import subprocess
from datetime import datetime, timezone

from boto3 import resource
from boto3.dynamodb.conditions import Key

_dynamodb_resource = None


def _session_config():
    config = {
        "region_name": os.environ.get(
            "AWS_REGION", os.environ.get("AWS_DEFAULT_REGION", "us-east-1")
        ),
    }
    endpoint_url = os.environ.get("DYNAMODB_ENDPOINT_URL")
    if endpoint_url:
        config["endpoint_url"] = endpoint_url
    return config


def _table_names():
    return {
        "places": os.environ.get("DYNAMODB_TABLE_PLACES", "places"),
        "groomers": os.environ.get("DYNAMODB_TABLE_GROOMERS", "groomers"),
        "services": os.environ.get("DYNAMODB_TABLE_SERVICES", "services"),
        "gallery": os.environ.get("DYNAMODB_TABLE_GALLERY", "gallery-photos"),
        "certificates": os.environ.get("DYNAMODB_TABLE_CERTIFICATES", "certificates"),
        "grooming_intro": os.environ.get(
            "DYNAMODB_TABLE_GROOMING_INTRO", "grooming-introduction"
        ),
    }


def _get_dynamodb_resource():
    """Return the shared boto3 DynamoDB resource."""
    global _dynamodb_resource
    if _dynamodb_resource is not None:
        return _dynamodb_resource
    _dynamodb_resource = resource("dynamodb", **_session_config())
    return _dynamodb_resource


def _get_table(table_key):
    dynamodb = _get_dynamodb_resource()
    return dynamodb.Table(_table_names()[table_key])


async def _query_active_ordered(table_key):
    table = _get_table(table_key)
    response = table.query(
        IndexName="ActiveOrderedIndex",
        KeyConditionExpression=Key("status").eq("active"),
    )
    items = response.get("Items", [])
    while "LastEvaluatedKey" in response:
        response = table.query(
            IndexName="ActiveOrderedIndex",
            KeyConditionExpression=Key("status").eq("active"),
            ExclusiveStartKey=response["LastEvaluatedKey"],
        )
        items.extend(response.get("Items", []))
    items.sort(key=lambda x: x.get("sort_key", ""))
    return items


async def _batch_get_keys(table_key, keys):
    if not keys:
        return []
    dynamodb = _get_dynamodb_resource()
    table_name = _table_names()[table_key]
    response = dynamodb.batch_get_item(
        RequestItems={
            table_name: {
                "Keys": [{"id": k} for k in keys],
            }
        }
    )
    return response.get("Responses", {}).get(table_name, [])


def _localized_value(row, field, language):
    translations = row.get("translations") or {}
    localized = translations.get(language) or {}
    return localized.get(field, row.get(field))


def _format_groomer(row, language="fr"):
    return {
        "id": str(row["id"]),
        "key": row["key"],
        "name": row["name"],
        "placesIds": [str(v) for v in row.get("place_ids") or []],
        "photo": row.get("photo"),
        "specialty": _localized_value(row, "specialty", language),
    }


def _format_place(row, groomer_lookup, language="fr"):
    groomer_ids = row.get("groomer_ids") or []
    groomers = [
        groomer_lookup[gid]
        for gid in groomer_ids
        if gid in groomer_lookup
    ]
    collaboration = row.get("instagram_collaboration")
    return {
        "id": str(row["id"]),
        "key": row["key"],
        "title": _localized_value(row, "title", language),
        "place": _localized_value(row, "place", language),
        "phone_number": row.get("phone_number") or [],
        "photos": row.get("photos") or [],
        "groomers": groomers,
        "address": _localized_value(row, "address", language),
        "addressLink": row.get("address_link"),
        "bookingLink": row.get("booking_link"),
        "instagramCollaboration": {
            "avatarUrl": collaboration.get("avatar_url"),
            "name": collaboration.get("name"),
            "url": collaboration.get("url"),
        } if isinstance(collaboration, dict) else None,
        "placesCalled": _localized_value(row, "places_called", language),
    }


def _format_service(row, language="fr"):
    media = row.get("media", []) or []
    return {
        "id": str(row["id"]),
        "key": row["key"],
        "title": _localized_value(row, "title", language),
        "subtitle": _localized_value(row, "subtitle", language),
        "description": _localized_value(row, "description", language),
        "icon": row.get("icon"),
        "image": row.get("image_url"),
        "afterImage": row.get("after_image_url"),
        "mediaType": row.get("media_type", "image"),
        "imageFolder": row.get("image_folder"),
        "media": [
            {
                "url": item.get("url"),
                "mediaType": item.get("media_type", "image"),
                "role": item.get("role", "primary"),
                "alt": _localized_value(item, "alt_text", language),
            }
            for item in media
        ],
    }


def _format_gallery_image(row, language="fr"):
    return {
        "id": int(row["id"]),
        "name": _localized_value(row, "name", language),
        "alt": _localized_value(row, "alt_text", language),
        "url": row.get("photo_url"),
    }


def _format_certificate(row, language="fr"):
    return {
        "id": str(row["id"]),
        "key": row["key"],
        "src": row["src"],
        "alt": _localized_value(row, "alt", language),
        "description": _localized_value(row, "description", language),
        "locale": row.get("locale", "fr"),
    }


async def init_db():
    """Create and cache the shared boto3 DynamoDB resource."""
    return _get_dynamodb_resource()


async def close_db():
    """Keep the shared boto3 resource available for warm invocations."""


async def get_database_settings():
    return _table_names()


async def database_is_healthy():
    try:
        table = _get_table("places")
        table.query(
            IndexName="ActiveOrderedIndex",
            KeyConditionExpression=Key("status").eq("active"),
            Limit=1,
        )
        return True
    except Exception:
        return False


async def get_places_from_db(language="fr"):
    place_items = await _query_active_ordered("places")
    all_groomer_ids = set()
    for place in place_items:
        all_groomer_ids.update(place.get("groomer_ids") or [])
    groomer_items = await _batch_get_keys("groomers", list(all_groomer_ids))
    groomer_lookup = {}
    for g in sorted(groomer_items, key=lambda x: x.get("sort_key", "")):
        groomer_lookup[g["id"]] = _format_groomer(g, language)
    return [_format_place(place, groomer_lookup, language) for place in place_items]


async def get_place_from_db(place_id, language="fr"):
    table = _get_table("places")
    response = table.get_item(
        Key={"id": str(place_id)},
        ConsistentRead=True,
    )
    item = response.get("Item")
    if not item:
        return None
    if not item.get("is_active", False):
        return None
    groomer_ids = item.get("groomer_ids") or []
    groomer_items = await _batch_get_keys("groomers", groomer_ids)
    sorted_groomers = sorted(
        groomer_items, key=lambda x: x.get("sort_key", "")
    )
    groomer_lookup = {
        g["id"]: _format_groomer(g, language) for g in sorted_groomers
    }
    return _format_place(item, groomer_lookup, language)


async def get_groomers_from_db(language="fr"):
    groomer_items = await _query_active_ordered("groomers")
    return [_format_groomer(g, language) for g in groomer_items]


async def get_services_from_db(language="fr"):
    service_items = await _query_active_ordered("services")
    return [_format_service(s, language) for s in service_items]


async def get_gallery_images_from_db(language="fr"):
    photo_items = await _query_active_ordered("gallery")
    return [_format_gallery_image(p, language) for p in photo_items]


async def get_certificates_from_db(language="fr"):
    cert_items = await _query_active_ordered("certificates")
    return [_format_certificate(c, language) for c in cert_items]


async def get_grooming_intro_from_db(language="fr"):
    table = _get_table("grooming_intro")
    response = table.get_item(
        Key={"id": "professional-grooming"},
        ConsistentRead=True,
    )
    item = response.get("Item")
    if not item:
        return None
    localized = item.get("translations", {}).get(language) or {}
    return {
        "title": localized.get("title"),
        "tagline": localized.get("tagline"),
        "paragraphs": localized.get("paragraphs", []),
        "specialtiesHeading": localized.get("specialtiesHeading"),
        "specialties": localized.get("specialties", []),
        "philosophy": localized.get("philosophy"),
    }


def get_db_config_from_terraform():
    try:
        result = subprocess.run(
            [
                "terraform",
                f"-chdir={os.path.join(os.path.dirname(__file__), '..', 'terraform')}",
                "output",
                "-json",
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        outputs = json.loads(result.stdout)
        config = {}
        for output_name, env_name in (
            ("dynamodb_table_places", "DYNAMODB_TABLE_PLACES"),
            ("dynamodb_table_groomers", "DYNAMODB_TABLE_GROOMERS"),
            ("dynamodb_table_services", "DYNAMODB_TABLE_SERVICES"),
            ("dynamodb_table_gallery_photos", "DYNAMODB_TABLE_GALLERY"),
            ("dynamodb_table_certificates", "DYNAMODB_TABLE_CERTIFICATES"),
            ("dynamodb_table_grooming_intro", "DYNAMODB_TABLE_GROOMING_INTRO"),
        ):
            if output_name in outputs:
                config[env_name] = str(outputs[output_name]["value"])
        return config
    except Exception:
        return {}